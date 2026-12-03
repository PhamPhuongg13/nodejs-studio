# Thực hành: API không dùng framework

Trước khi bước sang Express 5 ở Module 05, bài thực hành này giúp bạn ghép toàn bộ kiến thức của Module 04 — `node:http`, WHATWG `URL`, đọc body có giới hạn byte, HTTP status code chuẩn và tách logic định tuyến — để tạo thành một REST API hoàn chỉnh không cần bất kỳ thư viện ngoài nào.

## Tách hàm `route` thuần khỏi `http.createServer`

Nếu nhồi toàn bộ `if/else` xử lý route, đọc JSON và thao tác dữ liệu vào thẳng callback của `http.createServer`, code sẽ rất rối và khó viết unit test. Cách tổ chức sạch là tạo một hàm `createApp()` trả về request handler `(req, res) => ...`, trong đó dữ liệu tạm được giữ trong một `Map` theo từng instance (nhờ vậy mỗi bài test tạo một `createApp()` sạch sẽ, không dính dữ liệu của test trước):

```js
import http from 'node:http';

function sendJson(res, statusCode, data) {
  res.writeHead(statusCode, { 'content-type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(data));
}

export function createApp() {
  const items = new Map();

  return async function handleRequest(req, res) {
    const method = req.method ?? 'GET';
    const { pathname } = new URL(req.url ?? '/', 'http://localhost');

    if (pathname === '/items' && method === 'GET') {
      return sendJson(res, 200, [...items.values()]);
    }

    if (pathname === '/items') {
      return sendJson(res, 405, { error: 'Method Not Allowed' });
    }

    return sendJson(res, 404, { error: 'Not Found' });
  };
}
```

## Quy chuẩn Status Code cho CRUD nhất quán

Khi mở rộng đầy đủ các nhánh `GET`, `POST`, `DELETE` cho `/items` và `/items/:id`:
- **`200 OK`**: lấy danh sách hoặc chi tiết item thành công.
- **`201 Created`**: tạo mới item thành công (`POST /items`).
- **`204 No Content`**: xóa thành công (`DELETE /items/:id`), gọi `res.writeHead(204); res.end();` **không gửi body**.
- **`400 Bad Request`**: JSON gửi lên sai cú pháp (`JSON.parse` lỗi) hoặc thiếu trường bắt buộc.
- **`404 Not Found`**: đường dẫn không tồn tại hoặc ID không có trong `Map`.
- **`405 Method Not Allowed`**: đúng đường dẫn `/items` nhưng sai method (ví dụ gửi `DELETE /items`).

Và nhớ: lưu dữ liệu trong `Map` trên RAM chỉ phục vụ bài lab học cơ chế HTTP; khi tắt tiến trình mọi thứ sẽ biến mất. Sang các module sau, bạn sẽ thay `Map` bằng database thật (SQLite / PostgreSQL) và bổ sung lớp xác thực.

## Chốt kiến thức – Ghi vào vở

- Tách hàm `createApp()` (với state cục bộ) khỏi `server.listen()` giúp kiểm thử HTTP API gọn nhẹ, không đụng port cố định.
- Trả nhất quán `200`/`201`/`204` cho CRUD, `400` cho JSON/input lỗi, `404` khi thiếu tài nguyên và `405` khi sai method.
- `Map` trong bộ nhớ chỉ dùng cho lab/test; ứng dụng thật cần database bền vững và xác thực.

**Đọc thêm:** [Node.js: Anatomy of an HTTP Transaction](https://nodejs.org/learn/http/anatomy-of-an-http-transaction) · [Node.js: HTTP](https://nodejs.org/api/http.html)
