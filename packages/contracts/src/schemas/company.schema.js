const { z } = require("zod");

const optionalSafeUrl = z
  .string()
  .trim()
  .max(1000)
  .refine(
    (val) => !val || val.startsWith("/") || /^https?:\/\//i.test(val),
    "Must be a valid relative path or http(s) URL"
  )
  .optional()
  .nullable()
  .or(z.literal(""));

const optionalEmail = z
  .string()
  .trim()
  .max(254)
  .refine(
    (val) => !val || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val),
    "Invalid email address"
  )
  .optional()
  .nullable()
  .or(z.literal(""));

const categoryPayloadSchema = z.object({
  id: z.string().trim().max(120).optional(),
  name: z
    .string({ required_error: "Category name is required" })
    .trim()
    .min(1, "Category name is required")
    .max(200),
  slug: z.string().trim().max(200).optional().nullable(),
  description: z.string().trim().max(5000).optional().nullable(),
  image: z.string().trim().max(1000).optional().nullable(),
  fields: z
    .union([
      z.string().max(50000),
      z.array(
        z.object({
          name: z.string().trim().min(1).max(120),
          label: z.string().trim().max(200).optional(),
          type: z.string().trim().max(50).optional(),
          placeholder: z.string().trim().max(300).optional(),
        }).passthrough()
      ),
    ])
    .optional()
    .nullable(),
});

const companyUpdateSchema = z.object({
  logo: optionalSafeUrl,
  name: z.string().trim().max(200).optional().nullable(),
  tagline: z.string().trim().max(300).optional().nullable(),
  description: z.string().trim().max(5000).optional().nullable(),
  established: z.string().trim().max(30).optional().nullable(),
  gstin: z.string().trim().max(40).optional().nullable(),
  phone: z.string().trim().max(60).optional().nullable(),
  whatsapp: z.string().trim().max(40).optional().nullable(),
  email: optionalEmail,
  address: z.string().trim().max(1000).optional().nullable(),
  city: z.string().trim().max(120).optional().nullable(),
  state: z.string().trim().max(120).optional().nullable(),
  pincode: z.string().trim().max(20).optional().nullable(),
  map_embed: optionalSafeUrl,
  website: optionalSafeUrl,
  linkedin: optionalSafeUrl,
  instagram: optionalSafeUrl,
  youtube: optionalSafeUrl,
});

const UNSAFE_KEYS = new Set(["__proto__", "constructor", "prototype"]);
const VALID_CONTENT_KEY = /^[a-zA-Z0-9_.-]{1,120}$/;

const contentUpdateSchema = z
  .record(
    z.string(),
    z.union([z.string().max(20000), z.number(), z.boolean(), z.null()])
  )
  .refine(
    (data) => {
      if (typeof data !== "object" || data === null || Array.isArray(data)) {
        return false;
      }
      const keys = Object.keys(data);
      if (keys.length > 250) return false;
      return keys.every((k) => !UNSAFE_KEYS.has(k) && VALID_CONTENT_KEY.test(k));
    },
    { message: "Invalid CMS content keys or payload size" }
  );

module.exports = {
  categoryPayloadSchema,
  companyUpdateSchema,
  contentUpdateSchema,
};
