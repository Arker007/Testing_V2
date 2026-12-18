/**
 * Security Token Infrastructure
 * Manages signed authentication tokens, cookie parsing, and crypto utilities.
 */
const crypto = require("crypto");
const { env } = require("../../config/env");

const TOKEN_SECRET = env.JWT_SECRET;
const TOKEN_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours
const AUTH_COOKIE_NAME = "ve_admin_session";

function assertSigningSecret() {
  if (!TOKEN_SECRET) {
    const err = new Error("AUTH_TOKEN_SECRET or JWT_SECRET is required in production");
    err.statusCode = 503;
    err.isOperational = true;
    err.code = "AUTH_NOT_CONFIGURED";
    throw err;
  }
  return TOKEN_SECRET;
}

function base64UrlEncode(input) {
  return Buffer.from(input)
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
}

function base64UrlDecode(input) {
  const normalized = input.replace(/-/g, "+").replace(/_/g, "/");
  const pad = normalized.length % 4;
  const withPadding = pad ? normalized + "=".repeat(4 - pad) : normalized;
  return Buffer.from(withPadding, "base64").toString("utf8");
}

function parseCookies(cookieHeader) {
  const cookies = {};
  if (!cookieHeader || typeof cookieHeader !== "string") {
    return cookies;
  }
  const pairs = cookieHeader.split(";");
  for (const pair of pairs) {
    const idx = pair.indexOf("=");
    if (idx === -1) continue;
    const key = pair.slice(0, idx).trim();
    const rawVal = pair.slice(idx + 1).trim();
    if (!key) continue;
    try {
      cookies[key] = decodeURIComponent(rawVal);
    } catch {
      cookies[key] = rawVal;
    }
  }
  return cookies;
}

function createAuthToken(username, role = "admin", tokenVersion = 0) {
  const secret = assertSigningSecret();
  const payload = {
    u: username,
    r: role,
    tv: Number.isFinite(Number(tokenVersion)) ? Number(tokenVersion) : 0,
    iat: Date.now(),
    exp: Date.now() + TOKEN_TTL_MS,
  };
  const encodedPayload = base64UrlEncode(JSON.stringify(payload));
  const signature = crypto
    .createHmac("sha256", secret)
    .update(encodedPayload)
    .digest("hex");

  return `ve1.${encodedPayload}.${signature}`;
}

function verifyAuthToken(token) {
  const secret = assertSigningSecret();
  if (!token || typeof token !== "string") {
    throw new Error("Invalid token");
  }

  const parts = token.split(".");
  if (parts.length !== 3 || parts[0] !== "ve1") {
    throw new Error("Invalid token format");
  }

  const encodedPayload = parts[1];
  const sig = parts[2];
  if (!encodedPayload || !sig) {
    throw new Error("Invalid token format");
  }

  const expectedSig = crypto
    .createHmac("sha256", secret)
    .update(encodedPayload)
    .digest("hex");

  const sigBuf = Buffer.from(sig, "utf8");
  const expectedBuf = Buffer.from(expectedSig, "utf8");
  if (
    sigBuf.length !== expectedBuf.length ||
    !crypto.timingSafeEqual(sigBuf, expectedBuf)
  ) {
    throw new Error("Invalid token signature");
  }

  let payload;
  try {
    payload = JSON.parse(base64UrlDecode(encodedPayload));
  } catch {
    throw new Error("Invalid token payload");
  }

  if (
    typeof payload?.u !== "string" ||
    !payload.u ||
    typeof payload?.r !== "string" ||
    !payload.r ||
    !Number.isFinite(Number(payload?.exp))
  ) {
    throw new Error("Invalid token payload");
  }
  if (Date.now() > Number(payload.exp)) {
    throw new Error("Token expired");
  }

  return {
    username: payload.u,
    role: payload.r,
    tokenVersion: Number.isFinite(Number(payload.tv)) ? Number(payload.tv) : 0,
  };
}

module.exports = {
  AUTH_COOKIE_NAME,
  TOKEN_TTL_MS,
  createAuthToken,
  verifyAuthToken,
  parseCookies,
  base64UrlEncode,
  base64UrlDecode,
};
