/**
 * Company Validator
 * Delegates to canonical strict @vishal/contracts companyUpdateSchema.
 */
const path = require("path");

let contracts;
try {
  contracts = require("@vishal/contracts");
} catch {
  contracts = require(path.resolve(__dirname, "../../../../../packages/contracts"));
}

module.exports = {
  validateCompanyUpdate: contracts.companyUpdateSchema,
};
