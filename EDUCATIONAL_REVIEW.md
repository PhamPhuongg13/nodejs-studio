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
