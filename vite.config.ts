import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  base: "/family-os/",
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      injectRegister: "auto",
      devOptions: {
        enabled: false
      },
      includeAssets: ["favicon.svg", "pwa-192.svg", "pwa-512.svg"],
      manifest: {
        name: "Family OS",
        short_name: "Family OS",
        description:
          "A private, mobile-first workspace for family plans, tasks, calendars, and finances.",
        theme_color: "#0f172a",
        background_color: "#f8fafc",
        display: "standalone",
        start_url: "/family-os/",
        scope: "/family-os/",
        orientation: "portrait-primary",
        categories: ["lifestyle", "productivity"],
        icons: [
          {
            src: "/family-os/pwa-192.svg",
            sizes: "192x192",
            type: "image/svg+xml",
            purpose: "any"
          },
          {
            src: "/family-os/pwa-512.svg",
            sizes: "512x512",
            type: "image/svg+xml",
            purpose: "any"
          }
        ]
      },
      workbox: {
        globPatterns: ["**/*.{js,css,html,svg,png,woff2}"],
        navigateFallback: "/family-os/index.html",
        navigateFallbackDenylist: [/^\/family-os\/(auth|api|rest|storage|functions)\//],
        runtimeCaching: []
      }
    })
  ]
});
