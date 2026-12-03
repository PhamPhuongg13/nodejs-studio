# Nhận request và gửi response

Trong Express 5, hai đối tượng `req` và `res` kế thừa trực tiếp từ `node:http`, nhưng được bổ sung thêm hàng loạt thuộc tính và phương thức tiện lợi để bạn đọc dữ liệu đầu vào và trả JSON, text hay status code chỉ trong một dòng.

## Bốn nguồn dữ liệu đầu vào trên `req`

| Thuộc tính | Nguồn gốc | Ví dụ URL / Request |
|---|---|---|
| `req.params` | Tham số động trên đường dẫn | `/users/42` → `{ id: '42' }` |
| `req.query` | Chuỗi truy vấn sau dấu `?` | `/users?role=admin` → `{ role: 'admin' }` |
| `req.headers` | HTTP headers (key luôn viết thường) | `req.get('authorization')` |
| `req.body` | Dữ liệu thân request (sau khi gắn parser) | `{ name: 'An' }` |

Tất cả dữ liệu từ bốn nguồn này đều do client gửi lên — luôn kiểm tra và chuẩn hóa kiểu trước khi đưa vào logic nghiệp vụ hay câu truy vấn database.

## Gửi response đúng chuẩn Express 5

Express 5 đã **xóa bỏ** các cú pháp cũ dễ gây nhầm lẫn từ thời Express 3/4 như `res.send(404)` hoặc `res.json(obj, 201)`. Thay vào đó, luôn viết rõ ràng theo chuẩn chuỗi:

```js
app.post('/users', (req, res) => {
  const { name } = req.body ?? {};
  if (typeof name !== 'string' || !name.trim()) {
    return res.status(400).json({ error: 'Thiếu tên người dùng' });
  }

  return res.status(201).json({ id: 'usr_1', name: name.trim() });
});

app.delete('/users/:id', (_req, res) => {
  // Xóa thành công, không có body -> trả 204 No Content
  return res.sendStatus(204);
});
```

Một quy tắc sống còn: **mỗi request chỉ được gửi response đúng một lần**. Hãy dùng `return res.status(...).json(...)` để thoát khỏi hàm ngay sau khi trả lời. Trong error middleware, luôn kiểm tra `if (res.headersSent) return next(err);` để tránh lỗi `ERR_HTTP_HEADERS_SENT` nếu response đã lỡ được gửi trước đó.

## Chốt kiến thức – Ghi vào vở

- Đọc đầu vào từ `req.params`, `req.query`, `req.headers` và `req.body` — luôn validate trước khi sử dụng.
- Dùng `res.status(code).json(data)` hoặc `res.sendStatus(code)` chuẩn Express 5; không dùng `res.send(404)` hay `res.json(obj, status)` đã bị loại bỏ.
- Luôn `return` khi gửi response và kiểm tra `res.headersSent` trong error handler để không ghi đè response đã gửi.

**Đọc thêm:** [Express 5 Response API](https://expressjs.com/en/5x/api/) · [Express 5 Migration Guide](https://expressjs.com/en/guide/migrating-5/)
