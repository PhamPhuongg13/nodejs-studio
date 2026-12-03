# Bắt đầu với NestJS

Express cho bạn tự do tuyệt đối về cách tổ chức thư mục và lắp ráp phụ thuộc. Nhưng khi đội ngũ lên tới 10–20 lập trình viên, sự tự do đó đôi khi khiến mỗi người viết một kiểu khác nhau. **NestJS** (chạy trên nền Express 5 hoặc Fastify) cung cấp sẵn một kiến trúc chuẩn mực gồm **Modules, Controllers và Providers** kèm hệ thống Dependency Injection tự động.

## Ba khối cơ bản của NestJS

- **`@Module({ imports, controllers, providers, exports })`**: đơn vị đóng gói theo từng domain (ví dụ `UsersModule`, `OrdersModule`). Lưu ý: mặc định mọi provider trong một module là **private** — module khác muốn dùng thì module chủ phải liệt kê nó trong `exports`.
- **`@Controller('orders')`**: tiếp nhận HTTP request (`@Get(':id')`, `@Post()`, `@Body()`, `@Param()`) và ủy quyền sang Service.
- **`@Injectable()` Provider**: class chứa nghiệp vụ hoặc repository được NestJS IoC Container tự động khởi tạo và tiêm vào `constructor` của Controller hoặc Service khác.

Vì NestJS dựa trên TypeScript decorators và `emitDecoratorMetadata` để tự động nhận diện kiểu tiêm vào constructor, dự án NestJS cần biên dịch qua `tsc` / Nest CLI chứ không chạy bằng Node native type-stripping đơn thuần.

## Chốt kiến thức – Ghi vào vở

- `@Module` tổ chức ranh giới domain; mọi provider mặc định là private trừ khi được đưa vào `exports`.
- `@Controller` xử lý HTTP routing; `@Injectable()` provider được IoC Container tự động inject qua constructor.
- NestJS dùng TypeScript decorators + `emitDecoratorMetadata` nên biên dịch qua `tsc`/Nest CLI.

**Đọc thêm:** [NestJS: Modules](https://docs.nestjs.com/modules) · [NestJS: Providers](https://docs.nestjs.com/providers)
