/**
 * Category Validator
 * Delegates to canonical @vishal/contracts categoryPayloadSchema.
 */
const path = require("path");

let contracts;
try {
  contracts = require("@vishal/contracts");
} catch {
  contracts = require(path.resolve(__dirname, "../../../../../packages/contracts"));
}

module.exports = {
  validateCategory: contracts.categoryPayloadSchema,
};
