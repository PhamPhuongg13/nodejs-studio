# Phiên đăng nhập và cookie

Cách truyền thống và cực kỳ chắc chắn để giữ trạng thái đăng nhập cho ứng dụng web là **Stateful Session**: server tạo một bản ghi phiên trong database hoặc Redis, rồi chỉ gửi xuống trình duyệt một mã định danh ngẫu nhiên `sessionId` nằm trong Cookie.

## Lưu phiên ở Store bền vững và gắn đủ cờ bảo mật Cookie

Đừng dùng `MemoryStore` mặc định của `express-session` trên production! Nếu lưu session trong RAM của Node.js, mỗi lần bạn restart server toàn bộ người dùng sẽ bị đăng xuất, và nếu chạy 2 instance server thì instance B không đọc được session của instance A. Hãy dùng store bền vững như **Redis** hoặc **PostgreSQL/SQLite**.

Khi gửi `sessionId` qua Cookie, luôn bật:
- `httpOnly: true`: JS trên trình duyệt không đọc được cookie (giảm rủi ro XSS).
- `secure: true`: chỉ gửi qua HTTPS ở production.
- `sameSite: 'lax'`: chặn trình duyệt tự gửi cookie trong các request POST giả mạo từ trang khác (chống CSRF).

## Chống Session Fixation bằng `req.session.regenerate()`

Một lỗ hổng tinh vi là **Session Fixation**: kẻ tấn công dụ nạn nhân dùng một `sessionId` có sẵn, chờ nạn nhân đăng nhập vào `sessionId` đó rồi chiếm quyền.

Cách phòng chống rất đơn giản: **ngay sau khi kiểm tra mật khẩu đăng nhập thành công, luôn gọi `req.session.regenerate()` để tạo một `sessionId` mới tinh** trước khi gán `req.session.userId = user.id`! Và khi người dùng bấm đăng xuất, gọi `req.session.destroy()` + `res.clearCookie(...)`.

## Chốt kiến thức – Ghi vào vở

- Lưu session ở store bền vững (Redis/Database) trên server và chỉ gửi `sessionId` qua cookie có `HttpOnly`, `Secure`, `SameSite`.
- Luôn gọi `regenerate()` để đổi `sessionId` mới sau khi đăng nhập thành công nhằm chống Session Fixation.

**Đọc thêm:** [Express: express-session](https://expressjs.com/en/resources/middleware/session/) · [MDN: Set-Cookie](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Set-Cookie)
