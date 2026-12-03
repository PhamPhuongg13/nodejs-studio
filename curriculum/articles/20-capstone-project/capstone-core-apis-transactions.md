# Dự án cuối khóa: API và giao dịch

Hai tính năng xương sống của dự án cuối khóa là **Đặt đơn hàng nguyên tử** (không bao giờ bán âm tồn kho) và **Phân trang nhanh ổn định** khi danh sách đơn hàng tăng lên hàng trăm nghìn dòng.

## Đặt đơn hàng nguyên tử và Keyset Cursor Pagination

1. **Giao dịch đặt đơn (`BEGIN IMMEDIATE`)**:
   - Tuyệt đối không tin giá tiền `total` gửi từ client — luôn đọc `price_cents` từ bảng `products` trong DB để tính `total_cents`.
   - Trừ kho nguyên tử: `UPDATE products SET stock = stock - ? WHERE id = ? AND stock >= ?` và kiểm tra `changes === 1`. Nếu bất kỳ sản phẩm nào thiếu hàng, `ROLLBACK` toàn bộ!
2. **Phân trang `O(log N)` bằng Keyset Cursor**:
   - Thay `OFFSET` bằng điều kiện `(created_at, id) < (?, ?)` theo thứ tự `ORDER BY created_at DESC, id DESC`.
   - Mã hóa cursor bằng `base64url` và dùng mẹo `LIMIT (limit + 1)` để biết còn trang sau hay không mà không cần chạy `COUNT(*)`.

## Chốt kiến thức – Ghi vào vở

- Bọc đặt đơn trong `BEGIN IMMEDIATE` + `UPDATE products SET stock = stock - ? WHERE id = ? AND stock >= ?` + rollback khi thiếu hàng, và luôn tính `total_cents` từ DB server.
- Dùng Keyset Cursor Pagination `(created_at DESC, id DESC)` mã hóa `base64url` kết hợp `LIMIT (limit + 1)` để phân trang `O(log N)` ổn định.

**Đọc thêm:** [SQLite: Transactions](https://www.sqlite.org/lang_transaction.html) · [Use The Index, Luke: Keyset Pagination](https://use-the-index-luke.com/no-offset)
