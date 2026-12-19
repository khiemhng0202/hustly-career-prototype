import React, { useState } from "react";
import {
  Search,
  SlidersHorizontal,
  Grid2X2,
  LayoutList,
  Bookmark,
  Info,
  ArrowRight,
} from "lucide-react";
import { useApp, Button, Avatar, Pill, Empty, Field, Choices } from "./ui.jsx";
const POOL = "/competition/1bc0393a-5b01-4608-9a4d-13d2ec9d479e/pool";
export function TeamList() {
  const { db, go, setModal } = useApp();
  const [query, setQuery] = useState(""),
    [registration, setRegistration] = useState("All"),
    [layout, setLayout] = useState("Grid"),
    [showFilters, setShowFilters] = useState(false),
    [limit, setLimit] = useState(24),
    [filters, setFilters] = useState({
      status: "Any",
      size: "Any",
      open: "Any",
      sort: "Recommended",
      skill: "",
    });
  const set = (key, value) => {
    setFilters({ ...filters, [key]: value });
    setLimit(24);
  };
  let teams = db.teams.filter(
    (t) =>
      t.name.toLowerCase().includes(query.toLowerCase()) &&
      (registration === "All" ||
        (registration === "Registered" ? t.registered : !t.registered)) &&
      (filters.status === "Any" ||
        (filters.status === "Still competing" && t.registered) ||
        (filters.status === "Eliminated" && t.eliminated) ||
        (filters.status === "Team" && t.members > 1) ||
        (filters.status === "Solo" && t.members === 1)) &&
      (filters.size === "Any" || t.capacity === Number(filters.size)) &&
      (filters.open === "Any" ||
        t.capacity - t.members >= Number(filters.open)) &&
      (!filters.skill || (t.lookingFor || []).includes(filters.skill)),
  );
  if (filters.sort === "Name A-Z")
    teams = [...teams].sort((a, b) => a.name.localeCompare(b.name));
  if (filters.sort === "Most open spots")
    teams = [...teams].sort(
      (a, b) => b.capacity - b.members - (a.capacity - a.members),
    );
  return (
    <>
      <div className="row-between">
        <div>
          <h2>All teams in the pool</h2>
          <p className="muted">
            {teams.length} of {db.teams.length} teams
          </p>
        </div>
      </div>
      <div className="team-toolbar">
        <div className="input-icon">
          <Search size={17} />
          <input
            type="search"
            aria-label="Search teams"
            placeholder="Search teams"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setLimit(24);
            }}
          />
        </div>
        <div className="segmented">
          {["All", "Registered", "Not registered"].map((s) => (
            <button
              key={s}
              aria-pressed={s === registration}
              className={s === registration ? "selected" : ""}
              onClick={() => {
                setRegistration(s);
                setLimit(24);
              }}
            >
              {s}
            </button>
          ))}
        </div>
        <div className="pool-filter-anchor">
          <Button onClick={() => setShowFilters(!showFilters)}>
            <SlidersHorizontal size={16} />
            Filter
          </Button>
          {showFilters && (
            <div
              role="dialog"
              aria-label="Filter teams"
              className="panel pool-filter-popover"
            >
              <div className="row-between">
                <strong>Filter teams</strong>
                <button
                  onClick={() =>
                    setFilters({
                      status: "Any",
                      size: "Any",
                      open: "Any",
                      sort: "Recommended",
                      skill: "",
                    })
                  }
                >
                  Reset
                </button>
              </div>
              <h4>Status</h4>
              <Choices
                options={[
                  "Any",
                  "Still competing",
                  "Eliminated",
                  "Team",
                  "Solo",
                ]}
                value={filters.status}
                onChange={(v) => set("status", v)}
              />
              <h4>Looking for</h4>
              <input
                aria-label="Looking for"
                placeholder="Search skills"
                value={filters.skill}
                onChange={(e) => set("skill", e.target.value)}
              />
              <Choices
                options={[
                  "Leadership",
                  "Teamwork",
                  "Communication",
                  "Negotiation",
                  "Presentation",
                  "Pitching",
                  "Storytelling",
                  "Research",
                ]}
                value={filters.skill}
                onChange={(v) => set("skill", v)}
              />
              <h4>Team size</h4>
              <Choices
                options={["Any", "3", "4", "10"]}
                value={filters.size}
                onChange={(v) => set("size", v)}
              />
              <h4>Open spots</h4>
              <Choices
                options={["Any", "1", "2", "3"]}
                value={filters.open}
                onChange={(v) => set("open", v)}
              />
              <h4>Sort by</h4>
              <Choices
                options={["Recommended", "Most open spots", "Name A-Z"]}
                value={filters.sort}
                onChange={(v) => set("sort", v)}
              />
              <Button kind="pink" onClick={() => setShowFilters(false)}>
                See {teams.length} teams
              </Button>
            </div>
          )}
        </div>
        <div className="layout-toggle">
          <button
            aria-label="Grid"
            className={layout === "Grid" ? "selected" : ""}
            onClick={() => setLayout("Grid")}
          >
            <Grid2X2 size={17} />
          </button>
          <button
            aria-label="List"
            className={layout === "List" ? "selected" : ""}
            onClick={() => setLayout("List")}
          >
            <LayoutList size={17} />
          </button>
        </div>
      </div>
      <div className={"team-grid " + (layout === "List" ? "list" : "")}>
        {teams.slice(0, limit).map((t) => (
          <article
            key={t.id}
            className={"panel team-card " + (t.id === db.myTeamId ? "own" : "")}
          >
            <div className="row-between">
              <Avatar name={t.name} src={t.image} />
              <Pill kind={t.registered ? "" : "amber"}>
                {t.registered ? "★ Build Phase" : "Not registered"}
              </Pill>
              {t.id === db.myTeamId && <Pill kind="pink">My team</Pill>}
            </div>
            <h3>{t.name}</h3>
            <p>{t.slogan}</p>
            {t.lookingFor?.length > 0 && (
              <div className="tags">
                <small>Looking for</small>
                {t.lookingFor.map((s) => (
                  <Pill key={s}>{s}</Pill>
                ))}
              </div>
            )}
            <div className="row-between">
              <small>
                {t.members === t.capacity
                  ? "Full"
                  : `${t.capacity - t.members} open`}
              </small>
              <Button
                onClick={() =>
                  t.id === db.myTeamId
                    ? go(POOL + "?tab=myTeam")
                    : setModal({ type: "team", team: t })
                }
              >
                {t.id === db.myTeamId ? "Manage" : "Get to know"}
              </Button>
            </div>
          </article>
        ))}
      </div>
      {!teams.length && (
        <Empty title="No teams found" body="Try another search or filter." />
      )}
      {limit < teams.length && (
        <Button className="show-more" onClick={() => setLimit(limit + 24)}>
          Show more · {teams.length - limit} left
        </Button>
      )}
    </>
  );
}
export function TeamInfo({ team: t, close }) {
  const { db, mutate, run } = useApp();
  const [message, setMessage] = useState("");
  const saved = db.savedTeams?.includes(t.id);
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        run(async () => {
          await mutate(
            "/teams/" + t.id + "/request",
            { message },
            "POST",
            "Join request saved locally",
          );
          close();
        });
      }}
    >
      <div className="team-dialog-heading">
        <Avatar name={t.name} src={t.image} />
        <h2>{t.name}</h2>
        <Pill>{t.registered ? "★ Build Phase" : "Not registered"}</Pill>
        <p>{t.slogan}</p>
      </div>
      <div className="row-between">
        <h4>Members</h4>
        <strong>
          {t.members}/{t.capacity}
        </strong>
      </div>
      {t.memberList?.map((m) => (
        <div className="member-row" key={m.name}>
          <Avatar name={m.name} />
          <strong>{m.name}</strong>
          <Pill>{m.role || "Member"}</Pill>
        </div>
      ))}
      {t.registered ? (
        <p className="lock-note">
          This team has already registered, so it cannot take new members.
        </p>
      ) : t.members === t.capacity ? (
        <p className="lock-note">This team is full.</p>
      ) : (
        <Field label="Message">
          <textarea
            value={message}
            maxLength={1000}
            placeholder="Introduce yourself..."
            onChange={(e) => setMessage(e.target.value)}
          />
        </Field>
      )}
      <div className="form-footer">
        <Button
          type="button"
          onClick={() => run(() => mutate("/teams/" + t.id + "/save", {}))}
        >
          <Bookmark size={16} fill={saved ? "currentColor" : "none"} />
          {saved ? "Saved" : "Save"}
        </Button>
        <Button kind="pink" disabled={t.registered || t.members >= t.capacity}>
          Request to join
        </Button>
      </div>
    </form>
  );
}
const guide = [
  [
    "Overview",
    "Know the contest at a glance",
    "The top block shows dates, the countdown to the registration or submission deadline, the Register button and the latest news. Tap Contest info for rules, prizes and organizers.",
  ],
  [
    "TEAMS TAB",
    "Find teammates",
    "See every team in the pool, filter by skills, size or open spots, then request to join. Tap a name to view a profile or send a message.",
  ],
  [
    "MY TEAM TAB",
    "Build and manage your team",
    "Create a team, invite members, review requests and edit your profile. Once full, the lead registers on the pool before the deadline.",
  ],
  [
    "ROUNDS & SUBMISSIONS TAB",
    "Compete round by round",
    "Each round has a brief, rules, countdown and submission form. Results and who advances show here once announced.",
  ],
  [
    "ANNOUNCEMENTS TAB",
    "Never miss an update",
    "Organizers post schedule changes, reminders and results here. A red dot marks unread posts.",
  ],
  [
    "DISCUSSION TAB",
    "Ask and share",
    "Ask about rules, look for teammates or share tips. Organizer answers are labeled and may be pinned.",
  ],
];
export function PoolGuide({ close }) {
  const [step, setStep] = useState(0);
  return (
    <div className="pool-guide">
      <div className="guide-steps">
        {guide.map((_, i) => (
          <button
            key={i}
            className={i === step ? "selected" : ""}
            aria-label={"Step " + (i + 1)}
            onClick={() => setStep(i)}
          />
        ))}
      </div>
      <small>Step {step + 1}/6</small>
      <span className="guide-number">{step + 1}</span>
      <h5>{guide[step][0]}</h5>
      <h2>{guide[step][1]}</h2>
      <p>{guide[step][2]}</p>
      <div className="form-footer">
        {step > 0 && <Button onClick={() => setStep(step - 1)}>Back</Button>}
        <Button
          kind="pink"
          onClick={() => (step === 5 ? close() : setStep(step + 1))}
        >
          {step === 5 ? "Got it" : "Next"}
        </Button>
      </div>
    </div>
  );
}
export function PoolSettings() {
  const { setModal } = useApp();
  return (
    <div className="pool-settings">
      <Button onClick={() => setModal({ type: "poolGuide" })}>
        <Info size={17} />
        How this pool works
      </Button>
      <Button
        onClick={() =>
          setModal({
            type: "info",
            title: "Leave competition",
            body: "Your team registration and roster are locked for this contest. Leaving and changing eligibility are not simulated in this local copy.",
          })
        }
      >
        Leave competition
      </Button>
    </div>
  );
}
