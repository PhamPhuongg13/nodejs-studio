# Kết nối các tác vụ BullMQ

Nhiều quy trình thực tế không chỉ là một job đơn lẻ, mà có bước phụ thuộc nhau: ví dụ *"Tách video thành 5 đoạn cắt nhỏ để xử lý song song (**Fan-Out**), chờ cả 5 đoạn xong mới ghép lại thành video hoàn chỉnh và gửi thông báo (**Fan-In**)"*.

## Điều phối Parent-Child với `FlowProducer`

`FlowProducer` trong BullMQ cho phép bạn định nghĩa một cây job cha–con: job cha chỉ bắt đầu chạy khi **toàn bộ** job con đã hoàn thành. Hãy chú ý cấu hình tùy chọn **`failParentOnFailure`** cho rõ ràng theo nghiệp vụ (ví dụ nếu một bước con thất bại vĩnh viễn, có đánh dấu job cha lỗi theo hay bỏ qua bước đó và tổng hợp phần còn lại).

## Giám sát sức khỏe Queue

Đừng đợi tới khi khách hàng phàn nàn *"Tôi bấm xuất báo cáo từ sáng chưa thấy mail"* mới vào kiểm tra. Hãy theo dõi 4 chỉ số hàng đợi qua `queue.getJobCounts()`:
- `waiting`: số job đang xếp hàng chờ (nếu tăng liên tục không giảm → thiếu Worker hoặc Worker quá chậm).
- `active`: số job đang chạy.
- `delayed`: số job đang chờ tới lịch hoặc đang đợi backoff retry.
- `failed`: số job đã hết lượt thử lại (cần cảnh báo sớm!).

## Chốt kiến thức – Ghi vào vở

- Dùng `FlowProducer` để điều phối Fan-Out / Fan-In với chính sách `failParentOnFailure` rõ ràng.
- Theo dõi các chỉ số `waiting`, `active`, `delayed`, `failed` để phát hiện nghẽn hàng đợi kịp thời.

**Đọc thêm:** [BullMQ: Flows (Parent-Child Jobs)](https://docs.bullmq.io/guide/flows) · [BullMQ: Metrics & Job Counts](https://docs.bullmq.io/guide/metrics)
