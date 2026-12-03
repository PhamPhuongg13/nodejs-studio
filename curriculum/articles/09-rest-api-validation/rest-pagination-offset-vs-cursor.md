# Phân trang dữ liệu

`SELECT * FROM posts LIMIT 20 OFFSET 100000` chạy rất chậm khi bảng lớn, vì database vẫn phải đếm và bỏ qua đủ 100.000 dòng đầu tiên trước khi lấy 20 dòng tiếp theo. Tệ hơn nữa, nếu có người đăng bài mới trong lúc bạn đang lật từ trang 1 sang trang 2, toàn bộ danh sách bị đẩy xuống 1 vị trí khiến trang 2 bị **lặp lại** bài cuối của trang 1!

## `OFFSET` vs Keyset / Cursor Pagination

| Tiêu chí | Offset (`LIMIT` + `OFFSET`) | Keyset / Cursor (`WHERE id < cursor`) |
|---|---|---|
| Tốc độ ở trang sâu | Chậm dần `O(N)` | Giữ ổn định `O(log N)` nhờ nhảy thẳng theo index |
| Khi có dữ liệu mới chèn vào | Dễ trùng hoặc sót dòng | Không bị trùng/sót dòng |
| Nhảy thẳng tới trang 50 | Được | Chỉ đi tới trang kế tiếp (Next/Prev) |

## Mẹo lấy `limit + 1` dòng để biết còn trang sau không

Để biết có trang tiếp theo hay không mà **không cần chạy thêm câu `COUNT(*)` tốn kém**, hãy truy vấn `limit + 1` dòng:
- Nếu nhận về `limit + 1` dòng: cắt bỏ dòng dư cuối cùng (`slice(0, limit)`), đặt `hasMore = true` và lấy `id` (hoặc cặp `(sortCol, id)`) của dòng cuối làm `nextCursor`.
- Nếu nhận về `<= limit` dòng: đã hết dữ liệu (`nextCursor = null`).

```js
const rows = db
  .prepare('SELECT id, title FROM posts WHERE id > ? ORDER BY id ASC LIMIT ?')
  .all(cursor, limit + 1);

const hasMore = rows.length > limit;
const items = hasMore ? rows.slice(0, limit) : rows;
const nextCursor = hasMore ? items[items.length - 1].id : null;
```

Luôn thêm `id` làm khóa phụ (*tie-breaker*) khi sắp xếp theo một cột có thể trùng giá trị (ví dụ `ORDER BY created_at DESC, id DESC`), để thứ tự luôn xác định 100% và không bao giờ bỏ sót dòng ở ranh giới trang.

## Chốt kiến thức – Ghi vào vở

- `OFFSET` chậm dần `O(N)` ở trang sâu và dễ trùng/sót dòng khi dữ liệu biến động; **Keyset/Cursor** giữ `O(log N)` nhờ dùng index.
- Truy vấn `limit + 1` dòng để xác định `nextCursor` (hoặc `null` khi hết) và luôn thêm `id` làm tie-breaker khi sort.

**Đọc thêm:** [SQLite: SELECT](https://www.sqlite.org/lang_select.html) · [PostgreSQL: LIMIT and OFFSET](https://www.postgresql.org/docs/current/queries-limit.html)
