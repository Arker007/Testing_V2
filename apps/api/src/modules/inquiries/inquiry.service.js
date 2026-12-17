/**
 * Inquiry Service
 * Business logic for processing contact submissions and product inquiries.
 */
const inquiryRepository = require("./inquiry.repository");
const inquiryMapper = require("./inquiry.mapper");
const { invalidate } = require("../../infrastructure/cache/cache");
const { NotFoundError, ValidationError } = require("../../errors");

class InquiryService {
  /**
   * Process contact form submission.
   */
  async submitContactForm(data) {
    const normalized = inquiryMapper.normalizeInquiryData(data || {});
    const {
      name,
      email,
      subject,
      inquiryType,
      message,
      phone,
      productId,
    } = normalized;

    const resolvedSubject = (inquiryType || subject) ?? null;

    if (productId) {
      const formattedMessage = `[${resolvedSubject ?? "Inquiry"}] ${message ?? ""}`.trim();
      const result = await inquiryRepository.createInquiry({
        productId,
        name,
        email,
        phone,
        message: formattedMessage,
      });
      invalidate("stats");
      return { success: true, id: result.lastID, type: "inquiry" };
    } else {
      const result = await inquiryRepository.createContactMessage({
        name,
        email,
        subject: resolvedSubject,
        message,
      });
      invalidate("stats");
      return { success: true, id: result.lastID, type: "message" };
    }
  }

  /**
   * Get all contact form messages.
   */
  async getAllContactMessages(limit = 100, offset = 0) {
    const rows = await inquiryRepository.findAllContactMessages(limit, offset);
    const messages = rows.map((row) => inquiryMapper.normalizeInquiryData(row));
    return { messages };
  }

  /**
   * Process product inquiry submission.
   */
  async submitProductInquiry(data) {
    const normalized = inquiryMapper.normalizeInquiryData(data || {});
    const { productId, name, email, phone, message } = normalized;

    const result = await inquiryRepository.createInquiry({
      productId,
      name,
      email,
      phone,
      message,
    });
    invalidate("stats");

    return { success: true, id: result.lastID };
  }

  /**
   * Get all inquiries (product inquiries & contact messages paginated accurately in SQL).
   */
  async getAllInquiries(limit = 100, offset = 0) {
    const { rows, total } = await inquiryRepository.findAllCombined(limit, offset);
    const combined = rows.map((row) => inquiryMapper.normalizeInquiryData(row));

    return { inquiries: combined, total, limit, offset };
  }

  /**
   * Delete inquiry by explicit type and id.
   */
  async deleteInquiry(type, id) {
    const normType = String(type || "").toLowerCase().trim();

    if (normType === "contact_form" || normType === "contact" || normType === "message") {
      const result = await inquiryRepository.deleteContactMessage(id);
      if (!result || result.changes === 0) {
        throw new NotFoundError(`Contact message '${id}' not found`);
      }
      invalidate("stats");
      return { success: true, changes: result.changes, type: "contact_form" };
    }

    if (normType === "product_inquiry" || normType === "inquiry" || normType === "product") {
      const result = await inquiryRepository.deleteInquiry(id);
      if (!result || result.changes === 0) {
        throw new NotFoundError(`Product inquiry '${id}' not found`);
      }
      invalidate("stats");
      return { success: true, changes: result.changes, type: "product_inquiry" };
    }

    throw new ValidationError(
      "Explicit inquiry type ('product_inquiry' or 'contact_form') is required"
    );
  }
}

module.exports = new InquiryService();
