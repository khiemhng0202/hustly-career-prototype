import { createApp } from "./app.mjs";
import express from "express";
import path from "node:path";
// Load .env (ANTHROPIC_API_KEY, AI_MODEL) if present. No dependency; ignore if missing.
try {
  process.loadEnvFile();
} catch {}
const app = await createApp();
const production = process.argv.includes("--production");
if (production) {
  app.use(express.static("dist"));
  app.get("/{*path}", (_req, res) =>
    res.sendFile("index.html", { root: path.resolve("dist") }),
  );
} else {
  const { createServer } = await import("vite");
  const vite = await createServer({
    server: { middlewareMode: true },
    appType: "spa",
  });
  app.use(vite.middlewares);
}
const port = Number(process.env.PORT) || 3000;
const server = app.listen(port, "127.0.0.1", () =>
  console.log(
    `Hustly local lab: http://127.0.0.1:${port} (local simulated API)`,
  ),
);
server.on("error", (error) => {
  console.error(error.message);
  process.exitCode = 1;
});
