import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
    plugins: [react()],

    server: {
        proxy: {
            "/api": {
                target: "https://localhost:62230",
                changeOrigin: true,
                secure: false
            },

            "/login": {
                target: "https://localhost:62230",
                changeOrigin: true,
                secure: false
            }
        }
    }
});