# Kế hoạch Husley — From Competition to Career

**Điều chỉnh được chốt ở v0.3:** doanh nghiệp sàng lọc qua lịch sử cuộc thi và Top/giải thưởng. Chỉ xác nhận việc tham gia/kết quả từ nguồn; vai trò, đóng góp, sự chủ động và bài học do sinh viên tự nhận xét, không qua xác minh. Phần kế hoạch ban đầu phía dưới là lịch sử thiết kế; quy tắc hiện hành được mô tả trong `CAREER-IMPLEMENTATION.md` và `USER-GUIDE.md`.

Trạng thái: kế hoạch đã được người dùng cho phép triển khai. Career được xây trực tiếp trên bản clone; phạm vi thực tế và giới hạn được cập nhật ở `CAREER-IMPLEMENTATION.md`, cách chạy ở README và thao tác ở `USER-GUIDE.md`. Tài liệu này giữ lại thiết kế đã chốt để đối chiếu.

## Đầu ra cần đạt khi được triển khai

- Prototype web bấm được và đi hết luồng chính, có URL cho người chấm truy cập. Ảnh yêu cầu link hoạt động đến hết 20/12; tạm hiểu là 20/12/2026 theo ngữ cảnh hiện tại, cần xác nhận mốc/múi giờ khi chuẩn bị xuất bản.
- Repo GitHub public có source và README hướng dẫn chạy. Trong ảnh repo là “nice to have”, nhưng người dùng đã chọn hoàn thành cả prototype và repo nên cả hai thuộc phạm vi bàn giao.
- Hướng dẫn sử dụng, kịch bản video BGK tối đa 3 phút và một video thao tác nội bộ để người dùng hiểu cách dùng theo yêu cầu triển khai mới nhất. Video nội bộ không phải video BGK; founder memo chưa thuộc phạm vi.
- Đánh giá phương án hosting sau khi chốt kiến trúc demo; không coi localhost là link nộp bài, không coi repo public là đã có prototype online.

## 1. Mục tiêu và trách nhiệm source code

Xây prototype với định vị **khám phá ứng viên và sàng lọc hồ sơ ban đầu dựa trên hoạt động thực tế**. Hustly giúp doanh nghiệp nhìn thấy sinh viên đã tham gia gì, chủ động ra sao, đóng góp cụ thể thế nào và có bằng chứng nào. Đây là các tín hiệu để cân nhắc trao cơ hội trao đổi, không phải kết luận về năng lực kỹ thuật hoặc hiệu suất làm việc.

Luồng xuyên suốt: sinh viên ghi nhận hoạt động/đóng góp → gửi minh chứng → người duyệt xác nhận nội dung cụ thể → doanh nghiệp liên kết xem tín hiệu phù hợp → mời vào quy trình tuyển dụng → sinh viên phản hồi → doanh nghiệp technical review và đánh giá tiếp trước quyết định tuyển dụng.

“Doanh nghiệp tiếp nhận” nghĩa là tiếp nhận hồ sơ vào quy trình tuyển dụng, không đồng nghĩa đã nhận việc. Technical review do doanh nghiệp thực hiện; prototype chỉ theo dõi mốc chuyển tiếp do người dùng cập nhật, không xây bài thi, tự chấm hoặc thay doanh nghiệp đưa ra kết luận.

Phần source code gồm UI, API, dữ liệu mẫu, lưu trạng thái, kiểm tra nghiệp vụ, tài liệu chạy và hướng dẫn quay video. Việc tìm đối tác, khảo sát nhu cầu, kiểm chứng khả năng trả phí và thỏa thuận xác nhận với ban tổ chức thuộc phần phối hợp của nhóm; code demo không chứng minh các giả thuyết kinh doanh này.

Tên trong proposal là Husley, repo/giao diện hiện dùng Hustly. Tạm giữ thương hiệu hiện tại trong code; dùng tên proposal trong tài liệu ý tưởng cho đến khi nhóm thống nhất.

## 2. Cơ sở đang có

