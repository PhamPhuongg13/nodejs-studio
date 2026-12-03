# Lọc và sắp xếp dữ liệu an toàn

API danh sách (`/orders?status=paid&sort=created_at&dir=desc`) gần như lúc nào cũng cần kết hợp nhiều điều kiện lọc tùy chọn và sắp xếp động. Thử thách nằm ở chỗ: làm sao ghép câu SQL linh hoạt theo các bộ lọc người dùng chọn mà vẫn an toàn tuyệt đối trước SQL Injection?

## Ghép điều kiện `WHERE` động bằng mảng + mảng `params`

Thay vì tự nối chuỗi giá trị, hãy gom từng điều kiện vào mảng `clauses` (chỉ chứa tên cột cố định và dấu `?` hoặc `$1`), còn giá trị đưa vào mảng `params`:

```js
const clauses = [];
const params = [];

if (filters.status) {
  clauses.push('status = ?');
  params.push(filters.status);
}
if (filters.minTotal !== undefined) {
  clauses.push('total_cents >= ?');
  params.push(filters.minTotal);
}

const whereSql = clauses.length > 0 ? `WHERE ${clauses.join(' AND ')}` : '';
```

## Allowlist cho `ORDER BY` và thêm Tie-breaker `id`

Như đã nhắc ở Module 07, placeholder `?` không dùng được cho tên cột hay từ khóa `ASC`/`DESC`. Bạn **bắt buộc** phải ánh xạ `sort` và `dir` qua allowlist cố định, và luôn thêm `, id ASC` (hoặc `DESC`) làm tie-breaker khi sắp xếp theo cột có thể trùng giá trị:

```js
const SORT_ALLOWLIST = {
  price: 'price_cents',
  created: 'created_at',
};

const orderCol = SORT_ALLOWLIST[filters.sort] ?? 'created_at';
const orderDir = filters.dir === 'asc' ? 'ASC' : 'DESC';

const sql = `SELECT id, title, price_cents FROM products ${whereSql} ORDER BY ${orderCol} ${orderDir}, id ASC LIMIT ?`;
const rows = db.prepare(sql).all(...params, filters.limit);
```

## Chốt kiến thức – Ghi vào vở

- Bind toàn bộ giá trị lọc (`status`, `minTotal`, `limit`) qua placeholder `?`; tên cột `ORDER BY` và hướng `ASC`/`DESC` bắt buộc tra qua allowlist cố định.
- Luôn thêm `, id ASC` làm tie-breaker khi sắp xếp theo cột có thể trùng giá trị.

**Đọc thêm:** [node-postgres: Queries](https://node-postgres.com/features/queries) · [SQLite: SELECT](https://www.sqlite.org/lang_select.html)
