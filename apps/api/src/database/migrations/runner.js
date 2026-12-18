/**
 * Database Migration Runner
 * Executes and logs schema migrations idempotently.
 */
const { logger } = require("../../config/logger");

const MIGRATION_LIST = [
  {
    name: "001_initial_schema",
    up: async () => {
      // Schema base initialized by getTableSchemas
    },
  },
  {
    name: "002_users_token_version",
    up: async (client) => {
      const info = await client.execute("PRAGMA table_info(users)");
      const cols = new Set(info.rows.map((r) => String(r[1] || r.name || "")));
      if (!cols.has("token_version")) {
        await client.execute("ALTER TABLE users ADD COLUMN token_version INTEGER DEFAULT 0");
      }
    },
  },
  {
    name: "003_products_legacy_columns",
    up: async (client) => {
      const info = await client.execute("PRAGMA table_info(products)");
      const cols = new Set(info.rows.map((r) => String(r[1] || r.name || "")));
      const missingAlters = [
        ["oldPrice", "ALTER TABLE products ADD COLUMN oldPrice TEXT"],
        ["discountRate", "ALTER TABLE products ADD COLUMN discountRate TEXT"],
        ["published", "ALTER TABLE products ADD COLUMN published INTEGER DEFAULT 1"],
        ["faqs", "ALTER TABLE products ADD COLUMN faqs TEXT DEFAULT '[]'"],
      ].filter(([col]) => !cols.has(col));

      for (const [, sql] of missingAlters) {
        await client.execute(sql);
      }
    },
  },
  {
    name: "004_inquiry_composite_indexes",
    up: async (client) => {
      await client.execute(
        "CREATE INDEX IF NOT EXISTS idx_inquiries_created_id ON inquiries(created_at DESC, id DESC)"
      );
      await client.execute(
        "CREATE INDEX IF NOT EXISTS idx_contact_messages_created_id ON contact_messages(created_at DESC, id DESC)"
      );
      await client.execute(
        "CREATE INDEX IF NOT EXISTS idx_products_public_created ON products(created_at DESC) WHERE (published = 1 OR published IS NULL)"
      );
    },
  },
];

const EXPECTED_MIGRATION_NAMES = MIGRATION_LIST.map((m) => m.name);

async function runMigrations(client) {
  let newlyApplied = 0;
  try {
    await client.execute(`CREATE TABLE IF NOT EXISTS _migrations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT UNIQUE NOT NULL,
      applied_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    const result = await client.execute("SELECT name FROM _migrations");
    const applied = new Set(result.rows.map((r) => r[0] || r.name));

    for (const m of MIGRATION_LIST) {
      if (!applied.has(m.name)) {
        logger.info(`Applying database migration: ${m.name}`);
        await m.up(client);
        await client.execute({
          sql: "INSERT OR IGNORE INTO _migrations (name) VALUES (?)",
          args: [m.name],
        });
        newlyApplied++;
      }
    }
  } catch (err) {
    logger.warn({ err }, "Database migration runner notice");
  }
  return { newlyApplied };
}

module.exports = { runMigrations, EXPECTED_MIGRATION_NAMES };
