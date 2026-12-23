/// <reference types="vitest/config" />
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  test: { include: ["src/**/*.test.ts"] },
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      injectRegister: false,
      manifest: {
        name: "Chaukas — scam checker",
        short_name: "Chaukas",
        description: "Check SMS, WhatsApp and UPI messages for scams. Runs on your phone.",
        theme_color: "#3D3BBF",
        background_color: "#eef1f6",
        display: "standalone",
        start_url: "/",
        icons: [
          { src: "/pwa-192.png", sizes: "192x192", type: "image/png" },
          { src: "/pwa-512.png", sizes: "512x512", type: "image/png" },
          { src: "/pwa-512.png", sizes: "512x512", type: "image/png", purpose: "any maskable" },
        ],
        // Installed on Android, Chaukas appears in the Share menu: share a message straight into it.
        share_target: { action: "/", method: "GET", params: { title: "title", text: "text", url: "url" } },
      },
      workbox: {
        globPatterns: ["**/*.{js,mjs,css,html,svg,png}"],
        globIgnores: ["ocr/**"],
        maximumFileSizeToCacheInBytes: 3 * 1024 * 1024,
        navigateFallbackDenylist: [/^\/ocr\//],
        runtimeCaching: [
          { urlPattern: ({ url }) => url.pathname.startsWith("/ocr/"), handler: "CacheFirst", options: { cacheName: "chaukas-ocr", cacheableResponse: { statuses: [0, 200] } } },
          { urlPattern: ({ url }) => url.pathname.startsWith("/assets/") && url.pathname.endsWith(".wasm"), handler: "CacheFirst", options: { cacheName: "chaukas-ai", cacheableResponse: { statuses: [0, 200] } } },
        ],
      },
    }),
  ],
});
