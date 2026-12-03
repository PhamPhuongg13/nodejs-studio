# Liên kết nhiều cách đăng nhập

Một người dùng hôm nay đăng nhập bằng Google (`a@example.com`), tuần sau lại bấm "Đăng nhập bằng GitHub" (cũng dùng email `a@example.com`), hoặc muốn thêm mật khẩu dự phòng vào tài khoản hiện có. Nếu xử lý không cẩn thận, bạn rất dễ tạo ra lỗ hổng chiếm tài khoản chỉ vì trùng email!

## Không tự động gộp tài khoản chỉ dựa trên Email

Giả sử một nhà cung cấp bên thứ ba cho phép đăng ký mà chưa bắt buộc xác minh email (hoặc trả về email chưa verified). Nếu backend thấy trùng `email` rồi tự động gộp tài khoản GitHub đó vào tài khoản Google đang có trong DB, kẻ xấu chỉ cần tạo một tài khoản giả có cùng email nạn nhân ở một provider lỏng lẻo để chiếm toàn bộ dữ liệu!

## Bảng ánh xạ `(provider, provider_sub)` và quy tắc liên kết an toàn

Cách thiết kế sạch và an toàn nhất là tách bảng `user_identities`:

```sql
CREATE TABLE user_identities (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  provider TEXT NOT NULL,
  provider_sub TEXT NOT NULL,
  UNIQUE (provider, provider_sub)
);
```

- **Ràng buộc `UNIQUE (provider, provider_sub)`** đảm bảo mỗi tài khoản Google/GitHub chỉ gắn với tối đa một `user_id` trong hệ thống.
- **Chỉ cho phép liên kết thêm phương thức mới khi user ĐANG đăng nhập hợp lệ**: ví dụ user đang mở phiên đăng nhập sẵn rồi bấm *"Liên kết thêm GitHub"* trong trang Cài đặt.
- **Chặn gỡ phương thức đăng nhập cuối cùng**: trước khi cho phép hủy liên kết Google/GitHub, kiểm tra xem user còn mật khẩu hoặc ít nhất 1 provider khác hay không — tránh tự khóa vĩnh viễn tài khoản của chính mình.

## Chốt kiến thức – Ghi vào vở

- Lưu ánh xạ duy nhất `(provider, provider_sub) -> user_id` với `UNIQUE(provider, provider_sub)`; không tự gộp tài khoản chỉ dựa vào email.
- Chỉ cho phép liên kết provider mới khi người dùng đang đăng nhập hợp lệ, và luôn chặn thao tác gỡ phương thức đăng nhập cuối cùng.

**Đọc thêm:** [OpenID Connect Core](https://openid.net/specs/openid-connect-core-1_0.html) · [SQLite: UNIQUE constraint](https://www.sqlite.org/lang_createtable.html#uniqueconst)
