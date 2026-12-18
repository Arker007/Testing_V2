import { api, API_ENDPOINTS } from "@/shared/api";
import { isConstrainedConnection } from "@/shared/utils/prefetch";

const CACHE_TTL_MS = 60 * 1000;
const MAX_PRODUCT_DETAIL_CACHE = 80;
let productsCache = { data: null, timestamp: 0, promise: null };
const productDetailCache = new Map();

export const ProductService = {
  async getProducts(params = {}) {
    const hasParams = Object.keys(params).length > 0;
    const now = Date.now();

    if (!hasParams && productsCache.data && now - productsCache.timestamp < CACHE_TTL_MS) {
      return productsCache.data;
    }

    if (!hasParams && productsCache.promise) {
      return productsCache.promise;
    }

    const prefetchPromise =
      !hasParams && typeof window !== "undefined" ? window.__prefetch?.products : null;
    if (prefetchPromise) {
      delete window.__prefetch.products;
    }

    const fetchPromise = prefetchPromise
      ? Promise.resolve(prefetchPromise)
          .then((res) =>
            res && Array.isArray(res.products)
              ? res
              : api.get(API_ENDPOINTS.PRODUCTS, { params })
          )
          .catch(() => api.get(API_ENDPOINTS.PRODUCTS, { params }))
      : api.get(API_ENDPOINTS.PRODUCTS, { params });

    const requestPromise = fetchPromise
      .then((res) => {
        if (!hasParams) {
          productsCache = { data: res, timestamp: Date.now(), promise: null };
        }
        return res;
      })
      .catch((err) => {
        if (!hasParams) productsCache.promise = null;
        throw err;
      });

    if (!hasParams) {
      productsCache.promise = requestPromise;
    }

    return requestPromise;
  },

  async getProductById(id, { useCache = true } = {}) {
    if (!id) throw new Error("Product ID is required");
    const key = String(id);
    const now = Date.now();
    const entry = productDetailCache.get(key);

    if (useCache && entry?.data && now - entry.timestamp < CACHE_TTL_MS) {
      return entry.data;
    }
    if (useCache && entry?.promise) {
      return entry.promise;
    }

    if (productDetailCache.size >= MAX_PRODUCT_DETAIL_CACHE) {
      const oldest = productDetailCache.keys().next().value;
      if (oldest) productDetailCache.delete(oldest);
    }

    const requestPromise = api
      .get(`${API_ENDPOINTS.PRODUCTS}/${encodeURIComponent(id)}`)
      .then((res) => {
        if (useCache) {
          productDetailCache.set(key, { data: res, timestamp: Date.now(), promise: null });
        }
        return res;
      })
      .catch((err) => {
        productDetailCache.delete(key);
        throw err;
      });

    if (useCache) {
      productDetailCache.set(key, { data: null, timestamp: now, promise: requestPromise });
    }
    return requestPromise;
  },

  prefetchProductById(id) {
    if (!id || typeof window === "undefined" || isConstrainedConnection()) return;
    this.getProductById(id).catch(() => {});
  },

  clearCache(id) {
    if (id) {
      productDetailCache.delete(String(id));
      productsCache = { data: null, timestamp: 0, promise: null };
      return;
    }
    productsCache = { data: null, timestamp: 0, promise: null };
    productDetailCache.clear();
  },

  async getFeaturedProducts() {
    const res = await this.getProducts();
    const products = res.products || [];
    return products.filter((p) => p.is_featured);
  },

  async createProduct(payload) {
    this.clearCache();
    return api.post(API_ENDPOINTS.PRODUCTS, payload);
  },

  async updateProduct(id, payload) {
    this.clearCache(id);
    return api.put(`${API_ENDPOINTS.PRODUCTS}/${encodeURIComponent(id)}`, payload);
  },

  async deleteProduct(id) {
    this.clearCache(id);
    return api.delete(`${API_ENDPOINTS.PRODUCTS}/${encodeURIComponent(id)}`);
  },

  async uploadImages(files) {
    const formData = new FormData();
    files.forEach((file) => formData.append("images", file));
    return api.post(API_ENDPOINTS.UPLOADS, formData);
  },
};

export default ProductService;
