# Truyền phụ thuộc vào hàm và class

Khi bạn áp dụng DIP để tách UseCase khỏi Database, ai sẽ là người tạo `new SqliteOrderRepo(db)` rồi truyền vào `new CreateOrderUseCase(orderRepo)`? Đó chính là vai trò của **Dependency Injection (DI)** và **Composition Root** (nơi lắp ráp toàn bộ phụ thuộc lúc ứng dụng khởi động).

## Hai nguyên tắc để DI không trở thành rắc rối

1. **Giữ Singleton Service hoàn toàn Stateless**: một instance Service dùng chung cho toàn bộ request tuyệt đối **không được** lưu `this.currentUser = req.user` lên thuộc tính của chính nó (hai request chạy song song sẽ ghi đè lên nhau!). Hãy truyền ngữ cảnh (`userId`, `requestId`) qua **tham số hàm** hoặc dùng `AsyncLocalStorage`.
2. **Tránh Circular Dependency (Vòng lặp phụ thuộc)**: nếu `OrdersService` cần `UsersService`, và `UsersService` lại tiêm ngược `OrdersService`, cả DI container thủ công lẫn NestJS đều sẽ báo lỗi hoặc treo lúc khởi động! Cách phá vòng lặp sạch nhất là tách phần logic dùng chung sang một service/domain thuần thứ ba, hoặc giao tiếp bằng sự kiện (*Domain Events*).

## Chốt kiến thức – Ghi vào vở

- Giữ các Singleton Service hoàn toàn **stateless**; truyền context qua tham số hàm hoặc `AsyncLocalStorage`.
- Loại bỏ Circular Dependency bằng cách tách lớp trung gian dùng chung hoặc phát Domain Events.

**Đọc thêm:** [Martin Fowler: Dependency Injection](https://martinfowler.com/articles/injection.html) · [NestJS: Custom Providers & DI](https://docs.nestjs.com/fundamentals/custom-providers)
