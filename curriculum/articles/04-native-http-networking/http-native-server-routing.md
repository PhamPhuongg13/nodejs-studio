# Tạo server HTTP bằng Node.js

Trước khi dùng Express hay bất kỳ framework nào, bạn nên tự tay dựng một HTTP server hoàn toàn bằng `node:http`. Việc này chỉ mất khoảng 20 dòng code nhưng giúp bạn nhìn thấy rõ mọi thứ mà framework thường làm ngầm giúp bạn: phân tích URL, định tuyến theo `method + pathname`, đọc body và đóng kết nối sạch sẽ.

## Phân tích URL bằng WHATWG `URL`, không dùng `url.parse()` cũ

Trong các bài hướng dẫn Node.js cũ, bạn có thể thấy `require('url').parse(req.url, true)`. Trên **Node.js 24 LTS**, `url.parse()` đã bị đánh dấu deprecated vì có nhiều điểm không đồng nhất với chuẩn trình duyệt dễ gây lỗi bảo mật khi xử lý URL lạ.

Thay vào đó, luôn dùng lớp **`URL`** chuẩn WHATWG (kết hợp `req.headers.host` hoặc một base cố định như `'http://localhost'` để làm base):

```js
import http from 'node:http';

const server = http.createServer((req, res) => {
  const method = req.method ?? 'GET';
  const parsedUrl = new URL(req.url ?? '/', 'http://localhost');

  if (method === 'GET' && parsedUrl.pathname === '/health') {
    res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ status: 'ok' }));
    return;
  }

  if (method === 'GET' && parsedUrl.pathname === '/search') {
    const keyword = parsedUrl.searchParams.get('q') ?? '';
    res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ keyword }));
    return;
  }

  res.writeHead(404, { 'content-type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify({ error: 'Not Found' }));
});
```

Sử dụng `'http://localhost'` làm base cho `new URL(req.url, 'http://localhost')` còn giúp tránh một lỗ hổng phổ biến: không tin tưởng mù quáng vào `req.headers.host` do client tự gửi lên.

## Đọc request body bằng `for await...of`

Thay vì gắn `req.on('data', ...)` và `req.on('end', ...)` thủ công rồi tự lo lỗi rò rỉ, bạn có thể đọc `req` như một async iterable bằng `for await (const chunk of req)` — gọn hơn, tự nhiên với `async/await` và dễ đặt giới hạn dung lượng ngay trong vòng lặp (chúng ta sẽ đi sâu ở bài tiếp theo).

Cuối cùng, nhớ luôn gắn `server.listen(port, '127.0.0.1')` trong môi trường local/test để tránh mở cổng ra ngoài khi chưa cần thiết, và gọi `server.close()` khi cần tắt server gọn gàng.

## Chốt kiến thức – Ghi vào vở

- Dùng `http.createServer((req, res) => ...)` để xử lý HTTP request trực tiếp bằng `node:http`.
- Luôn dùng `new URL(req.url, 'http://localhost')` chuẩn WHATWG thay cho `url.parse()` đã deprecated.
- Định tuyến cơ bản dựa trên cặp `req.method` và `parsedUrl.pathname`; đọc query bằng `parsedUrl.searchParams`.

**Đọc thêm:** [Node.js: Anatomy of an HTTP Transaction](https://nodejs.org/en/learn/http/anatomy-of-an-http-transaction) · [Node.js: HTTP](https://nodejs.org/api/http.html)
