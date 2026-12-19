import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import path from "node:path";
import os from "node:os";
import {
  seedCareer,
  careerAction,
  careerView,
  matchCandidate,
  migrateCareer,
} from "../shared/career.mjs";
import { createApp } from "./app.mjs";

test("result verification is limited to participation/placement and self assessment stays self-declared", () => {
  const c = seedCareer();
  assert.throws(
    () =>
      careerAction(c, "employer", "review-evidence", { id: "evidence-anh" }),
    { status: 403 },
  );
  assert.throws(
    () =>
      careerAction(c, "reviewer", "review-evidence", {
        id: "evidence-anh",
        status: "verified",
        note: "",
      }),
    { status: 400 },
  );
  const reviewView = careerView(c, "reviewer");
  assert.equal(reviewView.evidence[0].contribution, undefined);
  assert.equal(reviewView.evidence[0].role, undefined);
  careerAction(c, "reviewer", "review-evidence", {
    id: "evidence-anh",
    status: "verified",
    scope: "FAKE VERIFIED CONTRIBUTION",
    note: "Đối chiếu Top 8 / 64 đội trong nguồn kết quả mẫu",
  });
  const e = c.evidence[0];
  assert.equal(e.status, "verified");
  assert.ok(e.reviews[0].scope.includes("Top 8"));
  assert.ok(!e.reviews[0].scope.includes("FAKE VERIFIED CONTRIBUTION"));
  assert.equal(e.reviews[0].snapshot.rank, 8);
  const review = structuredClone(e.reviews);
  const matching = matchCandidate(c.students[0], [e], c.opportunities[0]);
  careerAction(c, "student", "self-assessment", {
    id: e.id,
    role: "Tự khai vai trò mới",
    contribution: "Mình tự nhận xét đã làm giao diện",
    initiative: "Tự đề xuất",
    learning: "Đã học thêm",
  });
  assert.equal(e.status, "verified");
  assert.deepEqual(e.reviews, review);
  assert.deepEqual(
    matchCandidate(c.students[0], [e], c.opportunities[0]),
    matching,
  );
  assert.throws(
    () => careerAction(c, "reviewer", "self-assessment", { id: e.id }),
    { status: 403 },
  );
  careerAction(c, "student", "evidence", { ...e, rank: 7, submit: false });
  assert.equal(e.status, "draft");
  assert.equal(e.reviews.length, 1);
  assert.throws(
    () =>
      careerAction(c, "student", "evidence", {
        ...e,
        url: "javascript:alert(1)",
      }),
    { status: 400 },
  );
});

test("competition records validate ranking units, totals and the presence of result sources", () => {
  const c = seedCareer();
  const e = c.evidence[0];
  assert.throws(
    () =>
      careerAction(c, "student", "evidence", {
        ...e,
        rank: 65,
        totalTeams: 64,
      }),
    { status: 400 },
  );
  assert.throws(
    () => careerAction(c, "student", "evidence", { ...e, rank: 1.5 }),
    { status: 400 },
  );
  assert.throws(
    () =>
      careerAction(c, "student", "evidence", {
        ...e,
        rankingUnit: "skill points",
      }),
    { status: 400 },
  );
  assert.throws(
    () =>
      careerAction(c, "student", "evidence", { ...e, url: "", submit: true }),
    { status: 400 },
  );
  careerAction(c, "student", "evidence", {
    ...e,
    rank: null,
    totalTeams: null,
    award: "Đã tham gia",
    url: "",
    submit: false,
  });
  assert.equal(e.rank, null);
  assert.equal(e.status, "draft");
  assert.throws(
    () => careerAction(c, "student", "submit-evidence", { id: e.id }),
    { status: 400 },
  );
});

test("migration retains reflections but never upgrades old contribution approvals to results", () => {
  const c = seedCareer();
  c.version = 1;
  const before = c.evidence[1];
  before.status = "verified";
  const oldContribution = before.contribution;
  migrateCareer(c);
  assert.equal(c.version, 2);
  assert.equal(c.evidence[1].contribution, oldContribution);
  assert.equal(c.evidence[1].status, "draft");
  assert.equal(c.evidence[1].rank, null);
  assert.equal(c.evidence[1].url, "");
  assert.equal(c.evidence[1].reviews.length, 0);
  assert.ok(c.migrationArchive.previousEvidence[1].reviews.length);
  assert.equal(careerView(c, "student").migrated, true);
  assert.equal(careerView(c, "employer").migrationArchive, undefined);
  const snapshot = structuredClone(c);
  assert.deepEqual(migrateCareer(c), snapshot);
});

