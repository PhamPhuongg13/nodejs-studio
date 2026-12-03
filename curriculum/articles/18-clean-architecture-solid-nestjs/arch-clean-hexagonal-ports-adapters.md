# Tách nghiệp vụ khỏi công nghệ

Framework web (Express, Fastify, NestJS) hay database (SQLite, PostgreSQL, Prisma) đều là **chi tiết kỹ thuật** có thể thay đổi theo thời gian. Ngược lại, **quy tắc nghiệp vụ** (cách tính chiết khấu, điều kiện hủy đơn, kiểm tra tồn kho) là giá trị cốt lõi của sản phẩm.

**Clean Architecture** và **Hexagonal Architecture (Ports & Adapters)** đặt nghiệp vụ ở trung tâm và đẩy toàn bộ công nghệ ra vòng ngoài.

```mermaid
flowchart LR
  D1["Driving Adapter (Express 5 / CLI)"] -->|"gọi"| UC["Application Core (UseCases + Domain)"]
  UC -->|"qua Port (Interface)"| D2["Driven Adapter (SQLite / Postgres / SMTP)"]
```

## Dependency Rule và Ports & Adapters

- **Dependency Rule**: mọi mũi tên phụ thuộc (`import`) đều hướng **vào trong** Domain/UseCases — tầng Domain tuyệt đối không biết sự tồn tại của `express`, `req`, `res` hay SQL!
- **Ports**: là các `interface` định nghĩa ngay trong Application Core (ví dụ `PaymentGateway`, `OrderRepository`) mô tả *cái mà nghiệp vụ cần*.
- **Adapters**: là phần triển khai cụ thể ở biên ngoài:
  - *Driving Adapter* (nhận lệnh từ ngoài đẩy vào Core): Express route handler, CLI command, BullMQ worker.
  - *Driven Adapter* (được Core gọi ra ngoài): `SqliteOrderRepo`, `StripePaymentAdapter`.

## Chốt kiến thức – Ghi vào vở

- **Dependency Rule**: mọi phụ thuộc chỉ hướng vào trong Domain/UseCases; nghiệp vụ không import framework hay database driver.
- **Ports** định nghĩa hợp đồng ở Application core; **Driving/Driven Adapters** cài đặt chi tiết ở biên ngoài.

**Đọc thêm:** [The Clean Architecture](https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html) · [Hexagonal Architecture](https://alistair.cockburn.us/hexagonal-architecture/)
