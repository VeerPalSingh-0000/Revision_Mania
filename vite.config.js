import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["icons/favicon.svg", "Logo.png"],
      manifest: {
        name: "Abhyas — Revision planner for coding problems",
        short_name: "Abhyas",
        description: "Practice once. Remember always. Smart spaced-repetition revision planner for coding problems.",
        theme_color: "#0B0C10",
        background_color: "#0B0C10",
        display: "standalone",
        start_url: "/",
        icons: [
          {
            src: "icons/favicon.svg",
            sizes: "any",
            type: "image/svg+xml",
          },
          {
            src: "Logo.png",
            sizes: "192x192",
            type: "image/png",
          },
          {
            src: "Logo.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "any maskable",
          },
        ],
      },
      workbox: {
        globPatterns: ["**/*.{js,css,html,ico,png,svg,woff2}"],
      },
    }),
  ],
});
