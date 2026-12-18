/**
 * Database Seeder Service
 * Populates initial default records and seeds.
 */
const { defaultCategories, defaultProducts, defaultCompany } = require("./dbSeeds");

async function seedDatabase(client) {
  let seededAny = false;

  try {
    const check = await client.execute(`
      SELECT
        (SELECT COUNT(*) FROM categories) AS categoriesCount,
        (SELECT COUNT(*) FROM products) AS productsCount,
        (SELECT COUNT(*) FROM company_info) AS companyCount
    `);
    const row = check.rows[0] || {};
    const categoriesCount = Number(row[0] ?? row.categoriesCount ?? 0);
    const productsCount = Number(row[1] ?? row.productsCount ?? 0);
    const companyCount = Number(row[2] ?? row.companyCount ?? 0);

    if (categoriesCount === 0 && defaultCategories.length > 0) {
      console.log("🌱 Seeding default product categories...");
      await client.batch(
        defaultCategories.map((cat) => ({
          sql: "INSERT INTO categories (id, name, slug, description, image, fields) VALUES (?, ?, ?, ?, ?, ?)",
          args: [cat.id, cat.name, cat.slug, cat.description, cat.image, cat.fields],
        })),
        "write"
      );
      seededAny = true;
      console.log("✅ Seeded default categories");
    }

    if (productsCount === 0 && defaultProducts.length > 0) {
      console.log("🌱 Seeding default products...");
      await client.batch(
        defaultProducts.map((p) => ({
          sql: `INSERT INTO products (id, name, category, type, description, image, price, moq, capacity, dispatch, customization, technical_blurb, applications, specifications, features, published)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          args: [
            p.id, p.name, p.category, p.type, p.description, p.image, p.price,
            p.moq, p.capacity, p.dispatch, p.customization, p.technical_blurb,
            p.applications, p.specifications, p.features, p.published,
          ],
        })),
        "write"
      );
      seededAny = true;
      console.log("✅ Seeded default products");
    }

    if (companyCount === 0) {
      console.log("🌱 Seeding default company info...");
      await client.execute({
        sql: "INSERT INTO company_info (id, data) VALUES (1, ?)",
        args: [JSON.stringify(defaultCompany)],
      });
      seededAny = true;
      console.log("✅ Seeded default company info");
    }
  } catch (seedErr) {
    console.error("⚠️ Database seed check error:", seedErr.message);
  }

  return { seededAny };
}

module.exports = { seedDatabase };
