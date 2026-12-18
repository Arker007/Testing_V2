/**
 * Centralized Environment Configuration Module
 * Validates and provides typed access to environment variables using Zod.
 */
const crypto = require("crypto");
const { z } = require("zod");

// Process-scoped fallback prevents forged tokens across restarts when no secret env var is set.
const EPHEMERAL_SECRET = crypto.randomBytes(32).toString("hex");

const envSchema = z.object({
  NODE_ENV: z
    .enum(["development", "production", "test"])
    .default("development"),
  PORT: z
    .union([z.string(), z.number()])
    .optional()
    .transform((val) => {
      if (typeof val === "number") return val;
      return val ? parseInt(val, 10) : 3000;
    }),
  TURSO_URL: z.string().optional(),
  TURSO_TOKEN: z.string().optional(),
  DB_PATH: z.string().optional(),
  JWT_SECRET: z.string().optional(),
  AUTH_TOKEN_SECRET: z.string().optional(),
  ALLOWED_ORIGINS: z.string().optional(),
  ADMIN_INITIAL_PASSWORD: z.string().optional(),
  UPLOADS_DIR: z.string().optional(),
});

function parseEnv(rawEnv = process.env) {
  const result = envSchema.safeParse(rawEnv);
  if (!result.success) {
    if (process.env.NODE_ENV !== "test") {
      const formatted = result.error.format();
      console.error("❌ Invalid environment variables configuration:", formatted);
    }
    throw new Error("Invalid environment configuration");
  }
  const data = result.data;
  const explicitSecret =
    (data.AUTH_TOKEN_SECRET && data.AUTH_TOKEN_SECRET.trim()) ||
    (data.JWT_SECRET && data.JWT_SECRET.trim()) ||
    "";
  const authSecretConfigured = Boolean(explicitSecret);

  // Never mint tokens with an ephemeral per-process secret in production;
  // leave JWT_SECRET empty so public endpoints boot while admin auth fails closed.
  const resolvedSecret = authSecretConfigured
    ? explicitSecret
    : data.NODE_ENV === "production"
      ? ""
      : EPHEMERAL_SECRET;

  return {
    ...data,
    IS_PROD: data.NODE_ENV === "production",
    IS_DEV: data.NODE_ENV === "development",
    IS_TEST: data.NODE_ENV === "test",
    AUTH_SECRET_CONFIGURED: authSecretConfigured,
    JWT_SECRET: resolvedSecret,
  };
}

const env = parseEnv(process.env);

if (env.IS_PROD && !env.AUTH_SECRET_CONFIGURED) {
  console.warn(
    "⚠️ AUTH_TOKEN_SECRET or JWT_SECRET is not set in production; public routes remain available while admin authentication is disabled."
  );
}

module.exports = {
  env,
  parseEnv,
  envSchema,
};

