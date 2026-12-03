# Một request HTTP gồm những gì?

Khi trình duyệt hoặc ứng dụng mobile gọi vào backend Node.js của bạn, cuộc hội thoại giữa hai máy luôn diễn ra theo một cặp: client gửi **HTTP Request** và server trả lại **HTTP Response**. Toàn bộ vòng đời đó trong Node.js được gọi là một **HTTP Transaction**.

Dù sau này bạn dùng Express hay Fastify, mọi framework đều được xây dựng ngay trên `IncomingMessage` (`req`) và `ServerResponse` (`res`) của module gốc `node:http`.

## `req` là Readable Stream, `res` là Writable Stream

Khi `http.createServer((req, res) => ...)` nhận được một kết nối hợp lệ, Node.js tạo ra hai đối tượng:
- **`req` (`http.IncomingMessage`)**: là một **Readable Stream**. Ngay khi callback vừa chạy, phần đầu gói tin (method, URL, headers) đã sẵn sàng để đọc qua `req.method`, `req.url`, `req.headers`; còn phần **body** (nếu có) sẽ chảy tới dần qua các chunk.
- **`res` (`http.ServerResponse`)**: là một **Writable Stream**. Bạn thiết lập status code và headers trước, rồi ghi dữ liệu trả về qua `res.end(...)`.

```js
import http from 'node:http';

const server = http.createServer((req, res) => {
  const { method, url, headers } = req;

  // Luôn đặt status và headers TRƯỚC khi gửi body
  res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify({ method, url, host: headers.host }));
});

server.listen(3000, '127.0.0.1');
```

Nếu bạn gọi `res.write('...')` trước rồi mới gọi `res.setHeader(...)`, Node.js sẽ ném lỗi `ERR_HTTP_HEADERS_SENT` vì phần header đã được đẩy xuống mạng mất rồi! Và nếu quên gọi `res.end()`, trình duyệt phía client sẽ quay vòng chờ mãi cho tới khi hết timeout.

## Các HTTP Method thông dụng và ý nghĩa của chúng

| Method | Mục đích chuẩn | Có body? | Gây thay đổi dữ liệu? |
|---|---|---|---|
| `GET` | Đọc tài nguyên | Không nên | Không (an toàn, có thể cache) |
| `HEAD` | Giống `GET` nhưng **chỉ lấy headers, không trả body** | Không | Không |
| `POST` | Tạo tài nguyên mới hoặc kích hoạt xử lý | Có | Có |
| `PUT` | Thay thế **toàn bộ** tài nguyên tại URL | Có | Có |
| `PATCH` | Cập nhật **một phần** tài nguyên | Có | Có |
| `DELETE` | Xóa tài nguyên | Tùy chọn | Có |

Trong `req.headers`, Node.js tự động chuyển mọi tên header về chữ thường (ví dụ `'content-type'`, `'authorization'`), giúp bạn truy cập nhất quán bất kể client gửi `Content-Type` hay `content-type`.

## Chốt kiến thức – Ghi vào vở

- Một HTTP transaction gồm `req` (`IncomingMessage`, Readable stream) và `res` (`ServerResponse`, Writable stream).
- `GET` và `HEAD` dùng để đọc không gây tác dụng phụ (`HEAD` không trả body); `POST`, `PUT`, `PATCH`, `DELETE` dùng cho thao tác thay đổi dữ liệu.
- Luôn đặt status/headers trước khi gửi body và luôn gọi `res.end()` để khép lại response.

**Đọc thêm:** [Node.js: Anatomy of an HTTP Transaction](https://nodejs.org/learn/http/anatomy-of-an-http-transaction) · [MDN: HTTP Methods](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Methods)
