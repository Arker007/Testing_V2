import { z } from "zod";
import { INQUIRY_STATUS } from "../enums/index.mjs";

export const inquirySchema = z
  .object({
    name: z
      .string({ required_error: "Name is required" })
      .trim()
      .min(1, "Name is required"),
    email: z
      .string({ required_error: "Email is required" })
      .trim()
      .email("Invalid email format"),
    message: z
      .string({ required_error: "Message is required" })
      .trim()
      .min(1, "Message is required"),
    phone: z.string().optional().nullable(),
    subject: z.string().optional().nullable(),
    inquiry_type: z.string().optional().nullable(),
    inquiryType: z.string().optional().nullable(),
    product_id: z.union([z.string(), z.number()]).optional().nullable(),
    productId: z.union([z.string(), z.number()]).optional().nullable(),
    company: z.string().optional().nullable(),
    quantity: z.union([z.string(), z.number()]).optional().nullable(),
  })
  .passthrough();

export const inquiryStatusUpdateSchema = z.object({
  status: z.enum(Object.values(INQUIRY_STATUS)),
});

export const productFilterSchema = z
  .object({
    category: z.string().optional(),
    search: z.string().optional(),
    page: z.coerce.number().int().positive().optional().default(1),
    limit: z.coerce.number().int().positive().max(100).optional().default(20),
    sort: z.enum(["name", "created_at", "display_order"]).optional().default("display_order"),
    order: z.enum(["asc", "desc"]).optional().default("asc"),
  })
  .passthrough();

export const productPayloadSchema = z.object({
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

export const categoryPayloadSchema = z.object({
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

export const companyUpdateSchema = z.object({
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

export const contentUpdateSchema = z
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
