/**
 * Bounded in-memory TTL cache with LRU eviction and single-flight request coalescing.
 * Avoids hitting SQLite on every request and prevents cache stampedes on concurrent misses.
 */

const MAX_ENTRIES = 250;
const store = new Map();
const inFlight = new Map();
let generation = 0;

/**
 * @param {string} key
 * @returns {any|null} cached value, or null if missing/expired
 */
function getCache(key) {
  const entry = store.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    store.delete(key);
    return null;
  }
  // Refresh insertion order for LRU eviction
  store.delete(key);
  store.set(key, entry);
  return entry.value;
}

/**
 * @param {string} key
 * @param {any} value
 * @param {number} [ttlSeconds=60]
 */
function setCache(key, value, ttlSeconds = 60) {
  if (store.has(key)) {
    store.delete(key);
  } else if (store.size >= MAX_ENTRIES) {
    const oldestKey = store.keys().next().value;
    if (oldestKey !== undefined) {
      store.delete(oldestKey);
    }
  }
  store.set(key, {
    value,
    expiresAt: Date.now() + ttlSeconds * 1000,
  });
}

/**
 * Return cached value or coalesce concurrent fetchers behind one in-flight promise.
 * If invalidation occurs while fetching, skips caching stale data.
 *
 * @template T
 * @param {string} key
 * @param {() => Promise<T>} fetcher
 * @param {number} [ttlSeconds=60]
 * @returns {Promise<{ value: T, fromCache: boolean }>}
 */
async function getOrSet(key, fetcher, ttlSeconds = 60) {
  const cached = getCache(key);
  if (cached !== null) {
    return { value: cached, fromCache: true };
  }

  if (inFlight.has(key)) {
    const value = await inFlight.get(key);
    return { value, fromCache: true };
  }

  const startGen = generation;
  const promise = Promise.resolve()
    .then(fetcher)
    .then((value) => {
      if (generation === startGen && value !== undefined && value !== null) {
        setCache(key, value, ttlSeconds);
      }
      return value;
    })
    .finally(() => {
      if (inFlight.get(key) === promise) {
        inFlight.delete(key);
      }
    });

  inFlight.set(key, promise);
  const value = await promise;
  return { value, fromCache: false };
}

/**
 * Drop one key or all keys matching a RegExp pattern.
 * Bumps generation to prevent stale in-flight fetches from repopulating invalidated keys.
 * @param {string|RegExp} keyOrPattern
 */
function invalidate(keyOrPattern) {
  generation += 1;
  if (keyOrPattern instanceof RegExp) {
    for (const k of store.keys()) {
      if (keyOrPattern.test(k)) store.delete(k);
    }
    for (const k of inFlight.keys()) {
      if (keyOrPattern.test(k)) inFlight.delete(k);
    }
  } else {
    store.delete(keyOrPattern);
    inFlight.delete(keyOrPattern);
  }
}

function clearCache() {
  generation += 1;
  store.clear();
  inFlight.clear();
}

module.exports = { getCache, setCache, getOrSet, invalidate, clearCache };
