# Đặt kiểu cho dữ liệu database

Khi dùng `node:sqlite` (hoặc `pg`) với TypeScript, hàm `stmt.get(...)` mặc định trả về `Record<string, unknown> | undefined`. Một thói quen nguy hiểm là viết `return row as TaskDto;` — nếu câu SQL đổi tên cột hoặc bạn viết thiếu một cột trong `SELECT`, TypeScript vẫn im lặng cho qua, để lại lỗi `undefined` lúc chạy!

## Map tường minh từng cột và kiểm tra `owner_id` trong Repository

Thay vì ép kiểu `as TaskDto`, hãy đọc từng cột một cách tường minh (hoặc parse qua schema) bên trong Repository, đồng thời luôn lọc kèm `owner_id = ?` ngay trong SQL để chặn BOLA:

```ts
export interface TaskDto {
  id: number;
  title: string;
  done: boolean;
}

function mapTaskRow(row: Record<string, unknown>): TaskDto {
  return {
    id: Number(row.id),
    title: String(row.title),
    done: Boolean(row.done),
  };
}
```

Khi một thao tác cần cập nhật nhiều bảng trong cùng một transaction, hãy truyền chung handle `db` (hoặc `tx`) từ tầng Service xuống các hàm Repository để tất cả chạy trong cùng một ranh giới nguyên tử `BEGIN IMMEDIATE ... COMMIT`.

## Chốt kiến thức – Ghi vào vở

- Repository đóng gói SQL và trả về domain DTO rõ ràng (`TaskDto | undefined`), map tường minh từng cột thay vì ép kiểu `row as TaskDto`.
- Luôn dùng prepared statements và lọc `owner_id = ?` ngay trong truy vấn để ngăn SQLi và BOLA.
- Truyền chung connection/transaction handle từ Service vào Repository để đảm bảo tính nguyên tử.

**Đọc thêm:** [Node.js: SQLite](https://nodejs.org/api/sqlite.html) · [TypeScript: Object Types](https://www.typescriptlang.org/docs/handbook/2/objects.html)
