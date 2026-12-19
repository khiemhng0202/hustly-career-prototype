// Public static demo: each visitor owns an isolated, browser-local sandbox.
// Local development uses the original Express API instead.
import { seed } from "../server/seed.mjs";
import {
  seedCareer,
  migrateCareer,
  careerView,
  careerAction,
} from "../shared/career.mjs";
import {
  buildExplainInput,
  ruleBasedExplanation,
  DISCLAIMER,
} from "../server/ai-explain.mjs";
import precomputed from "../shared/ai-demo-explanations.json";
const key = "hustly-public-prototype-v1";

export function installDemoApi() {
  const nativeFetch = globalThis.fetch.bind(globalThis);
  const initial = () => {
    const db = seed();
    db.profile = {
      ...db.profile,
      firstName: "Minh",
      lastName: "Anh",
      avatar: "",
      about: "Hồ sơ minh họa của prototype, không phải người dùng thật.",
      links: {},
    };
    db.career = seedCareer();
    return db;
  };
  let db;
  let loadError;
  try {
    const saved = localStorage.getItem(key);
    db = saved ? JSON.parse(saved) : initial();
    db.career = migrateCareer(db.career);
  } catch {
    db = initial();
    loadError =
      "Không đọc được dữ liệu đã lưu. Hãy xuất bản sao hoặc xóa dữ liệu của site trong cài đặt trình duyệt để thử lại.";
  }
  globalThis.fetch = async (input, options = {}) => {
    const target = new URL(
      typeof input === "string" ? input : input.url,
      location.origin,
    );
    if (
      target.origin !== location.origin ||
      !target.pathname.startsWith("/api/")
    )
      return nativeFetch(input, options);
    try {
      if (loadError) throw new Error(loadError);
      const method = options.method || "GET";
      const body = options.body ? JSON.parse(options.body) : {};
      const headers = new Headers(options.headers);
      const route = target.pathname.slice(4);
      let result;
      if (route === "/state") {
        const { career, ...state } = db;
        result = state;
      } else if (route === "/career" && method === "GET")
        result = careerView(
          db.career,
          headers.get("X-Demo-Role") || "student",
          target.searchParams.get("opportunity"),
        );
      else if (route.startsWith("/career/") && method === "POST") {
        const candidate = careerAction(
          structuredClone(db.career),
          headers.get("X-Demo-Role") || "student",
          route.split("/")[2],
          body,
        );
        const next = { ...db, career: candidate };
        localStorage.setItem(key, JSON.stringify(next));
        db = next;
        result = { ok: true };
      } else if (route === "/career-ai/explain" && method === "POST") {
        // No backend/key in the public demo: serve a precomputed explanation
        // when one exists for this candidate + opportunity, otherwise rules.
        const demoRole = headers.get("X-Demo-Role") || "student";
        if (demoRole !== "employer")
          throw Object.assign(
            new Error("Chỉ doanh nghiệp liên kết mới xem giải thích AI."),
            { status: 403 },
          );
        if (db.career.company.status !== "linked")
          throw Object.assign(
            new Error("Doanh nghiệp cần được Hustly duyệt liên kết trước."),
            { status: 403 },
          );
        const view = careerView(db.career, "employer", body.opportunityId);
        if (!view.candidates.some((c) => c.id === body.studentId))
          throw Object.assign(new Error("Không tìm thấy ứng viên có thể xem."), {
            status: 404,
          });
        const input = buildExplainInput(view, body.studentId, body.opportunityId);
        const pre = precomputed[`${body.studentId}:${body.opportunityId}`];
        result = pre
          ? { ...pre, source: "ai-precomputed", disclaimer: DISCLAIMER, cached: false }
          : {
              ...ruleBasedExplanation(input),
              disclaimer: DISCLAIMER,
              cached: false,
            };
      } else if (
        ["/settings", "/profile"].includes(route) &&
        method === "PATCH"
      ) {
        const field = route.slice(1);
        const next = { ...db, [field]: { ...db[field], ...body } };
        localStorage.setItem(key, JSON.stringify(next));
        db = next;
        result = db[field];
      } else if (route === "/auth/login" || route === "/auth/logout")
        result = { ok: true, mode: "demo" };
      else if (method === "GET")
        throw Object.assign(
          new Error(
            "Mục này không có trong prototype công khai. Chạy source local để dùng đầy đủ bản clone.",
          ),
          { status: 404 },
        );
      else
        throw Object.assign(
          new Error(
            "Bản công khai hỗ trợ đầy đủ khu vực Career. Chạy source local để thao tác ghi ở các chức năng clone cũ.",
          ),
          { status: 400 },
        );
      return Response.json(result);
    } catch (error) {
      return Response.json(
        { error: error.message },
        { status: error.status || 400 },
      );
    }
  };
}
