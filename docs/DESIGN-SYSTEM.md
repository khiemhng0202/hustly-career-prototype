# Hustly Career — thiết kế v0.3

## Công cụ thiết kế đã tải và sử dụng

- [Unslop](https://github.com/heydamir/unslop), bởi Damir Sokolovsky / [@heydamir](https://x.com/heydamir), CC BY 4.0. Repo đã tải ở `.local/design-tools/unslop`, commit `7b01aa91a3f0074dadc00d6d4b3d098ab12dcbfd`; skill cài ở `C:/Users/ADMIN/.codex/skills/unslop`. Áp dụng quy trình audit, direction, spacing → color → icons → copy → type → layout → details → visuals → motion. Giữ ghi công này khi chia sẻ tài liệu được phỏng theo hướng dẫn.
- [UI UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill), nextlevelbuilder, MIT. Repo ở `.local/design-tools/ui-ux-pro-max-skill`, commit `c5ba382c024c4ed3a2d1afe72a7a3496067263f8`; skill cài ở `C:/Users/ADMIN/.codex/skills/ui-ux-pro-max`. Đã chạy truy vấn design-system cho recruitment dashboard, truy vấn UX về focus không bị che và hướng dẫn React cho state/form.

Hai skill phục vụ thiết kế, không phải dependency runtime. Không đưa bản clone toàn bộ các repo công cụ vào gói ứng dụng.

## Audit màn hình trước

- Hero gradient và thẻ nghiêng chiếm chỗ của dữ liệu cuộc thi.
- Eyebrow viết hoa tiếng Anh, lời chào và nội dung quảng bá tạo nhiều tầng chữ nhưng chưa giúp đọc hồ sơ.
- Bốn thẻ số liệu tách rời gây dàn trải; các chỉ số và phần đóng góp được xác nhận chưa phù hợp yêu cầu nghiệp vụ mới.
- Danh sách ứng viên dạng thẻ khó so sánh tên cuộc thi, thứ hạng và trạng thái nguồn.
- Các phần minh chứng và tự nhận xét cần ranh giới rõ hơn.

## Hướng thiết kế

1. **Sản phẩm:** lịch sử cuộc thi và kết quả giúp doanh nghiệp sơ tuyển sinh viên.
2. **Tính cách:** rõ ràng, điềm tĩnh, có căn cứ.
3. **Bối cảnh:** hồ sơ cuộc thi; kế thừa logo, Inter, header, modal và màu hồng Hustly.
4. **Điểm nhấn:** con số Top đi cùng tên cuộc thi, tổng số đội/thí sinh và nguồn kết quả.
5. **Chi tiết riêng:** một dòng kết quả có cấu trúc, phần tự nhận xét ở vùng riêng, không có huy hiệu xác nhận.

Truy vấn design-system của UI UX Pro Max trả về Flat Design phù hợp, nhưng phần funnel marketing và cặp màu xanh/Fira không phù hợp app đang có nhận diện. Không áp dụng những phần đó; giữ hệ màu/font của clone theo yêu cầu người dùng. Hướng dẫn focus và derived state của React được dùng cho modal, biểu mẫu và lọc danh sách.

## Quyết định thực hiện

- Nền graphite, bề mặt phân cấp bằng màu trung tính và viền mảnh; bỏ gradient, glow và thẻ nghiêng trong Career.
- Sidebar 240 px, khoảng cách theo nhịp 4/8 px, padding 20–32 px. Header và các chức năng cũ của clone được giữ.
- Tiêu đề 28 px/500, nội dung 16 px, metadata 12–14 px. Số thứ hạng dùng tabular figures. Không dùng chữ viết hoa giãn cách để trang trí.
- Màu hồng dùng cho điều hướng được chọn, thao tác chính và thứ hạng. Xanh/vàng chỉ mô tả trạng thái, luôn đi kèm chữ.
- Hồ sơ sinh viên: kết quả cuộc thi ở trên, tự nhận xét ở dưới; hai biểu mẫu độc lập.
- Doanh nghiệp: bảng desktop với cột ứng viên / cuộc thi & kết quả / thao tác; màn hình hẹp chuyển thành các hàng xếp dọc.
- Bộ lọc tìm theo tên hoặc cuộc thi, thứ hạng, kết quả đã xác nhận và đã lưu. Không có điểm tổng hợp/xếp hạng ứng viên.
- Điều khiển có nhãn, focus ring, modal giữ focus, hỗ trợ phím Escape/Tab và phần mở rộng tự nhận xét bằng bàn phím. Tôn trọng reduced motion.

Không dùng ảnh AI hoặc biểu đồ trang trí vì dữ liệu cuộc thi là nội dung chính của sản phẩm.
