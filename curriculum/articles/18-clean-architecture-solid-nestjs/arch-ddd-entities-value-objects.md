# Mô hình hóa nghiệp vụ

Trong nhiều dự án, các model chỉ là những túi dữ liệu rỗng (`interface Order { total: number; status: string }`) không có bất kỳ cơ chế tự bảo vệ nào — bất kỳ đoạn code nào ở ngoài cũng có thể gán `order.total = -500` hoặc `order.items.push(...)` làm sai lệch dữ liệu. **Domain-Driven Design (DDD)** dùng ba khối xây dựng cơ bản để đưa quy tắc bảo vệ về đúng chỗ.

## Value Object, Entity và Aggregate Root

- **Value Object** (ví dụ `Money`, `Email`): được định nghĩa bằng **giá trị**, hoàn toàn **bất biến (immutable)** và tự kiểm tra tính hợp lệ ngay trong constructor/factory (ví dụ `Money.ofCents(-10)` phải ném lỗi ngay). Hai `Money(100, 'VND')` là bằng nhau.
- **Entity** (ví dụ `User`, `Order`): có **danh tính duy nhất (`id`)** và vòng đời thay đổi trạng thái theo thời gian (dù User đổi tên, `id` vẫn là một).
- **Aggregate Root** (ví dụ `Order` bao gồm các `OrderItem`): là người gác cổng duy nhất cho cụm dữ liệu liên quan. Bên ngoài không được phép tự ý sửa `order.items.push(...)` mà phải gọi `order.addItem(...)` để chính `Order` kiểm tra tồn kho và tự tính lại `totalCents` nhất quán!

## Chốt kiến thức – Ghi vào vở

- **Value Object** bất biến tự bảo vệ tính hợp lệ; **Entity** giữ danh tính (`id`) và vòng đời.
- **Aggregate Root** là ranh giới nhất quán — không để code bên ngoài tự ý mutate danh sách con bên trong.

**Đọc thêm:** [Martin Fowler: Value Object](https://martinfowler.com/bliki/ValueObject.html) · [Martin Fowler: DDD Aggregate](https://martinfowler.com/bliki/DDD_Aggregate.html)
