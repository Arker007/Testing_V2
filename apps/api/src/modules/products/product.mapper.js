/**
 * Product Mapper
 * Transforms raw database rows to domain entities and vice versa.
 */

function safeJsonParse(raw, fallback) {
  if (raw === null || raw === undefined || raw === "") {
    return fallback;
  }
  if (typeof raw !== "string") {
    return raw;
  }
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

/**
 * Maps a raw database row into a structured Product entity.
 */
function toDomain(row) {
  if (!row) return null;
  return {
    ...row,
    specifications: safeJsonParse(row.specifications, {}),
    features: safeJsonParse(row.features, []),
    faqs: safeJsonParse(row.faqs, []),
  };
}

/**
 * Prepares product parameters for database persistence.
 */
function toPersistence(data, seededSpecifications) {
  const p = data || {};
  return {
    id: p.id || "prod_" + Date.now(),
    name: p.name ?? null,
    category: p.category ?? null,
    type: p.type ?? null,
    description: p.description ?? null,
    image: p.image ?? null,
    price: p.price ?? null,
    oldPrice: p.oldPrice ?? null,
    discountRate: p.discountRate ?? null,
    moq: p.moq ?? null,
    capacity: p.capacity ?? null,
    dispatch: p.dispatch ?? null,
    customization: p.customization ?? null,
    technical_blurb: p.technical_blurb ?? null,
    applications: Array.isArray(p.applications)
      ? p.applications.join(", ")
      : (p.applications ?? null),
    specifications: JSON.stringify(seededSpecifications ?? safeJsonParse(p.specifications, {})),
    features: JSON.stringify(safeJsonParse(p.features, [])),
    faqs: JSON.stringify(safeJsonParse(p.faqs, [])),
    published: p.published !== undefined && p.published !== null ? (p.published ? 1 : 0) : 1,
  };
}

module.exports = {
  safeJsonParse,
  toDomain,
  toPersistence,
};
