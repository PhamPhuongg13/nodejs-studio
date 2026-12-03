# Giới hạn request và chống dò mật khẩu

Nếu endpoint `POST /auth/login` của bạn không giới hạn số lần thử, một script tự động có thể thử hàng chục nghìn mật khẩu phổ biến mỗi phút (**Brute-force Attack**) hoặc gửi hàng loạt request làm quá tải database (**DoS**).

**Rate Limiting** giới hạn số request tối đa từ một IP hoặc một tài khoản trong một khoảng thời gian (ví dụ tối đa 10 lần/phút cho `/auth/login`). Khi vượt ngưỡng, server trả về **`429 Too Many Requests`** kèm header **`Retry-After`** cho biết cần đợi bao nhiêu giây.

## Cẩn thận bẫy `trust proxy` khi đọc `req.ip`

Nếu server Node.js của bạn chạy sau Nginx, Cloudflare hoặc Vercel, kết nối TCP trực tiếp tới Express xuất phát từ **IP của proxy** (`127.0.0.1`). Nếu bạn quên cấu hình `app.set('trust proxy', 1)` (đúng số tầng proxy tin cậy), mọi người dùng trên internet sẽ dùng chung một `req.ip` là `127.0.0.1` — chỉ cần 1 người bị rate limit là **toàn bộ hệ thống bị khóa theo**!

Ngược lại, nếu đặt `app.set('trust proxy', true)` (tin tưởng mọi proxy không giới hạn) hoặc chạy trực tiếp không có proxy, kẻ tấn công có thể tự gửi header giả `X-Forwarded-For: 1.2.3.4` đổi IP liên tục ở mỗi request để vượt qua rate limiter. Luôn đặt `trust proxy` đúng với số lượng proxy tin cậy đứng trước ứng dụng.

## Lưu trữ bộ đếm: RAM (`Map`) vs Redis

- Nếu tự viết rate limiter trong RAM bằng `Map` cho một instance nhỏ, phải có cơ chế dọn dẹp các khóa đã hết hạn (**TTL**) để `Map` không phình to gây rò rỉ bộ nhớ.
- Khi hệ thống chạy nhiều instance Node.js song song, bắt buộc dùng **shared store như Redis** (ví dụ `rate-limit-redis` kết hợp `express-rate-limit`) để các instance chia sẻ chung một bộ đếm.

## Chốt kiến thức – Ghi vào vở

- Rate Limiting trả `429 Too Many Requests` kèm `Retry-After` để chặn brute-force đăng nhập và giảm tải cho API.
- Cấu hình `trust proxy` đúng số hop proxy tin cậy để đọc `req.ip` chính xác, tránh khóa oan toàn bộ user hoặc bị giả mạo `X-Forwarded-For`.
- Dọn TTL nếu dùng `Map` trong RAM; dùng shared store (Redis) khi chạy nhiều server instance.

**Đọc thêm:** [express-rate-limit Docs](https://github.com/express-rate-limit/express-rate-limit/blob/main/docs/reference/configuration.mdx) · [MDN: 429 Too Many Requests](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/429)
