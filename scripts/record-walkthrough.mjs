// Records real interactions with the built prototype in an isolated sandbox.
// This is an internal walkthrough, not the final competition pitch video.
import { expect } from "@playwright/test";
import { mkdir, writeFile } from "node:fs/promises";
import { startHarness } from "./browser-harness.mjs";

const harness = await startHarness({ staticMode: true });
await mkdir("deliverables", { recursive: true });
const context = await harness.browser.newContext({
  viewport: { width: 1440, height: 1000 },
  recordVideo: {
    dir: ".local/recordings",
    size: { width: 1440, height: 1000 },
  },
  reducedMotion: "reduce",
});
await context.addInitScript(() => {
  window.addEventListener("DOMContentLoaded", () => {
    const style = document.createElement("style");
    style.textContent = `html{scroll-padding-bottom:140px!important}body{padding-bottom:120px!important}.modal-backdrop{padding-bottom:125px!important}.dialog{max-height:calc(100vh - 180px)!important}#walkthrough-note{position:fixed;bottom:0;left:0;right:0;z-index:2147483646;background:#111b2bf5;border-top:2px solid #ff9496;color:#fff;padding:16px 40px 20px;min-height:100px;font:20px/1.5 Inter,Arial,sans-serif;pointer-events:none;box-shadow:0 -10px 40px #0006}#walkthrough-note small{display:block;color:#ffb3b5;font-size:14px;font-weight:700;letter-spacing:.08em;margin-bottom:5px}#walkthrough-cursor{position:fixed;z-index:2147483647;left:0;top:0;width:17px;height:17px;border:2px solid #fff;border-radius:50%;background:#ff9496b0;pointer-events:none;box-shadow:0 0 0 5px #ff949633;transform:translate(-50%,-50%)}`;
    document.head.append(style);
    const note = document.createElement("aside");
    note.id = "walkthrough-note";
    const title = document.createElement("small");
    title.textContent = "HƯỚNG DẪN NỘI BỘ · THAO TÁC TRÊN WEB THẬT";
    const text = document.createElement("div");
    text.id = "walkthrough-caption";
    text.textContent =
      "Hustly Career · Từ trải nghiệm cuộc thi đến bước sàng lọc ban đầu.";
    note.append(title, text);
    document.body.append(note);
    const cursor = document.createElement("div");
    cursor.id = "walkthrough-cursor";
    document.body.append(cursor);
    document.addEventListener("pointermove", (e) => {
      cursor.style.left = e.clientX + "px";
      cursor.style.top = e.clientY + "px";
    });
    document.addEventListener(
      "pointerdown",
      () => (cursor.style.background = "#fff"),
    );
    document.addEventListener(
      "pointerup",
      () => (cursor.style.background = "#ff9496b0"),
    );
  });
});
const page = await context.newPage();
const video = page.video();
const started = Date.now(),
  chapters = [];
