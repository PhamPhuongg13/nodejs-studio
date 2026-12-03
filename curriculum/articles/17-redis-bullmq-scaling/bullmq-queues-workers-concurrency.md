# Xử lý tác vụ nền với BullMQ

Những việc nặng và mất vài giây đến vài phút — như xuất báo cáo PDF, chuyển đổi video, gửi hàng loạt email — không thể chạy trực tiếp trong HTTP request. **BullMQ** (xây dựng trên Redis) giúp bạn đẩy các công việc đó vào **Queue** và để đội ngũ **Worker** xử lý bền bỉ ở hậu trường.

## Tách rời tiến trình HTTP Server và BullMQ Worker

Trong production, **hãy chạy HTTP API và BullMQ Worker ở hai tiến trình (hoặc container) tách biệt**:
- Worker tốn CPU/RAM (tạo PDF, xử lý ảnh) sẽ không làm chậm độ trễ phản hồi của HTTP API.
- Bạn có thể scale độc lập: ví dụ 2 container API nhưng tăng lên 6 container Worker khi lượng job tồn đọng tăng cao.
- Bạn điều chỉnh số job chạy đồng thời trên mỗi worker qua tùy chọn `concurrency` (ví dụ `concurrency: 5`).

## Graceful Shutdown cho Worker khi nhận `SIGTERM`

Khi deploy phiên bản mới, nếu container Worker bị tắt ngang giữa lúc đang xử lý một job thanh toán hay xuất file, job đó sẽ bị treo ở trạng thái *stalled*. Luôn lắng nghe `SIGTERM` và gọi **`await worker.close()`** — BullMQ sẽ ngừng nhận job mới và đợi các job đang ở trạng thái `active` chạy xong gọn gàng trước khi thoát tiến trình!

## Chốt kiến thức – Ghi vào vở

- Tách HTTP Server và BullMQ Worker thành hai tiến trình/container riêng để không ảnh hưởng độ trễ API và dễ scale độc lập.
- Khi nhận `SIGTERM`, luôn gọi `await worker.close()` để hoàn tất các job `active` trước khi thoát.

**Đọc thêm:** [BullMQ: Queues](https://docs.bullmq.io/guide/queues) · [BullMQ: Workers & Concurrency](https://docs.bullmq.io/guide/workers/concurrency)
