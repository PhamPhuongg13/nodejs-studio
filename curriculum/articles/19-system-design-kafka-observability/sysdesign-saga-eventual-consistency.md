# Giao dịch qua nhiều dịch vụ

Trong một database duy nhất, bạn dùng `BEGIN ... COMMIT / ROLLBACK` rất dễ dàng. Nhưng khi `Orders Service`, `Inventory Service` và `Payment Service` là ba dịch vụ tách biệt với ba database riêng, bạn không thể mở một transaction SQL trải dài qua cả ba mạng (giao thức 2PC quá chậm và dễ khóa cứng hệ thống).

Giải pháp thay thế trong hệ phân tán là **Saga Pattern**.

## Chuỗi Local Transaction + Compensating Transaction (Hoàn tác bù trừ)

Saga chia một giao dịch phân tán thành một chuỗi các **local transaction** nối tiếp nhau. Nếu bước thứ `N` thất bại, Saga kích hoạt chuỗi **compensating transaction** chạy ngược chiều để bù trừ lại các bước trước đó:

```mermaid
flowchart LR
  S1["1. Tạo Order (Pending)"] --> S2["2. Giữ kho (Inventory)"]
  S2 --> S3["3. Trừ tiền (Payment)"]
  S3 -->|"Thành công"| S4["4. Xác nhận Order"]
  S3 -.->|"Thất bại"| C2["Bù trừ: Nhả kho"]
  C2 -.-> C1["Bù trừ: Hủy Order"]
```

- **Orchestration Saga**: có một bộ điều phối trung tâm (Orchestrator) ra lệnh tuần tự cho từng service — dễ theo dõi trạng thái và xử lý nhánh lỗi phức tạp hơn so với *Choreography* (các service tự nghe event của nhau).
- **Bắt buộc Idempotent**: cả hành động tiến (`Trừ kho`) lẫn hành động bù trừ (`Nhả kho`) đều phải an toàn khi được gọi lặp lại nếu mạng retry!

## Chốt kiến thức – Ghi vào vở

- **Saga** thay thế 2PC bằng chuỗi local transaction đi kèm **compensating transaction** chạy ngược chiều khi có lỗi.
- **Orchestration** giúp dễ kiểm soát luồng nhiều bước; mọi hành động tiến và bù trừ đều bắt buộc phải idempotent.

**Đọc thêm:** [Microservices.io: Saga Pattern](https://microservices.io/patterns/data/saga.html) · [Azure: Saga Distributed Transactions](https://learn.microsoft.com/en-us/azure/architecture/patterns/saga)
