/**
 * Middleware Layer Public Barrel Facade
 */
const errorHandler = require("./errorHandler");
const { authLimiter, inquiryLimiter } = require("./rateLimiter");
const { requireAuth, rateLimit, createAuthToken, verifyAuthToken } = require("./auth");
const validate = require("./validate");
const requestTiming = require("./timing");

module.exports = {
  errorHandler,
  authLimiter,
  inquiryLimiter,
  requireAuth,
  rateLimit,
  createAuthToken,
  verifyAuthToken,
  validate,
  requestTiming,
};
