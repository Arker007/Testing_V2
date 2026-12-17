import { api, API_ENDPOINTS } from "@/shared/api";

export const ContactService = {
  async submit(payload) {
    return api.post(API_ENDPOINTS.CONTACT, payload);
  },
};

export default ContactService;
