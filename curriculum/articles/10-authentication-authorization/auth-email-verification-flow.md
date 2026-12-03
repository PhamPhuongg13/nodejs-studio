# Xác minh email

Khi người dùng đăng ký tài khoản bằng email, hệ thống gửi một đường link xác minh vào hộp thư để chắc chắn họ thực sự sở hữu địa chỉ email đó. Quy trình này rất dễ dính hai lỗi: lưu token thô trong database, hoặc cho phép dùng lại link xác minh nhiều lần.

## Tạo, lưu và tiêu thụ Verification Token đúng chuẩn

1. **Sinh token ngẫu nhiên đủ mạnh**: dùng `randomBytes(32).toString('hex')` (tuyệt đối không dùng `Math.random()` hay JWT khó thu hồi).
2. **Chỉ lưu mã băm `SHA-256` trong DB**: gửi token gốc qua email cho người dùng, còn trong bảng `email_verifications` chỉ lưu `token_hash = sha256(rawToken)` kèm `expires_at` (ví dụ 24 giờ) và `used = 0`.
3. **Tiêu thụ đúng 1 lần trong Transaction**: khi người dùng bấm link xác minh, hash lại token gửi lên và chạy trong `BEGIN IMMEDIATE`:

```sql
UPDATE email_verifications
SET used = 1
WHERE token_hash = ? AND used = 0 AND expires_at > ?;
```

Kiểm tra `changes === 1` rồi mới đánh dấu `users.email_verified = 1`. Cuối cùng, với API gửi lại email xác minh (`/resend-verification`), luôn trả về cùng một thông điệp chung (*"Nếu email tồn tại, chúng tôi đã gửi hướng dẫn"*) để kẻ xấu không thể dò xem email nào đã đăng ký trên hệ thống của bạn.

## Chốt kiến thức – Ghi vào vở

- Sinh token xác minh bằng `randomBytes(32)` và chỉ lưu `SHA-256` hash trong DB kèm `expires_at`.
- Tiêu thụ token đúng 1 lần trong transaction (`WHERE used = 0 AND expires_at > ?`) và không tiết lộ tài khoản tồn tại khi gửi lại email.

**Đọc thêm:** [OWASP: Authentication Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html) · [Node.js: `crypto.randomBytes`](https://nodejs.org/api/crypto.html#cryptorandombytessize-callback)
