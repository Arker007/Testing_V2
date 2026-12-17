/**
 * Auth Routes
 * Handles: /api/auth/*
 */
const express = require("express");
const router = express.Router();
const authController = require("./auth.controller");
const validate = require("../../middleware/validate");
const { requireAuth } = require("../../middleware/auth");
const { authLimiter } = require("../../middleware/rateLimiter");
const { validateLogin, validateChangePassword } = require("./auth.validator");

/**
 * POST /api/auth/login
 * Authenticate user and issue httpOnly session cookie + token
 */
router.post("/login", authLimiter, validate(validateLogin), (req, res, next) =>
  authController.login(req, res, next)
);

/**
 * POST /api/auth/logout
 * Clear admin session cookie
 */
router.post("/logout", (req, res) => authController.logout(req, res));

/**
 * PUT /api/auth/password
 * Change admin password (requires valid session)
 */
router.put(
  "/password",
  authLimiter,
  requireAuth,
  validate(validateChangePassword),
  (req, res, next) => authController.changePassword(req, res, next)
);

/**
 * GET /api/auth/me
 * Verify current session
 */
router.get("/me", requireAuth, (req, res, next) => authController.getMe(req, res, next));

module.exports = router;
