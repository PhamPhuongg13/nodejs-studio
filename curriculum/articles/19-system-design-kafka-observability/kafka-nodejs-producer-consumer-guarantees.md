# Gửi và nhận thông điệp với Kafka

Trong hệ thống phân tán, mạng luôn có thể rớt đúng khoảnh khắc Producer vừa gửi tin hoặc Consumer vừa xử lý xong chưa kịp báo cáo. Để không bao giờ mất đơn hàng hay kẹt toàn bộ hàng đợi chỉ vì một tin nhắn bị lỗi, bạn cần cấu hình chuẩn cả hai đầu **Producer** và **Consumer**.

## At-Least-Once + Idempotent Consumer + DLQ

1. **Đầu Producer (`acks = 'all'`)**: yêu cầu Kafka chỉ báo thành công sau khi bản sao lưu trên các broker đồng bộ đầy đủ, tránh mất tin nhắn nếu một broker vừa sập.
2. **Đầu Consumer (Commit Offset sau khi xử lý xong)**: tuyệt đối không bật auto-commit mù quáng trước khi logic nghiệp vụ chạy xong! Hãy xử lý xong trong DB (kèm bảng `processed_events` có `UNIQUE(event_id)` để chống xử lý trùng khi có retry) rồi mới **commit offset**.
3. **Xử lý Poison Pill bằng DLQ**: nếu một tin nhắn có JSON hỏng khiến Consumer crash và thử lại mãi không qua (*poison pill*), nó sẽ chặn đứng toàn bộ các tin nhắn phía sau trong cùng Partition! Sau giới hạn số lần retry, hãy đẩy tin nhắn độc hại đó sang **Dead Letter Queue (DLQ)** và commit offset để luồng chính tiếp tục chạy bình thường.

## Chốt kiến thức – Ghi vào vở

- Dùng **At-Least-Once** (`acks = 'all'`, commit offset *sau* khi xử lý xong) kết hợp bảng deduplication idempotent trong DB.
- Đẩy *Poison Pill* sang **DLQ** sau giới hạn retry để bảo vệ luồng xử lý chung của Partition.

**Đọc thêm:** [Apache Kafka: Delivery Guarantees](https://kafka.apache.org/documentation/#semantics) · [KafkaJS: Consuming Messages](https://kafka.js.org/docs/consuming)
