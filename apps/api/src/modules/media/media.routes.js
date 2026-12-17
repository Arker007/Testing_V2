/**
 * Media Routes
 * Handles: /api/media/*, /api/certifications
 */
const express = require("express");
const router = express.Router();
const mediaController = require("./media.controller");
const validate = require("../../middleware/validate");
const { requireAuth } = require("../../middleware/auth");
const { validateCreateMedia } = require("./media.validator");

/**
 * GET /api/media
 * List all media files (admin)
 */
router.get("/media", requireAuth, (req, res, next) =>
  mediaController.getAllMedia(req, res, next)
);

/**
 * POST /api/media
 * Add media record (admin)
 */
router.post("/media", requireAuth, validate(validateCreateMedia), (req, res, next) =>
  mediaController.createMedia(req, res, next)
);

/**
 * DELETE /api/media/:id
 * Delete media record and uploaded file variants (admin)
 */
router.delete("/media/:id", requireAuth, (req, res, next) =>
  mediaController.deleteMedia(req, res, next)
);

/**
 * GET /api/certifications
 * List all certifications
 */
router.get("/certifications", (req, res, next) =>
  mediaController.getAllCertifications(req, res, next)
);

module.exports = router;
