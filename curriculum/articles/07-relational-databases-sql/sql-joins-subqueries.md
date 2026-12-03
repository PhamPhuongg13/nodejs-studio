# Ghép dữ liệu từ nhiều bảng

Khi dữ liệu đã được tách gọn gàng sang nhiều bảng (`users`, `orders`, `products`), sớm muộn bạn cũng cần lấy thông tin kết hợp từ hai bảng trở lên — chẳng hạn hiển thị danh sách đơn hàng kèm tên người đặt, hoặc liệt kê tất cả người dùng **kể cả những người chưa từng đặt đơn nào**.

## `INNER JOIN` vs `LEFT JOIN` và cái bẫy mệnh đề `WHERE`

- **`INNER JOIN`**: chỉ giữ lại những dòng **khớp ở cả hai bảng**. Nếu một user chưa có đơn hàng nào, user đó biến mất khỏi kết quả.
- **`LEFT JOIN`**: giữ lại **toàn bộ dòng ở bảng bên trái**, và nếu bảng bên phải không có dòng khớp thì điền `NULL`.

Nhưng có một cái bẫy rất nhiều người mắc phải khi dùng `LEFT JOIN`: đặt điều kiện lọc của bảng bên phải vào **`WHERE`** thay vì **`ON`**.

```sql
-- ❌ Sai: lọc o.status = 'paid' trong WHERE sẽ loại bỏ luôn các dòng o.status IS NULL
-- -> vô tình biến LEFT JOIN thành INNER JOIN!
SELECT u.id, u.name, o.id AS order_id
FROM users u
LEFT JOIN orders o ON o.user_id = u.id
WHERE o.status = 'paid';

-- ✅ Đúng: đặt điều kiện lọc bảng phải vào ON để vẫn giữ đủ mọi user
SELECT u.id, u.name, o.id AS order_id
FROM users u
LEFT JOIN orders o ON o.user_id = u.id AND o.status = 'paid';
```

## Dùng `EXISTS` khi chỉ cần kiểm tra "có tồn tại hay không"

Giả sử bạn chỉ muốn lấy danh sách *"các user đã từng có ít nhất 1 đơn hàng"*. Nếu bạn dùng `INNER JOIN orders`, một user có 5 đơn hàng sẽ bị lặp lại thành **5 dòng** trong kết quả, buộc bạn phải thêm `DISTINCT` khá tốn kém.

Thay vào đó, dùng subquery với **`EXISTS`** vừa tự nhiên vừa nhanh (database dừng kiểm tra ngay khi tìm thấy đơn đầu tiên):

```sql
SELECT u.id, u.name
FROM users u
WHERE EXISTS (
  SELECT 1 FROM orders o WHERE o.user_id = u.id
);
```

## Chốt kiến thức – Ghi vào vở

- `INNER JOIN` chỉ lấy các cặp khớp ở cả hai bảng; `LEFT JOIN` giữ toàn bộ bảng trái và điền `NULL` cho bảng phải khi thiếu.
- Khi cần lọc điều kiện trên bảng phải của `LEFT JOIN`, đặt điều kiện đó vào mệnh đề `ON` để không biến thành `INNER JOIN`.
- Dùng `EXISTS` khi chỉ cần kiểm tra sự tồn tại bản ghi liên quan mà không muốn nhân bản dòng kết quả.

**Đọc thêm:** [SQLite: SELECT](https://www.sqlite.org/lang_select.html) · [PostgreSQL: Joined Tables](https://www.postgresql.org/docs/current/queries-table-expressions.html)
