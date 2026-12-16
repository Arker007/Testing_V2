import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { initWebVitals } from "../shared/utils/webVitals";

describe("webVitals observer utility", () => {
  const originalPO = globalThis.PerformanceObserver;

  beforeEach(() => {
    delete window.__webVitals;
  });

  afterEach(() => {
    globalThis.PerformanceObserver = originalPO;
    delete window.__webVitals;
  });

  it("degrades safely when PerformanceObserver is unavailable", () => {
    delete globalThis.PerformanceObserver;
    const stop = initWebVitals();
    expect(typeof stop).toBe("function");
    expect(() => stop()).not.toThrow();
  });

  it("captures buffered metrics when supported PerformanceObserver entries fire", () => {
    const emitted = [];
    const disconnected = [];

    class MockPerformanceObserver {
      static supportedEntryTypes = ["largest-contentful-paint", "layout-shift", "event"];
      constructor(cb) {
        this.cb = cb;
      }
      observe({ type }) {
        if (type === "largest-contentful-paint") {
          this.cb({ getEntries: () => [{ startTime: 840 }] });
        }
        if (type === "layout-shift") {
          this.cb({ getEntries: () => [{ value: 0.02, startTime: 120, hadRecentInput: false }] });
        }
      }
      disconnect() {
        disconnected.push(true);
      }
    }

    globalThis.PerformanceObserver = MockPerformanceObserver;
    const stop = initWebVitals((m) => emitted.push(m));

    expect(window.__webVitals.LCP).toEqual({ name: "LCP", value: 840, rating: "good" });
    expect(window.__webVitals.CLS).toEqual({ name: "CLS", value: 0.02, rating: "good" });
    expect(emitted.some((m) => m.name === "LCP")).toBe(true);

    stop();
    expect(disconnected.length).toBe(3);
  });
});
