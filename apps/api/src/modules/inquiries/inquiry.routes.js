/**
 * Inquiries & Contact Routes
 * Handles: /api/inquiries/*, /api/contact/*
 */
const express = require("express");
const router = express.Router();
const inquiryController = require("./inquiry.controller");
const validate = require("../../middleware/validate");
const { requireAuth } = require("../../middleware/auth");
const { inquiryLimiter } = require("../../middleware/rateLimiter");
const { inquirySchema } = require("./inquiry.validator");

/**
 * POST /api/contact
 * Submit contact form
 */
router.post("/contact", inquiryLimiter, validate(inquirySchema), (req, res, next) =>
  inquiryController.submitContactForm(req, res, next)
);

/**
 * GET /api/contact
 * Get all contact messages (admin)
 */
router.get("/contact", requireAuth, (req, res, next) =>
  inquiryController.getAllContactMessages(req, res, next)
);

/**
 * POST /api/inquiries
 * Submit product inquiry
 */
router.post("/inquiries", inquiryLimiter, validate(inquirySchema), (req, res, next) =>
  inquiryController.submitProductInquiry(req, res, next)
);

/**
 * GET /api/inquiries
 * Get all inquiries with product info (admin)
 */
router.get("/inquiries", requireAuth, (req, res, next) =>
  inquiryController.getAllInquiries(req, res, next)
);

/**
 * DELETE /api/inquiries/:type/:id
 * Delete an inquiry or contact message by type and id
 */
router.delete("/inquiries/:type/:id", requireAuth, (req, res, next) =>
  inquiryController.deleteInquiry(req, res, next)
);

/**
 * DELETE /api/inquiries/:id
 * Delete an inquiry or contact message by id (requires explicit type query/body)
 */
router.delete("/inquiries/:id", requireAuth, (req, res, next) =>
  inquiryController.deleteInquiry(req, res, next)
);

/**
 * DELETE /api/contact/:id
 * Delete a contact message by id
 */
router.delete("/contact/:id", requireAuth, (req, res, next) =>
  inquiryController.deleteContactMessage(req, res, next)
);

module.exports = router;
