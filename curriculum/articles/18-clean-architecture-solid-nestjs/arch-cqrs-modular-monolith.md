# Tổ chức ứng dụng thành các module

Nhiều đội ngũ mới làm dự án đã vội tách thành 10 microservice ngay từ ngày đầu — kết quả là phải gánh toàn bộ chi phí mạng, distributed transaction và triển khai phức tạp khi sản phẩm còn chưa ổn định. Một lựa chọn thực tế hơn nhiều là **Modular Monolith** kết hợp **CQRS nhẹ**.

## Modular Monolith và CQRS nhẹ

- **Modular Monolith**: chạy trên **một** ứng dụng triển khai đơn giản, nhưng bên trong chia thành các module độc lập (`OrdersModule`, `InventoryModule`, `BillingModule`). Quy tắc bắt buộc: module này **không được** `import` trực tiếp bảng/repository nội bộ của module kia, mà chỉ giao tiếp qua **Public API** (Service/Facade công khai) hoặc **Domain Events**.
- **CQRS nhẹ (*Command Query Responsibility Segregation*)**: tách rạch ròi giữa **Commands** (thao tác ghi/thay đổi trạng thái đi qua Domain & Aggregate Root để bảo vệ tính nhất quán) và **Queries** (truy vấn đọc có thể đọc thẳng bảng/view tối ưu để trả danh sách nhanh mà không cần dựng cả object Domain nặng nề).

## Chốt kiến thức – Ghi vào vở

- Modular Monolith giữ việc triển khai đơn giản nhưng áp đặt ranh giới module qua Public API và Domain Events.
- CQRS nhẹ tách **Commands** (bảo vệ nghiệp vụ khi ghi) khỏi **Queries** (tối ưu truy vấn đọc).

**Đọc thêm:** [Martin Fowler: CQRS](https://martinfowler.com/bliki/CQRS.html) · [Martin Fowler: MonolithFirst](https://martinfowler.com/bliki/MonolithFirst.html)
