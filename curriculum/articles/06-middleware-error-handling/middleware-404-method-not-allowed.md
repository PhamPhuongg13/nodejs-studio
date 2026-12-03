# Trả lỗi 404 và 405

Mặc định khi một request gửi tới đường dẫn không tồn tại, Express trả về một trang HTML đơn giản ghi `Cannot GET /abc`. Điều này khá khó chịu nếu ứng dụng của bạn là một **JSON API** — client gọi `response.json()` sẽ bị lỗi parse ngay lập tức!

Tệ hơn nữa, nhiều API trả nhầm `404 Not Found` ngay cả khi đường dẫn `/orders` **có tồn tại**, chỉ là người dùng gửi sai HTTP method (ví dụ gửi `DELETE /orders` thay vì `GET` hoặc `POST`).

## Catch-all `404` trả JSON sạch sẽ

Bằng cách đặt một middleware không có đường dẫn ở **ngay sau toàn bộ các route** (và trước error middleware), mọi request lọt xuống tới đây đều là đường dẫn không tồn tại:

```js
// Đặt sau tất cả app.use('/api/...', ...)
app.use((req, res) => {
  res.status(404).json({
    error: 'Không tìm thấy endpoint',
    path: req.originalUrl,
  });
});
```

## Phân biệt `404 Not Found` và `405 Method Not Allowed`

Khi tài nguyên `/orders` có hỗ trợ `GET` và `POST`, nhưng client gửi `DELETE /orders`:
- Nếu trả `404`: client tưởng nhầm mình gõ sai URL.
- Trả **`405 Method Not Allowed`** kèm header **`Allow: GET, POST`**: client biết ngay URL đúng rồi, chỉ là sai phương thức HTTP và biết ngay những method nào được phép!

```js
function methodNotAllowed(allowedMethods) {
  const allowHeader = allowedMethods.join(', ');
  return (_req, res) => {
    res.set('Allow', allowHeader);
    res.status(405).json({ error: 'Method Not Allowed', allow: allowedMethods });
  };
}

app
  .route('/orders')
  .get(listOrders)
  .post(createOrder)
  .all(methodNotAllowed(['GET', 'POST']));
```

Nhờ `.all(methodNotAllowed(['GET', 'POST']))` đặt cuối chuỗi `app.route('/orders')`, mọi method khác như `PUT` hay `DELETE` trên `/orders` đều nhận về `405` chuẩn mực.

## Chốt kiến thức – Ghi vào vở

- Đặt middleware catch-all trả JSON `404` ngay sau toàn bộ routes để API không trả HTML mặc định của Express.
- Khi URL tồn tại nhưng sai HTTP method, trả `405 Method Not Allowed` kèm header `Allow` liệt kê các method hợp lệ.

**Đọc thêm:** [MDN: 405 Method Not Allowed](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/405) · [Express Routing](https://expressjs.com/en/guide/routing/)
