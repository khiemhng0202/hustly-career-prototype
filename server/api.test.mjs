import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { createApp } from "./app.mjs";

test("local workflows validate input, persist mutations and isolate origins", async () => {
  const temp = await mkdtemp(path.join(os.tmpdir(), "hustly-test-"));
  const dataFile = path.join(temp, "data.json");
  const app = await createApp({ dataFile });
  const server = app.listen(0, "127.0.0.1");
  await new Promise((resolve) => server.once("listening", resolve));
  const base = `http://127.0.0.1:${server.address().port}/api`;
  const api = async (url, body, method = "POST", headers = {}) => {
    const res = await fetch(base + url, {
      method,
      headers: { "Content-Type": "application/json", ...headers },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    return { status: res.status, data: await res.json() };
  };
  try {
    assert.equal(
      (await api("/health", undefined, "GET")).data.mode,
      "local-simulation",
    );
    assert.equal(
      (await api("/projects", { title: "Missing fields" })).status,
      400,
    );
    assert.equal(
      (
        await api("/suggestions", { value: "test" }, "POST", {
          Origin: "https://untrusted.example",
        })
      ).status,
      403,
    );
    const create = await api("/projects", {
      title: "Test local persistence",
      description: "A local project",
      duration: "1-2 weeks",
      recruitment: "Open",
      roles: [{ name: "Developer", count: 2, skills: ["React"] }],
    });
    assert.equal(create.status, 201);
    const id = create.data.id;
    assert.equal(create.data.capacity, 3);
    assert.equal((await api("/state", undefined, "GET")).data.teams.length, 73);
    assert.equal(
      (await api("/teams/team-1/request", { message: "Test" })).status,
      409,
    );
    assert.equal((await api("/teams/team-1/save", {})).data.saved, true);
    assert.equal((await api("/teams/team-1/save", {})).data.saved, false);
    assert.equal(
      (
        await api("/projects/" + id + "/milestones", {
          title: "First prototype",
        })
      ).status,
      201,
    );
    assert.equal(
      (
        await api("/projects/f9cbe8f5-6736-448b-a466-53db30f2fb1c/milestones", {
          title: "Unauthorized",
        })
      ).status,
      403,
    );
    const uploaded = await api("/uploads", {
      name: "../test.pdf",
      type: "application/pdf",
      base64: Buffer.from("%PDF-1.4\nLocal test").toString("base64"),
    });
    assert.equal(uploaded.status, 201);
    assert.match(uploaded.data.url, /^\/uploads\/[0-9a-f-]+\.pdf$/);
    const download = await fetch(base.replace("/api", "") + uploaded.data.url);
    assert.equal(download.status, 200);
    assert.equal(download.headers.get("content-disposition"), "attachment");
    assert.equal(
      (
        await api("/uploads", {
          name: "test.html",
          type: "text/html",
          base64: "aGVsbG8=",
        })
      ).status,
      400,
    );
    assert.equal(
      (await api(`/projects/${id}/apply`, { role: "Unlisted role" })).status,
      400,
    );
    assert.equal(
      (
        await api(`/projects/${id}/apply`, {
          role: "Developer",
          message: "Hello",
        })
      ).status,
      201,
    );
    assert.equal(
      (await api(`/projects/${id}/apply`, { role: "Developer" })).status,
      409,
    );
    assert.equal(
      (
        await api(`/projects/${id}/comments`, {
          body: "<script>alert(1)</script>",
        })
      ).status,
      201,
    );
    assert.equal((await api(`/projects/${id}/follow`, {})).data.followers, 1);
    assert.equal((await api(`/projects/${id}/follow`, {})).data.followers, 0);
    assert.equal(
      (await api("/topics", { title: " ", body: "body", category: "Tips" }))
        .status,
      400,
    );
    const topic = await api("/topics", {
      title: "Local topic",
      body: "Hello",
      category: "Tips",
      anonymous: true,
    });
    assert.equal(topic.data.author, "Anonymous");
    assert.equal(
      (await api("/topics/" + topic.data.id + "/comments", { body: "Reply" }))
        .status,
      201,
    );
    assert.equal(
      (await api("/topics/" + topic.data.id + "/like", {})).data.likes,
      1,
    );
    assert.equal(
      (await api("/topics/" + topic.data.id + "/like", {})).data.likes,
      0,
    );
    assert.equal(
      (
        await api("/submissions", {
          title: "Bad URL",
          url: "javascript:alert(1)",
        })
      ).status,
      400,
    );
    assert.equal(
      (
        await api("/submissions", {
          title: "Local deck",
          url: "https://example.com/deck",
        })
      ).status,
      201,
    );
    assert.equal(
      (
        await api("/submissions", {
          title: "Updated deck",
          url: "https://example.com/updated",
        })
      ).status,
      201,
    );
    assert.equal(
      (
        await api(
          "/profile",
          { about: "Updated locally", id: "cannot-change-id" },
          "PATCH",
        )
      ).status,
      200,
    );
    const state = (await api("/state", undefined, "GET")).data;
    assert.equal(state.profile.about, "Updated locally");
    assert.notEqual(state.profile.id, "cannot-change-id");
    assert.equal(state.submissions.length, 1);
    const competition = await api("/competitions", {
      title: "Local event",
      host: "Local organizer",
      description: "Local event description",
      start: "2026-12-18",
      end: "2026-12-20",
      rounds: [{ name: "Demo", start: "2026-12-20", end: "2026-12-20" }],
      contacts: [{ name: "Test organizer", role: "Host" }],
      teamMin: 2,
      teamMax: 5,
      registration: [
        { label: "Why join?", type: "Long answer", required: true },
      ],
    });
    assert.equal(competition.status, 201);
    assert.equal(competition.data.contacts[0].name, "Test organizer");
    assert.equal(competition.data.teamMax, 5);
    assert.equal(
      (
        await api("/competitions/" + competition.data.id + "/register", {
          team: "Local team",
          answers: { 0: "Testing" },
        })
      ).status,
      201,
    );
    assert.equal(
      (
        await api("/competitions/" + competition.data.id + "/register", {
          team: "Duplicate",
        })
      ).status,
      409,
    );
    const choiceEvent = await api("/competitions", {
      title: "Choice event",
      host: "Local organizer",
      description: "Validation test",
      start: "2026-12-18",
      end: "2026-12-20",
      registration: [
        {
          id: "track",
          label: "Preferred track",
          type: "Multiple choice",
          required: true,
          options: ["Frontend", "Backend"],
        },
      ],
    });
    assert.equal(
      (
        await api("/competitions/" + choiceEvent.data.id + "/register", {
          team: "Demo",
          answers: { track: "Unknown" },
        })
      ).status,
      400,
    );
    assert.equal(
      (
        await api("/competitions/" + choiceEvent.data.id + "/register", {
          team: "Demo",
          answers: {},
        })
      ).status,
      400,
    );
    assert.equal(
      (
        await api("/competitions/" + choiceEvent.data.id + "/register", {
          team: "Demo",
          answers: { track: "Frontend" },
        })
      ).status,
      201,
    );
    assert.equal(
      state.projects.find((p) => p.id === id).comments[0].body,
      "<script>alert(1)</script>",
    );
    // Open the saved database through a fresh app, rather than reading shared memory.
    const restarted = await createApp({ dataFile });
    const restartedServer = restarted.listen(0, "127.0.0.1");
    await new Promise((resolve) => restartedServer.once("listening", resolve));
    try {
      const persisted = await fetch(
        `http://127.0.0.1:${restartedServer.address().port}/api/state`,
      ).then((r) => r.json());
      assert.equal(persisted.profile.about, "Updated locally");
      assert.equal(
        persisted.projects.find((p) => p.id === id).title,
        "Test local persistence",
      );
    } finally {
      await new Promise((resolve) => restartedServer.close(resolve));
    }
  } finally {
    await new Promise((resolve) => server.close(resolve));
    assert.ok(
      path.resolve(temp).startsWith(path.resolve(os.tmpdir()) + path.sep),
    );
    assert.ok(path.basename(temp).startsWith("hustly-test-"));
    await rm(temp, { recursive: true, force: true });
  }
});