test("employer screening hides contacts until consent and enforces technical handoff", () => {
  const c = seedCareer();
  assert.equal(careerView(c, "employer").candidates[0].contact, undefined);
  careerAction(c, "employer", "shortlist", { studentId: c.studentId });
  careerAction(c, "employer", "invite", {
    studentId: c.studentId,
    opportunityId: "opp-frontend",
    message: "Mời technical review",
  });
  assert.throws(
    () =>
      careerAction(c, "employer", "invite", {
        studentId: c.studentId,
        opportunityId: "opp-frontend",
        message: "Trùng",
      }),
    { status: 409 },
  );
  const invitation = c.invitations[0];
  assert.throws(
    () =>
      careerAction(c, "student", "respond", {
        id: invitation.id,
        status: "accepted",
      }),
    { status: 400 },
  );
  careerAction(c, "student", "respond", {
    id: invitation.id,
    status: "accepted",
    consent: true,
  });
  assert.equal(
    careerView(c, "employer").candidates[0].contact,
    "minhanh@example.com",
  );
  assert.equal(c.invitations[0].status, "accepted");
  assert.throws(
    () =>
      careerAction(c, "student", "respond", {
        id: invitation.id,
        status: "declined",
      }),
    { status: 409 },
  );
  careerAction(c, "student", "profile", { ...c.students[0], visible: false });
  const view = careerView(c, "employer");
  assert.ok(!view.candidates.some((s) => s.id === c.studentId));
  assert.ok(!view.shortlists.includes(c.studentId));
  assert.ok(!JSON.stringify(view).includes("minhanh@example.com"));
  assert.ok(!JSON.stringify(view).includes(c.evidence[0].contribution));
});

test("applications reject duplicates and closed opportunities; reviewer reset is scoped", () => {
  const c = seedCareer();
  const body = {
    opportunityId: "opp-frontend",
    message: "Mình muốn chia sẻ phần việc cá nhân",
    consent: true,
    shareContact: false,
  };
  careerAction(c, "student", "apply", body);
  assert.throws(() => careerAction(c, "student", "apply", body), {
    status: 409,
  });
  careerAction(c, "employer", "application-status", {
    id: c.applications[0].id,
    status: "reviewing",
  });
  assert.equal(careerView(c, "student").applications[0].status, "reviewing");
  careerAction(c, "employer", "opportunity", {
    ...c.opportunities[1],
    status: "closed",
  });
  assert.throws(
    () =>
      careerAction(c, "student", "apply", {
        ...body,
        opportunityId: "opp-mentor",
      }),
    { status: 409 },
  );
  assert.throws(() => careerAction(c, "student", "reset"), { status: 403 });
  assert.equal(careerAction(c, "reviewer", "reset").applications.length, 0);
});

test("editing company identity reopens partnership review and blocks discovery/publishing", () => {
  const c = seedCareer();
  careerAction(c, "employer", "company", {
    ...c.company,
    name: "New demo company",
  });
  assert.equal(c.company.status, "pending");
  assert.equal(careerView(c, "employer").candidates.length, 0);
  assert.equal(careerView(c, "student").opportunities.length, 0);
  assert.throws(
    () => careerAction(c, "employer", "opportunity", c.opportunities[0]),
    { status: 403 },
  );
  assert.throws(
    () => careerAction(c, "employer", "shortlist", { studentId: c.studentId }),
    { status: 403 },
  );
  careerAction(c, "reviewer", "review-company", {
    status: "linked",
    note: "Đã xem thông tin demo",
  });
  assert.equal(careerView(c, "employer").candidates.length, 3);
});

test("matching explains relevant experience without inferring technical ability or using awards", () => {
  const c = seedCareer(),
    s = c.students[0],
    evidence = c.evidence.filter((e) => e.studentId === s.id);
  const matched = matchCandidate(s, evidence, c.opportunities[0]);
  const other = matchCandidate(s, evidence, c.opportunities[2]);
  assert.ok(matched.matched > other.matched);
  assert.ok(matched.checks[0].source.includes(evidence[0].title));
  assert.deepEqual(
    matchCandidate(
      { ...s, name: "Another", gender: "Other", awards: 999 },
      evidence,
      c.opportunities[0],
    ),
    matched,
  );
  assert.ok(!("technicalScore" in matched));
});

test("career API uses role projections and persists the complete handoff on restart", async () => {
  const temp = await mkdtemp(path.join(os.tmpdir(), "hustly-career-"));
  const dataFile = path.join(temp, "data.json");
  let server;
  const start = async () => {
    const app = await createApp({ dataFile });
    server = app.listen(0, "127.0.0.1");
    await new Promise((r) => server.once("listening", r));
    return `http://127.0.0.1:${server.address().port}/api`;
  };
  let base = await start();
  const api = async (route, role = "student", body) => {
    const r = await fetch(base + route, {
      method: body ? "POST" : "GET",
      headers: { "Content-Type": "application/json", "X-Demo-Role": role },
      body: body ? JSON.stringify(body) : undefined,
    });
    return { status: r.status, body: await r.json() };
  };
  try {
    assert.equal((await api("/state")).body.career, undefined);
    assert.equal(
      (await api("/career", "employer")).body.candidates[0].contact,
      undefined,
    );
    assert.equal(
      (await api("/career/review-evidence", "student", { id: "evidence-anh" }))
        .status,
      403,
    );
    assert.equal(
      (
        await api("/career/invite", "employer", {
          studentId: "student-demo",
          opportunityId: "opp-frontend",
          message: "Technical review tại công ty",
        })
      ).status,
      200,
    );
    const invitation = (await api("/career")).body.invitations[0];
    assert.equal(
      (
        await api("/career/respond", "student", {
          id: invitation.id,
          status: "accepted",
          consent: true,
        })
      ).status,
      200,
    );
    await new Promise((r) => server.close(r));
    base = await start();
    assert.equal((await api("/career")).body.invitations[0].status, "accepted");
    assert.equal((await api("/career", "invalid")).status, 403);
  } finally {
    await new Promise((r) => server.close(r));
    await rm(temp, { recursive: true, force: true });
  }
});
