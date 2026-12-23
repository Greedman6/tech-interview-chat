import { reactRouter } from "@react-router/dev/vite";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [tailwindcss(), reactRouter()],
  css: {
    // Tailwind is handled by its Vite plugin; skip filesystem PostCSS config discovery.
    postcss: {},
  },
  resolve: {
    tsconfigPaths: true,
  },
});
