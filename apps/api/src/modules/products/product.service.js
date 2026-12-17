/**
 * Product Service
 * Business logic for products, including coalesced caching, draft visibility isolation, and spec auto-seeding.
 */
const productRepository = require("./product.repository");
const productMapper = require("./product.mapper");
const { getOrSet, invalidate } = require("../../infrastructure/cache/cache");
const { ensureSpecifications } = require("./specification/specificationSeeder");
const { NotFoundError } = require("../../errors");

const PRODUCTS_TTL = 60; // seconds
const PRODUCT_TTL = 120; // seconds

class ProductService {
  /**
   * Get list of all products.
   */
  async getAllProducts(isAdmin, limit = 50, offset = 0) {
    if (!isAdmin) {
      const cacheKey = `products_${limit}_${offset}`;
      const { value, fromCache } = await getOrSet(
        cacheKey,
        async () => {
          const { rows, total } = await productRepository.findAll(false, limit, offset);
          const products = rows.map(productMapper.toDomain);
          return { products, total, limit, offset };
        },
        PRODUCTS_TTL
      );
      return { fromCache, data: value };
    }

    const { rows, total } = await productRepository.findAll(true, limit, offset);
    const products = rows.map(productMapper.toDomain);
    return { fromCache: false, data: { products, total, limit, offset } };
  }

  /**
   * Get a single product by ID.
   * Unpublished drafts (published === 0) are hidden from public callers and never stored in public cache.
   */
  async getProductById(id, isAdmin = false) {
    if (isAdmin) {
      const row = await productRepository.findById(id);
      if (!row) return null;
      return { fromCache: false, data: productMapper.toDomain(row) };
    }

    const cacheKey = `product:pub:${id}`;
    const { value, fromCache } = await getOrSet(
      cacheKey,
      async () => {
        const row = await productRepository.findById(id);
        if (!row) return null;
        if (row.published !== null && row.published !== undefined && Number(row.published) === 0) {
          return null;
        }
        return productMapper.toDomain(row);
      },
      PRODUCT_TTL
    );

    if (!value) return null;
    return { fromCache, data: value };
  }

  /**
   * Create a new product.
   */
  async createProduct(productData) {
    const seededSpecifications = ensureSpecifications(productData, productData.specifications);
    const persistenceData = productMapper.toPersistence(productData, seededSpecifications);
    const result = await productRepository.create(persistenceData);

    invalidate(/^products_/);
    invalidate("stats");
    return { success: true, id: result.lastID ?? persistenceData.id };
  }

  /**
   * Update an existing product.
   */
  async updateProduct(id, productData) {
    const seededSpecifications = ensureSpecifications(productData, productData.specifications);
    const persistenceData = productMapper.toPersistence(productData, seededSpecifications);
    const result = await productRepository.update(id, persistenceData);

    if (!result || result.changes === 0) {
      throw new NotFoundError(`Product '${id}' not found`);
    }

    invalidate(/^products_/);
    invalidate(`product:pub:${id}`);
    invalidate("stats");
    return { success: true, changes: result.changes };
  }

  /**
   * Delete a product by ID.
   */
  async deleteProduct(id) {
    const result = await productRepository.delete(id);
    if (!result || result.changes === 0) {
      throw new NotFoundError(`Product '${id}' not found`);
    }
    invalidate(/^products_/);
    invalidate(`product:pub:${id}`);
    invalidate("stats");
    return { success: true };
  }
}

module.exports = new ProductService();
