/**
 * Product Controller
 * HTTP request/response handling for products endpoints.
 */
const productService = require("./product.service");
const { getOptionalAuthUser } = require("../../middleware/auth");

function parseBoundedPagination(query) {
  const rawLimit = Number.parseInt(query?.limit, 10);
  const rawOffset = Number.parseInt(query?.offset, 10);
  const limit = Number.isFinite(rawLimit) && rawLimit > 0 ? Math.min(rawLimit, 1000) : 1000;
  const offset = Number.isFinite(rawOffset) && rawOffset >= 0 ? rawOffset : 0;
  return { limit, offset };
}

class ProductController {
  /**
   * GET /api/products
   */
  async getAllProducts(req, res) {
    try {
      const authUser = getOptionalAuthUser(req);
      const isAdmin = authUser?.role === "admin";
      const { limit, offset } = parseBoundedPagination(req.query);
      const result = await productService.getAllProducts(isAdmin, limit, offset);

      res.setHeader("Vary", "Authorization");
      res.locals.cacheStatus = result.fromCache ? "HIT" : "MISS";

      if (isAdmin) {
        res.setHeader("Cache-Control", "private, no-store");
      } else {
        res.setHeader("Cache-Control", "public, max-age=60, stale-while-revalidate=300");
      }
      res.setHeader("X-Cache", result.fromCache ? "HIT" : "MISS");
      res.json(result.data);
    } catch {
      res.status(500).json({ error: "Failed to load products" });
    }
  }

  /**
   * GET /api/products/:id
   */
  async getProductById(req, res) {
    try {
      const result = await productService.getProductById(req.params.id);

      if (!result) {
        return res.status(404).json({ error: "Product not found" });
      }

      res.locals.cacheStatus = result.fromCache ? "HIT" : "MISS";
      res.setHeader("Cache-Control", "public, max-age=60, stale-while-revalidate=300");
      res.setHeader("X-Cache", result.fromCache ? "HIT" : "MISS");

      res.json(result.data);
    } catch {
      res.status(500).json({ error: "Failed to load product" });
    }
  }

  /**
   * POST /api/products
   */
  async createProduct(req, res) {
    try {
      const result = await productService.createProduct(req.body);
      res.json(result);
    } catch {
      res.status(500).json({ error: "Failed to create product" });
    }
  }

  /**
   * PUT /api/products/:id
   */
  async updateProduct(req, res) {
    try {
      const result = await productService.updateProduct(req.params.id, req.body);
      res.json(result);
    } catch {
      res.status(500).json({ error: "Failed to update product" });
    }
  }

  /**
   * DELETE /api/products/:id
   */
  async deleteProduct(req, res) {
    try {
      const result = await productService.deleteProduct(req.params.id);
      res.json(result);
    } catch {
      res.status(500).json({ error: "Failed to delete product" });
    }
  }
}

module.exports = new ProductController();
