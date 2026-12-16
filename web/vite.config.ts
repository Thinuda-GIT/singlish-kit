import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  base: "./",
  plugins: [
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["icon.svg"],
      manifest: {
        name: "singlish-kit",
        short_name: "Singlish",
        description:
          "Type Sinhala in English letters and convert FM / DL font text to Unicode, offline.",
        theme_color: "#7a1f2b",
        background_color: "#faf8f5",
        display: "standalone",
        start_url: "./",
        icons: [{ src: "icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any maskable" }],
      },
    }),
  ],
});
