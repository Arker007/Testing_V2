/**
 * Content Service
 * Business logic for CMS site content with coalesced short-TTL caching.
 */
const contentRepository = require("./content.repository");
const contentMapper = require("./content.mapper");
const { getOrSet, invalidate } = require("../../infrastructure/cache/cache");

const CONTENT_TTL = 120; // 2 minutes with immediate write invalidation

class ContentService {
  /**
   * Get all CMS content.
   */
  async getAllContent() {
    const { value } = await getOrSet(
      "site_content",
      async () => {
        const rows = await contentRepository.findAll();
        return contentMapper.toDomain(rows);
      },
      CONTENT_TTL
    );
    return value;
  }

  /**
   * Bulk update CMS content.
   */
  async updateContent(updates) {
    if (!updates || typeof updates !== "object" || Array.isArray(updates)) {
      return { error: "Body must be a key/value object", status: 400 };
    }

    const statements = contentMapper.toPersistence(updates);
    await contentRepository.batchUpsert(statements);
    invalidate("site_content");

    return { success: true };
  }
}

module.exports = new ContentService();
