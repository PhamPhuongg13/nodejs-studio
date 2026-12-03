# Gửi email không chặn request

Khi người dùng bấm "Đăng ký tài khoản" hoặc "Đặt hàng", bạn thường muốn gửi một email xác nhận. Nhưng kết nối tới máy chủ SMTP hoặc API gửi email bên ngoài mất từ 500 ms đến vài giây — và đôi khi máy chủ email bị lỗi tạm thời. Nếu bạn gọi `await mailer.send(...)` trực tiếp ngay trong HTTP route, người dùng phải ngồi đợi quay vòng rất lâu, thậm chí đơn hàng bị hủy oan chỉ vì dịch vụ email đang bảo trì!

## Tách gửi Email sang Queue / Outbox

Cách làm chuẩn mực ở production:
1. Lưu đơn hàng/tài khoản vào DB (kèm bản ghi job vào queue như **BullMQ** hoặc bảng `outbox` trong cùng transaction).
2. Trả ngay HTTP `201 Created` cho người dùng trong vài mili-giây.
3. Một **worker chạy nền** đọc job từ queue và gửi email; nếu lỗi mạng tạm thời, worker tự retry theo **exponential backoff**.

Vì hàng đợi thường đảm bảo *at-least-once* (một job có thể bị chạy lại nếu worker sập đúng lúc đang gửi), job gửi email cần có **`idempotencyKey`** (ví dụ `order-confirm:${orderId}`) và ghi rõ **`templateVersion`** để không gửi trùng hai email giống nhau cho khách.

## An toàn nội dung Email Template

Khi chèn tên người dùng hoặc đường link vào HTML email, luôn **escape HTML** (`<`, `>`, `&`, `"`) cho mọi dữ liệu động và kiểm tra giao thức link phải là **`https://`** (chặn `javascript:` hoặc link giả mạo) trước khi render template.

## Chốt kiến thức – Ghi vào vở

- Tách việc gửi email ra khỏi HTTP request path bằng queue hoặc outbox; trả response nhanh và để worker retry theo exponential backoff.
- Job gửi email cần `idempotencyKey` và `templateVersion` để tránh gửi trùng khi queue chạy lại.
- Luôn escape HTML cho dữ liệu động và kiểm tra giao thức `https://` cho link trong template email.

**Đọc thêm:** [Nodemailer: Message Configuration](https://nodemailer.com/message) · [BullMQ: Retrying Failing Jobs](https://docs.bullmq.io/guide/retrying-failing-jobs)
