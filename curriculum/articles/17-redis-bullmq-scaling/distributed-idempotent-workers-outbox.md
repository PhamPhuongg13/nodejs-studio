# Xử lý thông điệp đúng một lần về mặt nghiệp vụ

Một trong những lỗi kiến trúc tinh vi nhất là **Dual-Write Problem**: trong route `POST /orders`, bạn lưu đơn hàng vào PostgreSQL thành công, rồi ngay dòng tiếp theo gọi `await queue.add('send-email', ...)` sang Redis. Điều gì xảy ra nếu PostgreSQL vừa `COMMIT` xong thì Redis bỗng mất mạng 2 giây hoặc server sập? Đơn hàng đã tồn tại trong DB, nhưng job gửi email biến mất vĩnh viễn!

## Transactional Outbox Pattern + Idempotent Consumer

1. **Chống Dual-Write bằng Outbox**: thay vì ghi sang 2 hệ thống khác nhau cùng lúc, bạn ghi đơn hàng **và** một dòng vào bảng `outbox_events` **trong cùng một ACID transaction** của Database! Sau đó, một tiến trình relay riêng đọc các sự kiện chưa gửi từ `outbox_events` và đẩy sang Redis/BullMQ (có retry nếu Redis tạm lỗi).
2. **Consumer Idempotent**: vì mạng hoặc queue luôn hoạt động theo kiểu *at-least-once* (có thể giao trùng 1 tin nhắn 2 lần), bên Worker nhận job phải kiểm tra bảng `processed_events` với khóa **`UNIQUE(event_id)`** trong transaction trước khi thực thi tác vụ (ví dụ cộng điểm, gửi email) để đảm bảo hiệu ứng nghiệp vụ chỉ xảy ra **đúng một lần**.

## Chốt kiến thức – Ghi vào vở

- Tránh Dual-Write: ghi dữ liệu nghiệp vụ và `outbox_events` trong cùng một ACID transaction.
- Luôn thiết kế Consumer Idempotent với bảng `processed_events` (`UNIQUE(event_id)`) để chịu được retry và giao trùng tin nhắn.

**Đọc thêm:** [Microservices.io: Transactional Outbox Pattern](https://microservices.io/patterns/data/transactional-outbox.html) · [Node.js: SQLite](https://nodejs.org/api/sqlite.html)
