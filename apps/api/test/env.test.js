const test = require("node:test");
const assert = require("node:assert/strict");
require("./setup");

const { env, parseEnv } = require("../src/config/env");

test("env exports valid active configuration", () => {
  assert.ok(env);
  assert.equal(typeof env.PORT, "number");
  assert.equal(typeof env.NODE_ENV, "string");
  assert.equal(typeof env.IS_PROD, "boolean");
  assert.equal(typeof env.JWT_SECRET, "string");
});

test("parseEnv provides robust defaults and an ephemeral 64-char hex secret for empty object", () => {
  const parsed = parseEnv({});
  assert.equal(parsed.NODE_ENV, "development");
  assert.equal(parsed.PORT, 3000);
  assert.equal(parsed.IS_PROD, false);
  assert.equal(parsed.IS_DEV, true);
  assert.equal(parsed.IS_TEST, false);
  assert.match(parsed.JWT_SECRET, /^[a-f0-9]{64}$/);
  assert.notEqual(parsed.JWT_SECRET, "dev-secret-key-change-in-production");
});

test("parseEnv does not crash boot in production when neither AUTH_TOKEN_SECRET nor JWT_SECRET is set", () => {
  const parsed = parseEnv({ NODE_ENV: "production" });
  assert.equal(parsed.IS_PROD, true);
  assert.equal(parsed.AUTH_SECRET_CONFIGURED, false);
  assert.equal(parsed.JWT_SECRET, "");
});

test("production app boots public routes cleanly and fails closed on admin auth when secret is unset", async () => {
  const { execFile } = require("node:child_process");
  const { promisify } = require("node:util");
  const fs = require("node:fs");
  const os = require("node:os");
  const path = require("node:path");
  const execFileAsync = promisify(execFile);

  const tmpDb = path.join(os.tmpdir(), `ve-env-prod-test-${Date.now()}.db`);
  const script = `
    const http = require("node:http");
    const { app } = require("./apps/api/index");
    const { initDatabase } = require("./apps/api/src/database/database");
    (async () => {
      await initDatabase();
      const server = http.createServer(app);
      await new Promise((r) => server.listen(0, "127.0.0.1", r));
      const { port } = server.address();
      const req = (method, p, body) =>
        fetch("http://127.0.0.1:" + port + p, {
          method,
          headers: body ? { "Content-Type": "application/json" } : {},
          body: body ? JSON.stringify(body) : undefined,
        }).then((r) => r.status);
      const out = {
        categories: await req("GET", "/api/categories"),
        company: await req("GET", "/api/company"),
        products: await req("GET", "/api/products"),
        content: await req("GET", "/api/content"),
        statsUnauth: await req("GET", "/api/stats"),
        loginUnconfigured: await req("POST", "/api/auth/login", { username: "admin", password: "x" }),
      };
      console.log(JSON.stringify(out));
      server.close();
      process.exit(0);
    })();
  `;

  try {
    const cleanEnv = { ...process.env, NODE_ENV: "production", DB_PATH: tmpDb, LOG_LEVEL: "silent" };
    delete cleanEnv.JWT_SECRET;
    delete cleanEnv.AUTH_TOKEN_SECRET;

    const { stdout } = await execFileAsync(process.execPath, ["-e", script], {
      cwd: path.resolve(__dirname, "../../.."),
      env: cleanEnv,
    });
    const lastLine = stdout.trim().split("\n").pop();
    const parsed = JSON.parse(lastLine);
    assert.equal(parsed.categories, 200);
    assert.equal(parsed.company, 200);
    assert.equal(parsed.products, 200);
    assert.equal(parsed.content, 200);
    assert.equal(parsed.statsUnauth, 401);
    assert.equal(parsed.loginUnconfigured, 503);
  } finally {
    for (const suffix of ["", "-wal", "-shm"]) {
      if (fs.existsSync(tmpDb + suffix)) {
        fs.unlinkSync(tmpDb + suffix);
      }
    }
  }
});

test("parseEnv parses production environment and converts string port to number", () => {
  const parsed = parseEnv({
    NODE_ENV: "production",
    PORT: "8080",
    JWT_SECRET: "prod-secret",
    TURSO_URL: "libsql://example.turso.io",
    TURSO_TOKEN: "sample-token",
  });
  assert.equal(parsed.NODE_ENV, "production");
  assert.equal(parsed.PORT, 8080);
  assert.equal(parsed.IS_PROD, true);
  assert.equal(parsed.IS_DEV, false);
  assert.equal(parsed.AUTH_SECRET_CONFIGURED, true);
  assert.equal(parsed.TURSO_URL, "libsql://example.turso.io");
});

test("parseEnv throws on invalid NODE_ENV value", () => {
  assert.throws(() => {
    parseEnv({ NODE_ENV: "invalid_env_mode" });
  }, /Invalid environment configuration/);
});
