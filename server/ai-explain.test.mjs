import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import path from "node:path";
import os from "node:os";
import { seedCareer, careerView } from "../shared/career.mjs";
import {
  buildExplainInput,
  explainMatch,
  validateExplanation,
  ruleBasedExplanation,
} from "./ai-explain.mjs";
import { createApp } from "./app.mjs";

const inputFor = (career, studentId = "student-demo", oppId = "opp-frontend") =>
  buildExplainInput(careerView(career, "employer", oppId), studentId, oppId);

test("buildExplainInput excludes identity and is stable across name/gender changes", () => {
  const input = inputFor(seedCareer());
  const json = JSON.stringify(input);
  assert.ok(!json.includes("Minh Anh")); // name excluded
  assert.ok(!json.includes("minhanh@example.com")); // email excluded
  assert.ok(!json.includes("yêu thích xây dựng")); // headline/bio excluded
  assert.ok(input.evidence.length >= 1);
  assert.ok(input.evidence.every((e) => !("name" in e)));

  const renamed = seedCareer();
  renamed.students[0].name = "Người Khác";
  renamed.students[0].gender = "khác";
  renamed.students[0].avatar = "/x.png";
  assert.deepEqual(inputFor(renamed), input); // payload unchanged
});

test("validateExplanation drops bad citations, strips scores, never emits score keys", () => {
  const input = inputFor(seedCareer());
  const realId = input.evidence[0].id;
  const raw = JSON.stringify({
    summary: "Phù hợp 95% với cơ hội. Có kinh nghiệm cuộc thi liên quan.",
    points: [
      { text: "Có cuộc thi lĩnh vực Công nghệ.", basis: "self-declared", evidenceIds: [realId] },
      { text: "Điểm kỹ thuật 8/10.", basis: "verified", evidenceIds: [realId] },
      { text: "Không rõ nguồn.", basis: "verified", evidenceIds: ["unknown-id"] },
      { text: "Thiếu id.", basis: "self-reported", evidenceIds: [] },
      { text: "Quan tâm hình thức thực tập.", basis: "student-preference", evidenceIds: [] },
      { text: "Cơ sở sai.", basis: "made-up", evidenceIds: [realId] },
    ],
    gaps: ["Thiếu lĩnh vực dữ liệu."],
    source: "ai",
    technicalScore: 9,
  });
  const valid = validateExplanation(raw, input);
  const texts = valid.points.map((p) => p.text);
  assert.ok(texts.includes("Có cuộc thi lĩnh vực Công nghệ.")); // valid kept
  assert.ok(texts.includes("Quan tâm hình thức thực tập.")); // preference kept without ids
  assert.ok(!texts.some((t) => t.includes("8/10"))); // score sentence stripped -> point dropped
  assert.ok(!texts.includes("Không rõ nguồn.")); // unknown id dropped
  assert.ok(!texts.includes("Thiếu id.")); // missing id (non-preference) dropped
  assert.ok(!texts.includes("Cơ sở sai.")); // invalid basis dropped
  assert.ok(!valid.summary.includes("95%")); // percentage stripped from summary
  assert.equal(valid.source, "ai");

  const keys = new Set();
  const walk = (o) => {
    if (Array.isArray(o)) o.forEach(walk);
    else if (o && typeof o === "object")
      for (const k of Object.keys(o)) {
        keys.add(k);
        walk(o[k]);
      }
  };
  walk(valid);
  for (const bad of ["score", "technicalScore", "fit", "rating"])
    assert.ok(!keys.has(bad), `must not emit key ${bad}`);
});

test("ruleBasedExplanation cites real evidence and reports gaps", () => {
  const input = inputFor(seedCareer());
  const rules = ruleBasedExplanation(input);
  assert.equal(rules.source, "rules");
  assert.ok(rules.points.length >= 1);
  assert.ok(rules.points.every((p) => ["verified", "self-declared", "student-preference"].includes(p.basis)));
  const cited = rules.points.find((p) => p.evidenceIds.includes(input.evidence[0].id));
  assert.ok(cited, "a point cites the candidate's real competition record");
  // Opportunity asks for a field the candidate lacks -> gap (opp-data = Dữ liệu).
  const dataInput = inputFor(seedCareer(), "student-demo", "opp-data");
  assert.ok(ruleBasedExplanation(dataInput).gaps.length >= 1);
});

