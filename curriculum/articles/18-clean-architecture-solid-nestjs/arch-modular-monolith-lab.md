# Thực hành: Tách lớp nghiệp vụ

Bài lab tổng kết Module 18 kiểm chứng kiến trúc **Ports & Adapters** trên chính mã nguồn TypeScript + Node.js 24: bạn xây dựng một UseCase nghiệp vụ hoàn chỉnh sao cho nó chạy được trên **cả In-Memory Adapter lẫn SQLite (`node:sqlite`) Adapter** mà không phải sửa một dòng code nào trong Domain/UseCase!

## Ba lớp tách biệt hoàn toàn

1. **Application Core (Domain + UseCase + Ports)**: chỉ định nghĩa `interface OrderRepository` (Port) và các quy tắc nghiệp vụ thuần bằng TypeScript — **0 dòng import `express` hay `node:sqlite`**.
2. **Driven Adapter (`SqliteOrderRepository`)**: cài đặt `OrderRepository` bằng `node:sqlite` và prepared statements `?`.
3. **Driving Adapter (Express 5 Router)**: nhận HTTP request, validate đầu vào, gọi UseCase và dịch kết quả/lỗi sang HTTP status code.

Thước đo thành công của bài lab: chạy cùng một bộ test UseCase với `InMemoryOrderRepository` (mất `< 5 ms`) và chạy lại đúng UseCase đó với `SqliteOrderRepository` trên `:memory:` DB thật — cả hai đều cho kết quả giống hệt nhau.

## Chốt kiến thức – Ghi vào vở

- Domain & UseCase chỉ giao tiếp qua **Ports**; Driven Adapter nói SQLite/Postgres; Driving Adapter nói HTTP/Express 5.
- Chứng minh kiến trúc tách rời bằng cách chạy cùng một UseCase trên cả In-Memory lẫn SQLite thật.

**Đọc thêm:** [The Clean Architecture](https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html) · [Node.js: SQLite](https://nodejs.org/api/sqlite.html)
