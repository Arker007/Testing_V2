const { z } = require("zod");

const productFilterSchema = z
  .object({
    category: z.string().optional(),
    search: z.string().optional(),
    page: z.coerce.number().int().positive().optional().default(1),
    limit: z.coerce.number().int().positive().max(100).optional().default(20),
    sort: z.enum(["name", "created_at", "display_order"]).optional().default("display_order"),
    order: z.enum(["asc", "desc"]).optional().default("asc"),
  })
  .passthrough();

const productPayloadSchema = z.object({
  id: z.string().trim().max(120).optional(),
  name: z
    .string({ required_error: "Product name is required" })
    .trim()
    .min(1, "Product name is required")
    .max(200),
  category: z
    .string({ required_error: "Category is required" })
    .trim()
    .min(1, "Category is required")
    .max(120),
  slug: z.string().trim().min(1).max(200).optional().nullable(),
  category_id: z.union([z.string(), z.number()]).optional().nullable(),
  type: z.string().trim().max(200).optional().nullable(),
  description: z.string().trim().max(50000).optional().nullable(),
  short_description: z.string().trim().max(2000).optional().nullable(),
  image: z.string().trim().max(1000).optional().nullable(),
  price: z.union([z.string().max(200), z.number()]).optional().nullable(),
  oldPrice: z.union([z.string().max(200), z.number()]).optional().nullable(),
  discountRate: z.union([z.string().max(100), z.number()]).optional().nullable(),
  moq: z.string().trim().max(200).optional().nullable(),
  capacity: z.string().trim().max(200).optional().nullable(),
  dispatch: z.string().trim().max(200).optional().nullable(),
  customization: z.string().trim().max(1000).optional().nullable(),
  technical_blurb: z.string().trim().max(5000).optional().nullable(),
  applications: z.union([z.string().max(5000), z.array(z.string().max(300))]).optional().nullable(),
  specifications: z.union([z.string().max(50000), z.record(z.any())]).optional().nullable(),
  features: z.union([z.string().max(20000), z.array(z.string().max(500))]).optional().nullable(),
  faqs: z
    .union([
      z.string().max(50000),
      z.array(
        z.object({
          question: z.string().max(1000).optional(),
          answer: z.string().max(5000).optional(),
          q: z.string().max(1000).optional(),
          a: z.string().max(5000).optional(),
        })
      ),
    ])
    .optional()
    .nullable(),
  published: z.union([z.number().int().min(0).max(1), z.boolean()]).optional().nullable(),
  display_order: z.number().int().optional(),
  is_active: z.union([z.boolean(), z.number()]).optional(),
});

module.exports = {
  productFilterSchema,
  productPayloadSchema,
};
