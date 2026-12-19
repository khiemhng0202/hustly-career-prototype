# Giải thích liên quan bằng AI

> **English summary.** The AI feature of Hustly Career explains, in Vietnamese, why a candidate's competition history is or is not relevant to the opportunity an employer is viewing. Every claim cites a real competition record the employer can already see. It never outputs a skill score, fit percentage, ranking, or hiring verdict. It sees only the employer projection (`careerView(db.career, "employer", opportunityId)`), never names, gender, email, or free-text bios. Without an `ANTHROPIC_API_KEY`, or on any API error or empty result, it falls back to a deterministic rule-based explanation. The public static demo serves precomputed explanations or the rule-based fallback and never ships a key.

## AI làm gì

Khi doanh nghiệp liên kết xem một ứng viên cho cơ hội đang chọn trong **Cơ hội đang xem**, AI giải thích vì sao lịch sử cuộc thi của ứng viên liên quan hoặc chưa liên quan đến cơ hội đó. Mỗi ý dẫn lại ít nhất một bản ghi cuộc thi có thật trong hồ sơ. Phần giải thích hiện trong hồ sơ ứng viên, mục **Giải thích liên quan · AI**, và mở nhanh từ nút **Vì sao liên quan? · AI** trên từng dòng ứng viên.

Mỗi ý được gắn nhãn theo cơ sở:

- **Đã xác nhận** (`verified`): kết quả cuộc thi đã được Hustly đối chiếu.
- **Tự khai** (`self-declared`): kết quả do sinh viên khai, chưa đối chiếu.
- **Tự nhận xét** (`self-reported`): lời sinh viên tự viết về vai trò và đóng góp.
- **Mong muốn của sinh viên** (`student-preference`): loại cơ hội, địa điểm, thời gian bắt đầu.

Phần **Chưa thấy trong hồ sơ** liệt kê điều cơ hội yêu cầu mà lịch sử chưa thể hiện. Dưới cùng là danh sách **Tiêu chí cơ bản** minh bạch, lấy đúng từ `matchCandidate`.

## Dữ liệu AI thấy và không thấy

Đầu vào được dựng từ `careerView(db.career, "employer", opportunityId)`, đúng những gì doanh nghiệp đã được phép xem, không lấy từ `db` thô.

- **Thấy:** cơ hội (tiêu đề, loại, lĩnh vực, mô tả, yêu cầu, địa điểm); từng cuộc thi (id, tên, lĩnh vực, ngày, thứ hạng, tổng số đội, đơn vị, giải thưởng/vòng, trạng thái, có nguồn hay không); phần tự nhận xét gắn rõ nhãn tự kể; mong muốn của sinh viên; và các tiêu chí `matchCandidate`.
- **Không thấy:** tên, giới tính, ảnh đại diện, email, số điện thoại và phần giới thiệu tự do. Đổi tên hay giới tính của sinh viên không làm đổi dữ liệu gửi đi (kiểm thử phản chiếu `matchCandidate`).

## Rào chắn

1. Không có điểm kỹ năng, phần trăm phù hợp, điểm số, xếp hạng ứng viên hay kết luận tuyển/loại. Không có trường tên `score`, `technicalScore`, `fit`, `rating`.
2. Kết quả đội không phải năng lực cá nhân. Tự nhận xét không phải đã kiểm chứng. Lời mời không phải thư nhận việc.
3. Mỗi ý phải dẫn một evidence id có trong đầu vào; ý thiếu dẫn chứng hợp lệ bị loại (trừ nhãn mong muốn của sinh viên).
4. Câu chứa phần trăm hoặc kiểu điểm "x/10" bị cắt khỏi kết quả.
5. Luôn hiển thị dòng miễn trừ cố định: *Giải thích do AI tạo dựa trên lịch sử cuộc thi. Không phải đánh giá năng lực. Doanh nghiệp vẫn thực hiện technical review.*

Kiểm tra quyền: chỉ vai `employer` đã liên kết mới gọi được; ứng viên phải nằm trong `careerView(...).candidates` của cơ hội; nếu không thì trả 403 hoặc 404. Khóa API không bao giờ được ghi log hay gửi về client.

## Dự phòng

Nếu thiếu `ANTHROPIC_API_KEY`, API lỗi hoặc hết thời gian (15 giây), hoặc sau kiểm tra còn 0 ý, hệ thống trả `ruleBasedExplanation` dựng sẵn từ `matchCandidate` với nhãn nguồn **Giải thích theo quy tắc**. Lỗi AI không bao giờ trả 500.

Kết quả được cache trong bộ nhớ theo `studentId` + `opportunityId` + mã băm của đầu vào, nên mở lại hồ sơ không gọi API lần nữa; mọi thay đổi ở kết quả cuộc thi hoặc cơ hội làm mã băm đổi và tự làm mới.

## Bản demo tĩnh

Trang công khai không có backend và không bao giờ chứa khóa. `src/demo-api.js` phục vụ giải thích tạo sẵn từ `shared/ai-demo-explanations.json` khi có cho cặp `studentId` + `opportunityId` đó, nhãn nguồn **AI tạo sẵn cho bản demo**; nếu không, dùng giải thích theo quy tắc. File tạo sẵn mặc định rỗng và được tạo riêng, không chạy trong `build:demo`.

## Chạy với khóa

1. `cp .env.example .env` rồi điền `ANTHROPIC_API_KEY`. Có thể đổi `AI_MODEL` (mặc định `claude-haiku-4-5`).
2. `npm run dev`, mở `http://127.0.0.1:3000/career`, chuyển vai **Doanh nghiệp liên kết**, mở **Khám phá ứng viên**, chọn cơ hội ở **Cơ hội đang xem**, bấm **Vì sao liên quan? · AI**.
3. Tạo giải thích tạo sẵn cho bản demo tĩnh: `npm run ai:precompute` (cần khóa trong `.env`), rồi `npm run build:demo`.

`.env` nằm trong `.gitignore`; không commit khóa thật.

## Vì sao đây là tính năng AI chính

Tính năng nằm ngay trong luồng chính của doanh nghiệp: đọc hồ sơ để sơ tuyển vòng hồ sơ. AI làm đúng một việc khó mà vẫn tôn trọng ranh giới của sản phẩm: diễn giải sự liên quan có dẫn chứng, bằng tiếng Việt, không lấn sang chấm năng lực. Mọi khẳng định truy vết về bản ghi cuộc thi thật, và luôn có bản dự phòng tất định khi không gọi được mô hình.
