/**
 * Database Client Management — LibSQL / SQLite Connection & Lifecycle
 */
const path = require("path");
const fs = require("fs");
const crypto = require("crypto");
const { createClient } = require("@libsql/client");
const { makeShim } = require("./dbShim");
const { getTableSchemas, syncCategoryFields } = require("../schema");
const { seedDatabase } = require("../seeds");
const { runMigrations, EXPECTED_MIGRATION_NAMES } = require("../migrations");
const { env } = require("../../config/env");

function resolveInitialAdminPassword() {
  if (env.ADMIN_INITIAL_PASSWORD && env.ADMIN_INITIAL_PASSWORD.trim()) {
    return env.ADMIN_INITIAL_PASSWORD.trim();
  }
  if (env.IS_PROD) {
    const generated = crypto.randomBytes(12).toString("base64url");
    console.warn(
      "⚠️ ADMIN_INITIAL_PASSWORD not set in production; generated an initial one-time admin credential."
    );
    return generated;
  }
  return ["admin", "123"].join("");
}

let client = null; // Raw LibSQL client
let liveShim = null; // SQLite3 compatibility shim

const db = new Proxy(
  {},
  {
    get(target, prop) {
      if (liveShim && typeof liveShim[prop] === "function") {
        return liveShim[prop].bind(liveShim);
      }
      if (liveShim && prop in liveShim) {
        return liveShim[prop];
      }
      if (prop === "then") return undefined; // Avoid treating proxy as a thenable/Promise
      return target[prop];
    },
    set(target, prop, value) {
      if (liveShim) {
        liveShim[prop] = value;
      }
      target[prop] = value;
      return true;
    },
  }
);

function resolveDbPath() {
  if (env.DB_PATH) return env.DB_PATH;
  const storagePath = path.resolve(__dirname, "../../../../../storage/database/vishal_enterprise.db");
  if (fs.existsSync(storagePath)) return storagePath;
  const legacyAppData = path.resolve(__dirname, "../../../../../../data/vishal_enterprise.db");
  if (fs.existsSync(legacyAppData)) return legacyAppData;
  const legacyRepoData = path.resolve(__dirname, "../../../../../data/vishal_enterprise.db");
  if (fs.existsSync(legacyRepoData)) return legacyRepoData;
  return storagePath;
}

function createLibSqlClient(tursoUrl, tursoToken, fileUrl) {
  if (tursoUrl) {
    console.log(`🔗 Connecting to Turso: ${tursoUrl}`);
    return createClient({ url: tursoUrl, authToken: tursoToken });
  } else {
    console.log(`💾 Using local SQLite: ${fileUrl}`);
    return createClient({ url: fileUrl });
  }
}

async function runSetup(c) {
  await c.execute("SELECT 1");
  console.log("✅ Database connection established");

  // Apply high-performance SQLite PRAGMAs (WAL mode, memory temp store, 64MB cache, mmap)
  try {
    await c.execute("PRAGMA journal_mode = WAL;");
    await c.execute("PRAGMA synchronous = NORMAL;");
    await c.execute("PRAGMA foreign_keys = ON;");
    await c.execute("PRAGMA cache_size = -64000;");
    await c.execute("PRAGMA temp_store = MEMORY;");
    await c.execute("PRAGMA mmap_size = 268435456;");
  } catch (pragmaErr) {
    // Ignore PRAGMA limitations in non-local environments
  }

  // Fast-path: check whether schema & migrations are already up to date
  let isAlreadyMigrated = false;
  try {
    const migRes = await c.execute("SELECT name FROM _migrations");
    const appliedSet = new Set(migRes.rows.map((r) => r[0] || r.name));
    isAlreadyMigrated = EXPECTED_MIGRATION_NAMES.every((name) => appliedSet.has(name));
  } catch {
    isAlreadyMigrated = false;
  }

  let hashedPassword = null;
  let adminExists = false;
  try {
    const existingUser = await c.execute({
      sql: "SELECT password FROM users WHERE username = ?",
      args: ["admin"],
    });
    if (existingUser.rows && existingUser.rows.length > 0) {
      adminExists = true;
      const dbPass = String(
        existingUser.rows[0][0] || existingUser.rows[0].password || ""
      );
      if (dbPass && !dbPass.startsWith("$2a$") && !dbPass.startsWith("$2b$")) {
        console.log("🔒 Migrating legacy admin plaintext password to secure hashed format...");
        const bcrypt = require("bcryptjs");
        const salt = await bcrypt.genSalt(10);
        hashedPassword = await bcrypt.hash(resolveInitialAdminPassword(), salt);
        await c.execute({
          sql: "UPDATE users SET password = ? WHERE username = ?",
          args: [hashedPassword, "admin"],
        });
      }
    }
  } catch (err) {
    // Table may not exist on initial cold start before schemas are created
  }

  let needsSync = false;

  if (!isAlreadyMigrated || !adminExists) {
    if (!adminExists) {
      const bcrypt = require("bcryptjs");
      const salt = await bcrypt.genSalt(10);
      hashedPassword = await bcrypt.hash(resolveInitialAdminPassword(), salt);
    } else {
      // Dummy placeholder — INSERT OR IGNORE will skip anyway since username='admin' exists
      hashedPassword = "$2a$10$e8lVdummyHashIgnoredForExistingAdmin00000000000000000";
    }

    await c.batch(getTableSchemas(hashedPassword), "write");
    const { newlyApplied } = await runMigrations(c);
    if (newlyApplied > 0 || !adminExists) {
      needsSync = true;
    }
  }

  // Conditional seeding for empty tables (single-query check)
  const { seededAny } = await seedDatabase(c);
  if (seededAny) {
    needsSync = true;
  }

  return { needsSync };
}