test("explainMatch sends an identity-free payload and throws on every failure mode", async () => {
  const input = inputFor(seedCareer());
  let sentBody;
  const okFetch = async (url, opts) => {
    sentBody = JSON.parse(opts.body);
    assert.equal(url, "https://api.anthropic.com/v1/messages");
    assert.equal(opts.headers["x-api-key"], "test-key");
    assert.equal(opts.headers["anthropic-version"], "2023-06-01");
    return {
      ok: true,
      json: async () => ({
        content: [
          { type: "text", text: JSON.stringify({ summary: "ok", points: [], gaps: [], source: "ai" }) },
        ],
      }),
    };
  };
  const raw = await explainMatch(input, { apiKey: "test-key", fetchImpl: okFetch });
  assert.ok(raw.includes("summary"));
  assert.ok(!JSON.stringify(sentBody).includes("Minh Anh")); // nothing identifying on the wire

  await assert.rejects(() => explainMatch(input, { apiKey: "" })); // missing key
  await assert.rejects(() =>
    explainMatch(input, { apiKey: "k", fetchImpl: async () => ({ ok: false, status: 500 }) }),
  ); // HTTP error
  await assert.rejects(() =>
    explainMatch(input, {
      apiKey: "k",
      timeoutMs: 10,
      fetchImpl: (_u, opts) =>
        new Promise((_res, rej) =>
          opts.signal.addEventListener("abort", () => rej(new Error("aborted"))),
        ),
    }),
  ); // timeout
  assert.equal(validateExplanation("not json at all", input).points.length, 0); // invalid JSON
});

test("explain route enforces role/linked/discoverability and caches", async () => {
  const temp = await mkdtemp(path.join(os.tmpdir(), "hustly-ai-"));
  const dataFile = path.join(temp, "data.json");
  delete process.env.ANTHROPIC_API_KEY; // force the rule-based path, no network
  const app = await createApp({ dataFile });
  const server = app.listen(0, "127.0.0.1");
  await new Promise((r) => server.once("listening", r));
  const base = `http://127.0.0.1:${server.address().port}/api`;
  const explain = async (role, body) => {
    const r = await fetch(base + "/career-ai/explain", {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Demo-Role": role },
      body: JSON.stringify(body),
    });
    return { status: r.status, body: await r.json() };
  };
  const good = { studentId: "student-demo", opportunityId: "opp-frontend" };
  try {
    assert.equal((await explain("student", good)).status, 403);
    assert.equal((await explain("reviewer", good)).status, 403);
    assert.equal(
      (await explain("employer", { studentId: "nope", opportunityId: "opp-frontend" })).status,
      404,
    );
    const first = await explain("employer", good);
    assert.equal(first.status, 200);
    assert.equal(first.body.source, "rules");
    assert.equal(first.body.cached, false);
    assert.ok(first.body.points.length >= 1);
    assert.ok(first.body.disclaimer.includes("technical review"));
    assert.equal(first.body.technicalScore, undefined);
    const second = await explain("employer", good);
    assert.equal(second.body.cached, true); // served from the in-memory cache

    // Unlinking the company revokes access.
    await fetch(base + "/career/company", {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Demo-Role": "employer" },
      body: JSON.stringify({
        name: "Demo Co",
        industry: "Tech",
        website: "https://example.com",
        representative: "Rep",
        about: "Hồ sơ doanh nghiệp minh họa.",
      }),
    });
    assert.equal((await explain("employer", good)).status, 403);
  } finally {
    await new Promise((r) => server.close(r));
    await rm(temp, { recursive: true, force: true });
  }
});
