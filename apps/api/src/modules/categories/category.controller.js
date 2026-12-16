/**
 * Category Controller
 * HTTP request/response handling for category endpoints.
 */
const categoryService = require("./category.service");

class CategoryController {
  /**
   * GET /api/categories
   */
  async getAllCategories(req, res) {
    try {
      const result = await categoryService.getAllCategories();
      res.locals.cacheStatus = result.fromCache ? "HIT" : "MISS";
      res.setHeader(
        "Cache-Control",
        "public, max-age=60, stale-while-revalidate=300",
      );
      res.setHeader("X-Cache", result.fromCache ? "HIT" : "MISS");
      res.json(result.data);
    } catch {
      res.status(500).json({ error: "Failed to load categories" });
    }
  }

  /**
   * GET /api/categories/:id
   */
  async getCategoryById(req, res) {
    try {
      const category = await categoryService.getCategoryById(req.params.id);
      if (!category) {
        return res.status(404).json({ error: "Category not found" });
      }
      res.json(category);
    } catch {
      res.status(500).json({ error: "Failed to load category" });
    }
  }

  /**
   * POST /api/categories
   */
  async createCategory(req, res) {
    try {
      const result = await categoryService.createCategory(req.body);
      res.json(result);
    } catch {
      res.status(500).json({ error: "Failed to create category" });
    }
  }

  /**
   * PUT /api/categories/:id
   */
  async updateCategory(req, res) {
    try {
      const result = await categoryService.updateCategory(req.params.id, req.body);
      res.json(result);
    } catch {
      res.status(500).json({ error: "Failed to update category" });
    }
  }

  /**
   * DELETE /api/categories/:id
   */
  async deleteCategory(req, res) {
    try {
      const result = await categoryService.deleteCategory(req.params.id);
      res.json(result);
    } catch {
      res.status(500).json({ error: "Failed to delete category" });
    }
  }
}

module.exports = new CategoryController();
