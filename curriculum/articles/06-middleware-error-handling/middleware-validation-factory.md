# Tái sử dụng bước kiểm tra dữ liệu

Nếu mỗi route `POST /users`, `PUT /users/:id`, `POST /orders` bạn lại viết lặp lại 15 dòng `if (typeof req.body.email !== 'string') ...`, code sẽ rất dài và dễ sót. Thay vào đó, ta có thể kết hợp **Closure** (đã học ở Module 00) để viết một **Middleware Factory** tái sử dụng cho mọi route.

## Middleware Factory `validate(schema, source)`

Ý tưởng rất đơn giản: viết một hàm nhận vào cấu hình (ví dụ `schema` của Zod và vị trí cần kiểm tra như `'body'`, `'query'`, `'params'`), rồi trả về một middleware `(req, res, next) => ...`:

```js
export function validate(schema, source = 'body') {
  return (req, res, next) => {
    const result = schema.safeParse(req[source]);
    if (!result.success) {
      return res.status(400).json({
        error: 'Dữ liệu đầu vào không hợp lệ',
        details: result.error.issues,
      });
    }

    // Lưu dữ liệu ĐÃ CHUẨN HÓA vào res.locals thay vì gán đè req.query!
    res.locals[source] = result.data;
    return next();
  };
}
```

Khi gắn vào route:

```js
app.post('/users', validate(createUserSchema, 'body'), (req, res) => {
  const cleanUser = res.locals.body; // Đã được trim/ép kiểu/lọc trường thừa
  res.status(201).json(cleanUser);
});
```

Lưu ý quan trọng trên **Express 5**: vì `req.query` là read-only getter, bạn **không được** viết `req[source] = result.data` khi `source === 'query'`. Lưu dữ liệu sạch vào `res.locals[source]` hoạt động nhất quán cho cả `body`, `query` lẫn `params`, đồng thời đảm bảo controller chỉ dùng đúng dữ liệu đã qua kiểm duyệt (loại bỏ các trường thừa nguy hiểm từ client).

## Chốt kiến thức – Ghi vào vở

- Dùng Closure tạo middleware factory `validate(schema, source)` để tái sử dụng logic kiểm tra dữ liệu trên nhiều route.
- Luôn lưu `result.data` đã chuẩn hóa vào `res.locals` thay vì dùng lại dữ liệu thô hoặc gán đè `req.query` (vốn là read-only ở Express 5).

**Đọc thêm:** [Zod: Basics](https://zod.dev/basics) · [Express: Using middleware](https://expressjs.com/en/guide/using-middleware/)
