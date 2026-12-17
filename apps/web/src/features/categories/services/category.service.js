import { api, API_ENDPOINTS } from "@/shared/api";

const CACHE_TTL_MS = 60 * 1000;
let categoriesCache = { data: null, timestamp: 0, promise: null };

export const CategoryService = {
  invalidateCache() {
    categoriesCache = { data: null, timestamp: 0, promise: null };
  },

  async getAll(forceRefresh = false) {
    const now = Date.now();
    if (!forceRefresh && categoriesCache.data && now - categoriesCache.timestamp < CACHE_TTL_MS) {
      return categoriesCache.data;
    }
    if (!forceRefresh && categoriesCache.promise) {
      return categoriesCache.promise;
    }

    const requestPromise = api
      .get(API_ENDPOINTS.CATEGORIES)
      .then((res) => {
        categoriesCache = { data: res, timestamp: Date.now(), promise: null };
        return res;
      })
      .catch((err) => {
        categoriesCache.promise = null;
        throw err;
      });

    categoriesCache.promise = requestPromise;
    return requestPromise;
  },

  async getById(id) {
    return api.get(`${API_ENDPOINTS.CATEGORIES}/${encodeURIComponent(id)}`);
  },

  async create(payload) {
    const res = await api.post(API_ENDPOINTS.CATEGORIES, payload);
    this.invalidateCache();
    return res;
  },

  async update(id, payload) {
    const res = await api.put(`${API_ENDPOINTS.CATEGORIES}/${encodeURIComponent(id)}`, payload);
    this.invalidateCache();
    return res;
  },

  async delete(id) {
    const res = await api.delete(`${API_ENDPOINTS.CATEGORIES}/${encodeURIComponent(id)}`);
    this.invalidateCache();
    return res;
  },
};

export default CategoryService;
