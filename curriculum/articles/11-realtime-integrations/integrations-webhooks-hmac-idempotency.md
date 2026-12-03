# Nhận webhook an toàn

Khi tích hợp cổng thanh toán (Stripe, MoMo, PayOS) hoặc GitHub, đối tác sẽ chủ động gọi một HTTP `POST` vào endpoint `/webhooks/...` trên server của bạn mỗi khi có sự kiện (ví dụ *"Khách hàng vừa thanh toán thành công"*).

Vì endpoint webhook phải mở công khai ra internet, bất kỳ ai cũng có thể thử gửi một request giả mạo `{ "event": "payment.succeeded" }` tới đó! Để bảo vệ hệ thống, bạn cần kết hợp ba chốt chặn: **Raw body HMAC**, **chống Replay Attack** và **Idempotency**.

## 1. Dùng `express.raw()` để kiểm tra chữ ký HMAC trên đúng Raw Bytes

Các đối tác ký lên **chuỗi byte thô nguyên bản** của body bằng secret chung (HMAC-SHA256). Nếu bạn để `express.json()` parse rồi `JSON.stringify(req.body)` lại để tính HMAC, chỉ cần khác một dấu cách hay thứ tự key là chữ ký sai ngay!

Hãy gắn **`express.raw({ type: 'application/json' })`** riêng cho route webhook, kiểm tra chữ ký bằng `timingSafeEqual` và kiểm tra `timestamp` (từ chối nếu quá cũ, ví dụ > 5 phút, để chống *replay attack*) **trước khi** `JSON.parse`:

```js
import { createHmac, timingSafeEqual } from 'node:crypto';
import express from 'express';

app.post('/webhooks/payments', express.raw({ type: 'application/json' }), (req, res) => {
  const signature = req.get('x-signature') ?? '';
  const expected = createHmac('sha256', process.env.WEBHOOK_SECRET)
    .update(req.body) // req.body là Buffer thô!
    .digest('hex');

  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) {
    return res.sendStatus(401);
  }

  const event = JSON.parse(req.body.toString('utf8'));
  // ... xử lý event
  return res.sendStatus(200);
});
```

## 2. Chống xử lý trùng lặp bằng `UNIQUE(event_id)`

Các dịch vụ webhook hoạt động theo cơ chế *at-least-once*: nếu mạng chập chờn hoặc server bạn trả lời chậm, họ sẽ gửi lại đúng sự kiện đó 2–3 lần. Hãy lưu `event.id` vào bảng `processed_webhooks` có ràng buộc **`UNIQUE(event_id)`** ngay trong transaction xử lý nghiệp vụ: nếu `INSERT` báo trùng khóa, trả `200 OK` ngay mà không cộng tiền hay kích hoạt đơn lần hai!

## Chốt kiến thức – Ghi vào vở

- Dùng `express.raw()` riêng cho route webhook để verify chữ ký HMAC trên **raw body bytes** bằng `timingSafeEqual` và kiểm tra `timestamp` trước khi parse JSON.
- Lưu `UNIQUE(event_id)` trong transaction để chống xử lý trùng lặp khi đối tác retry.

**Đọc thêm:** [GitHub: Validating webhook deliveries](https://docs.github.com/en/webhooks/using-webhooks/validating-webhook-deliveries) · [Stripe: Webhooks best practices](https://docs.stripe.com/webhooks)
