import React, { useState, useEffect, useContext, createContext } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Bell,
  Bookmark,
  Calendar,
  Check,
  ChevronDown,
  ChevronRight,
  Clock,
  Copy,
  ExternalLink,
  Filter,
  FolderPlus,
  Globe,
  Grid2X2,
  Heart,
  Info,
  LayoutList,
  Link as LinkIcon,
  Menu,
  MessageCircle,
  Moon,
  Plus,
  Search,
  Settings as SettingsIcon,
  Share2,
  SlidersHorizontal,
  Sparkles,
  Sun,
  Trophy,
  Upload,
  Users,
  X,
} from "lucide-react";
import "./styles.css";
import { Career, CareerEntry } from "./career.jsx";
import { installDemoApi } from "./demo-api.js";
if (import.meta.env.VITE_STATIC_DEMO === "true") installDemoApi();
const readRoute = () =>
  import.meta.env.VITE_STATIC_DEMO === "true" && location.hash.startsWith("#/")
    ? location.hash.slice(1)
    : location.pathname + location.search;
import {
  Ctx,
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
  Dialog,
} from "./ui.jsx";
import "./fidelity.css";
import {
  TeamList,
  TeamInfo,
  PoolGuide,
  PoolSettings,
} from "./pool-features.jsx";
import {
  ApplicationFormBuilder,
  ApplicationPreview,
  RegistrationFields,
  validateRegistration,
  competitionCategories,
  technologySubcategories,
  persistDraft,
  DraftLibrary,
} from "./form-builder.jsx";
import {
  PortfolioEntry,
  ProjectPortfolioPicker,
  PortfolioDisplay,
  FileUpload,
  ProfilePhotoEditor,
} from "./portfolio.jsx";
import {
  Projects,
  ProjectCard,
  ProjectDetail,
  CreateProject,
  ApplyProject,
  Report,
} from "./project-pages.jsx";

const CID = "1bc0393a-5b01-4608-9a4d-13d2ec9d479e";
const POOL = `/competition/${CID}/pool`;
const A = "/assets/";
const trMap = {
  Home: "Trang chủ",
  Projects: "Dự án",
  "Your Activities": "Hoạt động của bạn",
  "Create Project": "Tạo dự án",
  "Post a competition": "Đăng cuộc thi",
  Search: "Tìm kiếm",
  Filters: "Bộ lọc",
  Teams: "Các đội",
  "Rounds & submit": "Vòng thi & nộp bài",
  Announcements: "Thông báo",
  Discussion: "Thảo luận",
  "My team": "Đội của tôi",
  "Coming soon": "Sắp ra mắt",
};

const date = (value) =>
  value ? new Date(value + "T00:00:00").toLocaleDateString("en-GB") : "TBD";
const initials = (name) =>
  name
    .split(" ")
    .slice(0, 2)
    .map((x) => x[0])
    .join("");
