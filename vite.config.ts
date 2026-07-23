import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["icons/favicon.ico", "icons/icon-source.svg", "icons/apple-touch-icon-180x180.png"],
      manifest: {
        name: "Osteo-App",
        short_name: "Osteo-App",
        description: "Módulo clínico (Teste de Carga) e gestão de agendas para Osteopatas, Fisioterapeutas e Massagistas.",
        lang: "pt-PT",
        theme_color: "#0d9488",
        background_color: "#f8fafc",
        display: "standalone",
        orientation: "portrait",
        start_url: "/",
        scope: "/",
        icons: [
          { src: "icons/pwa-64x64.png", sizes: "64x64", type: "image/png" },
          { src: "icons/pwa-192x192.png", sizes: "192x192", type: "image/png" },
          { src: "icons/pwa-512x512.png", sizes: "512x512", type: "image/png" },
          {
            src: "icons/maskable-icon-512x512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable",
          },
        ],
      },
      workbox: {
        // App-shell: os dados clínicos vêm sempre do Supabase (network),
        // só o "shell" (HTML/JS/CSS/ícones) fica cacheado para arranque offline.
        globPatterns: ["**/*.{js,css,html,svg,png,ico}"],
        // O motor de análise de PDF (pdfjs-dist) só é carregado quando se
        // analisa um exame — não faz sentido pré-cachear os seus ~2,6 MB
        // no arranque da app para quem nunca usa o módulo de Exames.
        globIgnores: ["**/pdf-*.js", "**/pdf.worker-*.mjs"],
        runtimeCaching: [
          {
            urlPattern: /\/(pdf-.*\.js|pdf\.worker-.*\.mjs)$/,
            handler: "CacheFirst",
            options: {
              cacheName: "pdf-analise-cache",
              expiration: { maxEntries: 4, maxAgeSeconds: 60 * 60 * 24 * 30 },
            },
          },
        ],
      },
    }),
  ],
});