- React 19, Vite, Express; dữ liệu local lưu JSON.
- Có danh sách/chi tiết cuộc thi, tìm đội, dự án, hoạt động cá nhân.
- Hồ sơ có kỹ năng, portfolio dự án/cuộc thi, vai trò, kết quả, media và CV.
- Có upload local và bộ kiểm tra API.
- Chưa có hệ thống Career, doanh nghiệp, xác nhận minh chứng hoặc gợi ý ứng viên cho tuyển dụng.
- Đăng nhập hiện là demo một hồ sơ, chưa có xác thực và phân quyền nhiều tài khoản thật. Bản dựng độc lập này không phải source/backend của website gốc.

## 3. Phạm vi MVP đã chốt ở mức kế hoạch

### Tiêu chí doanh nghiệp dùng để sàng lọc ban đầu

| Nhóm tiêu chí | Dữ liệu hiển thị | Cách diễn giải và giới hạn |
| --- | --- | --- |
| Mức độ tham gia | Lịch sử cuộc thi/dự án, thời gian, số hoạt động khác nhau và trạng thái tham gia/hoàn thành | Cho thấy hoạt động đã ghi nhận; không mặc định nhiều cuộc thi là ứng viên tốt hơn, không đếm trùng một hoạt động |
| Sự chủ động | Khởi tạo dự án/đội, đảm nhận đầu việc, đề xuất giải pháp; ghi nguồn từ hệ thống hoặc minh chứng bổ sung | Là tín hiệu chủ động trong bối cảnh cụ thể; vai trò trưởng nhóm tự khai chưa phải bằng chứng lãnh đạo tốt |
| Đóng góp cá nhân | Vai trò, nhiệm vụ, sản phẩm bàn giao, phần việc do bản thân thực hiện, link/file minh chứng | Phân biệt đóng góp cá nhân với kết quả chung của đội; không tự chia tỷ lệ phần trăm đóng góp |
| Mức độ theo đuổi và hoàn thành | Trạng thái đầu việc/hoạt động, mốc bàn giao nếu có dữ liệu, điều học được và cải tiến sau hoạt động | Không kết luận thiếu trách nhiệm nếu thiếu dữ liệu hoặc không có giải thưởng |
| Phối hợp và giao tiếp | Phản hồi có người gửi và bối cảnh từ thành viên/mentor, bản trình bày hoặc mô tả cách phối hợp | Phản hồi là nhận xét của người gửi, không gắn thành kỹ năng đã xác minh chỉ vì có lời khen |
| Mức liên quan tới cơ hội | Lĩnh vực, loại dự án, công nghệ đã sử dụng và vai trò liên quan | Là kinh nghiệm tiếp xúc được mô tả/minh chứng, không phải mức thành thạo kỹ thuật đã được kiểm tra |
| Mong muốn và điều kiện tham gia | Loại cơ hội, lĩnh vực quan tâm, địa điểm/hình thức và thời gian có thể bắt đầu | Dùng để kiểm tra điều kiện phù hợp; các trường cần thiết này do sinh viên chủ động cung cấp |

Thành tích/giải thưởng là thông tin bổ sung có nguồn, không phải điều kiện bắt buộc để được gợi ý. Với mọi tín hiệu, hiển thị nguồn, thời gian và trạng thái **tự khai / chờ duyệt / đã xác nhận nội dung cụ thể / cần bổ sung**. Dữ liệu thiếu ghi “chưa có thông tin”, không tính là bằng chứng tiêu cực. Hồ sơ có ít cơ hội tham gia vẫn được đánh giá qua chiều sâu đóng góp.

MVP không tạo một “điểm năng nổ”, bảng xếp hạng con người, tỷ lệ trúng tuyển hoặc nhãn “đạt technical”. Doanh nghiệp xem bằng chứng và lọc theo tiêu chí công việc. Không dùng giới tính, ngày sinh, ảnh đại diện hoặc tên trường làm yếu tố xếp hạng. Gợi ý phải giải thích bằng dữ liệu liên quan: ví dụ “từng tham gia dự án giao diện web, có sản phẩm bàn giao; quan tâm internship; thời gian bắt đầu phù hợp”.

### Các vai trên web

| Vai | Màn hình và thao tác chính |
| --- | --- |
| Sinh viên | Hồ sơ năng lực, minh chứng, lựa chọn hiển thị, cơ hội, đơn ứng tuyển và phản hồi lời mời |
| Doanh nghiệp liên kết Hustly | Hồ sơ doanh nghiệp/quan hệ liên kết, dashboard, đăng và quản lý cơ hội, tìm ứng viên, shortlist, đơn ứng tuyển và lời mời |
| Quản trị/người duyệt Hustly | Xem yêu cầu liên kết doanh nghiệp và duyệt/từ chối; xem minh chứng sinh viên và xác nhận hoặc yêu cầu bổ sung |

