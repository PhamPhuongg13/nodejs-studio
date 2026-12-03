# Bắt đầu với Prisma

**Prisma** là một ORM hiện đại rất phổ biến trong hệ sinh thái Node.js/TypeScript. Thay vì viết câu lệnh `CREATE TABLE` và tự gõ lại kiểu dữ liệu TypeScript ở hai nơi khác nhau, bạn khai báo cấu trúc dữ liệu một lần duy nhất trong file **`schema.prisma`**, rồi Prisma sinh ra migration SQL lẫn client có sẵn autocomplete.

## Khai báo Model và quy trình Migration đúng chuẩn

Một model cơ bản trong `schema.prisma` định nghĩa rõ ràng ràng buộc `@id`, `@unique` và kiểu dữ liệu ngay từ đầu:

```prisma
model User {
  id        Int      @id @default(autoincrement())
  email     String   @unique
  name      String
  createdAt DateTime @default(now())
}
```

Khi thay đổi `schema.prisma`, hãy phân biệt rạch ròi hai lệnh migration:
- **Ở máy cá nhân (dev)**: chạy `npx prisma migrate dev --name add_users` để Prisma tạo file SQL migration trong thư mục `prisma/migrations/` và áp dụng lên DB local.
- **Ở server thật (production / CI)**: chạy **`npx prisma migrate deploy`** để áp dụng các file migration đã được kiểm duyệt. Tuyệt đối **không** dùng `prisma db push` trên production vì `db push` bỏ qua lịch sử migration và có thể làm mất dữ liệu khi đổi cột.

## Dùng chung một `PrismaClient` và khóa phiên bản ổn định

Mỗi thực thể `new PrismaClient()` quản lý một connection pool bên dưới. Nếu bạn tạo `new PrismaClient()` bên trong mỗi route handler, ứng dụng sẽ nhanh chóng cạn kiệt kết nối tới database. Hãy khởi tạo **một instance dùng chung** cho toàn bộ ứng dụng, khóa phiên bản major Prisma trong `package.json`, và luôn kiểm tra `req.body` trước khi truyền vào `prisma.user.create({ data })`.

## Chốt kiến thức – Ghi vào vở

- Định nghĩa model trong `schema.prisma`, dùng `migrate dev` ở local và `migrate deploy` ở production (không dùng `db push` trên production).
- Tạo một `PrismaClient` dùng chung theo vòng đời ứng dụng để tránh rò rỉ connection pool.
- Luôn validate input từ HTTP trước khi đưa vào `PrismaClient`.

**Đọc thêm:** [Prisma Schema Overview](https://www.prisma.io/docs/orm/v7/prisma-schema/overview) · [Prisma Migrate](https://www.prisma.io/docs/orm/v7/prisma-migrate)
