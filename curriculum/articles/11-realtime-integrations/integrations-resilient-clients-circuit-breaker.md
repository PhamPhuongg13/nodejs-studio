# Gọi API bên ngoài bền vững

Trong kiến trúc microservice hoặc khi tích hợp API bên thứ ba (thanh toán, vận chuyển, AI), sự cố ở một dịch vụ đối tác rất dễ kéo sập theo toàn bộ server của bạn (*cascading failure*) nếu hàng nghìn request cùng chờ timeout hoặc liên tục retry vào một hệ thống đang chết.

Để gọi API bên ngoài bền vững, ta kết hợp ba lớp bảo vệ: **Timeout**, **Retry + Jitter** và **Circuit Breaker**.

## Ba lớp bảo vệ làm gì?

- **Timeout (`AbortSignal.timeout(ms)`)**: giới hạn thời gian chờ của **một lần gọi** để không treo socket vô hạn.
- **Retry (Backoff + Jitter)**: thử lại khi gặp lỗi tạm thời (timeout, `503`), nhưng **chỉ** áp dụng cho thao tác idempotent hoặc đã có `idempotencyKey`, và luôn đặt tổng deadline cho cả request.
- **Circuit Breaker (Cầu dao ngắt mạch)**: theo dõi tỷ lệ lỗi của đối tác. Khi đối tác sập liên tục, cầu dao chuyển trạng thái để **từ chối nhanh** ngay lập tức thay vì tiếp tục dội request sang làm nghẽn cả hai bên:

```mermaid
stateDiagram-v2
  [*] --> Closed
  Closed --> Open: Lỗi liên tiếp vượt ngưỡng
  Open --> HalfOpen: Hết thời gian chờ (cooldown)
  HalfOpen --> Closed: Request thăm dò thành công
  HalfOpen --> Open: Request thăm dò vẫn lỗi
```

## Chốt kiến thức – Ghi vào vở

- Timeout giới hạn một lần gọi (`AbortSignal.timeout`); Retry thử lại lỗi tạm thời với backoff + jitter; Circuit Breaker ngắt mạch để tránh sập dây chuyền (*cascading failure*).
- Circuit Breaker gồm 3 trạng thái: `closed` (bình thường) → `open` (từ chối nhanh) → `half-open` (thử lại thăm dò).
- Chỉ retry thao tác idempotent hoặc có `idempotencyKey`, và luôn giới hạn tổng deadline cho cả chuỗi.

**Đọc thêm:** [AWS: Timeouts, retries, and backoff with jitter](https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/) · [Martin Fowler: Circuit Breaker](https://martinfowler.com/bliki/CircuitBreaker.html)
