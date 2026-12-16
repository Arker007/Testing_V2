/**
 * Stats Service
 * Business logic layer for system statistics with coalesced short-TTL caching.
 */
const statsRepository = require("./stats.repository");
const statsMapper = require("./stats.mapper");
const { getOrSet } = require("../../infrastructure/cache/cache");

const STATS_TTL = 30; // seconds — invalidated on product/category/media/inquiry mutations

class StatsService {
  async getDashboardStats() {
    const { value } = await getOrSet(
      "stats",
      async () => {
        const [products, categories, media, inquiries] = await Promise.all([
          statsRepository.countProducts(),
          statsRepository.countCategories(),
          statsRepository.countMedia(),
          statsRepository.countInquiries(),
        ]);

        return statsMapper.toDashboardStatsDTO({
          products,
          categories,
          media,
          inquiries,
          recycledTons: 5000,
          clients: 200,
        });
      },
      STATS_TTL
    );

    return value;
  }
}

module.exports = new StatsService();
