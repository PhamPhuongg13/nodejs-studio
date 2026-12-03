# Đặt lại mật khẩu

Tính năng "Quên mật khẩu" (*Forgot / Reset Password*) là nơi kẻ tấn công thường xuyên nhắm tới để dò tìm danh sách email người dùng hoặc chiếm tài khoản nếu token đặt lại mật khẩu quá yếu hay không thu hồi phiên cũ.

## Chống dò tìm Email và quy trình Reset nguyên tử

1. **Ở bước `POST /auth/forgot-password`**: dù email người dùng nhập vào có tồn tại trong DB hay không, luôn trả về cùng một HTTP status (`200` hoặc `202`) và cùng một thông điệp chung. Thời gian phản hồi cũng không nên chênh lệch quá lộ liễu.
2. **Tạo Reset Token ngắn hạn**: sinh bằng `randomBytes(32)`, chỉ lưu `SHA-256` hash trong bảng `password_resets` với thời hạn ngắn (ví dụ 15–30 phút).
3. **Ở bước `POST /auth/reset-password`**: bọc toàn bộ trong một transaction (`BEGIN IMMEDIATE`):
   - Tiêu thụ token 1 lần (`UPDATE password_resets SET used = 1 WHERE token_hash = ? AND used = 0 AND expires_at > ?`, kiểm tra `changes === 1`).
   - Hash mật khẩu mới bằng KDF (`Argon2id`/`scrypt`) và cập nhật `password_hash`.
   - **Tăng `token_version` và thu hồi toàn bộ session / refresh token cũ** của user đó để kẻ tấn công đang giữ phiên cũ bị đá ra ngay lập tức!

## Chốt kiến thức – Ghi vào vở

- Trả phản hồi giống nhau ở `forgot-password` để chống dò email; chỉ lưu `SHA-256` hash của reset token ngắn hạn.
- Trong transaction reset: tiêu thụ token 1 lần (`used = 1`), cập nhật `password_hash` từ KDF và thu hồi toàn bộ phiên cũ.

**Đọc thêm:** [OWASP: Forgot Password Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Forgot_Password_Cheat_Sheet.html) · [SQLite: Transactions](https://www.sqlite.org/lang_transaction.html)
