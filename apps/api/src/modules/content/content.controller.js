/**
 * Content Controller
 * HTTP request/response handling for CMS content.
 */
const contentService = require("./content.service");
const { sendCachedJson } = require("../../infrastructure/cache/httpCache");

class ContentController {
  /**
   * GET /api/content
   */
  async getAllContent(req, res, next) {
    try {
      const content = await contentService.getAllContent();
      sendCachedJson(req, res, content, {
        maxAge: 60,
        swr: 300,
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * POST /api/content
   */
  async updateContent(req, res, next) {
    try {
      const result = await contentService.updateContent(req.validated ?? req.body);

      if (result.error) {
        return res.status(result.status || 400).json({ error: result.error });
      }

      res.json(result);
    } catch (err) {
      next(err);
    }
  }
}

module.exports = new ContentController();
