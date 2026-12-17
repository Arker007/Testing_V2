/**
 * Media Controller
 * HTTP request/response handling for media and certifications endpoints.
 */
const mediaService = require("./media.service");

class MediaController {
  /**
   * GET /api/media
   */
  async getAllMedia(req, res, next) {
    try {
      const result = await mediaService.getAllMedia();
      res.setHeader("Cache-Control", "private, no-store");
      res.json(result);
    } catch (err) {
      next(err);
    }
  }

  /**
   * POST /api/media
   */
  async createMedia(req, res, next) {
    try {
      const result = await mediaService.createMedia(req.validated ?? req.body);
      res.json(result);
    } catch (err) {
      next(err);
    }
  }

  /**
   * DELETE /api/media/:id
   */
  async deleteMedia(req, res, next) {
    try {
      const result = await mediaService.deleteMedia(req.params.id);
      res.json(result);
    } catch (err) {
      next(err);
    }
  }

  /**
   * GET /api/certifications
   */
  async getAllCertifications(req, res, next) {
    try {
      const result = await mediaService.getAllCertifications();
      res.setHeader("Cache-Control", "public, max-age=120, stale-while-revalidate=600");
      res.json(result);
    } catch (err) {
      next(err);
    }
  }
}

module.exports = new MediaController();
