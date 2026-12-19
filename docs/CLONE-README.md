# Hustly local lab

Bản dựng độc lập từ giao diện quan sát tại [hustlyspace.com](https://www.hustlyspace.com/) ngày 17/12/2026. Dùng để phát triển và thử ý tưởng tính năng trên máy.

**Đây chưa phải bản sao giống 100%. Không có source, database hoặc backend gốc. API trong dự án được viết lại để mô phỏng các luồng đã quan sát.** Không dùng kết quả kiểm thử ở đây để khẳng định tính năng sẽ tích hợp được vào Hustly thật.

## Chạy

Yêu cầu Node.js 20.19+ hoặc 22.12+; đã kiểm tra bằng Node.js 24.18.

```powershell
npm install
npm run dev
```

Mở **http://127.0.0.1:3000**. Frontend và API dùng chung cổng. Server chỉ lắng nghe `127.0.0.1`.

```powershell
npm run build
npm start
npm test
```

`npm start` phục vụ bản build trong `dist`. Dừng server dev trước khi dùng cùng cổng. Đổi cổng trong PowerShell bằng `$env:PORT='3001'` trước lệnh chạy.

## Những gì có thể thử

- Trang chủ: tìm kiếm, lọc, phân trang, chi tiết cuộc thi, đề xuất cuộc thi.
- Dự án: thanh lọc ngang, Detailed/Compact/Grid, theo dõi, tạo dự án hai bước với gallery và câu hỏi tùy chỉnh, Timeline/Team, bình luận, ứng tuyển và xác nhận hồ sơ; chỉnh sửa dự án local. Dự án do bạn tạo có các điều khiển local cho milestone và duyệt đơn.
- Hoạt động cá nhân: cuộc thi đã tham gia, dự án và đơn ứng tuyển local.
- Hồ sơ: chỉnh thông tin, kỹ năng, lĩnh vực, tribe, ảnh đại diện; chọn dự án có sẵn cho portfolio; cuộc thi portfolio có vai trò, kết quả, thumbnail và tối đa 5 ảnh/link; upload CV hoặc dùng URL.
- HACK@HUSTLY pool: đủ 73 đội đã khảo sát; tìm/lọc/sắp xếp theo đăng ký, trạng thái, quy mô, chỗ trống và các kỹ năng đã ghi nhận; lưu đội; hướng dẫn 6 bước; vòng thi, thông báo, thảo luận và đội của tôi. Đội đã đăng ký không nhận thêm thành viên.
- Bài nộp: biểu mẫu local lưu URL và ghi chú, có thể cập nhật. **Không phải biểu mẫu gốc** vì tài khoản khảo sát chưa hiển thị biểu mẫu nộp bài thật.
- Đăng cuộc thi: thông tin/ngày giờ, ảnh, vòng, giải thưởng, người tổ chức; form builder 3 nhóm với 8 loại câu trả lời, nhân bản/xóa/đổi thứ tự câu hỏi, lựa chọn/template, link đăng ký ngoài, review, nháp tự lưu và thư viện nháp có khôi phục mục vừa xóa.
- Đăng ký cuộc thi, yêu cầu vào đội, báo cáo: lưu trong backend local, không gửi ra Hustly.

Xem [phạm vi và giới hạn](docs/COVERAGE.md) để phân biệt giao diện đã khảo sát với hành vi mô phỏng.

## Dữ liệu

- Dữ liệu ban đầu ở `server/seed.mjs` và `server/survey-data.mjs`: **9 cuộc thi, 2 dự án, 73 đội**, cùng các mục thông báo/thảo luận được chọn. Tên, slogan và chỗ trống của 73 đội được đọc từ UI; chưa sao chép hết thông tin thành viên/kỹ năng của từng đội.
- Sau thao tác ghi đầu tiên, dữ liệu lưu tại `.local/data.json`, được bỏ qua bởi Git. Tải lại trang hoặc khởi động lại server vẫn giữ dữ liệu.
- Tài khoản local là một hồ sơ duy nhất. `/auth/login` là đăng nhập demo bằng email thử, không xác thực và không lưu mật khẩu. Cookie demo không phải cơ chế bảo vệ API.
- Các mốc thi và trạng thái ban đầu giữ theo lần khảo sát. Đồng hồ đếm ngược dùng giờ máy. Backend không tái hiện cơ chế tự chuyển vòng, quyền đội trưởng hay đóng hạn thật.
- Ảnh/font/logo đã xuất nằm ở `public/assets`. CSS gốc được giữ làm tài liệu tham khảo; ứng dụng dùng `src/styles.css` và `src/fidelity.css`. Không sao chép token, cookie, mật khẩu hoặc cấu hình bí mật của website.
- File upload local (tối đa 5 MB/file) nằm ở `.local/uploads`. Tài liệu được tải về dưới dạng attachment; ảnh có thể hiển thị trong UI. Không có cloud storage hay email delivery.
- Chọn ngôn ngữ hiện dịch các nhãn điều hướng chính; **chưa dịch toàn bộ nội dung**.

Muốn quay về dữ liệu ban đầu: dừng server rồi chạy `npm run reset`. Lệnh chuyển dữ liệu hiện tại sang file backup trong `.local`, rồi tạo lại bộ dữ liệu mẫu. Nháp cuộc thi nằm riêng trong localStorage của trình duyệt.

## Sửa tính năng

| Tệp                     | Vai trò                                                      |
| ----------------------- | ------------------------------------------------------------ |
| `src/main.jsx`          | Các màn hình và biểu mẫu React; tìm component theo tên trang |
| `src/styles.css`        | Kiểu dáng, chế độ sáng/tối và các breakpoint                 |
| `src/fidelity.css`      | Các bố cục bổ sung sau đợt đối chiếu thứ hai                 |
| `src/ui.jsx`            | Thành phần dùng chung: modal, input, upload ảnh              |
| `src/project-pages.jsx` | Danh sách, chi tiết, tạo dự án và ứng tuyển                  |
| `src/portfolio.jsx`     | Portfolio và upload file/CV                                  |
| `src/form-builder.jsx`  | Editor, preview và các loại câu trả lời đăng ký              |
| `src/pool-features.jsx` | Danh sách/bộ lọc đội, lưu đội, hướng dẫn pool                |
| `server/app.mjs`        | API local, kiểm tra dữ liệu và lưu JSON                      |
| `server/seed.mjs`       | Dữ liệu ban đầu                                              |
| `server/api.test.mjs`   | Kiểm tra luồng API, dữ liệu tồn tại sau khởi động lại        |

Frontend có hot reload. Thay đổi file backend cần khởi động lại server. Đây là môi trường phát triển một người dùng, chưa có phân quyền nhiều người, gửi email, OAuth, lưu file cloud, realtime hoặc thanh toán. Không triển khai công khai dưới dạng dịch vụ thật.

Việc nộp code cho website gốc vẫn cần source hoặc điểm tích hợp do ban tổ chức quy định; bản dựng này chỉ cung cấp môi trường thử riêng.

Trong đợt khảo sát thứ hai có tạo **một bản nháp trên thiết bị của trình duyệt web gốc**, tên “Local interface review — do not publish”, để mở xem form builder. Chưa đăng cuộc thi hoặc gửi đơn thật. Bản nháp được giữ lại vì UI reset cảnh báo không thể hoàn tác.
