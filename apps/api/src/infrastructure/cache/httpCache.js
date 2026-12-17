/**
 * Conditional HTTP JSON responder with memoized weak ETag & 304 Not Modified fast-path.
 * Reuses serialized buffer & hash across repeated cache HITs by keying a WeakMap on object identity.
 */
const crypto = require("crypto");

const serializedCache = new WeakMap();

function getSerializedWithETag(payload) {
  if (payload && typeof payload === "object") {
    const cached = serializedCache.get(payload);
    if (cached) return cached;
  }

  const json = JSON.stringify(payload);
  const hash = crypto.createHash("sha1").update(json).digest("base64url").slice(0, 16);
  const etag = `W/"${Buffer.byteLength(json).toString(16)}-${hash}"`;
  const entry = { json, etag };

  if (payload && typeof payload === "object") {
    serializedCache.set(payload, entry);
  }
  return entry;
}

function etagMatches(headerValue, etag) {
  if (!headerValue || typeof headerValue !== "string") return false;
  if (headerValue.trim() === "*") return true;
  const candidates = headerValue.split(",").map((v) => v.trim());
  const normalizedTarget = etag.replace(/^W\//, "");
  return candidates.some((c) => c === etag || c.replace(/^W\//, "") === normalizedTarget);
}

function sendCachedJson(
  req,
  res,
  payload,
  { maxAge = 60, swr = 300, cacheStatus, vary, isPrivate = false } = {}
) {
  if (cacheStatus) {
    res.locals.cacheStatus = cacheStatus;
    res.setHeader("X-Cache", cacheStatus);
  }
  if (vary) {
    res.setHeader("Vary", vary);
  }

  if (isPrivate) {
    res.setHeader("Cache-Control", "private, no-store");
    return res.json(payload);
  }

  res.setHeader("Cache-Control", `public, max-age=${maxAge}, stale-while-revalidate=${swr}`);
  const { json, etag } = getSerializedWithETag(payload);
  res.setHeader("ETag", etag);

  if (etagMatches(req.headers["if-none-match"], etag)) {
    return res.status(304).end();
  }

  res.setHeader("Content-Type", "application/json; charset=utf-8");
  return res.send(json);
}

module.exports = { sendCachedJson, getSerializedWithETag, etagMatches };
