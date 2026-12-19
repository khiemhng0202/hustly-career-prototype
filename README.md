# Hustly Career — From Competition to Career

Prototype mở rộng **trực tiếp trên bản clone Hustly**, phiên bản 0.3. Doanh nghiệp xem **cuộc thi đã tham gia, thứ hạng/Top và giải thưởng** để sàng lọc ban đầu. Technical review vẫn do doanh nghiệp thực hiện tiếp, trước quyết định tuyển dụng.

**Phần được xác nhận:** việc tham gia và kết quả cuộc thi, dựa trên bảng kết quả hoặc giấy chứng nhận. **Phần tự nhận xét:** vai trò, đóng góp, sự chủ động và điều học được; không cần minh chứng, không qua duyệt và không được gắn nhãn đã xác nhận.

## Mở prototype

[Prototype online](https://hustly-career-prototype-2026.nht1106-6452.chatgpt.site/#/career?role=student). Bản online dùng hash route `/#/career` để mở và tải lại được trên host static. Bản local giữ `/career`.

Logo, Inter, header, màu nền tối, màu hồng, nút và modal của clone được giữ. Career được thiết kế lại theo hướng ưu tiên dữ liệu cuộc thi, dùng [Unslop](https://github.com/heydamir/unslop) và [UI UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill). [Quyết định thiết kế và ghi công](docs/DESIGN-SYSTEM.md).

## Chạy source

Yêu cầu Node.js 20.19+ hoặc 22.12+.

```powershell
npm ci
npm run dev
```

Mở **http://127.0.0.1:3000/career**. Dùng hộp **Đang xem với vai** để chọn Sinh viên / Doanh nghiệp liên kết / Quản trị Hustly. Không cần đăng ký tài khoản thật; đây là chuyển vai demo.

## Luồng thử nhanh

1. Sinh viên → **Cuộc thi & thành tích**: xem cuộc thi Campus Green Challenge 2026 của Minh Anh, Top 8 / 64 đội.
2. **Chỉnh tự nhận xét**: viết phần đóng góp/bài học và lưu trực tiếp, không gửi duyệt.
3. Quản trị → **Xác nhận kết quả** → **Đối chiếu kết quả**: đọc bảng kết quả mẫu, ghi chú và xác nhận Top/giải thưởng.
4. Doanh nghiệp → **Khám phá ứng viên**: tìm theo cuộc thi, lọc thứ hạng hoặc kết quả đã xác nhận; xem hồ sơ, lưu và mời technical review.
5. Sinh viên → **Đơn & lời mời**: đồng ý chia sẻ email và nhận lời. Kết thúc ở bước technical review của doanh nghiệp, **chưa phải đã được tuyển**.

## Tính năng AI

**Giải thích liên quan · AI** là tính năng AI chính. Khi doanh nghiệp liên kết xem ứng viên cho cơ hội trong **Cơ hội đang xem**, AI giải thích bằng tiếng Việt vì sao lịch sử cuộc thi liên quan hoặc chưa liên quan, mỗi ý dẫn bản ghi cuộc thi có thật. Không chấm điểm, không phần trăm phù hợp, không kết luận năng lực. Thiếu `ANTHROPIC_API_KEY` thì tự chuyển sang giải thích theo quy tắc tất định; bản công khai dùng giải thích tạo sẵn hoặc quy tắc và không chứa khóa. Chi tiết, rào chắn và cách chạy với khóa ở [Giải thích liên quan bằng AI](docs/AI-MATCH-EXPLANATION.md).

## Tài liệu

- [Hướng dẫn ba vai](docs/USER-GUIDE.md)
- [Phạm vi kỹ thuật và dữ liệu](docs/CAREER-IMPLEMENTATION.md)
- [Giải thích liên quan bằng AI](docs/AI-MATCH-EXPLANATION.md)
- [Video thao tác và cách tạo lại](docs/VIDEO-DEMO.md)
- [Thiết kế v0.3 và nguồn skill](docs/DESIGN-SYSTEM.md)
- [Bản clone ban đầu](docs/CLONE-README.md), [phạm vi khảo sát](docs/COVERAGE.md)

## Hai chế độ dữ liệu

| Chế độ            | Lệnh                                        | Lưu trữ                                                       |
| ----------------- | ------------------------------------------- | ------------------------------------------------------------- |
| Local development | `npm run dev`                               | Express + JSON tại `.local/data.json`; đầy đủ clone và Career |
| Local production  | `npm run build`, rồi `npm start`            | Backend local + giao diện production                          |
| Static prototype  | `npm run build:demo`, rồi `npm run preview` | Career lưu riêng trên localStorage của mỗi trình duyệt        |

Bản static hỗ trợ toàn bộ Career và xem nội dung clone. Các thao tác ghi ở chức năng clone cũ cần Express local; UI có thông báo giới hạn. Sau `build:demo`, muốn dùng backend qua `npm start` thì chạy lại `npm run build`.

**Bản online không đồng bộ giữa người xem/thiết bị.** Mỗi người tự chuyển ba vai trên cùng trình duyệt để thử luồng. Dữ liệu và doanh nghiệp Career đều hư cấu. Không nhập thông tin cá nhân thật. `X-Demo-Role` và chuyển vai không phải hệ thống xác thực production.

## Dữ liệu từ phiên bản trước

Phiên bản 0.3 giữ phần sinh viên đã tự nhận xét nhưng bỏ hiệu lực của những xác nhận cũ về đóng góp. Không tự biến chúng thành xác nhận kết quả thi. Nếu hồ sơ chưa có Top/giải thưởng, bổ sung thông tin và nguồn tương ứng.

Muốn xem bộ dữ liệu mẫu mới: **Quản trị Hustly → Hướng dẫn demo → Khôi phục dữ liệu Career mẫu**. Chỉ Career được khôi phục, không reset cuộc thi/dự án local của clone. Không cần chạy `npm run reset` để làm lại demo.

## Kiểm tra

```powershell
npm test
npm run build
npm run check:ui
npm run build:demo
npm run check:demo
```

Kiểm tra UI dùng Chromium. Nếu chưa có: `npx playwright install chromium`. Có thể đặt `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` tới Chromium sẵn có.

Các kiểm tra bao gồm: phạm vi xác nhận kết quả, tự nhận xét không tạo xác nhận, sửa thứ hạng cần duyệt lại, migration dữ liệu cũ, quyền hiển thị/liên hệ trong demo, lọc Top, ứng tuyển, liên kết doanh nghiệp và chuyển technical review.

## Video nội bộ

```powershell
npm run build:demo
npm run video:record
```

File gốc ở `deliverables/hustly-career-walkthrough.webm`; MP4 bàn giao ở cùng thư mục. Video ghi tương tác thật với chú thích tiếng Việt, không có thuyết minh âm thanh; **không phải video cuối nộp BGK**. Phiên ghi dùng sandbox riêng, không sửa dữ liệu đang dùng. Không build/sửa UI trong lúc ghi.

## Repo và triển khai

Source gồm lockfile và `.gitignore`; không đưa `.local`, `.env`, `node_modules`, file upload cá nhân hoặc output video vào Git. Gói bàn giao có source ZIP và Git bundle để clone offline.

Nếu có repo GitHub rỗng và quyền ghi, thêm/thay remote sau khi kiểm tra `git remote -v`, rồi `git push -u origin HEAD:main`. Bắt đầu từ source ZIP thì cần `git init`, `git add .` và `git commit` trước.

Đây là bản tái dựng UI độc lập, không phải source/backend gốc của Hustly. Không khẳng định quyền sở hữu hoặc cấp phép lại thương hiệu, ảnh và font kế thừa trong `public/assets`. Trước khi vận hành thật cần xác thực, phân quyền server và lưu trữ nhiều người dùng; prototype hiện chỉ dành cho dữ liệu minh họa.
