/**
 * Media Controller
 * HTTP request/response handling for media and certifications endpoints.
 */
const mediaService = require("./media.service");

class MediaController {
  /**
   * GET /api/media
   */
  async getAllMedia(req, res) {
    try {
      const result = await mediaService.getAllMedia();
      res.setHeader("Cache-Control", "private, no-store");
      res.json(result);
    } catch {
      res.status(500).json({ error: "Failed to load media" });
    }
  }

  /**
   * POST /api/media
   */
  async createMedia(req, res) {
    try {
      const result = await mediaService.createMedia(req.body);
      res.json(result);
    } catch {
      res.status(500).json({ error: "Failed to create media record" });
    }
  }

  /**
   * GET /api/certifications
   */
  async getAllCertifications(req, res) {
    try {
      const result = await mediaService.getAllCertifications();
      res.setHeader("Cache-Control", "public, max-age=120, stale-while-revalidate=600");
      res.json(result);
    } catch {
      res.status(500).json({ error: "Failed to load certifications" });
    }
  }
}

module.exports = new MediaController();
