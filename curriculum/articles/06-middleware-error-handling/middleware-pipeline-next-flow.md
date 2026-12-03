# Middleware hoạt động thế nào?

Trong Express, một request đi từ lúc gõ cửa server cho đến khi trả về response không chạy thẳng vào một hàm duy nhất, mà đi qua một **đường ống (pipeline)** gồm nhiều hàm nhỏ nối tiếp nhau. Mỗi trạm kiểm tra trên đường đi đó gọi là một **middleware**.

## Quy tắc cốt lõi: Trả lời luôn hoặc gọi `next()`

Mỗi middleware nhận vào `(req, res, next)` và bắt buộc phải làm **một trong hai việc**:
1. Kết thúc chu kỳ bằng cách gửi response (`res.json(...)`, `res.sendStatus(...)`).
2. Gọi `next()` để chuyển quyền điều khiển sang middleware hoặc route tiếp theo.

Nếu quên cả hai, request sẽ **treo vĩnh viễn** cho tới khi trình duyệt báo timeout!

```mermaid
flowchart LR
  Req["Request"] --> L["Logger / Request ID"]
  L --> P["express.json()"]
  P --> R["Routes (/api/...)"]
  R -->|"Không khớp route"| N404["404 Handler"]
  R -.->|"next(err) / throw"| Err["Error Middleware (4 tham số)"]
  N404 -.->|"next(err)"| Err
```

## Thứ tự đăng ký quyết định tất cả

Express chạy middleware theo đúng thứ tự bạn viết `app.use(...)` từ trên xuống dưới:

```js
import express from 'express';

const app = express();

// 1. Chạy trước mọi route: ghi log và parse JSON
app.use((req, _res, next) => {
  console.log(req.method, req.url);
  next();
});
app.use(express.json({ limit: '100kb' }));

// 2. Các route nghiệp vụ ở giữa
app.get('/ping', (_req, res) => res.json({ ok: true }));

// 3. Handler 404 đặt sau toàn bộ route
app.use((_req, res) => {
  res.status(404).json({ error: 'Not Found' });
});

// 4. Error middleware (4 tham số) luôn đặt cuối cùng
app.use((err, _req, res, _next) => {
  res.status(500).json({ error: err.message });
});
```

Khi một middleware gọi `next(err)` (truyền vào một lỗi khác `undefined`), Express lập tức **nhảy cóc** qua toàn bộ các middleware và route thông thường phía sau, đi thẳng tới **Error Middleware có đúng 4 tham số `(err, req, res, next)`**.

## Chốt kiến thức – Ghi vào vở

- Middleware chạy tuần tự theo thứ tự đăng ký; mỗi middleware phải gửi response hoặc gọi `next()`.
- Gọi `next(err)` giúp nhảy qua các middleware thường để tới thẳng error handler 4 tham số.
- Thứ tự chuẩn: parser/logger ở đầu → routes ở giữa → `404` → error middleware ở cuối cùng.

**Đọc thêm:** [Express: Using middleware](https://expressjs.com/en/guide/using-middleware/) · [Express: Error handling](https://expressjs.com/en/guide/error-handling/)
