# Đọc dữ liệu JSON và form

Khi client gửi `POST` hoặc `PUT` kèm dữ liệu trong body, mặc định Express **không** tự đọc `req.body` — nếu bạn truy cập ngay `req.body`, giá trị sẽ là `undefined`. Để Express đọc luồng byte từ `req` và chuyển thành object JavaScript, bạn cần đăng ký **body-parser middleware** trước các route.

## `express.json()` và `express.urlencoded()` với giới hạn `limit`

Hai định dạng phổ biến nhất là JSON (từ SPA, mobile app, API client) và URL-encoded form (từ `<form>` HTML truyền thống):

```js
import express from 'express';

const app = express();

// Luôn đặt giới hạn kích thước body để bảo vệ RAM
app.use(express.json({ limit: '100kb' }));
app.use(express.urlencoded({ extended: false, limit: '100kb' }));

app.post('/orders', (req, res) => {
  if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
    return res.status(400).json({ error: 'Body phải là một JSON object hợp lệ' });
  }

  return res.status(201).json({ received: req.body });
});
```

Tại sao phải ghi rõ `{ limit: '100kb' }` và `extended: false`?
- **Giới hạn `limit`**: nếu client gửi payload vượt ngưỡng (ví dụ 5 MB), Express ngắt ngay và trả về **`413 Payload Too Large`**, bảo vệ server khỏi tấn công tràn bộ nhớ.
- **`extended: false`**: dùng parser đơn giản cho form phẳng; chỉ bật `extended: true` nếu form thực sự có cấu trúc lồng nhau phức tạp.

## Body parser chỉ giải mã cú pháp, KHÔNG kiểm tra nghiệp vụ

Nếu client gửi JSON hợp lệ nhưng sai kiểu dữ liệu mong đợi — ví dụ gửi một mảng `[1, 2, 3]` hoặc `{ price: "miễn phí" }` — `express.json()` vẫn cho đi qua bình thường! Việc xác thực cấu trúc dữ liệu (`typeof`, trường bắt buộc, giá trị âm/dương, dùng Zod/schema) vẫn là trách nhiệm của tầng validation ngay sau đó.

Ngoài ra, nếu client gửi JSON bị hỏng cú pháp (`{ "name": `), `express.json()` sẽ chuyển một `SyntaxError` (có `err.status = 400`) xuống error middleware của bạn để bạn trả về `400 Bad Request` gọn gàng.

## Chốt kiến thức – Ghi vào vở

- Đăng ký `express.json({ limit })` và `express.urlencoded({ extended: false, limit })` **trước** các route cần đọc `req.body`.
- Đặt `limit` hợp lý (ví dụ `'100kb'`) để ngắt sớm payload quá lớn với mã `413`.
- Body parser chỉ parse bytes thành JSON/object; luôn kiểm tra kiểu và ràng buộc của `req.body` trước khi xử lý nghiệp vụ.

**Đọc thêm:** [Express 5 API](https://expressjs.com/en/5x/api/) · [Express Using Middleware](https://expressjs.com/en/guide/using-middleware/)
