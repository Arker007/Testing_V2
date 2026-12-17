/**
 * Security Infrastructure Facade
 */
const {
  AUTH_COOKIE_NAME,
  TOKEN_TTL_MS,
  createAuthToken,
  verifyAuthToken,
  parseCookies,
  base64UrlEncode,
  base64UrlDecode,
} = require("./token");

module.exports = {
  AUTH_COOKIE_NAME,
  TOKEN_TTL_MS,
  createAuthToken,
  verifyAuthToken,
  parseCookies,
  base64UrlEncode,
  base64UrlDecode,
};
