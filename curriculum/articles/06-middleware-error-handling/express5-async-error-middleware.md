# Bắt lỗi bất đồng bộ trong Express 5

Ở Express 4 cũ, xử lý lỗi trong các route `async/await` là một cơn ác mộng nhỏ: chỉ cần quên bọc `try/catch` ở một route, Promise bị reject sẽ không tới được error middleware và làm treo request hoặc sập server.

Từ **Express 5**, cơ chế này đã được giải quyết tận gốc: mọi lỗi `throw` đồng bộ hoặc Promise bị reject bên trong `async` route/middleware đều được Express **tự động chuyển thẳng tới Error-Handling Middleware**.

## Quy tắc bắt buộc của Error Middleware: Đúng 4 tham số

Express nhận diện đâu là middleware xử lý lỗi dựa vào **số lượng tham số** của hàm (`fn.length === 4`). Bạn bắt buộc phải khai báo đủ `(err, req, res, next)`, kể cả khi không dùng tới `next`:

```js
// Đặt SAU toàn bộ routes và 404 handler
app.use((err, req, res, next) => {
  if (res.headersSent) {
    return next(err); // Giao lại cho Express xử lý nếu header đã lỡ gửi
  }

  // Bắt lỗi JSON sai cú pháp từ express.json()
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      error: 'JSON không hợp lệ',
      requestId: req.requestId,
    });
  }

  const statusCode = err.statusCode ?? 500;
  const message = statusCode < 500 ? err.message : 'Lỗi hệ thống nội bộ';

  return res.status(statusCode).json({
    error: message,
    requestId: req.requestId,
  });
});
```

## Ba điều luôn kiểm tra trong Error Middleware

1. **Vị trí đặt**: luôn đặt error middleware **sau cùng** (sau cả các router và handler `404`), nếu đặt phía trên thì các route bên dưới sẽ không đẩy lỗi vào được.
2. **Kiểm tra `res.headersSent`**: nếu một route streaming đã gửi `200 OK` rồi mới gặp lỗi giữa chừng, không thể đổi sang `500` được nữa — gọi `return next(err)` để Express đóng kết nối mặc định.
3. **Ẩn chi tiết nội bộ ở production**: với lỗi `500` bất ngờ, không bao giờ gửi `err.stack` hay câu SQL lỗi về cho client; chỉ trả thông điệp chung kèm `requestId` để người dùng báo lại khi cần hỗ trợ.

## Chốt kiến thức – Ghi vào vở

- Express 5 tự động bắt rejected Promise trong `async` route/middleware mà không cần `express-async-errors` hay bọc `try/catch` lặp lại.
- Error Middleware **bắt buộc** có đúng 4 tham số `(err, req, res, next)` và phải đặt sau toàn bộ route lẫn `404` handler.
- Kiểm tra `res.headersSent`, bắt `SyntaxError` (400) từ `express.json()`, và ẩn stack trace của lỗi `500` khi trả về cho client.

**Đọc thêm:** [Express: Error handling](https://expressjs.com/en/guide/error-handling/) · [Express 5 Migration Guide](https://expressjs.com/en/guide/migrating-5/)
