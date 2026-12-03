# Migration và quan hệ trong Drizzle

Khi sử dụng Drizzle trong dự án thực tế, có hai điểm rất dễ nhầm: sự khác biệt giữa lệnh sinh migration (`generate` + `migrate`) với `push`, và sự khác biệt giữa `.references()` (khóa ngoại thật) với `relations()` (metadata truy vấn).

## Luồng Migration an toàn: `generate` → review SQL → `migrate`

1. Sửa file schema TypeScript (ví dụ thêm cột hoặc bảng mới).
2. Chạy `npx drizzle-kit generate` để Drizzle sinh ra tệp `.sql` trong thư mục `drizzle/`.
3. **Đọc lại tệp `.sql` vừa sinh** để chắc chắn không có lệnh `DROP` hay `ALTER` ngoài ý muốn.
4. Chạy `npx drizzle-kit migrate` để áp dụng lên database. Không dùng `drizzle-kit push` trên môi trường production.

## `.references()` vs `relations()`

- **`.references(() => users.id)`** nằm ngay trong định nghĩa cột của bảng: nó tạo ra **`FOREIGN KEY` thật trong SQLite/PostgreSQL** để database bảo vệ tính toàn vẹn dữ liệu.
- **`relations(orders, ({ one }) => ...)`** là khai báo riêng ở tầng ứng dụng: nó **không** tạo khóa ngoại trong database, mà chỉ giúp Drizzle biết cách nối bảng khi bạn dùng cú pháp `db.query.orders.findMany({ with: { user: true } })`.

## Chốt kiến thức – Ghi vào vở

- Dùng `drizzle-kit generate` để sinh và kiểm tra tệp SQL trước khi chạy `drizzle-kit migrate`; không dùng `push` trên production.
- `.references()` tạo khóa ngoại thật trong DB; `relations()` chỉ là metadata cho phép query lồng nhau với `with`.

**Đọc thêm:** [Drizzle: Migrations](https://orm.drizzle.team/docs/migrations) · [Drizzle: Relations](https://orm.drizzle.team/docs/relations)
