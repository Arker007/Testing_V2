/**
 * Category Controller
 * HTTP request/response handling for category endpoints.
 */
const categoryService = require("./category.service");
const { sendCachedJson } = require("../../infrastructure/cache/httpCache");

class CategoryController {
  /**
   * GET /api/categories
   */
  async getAllCategories(req, res, next) {
    try {
      const result = await categoryService.getAllCategories();
      sendCachedJson(req, res, result.data, {
        cacheStatus: result.fromCache ? "HIT" : "MISS",
        maxAge: 60,
        swr: 300,
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * GET /api/categories/:id
   */
  async getCategoryById(req, res, next) {
    try {
      const category = await categoryService.getCategoryById(req.params.id);
      if (!category) {
        return res.status(404).json({ error: "Category not found" });
      }
      res.json(category);
    } catch (err) {
      next(err);
    }
  }

  /**
   * POST /api/categories
   */
  async createCategory(req, res, next) {
    try {
      const result = await categoryService.createCategory(req.validated ?? req.body);
      res.json(result);
    } catch (err) {
      next(err);
    }
  }

  /**
   * PUT /api/categories/:id
   */
  async updateCategory(req, res, next) {
    try {
      const result = await categoryService.updateCategory(
        req.params.id,
        req.validated ?? req.body
      );
      res.json(result);
    } catch (err) {
      next(err);
    }
  }

  /**
   * DELETE /api/categories/:id
   */
  async deleteCategory(req, res, next) {
    try {
      const result = await categoryService.deleteCategory(req.params.id);
      res.json(result);
    } catch (err) {
      next(err);
    }
  }
}

module.exports = new CategoryController();
