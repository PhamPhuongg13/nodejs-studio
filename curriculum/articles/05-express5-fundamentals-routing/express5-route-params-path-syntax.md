# Tham số trên đường dẫn

Khi xây dựng REST API, bạn không thể viết hàng nghìn route riêng lẻ cho `/tasks/1`, `/tasks/2`, `/tasks/3`. Express cho phép khai báo **route parameters** như `/tasks/:taskId` để bắt gọn phần biến động đó vào `req.params.taskId`.

Nhưng nếu sắp xếp thứ tự route không khéo hoặc dùng cú pháp wildcard cũ từ Express 4, ứng dụng Express 5 của bạn sẽ báo lỗi khởi động hoặc khớp nhầm route.

## Đặt route tĩnh trước route động

Express kiểm tra các route **theo đúng thứ tự bạn đăng ký từ trên xuống dưới**, và dừng lại ở route khớp đầu tiên. Hãy xem lỗi kinh điển sau:

```js
// ❌ Sai thứ tự: '/tasks/new' sẽ bị ':taskId' nuốt mất với taskId = 'new'!
app.get('/tasks/:taskId', (req, res) => res.json({ id: req.params.taskId }));
app.get('/tasks/new', (_req, res) => res.json({ form: true }));
```

Luôn đặt các đường dẫn tĩnh cụ thể **lên trên** đường dẫn có tham số động:

```js
// ✅ Đúng thứ tự
app.get('/tasks/new', (_req, res) => res.json({ form: true }));
app.get('/tasks/:taskId', (req, res) => {
  const taskId = Number(req.params.taskId);
  if (!Number.isInteger(taskId) || taskId <= 0) {
    return res.status(400).json({ error: 'taskId phải là số nguyên dương' });
  }
  return res.json({ id: taskId });
});
```

## Cú pháp mới của Express 5 (`path-to-regexp` v8)

Express 5 nâng cấp bộ khớp đường dẫn lên `path-to-regexp` v8, loại bỏ các ký tự viết tắt mơ hồ dễ gây lỗ hổng ReDoS:

| Nhu cầu | Express 4 (Cũ — lỗi ở v5) | Express 5 (Chuẩn mới) |
|---|---|---|
| Wildcard bắt mọi đường dẫn con | `/*` hoặc `/files/*` | `/*splat` hoặc `/files/*splat` (bắt buộc có tên) |
| Wildcard khớp cả đường dẫn gốc `/` | `/*` | `/{*splat}` |
| Tham số tùy chọn (optional) | `/users/:id?` | `/users{/:id}` (dùng ngoặc nhọn) |

Chú ý: trong Express 5, `req.params.splat` khi khớp nhiều tầng thư mục sẽ là một mảng các đoạn đường dẫn (ví dụ `['docs', 'guide.pdf']`). Và dù khớp bằng cách nào, Express đã tự giải mã URL (`decodeURIComponent`) cho `req.params` — luôn validate lại giá trị nhận được trước khi dùng!

## Chốt kiến thức – Ghi vào vở

- Đặt route tĩnh cụ thể (`/tasks/new`) **trước** route động (`/tasks/:taskId`) để tránh bị nuốt nhầm.
- Express 5 yêu cầu wildcard phải có tên (`/*splat` hoặc `/{*splat}`) và phần tùy chọn viết trong ngoặc nhọn (`/users{/:id}`).
- Luôn kiểm tra và ép kiểu `req.params` sau khi nhận vì giá trị ban đầu luôn là chuỗi.

**Đọc thêm:** [Express Routing](https://expressjs.com/en/guide/routing/) · [Express 5 Migration Guide](https://expressjs.com/en/guide/migrating-5/)
