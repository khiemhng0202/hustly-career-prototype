// Shared by the local API and the browser-only public prototype.
export const roles = ["student", "employer", "reviewer"];
export const labels = {
  draft: "Tự khai",
  pending: "Chờ duyệt",
  verified: "Đã xác nhận kết quả",
  changes: "Cần bổ sung",
  linked: "Đã liên kết · demo",
  rejected: "Không tiếp tục",
  open: "Đang mở",
  closed: "Đã đóng",
  applied: "Đã gửi",
  reviewing: "Đang xem hồ sơ",
  invited: "Mời technical review",
  accepted: "Đã đồng ý · chuyển technical review",
  declined: "Đã từ chối",
};
const now = () => new Date().toISOString();
const uid = () => globalThis.crypto.randomUUID();
const reject = (status, message) => {
  throw Object.assign(new Error(message), { status });
};
const str = (value, name, max = 2000, optional = false) => {
  if (
    typeof value !== "string" ||
    (!optional && !value.trim()) ||
    value.length > max
  )
    reject(
      400,
      `${name}: vui lòng nhập nội dung hợp lệ (tối đa ${max} ký tự).`,
    );
  return value.trim();
};
const list = (value, name, optional = false) => {
  if (
    !Array.isArray(value) ||
    value.length > 12 ||
    (!optional && !value.length)
  )
    reject(400, `${name}: chọn ít nhất một mục, tối đa 12 mục.`);
  return [...new Set(value.map((v) => str(v, name, 80)))];
};
const url = (value) => {
  const raw = str(value, "Link minh chứng", 1000);
  if (raw.startsWith("/demo-evidence/")) return raw;
  try {
    const parsed = new URL(raw);
    if (["http:", "https:"].includes(parsed.protocol)) return parsed.href;
  } catch {}
  reject(400, "Chỉ dùng link http/https hoặc minh chứng mẫu của prototype.");
};
const item = (items, id) =>
  items.find((x) => x.id === id) || reject(404, "Không tìm thấy dữ liệu.");
const permit = (role, expected) => {
  if (role !== expected) reject(403, "Thao tác không dành cho vai demo này.");
};
const linked = (c) => {
  if (c.company.status !== "linked")
    reject(403, "Doanh nghiệp cần được Hustly duyệt liên kết trước.");
};

