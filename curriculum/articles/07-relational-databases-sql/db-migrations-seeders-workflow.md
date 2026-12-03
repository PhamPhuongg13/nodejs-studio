# Thay đổi cấu trúc database

Tuần đầu tiên, bảng `users` chỉ có `id` và `email`. Tuần thứ hai, bạn thêm cột `avatar_url`. Tuần thứ ba, bạn thêm bảng `orders`. Nếu bạn chỉ sửa trực tiếp câu `CREATE TABLE` ban đầu rồi chạy lại, dữ liệu thật đang có trên server sẽ bị mất sạch hoặc câu `CREATE TABLE IF NOT EXISTS` sẽ bỏ qua cột mới!

**Database Migration** sinh ra để giải quyết bài toán tiến hóa schema một cách an toàn và có thể lặp lại trên mọi môi trường (máy cá nhân, staging, production).

## Quy trình Migration với bảng `schema_migrations`

Mỗi thay đổi cấu trúc được viết thành một tệp SQL đánh số thứ tự rõ ràng, ví dụ:
- `001_create_users.sql`
- `002_add_users_avatar.sql`
- `003_create_orders.sql`

Database lưu một bảng theo dõi tên là `schema_migrations(version TEXT PRIMARY KEY, applied_at TEXT)`. Khi ứng dụng khởi động (hoặc khi chạy lệnh migrate trước lúc deploy):
1. Đọc danh sách file migration theo thứ tự.
2. Kiểm tra xem file nào **chưa có** trong `schema_migrations`.
3. Chạy file SQL đó trong một transaction và ghi nhận tên version vào `schema_migrations`.

**Quy tắc bất biến:** một file migration **đã chạy lên môi trường chung hoặc production thì tuyệt đối không sửa lại**! Muốn sửa cột hay thêm ràng buộc, hãy tạo một file migration mới (`004_...sql`).

## Tách riêng Seeder và viết theo kiểu Idempotent

Dữ liệu mẫu (như danh mục sản phẩm mặc định hoặc tài khoản admin ban đầu) được gọi là **Seeder**, nên tách riêng khỏi migration cấu trúc bảng. Khi viết seeder, hãy dùng **`ON CONFLICT DO NOTHING`** (UPSERT) để nếu chạy lại seeder 2–3 lần thì không bị lỗi trùng khóa hay nhân đôi dữ liệu:

```sql
INSERT INTO roles (code, label)
VALUES ('admin', 'Quản trị viên'), ('member', 'Thành viên')
ON CONFLICT (code) DO NOTHING;
```

## Chốt kiến thức – Ghi vào vở

- Mỗi migration là một bước nâng cấp schema có version theo dõi qua `schema_migrations`; không sửa lại file migration đã áp dụng.
- Tách riêng seeder dữ liệu mẫu khỏi migration và viết theo kiểu idempotent (`ON CONFLICT DO NOTHING`) để chạy lặp lại an toàn.

**Đọc thêm:** [SQLite: ALTER TABLE](https://www.sqlite.org/lang_altertable.html) · [SQLite: UPSERT](https://www.sqlite.org/lang_UPSERT.html)
