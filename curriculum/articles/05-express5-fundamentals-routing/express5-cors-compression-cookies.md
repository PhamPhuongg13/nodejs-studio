# Cấu hình CORS, nén và cookie

Ba middleware hệ sinh thái Express mà hầu như dự án web nào cũng dùng tới là `cors`, `compression` và `cookie-parser`. Dù cài đặt chỉ mất vài dòng, mỗi middleware đều có một chi tiết nhỏ rất dễ cấu hình sai trên môi trường production.

## 1. `cors`: Không dùng `origin: '*'` khi bật `credentials: true`

Nếu frontend và backend chạy khác domain (hoặc khác port ở local) và bạn cần gửi kèm cookie/session (`credentials: true`), trình duyệt sẽ chặn nếu server trả `Access-Control-Allow-Origin: *`. Hãy cấu hình danh sách domain tin cậy cụ thể:

```js
import cors from 'cors';

app.use(
  cors({
    origin: ['http://localhost:5173', 'https://app.example.com'],
    credentials: true,
  })
);
```

## 2. `compression`: Nén JSON/text, tránh nén lại file đã nén

Middleware `compression()` tự động nén response bằng Gzip hoặc Brotli khi client hỗ trợ qua header `Accept-Encoding`. Nó giúp giảm mạnh băng thông cho JSON payload lớn hoặc HTML.

Tuy nhiên, **đừng nén lại** các định dạng vốn đã được nén sẵn như ảnh PNG/JPEG, video MP4 hay file ZIP — vừa không nhỏ đi đáng kể, vừa đốt CPU vô ích. Ngoài ra, nếu bạn đã đặt Nginx hoặc Cloudflare nén ở lớp Reverse Proxy bên ngoài thì có thể tắt `compression()` trong Express để tránh nén hai lần.

## 3. `cookie-parser`: Signed cookie chỉ chống sửa đổi, KHÔNG mã hóa

`cookie-parser` phân tích header `Cookie` thành object `req.cookies`. Nếu bạn truyền vào một chuỗi bí mật `app.use(cookieParser(process.env.COOKIE_SECRET))` và ghi cookie với `{ signed: true }`, giá trị đọc ra sẽ nằm trong `req.signedCookies`.

Một nhầm lẫn rất hay gặp: **Signed cookie KHÔNG che giấu dữ liệu!** Bất kỳ ai cũng đọc được nội dung cookie bằng mắt thường; chữ ký HMAC chỉ giúp server phát hiện nếu người dùng tự ý sửa đổi giá trị cookie đó. Do đó, không bao giờ lưu thông tin nhạy cảm (như mật khẩu hay dữ liệu riêng tư) bên trong cookie — chỉ lưu một `sessionId` ngẫu nhiên vô nghĩa.

## Chốt kiến thức – Ghi vào vở

- Khi dùng `credentials: true`, `cors` bắt buộc cấu hình danh sách `origin` cụ thể thay vì `'*'`.
- `compression` hiệu quả cho JSON/text lớn, tránh nén lại file ảnh/video vốn đã nén sẵn.
- `cookie-parser` đọc `req.cookies`; signed cookie chỉ chống giả mạo sửa đổi chứ không mã hóa nội dung.

**Đọc thêm:** [Express: cors](https://expressjs.com/en/resources/middleware/cors/) · [Express: compression](https://expressjs.com/en/resources/middleware/compression/) · [Express: cookie-parser](https://expressjs.com/en/resources/middleware/cookie-parser/)