export function seedCareer() {
  const evidence = (
    id,
    studentId,
    title,
    contribution,
    tags,
    status,
    activityId,
  ) => ({
    id,
    studentId,
    activityId,
    title,
    activityDate: "2026-12-12",
    field: tags.includes("React")
      ? "Công nghệ"
      : tags.includes("Figma")
        ? "Thiết kế"
        : "Dữ liệu",
    rank: tags.includes("React") ? 8 : tags.includes("Figma") ? 1 : null,
    totalTeams: tags.includes("React")
      ? 64
      : tags.includes("Figma")
        ? 24
        : null,
    rankingUnit: "đội",
    award: tags.includes("React")
      ? "Vòng chung kết"
      : tags.includes("Figma")
        ? "Giải nhất"
        : "Tham gia",
    participation: "completed",
    role: tags.includes("React")
      ? "Frontend contributor"
      : tags.includes("Figma")
        ? "UX researcher / designer"
        : "Data contributor",
    contribution,
    initiative: "Chủ động nhận đầu việc và tổ chức buổi demo với đội.",
    outcome: "Đã bàn giao bản mẫu có thể tương tác và ghi nhận phản hồi.",
    learning: "Học cách chia nhỏ đầu việc và xử lý trạng thái lỗi.",
    feedback: "",
    tags,
    url: status === "draft" ? "" : "/demo-evidence/competition-results.html",
    status,
    source: "Sinh viên cung cấp · dữ liệu minh họa",
    createdAt: "2026-12-15T03:00:00.000Z",
    updatedAt: "2026-12-15T03:00:00.000Z",
    reviews:
      status === "verified"
        ? [
            {
              status,
              scope:
                "Chỉ xác nhận tên cuộc thi và kết quả trong bảng kết quả minh họa. Không xác nhận phần tự nhận xét hoặc kỹ năng cá nhân.",
              note: "Minh chứng mô phỏng để thử luồng.",
              reviewer: "Hustly reviewer · demo",
              at: "2026-12-16T03:00:00.000Z",
            },
          ]
        : [],
  });
  return {
    version: 2,
    studentId: "student-demo",
    students: [
      {
        id: "student-demo",
        name: "Minh Anh",
        headline: "Sinh viên yêu thích xây dựng sản phẩm web",
        location: "Hà Nội",
        types: ["Internship", "Mentorship"],
        tags: ["React", "UI/UX"],
        available: "2026-12-21",
        visible: true,
        contact: "minhanh@example.com",
        about:
          "Mình muốn mang trải nghiệm làm dự án trong cuộc thi vào một môi trường làm việc thực tế.",
      },
      {
        id: "student-linh",
        name: "Khánh Linh",
        headline: "Quan tâm nghiên cứu người dùng và thiết kế",
        location: "Remote",
        types: ["Internship", "Mentorship"],
        tags: ["Figma", "UI/UX"],
        available: "2027-01-04",
        visible: true,
        contact: "linh@example.com",
        about:
          "Đã tham gia nghiên cứu người dùng và dựng prototype cho một dự án cộng đồng.",
      },
      {
        id: "student-nam",
        name: "Hoàng Nam",
        headline: "Khám phá dữ liệu qua dự án sinh viên",
        location: "Hồ Chí Minh",
        types: ["Scholarship", "Internship"],
        tags: ["Python", "Data"],
        available: "2027-01-11",
        visible: true,
        contact: "nam@example.com",
        about: "Tìm cơ hội học hỏi qua các bài toán dữ liệu thực tế.",
      },
    ],
    evidence: [
      evidence(
        "evidence-anh",
        "student-demo",
        "Campus Green Challenge 2026",
        "Xây 3 màn hình tìm điểm thu gom, xử lý trạng thái rỗng và tổng hợp phản hồi sau buổi demo.",
        ["React", "UI/UX"],
        "pending",
        "campus-green",
      ),
      evidence(
        "evidence-linh",
        "student-linh",
        "Student Design Sprint 2026",
        "Phỏng vấn người dùng, tổng hợp vấn đề và thiết kế prototype tìm sách.",
        ["Figma", "UI/UX"],
        "verified",
        "design-sprint",
      ),
      evidence(
        "evidence-nam",
        "student-nam",
        "Open Data Weekend 2026",
        "Làm sạch dữ liệu mẫu và dựng biểu đồ giải thích kết quả cho đội.",
        ["Python", "Data"],
        "draft",
        "data-weekend",
      ),
    ],
    company: {
      id: "company-demo",
      name: "NextStep Studio",
      industry: "Sản phẩm số",
      website: "https://example.com",
      representative: "Hà · Talent Partner",
      about:
        "Doanh nghiệp hư cấu, tìm sinh viên chủ động học hỏi qua dự án thực tế.",
      status: "linked",
      reviewNote: "Liên kết minh họa, không phải đối tác thật của Hustly.",
      reviewedAt: "2026-12-16T03:00:00.000Z",
    },
    opportunities: [
      {
        id: "opp-frontend",
        companyId: "company-demo",
        title: "Frontend Product Intern",
        type: "Internship",
        location: "Hà Nội",
        tags: ["Công nghệ"],
        description:
          "Cùng nhóm sản phẩm xây giao diện web và học từ mentor. Doanh nghiệp sơ tuyển qua lịch sử cuộc thi và kết quả đã ghi nhận. Chuyên môn được đánh giá ở technical review.",
        requirements:
          "Có thể trình bày phần việc mình đã làm, sẵn sàng nhận phản hồi và học thêm.",
        nextStep:
          "Trao đổi technical 45 phút với kỹ sư của doanh nghiệp. Nội dung và lịch được hai bên thống nhất sau khi đồng ý lời mời.",
        deadline: "2027-02-20",
        status: "open",
        createdAt: "2026-12-18T03:00:00.000Z",
      },
      {
        id: "opp-mentor",
        companyId: "company-demo",
        title: "Product Design Mentorship",
        type: "Mentorship",
        location: "Remote",
        tags: ["Thiết kế"],
        description:
          "Chương trình mentor minh họa dành cho sinh viên muốn phát triển tư duy thiết kế từ dự án đã tham gia.",
        requirements: "Có một dự án muốn chia sẻ và câu hỏi học tập cụ thể.",
        nextStep: "Buổi portfolio review với mentor của doanh nghiệp.",
        deadline: "2027-02-28",
        status: "open",
        createdAt: "2026-12-18T03:00:00.000Z",
      },
      {
        id: "opp-data",
        companyId: "company-demo",
        title: "Data Learning Scholarship",
        type: "Scholarship",
        location: "Remote",
        tags: ["Dữ liệu"],
        description:
          "Học bổng học tập minh họa cho sinh viên muốn tiếp tục dự án dữ liệu sau cuộc thi.",
        requirements: "Mô tả mục tiêu học tập và phần việc đã thực hiện.",
        nextStep:
          "Doanh nghiệp xem đề xuất học tập và trao đổi chuyên môn trước khi quyết định.",
        deadline: "2027-03-01",
        status: "open",
        createdAt: "2026-12-18T03:00:00.000Z",
      },
    ],
    applications: [],
    shortlists: [],
    saved: [],
    invitations: [],
  };
}

