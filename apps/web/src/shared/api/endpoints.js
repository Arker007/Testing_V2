/**
 * API Endpoints Definitions (Canonical relative paths for `@/shared/api` client)
 */
export const API_ENDPOINTS = Object.freeze({
  PRODUCTS: "/products",
  CATEGORIES: "/categories",
  INQUIRIES: "/inquiries",
  CONTACT: "/contact",
  CONTENT: "/content",
  COMPANY: "/company",
  MEDIA: "/media",
  CERTIFICATIONS: "/certifications",
  STATS: "/stats",
  UPLOADS: "/upload/images",
  AUTH: Object.freeze({
    LOGIN: "/auth/login",
    LOGOUT: "/auth/logout",
    ME: "/auth/me",
    PASSWORD: "/auth/password",
  }),
});

export default API_ENDPOINTS;
