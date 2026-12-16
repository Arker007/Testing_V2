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
  async submitContactForm(req, res) {
    try {
      const result = await inquiryService.submitContactForm(req.body);
      res.json(result);
    } catch {
      res.status(500).json({ error: "Failed to submit contact form" });
    }
  }

  /**
   * GET /api/contact
   */
  async getAllContactMessages(req, res) {
    try {
      const { limit, offset } = parseBoundedPagination(req.query);
      const result = await inquiryService.getAllContactMessages(limit, offset);
      res.setHeader("Cache-Control", "no-store");
      res.json(result);
    } catch {
      res.status(500).json({ error: "Failed to load contact messages" });
    }
  }

  /**
   * POST /api/inquiries
   */
  async submitProductInquiry(req, res) {
    try {
      const result = await inquiryService.submitProductInquiry(req.body);
      res.json(result);
    } catch {
      res.status(500).json({ error: "Failed to submit inquiry" });
    }
  }

  /**
   * GET /api/inquiries
   */
  async getAllInquiries(req, res) {
    try {
      const { limit, offset } = parseBoundedPagination(req.query);
      const result = await inquiryService.getAllInquiries(limit, offset);
      res.setHeader("Cache-Control", "no-store");
      res.json(result);
    } catch {
      res.status(500).json({ error: "Failed to load inquiries" });
    }
  }

  /**
   * DELETE /api/inquiries/:type/:id or DELETE /api/inquiries/:id
   */
  async deleteInquiry(req, res) {
    try {
      let { type, id } = req.params;
      if (!id && type) {
        id = type;
        type = req.query.type || req.query.source || req.body?.source || req.body?.type;
      }
      const result = await inquiryService.deleteInquiry(type, id);

      if (result.error) {
        return res.status(result.status || 400).json({ error: result.error });
      }

      res.json(result);
    } catch {
      res.status(500).json({ error: "Failed to delete inquiry" });
    }
  }

  /**
   * DELETE /api/contact/:id
   */
  async deleteContactMessage(req, res) {
    try {
      const { id } = req.params;
      const result = await inquiryService.deleteInquiry("contact_form", id);

      if (result.error) {
        return res.status(result.status || 400).json({ error: result.error });
      }

      res.json(result);
    } catch {
      res.status(500).json({ error: "Failed to delete contact message" });
    }
  }
}

module.exports = new InquiryController();
