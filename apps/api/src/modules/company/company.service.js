/**
 * Company Service
 * Business logic for company information with coalesced short-TTL caching.
 */
const companyRepository = require("./company.repository");
const companyMapper = require("./company.mapper");
const { getOrSet, invalidate } = require("../../infrastructure/cache/cache");

const COMPANY_TTL = 120; // 2 minutes with immediate write invalidation

class CompanyService {
  /**
   * Get company info.
   */
  async getCompanyInfo() {
    const { value } = await getOrSet(
      "company_info",
      async () => {
        const row = await companyRepository.find();
        return companyMapper.toDomain(row);
      },
      COMPANY_TTL
    );
    return value;
  }

  /**
   * Update company info (merges with existing).
   */
  async updateCompanyInfo(updates) {
    const existingRow = await companyRepository.find();
    const existingData = companyMapper.toDomain(existingRow);
    const newData = { ...existingData, ...(updates || {}) };

    const dataString = companyMapper.toPersistence(newData);
    await companyRepository.upsert(dataString);
    invalidate("company_info");

    return { success: true, company: newData };
  }
}

module.exports = new CompanyService();
