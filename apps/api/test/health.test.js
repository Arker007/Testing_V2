const test = require("node:test");
const assert = require("node:assert/strict");
const request = require("supertest");
require("./setup");
const { app } = require("../index");

test("Health check endpoint returns 200 OK", async () => {
  const response = await request(app).get("/health");
  assert.equal(response.status, 200);
  assert.equal(response.text, "OK");
});

test("CORS headers reflect allowed origins and omit untrusted origins", async () => {
  const allowedResponse = await request(app)
    .get("/health")
    .set("Origin", "http://localhost:3000");
  assert.equal(allowedResponse.status, 200);
  assert.equal(
    allowedResponse.headers["access-control-allow-origin"],
    "http://localhost:3000"
  );

  const untrustedResponse = await request(app)
    .get("/health")
    .set("Origin", "http://example.com");
  assert.equal(untrustedResponse.status, 200);
  assert.equal(untrustedResponse.headers["access-control-allow-origin"], undefined);
});
