# Cấu hình và database trong NestJS

Khi xây dựng ứng dụng NestJS chuẩn production, bạn muốn giữ đúng ba ranh giới: biến môi trường được validate ngay lúc khởi động, DTO đầu vào được kiểm tra sạch bằng Pipe, và kết nối database được tạo tập trung qua Dependency Injection.

## `ConfigModule` + Zod v4 + `useFactory`

1. **Validate env lúc khởi động**: truyền hàm `validate: (env) => envSchema.parse(env)` vào `ConfigModule.forRoot({ isGlobal: true, validate })` — thiếu biến bắt buộc hoặc sai định dạng sẽ dừng ứng dụng ngay lúc boot.
2. **Tạo kết nối DB qua Custom Provider (`useFactory`)**: thay vì `new Pool()` hoặc `new DatabaseSync()` rải rác trong từng service, hãy khai báo một provider dùng `useFactory` nhận `ConfigService` qua `inject: [ConfigService]` và đóng kết nối trong `onModuleDestroy()`.
3. **Validation ở Pipe**: dùng Zod validation pipe (hoặc `ValidationPipe` với `whitelist: true`) để loại bỏ toàn bộ field thừa khỏi DTO trước khi vào Controller.

## Chốt kiến thức – Ghi vào vở

- Validate biến môi trường lúc khởi động bằng `ConfigModule` + Zod v4.
- Dùng Pipe và Custom Provider (`useFactory`) để giữ ranh giới sạch sẽ giữa cấu hình, DTO và database.

**Đọc thêm:** [NestJS: Configuration](https://docs.nestjs.com/techniques/configuration) · [Zod: Basics](https://zod.dev/basics)
