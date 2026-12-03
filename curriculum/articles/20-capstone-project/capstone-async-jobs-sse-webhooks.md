# Dự án cuối khóa: Tác vụ nền và thông báo

Để hệ thống của bạn phản hồi tức thời khi có sự kiện từ cổng thanh toán và đẩy thông báo đơn hàng realtime xuống trình duyệt, phần này ghép ba cơ chế từ Module 11 và Module 17: **Webhook HMAC**, **Outbox / Queue** và **SSE**.

## Xác minh Webhook Raw Body + Replay Protection

1. **Tính HMAC trên Raw Body**: gắn `express.raw({ type: 'application/json' })` riêng cho route webhook, tính `createHmac('sha256', webhookSecret).update(\`\${ts}.\${rawBody}\`).digest('hex')` trên bytes thô nguyên bản **trước khi** `JSON.parse()` (tránh bị sai khác dấu cách hay thứ tự key).
2. **Chống Replay Attack & So sánh an toàn**: kiểm tra độ lệch thời gian `Math.abs(nowSec - ts) <= 300` (5 phút), đối chiếu chữ ký bằng `crypto.timingSafeEqual`, và lưu `event_id` vào bảng idempotency (`UNIQUE(event_id)`) trước khi cập nhật trạng thái đơn và đẩy thông báo SSE cho người dùng.

## Chốt kiến thức – Ghi vào vở

- Tính `createHmac('sha256', secret)` trên raw body bytes kèm timestamp trước khi parse JSON.
- Kiểm tra cửa sổ thời gian (<= 5 phút), so sánh digest bằng `timingSafeEqual` và lưu `UNIQUE(event_id)` để chống xử lý trùng lặp.

**Đọc thêm:** [Stripe: Verify Webhook Signatures](https://docs.stripe.com/webhooks/signature) · [MDN: Server-sent events](https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server-sent_events)