Vai doanh nghiệp phải xuất hiện rõ trong điều hướng/chuyển vai demo. Hồ sơ công ty gồm tên, giới thiệu, lĩnh vực, website, đại diện và trạng thái liên kết: chờ xét duyệt/đã liên kết/từ chối. Chỉ doanh nghiệp đã liên kết được xuất bản cơ hội và chủ động tìm/mời ứng viên trong luồng demo. Có sẵn một doanh nghiệp liên kết minh họa để mở nhanh, đồng thời có luồng gửi yêu cầu liên kết để trình diễn. Chỉnh sửa thông tin định danh doanh nghiệp đã duyệt phải được xét lại; thao tác giới hạn bởi trạng thái liên kết phải được kiểm tra qua API trong bản có backend.

Huy hiệu liên kết chỉ mô tả trạng thái trong prototype, không khẳng định quan hệ đối tác thật. Đăng cơ hội cần cả trạng thái nháp/đang mở/đã đóng; cơ hội đóng không nhận thêm đơn. Doanh nghiệp xem và cập nhật trạng thái đơn đã nhận; sinh viên thấy được thay đổi đó.

| Hạng mục | Hành vi cần làm | Điều kiện hoàn thành |
| --- | --- | --- |
| Career Profile | Mở rộng portfolio bằng phần đóng góp cá nhân, minh chứng, nhu cầu nghề nghiệp và lựa chọn hiển thị với doanh nghiệp | Lưu và tải lại vẫn giữ dữ liệu; không tự nhân đôi portfolio hiện có |
| Review minh chứng | Gửi yêu cầu, duyệt hoặc yêu cầu bổ sung; ghi người duyệt, thời gian và nội dung đã xác nhận | Phân biệt tự khai/chờ duyệt/đã xác nhận/cần bổ sung; sửa nội dung liên quan phải xét lại |
| Opportunities | Danh sách/chi tiết internship, job, mentorship, scholarship; lưu và ứng tuyển | Nộp đơn một lần cho mỗi cơ hội; theo dõi được trạng thái |
| Employer Workspace | Tạo cơ hội demo, lọc ứng viên, xem minh chứng, lưu shortlist và gửi lời mời bày tỏ quan tâm | Chỉ tìm được hồ sơ bật hiển thị; chưa nhận lời mời thì không tiết lộ liên hệ riêng |
| Matching giải thích được | Đối chiếu lĩnh vực/hoạt động, đóng góp có minh chứng, mong muốn và điều kiện tham gia với tiêu chí cơ hội | Hiển thị tiêu chí khớp/chưa khớp và nguồn bằng chứng; dữ liệu thiếu ghi chưa rõ; không kết luận trình độ kỹ thuật |
| Hoạt động nghề nghiệp | Sinh viên xem đơn/lời mời và chấp nhận hoặc từ chối lời mời | Hai phía nhìn thấy trạng thái nhất quán sau khi tải lại |

Chuyển vai sinh viên/doanh nghiệp/người duyệt phục vụ trình diễn phải được gắn nhãn demo. Đây không phải cơ chế phân quyền dùng cho vận hành thật. Bản local dùng Express + JSON; bản public dùng sandbox riêng trong trình duyệt và chỉ chứa dữ liệu minh họa.

### Ranh giới sàng lọc và technical review

