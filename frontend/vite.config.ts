
import path from "node:path";
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwind from "@tailwindcss/vite";

export default defineConfig(({ mode }) => {
  const { VITE_BACKEND_URL = "http://localhost:4000" } = loadEnv(
    mode,
    process.cwd(),
    "",
  );

  return {
    plugins: [react(), tailwind()],

    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
      },
    },

    server: {
      port: 5173,
      proxy: {
        "/api": {
          target: VITE_BACKEND_URL,
          changeOrigin: true,
        },
        "/uploads": {
          target: VITE_BACKEND_URL,
          changeOrigin: true,
        },
      },
    },

    build: {
      rollupOptions: {
        output: {
          manualChunks: {
            "react-vendor": ["react", "react-dom", "react-router-dom"],
            "charts-vendor": ["recharts"],
            "forms-vendor": [
              "react-hook-form",
              "@hookform/resolvers",
              "zod",
            ],
          },
        },
      },
    },
  };
});
