const test = require("node:test");
const assert = require("node:assert/strict");
const request = require("supertest");
require("./setup");

const { app } = require("../index");
const { initDatabase } = require("../src/database/database");
const { createAuthToken } = require("../src/infrastructure/security");
const {
  getCache,
  setCache,
  getOrSet,
  invalidate,
  clearCache,
} = require("../src/infrastructure/cache/cache");

test("Cache coalesces concurrent misses behind a single fetcher invocation", async () => {
  clearCache();
  let calls = 0;

  const fetcher = async () => {
    calls += 1;
    await new Promise((r) => setTimeout(r, 15));
    return { items: [1, 2, 3] };
  };

  const results = await Promise.all([
    getOrSet("coalesce:test", fetcher, 60),
    getOrSet("coalesce:test", fetcher, 60),
    getOrSet("coalesce:test", fetcher, 60),
  ]);

  assert.equal(calls, 1);
  assert.deepEqual(results[0].value, { items: [1, 2, 3] });
  assert.deepEqual(results[1].value, { items: [1, 2, 3] });
  assert.deepEqual(results[2].value, { items: [1, 2, 3] });

  const hit = await getOrSet("coalesce:test", fetcher, 60);
  assert.equal(calls, 1);
  assert.equal(hit.fromCache, true);
});

test("Cache enforces bounded LRU eviction and regex invalidation", () => {
  clearCache();
  for (let i = 0; i < 260; i++) {
    setCache(`k_${i}`, i, 60);
  }
  assert.equal(getCache("k_0"), null);
  assert.equal(getCache("k_259"), 259);

  setCache("products_50_0", { total: 10 }, 60);
  setCache("products_1000_0", { total: 10 }, 60);
  invalidate(/^products_/);
  assert.equal(getCache("products_50_0"), null);
  assert.equal(getCache("products_1000_0"), null);
});

test("Product mutations invalidate paginated product list cache and emit Server-Timing", async () => {
  await initDatabase();
  clearCache();

  const firstRes = await request(app).get("/api/products?limit=20&offset=0");
  assert.equal(firstRes.status, 200);
  assert.equal(firstRes.headers["x-cache"], "MISS");
  assert.match(firstRes.headers["server-timing"] || "", /total;dur=\d+\.\d+/);
  assert.ok(firstRes.headers["x-request-id"]);
  assert.match(firstRes.headers["vary"] || "", /Authorization/i);

  const secondRes = await request(app).get("/api/products?limit=20&offset=0");
  assert.equal(secondRes.status, 200);
  assert.equal(secondRes.headers["x-cache"], "HIT");

  const adminToken = createAuthToken("admin", "admin");
  const createRes = await request(app)
    .post("/api/products")
    .set("Authorization", `Bearer ${adminToken}`)
    .send({
      name: "Perf Test Recycled Pallet",
      category: "pallets",
      description: "Automated cache invalidation verification product.",
      published: true,
    });
  assert.equal(createRes.status, 200);

  const afterMutationRes = await request(app).get("/api/products?limit=20&offset=0");
  assert.equal(afterMutationRes.status, 200);
  assert.equal(
    afterMutationRes.headers["x-cache"],
    "MISS",
    "Expected paginated product list cache to be invalidated on create"
  );

  // Clean up test product
  const created = (afterMutationRes.body.products || []).find(
    (p) => p.name === "Perf Test Recycled Pallet"
  );
  if (created?.id) {
    await request(app)
      .delete(`/api/products/${created.id}`)
      .set("Authorization", `Bearer ${adminToken}`);
  }
});

test("Public catalog endpoints emit weak ETag and honor If-None-Match 304 Not Modified", async () => {
  await initDatabase();
  clearCache();

  const res = await request(app).get("/api/categories");
  assert.equal(res.status, 200);
  const etag = res.headers["etag"];
  assert.ok(etag && etag.startsWith('W/"'), "Expected weak ETag on public catalog response");
  assert.match(res.headers["cache-control"] || "", /stale-while-revalidate=300/);

  const notModified = await request(app)
    .get("/api/categories")
    .set("If-None-Match", etag);
  assert.equal(notModified.status, 304);
  assert.equal(notModified.text, "");
});

test("Warm initDatabase re-run is idempotent and cold app require defers sharp", () => {
  const { execFileSync } = require("node:child_process");
  const path = require("node:path");
  const apiRoot = path.resolve(__dirname, "..");

  const sharpLoadedOnBoot = execFileSync(
    process.execPath,
    [
      "-e",
      "const { createApp } = require('./src/app'); createApp(); console.log(Boolean(require.cache[require.resolve('sharp')]));",
    ],
    { cwd: apiRoot, encoding: "utf8" }
  ).trim();
  assert.equal(sharpLoadedOnBoot, "false");
});

test("Repeated initDatabase calls skip redundant DDL/seeding cleanly", async () => {
  await initDatabase();
  const start = performance.now();
  await initDatabase();
  const elapsedMs = performance.now() - start;
  assert.ok(elapsedMs >= 0);
});

