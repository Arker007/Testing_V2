/**
 * Production Performance Budget Gate
 * Verifies built frontend bundle budgets (JS < 200KB gz, CSS < 50KB gz, images < 200KB)
 * and in-process API latency + Server-Timing + cache hit behavior.
 */
const fs = require("fs");
const path = require("path");
const zlib = require("zlib");
const assert = require("node:assert/strict");
const request = require("supertest");

const ROOT = path.resolve(__dirname, "..");
const DIST_DIR = path.join(ROOT, "apps/web/dist");
const ASSETS_DIR = path.join(DIST_DIR, "assets");

const BUDGETS = {
  initialJsGzKB: 200,
  initialCssGzKB: 50,
  maxImageAssetKB: 200,
  apiWarmP95Ms: 50,
};

function checkDistBudgets() {
  assert.ok(fs.existsSync(path.join(DIST_DIR, "index.html")), "dist/index.html missing — run npm run build first");
  const indexHtml = fs.readFileSync(path.join(DIST_DIR, "index.html"), "utf8");

  const entryJsMatches = [...indexHtml.matchAll(/(?:src|href)="\/assets\/([^"]+\.js)"/g)].map((m) => m[1]);
  const entryCssMatches = [...indexHtml.matchAll(/href="\/assets\/([^"]+\.css)"/g)].map((m) => m[1]);
  const uniqueJs = [...new Set(entryJsMatches)];
  const uniqueCss = [...new Set(entryCssMatches)];

  let initialJsGz = 0;
  for (const file of uniqueJs) {
    const buf = fs.readFileSync(path.join(ASSETS_DIR, file));
    initialJsGz += zlib.gzipSync(buf).length;
  }

  let initialCssGz = 0;
  for (const file of uniqueCss) {
    const buf = fs.readFileSync(path.join(ASSETS_DIR, file));
    initialCssGz += zlib.gzipSync(buf).length;
  }

  const initialJsGzKB = Number((initialJsGz / 1024).toFixed(1));
  const initialCssGzKB = Number((initialCssGz / 1024).toFixed(1));

  const oversizedImages = [];
  for (const file of fs.readdirSync(ASSETS_DIR)) {
    if (/\.(webp|jpg|jpeg|png|avif)$/i.test(file)) {
      const kb = Number((fs.statSync(path.join(ASSETS_DIR, file)).size / 1024).toFixed(1));
      if (kb > BUDGETS.maxImageAssetKB) {
        oversizedImages.push({ file, kb });
      }
    }
  }

  console.log("[perf-budget] Frontend Budgets:", {
    initialJsChunks: uniqueJs.length,
    initialJsGzKB,
    budgetJsGzKB: BUDGETS.initialJsGzKB,
    initialCssChunks: uniqueCss.length,
    initialCssGzKB,
    budgetCssGzKB: BUDGETS.initialCssGzKB,
    oversizedImages,
  });

  assert.ok(
    initialJsGzKB <= BUDGETS.initialJsGzKB,
    `Initial JS gzipped (${initialJsGzKB}KB) exceeds ${BUDGETS.initialJsGzKB}KB budget`
  );
  assert.ok(
    initialCssGzKB <= BUDGETS.initialCssGzKB,
    `Initial CSS gzipped (${initialCssGzKB}KB) exceeds ${BUDGETS.initialCssGzKB}KB budget`
  );
  assert.equal(
    oversizedImages.length,
    0,
    `Found image assets exceeding ${BUDGETS.maxImageAssetKB}KB: ${JSON.stringify(oversizedImages)}`
  );
}

async function checkApiBudgets() {
  process.env.NODE_ENV = "test";
  const { initDatabase, closeDatabase } = require(path.join(ROOT, "apps/api/src/database/database"));
  const { createApp } = require(path.join(ROOT, "apps/api/src/app"));
  const { clearCache } = require(path.join(ROOT, "apps/api/src/infrastructure/cache/cache"));

  await initDatabase();
  clearCache();
  const app = createApp();

  try {
    const coldRes = await request(app).get("/api/products");
    assert.equal(coldRes.status, 200);
    assert.equal(coldRes.headers["x-cache"], "MISS");
    assert.ok(coldRes.headers["server-timing"]?.includes("total;dur="), "Missing Server-Timing header");
    assert.ok(coldRes.headers["x-request-id"], "Missing X-Request-Id header");

    const times = [];
    for (let i = 0; i < 15; i++) {
      const t0 = performance.now();
      const warmRes = await request(app).get("/api/products");
      assert.equal(warmRes.status, 200);
      assert.equal(warmRes.headers["x-cache"], "HIT");
      times.push(performance.now() - t0);
    }
    times.sort((a, b) => a - b);
    const p95 = Number(times[Math.floor(times.length * 0.95) - 1].toFixed(2));
    const p50 = Number(times[Math.floor(times.length * 0.5)].toFixed(2));

    console.log("[perf-budget] API Latency (/api/products warm):", {
      p50Ms: p50,
      p95Ms: p95,
      budgetP95Ms: BUDGETS.apiWarmP95Ms,
    });

    assert.ok(p95 <= BUDGETS.apiWarmP95Ms, `Warm API p95 (${p95}ms) exceeded ${BUDGETS.apiWarmP95Ms}ms`);
  } finally {
    await closeDatabase();
  }
}

(async () => {
  checkDistBudgets();
  await checkApiBudgets();
  console.log("✅ All production performance budgets passed.");
})();
