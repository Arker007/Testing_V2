/**
 * Company Controller
 * HTTP request/response handling for company info endpoints.
 */
const companyService = require("./company.service");

class CompanyController {
  /**
   * GET /api/company
   */
  async getCompanyInfo(req, res) {
    try {
      const company = await companyService.getCompanyInfo();
      res.setHeader(
        "Cache-Control",
        "public, max-age=60, stale-while-revalidate=300"
      );
      res.json(company);
    } catch {
      res.status(500).json({ error: "Failed to load company info" });
    }
  }

  /**
   * POST /api/company
   */
  async updateCompanyInfo(req, res) {
    try {
      const result = await companyService.updateCompanyInfo(req.body);
      res.json(result);
    } catch {
      res.status(500).json({ error: "Failed to update company info" });
    }
  }
}

module.exports = new CompanyController();
