# Hiểu cấu trúc URL

Backend có thể nhận request như `GET /users?page=2&sort=name`. Để biết người dùng muốn trang nào hoặc sắp xếp ra sao, ta cần tách URL thành phần. Tự dùng `split('?')` rồi `split('&')` sẽ dễ sai khi query có ký tự mã hóa hoặc khóa lặp. JavaScript đã có chuẩn WHATWG `URL` và `URLSearchParams` để xử lý việc này.

## URL gồm các phần nào?

Xét URL:

```text
https://api.example.com:8080/users/42?active=true#top
```

- **Scheme**: `https:` — giao thức.
- **Hostname**: `api.example.com` — tên máy chủ.
- **Port**: `8080` — cổng kết nối.
- **Pathname**: `/users/42` — đường dẫn tài nguyên.
- **Search**: `?active=true` — query string.
- **Hash**: `#top` — fragment phía client.

Fragment sau `#` thường không được gửi trong HTTP request. Trình duyệt có thể dùng nó để cuộn đến một phần trang hoặc định tuyến trong ứng dụng.

## Origin và giới hạn an toàn

**Origin** gồm scheme, hostname và port. Vì vậy `https://a.com/x` và `https://a.com/y` cùng origin; pathname và query không thuộc origin. Trình duyệt dựa vào origin khi thực thi same-origin policy và CORS.

Một chuỗi parse được không có nghĩa là địa chỉ an toàn để truy cập. Nếu URL do người dùng cung cấp, cần kiểm tra protocol và hostname được phép. `https://evil.com` vẫn là URL hợp lệ về cú pháp.

## Dùng URLSearchParams thay vì tự tách chuỗi

```js
const url = new URL(
  'https://api.example.com:8080/users/42?active=true&tag=node#top'
);

console.log(url.protocol);                    // 'https:'
console.log(url.hostname);                    // 'api.example.com'
console.log(url.port);                        // '8080'
console.log(url.pathname);                    // '/users/42'
console.log(url.searchParams.get('active'));   // 'true'
console.log(url.hash);                        // '#top'
```

`URLSearchParams` xử lý percent-encoding, khoảng trắng và query lặp:

```js
const url = new URL('https://a.com/s?q=node%20js&tag=backend&tag=api');

console.log(url.searchParams.get('q'));       // 'node js'
console.log(url.searchParams.getAll('tag'));  // [ 'backend', 'api' ]
console.log(url.searchParams.has('missing')); // false
```

`get()` đọc một giá trị; `getAll()` giữ mọi giá trị của khóa lặp. Tự tách query sẽ buộc bạn tự decode và tự xử lý trường hợp khóa trùng.

## Giải quyết đường dẫn tương đối

Hàm `new URL(input, base)` nhận URL tương đối và địa chỉ gốc:

```js
const base = 'https://api.example.com/admin/users';

console.log(new URL('orders', base).href);
// https://api.example.com/admin/orders
console.log(new URL('?page=2', base).href);
// https://api.example.com/admin/users?page=2
console.log(new URL('/x', base).href);
// https://api.example.com/x
```

Đường dẫn không có dấu slash đầu được resolve theo thư mục hiện tại; dấu slash đầu bắt đầu từ root của host. Cách này tương tự việc trình duyệt giải quyết link tương đối.

## Bài Code — giữ nguyên ID

**`exercise-1` — Viết getPage(input).** Đọc tham số `page` từ URL tuyệt đối. Trả số nguyên dương; nếu thiếu hoặc không hợp lệ thì mặc định là 1. Tệp `index.js`:

```js
export function getPage(input) {
  // Đọc URLSearchParams.
}
```

Gợi ý: dùng `new URL(input)` và `searchParams`. Hãy xét chuỗi rỗng, số thập phân, số âm và giá trị không phải số trước khi chấp nhận kết quả.

## Quiz — ID và đáp án theo lộ trình

### q1 · Hash của URL có gửi trong HTTP request không?

- a. Không **(đúng)**
- b. Luôn có
- c. Chỉ POST
- d. Chỉ HTTPS

Giải thích: fragment sau # được xử lý phía client và thường không nằm trong request target gửi server.

### q2 · Đọc query nên dùng gì?

- a. split("&")
- b. URLSearchParams **(đúng)**
- c. JSON.parse
- d. path.join

Giải thích: URLSearchParams xử lý mã hóa phần trăm và khóa lặp; split thủ công dễ sai.

### q3 · Origin gồm những phần nào?

- a. Query và hash
- b. Path và hash
- c. Scheme, host và port **(đúng)**
- d. Chỉ hostname

Giải thích: path và query không thuộc origin.

### q4 · new URL(relative, base) làm gì?

- a. Mã hóa body
- b. Tạo DNS record
- c. Gửi request
- d. Resolve relative theo base **(đúng)**

Giải thích: base cho phép giải quyết đường dẫn tương đối thành URL tuyệt đối.

## Chốt kiến thức – Ghi vào vở

- URL có scheme, hostname, port, pathname, query và hash; hash xử lý ở client.
- Origin gồm scheme + host + port.
- Dùng `URL` và `URLSearchParams`, không tự chia query bằng chuỗi.
- Parse thành công chưa đủ để tin URL; kiểm tra scheme và hostname nếu input không đáng tin.

## Đọc thêm

- [MDN: URL](https://developer.mozilla.org/en-US/docs/Web/API/URL)
- [MDN: URLSearchParams](https://developer.mozilla.org/en-US/docs/Web/API/URLSearchParams)

