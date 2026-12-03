# Nâng cấp lên Express 5

Nhiều dự án doanh nghiệp hoặc khóa học trên mạng vẫn đang viết theo Express 4. Khi bạn tiếp quản hoặc nâng cấp một codebase cũ lên **Express 5** (chạy trên Node.js 24), có một danh sách ngắn các thay đổi phá vỡ tương thích (*breaking changes*) cần rà soát có hệ thống để tránh lỗi âm thầm.

## Checklist 4 điểm cốt lõi khi nâng cấp Express 4 → Express 5

| Hạng mục | Express 4 (Cũ) | Express 5 (Mới) |
|---|---|---|
| Gửi status kèm body | `res.send(404)` hoặc `res.json(obj, 201)` | `res.sendStatus(404)` và `res.status(201).json(obj)` |
| Wildcard & Optional route | `/*`, `/users/:id?` | `/*splat`, `/{*splat}`, `/users{/:id}` |
| `req.query` | Parser `"extended"`, có thể gán lại `req.query = ...` | Mặc định `"simple"`, **read-only getter** |
| Lỗi trong `async` route | Cần bọc `try/catch` + `next(err)` thủ công | Tự động chuyển Promise rejected tới error middleware |

## Áp dụng thực tế khi migrate

1. **Tìm và thay thế chữ ký `res` cũ**: grep toàn bộ dự án các chỗ gọi `res.send(<số>)`, `res.json(body, status)`, `res.redirect(status, url)` ngược thứ tự (Express 5 yêu cầu `res.redirect(status, url)` không còn đảo ngược, và xóa `res.sendfile` chữ thường thay bằng `res.sendFile`).
2. **Kiểm tra lại toàn bộ chuỗi route**: mọi `app.get('*', ...)` (thường dùng làm fallback cho SPA) phải đổi thành `app.get('/{*splat}', ...)` để khởi động được với `path-to-regexp` v8.
3. **Kiểm tra `req.query`**: nếu API cũ dựa vào `?filter[status]=active` để tạo nested object, hãy bật lại `app.set('query parser', 'extended')` hoặc chuyển sang dùng flat query params. Nếu có middleware từng gán `req.query = ...`, hãy đổi sang lưu vào `res.locals.validatedQuery`.
4. **Dọn bớt wrapper `asyncHandler`**: sau khi chạy ổn định trên Express 5, bạn không cần bọc mọi route bằng helper `catchAsync` nữa vì Express 5 đã hỗ trợ `async` route tự nhiên.

## Chốt kiến thức – Ghi vào vở

- Đổi `res.send(404)` / `res.json(obj, status)` sang `res.sendStatus(404)` và `res.status(status).json(obj)`.
- Cập nhật wildcard/optional route theo `path-to-regexp` v8 (`/*splat`, `/{*splat}`, `/users{/:id}`).
- Lưu ý `req.query` mặc định là `"simple"` và chỉ đọc (read-only); tận dụng tính năng tự bắt lỗi `async` route của Express 5.

**Đọc thêm:** [Express 5 Migration Guide](https://expressjs.com/en/guide/migrating-5/) · [Express 5 API](https://expressjs.com/en/5x/api/)
