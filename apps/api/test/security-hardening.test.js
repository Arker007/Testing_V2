const test = require("node:test");
const assert = require("node:assert/strict");
const request = require("supertest");
require("./setup");

const { app } = require("../index");
const { createApp } = require("../src/app");
const { env } = require("../src/config/env");
const { initDatabase } = require("../src/database/database");
const { createAuthToken } = require("../src/infrastructure/security");

test("Admin-only read endpoints reject unauthenticated requests with 401", async () => {
  await initDatabase();

  for (const endpoint of [
    "/api/inquiries",
    "/api/contact",
    "/api/media",
    "/api/stats",
  ]) {
    const res = await request(app).get(endpoint);
    assert.equal(res.status, 401, `Expected 401 for unauthenticated GET ${endpoint}`);
    assert.equal(res.body.success, false);
  }
});

test("Protected endpoints reject tampered and non-admin Bearer tokens", async () => {
  await initDatabase();
  const viewerToken = createAuthToken("guest", "viewer");

  const tamperedRes = await request(app)
    .get("/api/inquiries")
    .set("Authorization", "Bearer ve1.tampered.deadbeef");
  assert.equal(tamperedRes.status, 401);

  const nonAdminRes = await request(app)
    .get("/api/stats")
    .set("Authorization", `Bearer ${viewerToken}`);
  assert.equal(nonAdminRes.status, 403);
});

test("Public GET /api/products accepts forged header safely without leaking admin privileges", async () => {
  await initDatabase();
  const res = await request(app)
    .get("/api/products?all=true")
    .set("Authorization", "Bearer ve1.forged.invalid");
  assert.equal(res.status, 200);
  assert.ok(Array.isArray(res.body.products));
  for (const product of res.body.products) {
    assert.notEqual(Number(product.active), 0);
  }
});

test("Upload endpoint requires authentication and rejects non-image extensions", async () => {
  await initDatabase();

  const unauthRes = await request(app)
    .post("/api/upload/images")
    .attach("images", Buffer.from("not-an-image"), "payload.html");
  assert.equal(unauthRes.status, 401);

  const adminToken = createAuthToken("admin", "admin");
  const badExtRes = await request(app)
    .post("/api/upload/images")
    .set("Authorization", `Bearer ${adminToken}`)
    .attach("images", Buffer.from("<script>alert(1)</script>"), "xss.html");
  assert.equal(badExtRes.status, 400);
});

test("CORS enforces ALLOWED_ORIGINS allowlist in production mode", async () => {
  const prevIsProd = env.IS_PROD;
  const prevAllowed = env.ALLOWED_ORIGINS;
  try {
    env.IS_PROD = true;
    env.ALLOWED_ORIGINS = "https://vishalenterprise.com";
    const prodApp = createApp();

    const allowedRes = await request(prodApp)
      .get("/health")
      .set("Origin", "https://vishalenterprise.com");
    assert.equal(allowedRes.status, 200);
    assert.equal(
      allowedRes.headers["access-control-allow-origin"],
      "https://vishalenterprise.com"
    );

    const blockedRes = await request(prodApp)
      .get("/health")
      .set("Origin", "https://evil.example.com");
    assert.equal(blockedRes.status, 200);
    assert.equal(blockedRes.headers["access-control-allow-origin"], undefined);
  } finally {
    env.IS_PROD = prevIsProd;
    env.ALLOWED_ORIGINS = prevAllowed;
  }
});
