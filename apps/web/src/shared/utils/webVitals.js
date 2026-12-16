/**
 * Lightweight Core Web Vitals observer using native PerformanceObserver (0 external dependencies).
 * Captures LCP, CLS, INP (worst interaction duration), and TTFB passively in browser environments.
 */

const metricsStore = {
  lcp: null,
  cls: 0,
  inp: 0,
  ttfb: null,
};

function emitMetric(name, value, ratingThresholds, onMetric) {
  const [goodMax, poorMax] = ratingThresholds;
  const rating = value <= goodMax ? "good" : value <= poorMax ? "needs-improvement" : "poor";
  const payload = { name, value: Number(value.toFixed(2)), rating };

  if (typeof window !== "undefined") {
    window.__webVitals = window.__webVitals || {};
    window.__webVitals[name] = payload;
  }

  if (typeof onMetric === "function") {
    onMetric(payload);
  }
}

export function initWebVitals(onMetric) {
  if (typeof window === "undefined" || typeof PerformanceObserver === "undefined") {
    return () => {};
  }

  const cleanups = [];

  try {
    const navEntry = performance.getEntriesByType?.("navigation")?.[0];
    if (navEntry && typeof navEntry.responseStart === "number" && navEntry.responseStart >= 0) {
      metricsStore.ttfb = navEntry.responseStart;
      emitMetric("TTFB", metricsStore.ttfb, [800, 1800], onMetric);
    }
  } catch {
    // Ignore unsupported navigation timing entries
  }

  const observeType = (type, options, handler) => {
    try {
      if (
        Array.isArray(PerformanceObserver.supportedEntryTypes) &&
        !PerformanceObserver.supportedEntryTypes.includes(type)
      ) {
        return;
      }
      const po = new PerformanceObserver((list) => handler(list.getEntries()));
      po.observe({ type, buffered: true, ...options });
      cleanups.push(() => po.disconnect());
    } catch {
      // Ignore browser-specific unsupported entry types
    }
  };

  observeType("largest-contentful-paint", {}, (entries) => {
    const last = entries[entries.length - 1];
    if (last && typeof last.startTime === "number") {
      metricsStore.lcp = last.startTime;
      emitMetric("LCP", metricsStore.lcp, [2500, 4000], onMetric);
    }
  });

  let sessionValue = 0;
  let sessionEntries = [];
  observeType("layout-shift", {}, (entries) => {
    for (const entry of entries) {
      if (entry.hadRecentInput) continue;
      const first = sessionEntries[0];
      const last = sessionEntries[sessionEntries.length - 1];
      if (
        sessionEntries.length > 0 &&
        entry.startTime - last.startTime < 1000 &&
        entry.startTime - first.startTime < 5000
      ) {
        sessionValue += entry.value;
        sessionEntries.push(entry);
      } else {
        sessionValue = entry.value;
        sessionEntries = [entry];
      }
      if (sessionValue > metricsStore.cls) {
        metricsStore.cls = sessionValue;
        emitMetric("CLS", metricsStore.cls, [0.1, 0.25], onMetric);
      }
    }
  });

  observeType("event", { durationThreshold: 40 }, (entries) => {
    for (const entry of entries) {
      if (entry.interactionId && entry.duration > metricsStore.inp) {
        metricsStore.inp = entry.duration;
        emitMetric("INP", metricsStore.inp, [200, 500], onMetric);
      }
    }
  });

  return () => {
    for (const disconnect of cleanups) {
      disconnect();
    }
  };
}
