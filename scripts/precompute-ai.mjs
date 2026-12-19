// Precompute AI match explanations for the static public demo (which has no
// backend and must never ship an API key). Runs explainMatch locally over the
// seed data for every candidate x opportunity pair and writes the result to
// shared/ai-demo-explanations.json. Needs ANTHROPIC_API_KEY locally.
// NOT run during build:demo — invoke explicitly with `npm run ai:precompute`.
import { writeFile } from "node:fs/promises";
import { seedCareer, careerView } from "../shared/career.mjs";
import {
  buildExplainInput,
  explainMatch,
  validateExplanation,
  ruleBasedExplanation,
} from "../server/ai-explain.mjs";

try {
  process.loadEnvFile();
} catch {}

const apiKey = process.env.ANTHROPIC_API_KEY;
if (!apiKey) {
  console.error("Cần ANTHROPIC_API_KEY (đặt trong .env) để precompute.");
  process.exit(1);
}

const career = seedCareer();
const out = {};
for (const opp of career.opportunities) {
  const view = careerView(career, "employer", opp.id);
  for (const candidate of view.candidates) {
    const input = buildExplainInput(view, candidate.id, opp.id);
    let explanation;
    try {
      const raw = await explainMatch(input, {
        apiKey,
        model: process.env.AI_MODEL,
      });
      explanation = validateExplanation(raw, input);
      if (!explanation.points.length) explanation = ruleBasedExplanation(input);
    } catch (error) {
      console.warn(`Fallback rules cho ${candidate.id}:${opp.id} — ${error.message}`);
      explanation = ruleBasedExplanation(input);
    }
    out[`${candidate.id}:${opp.id}`] = {
      summary: explanation.summary,
      points: explanation.points,
      gaps: explanation.gaps,
      source: "ai",
    };
  }
}

await writeFile(
  new URL("../shared/ai-demo-explanations.json", import.meta.url),
  JSON.stringify(out, null, 2) + "\n",
);
console.log(`Đã ghi ${Object.keys(out).length} giải thích vào shared/ai-demo-explanations.json`);