const isOpen = (o) => o.status === "open" && o.deadline >= now().slice(0, 10);
export function resultLabel(e) {
  return e.rank
    ? `Top ${e.rank}${e.totalTeams ? ` / ${e.totalTeams} ${e.rankingUnit || "đội"}` : ""}`
    : e.award || "Đã tham gia";
}

const resultKeys = [
  "title",
  "activityDate",
  "participation",
  "field",
  "rank",
  "totalTeams",
  "rankingUnit",
  "award",
  "url",
];
const resultSnapshot = (e) =>
  Object.fromEntries(resultKeys.map((key) => [key, e[key]]));
const resultForReview = (e) => ({
  id: e.id,
  studentId: e.studentId,
  ...resultSnapshot(e),
  status: e.status,
  reviews: e.reviews,
  updatedAt: e.updatedAt,
});

export function migrateCareer(c) {
  if (!c) return seedCareer();
  if ((c.version || 1) < 2) {
    // A former contribution approval must never become a competition-result approval.
    c.migrationArchive = {
      at: now(),
      previousEvidence: structuredClone(c.evidence),
    };
    c.evidence = c.evidence.map((e) => ({
      ...e,
      rank: null,
      totalTeams: null,
      rankingUnit: "đội",
      award: "Chưa cung cấp kết quả",
      field: e.tags?.includes("React")
        ? "Công nghệ"
        : e.tags?.includes("Figma")
          ? "Thiết kế"
          : "Khác",
      url: "",
      status: "draft",
      reviews: [],
    }));
    const fieldFor = {
      React: "Công nghệ",
      "Node.js": "Công nghệ",
      Figma: "Thiết kế",
      "UI/UX": "Thiết kế",
      Python: "Dữ liệu",
      Data: "Dữ liệu",
      Marketing: "Kinh doanh",
      Research: "Khoa học",
    };
    c.opportunities.forEach((o) => {
      o.tags = [...new Set(o.tags.map((tag) => fieldFor[tag] || tag))];
    });
    c.version = 2;
  }
  return c;
}

