/**
 * Content Routes (CMS)
 * Handles: /api/content/*
 */
const express = require("express");
const router = express.Router();
const contentController = require("./content.controller");
const validate = require("../../middleware/validate");
const { requireAuth } = require("../../middleware/auth");
const { validateContentUpdate } = require("./content.validator");

/**
 * GET /api/content
 * Get all CMS content
 */
router.get("/", (req, res, next) => contentController.getAllContent(req, res, next));

/**
 * POST /api/content
 * Update or create CMS content (admin bulk)
 */
router.post("/", requireAuth, validate(validateContentUpdate), (req, res, next) =>
  contentController.updateContent(req, res, next)
);

module.exports = router;
