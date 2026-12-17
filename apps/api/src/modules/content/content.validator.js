/**
 * Content Validator
 * Delegates to canonical bounded @vishal/contracts contentUpdateSchema.
 */
const path = require("path");

let contracts;
try {
  contracts = require("@vishal/contracts");
} catch {
  contracts = require(path.resolve(__dirname, "../../../../../packages/contracts"));
}

module.exports = {
  validateContentUpdate: contracts.contentUpdateSchema,
};
