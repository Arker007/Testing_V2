import { api, API_ENDPOINTS } from "@/shared/api";

export const AuthService = {
  async login(username, password) {
    return api.post(API_ENDPOINTS.AUTH.LOGIN, { username, password });
  },

  async logout() {
    return api.post(API_ENDPOINTS.AUTH.LOGOUT, {});
  },

  async me() {
    return api.get(API_ENDPOINTS.AUTH.ME, { noDedupe: true });
  },

  async changePassword(currentPassword, newPassword) {
    return api.put(API_ENDPOINTS.AUTH.PASSWORD, { currentPassword, newPassword });
  },
};

export default AuthService;
