const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const bcrypt = require("bcryptjs");
const request = require("supertest");
require("./setup");

const { createApp } = require("../src/app");
const { initDatabase, db } = require("../src/database/database");
const { createAuthToken } = require("../src/infrastructure/security");
const { invalidate } = require("../src/infrastructure/cache/cache");
const imageOptimizer = require("../src/infrastructure/storage/imageOptimizer");

function dbRun(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function onRun(err) {
      if (err) return reject(err);
      resolve({ changes: this?.changes ?? 0, lastID: this?.lastID ?? null });
    });
  });
}

function getCookieFromResponse(res, name) {
  const cookies = res.headers["set-cookie"] || [];
  return cookies.find((c) => c.startsWith(`${name}=`)) || null;
}

test("Rate limiter ignores forged X-Forwarded-For headers", async () => {
  await initDatabase();
  const isolatedApp = createApp();

  for (let i = 0; i < 5; i++) {
    const res = await request(isolatedApp)
      .post("/api/auth/login")
      .set("X-Forwarded-For", `203.0.113.${i + 10}, 192.0.2.50`)
      .send({ username: "admin", password: "wrong-password-123" });
    assert.notEqual(res.status, 429, `Attempt ${i + 1} should not trigger 429`);
  }

  const blocked = await request(isolatedApp)
    .post("/api/auth/login")
    .set("X-Forwarded-For", "198.51.100.99, 192.0.2.50")
    .send({ username: "admin", password: "wrong-password-123" });
  assert.equal(blocked.status, 429);
});

test("Cookie auth session, logout, and token_version revocation on password change", async () => {
  await initDatabase();
  const isolatedApp = createApp();
  const username = `sec_admin_${Date.now()}`;
  const initialPass = "InitialPass#123";
  const updatedPass = "UpdatedPass#456";
  const passwordHash = await bcrypt.hash(initialPass, 10);

  await dbRun(
    "INSERT INTO users (username, password, role, token_version) VALUES (?, ?, 'admin', 0)",
    [username, passwordHash]
  );

  try {
    const loginRes = await request(isolatedApp)
      .post("/api/auth/login")
      .send({ username, password: initialPass });

    assert.equal(loginRes.status, 200);
    assert.equal(loginRes.body.success, true);

    const sessionCookie = getCookieFromResponse(loginRes, "ve_admin_session");
    assert.ok(sessionCookie, "Expected ve_admin_session Set-Cookie header");
    assert.match(sessionCookie, /HttpOnly/i);
    const cookiePair = sessionCookie.split(";")[0];

    const meRes = await request(isolatedApp)
      .get("/api/auth/me")
      .set("Cookie", cookiePair);
    assert.equal(meRes.status, 200);
    assert.equal(meRes.body.username, username);

    const pwRes = await request(isolatedApp)
      .put("/api/auth/password")
      .set("Cookie", cookiePair)
      .send({ currentPassword: initialPass, newPassword: updatedPass });
    assert.equal(pwRes.status, 200);
    assert.equal(pwRes.body.success, true);

    const newCookie = getCookieFromResponse(pwRes, "ve_admin_session");
    assert.ok(newCookie, "Expected rotated session cookie after password change");
    const newCookiePair = newCookie.split(";")[0];

    // Prior cookie and previously minted v0 token must both be rejected
    const oldCookieRes = await request(isolatedApp)
      .get("/api/auth/me")
      .set("Cookie", cookiePair);
    assert.equal(oldCookieRes.status, 401);

    const newCookieRes = await request(isolatedApp)
      .get("/api/auth/me")
      .set("Cookie", newCookiePair);
    assert.equal(newCookieRes.status, 200);

    const logoutRes = await request(isolatedApp).post("/api/auth/logout");
    assert.equal(logoutRes.status, 200);
    const clearedCookie = getCookieFromResponse(logoutRes, "ve_admin_session");
    assert.ok(clearedCookie && clearedCookie.startsWith("ve_admin_session=;"));
  } finally {
    invalidate(`auth_tv:${username}`);
    await dbRun("DELETE FROM users WHERE username = ?", [username]);
  }
});