- Nhãn chính trên khu vực doanh nghiệp: “Khám phá ứng viên — sàng lọc ban đầu”. Trên hồ sơ và lời mời ghi “Chưa đánh giá kỹ thuật; doanh nghiệp thực hiện technical review ở bước tiếp theo”.
- Luồng đơn: **Đã gửi → Đang xem hồ sơ → Mời technical review → Sinh viên đồng ý/từ chối → Chuyển sang quy trình doanh nghiệp**. Nhánh “Không tiếp tục” yêu cầu hiển thị trạng thái rõ cho sinh viên; không tự chuyển thành đã trúng tuyển. Shortlist là danh sách lưu riêng, không tự coi là đã mời.
- Khi gửi lời mời từ tìm kiếm chủ động, doanh nghiệp chỉ thấy hồ sơ cho phép hiển thị. Sinh viên cần đồng ý để chuyển tiếp thông tin liên hệ mà họ cho phép chia sẻ. Đơn sinh viên chủ động gửi cần hiển thị trước dữ liệu sẽ được chia sẻ.
- Doanh nghiệp ghi bước tiếp theo, thời gian dự kiến và hướng dẫn technical review; có thể ghi hình thức phỏng vấn/bài tập nhưng không gọi đó là kết quả đánh giá của Hustly. Trong prototype lời mời và cập nhật nằm trong web, không tự gửi email hoặc lịch mời ra bên ngoài.
- Technical review được thực hiện ngoài phạm vi MVP. Màn hình kết thúc demo là “Đã chuyển sang bước technical review của doanh nghiệp”, không phải “Đã được tuyển dụng”.

Không tự gắn “Verified Skills” chỉ vì người dùng thêm kỹ năng hoặc đội đạt giải. Xác nhận tham gia, kết quả cuộc thi và đóng góp cá nhân là các nội dung khác nhau. Nếu chỉ kiểm tra được giấy chứng nhận tham gia, giao diện chỉ nói đã xác nhận tham gia. Không dùng thứ hạng cuộc thi để suy ra chất lượng làm việc hay bảo đảm được tuyển dụng.

## 4. Trình tự triển khai

1. **Chốt luồng và dữ liệu:** thống nhất tên các màn hình, sơ đồ trạng thái, trường hồ sơ và một câu chuyện demo. Dữ liệu mới dùng nhân vật/doanh nghiệp hư cấu, có nhãn minh họa; không tự tạo quan hệ đối tác với doanh nghiệp thật.
2. **Profile và review:** tái sử dụng portfolio, thêm minh chứng và quy trình duyệt. Hoàn thành một hồ sơ từ tự khai đến được xác nhận một nội dung cụ thể.
3. **Career Opportunities:** thêm danh sách/chi tiết, lưu, ứng tuyển và lịch sử đơn.
4. **Employer và matching:** thêm tiêu chí sàng lọc ban đầu, hồ sơ có đồng ý hiển thị, lý do gợi ý, shortlist, lời mời technical review và phản hồi. Thể hiện rõ ranh giới với đánh giá kỹ thuật do doanh nghiệp thực hiện tiếp.
5. **Hoàn thiện để quay:** bổ sung dữ liệu trước/sau, trạng thái trống/lỗi, kiểm tra lưu dữ liệu, kiểm tra giao diện desktop/mobile và cập nhật hướng dẫn theo bản chạy thực tế.

Ưu tiên hoàn thành một luồng xuyên suốt trước khi tăng số loại cơ hội hoặc làm dashboard thống kê. Sponsored Challenges, thanh toán B2B, chat realtime, AI chấm kỹ năng và tích hợp tuyển dụng thật để giai đoạn sau.

## 5. Thay đổi kỹ thuật dự kiến

- Tận dụng `src/portfolio.jsx`; thêm module Career/Employer/Review riêng, nối điều hướng ở `src/main.jsx` và dùng component chung trong `src/ui.jsx`.
- Mở rộng API local ở `server/app.mjs`; tách logic đối chiếu tiêu chí để kiểm tra độc lập.
- Thực thể dự kiến: career preferences/visibility, evidence, review records, companies, opportunities, applications, shortlists, invitations. Liên kết tới profile/project/competition hiện có bằng ID.
- Bổ sung mặc định cho dữ liệu cũ khi nạp; không yêu cầu xóa dữ liệu local để dùng tính năng mới.
- Khi rút quyền hiển thị, hồ sơ không còn xuất hiện trong kết quả tìm kiếm/gợi ý và shortlist không tiếp tục mở dữ liệu riêng qua API. Chính sách lưu đơn đã nộp phải được giải thích riêng trong UI.
- Kiểm tra có ý nghĩa: chuyển trạng thái review, minh chứng đã sửa, loại dữ liệu riêng khỏi phản hồi API dành cho doanh nghiệp, giới hạn của chế độ demo, chống đơn trùng, lời mời/phản hồi, matching và lưu sau khởi động lại. Chạy lại bộ kiểm tra hiện có và build.

