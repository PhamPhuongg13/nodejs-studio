# Đặt Nginx trước API

Khi triển khai lên VPS hoặc cụm máy chủ riêng, thay vì mở thẳng cổng `3000` của Node.js ra internet, người ta thường đặt **Nginx** làm Reverse Proxy ở cửa ngõ. Nginx đảm nhận việc giải mã HTTPS/TLS, phục vụ file tĩnh cực nhanh, nén response và chuyển tiếp request vào ứng dụng Node.js phía sau.

## Cấu hình `trust proxy` đúng với kiến trúc thật

Khi Nginx đứng trước Node.js và chuyển tiếp `X-Forwarded-For` (IP thật của khách) cùng `X-Forwarded-Proto` (`https`), Express mặc định **bỏ qua** các header này vì sợ giả mạo.

Để `req.ip` và `req.protocol` hoạt động đúng cho rate limiting và cookie `Secure`, bạn bật `trust proxy` trong Express — nhưng phải đặt **đúng số hop** (hoặc `'loopback'` nếu Nginx chạy cùng máy):

```js
app.set('trust proxy', 1); // Chỉ tin đúng 1 lớp Reverse Proxy (Nginx) ngay trước app
```

Tránh viết `app.set('trust proxy', true)` tràn lan khi không biết chắc có bao nhiêu proxy ở giữa, vì kẻ xấu có thể tự chèn header `X-Forwarded-For` giả nếu có đường đi vòng qua Nginx.

## Chốt kiến thức – Ghi vào vở

- Nginx đứng trước Node.js xử lý HTTPS/TLS, nén response và chuyển tiếp `X-Forwarded-For` / `X-Forwarded-Proto`.
- Cấu hình `app.set('trust proxy', 1)` (hoặc `'loopback'`) khớp với kiến trúc thật, tránh bật `true` không giới hạn.

**Đọc thêm:** [Express: Behind Proxies](https://expressjs.com/guide/behind-proxies/)
