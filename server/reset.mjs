import { mkdir, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { seed } from "./seed.mjs";
const directory = path.resolve(".local");
await mkdir(directory, { recursive: true });
const dataFile = path.join(directory, "data.json");
const backup = path.join(directory, `data-backup-${Date.now()}.json`);
try {
  await rename(dataFile, backup);
  console.log("Previous data backed up to " + backup);
} catch (error) {
  if (error.code !== "ENOENT") throw error;
}
await writeFile(dataFile, JSON.stringify(seed(), null, 2));
console.log("Seed data restored. Restart the local server.");
