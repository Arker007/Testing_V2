/**
 * Image Optimizer Infrastructure
 * Handles fail-closed magic-byte verification, WebP transcoding, and multi-resolution generation via Sharp.
 */
const fs = require("fs");

let sharpModule = undefined;
function getSharp() {
  if (sharpModule !== undefined) return sharpModule;
  try {
    sharpModule = require("sharp");
  } catch (err) {
    console.error("⚠️  Sharp module failed to load:", err.message);
    sharpModule = null;
  }
  return sharpModule;
}

/**
 * Lightweight zero-dependency magic-byte verifier so image verification fails closed even without Sharp.
 */
function inspectImageMagicBytes(filePath) {
  let fd;
  try {
    fd = fs.openSync(filePath, "r");
    const header = Buffer.alloc(16);
    const bytesRead = fs.readSync(fd, header, 0, 16, 0);
    if (bytesRead < 8) return null;

    // JPEG: FF D8 FF
    if (header[0] === 0xff && header[1] === 0xd8 && header[2] === 0xff) {
      return "jpeg";
    }
    // PNG: 89 50 4E 47 0D 0A 1A 0A
    if (
      header[0] === 0x89 &&
      header[1] === 0x50 &&
      header[2] === 0x4e &&
      header[3] === 0x47 &&
      header[4] === 0x0d &&
      header[5] === 0x0a &&
      header[6] === 0x1a &&
      header[7] === 0x0a
    ) {
      return "png";
    }
    // GIF87a / GIF89a
    const sig6 = header.slice(0, 6).toString("ascii");
    if (sig6 === "GIF87a" || sig6 === "GIF89a") {
      return "gif";
    }
    // WebP: RIFF....WEBP
    if (
      bytesRead >= 12 &&
      header.slice(0, 4).toString("ascii") === "RIFF" &&
      header.slice(8, 12).toString("ascii") === "WEBP"
    ) {
      return "webp";
    }
    return null;
  } catch {
    return null;
  } finally {
    if (fd !== undefined) {
      try {
        fs.closeSync(fd);
      } catch {
        // Ignore close error
      }
    }
  }
}

class ImageOptimizer {
  /**
   * Optimize image file to WebP and generate thumbnail/medium sizes.
   */
  async optimizeImage(finalPath) {
    const sharp = getSharp();
    if (!sharp) {
      return { finalPath, optimized: false };
    }

    let webpPath = finalPath;
    const extIndex = finalPath.lastIndexOf(".");
    if (extIndex !== -1) {
      webpPath = finalPath.substring(0, extIndex) + ".webp";
    } else {
      webpPath = finalPath + ".webp";
    }

    try {
      const metadata = await sharp(finalPath).metadata();
      let pipeline = sharp(finalPath);

      if (metadata.width > 1920) {
        pipeline = pipeline.resize(1920);
      }

      const tempWebpPath = webpPath + ".tmp";
      await pipeline.clone().webp({ quality: 80 }).toFile(tempWebpPath);

      if (fs.existsSync(webpPath)) {
        try {
          fs.unlinkSync(webpPath);
        } catch {
          // Ignore replace unlink errors
        }
      }
      fs.renameSync(tempWebpPath, webpPath);

      await pipeline
        .clone()
        .resize({ width: 400, withoutEnlargement: true })
        .webp({ quality: 70 })
        .toFile(webpPath.replace(".webp", "_thumb.webp"));

      await pipeline
        .clone()
        .resize({ width: 800, withoutEnlargement: true })
        .webp({ quality: 75 })
        .toFile(webpPath.replace(".webp", "_medium.webp"));

      if (finalPath !== webpPath && fs.existsSync(finalPath)) {
        try {
          fs.unlinkSync(finalPath);
        } catch {
          // Ignore original cleanup error
        }
      }

      return {
        finalPath: webpPath,
        optimized: true,
        thumbnailPath: webpPath.replace(".webp", "_thumb.webp"),
        mediumPath: webpPath.replace(".webp", "_medium.webp"),
      };
    } catch (err) {
      console.error("⚠️ Image optimization failed:", err.message);
      return { finalPath, optimized: false, error: err.message };
    }
  }

  async verifyImage(filePath) {
    const detectedFormat = inspectImageMagicBytes(filePath);
    if (!detectedFormat) {
      return { valid: false, error: "File magic bytes do not match an allowed image format" };
    }

    const sharp = getSharp();
    if (!sharp) {
      return { valid: true, metadata: { format: detectedFormat } };
    }

    try {
      const metadata = await sharp(filePath).metadata();
      const allowedFormats = new Set(["jpeg", "png", "webp", "gif"]);
      if (!metadata?.format || !allowedFormats.has(metadata.format)) {
        return { valid: false, error: "Unsupported or invalid image content" };
      }
      if (!metadata.width || !metadata.height) {
        return { valid: false, error: "Invalid image dimensions" };
      }
      return { valid: true, metadata };
    } catch {
      return { valid: false, error: "File is not a valid image" };
    }
  }

  isAvailable() {
    return Boolean(getSharp());
  }
}

module.exports = new ImageOptimizer();
