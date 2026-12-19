// AI match explanation for Hustly Career.
// Node-free on purpose: the browser-only static demo imports buildExplainInput
// and ruleBasedExplanation from here too. Only explainMatch touches the network,
// and it uses fetch/AbortController (available in Node 20.19+ and browsers).
import { resultLabel } from "../shared/career.mjs";

export const MODEL_DEFAULT = "claude-haiku-4-5";

// Fixed, always shown with every explanation.
export const DISCLAIMER =
  "Giải thích do AI tạo dựa trên lịch sử cuộc thi. Không phải đánh giá năng lực. Doanh nghiệp vẫn thực hiện technical review.";

export const SYSTEM_PROMPT =
  "Bạn hỗ trợ doanh nghiệp đọc lịch sử cuộc thi của ứng viên cho một cơ hội cụ thể. Chỉ dùng dữ liệu được cung cấp. Giải thích vì sao các cuộc thi liên quan hoặc chưa liên quan đến cơ hội, mỗi ý phải dẫn id bản ghi cuộc thi. Kết quả đội không phải năng lực cá nhân. Tự nhận xét chỉ là lời sinh viên tự kể, phải ghi rõ là tự nhận xét. Kết quả chưa xác nhận phải ghi là tự khai. Không chấm điểm, không xếp hạng, không đưa phần trăm phù hợp, không kết luận trình độ kỹ thuật, không khuyên tuyển hay loại. Trả về JSON đúng schema, tiếng Việt, ngắn gọn.";

const BASES = ["verified", "self-declared", "self-reported", "student-preference"];

// basis for a result record: confirmed by Hustly -> verified, otherwise self-declared.
const evidenceBasis = (e) => (e.verified ? "verified" : "self-declared");

// Build the model input purely from what an employer may already see.
// `view` must be careerView(db.career, "employer", opportunityId).
export function buildExplainInput(view, studentId, opportunityId) {
  const opportunity =
    (view.opportunities || []).find((o) => o.id === opportunityId) ||
    (view.opportunities || [])[0] ||
    null;
  const candidate = (view.candidates || []).find((c) => c.id === studentId);
  if (!opportunity || !candidate) return null;
  const evidence = candidate.evidence.map((e) => ({
    id: e.id,
    title: e.title,
    field: e.field,
    date: e.activityDate,
    rank: e.rank ?? null,
    totalTeams: e.totalTeams ?? null,
    rankingUnit: e.rankingUnit || "đội",
    award: e.award || "",
    result: resultLabel(e),
    status: e.status,
    verified: e.status === "verified",
    hasSource: !!e.url,
  }));
  // Self-assessment is the student's own words; always marked self-reported.
  const selfAssessment = candidate.evidence
    .map((e) => ({
      evidenceId: e.id,
      role: e.role || "",
      contribution: e.contribution || "",
      initiative: e.initiative || "",
      outcome: e.outcome || "",
      learned: e.learning || "",
    }))
    .filter((s) => s.role || s.contribution || s.initiative || s.outcome || s.learned);
  return {
    opportunity: {
      id: opportunity.id,
      title: opportunity.title,
      type: opportunity.type,
      tags: opportunity.tags || [],
      description: opportunity.description || "",
      requirements: opportunity.requirements || "",
      location: opportunity.location || "",
    },
    evidence,
    selfAssessment,
    preferences: {
      types: candidate.types || [],
      location: candidate.location || "",
      available: candidate.available || "",
    },
    // The existing matchCandidate checks, included as context for the model.
    match: candidate.match || null,
  };
}

// Drop any sentence that states a percentage or an "x/10" style score.
const scorePattern = /%|\b\d+(?:[.,]\d+)?\s*\/\s*10\b/;
function stripScores(value) {
  const sentences = String(value || "")
    .split(/(?<=[.!?。])\s+/)
    .map((s) => s.trim())
    .filter((s) => s && !scorePattern.test(s));
  return sentences.join(" ").trim();
}

