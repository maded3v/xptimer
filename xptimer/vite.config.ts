import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  // Relative paths so Electron can load dist/index.html via file://
  base: "./",
  plugins: [react()],
});
