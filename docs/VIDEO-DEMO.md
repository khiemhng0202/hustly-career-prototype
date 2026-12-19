# Video thao tác v0.3

Video này giải thích cách dùng nội bộ, **không phải video cuối nộp BGK**. Ghi thao tác thật trên web clone đã mở rộng, với chú thích tiếng Việt và con trỏ; không có thuyết minh âm thanh.

## File

- `deliverables/hustly-career-walkthrough.mp4`: bản xem thông dụng.
- `deliverables/hustly-career-walkthrough.webm`: bản gốc Chromium.
- `deliverables/walkthrough-chapters.json`: mốc thời gian và nội dung chú thích thực tế.

## Những gì video cho thấy

1. Mở Career từ trang chủ clone Hustly.
2. Đọc cuộc thi, thứ hạng và nguồn xác nhận.
3. Sửa tự nhận xét trực tiếp, không tải minh chứng hoặc gửi duyệt phần này.
4. Thêm cuộc thi và kết quả tự khai.
5. Quản trị chỉ đối chiếu kết quả cuộc thi.
6. Doanh nghiệp xem bảng ứng viên, lọc Top và mở tự nhận xét riêng.
7. Gửi/nhận lời mời, đồng ý chia sẻ email và chuyển technical review.

## Ghi lại

```powershell
npm ci
npx playwright install chromium
npm run build:demo
npm run video:record
```

Nếu có Chromium sẵn, đặt `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH`. Script dùng sandbox tạm riêng, không sửa `.local/data.json` đang dùng. Không build/sửa UI trong khi ghi.

Chú thích chỉ chèn vào phiên ghi, không xuất hiện trong sản phẩm bình thường. Không dựng ảnh tĩnh giả làm thao tác.

Để chuyển WebM thành MP4 khi có FFmpeg:

```powershell
ffmpeg -i deliverables/hustly-career-walkthrough.webm -c:v libx264 -preset fast -crf 21 -pix_fmt yuv420p -movflags +faststart -an deliverables/hustly-career-walkthrough.mp4
```

## Gợi ý video BGK dưới 3 phút về sau

| Thời lượng | Nội dung                                                      |
| ---------- | ------------------------------------------------------------- |
| 0:00–0:20  | Vấn đề sau cuộc thi, mở Career trên Hustly                    |
| 0:20–0:55  | Hồ sơ cuộc thi và Top/giải thưởng có nguồn                    |
| 0:55–1:15  | Tự nhận xét được lưu riêng, không qua xác minh                |
| 1:15–1:35  | Quản trị đối chiếu kết quả cuộc thi                           |
| 1:35–2:15  | Doanh nghiệp xem hồ sơ, lọc Top, gửi lời mời                  |
| 2:15–2:45  | Sinh viên nhận lời và chuyển technical review                 |
| 2:45–2:55  | Nhắc ranh giới sơ tuyển, hiển thị link prototype/repo thực tế |

Không gọi kết quả đội là điểm năng lực cá nhân; không gọi tự nhận xét là kỹ năng đã xác minh hoặc lời mời là thư nhận việc.
