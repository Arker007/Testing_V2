import { api, API_ENDPOINTS } from "@/shared/api";

export const InquiryService = {
  async getAll(params = {}) {
    return api.get(API_ENDPOINTS.INQUIRIES, { params });
  },

  async getById(id) {
    return api.get(`${API_ENDPOINTS.INQUIRIES}/${encodeURIComponent(id)}`);
  },

  async submit(payload) {
    return api.post(API_ENDPOINTS.INQUIRIES, payload);
  },

  async updateStatus(id, status) {
    return api.put(`${API_ENDPOINTS.INQUIRIES}/${encodeURIComponent(id)}/status`, { status });
  },

  async delete(id, source) {
    const resolvedSource =
      typeof source === "object" && source?.source ? source.source : source;
    if (resolvedSource !== "contact_form" && resolvedSource !== "product_inquiry") {
      throw new Error("Inquiry source is required to delete an inquiry");
    }
    return api.delete(`${API_ENDPOINTS.INQUIRIES}/${resolvedSource}/${encodeURIComponent(id)}`);
  },
};

export default InquiryService;
