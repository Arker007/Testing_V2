import { api, API_ENDPOINTS } from "@/shared/api";

export const ContentService = {
  async getAll() {
    return api.get(API_ENDPOINTS.CONTENT);
  },

  async saveAll(payload) {
    return api.post(API_ENDPOINTS.CONTENT, payload);
  },

  async update(key, value) {
    return api.put(`${API_ENDPOINTS.CONTENT}/${encodeURIComponent(key)}`, { value });
  },

  async getCompany() {
    return api.get(API_ENDPOINTS.COMPANY);
  },

  async saveCompany(payload) {
    return api.post(API_ENDPOINTS.COMPANY, payload);
  },

  async uploadImage(file) {
    const formData = new FormData();
    formData.append("images", file);
    return api.post(API_ENDPOINTS.UPLOADS, formData);
  },
};

export default ContentService;
