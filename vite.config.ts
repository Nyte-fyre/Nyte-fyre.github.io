import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";

// base "./" keeps asset paths relative, so the same build works on
// GitHub Pages (/<repo>/), Cloudflare Pages and Netlify without changes.
export default defineConfig({
  base: "./",
  plugins: [react(), tailwindcss()],
});
