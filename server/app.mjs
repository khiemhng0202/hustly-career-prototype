import express from "express";
import { randomUUID, createHash } from "node:crypto";
import { mkdir, readFile, writeFile, rename } from "node:fs/promises";
import path from "node:path";
import { seed } from "./seed.mjs";
import { applySurveyData } from "./survey-data.mjs";
import { migrateCareer, careerView, careerAction } from "../shared/career.mjs";
import {
  buildExplainInput,
  explainMatch,
  validateExplanation,
  ruleBasedExplanation,
  DISCLAIMER,
} from "./ai-explain.mjs";

export async function createApp({
  dataFile = path.resolve(".local/data.json"),
} = {}) {
  const app = express();
  app.disable("x-powered-by");
  app.use(express.json({ limit: "32mb" }));
  const uploadDirectory = path.join(
    path.dirname(path.resolve(dataFile)),
    "uploads",
  );
  app.use(
    "/uploads",
    express.static(uploadDirectory, {
      setHeaders(res, filePath) {
        if (!/\.(png|jpe?g|webp|gif)$/i.test(filePath))
          res.setHeader("Content-Disposition", "attachment");
        res.setHeader("X-Content-Type-Options", "nosniff");
      },
    }),
  );
  let db;
  try {
    db = JSON.parse(await readFile(dataFile, "utf8"));
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
    db = seed();
  }
  db = applySurveyData(db);
  db.career = migrateCareer(db.career);
  let writes = Promise.resolve();
  // AI explanations cached in memory per studentId+opportunityId+hash(input);
  // any edit to the evidence or opportunity changes the hash and invalidates it.
  const aiCache = new Map();
  const save = () => {
    const serialized = JSON.stringify(db, null, 2);
    writes = writes.then(async () => {
      await mkdir(path.dirname(dataFile), { recursive: true });
      await writeFile(dataFile + ".tmp", serialized);
      await rename(dataFile + ".tmp", dataFile);
    });
    return writes;
  };
  const fail = (status, message) =>
    Object.assign(new Error(message), { status });
  const text = (value, name, max = 2000, required = true) => {
    if (
      typeof value !== "string" ||
      (required && !value.trim()) ||
      value.length > max
    )
      throw fail(400, `${name} is required (maximum ${max} characters)`);
    return value.trim();
  };
  const find = (collection, id) => {
    const item = collection.find((x) => x.id === id);
    if (!item) throw fail(404, "Item not found");
    return item;
  };
  const fullName = () => `${db.profile.firstName} ${db.profile.lastName}`;
  app.use("/api", (req, res, next) => {
    // Only this origin may mutate local data. No upstream credentials or calls.
    const origin = req.headers.origin;
    if (origin && origin !== `http://${req.headers.host}`)
      return res
        .status(403)
        .json({ error: "Cross-origin requests are disabled" });
    res.set("Cache-Control", "no-store");
    next();
  });
  app.get("/api/health", (_req, res) =>
    res.json({ ok: true, mode: "local-simulation" }),
  );
  app.get("/api/state", (_req, res) => {
    const { career, ...legacy } = db;
    res.json(legacy);
  });
  app.get("/api/career", (req, res) => {
    res.json(
      careerView(
        db.career,
        req.get("X-Demo-Role") || "student",
        req.query.opportunity,
      ),
    );
  });
  app.post("/api/career/:action", async (req, res) => {
    // Role selection is a prototype convenience, NOT production authentication.
    const candidate = structuredClone(db.career);
    db.career = careerAction(
      candidate,
      req.get("X-Demo-Role") || "student",
      req.params.action,
      req.body,
    );
    await save();
    res.json({ ok: true });
  });
  app.post("/api/career-ai/explain", async (req, res) => {
    // AI match explanation. Employer-only, linked-only; sees only the employer
    // projection. Any AI failure degrades to the rule-based explanation, never 500.
    const role = req.get("X-Demo-Role") || "student";
    if (role !== "employer")
      throw fail(403, "Chỉ doanh nghiệp liên kết mới xem giải thích AI.");
    if (db.career.company.status !== "linked")
      throw fail(403, "Doanh nghiệp cần được Hustly duyệt liên kết trước.");
    const studentId = text(req.body.studentId, "studentId", 100);
    const opportunityId = text(req.body.opportunityId, "opportunityId", 100);
    const view = careerView(db.career, "employer", opportunityId);
    if (!view.candidates.some((c) => c.id === studentId))
      throw fail(404, "Không tìm thấy ứng viên có thể xem.");
    const input = buildExplainInput(view, studentId, opportunityId);
    const hash = createHash("sha256").update(JSON.stringify(input)).digest("hex");
    const cacheKey = `${studentId}:${opportunityId}:${hash}`;
    if (aiCache.has(cacheKey))
      return res.json({ ...aiCache.get(cacheKey), cached: true });
    let explanation;
    try {
      const apiKey = process.env.ANTHROPIC_API_KEY;
      if (!apiKey) throw new Error("no key");
      const raw = await explainMatch(input, {
        apiKey,
        model: process.env.AI_MODEL,
      });
      explanation = validateExplanation(raw, input);
      if (!explanation.points.length) throw new Error("empty");
    } catch {
      explanation = ruleBasedExplanation(input);
    }
    const payload = { ...explanation, disclaimer: DISCLAIMER };
    aiCache.set(cacheKey, payload);
    res.json({ ...payload, cached: false });
  });
  app.post("/api/uploads", async (req, res) => {
    const allowed = {
      "image/png": ".png",
      "image/jpeg": ".jpg",
      "image/webp": ".webp",
      "image/gif": ".gif",
      "application/pdf": ".pdf",
      "text/plain": ".txt",
      "application/msword": ".doc",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
        ".docx",
      "application/vnd.openxmlformats-officedocument.presentationml.presentation":
        ".pptx",
    };
    const extension = allowed[req.body.type];
    if (!extension)
      throw fail(
        400,
        "Supported files: PNG, JPG, WebP, GIF, PDF, TXT, DOC, DOCX, PPTX",
      );
    const name = text(req.body.name, "File name", 255),
      base64 = text(req.body.base64, "File", 8_000_000);
    if (!/^[A-Za-z0-9+/]*={0,2}$/.test(base64))
      throw fail(400, "Invalid file encoding");
    const bytes = Buffer.from(base64, "base64");
    if (!bytes.length || bytes.length > 5 * 1024 * 1024)
      throw fail(400, "Choose a file up to 5 MB");
    const fileName = randomUUID() + extension;
    await mkdir(uploadDirectory, { recursive: true });
    await writeFile(path.join(uploadDirectory, fileName), bytes);
    res.status(201).json({
      url: "/uploads/" + fileName,
      name,
      type: req.body.type,
      size: bytes.length,
    });
  });
  app.post("/api/auth/login", (req, res) => {
    const email = text(req.body.email, "Email", 254);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      throw fail(400, "Enter a valid email");
    const sid = randomUUID();
    res.cookie("hustly_local", sid, {
      httpOnly: true,
      sameSite: "strict",
      maxAge: 86400000,
    });
    res.json({ ok: true, mode: "demo", profile: db.profile });
  });
  app.post("/api/auth/logout", (_req, res) => {
    res.clearCookie("hustly_local");
    res.json({ ok: true });
  });
  app.patch("/api/profile", async (req, res) => {
    const allowed = [
      "firstName",
      "lastName",
      "about",
      "city",
      "university",
      "domain",
      "tribe",
      "skills",
      "specialties",
      "links",
      "projects",
      "competitions",
      "cv",
      "cvFile",
      "avatar",
      "cover",
      "birthday",
      "gender",
    ];
    const changes = Object.fromEntries(
      Object.entries(req.body).filter(([key]) => allowed.includes(key)),
    );
    if (changes.firstName !== undefined)
      text(changes.firstName, "First name", 50);
    if (changes.lastName !== undefined) text(changes.lastName, "Last name", 50);
    if (changes.about !== undefined) text(changes.about, "About", 750, false);
    if (
      changes.skills &&
      (!Array.isArray(changes.skills) || changes.skills.length > 5)
    )
      throw fail(400, "Select up to 5 skills");
    db.profile = { ...db.profile, ...changes };
    await save();
    res.json(db.profile);
  });
  app.patch("/api/settings", async (req, res) => {
    db.settings = {
      ...db.settings,
      ...Object.fromEntries(
        Object.entries(req.body).filter(([key]) =>
          ["theme", "language"].includes(key),
        ),
      ),
    };
    await save();
    res.json(db.settings);
  });
  app.post("/api/suggestions", async (req, res) => {
    const suggestion = {
      id: randomUUID(),
      value: text(req.body.value, "Competition link or name", 1000),
      createdAt: new Date().toISOString(),
    };
    db.suggestions.push(suggestion);
    await save();
    res.status(201).json(suggestion);
  });
  app.post("/api/notifications/read", async (_req, res) => {
    db.notifications.forEach((n) => (n.read = true));
    await save();
    res.json({ ok: true });
  });
  app.post("/api/projects", async (req, res) => {
    const title = text(req.body.title, "Title", 255),
      description = text(req.body.description, "Description", 1000);
    const duration = text(req.body.duration, "Duration", 100).replace(
        /^Custom dates$/,
        "Custom",
      ),
      roles = Array.isArray(req.body.roles) ? req.body.roles : [];
    const project = {
      id: randomUUID(),
      title,
      description,
      duration,
      start: req.body.start || "",
      end: req.body.end || "",
      type: req.body.type || "Others",
      privacy: req.body.privacy || "Public",
      recruitment: req.body.recruitment || "Open",
      status: "Active",
      owner: fullName(),
      owned: true,
      members: 1,
      capacity: 1 + roles.reduce((n, r) => n + (Number(r.count) || 1), 0),
      roles,
      questions: (req.body.questions || [])
        .filter((q) => typeof q === "string" && q.trim())
        .slice(0, 10),
      gallery: (req.body.gallery || []).slice(0, 5),
      milestones: [],
      memberList: [{ name: fullName(), role: "Lead" }],
      followers: 0,
      comments: [],
      links: req.body.links || [],
      image: req.body.image || "",
      createdAt: new Date().toISOString(),
    };
    db.projects.unshift(project);
    await save();
    res.status(201).json(project);
  });
  app.patch("/api/projects/:id", async (req, res) => {
    const project = find(db.projects, req.params.id);
    if (!project.owned)
      throw fail(403, "Only the project lead can edit this project");
    for (const key of ["title", "description", "status", "recruitment"])
      if (req.body[key] !== undefined)
        project[key] = text(req.body[key], key, 1000);
    await save();
    res.json(project);
  });
  app.post("/api/projects/:id/follow", async (req, res) => {
    const project = find(db.projects, req.params.id),
      followed = db.following.includes(project.id);
    db.following = followed
      ? db.following.filter((id) => id !== project.id)
      : [...db.following, project.id];
    project.followers = Math.max(0, project.followers + (followed ? -1 : 1));
    await save();
    res.json(project);
  });
  app.post("/api/projects/:id/milestones", async (req, res) => {
    const project = find(db.projects, req.params.id);
    if (!project.owned)
      throw fail(403, "Only the project lead can add milestones");
    const milestone = {
      id: randomUUID(),
      title: text(req.body.title, "Milestone", 255),
      createdAt: new Date().toISOString(),
    };
    project.milestones ??= [];
    project.milestones.push(milestone);
    await save();
    res.status(201).json(milestone);
  });
  app.patch(
    "/api/projects/:id/applications/:applicationId",
    async (req, res) => {
      const project = find(db.projects, req.params.id);
      if (!project.owned)
        throw fail(403, "Only the project lead can review applications");
      const application = find(db.applications, req.params.applicationId);
      if (application.projectId !== project.id)
        throw fail(404, "Application not found");
      if (application.status !== "Pending")
        throw fail(409, "Application has already been reviewed");
      if (!["Accepted", "Rejected"].includes(req.body.status))
        throw fail(400, "Invalid decision");
      if (req.body.status === "Accepted") {
        if (project.members >= project.capacity)
          throw fail(409, "Project is full");
        project.members++;
        project.memberList ??= [{ name: project.owner, role: "Lead" }];
        project.memberList.push({
          name: application.author || "Local applicant",
          role: application.role,
        });
        const role = project.roles.find((r) => r.name === application.role);
        if (role) role.filled = (role.filled || 0) + 1;
      }
      application.status = req.body.status;
      await save();
      res.json(application);
    },
  );
  app.post("/api/projects/:id/apply", async (req, res) => {
    const project = find(db.projects, req.params.id);
    if (project.recruitment !== "Open")
      throw fail(409, "Recruitment is closed");
    if (
      db.applications.some(
        (a) => a.projectId === project.id && a.status === "Pending",
      )
    )
      throw fail(409, "You already applied to this project");
    const role = text(req.body.role, "Role", 100);
    if (!project.roles.some((r) => r.name === role))
      throw fail(400, "Choose an available role");
    const application = {
      author: fullName(),
      answers: req.body.answers || {},
      id: randomUUID(),
      projectId: project.id,
      role,
      message: text(req.body.message || "", "Message", 2000, false),
      skills: req.body.skills || [],
      status: "Pending",
      createdAt: new Date().toISOString(),
    };
    db.applications.push(application);
    await save();
    res.status(201).json(application);
  });
  app.post("/api/projects/:id/comments", async (req, res) => {
    const project = find(db.projects, req.params.id);
    const comment = {
      id: randomUUID(),
      body: text(req.body.body, "Comment"),
      author: fullName(),
      createdAt: new Date().toISOString(),
    };
    project.comments.push(comment);
    await save();
    res.status(201).json(comment);
  });
  app.post("/api/topics", async (req, res) => {
    const category = text(req.body.category, "Category", 50);
    if (
      !["Rules Q&A", "Find teammates", "Tips", "Off-topic"].includes(category)
    )
      throw fail(400, "Invalid category");
    const topic = {
      id: randomUUID(),
      title: text(req.body.title, "Title", 120),
      body: text(req.body.body, "Content", 2000),
      category,
      author: req.body.anonymous ? "Anonymous" : fullName(),
      createdAt: new Date().toISOString(),
      comments: [],
      likes: 0,
      owned: true,
    };
    db.topics.unshift(topic);
    await save();
    res.status(201).json(topic);
  });
  app.post("/api/topics/:id/comments", async (req, res) => {
    const topic = find(db.topics, req.params.id);
    const comment = {
      id: randomUUID(),
      body: text(req.body.body, "Comment"),
      author: fullName(),
      createdAt: new Date().toISOString(),
    };
    topic.comments.push(comment);
    await save();
    res.status(201).json(comment);
  });
  app.post("/api/topics/:id/like", async (req, res) => {
    const topic = find(db.topics, req.params.id);
    topic.liked = !topic.liked;
    topic.likes += topic.liked ? 1 : -1;
    await save();
    res.json(topic);
  });
  app.post("/api/announcements/:id/read", async (req, res) => {
    const announcement = find(db.announcements, req.params.id);
    announcement.read = true;
    await save();
    res.json(announcement);
  });
  app.post("/api/teams/:id/request", async (req, res) => {
    const team = find(db.teams, req.params.id);
    if (team.registered)
      throw fail(
        409,
        "This team has already registered, so it cannot take new members.",
      );
    if (team.members >= team.capacity) throw fail(409, "This team is full");
    const request = {
      id: randomUUID(),
      teamId: team.id,
      message: text(req.body.message || "", "Message", 1000, false),
      status: "Pending",
    };
    db.applications.push(request);
    await save();
    res.status(201).json(request);
  });
  app.post("/api/teams/:id/save", async (req, res) => {
    find(db.teams, req.params.id);
    db.savedTeams = db.savedTeams.includes(req.params.id)
      ? db.savedTeams.filter((id) => id !== req.params.id)
      : [...db.savedTeams, req.params.id];
    await save();
    res.json({ saved: db.savedTeams.includes(req.params.id) });
  });
  app.post("/api/competitions", async (req, res) => {
    const competition = {
      id: randomUUID(),
      title: text(req.body.title, "Title", 255),
      host: text(req.body.host, "Organization", 255),
      description: text(req.body.description, "Description", 5000),
      start: text(req.body.start, "Start date", 50),
      end: text(req.body.end, "End date", 50),
      deadline: req.body.deadline || req.body.end,
      type: req.body.type || "Hackathon",
      city: req.body.city || "Others",
      category: req.body.category || "",
      hostType: req.body.hostType || "",
      openTo: req.body.openTo || [],
      teamMin: Number(req.body.teamMin) || 1,
      teamMax: Number(req.body.teamMax) || 3,
      booklet: req.body.booklet || "",
      social: req.body.social || "",
      facebook: req.body.facebook || "",
      instagram: req.body.instagram || "",
      contacts: req.body.contacts || [],
      applicationStart: req.body.applicationStart || "",
      status: "Upcoming",
      tags: [
        req.body.type || "Hackathon",
        ...(req.body.subcategories || []),
        ...(req.body.openTo || []),
      ],
      owned: true,
      buddy: true,
      rounds: req.body.rounds || [],
      prizes: req.body.prizes || [],
      image: req.body.image || "",
      registration: req.body.registration || [],
      registrationMode: req.body.registrationMode || "hustly",
      registrationUrl: req.body.registrationUrl || "",
      formTemplate: req.body.formTemplate || "Team competition",
      emailSubmissions: !!req.body.emailSubmissions,
      subcategories: req.body.subcategories || [],
      times: req.body.times || {},
    };
    db.competitions.unshift(competition);
    await save();
    res.status(201).json(competition);
  });
  app.post("/api/competitions/:id/register", async (req, res) => {
    const competition = find(db.competitions, req.params.id);
    if (db.joinedCompetitions.includes(req.params.id))
      throw fail(409, "Already registered");
    if (competition.registrationMode === "external")
      throw fail(409, "This competition uses an external registration form");
    for (const [i, question] of (competition.registration || []).entries()) {
      const answer = req.body.answers?.[question.id || String(i)];
      if (question.label === "Team name") continue;
      if (
        question.required &&
        (answer === undefined ||
          answer === null ||
          answer === "" ||
          (Array.isArray(answer) && !answer.length))
      )
        throw fail(400, question.label + " is required");
      if (
        ["Multiple choice", "Dropdown"].includes(question.type) &&
        answer &&
        !question.options?.includes(answer)
      )
        throw fail(400, "Invalid answer for " + question.label);
      if (
        question.type === "Checkboxes" &&
        answer &&
        (!Array.isArray(answer) ||
          answer.some((v) => !question.options?.includes(v)))
      )
        throw fail(400, "Invalid choices for " + question.label);
      if (
        question.type === "Linear scale" &&
        answer !== undefined &&
        (!Number.isInteger(answer) ||
          answer < (question.scaleMin ?? 1) ||
          answer > (question.scaleMax || 5))
      )
        throw fail(400, "Invalid scale for " + question.label);
      if (
        question.type === "File upload" &&
        answer &&
        (!answer.url?.startsWith("/uploads/") ||
          typeof answer.name !== "string")
      )
        throw fail(400, "Invalid file for " + question.label);
    }
    const registration = {
      id: randomUUID(),
      competitionId: req.params.id,
      team: text(req.body.team, "Team name", 255),
      answers: req.body.answers || {},
      status: "Under review",
      createdAt: new Date().toISOString(),
    };
    db.applications.push(registration);
    db.joinedCompetitions.push(req.params.id);
    await save();
    res.status(201).json({ status: "Under review" });
  });
  app.post("/api/submissions", async (req, res) => {
    const url = text(req.body.url, "Submission URL", 2000);
    try {
      const parsed = new URL(url);
      if (!["https:", "http:"].includes(parsed.protocol)) throw new Error();
    } catch {
      throw fail(400, "Enter an http or https URL");
    }
    const submission = {
      id: randomUUID(),
      roundId: req.body.roundId || "build",
      title: text(req.body.title, "Title", 255),
      url,
      notes: text(req.body.notes || "", "Notes", 2000, false),
      createdAt: new Date().toISOString(),
    };
    db.submissions = db.submissions.filter(
      (s) => s.roundId !== submission.roundId,
    );
    db.submissions.push(submission);
    await save();
    res.status(201).json(submission);
  });
  app.post("/api/reports", async (req, res) => {
    const report = {
      id: randomUUID(),
      targetId: text(req.body.targetId, "Target", 255),
      category: req.body.category || "Something else",
      reason: text(req.body.reason, "Reason", 2000),
    };
    db.reports.push(report);
    await save();
    res.status(201).json(report);
  });
  app.use("/api", (_req, res) =>
    res.status(404).json({ error: "Unknown local API endpoint" }),
  );
  app.use((error, _req, res, _next) =>
    res
      .status(error.status || 500)
      .json({ error: error.status ? error.message : "Local server error" }),
  );
  return app;
}
