/**
 * Categories Routes
 * Handles: /api/categories/*
 */
const express = require("express");
const router = express.Router();
const categoryController = require("./category.controller");
const validate = require("../../middleware/validate");
const { requireAuth } = require("../../middleware/auth");
const { validateCategory } = require("./category.validator");

/**
 * GET /api/categories
 * List all categories with fields
 */
router.get("/", (req, res, next) => categoryController.getAllCategories(req, res, next));

/**
 * GET /api/categories/:id
 * Get single category
 */
router.get("/:id", (req, res, next) => categoryController.getCategoryById(req, res, next));

/**
 * POST /api/categories
 * Create new category (admin)
 */
router.post("/", requireAuth, validate(validateCategory), (req, res, next) =>
  categoryController.createCategory(req, res, next)
);

/**
 * PUT /api/categories/:id
 * Update category (admin)
 */
router.put("/:id", requireAuth, validate(validateCategory), (req, res, next) =>
  categoryController.updateCategory(req, res, next)
);

/**
 * DELETE /api/categories/:id
 * Delete category (admin)
 */
router.delete("/:id", requireAuth, (req, res, next) =>
  categoryController.deleteCategory(req, res, next)
);

module.exports = router;
