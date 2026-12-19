import React, { useState } from "react";
import {
  Image as ImageIcon,
  Lightbulb,
  Search,
  Heart,
  BellPlus,
  Link,
  Flag,
  Eye,
  MessageSquare,
  Users,
  ArrowLeft,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Plus,
  X,
  Trash2,
} from "lucide-react";
import {
  useApp,
  Button,
  IconButton,
  Anchor,
  Avatar,
  Pill,
  Empty,
  Field,
  Choices,
  ImageUpload,
} from "./ui.jsx";
const fmt = (value) =>
  value ? new Date(value).toLocaleDateString("en-GB") : "—";
const availableSkills = [
  "Figma",
  "React",
  "Node.js",
  "Python",
  "PostgreSQL",
  "UI/UX Design",
  "Copywriting",
  "Digital Marketing",
  "Data Analysis",
  "TypeScript",
  "Pitching",
];
function Photo({ project: p }) {
  return p.image ? (
    <img src={p.image} alt={p.title} />
  ) : (
    <>
      <ImageIcon size={24} />
      <small>Project photo</small>
    </>
  );
}
function MemberProgress({ project: p }) {
  return (
    <div className="member-progress">
      <div>
        <span
          style={{ width: Math.min(100, (p.members / p.capacity) * 100) + "%" }}
        />
      </div>
      <small>
        {p.members}/{p.capacity} members · {p.followers} followers
      </small>
    </div>
  );
}
export function ProjectCard({ project: p, compact, layout }) {
  const { db, go, setModal, mutate, run } = useApp();
  const followed = db.following.includes(p.id);
  const grid = layout === "Grid";
  return (
    <article
      className={
        "faithful-project-card " +
        (compact ? "compact-card" : "") +
        (grid ? " grid-card" : "")
      }
    >
      <button
        className="project-photo"
        onClick={() => go("/projects/" + p.id)}
        aria-label={"View " + p.title}
      >
        <Photo project={p} />
        {grid && <Pill kind="project-active">● {p.status}</Pill>}
      </button>
      <div className="project-copy">
        <div className="project-title-row">
          <div>
            <Anchor to={"/projects/" + p.id}>
              <h3>{p.title}</h3>
            </Anchor>
            <small>{p.owner}</small>
          </div>
          {!grid && (
            <div className="tags">
              <Pill kind="project-active">{p.status}</Pill>
              <Pill kind={p.recruitment === "Open" ? "project-open" : ""}>
                {p.recruitment}
              </Pill>
            </div>
          )}
        </div>
        {!compact && (
          <>
            <p>{p.description}</p>
            <div className="tags">
              {grid && (
                <Pill kind={p.recruitment === "Open" ? "project-open" : ""}>
                  {p.recruitment}
                </Pill>
              )}
              <Pill>{p.duration}</Pill>
              {!grid &&
                p.roles.map((r) => (
                  <Pill key={r.name}>
                    {r.name} 0/{r.count}
                  </Pill>
                ))}
            </div>
          </>
        )}
        {compact ? (
          <small className="compact-members">
            {p.recruitment === "Open"
              ? p.roles.length + " roles open"
              : "Roles filled"}{" "}
            · {p.members}/{p.capacity} · {p.followers} ♥
          </small>
        ) : (
          <MemberProgress project={p} />
        )}
      </div>
      <div className="project-card-actions">
        {p.recruitment === "Open" && !p.owned && !compact && !grid && (
          <Button
            kind="white"
            onClick={() => setModal({ type: "applyProject", project: p })}
          >
            Apply
          </Button>
        )}
        <Button
          onClick={() => run(() => mutate(`/projects/${p.id}/follow`, {}))}
        >
          {followed ? "Following" : "Follow"}
        </Button>
        {p.recruitment === "Open" && !p.owned && (compact || grid) && (
          <Button
            kind="white"
            onClick={() => setModal({ type: "applyProject", project: p })}
          >
            Apply
          </Button>
        )}
      </div>
    </article>
  );
}
export function Projects() {
  const { db, setModal } = useApp();
  const [query, setQuery] = useState(""),
    [type, setType] = useState(""),
    [recruiting, setRecruiting] = useState([]),
    [statuses, setStatuses] = useState([]),
    [duration, setDuration] = useState(""),
    [layout, setLayout] = useState(
      () => localStorage.getItem("hustly-project-layout") || "Detailed",
    ),
    [sort, setSort] = useState("Newest"),
    [page, setPage] = useState(1);
  const toggle = (value, set, item) => {
    set(
      value.includes(item) ? value.filter((x) => x !== item) : [...value, item],
    );
    setPage(1);
  };
  let items = db.projects.filter(
    (p) =>
      `${p.title} ${p.description} ${p.owner}`
        .toLowerCase()
        .includes(query.toLowerCase()) &&
      (!type || p.type === type) &&
      (!recruiting.length || recruiting.includes(p.recruitment)) &&
      (statuses.length ? statuses.includes(p.status) : p.status === "Active") &&
      (!duration || p.duration === duration),
  );
  items = [...items];
  if (sort === "Most active")
    items.sort((a, b) => (b.comments?.length || 0) - (a.comments?.length || 0));
  if (sort === "Most people joining")
    items.sort((a, b) => b.members - a.members);
  if (sort === "Closest deadline")
    items.sort((a, b) => (a.end || "9999").localeCompare(b.end || "9999"));
  const visible = items.slice((page - 1) * 10, page * 10);
  return (
    <main className="page faithful-projects">
      <div className="project-main-column">
        <div className="project-stats">
          {[
            [
              db.projects.filter((p) => p.status === "Active").length,
              "Active projects",
            ],
            [
              db.projects
                .filter((p) => p.recruitment === "Open")
                .reduce((n, p) => n + Math.max(0, p.capacity - p.members), 0),
              "Open roles right now",
            ],
            [
              db.projects.filter(
                (p) => p.recruitment === "Open" && p.members < p.capacity,
              ).length,
              "Teams still forming",
            ],
          ].map(([n, label]) => (
            <div className="panel" key={label}>
              <strong>{n}</strong>
              <small>{label}</small>
            </div>
          ))}
        </div>
        <div className="project-horizontal-filters">
          <div className="input-icon">
            <Search size={16} />
            <input
              aria-label="Search projects"
              placeholder="Search projects..."
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
            />
          </div>
          <select
            aria-label="Project type"
            value={type}
            onChange={(e) => {
              setType(e.target.value);
              setPage(1);
            }}
          >
            <option value="">Type</option>
            {["Product", "Volunteer", "Research", "Creative", "Others"].map(
              (s) => (
                <option key={s}>{s}</option>
              ),
            )}
          </select>
          <div className="filter-chip-group">
            <small>RECRUITING</small>
            {["Open", "Closed"].map((s) => (
              <button
                key={s}
                aria-pressed={recruiting.includes(s)}
                onClick={() => toggle(recruiting, setRecruiting, s)}
              >
                {s}{" "}
                {
                  db.projects.filter(
                    (p) => p.recruitment === s && p.status === "Active",
                  ).length
                }
              </button>
            ))}
          </div>
          <div className="filter-chip-group">
            <small>STATUS</small>
            {["Active", "Completed"].map((s) => (
              <button
                key={s}
                aria-pressed={statuses.includes(s)}
                onClick={() => toggle(statuses, setStatuses, s)}
              >
                {s} {db.projects.filter((p) => p.status === s).length}
              </button>
            ))}
          </div>
          <select
            aria-label="Duration"
            value={duration}
            onChange={(e) => {
              setDuration(e.target.value);
              setPage(1);
            }}
          >
            <option value="">Any duration</option>
            {[
              "1-2 weeks",
              "1-3 months",
              "3-6 months",
              "6+ months",
              "Custom",
            ].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </div>
        <div className="project-start-banner">
          <span>
            <Lightbulb size={21} />
          </span>
          <div>
            <strong>Have an idea? Start a project.</strong>
            <p>Pick the roles you need and pull people in from anywhere.</p>
          </div>
          <Button onClick={() => setModal({ type: "createProject" })}>
            Create Project →
          </Button>
        </div>
        <div className="project-list-toolbar">
          <p>
            Showing {items.length ? (page - 1) * 10 + 1 : 0}–
            {Math.min(page * 10, items.length)} of {items.length} projects
          </p>
          <div>
            <div className="text-layout-switch">
              {["Detailed", "Compact", "Grid"].map((s) => (
                <button
                  key={s}
                  aria-pressed={s === layout}
                  className={s === layout ? "selected" : ""}
                  onClick={() => {
                    setLayout(s);
                    localStorage.setItem("hustly-project-layout", s);
                  }}
                >
                  {s}
                </button>
              ))}
            </div>
            <select
              aria-label="Sort projects"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
            >
              {[
                "Newest",
                "Most active",
                "Closest deadline",
                "Most people joining",
              ].map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </div>
        </div>
        <div className={"faithful-project-list " + layout.toLowerCase()}>
          {visible.map((p) => (
            <ProjectCard
              key={p.id}
              project={p}
              compact={layout === "Compact"}
              layout={layout}
            />
          ))}
        </div>
        {!items.length && (
          <Empty
            title="No projects found"
            body="Try another search or filter."
          />
        )}
        <div className="pagination">
          <button
            aria-label="Previous page"
            disabled={page === 1}
            onClick={() => setPage(page - 1)}
          >
            <ChevronLeft size={18} />
          </button>
          {Array.from(
            { length: Math.max(1, Math.ceil(items.length / 10)) },
            (_, i) => i + 1,
          ).map((i) => (
            <button
              key={i}
              className={i === page ? "selected" : ""}
              onClick={() => setPage(i)}
            >
              {i}
            </button>
          ))}
          <button
            aria-label="Next page"
            disabled={page * 10 >= items.length}
            onClick={() => setPage(page + 1)}
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>
      <aside className="panel project-trending">
        <h3>🔥 Trending Projects</h3>
        {[...db.projects]
          .sort(
            (a, b) =>
              b.followers - a.followers || b.roles.length - a.roles.length,
          )
          .slice(0, 3)
          .map((p) => (
            <Anchor key={p.id} to={"/projects/" + p.id}>
              <span className="project-thumb">
                {p.image ? <img src={p.image} alt="" /> : "Photo"}
              </span>
              <span>
                <strong>{p.title}</strong>
                <small>
                  {p.followers} followers ·{" "}
                  {p.recruitment === "Open"
                    ? p.roles.length + " roles open"
                    : "Roles filled"}
                </small>
              </span>
            </Anchor>
          ))}
        <button
          className="text-btn"
          onClick={() => {
            setSort("Most people joining");
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
        >
          See more →
        </button>
      </aside>
    </main>
  );
}
function TeamMembers({ project: p }) {
  const [query, setQuery] = useState("");
  const members = p.memberList?.length
    ? p.memberList
    : [{ name: p.owner, role: "Lead" }];
  return (
    <>
      <input
        aria-label="Search project members"
        placeholder="Search members..."
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      {members
        .filter((m) => m.name.toLowerCase().includes(query.toLowerCase()))
        .map((m, i) => (
          <div className="member-row" key={i}>
            <Avatar name={m.name} />
            <strong>{m.name}</strong>
            <small>· {m.role || "Member"}</small>
          </div>
        ))}
    </>
  );
}
export function ProjectDetail({ id }) {
  const { db, mutate, run, setModal, copy } = useApp();
  const [tab, setTab] = useState("Details"),
    [comment, setComment] = useState("");
  const p = db.projects.find((p) => p.id === id);
  if (!p)
    return (
      <main className="page">
        <Empty
          title="Project not found"
          body="This project is not in the local dataset."
        />
      </main>
    );
  return (
    <main className="faithful-project-detail">
      <section className="project-detail-banner">
        <Anchor to="/projects" className="back-link">
          <ArrowLeft size={16} />
          Back
        </Anchor>
        <div className="tags">
          <Pill kind="project-active">{p.status}</Pill>
          <Pill kind="project-open">{p.recruitment}</Pill>
        </div>
        <h1>{p.title}</h1>
        <p>{p.description}</p>
        <small>
          <Calendar size={15} /> {p.duration} · Led by {p.owner}
        </small>
        <div className="row">
          {p.recruitment === "Open" && !p.owned && (
            <Button
              kind="gradient"
              onClick={() => setModal({ type: "applyProject", project: p })}
            >
              Apply now
            </Button>
          )}
          <Button
            onClick={() => run(() => mutate(`/projects/${id}/follow`, {}))}
          >
            <BellPlus size={16} />
            {db.following.includes(id) ? "Following" : "Follow"}
          </Button>
          <Button onClick={() => copy(location.href)}>
            <Link size={16} />
            Copy project link
          </Button>
          <button
            className="report-link"
            onClick={() => setModal({ type: "report", id })}
          >
            <Flag size={16} />
            Report
          </button>
          {p.owned && (
            <Button
              onClick={() => setModal({ type: "editProject", project: p })}
            >
              Edit project
            </Button>
          )}
        </div>
      </section>
      <div className="project-engagement">
        <span>
          <Eye size={16} />
          <strong>{p.views || 0}</strong> views
        </span>
        <span>
          <MessageSquare size={16} />
          <strong>{p.comments.length}</strong> comments
        </span>
        <span>
          <Users size={16} />
          <strong>{p.followers}</strong> followers
        </span>
      </div>
      <div className="project-detail-tabs">
        {["Details", "Timeline", "Team", ...(p.owned ? ["Manage"] : [])].map(
          (t) => (
            <button
              className={t === tab ? "active" : ""}
              key={t}
              onClick={() => setTab(t)}
            >
              {t}
            </button>
          ),
        )}
      </div>
      <div className="project-detail-content">
        <aside>
          <div className="project-large-photo">
            {p.image ? (
              <img src={p.image} alt="Cover photo" />
            ) : (
              <>
                <ImageIcon size={26} />
                <small>Cover photo</small>
              </>
            )}
          </div>
          <div className="panel">
            <h5>TEAM ({p.members})</h5>
            <TeamMembers project={p} />
          </div>
          {p.gallery?.length > 0 && (
            <div className="project-gallery">
              {p.gallery.map((src, i) => (
                <button
                  key={i}
                  onClick={() =>
                    setModal({
                      type: "imagePreview",
                      src,
                      title: "Gallery photo",
                    })
                  }
                >
                  <img src={src} alt={"Gallery " + (i + 1)} />
                </button>
              ))}
            </div>
          )}
        </aside>
        <section>
          {tab === "Details" ? (
            <>
              <h2>Project details</h2>
              <p className="prose">{p.description}</p>
              {p.links?.map(
                (l, i) =>
                  /^https?:/.test(l.url) && (
                    <p key={i}>
                      <a href={l.url} target="_blank" rel="noreferrer">
                        {l.title || l.url} ↗
                      </a>
                    </p>
                  ),
              )}
              {p.recruitment === "Open" && !p.owned && (
                <div className="open-role-banner">
                  <div>
                    <strong>
                      Open roles: {p.roles.map((r) => r.name).join(", ")}
                    </strong>
                    <p>Applying takes less than a minute.</p>
                  </div>
                  <Button
                    kind="gradient"
                    onClick={() =>
                      setModal({ type: "applyProject", project: p })
                    }
                  >
                    Apply now
                  </Button>
                </div>
              )}
              <h2>Roles needed</h2>
              {p.roles.map((r, i) => (
                <div className="role-card" key={i}>
                  <div className="row-between">
                    <strong>{r.name}</strong>
                    <small>
                      {r.filled || 0}/{r.count} filled
                    </small>
                  </div>
                  <div className="tags">
                    {r.skills?.map((s) => (
                      <Pill key={s}>{s}</Pill>
                    ))}
                  </div>
                </div>
              ))}
              <div className="project-comments">
                <h2>Comments ({p.comments.length})</h2>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    run(async () => {
                      await mutate(`/projects/${id}/comments`, {
                        body: comment,
                      });
                      setComment("");
                    });
                  }}
                >
                  <textarea
                    aria-label="Write a comment"
                    placeholder="Add a comment..."
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    maxLength={2000}
                  />
                  <Button kind="white" disabled={!comment.trim()}>
                    Post
                  </Button>
                </form>
                {p.comments.length ? (
                  p.comments.map((c) => (
                    <div className="comment" key={c.id}>
                      <Avatar name={c.author} />
                      <div>
                        <strong>{c.author}</strong>
                        <p>{c.body}</p>
                        <small>{fmt(c.createdAt)}</small>
                      </div>
                    </div>
                  ))
                ) : (
                  <p>No comments yet. Be the first to say something.</p>
                )}
              </div>
            </>
          ) : tab === "Timeline" ? (
            <ProjectTimeline project={p} />
          ) : tab === "Team" ? (
            <>
              <h2>Team ({p.members})</h2>
              <TeamMembers project={p} />
            </>
          ) : (
            <ProjectManage project={p} />
          )}
        </section>
      </div>
    </main>
  );
}
function ProjectTimeline({ project: p }) {
  const { mutate, run } = useApp();
  const [title, setTitle] = useState("");
  return (
    <>
      <div className="timeline-stats">
        {[
          [
            "PROJECT STARTED",
            p.createdAt
              ? new Date(p.createdAt).toLocaleString("en-US")
              : "Not recorded",
          ],
          [
            "RUNNING FOR",
            p.createdAt
              ? Math.max(
                  0,
                  Math.floor((Date.now() - new Date(p.createdAt)) / 86400000),
                ) + " days"
              : "—",
          ],
          [
            "LAST ACTIVE",
            p.comments.length ? fmt(p.comments.at(-1).createdAt) : "0 days ago",
          ],
        ].map(([label, value]) => (
          <div key={label}>
            <h5>{label}</h5>
            <strong>{value}</strong>
          </div>
        ))}
      </div>
      <h2>MILESTONES ({p.milestones?.length || 0})</h2>
      {p.milestones?.length ? (
        p.milestones.map((m) => (
          <div className="panel milestone" key={m.id}>
            <span className="dot" />
            <div>
              <h3>{m.title}</h3>
              <small>{fmt(m.createdAt)}</small>
            </div>
          </div>
        ))
      ) : (
        <Empty
          title="No milestones yet."
          body="The lead hasn't started the timeline."
        />
      )}
      {p.owned && (
        <form
          className="row"
          onSubmit={(e) => {
            e.preventDefault();
            run(async () => {
              await mutate(`/projects/${p.id}/milestones`, { title });
              setTitle("");
            });
          }}
        >
          <input
            required
            aria-label="Milestone title"
            placeholder="Add a milestone"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <Button kind="white">Add milestone</Button>
        </form>
      )}
    </>
  );
}
function ProjectManage({ project: p }) {
  const { db, mutate, run } = useApp();
  const applications = db.applications.filter((a) => a.projectId === p.id);
  return (
    <>
      <h2>Applications ({applications.length})</h2>
      <p className="local-note">
        Local lead controls. The organizer view was not accessible in the
        surveyed account.
      </p>
      {applications.map((a) => (
        <div className="panel" key={a.id}>
          <h3>
            {a.author || "Local applicant"} · {a.role}
          </h3>
          <p>{a.message}</p>
          <Pill>{a.status}</Pill>
          {a.status === "Pending" && (
            <div className="row">
              <Button
                onClick={() =>
                  run(() =>
                    mutate(
                      `/projects/${p.id}/applications/${a.id}`,
                      { status: "Accepted" },
                      "PATCH",
                    ),
                  )
                }
              >
                Accept
              </Button>
              <Button
                onClick={() =>
                  run(() =>
                    mutate(
                      `/projects/${p.id}/applications/${a.id}`,
                      { status: "Rejected" },
                      "PATCH",
                    ),
                  )
                }
              >
                Decline
              </Button>
            </div>
          )}
        </div>
      ))}
      {!applications.length && (
        <Empty
          title="No applications yet"
          body="Applications to this project will appear here."
        />
      )}
    </>
  );
}
export function CreateProject({ close }) {
  const { mutate, run, go } = useApp();
  const [step, setStep] = useState(0),
    [busy, setBusy] = useState(false),
    [skillQuery, setSkillQuery] = useState(""),
    [form, setForm] = useState({
      title: "",
      description: "",
      type: "",
      duration: "",
      privacy: "Public",
      recruitment: "Open",
      roles: [{ name: "", count: 1, skills: [] }],
      questions: [],
      links: [{ title: "", url: "" }],
      gallery: [],
      image: "",
    });
  const set = (key, value) => setForm({ ...form, [key]: value });
  const updateRole = (i, values) =>
    set(
      "roles",
      form.roles.map((r, j) => (j === i ? { ...r, ...values } : r)),
    );
  const capacity =
    1 +
    form.roles
      .filter((r) => r.name.trim())
      .reduce((n, r) => n + Number(r.count || 1), 0);
  return (
    <form
      className="faithful-create-project"
      onSubmit={(e) => {
        e.preventDefault();
        if (!step) {
          setStep(1);
          return;
        }
        setBusy(true);
        run(async () => {
          const project = await mutate(
            "/projects",
            {
              ...form,
              links: form.links.filter((l) => l.url),
              roles: form.roles.filter((r) => r.name.trim()),
            },
            "POST",
            "Project created",
          );
          go("/projects/" + project.id);
        }).finally(() => setBusy(false));
      }}
    >
      <p className="step-label">
        Step {step + 1} of 2 · {step ? "Recruiting" : "About your project"}
      </p>
      {!step ? (
        <>
          <h5>ABOUT YOUR PROJECT</h5>
          <Field
            label="Title *"
            required
            maxLength={255}
            value={form.title}
            onChange={(e) => set("title", e.target.value)}
          />
          <Field label="Description *">
            <textarea
              required
              maxLength={1000}
              value={form.description}
              onChange={(e) => set("description", e.target.value)}
            />
          </Field>
          <small>{form.description.length}/1000</small>
          <Field label="Project type (optional)">
            <Choices
              options={[
                "Product",
                "Volunteer",
                "Research",
                "Creative",
                "Others",
              ]}
              value={form.type}
              onChange={(v) => set("type", v)}
            />
          </Field>
          <Field label="Duration *">
            <Choices
              options={[
                "1-2 weeks",
                "1-3 months",
                "3-6 months",
                "6+ months",
                "Custom dates",
              ]}
              value={form.duration}
              onChange={(v) => set("duration", v)}
            />
          </Field>
          {!form.duration && <small>Select a duration to continue.</small>}
          <div className="form-grid">
            <Field
              label="Start date"
              type="date"
              required={form.duration === "Custom dates"}
              value={form.start || ""}
              onChange={(e) => set("start", e.target.value)}
            />
            <Field
              label="End date"
              type="date"
              min={form.start || undefined}
              required={form.duration === "Custom dates"}
              value={form.end || ""}
              onChange={(e) => set("end", e.target.value)}
            />
          </div>
          <Field label="Privacy *">
            <Choices
              options={["Public", "Private"]}
              value={form.privacy}
              onChange={(v) => set("privacy", v)}
            />
          </Field>
          <Field label="Recruitment *">
            <Choices
              options={["Open now", "Not yet"]}
              value={form.recruitment === "Open" ? "Open now" : "Not yet"}
              onChange={(v) =>
                set("recruitment", v === "Open now" ? "Open" : "Closed")
              }
            />
          </Field>
          <h5>Cover image (1:1)</h5>
          <ImageUpload value={form.image} onChange={(v) => set("image", v)} />
          <h5>Gallery photos (optional)</h5>
          <div className="gallery-editor">
            {form.gallery.map((src, i) => (
              <div key={i}>
                <img src={src} alt={"Gallery " + (i + 1)} />
                <button
                  type="button"
                  aria-label="Remove gallery photo"
                  onClick={() =>
                    set(
                      "gallery",
                      form.gallery.filter((_, j) => i !== j),
                    )
                  }
                >
                  <X size={14} />
                </button>
              </div>
            ))}
            {form.gallery.length < 5 && (
              <ImageUpload
                label="Gallery photo"
                onChange={(v) => set("gallery", [...form.gallery, v])}
              />
            )}
          </div>
          <h5>Related links (optional)</h5>
          {form.links.map((link, i) => (
            <div className="media-link-row" key={i}>
              <input
                aria-label={"Link title " + (i + 1)}
                placeholder="Label"
                value={link.title}
                onChange={(e) =>
                  set(
                    "links",
                    form.links.map((l, j) =>
                      j === i ? { ...l, title: e.target.value } : l,
                    ),
                  )
                }
              />
              <input
                aria-label={"Link URL " + (i + 1)}
                type="url"
                placeholder="https://..."
                value={link.url}
                onChange={(e) =>
                  set(
                    "links",
                    form.links.map((l, j) =>
                      j === i ? { ...l, url: e.target.value } : l,
                    ),
                  )
                }
              />
              <button
                type="button"
                aria-label="Remove link"
                onClick={() =>
                  set(
                    "links",
                    form.links.filter((_, j) => i !== j),
                  )
                }
              >
                <X size={14} />
              </button>
            </div>
          ))}
          <Button
            type="button"
            onClick={() =>
              set("links", [...form.links, { title: "", url: "" }])
            }
          >
            Add link
          </Button>
        </>
      ) : (
        <>
          <h5>RECRUITING</h5>
          <h4>
            Roles needed <small>(optional)</small>
          </h4>
          <p>
            Not looking for teammates? Skip this. Adding roles helps people know
            how they can join.
          </p>
          {form.roles.map((role, i) => (
            <div className="project-role-editor" key={i}>
              <div className="media-link-row">
                <input
                  aria-label={"Role name " + (i + 1)}
                  placeholder="e.g. Frontend Developer"
                  value={role.name}
                  onChange={(e) => updateRole(i, { name: e.target.value })}
                />
                <input
                  aria-label={"Seats for role " + (i + 1)}
                  type="number"
                  min={1}
                  max={50}
                  value={role.count}
                  onChange={(e) =>
                    updateRole(i, { count: Number(e.target.value) })
                  }
                />
                <button
                  type="button"
                  aria-label="Remove role"
                  onClick={() =>
                    set(
                      "roles",
                      form.roles.filter((_, j) => i !== j),
                    )
                  }
                >
                  <Trash2 size={17} />
                </button>
              </div>
              <Field label="Skills needed for this role">
                <input
                  placeholder="Search skills..."
                  value={skillQuery}
                  onChange={(e) => setSkillQuery(e.target.value)}
                />
              </Field>
              <Choices
                multiple
                options={[
                  ...new Set([...role.skills, ...availableSkills]),
                ].filter((s) =>
                  s.toLowerCase().includes(skillQuery.toLowerCase()),
                )}
                value={role.skills}
                onChange={(v) => updateRole(i, { skills: v })}
              />
            </div>
          ))}
          <Button
            type="button"
            onClick={() =>
              set("roles", [...form.roles, { name: "", count: 1, skills: [] }])
            }
          >
            + Add role
          </Button>
          <Field label="Custom questions (optional, max 10)">
            <div>
              {form.questions.map((q, i) => (
                <div className="media-link-row" key={i}>
                  <input
                    aria-label={"Custom question " + (i + 1)}
                    maxLength={255}
                    value={q}
                    onChange={(e) =>
                      set(
                        "questions",
                        form.questions.map((v, j) =>
                          j === i ? e.target.value : v,
                        ),
                      )
                    }
                  />
                  <button
                    type="button"
                    aria-label="Remove question"
                    onClick={() =>
                      set(
                        "questions",
                        form.questions.filter((_, j) => i !== j),
                      )
                    }
                  >
                    <X size={16} />
                  </button>
                </div>
              ))}
              <Button
                type="button"
                disabled={form.questions.length >= 10}
                onClick={() => set("questions", [...form.questions, ""])}
              >
                + Add question
              </Button>
            </div>
          </Field>
          <Field label="Team size target *">
            <input type="number" value={capacity} readOnly />
          </Field>
          <small>
            Set automatically from your roles: {capacity} = every open seat plus
            you as the lead.
          </small>
        </>
      )}
      <div className="form-footer">
        <Button type="button" onClick={step ? () => setStep(0) : close}>
          {step ? "← Back" : "Cancel"}
        </Button>
        <Button kind="white" disabled={busy || !form.duration}>
          {step ? "Create project" : "Next: Recruiting →"}
        </Button>
      </div>
    </form>
  );
}
export function ApplyProject({ project: p, close }) {
  const { db, mutate, run } = useApp();
  const [step, setStep] = useState(0),
    [form, setForm] = useState({
      role: "",
      skills: [],
      message: "",
      answers: {},
    }),
    [busy, setBusy] = useState(false);
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!step) {
          setStep(1);
          return;
        }
        setBusy(true);
        run(async () => {
          await mutate(
            `/projects/${p.id}/apply`,
            form,
            "POST",
            "Application saved locally",
          );
          close();
        }).finally(() => setBusy(false));
      }}
    >
      <p className="step-label">Step {step + 1} of 2</p>
      {!step ? (
        <>
          <Field label="Role you're applying for *">
            <select
              required
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
            >
              <option value="">Choose a role</option>
              {p.roles.map((r) => (
                <option key={r.name} value={r.name}>
                  {r.name} ({r.count - (r.filled || 0)} spot)
                </option>
              ))}
            </select>
          </Field>
          <Field label="Relevant skills (optional)">
            <Choices
              multiple
              options={[
                ...new Set([
                  ...p.roles.flatMap((r) => r.skills || []),
                  "Figma",
                  "React",
                  "Node.js",
                  "Python",
                  "PostgreSQL",
                  "UI/UX Design",
                  "Copywriting",
                  "Marketing",
                  "Data Analysis",
                  "Excel",
                  "Pitching",
                ]),
              ]}
              value={form.skills}
              onChange={(v) => setForm({ ...form, skills: v })}
            />
          </Field>
          <Field label="Why do you want to join? (optional)">
            <textarea
              value={form.message}
              maxLength={2000}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
            />
          </Field>
          {p.questions?.filter(Boolean).map((q, i) => (
            <Field key={i} label={q}>
              <textarea
                value={form.answers[i] || ""}
                onChange={(e) =>
                  setForm({
                    ...form,
                    answers: { ...form.answers, [i]: e.target.value },
                  })
                }
              />
            </Field>
          ))}
        </>
      ) : (
        <>
          <h3>Submit your profile</h3>
          <p>
            You're logged in — this is what {p.owner.split(" ")[0]} will see
            with your application.
          </p>
          <div className="application-profile">
            <Avatar src={db.profile.avatar} />
            <div>
              <strong>
                {db.profile.firstName} {db.profile.lastName}
              </strong>
              <p>demo@hustly.local</p>
            </div>
          </div>
        </>
      )}
      <div className="form-footer">
        <Button type="button" onClick={step ? () => setStep(0) : close}>
          {step ? "← Back" : "Cancel"}
        </Button>
        <Button kind="white" disabled={busy}>
          {step ? "Submit application" : "Continue →"}
        </Button>
      </div>
    </form>
  );
}
export function Report({ id, close }) {
  const { mutate, run } = useApp();
  const [category, setCategory] = useState(""),
    [reason, setReason] = useState("");
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        run(async () => {
          await mutate(
            "/reports",
            { targetId: id, category, reason: reason || category },
            "POST",
            "Report saved locally",
          );
          close();
        });
      }}
    >
      <h4>What's wrong with this project? *</h4>
      {[
        "Spam or misleading",
        "Scam or fraud",
        "Inappropriate content",
        "Copyright violation",
        "Something else",
      ].map((s) => (
        <label className="report-radio" key={s}>
          <input
            type="radio"
            name="report-reason"
            required
            value={s}
            checked={category === s}
            onChange={() => setCategory(s)}
          />
          {s}
        </label>
      ))}
      <Field label="Anything to add?">
        <textarea
          value={reason}
          maxLength={2000}
          onChange={(e) => setReason(e.target.value)}
        />
      </Field>
      <div className="form-footer">
        <Button type="button" onClick={close}>
          Cancel
        </Button>
        <Button kind="white" disabled={!category}>
          Submit report
        </Button>
      </div>
    </form>
  );
}
