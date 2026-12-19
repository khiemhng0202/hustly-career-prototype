# Phạm vi khảo sát và tái dựng

Khảo sát trực tiếp trên trình duyệt sau khi người dùng đăng nhập, ngày 17/12/2026. Không có repo, tài liệu API hay quyền vào máy chủ. Chưa thể kiểm chứng mức tương đồng 100%.

## Đã quan sát trên website gốc

- Trang chủ ở bố cục desktop và màn hình hẹp: header, menu, tìm kiếm, bộ lọc, thẻ cuộc thi, trending, deadline, profile strength, footer.
- Danh sách dự án và các trường tìm kiếm, lọc, trạng thái, kiểu hiển thị; chi tiết dự án QA và bước một của biểu mẫu ứng tuyển.
- Cả hai bước tạo dự án: thông tin/ảnh/gallery/link; vai trò, số chỗ, tìm kỹ năng, câu hỏi tùy chỉnh (tối đa 10), số thành viên mục tiêu tự tính. Vai trò là tùy chọn.
- Your Activities và cuộc thi HACK@HUSTLY đã tham gia.
- Chi tiết HACK@HUSTLY: mô tả, lịch, giải thưởng, đăng ký, liên kết đến pool.
- Các tab Teams, Rounds & submit, Discussion, My team; biểu mẫu New topic. Tài khoản có đội 3/3 và roster bị khóa.
- Hồ sơ và chế độ sửa: thông tin cơ bản, tribe, chuyên môn, kỹ năng, social, portfolio, CV.
- Trang Create competition: thông tin, 9 nhóm lĩnh vực, danh mục con công nghệ, ngày/giờ, vòng, giải thưởng, liên hệ và live preview. Đã mở được Registration: 3 nhóm câu hỏi, 8 loại câu trả lời, tùy chọn required, duplicate/delete, external link, templates, email preference, màn hình review Submission form/Event page. Không bấm bước cuối để tạo cuộc thi thật.
- Trang dự án: đã đối chiếu desktop Detailed/Compact/Grid, các lựa chọn sort, Timeline, Team, hai bước ứng tuyển và lý do Report.
- Hồ sơ: Add project mở lựa chọn Browse/Create; Browse liệt kê dự án có sẵn. Add competition có vai trò, giải thưởng, thumbnail và media tối đa 5 mục.
- Pool: đã tải đủ 73 đội bằng Show more. Đã xem bộ lọc đầy đủ, chi tiết đội, khóa Request to join khi registered, Save, menu Settings và hướng dẫn 6 bước.

Các lần khảo sát không đăng dự án/cuộc thi, bình luận, thảo luận, nộp bài, gửi đơn hay lưu chỉnh sửa hồ sơ trên hệ thống thật. Có đóng thông báo “While you were away” để đọc pool; không kiểm chứng liệu website có ghi trạng thái đã xem khi mở trang hay không. Việc điền thông tin để mở Registration đã làm website tự lưu một bản nháp **trên thiết bị**, tên “Local interface review — do not publish”. Đã thoát bằng nút Leave sau khi UI xác nhận bản nháp được giữ. Không bấm reset vì UI báo xóa không thể hoàn tác.

## Mức hỗ trợ

| Khu vực       | Bản local                                                                                                                                | Giới hạn                                                                                                          |
| ------------- | ---------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| Trang chủ     | Có UI, tìm/lọc/phân trang trên dữ liệu local                                                                                             | 9 mục thay vì 213; metadata thiếu không tự suy ra thành dữ kiện thật                                              |
| Dự án         | Bố cục/filter/thẻ đã đối chiếu; tạo/sửa, gallery, câu hỏi tuyển, Timeline/Team, bình luận và ứng tuyển                                   | Milestone/duyệt đơn của lead là thiết kế local suy luận; chưa có mời thành viên thật                              |
| Hồ sơ         | Sửa/lưu, đổi ảnh đại diện, chọn project có sẵn, portfolio cuộc thi có role/result/thumbnail/media, upload CV                             | Không có bộ crop ảnh gốc; cover/hồ sơ và toàn bộ danh mục trường còn khác                                         |
| Pool đội      | Đủ 73 tên/slogan/chỗ trống; filter/layout/sort, saved team, khóa đội registered, hướng dẫn 6 bước                                        | Chưa sao chép hết kỹ năng/thành viên; không có thuật toán matching hoặc nhắn tin thật                             |
| Vòng thi      | Lịch, mô tả và đồng hồ                                                                                                                   | Không có state machine, chấm điểm hay kết quả thật                                                                |
| Thông báo     | Danh sách, xem, đánh dấu đã đọc                                                                                                          | Nội dung được rút gọn; không có push/realtime                                                                     |
| Thảo luận     | Tạo chủ đề, trả lời, thích, tìm/lọc                                                                                                      | Không có moderation, edit/delete hoặc phân quyền người dùng thật                                                  |
| My team       | Hiển thị đội và khóa roster                                                                                                              | Không có vai trò đội trưởng/mời/loại thành viên thật                                                              |
| Bài nộp       | Lưu/cập nhật URL và notes local                                                                                                          | Biểu mẫu giả định; không có file upload, chấm điểm, deadline/eligibility gốc                                      |
| Đăng cuộc thi | Builder 3 nhóm/8 loại, preview, external registration, required/options, duplicate/delete/reorder, drafts, ngày giờ, round/prize/contact | Chưa có AI auto-fill tài liệu, dashboard tổ chức, toàn bộ sub-category, tùy chỉnh theme event page hoặc gửi email |
| Xác thực      | Demo email                                                                                                                               | Không có OAuth, đăng ký tài khoản, quên/đổi mật khẩu thật                                                         |
| Settings      | Theme và nhãn điều hướng song ngữ                                                                                                        | Chưa tái dựng mọi thiết lập trên website                                                                          |

Đã thấy bản gốc quảng bá các chức năng chỉ dành cho organizer: Overview, Applicants & teams, Submissions, Advancing teams, Announcements, Team panorama, Feedback, Prizes & certificates, Shared access. Tài khoản khảo sát không mở được các màn hình quản trị đó; không coi các chức năng này là đã clone.

Trong bộ lọc dự án gốc, nhãn Completed ghi 6 nhưng khi chọn đã trả về 0 dự án. Bản local đếm theo dữ liệu hiện có, không tạo thêm 6 dự án hoặc cố tái hiện lỗi chưa rõ nguyên nhân này.

File upload được lưu trong `.local/uploads`, giới hạn 5 MB; không lên máy chủ Hustly. Nháp dùng localStorage và có thể chạm quota nếu chứa nhiều ảnh lớn. Nếu lưu nháp thất bại UI sẽ báo trạng thái, thay vì coi là đã lưu.

## Kiến trúc và suy luận

Đã xác minh frontend gốc tải tài nguyên `/_next/static/...`, có font Inter và các thành phần Radix. Điều đó không tiết lộ backend framework, database schema, API nội bộ, quyền truy cập hay quy tắc nghiệp vụ.

Express + JSON trong dự án là lựa chọn triển khai độc lập. Các đường dẫn `/api/...` do bản local định nghĩa, **không phải kết quả trích xuất API thật**. Các bản ghi có `owned` biểu thị tài nguyên do người dùng tạo trong môi trường mô phỏng.

Việc khớp giao diện đã được đối chiếu bằng mắt ở một số kích thước; chưa có bộ ảnh chuẩn cho mọi trang/trạng thái để kiểm tra sai lệch từng pixel.
