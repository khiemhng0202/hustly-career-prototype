# Đối chiếu tính năng Hustly và nền tảng cuộc thi

Ngày khảo sát: 17/12/2026. Mục đích: tìm khoảng trống sản phẩm cho HACK@HUSTLY.

## Cách đọc bằng chứng

- **Quan sát trực tiếp:** đọc giao diện website thật trong trình duyệt ở phiên khảo sát này.
- **Tài liệu chính thức:** nền tảng mô tả tính năng trong tài liệu/trang sản phẩm; chưa thử giao dịch thật.
- **Chưa thấy trên Hustly:** chưa tìm được trong các màn hình đã khảo sát; không chứng minh tính năng không tồn tại ở mọi quyền, tài khoản hoặc trạng thái.
- Không dùng giới hạn của bản local để kết luận giới hạn website gốc. Không đo hiệu quả kinh doanh hay phỏng vấn người dùng trong đợt này.

## Hustly đã có — tránh đề xuất trùng

Quan sát trực tiếp https://www.hustlyspace.com/ và /projects:

- Tìm kiếm và bộ lọc trạng thái, loại cuộc thi, lĩnh vực, loại BTC, nhóm đối tượng.
- Trending, upcoming deadlines, mức hoàn thiện hồ sơ.
- Dự án tuyển thành viên theo vị trí: dự án QA hiển thị QA Tester, số chỗ, kỹ năng Manual Testing, nút Apply.
- Theo dõi dự án, bình luận, chia sẻ, báo cáo.
- Trang chi tiết dự án có Details, Timeline, Team. Timeline có thời điểm bắt đầu, hoạt động gần nhất, milestones.
- Your Activities tổng hợp cuộc thi đã tham gia và dự án.

Khảo sát gốc trước đó trong docs/COVERAGE.md còn ghi nhận hồ sơ, portfolio, CV, pool đội, vòng thi, thảo luận và thông báo. Những phần này không phải tính năng mới chỉ vì đối thủ cũng có.

## Những khác biệt quan sát được trực tiếp

| Tính năng | Đối thủ và bằng chứng | Đối chiếu Hustly | Ý nghĩa có thể có |
|---|---|---|---|
| Lọc theo quy mô đội | Unstop /competitions có Team Size; mở dropdown thấy 1, 2, 2+ | Trang chủ Hustly đã kiểm tra không có bộ lọc này | Tìm cuộc thi chấp nhận thi một mình hoặc hợp đội hiện tại |
| Lọc theo phí | Unstop có Payment → Paid / Free | Không thấy trên bộ lọc trang chủ Hustly | Loại sớm cuộc thi ngoài ngân sách |
| Nhắc khi mở đăng ký | Devfolio /hackathons có nút Remind me cho upcoming | Hustly có Upcoming Deadlines nhưng chưa thấy đăng ký nhận nhắc lúc mở đơn | Giữ lại người quan tâm từ trước khi mở đơn; chưa thử kênh gửi của Devfolio |
| Hiển thị đánh giá sự kiện | Devfolio có điểm sao ở một số hackathon đã kết thúc; ví dụ hackodisha-6.0 và promptwaves | Chưa thấy điểm đánh giá sự kiện ở các màn hình Hustly đã khảo sát | Thêm tín hiệu để người thi cân nhắc; chưa kiểm tra ai được đánh giá hoặc cơ chế chống gian lận |
| Tìm kiếm xuyên loại nội dung | Devfolio mở Global Search có Hackathons / Projects / Builders | Hustly có tìm kiếm riêng cho cuộc thi/dự án; chưa thấy tìm chung và tìm người toàn nền tảng | Khám phá người và sản phẩm qua một điểm vào |

Nguồn trực tiếp: https://unstop.com/competitions và https://devfolio.co/hackathons.

## Những cơ chế được tài liệu chính thức xác nhận

### 1. Tự điền đơn từ hồ sơ

Devfolio tự lấy các trường đã có như GitHub/LinkedIn từ profile, chỉ hỏi phần còn thiếu. Có tùy chọn GitHub OAuth để xác minh quyền sở hữu và lấy thông tin liên quan.

Hustly có profile và đăng ký; chưa xác minh cơ chế tái sử dụng dữ liệu giữa các cuộc thi. Vì vậy đây là mục cần thử thêm, chưa thể gọi chắc chắn là thiếu.

Nguồn: https://guide.devfolio.co/docs/guide/setting-up-your-hackathon/application-tab

### 2. Tự gắn bài thi vào portfolio và khám phá dự án theo kết quả

Devfolio tự liên kết dự án nộp hackathon với hồ sơ builder. Có bộ lọc công nghệ, giải thưởng, tracks trong trang dự án của hackathon và lịch sử cập nhật dự án.

Hustly đã có portfolio và timeline. Khác biệt cần kiểm tra là tự đồng bộ bài nộp/kết quả vào profile và khám phá bài thi theo giải/track, không phải tạo thêm một portfolio hay timeline chung.

Nguồn: https://guide.devfolio.co/docs/guide/Projects/view-submissions

### 3. Khám phá cá nhân đang tìm đội

Devpost cho người đăng ký bật looking for teammates và gửi team-up request. HackerEarth cho đội trưởng duyệt danh sách người tham gia kèm kỹ năng và gửi lời mời.

