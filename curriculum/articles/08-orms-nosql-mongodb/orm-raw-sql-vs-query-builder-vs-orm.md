# Chọn SQL thuần, query builder hay ORM

Sau khi viết SQL thuần ở Module 07, bạn có thể tự hỏi: *"Tại sao các dự án lớn vẫn hay dùng Prisma hay Drizzle?"* Ngược lại, cũng có nhiều đội kỹ thuật chọn viết SQL thuần cho những truy vấn phức tạp. Thực tế không có công cụ nào tốt nhất cho mọi bài toán — mỗi mức trừu tượng đều có sự đánh đổi rõ ràng.

## So sánh ba mức tiếp cận dữ liệu

| Tiêu chí | Raw SQL (`pg`, `node:sqlite`) | Query Builder (`Drizzle`, `Knex`) | ORM (`Prisma`) |
|---|---|---|---|
| Kiểm soát SQL & Query Plan | Tuyệt đối | Rất cao (viết gần như SQL) | Trung bình (ORM tự sinh SQL) |
| Type-safety & Autocomplete | Tự định nghĩa | Rất tốt (từ schema TS) | Rất tốt (từ `schema.prisma`) |
| Tốc độ làm CRUD & Migration | Chậm hơn vì viết tay | Nhanh | Rất nhanh |
| Rủi ro query ngầm (N+1, dư cột) | Ít (vì bạn tự viết mọi câu) | Ít | Cần kiểm soát kỹ `include`/`select` |

## Giữ Service độc lập bằng Repository Contract

Bất kể bạn chọn Raw SQL, Drizzle hay Prisma, nguyên tắc kiến trúc tốt nhất là **không để Service phụ thuộc trực tiếp vào thư viện database**. Hãy định nghĩa một **Repository contract** (giao diện các hàm thuần như `findById(id)`, `insert(data)`) làm cầu nối:

```js
// Service chỉ gọi qua contract, không cần biết bên dưới là SQLite hay Prisma
export function createUserService(userRepo) {
  return {
    async register(email) {
      const existing = await userRepo.findByEmail(email);
      if (existing) throw new Error('Email đã tồn tại');
      return userRepo.insert({ email });
    },
  };
}
```

Nhờ ranh giới này, bạn có thể viết bài test nhanh bằng Repository giả trong RAM, hoặc nâng cấp từ SQLite lên PostgreSQL/Prisma mà không phải sửa một dòng nào trong tầng Service!

## Chốt kiến thức – Ghi vào vở

- Raw SQL kiểm soát tối đa query plan; Query Builder giữ sát SQL kèm type-safety; ORM tăng tốc phát triển CRUD và migration.
- Định nghĩa Repository contract (`findById`, `insert`) để giữ Service độc lập với thư viện database và dễ kiểm thử.

**Đọc thêm:** [Prisma Data Guide: SQL vs Query Builders vs ORMs](https://www.prisma.io/dataguide/types/relational/comparing-sql-query-builders-and-orms) · [SQLite: Query Planner](https://www.sqlite.org/queryplanner.html)
