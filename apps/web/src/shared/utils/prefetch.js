/**
 * Amazon-style speculative prefetch helpers (hover-intent + viewport warmup).
 * Automatically backs off on Save-Data or slow 2G connections.
 */
import { api } from "../api";

const prefetchedModules = new Map();
const prefetchedImages = new Set();
const prefetchedEndpoints = new Map();
const MAX_CACHE_ENTRIES = 120;

export function isConstrainedConnection() {
  if (typeof navigator === "undefined") return false;
  const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
  if (!conn) return false;
  return Boolean(conn.saveData || conn.effectiveType === "slow-2g" || conn.effectiveType === "2g");
}

export function prefetchModule(key, loader) {
  if (typeof window === "undefined" || isConstrainedConnection()) return Promise.resolve(null);
  if (prefetchedModules.has(key)) return prefetchedModules.get(key);

  const promise = Promise.resolve()
    .then(() => loader())
    .catch((err) => {
      prefetchedModules.delete(key);
      return err;
    });

  prefetchedModules.set(key, promise);
  return promise;
}

export function prefetchImage(src) {
  if (typeof window === "undefined" || typeof Image === "undefined") return;
  if (!src || typeof src !== "string" || isConstrainedConnection()) return;

  const trimmed = src.trim();
  if (!trimmed || prefetchedImages.has(trimmed)) return;

  let normalized = trimmed;
  if (
    normalized.startsWith("/uploads/") &&
    normalized.endsWith(".webp") &&
    !normalized.includes("_thumb") &&
    !normalized.includes("_medium")
  ) {
    normalized = normalized.replace(/\.webp$/, "_medium.webp");
  }

  if (prefetchedImages.has(normalized)) return;
  if (prefetchedImages.size >= MAX_CACHE_ENTRIES) {
    const oldest = prefetchedImages.values().next().value;
    if (oldest) prefetchedImages.delete(oldest);
  }

  prefetchedImages.add(normalized);
  const img = new Image();
  img.decoding = "async";
  img.src = normalized;
}

export function prefetchJson(endpoint, ttlMs = 60_000) {
  if (typeof window === "undefined" || !endpoint || isConstrainedConnection()) {
    return Promise.resolve(null);
  }

  const now = Date.now();
  const existing = prefetchedEndpoints.get(endpoint);
  if (existing && (existing.promise || now - existing.timestamp < ttlMs)) {
    return existing.promise || Promise.resolve(existing.data);
  }

  if (prefetchedEndpoints.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = prefetchedEndpoints.keys().next().value;
    if (oldestKey) prefetchedEndpoints.delete(oldestKey);
  }

  const promise = api
    .get(endpoint)
    .then((data) => {
      prefetchedEndpoints.set(endpoint, { data, timestamp: Date.now(), promise: null });
      return data;
    })
    .catch(() => {
      prefetchedEndpoints.delete(endpoint);
      return null;
    });

  prefetchedEndpoints.set(endpoint, { data: null, timestamp: now, promise });
  return promise;
}

export function clearPrefetchCaches() {
  prefetchedImages.clear();
  prefetchedEndpoints.clear();
}

export function createHoverIntent(callback, delayMs = 65) {
  let timer = null;
  return {
    onEnter: () => {
      if (timer || isConstrainedConnection()) return;
      timer = window.setTimeout(() => {
        timer = null;
        callback();
      }, delayMs);
    },
    onLeave: () => {
      if (timer) {
        window.clearTimeout(timer);
        timer = null;
      }
    },
  };
}
