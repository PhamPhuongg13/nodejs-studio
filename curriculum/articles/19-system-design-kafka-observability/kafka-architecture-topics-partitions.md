# Kafka tổ chức thông điệp thế nào?

Khác với queue truyền thống (lấy tin nhắn ra khỏi hàng đợi rồi xóa luôn), **Apache Kafka** lưu mọi sự kiện dưới dạng một **nhật ký chỉ nối thêm (append-only commit log)** bền vững trên đĩa. Nhờ vậy, nhiều dịch vụ khác nhau (Billing, Analytics, Notification) có thể cùng đọc lại lịch sử sự kiện ở các tốc độ khác nhau mà không làm mất dữ liệu của nhau!

## Topic, Partition và Consumer Group

- **Topic**: tên dòng sự kiện (ví dụ `orders.events`).
- **Partition**: mỗi Topic được chia thành nhiều Partition (`P0`, `P1`, `P2`) để phân tán lên nhiều máy chủ và tăng thông lượng song song. **Thứ tự sự kiện chỉ được đảm bảo bên trong CÙNG một Partition**, không đảm bảo trên toàn Topic!
- **Partition Key**: khi gửi sự kiện, hãy chọn key hợp lý (ví dụ `orderId` hoặc `userId`). Tất cả sự kiện có cùng `orderId` luôn rơi vào cùng một Partition, nhờ đó giữ đúng thứ tự `Created → Paid → Shipped`.
- **Consumer Group**: các worker trong cùng một nhóm chia nhau đọc các Partition — mỗi Partition tại một thời điểm chỉ giao cho **tối đa 1 consumer** trong nhóm đó. Vì vậy, số lượng Partition chính là **giới hạn scale tối đa** của một Consumer Group!

## Chốt kiến thức – Ghi vào vở

- Kafka lưu message dạng append-only commit log chia theo Partition; thứ tự chỉ được đảm bảo bên trong một Partition.
- Chọn Partition Key hợp lý (`orderId`/`userId`) và lưu ý số lượng Consumer hoạt động song song trong một Consumer Group tối đa bằng số Partition.

**Đọc thêm:** [Apache Kafka: Core Concepts](https://kafka.apache.org/documentation/#intro_concepts_and_terms) · [Confluent: Partitions & Consumer Groups](https://developer.confluent.io/courses/apache-kafka/partitions/)