test("Draft products are hidden from public reads and missing/in-use guards enforce 404 & 409", async () => {
  await initDatabase();
  const isolatedApp = createApp();
  const adminToken = createAuthToken("admin", "admin", 0);
  const ts = Date.now();
  const categoryId = `sec-cat-${ts}`;
  const productId = `sec-prod-${ts}`;

  try {
    // Missing updates / deletes return 404
    const missingProdPut = await request(isolatedApp)
      .put(`/api/products/nonexistent-${ts}`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ name: "Does Not Exist", category: categoryId });
    assert.equal(missingProdPut.status, 404);

    const missingCatDel = await request(isolatedApp)
      .delete(`/api/categories/nonexistent-${ts}`)
      .set("Authorization", `Bearer ${adminToken}`);
    assert.equal(missingCatDel.status, 404);

    // Create category + draft product (published = 0)
    const catRes = await request(isolatedApp)
      .post("/api/categories")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ id: categoryId, name: "Security Test Category" });
    assert.equal(catRes.status, 200);

    const prodRes = await request(isolatedApp)
      .post("/api/products")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        id: productId,
        name: "Hidden Draft Product",
        category: categoryId,
        published: 0,
        active: 1,
      });
    assert.equal(prodRes.status, 200);

    // Anonymous caller must receive 404 for unpublished draft
    const publicDraftRes = await request(isolatedApp).get(`/api/products/${productId}`);
    assert.equal(publicDraftRes.status, 404);

    // Authenticated admin sees draft product
    const adminDraftRes = await request(isolatedApp)
      .get(`/api/products/${productId}`)
      .set("Authorization", `Bearer ${adminToken}`);
    assert.equal(adminDraftRes.status, 200);
    assert.equal(adminDraftRes.body.id, productId);

    // Re-checking public endpoint confirms admin fetch never poisoned public cache
    const publicAfterAdminRes = await request(isolatedApp).get(`/api/products/${productId}`);
    assert.equal(publicAfterAdminRes.status, 404);

    // Deleting category in use returns 409
    const catInUseRes = await request(isolatedApp)
      .delete(`/api/categories/${categoryId}`)
      .set("Authorization", `Bearer ${adminToken}`);
    assert.equal(catInUseRes.status, 409);
    assert.equal(catInUseRes.body.code, "CATEGORY_IN_USE");

    // Delete product then delete category cleanly
    const delProdRes = await request(isolatedApp)
      .delete(`/api/products/${productId}`)
      .set("Authorization", `Bearer ${adminToken}`);
    assert.equal(delProdRes.status, 200);

    const delCatRes = await request(isolatedApp)
      .delete(`/api/categories/${categoryId}`)
      .set("Authorization", `Bearer ${adminToken}`);
    assert.equal(delCatRes.status, 200);
  } finally {
    await dbRun("DELETE FROM products WHERE id = ?", [productId]).catch(() => {});
    await dbRun("DELETE FROM categories WHERE id = ?", [categoryId]).catch(() => {});
  }
});

