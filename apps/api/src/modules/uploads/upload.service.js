/**
 * Upload Service
 * Business logic for processing uploaded image files.
 */
const path = require("path");
const uploadRepository = require("./upload.repository");
const uploadMapper = require("./upload.mapper");

const ALLOWED_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".gif", ".webp"]);

function sanitizeSlug(raw, maxLen = 50) {
  if (!raw || typeof raw !== "string") return null;
  const cleaned = raw
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, maxLen);
  return cleaned || null;
}

function assertWithinBase(baseDir, candidatePath) {
  const resolvedBase = path.resolve(baseDir);
  const resolvedTarget = path.resolve(candidatePath);
  if (
    resolvedTarget !== resolvedBase &&
    !resolvedTarget.startsWith(resolvedBase + path.sep)
  ) {
    throw new Error("Invalid upload target path");
  }
  return resolvedTarget;
}

class UploadService {
  /**
   * Process array of uploaded image files.
   */
  async processUploadedImages(files = [], body = {}) {
    if (!files || files.length === 0) {
      return { error: "No files uploaded", status: 400 };
    }

    const category = sanitizeSlug(body.category, 60);
    const itemName = sanitizeSlug(body.itemName, 50);
    const uploadsDir = path.resolve(uploadRepository.getUploadsDir());

    const processedUrls = [];
    for (let index = 0; index < files.length; index++) {
      const f = files[index];
      const originalPath = f.path;
      const ext = path.extname(f.originalname || "").toLowerCase();

      if (!ALLOWED_EXTENSIONS.has(ext)) {
        uploadRepository.deleteFile(originalPath);
        return { error: "Unsupported image file extension", status: 400 };
      }

      const verification = await uploadRepository.verifyImage(originalPath);
      if (!verification.valid) {
        uploadRepository.deleteFile(originalPath);
        return {
          error: verification.error || "Invalid image file content",
          status: 400,
        };
      }

      const timestamp = Date.now();
      const uniqueId = Math.round(Math.random() * 1e5);

      let baseName;
      if (itemName) {
        baseName = `${itemName}-${timestamp}-${index}`;
      } else if (category) {
        baseName = `${category}-${timestamp}-${uniqueId}`;
      } else {
        baseName = `${timestamp}-${uniqueId}`;
      }

      const newFilename = `${baseName}${ext}`;
      let targetDir = uploadsDir;
      let filename = newFilename;

      if (category) {
        targetDir = assertWithinBase(uploadsDir, path.join(uploadsDir, category));
        uploadRepository.ensureDir(targetDir);
        filename = `${category}/${newFilename}`;
      }

      const finalPath = assertWithinBase(
        uploadsDir,
        path.join(targetDir, newFilename)
      );
      uploadRepository.renameFile(originalPath, finalPath);

      const result = await uploadRepository.optimizeImage(
        finalPath,
        category,
        filename
      );

      processedUrls.push(uploadMapper.toDomain(result.finalPath, category));
    }

    return uploadMapper.toUploadResponse(processedUrls);
  }
}

module.exports = new UploadService();
