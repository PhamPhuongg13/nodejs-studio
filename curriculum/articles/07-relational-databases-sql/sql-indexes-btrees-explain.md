# Tăng tốc truy vấn với index

Khi bảng `orders` mới có 500 dòng, câu lệnh `SELECT * FROM orders WHERE user_id = 42` chạy mất chưa tới 1 ms. Nhưng khi bảng phình lên 5 triệu dòng, nếu không có **Index**, database phải quét tuần tự từ dòng đầu đến dòng cuối (**Full Table Scan**), khiến API chậm dần từ vài mili-giây lên tới vài giây.

## B-Tree Index và cái giá phải trả

Index hoạt động giống như phần **Mục lục** ở cuối sách: thay vì lật từng trang sách, database tra cứu cấu trúc cây **B-Tree** được sắp xếp sẵn để nhảy thẳng tới đúng vị trí dòng dữ liệu cần tìm.

Tuy nhiên, index không miễn phí:
- Mỗi lần bạn `INSERT`, `UPDATE` hoặc `DELETE`, database cũng phải cập nhật lại toàn bộ các cây index liên quan — **càng nhiều index, ghi dữ liệu càng chậm** và tốn thêm dung lượng đĩa.
- Vì vậy, chỉ tạo index cho những cột thực sự thường xuyên xuất hiện trong `WHERE`, `JOIN` hoặc `ORDER BY`.

## Composite Index và quy tắc Leftmost Prefix

Khi tạo index ghép trên hai cột `(user_id, created_at)`:

```sql
CREATE INDEX idx_orders_user_created ON orders (user_id, created_at DESC);
```

Index này tuân theo quy tắc **Leftmost Prefix** (ưu tiên từ trái sang phải):
- Truy vấn lọc theo `user_id = 42` hoặc `user_id = 42 ORDER BY created_at DESC`: **dùng được** index cực nhanh!
- Truy vấn chỉ lọc theo `created_at > '2026-01-01'` (bỏ qua `user_id` đứng đầu): **không dùng được** index này hiệu quả.
- Quy tắc vàng khi chọn thứ tự cột trong Composite Index: **đưa cột lọc bằng (`=`) lên trước cột lọc khoảng (`>`, `<`) hoặc cột sắp xếp (`ORDER BY`)**.

Đừng bao giờ đoán mò xem index có chạy hay không — hãy luôn kiểm chứng bằng **`EXPLAIN QUERY PLAN`** (SQLite) hoặc **`EXPLAIN (ANALYZE, BUFFERS)`** (PostgreSQL) để xem database có đang dùng `SEARCH ... USING INDEX` thay vì `SCAN` toàn bảng hay không.

## Chốt kiến thức – Ghi vào vở

- B-Tree index tăng tốc `WHERE`/`JOIN`/`ORDER BY` nhưng tốn dung lượng đĩa và làm chậm thao tác ghi.
- Composite index `(a, b)` tuân theo quy tắc leftmost prefix: ưu tiên đưa cột lọc bằng (`=`) lên trước cột khoảng/sắp xếp.
- Luôn kiểm chứng bằng `EXPLAIN QUERY PLAN` (SQLite) hoặc `EXPLAIN (ANALYZE, BUFFERS)` (PostgreSQL).

**Đọc thêm:** [SQLite: EXPLAIN QUERY PLAN](https://www.sqlite.org/eqp.html) · [PostgreSQL: Using EXPLAIN](https://www.postgresql.org/docs/current/using-explain.html)
