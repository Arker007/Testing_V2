/**
 * Category Service
 * Business logic and coalesced caching operations for categories.
 */
const categoryRepository = require("./category.repository");
const categoryMapper = require("./category.mapper");
const { getOrSet, invalidate } = require("../../infrastructure/cache/cache");
const { ConflictError, NotFoundError } = require("../../errors");

const CATEGORIES_TTL = 120; // seconds — categories change rarely

class CategoryService {
  /**
   * Get all categories (with coalesced caching).
   */
  async getAllCategories() {
    const { value, fromCache } = await getOrSet(
      "categories",
      async () => {
        const rows = await categoryRepository.findAll();
        return { categories: rows.map(categoryMapper.toDomain) };
      },
      CATEGORIES_TTL
    );

    return { fromCache, data: value };
  }

  /**
   * Get category by ID.
   */
  async getCategoryById(id) {
    const row = await categoryRepository.findById(id);
    if (!row) return null;

    return categoryMapper.toDomain(row);
  }

  /**
   * Create category.
   */
  async createCategory(categoryData) {
    const persistenceData = categoryMapper.toPersistence(categoryData);
    const result = await categoryRepository.create(persistenceData);

    invalidate("categories");
    invalidate(/^products_/);
    invalidate("stats");
    return { success: true, id: result.lastID ?? persistenceData.id };
  }

  /**
   * Update category.
   */
  async updateCategory(id, categoryData) {
    const persistenceData = categoryMapper.toPersistence(categoryData);
    const result = await categoryRepository.update(id, persistenceData);

    if (!result || result.changes === 0) {
      throw new NotFoundError(`Category '${id}' not found`);
    }

    invalidate("categories");
    invalidate(/^products_/);
    invalidate(/^product:pub:/);
    invalidate("stats");
    return { success: true, changes: result.changes };
  }

  /**
   * Delete category (guards against orphaning assigned products).
   */
  async deleteCategory(id) {
    const assignedCount = await categoryRepository.countProductsByCategory(id);
    if (assignedCount > 0) {
      throw new ConflictError(
        `Cannot delete category while ${assignedCount} product(s) are assigned to it.`,
        { assignedCount },
        "CATEGORY_IN_USE"
      );
    }

    const result = await categoryRepository.delete(id);
    if (!result || result.changes === 0) {
      throw new NotFoundError(`Category '${id}' not found`);
    }

    invalidate("categories");
    invalidate(/^products_/);
    invalidate("stats");
    return { success: true };
  }
}

module.exports = new CategoryService();
