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
  preview: {
    host: "0.0.0.0",
    allowedHosts: true,
  },
  build: {
    outDir: "dist",
    assetsDir: "assets",
    // Drop console noise / debugger statements from the production bundle.
    minify: "esbuild",
    target: "es2020",
    esbuild: { drop: ["debugger"], legalComments: "none" },
    rollupOptions: {
      output: {
        /* Keep the framework, the animation libraries and the Supabase SDK in
           their own long-lived chunks. The public site never downloads the
           dashboard code, and the admin screens reuse the cached vendor chunk. */
        manualChunks(id) {
          if (!id.includes("node_modules")) return;
          if (id.includes("@supabase") || id.includes("gotrue") || id.includes("postgrest"))
            return "supabase";
          if (id.includes("/vue/") || id.includes("vue-router") || id.includes("@vue/"))
            return "vue";
          if (id.includes("swiper")) return "swiper";
          if (id.includes("aos")) return "aos";
          return "vendor";
        },
        chunkFileNames: "assets/[name]-[hash].js",
        entryFileNames: "assets/[name]-[hash].js",
        assetFileNames: "assets/[name]-[hash][extname]",
      },
    },
  },
});
