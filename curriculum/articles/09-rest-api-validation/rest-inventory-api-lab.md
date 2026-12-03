# Thực hành: API quản lý công việc

Bài lab tổng kết Module 09 kết hợp trọn vẹn ba lớp bảo vệ của một REST API hiện đại: **Express 5** (tự bắt lỗi `async`) + **Zod v4** (validate input ở ranh giới HTTP) + **`node:sqlite`** (prepared statement & `BEGIN IMMEDIATE` transaction).

## Luồng đi chuẩn của một Request từ đầu đến cuối

1. **Tầng Validation (Zod v4)**: kiểm tra `req.query` / `req.params` / `req.body` bằng `safeParse()`. Nếu lỗi, trả ngay `400 Bad Request` kèm danh sách `issues` rõ ràng; nếu đạt, chỉ truyền `result.data` sạch xuống tầng Service/DB.
2. **Tầng Database (`node:sqlite`)**:
   - Mọi truy vấn đọc/lọc/sắp xếp đều dùng `?` placeholder cho giá trị và allowlist cho tên cột `ORDER BY`.
   - Khi thao tác cần tính nguyên tử (như trừ tồn kho kèm tạo đơn hàng hoặc cập nhật trạng thái có điều kiện), mở `BEGIN IMMEDIATE`, kiểm tra `changes === 1`, rồi `COMMIT` (hoặc `ROLLBACK` trong `catch`).
3. **Tầng Error Middleware (Express 5)**:
   - Chuyển lỗi nghiệp vụ `AppError` (như `404 Not Found`, `409 Conflict` khi trùng khóa `UNIQUE`) thành JSON envelope thống nhất `{ error: { code, message } }`.
   - Với lỗi hệ thống bất ngờ, log ở server và trả `500` chung cho client.

Nhờ phân lớp rạch ròi như vậy, phần HTTP route chỉ làm nhiệm vụ kiểm tra hợp đồng đầu vào/đầu ra, còn mọi quy tắc nghiệp vụ và toàn vẹn dữ liệu đều được đảm bảo ở tầng Service và SQLite.

## Chốt kiến thức – Ghi vào vở

- Validate toàn bộ `query`, `params`, `body` bằng Zod v4 trước khi gọi Service và chỉ dùng `result.data`.
- Dùng prepared statements (`?`) trong `node:sqlite`, allowlist cho `ORDER BY`, và `BEGIN IMMEDIATE` ... `COMMIT` / `ROLLBACK` cho thao tác nguyên tử.
- Express 5 tự chuyển lỗi `async` xuống Global Error Middleware 4 tham số để trả JSON nhất quán.

**Đọc thêm:** [SQLite: Transactions](https://www.sqlite.org/lang_transaction.html) · [Node.js: SQLite](https://nodejs.org/api/sqlite.html) · [Zod: Basics](https://zod.dev/basics)
