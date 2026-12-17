/**
 * Upload Routes
 * Handles: /api/upload/*
 */
const express = require("express");
const router = express.Router();
const multer = require("multer");
const path = require("path");
const uploadController = require("./upload.controller");
const uploadRepository = require("./upload.repository");
const { validateUpload } = require("./upload.validator");
const { requireAuth } = require("../../middleware/auth");
const { ValidationError } = require("../../errors");

const ALLOWED_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".gif", ".webp"]);
const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/gif",
  "image/webp",
]);

// Multer configuration – evaluate dir lazily per request
const storage = multer.diskStorage({
  destination: (req, file, cb) =>
    cb(null, uploadRepository.getUploadsDir()),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const safeExt = ALLOWED_EXTENSIONS.has(ext) ? ext : ".bin";
    const uniqueName = `${Date.now()}-${Math.round(
      Math.random() * 1e9
    )}${safeExt}`;
    cb(null, uniqueName);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname || "").toLowerCase();
    const mime = String(file.mimetype || "").toLowerCase();
    if (!ALLOWED_EXTENSIONS.has(ext) || !ALLOWED_MIME_TYPES.has(mime)) {
      return cb(new ValidationError("Unsupported image format. Allowed: jpg, jpeg, png, gif, webp"));
    }
    cb(null, true);
  },
});

/**
 * POST /api/upload/images
 * Upload and optimize images (admin)
 */
router.post(
  "/images",
  requireAuth,
  upload.array("images", 10),
  validateUpload,
  (req, res, next) => uploadController.uploadImages(req, res, next)
);

module.exports = router;
