# Phân biệt lỗi thường gặp và lỗi lập trình

Không phải lỗi nào xảy ra trên backend cũng giống nhau. Nếu khách hàng gửi thiếu email, đó là tình huống bình thường mà API phải trả `400` kèm hướng dẫn sửa. Nhưng nếu bạn gõ sai tên biến làm crash hàm xử lý (`TypeError: Cannot read properties of undefined`), đó là lỗi lập trình (**bug**) — người dùng không cần và không được phép nhìn thấy stack trace nội bộ của server.

## Operational Error vs Programmer Error

| Tiêu chí | Operational Error (Lỗi vận hành) | Programmer Error (Lỗi lập trình / Bug) |
|---|---|---|
| Bản chất | Tình huống dự đoán được lúc chạy | Sai sót trong code của lập trình viên |
| Ví dụ | Input sai, không tìm thấy ID, mạng timeout, hết hạn token | Truy cập property của `undefined`, lỗi cú pháp, chia cho 0 logic sai |
| Phản hồi HTTP | `4xx` (hoặc `503` nếu dịch vụ ngoài sập) kèm thông điệp rõ | `500 Internal Server Error` với thông điệp chung |
| Xử lý nội bộ | Ghi log mức `warn`/`info`, server chạy tiếp bình thường | Ghi log đầy đủ kèm `stack` và `requestId` để dev sửa code |

## Bảo mật trong Error Middleware

```js
app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);

  const isOperational = err?.isOperational === true;
  const statusCode = isOperational ? err.statusCode : 500;

  if (!isOperational) {
    // Log đầy đủ ở phía server (chỉ metadata an toàn, KHÔNG log req.headers/body thô)
    console.error('[BUG]', { requestId: req.requestId, message: err.message, stack: err.stack });
  }

  return res.status(statusCode).json({
    error: isOperational ? err.message : 'Lỗi hệ thống nội bộ',
    requestId: req.requestId,
  });
});
```

Luôn kiểm tra `if (res.headersSent) return next(err);` ở dòng đầu tiên, không bao giờ gửi `err.stack` xuống client ở môi trường production, và không log nguyên object `req` vì có thể làm rò rỉ token hoặc mật khẩu vào hệ thống log.

## Chốt kiến thức – Ghi vào vở

- **Operational error** (input sai, 404, timeout) trả `4xx` rõ ràng; **Programmer error** (bug) trả `500` và ẩn stack trace ở production.
- Luôn kiểm tra `res.headersSent` đầu error middleware.
- Không log nguyên object `req` chứa credential; log `requestId` và thông tin an toàn để truy vết.

**Đọc thêm:** [Express: Error handling](https://expressjs.com/en/guide/error-handling/) · [Node.js: Errors](https://nodejs.org/api/errors.html)
