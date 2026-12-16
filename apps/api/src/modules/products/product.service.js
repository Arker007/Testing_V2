/**
 * Product Service
 * Business logic for products, including coalesced caching and specification auto-seeding.
 */
const productRepository = require("./product.repository");
const productMapper = require("./product.mapper");
const { getOrSet, invalidate } = require("../../infrastructure/cache/cache");
const { ensureSpecifications } = require("./specification/specificationSeeder");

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
   */
  async getProductById(id) {
    const cacheKey = `product:${id}`;
    const { value, fromCache } = await getOrSet(
      cacheKey,
      async () => {
        const row = await productRepository.findById(id);
        return row ? productMapper.toDomain(row) : null;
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
    return { success: true, id: result.lastID };
  }

  /**
   * Update an existing product.
   */
  async updateProduct(id, productData) {
    const seededSpecifications = ensureSpecifications(productData, productData.specifications);
    const persistenceData = productMapper.toPersistence(productData, seededSpecifications);
    const result = await productRepository.update(id, persistenceData);

    invalidate(/^products_/);
    invalidate(`product:${id}`);
    invalidate("stats");
    return { success: true, changes: result.changes };
  }

  /**
   * Delete a product by ID.
   */
  async deleteProduct(id) {
    await productRepository.delete(id);
    invalidate(/^products_/);
    invalidate(`product:${id}`);
    invalidate("stats");
    return { success: true };
  }
}

module.exports = new ProductService();