test("Combined inquiries paginate accurately across tables and require explicit delete type", async () => {
  await initDatabase();
  const isolatedApp = createApp();
  const adminToken = createAuthToken("admin", "admin", 0);
  const createdProductInquiryIds = [];
  const createdContactIds = [];

  try {
    const pInqRes = await request(isolatedApp)
      .post("/api/inquiries")
      .send({
        name: "Pagination Tester One",
        email: "pag1@example.com",
        message: "Checking product inquiry pagination order.",
      });
    assert.equal(pInqRes.status, 200);
    createdProductInquiryIds.push(pInqRes.body.id);

    const contactRes = await request(isolatedApp)
      .post("/api/contact")
      .send({
        name: "Pagination Tester Two",
        email: "pag2@example.com",
        subject: "General",
        message: "Checking contact pagination union.",
      });
    assert.equal(contactRes.status, 200);
    createdContactIds.push(contactRes.body.id);

    const page1 = await request(isolatedApp)
      .get("/api/inquiries?limit=1&offset=0")
      .set("Authorization", `Bearer ${adminToken}`);
    assert.equal(page1.status, 200);
    assert.equal(page1.body.inquiries.length, 1);
    assert.ok(page1.body.total >= 2);

    const page2 = await request(isolatedApp)
      .get("/api/inquiries?limit=1&offset=1")
      .set("Authorization", `Bearer ${adminToken}`);
    assert.equal(page2.status, 200);
    assert.equal(page2.body.inquiries.length, 1);
    assert.equal(page2.body.total, page1.body.total);
    assert.notEqual(
      `${page1.body.inquiries[0].type}:${page1.body.inquiries[0].id}`,
      `${page2.body.inquiries[0].type}:${page2.body.inquiries[0].id}`
    );

    // Deleting without explicit type rejects cleanly
    const missingTypeRes = await request(isolatedApp)
      .delete(`/api/inquiries/unknown/${pInqRes.body.id}`)
      .set("Authorization", `Bearer ${adminToken}`);
    assert.equal(missingTypeRes.status, 400);

    // Deleting with explicit type removes exact record and returns 404 on retry
    const delInq = await request(isolatedApp)
      .delete(`/api/inquiries/product_inquiry/${pInqRes.body.id}`)
      .set("Authorization", `Bearer ${adminToken}`);
    assert.equal(delInq.status, 200);

    const delInqAgain = await request(isolatedApp)
      .delete(`/api/inquiries/product_inquiry/${pInqRes.body.id}`)
      .set("Authorization", `Bearer ${adminToken}`);
    assert.equal(delInqAgain.status, 404);

    const delContact = await request(isolatedApp)
      .delete(`/api/inquiries/contact_form/${contactRes.body.id}`)
      .set("Authorization", `Bearer ${adminToken}`);
    assert.equal(delContact.status, 200);
  } finally {
    for (const id of createdProductInquiryIds) {
      await dbRun("DELETE FROM product_inquiries WHERE id = ?", [id]).catch(() => {});
    }
    for (const id of createdContactIds) {
      await dbRun("DELETE FROM contacts WHERE id = ?", [id]).catch(() => {});
    }
  }
});

test("Image magic-byte verification fails closed on spoofed files and DELETE /api/media/:id cleans up", async () => {
  await initDatabase();
  const isolatedApp = createApp();
  const adminToken = createAuthToken("admin", "admin", 0);

  // Magic-byte verification fails closed on spoofed .jpg containing plain text
  const spoofedPath = path.join(os.tmpdir(), `spoofed-${Date.now()}.jpg`);
  fs.writeFileSync(spoofedPath, "<html>not-an-image</html>");
  try {
    const check = await imageOptimizer.verifyImage(spoofedPath);
    assert.equal(check.valid, false);
  } finally {
    if (fs.existsSync(spoofedPath)) fs.unlinkSync(spoofedPath);
  }

  // Upload endpoint also rejects spoofed .jpg payload
  const uploadRes = await request(isolatedApp)
    .post("/api/upload/images")
    .set("Authorization", `Bearer ${adminToken}`)
    .attach("images", Buffer.from("not-really-a-jpeg"), "spoof.jpg");
  assert.equal(uploadRes.status, 400);

  // Media create + DELETE /api/media/:id lifecycle
  const mediaCreate = await request(isolatedApp)
    .post("/api/media")
    .set("Authorization", `Bearer ${adminToken}`)
    .send({ filename: "sec-test.webp", url: "/uploads/products/sec-test-nonexistent.webp", type: "image" });
  assert.equal(mediaCreate.status, 200);
  const mediaId = mediaCreate.body.id;

  const delMedia = await request(isolatedApp)
    .delete(`/api/media/${mediaId}`)
    .set("Authorization", `Bearer ${adminToken}`);
  assert.equal(delMedia.status, 200);

  const delMediaAgain = await request(isolatedApp)
    .delete(`/api/media/${mediaId}`)
    .set("Authorization", `Bearer ${adminToken}`);
  assert.equal(delMediaAgain.status, 404);
});
