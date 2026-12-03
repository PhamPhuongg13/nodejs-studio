# Tránh truy vấn N+1

Đây là lỗi hiệu năng phổ biến nhất khi làm việc với database (kể cả viết SQL trực tiếp lẫn dùng ORM). Ví dụ bạn muốn lấy 50 người dùng kèm danh sách đơn hàng của mỗi người, và bạn viết như sau:

```js
// ❌ Lỗi N+1: 1 câu lấy 50 users + 50 câu lấy orders trong vòng lặp = 51 queries!
const users = db.prepare('SELECT id, name FROM users LIMIT 50').all();
for (const user of users) {
  user.orders = db.prepare('SELECT id, total_cents FROM orders WHERE user_id = ?').all(user.id);
}
```

Nếu danh sách tăng lên 1.000 người dùng, mỗi request sẽ bắn tới **1.001 câu SQL** qua mạng tới database — làm độ trễ tăng vọt và nghẽn connection pool!

## Hai cách xử lý chuẩn: `LEFT JOIN` + `Map` hoặc Batch Loading (`IN`)

**Cách 1: Dùng một câu `LEFT JOIN` rồi gom nhóm bằng `Map` trong JavaScript:**

```js
const rows = db.prepare(`
  SELECT u.id AS user_id, u.name, o.id AS order_id, o.total_cents
  FROM users u
  LEFT JOIN orders o ON o.user_id = u.id
`).all();

const byUser = new Map();
for (const row of rows) {
  if (!byUser.has(row.user_id)) {
    byUser.set(row.user_id, { id: row.user_id, name: row.name, orders: [] });
  }
  if (row.order_id !== null) {
    byUser.get(row.user_id).orders.push({ id: row.order_id, total: row.total_cents });
  }
}
```

**Cách 2: Batch Loading (2 câu truy vấn cố định — `1 + 1`):** lấy mảng `userIds` ở câu 1, rồi chạy đúng **1 câu** `SELECT ... FROM orders WHERE user_id IN (...)` ở câu 2 và ghép lại bằng `Map`. Cách này đặc biệt gọn khi mỗi user cần nối nhiều bảng con khác nhau (orders, addresses, roles) vì tránh làm phình số dòng nhân chéo của `JOIN`.

Dù chọn cách nào, tổng số câu truy vấn luôn là **hằng số (1 hoặc 2 câu)** chứ không bao giờ tăng tỷ lệ thuận theo số lượng `N` bản ghi!

## Chốt kiến thức – Ghi vào vở

- Không bao giờ chạy câu SQL truy vấn dữ liệu con bên trong vòng lặp `for` (lỗi N+1 queries).
- Thay bằng `LEFT JOIN` (gom nhóm bằng `Map`) hoặc batch loading (`WHERE user_id IN (...)`) để giữ số query ở mức hằng số.

**Đọc thêm:** [PostgreSQL: Performance Tips](https://www.postgresql.org/docs/current/performance-tips.html) · [SQLite: SELECT](https://www.sqlite.org/lang_select.html)
