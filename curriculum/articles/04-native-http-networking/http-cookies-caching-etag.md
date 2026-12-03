# Cookie và bộ nhớ đệm HTTP

Hai khái niệm giúp ứng dụng web vừa nhớ được người dùng đăng nhập vừa tải nhanh như chớp là **Cookie** và **HTTP Caching**. Nhưng chỉ cần cấu hình sai một cờ ở Cookie hoặc một từ khóa ở `Cache-Control`, bạn có thể vô tình để lộ session hoặc làm người dùng nhìn thấy dữ liệu cũ của người khác.

## Cookie xác thực: Bộ ba cờ `HttpOnly; Secure; SameSite`

Server gửi cookie xuống trình duyệt qua header `Set-Cookie`. Với cookie chứa phiên đăng nhập (`sessionId` hoặc JWT), hãy luôn bật đủ bộ ba bảo vệ:
- **`HttpOnly`**: chặn JavaScript trên trình duyệt đọc cookie qua `document.cookie`, giảm thiệt hại nếu trang lỡ dính lỗ hổng XSS.
- **`Secure`**: trình duyệt chỉ gửi cookie qua kết nối HTTPS mã hóa (trừ `localhost` khi dev).
- **`SameSite=Lax`** (hoặc `Strict`): hạn chế trình duyệt tự đính kèm cookie khi bị trang web lạ gửi request giả mạo (**CSRF**).

```js
res.setHeader(
  'Set-Cookie',
  'sid=abc123; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=3600'
);
```

## `Cache-Control` và `ETag`: Đừng nhầm `no-store` với `no-cache`

| Chỉ thị `Cache-Control` | Ý nghĩa thực tế | Khi nào dùng |
|---|---|---|
| `no-store` | **Cấm lưu cache hoàn toàn** ở mọi nơi | Dữ liệu nhạy cảm (số dư ngân hàng, hồ sơ riêng tư) |
| `no-cache` | Vẫn lưu bản sao, nhưng **phải hỏi lại server** trước khi dùng | Dữ liệu thay đổi thường xuyên nhưng muốn tiết kiệm băng thông |
| `public, max-age=3600` | Trình duyệt & CDN dùng lại trong 1 giờ không cần hỏi server | Ảnh, CSS/JS có hash tên file |

Khi dùng `no-cache` (hoặc `max-age=0, must-revalidate`), server gắn thêm một dấu vân tay cho dữ liệu gọi là **`ETag`** (ví dụ mã hash của nội dung JSON). Lần sau trình duyệt hỏi lại kèm header `If-None-Match: "<etag>"`. Nếu dữ liệu chưa đổi, server trả ngay **`304 Not Modified`** với **body rỗng** — trình duyệt tự lấy bản cũ trong cache ra hiển thị mà không tốn băng thông tải lại!

```js
const etag = '"v1-8f2a"';
if (req.headers['if-none-match'] === etag) {
  res.writeHead(304, { ETag: etag });
  res.end();
  return;
}
res.writeHead(200, { 'Content-Type': 'application/json', ETag: etag, 'Cache-Control': 'no-cache' });
res.end(payload);
```

## Chốt kiến thức – Ghi vào vở

- Cookie xác thực cần đặt `HttpOnly; Secure; SameSite=Lax` để giảm rủi ro lộ token qua XSS và CSRF.
- `no-store` cấm lưu cache hoàn toàn; `no-cache` vẫn lưu nhưng bắt buộc kiểm tra lại với server.
- Kết hợp `ETag` + `If-None-Match` để trả `304 Not Modified` không body khi dữ liệu chưa thay đổi.

**Đọc thêm:** [MDN: HTTP Caching](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Caching) · [MDN: Using HTTP cookies](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Cookies)
