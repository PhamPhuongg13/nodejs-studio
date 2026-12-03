# Tạo lỗi riêng cho ứng dụng

Ở Module 05, bạn đã thấy nguyên tắc không truyền `req`/`res` vào lớp Service. Nhưng nếu Service không có `res`, làm sao Service báo cho Controller hoặc Error Middleware biết rằng *"Không tìm thấy đơn hàng"* (`404`) khác với *"Email này đã tồn tại"* (`409`) hay *"Database mất kết nối"* (`500`)?

Câu trả lời là tạo một lớp lỗi riêng **`AppError`** kế thừa từ `Error` chuẩn của JavaScript, mang theo `statusCode` và `code`.

## Thiết kế `AppError` gọn nhẹ

```js
export class AppError extends Error {
  constructor(message, { statusCode = 500, code = 'INTERNAL_ERROR' } = {}) {
    super(message);
    this.name = this.constructor.name;
    this.statusCode = statusCode;
    this.code = code;
    this.isOperational = true;
  }
}

export class NotFoundError extends AppError {
  constructor(message = 'Không tìm thấy tài nguyên') {
    super(message, { statusCode: 404, code: 'NOT_FOUND' });
  }
}

export class ValidationError extends AppError {
  constructor(message = 'Dữ liệu không hợp lệ') {
    super(message, { statusCode: 400, code: 'VALIDATION_ERROR' });
  }
}
```

Không cần tạo hàng chục lớp con rườm rà; chỉ cần một bộ gọn gồm `ValidationError` (400), `UnauthorizedError` (401), `ForbiddenError` (403), `NotFoundError` (404) và `ConflictError` (409) là đủ bao phủ hầu hết mọi tình huống REST API.

## Kết hợp với Global Error Handler

Bên trong Service, bạn chỉ việc `throw new NotFoundError('Đơn hàng không tồn tại')` — hoàn toàn không dính dáng gì tới Express. Ở ngoài cùng, Error Middleware chỉ kiểm tra `err instanceof AppError`:

```js
app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);

  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      error: { code: err.code, message: err.message },
      requestId: req.requestId,
    });
  }

  // Lỗi lạ không lường trước -> log đầy đủ ở server, trả 500 chung cho client
  console.error({ requestId: req.requestId, err });
  return res.status(500).json({
    error: { code: 'INTERNAL_ERROR', message: 'Đã xảy ra lỗi hệ thống' },
    requestId: req.requestId,
  });
});
```

## Chốt kiến thức – Ghi vào vở

- `AppError` mở rộng `Error` với `statusCode`, `code` và `isOperational` giúp Service báo lỗi nghiệp vụ mà không cần import Express.
- Giữ bộ lớp con gọn nhẹ (`400`, `401`, `403`, `404`, `409`).
- Global Error Handler chỉ trả `statusCode` và `message` chi tiết cho `instanceof AppError`, còn mọi lỗi lạ trả `500` chung.

**Đọc thêm:** [MDN: Error](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Error) · [Express: Error handling](https://expressjs.com/en/guide/error-handling/)
