# Chống giả mạo request

Giả sử bạn đang đăng nhập vào ứng dụng ngân hàng (dùng Cookie phiên), rồi vô tình mở một trang web độc hại ở tab khác. Trang web độc hại đó âm thầm tạo một `<form action="https://bank.example.com/transfer" method="POST">` và tự động submit. Vì trình duyệt **tự động đính kèm Cookie** của `bank.example.com` theo request đó, server ngân hàng có thể tưởng nhầm chính bạn vừa gửi lệnh chuyển tiền! Đó là tấn công **CSRF (*Cross-Site Request Forgery*)**.

## Ba lớp phòng thủ chống CSRF

1. **`GET` không bao giờ được phép thay đổi dữ liệu**: mọi thao tác tạo, sửa, xóa bắt buộc dùng `POST`, `PUT`, `PATCH`, `DELETE`.
2. **Đặt `SameSite=Lax` (hoặc `Strict`) cho Cookie phiên**: `SameSite=Lax` ngăn trình duyệt tự gửi cookie kèm theo các request `POST` phát sinh từ một trang web khác, giúp chặn phần lớn tấn công CSRF cổ điển.
3. **Kiểm tra `Origin` + Anti-CSRF Token**:
   - Với các request thay đổi trạng thái dùng cookie, kiểm tra header `Origin` (hoặc `Referer`) bằng `new URL(origin).origin` khớp chính xác với origin cho phép của ứng dụng.
   - Với form SSR hoặc các endpoint nhạy cảm, sinh thêm một **Anti-CSRF token** ngẫu nhiên gắn vào phiên của người dùng và đối chiếu ở server bằng `crypto.timingSafeEqual`.

Chú ý: nếu API của bạn xác thực hoàn toàn bằng header **`Authorization: Bearer <token>`** lưu trong bộ nhớ JS (không dùng Cookie tự động gửi của trình duyệt), trình duyệt không tự gắn header đó từ trang web khác sang nên không bị CSRF cổ điển — nhưng bù lại bạn phải bảo vệ chặt chẽ chống XSS để không bị đọc trộm token!

## Chốt kiến thức – Ghi vào vở

- CSRF lợi dụng việc trình duyệt tự động gửi cookie phiên từ trang web khác; luôn đảm bảo `GET` không gây thay đổi dữ liệu.
- Kết hợp `SameSite=Lax`, đối chiếu chính xác `new URL().origin` và Anti-CSRF token so sánh bằng `timingSafeEqual`.
- Cookie phiên luôn cần đủ `HttpOnly`, `Secure` và `SameSite` phù hợp.

**Đọc thêm:** [OWASP: CSRF Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Request_Forgery_Prevention_Cheat_Sheet.html) · [MDN: SameSite Cookies](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Set-Cookie#samesitesamesite-value)
