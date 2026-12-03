# Thêm, đọc, sửa, xóa với SQL

Khi viết các thao tác CRUD (`INSERT`, `SELECT`, `UPDATE`, `DELETE`) từ Node.js, quy tắc quan trọng số một không nằm ở cú pháp SQL, mà ở **cách truyền dữ liệu đầu vào**: tuyệt đối không nối chuỗi biến vào câu lệnh SQL!

## Prepared Statement: Chặn đứng SQL Injection

Nếu bạn viết `` `SELECT * FROM users WHERE email = '${email}'` ``, một người dùng nhập `"' OR '1'='1"` có thể đọc toàn bộ bảng `users` hoặc xóa sạch database.

Thay vào đó, luôn dùng **Prepared Statement** với dấu giữ chỗ (**placeholder**: `?` trong SQLite, `$1, $2` trong PostgreSQL). Database sẽ biên dịch khung câu lệnh SQL trước, rồi mới gắn giá trị vào như **dữ liệu thuần túy**, không bao giờ bị hiểu nhầm thành lệnh SQL:

```js
import { DatabaseSync } from 'node:sqlite';

const db = new DatabaseSync(':memory:');
db.exec('CREATE TABLE users (id INTEGER PRIMARY KEY, email TEXT UNIQUE, active INTEGER)');

const insertStmt = db.prepare('INSERT INTO users (email, active) VALUES (?, ?)');
const info = insertStmt.run('an@example.com', 1);
console.log('ID vừa tạo:', info.lastInsertRowid);

const findStmt = db.prepare('SELECT id, email FROM users WHERE email = ?');
console.log(findStmt.get('an@example.com'));
```

```output
ID vừa tạo: 1
{ id: 1, email: 'an@example.com' }
```

## Hai thói quen an toàn với `UPDATE`, `DELETE` và `ORDER BY`

1. **Luôn kiểm tra `WHERE` và `info.changes`**: một câu `UPDATE` hay `DELETE` quên mất mệnh đề `WHERE` sẽ sửa hoặc xóa **toàn bộ bảng**! Sau khi chạy `.run()`, hãy kiểm tra `info.changes === 1` (SQLite) hoặc `result.rowCount === 1` (PostgreSQL) — nếu bằng `0`, nghĩa là không có bản ghi nào khớp để trả về `404 Not Found`.
2. **Sắp xếp động phải dùng Allowlist**: placeholder `?` hoặc `$1` chỉ dùng cho **giá trị**, không dùng được cho tên cột trong `ORDER BY`. Nếu API nhận `?sort=price`, hãy ánh xạ qua một `Map` cố định (`{ price: 'price_cents', newest: 'created_at' }`) thay vì ghép chuỗi trực tiếp từ `req.query`.

## Chốt kiến thức – Ghi vào vở

- Luôn dùng prepared statement với placeholder (`?` hoặc `$1`) cho mọi giá trị đầu vào để chống SQL Injection.
- Luôn kiểm tra kỹ `WHERE` trước khi `UPDATE`/`DELETE`, và kiểm tra `info.changes` / `rowCount` để phát hiện bản ghi không tồn tại.
- Dùng allowlist ánh xạ cho tên cột `ORDER BY` động; dùng `LIMIT` + `OFFSET` (hoặc keyset pagination) để phân trang.

**Đọc thêm:** [SQLite: SELECT](https://www.sqlite.org/lang_select.html) · [SQLite: UPDATE](https://www.sqlite.org/lang_update.html) · [SQLite: DELETE](https://www.sqlite.org/lang_delete.html)
