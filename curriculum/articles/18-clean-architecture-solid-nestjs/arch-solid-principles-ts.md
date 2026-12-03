# Viết code dễ thay đổi với SOLID

Code mới viết tuần đầu luôn dễ đọc. Nhưng sau 6 tháng thêm tính năng liên tục, một thay đổi nhỏ ở cổng thanh toán bỗng bắt bạn phải sửa 12 file khác nhau, còn unit test thì không chạy nổi nếu thiếu database thật! Bộ 5 nguyên lý **SOLID** không phải lý thuyết hàn lâm mà là thước đo thực dụng giúp bạn giữ code dễ sửa và dễ test.

## Áp dụng SOLID thực tế trong Node.js / TypeScript

- **SRP (Single Responsibility)**: mỗi module/class chỉ nên có một lý do để thay đổi. Tách rạch ròi Controller (dịch HTTP), UseCase/Service (logic nghiệp vụ) và Repository (SQL/DB).
- **OCP (Open/Closed)**: mở rộng hành vi mới (như thêm cổng thanh toán MoMo/VNPay) bằng cách thêm một implementation mới thay vì sửa dằng dặc `if/else` trong hàm thanh toán cốt lõi.
- **LSP (Liskov Substitution)**: mọi adapter cài đặt cùng một interface (ví dụ `InMemoryOrderRepo` và `SqliteOrderRepo`) phải hành xử đúng hợp đồng — trả cùng kiểu lỗi, cùng `null` khi không tìm thấy.
- **ISP (Interface Segregation)**: chia nhỏ interface gọn gàng (`OrderReader`, `OrderWriter`) thay vì ép một lớp phải cài đặt 20 method nó không dùng.
- **DIP (Dependency Inversion)**: UseCase ở tầng cao không `import` trực tiếp `DatabaseSync` hay `pg` ở tầng thấp, mà nhận vào một `interface` (*Port*). Nhờ DIP + ISP, unit test nghiệp vụ chạy thuần trong vài mili-giây không cần mở DB thật!

## Chốt kiến thức – Ghi vào vở

- SRP tách Controller (HTTP) khỏi UseCase (Nghiệp vụ) và Repository (Dữ liệu).
- DIP & ISP giúp tầng nghiệp vụ phụ thuộc vào abstraction gọn nhẹ, để unit test chạy thuần trong vài mili-giây không cần DB.

**Đọc thêm:** [TypeScript: Classes & Interfaces](https://www.typescriptlang.org/docs/handbook/2/classes.html) · [Node.js: TypeScript Introduction](https://nodejs.org/en/learn/typescript/introduction)
