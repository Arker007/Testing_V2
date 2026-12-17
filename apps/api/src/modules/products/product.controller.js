/**
 * Product Controller
 * HTTP request/response handling for products endpoints.
 */
const productService = require("./product.service");
const { getOptionalAuthUser } = require("../../middleware/auth");
const { sendCachedJson } = require("../../infrastructure/cache/httpCache");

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
  async getAllProducts(req, res, next) {
    try {
      const authUser = getOptionalAuthUser(req);
      const isAdmin = authUser?.role === "admin";
      const { limit, offset } = parseBoundedPagination(req.query);
      const result = await productService.getAllProducts(isAdmin, limit, offset);

      sendCachedJson(req, res, result.data, {
        cacheStatus: result.fromCache ? "HIT" : "MISS",
        vary: "Authorization",
        isPrivate: isAdmin,
        maxAge: 60,
        swr: 300,
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * GET /api/products/:id
   */
  async getProductById(req, res, next) {
    try {
      const authUser = getOptionalAuthUser(req);
      const isAdmin = authUser?.role === "admin";
      const result = await productService.getProductById(req.params.id, isAdmin);

      if (!result) {
        return res.status(404).json({ error: "Product not found" });
      }

      sendCachedJson(req, res, result.data, {
        cacheStatus: result.fromCache ? "HIT" : "MISS",
        vary: "Authorization",
        isPrivate: isAdmin,
        maxAge: 60,
        swr: 300,
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * POST /api/products
   */
  async createProduct(req, res, next) {
    try {
      const result = await productService.createProduct(req.validated ?? req.body);
      res.json(result);
    } catch (err) {
      next(err);
    }
  }

  /**
   * PUT /api/products/:id
   */
  async updateProduct(req, res, next) {
    try {
      const result = await productService.updateProduct(req.params.id, req.validated ?? req.body);
      res.json(result);
    } catch (err) {
      next(err);
    }
  }

  /**
   * DELETE /api/products/:id
   */
  async deleteProduct(req, res, next) {
    try {
      const result = await productService.deleteProduct(req.params.id);
      res.json(result);
    } catch (err) {
      next(err);
    }
  }
}

module.exports = new ProductController();
