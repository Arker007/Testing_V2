/**
 * Auth Middleware
 * Verifies admin session from httpOnly cookie or Bearer Authorization header,
 * enforces role checks, and validates token_version against persisted user state.
 */
const {
  AUTH_COOKIE_NAME,
  createAuthToken,
  verifyAuthToken,
  parseCookies,
} = require("../infrastructure/security");
const { getOrSet } = require("../infrastructure/cache/cache");
const authRepository = require("../modules/auth/auth.repository");
const { authLimiter } = require("./rateLimiter");

function extractAuthToken(req) {
  const authHeader = req?.headers?.authorization;
  if (typeof authHeader === "string" && authHeader.startsWith("Bearer ")) {
    const token = authHeader.slice(7).trim();
    if (token) return token;
  }

  const cookieHeader = req?.headers?.cookie;
  if (typeof cookieHeader === "string" && cookieHeader.length > 0) {
    const cookies = parseCookies(cookieHeader);
    if (cookies[AUTH_COOKIE_NAME]) {
      return cookies[AUTH_COOKIE_NAME];
    }
  }

  return null;
}

async function resolveCurrentTokenVersion(username) {
  const { value } = await getOrSet(
    `auth_tv:${username}`,
    async () => {
      const version = await authRepository.getTokenVersionIfAvailable(username);
      return version === null ? null : { version };
    },
    30
  );
  return value ? value.version : null;
}

/**
 * Verify admin session
 */
function requireAuth(req, res, next) {
  const token = extractAuthToken(req);

  if (!token) {
    return res.status(401).json({ success: false, error: "Authentication required" });
  }

  let user;
  try {
    user = verifyAuthToken(token);
  } catch {
    return res.status(401).json({ success: false, error: "Invalid or expired token" });
  }

  if (user.role !== "admin") {
    return res.status(403).json({ success: false, error: "Admin access required" });
  }

  resolveCurrentTokenVersion(user.username)
    .then((currentVersion) => {
      if (currentVersion !== null && user.tokenVersion !== currentVersion) {
        return res
          .status(401)
          .json({ success: false, error: "Session revoked. Please sign in again." });
      }
      req.user = user;
      return next();
    })
    .catch(() => {
      // Fallback safely if token_version check fails unexpectedly
      req.user = user;
      return next();
    });
}

/**
 * Safely parse optional session cookie or Bearer token without enforcing authentication
 */
function getOptionalAuthUser(req) {
  const token = extractAuthToken(req);
  if (!token) {
    return null;
  }
  try {
    return verifyAuthToken(token);
  } catch {
    return null;
  }
}

module.exports = {
  requireAuth,
  getOptionalAuthUser,
  extractAuthToken,
  rateLimit: authLimiter,
  createAuthToken,
  verifyAuthToken,
};
