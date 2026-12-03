# Thử lại và lên lịch tác vụ nền

Không phải job nào thất bại cũng nên thử lại giống nhau: nếu dịch vụ gửi email đối tác bị timeout tạm thời, thử lại sau vài giây sẽ thành công; nhưng nếu payload của job thiếu `userId` hoặc địa chỉ email không hợp lệ, dù thử lại 100 lần cũng vẫn lỗi và chỉ làm tốn tài nguyên queue.

## Exponential Backoff vs `UnrecoverableError`

- **Lỗi tạm thời**: cấu hình `attempts: 5, backoff: { type: 'exponential', delay: 1000 }` khi đẩy job vào BullMQ Queue.
- **Lỗi dữ liệu vĩnh viễn**: ném **`new UnrecoverableError('Invalid payload')`** để BullMQ dừng retry ngay lập tức và chuyển job sang danh sách `failed` (Dead Letter Queue — DLQ) để kỹ sư kiểm tra hoặc replay sau khi sửa lỗi.
- **Giới hạn `removeOnComplete` / `removeOnFail`**: nhớ cấu hình giữ số lượng hoặc thời gian nhất định (ví dụ `removeOnFail: { age: 7 * 24 * 3600 }`) để Redis không đầy RAM vì tích tụ lịch sử job cũ!

## Lên lịch định kỳ (Cron) trên nhiều Server

Nếu bạn đặt `node-cron` chạy trong code của 4 container Node.js, đúng 00:00 sẽ có **4 bản job** cùng chạy song song gửi 4 lần báo cáo! Thay vào đó, dùng **BullMQ Job Schedulers** (`queue.upsertJobScheduler(...)`): Redis đảm bảo tại mỗi mốc cron chỉ có đúng **1 job** được sinh ra và giao cho 1 worker xử lý.

## Chốt kiến thức – Ghi vào vở

- Dùng Exponential Backoff cho lỗi mạng tạm thời và `UnrecoverableError` cho lỗi dữ liệu vĩnh viễn.
- Giữ failed jobs / DLQ có giới hạn để kiểm tra & replay; dùng BullMQ Job Schedulers cho cron phân tán để tránh chạy trùng trên nhiều instance.

**Đọc thêm:** [BullMQ: Retrying Failing Jobs](https://docs.bullmq.io/guide/retrying-failing-jobs) · [BullMQ: Job Schedulers](https://docs.bullmq.io/guide/job-schedulers)