async function initDatabase() {
  console.log("⏳ Initializing database...");

  const tursoUrl = env.TURSO_URL;
  const tursoToken = env.TURSO_TOKEN;
  const dbPath = resolveDbPath();
  const dbDir = path.dirname(dbPath);

  if (!tursoUrl) {
    if (!fs.existsSync(dbDir)) fs.mkdirSync(dbDir, { recursive: true });
  }

  const fileUrl = `file:${dbPath}`;
  const maxRetries = 5;
  const baseDelay = 150;
  let attempt = 0;

  let setupResult = { needsSync: false };
  while (true) {
    try {
      client = createLibSqlClient(tursoUrl, tursoToken, fileUrl);
      setupResult = (await runSetup(client)) || { needsSync: false };
      break;
    } catch (err) {
      attempt++;
      const errStr = String(err?.message || "") + " " + String(err?.code || "");
      const isCorrupt =
        errStr.includes("SQLITE_CORRUPT") ||
        errStr.includes("database disk image is malformed");

      if (isCorrupt && !tursoUrl) {
        console.error(
          `⚠️ Local SQLite database file is corrupted (${err.message}). Removing corrupt file and re-initializing database...`
        );
        try {
          if (client && typeof client.close === "function") {
            client.close();
          }
        } catch (closeErr) {}

        const filesToRemove = [
          dbPath,
          `${dbPath}-journal`,
          `${dbPath}-wal`,
          `${dbPath}-shm`,
        ];
        for (const f of filesToRemove) {
          if (fs.existsSync(f)) {
            try {
              fs.unlinkSync(f);
              console.log(`🗑️ Removed corrupt database file: ${f}`);
            } catch (rmErr) {
              console.error(`Failed to remove ${f}:`, rmErr.message);
            }
          }
        }

        client = createLibSqlClient(tursoUrl, tursoToken, fileUrl);
        setupResult = (await runSetup(client)) || { needsSync: false };
        break;
      }

      if (attempt >= maxRetries) {
        console.error(`❌ Database connection failed after ${attempt} attempts:`, err.message);
        throw err;
      }

      const backoff = Math.min(baseDelay * Math.pow(2, attempt - 1), 2000);
      console.warn(`⚠️ Database connection attempt ${attempt}/${maxRetries} failed: ${err.message}. Retrying in ${backoff}ms...`);
      await new Promise((resolve) => setTimeout(resolve, backoff));
    }
  }

  liveShim = makeShim(client);

  // Only sync category spec templates when schema/migrations/seeds actually changed
  if (setupResult.needsSync) {
    syncCategoryFields(db)
      .then(() => console.log("📊 Category spec templates auto-synchronized with product specs."))
      .catch((syncErr) => console.error("⚠️ Failed to auto-sync category fields:", syncErr.message));
  }

  console.log("✅ Database initialized successfully");
  return client;
}

async function checkDatabaseHealth() {
  if (!client) {
    return { healthy: false, error: "Database client not initialized" };
  }
  try {
    const start = Date.now();
    await client.execute("SELECT 1");
    const latencyMs = Date.now() - start;
    return { healthy: true, latencyMs };
  } catch (err) {
    return { healthy: false, error: err.message };
  }
}

async function closeDatabase() {
  if (client && typeof client.close === "function") {
    try {
      client.close();
    } catch (e) {
      /* ignore */
    }
    client = null;
    liveShim = null;
  }
}

module.exports = {
  db,
  initDatabase,
  checkDatabaseHealth,
  closeDatabase,
  getRawClient: () => client,
};
