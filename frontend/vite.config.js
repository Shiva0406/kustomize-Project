import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Vite serves the React app during local development.
export default defineConfig({
  plugins: [react()],
  server: {
    // Forward /api requests to the local API when running npm run dev.
    proxy: { "/api": "http://localhost:3000" }
  }
});
