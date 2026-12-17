/**
 * Company Controller
 * HTTP request/response handling for company info endpoints.
 */
const companyService = require("./company.service");
const { sendCachedJson } = require("../../infrastructure/cache/httpCache");

class CompanyController {
  /**
   * GET /api/company
   */
  async getCompanyInfo(req, res, next) {
    try {
      const company = await companyService.getCompanyInfo();
      sendCachedJson(req, res, company, {
        maxAge: 60,
        swr: 300,
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * POST /api/company
   */
  async updateCompanyInfo(req, res, next) {
    try {
      const result = await companyService.updateCompanyInfo(req.validated ?? req.body);
      res.json(result);
    } catch (err) {
      next(err);
    }
  }
}

module.exports = new CompanyController();
