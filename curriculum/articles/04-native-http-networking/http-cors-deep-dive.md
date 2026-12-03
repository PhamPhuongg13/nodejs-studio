# Hiểu CORS

Khi bạn làm frontend chạy ở `http://localhost:5173` gọi API Node.js ở `http://localhost:3000`, trình duyệt bỗng chặn đứng kết quả và báo lỗi đỏ lòm: `blocked by CORS policy`. Nhưng cùng API đó, bạn thử gọi bằng `curl` hoặc Postman lại chạy ngon lành! Tại sao vậy?

Vì **CORS** (*Cross-Origin Resource Sharing*) là **cơ chế bảo vệ của trình duyệt**, không phải tường lửa của server. Trình duyệt mặc định áp dụng *Same-Origin Policy*: một trang web ở origin A không được phép đọc dữ liệu trả về từ origin B (khác scheme, host hoặc port), trừ khi server B gửi kèm các header CORS cho phép rõ ràng.

## Preflight `OPTIONS` hoạt động như thế nào?

Với những request đơn giản (`GET`, `HEAD`, `POST` thông thường), trình duyệt gửi thẳng request rồi kiểm tra header `Access-Control-Allow-Origin` trong response. Nhưng nếu request có method như `PUT`/`DELETE` hoặc gửi header tùy chỉnh như `Authorization`, `Content-Type: application/json`, trình duyệt sẽ gửi một request hỏi thăm gọi là **Preflight (`OPTIONS`)** trước khi gửi request thật:

```mermaid
sequenceDiagram
  participant B as Trình duyệt (localhost:5173)
  participant S as API Server (localhost:3000)
  B->>S: OPTIONS /orders (Origin, Access-Control-Request-Method: POST)
  S-->>B: 204 No Content (Access-Control-Allow-Origin, Allow-Methods, Allow-Headers)
  B->>S: POST /orders (request thật)
  S-->>B: 201 Created (Access-Control-Allow-Origin)
```

## Cấu hình CORS an toàn: Không dùng `*` kèm `credentials`

Một sai lầm kinh điển là đặt `Access-Control-Allow-Origin: *` cho mọi thứ, rồi khi cần gửi cookie (`credentials: 'include'`) thì trình duyệt từ chối. Chuẩn CORS **cấm tuyệt đối** dùng dấu `*` khi `Access-Control-Allow-Credentials: true`.

Cách làm đúng là đối chiếu `req.headers.origin` với danh sách **allowlist** các domain frontend được phép, phản hồi đúng origin đó kèm **`Vary: Origin`** (để CDN/cache không trộn nhầm response giữa các domain khác nhau):

```js
const ALLOWED_ORIGINS = new Set(['http://localhost:5173', 'https://app.example.com']);

export function applyCors(req, res) {
  const origin = req.headers.origin;
  res.setHeader('Vary', 'Origin');

  if (origin && ALLOWED_ORIGINS.has(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  }
}
```

Và hãy luôn nhớ: **CORS không thay thế xác thực (Authentication)!** Vì `curl`, script Python hay server khác hoàn toàn bỏ qua CORS, mọi endpoint riêng tư vẫn phải kiểm tra token/session đầy đủ ở phía server.

## Chốt kiến thức – Ghi vào vở

- CORS là chính sách của trình duyệt cho phép cross-origin đọc response; nó không chặn được `curl` hay client ngoài trình duyệt và không thay thế xác thực.
- Preflight `OPTIONS` kiểm tra quyền trước với các method/header không đơn giản như `PUT`, `DELETE`, `Authorization`.
- Khi bật `Access-Control-Allow-Credentials: true`, bắt buộc đối chiếu `Origin` qua allowlist cụ thể (không dùng `*`) và đặt `Vary: Origin`.

**Đọc thêm:** [MDN: CORS](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS) · [MDN: Same-origin policy](https://developer.mozilla.org/en-US/docs/Web/Security/Same-origin_policy)
