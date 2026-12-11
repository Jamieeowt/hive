import process from "node:process";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// export default defineConfig({
//   plugins: [react(), tailwindcss()],
//   server: {
//     proxy: {
//       "/api": {
//         target: "http://localhost/hive",
//         changeOrigin: true,
//       },
//     },
//   },
//   optimizeDeps: {
//     exclude: ["maplibre-gl"],
//   },
// });

export default defineConfig(({ command }) => ({
  base:
    command === "build" && !process.env.VERCEL
      ? process.env.VITE_BASE_PATH || "/hive/app/"
      : "/",
  plugins: [react(), tailwindcss()],
  server: {
    proxy: {
      "/api": {
        target: process.env.VITE_API_PROXY_TARGET || "http://localhost/hive",
        changeOrigin: true,
      },
    },
  },
  optimizeDeps: { exclude: ["maplibre-gl"] },
}));