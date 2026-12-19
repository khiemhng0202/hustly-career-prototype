# Phạm vi triển khai v0.3

Career được xây trực tiếp trên clone Hustly. Header, logo, Inter, màu nhận diện, component nút/modal và các chức năng clone được giữ; khu vực Career được bố cục lại để đọc cuộc thi và kết quả trước.

## Mô hình đánh giá

- Kết quả cuộc thi: tên, ngày, lĩnh vực, trạng thái tham gia, rank, tổng số đội/thí sinh, đơn vị xếp hạng, giải thưởng/vòng thi, link nguồn và lịch sử đối chiếu.
- Tự nhận xét: vai trò, đóng góp, sự chủ động, kết quả công việc tự kể và điều học được. API riêng `self-assessment`, không tạo review và không thay đổi trạng thái xác nhận kết quả.
- `review-evidence` chỉ xác nhận việc tham gia và kết quả. Scope được server tạo từ các trường kết quả; không nhận một scope tùy ý do client gửi. Projection của người duyệt không chứa phần tự nhận xét.
- Sửa thông tin kết quả đã xác nhận sẽ mất hiệu lực xác nhận hiện tại và cần đối chiếu lại. Bản ghi lịch sử có snapshot nội dung đã đối chiếu.
- Doanh nghiệp lọc theo cuộc thi, rank và trạng thái kết quả, không có điểm kỹ năng/điểm năng nổ hoặc thứ hạng tổng hợp.

Rank được kiểm tra là số nguyên dương, không vượt tổng số tham gia nếu đã khai. Không có giải thưởng hoặc thứ hạng vẫn được ghi nhận việc tham gia. Các thứ hạng không được tự quy đổi giữa cuộc thi hoặc từ đội thành cá nhân.

## Module

| File                             | Vai trò                                                                                  |
| -------------------------------- | ---------------------------------------------------------------------------------------- |
| `shared/career.mjs`              | Dữ liệu mẫu, migration v2, quy tắc kết quả/tự nhận xét, projection và hành động ba vai   |
| `src/career.jsx`                 | UI kết quả, biểu mẫu tự nhận xét riêng, bảng ứng viên, cơ hội và chuyển technical review |
| `src/career.css`                 | Style Career kế thừa Hustly, token bề mặt trung tính, rank là điểm nhấn, responsive      |
| `server/app.mjs`                 | GET `/api/career`, POST `/api/career/:action`, lưu JSON local                            |
| `src/demo-api.js`                | Adapter static và sandbox riêng cho từng trình duyệt                                     |
| `src/ui.jsx`                     | Component clone dùng chung; modal giữ focus, có hỗ trợ summary/details                   |
| `scripts/check-ui.mjs`           | Kiểm tra UI trên local/static; bao gồm sửa tự nhận xét và lọc Top                        |
| `scripts/record-walkthrough.mjs` | Ghi thao tác thật trên bản build với chú thích tiếng Việt                                |

## Migration

Giữ nguyên localStorage key để không làm mất dữ liệu người dùng demo. Khi dữ liệu Career có version cũ, lưu bản cũ vào `migrationArchive` không đưa vào projection doanh nghiệp; giữ các trường tự nhận xét nhưng bỏ review cũ và không tự bịa Top/giải thưởng/nguồn kết quả. Từ đó, kết quả ở trạng thái tự khai và chờ sinh viên bổ sung. Server local cũng dùng cùng migration khi nạp JSON.

Khôi phục demo là hành động riêng có xác nhận, chỉ thay Career. Không tự reset dữ liệu clone.

## Chế độ demo và riêng tư

Header `X-Demo-Role` do người dùng chọn, không phải xác thực production. Bản static lưu dữ liệu trên thiết bị của người xem; người dùng kỹ thuật có thể đọc sandbox của mình. Không dùng dữ liệu cá nhân thật.

Projection doanh nghiệp loại liên hệ chưa được chia sẻ và hồ sơ đã ẩn. GET `/api/state` cũ không trả Career. Các lịch sử đơn/lời mời vẫn tồn tại khi ẩn tìm kiếm, nhưng không khôi phục minh chứng hoặc liên hệ riêng qua shortlist.

Backend local: Express + JSON, giữ chức năng clone. Static: trọn Career và xem nội dung clone; các API ghi cũ cần local. Bản online dùng hash route để không phụ thuộc SPA fallback của host.

## Ngoài phạm vi

Xác thực nhiều tài khoản thật, nhiều doanh nghiệp độc lập, mail/calendar, ATS, chat realtime, bài thi/chấm technical, thanh toán và quyết định tuyển dụng. Prototype kết thúc ở bước sinh viên đồng ý chuyển technical review.

Nguồn gốc giao diện clone và giới hạn khảo sát ở `COVERAGE.md`; công cụ thiết kế và ghi công ở `DESIGN-SYSTEM.md`. Không gán giấy phép cho tài nguyên thương hiệu/ảnh/font kế thừa của bên khác.
