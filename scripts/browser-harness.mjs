import { chromium } from "@playwright/test";
import { existsSync } from "node:fs";
import { mkdtemp, rm, readdir } from "node:fs/promises";
import path from "node:path";
import os from "node:os";
import express from "express";
import { createApp } from "../server/app.mjs";

export async function launchBrowser() {
  const explicit = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH;
  if (explicit)
    return chromium.launch({ executablePath: explicit, headless: true });
  try {
    return await chromium.launch({ headless: true });
  } catch (error) {
    // Reuse a compatible Chromium installed on this machine, if available.
    const root = path.join(
      process.env.LOCALAPPDATA || path.join(os.homedir(), "AppData/Local"),
      "ms-playwright",
    );
    const versions = await readdir(root).catch(() => []);
    const choices = versions
      .filter((v) => /^chromium-\d+$/.test(v))
      .sort((a, b) => Number(b.slice(9)) - Number(a.slice(9)));
    for (const version of choices) {
      const executablePath = path.join(
        root,
        version,
        "chrome-win64/chrome.exe",
      );
      if (existsSync(executablePath))
        return chromium.launch({ executablePath, headless: true });
    }
    throw error;
  }
}

export async function startHarness({ staticMode = false } = {}) {
  const directory = await mkdtemp(path.join(os.tmpdir(), "hustly-browser-"));
  const app = staticMode
    ? express()
    : await createApp({ dataFile: path.join(directory, "data.json") });
  app.use(express.static("dist"));
  app.get("/{*path}", (_req, res) =>
    res.sendFile("index.html", { root: path.resolve("dist") }),
  );
  const server = app.listen(0, "127.0.0.1");
  await new Promise((resolve) => server.once("listening", resolve));
  const browser = await launchBrowser();
  return {
    browser,
    baseURL: `http://127.0.0.1:${server.address().port}`,
    async close() {
      await browser.close();
      await new Promise((resolve) => server.close(resolve));
      await rm(directory, { recursive: true, force: true });
    },
  };
}
