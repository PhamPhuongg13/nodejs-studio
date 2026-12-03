# Ghi log và gắn ID cho request

Khi hệ thống chạy thật với hàng trăm người dùng truy cập cùng lúc, các dòng `console.log` trong file log bị trộn lẫn vào nhau. Nếu một khách hàng báo lỗi *"Đơn hàng của tôi bị lỗi lúc 10:15"*, bạn sẽ rất khó lần ra những dòng log nào thuộc về đúng request đó.

Giải pháp chuẩn mực là gắn một **`X-Request-Id`** duy nhất ngay ở middleware đầu tiên và đo thời gian xử lý bằng `res.on('finish')`.

## Gắn `requestId` và đo thời gian bằng `performance.now()`

```js
import { randomUUID } from 'node:crypto';
import { performance } from 'node:perf_hooks';

export function requestLogger(req, res, next) {
  const requestId = req.get('x-request-id') || randomUUID();
  const start = performance.now();

  req.requestId = requestId;
  res.setHeader('X-Request-Id', requestId);

  res.on('finish', () => {
    const durationMs = (performance.now() - start).toFixed(1);
    console.log(
      JSON.stringify({
        requestId,
        method: req.method,
        path: req.originalUrl,
        status: res.statusCode,
        durationMs: Number(durationMs),
      })
    );
  });

  next();
}
```

Tại sao dùng **`performance.now()`** thay cho `Date.now()` và nghe sự kiện **`res.on('finish')`**?
- `performance.now()` đo thời gian trôi qua chính xác tới phần nghìn mili-giây và không bị nhảy ngược nếu đồng hồ hệ thống tự đồng bộ lại giờ (NTP).
- Sự kiện `'finish'` chỉ phát ra khi toàn bộ header và body của response đã được gửi xong xuống hệ điều hành — lúc đó bạn mới biết chính xác `res.statusCode` cuối cùng và tổng thời gian phục vụ request.

## Quy tắc an toàn khi ghi Log

Tuyệt đối **không** ghi nguyên `req.headers` hoặc `req.body` vào log production! Chúng thường chứa `Authorization: Bearer ...`, `Cookie`, mật khẩu đăng nhập hoặc số thẻ thanh toán. Chỉ log metadata an toàn (`requestId`, `method`, `path`, `status`, `durationMs`) hoặc ẩn các trường nhạy cảm trước khi log.

## Chốt kiến thức – Ghi vào vở

- Gắn `X-Request-Id` bằng `randomUUID()` ngay đầu pipeline giúp truy vết toàn bộ log của một request xuyên suốt cả lúc thành công lẫn khi lỗi.
- Dùng `performance.now()` kết hợp `res.on('finish')` để đo thời gian xử lý chính xác.
- Chỉ ghi log metadata an toàn; không bao giờ log raw header `Authorization`, `Cookie` hay mật khẩu.

**Đọc thêm:** [Node.js: Crypto](https://nodejs.org/api/crypto.html) · [Node.js: Performance Hooks](https://nodejs.org/api/perf_hooks.html)
