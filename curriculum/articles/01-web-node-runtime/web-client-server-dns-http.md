# Trình duyệt giao tiếp với server

Bạn nhập `https://api.example.com/users` và thấy JSON hiện ra. Từ lúc nhấn Enter đến khi nhận response, client phải tìm địa chỉ server, mở kết nối và trao đổi theo một giao thức. Hiểu hành trình này giúp bạn phân biệt lỗi DNS, lỗi kết nối và lỗi HTTP khi debug backend.

## Ai hỏi, ai đáp?

**Client** là bên khởi tạo request: trình duyệt, ứng dụng điện thoại hoặc chương trình Node.js. **Server** nhận request, xử lý rồi trả response.

Một HTTP request thường gồm:

- **Method**: hành động như GET, POST, PUT/PATCH hoặc DELETE.
- **URL**: tài nguyên cần truy cập, ví dụ `/users/42`.
- **Headers**: metadata như kiểu dữ liệu, xác thực hoặc cookie.
- **Body**: dữ liệu tùy chọn, thường có ở POST/PATCH.

Response có **status**, headers và body. Body có thể là JSON, HTML, ảnh hoặc file; HTTP không đồng nghĩa với HTML.

## Bước 1 — DNS tìm IP

Máy tính cần địa chỉ IP để kết nối. DNS (Domain Name System) phân giải tên miền như `api.example.com` thành địa chỉ IP. Trình duyệt có thể dùng cache trước; nếu cần hỏi resolver thì truy vấn qua hệ thống DNS.

DNS chỉ tìm địa chỉ. Nó không tải trang và không xử lý HTTP. Nếu phân giải tên miền thất bại, request chưa tới được bước trao đổi HTTP.

## Bước 2 — mở đường truyền và bảo vệ kết nối

Sau khi có địa chỉ, client tạo kết nối vận chuyển. HTTP/1.1 và HTTP/2 thường chạy trên TCP; HTTP/3 dùng QUIC. Các giao thức vận chuyển đảm nhiệm cách đưa dữ liệu giữa hai đầu.

Với HTTPS, TLS bảo vệ kết nối bằng mã hóa và xác thực server thông qua chứng chỉ. TLS không thay thế HTTP: nó bảo vệ kênh mà HTTP dùng để gửi request và nhận response.

## Bước 3 — gửi HTTP request

Một request HTTP/1.1 đơn giản có thể trông như sau:

```http
GET /users/42 HTTP/1.1
Host: api.example.com
Accept: application/json
```

Server xử lý rồi trả response:

```http
HTTP/1.1 200 OK
Content-Type: application/json

{ "id": 42, "name": "An" }
```

Client hỏi, server đáp. Trình duyệt có thể gửi nhiều request cho HTML, CSS, JavaScript và API; chúng có thể dùng lại kết nối để giảm chi phí mở kết nối.

## Tách URL và status khi viết client

Trong Node.js hiện đại, `fetch` cho phép gửi request và đọc response. Status và body là hai phần riêng:

```js
const response = await fetch('https://api.example.com/users/42');
console.log(response.status); // 200
const data = await response.json();
console.log(data.name); // 'An'
```

Với status lỗi, response vẫn có thể có body giải thích. `fetch` không tự reject chỉ vì nhận status như 404; hãy đọc `response.ok` hoặc `response.status` để quyết định:

```js
const response = await fetch('https://httpbin.org/status/404');
console.log(response.status); // 404
console.log(response.ok);    // false
const body = await response.text();
```

WHATWG `URL` giúp tách chuỗi URL thành các phần:

```js
const url = new URL('https://api.example.com:8080/users/42?active=true#top');
console.log(url.protocol); // 'https:'
console.log(url.hostname); // 'api.example.com'
console.log(url.port);     // '8080'
console.log(url.pathname); // '/users/42'
console.log(url.search);   // '?active=true'
console.log(url.hash);     // '#top'
```

## Bài Code — đúng ID của lộ trình

**`exercise-1` — Viết describeRequest(method, url).** Trả object `{ method: chữ hoa, host: hostname, path: pathname }`. URL phải tuyệt đối và hợp lệ. Tệp `index.js`:

```js
export function describeRequest(method, url) {
  // Dùng WHATWG URL.
}
```

Bài tập cần dùng class `URL` để phân tích địa chỉ và chuẩn hóa method sang chữ hoa. Gợi ý: thử ví dụ đầu tiên rồi xét trường hợp biên. Giữ nguyên tên bài và ID để tiến độ trong app tiếp tục khớp.

## Video

[How the Web Really Works! DNS, HTTP & HTTPS](https://www.youtube.com/watch?v=PANUQGHgxCI), Thapa Technical. Metadata video trong lộ trình là `METADATA_ONLY`; ngày phát và thời lượng chưa được xác minh. Tài liệu HTTP và DNS bên dưới là nguồn tham chiếu.

## Quiz — câu hỏi và đáp án theo lộ trình

### q1 · DNS giải quyết việc gì?

- a. Chọn HTTP status
- b. Parse JSON body
- c. Tìm địa chỉ IP cho tên miền **(đúng)**
- d. Mã hóa TLS

Giải thích: DNS tra địa chỉ cho hostname; HTTP mô tả request và response.

### q2 · Trong HTTP, status thuộc về gì?

- a. URL fragment
- b. DNS record
- c. TCP port
- d. Response **(đúng)**

Giải thích: server đặt status code trong response để báo kết quả xử lý.

### q3 · HTTPS thêm lớp nào?

- a. TLS **(đúng)**
- b. CSV
- c. npm
- d. ESM

Giải thích: HTTPS dùng TLS để bảo vệ kết nối; TLS không thay thế HTTP.

### q4 · Một request HTTP có thể gồm gì?

- a. Chỉ HTML
- b. Method, URL, headers, body **(đúng)**
- c. Chỉ IP
- d. Chỉ status

Giải thích: request có method, URL, headers và body tùy chọn; status thuộc response.

### q5 · HTTP/3 thường dùng transport nào?

- a. FTP
- b. SMTP
- c. QUIC **(đúng)**
- d. SQLite

Giải thích: HTTP/3 chạy trên QUIC; HTTP/1.1 và HTTP/2 thường dùng TCP.

## Chốt kiến thức – Ghi vào vở

- Client gửi request; server trả response. Status là một phần của response.
- DNS tra tên miền thành IP; nó không tải trang hay xử lý HTTP.
- TCP hoặc QUIC vận chuyển dữ liệu; TLS bảo vệ kết nối HTTPS.
- HTTP định nghĩa request/response; body không chỉ có HTML.

## Đọc thêm

- [MDN: HTTP overview](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Overview)
- [MDN: DNS](https://developer.mozilla.org/en-US/docs/Glossary/DNS)
- [Node.js: Fetch API](https://nodejs.org/api/globals.html#fetch)
- [MDN: URL](https://developer.mozilla.org/en-US/docs/Web/API/URL)