Trước khi triển khai công khai cần một đợt riêng cho xác thực, phân quyền phía server, cơ sở dữ liệu nhiều người dùng và quản lý dữ liệu cá nhân. Không gọi chuyển vai demo là đã hoàn thành các việc đó.

## 6. Gói bàn giao cho thành viên làm video

Sau khi code xong, cung cấp:

1. `docs/USER-GUIDE.md`: cách cài/chạy, URL thực tế, cách chọn vai demo, hướng dẫn từng nút theo ba vai, trạng thái và cách xử lý lỗi thường gặp.
2. `docs/VIDEO-DEMO.md`: kịch bản tối đa 3 phút, màn hình cần mở, thao tác, kết quả mong đợi và lời dẫn gợi ý.
3. Bộ dữ liệu minh họa có sẵn và cách khôi phục riêng bộ demo mà không làm mất dữ liệu đang dùng. Không dùng lệnh reset toàn bộ như bước chuẩn bị quay mặc định.
4. README cập nhật cách chạy, cách kiểm tra và giới hạn demo.

Hướng dẫn cuối cùng phải được đi lại trên bản chạy thật; tên nút/URL trong tài liệu phải khớp UI. Các màn hình Career dưới đây hiện chỉ là dự kiến.

## 7. Kịch bản video dự kiến 2 phút 50 giây

| Thời lượng | Thao tác dự kiến | Thông điệp/lời dẫn |
| --- | --- | --- |
| 0:00–0:15 | Trang cuộc thi và dự án hiện có | Husley mở rộng hành trình sau cuộc thi sang cơ hội nghề nghiệp |
| 0:15–0:55 | Vai sinh viên: mở portfolio đã chuẩn bị, bổ sung đóng góp/minh chứng, bật hiển thị và gửi duyệt | Hồ sơ thể hiện công việc cá nhân và bằng chứng liên quan |
| 0:55–1:15 | Vai người duyệt demo: xem bằng chứng và xác nhận một nội dung cụ thể | Nhãn xác nhận cho biết ai đã kiểm tra và kiểm tra điều gì |
| 1:15–2:15 | Vai doanh nghiệp liên kết demo: mở hồ sơ công ty/cơ hội, xem hoạt động, đóng góp, bằng chứng và lý do gợi ý; lưu shortlist và mời technical review | Hustly giúp doanh nghiệp sàng lọc hồ sơ ban đầu từ tín hiệu tham gia thực tế, chưa kết luận năng lực kỹ thuật |
| 2:15–2:40 | Quay lại sinh viên: xem lời mời, kiểm tra thông tin được chia sẻ, đồng ý và mở trạng thái chuyển tiếp | Sinh viên vào bước technical review do doanh nghiệp thực hiện; chưa phải đã được tuyển dụng |
| 2:40–2:50 | Hiển thị hành trình và giới hạn | Prototype dùng dữ liệu minh họa; hiệu quả kinh doanh cần kiểm chứng |

Không trình bày gợi ý phù hợp như xác suất trúng tuyển, lời mời như thư nhận việc, hoặc thao tác duyệt demo như xác minh từ ban tổ chức thật.

## 8. Điều kiện bàn giao

- Một luồng xuyên suốt chạy được, dữ liệu nhất quán và giữ sau reload/khởi động lại.
- Các màn hình và tài liệu phân biệt nhất quán: xác nhận nội dung hoạt động, sàng lọc ban đầu, technical review của doanh nghiệp và quyết định tuyển dụng. Prototype kết thúc ở bước chuyển tiếp technical review.
- Thay đổi tiêu chí tuyển làm thay đổi kết quả matching theo quy tắc đã công bố.
- Tắt hiển thị thì hồ sơ bị loại khỏi tìm kiếm/gợi ý doanh nghiệp và không lộ qua API dành cho doanh nghiệp.
- Có thể quay lại cùng câu chuyện bằng dữ liệu demo đã chuẩn bị.
- Kiểm tra URL prototype từ trình duyệt chưa có phiên đăng nhập; chọn hosting đáp ứng thời hạn truy cập, ghi rõ giới hạn lưu trữ demo. Repo public không chứa thông tin cá nhân local, token hay bí mật; tài nguyên kế thừa cần được rà soát quyền chia sẻ trước khi public.
- Build và các kiểm tra liên quan chạy đạt; thành viên có thể tự làm theo hướng dẫn mà không cần người viết code thao tác hộ.
