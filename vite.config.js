import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ mode }) => ({
  base: mode === "xampp" ? "/apsi-site/" : "/",
  plugins: [react()],
  server: {
    port: 5173,
    open: false,
    proxy: {
      "/api": {
        target: "https://apsi-cg.fred-bialard.workers.dev",
        changeOrigin: true,
      },
    },
  },
}));
