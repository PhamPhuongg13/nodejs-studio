# Dự án cuối khóa: Đăng nhập và phân quyền

Lớp xác thực và phân quyền của dự án cuối khóa tổng hợp đầy đủ các tiêu chuẩn bảo mật bạn đã học ở Module 10 và Module 12:

- **Mật khẩu**: băm bằng `scrypt` (hoặc `Argon2id`) kèm salt ngẫu nhiên riêng cho từng user, đối chiếu bằng `crypto.timingSafeEqual`.
- **Access Token (JWT)**: ký HMAC-SHA256 thời hạn ngắn (5–15 phút), kiểm tra thuật toán nghiêm ngặt phía server.
- **Refresh Token Rotation + Reuse Detection**: lưu `SHA-256` hash của refresh token kèm `family_id` và `used = 0` trong DB. Khi refresh, tiêu thụ token trong transaction; nếu phát hiện token cũ đã `used = 1` bị gửi lại, **thu hồi ngay toàn bộ `family_id`** đó!
- **Chặn IDOR / BOLA**: mọi endpoint đọc/sửa/xóa tài nguyên riêng tư luôn kiểm tra quyền sở hữu (`owner_id = ?` hoặc `role === 'admin'`) ngay từ danh tính đã xác thực trên server.

## Chốt kiến thức – Ghi vào vở

- Dùng `scrypt`/`Argon2id` + salt ngẫu nhiên + `timingSafeEqual` cho mật khẩu và verify JWT HMAC-SHA256 đúng chuẩn.
- Lưu `SHA-256` hash của Refresh Token kèm Rotation + Reuse Detection (thu hồi cả `family_id` khi phát hiện dùng lại) và kiểm tra Ownership chặn IDOR/BOLA.

**Đọc thêm:** [OWASP: Password Storage](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html) · [Auth0: Refresh Token Rotation](https://auth0.com/docs/secure/tokens/refresh-tokens/refresh-token-rotation)
