# Ghi log có cấu trúc

`console.log('User login ok')` dễ đọc trên máy cá nhân, nhưng khi ứng dụng chạy trên production với hàng chục nghìn dòng log mỗi phút, bạn không thể lọc nhanh xem lỗi nào thuộc về `requestId` nào, hay mất bao lâu để truy vấn database.

**Structured Logging** (thường dùng thư viện nhẹ và cực nhanh như **`pino`**) ghi mỗi dòng log dưới dạng một **JSON object** có cấu trúc cố định:

```json
{"level":30,"time":1796300000,"requestId":"req-8a2f","method":"POST","path":"/orders","status":201,"msg":"request completed"}
```

## Gắn `requestId` xuyên suốt và ẩn dữ liệu nhạy cảm (`redact`)

1. **Gắn `requestId` tự động**: kết hợp **`AsyncLocalStorage`** (đã học ở Module 03) hoặc Pino child logger (`req.log = logger.child({ requestId })`) để mọi dòng log từ Controller đến Repository đều mang cùng `requestId`.
2. **Redact Secrets**: cấu hình `redact: ['req.headers.authorization', 'req.headers.cookie', '*.password']` trong Pino để tự động thay thế các trường nhạy cảm bằng `"[REDACTED]"` trước khi ghi ra stdout.

## Chốt kiến thức – Ghi vào vở

- Ghi log dạng JSON có schema (`level`, `time`, `requestId`, `msg`) giúp hệ thống log tìm kiếm và truy vết nhanh.
- Dùng `AsyncLocalStorage` hoặc Pino child logger để gắn `requestId` xuyên suốt luồng bất đồng bộ, và luôn redact secrets/tokens trước khi ghi log.

**Đọc thêm:** [Node.js: `AsyncLocalStorage`](https://nodejs.org/api/async_context.html)