const specialities = [
  "Software Development",
  "Web Development",
  "Frontend Development",
  "Backend Development",
  "Full Stack Development",
  "Mobile Development",
  "Artificial Intelligence",
  "Machine Learning",
  "Deep Learning",
  "Natural Language Processing",
  "Computer Vision",
  "Data Science",
  "Data Analytics",
  "Data Engineering",
  "Cybersecurity",
  "Cloud Computing",
  "DevOps",
  "Blockchain",
  "IoT",
  "Automation",
  "Robotics Software",
  "Information Systems",
  "Enterprise Systems",
  "UI/UX Tech",
  "AR/VR",
  "Quantum Computing",
  "Human-Computer Interaction",
  "Digital Transformation",
];
const skillsList = [
  "Leadership",
  "Teamwork",
  "Communication",
  "Negotiation",
  "Presentation",
  "Pitching",
  "Storytelling",
  "Research",
  "Validation",
  "Strategic Thinking",
  "Problem Solving",
  "Creativity",
];
async function request(url, method = "GET", body) {
  const res = await fetch("/api" + url, {
    method,
    headers: body ? { "Content-Type": "application/json" } : {},
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error || "Request failed");
  return json;
}
function App() {
  const [db, setDb] = useState(null),
    [route, setRoute] = useState(readRoute),
    [modal, setModal] = useState(null),
    [toast, setToast] = useState(""),
    [error, setError] = useState("");
  const refresh = async () => setDb(await request("/state"));
  useEffect(() => {
    refresh().catch((e) => setError(e.message));
    const pop = () => {
      setRoute(readRoute());
      setModal(null);
    };
    window.addEventListener("popstate", pop);
    window.addEventListener("hashchange", pop);
    return () => {
      window.removeEventListener("popstate", pop);
      window.removeEventListener("hashchange", pop);
    };
  }, []);
  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(""), 3500);
    return () => clearTimeout(id);
  }, [toast]);
  useEffect(() => {
    if (db) {
      document.documentElement.dataset.theme = db.settings.theme;
      document.documentElement.lang = db.settings.language;
    }
  }, [db?.settings.theme, db?.settings.language]);
  const go = (path) => {
    history.pushState(
      {},
      "",
      import.meta.env.VITE_STATIC_DEMO === "true" ? "/#" + path : path,
    );
    setRoute(path);
    setModal(null);
    window.scrollTo({ top: 0 });
  };
  const mutate = async (url, body, method = "POST", message) => {
    const result = await request(url, method, body);
    await refresh();
    if (message) setToast(message);
    return result;
  };
  const run = async (fn) => {
    try {
      return await fn();
    } catch (e) {
      setToast(e.message);
      return null;
    }
  };
  const copy = async (value) => {
    try {
      await navigator.clipboard.writeText(value);
      setToast("Link copied");
    } catch {
      setToast(value);
    }
  };
  const t = (text) =>
    db?.settings.language === "vi" ? trMap[text] || text : text;
  if (!db)
    return (
      <div className="loading">
        <img src={A + "logo.19e74d23.svg"} />
        <p>{error || "Loading hustly.space…"}</p>
        {error && <button onClick={() => location.reload()}>Retry</button>}
      </div>
    );
  const ctx = {
    db,
    route,
    go,
    modal,
    setModal,
    mutate,
    refresh,
    run,
    toast: setToast,
    copy,
    t,
  };
  const path = route.split("?")[0];
  const pool = path.endsWith("/pool"),
    creator = path === "/create-competition",
    auth = path.startsWith("/auth/");
  return (
    <Ctx.Provider value={ctx}>
      {!pool && !creator && !auth && <Header />}
      {path.startsWith("/career") ? (
        <Career />
      ) : pool ? (
        <Pool />
      ) : creator ? (
        <CompetitionCreator />
      ) : auth ? (
        <Auth />
      ) : path === "/projects" ? (
        <Projects />
      ) : path.startsWith("/projects/") ? (
        <ProjectDetail id={path.split("/")[2]} />
      ) : path.startsWith("/user/") ? (
        <>
          <CareerEntry />
          <Profile />
        </>
      ) : path === "/your-activities" || path === "/your-competition" ? (
        <Activities />
      ) : path === "/settings" ? (
        <Settings />
      ) : path.startsWith("/competition/") || path.startsWith("/c/") ? (
        <CompetitionPage id={path.split("/")[2]} />
      ) : (
        <>
          <CareerEntry />
          <Home />
        </>
      )}
      {!pool && !creator && !auth && <Footer />}
      {modal && <Modals />}
      {toast && (
        <div role="status" className="toast">
          <Info size={17} />
          {toast}
          <button
            aria-label="Dismiss notification"
            onClick={() => setToast("")}
          >
            <X size={15} />
          </button>
        </div>
      )}
    </Ctx.Provider>
  );
}
function Header() {
  const { db, go, setModal, mutate, run, t, route } = useApp();
  const [menu, setMenu] = useState("");
  const nav = (to) => {
    setMenu("");
    go(to);
  };
  return (
    <header className="site-header">
      <Anchor to="/" className="brand">
        <img src={A + "logo.19e74d23.svg"} alt="hustly space" />
      </Anchor>
      <nav className="desktop-nav">
        {[
          ["/", "Home"],
          ["/projects", "Projects"],
          ["/your-activities", "Your Activities"],
          ["/career", "Career"],
        ].map(([to, label]) => (
          <Anchor
            key={to}
            to={to}
            className={route.split("?")[0] === to ? "active" : ""}
          >
            {t(label)}
          </Anchor>
        ))}
      </nav>
      <div className="header-actions">
        <Button
          kind="outline post-btn"
          onClick={() => go("/create-competition")}
        >
          <Trophy size={15} />
          {t("Post a competition")}
        </Button>
        <Button
          kind="white create-btn"
          onClick={() => setModal({ type: "createProject" })}
        >
          <FolderPlus size={15} />
          {t("Create Project")}
        </Button>
        <div className="dropdown-wrap">
          <IconButton
            icon={Bell}
            label="Notifications"
            onClick={() =>
              setMenu(menu === "notifications" ? "" : "notifications")
            }
          >
            {db.notifications.some((n) => !n.read) && (
              <b className="counter">
                {db.notifications.filter((n) => !n.read).length}
              </b>
            )}
          </IconButton>
          {menu === "notifications" && (
            <div className="dropdown notification-menu">
              <div className="row-between">
                <h3>Notifications</h3>
                <button
                  onClick={() => run(() => mutate("/notifications/read", {}))}
                >
                  Mark all read
                </button>
              </div>
              {db.notifications.map((n) => (
                <button key={n.id} className="notice" onClick={() => nav(POOL)}>
                  <span className={"dot " + (n.read ? "muted" : "")} />
                  <span>
                    <strong>{n.title}</strong>
                    <small>{n.body}</small>
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
        <button
          className="language"
          onClick={() =>
            run(() =>
              mutate(
                "/settings",
                { language: db.settings.language === "en" ? "vi" : "en" },
                "PATCH",
              ),
            )
          }
        >
          {db.settings.language.toUpperCase()}
        </button>
        <div className="dropdown-wrap">
          <button
            aria-label="Account menu"
            className="avatar-trigger"
            onClick={() => setMenu(menu === "account" ? "" : "account")}
          >
            <Avatar src={db.profile.avatar} />
          </button>
          {menu === "account" && (
            <div className="dropdown account-menu">
              <small>ACCOUNT</small>
              <button onClick={() => nav("/career?role=student")}>
                Career · Sinh viên
              </button>
              <button onClick={() => nav("/career?role=employer")}>
                Doanh nghiệp liên kết
              </button>
              <button onClick={() => nav("/career?role=reviewer")}>
                Quản trị Hustly · demo
              </button>
              <button onClick={() => nav("/user/" + db.profile.id)}>
                Account
              </button>
              <button
                onClick={() => {
                  setMenu("");
                  setModal({
                    type: "info",
                    title: "Change Password",
                    body: "Authentication in this local lab is simulated. Password changes require the original identity service and are not implemented here.",
                  });
                }}
              >
                Change Password
              </button>
              <button onClick={() => nav("/settings")}>Settings</button>
              <small>SESSION</small>
              <button
                onClick={() =>
                  run(async () => {
                    await mutate("/auth/logout", {});
                    nav("/auth/login");
                  })
                }
              >
                Log out
              </button>
            </div>
          )}
        </div>
        <button
          className="mobile-menu"
          aria-label="Open navigation menu"
          onClick={() => setMenu(menu === "nav" ? "" : "nav")}
        >
          <Menu />
        </button>
      </div>
      {menu === "nav" && (
        <nav className="mobile-nav">
          {[
            ["/", "Home"],
            ["/projects", "Projects"],
            ["/your-activities", "Your Activities"],
            ["/career", "Career"],
            ["/create-competition", "Post a competition"],
          ].map(([to, label]) => (
            <button key={to} onClick={() => nav(to)}>
              {t(label)}
            </button>
          ))}
          <button
            onClick={() => {
              setMenu("");
              setModal({ type: "createProject" });
            }}
          >
            Create Project
          </button>
        </nav>
      )}
    </header>
  );
}
function Footer() {
  return (
    <footer>
      <div>
        <Anchor to="/">
          <img
            className="footer-logo"
            src={A + "logo.19e74d23.svg"}
            alt="hustly space"
          />
        </Anchor>
        <p>
          The platform built to connect, build, and grow is now at your
          fingertips.
        </p>
      </div>
      <div>
        <h3>Contact us</h3>
        <p>hustly.space@gmail.com</p>
        <p>(+84) 92 947 7032</p>
        <p>Address: Hai Ba Trung, Hanoi, Vietnam</p>
      </div>
      <div className="footer-links">
        <Anchor to="/">Home</Anchor>
        <Anchor to="/projects">Projects</Anchor>
        <Anchor to="/your-activities">Your Activities</Anchor>
        <a
          href="https://www.facebook.com/hhhustly.space"
          target="_blank"
          rel="noreferrer"
        >
          Facebook ↗
        </a>
        <a
          href="https://www.instagram.com/hustly.space/"
          target="_blank"
          rel="noreferrer"
        >
          Instagram ↗
        </a>
      </div>
      <p className="copyright">
        © Copyright 2023, hustlyspace, all rights reserved.
      </p>
    </footer>
  );
}
function Cover({ item, small = false }) {
  return item.image ? (
    <img
      className={small ? "cover small" : "cover"}
      src={item.image}
      alt={item.title}
      loading="lazy"
    />
  ) : (
    <span className={(small ? "cover small" : "cover") + " placeholder-cover"}>
      {item.id === "ht-test-1" ? (
        "HT Test 1"
      ) : item.title === "HACK@HUSTLY" ? (
        <>
          <span className="hack-mark">H@H</span>
          <small>HACK@HUSTLY</small>
        </>
      ) : (
        item.title || "Project photo"
      )}
    </span>
  );
}
function CompetitionCard({ item }) {
  const { setModal } = useApp();
  return (
    <article
      className="competition-card"
      tabIndex={0}
      role="button"
      aria-label={item.title}
      onClick={() => setModal({ type: "competition", item })}
      onKeyDown={(e) => {
        if (e.key === "Enter") setModal({ type: "competition", item });
      }}
    >
      <Cover item={item} />
      <div className="competition-card-content">
        <div className="row-between">
          <h3>{item.title}</h3>
          <Pill kind={item.status === "Ongoing" ? "amber" : "green"}>
            {item.status}
          </Pill>
        </div>
        <p>{item.host}</p>
        <div className="meta">
          {item.days > 0 && (
            <span className="deadline">● {item.days}d left to apply</span>
          )}
          <span>
            <Globe size={14} />
            {item.city}
          </span>
          <span>
            <Calendar size={14} />
            {date(item.start)} – {date(item.end)}
          </span>
          {item.participants && (
            <span>
              <Users size={14} />
              {item.participants}
            </span>
          )}
        </div>
        <div className="tags">
          {item.tags?.map((tag) => (
            <Pill key={tag} kind={tag === "hustly buddy" ? "buddy" : ""}>
              {tag === "hustly buddy" ? "● " : ""}
              {tag}
            </Pill>
          ))}
        </div>
      </div>
    </article>
  );
}
const filterGroups = [
  [
    "STATUS",
    [
      ["Upcoming", 0],
      ["Open", 13],
      ["Ongoing", 35],
      ["Completed", 165],
    ],
  ],
  [
    "COMPETITION TYPE",
    [
      ["Hackathon", 68],
      ["Case Competition", 56],
      ["Pitch / Startup", 45],
      ["Debate / MUN", 3],
      ["Research / Paper", 41],
    ],
  ],
  [
    "CATEGORIES",
    [
      ["Technology & Engineering", 109],
      ["Business & Economics", 129],
      ["Science & Research", 15],
      ["Policy, Law & Society", 29],
      ["Healthcare & Biotech", 0],
    ],
  ],
  [
    "HOST TYPE",
    [
      ["Student Organization", 73],
      ["Company / Corporate / NGO", 140],
    ],
  ],
  [
    "OPEN TO",
    [
      ["High School Student", 103],
      ["University Student", 177],
      ["Professional", 85],
    ],
  ],
];
function matchesCompetitionFilter(c, label) {
  return (
    c.status === label ||
    c.type === label ||
    c.category === label ||
    c.hostType === label ||
    c.openTo?.includes(label) ||
    c.tags?.includes(label) ||
    false
  );
}
function FilterPanel({ selected, setSelected }) {
  const { db } = useApp();
  const [more, setMore] = useState(false);
  return (
    <div className="filters-body">
      {filterGroups.map(([title, options]) => (
        <details key={title} open>
          <summary>
            {title}
            <ChevronDown size={13} />
          </summary>
          {options.map(([label]) => (
            <label key={label} className="check-row">
              <input
                type="checkbox"
                checked={selected.includes(label)}
                onChange={() =>
                  setSelected(
                    selected.includes(label)
                      ? selected.filter((s) => s !== label)
                      : [...selected, label],
                  )
                }
              />
              <span>{label}</span>
              <small>
                {
                  db.competitions.filter((c) =>
                    matchesCompetitionFilter(c, label),
                  ).length
                }
              </small>
            </label>
          ))}
          {title === "CATEGORIES" && (
            <>
              <button className="text-btn" onClick={() => setMore(!more)}>
                {more ? "Show less" : "Show more (4)"}
              </button>
              {more &&
                [
                  "Arts & Design",
                  "Environment & Sustainability",
                  "Education",
                  "Others",
                ].map((label) => (
                  <label className="check-row" key={label}>
                    <input
                      type="checkbox"
                      checked={selected.includes(label)}
                      onChange={() =>
                        setSelected(
                          selected.includes(label)
                            ? selected.filter((s) => s !== label)
                            : [...selected, label],
                        )
                      }
                    />
                    {label}
                  </label>
                ))}
            </>
          )}
        </details>
      ))}
      <Button onClick={() => setSelected([])}>Reset filters</Button>
    </div>
  );
}
function Home() {
  const { db, setModal, mutate, run, go, t } = useApp();
  const profile = db.profile;
  const completed = [
    profile.firstName,
    profile.lastName,
    profile.city,
    profile.university,
    profile.domain,
    profile.tribe,
    profile.skills.length,
    profile.specialties.length,
    profile.about,
    profile.projects.length,
    profile.competitions.length,
    profile.cv,
  ].filter(Boolean).length;
  const strength = Math.round((completed / 12) * 100);
  const [search, setSearch] = useState(""),
    [query, setQuery] = useState(""),
    [filters, setFilters] = useState([]),
    [showFilters, setShowFilters] = useState(false),
    [suggestion, setSuggestion] = useState(""),
    [page, setPage] = useState(1);
  let list = db.competitions.filter((c) =>
    `${c.title} ${c.host} ${c.tags?.join(" ")}`
      .toLowerCase()
      .includes(query.toLowerCase()),
  );
  list = list.filter((c) =>
    filterGroups.every(([, options]) => {
      const chosen = options
        .map(([label]) => label)
        .filter((label) => filters.includes(label));
      return (
        !chosen.length ||
        chosen.some((label) => matchesCompetitionFilter(c, label))
      );
    }),
  );
  const extra = filters.filter(
    (label) =>
      !filterGroups.some(([, options]) => options.some(([s]) => s === label)),
  );
  if (extra.length)
    list = list.filter((c) =>
      extra.some((label) => matchesCompetitionFilter(c, label)),
    );
  const total = Math.ceil(list.length / 6);
  const visible = list.slice((page - 1) * 6, page * 6);
  return (
    <main className="home page">
      <form
        className="searchbar"
        onSubmit={(e) => {
          e.preventDefault();
          setQuery(search);
          setPage(1);
        }}
      >
        <button
          type="button"
          className="btn mobile-filter"
          aria-label="Filters"
          onClick={() => setShowFilters(true)}
        >
          <Filter size={18} />
        </button>
        <input
          aria-label="Search competitions"
          placeholder="Search by hackathon title or keyword"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <Button kind="white" type="submit">
          {t("Search")}
        </Button>
      </form>
      <div className="home-columns">
        <aside className="desktop-filters panel">
          <h4>{t("Filters")}</h4>
          <FilterPanel
            selected={filters}
            setSelected={(v) => {
              setFilters(v);
              setPage(1);
            }}
          />
        </aside>
        <div className="competition-feed">
          <form
            className="suggestion-box panel"
            onSubmit={(e) => {
              e.preventDefault();
              run(async () => {
                await mutate(
                  "/suggestions",
                  { value: suggestion },
                  "POST",
                  "Thanks! Your suggestion was saved locally.",
                );
                setSuggestion("");
              });
            }}
          >
            <span className="suggestion-icon">
              <Search size={22} />
            </span>
            <div>
              <strong>Can't find your competition?</strong>
              <small>Send us the link — we'll add it within 24h.</small>
            </div>
            <div className="suggestion-input">
              <input
                required
                aria-label="Suggest a competition"
                value={suggestion}
                onChange={(e) => setSuggestion(e.target.value)}
                placeholder="Paste a link or competition name"
              />
              <Button kind="white" type="submit">
                Submit
              </Button>
            </div>
          </form>
          <p className="showing">
            Showing {list.length ? (page - 1) * 6 + 1 : 0}–
            {Math.min(page * 6, list.length)} of {list.length} competitions
          </p>
          {visible.length ? (
            visible.map((item, index) => (
              <React.Fragment key={item.id}>
                <CompetitionCard item={item} />
                {index === 1 && (
                  <div className="mobile-inline">
                    <Discovery
                      title="⏰ Upcoming Deadlines"
                      items={db.competitions.filter((c) => c.days).slice(0, 5)}
                      deadline
                    />
                  </div>
                )}
              </React.Fragment>
            ))
          ) : (
            <Empty
              title="No competitions found"
              body="Try a different search or reset your filters."
            />
          )}
          <div className="pagination">
            {Array.from({ length: total }, (_, i) => i + 1).map((i) => (
              <button
                key={i}
                className={page === i ? "selected" : ""}
                onClick={() => {
                  setPage(i);
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
              >
                {i}
              </button>
            ))}
            {page < total && (
              <button aria-label="Next page" onClick={() => setPage(page + 1)}>
                <ChevronRight size={18} />
              </button>
            )}
          </div>
          <div className="mobile-inline">
            <Discovery
              title="🔥 Trending Now"
              items={db.competitions.filter((c) => c.views)}
            />
          </div>
        </div>
        <aside className="right-sidebar">
          <Discovery
            title="🔥 Trending Now"
            items={[
              ...db.competitions.filter((c) => c.views),
              db.competitions[1],
            ]}
          />
          <Discovery
            title="⏰ Upcoming Deadlines"
            items={db.competitions.filter((c) => c.days).slice(0, 3)}
            deadline
          />
          <div className="panel strength">
            <h4>✨ Your profile strength</h4>
            <div className="row-between">
              <strong>{strength}%</strong>
              <small>{completed} of 12 complete</small>
            </div>
            <div className="strength-meter">
              <span style={{ width: strength + "%" }} />
            </div>
            <h5>Make your profile stronger</h5>
            {[
              "Write your About me",
              "Add a project",
              "Add a joined or hosted competition",
              "Add your CV",
            ].map((s, i) => (
              <button
                key={s}
                onClick={() =>
                  go(
                    "/user/" +
                      db.profile.id +
                      "?edit=1&focus=" +
                      ["about", "project", "competition", "cv"][i],
                  )
                }
              >
                ＋ {s}
              </button>
            ))}
            <Button onClick={() => go("/user/" + db.profile.id + "?edit=1")}>
              Complete profile →
            </Button>
          </div>
          <button
            className="panel tips"
            onClick={() =>
              setModal({
                type: "info",
                title: "Tips for Winning Hackathons",
                body: "Start with a clear problem. Validate with real users. Build a small working feature, test it, and prepare a concise demo. Use the README to explain what works and what is simulated.",
              })
            }
          >
            <img src={A + "tips.jpg"} alt="Tips for Winning Hackathons" />
            <h3>Tips for Winning Hackathons</h3>
            <p>
              Learn the top strategies from past winners to boost your chances
              in upcoming competitions.
            </p>
            <span>Read more →</span>
          </button>
          <div className="panel">
            <h4>🔗 Quick Links</h4>
            <p>No quick links yet.</p>
            <button
              className="text-btn"
              onClick={() =>
                setModal({
                  type: "info",
                  title: "Quick Links",
                  body: "No quick links yet.",
                })
              }
            >
              See more →
            </button>
          </div>
        </aside>
      </div>
      {showFilters && (
        <Dialog title="Filters" onClose={() => setShowFilters(false)}>
          <FilterPanel
            selected={filters}
            setSelected={(v) => {
              setFilters(v);
              setPage(1);
            }}
          />
          <Button kind="white" onClick={() => setShowFilters(false)}>
            Show results
          </Button>
        </Dialog>
      )}
    </main>
  );
}
function Discovery({ title, items, deadline }) {
  const { setModal } = useApp();
  const [expanded, setExpanded] = useState(false);
  return (
    <div className="panel discovery">
      <h4>{title}</h4>
      {(expanded ? items : items.slice(0, 4)).map((item) => (
        <button
          key={item.id}
          onClick={() => setModal({ type: "competition", item })}
        >
          <Cover item={item} small />
          <span>
            <strong>{item.title}</strong>
            <small>
              {deadline
                ? "Closes " + date(item.deadline)
                : `${item.views || "2K"} views · 1 in team matching`}
            </small>
          </span>
          {deadline && <Pill kind="amber">● {item.days}d left</Pill>}
        </button>
      ))}
      <button
        className="text-btn"
        onClick={() => {
          setExpanded(!expanded);
          if (items.length <= 4) setModal({ type: "discovery", title, items });
        }}
      >
        See {expanded ? "less" : "more"} →
      </button>
    </div>
  );
}
function Profile() {
  const { db, route, mutate, run, copy, setModal } = useApp();
  const [editing, setEditing] = useState(route.includes("edit=1")),
    [form, setForm] = useState(structuredClone(db.profile)),
    [skillQuery, setSkillQuery] = useState("");
  const p = editing ? form : db.profile;
  const set = (key, val) => setForm({ ...form, [key]: val });
  useEffect(() => {
    if (route.includes("edit=1")) setEditing(true);
  }, [route]);
  return (
    <main className="page profile">
      <div
        className="profile-cover"
        style={p.cover ? { backgroundImage: `url(${p.cover})` } : {}}
      >
        {editing && (
          <ImageUpload
            label="Profile cover"
            value={p.cover}
            onChange={(v) => set("cover", v)}
          />
        )}
      </div>
      <div className="profile-intro">
        <button
          className="profile-avatar-control"
          aria-label="Edit profile photo"
          onClick={() =>
            setModal({
              type: "profilePhoto",
              src: p.avatar,
              onSave: (value) => {
                if (editing) setForm({ ...form, avatar: value });
                else
                  run(() =>
                    mutate(
                      "/profile",
                      { avatar: value },
                      "PATCH",
                      "Profile photo saved",
                    ),
                  );
              },
            })
          }
        >
          <Avatar src={p.avatar} className="profile-avatar" />
        </button>
        <div className="profile-heading">
          <div>
            {editing ? (
              <div className="row">
                <input
                  aria-label="First name"
                  maxLength={50}
                  value={p.firstName}
                  onChange={(e) => set("firstName", e.target.value)}
                />
                <input
                  aria-label="Last name"
                  maxLength={50}
                  value={p.lastName}
                  onChange={(e) => set("lastName", e.target.value)}
                />
              </div>
            ) : (
              <h1>
                {p.firstName} {p.lastName}
              </h1>
            )}
            <Pill kind="amber">{p.tribe}</Pill>
          </div>
          <div className="row">
            {editing ? (
              <>
                <Button
                  onClick={() => {
                    setEditing(false);
                    setForm(structuredClone(db.profile));
                  }}
                >
                  Cancel
                </Button>
                <Button
                  kind="white"
                  onClick={() =>
                    run(async () => {
                      await mutate("/profile", form, "PATCH", "Profile saved");
                      setEditing(false);
                    })
                  }
                >
                  Save Changes
                </Button>
              </>
            ) : (
              <>
                <Button onClick={() => copy(location.href)}>
                  <Share2 size={15} />
                  Share profile
                </Button>
                <Button
                  kind="white"
                  onClick={() => {
                    setForm(structuredClone(db.profile));
                    setEditing(true);
                  }}
                >
                  Edit profile
                </Button>
              </>
            )}
          </div>
        </div>
      </div>
      <div className="profile-columns">
        <section>
          <div className="panel">
            {editing ? (
              <>
                <Field label="About me">
                  <textarea
                    maxLength={750}
                    value={p.about}
                    onChange={(e) => set("about", e.target.value)}
                    placeholder="Tell people what you're building…"
                  />
                </Field>
                <small>{p.about.length}/750</small>
                <h4>Your tribe</h4>
                <Choices
                  options={["🔥 Ferno", "💧 Ocea", "🍀 Jade", "⭐ Aura"]}
                  value={p.tribe}
                  onChange={(v) => set("tribe", v)}
                />
                <div className="form-grid">
                  {["instagram", "facebook", "linkedin"].map((key) => (
                    <Field
                      label={key[0].toUpperCase() + key.slice(1)}
                      type="url"
                      key={key}
                      value={p.links?.[key] || ""}
                      onChange={(e) =>
                        set("links", { ...p.links, [key]: e.target.value })
                      }
                    />
                  ))}
                </div>
              </>
            ) : (
              <>
                <p className="prose">
                  {p.about ||
                    "Tell people what you're building, what drives you, and what kind of projects or teammates you're looking for."}
                </p>
                <div className="profile-meta">
                  <span>
                    Based in <strong>{p.city}</strong>
                  </span>
                  <span>
                    Domain <strong>{p.domain}</strong>
                  </span>
                  <span>
                    Projects <strong>{p.projects.length}</strong>
                  </span>
                  <span>
                    Competitions <strong>{p.competitions.length}</strong>
                  </span>
                </div>
                <div className="row">
                  {Object.entries(p.links || {})
                    .filter(([, url]) => /^https?:/.test(url))
                    .map(([key, url]) => (
                      <a key={key} href={url} target="_blank" rel="noreferrer">
                        {key} ↗
                      </a>
                    ))}
                </div>
              </>
            )}
          </div>
          {[
            ["Projects", "projects"],
            ["Competitions", "competitions"],
          ].map(([label, key]) => (
            <div className="panel" key={key}>
              <h2>{label}</h2>
              <p className="muted">
                {key === "projects"
                  ? "Projects you've joined, shown off on your portfolio."
                  : "Competitions you've joined and hosted."}
              </p>
              {p[key].length ? (
                p[key].map((entry, i) => (
                  <PortfolioDisplay
                    key={i}
                    entry={entry}
                    editing={editing}
                    onEdit={() =>
                      setModal({
                        type: "portfolioEntry",
                        entry,
                        onSave: (updated) =>
                          set(
                            key,
                            p[key].map((e, j) => (j === i ? updated : e)),
                          ),
                      })
                    }
                    onRemove={() =>
                      set(
                        key,
                        p[key].filter((_, j) => j !== i),
                      )
                    }
                  />
                ))
              ) : (
                <p className="muted">You haven't added any {key} yet</p>
              )}
              {editing && (
                <Button
                  onClick={() =>
                    setModal({
                      type:
                        key === "projects"
                          ? "projectPortfolio"
                          : "portfolioEntry",
                      selected: p.projects,
                      label: label.slice(0, -1),
                      onSave: (entry) => set(key, [...p[key], entry]),
                    })
                  }
                >
                  ＋ Add {label.toLowerCase().slice(0, -1)}
                </Button>
              )}
            </div>
          ))}
        </section>
        <aside>
          <div className="panel">
            <h4>ABOUT</h4>
            {editing ? (
              <>
                <Field
                  label="Birthday"
                  type="date"
                  value={p.birthday || ""}
                  onChange={(e) => set("birthday", e.target.value)}
                />
                <Field label="Your gender">
                  <select
                    value={p.gender || "Male"}
                    onChange={(e) => set("gender", e.target.value)}
                  >
                    {["Male", "Female", "Other", "Prefer not to say"].map(
                      (s) => (
                        <option key={s}>{s}</option>
                      ),
                    )}
                  </select>
                </Field>
                <Field label="Province / City">
                  <select
                    value={p.city}
                    onChange={(e) => set("city", e.target.value)}
                  >
                    {["Hà Nội", "Hồ Chí Minh", "Đà Nẵng", "Others"].map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                </Field>
                <Field
                  label="University"
                  value={p.university}
                  onChange={(e) => set("university", e.target.value)}
                />
                <Field
                  label="CV URL"
                  type="url"
                  value={p.cv || ""}
                  onChange={(e) => set("cv", e.target.value)}
                />
                <FileUpload
                  label="Upload CV"
                  accept=".pdf,.doc,.docx"
                  value={p.cvFile}
                  onChange={(file) =>
                    setForm({ ...form, cv: file?.url || "", cvFile: file })
                  }
                />
              </>
            ) : (
              <dl>
                <dt>Gender</dt>
                <dd>{p.gender || "Male"}</dd>
                <dt>Province / City</dt>
                <dd>{p.city}</dd>
                <dt>University</dt>
                <dd>{p.university}</dd>
                <dt>CV</dt>
                <dd>
                  {p.cv && /^(https?:|\/uploads\/)/.test(p.cv) ? (
                    <a href={p.cv} target="_blank" rel="noreferrer">
                      View CV ↗
                    </a>
                  ) : (
                    "Not added"
                  )}
                </dd>
              </dl>
            )}
          </div>
          <div className="panel">
            <h4>EXPERTISE</h4>
            <h5>Domain / Major</h5>
            {editing ? (
              <>
                <Field label="Domain">
                  <select
                    value={p.domain}
                    onChange={(e) => set("domain", e.target.value)}
                  >
                    {[
                      "Technology",
                      "Business",
                      "Design",
                      "Science",
                      "Others",
                    ].map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                </Field>
                <Choices
                  multiple
                  options={specialities}
                  value={p.specialties}
                  onChange={(v) => set("specialties", v)}
                />
              </>
            ) : (
              <div className="tags">
                <Pill>{p.domain}</Pill>
                {p.specialties.map((s) => (
                  <Pill key={s}>{s}</Pill>
                ))}
              </div>
            )}
            <h5>Skillsets</h5>
            {editing ? (
              <>
                <input
                  aria-label="Search skills"
                  placeholder="Search skills"
                  value={skillQuery}
                  onChange={(e) => setSkillQuery(e.target.value)}
                />
                <small>{p.skills.length} of 5 skills selected</small>
                <Choices
                  multiple
                  max={5}
                  options={[...new Set([...p.skills, ...skillsList])].filter(
                    (s) => s.toLowerCase().includes(skillQuery.toLowerCase()),
                  )}
                  value={p.skills}
                  onChange={(v) => set("skills", v)}
                />
              </>
            ) : (
              <div className="tags">
                {p.skills.map((s) => (
                  <Pill key={s}>{s}</Pill>
                ))}
              </div>
            )}
          </div>
          <div className="panel">
            <h3>Share your portfolio</h3>
            <p>
              Send this profile to teammates or recruiters — projects and tribe
              update automatically.
            </p>
            <Button onClick={() => copy(location.origin + "/user/" + p.id)}>
              Share profile
            </Button>
          </div>
        </aside>
      </div>
    </main>
  );
}
function Settings() {
  const { db, mutate, run } = useApp();
  return (
    <main className="page narrow">
      <h1>Settings</h1>
      <div className="panel">
        <h2>Appearance</h2>
        <Choices
          value={db.settings.theme}
          options={["dark", "light"]}
          onChange={(theme) =>
            run(() => mutate("/settings", { theme }, "PATCH"))
          }
        />
        <h2>Language</h2>
        <Choices
          value={db.settings.language}
          options={["en", "vi"]}
          onChange={(language) =>
            run(() => mutate("/settings", { language }, "PATCH"))
          }
        />
      </div>
      <div className="panel">
        <h3>Local development environment</h3>
        <p>
          This is an independent reconstruction. Data changes are saved on this
          machine. Original authentication, email delivery and external
          integrations are not connected.
        </p>
      </div>
    </main>
  );
}
function Modals() {
  const { modal, setModal, db, go } = useApp();
  const close = () => setModal(null);
  let content,
    title,
    wide = false;
  switch (modal.type) {
    case "createProject":
      title = "Create a project";
      content = <CreateProject close={close} />;
      break;
    case "applyProject":
      title = "Apply to " + modal.project.title;
      content = <ApplyProject project={modal.project} close={close} />;
      break;
    case "editProject":
      title = "Edit project";
      content = <EditProject project={modal.project} close={close} />;
      break;
    case "competition":
      title = modal.item.title;
      content = <CompetitionInfo item={modal.item} />;
      wide = true;
      break;
    case "discovery":
      title = modal.title;
      content = modal.items.map((c) => <CompetitionCard key={c.id} item={c} />);
      wide = true;
      break;
    case "newTopic":
      title = "New topic";
      content = <NewTopic close={close} />;
      break;
    case "topic":
      title = db.topics.find((t) => t.id === modal.id)?.title || "Topic";
      content = <Topic id={modal.id} />;
      break;
    case "announcement":
      title = modal.item.title;
      content = (
        <>
          <div className="tags">
            <Pill>{modal.item.category}</Pill>
            <small>{modal.item.date}</small>
          </div>
          <p className="prose">{modal.item.body}</p>
        </>
      );
      break;
    case "submission":
      title = "Build Phase · Submission";
      content = <Submission close={close} />;
      break;
    case "myTeam":
      title = "My team";
      content = <MyTeam />;
      wide = true;
      break;
    case "team":
      title = modal.team.name;
      content = <TeamInfo team={modal.team} close={close} />;
      break;
    case "report":
      title = "Report";
      content = <Report id={modal.id} close={close} />;
      break;
    case "portfolioEntry":
      title = modal.entry ? "Edit competition" : "Add competition";
      content = (
        <PortfolioEntry
          entry={modal.entry}
          onSave={modal.onSave}
          close={close}
        />
      );
      break;
    case "projectPortfolio":
      title = "Add or browse project";
      content = (
        <ProjectPortfolioPicker
          selected={modal.selected}
          onSave={modal.onSave}
          close={close}
        />
      );
      break;
    case "profilePhoto":
      title = "Profile photo";
      content = (
        <ProfilePhotoEditor
          src={modal.src}
          onSave={modal.onSave}
          close={close}
        />
      );
      break;
    case "imagePreview":
      title = modal.title || "View image";
      content = <img className="image-preview" src={modal.src} alt={title} />;
      wide = true;
      break;
    case "poolSettings":
      title = "Settings";
      content = <PoolSettings />;
      break;
    case "poolGuide":
      title = "How this pool works";
      content = <PoolGuide close={close} />;
      break;
    case "drafts":
      title = "Drafts";
      content = <DraftLibrary onSelect={modal.onSelect} close={close} />;
      break;
    case "register":
      title = "Register · " + modal.item.title;
      content = <Register item={modal.item} close={close} />;
      break;
    default:
      title = modal.title || "hustly.space";
      content = <p className="prose">{modal.body}</p>;
  }
  return (
    <Dialog title={title} onClose={close} wide={wide}>
      {content}
    </Dialog>
  );
}
function NewTopic({ close }) {
  const { mutate, run } = useApp();
  const [category, setCategory] = useState("Rules Q&A"),
    [title, setTitle] = useState(""),
    [body, setBody] = useState(""),
    [anonymous, setAnonymous] = useState(false),
    [busy, setBusy] = useState(false);
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        setBusy(true);
        run(async () => {
          await mutate(
            "/topics",
            { category, title, body, anonymous },
            "POST",
            "Topic posted locally",
          );
          close();
        }).finally(() => setBusy(false));
      }}
    >
      <Field label="Category">
        <Choices
          options={["Rules Q&A", "Find teammates", "Tips", "Off-topic"]}
          value={category}
          onChange={setCategory}
        />
      </Field>
      <Field
        label="Title"
        required
        value={title}
        maxLength={120}
        onChange={(e) => setTitle(e.target.value)}
      />
      <small>{title.length}/120</small>
      <Field label="Content">
        <textarea
          required
          value={body}
          maxLength={2000}
          onChange={(e) => setBody(e.target.value)}
        />
      </Field>
      <small>{body.length}/2000</small>
      <label className="check-row anonymous">
        <input
          type="checkbox"
          checked={anonymous}
          onChange={(e) => setAnonymous(e.target.checked)}
        />
        <span>
          <strong>Post anonymously</strong>
          <small>Your name and avatar will be hidden from everyone</small>
        </span>
      </label>
      <div className="form-footer">
        <Button type="button" onClick={close}>
          Cancel
        </Button>
        <Button kind="pink" disabled={!title.trim() || !body.trim() || busy}>
          Post
        </Button>
      </div>
    </form>
  );
}
function Topic({ id }) {
  const { db, mutate, run } = useApp();
  const [body, setBody] = useState("");
  const t = db.topics.find((t) => t.id === id);
  return (
    <>
      <div className="tags">
        <Pill>{t.category}</Pill>
        <small>{t.author}</small>
      </div>
      <p className="prose">{t.body}</p>
      <Button
        kind={t.liked ? "pink" : ""}
        onClick={() => run(() => mutate(`/topics/${t.id}/like`, {}))}
      >
        <Heart size={16} fill={t.liked ? "currentColor" : "none"} />
        {t.likes}
      </Button>
      <h3>Replies ({t.comments.length})</h3>
      {t.comments.map((c) => (
        <div className="comment" key={c.id}>
          <Avatar name={c.author} />
          <div>
            <strong>{c.author}</strong>
            <p>{c.body}</p>
          </div>
        </div>
      ))}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          run(async () => {
            await mutate(`/topics/${id}/comments`, { body });
            setBody("");
          });
        }}
      >
        <Field label="Reply">
          <textarea
            required
            placeholder="Write a reply…"
            maxLength={2000}
            value={body}
            onChange={(e) => setBody(e.target.value)}
          />
        </Field>
        <Button kind="pink" disabled={!body.trim()}>
          Post reply
        </Button>
      </form>
    </>
  );
}
function Submission({ close }) {
  const { db, mutate, run } = useApp();
  const existing = db.submissions.find((s) => s.roundId === "build");
  const [title, setTitle] = useState(existing?.title || ""),
    [url, setUrl] = useState(existing?.url || ""),
    [notes, setNotes] = useState(existing?.notes || ""),
    [busy, setBusy] = useState(false);
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        setBusy(true);
        run(async () => {
          await mutate(
            "/submissions",
            { title, url, notes, roundId: "build" },
            "POST",
            "Submission saved locally",
          );
          close();
        }).finally(() => setBusy(false));
      }}
    >
      <Pill kind={existing ? "green" : "amber"}>
        {existing ? "Submitted" : "Not submitted"}
      </Pill>
      <p>Submission deadline · 19/12/2026 21:00</p>
      <div className="local-note">
        Submission fields below are a local simulation. The original page did
        not expose a submission form for this account. Saving here does not
        submit your competition entry.
      </div>
      <Field
        label="Project title *"
        required
        maxLength={255}
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />
      <Field
        label="Pitch deck / product URL *"
        required
        type="url"
        value={url}
        onChange={(e) => setUrl(e.target.value)}
      />
      <Field label="Notes">
        <textarea
          maxLength={2000}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
      </Field>
      <div className="form-footer">
        <Button type="button" onClick={close}>
          Cancel
        </Button>
        <Button kind="pink" disabled={busy}>
          {existing ? "Update local submission" : "Save local submission"}
        </Button>
      </div>
    </form>
  );
}
function EditProject({ project: p, close }) {
  const { mutate, run } = useApp();
  const [form, setForm] = useState({
    title: p.title,
    description: p.description,
    status: p.status,
    recruitment: p.recruitment,
  });
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        run(async () => {
          await mutate("/projects/" + p.id, form, "PATCH", "Project saved");
          close();
        });
      }}
    >
      <Field
        label="Title"
        required
        value={form.title}
        onChange={(e) => setForm({ ...form, title: e.target.value })}
      />
      <Field label="Description">
        <textarea
          required
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
        />
      </Field>
      <Field label="Status">
        <Choices
          options={["Active", "Completed"]}
          value={form.status}
          onChange={(v) => setForm({ ...form, status: v })}
        />
      </Field>
      <Field label="Recruitment">
        <Choices
          options={["Open", "Closed"]}
          value={form.recruitment}
          onChange={(v) => setForm({ ...form, recruitment: v })}
        />
      </Field>
      <Button kind="white">Save Changes</Button>
    </form>
  );
}
function Register({ item, close }) {
  const { mutate, run, db } = useApp();
  const [team, setTeam] = useState(""),
    [answers, setAnswers] = useState({});
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        run(async () => {
          await mutate(
            `/competitions/${item.id}/register`,
            { team, answers },
            "POST",
            "Registration saved locally",
          );
          close();
        });
      }}
    >
      <p className="local-note">
        Local registration simulation. No entry is submitted to Hustly.
      </p>
      <Field
        label="Team name"
        required
        value={team}
        onChange={(e) => setTeam(e.target.value)}
      />
      <RegistrationFields
        questions={(item.registration || []).filter(
          (q) => q.label !== "Team name",
        )}
        answers={answers}
        onChange={setAnswers}
      />
      <Button kind="pink">Register locally</Button>
    </form>
  );
}

