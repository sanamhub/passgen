import path from "node:path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import type { Plugin } from "vite";
import { defineConfig } from "vitest/config";
import { handleApiRequest } from "./src/utils/passwordApi";

/** Serves the public API during `npm run dev`, with the same code as Netlify. */
const devApi = (): Plugin => ({
  name: "dev-password-api",
  configureServer(server) {
    server.middlewares.use("/api", (req, res) => {
      const url = new URL(req.url ?? "/", "http://localhost");
      const { statusCode, headers, body } = handleApiRequest(
        req.method ?? "GET",
        url
      );
      res.writeHead(statusCode, headers).end(body);
    });
  },
});

export default defineConfig({
  server: { port: 4173 },
  plugins: [react(), tailwindcss(), devApi()],
  resolve: {
    alias: { "@": path.resolve(import.meta.dirname, "./src") },
  },
  test: {
    coverage: { include: ["src/utils/**", "netlify/**"] },
  },
});
