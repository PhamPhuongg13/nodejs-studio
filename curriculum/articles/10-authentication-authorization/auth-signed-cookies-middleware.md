# Cookie có chữ ký

Khi dùng `cookie-parser(secret)` trong Express, bạn có thể ký một cookie bằng tùy chọn `{ signed: true }`. Khi trình duyệt gửi lại cookie đó, Express tự động kiểm tra chữ ký HMAC bằng `secret` và đặt các cookie hợp lệ vào `req.signedCookies`.

## Signed Cookie chống sửa đổi, KHÔNG mã hóa!

Điều quan trọng nhất cần nhớ: **Signed cookie không phải cookie được mã hóa.** Giá trị cookie trông giống `s:user_42.<chữ-ký-HMAC>` — bất kỳ ai mở DevTools đều đọc thấy ngay `user_42`! Chữ ký HMAC chỉ giúp server phát hiện ngay nếu người dùng cố tình sửa `user_42` thành `user_1`.

Vì thế:
1. **Không bao giờ** nhét dữ liệu nhạy cảm (số điện thoại bí mật, API key, quyền nội bộ nhạy cảm) vào signed cookie.
2. Luôn đọc `COOKIE_SECRET` từ biến môi trường (chuỗi ngẫu nhiên đủ dài, ít nhất 32 bytes), gắn `cookieParser(secret)` trước các route cần đọc cookie.
3. Cookie tự nó chỉ là vỏ chứa; nếu dùng để giữ phiên đăng nhập, vẫn cần kiểm tra thời hạn (`expiry`) hoặc trạng thái thu hồi trong store phía server.

## Chốt kiến thức – Ghi vào vở

- Signed cookie dùng HMAC để chống giả mạo sửa đổi chứ **không** mã hóa nội dung — không lưu dữ liệu bí mật bên trong.
- Lấy `secret` từ biến môi trường, gắn `cookieParser(secret)` trước route và luôn kiểm tra expiry/store phía server.

**Đọc thêm:** [Express: cookie-parser](https://expressjs.com/en/resources/middleware/cookie-parser/) · [Node.js: `crypto.createHmac`](https://nodejs.org/api/crypto.html#cryptocreatehmacalgorithm-key-options)
