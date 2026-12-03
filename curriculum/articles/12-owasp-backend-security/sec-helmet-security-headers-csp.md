# Thêm header bảo mật

Mặc định Express tự gắn header `X-Powered-By: Express`, vô tình báo cho công cụ quét tự động biết chính xác framework bạn đang dùng. Tệ hơn, nếu thiếu các header bảo mật chuẩn, trình duyệt có thể tự đoán kiểu file sai hoặc cho phép trang web khác nhúng ứng dụng của bạn vào `<iframe>` ẩn để lừa người dùng bấm nhầm (**Clickjacking**).

## Dùng `helmet` và các header bảo mật thiết yếu

Thư viện **`helmet`** (hoặc tự đặt qua middleware) bổ sung một loạt HTTP response headers an toàn chỉ với vài dòng:
- **`X-Content-Type-Options: nosniff`**: cấm trình duyệt tự đoán kiểu MIME ngoài `Content-Type` server trả về.
- **`Content-Security-Policy` (CSP)**: quy định nguồn nào được phép tải script, style, ảnh, hoặc nhúng trang (`frame-ancestors 'none'` chặn clickjacking).
- **Tắt `X-Powered-By`**: giảm lộ thông tin công nghệ server (`app.disable('x-powered-by')`).

```js
import helmet from 'helmet';

app.disable('x-powered-by');
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        frameAncestors: ["'none'"],
      },
    },
  })
);
```

## Hai lưu ý khi cấu hình CSP và HSTS

1. **Bắt đầu CSP chặt (`'self'`) rồi mới mở ngoại lệ tối thiểu**: nếu trang cần nhúng video YouTube, chỉ mở thêm `frameSrc: ['https://www.youtube.com']`, tránh dùng `'unsafe-inline'` cho `script-src`.
2. **Chỉ bật HSTS (`Strict-Transport-Security`) trên môi trường HTTPS ổn định**: nếu bật HSTS trên server thử nghiệm chưa có SSL chuẩn, trình duyệt sẽ nhớ ép buộc HTTPS và từ chối truy cập HTTP local. Và nhớ: security headers là lớp phòng thủ bổ trợ, không thay thế được validation hay output encoding!

## Chốt kiến thức – Ghi vào vở

- Dùng `helmet` để bật `X-Content-Type-Options: nosniff`, `frame-ancestors 'none'` và ẩn `X-Powered-By`.
- Cấu hình CSP chặt từ `default-src 'self'`, `script-src 'self'` và chỉ mở ngoại lệ tối thiểu khi cần.
- Chỉ bật HSTS trên HTTPS production ổn định; headers bảo mật không thay thế validation và encoding.

**Đọc thêm:** [Helmet Documentation](https://github.com/helmetjs/helmet/blob/main/README.md) · [MDN: CSP](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP)
