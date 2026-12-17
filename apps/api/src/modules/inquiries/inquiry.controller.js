/**
 * Inquiry Controller
 * HTTP request/response handling for inquiries and contact routes.
 */
const inquiryService = require("./inquiry.service");

function parseBoundedPagination(query) {
  const rawLimit = Number.parseInt(query?.limit, 10);
  const rawOffset = Number.parseInt(query?.offset, 10);
  const limit = Number.isFinite(rawLimit) && rawLimit > 0 ? Math.min(rawLimit, 1000) : 1000;
  const offset = Number.isFinite(rawOffset) && rawOffset >= 0 ? rawOffset : 0;
  return { limit, offset };
}

class InquiryController {
  /**
   * POST /api/contact
   */
  async submitContactForm(req, res, next) {
    try {
      const result = await inquiryService.submitContactForm(req.validated ?? req.body);
      res.json(result);
    } catch (err) {
      next(err);
    }
  }

  /**
   * GET /api/contact
   */
  async getAllContactMessages(req, res, next) {
    try {
      const { limit, offset } = parseBoundedPagination(req.query);
      const result = await inquiryService.getAllContactMessages(limit, offset);
      res.setHeader("Cache-Control", "no-store");
      res.json(result);
    } catch (err) {
      next(err);
    }
  }

  /**
   * POST /api/inquiries
   */
  async submitProductInquiry(req, res, next) {
    try {
      const result = await inquiryService.submitProductInquiry(req.validated ?? req.body);
      res.json(result);
    } catch (err) {
      next(err);
    }
  }

  /**
   * GET /api/inquiries
   */
  async getAllInquiries(req, res, next) {
    try {
      const { limit, offset } = parseBoundedPagination(req.query);
      const result = await inquiryService.getAllInquiries(limit, offset);
      res.setHeader("Cache-Control", "no-store");
      res.json(result);
    } catch (err) {
      next(err);
    }
  }

  /**
   * DELETE /api/inquiries/:type/:id or DELETE /api/inquiries/:id
   */
  async deleteInquiry(req, res, next) {
    try {
      let { type, id } = req.params;
      if (!id && type) {
        id = type;
        type = req.query.type || req.query.source || req.body?.source || req.body?.type;
      }
      const result = await inquiryService.deleteInquiry(type, id);
      res.json(result);
    } catch (err) {
      next(err);
    }
  }

  /**
   * DELETE /api/contact/:id
   */
  async deleteContactMessage(req, res, next) {
    try {
      const { id } = req.params;
      const result = await inquiryService.deleteInquiry("contact_form", id);
      res.json(result);
    } catch (err) {
      next(err);
    }
  }
}

module.exports = new InquiryController();
