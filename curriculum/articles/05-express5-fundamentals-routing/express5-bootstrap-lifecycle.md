# Bắt đầu với Express 5

Ở Module 04, bạn đã tự tay dựng HTTP server bằng `node:http` và thấy rõ sự vất vả khi phải tự phân tích `req.url`, tự tách từng nhánh `if/else` theo method, và tự ghép chunk đọc JSON body. **Express 5** ra đời để lo phần việc lặp đi lặp lại đó: nó dựng một lớp định tuyến (routing) và middleware mỏng, gọn ngay trên nền `node:http`.

## Tách `createApp()` khỏi `app.listen()`

Một thói quen rất tốt ngay từ dòng code Express đầu tiên là **tách hàm tạo ứng dụng (`createApp`) ra khỏi lệnh mở cổng (`app.listen`)**:

```js
// app.js
import express from 'express';

export function createApp() {
  const app = express();

  app.get('/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  return app;
}
```

```js
// server.js
import { createApp } from './app.js';

const app = createApp();
app.listen(3000, '127.0.0.1', () => {
  console.log('Server đang chạy tại http://127.0.0.1:3000');
});
```

Khi viết test tích hợp cho API, bạn chỉ cần import `createApp()` và gọi trực tiếp — không bị đụng cổng `3000` đang mở hay để sót tiến trình chạy ngầm.

## Điểm nâng cấp đáng giá nhất của Express 5: Tự bắt lỗi `async`

Ở Express 4 cũ, nếu bạn dùng `async` trong một route handler và bên trong có lỗi (ví dụ database reject Promise), Express **không tự bắt được** — bạn buộc phải bọc `try/catch` và gọi `next(err)` ở mọi route, nếu không server sẽ treo hoặc sập vì `unhandledRejection`.

**Express 5 tự động chuyển mọi Promise bị reject trong `async` route handler tới error middleware 4 tham số `(err, req, res, next)`**:

```js
app.get('/orders/:id', async (req, res) => {
  const order = await findOrderById(req.params.id); // Nếu reject -> Express 5 tự gọi next(err)!
  if (!order) {
    return res.status(404).json({ error: 'Không tìm thấy đơn hàng' });
  }
  return res.json(order);
});

// Middleware xử lý lỗi tập trung (luôn có đủ 4 tham số)
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: 'Lỗi hệ thống nội bộ' });
});
```

## Chốt kiến thức – Ghi vào vở

- Express 5 xây lớp routing và middleware gọn nhẹ trực tiếp trên `node:http`.
- Luôn tách `createApp()` khỏi `app.listen()` để dễ viết test và tránh xung đột port.
- Express 5 tự động chuyển Promise bị reject trong `async` route handler tới error middleware `(err, req, res, next)`.

**Đọc thêm:** [Express 5 API](https://expressjs.com/en/5x/api/) · [Express Routing](https://expressjs.com/en/guide/routing/)
