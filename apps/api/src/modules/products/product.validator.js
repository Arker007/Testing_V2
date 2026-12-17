/**
 * Product Validator
 * Delegates to canonical @vishal/contracts productPayloadSchema.
 */
const path = require("path");

let contracts;
try {
  contracts = require("@vishal/contracts");
} catch {
  contracts = require(path.resolve(__dirname, "../../../../../packages/contracts"));
}

module.exports = {
  validateProduct: contracts.productPayloadSchema,
};