const pause = (seconds) => page.waitForTimeout(seconds * 1000);
const caption = async (text, hold = 3) => {
  chapters.push({ seconds: Math.round((Date.now() - started) / 1000), text });
  await page
    .locator("#walkthrough-caption")
    .evaluate((element, text) => (element.textContent = text), text);
  await pause(hold);
};
const click = async (locator) => {
  await locator.scrollIntoViewIfNeeded();
  const box = await locator.boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, {
    steps: 16,
  });
  await pause(0.3);
  await locator.click();
  await pause(0.6);
};
const fill = async (label, value) => {
  const input = page.getByLabel(label, { exact: true });
  await click(input);
  await input.fill(value);
  await pause(0.8);
};
const button = (name) => page.getByRole("button", { name, exact: true });
const switchRole = async (value) => {
  await page.evaluate(() => window.scrollTo({ top: 0 }));
  await click(page.getByRole("combobox", { name: "Chuyển vai demo" }));
  await page
    .getByRole("combobox", { name: "Chuyển vai demo" })
    .selectOption(value);
  await expect(page.locator(".career-loading")).toHaveCount(0);
  await pause(1);
};
try {
  await page.goto(harness.baseURL, { waitUntil: "networkidle" });
  await caption(
    "Career được mở rộng trên bản clone Hustly: giữ header, font, nút và cách điều hướng quen thuộc.",
    5,
  );
  await click(page.getByRole("link", { name: "Khám phá Career", exact: true }));
  await expect(
    page.getByRole("heading", { name: "Tổng quan", exact: true }),
  ).toBeVisible();
  await caption(
    "Hồ sơ dùng lịch sử cuộc thi và kết quả để sàng lọc ban đầu. Technical review vẫn do doanh nghiệp thực hiện tiếp.",
    6,
  );
  await click(button("Cuộc thi & thành tích"));
  await caption(
    "Mỗi bản ghi cho biết cuộc thi nào, Top bao nhiêu, giải gì và xếp hạng theo đội hay cá nhân.",
    6,
  );
  await click(button("Xem kết quả & nguồn"));
  await caption(
    "Minh chứng chỉ dùng để đối chiếu việc tham gia và kết quả: bảng kết quả hoặc giấy chứng nhận. Không chứng nhận đóng góp cá nhân.",
    6,
  );
  await click(button("Close dialog"));
  await click(button("Chỉnh tự nhận xét"));
  await caption(
    "Vai trò, đóng góp, sự chủ động và bài học là TỰ NHẬN XÉT của sinh viên. Không cần tải minh chứng hoặc gửi duyệt phần này.",
    7,
  );
  await fill(
    "Bạn tự nhận xét đã đóng góp gì?",
    "Mình tự nhận xét đã xây giao diện và hỗ trợ buổi demo. Đây là mô tả của mình, không phải nội dung đã được xác nhận.",
  );
  await click(button("Lưu tự nhận xét"));
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await click(button("Thêm cuộc thi"));
  await caption(
    "Thêm cuộc thi bằng các trường cụ thể: tên, ngày, lĩnh vực, thứ hạng và tổng số đội hoặc thí sinh.",
    5,
  );
  await fill("Tên cuộc thi", "Student Product Sprint 2026");
  await fill("Top / thứ hạng", "3");
  await fill("Tổng số đội / thí sinh", "20");
  await fill("Giải thưởng / vòng thi", "Vòng chung kết · dữ liệu minh họa");
  await click(page.getByRole("checkbox"));
  await caption(
    "Bạn có thể lưu kết quả tự khai trước. Muốn xin xác nhận thì bổ sung link nguồn và bật Gửi Hustly đối chiếu.",
    6,
  );
  await click(button("Lưu kết quả"));
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await switchRole("reviewer");
  await caption(
    "Quản trị Hustly chỉ đối chiếu KẾT QUẢ CUỘC THI. Phần tự nhận xét không xuất hiện trong biểu mẫu duyệt.",
    6,
  );
  await click(button("Đối chiếu kết quả").first());
  await fill(
    "Ghi chú đối chiếu",
    "Bảng kết quả minh họa ghi Minh Anh / đội EcoCampus đạt Top 8 trong 64 đội. Chỉ xác nhận việc tham gia và kết quả.",
  );
  await caption(
    "Phạm vi xác nhận được giới hạn ở tên cuộc thi và kết quả đã khai; người duyệt ghi nguồn hoặc yêu cầu bổ sung.",
    5,
  );
  await click(button("Lưu xác nhận kết quả"));
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await switchRole("employer");
  await click(button("Khám phá ứng viên"));
  await caption(
    "Doanh nghiệp xem bảng ứng viên: tên cuộc thi, thứ hạng và kết quả đã xác nhận. Không có điểm kỹ năng hoặc điểm năng nổ.",
    6,
  );
  await page.getByRole("combobox", { name: "Lọc thứ hạng" }).selectOption("3");
  await caption(
    "Bộ lọc Top 3 hiển thị người có kết quả từ Top 3 trở lên. Mỗi kết quả vẫn giữ tên cuộc thi và đơn vị xếp hạng.",
    5,
  );
  await page.getByRole("combobox", { name: "Lọc thứ hạng" }).selectOption("");
  const candidate = page.locator(".career-candidate-row").filter({
    has: page.getByRole("heading", { name: "Minh Anh", exact: true }),
  });
  await click(
    candidate.getByRole("button", { name: "Xem hồ sơ", exact: true }),
  );
  await caption(
    "Mở hồ sơ để đọc thành tích và nguồn xác nhận. Tự nhận xét nằm ở phần riêng, có nhãn chưa kiểm chứng.",
    6,
  );
  await click(
    page
      .getByText("Tự nhận xét của sinh viên · chưa kiểm chứng", { exact: true })
      .first(),
  );
  await pause(5);
  await click(button("Close dialog"));
  await click(
    candidate.getByRole("button", { name: "Shortlist Minh Anh", exact: true }),
  );
  await click(
    candidate.getByRole("button", {
      name: "Mời technical review",
      exact: true,
    }),
  );
  await caption(
    "Sau vòng hồ sơ, doanh nghiệp có thể lưu ứng viên và gửi lời mời technical review. Đây chưa phải thư nhận việc.",
    6,
  );
  await click(button("Gửi lời mời trong web"));
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await switchRole("student");
  await click(button("Đơn & lời mời"));
  await click(button("Xem & phản hồi"));
  await caption(
    "Sinh viên chọn đồng ý hoặc từ chối. Chỉ khi cho phép, email mới được chia sẻ để trao đổi bước tiếp theo.",
    6,
  );
  await click(page.getByRole("checkbox"));
  await click(button("Đồng ý & chuyển bước"));
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await caption(
    "Kết thúc: chuyển sang technical review của doanh nghiệp. Kết quả cuộc thi chỉ hỗ trợ sơ tuyển; năng lực vẫn cần được đánh giá tiếp.",
    8,
  );
  await page.screenshot({ path: "deliverables/walkthrough-final.png" });
  console.log(
    "Walkthrough recorded: " +
      Math.round((Date.now() - started) / 1000) +
      " seconds.",
  );
} finally {
  await context.close();
  await video.saveAs("deliverables/hustly-career-walkthrough.webm");
  await writeFile(
    "deliverables/walkthrough-chapters.json",
    JSON.stringify(chapters, null, 2),
  );
  await harness.close();
}
