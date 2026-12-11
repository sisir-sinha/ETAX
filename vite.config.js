import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";

// SPA: Vercel serves index.html for every route (see vercel.json rewrite),
// so the vue-router history mode works with clean URLs like /service/vat-consultancy.
export default defineConfig({
  plugins: [vue()],
  server: {
    host: "0.0.0.0",
    // The preview proxy serves the app from https://<port>-<sandbox>.e2b.app
    allowedHosts: true,
  },
  build: {
    outDir: "dist",
    assetsDir: "assets",
  },
});
