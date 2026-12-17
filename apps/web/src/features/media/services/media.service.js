import { api, API_ENDPOINTS } from "@/shared/api";

export const MediaService = {
  async getAll() {
    return api.get(API_ENDPOINTS.MEDIA);
  },

  async upload(files) {
    const formData = new FormData();
    files.forEach((file) => formData.append("images", file));
    return api.post(API_ENDPOINTS.UPLOADS, formData);
  },

  async create(payload) {
    return api.post(API_ENDPOINTS.MEDIA, payload);
  },

  async delete(id) {
    return api.delete(`${API_ENDPOINTS.MEDIA}/${encodeURIComponent(id)}`);
  },
};

export default MediaService;
