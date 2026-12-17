const { inquirySchema, inquiryStatusUpdateSchema } = require("./inquiry.schema");
const { productFilterSchema, productPayloadSchema } = require("./product.schema");
const {
  categoryPayloadSchema,
  companyUpdateSchema,
  contentUpdateSchema,
} = require("./company.schema");

module.exports = {
  inquirySchema,
  inquiryStatusUpdateSchema,
  productFilterSchema,
  productPayloadSchema,
  categoryPayloadSchema,
  companyUpdateSchema,
  contentUpdateSchema,
};
