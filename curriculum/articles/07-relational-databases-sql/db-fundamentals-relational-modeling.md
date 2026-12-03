# Thiết kế dữ liệu quan hệ

Lưu dữ liệu vào một biến `Map` hay một file JSON rất tiện khi mới bắt đầu, nhưng ngay khi tắt server thì `Map` biến mất, còn file JSON sẽ nhanh chóng rối tung khi có hàng nghìn đơn hàng, người dùng và sản phẩm liên kết chéo nhau.

**Cơ sở dữ liệu quan hệ (Relational Database — như SQLite, PostgreSQL)** giải quyết việc đó bằng cách chia dữ liệu thành các **bảng (table)** gọn gàng và nối chúng với nhau qua **khóa chính (Primary Key)** và **khóa ngoại (Foreign Key)**.

## Mô hình 1–nhiều và nhiều–nhiều

```mermaid
erDiagram
  USERS ||--o{ ORDERS : places
  ORDERS ||--|{ ORDER_ITEMS : contains
  PRODUCTS ||--o{ ORDER_ITEMS : referenced_in
```

- **Quan hệ 1–nhiều (1:N)**: một `user` có thể đặt nhiều `orders`. Quy tắc vàng: luôn đặt cột khóa ngoại `user_id` ở bảng **phía nhiều** (`orders`), trỏ về `users(id)`.
- **Quan hệ nhiều–nhiều (N:M)**: một `order` có nhiều `products`, và một `product` nằm trong nhiều `orders`. Ta không nhét mảng ID vào một cột chuỗi kiểu `"1,5,9"`, mà tạo một **bảng nối (join table)** `order_items` chứa `(order_id, product_id, quantity)` với khóa chính ghép `(order_id, product_id)`.

Tách bảng hợp lý giúp bạn không bao giờ lưu lặp tên hay email của khách hàng trên 100 đơn hàng khác nhau — khi khách hàng đổi tên, chỉ cần sửa đúng 1 dòng trong bảng `users`.

## Bẫy thường gặp trong SQLite: Nhớ bật `FOREIGN KEY`!

Trên PostgreSQL, khóa ngoại luôn được kiểm tra tự động. Nhưng trong **SQLite**, vì lý do tương thích lịch sử, ràng buộc khóa ngoại **mặc định bị tắt** mỗi khi bạn mở kết nối mới! Nếu quên bật, SQLite sẽ cho phép bạn chèn một đơn hàng với `user_id = 99999` không hề tồn tại.

```js
import { DatabaseSync } from 'node:sqlite';

const db = new DatabaseSync(':memory:');
db.exec('PRAGMA foreign_keys = ON;');
```

Luôn chạy `PRAGMA foreign_keys = ON;` ngay sau khi mở kết nối SQLite.

## Chốt kiến thức – Ghi vào vở

- Quan hệ **1–nhiều** đặt khóa ngoại ở bảng phía nhiều; quan hệ **nhiều–nhiều** dùng bảng nối có khóa ghép.
- Tách thực thể đúng cách tránh lặp dữ liệu và sai lệch khi cập nhật.
- Với SQLite, luôn bật `PRAGMA foreign_keys = ON;` trên mỗi kết nối mới.

**Đọc thêm:** [SQLite: Foreign Key Support](https://www.sqlite.org/foreignkeys.html) · [PostgreSQL: Constraints](https://www.postgresql.org/docs/current/ddl-constraints.html)
