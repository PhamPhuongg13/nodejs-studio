# Tổng hợp dữ liệu bằng SQL

Thay vì kéo 100.000 dòng từ database về Node.js rồi dùng `Array.reduce()` cộng tổng bằng JavaScript, hãy để chính SQL Engine tính toán `COUNT`, `SUM`, `AVG` ngay tại nguồn — vừa tiết kiệm băng thông mạng, vừa nhanh hơn gấp nhiều lần.

## `WHERE` vs `HAVING`, và `COUNT(*)` vs `COUNT(col)`

Hai cặp dễ nhầm nhất khi dùng `GROUP BY`:
- **`WHERE`** lọc **từng dòng riêng lẻ trước khi** gom nhóm (`GROUP BY`).
- **`HAVING`** lọc **các nhóm sau khi** đã gom nhóm và tính hàm tổng hợp xong.

```sql
SELECT u.id, u.name, COUNT(o.id) AS order_count
FROM users u
LEFT JOIN orders o ON o.user_id = u.id
WHERE u.active = 1
GROUP BY u.id, u.name
HAVING COUNT(o.id) <= 5;
```

Chú ý ở dòng `SELECT`: ta viết `COUNT(o.id)` thay vì `COUNT(*)`! Bởi vì sau `LEFT JOIN`, một user chưa có đơn hàng vẫn có **1 dòng** với `o.id` là `NULL`. `COUNT(*)` đếm cả dòng có `NULL` (ra `1` — sai!), còn `COUNT(o.id)` bỏ qua `NULL` và trả về đúng **`0`**.

## CTE (`WITH`) và Window Functions (`OVER`)

Khi câu truy vấn nhiều bước trở nên khó đọc, **CTE (Common Table Expression)** dùng `WITH ... AS (...)` cho phép bạn đặt tên cho từng bảng tạm trung gian theo đúng thứ tự suy nghĩ từ trên xuống dưới.

Còn nếu bạn muốn tính tổng hoặc xếp hạng **mà vẫn giữ nguyên từng dòng chi tiết** (không bị `GROUP BY` nén mất dòng), hãy dùng **Window Function** với `OVER (PARTITION BY ... ORDER BY ...)`:

```sql
WITH ranked_orders AS (
  SELECT
    id,
    user_id,
    total_cents,
    ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY total_cents DESC) AS rank_in_user
  FROM orders
)
SELECT * FROM ranked_orders WHERE rank_in_user = 1;
```

Đoạn truy vấn trên tìm đúng đơn hàng giá trị cao nhất của *mỗi* người dùng chỉ trong một lần quét sạch sẽ.

## Chốt kiến thức – Ghi vào vở

- `WHERE` lọc dòng trước `GROUP BY`; `HAVING` lọc nhóm sau `GROUP BY`.
- Sau `LEFT JOIN`, dùng `COUNT(child.id)` thay vì `COUNT(*)` để đếm đúng `0` cho cha chưa có con.
- Dùng CTE (`WITH ... AS`) để chia nhỏ truy vấn phức tạp, và dùng Window Function (`OVER PARTITION BY`) khi cần xếp hạng/tổng hợp mà không làm mất dòng chi tiết.

**Đọc thêm:** [SQLite: Window Functions](https://www.sqlite.org/windowfunctions.html) · [SQLite: WITH Clause](https://www.sqlite.org/lang_with.html)
