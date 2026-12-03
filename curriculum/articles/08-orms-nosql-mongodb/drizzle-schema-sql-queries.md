# Truy vấn với Drizzle

Nếu bạn thích kiểm soát sát câu lệnh SQL như khi viết SQL thuần nhưng vẫn muốn có autocomplete, kiểm tra kiểu lúc biên dịch và không phải tự ghép chuỗi, **Drizzle ORM** là lựa chọn rất gọn nhẹ theo triết lý *"If you know SQL, you know Drizzle"*.

## Khai báo bảng theo đúng Dialect

Khác với Prisma dùng một ngôn ngữ riêng (`schema.prisma`), Drizzle khai báo bảng ngay bằng JavaScript/TypeScript theo đúng dialect database bạn chọn (`pgTable` cho PostgreSQL hoặc `sqliteTable` cho SQLite):

```ts
import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const users = sqliteTable('users', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  email: text('email').notNull().unique(),
  name: text('name').notNull(),
});
```

Các ràng buộc `.notNull()` và `.unique()` tạo ràng buộc thật ở tầng database chứ không chỉ ở tầng TypeScript.

## Truy vấn sát SQL và tự động Parameterize

Cú pháp truy vấn của Drizzle đọc gần như một câu SQL chuẩn:

```ts
import { eq } from 'drizzle-orm';

const activeUsers = await db
  .select({ id: users.id, email: users.email })
  .from(users)
  .where(eq(users.email, userEmail));
```

Mọi giá trị truyền qua `eq()`, `and()`, `gt()` đều được Drizzle tự động tách thành placeholder (`?` hoặc `$1`) nên an toàn trước SQL Injection, đồng thời không phát sinh lớp runtime nặng nề.

## Chốt kiến thức – Ghi vào vở

- Drizzle khai báo bảng trực tiếp bằng code theo đúng dialect (`sqliteTable` / `pgTable`) kèm `.notNull()`, `.unique()` ở tầng DB.
- Truy vấn kiểu `db.select().from(...).where(eq(...))` sát SQL thuần và tự động parameterize tham số đầu vào.

**Đọc thêm:** [Drizzle: Schema Declaration](https://orm.drizzle.team/docs/sql-schema-declaration) · [Drizzle: Select](https://orm.drizzle.team/docs/select)