Hustly đã có danh sách đội/dự án và ứng tuyển vị trí. Chưa xác minh một danh sách cá nhân đang tìm đội để đội trưởng chủ động tìm người. Không gọi toàn bộ team matching là tính năng Hustly thiếu.

Nguồn:
- https://help.devpost.com/article/75-participants-page-forming-a-team
- https://help.hackerearth.com/forming-teams

### 4. Kiểm tra bài nộp theo từng bước

Devpost có trạng thái Draft/Submitted, đánh dấu bước hoàn thành và báo phần còn thiếu trước khi nộp. Cho import dự án từ portfolio khi thể lệ cho phép.

Biểu mẫu nộp thật của Hustly chưa được khảo sát đủ; bản local có mô phỏng nên không dùng để so sánh. Đây là mục cần xác minh, không phải khoảng trống đã kết luận.

Nguồn: https://help.devpost.com/article/122-how-to-enter-a-submission

### 5. AI đọc dự án và hỗ trợ thao tác trên nền tảng

TAIKAI công bố MCP để tìm cuộc thi, lấy form, đăng ký, tạo/cập nhật dự án, quản lý vị trí và đọc tin nhắn. Bài kỹ thuật nêu các luồng agent có thể xây từ công cụ; không đồng nghĩa tất cả là chức năng một nút trong website.

Devfolio cũng có MCP chính thức: dùng ngữ cảnh codebase để hỗ trợ bài nộp, gợi ý prize tracks, sửa tagline và kiểm tra thiếu thông tin.

Chưa thấy tích hợp tương đương trong giao diện Hustly đã khảo sát. Chưa kiểm tra mọi tích hợp/API ngoài giao diện.

Nguồn:
- https://taikai.network/en/blog/inside-taikai-mcp-toolkit-use-cases
- https://guide.devfolio.co/docs/guide/devfolio-mcp

### 6. Quy trình chấm thi cho BTC

Devpost for Teams có nhóm giám khảo, chấm điểm theo tiêu chí/trọng số hoặc xếp hạng, nhiều vòng, theo dõi tiến độ và xuất điểm/nhận xét. Đây là sản phẩm riêng với Devpost công khai; không gộp hai phiên bản.

Chưa có quyền BTC/giám khảo Hustly nên chưa kết luận Hustly thiếu. Chỉ nên chọn làm bài thi nếu tiếp cận được BTC và kiểm chứng công việc họ đang làm thủ công.

Nguồn: https://help.devpost.team/article/231-how-judging-works

### 7. Nguồn hỗ trợ tiếp tục phát triển sau cuộc thi

DoraHacks mô tả Grants, Grant DAO và Mini Grant cho dự án. Đây là cơ chế cấp hỗ trợ vốn theo chương trình; không có nghĩa mọi bài thi tự động được tài trợ.

Chưa thấy phân hệ grant trên Hustly. Hướng này cần quan hệ đối tác và nguồn cung tài trợ, không chỉ xây phần mềm.

Nguồn: https://cdn.dorahacks.io/policy/Term-of-Use-Agreement.pdf

## Đánh giá cho bài thi — ý kiến nghiên cứu, chưa phải insight người dùng

1. **Ưu tiên kiểm chứng: hỗ trợ từ đọc thể lệ đến chuẩn bị đăng ký/nộp.** Học từ auto-fill Devfolio, checklist Devpost và MCP của hai nền tảng. Prototype có thể đọc brief, trích yêu cầu kèm nguồn, đối chiếu dữ liệu người dùng và liệt kê phần còn thiếu. Mốc hạn có xung đột phải nêu và yêu cầu BTC xác nhận; không để AI tự chọn.
2. **Ưu tiên kiểm chứng: tìm đồng đội hai chiều.** Phải xác minh Hustly đã cho khám phá cá nhân chưa. Nếu có, tìm vấn đề sâu hơn như thông tin lịch rảnh/mức cam kết. Các vấn đề này hiện chỉ là giả thuyết.
3. **Ưu tiên kiểm chứng: bài thi trở thành hồ sơ năng lực.** Tập trung vào tự gắn kết quả, vai trò và bằng chứng đóng góp; tránh chỉ sinh thêm mô tả bằng AI.
4. Bộ lọc phí/quy mô đội và nhắc mở đơn là cải tiến rõ, tương đối gọn nhưng AI chưa chắc cần thiết. Có thể bổ trợ một hướng lớn hơn.
5. Chấm thi và tài trợ sau thi là hướng kinh doanh rộng hơn nhưng có nhiều phụ thuộc chưa được khảo sát.

Chưa có bằng chứng về tỉ lệ bỏ đăng ký, mức sẵn lòng trả tiền, thời gian tiết kiệm hay chất lượng ghép đội. Không đưa các số này vào founder memo như sự thật.

## Giới hạn truy cập

- Đã đọc UI thật: Hustly, Devfolio, Unstop. Không đăng ký sự kiện, gửi lời mời, nộp bài hoặc thay đổi hồ sơ.
- Devpost công khai gặp trang kiểm tra bảo mật; dùng Help Center chính thức.
- TAIKAI mở trang bằng trình duyệt bị timeout; dùng trang sản phẩm/tài liệu chính thức qua công cụ web.
- Không khảo sát dashboard quản trị riêng của các nền tảng hoặc thử connector AI.
