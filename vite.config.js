import { defineConfig, loadEnv } from "vite";
import vue from "@vitejs/plugin-vue";
import path from "path";
import { fileURLToPath } from "node:url";
import { categoryDiscovery } from "./categoryDiscovery.js";

const root = fileURLToPath(new URL(".", import.meta.url));

// https://vite.dev/config/
export default defineConfig(({ mode }) => ({
  plugins: [vue(), categoryDiscovery(loadEnv(mode, root).VITE_API_URL)],
  server: {
    port: 8080,
  },
  resolve: {
    alias: {
      "@": path.resolve(root, "src"),
    },
  },
}));
