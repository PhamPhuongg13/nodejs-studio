# Dùng connection pool

Mỗi lần mở một kết nối TCP tới PostgreSQL (bắt tay TCP, xác thực TLS, cấp phát tiến trình ở DB) mất khoảng 20–50 ms. Nếu mỗi HTTP request vào Express bạn lại mở mới một kết nối rồi đóng lại, tốc độ sẽ cực kỳ chậm; còn nếu 2.000 người dùng vào cùng lúc, PostgreSQL sẽ sập vì cạn kiệt kết nối.

Giải pháp là dùng **Connection Pool**: tạo sẵn một nhóm kết nối tái sử dụng (ví dụ 10–20 kết nối). Khi có truy vấn, Node mượn một kết nối rảnh từ pool, chạy xong thì trả lại ngay cho người khác dùng.

## `pool.query()` cho truy vấn đơn vs `pool.connect()` cho Transaction

Khi dùng thư viện `pg` (`node-postgres`), bạn cần phân biệt rõ hai cách gọi:

```js
import { Pool } from 'pg';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 15,                       // Giữ kích thước vừa phải cho mỗi instance
  connectionTimeoutMillis: 3000, // Không chờ vô hạn nếu pool đang đầy
});

// 1. Truy vấn đơn lẻ: dùng thẳng pool.query (pool tự mượn và tự trả)
const { rows } = await pool.query('SELECT id, email FROM users WHERE id = $1', [42]);
```

**Lưu ý cực kỳ quan trọng:** tuyệt đối **không** viết `await pool.query('BEGIN')` rồi `await pool.query('UPDATE ...')`! Bởi vì hai lần gọi `pool.query()` đó có thể bốc trúng **hai kết nối khác nhau** trong pool — câu `UPDATE` sẽ chạy ngoài transaction!

Với transaction, bạn bắt buộc phải mượn **cố định một `client`** bằng `pool.connect()`, và **luôn trả về pool trong `finally`**:

```js
const client = await pool.connect();
try {
  await client.query('BEGIN');
  await client.query('UPDATE accounts SET balance = balance - $1 WHERE id = $2', [100, 1]);
  await client.query('UPDATE accounts SET balance = balance + $1 WHERE id = $2', [100, 2]);
  await client.query('COMMIT');
} catch (error) {
  await client.query('ROLLBACK');
  throw error;
} finally {
  client.release(); // Quên dòng này -> rò rỉ kết nối cho tới khi treo toàn app!
}
```

## Chốt kiến thức – Ghi vào vở

- Dùng `pool.query()` cho truy vấn đơn lẻ; dùng `pool.connect()` lấy 1 `client` cố định cho suốt transaction và luôn gọi `client.release()` trong `finally`.
- Giữ `max` pool vừa phải (10–30 kết nối mỗi instance) kèm `connectionTimeoutMillis` để tránh làm quá tải PostgreSQL.

**Đọc thêm:** [node-postgres: Pooling](https://node-postgres.com/features/pooling) · [node-postgres: Transactions](https://node-postgres.com/features/transactions)
