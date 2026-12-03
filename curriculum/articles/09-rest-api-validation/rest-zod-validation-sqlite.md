# Kiểm tra đầu vào trước khi ghi database

Một hệ thống backend an toàn không bao giờ dựa vào một lớp bảo vệ duy nhất. Khi kết hợp **Zod v4** ở cửa ngõ Express API với **Prepared Statement (`?`)** của `node:sqlite` ở tầng dữ liệu, bạn tạo thành mô hình phòng thủ nhiều lớp (**Defense-in-Depth**): dữ liệu sai kiểu bị chặn ngay ở cổng vào với `400`, còn dữ liệu hợp lệ khi đi xuống SQL vẫn được tham số hóa hoàn toàn để chặn SQL Injection.

## Luồng xử lý chuẩn: Zod Validation → SQLite Prepared Statement → Map lỗi

1. **Ở biên HTTP**: dùng `z.coerce.number().int().positive()` cho `req.params.id`, `z.enum(['todo', 'done'])` cho bộ lọc, và `safeParse(req.body)` cho payload. Nếu thất bại, trả ngay `400 Bad Request` kèm danh sách `issues` rõ ràng.
2. **Ở tầng SQLite**: mọi giá trị từ `result.data` đều truyền qua `?` trong `db.prepare(...).run(...)` hoặc `.get(...)`. Tuyệt đối không nội suy chuỗi vào SQL — kể cả trong `LIKE '%...%'` (hãy truyền `'%'+keyword+'%'` làm tham số `?`) hay `ORDER BY` (bắt buộc qua allowlist).
3. **Bắt lỗi ràng buộc DB thành `409 Conflict`**: giả sử hai request cùng đăng ký một email giống nhau lọt qua bước kiểm tra ứng dụng; cột `UNIQUE` trong SQLite sẽ ném lỗi có `err.code === 'ERR_SQLITE_ERROR'` và `err.errcode === 2067` (`SQLITE_CONSTRAINT_UNIQUE`). Hãy bắt lỗi đó và trả về `409 Conflict` thay vì `500`!

```js
try {
  db.prepare('INSERT INTO users (email) VALUES (?)').run(cleanBody.email);
} catch (err) {
  if (err?.errcode === 2067) {
    return res.status(409).json({ error: 'Email đã tồn tại' });
  }
  throw err;
}
```

## Chốt kiến thức – Ghi vào vở

- Kết hợp Defense-in-Depth: Zod v4 kiểm tra hợp đồng & ép kiểu ở cửa ngõ API, `db.prepare()` với `?` bảo vệ truy vấn SQL.
- Dùng `z.coerce.number()` có giới hạn khoảng và `z.enum()` cho `req.query`/`req.params`; tên cột `ORDER BY` động bắt buộc qua allowlist.
- Ánh xạ `ZodError` thành `400 Bad Request` và lỗi trùng khóa `UNIQUE` (`errcode 2067`) thành `409 Conflict`.

**Đọc thêm:** [Zod: Basics](https://zod.dev/basics) · [Node.js: SQLite](https://nodejs.org/api/sqlite.html) · [OWASP: SQL Injection Prevention](https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html)
