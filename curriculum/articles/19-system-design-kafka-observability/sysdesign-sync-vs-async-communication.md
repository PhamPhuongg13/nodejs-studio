# Các dịch vụ giao tiếp thế nào?

Khi hệ thống có nhiều dịch vụ giao tiếp với nhau, câu hỏi cốt lõi là: *"Dịch vụ A có cần đứng đợi câu trả lời của dịch vụ B ngay lập tức hay không?"*

## Đồng bộ (REST / gRPC) vs Bất đồng bộ (Events / Queue)

| Kiểu giao tiếp | Giao thức phổ biến | Khi nào nên dùng | Rủi ro cần kiểm soát |
|---|---|---|---|
| **Đồng bộ (Sync)** | **REST/JSON** (biên ngoài), **gRPC** (nội bộ tốc độ cao) | Khi client cần kết quả ngay để đi tiếp (ví dụ kiểm tra tồn kho, xác thực) | Dịch vụ B chậm/sập dễ kéo sập A (*Cascading Failure*) → cần **Timeout + Circuit Breaker** |
| **Bất đồng bộ (Async)** | **Message Broker / Event Bus** (Kafka, RabbitMQ, BullMQ) | Tác vụ hậu kỳ không cần chờ ngay (gửi email, tính điểm thưởng, cập nhật tìm kiếm) | Xử lý trùng lặp (*idempotency*) và theo dõi trạng thái hoàn thành (*eventual consistency*) |

Nguyên tắc thiết kế thực tế: giữ chuỗi gọi đồng bộ (A → B → C) càng ngắn càng tốt! Nếu A gọi đồng bộ B, B gọi đồng bộ C, chỉ cần mỗi bước sẵn sàng 99% thì độ sẵn sàng chung đã giảm xuống còn `0.99 × 0.99 × 0.99 ≈ 97%`. Mọi bước không bắt buộc có kết quả tức thì nên chuyển sang phát sự kiện bất đồng bộ.

## Chốt kiến thức – Ghi vào vở

- REST/JSON hợp cho biên ngoài; gRPC hợp cho nội bộ throughput cao; Event-driven tách các tác vụ không cần chờ ngay.
- Luôn dùng Timeout và Circuit Breaker cho giao tiếp đồng bộ để ngăn *Cascading Failure*.

**Đọc thêm:** [gRPC: Introduction](https://grpc.io/docs/what-is-grpc/introduction/) · [Azure: Asynchronous Request-Reply](https://learn.microsoft.com/en-us/azure/architecture/patterns/async-request-reply)
