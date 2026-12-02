# Node.js Studio V2 — Educational Director review

## Review checkpoint: 2026-12-02

**Phạm vi:** 218 tên bài đã được rút gọn trong index và JSON bài học; ba bài hiệu chuẩn được viết lại; trang Roadmap đọc cùng curriculum/progress hiện có. Chưa viết lại phần thân của 215 bài còn lại.

### Bài hiệu chuẩn

| Bài | GitHub path | Trọng tâm đánh giá |
| --- | --- | --- |
| JavaScript thực thi code như thế nào? | [js-execution-context-hoisting.json](https://github.com/PhamPhuongg13/nodejs-studio/blob/main/curriculum/modules/00-js-backend-foundations/js-execution-context-hoisting.json) | Từ lời gọi hàm đến stack, scope rồi hoisting; ví dụ ngắn và đầu ra. |
| Closure | [js-closures-factories.json](https://github.com/PhamPhuongg13/nodejs-studio/blob/main/curriculum/modules/00-js-backend-foundations/js-closures-factories.json) | Từ bộ đếm đơn giản đến factory; giải thích binding được giữ. |
| Event Loop | [js-event-loop-promises.json](https://github.com/PhamPhuongg13/nodejs-studio/blob/main/curriculum/modules/00-js-backend-foundations/js-event-loop-promises.json) | Từ thứ tự log đến Promise, timer và giới hạn của mô hình đơn giản. |

### Quyết định biên tập

- Tên bài là nhãn dẫn đường, không phải danh sách mọi thuật ngữ. Kiến thức cũ vẫn nằm trong nội dung bài, bài tập hoặc quiz.
- Không đổi ID, slug, prerequisites hoặc cấu trúc lưu tiến độ. Trang Roadmap nhóm 21 module thành năm chặng để dễ định hướng, nhưng mọi bài và phần trăm hoàn thành đều lấy từ dữ liệu curriculum/progress hiện có.
- Dừng ở ba bài hiệu chuẩn để Educational Director duyệt giọng văn và độ sâu P0 trước khi làm phần còn lại.

### Neon và dữ liệu người học

- **Có mã tích hợp có điều kiện:** `apps/server/src/config.ts` đọc `DATABASE_URL` hoặc `POSTGRES_URL`; `apps/server/src/app.ts` chọn `NeonDatabase` khi có URL. `apps/server/src/db/neonDatabase.ts` lưu progress, drafts, quiz attempts, notes/bookmarks, UI preferences và execution logs vào PostgreSQL.
- **Chưa chứng minh production đang dùng Neon:** Không truy xuất được biến môi trường production hoặc health endpoint của bản triển khai trong phiên kiểm tra này. Có `DATABASE_URL` trong code không chứng minh đã cấu hình ở Vercel. Khi không có URL, cấu hình Vercel dùng SQLite trong `/tmp`, dữ liệu đó không bảo đảm sống qua redeploy.
- **Schema có, migration phiên bản chưa có:** Adapter tạo bảng bằng `CREATE TABLE IF NOT EXISTS` khi khởi động; không thấy migration có phiên bản.
- **Chưa có cách ly người dùng:** Bảng dùng lesson ID, không có user ID; API không yêu cầu đăng nhập. Export/import backup thao tác trên toàn bộ dữ liệu đang dùng. Vì vậy không thể tuyên bố tiến độ của nhiều người học được tách riêng dù Neon được bật.
- **Bước đơn giản trước khi chuyển dữ liệu:** Xuất bản sao lưu hiện có, cấu hình Neon ở production, xác nhận `/api/health` báo `database.backend=postgres`, nhập backup rồi so sánh số bản ghi và kiểm tra mẫu note/draft/quiz. Cần thêm danh tính người dùng và phân vùng dữ liệu trước khi mở dịch vụ công khai cho nhiều người; nhập backup hiện tại sẽ thay thế tập dữ liệu chung.

### Cần Educational Director quyết định

1. Ba bài hiệu chuẩn đã đạt giọng văn và độ sâu mong muốn chưa? Chỉ khi duyệt mới mở rộng sang 215 bài còn lại.
2. Roadmap nên giữ năm chặng như hiện tại hay đổi tên/chia chặng để phù hợp mục tiêu học tập?
3. Sản phẩm sẽ dành cho một người học riêng hay nhiều tài khoản? Quyết định này chi phối kế hoạch cách ly dữ liệu trước khi bật Neon cho nhiều người.

### Kiểm tra độc lập V2

Agent E xác nhận 218/218 tên bài khớp index, ID/slug/prerequisites giữ nguyên và curriculum validator chạy thành công. Web TypeScript check đạt. Trong sandbox này, `npm test` đạt 18/24; sáu bài cần bind HTTP thất bại do giới hạn môi trường. Kiểm tra trực tiếp Roadmap trên desktop và production build chưa hoàn tất tại checkpoint này. V2 giữ trạng thái **review pending**, không dùng điểm QA V1 làm kết luận V2.

## Educational Director review — checkpoint `89e6d54` (2026-12-02)

**Quyết định: CHƯA DUYỆT ba bài làm mẫu cho đợt viết lại 215 bài.** Mạch giải thích đã tiến bộ và nên giữ làm nền; cần sửa các điểm dưới đây rồi duyệt lại cả Learn, Code và Quiz. Đây là đánh giá nội dung và mã nguồn tại checkpoint, không phải xác nhận trải nghiệm trên trình duyệt.

| Bài | Đánh giá | Việc cần làm trước khi duyệt |
| --- | --- | --- |
| JavaScript thực thi code như thế nào? | Ví dụ `chao → ten` và ví dụ scope dễ theo; phân biệt `var` với TDZ đúng hướng. | Thêm một ví dụ chạy được cho **function declaration trước dòng khai báo**, vì đây là mục tiêu đã nêu nhưng ba ví dụ hiện không minh họa. Cho người học xem một stack trace thực tế, chỉ rõ dòng gọi và dòng gây lỗi; hiện bài nói về stack trace nhưng chưa cho họ đọc một trace. Tách phần stack, scope và hoisting thành các bước luyện tập ngắn hơn thay vì dồn ba mô hình vào khoảng 25 phút. |
| Closure | Bộ đếm `1, 2, 1` làm rõ mỗi lần gọi factory có binding riêng; ví dụ vai trò nối được sang backend. Gần đạt chuẩn mẫu nhất. | Đưa ví dụ `var`/`let` của vòng lặp vào `codeExamples` kèm đầu ra và giải thích từng bước; hiện quy tắc nằm trong văn xuôi và `commonMistakes`, trong khi mục tiêu yêu cầu giải thích được. Đổi cách nói “memory leak” ở quiz thành **giữ bộ nhớ lâu ngoài ý muốn**: việc closure giữ `req` không tự nó là lỗi rò rỉ. Cân nhắc tiêu đề “Hàm nhớ biến (Closure)” để người mới hiểu ngay từ Roadmap. |
| Event Loop | Các ví dụ `A, C, B, timer` và `A, B, C, D` có đầu ra rõ; bài đã cảnh báo đúng rằng Node.js không có một hàng macrotask duy nhất. | Bài tập `executeWithTimeoutAndMicrotask` đòi thiết kế timeout, `Promise.race`, callback, cleanup và xử lý rejection muộn, vượt xa mục tiêu “dự đoán thứ tự” cho người mới. Tách thành bài tập dự đoán thứ tự bắt buộc và thử thách timeout nâng cao, hoặc dạy kỹ từng bước trước khi kiểm tra. Bỏ gợi ý bắt buộc `taskPromise.catch(() => {})`: `Promise.race` đã gắn rejection handler vào Promise tham gia; gợi ý hiện tạo một quy tắc sai. Quiz về microtask starvation dùng tình huống treo 8 giây nhưng giải thích lại nói “khóa vĩnh viễn”; sửa theo điều kiện “chừng nào chuỗi microtask còn tiếp tục”. Giải thích `nextTick`, pha I/O và `setImmediate` nên là phần mở rộng sau khi người học làm đúng ví dụ cơ bản. |

### Chuẩn giảng dạy và cổng duyệt

`TEACHING_GUIDELINES.md` nêu đúng mạch từ trực giác → thuật ngữ → quy tắc → ứng dụng, nhưng `CONTENT_GUIDELINES.md` yêu cầu **3–5 mục tiêu**, còn chuẩn V2 ghi **2–4**. Chốt một khoảng duy nhất trước khi nhân rộng. Bổ sung tiêu chí duyệt: mỗi mục tiêu có ví dụ hoặc bài tập tương ứng; quiz chỉ kiểm tra kiến thức đã được dạy; mã mẫu chạy đúng đầu ra; nhãn “thử thách nâng cao” tách khỏi đường học bắt buộc. Với P0, độ sâu phải đi kèm các bước nhỏ, không được tăng độ khó đột ngột từ Learn sang Code.

### Roadmap và Neon

`RoadmapView.tsx` đọc `curriculum`, `progress`, `prerequisites`, `importance` và `getModuleCompletion`; năm chặng chỉ là nhóm hiển thị. **Phê duyệt hướng dùng chung nguồn dữ liệu**, nhưng khoảng module `[0,3]`…`[17,20]`, câu “21 module” và phần mô tả kỹ năng đang cố định trong giao diện. Khi curriculum đổi, kiểm tra lại tên/chặng/tổng số. Roadmap **hiển thị** điều kiện học trước, chưa chứng minh nó chặn mở bài thiếu điều kiện; cần tránh lời dẫn khiến người học hiểu đây là khóa học có kiểm soát điều kiện. Kiểm tra desktop trực tiếp vẫn còn mở.

Nhận định Neon của checkpoint là đúng với mã nguồn: `DATABASE_URL`/`POSTGRES_URL` chọn adapter PostgreSQL, thiếu URL thì Vercel dùng SQLite ở `/tmp`; bảng chưa có `user_id` và không thấy migration có phiên bản. `/api/health` báo `database.backend=postgres` sẽ xác nhận **backend PostgreSQL**, không tự chứng minh nhà cung cấp là Neon. Chưa có bằng chứng về cấu hình hoặc dữ liệu production. Trước khi đưa nhiều người học vào cùng bản triển khai, cần định danh và tách dữ liệu theo người dùng; không nên nhập backup chung vào môi trường nhiều tài khoản.

**Điều kiện mở lại đợt 215 bài:** sửa ba bài và hướng dẫn cho thống nhất; chạy lại các ví dụ, bài tập và quiz đã sửa; Educational Director đọc lại trọn bốn phần của cả ba bài. Giữ trạng thái V2 **review pending** cho đến khi cổng này đạt.
