/**
 * Central API Router
 * Combines all feature modules via their public facades
 */
const express = require("express");
const router = express.Router();
const {
  requireAuth,
  generalLimiter,
  inquiryLimiter,
} = require("../middleware");

// Apply general rate limit to all API routes (validated via Express trust proxy req.ip)
router.use(generalLimiter);

// Defense-in-depth write guard; each domain router also enforces requireAuth explicitly
router.use((req, res, next) => {
  const isWriteMethod = ["POST", "PUT", "PATCH", "DELETE"].includes(req.method);
  if (!isWriteMethod) return next();

  const publicWritePaths = ["/auth/login", "/auth/logout", "/contact", "/inquiries"];
  if (publicWritePaths.includes(req.path)) return next();

  return requireAuth(req, res, next);
});

// Apply contact limiter only to public POST submissions
router.use((req, res, next) => {
  const isPublicSubmission =
    req.method === "POST" &&
    (req.path === "/contact" || req.path === "/inquiries");

  if (!isPublicSubmission) return next();
  return inquiryLimiter(req, res, next);
});

// Import route modules from feature public facades
const products = require("../modules/products");
const categories = require("../modules/categories");
const auth = require("../modules/auth");
const content = require("../modules/content");
const company = require("../modules/company");
const inquiries = require("../modules/inquiries");
const uploads = require("../modules/uploads");
const media = require("../modules/media");
const stats = require("../modules/stats");

// Mount domain routes
router.use("/products/categories", categories.routes); // Backward-compatibility alias
router.use("/categories", categories.routes);
router.use("/products", products.routes);
router.use("/auth", auth.routes);
router.use("/content", content.routes);
router.use("/company", company.routes);
router.use("/", inquiries.routes); // /api/inquiries, /api/contact
router.use("/upload", uploads.routes);
router.use("/", media.routes); // /api/media, /api/certifications
router.use("/", stats.routes); // /api/stats

module.exports = router;
