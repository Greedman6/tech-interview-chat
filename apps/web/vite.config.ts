import { reactRouter } from "@react-router/dev/vite";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";

const apiTarget = process.env.API_PROXY_TARGET ?? "http://localhost:3001";

export default defineConfig({
    plugins: [tailwindcss(), reactRouter()],
    css: {
        // Tailwind is handled by its Vite plugin; skip filesystem PostCSS config discovery.
        postcss: {},
    },
    resolve: {
        tsconfigPaths: true,
    },
    server: {
        proxy: {
            "/api": {
                target: apiTarget,
                changeOrigin: true,
            },
            "/health": {
                target: apiTarget,
                changeOrigin: true,
            },
        },
    },
});