export function matchCandidate(student, evidence, opportunity) {
  const fields = new Set(evidence.map((e) => e.field));
  const checks = [
    ...opportunity.tags.map((tag) => ({
      label: `Cuộc thi lĩnh vực ${tag}`,
      matched: fields.has(tag),
      source: fields.has(tag)
        ? evidence
            .filter((e) => e.field === tag)
            .map(
              (e) =>
                `${e.title} · ${resultLabel(e)} · ${e.status === "verified" ? "kết quả đã xác nhận" : "kết quả tự khai"}`,
            )
            .join("; ")
        : "Chưa có thông tin minh chứng",
    })),
    {
      label: `Quan tâm ${opportunity.type}`,
      matched: student.types.includes(opportunity.type),
      source: "Mong muốn do sinh viên cung cấp",
    },
    {
      label: `Địa điểm: ${opportunity.location}`,
      matched:
        opportunity.location === "Remote" ||
        student.location === opportunity.location,
      source: "Điều kiện do hai bên cung cấp",
    },
  ];
  return {
    checks,
    matched: checks.filter((x) => x.matched).length,
    total: checks.length,
  };
}

export function careerView(c, role, opportunityId) {
  if (!roles.includes(role)) reject(403, "Vai demo không hợp lệ.");
  const company = structuredClone(c.company);
  const opportunities = c.opportunities.filter(
    (o) =>
      (role !== "student" || isOpen(o)) &&
      (role !== "student" || company.status === "linked"),
  );
  if (role === "student")
    return structuredClone({
      role,
      company,
      opportunities,
      student: item(c.students, c.studentId),
      evidence: c.evidence.filter((e) => e.studentId === c.studentId),
      applications: c.applications
        .filter((a) => a.studentId === c.studentId)
        .map((a) => ({
          ...a,
          opportunity: c.opportunities.find((o) => o.id === a.opportunityId),
        })),
      invitations: c.invitations
        .filter((a) => a.studentId === c.studentId)
        .map((a) => ({
          ...a,
          opportunity: c.opportunities.find((o) => o.id === a.opportunityId),
        })),
      saved: c.saved,
      migrated: !!c.migrationArchive,
    });
  if (role === "reviewer")
    return structuredClone({
      role,
      company,
      students: c.students.map(({ id, name }) => ({ id, name })),
      evidence: c.evidence.map(resultForReview),
      opportunities,
    });
  const opportunity =
    c.opportunities.find((o) => o.id === opportunityId) || c.opportunities[0];
  const candidates =
    company.status === "linked"
      ? c.students
          .filter((s) => s.visible)
          .map(({ contact, ...student }) => {
            const evidence = c.evidence.filter(
              (e) => e.studentId === student.id,
            );
            const accepted = c.invitations.some(
              (i) => i.studentId === student.id && i.status === "accepted",
            );
            const application = c.applications.find(
              (a) => a.studentId === student.id,
            );
            return {
              ...student,
              evidence,
              contact:
                accepted || application?.shareContact ? contact : undefined,
              match: opportunity
                ? matchCandidate(student, evidence, opportunity)
                : null,
              shortlisted: c.shortlists.includes(student.id),
            };
          })
      : [];
  // Withdrawn discoverability also removes evidence/contact from employer projections.
  return structuredClone({
    role,
    company,
    opportunities,
    candidates,
    applications: c.applications.map((a) => ({
      ...a,
      studentName: c.students.find((s) => s.id === a.studentId)?.name,
      opportunity: c.opportunities.find((o) => o.id === a.opportunityId),
    })),
    invitations: c.invitations,
    shortlists: c.shortlists.filter((id) =>
      candidates.some((s) => s.id === id),
    ),
  });
}

