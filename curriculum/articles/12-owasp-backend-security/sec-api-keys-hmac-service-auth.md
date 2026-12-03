# Bảo vệ API giữa các dịch vụ

Không chỉ người dùng trình duyệt mới gọi API của bạn — các dịch vụ nội bộ, cron job, hoặc khách hàng B2B cũng cần gọi API tự động mà không có màn hình đăng nhập. Hai cách phổ biến để xác thực máy-với-máy (*machine-to-machine*) là **API Key** và **HMAC Request Signing**.

## API Key: Gửi qua Header, lưu dạng Hash trong Database

- Luôn gửi API key qua header (ví dụ `X-API-Key` hoặc `Authorization: Bearer ...`) trên HTTPS — **tuyệt đối không** đưa lên query string `?apiKey=...` vì URL sẽ bị ghi lại trong log proxy, lịch sử trình duyệt và `Referer`.
- Giống như refresh token, **chỉ lưu mã băm `SHA-256` của API key** trong database (có thể lưu thêm 6 ký tự prefix để hiển thị gợi ý cho người dùng như `nk_live_8a3f...`).

## HMAC-SHA256 Signing: Xác thực mà không cần gửi Secret qua mạng

Với các API nhạy cảm hơn (như webhook hoặc cổng thanh toán), hai bên chia sẻ một `secret` và ký lên một chuỗi chuẩn (**canonical string**) gồm `method`, `path`, `timestamp`, và `bodyHash`:

```js
import { createHmac, timingSafeEqual } from 'node:crypto';

function signRequest(secret, { method, path, timestamp, body }) {
  const canonical = `${method.toUpperCase()}\n${path}\n${timestamp}\n${body}`;
  return createHmac('sha256', secret).update(canonical).digest('hex');
}
```

Ở phía server nhận: kiểm tra `timestamp` không lệch quá 5 phút (chống replay attack), tính lại chữ ký HMAC, so sánh bằng **`timingSafeEqual`** rồi mới kiểm tra `scope`/`tenant` của key đó.

## Chốt kiến thức – Ghi vào vở

- API Key gửi qua header trên HTTPS (không đưa lên URL) và lưu dạng hash trong DB.
- HMAC-SHA256 ký canonical string (`method`, `path`, `timestamp`, `body`) giúp xác thực request mà không truyền secret qua mạng.
- Luôn so sánh chữ ký bằng `timingSafeEqual`, kiểm tra cửa sổ `timestamp` và phân quyền theo `scope`/`tenant`.

**Đọc thêm:** [OWASP: API Security](https://owasp.org/www-project-api-security/) · [Node.js: `crypto.createHmac`](https://nodejs.org/api/crypto.html#cryptocreatehmacalgorithm-key-options)
