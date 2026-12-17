/**
 * Company Routes
 * Handles: /api/company/*
 */
const express = require("express");
const router = express.Router();
const companyController = require("./company.controller");
const validate = require("../../middleware/validate");
const { requireAuth } = require("../../middleware/auth");
const { validateCompanyUpdate } = require("./company.validator");

/**
 * GET /api/company
 * Get company info
 */
router.get("/", (req, res, next) => companyController.getCompanyInfo(req, res, next));

/**
 * POST /api/company
 * Update company info (admin, merges with existing)
 */
router.post("/", requireAuth, validate(validateCompanyUpdate), (req, res, next) =>
  companyController.updateCompanyInfo(req, res, next)
);

module.exports = router;
