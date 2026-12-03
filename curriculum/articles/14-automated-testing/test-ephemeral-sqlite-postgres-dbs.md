# Tạo database riêng cho bài test

Nếu bạn mock hoàn toàn tầng Repository bằng một `Map` giả trong bài integration test, bài test sẽ **không bao giờ** phát hiện ra lỗi viết sai tên cột SQL, quên bật `PRAGMA foreign_keys = ON`, hay quên xử lý lỗi trùng khóa `UNIQUE` (`errcode 2067`).

## Cô lập Database thật cho từng bài test

Cách kiểm thử đáng tin cậy nhất là chạy thẳng trên **database thật nhưng được cô lập hoàn toàn** giữa các bài test:
- **Với `node:sqlite`**: tạo `new DatabaseSync(':memory:')` mới cho mỗi `beforeEach` hoặc mỗi bài test, chạy migration tạo bảng xong rồi đóng `db.close()` trong `finally` / `afterEach`. SQLite `:memory:` chạy hoàn toàn trên RAM nên tạo mới và xóa sạch chỉ mất dưới 1 ms!
- **Với PostgreSQL**: chạy mỗi file test trên một database/schema riêng (hoặc bọc mỗi bài test trong một transaction rồi `ROLLBACK` ở cuối), tuyệt đối không chạy test chung vào database dev/staging đang chứa dữ liệu thủ công.

Nhờ cô lập hoàn toàn, bài test thứ nhất có thêm 10 user hay xóa sạch bảng cũng không bao giờ làm bài test thứ hai bị sai lệch kết quả.

## Chốt kiến thức – Ghi vào vở

- Mỗi bài test nên chạy trên một DB cô lập (`DatabaseSync(':memory:')` cho SQLite, schema/DB riêng cho Postgres) để tránh rò rỉ trạng thái giữa các test.
- Kiểm thử trên DB thật giúp bắt đúng lỗi cú pháp SQL, `UNIQUE` constraint, `FOREIGN KEY` và rollback mà mock DB bỏ sót.

**Đọc thêm:** [Node.js: SQLite API](https://nodejs.org/api/sqlite.html) · [Node.js: Test Runner API](https://nodejs.org/api/test.html)
