# Thực hành: Đổi lớp truy cập dữ liệu

Bài thực hành tổng kết Module 08 kiểm chứng sức mạnh thực sự của **Repository Pattern**: bạn giữ nguyên toàn bộ tầng Service và bộ test nghiệp vụ, nhưng có thể hoán đổi trơn tru phần lưu trữ bên dưới giữa **SQLite thuần (`node:sqlite`)** và **Prisma/Drizzle** mà không phải sửa logic nghiệp vụ.

## Giữ chung một Contract cho mọi Adapter

Khi thiết kế hai adapter (ví dụ `createSqliteNoteRepo(db)` và `createPrismaNoteRepo(prisma)`), cả hai bắt buộc phải trả về **cùng một hình dạng dữ liệu (shape)**, **cùng thứ tự sắp xếp** và **cùng quy ước xử lý `null` / lỗi**:

```js
// Hợp đồng chung (Repository Contract)
// - create({ title }): Promise<{ id, title }>
// - findById(id): Promise<{ id, title } | null>
// - listAll(): Promise<Array<{ id, title }>> (sắp xếp theo id tăng dần)
```

Một lỗi rất hay xảy ra khi đổi từ SQLite sang ORM: SQLite trả về `undefined` khi `.get()` không tìm thấy dòng nào, còn Prisma trả về `null`; hoặc `lastInsertRowid` của SQLite có thể là `number | bigint`, còn Prisma trả `id` là `number`. Lớp Repository có trách nhiệm **chuẩn hóa** những khác biệt đó (luôn trả `null` khi thiếu, ép `Number(id)`) trước khi đưa dữ liệu lên Service.

## Chạy cùng một bộ Contract Test cho cả hai Adapter

Thay vì viết hai bộ test riêng rẽ, bạn viết **một hàm `runRepoContractTests(createRepo)`** kiểm tra toàn bộ: tạo mới, tìm theo ID, trả `null` khi không tồn tại, thứ tự `listAll()`, và lỗi khi trùng khóa `UNIQUE`. Chạy hàm test đó với cả adapter SQLite lẫn adapter Prisma/In-Memory là cách chắc chắn nhất để đảm bảo hoán đổi database không làm gãy ứng dụng.

## Chốt kiến thức – Ghi vào vở

- Repository contract thống nhất giúp Service hoàn toàn độc lập với SQLite, Prisma hay Drizzle.
- Lớp Repository phải chuẩn hóa shape dữ liệu, thứ tự `ORDER BY`, giá trị `null` khi thiếu bản ghi và lỗi nghiệp vụ trước khi trả lên Service.
- Chạy cùng một bộ contract test trên tất cả các adapter để chứng minh chúng hành xử giống hệt nhau.

**Đọc thêm:** [Node.js: SQLite API](https://nodejs.org/api/sqlite.html) · [Prisma CRUD](https://www.prisma.io/docs/orm/v7/prisma-client/queries/crud)
