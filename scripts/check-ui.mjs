import { expect } from "@playwright/test";
import { mkdir } from "node:fs/promises";
import { startHarness } from "./browser-harness.mjs";

const staticMode = process.argv.includes("--static");
const harness = await startHarness({ staticMode });
const context = await harness.browser.newContext({
  viewport: { width: 1440, height: 1000 },
});
const page = await context.newPage();
const errors = [];
page.on("pageerror", (error) => errors.push(error.message));
const view = async (role, tab) => {
  await page.goto(
    `${harness.baseURL}${staticMode ? "/#" : ""}/career?role=${role}${tab ? `&tab=${tab}` : ""}`,
  );
  await expect(
    page.getByRole("combobox", { name: "Chuyển vai demo" }),
  ).toHaveValue(role);
  await expect(page.locator(".career-loading")).toHaveCount(0);
  await expect(
    page
      .locator(
        ".career-card,.career-profile-header,.career-job-grid,.career-talent-table,.career-guide",
      )
      .first(),
  ).toBeVisible();
};
try {
  await mkdir(".local/qa", { recursive: true });
  await view("student", "profile");
  await page.getByRole("button", { name: "Chỉnh hồ sơ", exact: true }).click();
  await page
    .getByLabel("Giới thiệu ngắn")
    .fill("Sinh viên chủ động đóng góp trong dự án web");
  await page.getByRole("button", { name: "Lưu thay đổi", exact: true }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(
    page.getByText("Sinh viên chủ động đóng góp trong dự án web", {
      exact: true,
    }),
  ).toBeVisible();
  await view("reviewer", "reviews");
  await page
    .getByRole("button", { name: "Đối chiếu kết quả", exact: true })
    .click();
  await expect(
    page.getByText("Phạm vi xác nhận", { exact: true }),
  ).toBeVisible();
  await expect(page.getByLabel("Bạn đã kiểm tra nội dung gì?")).toHaveCount(0);
  await page
    .getByLabel("Ghi chú đối chiếu")
    .fill(
      "Đã đối chiếu Top 8 / 64 đội trên bảng kết quả minh họa; không đánh giá tự nhận xét.",
    );
  await page
    .getByRole("button", { name: "Lưu xác nhận kết quả", exact: true })
    .click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(
    page.getByText("Không có kết quả đang chờ", { exact: true }),
  ).toBeVisible();
  await view("student", "profile");
  await page
    .getByRole("button", { name: "Chỉnh tự nhận xét", exact: true })
    .click();
  await expect(page.getByRole("dialog").getByRole("checkbox")).toHaveCount(0);
  await page
    .getByLabel("Bạn tự nhận xét đã đóng góp gì?", { exact: true })
    .fill(
      "Đây là tự nhận xét của mình, không có chứng nhận cho phần đóng góp này.",
    );
  await page
    .getByRole("button", { name: "Lưu tự nhận xét", exact: true })
    .click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(
    page.getByText("Đã xác nhận kết quả", { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByText(
      "Đây là tự nhận xét của mình, không có chứng nhận cho phần đóng góp này.",
      { exact: true },
    ),
  ).toBeVisible();
  await view("employer", "talent");
  await page.getByRole("combobox", { name: "Lọc thứ hạng" }).selectOption("3");
  await expect(page.locator(".career-candidate-row")).toHaveCount(1);
  await expect(
    page.getByRole("heading", { name: "Khánh Linh", exact: true }),
  ).toBeVisible();
  await page.getByRole("combobox", { name: "Lọc thứ hạng" }).selectOption("");
  const card = page.locator(".career-candidate-row").filter({
    has: page.getByRole("heading", { name: "Minh Anh", exact: true }),
  });
  await expect(
    card.getByText("1 kết quả đã xác nhận", { exact: true }),
  ).toBeVisible();
  await card.getByRole("button", { name: "Xem hồ sơ", exact: true }).click();
  await expect(
    page.getByText("Chưa được sinh viên đồng ý chia sẻ", { exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Close dialog" }).click();
  // AI match explanation: panel renders, cites a real competition, shows the disclaimer.
  await card.getByRole("button", { name: /Vì sao liên quan/ }).click();
  const aiPanel = page.locator(".career-ai-panel");
  await expect(aiPanel).toBeVisible();
  await expect(
    aiPanel.getByRole("heading", { name: /Giải thích liên quan/ }),
  ).toBeVisible();
  await expect(aiPanel.locator(".career-ai-disclaimer")).toHaveText(
    /Không phải đánh giá năng lực/,
  );
  await expect(
    aiPanel.locator(".career-ai-chip", {
      hasText: "Campus Green Challenge 2026",
    }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Close dialog" }).click();
  await card.getByRole("button", { name: "Shortlist Minh Anh" }).click();
  await expect(
    card.getByRole("button", { name: "Shortlist Minh Anh" }),
  ).toHaveAttribute("aria-pressed", "true");
  await card
    .getByRole("button", { name: "Mời technical review", exact: true })
    .click();
  await page.getByRole("button", { name: "Gửi lời mời trong web" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await view("student", "overview");
  await page
    .getByRole("button", { name: "Đơn & lời mời", exact: true })
    .click();
  await page.getByRole("button", { name: "Xem & phản hồi" }).click();
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Đồng ý & chuyển bước" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(
    page.getByText("Đã đồng ý · chuyển technical review", { exact: true }),
  ).toBeVisible();
  await page.reload();
  await expect(
    page.getByText("Đã đồng ý · chuyển technical review", { exact: true }),
  ).toBeVisible();
  await view("student", "opportunities");
  await page
    .locator(".career-job-card")
    .filter({
      has: page.getByRole("heading", {
        name: "Product Design Mentorship",
        exact: true,
      }),
    })
    .getByRole("button", { name: "Xem cơ hội", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Gửi hồ sơ ban đầu", exact: true })
    .click();
  await page
    .getByLabel("Bạn muốn giới thiệu điều gì từ trải nghiệm của mình?")
    .fill(
      "Mình đã làm phần giao diện và muốn tiếp tục học trong môi trường thực tế.",
    );
  await page.getByRole("checkbox").first().check();
  await page
    .getByRole("button", { name: "Gửi hồ sơ ban đầu", exact: true })
    .click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await view("employer", "company");
  await page
    .getByRole("button", { name: "Chỉnh hồ sơ / gửi yêu cầu liên kết" })
    .click();
  await page
    .getByLabel("Tên doanh nghiệp")
    .fill("NextStep Studio · Demo Partner");
  await page
    .getByRole("button", { name: "Gửi Hustly xét duyệt liên kết" })
    .click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.getByText("Chờ duyệt", { exact: true })).toBeVisible();
  await view("reviewer", "partners");
  await page
    .getByRole("button", { name: "Xét duyệt yêu cầu liên kết" })
    .click();
  await page
    .getByLabel("Lý do / phạm vi đã kiểm tra")
    .fill("Đã xem hồ sơ công ty mẫu, duyệt trong prototype.");
  await page.getByRole("button", { name: "Lưu kết quả liên kết" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(
    page.getByText("Đã liên kết · demo", { exact: true }),
  ).toBeVisible();
  await view("employer", "jobs");
  await page.getByRole("button", { name: "Tạo cơ hội", exact: true }).click();
  await page.getByLabel("Tên cơ hội").fill("Product Intern · UI test");
  await page
    .getByLabel("Mô tả cơ hội", { exact: true })
    .fill("Thử tạo cơ hội từ giao diện thật.");
  await page
    .getByLabel("Tiêu chí sàng lọc ban đầu", { exact: true })
    .fill("Có đóng góp cụ thể và sẵn sàng học hỏi.");
  await page.getByLabel("Trạng thái", { exact: true }).selectOption("open");
  await page.getByRole("button", { name: "Lưu cơ hội", exact: true }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(
    page.getByRole("heading", {
      name: "Product Intern · UI test",
      exact: true,
    }),
  ).toBeVisible();
  await view("student", "overview");
  await page.screenshot({
    path: `.local/qa/${staticMode ? "static" : "local"}-desktop.png`,
    fullPage: true,
  });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Tổng quan", exact: true }),
  ).toBeVisible();
  const width = await page.evaluate(() => ({
    scroll: document.documentElement.scrollWidth,
    client: document.documentElement.clientWidth,
  }));
  if (width.scroll > width.client + 2)
    throw new Error(`Mobile horizontal overflow: ${JSON.stringify(width)}`);
  await page.screenshot({
    path: `.local/qa/${staticMode ? "static" : "local"}-mobile.png`,
    fullPage: true,
  });
  await view("employer", "talent");
  const tableWidth = await page.evaluate(() => [
    document.documentElement.scrollWidth,
    document.documentElement.clientWidth,
  ]);
  if (tableWidth[0] > tableWidth[1] + 2)
    throw new Error("Employer mobile overflow");
  if (staticMode) {
    // A returning visitor must keep their writing without inheriting an old
    // contribution approval as a competition-result approval.
    await view("student", "profile");
    await page.evaluate(() => {
      const key = "hustly-public-prototype-v1";
      const db = JSON.parse(localStorage.getItem(key));
      db.career.version = 1;
      localStorage.setItem(key, JSON.stringify(db));
    });
    await page.reload();
    await expect(
      page.getByText(
        "Đây là tự nhận xét của mình, không có chứng nhận cho phần đóng góp này.",
        { exact: true },
      ),
    ).toBeVisible();
    await expect(
      page.getByText("Đã xác nhận kết quả", { exact: true }),
    ).toHaveCount(0);
    await expect(
      page.getByText(/Hồ sơ từ bản trước vẫn được giữ/),
    ).toBeVisible();
  }
  if (errors.length) throw new Error(errors.join("\n"));
  console.log(
    `PASS ${staticMode ? "static browser sandbox" : "local Express"}: profile, result-only review, self assessment without re-review, ranking filter, shortlist, technical handoff, reload persistence, application, partnership review, job publishing, desktop/mobile; no page errors.`,
  );
} finally {
  await context.close();
  await harness.close();
}
