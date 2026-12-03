# Đăng nhập với Google hoặc GitHub

Cho phép người dùng bấm "Đăng nhập bằng Google" hoặc "Đăng nhập bằng GitHub" dựa trên chuẩn **OAuth 2.0** và **OpenID Connect (OIDC)**. Thay vì ứng dụng của bạn giữ mật khẩu Google/GitHub của khách, bạn điều hướng họ sang trang đăng nhập chính chủ của nhà cung cấp rồi nhận lại một mã ủy quyền ngắn hạn (**Authorization Code**).

```mermaid
sequenceDiagram
  participant U as Trình duyệt
  participant B as Backend của bạn
  participant P as Google / GitHub
  U->>B: GET /auth/google
  B-->>U: Redirect kèm state + code_challenge (PKCE)
  U->>P: Người dùng đồng ý đăng nhập
  P-->>U: Redirect về /auth/google/callback?code=...&state=...
  U->>B: Gửi code + state về callback
  B->>P: Đổi code + code_verifier lấy token & sub (server-to-server)
  B-->>U: Cấp session / JWT riêng của ứng dụng
```

## Hai lớp bảo vệ bắt buộc: `state` và PKCE (`code_challenge`)

1. **`state` chống CSRF**: trước khi redirect sang Google/GitHub, backend sinh chuỗi ngẫu nhiên `state` và lưu vào `HttpOnly` cookie (hoặc session). Khi callback quay về, đối chiếu `req.query.state` với `state` đã lưu (bằng `timingSafeEqual`) để chắc chắn không bị ai giả mạo callback.
2. **PKCE (`S256`)**: sinh `code_verifier` ngẫu nhiên lưu ở session, gửi bản băm `code_challenge` (`SHA-256` Base64URL) lúc redirect, rồi gửi `code_verifier` khi backend đổi `code` lấy token — ngăn kẻ khác đánh cắp `code` giữa đường để sử dụng.

Khi nhận thông tin từ Google/GitHub, hãy định danh người dùng bằng cặp bất biến **`(provider, sub)`** (ID cố định của tài khoản tại provider đó), vì địa chỉ email hoàn toàn có thể thay đổi theo thời gian.

## Chốt kiến thức – Ghi vào vở

- Luôn gửi kèm `state` chống CSRF và `code_challenge` (`S256` PKCE) trong Authorization Code flow.
- Đổi `code` ở phía backend (server-to-server), định danh người dùng bằng `(provider, sub)` ổn định rồi cấp session/JWT riêng của ứng dụng.

**Đọc thêm:** [RFC 9700: OAuth 2.0 Security BCP](https://datatracker.ietf.org/doc/html/rfc9700) · [OpenID Connect Core](https://openid.net/specs/openid-connect-core-1_0.html)
