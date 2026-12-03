# Khi nào tách microservices?

Microservices không phải là đích đến mặc định của mọi hệ thống tốt. Khi một nhóm 4 kỹ sư tách một ứng dụng thành 8 microservice riêng biệt, mỗi tính năng mới bỗng đòi hỏi sửa 4 repository, debug qua 4 log khác nhau và quản lý lỗi mạng giữa các dịch vụ — tốc độ phát triển giảm đi một nửa!

## MonolithFirst: Bắt đầu bằng Modular Monolith

Chiến lược **MonolithFirst** (Martin Fowler) khuyên bạn bắt đầu với một **Modular Monolith** có ranh giới module sạch sẽ và quyền sở hữu bảng dữ liệu rõ ràng ngay từ đầu (module `Orders` không truy vấn thẳng bảng của `Users` mà gọi qua Public API).

Chỉ nên tách một module ra thành **Microservice độc lập** khi bạn có ít nhất một trong các nhu cầu thực sự sau:
- **Scale độc lập cực lệch**: ví dụ module xử lý video/AI cần 20 máy GPU còn phần quản lý tài khoản chỉ cần 2 máy nhỏ.
- **Độc lập Runtime / Công nghệ**: phần tính toán cần viết bằng Rust/Python/Go thay vì Node.js.
- **Độc lập Đội ngũ lớn**: nhiều team độc lập cần deploy hàng ngày mà không muốn giẫm chân lên lịch phát hành của nhau.

Và một khi đã tách Microservice, nguyên tắc bắt buộc là **Database per Service**: mỗi service sở hữu riêng database của mình, tuyệt đối không dùng chung một database để các service khác chọc thẳng vào bảng nội bộ!

## Chốt kiến thức – Ghi vào vở

- Bắt đầu với **Modular Monolith** có ranh giới module và quyền sở hữu dữ liệu sạch thay vì tách Microservices theo phong trào.
- Chỉ tách Microservice khi có nhu cầu scale, runtime hoặc đội ngũ độc lập rõ ràng, và luôn áp dụng *Database per Service*.

**Đọc thêm:** [Martin Fowler: MonolithFirst](https://martinfowler.com/bliki/MonolithFirst.html) · [Microservices.io: Database per Service](https://microservices.io/patterns/data/database-per-service.html)
