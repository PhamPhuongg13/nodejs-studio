# JWT hoạt động thế nào?

**JWT (*JSON Web Token*)** rất phổ biến cho API phục vụ mobile app và hệ thống phân tán vì bản thân token đã tự mang thông tin người dùng (`userId`, `role`, thời hạn `exp`) kèm chữ ký số để server xác minh mà không cần tra database ở mọi request. Nhưng dùng JWT sai cách lại dễ mở ra những lỗ hổng bảo mật nghiêm trọng.

## Cấu trúc 3 phần: `header.payload.signature`

Một JWT là ba chuỗi Base64URL nối với nhau bằng dấu chấm:
- **Header**: ghi thuật toán ký (ví dụ `{"alg":"HS256","typ":"JWT"}`).
- **Payload**: chứa các *claims* như `{ "sub": "usr_42", "exp": 1796300000 }`. **Chú ý: Payload chỉ được mã hóa Base64URL để truyền đi, KHÔNG hề được bí mật hóa!** Ai cầm JWT cũng giải mã đọc được payload trong 1 giây — tuyệt đối không bỏ mật khẩu hay dữ liệu nhạy cảm vào JWT.
- **Signature**: chữ ký được tạo bằng secret key (HMAC `HS256`) hoặc private key (`RS256`/`EdDSA`).

## Ba bẫy kinh điển khi xác minh JWT

1. **Tấn công `alg: "none"` hoặc nhầm thuật toán**: kẻ xấu tự sửa Header thành `{"alg": "none"}` và bỏ chữ ký đi. Khi xác minh ở server, **luôn ép cứng danh sách thuật toán cho phép** (ví dụ `algorithms: ['HS256']`), không bao giờ tin thuật toán ghi trong header của token!
2. **Thứ tự kiểm tra**: luôn xác minh **chữ ký hợp lệ trước**, sau đó mới kiểm tra `exp` (chưa hết hạn), `iss` (đúng bên phát hành) và `aud` (đúng ứng dụng nhận).
3. **Không đặt `exp` quá dài**: JWT một khi đã ký thì khó thu hồi ngay lập tức nếu không tra DB — hãy giữ thời hạn Access Token ngắn (5–15 phút).

## Chốt kiến thức – Ghi vào vở

- JWT gồm `header.payload.signature`; payload chỉ là Base64URL nên không được chứa dữ liệu bí mật.
- Luôn ép cứng thuật toán cho phép ở server (chặn `alg: none`), verify chữ ký trước rồi mới kiểm `exp`, `iss`, `aud`.

**Đọc thêm:** [RFC 7519: JSON Web Token](https://www.rfc-editor.org/rfc/rfc7519) · [RFC 8725: JWT Best Current Practices](https://datatracker.ietf.org/doc/html/rfc8725)
