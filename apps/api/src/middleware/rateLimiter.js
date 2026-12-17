/**
 * Rate Limiting Middleware
 * Protects general API, auth, and inquiry endpoints using express-rate-limit's built-in IPv6-safe req.ip key generator.
 */
const rateLimit = require("express-rate-limit");
const { env } = require("../config/env");

const isTest = env.IS_TEST;

/**
 * General API rate limiter across all endpoints
 */
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: isTest ? 1000 : 200,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: "Too many requests. Please try again later.",
  },
});

/**
 * Rate limiter for authentication endpoints (login, password change)
 */
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: isTest ? 5 : 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: "Too many login attempts. Please try again in 15 minutes.",
  },
});

/**
 * Rate limiter for public inquiries and contact form submissions
 */
const inquiryLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: isTest ? 10 : 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: "Too many submissions received, please try again later.",
  },
});

module.exports = {
  generalLimiter,
  authLimiter,
  inquiryLimiter,
};
