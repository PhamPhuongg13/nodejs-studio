# Access token và refresh token

Nếu Access Token (JWT) chỉ sống 10 phút để giảm rủi ro khi bị lộ, chẳng lẽ cứ mỗi 10 phút người dùng lại phải gõ lại mật khẩu? Chắc chắn là không! Đó là lý do ta dùng cặp **Access Token (ngắn hạn)** + **Refresh Token (dài hạn)** kết hợp cơ chế **Rotation**.

```mermaid
sequenceDiagram
  participant C as Client
  participant S as Auth Server + DB
  C->>S: POST /auth/refresh (refreshToken cũ)
  S->>S: Transaction: đánh dấu used=1, tạo refreshToken mới
  S-->>C: Access Token mới + Refresh Token mới
```

## Refresh Token Rotation và phát hiện tái sử dụng (Reuse Detection)

Thay vì dùng một Refresh Token cố định suốt 30 ngày:
1. Sinh Refresh Token bằng `randomBytes(32)` và **chỉ lưu mã băm `SHA-256` của nó trong database** (kèm `familyId`, `used = 0`, `expiresAt`). Nhờ vậy, nếu database bị lộ, kẻ xấu cũng không dùng ngay được refresh token thô.
2. Khi client gửi Refresh Token lên `/auth/refresh`:
   - Mở transaction (`BEGIN IMMEDIATE`), tìm bản ghi theo `SHA-256(token)`.
   - Nếu `used === 0` và chưa hết hạn: đánh dấu `used = 1` (`UPDATE ... WHERE id = ? AND used = 0`) và phát hành **cặp Access Token + Refresh Token mới** trong cùng `familyId`.
   - Nếu phát hiện một Refresh Token **đã có `used === 1` mà vẫn bị gửi lại**: nghĩa là token đó đã bị đánh cắp và có kẻ đang dùng lại! Hệ thống lập tức **thu hồi toàn bộ các token thuộc cùng `familyId`** đó để buộc đăng nhập lại an toàn.

## Chốt kiến thức – Ghi vào vở

- Access Token giữ thời hạn ngắn (5–15 phút); Refresh Token lưu dưới dạng SHA-256 hash trong DB.
- Mỗi lần refresh chỉ tiêu thụ token đúng 1 lần trong transaction (`WHERE used = 0`) và thu hồi cả `family` nếu phát hiện token cũ bị dùng lại.

**Đọc thêm:** [RFC 9700: OAuth 2.0 Security BCP](https://datatracker.ietf.org/doc/html/rfc9700) · [Node.js: `crypto.randomBytes`](https://nodejs.org/api/crypto.html#cryptorandombytessize-callback)
