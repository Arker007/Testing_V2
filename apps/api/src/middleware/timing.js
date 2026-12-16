/**
 * Request Timing & Correlation Middleware
 * Attaches X-Request-Id, emits W3C Server-Timing headers, and warns on slow API requests.
 */
const crypto = require("crypto");
const { env } = require("../config/env");
const { logger } = require("../infrastructure/logger");

const SLOW_REQUEST_THRESHOLD_MS = 200;

function requestTiming(req, res, next) {
  const startNs = process.hrtime.bigint();
  const incomingId = req.headers["x-request-id"];
  const requestId =
    typeof incomingId === "string" && incomingId.trim().length > 0 && incomingId.length <= 128
      ? incomingId.trim()
      : crypto.randomUUID();

  req.id = requestId;
  res.setHeader("X-Request-Id", requestId);

  const originalWriteHead = res.writeHead;
  res.writeHead = function wrappedWriteHead(...args) {
    if (!res.headersSent) {
      const elapsedMs = Number(process.hrtime.bigint() - startNs) / 1e6;
      const rounded = Math.max(0, elapsedMs).toFixed(2);
      const metrics = [`total;dur=${rounded}`];
      const cacheStatus = res.locals?.cacheStatus || res.getHeader("X-Cache");
      if (cacheStatus) {
        metrics.push(`cache;desc="${String(cacheStatus)}"`);
      }
      res.setHeader("Server-Timing", metrics.join(", "));
    }
    return originalWriteHead.apply(this, args);
  };

  res.on("finish", () => {
    if (env.IS_TEST) return;
    const elapsedMs = Number(process.hrtime.bigint() - startNs) / 1e6;
    if (elapsedMs > SLOW_REQUEST_THRESHOLD_MS && !req.path.startsWith("/upload")) {
      logger.warn(
        {
          event: "slow_api_request",
          requestId,
          method: req.method,
          path: req.path,
          statusCode: res.statusCode,
          durationMs: Number(elapsedMs.toFixed(2)),
        },
        "API request exceeded 200ms latency budget"
      );
    }
  });

  next();
}

module.exports = requestTiming;
