/**
 * Products Routes
 * Handles: /api/products/*
 */
const express = require("express");
const router = express.Router();
const productController = require("./product.controller");
const validate = require("../../middleware/validate");
const { requireAuth } = require("../../middleware/auth");
const { validateProduct } = require("./product.validator");

/**
 * GET /api/products
 * List all products
 */
router.get("/", (req, res, next) => productController.getAllProducts(req, res, next));

/**
 * GET /api/products/:id
 * Get single product
 */
router.get("/:id", (req, res, next) => productController.getProductById(req, res, next));

/**
 * POST /api/products
 * Create new product (admin)
 */
router.post("/", requireAuth, validate(validateProduct), (req, res, next) =>
  productController.createProduct(req, res, next)
);

/**
 * PUT /api/products/:id
 * Update product (admin)
 */
router.put("/:id", requireAuth, validate(validateProduct), (req, res, next) =>
  productController.updateProduct(req, res, next)
);

/**
 * DELETE /api/products/:id
 * Delete product (admin)
 */
router.delete("/:id", requireAuth, (req, res, next) =>
  productController.deleteProduct(req, res, next)
);

module.exports = router;
