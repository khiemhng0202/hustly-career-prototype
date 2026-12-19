import React, { useEffect, useRef, useState } from "react";
import {
  BriefcaseBusiness,
  Building2,
  Check,
  CheckCircle2,
  ClipboardCheck,
  FileCheck2,
  FolderOpen,
  GraduationCap,
  Heart,
  Info,
  Mail,
  MapPin,
  Plus,
  Search,
  ShieldCheck,
  Users,
  X,
  ExternalLink,
  Bookmark,
  Calendar,
  Trophy,
  PlayCircle,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import {
  useApp,
  Anchor,
  Button,
  Avatar,
  Pill,
  Field,
  Choices,
  Dialog,
  Empty,
} from "./ui.jsx";
import { labels, resultLabel } from "../shared/career.mjs";
import "./career.css";

const types = ["Internship", "Job", "Mentorship", "Scholarship"];
const fields = [
  "Công nghệ",
  "Thiết kế",
  "Dữ liệu",
  "Kinh doanh",
  "Khoa học",
  "Khác",
];
const tags = [
  "React",
  "UI/UX",
  "Figma",
  "Python",
  "Data",
  "Node.js",
  "Marketing",
  "Research",
];
const roleNames = {
  student: "Sinh viên",
  employer: "Doanh nghiệp liên kết",
  reviewer: "Quản trị Hustly",
};
const stamp = (value) =>
  value ? new Date(value).toLocaleString("vi-VN") : "Chưa có";
const status = (value) => labels[value] || value;
const day = (value) =>
  value ? new Date(value + "T00:00:00").toLocaleDateString("vi-VN") : "Chưa có";
const Badge = ({ value }) => (
  <span className={`career-badge ${value}`}>{status(value)}</span>
);
const Notice = ({ children }) => (
  <div className="career-notice">
    <Info size={18} />
    <span>{children}</span>
  </div>
);
function safeLink(value) {
  return typeof value === "string" &&
    (/^https?:\/\//i.test(value) || value.startsWith("/demo-evidence/"))
    ? value
    : "#";
}

export function CareerEntry() {
  return (
    <section className="career-entry">
      <div>
        <span className="career-entry-label">Hustly Career</span>
        <h2>Cuộc thi đã tham gia. Cơ hội tiếp theo.</h2>
        <p>
          Lưu kết quả cuộc thi vào hồ sơ và kết nối với doanh nghiệp liên kết
          Hustly.
        </p>
      </div>
      <div className="career-entry-actions">
        <Anchor to="/career?role=student" className="btn pink">
          Khám phá Career
        </Anchor>
        <Anchor to="/career?role=employer" className="btn">
          Dành cho doanh nghiệp
        </Anchor>
      </div>
    </section>
  );
}

function Form({ onSave, children, label = "Lưu thay đổi" }) {
  const [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  return (
    <form
      className="career-form"
      onSubmit={async (e) => {
        e.preventDefault();
        if (busy) return;
        setBusy(true);
        setError("");
        try {
          await onSave();
        } catch (e) {
          setError(e.message);
        } finally {
          setBusy(false);
        }
      }}
    >
      {children}
      {error && (
        <p className="career-error" role="alert">
          {error}
        </p>
      )}
      <div className="form-footer">
        <Button kind="pink" disabled={busy}>
          {busy ? "Đang lưu…" : label}
        </Button>
      </div>
    </form>
  );
}

export function Career() {
  const { go, route, toast } = useApp();
  const query = new URLSearchParams(route.split("?")[1] || "");
  const requestedRole = query.get("role");
  const [role, setRole] = useState(() => {
    if (roleNames[requestedRole]) return requestedRole;
    try {
      return roleNames[localStorage.getItem("hustly-career-role")]
        ? localStorage.getItem("hustly-career-role")
        : "student";
    } catch {
      return "student";
    }
  });
  const [data, setData] = useState(null),
    [error, setError] = useState(""),
    [modal, setModal] = useState(null),
    [selectedOpportunity, setSelectedOpportunity] = useState("opp-frontend"),
    [refreshCount, setRefreshCount] = useState(0);
  const requestVersion = useRef(0);
  const tab =
    query.get("tab") ||
    (role === "student"
      ? "overview"
      : role === "employer"
        ? "dashboard"
        : "reviews");
  useEffect(() => {
    if (roleNames[requestedRole] && requestedRole !== role) {
      setData(null);
      setModal(null);
      setRole(requestedRole);
    }
  }, [requestedRole]);
  useEffect(() => {
    const version = ++requestVersion.current;
    const controller = new AbortController();
    setError("");
    fetch(
      `/api/career?opportunity=${encodeURIComponent(selectedOpportunity)}`,
      { headers: { "X-Demo-Role": role }, signal: controller.signal },
    )
      .then(async (r) => {
        const body = await r.json();
        if (!r.ok) throw new Error(body.error);
        if (version === requestVersion.current) setData(body);
      })
      .catch((e) => {
        if (e.name !== "AbortError" && version === requestVersion.current)
          setError(e.message);
      });
    return () => controller.abort();
  }, [role, selectedOpportunity, refreshCount]);
  const act = async (action, body, message = "Đã lưu thay đổi") => {
    const response = await fetch(`/api/career/${action}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Demo-Role": role },
      body: JSON.stringify(body),
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error);
    setRefreshCount((n) => n + 1);
    toast(message);
    return result;
  };
  const run = async (action, body, message) => {
    try {
      await act(action, body, message);
    } catch (e) {
      toast(e.message);
    }
  };
  const close = () => setModal(null);
  const navigate = (tab) => {
    close();
    go(`/career?role=${role}&tab=${tab}`);
  };
  const switchRole = (value) => {
    setData(null);
    close();
    setRole(value);
    try {
      localStorage.setItem("hustly-career-role", value);
    } catch {}
    go(`/career?role=${value}`);
  };
  const menus = {
    student: [
      ["overview", GraduationCap, "Tổng quan"],
      ["profile", Users, "Cuộc thi & thành tích"],
      ["opportunities", BriefcaseBusiness, "Cơ hội nghề nghiệp"],
      ["activity", Mail, "Đơn & lời mời"],
    ],
    employer: [
      ["dashboard", Building2, "Tổng quan"],
      ["company", ShieldCheck, "Hồ sơ & liên kết"],
      ["jobs", BriefcaseBusiness, "Quản lý cơ hội"],
      ["talent", Search, "Khám phá ứng viên"],
      ["pipeline", Mail, "Đơn & lời mời"],
    ],
    reviewer: [
      ["reviews", FileCheck2, "Xác nhận kết quả"],
      ["partners", Building2, "Duyệt doanh nghiệp"],
      ["guide", PlayCircle, "Hướng dẫn demo"],
    ],
  };
  const titles = Object.fromEntries(
    menus[role].map(([key, , title]) => [key, title]),
  );
  const validTab = menus[role].some((m) => m[0] === tab);
  return (
    <div className="career-root">
      <div className="career-demo-bar">
        <span>
          <span className="career-demo-dot" />
          Prototype · dữ liệu minh họa
        </span>
        <label>
          Đang xem với vai{" "}
          <select
            aria-label="Chuyển vai demo"
            value={role}
            onChange={(e) => switchRole(e.target.value)}
          >
            {Object.entries(roleNames).map(([id, name]) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <button onClick={() => setModal({ type: "guide" })}>
          <PlayCircle size={16} />
          Cách dùng
        </button>
      </div>
      <div className="career-layout">
        <aside className="career-sidebar">
          <Anchor to="/career" className="career-wordmark">
            <BriefcaseBusiness size={24} />
            <span>
              hustly<span>career</span>
            </span>
          </Anchor>
          <p>From competition to career</p>
          <nav>
            {menus[role].map(([key, Icon, title]) => (
              <button
                key={key}
                aria-label={title}
                aria-current={tab === key ? "page" : undefined}
                className={tab === key ? "selected" : ""}
                onClick={() => navigate(key)}
              >
                <Icon size={18} />
                {title}
                {key === "activity" &&
                  !!data?.invitations?.filter((i) => i.status === "invited")
                    .length && (
                    <b aria-hidden="true">
                      {
                        data.invitations.filter((i) => i.status === "invited")
                          .length
                      }
                    </b>
                  )}
              </button>
            ))}
          </nav>
          <div className="career-sidebar-note">
            <span>Vòng hồ sơ</span>
            <p>Doanh nghiệp tiếp tục technical review sau khi tiếp nhận</p>
          </div>
          <Anchor to="/" className="career-back">
            Về khám phá cuộc thi
          </Anchor>
        </aside>
        <main className="career-main">
          <div className="career-page-heading">
            <div>
              <h1>{titles[tab] || "Hustly Career"}</h1>
              <p>
                {role === "student"
                  ? "Quản lý các cuộc thi đã tham gia và cơ hội đang theo dõi."
                  : role === "employer"
                    ? "Xem lịch sử thi, kết quả và hồ sơ sinh viên."
                    : "Chỉ đối chiếu việc tham gia và kết quả cuộc thi."}
              </p>
            </div>
            <button
              className="career-help"
              aria-label="Mở hướng dẫn"
              onClick={() => setModal({ type: "guide" })}
            >
              <Info size={21} />
            </button>
          </div>
          <Notice>
            <strong>Sàng lọc ban đầu.</strong> Hồ sơ hoạt động chưa chứng minh
            trình độ kỹ thuật. Doanh nghiệp thực hiện technical review trước
            quyết định tuyển dụng.
          </Notice>
          {error ? (
            <div className="panel career-card">
              <p role="alert">{error}</p>
              <Button onClick={() => setRefreshCount((n) => n + 1)}>
                Thử tải lại
              </Button>
            </div>
          ) : !data || data.role !== role ? (
            <div className="career-loading" role="status">
              Đang tải không gian của bạn…
            </div>
          ) : !validTab ? (
            <Empty
              title="Mục này không thuộc vai đang chọn"
              body="Chọn một mục ở thanh điều hướng để tiếp tục."
            />
          ) : (
            <>
              {role === "student" && tab === "overview" && (
                <StudentOverview
                  data={data}
                  navigate={navigate}
                  setModal={setModal}
                />
              )}
              {role === "student" && tab === "profile" && (
                <StudentProfile data={data} setModal={setModal} run={run} />
              )}
              {role === "student" && tab === "opportunities" && (
                <Opportunities data={data} setModal={setModal} run={run} />
              )}
              {role === "student" && tab === "activity" && (
                <StudentActivity data={data} setModal={setModal} />
              )}
              {role === "employer" && tab === "dashboard" && (
                <EmployerDashboard
                  data={data}
                  navigate={navigate}
                  setModal={setModal}
                />
              )}
              {role === "employer" && tab === "company" && (
                <CompanyCard
                  company={data.company}
                  onEdit={() => setModal({ type: "company" })}
                />
              )}
              {role === "employer" && tab === "jobs" && (
                <EmployerJobs data={data} setModal={setModal} />
              )}
              {role === "employer" && tab === "talent" && (
                <Talent
                  data={data}
                  selected={selectedOpportunity}
                  select={setSelectedOpportunity}
                  setModal={setModal}
                  run={run}
                />
              )}
              {role === "employer" && tab === "pipeline" && (
                <Pipeline data={data} setModal={setModal} run={run} />
              )}
              {role === "reviewer" && tab === "reviews" && (
                <Reviews data={data} setModal={setModal} />
              )}
              {role === "reviewer" && tab === "partners" && (
                <>
                  <CompanyCard company={data.company} />
                  {data.company.status === "pending" && (
                    <Button
                      kind="pink"
                      onClick={() => setModal({ type: "review-company" })}
                    >
                      Xét duyệt yêu cầu liên kết
                    </Button>
                  )}
                </>
              )}
              {role === "reviewer" && tab === "guide" && (
                <Guide onReset={() => setModal({ type: "reset" })} />
              )}
            </>
          )}
          <p className="career-footnote">
            Dữ liệu và doanh nghiệp đều là minh họa.{" "}
            {import.meta.env.VITE_STATIC_DEMO === "true"
              ? "Thao tác lưu riêng trên trình duyệt này, không chia sẻ giữa các thiết bị."
              : "Thao tác lưu ở backend local. Chuyển vai demo không phải xác thực tài khoản."}
          </p>
        </main>
      </div>
      {modal && data && (
        <Dialog
          title={modalTitle(modal.type)}
          onClose={close}
          wide={!["reset", "respond"].includes(modal.type)}
        >
          {modal.type === "profile" && (
            <ProfileForm
              student={data.student}
              onSave={async (b) => {
                await act("profile", b);
                close();
              }}
            />
          )}
          {modal.type === "evidence" && (
            <EvidenceForm
              evidence={modal.evidence}
              onSave={async (b) => {
                await act("evidence", b, "Đã lưu kết quả cuộc thi");
                close();
              }}
            />
          )}
          {modal.type === "self" && (
            <SelfAssessmentForm
              evidence={modal.evidence}
              onSave={async (b) => {
                await act(
                  "self-assessment",
                  b,
                  "Đã lưu tự nhận xét; kết quả xác nhận được giữ nguyên",
                );
                close();
              }}
            />
          )}
          {modal.type === "view-evidence" && (
            <EvidenceDetail evidence={modal.evidence} />
          )}
          {modal.type === "review" && (
            <ReviewForm
              evidence={modal.evidence}
              onSave={async (b) => {
                await act("review-evidence", b);
                close();
              }}
            />
          )}
          {modal.type === "opportunity" && (
            <OpportunityDetail
              opportunity={modal.opportunity}
              data={data}
              setModal={setModal}
            />
          )}
          {modal.type === "apply" && (
            <ApplyForm
              opportunity={modal.opportunity}
              student={data.student}
              onSave={async (b) => {
                await act("apply", b, "Đã gửi đơn sàng lọc ban đầu");
                close();
              }}
            />
          )}
          {modal.type === "company" && (
            <CompanyForm
              company={data.company}
              onSave={async (b) => {
                await act("company", b, "Đã gửi yêu cầu liên kết tới Hustly");
                close();
              }}
            />
          )}
          {modal.type === "job" && (
            <JobForm
              opportunity={modal.opportunity}
              linked={data.company.status === "linked"}
              onSave={async (b) => {
                await act("opportunity", b);
                close();
              }}
            />
          )}
          {modal.type === "candidate" && (
            <CandidateDetail
              candidate={modal.candidate}
              opportunityId={selectedOpportunity}
              role={role}
              onEvidence={(evidence) =>
                setModal({ type: "view-evidence", evidence })
              }
            />
          )}
          {modal.type === "invite" && (
            <InviteForm
              candidate={modal.candidate}
              opportunities={data.opportunities}
              selected={selectedOpportunity}
              onSave={async (b) => {
                await act(
                  "invite",
                  b,
                  "Đã gửi lời mời technical review trong web",
                );
                close();
              }}
            />
          )}
          {modal.type === "respond" && (
            <RespondForm
              invitation={modal.invitation}
              student={data.student}
              onSave={async (b) => {
                await act(
                  "respond",
                  b,
                  b.status === "accepted"
                    ? "Đã chuyển sang bước technical review của doanh nghiệp"
                    : "Đã từ chối lời mời",
                );
                close();
              }}
            />
          )}
          {modal.type === "review-company" && (
            <CompanyReview
              onSave={async (b) => {
                await act("review-company", b);
                close();
              }}
            />
          )}
          {modal.type === "guide" && (
            <Guide
              onReset={
                role === "reviewer"
                  ? () => setModal({ type: "reset" })
                  : undefined
              }
            />
          )}
          {modal.type === "reset" && (
            <Form
              label="Khôi phục dữ liệu Career mẫu"
              onSave={async () => {
                await act("reset", {}, "Đã khôi phục riêng dữ liệu Career");
                close();
              }}
            >
              <p>
                Thao tác sẽ thay toàn bộ hồ sơ, minh chứng, đơn và lời mời trong{" "}
                <strong>khu vực Career</strong> bằng dữ liệu minh họa ban đầu.
                Dữ liệu cuộc thi/dự án của bản clone được giữ nguyên.
              </p>
              <Notice>
                Chỉ dùng khi muốn làm lại demo. Không thể hoàn tác từ giao diện.
              </Notice>
            </Form>
          )}
        </Dialog>
      )}
    </div>
  );
}

function modalTitle(type) {
  return {
    profile: "Chỉnh hồ sơ nghề nghiệp",
    evidence: "Thêm / sửa kết quả cuộc thi",
    "view-evidence": "Kết quả cuộc thi",
    review: "Đối chiếu kết quả cuộc thi",
    opportunity: "Chi tiết cơ hội",
    apply: "Ứng tuyển · sàng lọc ban đầu",
    company: "Hồ sơ doanh nghiệp & yêu cầu liên kết",
    job: "Thông tin cơ hội",
    candidate: "Hồ sơ hoạt động của ứng viên",
    invite: "Mời vào bước technical review",
    respond: "Phản hồi lời mời",
    "review-company": "Xét duyệt doanh nghiệp",
    self: "Tự nhận xét của sinh viên",
    guide: "Hướng dẫn thử prototype",
    reset: "Khôi phục dữ liệu demo",
  }[type];
}

function Stats({ items }) {
  return (
    <div className="career-stats">
      {items.map(([, value, label]) => (
        <div key={label}>
          <strong>{value}</strong>
          <span>{label}</span>
        </div>
      ))}
    </div>
  );
}

function StudentOverview({ data, navigate, setModal }) {
  const { student, evidence, invitations } = data;
  return (
    <>
      <section className="panel career-profile-header">
        <Avatar name={student.name} />
        <div>
          <h2>{student.name}</h2>
          <p>{student.headline}</p>
          <span className="career-subtle">
            {student.location} · {student.types.join(" / ")}
          </span>
        </div>
        <Button onClick={() => navigate("profile")}>Xem hồ sơ cuộc thi</Button>
      </section>
      <Stats
        items={[
          [
            null,
            new Set(evidence.map((e) => e.activityId)).size,
            "Cuộc thi đã ghi nhận",
          ],
          [
            null,
            evidence.filter((e) => e.status === "verified").length,
            "Kết quả đã xác nhận",
          ],
          [
            null,
            invitations.filter((i) => i.status === "invited").length,
            "Lời mời đang chờ",
          ],
        ]}
      />
      <div className="career-two-col">
        <section className="panel career-card">
          <div className="career-section-title">
            <h2>Lịch sử cuộc thi</h2>
            <button
              className="career-inline-link"
              onClick={() => navigate("profile")}
            >
              Quản lý hồ sơ
            </button>
          </div>
          {evidence.length ? (
            evidence.slice(0, 3).map((e) => (
              <button
                className="career-history-row"
                key={e.id}
                onClick={() => setModal({ type: "view-evidence", evidence: e })}
              >
                <span className="career-year">
                  {e.activityDate?.slice(0, 4) || "—"}
                </span>
                <span>
                  <strong>{e.title}</strong>
                  <small>
                    {e.field} · {day(e.activityDate)}
                  </small>
                </span>
                <span className="career-result-number">{resultLabel(e)}</span>
              </button>
            ))
          ) : (
            <Empty
              title="Chưa có cuộc thi"
              body="Thêm cuộc thi đầu tiên vào hồ sơ."
            />
          )}
          <p className="career-caption">
            Thứ hạng theo đội không phải thứ hạng năng lực cá nhân.
          </p>
        </section>
        <section className="panel career-card">
          <h2>Cơ hội từ doanh nghiệp</h2>
          {data.opportunities.slice(0, 2).map((o) => (
            <button
              className="career-mini-opportunity"
              key={o.id}
              onClick={() => setModal({ type: "opportunity", opportunity: o })}
            >
              <span className="career-company-icon">
                <Building2 size={20} />
              </span>
              <span>
                <strong>{o.title}</strong>
                <small>
                  {data.company.name} · {o.type}
                </small>
              </span>
            </button>
          ))}
          <button
            className="career-inline-link"
            onClick={() => navigate("opportunities")}
          >
            Xem tất cả cơ hội
          </button>
        </section>
      </div>
      <section className="career-process">
        <div>
          <span>Hồ sơ</span>
          <p>Cuộc thi và thứ hạng có nguồn</p>
        </div>
        <div>
          <span>Sơ tuyển</span>
          <p>Doanh nghiệp xem và gửi lời mời</p>
        </div>
        <div>
          <span>Technical review</span>
          <p>Do doanh nghiệp thực hiện tiếp</p>
        </div>
      </section>
    </>
  );
}

function StudentProfile({ data, setModal, run }) {
  return (
    <>
      <section className="panel career-profile-header">
        <Avatar name={data.student.name} />
        <div>
          <h2>{data.student.name}</h2>
          <p>{data.student.headline}</p>
          <span className="career-subtle">
            {data.student.visible
              ? "Cho phép doanh nghiệp tìm thấy"
              : "Đã ẩn khỏi tìm kiếm"}{" "}
            · {data.student.location}
          </span>
        </div>
        <Button onClick={() => setModal({ type: "profile" })}>
          Chỉnh hồ sơ
        </Button>
      </section>
      {data.migrated && (
        <Notice>
          Hồ sơ từ bản trước vẫn được giữ. Bổ sung cuộc thi, thứ hạng và nguồn
          kết quả nếu còn thiếu; xác nhận cũ về đóng góp không được chuyển thành
          xác nhận thành tích. Có thể khôi phục dữ liệu mẫu mới ở Quản trị
          Hustly → Hướng dẫn demo.
        </Notice>
      )}
      <div className="career-section-heading">
        <div>
          <h2>Lịch sử cuộc thi</h2>
          <p>
            Chỉ việc tham gia và kết quả cuộc thi được đối chiếu minh chứng.
          </p>
        </div>
        <Button kind="pink" onClick={() => setModal({ type: "evidence" })}>
          <Plus size={17} />
          Thêm cuộc thi
        </Button>
      </div>
      {!data.evidence.length && (
        <Empty
          title="Chưa có cuộc thi"
          body="Ghi lại cuộc thi và kết quả bạn đã đạt được."
        />
      )}
      {data.evidence.map((e) => (
        <article className="panel career-card career-record" key={e.id}>
          <div className="career-record-main">
            <div className="career-rank-block">
              <strong>{e.rank ? "Top " + e.rank : "Tham gia"}</strong>
              <span>
                {e.totalTeams
                  ? "/ " + e.totalTeams + " " + e.rankingUnit
                  : e.field}
              </span>
            </div>
            <div className="career-record-info">
              <div className="career-record-heading">
                <h3>{e.title}</h3>
                <Badge value={e.status} />
              </div>
              <p>
                {e.field} · {day(e.activityDate)} ·{" "}
                {e.award || "Chưa ghi giải thưởng"}
              </p>
              <div className="career-card-actions">
                <Button
                  onClick={() =>
                    setModal({ type: "view-evidence", evidence: e })
                  }
                >
                  Xem kết quả & nguồn
                </Button>
                <Button
                  onClick={() => setModal({ type: "evidence", evidence: e })}
                >
                  Sửa kết quả
                </Button>
                {["draft", "changes"].includes(e.status) && e.url && (
                  <Button
                    onClick={() =>
                      run(
                        "submit-evidence",
                        { id: e.id },
                        "Đã gửi kết quả để xác nhận",
                      )
                    }
                  >
                    Gửi xác nhận
                  </Button>
                )}
              </div>
            </div>
          </div>
          {e.status === "changes" && (
            <p className="career-feedback">
              Cần bổ sung: {e.reviews.at(-1)?.note}
            </p>
          )}
          <div className="career-self-preview">
            <div>
              <span className="career-self-label">
                Tự nhận xét của sinh viên
              </span>
              <p>
                {e.contribution ||
                  "Bạn có thể ghi vai trò, phần việc và điều học được. Phần này không cần minh chứng hoặc duyệt."}
              </p>
            </div>
            <button
              className="career-inline-link"
              onClick={() => setModal({ type: "self", evidence: e })}
            >
              {e.contribution ? "Chỉnh tự nhận xét" : "Viết tự nhận xét"}
            </button>
          </div>
        </article>
      ))}
    </>
  );
}

function Opportunities({ data, setModal, run }) {
  const [query, setQuery] = useState(""),
    [type, setType] = useState("Tất cả"),
    [savedOnly, setSavedOnly] = useState(false);
  const filtered = data.opportunities.filter(
    (o) =>
      (type === "Tất cả" || o.type === type) &&
      (!savedOnly || data.saved.includes(o.id)) &&
      `${o.title} ${o.description} ${o.tags.join(" ")}`
        .toLowerCase()
        .includes(query.toLowerCase()),
  );
  return (
    <>
      <div className="career-toolbar">
        <div className="input-icon">
          <Search size={18} />
          <input
            aria-label="Tìm cơ hội"
            placeholder="Tìm vai trò, lĩnh vực…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <select
          aria-label="Loại cơ hội"
          value={type}
          onChange={(e) => setType(e.target.value)}
        >
          {["Tất cả", ...types].map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
        <button
          className={`btn ${savedOnly ? "pink" : ""}`}
          onClick={() => setSavedOnly(!savedOnly)}
        >
          <Bookmark size={16} />
          Đã lưu
        </button>
      </div>
      <p className="muted">
        {filtered.length} cơ hội · từ doanh nghiệp liên kết minh họa
      </p>
      <div className="career-job-grid">
        {filtered.map((o) => (
          <article className="panel career-card career-job-card" key={o.id}>
            <div className="row-between">
              <span className="career-company-icon">
                <Building2 />
              </span>
              <button
                className="career-save"
                aria-label={`Lưu ${o.title}`}
                aria-pressed={data.saved.includes(o.id)}
                onClick={() =>
                  run("save", { id: o.id }, "Đã cập nhật danh sách lưu")
                }
              >
                <Bookmark
                  fill={data.saved.includes(o.id) ? "currentColor" : "none"}
                  size={20}
                />
              </button>
            </div>
            <small>{data.company.name} · Đối tác demo</small>
            <h2>{o.title}</h2>
            <div className="tags">
              <Pill kind="pink">{o.type}</Pill>
              <Pill>{o.location}</Pill>
            </div>
            <p>{o.description}</p>
            <div className="tags">
              {o.tags.map((t) => (
                <Pill key={t}>{t}</Pill>
              ))}
            </div>
            <div className="career-job-footer">
              <small>Hạn: {day(o.deadline)}</small>
              <Button
                onClick={() =>
                  setModal({ type: "opportunity", opportunity: o })
                }
              >
                Xem cơ hội
              </Button>
            </div>
          </article>
        ))}
      </div>
      {!filtered.length && (
        <Empty
          title="Chưa có cơ hội phù hợp bộ lọc"
          body="Thử đổi từ khóa hoặc loại cơ hội."
        />
      )}
    </>
  );
}

function StudentActivity({ data, setModal }) {
  return (
    <>
      <h2>Lời mời từ doanh nghiệp</h2>
      {!data.invitations.length && (
        <Empty
          title="Bạn chưa có lời mời"
          body="Hoàn thiện hồ sơ hoặc chủ động ứng tuyển. Trong demo, đổi sang vai doanh nghiệp để thử gửi lời mời."
        />
      )}
      {data.invitations.map((i) => (
        <section className="panel career-card" key={i.id}>
          <div className="row-between">
            <h3>{i.opportunity?.title || "Cơ hội"}</h3>
            <Badge value={i.status} />
          </div>
          <p className="muted">
            {data.company.name} · {stamp(i.createdAt)}
          </p>
          <p className="career-preline">{i.message}</p>
          {i.status === "invited" && (
            <Button
              kind="pink"
              onClick={() => setModal({ type: "respond", invitation: i })}
            >
              Xem & phản hồi
            </Button>
          )}
          {i.status === "accepted" && (
            <Notice>
              Đã chuyển sang bước technical review của doanh nghiệp. Hai bên
              tiếp tục thống nhất lịch và nội dung; đây chưa phải kết quả tuyển
              dụng.
            </Notice>
          )}
        </section>
      ))}
      <h2>Đơn ứng tuyển</h2>
      {!data.applications.length && (
        <Empty
          title="Chưa có đơn ứng tuyển"
          body="Bạn có thể gửi hồ sơ từ mục Cơ hội nghề nghiệp."
        />
      )}
      {data.applications.map((a) => (
        <section className="panel career-card" key={a.id}>
          <div className="row-between">
            <h3>{a.opportunity?.title}</h3>
            <Badge value={a.status} />
          </div>
          <p>{a.message}</p>
          <small className="muted">Đã gửi {stamp(a.createdAt)}</small>
        </section>
      ))}
    </>
  );
}

function EmployerDashboard({ data, navigate, setModal }) {
  return (
    <>
      <section className="panel career-profile-header">
        <span className="career-company-icon">
          <Building2 size={24} />
        </span>
        <div>
          <h2>{data.company.name}</h2>
          <p>{data.company.industry} · Doanh nghiệp minh họa</p>
        </div>
        <Badge value={data.company.status} />
      </section>
      <Stats
        items={[
          [
            null,
            data.opportunities.filter((o) => o.status === "open").length,
            "Cơ hội đang mở",
          ],
          [null, data.candidates.length, "Hồ sơ có thể xem"],
          [null, data.shortlists.length, "Ứng viên đã lưu"],
        ]}
      />
      <div className="career-two-col">
        <section className="panel career-card">
          <div className="career-section-title">
            <h2>Ứng viên trong cộng đồng</h2>
            <button
              className="career-inline-link"
              onClick={() => navigate("talent")}
            >
              Xem hồ sơ ứng viên
            </button>
          </div>
          {data.candidates.slice(0, 3).map((s) => (
            <button
              className="career-history-row"
              key={s.id}
              onClick={() => setModal({ type: "candidate", candidate: s })}
            >
              <Avatar name={s.name} />
              <span>
                <strong>{s.name}</strong>
                <small>
                  {s.evidence.length} cuộc thi ·{" "}
                  {s.evidence.filter((e) => e.status === "verified").length} kết
                  quả đã xác nhận
                </small>
              </span>
              <span className="career-result-number">
                {s.evidence.some((e) => e.rank)
                  ? "Top " +
                    Math.min(
                      ...s.evidence.filter((e) => e.rank).map((e) => e.rank),
                    )
                  : "Tham gia"}
              </span>
            </button>
          ))}
        </section>
        <section className="panel career-card">
          <h2>Cơ hội tuyển dụng</h2>
          {data.opportunities.slice(0, 2).map((o) => (
            <div className="career-mini-opportunity" key={o.id}>
              <span>
                <strong>{o.title}</strong>
                <small>
                  {o.type} · {o.location}
                </small>
              </span>
              <Badge value={o.status} />
            </div>
          ))}
          <button
            className="career-inline-link"
            onClick={() => setModal({ type: "job" })}
          >
            Tạo cơ hội mới
          </button>
        </section>
      </div>
      <section className="career-editorial-note">
        <h3>Hustly hỗ trợ vòng hồ sơ</h3>
        <p>
          Lịch sử thi và kết quả giúp doanh nghiệp có thêm căn cứ để mời trao
          đổi. Vai trò, đóng góp và bài học là phần sinh viên tự nhận xét;
          technical review vẫn do doanh nghiệp thực hiện.
        </p>
      </section>
    </>
  );
}

function CompanyCard({ company, onEdit }) {
  return (
    <section className="panel career-card">
      <div className="row-between">
        <div className="career-title-with-icon">
          <span className="career-company-icon">
            <Building2 size={26} />
          </span>
          <div>
            <h2>{company.name}</h2>
            <p>{company.industry}</p>
          </div>
        </div>
        <Badge value={company.status} />
      </div>
      <p>{company.about}</p>
      <dl className="career-definition">
        <dt>Website</dt>
        <dd>
          <a href={safeLink(company.website)} target="_blank" rel="noreferrer">
            {company.website} <ExternalLink size={13} />
          </a>
        </dd>
        <dt>Đại diện</dt>
        <dd>{company.representative}</dd>
        <dt>Ghi chú liên kết</dt>
        <dd>{company.reviewNote}</dd>
        <dt>Lần xét duyệt</dt>
        <dd>{stamp(company.reviewedAt)}</dd>
      </dl>
      <Notice>
        Đây là doanh nghiệp hư cấu. Huy hiệu thể hiện trạng thái trong demo,
        không khẳng định quan hệ đối tác thật.
      </Notice>
      {onEdit && (
        <div className="career-card-actions">
          <Button kind="pink" onClick={onEdit}>
            Chỉnh hồ sơ / gửi yêu cầu liên kết
          </Button>
        </div>
      )}
    </section>
  );
}

function EmployerJobs({ data, setModal }) {
  return (
    <>
      <div className="career-section-heading">
        <p>Đặt tiêu chí rõ ràng để nhận hồ sơ liên quan.</p>
        <Button kind="pink" onClick={() => setModal({ type: "job" })}>
          <Plus size={17} />
          Tạo cơ hội
        </Button>
      </div>
      {data.company.status !== "linked" && (
        <Notice>
          Doanh nghiệp chưa được duyệt liên kết. Bạn có thể lưu nháp, chưa thể
          xuất bản cơ hội.
        </Notice>
      )}
      {data.opportunities.map((o) => (
        <section className="panel career-card" key={o.id}>
          <div className="row-between">
            <div>
              <h3>{o.title}</h3>
              <p>
                {o.type} · {o.location} · Hạn {day(o.deadline)}
              </p>
            </div>
            <Badge value={o.status} />
          </div>
          <p>{o.description}</p>
          <div className="career-card-actions">
            <Button onClick={() => setModal({ type: "job", opportunity: o })}>
              Chỉnh sửa / đổi trạng thái
            </Button>
          </div>
        </section>
      ))}
    </>
  );
}

function Talent({ data, selected, select, setModal, run }) {
  const [query, setQuery] = useState(""),
    [savedOnly, setSavedOnly] = useState(false),
    [verifiedOnly, setVerifiedOnly] = useState(false),
    [top, setTop] = useState("");
  const candidates = data.candidates.filter(
    (s) =>
      (!savedOnly || s.shortlisted) &&
      (!verifiedOnly || s.evidence.some((e) => e.status === "verified")) &&
      (!top || s.evidence.some((e) => e.rank && e.rank <= Number(top))) &&
      [
        s.name,
        ...s.evidence.map(
          (e) => e.title + " " + e.field + " " + (e.award || ""),
        ),
      ]
        .join(" ")
        .toLowerCase()
        .includes(query.toLowerCase()),
  );
  return (
    <>
      <div className="career-toolbar">
        <div className="input-icon">
          <Search size={18} />
          <input
            aria-label="Tìm ứng viên"
            placeholder="Tên sinh viên hoặc cuộc thi"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <select
          aria-label="Lọc thứ hạng"
          value={top}
          onChange={(e) => setTop(e.target.value)}
        >
          <option value="">Mọi thứ hạng</option>
          {[1, 3, 5, 10, 20].map((n) => (
            <option key={n} value={n}>
              Có kết quả Top {n} trở lên
            </option>
          ))}
        </select>
        <label className="career-check">
          <input
            type="checkbox"
            checked={verifiedOnly}
            onChange={(e) => setVerifiedOnly(e.target.checked)}
          />
          Có kết quả đã xác nhận
        </label>
        <label className="career-check">
          <input
            type="checkbox"
            checked={savedOnly}
            onChange={(e) => setSavedOnly(e.target.checked)}
          />
          Đã lưu
        </label>
      </div>
      <div className="career-context-row">
        <span>{candidates.length} hồ sơ · lịch sử cuộc thi và kết quả</span>
        <label>
          Cơ hội đang xem
          <select
            aria-label="Cơ hội đối chiếu"
            value={
              data.opportunities.some((o) => o.id === selected) ? selected : ""
            }
            onChange={(e) => select(e.target.value)}
          >
            <option value="" disabled>
              Chọn cơ hội
            </option>
            {data.opportunities.map((o) => (
              <option key={o.id} value={o.id}>
                {o.title}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="career-talent-table">
        <div className="career-table-head">
          <span>Ứng viên</span>
          <span>Cuộc thi & kết quả</span>
          <span>Thao tác</span>
        </div>
        {candidates.map((s) => (
          <article className="career-candidate-row" key={s.id}>
            <div className="career-candidate-person">
              <Avatar name={s.name} />
              <div>
                <h2>{s.name}</h2>
                <p>
                  {s.location} · {s.types.join(" / ")}
                </p>
                <small>
                  {s.evidence.filter((e) => e.status === "verified").length} kết
                  quả đã xác nhận
                </small>
              </div>
            </div>
            <div className="career-candidate-records">
              {s.evidence.map((e) => (
                <div key={e.id}>
                  <strong>{resultLabel(e)}</strong>
                  <span>{e.title}</span>
                  <small>
                    {e.status === "verified"
                      ? "Đã xác nhận kết quả"
                      : "Kết quả tự khai"}
                  </small>
                </div>
              ))}
            </div>
            <div className="career-candidate-actions">
              <button
                className="career-save"
                aria-label={"Shortlist " + s.name}
                aria-pressed={s.shortlisted}
                onClick={() =>
                  run(
                    "shortlist",
                    { studentId: s.id },
                    "Đã cập nhật danh sách lưu",
                  )
                }
              >
                <Bookmark
                  size={18}
                  fill={s.shortlisted ? "currentColor" : "none"}
                />
                {s.shortlisted ? "Đã lưu" : "Lưu hồ sơ"}
              </button>
              <button
                type="button"
                className="career-ai-btn"
                onClick={() => setModal({ type: "candidate", candidate: s })}
              >
                <Sparkles size={16} /> Vì sao liên quan? · AI
              </button>
              <Button
                onClick={() => setModal({ type: "candidate", candidate: s })}
              >
                Xem hồ sơ
              </Button>
              <Button
                kind="pink"
                onClick={() => setModal({ type: "invite", candidate: s })}
              >
                Mời technical review
              </Button>
            </div>
          </article>
        ))}
      </div>
      {!candidates.length && (
        <Empty
          title="Chưa có hồ sơ phù hợp"
          body={
            data.company.status !== "linked"
              ? "Doanh nghiệp cần được duyệt liên kết trước."
              : "Thử đổi từ khóa hoặc bộ lọc. Hồ sơ ẩn không xuất hiện tại đây."
          }
        />
      )}
      <p className="career-caption">
        Thứ hạng thuộc từng cuộc thi và từng đơn vị xếp hạng; không dùng làm
        điểm tổng hợp hoặc kết luận năng lực kỹ thuật.
      </p>
    </>
  );
}

function Pipeline({ data, setModal, run }) {
  return (
    <>
      <h2>Đơn sinh viên chủ động gửi</h2>
      {!data.applications.length && (
        <Empty
          title="Chưa có đơn ứng tuyển"
          body="Chuyển vai sinh viên, mở cơ hội và gửi một đơn để thử luồng này."
        />
      )}
      {data.applications.map((a) => (
        <section className="panel career-card" key={a.id}>
          <div className="row-between">
            <h3>
              {a.studentName} · {a.opportunity?.title}
            </h3>
            <Badge value={a.status} />
          </div>
          <p>{a.message}</p>
          <small className="muted">{stamp(a.createdAt)}</small>
          <div className="career-card-actions">
            {data.candidates.find((s) => s.id === a.studentId) && (
              <Button
                onClick={() =>
                  setModal({
                    type: "candidate",
                    candidate: data.candidates.find(
                      (s) => s.id === a.studentId,
                    ),
                  })
                }
              >
                Xem hồ sơ
              </Button>
            )}
            {["applied", "reviewing"].includes(a.status) && (
              <>
                <Button
                  onClick={() =>
                    run("application-status", { id: a.id, status: "reviewing" })
                  }
                >
                  Đang xem hồ sơ
                </Button>
                <Button
                  onClick={() =>
                    run("application-status", { id: a.id, status: "rejected" })
                  }
                >
                  Không tiếp tục
                </Button>
                <Button
                  kind="pink"
                  onClick={() =>
                    setModal({
                      type: "invite",
                      candidate: { id: a.studentId, name: a.studentName },
                    })
                  }
                >
                  Mời technical review
                </Button>
              </>
            )}
          </div>
          {!data.candidates.some((s) => s.id === a.studentId) && (
            <p className="muted">
              Ứng viên đã ẩn khỏi tìm kiếm; không hiển thị lại minh chứng hoặc
              liên hệ riêng ở đây.
            </p>
          )}
        </section>
      ))}
      <h2>Lời mời đã gửi</h2>
      {!data.invitations.length && (
        <Empty
          title="Chưa gửi lời mời"
          body="Xem một ứng viên và chọn Mời technical review."
        />
      )}
      {data.invitations.map((i) => (
        <section className="panel career-card" key={i.id}>
          <div className="row-between">
            <h3>
              {data.candidates.find((s) => s.id === i.studentId)?.name ||
                "Ứng viên đã ẩn"}{" "}
              ·{" "}
              {data.opportunities.find((o) => o.id === i.opportunityId)?.title}
            </h3>
            <Badge value={i.status} />
          </div>
          <p className="career-preline">{i.message}</p>
          {i.status === "accepted" && (
            <Notice>
              Ứng viên đã đồng ý chuyển bước. Doanh nghiệp thực hiện technical
              review và các vòng tiếp theo bên ngoài prototype.
            </Notice>
          )}
        </section>
      ))}
    </>
  );
}

function Reviews({ data, setModal }) {
  const [pendingOnly, setPendingOnly] = useState(true);
  const evidence = data.evidence.filter(
    (e) => !pendingOnly || e.status === "pending",
  );
  return (
    <>
      <div className="career-section-heading">
        <p>
          Đối chiếu tên người tham gia, cuộc thi và thứ hạng trên nguồn kết quả.
        </p>
        <label className="career-check">
          <input
            type="checkbox"
            checked={pendingOnly}
            onChange={(e) => setPendingOnly(e.target.checked)}
          />
          Chỉ chờ xác nhận
        </label>
      </div>
      <div className="career-review-list">
        {evidence.map((e) => (
          <article className="panel career-card" key={e.id}>
            <div className="career-record-main">
              <div className="career-rank-block">
                <strong>{e.rank ? "Top " + e.rank : "Tham gia"}</strong>
                <span>
                  {e.totalTeams
                    ? "/ " + e.totalTeams + " " + e.rankingUnit
                    : e.field}
                </span>
              </div>
              <div className="career-record-info">
                <div className="career-record-heading">
                  <h3>{e.title}</h3>
                  <Badge value={e.status} />
                </div>
                <p>
                  {data.students.find((s) => s.id === e.studentId)?.name} ·{" "}
                  {e.award || "Chưa ghi giải thưởng"} · {day(e.activityDate)}
                </p>
                <div className="career-card-actions">
                  <Button
                    onClick={() =>
                      setModal({ type: "view-evidence", evidence: e })
                    }
                  >
                    Xem nguồn kết quả
                  </Button>
                  {e.status === "pending" && (
                    <Button
                      kind="pink"
                      onClick={() => setModal({ type: "review", evidence: e })}
                    >
                      Đối chiếu kết quả
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>
      {!evidence.length && (
        <Empty
          title="Không có kết quả đang chờ"
          body="Tắt bộ lọc để xem kết quả đã đối chiếu hoặc gửi thêm từ vai sinh viên."
        />
      )}
    </>
  );
}

function ProfileForm({ student, onSave }) {
  const [form, setForm] = useState({ ...student });
  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }));
  return (
    <Form onSave={() => onSave(form)}>
      <Field
        label="Giới thiệu ngắn"
        required
        maxLength={200}
        value={form.headline}
        onChange={(e) => set("headline", e.target.value)}
      />
      <Field label="Câu chuyện của bạn">
        <textarea
          maxLength={1000}
          value={form.about}
          onChange={(e) => set("about", e.target.value)}
        />
      </Field>
      <div className="career-form-grid">
        <Field
          label="Địa điểm"
          required
          maxLength={100}
          value={form.location}
          onChange={(e) => set("location", e.target.value)}
        />
        <Field
          label="Có thể bắt đầu từ"
          type="date"
          required
          value={form.available}
          onChange={(e) => set("available", e.target.value)}
        />
      </div>
      <Field label="Loại cơ hội quan tâm">
        <Choices
          options={types}
          value={form.types}
          multiple
          onChange={(v) => set("types", v)}
        />
      </Field>
      <Field label="Lĩnh vực/công nghệ quan tâm">
        <Choices
          options={tags}
          value={form.tags}
          multiple
          onChange={(v) => set("tags", v)}
        />
      </Field>
      <Field
        label="Email liên hệ"
        type="email"
        required
        maxLength={254}
        value={form.contact}
        onChange={(e) => set("contact", e.target.value)}
      />
      <label className="career-check">
        <input
          type="checkbox"
          checked={form.visible}
          onChange={(e) => set("visible", e.target.checked)}
        />
        Cho doanh nghiệp liên kết tìm thấy hồ sơ hoạt động của tôi
      </label>
      <Notice>
        Email không xuất hiện trong tìm kiếm. Chỉ chia sẻ khi bạn đồng ý trong
        đơn hoặc nhận lời mời. Tắt hiển thị sẽ ẩn hồ sơ khỏi tìm kiếm và
        shortlist; lịch sử đơn/lời mời vẫn được giữ.
      </Notice>
    </Form>
  );
}

function EvidenceForm({ evidence, onSave }) {
  const [form, setForm] = useState(
    evidence
      ? { ...evidence, submit: false }
      : {
          title: "",
          activityDate: "2026-12-12",
          participation: "completed",
          field: "Công nghệ",
          rank: "",
          totalTeams: "",
          rankingUnit: "đội",
          award: "",
          url: "",
          submit: true,
        },
  );
  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }));
  return (
    <Form
      label={form.submit ? "Lưu & gửi xác nhận" : "Lưu kết quả"}
      onSave={() => onSave(form)}
    >
      <fieldset>
        <legend>Cuộc thi đã tham gia</legend>
        <Field
          label="Tên cuộc thi"
          required
          maxLength={200}
          value={form.title}
          onChange={(e) => set("title", e.target.value)}
        />
        <div className="career-form-grid">
          <Field
            label="Ngày ghi nhận"
            type="date"
            required
            value={form.activityDate || ""}
            onChange={(e) => set("activityDate", e.target.value)}
          />
          <Field label="Lĩnh vực cuộc thi">
            <select
              value={form.field || "Khác"}
              onChange={(e) => set("field", e.target.value)}
            >
              {fields.map((f) => (
                <option key={f}>{f}</option>
              ))}
            </select>
          </Field>
        </div>
        <Field label="Trạng thái tham gia">
          <select
            value={form.participation}
            onChange={(e) => set("participation", e.target.value)}
          >
            <option value="completed">Đã hoàn thành</option>
            <option value="ongoing">Đang tham gia</option>
            <option value="stopped">Dừng tham gia</option>
          </select>
        </Field>
      </fieldset>
      <fieldset>
        <legend>Kết quả cuộc thi</legend>
        <div className="career-form-grid">
          <Field
            label="Top / thứ hạng"
            type="number"
            min="1"
            max="1000000"
            placeholder="Ví dụ: 8"
            value={form.rank ?? ""}
            onChange={(e) => set("rank", e.target.value)}
          />
          <Field
            label="Tổng số đội / thí sinh"
            type="number"
            min="1"
            max="1000000"
            placeholder="Ví dụ: 64"
            value={form.totalTeams ?? ""}
            onChange={(e) => set("totalTeams", e.target.value)}
          />
        </div>
        <Field label="Đơn vị xếp hạng">
          <select
            value={form.rankingUnit || "đội"}
            onChange={(e) => set("rankingUnit", e.target.value)}
          >
            <option>đội</option>
            <option>thí sinh</option>
          </select>
        </Field>
        <Field
          label="Giải thưởng / vòng thi"
          maxLength={200}
          placeholder="Ví dụ: Vòng chung kết, giải nhất, đã tham gia"
          value={form.award || ""}
          onChange={(e) => set("award", e.target.value)}
        />
        <p className="career-caption">
          Không có xếp hạng thì để trống Top. Thứ hạng của đội không được coi là
          thứ hạng cá nhân.
        </p>
      </fieldset>
      <fieldset>
        <legend>Nguồn đối chiếu kết quả</legend>
        <Field
          label="Link bảng kết quả / giấy chứng nhận"
          required={form.submit}
          maxLength={1000}
          value={form.url || ""}
          onChange={(e) => set("url", e.target.value)}
        />
        <button
          type="button"
          className="career-inline-link"
          onClick={() => set("url", "/demo-evidence/competition-results.html")}
        >
          Dùng bảng kết quả minh họa
        </button>
        <label className="career-check">
          <input
            type="checkbox"
            checked={form.submit}
            onChange={(e) => set("submit", e.target.checked)}
          />
          Gửi Hustly đối chiếu việc tham gia và kết quả
        </label>
      </fieldset>
      <Notice>
        Chỉ kết quả cuộc thi được xác nhận. Bạn viết vai trò và đóng góp riêng ở
        phần Tự nhận xét.
      </Notice>
    </Form>
  );
}

function EvidenceDetail({ evidence: e }) {
  return (
    <div className="career-detail">
      <div className="career-detail-result">
        <div>
          <span>Kết quả cuộc thi</span>
          <h2>{e.title}</h2>
          <p>
            {e.field} · {day(e.activityDate)}
          </p>
        </div>
        <strong>{resultLabel(e)}</strong>
      </div>
      <Badge value={e.status} />
      <dl className="career-definition">
        <dt>Giải thưởng / vòng thi</dt>
        <dd>{e.award || "Chưa cung cấp"}</dd>
        <dt>Đơn vị xếp hạng</dt>
        <dd>{e.rankingUnit || "Chưa cung cấp"}</dd>
        <dt>Tham gia</dt>
        <dd>
          {{
            completed: "Đã hoàn thành",
            ongoing: "Đang tham gia",
            stopped: "Dừng tham gia",
          }[e.participation] || "Chưa có thông tin"}
        </dd>
      </dl>
      {e.url ? (
        <a
          className="btn"
          href={safeLink(e.url)}
          target="_blank"
          rel="noreferrer"
        >
          <ExternalLink size={16} />
          Mở bảng kết quả / chứng nhận
        </a>
      ) : (
        <p className="career-caption">Chưa đính kèm nguồn kết quả</p>
      )}
      <h3>Lịch sử xác nhận kết quả</h3>
      {!e.reviews?.length && <p className="muted">Chưa có lần xác nhận nào</p>}
      {e.reviews?.map((r, i) => (
        <div className="career-review-record" key={i}>
          <Badge value={r.status} />
          <p>{r.scope}</p>
          <p>{r.note}</p>
          <small>
            {r.reviewer} · {stamp(r.at)}
          </small>
        </div>
      ))}
      <Notice>
        Việc tham gia và kết quả được đối chiếu theo nguồn. Phần tự nhận xét
        không thuộc phạm vi xác nhận; đây chưa phải technical review.
      </Notice>
    </div>
  );
}

function ReviewForm({ evidence: e, onSave }) {
  const [decision, setDecision] = useState("verified"),
    [note, setNote] = useState("");
  return (
    <Form
      label="Lưu xác nhận kết quả"
      onSave={() => onSave({ id: e.id, status: decision, note })}
    >
      <div className="career-detail-result">
        <div>
          <h3>{e.title}</h3>
          <p>
            {e.award} · {day(e.activityDate)}
          </p>
        </div>
        <strong>{resultLabel(e)}</strong>
      </div>
      <a
        className="btn"
        href={safeLink(e.url)}
        target="_blank"
        rel="noreferrer"
      >
        <ExternalLink size={16} />
        Mở nguồn kết quả để đối chiếu
      </a>
      <div className="career-scope">
        <strong>Phạm vi xác nhận</strong>
        <p>
          Tên cuộc thi, việc tham gia và kết quả được khai ở trên. Không đánh
          giá đóng góp, tự nhận xét hoặc trình độ kỹ thuật.
        </p>
      </div>
      <Field label="Kết quả đối chiếu">
        <select value={decision} onChange={(e) => setDecision(e.target.value)}>
          <option value="verified">Xác nhận kết quả cuộc thi</option>
          <option value="changes">Yêu cầu bổ sung nguồn / sửa kết quả</option>
        </select>
      </Field>
      <Field label="Ghi chú đối chiếu">
        <textarea
          required
          maxLength={1000}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Nguồn nào cho thấy tên người/đội và kết quả? Có thông tin nào cần bổ sung?"
        />
      </Field>
    </Form>
  );
}

function OpportunityDetail({ opportunity: o, data, setModal }) {
  const applied = data.applications.some((a) => a.opportunityId === o.id);
  const invited = data.invitations.some(
    (i) =>
      i.opportunityId === o.id && ["invited", "accepted"].includes(i.status),
  );
  return (
    <div className="career-detail">
      <Pill kind="pink">{o.type}</Pill>
      <h2>{o.title}</h2>
      <p className="muted">
        {data.company.name} · {o.location} · Hạn {day(o.deadline)}
      </p>
      <h3>Bạn sẽ tham gia gì?</h3>
      <p>{o.description}</p>
      <h3>Tiêu chí sàng lọc ban đầu</h3>
      <p>{o.requirements}</p>
      <div className="tags">
        {o.tags.map((t) => (
          <Pill key={t}>{t}</Pill>
        ))}
      </div>
      <h3>Bước đánh giá tiếp theo tại doanh nghiệp</h3>
      <p>{o.nextStep}</p>
      <Notice>
        Hustly hỗ trợ kết nối ban đầu. Doanh nghiệp đánh giá chuyên môn và quyết
        định tuyển dụng sau đó.
      </Notice>
      <div className="career-card-actions">
        <Button
          kind="pink"
          disabled={applied || invited}
          onClick={() => setModal({ type: "apply", opportunity: o })}
        >
          {invited
            ? "Đã có lời mời · xem Đơn & lời mời"
            : applied
              ? "Đã gửi đơn"
              : "Gửi hồ sơ ban đầu"}
        </Button>
      </div>
    </div>
  );
}

function ApplyForm({ opportunity, student, onSave }) {
  const [message, setMessage] = useState(""),
    [consent, setConsent] = useState(false),
    [shareContact, setShareContact] = useState(false);
  return (
    <Form
      label="Gửi hồ sơ ban đầu"
      onSave={() =>
        onSave({
          opportunityId: opportunity.id,
          message,
          consent,
          shareContact,
        })
      }
    >
      <h3>{opportunity.title}</h3>
      <Field label="Bạn muốn giới thiệu điều gì từ trải nghiệm của mình?">
        <textarea
          required
          maxLength={1000}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        />
      </Field>
      <Notice>
        Đơn chia sẻ tên, lời giới thiệu và lựa chọn email dưới đây. Hồ sơ hoạt
        động chỉ xuất hiện trong khu vực ứng viên khi bạn bật quyền hiển thị;
        nếu đang ẩn, hãy bật ở Cuộc thi & thành tích để doanh nghiệp đọc minh
        chứng.
      </Notice>
      <label className="career-check">
        <input
          required
          type="checkbox"
          checked={consent}
          onChange={(e) => setConsent(e.target.checked)}
        />
        Tôi đồng ý gửi thông tin trên cho doanh nghiệp của cơ hội này
      </label>
      <label className="career-check">
        <input
          type="checkbox"
          checked={shareContact}
          onChange={(e) => setShareContact(e.target.checked)}
        />
        Cho phép chia sẻ email {student.contact} kèm đơn
      </label>
      <p className="muted">
        Đây là sàng lọc ban đầu, chưa phải đã vượt qua technical review.
      </p>
    </Form>
  );
}

function CompanyForm({ company, onSave }) {
  const [form, setForm] = useState({ ...company });
  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }));
  return (
    <Form label="Gửi Hustly xét duyệt liên kết" onSave={() => onSave(form)}>
      <Notice>
        Thay đổi thông tin doanh nghiệp sẽ cần duyệt lại. Trong lúc chờ, cơ hội
        không hiển thị với sinh viên và chức năng tìm/mời ứng viên tạm khóa.
      </Notice>
      {[
        ["name", "Tên doanh nghiệp"],
        ["industry", "Lĩnh vực"],
        ["website", "Website (http/https)"],
        ["representative", "Đại diện liên hệ"],
      ].map(([key, label]) => (
        <Field
          key={key}
          label={label}
          required
          maxLength={key === "website" ? 1000 : 150}
          value={form[key]}
          onChange={(e) => set(key, e.target.value)}
        />
      ))}
      <Field label="Giới thiệu và mục tiêu hợp tác">
        <textarea
          required
          maxLength={1500}
          value={form.about}
          onChange={(e) => set("about", e.target.value)}
        />
      </Field>
    </Form>
  );
}

function CompanyReview({ onSave }) {
  const [decision, setDecision] = useState("linked"),
    [note, setNote] = useState("");
  return (
    <Form
      label="Lưu kết quả liên kết"
      onSave={() => onSave({ status: decision, note })}
    >
      <Field label="Quyết định">
        <select value={decision} onChange={(e) => setDecision(e.target.value)}>
          <option value="linked">Duyệt liên kết trong demo</option>
          <option value="rejected">Từ chối yêu cầu</option>
        </select>
      </Field>
      <Field label="Lý do / phạm vi đã kiểm tra">
        <textarea
          required
          maxLength={1000}
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />
      </Field>
      <Notice>
        Thao tác này mô phỏng quy trình. Không tạo quan hệ đối tác thật hoặc gửi
        thông báo ra bên ngoài.
      </Notice>
    </Form>
  );
}

function JobForm({ opportunity, linked, onSave }) {
  const [form, setForm] = useState(
    opportunity || {
      title: "",
      type: "Internship",
      location: "Hà Nội",
      tags: [],
      description: "",
      requirements: "",
      nextStep:
        "Technical review do doanh nghiệp thực hiện sau khi tiếp nhận hồ sơ.",
      deadline: "2027-02-20",
      status: "draft",
    },
  );
  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }));
  return (
    <Form label="Lưu cơ hội" onSave={() => onSave(form)}>
      <Field
        label="Tên cơ hội"
        required
        maxLength={200}
        value={form.title}
        onChange={(e) => set("title", e.target.value)}
      />
      <div className="career-form-grid">
        <Field label="Loại cơ hội">
          <select
            value={form.type}
            onChange={(e) => set("type", e.target.value)}
          >
            {types.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </Field>
        <Field
          label="Địa điểm / hình thức"
          required
          maxLength={100}
          value={form.location}
          onChange={(e) => set("location", e.target.value)}
        />
      </div>
      <Field label="Lĩnh vực cuộc thi liên quan">
        <Choices
          options={fields}
          value={form.tags}
          multiple
          onChange={(v) => set("tags", v)}
        />
      </Field>
      {[
        ["description", "Mô tả cơ hội"],
        ["requirements", "Tiêu chí sàng lọc ban đầu"],
        ["nextStep", "Bước đánh giá chuyên môn tiếp theo"],
      ].map(([key, label]) => (
        <Field key={key} label={label}>
          <textarea
            required
            maxLength={2000}
            value={form[key]}
            onChange={(e) => set(key, e.target.value)}
          />
        </Field>
      ))}
      <div className="career-form-grid">
        <Field
          label="Hạn nhận hồ sơ"
          required
          type="date"
          value={form.deadline}
          onChange={(e) => set("deadline", e.target.value)}
        />
        <Field label="Trạng thái">
          <select
            value={form.status}
            onChange={(e) => set("status", e.target.value)}
          >
            <option value="draft">Nháp</option>
            <option value="open" disabled={!linked}>
              Đang mở
            </option>
            <option value="closed">Đã đóng</option>
          </select>
        </Field>
      </div>
    </Form>
  );
}

function CandidateDetail({ candidate: s, onEvidence, opportunityId, role }) {
  return (
    <div className="career-detail">
      <div className="career-title-with-icon">
        <Avatar name={s.name} />
        <div>
          <h2>{s.name}</h2>
          <p>
            {s.location} · {s.types.join(" / ")}
          </p>
        </div>
      </div>
      <dl className="career-definition">
        <dt>Có thể bắt đầu</dt>
        <dd>{day(s.available)}</dd>
        <dt>Email liên hệ</dt>
        <dd>{s.contact || "Chưa được sinh viên đồng ý chia sẻ"}</dd>
      </dl>
      <h3>Cuộc thi & thành tích</h3>
      {s.evidence.map((e) => (
        <section className="career-candidate-evidence" key={e.id}>
          <div className="career-record-heading">
            <div>
              <h3>{e.title}</h3>
              <p>
                {e.field} · {day(e.activityDate)}
              </p>
            </div>
            <span className="career-result-number">{resultLabel(e)}</span>
          </div>
          <Badge value={e.status} />
          <div className="career-card-actions">
            <Button onClick={() => onEvidence(e)}>Xem kết quả & nguồn</Button>
          </div>
          <details className="career-self-details">
            <summary>Tự nhận xét của sinh viên · chưa kiểm chứng</summary>
            <dl className="career-definition">
              <dt>Vai trò tự khai</dt>
              <dd>{e.role || "Chưa ghi"}</dd>
              <dt>Đóng góp tự nhận xét</dt>
              <dd>{e.contribution || "Chưa ghi"}</dd>
              <dt>Sự chủ động</dt>
              <dd>{e.initiative || "Chưa ghi"}</dd>
              <dt>Kết quả công việc tự kể</dt>
              <dd>{e.outcome || "Chưa ghi"}</dd>
              <dt>Điều học được</dt>
              <dd>{e.learning || "Chưa ghi"}</dd>
            </dl>
          </details>
        </section>
      ))}
      {opportunityId && (
        <AiExplain candidate={s} opportunityId={opportunityId} role={role} />
      )}
      <Notice>
        Lịch sử cuộc thi phục vụ vòng hồ sơ. Những nhận xét về bản thân do sinh
        viên tự viết; doanh nghiệp tiếp tục technical review.
      </Notice>
    </div>
  );
}

const aiBasisLabels = {
  verified: "Đã xác nhận",
  "self-declared": "Tự khai",
  "self-reported": "Tự nhận xét",
  "student-preference": "Mong muốn của sinh viên",
};
const aiSourceLabels = {
  ai: "Tạo bởi AI",
  "ai-precomputed": "AI tạo sẵn cho bản demo",
  rules: "Giải thích theo quy tắc",
};

// AI match explanation: why this candidate's competition history is (or is not)
// relevant to the opportunity being viewed. Every point cites real records.
function AiExplain({ candidate, opportunityId, role }) {
  const [state, setState] = useState({ status: "loading" });
  const load = React.useCallback(() => {
    setState({ status: "loading" });
    const controller = new AbortController();
    fetch("/api/career-ai/explain", {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Demo-Role": role },
      body: JSON.stringify({ studentId: candidate.id, opportunityId }),
      signal: controller.signal,
    })
      .then(async (r) => {
        const body = await r.json();
        if (!r.ok) throw new Error(body.error || "Không tạo được giải thích.");
        return body;
      })
      .then((body) => setState({ status: "done", body }))
      .catch((e) => {
        if (e.name !== "AbortError")
          setState({ status: "error", message: e.message });
      });
    return controller;
  }, [candidate.id, opportunityId, role]);
  useEffect(() => {
    const controller = load();
    return () => controller.abort();
  }, [load]);
  const titleFor = (id) =>
    candidate.evidence.find((e) => e.id === id)?.title || "Cuộc thi";
  const body = state.body;
  return (
    <section className="career-ai-panel" aria-label="Giải thích liên quan · AI">
      <div className="career-ai-head">
        <h3>
          <Sparkles size={16} /> Giải thích liên quan · AI
        </h3>
        {state.status === "done" && (
          <span className="career-ai-source">
            {aiSourceLabels[body.source] || "AI"}
          </span>
        )}
      </div>
      {state.status === "loading" && (
        <p className="career-ai-muted">Đang tạo giải thích…</p>
      )}
      {state.status === "error" && (
        <div className="career-ai-muted">
          <p>Không tạo được giải thích: {state.message}</p>
          <Button onClick={load}>Thử lại</Button>
        </div>
      )}
      {state.status === "done" && (
        <>
          {body.summary && <p className="career-ai-summary">{body.summary}</p>}
          {body.points.length ? (
            <ul className="career-ai-points">
              {body.points.map((p, i) => (
                <li key={i}>
                  <span className={"career-ai-basis " + p.basis}>
                    {aiBasisLabels[p.basis] || p.basis}
                  </span>
                  <span className="career-ai-text">{p.text}</span>
                  {p.evidenceIds.length > 0 && (
                    <span className="career-ai-chips">
                      {p.evidenceIds.map((id) => (
                        <span className="career-ai-chip" key={id}>
                          {titleFor(id)}
                        </span>
                      ))}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <p className="career-ai-muted">
              Chưa đủ dữ liệu cuộc thi để giải thích liên quan.
            </p>
          )}
          {body.gaps?.length > 0 && (
            <div className="career-ai-gaps">
              <strong>Chưa thấy trong hồ sơ</strong>
              <ul>
                {body.gaps.map((g, i) => (
                  <li key={i}>{g}</li>
                ))}
              </ul>
            </div>
          )}
          <p className="career-ai-disclaimer">{body.disclaimer}</p>
          <div className="career-card-actions">
            <Button onClick={load}>Tạo lại</Button>
          </div>
        </>
      )}
      {candidate.match?.checks?.length > 0 && (
        <details className="career-ai-criteria">
          <summary>Tiêu chí cơ bản</summary>
          <ul>
            {candidate.match.checks.map((c, i) => (
              <li key={i} className={c.matched ? "matched" : ""}>
                {c.matched ? <Check size={14} /> : <X size={14} />}
                <span>
                  {c.label}
                  <small>{c.source}</small>
                </span>
              </li>
            ))}
          </ul>
        </details>
      )}
    </section>
  );
}

function InviteForm({ candidate, opportunities, selected, onSave }) {
  const open = opportunities.filter(
    (o) =>
      o.status === "open" &&
      o.deadline >= new Date().toISOString().slice(0, 10),
  );
  const [id, setId] = useState(
    open.some((o) => o.id === selected) ? selected : open[0]?.id || "",
  );
  const [message, setMessage] = useState(
    `Chào ${candidate.name}, chúng tôi đã xem lịch sử cuộc thi và kết quả bạn đã ghi nhận. Mời bạn vào bước technical review do doanh nghiệp thực hiện. Vui lòng phản hồi để hai bên thống nhất lịch và nội dung.`,
  );
  return (
    <Form
      label="Gửi lời mời trong web"
      onSave={() =>
        onSave({ studentId: candidate.id, opportunityId: id, message })
      }
    >
      <Field label="Cơ hội">
        <select required value={id} onChange={(e) => setId(e.target.value)}>
          <option value="" disabled>
            Chọn cơ hội đang mở
          </option>
          {open.map((o) => (
            <option value={o.id} key={o.id}>
              {o.title}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Nội dung / bước tiếp theo / lịch dự kiến">
        <textarea
          required
          maxLength={1500}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        />
      </Field>
      <Notice>
        {open.find((o) => o.id === id)?.nextStep ||
          "Cần có cơ hội đang mở để gửi lời mời."}{" "}
        Lời mời chưa phải thư nhận việc. Email chỉ được chia sẻ theo đồng ý của
        ứng viên.
      </Notice>
    </Form>
  );
}

function RespondForm({ invitation, student, onSave }) {
  const [choice, setChoice] = useState("accepted"),
    [consent, setConsent] = useState(false);
  return (
    <Form
      label={choice === "accepted" ? "Đồng ý & chuyển bước" : "Từ chối lời mời"}
      onSave={() => onSave({ id: invitation.id, status: choice, consent })}
    >
      <h3>{invitation.opportunity?.title}</h3>
      <p className="career-preline">{invitation.message}</p>
      <Field label="Phản hồi của bạn">
        <select value={choice} onChange={(e) => setChoice(e.target.value)}>
          <option value="accepted">Đồng ý tham gia technical review</option>
          <option value="declined">Từ chối lời mời</option>
        </select>
      </Field>
      {choice === "accepted" && (
        <label className="career-check">
          <input
            required
            type="checkbox"
            checked={consent}
            onChange={(e) => setConsent(e.target.checked)}
          />
          Cho phép chia sẻ email {student.contact} với doanh nghiệp để trao đổi
          bước tiếp theo
        </label>
      )}
      <Notice>
        Doanh nghiệp sẽ đánh giá chuyên môn và các tiêu chí tuyển dụng riêng.
        Đồng ý lời mời không có nghĩa đã được tuyển.
      </Notice>
    </Form>
  );
}

function Guide({ onReset }) {
  return (
    <div className="career-guide">
      <h2>Thử luồng sàng lọc ban đầu</h2>
      <ol className="career-readable-list">
        <li>
          <strong>Sinh viên → Cuộc thi & thành tích:</strong> thêm tên cuộc thi,
          Top/thứ hạng, giải thưởng và link bảng kết quả. Gửi xác nhận nếu có
          nguồn.
        </li>
        <li>
          <strong>Tự nhận xét:</strong> viết vai trò, phần việc, sự chủ động và
          bài học. Phần này tự lưu, không cần minh chứng hoặc duyệt.
        </li>
        <li>
          <strong>Quản trị Hustly → Xác nhận kết quả:</strong> đối chiếu việc
          tham gia/thứ hạng theo nguồn và ghi chú. Không xác nhận phần tự nhận
          xét.
        </li>
        <li>
          <strong>Doanh nghiệp liên kết → Khám phá ứng viên:</strong> lọc theo
          tên cuộc thi, thứ hạng hoặc kết quả đã xác nhận; xem hồ sơ, lưu và mời
          technical review.
        </li>
        <li>
          <strong>Sinh viên → Đơn & lời mời:</strong> nhận hoặc từ chối. Khi
          đồng ý, chủ động cho phép chia sẻ email để trao đổi với doanh nghiệp.
        </li>
      </ol>
      <Notice>
        Kết thúc ở bước chuyển sang technical review, chưa phải đã được tuyển.
        Chuyển vai là demo; dữ liệu và doanh nghiệp đều minh họa.
      </Notice>
      {onReset && (
        <Button onClick={onReset}>
          <RotateCcw size={16} />
          Khôi phục dữ liệu Career mẫu
        </Button>
      )}
    </div>
  );
}

function SelfAssessmentForm({ evidence: e, onSave }) {
  const [form, setForm] = useState({
    id: e.id,
    role: e.role || "",
    contribution: e.contribution || "",
    initiative: e.initiative || "",
    outcome: e.outcome || "",
    learning: e.learning || "",
  });
  return (
    <Form label="Lưu tự nhận xét" onSave={() => onSave(form)}>
      <h3>{e.title}</h3>
      <p className="career-caption">
        Bạn tự mô tả trải nghiệm của mình. Không cần minh chứng, không qua duyệt
        và không có nhãn đã xác nhận.
      </p>
      {[
        ["role", "Vai trò của bạn"],
        ["contribution", "Bạn tự nhận xét đã đóng góp gì?"],
        ["initiative", "Bạn đã chủ động làm gì?"],
        ["outcome", "Kết quả công việc bạn muốn chia sẻ"],
        ["learning", "Điều học được"],
      ].map(([key, label]) => (
        <Field key={key} label={label}>
          <textarea
            maxLength={2000}
            value={form[key]}
            onChange={(event) =>
              setForm((f) => ({ ...f, [key]: event.target.value }))
            }
          />
        </Field>
      ))}
    </Form>
  );
}
