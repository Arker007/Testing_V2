/**
 * Middleware Layer Public Barrel Facade
 */
const errorHandler = require("./errorHandler");
const { generalLimiter, authLimiter, inquiryLimiter } = require("./rateLimiter");
const {
  requireAuth,
  getOptionalAuthUser,
  rateLimit,
  createAuthToken,
  verifyAuthToken,
} = require("./auth");
const validate = require("./validate");
const requestTiming = require("./timing");

module.exports = {
  errorHandler,
  generalLimiter,
  authLimiter,
  inquiryLimiter,
  requireAuth,
  getOptionalAuthUser,
  rateLimit,
  createAuthToken,
  verifyAuthToken,
  validate,
  requestTiming,
};
