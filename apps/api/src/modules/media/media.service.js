/**
 * Media Service
 * Business logic for media and certifications with coalesced caching.
 */
const mediaRepository = require("./media.repository");
const mediaMapper = require("./media.mapper");
const { getOrSet, invalidate } = require("../../infrastructure/cache/cache");

const CERTIFICATIONS_TTL = 300; // 5 minutes

class MediaService {
  /**
   * Get all media files.
   */
  async getAllMedia() {
    const rows = await mediaRepository.findAllMedia();
    const media = rows.map(mediaMapper.toMediaDomain);
    return { media };
  }

  /**
   * Create new media record.
   */
  async createMedia(mediaData) {
    const persistenceData = mediaMapper.toMediaPersistence(mediaData);
    const result = await mediaRepository.createMedia(persistenceData);
    invalidate("stats");
    return { success: true, id: result.lastID };
  }

  /**
   * Get all certifications (cached).
   */
  async getAllCertifications() {
    const { value } = await getOrSet(
      "certifications",
      async () => {
        const rows = await mediaRepository.findAllCertifications();
        return { certifications: rows.map(mediaMapper.toCertificationDomain) };
      },
      CERTIFICATIONS_TTL
    );
    return value;
  }
}

module.exports = new MediaService();
