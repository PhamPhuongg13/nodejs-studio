# Kết nối PostgreSQL an toàn

Khi ứng dụng cần phục vụ nhiều người dùng ghi đồng thời hoặc chạy trên nhiều container song song (như Vercel, AWS, Docker), SQLite trên một tệp cục bộ không còn phù hợp — đó là lúc **PostgreSQL** (thông qua thư viện `pg` / `node-postgres`) tỏa sáng.

## Đọc `DATABASE_URL` từ biến môi trường và dùng `$1, $2`

Không bao giờ viết cứng mật khẩu database trong code. Hãy đọc chuỗi kết nối từ `process.env.DATABASE_URL` và truyền tham số bằng placeholder **`$1, $2, ...`** (khác với dấu `?` của SQLite):

```js
import { Pool } from 'pg';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

export async function findActiveUser(email) {
  const { rows } = await pool.query(
    'SELECT id, email, role FROM users WHERE email = $1 AND active = $2',
    [email, true]
  );
  return rows[0] ?? null;
}
```

## Cẩn thận với tên cột/bảng động trong `ORDER BY`

Placeholder `$1` chỉ dùng cho **giá trị** (trong `WHERE`, `VALUES`, `SET`), không dùng được cho tên cột hoặc tên bảng. Nếu API cho phép người dùng chọn sắp xếp (`?sort=price&dir=desc`), tuyệt đối không nối thẳng chuỗi `req.query.sort` vào câu SQL. Hãy dùng bảng ánh xạ **allowlist** cố định:

```js
const SORT_COLUMNS = {
  price: 'price_cents',
  newest: 'created_at',
};

const column = SORT_COLUMNS[req.query.sort] ?? 'created_at';
const direction = req.query.dir === 'asc' ? 'ASC' : 'DESC';

const sql = `SELECT id, name, price_cents FROM products ORDER BY ${column} ${direction} LIMIT $1`;
const { rows } = await pool.query(sql, [20]);
```

Vì `column` và `direction` chỉ lấy từ các chuỗi cố định trong code của bạn chứ không lấy từ input người dùng, câu lệnh vừa linh hoạt vừa an toàn tuyệt đối trước SQL Injection.

## Chốt kiến thức – Ghi vào vở

- Lấy `DATABASE_URL` từ `process.env`, dùng `pool.query(sql, [$1, ...])` cho truy vấn đơn và mượn 1 `client` qua `pool.connect()` cho transaction.
- Bind giá trị qua `$1, $2...` và luôn dùng bảng ánh xạ allowlist cho tên cột/bảng động trong `ORDER BY`.

**Đọc thêm:** [node-postgres: Queries](https://node-postgres.com/features/queries) · [node-postgres: Pooling](https://node-postgres.com/features/pooling)