// Defensive parse + schema enforcement. `raw` may be a model string or an object.
// Points without a valid cited evidence id are dropped (except student-preference).
export function validateExplanation(raw, input) {
  const validIds = new Set((input?.evidence || []).map((e) => e.id));
  let parsed = raw;
  if (typeof raw === "string") {
    const start = raw.indexOf("{");
    const end = raw.lastIndexOf("}");
    try {
      parsed = start >= 0 && end > start ? JSON.parse(raw.slice(start, end + 1)) : {};
    } catch {
      parsed = {};
    }
  }
  if (!parsed || typeof parsed !== "object") parsed = {};
  const points = [];
  for (const p of Array.isArray(parsed.points) ? parsed.points : []) {
    if (!p || typeof p !== "object") continue;
    const basis = BASES.includes(p.basis) ? p.basis : null;
    if (!basis) continue;
    const text = stripScores(p.text);
    if (!text) continue;
    const evidenceIds = (Array.isArray(p.evidenceIds) ? p.evidenceIds : []).filter(
      (id) => validIds.has(id),
    );
    if (basis !== "student-preference" && !evidenceIds.length) continue;
    points.push({ text, basis, evidenceIds });
    if (points.length >= 5) break;
  }
  const summary = stripScores(parsed.summary)
    .split(/(?<=[.!?。])\s+/)
    .slice(0, 2)
    .join(" ")
    .trim();
  const gaps = (Array.isArray(parsed.gaps) ? parsed.gaps : [])
    .map((g) => stripScores(g))
    .filter(Boolean)
    .slice(0, 3);
  return { summary, points, gaps, source: "ai" };
}

// Deterministic fallback built from the matchCandidate inputs. Same shape.
export function ruleBasedExplanation(input) {
  const points = [];
  const gaps = [];
  const prefs = input.preferences || {};
  for (const tag of input.opportunity.tags) {
    const matches = input.evidence.filter((e) => e.field === tag);
    if (matches.length) {
      const verified = matches.some((e) => e.verified);
      points.push({
        text: `Có cuộc thi lĩnh vực ${tag}: ${matches
          .map((e) => `${e.title} (${e.result})`)
          .join("; ")}. Kết quả đội, không phải năng lực cá nhân.`,
        basis: verified ? "verified" : "self-declared",
        evidenceIds: matches.map((e) => e.id),
      });
    } else {
      gaps.push(`Chưa có cuộc thi lĩnh vực ${tag} trong hồ sơ.`);
    }
  }
  if ((prefs.types || []).includes(input.opportunity.type))
    points.push({
      text: `Sinh viên quan tâm hình thức ${input.opportunity.type}.`,
      basis: "student-preference",
      evidenceIds: [],
    });
  if (
    input.opportunity.location === "Remote" ||
    prefs.location === input.opportunity.location
  )
    points.push({
      text: `Địa điểm phù hợp: ${input.opportunity.location}.`,
      basis: "student-preference",
      evidenceIds: [],
    });
  else if (input.opportunity.location)
    gaps.push(
      `Địa điểm mong muốn (${prefs.location || "chưa rõ"}) khác với cơ hội (${input.opportunity.location}).`,
    );
  const summary = `${points.length} điểm liên quan dựa trên lịch sử cuộc thi và mong muốn, cho cơ hội ${input.opportunity.title}. Không chấm điểm năng lực; doanh nghiệp vẫn thực hiện technical review.`;
  return { summary, points: points.slice(0, 5), gaps: gaps.slice(0, 3), source: "rules" };
}

// Calls the Anthropic Messages API with plain fetch. Returns the raw model text
// (validateExplanation parses it). Throws on missing key, HTTP error or timeout;
// the caller falls back to ruleBasedExplanation.
export async function explainMatch(
  input,
  { apiKey, model, fetchImpl = fetch, timeoutMs = 15000 } = {},
) {
  if (!apiKey) throw new Error("Thiếu ANTHROPIC_API_KEY.");
  const modelId = model || MODEL_DEFAULT;
  const userText =
    `Dữ liệu (JSON):\n${JSON.stringify(input)}\n\n` +
    'Trả về DUY NHẤT một JSON object đúng schema sau, không kèm chữ nào khác:\n' +
    '{"summary": string (tối đa 2 câu), "points": [{"text": string, "basis": "verified"|"self-declared"|"self-reported"|"student-preference", "evidenceIds": string[]}], "gaps": string[], "source": "ai"}\n' +
    "Mỗi point (trừ basis student-preference) phải có evidenceIds là id bản ghi cuộc thi có trong dữ liệu.";
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetchImpl("https://api.anthropic.com/v1/messages", {
      method: "POST",
      signal: controller.signal,
      headers: {
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
        "content-type": "application/json",
      },
      body: JSON.stringify({
        model: modelId,
        max_tokens: 800,
        system: SYSTEM_PROMPT,
        messages: [{ role: "user", content: userText }],
      }),
    });
    if (!res.ok) throw new Error(`Anthropic HTTP ${res.status}`);
    const data = await res.json();
    return (data.content || [])
      .filter((b) => b && b.type === "text")
      .map((b) => b.text)
      .join("");
  } finally {
    clearTimeout(timer);
  }
}