export function careerAction(c, role, action, b = {}) {
  if (!roles.includes(role)) reject(403, "Vai demo không hợp lệ.");
  const student = () => item(c.students, c.studentId);
  const opportunity = () => item(c.opportunities, b.opportunityId || b.id);
  if (action === "reset") {
    permit(role, "reviewer");
    return seedCareer();
  }
  if (action === "profile") {
    permit(role, "student");
    const changes = {
      headline: str(b.headline, "Giới thiệu ngắn", 200),
      about: str(b.about || "", "Giới thiệu", 1000, true),
      location: str(b.location, "Địa điểm", 100),
      types: list(b.types, "Loại cơ hội"),
      tags: list(b.tags, "Lĩnh vực", true),
      available: str(b.available, "Ngày có thể bắt đầu", 10),
      contact: str(b.contact, "Email", 254),
      visible: b.visible === true,
    };
    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(changes.available) ||
      !Number.isFinite(Date.parse(changes.available))
    )
      reject(400, "Ngày bắt đầu không hợp lệ.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(changes.contact))
      reject(400, "Email không hợp lệ.");
    Object.assign(student(), changes);
  } else if (action === "evidence") {
    permit(role, "student");
    const title = str(b.title, "Tên cuộc thi", 200);
    const numeric = (value, label) => {
      if (value === "" || value === null || value === undefined) return null;
      const n = Number(value);
      if (!Number.isInteger(n) || n < 1 || n > 1000000)
        reject(400, label + " phải là số nguyên dương.");
      return n;
    };
    const data = {
      title,
      activityId:
        c.evidence.find(
          (e) =>
            e.studentId === c.studentId &&
            e.title.normalize("NFC").toLowerCase() ===
              title.normalize("NFC").toLowerCase(),
        )?.activityId || title.normalize("NFC").toLowerCase(),
      activityDate: str(b.activityDate, "Ngày ghi nhận", 10),
      participation: b.participation || "completed",
      field: str(b.field, "Lĩnh vực cuộc thi", 100),
      rank: numeric(b.rank, "Top / thứ hạng"),
      totalTeams: numeric(b.totalTeams, "Tổng số đội / thí sinh"),
      rankingUnit: b.rankingUnit || "đội",
      award: str(b.award || "", "Giải thưởng / vòng thi", 200, true),
      url: b.url ? url(b.url) : "",
      updatedAt: now(),
    };
    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(data.activityDate) ||
      !Number.isFinite(Date.parse(data.activityDate))
    )
      reject(400, "Ngày ghi nhận không hợp lệ.");
    if (!["ongoing", "completed", "stopped"].includes(data.participation))
      reject(400, "Trạng thái tham gia không hợp lệ.");
    if (!["đội", "thí sinh"].includes(data.rankingUnit))
      reject(400, "Đơn vị xếp hạng không hợp lệ.");
    if (data.rank && data.totalTeams && data.rank > data.totalTeams)
      reject(400, "Thứ hạng không thể lớn hơn tổng số tham gia.");
    if (b.submit === true && !data.url)
      reject(
        400,
        "Cần link bảng kết quả hoặc giấy chứng nhận để gửi xác nhận.",
      );
    if (b.id) {
      const e = item(c.evidence, b.id);
      if (e.studentId !== c.studentId)
        reject(403, "Không phải hồ sơ cuộc thi của bạn.");
      const changed = resultKeys.some((key) => e[key] !== data[key]);
      Object.assign(e, data);
      if (changed) e.status = b.submit === true ? "pending" : "draft";
      else if (b.submit === true && ["draft", "changes"].includes(e.status))
        e.status = "pending";
    } else
      c.evidence.push({
        ...data,
        id: uid(),
        studentId: c.studentId,
        status: b.submit === true ? "pending" : "draft",
        source: "Sinh viên khai báo cuộc thi",
        role: "",
        contribution: "",
        initiative: "",
        outcome: "",
        learning: "",
        feedback: "",
        createdAt: now(),
        reviews: [],
      });
  } else if (action === "self-assessment") {
    permit(role, "student");
    const e = item(c.evidence, b.id);
    if (e.studentId !== c.studentId) reject(403, "Không phải hồ sơ của bạn.");
    const changes = Object.fromEntries(
      ["role", "contribution", "initiative", "outcome", "learning"].map(
        (key) => [key, str(b[key] || "", "Tự nhận xét", 2000, true)],
      ),
    );
    Object.assign(e, changes, { selfUpdatedAt: now() });
    // Reflection is self-declared: never create a review or change result approval.
  } else if (action === "submit-evidence") {
    permit(role, "student");
    const e = item(c.evidence, b.id);
    if (e.studentId !== c.studentId)
      reject(403, "Không phải hồ sơ cuộc thi của bạn.");
    if (!["draft", "changes"].includes(e.status))
      reject(409, "Kết quả không ở trạng thái có thể gửi xác nhận.");
    if (!e.url)
      reject(400, "Bổ sung link bảng kết quả hoặc giấy chứng nhận trước.");
    e.status = "pending";
    e.updatedAt = now();
  } else if (action === "review-evidence") {
    permit(role, "reviewer");
    const e = item(c.evidence, b.id);
    if (e.status !== "pending")
      reject(409, "Chỉ duyệt kết quả đang chờ xác nhận.");
    if (!e.url)
      reject(400, "Chưa có minh chứng tham gia hoặc kết quả cuộc thi.");
    if (!["verified", "changes"].includes(b.status))
      reject(400, "Trạng thái không hợp lệ.");
    const review = {
      status: b.status,
      scope:
        "Chỉ đối chiếu việc tham gia và kết quả: " +
        e.title +
        " · " +
        resultLabel(e) +
        ". Không xác nhận tự nhận xét hoặc năng lực kỹ thuật.",
      note: str(b.note, "Ghi chú đối chiếu", 1000),
      snapshot: resultSnapshot(e),
      reviewer: "Hustly reviewer · demo",
      at: now(),
    };
    e.reviews.push(review);
    e.status = b.status;
  } else if (action === "company") {
    permit(role, "employer");
    const changes = {
      name: str(b.name, "Tên doanh nghiệp", 150),
      industry: str(b.industry, "Lĩnh vực", 150),
      website: url(b.website),
      representative: str(b.representative, "Đại diện", 150),
      about: str(b.about, "Giới thiệu", 1500),
    };
    Object.assign(c.company, changes, {
      status: "pending",
      reviewNote: "Thông tin mới đang chờ Hustly duyệt lại.",
      reviewedAt: null,
    });
  } else if (action === "review-company") {
    permit(role, "reviewer");
    if (c.company.status !== "pending")
      reject(409, "Doanh nghiệp chưa gửi yêu cầu mới.");
    if (!["linked", "rejected"].includes(b.status))
      reject(400, "Trạng thái không hợp lệ.");
    Object.assign(c.company, {
      status: b.status,
      reviewNote: str(b.note, "Ghi chú duyệt", 1000),
      reviewedAt: now(),
    });
  } else if (action === "opportunity") {
    permit(role, "employer");
    if (!["draft", "open", "closed"].includes(b.status))
      reject(400, "Trạng thái cơ hội không hợp lệ.");
    if (b.status === "open") linked(c);
    const data = {
      title: str(b.title, "Tiêu đề", 200),
      type: str(b.type, "Loại cơ hội", 50),
      location: str(b.location, "Địa điểm", 100),
      tags: list(b.tags, "Tiêu chí lĩnh vực", true),
      description: str(b.description, "Mô tả"),
      requirements: str(b.requirements, "Tiêu chí ban đầu"),
      nextStep: str(b.nextStep, "Bước đánh giá tiếp theo"),
      deadline: str(b.deadline, "Hạn nhận hồ sơ", 10),
      status: b.status,
    };
    if (!["Internship", "Job", "Mentorship", "Scholarship"].includes(data.type))
      reject(400, "Loại cơ hội không hợp lệ.");
    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(data.deadline) ||
      !Number.isFinite(Date.parse(data.deadline))
    )
      reject(400, "Hạn nhận hồ sơ không hợp lệ.");
    if (b.id) Object.assign(item(c.opportunities, b.id), data);
    else
      c.opportunities.unshift({
        ...data,
        id: uid(),
        companyId: c.company.id,
        createdAt: now(),
      });
  } else if (action === "save") {
    permit(role, "student");
    opportunity();
    c.saved = c.saved.includes(b.id)
      ? c.saved.filter((id) => id !== b.id)
      : [...c.saved, b.id];
  } else if (action === "apply") {
    permit(role, "student");
    linked(c);
    const o = opportunity();
    if (!isOpen(o)) reject(409, "Cơ hội đã đóng hoặc hết hạn.");
    if (
      c.invitations.some(
        (i) =>
          i.studentId === c.studentId &&
          i.opportunityId === o.id &&
          ["invited", "accepted"].includes(i.status),
      )
    )
      reject(
        409,
        "Bạn đã có lời mời cho cơ hội này. Xem mục Đơn & lời mời để tiếp tục.",
      );
    if (
      c.applications.some(
        (a) => a.opportunityId === o.id && a.studentId === c.studentId,
      )
    )
      reject(409, "Bạn đã gửi đơn cho cơ hội này.");
    if (b.consent !== true)
      reject(400, "Cần đồng ý chia sẻ hồ sơ cho đơn này.");
    c.applications.push({
      id: uid(),
      opportunityId: o.id,
      studentId: c.studentId,
      message: str(b.message, "Lời giới thiệu", 1000),
      shareContact: b.shareContact === true,
      status: "applied",
      createdAt: now(),
    });
  } else if (action === "shortlist") {
    permit(role, "employer");
    linked(c);
    const s = item(c.students, b.studentId);
    if (!s.visible) reject(403, "Hồ sơ không cho phép tìm kiếm.");
    c.shortlists = c.shortlists.includes(s.id)
      ? c.shortlists.filter((id) => id !== s.id)
      : [...c.shortlists, s.id];
  } else if (action === "invite") {
    permit(role, "employer");
    linked(c);
    const o = opportunity();
    const s = item(c.students, b.studentId);
    if (!isOpen(o)) reject(409, "Cơ hội đã đóng hoặc hết hạn.");
    if (
      !s.visible &&
      !c.applications.some(
        (a) => a.studentId === s.id && a.opportunityId === o.id,
      )
    )
      reject(403, "Hồ sơ không cho phép liên hệ.");
    if (
      c.invitations.some(
        (i) => i.studentId === s.id && i.opportunityId === o.id,
      )
    )
      reject(409, "Đã có lời mời cho ứng viên và cơ hội này.");
    const invitation = {
      id: uid(),
      opportunityId: o.id,
      studentId: s.id,
      status: "invited",
      message: str(b.message, "Nội dung lời mời", 1500),
      createdAt: now(),
    };
    c.invitations.push(invitation);
    c.applications
      .filter((a) => a.studentId === s.id && a.opportunityId === o.id)
      .forEach((a) => (a.status = "invited"));
  } else if (action === "respond") {
    permit(role, "student");
    const invitation = item(c.invitations, b.id);
    if (invitation.studentId !== c.studentId)
      reject(403, "Không phải lời mời của bạn.");
    if (invitation.status !== "invited")
      reject(409, "Lời mời đã được phản hồi.");
    if (!["accepted", "declined"].includes(b.status))
      reject(400, "Phản hồi không hợp lệ.");
    if (b.status === "accepted" && b.consent !== true)
      reject(400, "Cần đồng ý chia sẻ email khi nhận lời.");
    invitation.status = b.status;
    invitation.respondedAt = now();
    c.applications
      .filter(
        (a) =>
          a.studentId === c.studentId &&
          a.opportunityId === invitation.opportunityId,
      )
      .forEach((a) => (a.status = b.status));
  } else if (action === "application-status") {
    permit(role, "employer");
    linked(c);
    const a = item(c.applications, b.id);
    if (
      !["reviewing", "rejected"].includes(b.status) ||
      !["applied", "reviewing"].includes(a.status)
    )
      reject(
        409,
        "Không thể đổi trạng thái này. Dùng lời mời để chuyển technical review.",
      );
    a.status = b.status;
  } else reject(404, "Thao tác không tồn tại.");
  return c;
}
