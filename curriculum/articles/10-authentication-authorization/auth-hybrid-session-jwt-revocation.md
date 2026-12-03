# Đăng xuất và thu hồi token

Một nhược điểm lớn của JWT thuần túy (*stateless*) là: khi người dùng bấm "Đăng xuất" hoặc phát hiện máy bị mất cắp, việc chỉ xóa JWT ở phía trình duyệt/mobile **không làm token đó hết hiệu lực**. Kẻ tấn công vẫn giữ bản sao JWT và gọi API bình thường cho tới khi `exp` hết hạn.

## Thu hồi tức thì với `token_version` trong Database

Để vừa giữ tốc độ của JWT vừa có khả năng **đăng xuất toàn bộ thiết bị / thu hồi tức thì**, bạn thêm một cột `token_version INTEGER NOT NULL DEFAULT 0` vào bảng `users` (hoặc dùng bảng `sessions` riêng):

1. Khi ký JWT lúc đăng nhập, nhúng `tokenVersion: user.token_version` vào payload.
2. Trong middleware `requireAuth`, **sau khi đã verify chữ ký JWT**, đọc `token_version` và `disabled` hiện tại của user từ DB (hoặc cache Redis ngắn hạn): nếu `payload.tokenVersion !== user.token_version` hoặc `user.disabled === 1`, từ chối ngay với `401 Unauthorized`.
3. Khi người dùng đổi mật khẩu hoặc bấm "Đăng xuất khỏi mọi thiết bị", chạy một transaction tăng `token_version = token_version + 1` đồng thời thu hồi toàn bộ refresh token của user đó.

## Chốt kiến thức – Ghi vào vở

- Xóa JWT ở client không vô hiệu hóa token bị lộ; cần `token_version` trên DB (hoặc bảng session) để thu hồi tức thì.
- Luôn kiểm tra `token_version` và trạng thái `disabled` sau khi verify chữ ký JWT, và thu hồi refresh token trong cùng transaction.

**Đọc thêm:** [RFC 7009: OAuth 2.0 Token Revocation](https://www.rfc-editor.org/rfc/rfc7009) · [OWASP: Session Management](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html)