createRoot(document.getElementById("root")).render(<App />);
function Auth() {
  const { go, run, mutate, route, setModal } = useApp();
  const [email, setEmail] = useState("demo@hustly.local");
  return (
    <div className="auth-page">
      <header>
        <Anchor to="/">
          <img src={A + "logo.19e74d23.svg"} alt="hustly space" />
        </Anchor>
        <nav>
          <Anchor to="/">Competitions</Anchor>
          <Anchor to="/projects">Projects</Anchor>
          <Anchor to="/your-activities">Your Activities</Anchor>
        </nav>
      </header>
      <div className="auth-layout">
        <div className="auth-art">
          <span>
            connect.
            <br />
            build.
            <br />
            grow.
          </span>
          <div className="orbit one" />
          <div className="orbit two" />
          <div className="orbit three" />
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            run(async () => {
              await mutate("/auth/login", { email });
              go("/");
            });
          }}
        >
          <h2>Login account</h2>
          <p>Welcome to hustly.space, đồng chí</p>
          <div className="local-note">
            Local demo sign-in. Use a test email. Do not enter your real
            password.
          </div>
          <Field
            label="Email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <Field label="Password">
            <input
              type="password"
              disabled
              placeholder="Not used in local demo"
            />
          </Field>
          <button
            type="button"
            className="text-btn forgot"
            onClick={() =>
              setModal({
                type: "info",
                title: "Password recovery",
                body: "Email recovery requires the original authentication service. Use the local demo login to test this reconstruction.",
              })
            }
          >
            Forgot password?
          </button>
          <Button kind="white" type="submit">
            Login
          </Button>
          <div className="or-divider">or</div>
          <Button
            type="button"
            onClick={() =>
              setModal({
                type: "info",
                title: "Sign in with Google",
                body: "Google OAuth is not configured for localhost. Use the local demo email login. No credentials are sent to Hustly or Google.",
              })
            }
          >
            G　Sign in with Google
          </Button>
          <p>
            Do not have an account?{" "}
            <button
              type="button"
              className="text-btn"
              onClick={() =>
                setModal({
                  type: "info",
                  title: "Create my account",
                  body: "Local demo profiles are preloaded. To test onboarding, edit your profile after signing in. Real account registration is not connected.",
                })
              }
            >
              Create my account
            </button>
          </p>
        </form>
      </div>
    </div>
  );
}
function CompetitionCreator() {
  const { db, go, mutate, run, toast, setModal } = useApp();
  const [review, setReview] = useState(false),
    [creating, setCreating] = useState(false);
  const [step, setStep] = useState(0),
    [form, setForm] = useState(() => {
      try {
        return (
          JSON.parse(localStorage.getItem("hustly-draft")) || {
            title: "",
            localDraftId: crypto.randomUUID(),
            host: "",
            description: "",
            start: "",
            end: "",
            deadline: "",
            type: "Hackathon",
            city: "Hà Nội",
            category: "Technology & Engineering",
            rounds: [{ name: "", start: "", end: "", description: "" }],
            prizes: [{ title: "", description: "" }],
            contacts: [{ name: "", role: "", url: "" }],
            registration: [],
            registrationMode: "hustly",
            formTemplate: "Team competition",
            teamMin: 1,
            teamMax: 3,
          }
        );
      } catch {
        return {};
      }
    }),
    [saved, setSaved] = useState(false);
  const set = (key, val) => {
    setForm({ ...form, [key]: val });
    setSaved(false);
  };
  const saveDraft = () => {
    const savedDraft = persistDraft(form);
    setSaved(!!savedDraft);
    toast(
      savedDraft
        ? "Draft saved in this browser"
        : "Browser draft storage is full. Reduce images or remove old drafts.",
    );
  };
  const updateArray = (key, index, field, val) =>
    set(
      key,
      form[key].map((item, i) =>
        i === index ? { ...item, [field]: val } : item,
      ),
    );
  const goRegistration = () => {
    const errors = [];
    if (!form.title?.trim() || !form.host?.trim() || !form.description?.trim())
      errors.push("title, organization and description");
    if (!form.start || !form.end || !form.applicationStart || !form.deadline)
      errors.push("all four dates");
    if (form.start && form.end && form.start > form.end)
      errors.push("end date after start date");
    if (!form.social && !form.facebook && !form.instagram)
      errors.push("at least one social media URL");
    if (!form.hostType || !form.openTo?.length)
      errors.push("host type and audience");
    if (!form.subcategories?.length) errors.push("at least one sub-category");
    if ((Number(form.teamMin) || 1) > (Number(form.teamMax) || 3))
      errors.push("maximum team size at least the minimum");
    if (
      !form.rounds?.length ||
      form.rounds.some(
        (r) => !r.name?.trim() || !r.description?.trim() || !r.start || !r.end,
      )
    )
      errors.push("each round’s name, description and dates");
    if (errors.length) {
      toast("Finish Competition Info first: " + errors.join("; "));
      return;
    }
    setStep(1);
    window.scrollTo(0, 0);
  };
  const c = {
    ...form,
    id: "preview",
    status: "Draft",
    tags: [form.type || "Hackathon"],
    title: form.title || "Your competition title",
    host: form.host || "Your organization",
  };
  const reviewForm = () => {
    const error = validateRegistration(form);
    if (error) {
      toast(error);
      return;
    }
    setReview(true);
    window.scrollTo(0, 0);
  };
  const createCompetition = () => {
    setCreating(true);
    run(async () => {
      const item = await mutate(
        "/competitions",
        form,
        "POST",
        "Competition created locally",
      );
      localStorage.removeItem("hustly-draft");
      go("/competition/" + item.id);
    }).finally(() => setCreating(false));
  };
  useEffect(() => {
    const timer = setTimeout(() => {
      if (form.title || form.description) {
        setSaved(!!persistDraft(form));
      }
    }, 800);
    return () => clearTimeout(timer);
  }, [form]);
  if (review)
    return (
      <ApplicationPreview
        form={form}
        onBack={() => setReview(false)}
        onCreate={createCompetition}
        busy={creating}
      />
    );
  return (
    <div className={"creator " + (step === 1 ? "creator-registration" : "")}>
      <header className="creator-header">
        <div className="row">
          <IconButton
            icon={db.settings.theme === "dark" ? Moon : Sun}
            label="Toggle theme"
            onClick={() =>
              run(() =>
                mutate(
                  "/settings",
                  { theme: db.settings.theme === "dark" ? "light" : "dark" },
                  "PATCH",
                ),
              )
            }
          />
          <Button
            onClick={() =>
              setModal({
                type: "drafts",
                onSelect: (d) => {
                  setForm(d);
                  setStep(0);
                },
              })
            }
          >
            Drafts{" "}
            {JSON.parse(localStorage.getItem("hustly-drafts") || "[]").length}
          </Button>
          <IconButton icon={ArrowLeft} label="Back" onClick={() => go("/")} />
          <img src={A + "logo.19e74d23.svg"} alt="hustly space" />
        </div>
        <div className="row">
          <Button onClick={saveDraft}>
            {saved ? "✓ Draft saved" : "Save draft"}
          </Button>
          <Button
            onClick={() => {
              localStorage.removeItem("hustly-draft");
              location.reload();
            }}
          >
            Reset form
          </Button>
        </div>
      </header>
      <div className="creator-layout">
        <section>
          <div className="tabs">
            <button
              className={step === 0 ? "active" : ""}
              onClick={() => setStep(0)}
            >
              Competition Info
            </button>
            <button
              className={step === 1 ? "active" : ""}
              onClick={goRegistration}
            >
              Registration
            </button>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (step === 0) {
                goRegistration();
              } else reviewForm();
            }}
          >
            {step === 0 ? (
              <>
                <h2>Basic Information</h2>
                <p>
                  Tell us about your competition — this fills the live preview
                  on the right as you type.
                </p>
                <Field
                  label="Competition Title *"
                  required
                  maxLength={255}
                  value={form.title}
                  onChange={(e) => set("title", e.target.value)}
                />
                <Field
                  label="Organization *"
                  required
                  maxLength={255}
                  value={form.host}
                  onChange={(e) => set("host", e.target.value)}
                />
                <Field label="Description *">
                  <textarea
                    required
                    maxLength={5000}
                    value={form.description}
                    onChange={(e) => set("description", e.target.value)}
                  />
                </Field>
                <ImageUpload
                  label="Banner image"
                  value={form.image}
                  onChange={(v) => set("image", v)}
                />
                <div className="form-grid">
                  <Field label="Competition Category *">
                    <select
                      value={form.category}
                      onChange={(e) => set("category", e.target.value)}
                    >
                      {competitionCategories.map((s) => (
                        <option key={s}>{s}</option>
                      ))}
                    </select>
                  </Field>
                  <Field label="Sub-category *">
                    <div>
                      <Choices
                        multiple
                        max={4}
                        options={
                          form.category === "Technology & Engineering"
                            ? technologySubcategories
                            : form.subcategories || []
                        }
                        value={form.subcategories || []}
                        onChange={(v) => set("subcategories", v)}
                      />
                      {form.category !== "Technology & Engineering" && (
                        <input
                          aria-label="Sub-categories"
                          placeholder="Enter sub-categories separated by commas"
                          value={(form.subcategories || []).join(", ")}
                          onChange={(e) =>
                            set(
                              "subcategories",
                              e.target.value
                                .split(",")
                                .map((s) => s.trim())
                                .filter(Boolean)
                                .slice(0, 4),
                            )
                          }
                        />
                      )}
                      <small>
                        {form.subcategories?.length || 0}/4 selected
                      </small>
                    </div>
                  </Field>
                  <Field label="Competition Type *">
                    <select
                      value={form.type}
                      onChange={(e) => set("type", e.target.value)}
                    >
                      {filterGroups[1][1].map(([s]) => (
                        <option key={s}>{s}</option>
                      ))}
                    </select>
                  </Field>
                  {[
                    ["start", "Start Date *"],
                    ["end", "End Date *"],
                    ["applicationStart", "Application Start Date"],
                    ["deadline", "Application Deadline *"],
                  ].map(([key, label]) => (
                    <div key={key} className="date-time-field">
                      <Field
                        label={label}
                        required={key !== "applicationStart"}
                        type="date"
                        value={form[key] || ""}
                        onChange={(e) => set(key, e.target.value)}
                      />
                      <input
                        aria-label={label + " time"}
                        type="time"
                        value={form.times?.[key] || "23:59"}
                        onChange={(e) =>
                          set("times", { ...form.times, [key]: e.target.value })
                        }
                      />
                    </div>
                  ))}
                  <Field
                    label="Booklet URL"
                    type="url"
                    value={form.booklet || ""}
                    onChange={(e) => set("booklet", e.target.value)}
                  />
                  <Field
                    label="Facebook URL"
                    type="url"
                    value={form.facebook || ""}
                    onChange={(e) => set("facebook", e.target.value)}
                  />
                  <Field
                    label="Instagram URL"
                    type="url"
                    value={form.instagram || ""}
                    onChange={(e) => set("instagram", e.target.value)}
                  />
                  <Field
                    label="Website URL"
                    type="url"
                    value={form.social || ""}
                    onChange={(e) => set("social", e.target.value)}
                  />
                </div>
                <h2>Team & Eligibility</h2>
                <p>Define team requirements and who can participate</p>
                <div className="form-grid">
                  <Field
                    label="Team Size Min"
                    type="number"
                    min={1}
                    value={form.teamMin || 1}
                    onChange={(e) => set("teamMin", e.target.value)}
                  />
                  <Field
                    label="Team Size Max"
                    type="number"
                    min={1}
                    value={form.teamMax || 3}
                    onChange={(e) => set("teamMax", e.target.value)}
                  />
                </div>
                <Field label="Host Type">
                  <select
                    value={form.hostType || ""}
                    onChange={(e) => set("hostType", e.target.value)}
                  >
                    <option value="">Choose host type</option>
                    <option>Student Organization / University</option>
                    <option>Company / Corporate / NGO</option>
                  </select>
                </Field>
                <Field label="Location">
                  <select
                    value={form.city}
                    onChange={(e) => set("city", e.target.value)}
                  >
                    {["Hà Nội", "Hồ Chí Minh", "Đà Nẵng", "Others"].map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                </Field>
                <Field label="Open To">
                  <Choices
                    options={[
                      "High School Student",
                      "University Student",
                      "Professional",
                    ]}
                    value={form.openTo || []}
                    multiple
                    onChange={(v) => set("openTo", v)}
                  />
                </Field>
                <h2>Rounds & Timeline</h2>
                {form.rounds?.map((r, i) => (
                  <div className="panel" key={i}>
                    <div className="row-between">
                      <h3>Round {i + 1}</h3>
                      {i > 0 && (
                        <button
                          type="button"
                          aria-label="Remove round"
                          onClick={() =>
                            set(
                              "rounds",
                              form.rounds.filter((_, j) => i !== j),
                            )
                          }
                        >
                          <X size={16} />
                        </button>
                      )}
                    </div>
                    <Field
                      label="Round Name"
                      value={r.name}
                      onChange={(e) =>
                        updateArray("rounds", i, "name", e.target.value)
                      }
                    />
                    <div className="form-grid">
                      {["start", "end"].map((key) => (
                        <Field
                          key={key}
                          label={key === "start" ? "Start Date" : "End Date"}
                          type="date"
                          value={r[key]}
                          onChange={(e) =>
                            updateArray("rounds", i, key, e.target.value)
                          }
                        />
                      ))}
                    </div>
                    <Field label="Description">
                      <textarea
                        value={r.description}
                        onChange={(e) =>
                          updateArray(
                            "rounds",
                            i,
                            "description",
                            e.target.value,
                          )
                        }
                      />
                    </Field>
                  </div>
                ))}
                <Button
                  type="button"
                  onClick={() =>
                    set("rounds", [
                      ...form.rounds,
                      { name: "", start: "", end: "", description: "" },
                    ])
                  }
                >
                  ＋ Add Round
                </Button>
                <h2>Prizes</h2>
                {form.prizes?.map((p, i) => (
                  <div className="panel" key={i}>
                    <Field
                      label="Prize Title"
                      value={p.title}
                      onChange={(e) =>
                        updateArray("prizes", i, "title", e.target.value)
                      }
                    />
                    <Field label="Prize Description">
                      <textarea
                        value={p.description}
                        onChange={(e) =>
                          updateArray(
                            "prizes",
                            i,
                            "description",
                            e.target.value,
                          )
                        }
                      />
                    </Field>
                  </div>
                ))}
                <Button
                  type="button"
                  onClick={() =>
                    set("prizes", [
                      ...form.prizes,
                      { title: "", description: "" },
                    ])
                  }
                >
                  ＋ Add Prize
                </Button>
                <h2>Organizers</h2>
                {form.contacts?.map((contact, i) => (
                  <div className="panel" key={i}>
                    <Field
                      label="Name"
                      value={contact.name}
                      onChange={(e) =>
                        updateArray("contacts", i, "name", e.target.value)
                      }
                    />
                    <Field
                      label="Role"
                      value={contact.role}
                      onChange={(e) =>
                        updateArray("contacts", i, "role", e.target.value)
                      }
                    />
                    <Field
                      label="Social / Profile URL"
                      type="url"
                      value={contact.url}
                      onChange={(e) =>
                        updateArray("contacts", i, "url", e.target.value)
                      }
                    />
                  </div>
                ))}
                <Button
                  type="button"
                  onClick={() =>
                    set("contacts", [
                      ...form.contacts,
                      { name: "", role: "", url: "" },
                    ])
                  }
                >
                  ＋ Add Contact
                </Button>
                <div className="form-footer">
                  <Button kind="pink" type="submit">
                    Next: Create Registration Form →
                  </Button>
                </div>
              </>
            ) : (
              <ApplicationFormBuilder
                form={form}
                onChange={(next) => {
                  setForm(next);
                  setSaved(false);
                }}
                onBack={() => setStep(0)}
                onReview={reviewForm}
              />
            )}
          </form>
        </section>
        <aside>
          <h5>LIVE PREVIEW — WHAT APPLICANTS SEE</h5>
          <div className="panel">
            <CompetitionInfo item={c} />
          </div>
        </aside>
      </div>
    </div>
  );
}
function Activities() {
  const { db } = useApp();
  const [tab, setTab] = useState("Competitions"),
    [status, setStatus] = useState("All");
  return (
    <main className="page activities">
      <h1>Your Activities</h1>
      <p>
        Everything you're involved in — competitions and projects, in one place.
      </p>
      <div className="tabs">
        {["Competitions", "Projects"].map((t) => (
          <button
            key={t}
            className={tab === t ? "active" : ""}
            onClick={() => setTab(t)}
          >
            {t}
          </button>
        ))}
      </div>
      {tab === "Competitions" ? (
        <>
          <h2>
            Competitions You've Joined{" "}
            <Pill>{db.joinedCompetitions.length}</Pill>
          </h2>
          <div className="chips">
            {["All", "Open", "Upcoming", "Ongoing", "Completed"].map((s) => (
              <button
                key={s}
                className={s === status ? "selected" : ""}
                onClick={() => setStatus(s)}
              >
                {s}
              </button>
            ))}
          </div>
          {db.competitions
            .filter(
              (c) =>
                db.joinedCompetitions.includes(c.id) &&
                (status === "All" || status === c.status),
            )
            .map((c) => (
              <CompetitionCard key={c.id} item={c} />
            ))}
        </>
      ) : (
        <>
          <h2>Your projects</h2>
          {db.projects
            .filter(
              (p) =>
                p.owned ||
                db.following.includes(p.id) ||
                db.applications.some((a) => a.projectId === p.id),
            )
            .map((p) => (
              <ProjectCard key={p.id} project={p} />
            ))}
          {!db.projects.some(
            (p) =>
              p.owned ||
              db.following.includes(p.id) ||
              db.applications.some((a) => a.projectId === p.id),
          ) && (
            <Empty
              title="No projects yet"
              body="Create a project, follow one or apply to an open role."
            />
          )}
          <h2>Applications</h2>
          {db.applications
            .filter((a) => a.projectId)
            .map((a) => (
              <div className="panel" key={a.id}>
                {db.projects.find((p) => p.id === a.projectId)?.title} ·{" "}
                {a.role}
                <Pill kind="amber">{a.status}</Pill>
              </div>
            ))}
        </>
      )}
    </main>
  );
}
function CompetitionInfo({ item: c }) {
  const { db, go, copy, mutate, run, setModal } = useApp();
  const joined = db.joinedCompetitions.includes(c.id);
  return (
    <div className="competition-info">
      <div className="row-between">
        <div className="tags">
          <Pill kind={c.status === "Ongoing" ? "amber" : "green"}>
            {c.status}
          </Pill>
          {c.buddy && <Pill kind="buddy">hustly buddy</Pill>}
        </div>
        <Button onClick={() => copy(location.origin + "/competition/" + c.id)}>
          <Copy size={14} />
          Copy Link
        </Button>
      </div>
      <div className="competition-info-head">
        <Cover item={c} />
        <div>
          <h1>
            <Anchor to={"/competition/" + c.id}>{c.title}</Anchor>
          </h1>
          <p>Hosted by {c.host}</p>
        </div>
      </div>
      <div className="event-facts">
        <Calendar />
        <div>
          <strong>
            {date(c.start)} → {date(c.end)}
          </strong>
          <small>Start → End date</small>
        </div>
        <Globe />
        <div>
          <strong>{c.city}</strong>
          <small>
            Vietnam · Team {c.teamMin || (c.id === CID ? 2 : 1)}–
            {c.teamMax || 3}
          </small>
        </div>
      </div>
      <div className="registration-box">
        <small>Registration</small>
        <h3>{joined ? "Under review" : "Applications open"}</h3>
        <p>
          {joined
            ? "Submitted — you're in the pool"
            : "Register your team or find teammates first."}
        </p>
        <p>
          {joined
            ? "While organizers review, follow round updates, reminders and Q&A in the pool."
            : ""}
        </p>
        <div className="row">
          {joined ? (
            <>
              {c.id === CID && (
                <Button kind="pink" onClick={() => go(POOL)}>
                  Follow in the pool →
                </Button>
              )}
              <Button onClick={() => go(`/competition/${c.id}/apply`)}>
                View your application
              </Button>
            </>
          ) : c.registrationMode === "external" &&
            /^https?:/.test(c.registrationUrl || "") ? (
            <a
              className="btn pink"
              href={c.registrationUrl}
              target="_blank"
              rel="noreferrer"
            >
              Register ↗
            </a>
          ) : (
            <Button
              kind="pink"
              onClick={() => setModal({ type: "register", item: c })}
            >
              Register
            </Button>
          )}
        </div>
        {c.participants && <small>{c.participants} participants</small>}
      </div>
      <h2>About event</h2>
      <div className="tags">
        {c.tags?.map((tag) => (
          <Pill key={tag}>{tag}</Pill>
        ))}
      </div>
      <p className="prose">
        {c.description ||
          "Full event details were not available in the surveyed local dataset."}
      </p>
      {c.id === CID && (
        <>
          <div className="event-rounds">
            {db.rounds.map((r, i) => (
              <div className="event-round" key={r.id}>
                <span className="date-block">
                  {r.start.slice(5, 7) === "11" ? "NOV" : "DEC"}
                  <strong>{r.start.slice(8)}</strong>2026
                </span>
                <div>
                  <h3>
                    Round {i + 1}: {r.name}
                  </h3>
                  <p>{r.description}</p>
                  <small>
                    Start: {date(r.start)}　End: {date(r.end)}
                  </small>
                </div>
              </div>
            ))}
          </div>
          <h2>Prize fund</h2>
          {[
            ["Winner", "2.000.000 VND Cash Prize"],
            ["2nd Prize", "1.000.000 VND Cash Prize"],
            ["3rd Prize", "500.000 VND Cash Prize"],
            ["All Participants", "Certificate of Participation"],
          ].map(([title, body], i) => (
            <div className="prize" key={title}>
              <span>{i + 1}.</span>
              <div>
                <h3>{title}</h3>
                <p>{body}</p>
                <p>Connection Day with hustly</p>
              </div>
            </div>
          ))}
          <h2>Organizers</h2>
          <p>hustly.space</p>
          <h2>Contact us</h2>
          <a
            href="https://www.instagram.com/hustly.space/"
            target="_blank"
            rel="noreferrer"
          >
            Instagram ↗
          </a>
        </>
      )}
      {c.owned && (
        <>
          {c.rounds?.filter((r) => r.name).length > 0 && (
            <>
              <h2>Rounds & Timeline</h2>
              {c.rounds
                .filter((r) => r.name)
                .map((r, i) => (
                  <div className="event-round" key={i}>
                    <div>
                      <h3>
                        Round {i + 1}: {r.name}
                      </h3>
                      <p>{r.description}</p>
                      <small>
                        {date(r.start)} – {date(r.end)}
                      </small>
                    </div>
                  </div>
                ))}
            </>
          )}
          {c.prizes?.filter((p) => p.title).length > 0 && (
            <>
              <h2>Prize fund</h2>
              {c.prizes
                .filter((p) => p.title)
                .map((p, i) => (
                  <div className="prize" key={i}>
                    <span>{i + 1}.</span>
                    <div>
                      <h3>{p.title}</h3>
                      <p>{p.description}</p>
                    </div>
                  </div>
                ))}
            </>
          )}
          {c.contacts?.filter((p) => p.name).length > 0 && (
            <>
              <h2>Organizers</h2>
              {c.contacts
                .filter((p) => p.name)
                .map((p, i) => (
                  <div className="panel" key={i}>
                    <h3>{p.name}</h3>
                    <p>{p.role}</p>
                    {/^https?:/.test(p.url) && (
                      <a href={p.url} target="_blank" rel="noreferrer">
                        Contact ↗
                      </a>
                    )}
                  </div>
                ))}
            </>
          )}
          {c.booklet && /^https?:/.test(c.booklet) && (
            <p>
              <a href={c.booklet} target="_blank" rel="noreferrer">
                View booklet ↗
              </a>
            </p>
          )}
        </>
      )}
    </div>
  );
}
function CompetitionPage({ id }) {
  const { db, route } = useApp();
  const c = db.competitions.find((c) => c.id === id || c.shortId === id);
  const application = db.applications.find((a) => a.competitionId === id);
  if (!c)
    return (
      <main className="page">
        <Empty
          title="Competition not found"
          body="This event is not in the local dataset."
        />
      </main>
    );
  if (route.split("?")[0].endsWith("/apply"))
    return (
      <main className="page narrow">
        <h1>{c.title}</h1>
        <div className="panel">
          <h2>Your application</h2>
          <Pill kind="amber">
            {db.joinedCompetitions.includes(c.id)
              ? "Under review"
              : "Not registered"}
          </Pill>
          <p>
            Team: {application?.team || (c.id === CID ? "Hus Hus Hus" : "—")}
          </p>
          <p>
            {db.joinedCompetitions.includes(c.id)
              ? "Your application has been submitted."
              : "Register from the competition page to get started."}
          </p>
          {application &&
            Object.entries(application.answers || {}).map(([key, value]) => (
              <p key={key}>
                {c.registration?.find((q) => q.id === key)?.label ||
                  c.registration?.[Number(key)]?.label ||
                  "Answer"}
                :{" "}
                {typeof value === "object"
                  ? value?.name || JSON.stringify(value)
                  : String(value)}
              </p>
            ))}
          {c.id === CID && <Anchor to={POOL}>Follow in the pool →</Anchor>}
        </div>
      </main>
    );
  return (
    <main className="page narrow">
      <CompetitionInfo item={c} />
    </main>
  );
}
const poolTabs = [
  ["teams", "Teams"],
  ["rounds", "Rounds & submit"],
  ["announcements", "Announcements"],
  ["discussion", "Discussion"],
  ["myTeam", "My team"],
  ["comingSoon", "Coming soon"],
];
function Countdown() {
  const [time, setTime] = useState(Date.now());
  useEffect(() => {
    const id = setInterval(() => setTime(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const seconds = Math.max(
    0,
    Math.floor((new Date("2026-12-19T21:00:00+07:00").getTime() - time) / 1000),
  );
  return (
    <div className="countdown">
      {[
        [Math.floor(seconds / 86400), "days"],
        [Math.floor(seconds / 3600) % 24, "hrs"],
        [Math.floor(seconds / 60) % 60, "min"],
        [seconds % 60, "sec"],
      ].map(([n, label]) => (
        <div key={label}>
          <strong>{String(n).padStart(2, "0")}</strong>
          <small>{label}</small>
        </div>
      ))}
    </div>
  );
}
function Pool() {
  const { db, route, go, setModal, mutate, run, t } = useApp();
  const currentTab =
    new URLSearchParams(route.split("?")[1]).get("tab") || "teams";
  const unread = db.announcements.filter((a) => !a.read).length;
  const team = db.teams.find((t) => t.id === db.myTeamId);
  const [showSupport, setShowSupport] = useState(false);
  const changeTab = (tab) => go(POOL + (tab === "teams" ? "" : "?tab=" + tab));
  return (
    <div className="pool">
      <header className="pool-header">
        <IconButton
          icon={ArrowLeft}
          label="Back"
          onClick={() => go("/your-activities")}
        />
        <nav role="tablist" aria-label="Pool sections">
          {poolTabs.map(([key, label]) => (
            <button
              role="tab"
              aria-selected={currentTab === key}
              key={key}
              onClick={() => changeTab(key)}
              className={currentTab === key ? "active" : ""}
            >
              {t(label)}
              {key === "announcements" && unread > 0 && <b>{unread}</b>}
              {key === "discussion" && <b>{db.topics.length}</b>}
            </button>
          ))}
        </nav>
        <div className="row">
          <IconButton
            icon={Bell}
            label="Announcements"
            onClick={() => changeTab("announcements")}
          >
            {unread > 0 && <b className="counter">{unread}</b>}
          </IconButton>
          <IconButton
            icon={db.settings.theme === "dark" ? Moon : Sun}
            label="Toggle theme"
            onClick={() =>
              run(() =>
                mutate(
                  "/settings",
                  { theme: db.settings.theme === "dark" ? "light" : "dark" },
                  "PATCH",
                ),
              )
            }
          />
          <button
            className="language"
            onClick={() =>
              run(() =>
                mutate(
                  "/settings",
                  { language: db.settings.language === "en" ? "vi" : "en" },
                  "PATCH",
                ),
              )
            }
          >
            {db.settings.language.toUpperCase()}
          </button>
          <IconButton
            icon={SettingsIcon}
            label="Settings"
            onClick={() => setModal({ type: "poolSettings" })}
          />
        </div>
      </header>
      <main className="pool-main">
        <div className="pool-title">
          <small>
            <span className="dot" /> Build Phase · in progress
          </small>
          <h1>
            HACK@HUSTLY{" "}
            <IconButton
              icon={Info}
              label="Contest info"
              onClick={() =>
                setModal({
                  type: "competition",
                  item: db.competitions.find((c) => c.id === CID),
                })
              }
            />
          </h1>
        </div>
        <div className="pool-overview">
          <section className="panel current-round">
            <div className="row-between">
              <h5>CURRENT ROUND</h5>
              <div className="progress-steps">
                <i />
                <i />
                <i />
                <i />
              </div>
            </div>
            <h2>Build Phase</h2>
            <p>Submission deadline · 19/12/2026 21:00</p>
            <Countdown />
            <div className="row">
              <Button
                kind="pink"
                onClick={() => setModal({ type: "submission" })}
              >
                <ArrowUp size={16} />
                View submission <ArrowRight size={16} />
              </Button>
              <Button
                kind="rounded"
                onClick={() => {
                  changeTab("rounds");
                }}
              >
                Rules
              </Button>
            </div>
          </section>
          <section className="panel my-team-overview">
            <div className="row-between">
              <h5>MY TEAM</h5>
              <Pill>♧ Roster locked</Pill>
            </div>
            <button className="team-name" onClick={() => changeTab("myTeam")}>
              <Avatar name={team.name} src={team.image} />
              <span>
                <h3>{team.name}</h3>
                <small>{team.slogan}</small>
              </span>
            </button>
            <div className="row-between">
              <span>Members</span>
              <strong className="green-text">3/3 · Full</strong>
            </div>
            <div className="row-between">
              <span>Build Phase</span>
              <strong className="amber-text">
                {db.submissions.length ? "Submitted" : "Not submitted"}
              </strong>
            </div>
          </section>
          <section className="panel announcement-overview">
            <div className="row-between">
              <h5>ANNOUNCEMENTS</h5>
              <button onClick={() => changeTab("announcements")}>
                See all →
              </button>
            </div>
            {db.announcements
              .filter((a) => a.category === "General")
              .slice(0, 3)
              .map((a) => (
                <button
                  key={a.id}
                  onClick={() => {
                    setModal({ type: "announcement", item: a });
                    run(() => mutate("/announcements/" + a.id + "/read", {}));
                  }}
                >
                  <span className={"dot " + (a.read ? "muted" : "")} />
                  <span>
                    <strong>{a.title}</strong>
                    <small>
                      {a.category} · {a.date}
                    </small>
                  </span>
                </button>
              ))}
          </section>
        </div>
        <div className="pool-content" role="tabpanel">
          {currentTab === "teams" ? (
            <TeamList />
          ) : currentTab === "rounds" ? (
            <Rounds />
          ) : currentTab === "announcements" ? (
            <Announcements />
          ) : currentTab === "discussion" ? (
            <Discussion />
          ) : currentTab === "myTeam" ? (
            <MyTeam />
          ) : (
            <Empty
              title="Coming soon"
              body="More ways to connect, build and grow. Stay tuned."
            />
          )}
        </div>
      </main>
      <button
        className="support-fab"
        aria-label="Support"
        onClick={() => setShowSupport(!showSupport)}
      >
        <MessageCircle size={25} />
      </button>
      {showSupport && (
        <div className="panel support-popup">
          <h3>How can we help?</h3>
          <p>Contact hustly.space@gmail.com</p>
          <p>Local lab: questions and reports stay on this machine.</p>
          <Button
            onClick={() => setModal({ type: "report", id: "local-support" })}
          >
            Send local feedback
          </Button>
        </div>
      )}
    </div>
  );
}
function Rounds() {
  const { db, setModal } = useApp();
  const [selected, setSelected] = useState("build");
  const round = db.rounds.find((r) => r.id === selected);
  return (
    <div className="rounds-layout">
      <aside className="panel round-selector">
        <h5>CONTEST ROUNDS</h5>
        {db.rounds.map((r) => (
          <button
            key={r.id}
            className={r.id === selected ? "selected" : ""}
            onClick={() => setSelected(r.id)}
          >
            <strong>{r.name}</strong>
            <small>
              {date(r.start).slice(0, 5)} – {date(r.end).slice(0, 5)}
            </small>
            <Pill kind={r.id === "build" ? "green" : ""}>{r.status}</Pill>
          </button>
        ))}
      </aside>
      <section className="round-detail">
        <div className="row-between">
          <h2>{round.name}</h2>
          <Pill kind="green">
            {round.status === "Ongoing" ? "Live" : round.status}
          </Pill>
        </div>
        <div className="panel">
          <h5>SCHEDULE</h5>
          <div className="row-between">
            <span>Opens</span>
            <strong>
              {date(round.start)} {selected === "build" ? "20:30" : ""}
            </strong>
          </div>
          <div className="row-between">
            <span>Submission deadline</span>
            <strong>
              {date(round.end)} {selected === "build" ? "21:00" : ""}
            </strong>
          </div>
          {selected === "build" && (
            <>
              <h5>TIME LEFT TO SUBMIT</h5>
              <Countdown />
              <Button
                kind="pink"
                onClick={() => setModal({ type: "submission" })}
              >
                View submission →
              </Button>
            </>
          )}
        </div>
        <div className="panel">
          <h5>ROUND RULES</h5>
          <p className="prose">{round.description}</p>
        </div>
        <div className="panel">
          <h5>ANNOUNCEMENTS FOR THIS ROUND</h5>
          {db.announcements
            .filter((a) => a.category === round.name)
            .map((a) => (
              <button
                className="announcement-item"
                key={a.id}
                onClick={() => setModal({ type: "announcement", item: a })}
              >
                <h3>{a.title}</h3>
                <p>{a.body}</p>
                <small>{a.date}</small>
              </button>
            ))}
        </div>
      </section>
    </div>
  );
}
function Announcements() {
  const { db, setModal, mutate, run } = useApp();
  const [category, setCategory] = useState("All");
  return (
    <>
      <div className="row-between">
        <h2>Announcements</h2>
        <Button
          onClick={() =>
            run(async () => {
              for (const a of db.announcements.filter((a) => !a.read))
                await mutate(`/announcements/${a.id}/read`, {});
            })
          }
        >
          Mark all read
        </Button>
      </div>
      <div className="chips">
        {["All", "General", "Registration", "Build Phase"].map((c) => (
          <button
            className={c === category ? "selected" : ""}
            key={c}
            onClick={() => setCategory(c)}
          >
            {c}
          </button>
        ))}
      </div>
      {db.announcements
        .filter((a) => category === "All" || a.category === category)
        .map((a) => (
          <button
            className="panel announcement-item"
            key={a.id}
            onClick={() => {
              setModal({ type: "announcement", item: a });
              run(() => mutate(`/announcements/${a.id}/read`, {}));
            }}
          >
            <div className="tags">
              {!a.read && <Pill kind="pink">Unread</Pill>}
              <Pill>{a.category}</Pill>
              <small>{a.date}</small>
            </div>
            <h3>{a.title}</h3>
            <p>{a.body}</p>
          </button>
        ))}
    </>
  );
}
function Discussion() {
  const { db, setModal } = useApp();
  const [query, setQuery] = useState(""),
    [category, setCategory] = useState("All"),
    [sort, setSort] = useState("Newest");
  let items = db.topics.filter(
    (t) =>
      t.title.toLowerCase().includes(query.toLowerCase()) &&
      (category === "All" || category === t.category),
  );
  items = [...items].sort(
    (a, b) =>
      Number(!!b.pinned) - Number(!!a.pinned) ||
      (sort === "Popular"
        ? b.likes - a.likes
        : new Date(b.createdAt) - new Date(a.createdAt)),
  );
  return (
    <>
      <div className="row-between">
        <div>
          <h2>Discussion</h2>
          <p className="muted">
            Ask questions, find teammates and share experience with everyone in
            the pool.
          </p>
        </div>
        <Button kind="pink" onClick={() => setModal({ type: "newTopic" })}>
          <Plus size={16} />
          New topic
        </Button>
      </div>
      <div className="team-toolbar">
        <div className="input-icon">
          <Search size={17} />
          <input
            aria-label="Search topics"
            placeholder="Search topics"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <div className="segmented">
          {["Newest", "Popular"].map((s) => (
            <button
              key={s}
              className={s === sort ? "selected" : ""}
              onClick={() => setSort(s)}
            >
              {s}
            </button>
          ))}
        </div>
      </div>
      <div className="chips">
        {["All", "Rules Q&A", "Find teammates", "Tips", "Off-topic"].map(
          (c) => (
            <button
              key={c}
              className={c === category ? "selected" : ""}
              onClick={() => setCategory(c)}
            >
              {c}
            </button>
          ),
        )}
      </div>
      {items.map((topic) => (
        <button
          className="panel topic-card"
          key={topic.id}
          onClick={() => setModal({ type: "topic", id: topic.id })}
        >
          <div className="tags">
            {topic.pinned && <Pill kind="pink">Pinned</Pill>}
            <Pill>{topic.category}</Pill>
          </div>
          <h3>{topic.title}</h3>
          <p>{topic.body}</p>
          <div className="row-between">
            <small>
              {topic.author} ·{" "}
              {new Date(topic.createdAt).toLocaleDateString("en-GB")}
            </small>
            <span className="row">
              <MessageCircle size={15} />
              {topic.comments.length}
              <Heart size={15} />
              {topic.likes}
            </span>
          </div>
        </button>
      ))}
      {!items.length && (
        <Empty title="No topics found" body="Start a new conversation." />
      )}
    </>
  );
}
function MyTeam() {
  const { db, go, setModal } = useApp();
  const [hidden, setHidden] = useState(false);
  const team = db.teams.find((t) => t.id === db.myTeamId);
  return (
    <>
      {!hidden && (
        <div className="panel row-between">
          <div>
            <strong>Your team is listed in the pool</strong>
            <p>
              See how other people see it, or look for people to fill your open
              slots.
            </p>
          </div>
          <div className="row">
            <Button onClick={() => go(POOL)}>View in Teams</Button>
            <button onClick={() => setHidden(true)}>Hide</button>
          </div>
        </div>
      )}
      <div className="my-team-columns">
        <section>
          <div className="panel">
            <h2>Team profile</h2>
            <small>Visible to everyone in the pool</small>
            <p className="lock-note">
              Registered — team info is locked and shown as submitted.
            </p>
            <h5>Team name</h5>
            <p>{team.name}</p>
            <h5>Team slogan</h5>
            <p>{team.slogan}</p>
            <small>Registered on 09/12/2026 15:10</small>
            <p>
              <Button onClick={() => go(`/competition/${CID}/apply`)}>
                View registration ›
              </Button>
            </p>
          </div>
          <div className="panel">
            <h5>OUR JOURNEY</h5>
            <div className="journey-item">
              <span>Team matching</span>
              <Pill kind="green">Registered</Pill>
            </div>
            {db.rounds.map((r, i) => (
              <button
                className="journey-item"
                key={r.id}
                onClick={() => go(POOL + "?tab=rounds")}
              >
                <span>{r.name}</span>
                <Pill>
                  {i === 0
                    ? "Passed"
                    : i === 1
                      ? "Not taking part in this round"
                      : "Not open yet"}
                </Pill>
              </button>
            ))}
          </div>
        </section>
        <aside className="panel">
          <h5>MEMBERS · 3/3 · FULL</h5>
          {[
            "Đặng Thanh Hằng",
            "Khiem Hoang",
            `${db.profile.firstName} ${db.profile.lastName}`,
          ].map((name, i) => (
            <button
              className="member-row"
              key={name}
              onClick={() =>
                i === 2
                  ? go("/user/" + db.profile.id)
                  : setModal({
                      type: "info",
                      title: name,
                      body: "Team member profile. Only the signed-in profile was included in this local reconstruction.",
                    })
              }
            >
              <Avatar
                name={name}
                src={i === 2 ? db.profile.avatar : undefined}
              />
              <strong>{name}</strong>
              {!i && <Pill>Captain</Pill>}
            </button>
          ))}
          <p className="lock-note">
            Registration closed — your team roster is locked for the contest.
          </p>
        </aside>
      </div>
    </>
  );
}
