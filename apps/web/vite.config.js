import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { VitePWA } from "vite-plugin-pwa";
import path from "path";

export default defineConfig(({ mode }) => {
  // Expose env vars so the proxy target can be overridden in .env.local
  const env = loadEnv(mode, process.cwd(), "");
  const backendOrigin = env.VITE_API_URL || "http://localhost:3000";

  return {
    plugins: [
      react(),
      tailwindcss(),
      VitePWA({
        registerType: "autoUpdate",
        injectRegister: "script-defer",
        includeAssets: ["favicon.png", "apple-touch-icon.png", "icon.svg"],
        manifest: {
          id: "/",
          name: "Vishal Enterprise",
          short_name: "Vishal Ent",
          description:
            "Industrial recycled plastic pallets, lumber, and circular manufacturing solutions.",
          theme_color: "#78BF45",
          background_color: "#061A26",
          display: "standalone",
          start_url: "/",
          scope: "/",
          icons: [
            {
              src: "/pwa-192x192.png",
              sizes: "192x192",
              type: "image/png",
              purpose: "any",
            },
            {
              src: "/pwa-512x512.png",
              sizes: "512x512",
              type: "image/png",
              purpose: "any",
            },
            {
              src: "/pwa-maskable-512x512.png",
              sizes: "512x512",
              type: "image/png",
              purpose: "maskable",
            },
          ],
        },
        workbox: {
          globPatterns: ["**/*.{js,css,html,ico,png,svg,webp,woff,woff2}"],
          navigateFallback: "/index.html",
          navigateFallbackDenylist: [/^\/api\//, /^\/uploads\//],
          runtimeCaching: [
            {
              urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
              handler: "CacheFirst",
              options: {
                cacheName: "google-fonts-cache",
                expiration: {
                  maxEntries: 10,
                  maxAgeSeconds: 60 * 60 * 24 * 365,
                },
                cacheableResponse: { statuses: [0, 200] },
              },
            },
            {
              urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
              handler: "CacheFirst",
              options: {
                cacheName: "gstatic-fonts-cache",
                expiration: {
                  maxEntries: 20,
                  maxAgeSeconds: 60 * 60 * 24 * 365,
                },
                cacheableResponse: { statuses: [0, 200] },
              },
            },
            {
              urlPattern: /\/uploads\/.*/i,
              handler: "StaleWhileRevalidate",
              options: {
                cacheName: "catalog-media-swr",
                expiration: {
                  maxEntries: 200,
                  maxAgeSeconds: 60 * 60 * 24 * 30,
                },
                cacheableResponse: { statuses: [0, 200] },
              },
            },
            {
              urlPattern: /\/api\/(auth|inquiries|contact|stats|upload|settings).*/i,
              handler: "NetworkOnly",
            },
            {
              urlPattern: /\/api\/(products|categories|content|company|certifications).*/i,
              handler: "StaleWhileRevalidate",
              method: "GET",
              options: {
                cacheName: "public-catalog-api-swr",
                expiration: {
                  maxEntries: 80,
                  maxAgeSeconds: 60 * 5,
                },
                cacheableResponse: { statuses: [200] },
              },
            },
          ],
        },
        devOptions: {
          enabled: true,
          type: "module",
        },
      }),
    ],
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
        "@features": path.resolve(__dirname, "./src/features"),
        "@pages": path.resolve(__dirname, "./src/pages"),
        "@shared": path.resolve(__dirname, "./src/shared"),
        "@assets": path.resolve(__dirname, "./src/assets"),
        "@app": path.resolve(__dirname, "./src/app"),
        "@vishal/contracts": path.resolve(__dirname, "../../packages/contracts/src/index.mjs"),
        "@contracts": path.resolve(__dirname, "../../packages/contracts/src/index.mjs"),
      },
    },
    server: {
      port: 3000,
      host: "0.0.0.0",
      allowedHosts: true,
      proxy: {
        "/api": {
          target: backendOrigin,
          changeOrigin: true,
        },
        "/uploads": {
          target: backendOrigin,
          changeOrigin: true,
        },
      },
    },
    build: {
      target: "es2022", // modern browsers — substantially smaller, faster native execution
      cssCodeSplit: true, // each route chunk gets only the CSS it needs
      reportCompressedSize: false, // skip gzip stat pass → faster builds
      assetsInlineLimit: 4096, // inline assets < 4 kB as base64
      chunkSizeWarningLimit: 600,
      rollupOptions: {
        output: {
          manualChunks(id) {
            // Core React runtime — always cached
            if (
              id.includes("node_modules/react/") ||
              id.includes("node_modules/react-dom/")
            ) {
              return "react-vendor";
            }
            // Router
            if (id.includes("node_modules/react-router")) return "router";
            
            // Animation library
            if (id.includes("node_modules/motion")) {
              return "motion-vendor";
            }

            // Icons library
            if (id.includes("node_modules/@iconify")) {
              return "icons-vendor";
            }

            // Rich text editor (Admin-only)
            if (id.includes("node_modules/quill")) {
              return "admin-editor-vendor";
            }

            // Sanitizer
            if (id.includes("node_modules/dompurify")) {
              return "sanitizer-vendor";
            }

            // Contracts and Validation
            if (id.includes("packages/contracts") || id.includes("node_modules/zod")) {
              return "contracts-vendor";
            }
          },
        },
      },
    },
    test: {
      globals: true,
      environment: "jsdom",
      pool: "vmThreads",
      setupFiles: "./src/test/setup.js",
    },
  };
});
