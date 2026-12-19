import { defineConfig } from "vite";

export default defineConfig({
  server: {
    watch: {
      // Recording/packaging can lock large files on Windows. They are outputs,
      // not application inputs, and must not be watched by the dev server.
      ignored: ["**/.local/**", "**/deliverables/**", "**/outputs/**"],
    },
  },
});
