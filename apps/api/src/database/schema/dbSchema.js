/**
 * Table Creation Schemas for LibSQL / SQLite
 */

function getTableSchemas(hashedPassword) {
  return [
    {
      sql: `CREATE TABLE IF NOT EXISTS products (
              id TEXT PRIMARY KEY,
              name TEXT NOT NULL,
              category TEXT,
              type TEXT,
              description TEXT,
              image TEXT,
              price TEXT,
              moq TEXT,
              capacity TEXT,
              dispatch TEXT,
              customization TEXT,
              technical_blurb TEXT,
              applications TEXT,
              specifications TEXT DEFAULT '{}',
              features TEXT DEFAULT '[]',
              published INTEGER DEFAULT 1,
              created_at DATETIME DEFAULT CURRENT_TIMESTAMP
          )`,
      args: [],
    },
    {
      sql: `CREATE TABLE IF NOT EXISTS categories (
              id TEXT PRIMARY KEY,
              name TEXT NOT NULL,
              slug TEXT UNIQUE,
              description TEXT,
              image TEXT,
              fields TEXT DEFAULT '[]',
              created_at DATETIME DEFAULT CURRENT_TIMESTAMP
          )`,
      args: [],
    },
    {
      sql: `CREATE TABLE IF NOT EXISTS users (
              id INTEGER PRIMARY KEY AUTOINCREMENT,
              username TEXT UNIQUE NOT NULL,
              password TEXT NOT NULL,
              role TEXT DEFAULT 'admin',
              token_version INTEGER DEFAULT 0,
              created_at DATETIME DEFAULT CURRENT_TIMESTAMP
          )`,
      args: [],
    },
    {
      sql: `CREATE TABLE IF NOT EXISTS contact_messages (
              id INTEGER PRIMARY KEY AUTOINCREMENT,
              name TEXT,
              email TEXT,
              subject TEXT,
              message TEXT,
              created_at DATETIME DEFAULT CURRENT_TIMESTAMP
          )`,
      args: [],
    },
    {
      sql: `CREATE TABLE IF NOT EXISTS inquiries (
              id INTEGER PRIMARY KEY AUTOINCREMENT,
              product_id TEXT,
              name TEXT,
              email TEXT,
              phone TEXT,
              message TEXT,
              created_at DATETIME DEFAULT CURRENT_TIMESTAMP
          )`,
      args: [],
    },
    {
      sql: `CREATE TABLE IF NOT EXISTS media (
              id INTEGER PRIMARY KEY AUTOINCREMENT,
              filename TEXT,
              url TEXT,
              created_at DATETIME DEFAULT CURRENT_TIMESTAMP
          )`,
      args: [],
    },
    {
      sql: `CREATE TABLE IF NOT EXISTS certifications (
              id TEXT PRIMARY KEY,
              name TEXT,
              logo TEXT,
              description TEXT
          )`,
      args: [],
    },
    {
      sql: `CREATE TABLE IF NOT EXISTS site_content (
              id INTEGER PRIMARY KEY AUTOINCREMENT,
              section TEXT,
              key TEXT UNIQUE,
              value TEXT,
              type TEXT DEFAULT 'text'
          )`,
      args: [],
    },
    {
      sql: `CREATE TABLE IF NOT EXISTS company_info (
              id INTEGER PRIMARY KEY,
              data TEXT DEFAULT '{}'
          )`,
      args: [],
    },
    {
      sql: `CREATE TABLE IF NOT EXISTS _migrations (
              id INTEGER PRIMARY KEY AUTOINCREMENT,
              name TEXT UNIQUE NOT NULL,
              applied_at DATETIME DEFAULT CURRENT_TIMESTAMP
          )`,
      args: [],
    },
    {
      sql: `INSERT OR IGNORE INTO users (username, password, role) VALUES (?, ?, ?)`,
      args: ["admin", hashedPassword, "admin"],
    },
    {
      sql: `CREATE INDEX IF NOT EXISTS idx_products_category ON products(category)`,
      args: [],
    },
    {
      sql: `CREATE INDEX IF NOT EXISTS idx_products_published ON products(published)`,
      args: [],
    },
    {
      sql: `CREATE INDEX IF NOT EXISTS idx_products_created_at ON products(created_at DESC)`,
      args: [],
    },
    {
      sql: `CREATE INDEX IF NOT EXISTS idx_categories_slug ON categories(slug)`,
      args: [],
    },
    {
      sql: `CREATE INDEX IF NOT EXISTS idx_products_published_created ON products(published, created_at DESC)`,
      args: [],
    },
    {
      sql: `CREATE INDEX IF NOT EXISTS idx_inquiries_product_id ON inquiries(product_id)`,
      args: [],
    },
    {
      sql: `CREATE INDEX IF NOT EXISTS idx_inquiries_created_at ON inquiries(created_at DESC)`,
      args: [],
    },
    {
      sql: `CREATE INDEX IF NOT EXISTS idx_contact_messages_created_at ON contact_messages(created_at DESC)`,
      args: [],
    },
    {
      sql: `CREATE INDEX IF NOT EXISTS idx_site_content_section ON site_content(section)`,
      args: [],
    },
    {
      sql: `CREATE INDEX IF NOT EXISTS idx_site_content_key ON site_content(key)`,
      args: [],
    },
    {
      sql: `CREATE INDEX IF NOT EXISTS idx_products_search ON products(published, category, name)`,
      args: [],
    },
    {
      sql: `CREATE INDEX IF NOT EXISTS idx_inquiries_email_phone ON inquiries(email, phone)`,
      args: [],
    },
    {
      sql: `CREATE INDEX IF NOT EXISTS idx_products_public_created ON products(created_at DESC) WHERE (published = 1 OR published IS NULL)`,
      args: [],
    },
    {
      sql: `CREATE INDEX IF NOT EXISTS idx_media_created_at ON media(created_at DESC)`,
      args: [],
    },
    {
      sql: `CREATE INDEX IF NOT EXISTS idx_inquiries_created_id ON inquiries(created_at DESC, id DESC)`,
      args: [],
    },
    {
      sql: `CREATE INDEX IF NOT EXISTS idx_contact_messages_created_id ON contact_messages(created_at DESC, id DESC)`,
      args: [],
    },
  ];
}

module.exports = { getTableSchemas };
