/**
 * Media Service
 * Business logic for media, safe local upload cleanup, and certifications with coalesced caching.
 */
const path = require("path");
const mediaRepository = require("./media.repository");
const mediaMapper = require("./media.mapper");
const storage = require("../../infrastructure/storage");
const { getOrSet, invalidate } = require("../../infrastructure/cache/cache");
const { NotFoundError } = require("../../errors");

const CERTIFICATIONS_TTL = 300; // 5 minutes

function cleanupLocalUploadVariants(urlOrFilename) {
  if (!urlOrFilename || typeof urlOrFilename !== "string") return;
  const normalized = urlOrFilename.replace(/^\/+/, "");
  if (!normalized.startsWith("uploads/products/")) return;

  const relFromProducts = normalized.slice("uploads/products/".length);
  const baseDir = path.resolve(storage.getUploadsDir("products"));
  const target = path.resolve(baseDir, relFromProducts);
  if (!target.startsWith(baseDir + path.sep)) return;

  storage.deleteFile(target);
  if (target.endsWith(".webp")) {
    storage.deleteFile(target.replace(/\.webp$/, "_thumb.webp"));
    storage.deleteFile(target.replace(/\.webp$/, "_medium.webp"));
  }
}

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
   * Delete a media record and safely remove local upload variants inside uploads base dir.
   */
  async deleteMedia(id) {
    const existing = await mediaRepository.findMediaById(id);
    if (!existing) {
      throw new NotFoundError(`Media record '${id}' not found`);
    }

    const result = await mediaRepository.deleteMedia(id);
    if (!result || result.changes === 0) {
      throw new NotFoundError(`Media record '${id}' not found`);
    }

    cleanupLocalUploadVariants(existing.url || existing.filename);
    invalidate("stats");
    return { success: true };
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
