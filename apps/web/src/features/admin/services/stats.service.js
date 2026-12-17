import { api, API_ENDPOINTS } from "@/shared/api";

export const StatsService = {
  async getSummary() {
    try {
      return await api.get(API_ENDPOINTS.STATS);
    } catch {
      return null;
    }
  },
};

export default StatsService;
