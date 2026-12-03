# Ngăn chèn lệnh vào truy vấn

**Injection** (chèn mã lệnh vào câu truy vấn) xảy ra khi ứng dụng trộn lẫn chuỗi dữ liệu do người dùng nhập vào cấu trúc câu lệnh gửi tới database. Dù là SQL (SQLite, PostgreSQL) hay NoSQL (MongoDB), nguyên tắc phòng chống cốt lõi đều giống nhau: **tách biệt hoàn toàn dữ liệu khỏi cú pháp truy vấn**.

## SQL Injection: Prepared Statement + Allowlist cho tên cột

1. **Mọi giá trị (`WHERE`, `VALUES`, `SET`, `LIMIT`, `LIKE`)**: bắt buộc truyền qua placeholder (`?` trong SQLite, `$1` trong PostgreSQL). Khi dùng `LIKE`, tạo chuỗi `'%' + keyword + '%'` ở JavaScript rồi bind vào một dấu `?` duy nhất.
2. **Tên cột `ORDER BY` và hướng `ASC`/`DESC`**: placeholder không bind được phần này, nên bắt buộc phải đối chiếu qua một bảng ánh xạ **allowlist** cố định trong code.

```js
// ✅ An toàn tuyệt đối với SQLite
const row = db.prepare('SELECT id, title FROM tasks WHERE title LIKE ? LIMIT ?').all(`%${keyword}%`, 20);
```

## NoSQL Injection: Chặn Operator Object ở biên HTTP

Trong MongoDB, kẻ xấu không cần dấu nháy đơn `'` — chúng chỉ cần gửi JSON chứa toán tử `$ne`, `$gt`, `$regex`:

```json
{ "email": { "$ne": null }, "password": { "$ne": null } }
```

Nếu bạn truyền thẳng `req.body.email` vào `users.findOne({ email: req.body.email })`, MongoDB sẽ khớp ngay tài khoản đầu tiên trong database! Vì vậy, ở ranh giới API phải dùng **Zod (`z.string().email()`)** để ép buộc dữ liệu phải là kiểu nguyên thủy (`string`/`number`), từ chối mọi object lồng nhau chứa `$` trước khi chạm tới MongoDB.

## Chốt kiến thức – Ghi vào vở

- Dùng prepared statements (`?` / `$1`) cho mọi giá trị đầu vào để tách dữ liệu khỏi cú pháp SQL.
- Tên cột `ORDER BY` và hướng `ASC`/`DESC` bắt buộc tra qua allowlist cố định.
- Với NoSQL/MongoDB, validate chặt kiểu dữ liệu nguyên thủy (ví dụ `z.string()`) ở biên API để chặn operator object kiểu `{ "$ne": null }`.

**Đọc thêm:** [OWASP: SQL Injection Prevention](https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html) · [OWASP: NoSQL Security](https://cheatsheetseries.owasp.org/cheatsheets/NoSQL_Security_Cheat_Sheet.html)
