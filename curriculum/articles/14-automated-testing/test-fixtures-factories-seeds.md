# Tạo dữ liệu kiểm thử

Trong một bộ test lớn, nếu mỗi bài test lại gõ tay một object user dài 10 dòng `{ email: 'a@b.com', name: 'A', role: 'member', ... }`, chỉ cần bảng `users` thêm một cột bắt buộc mới là bạn phải đi sửa hàng chục file test! Ngược lại, nếu dùng chung một object mẫu cố định (`const defaultUser = ...`), một bài test lỡ sửa `defaultUser.role = 'admin'` sẽ làm hỏng các bài test khác.

## Test Factory: Luôn trả Object mới và dùng bộ đếm tuần tự

Giải pháp chuẩn là viết các hàm **Factory** nhỏ gọn như `buildUser(overrides = {})`:
- Tự động điền đầy đủ các trường hợp lệ mặc định.
- Cho phép mỗi bài test chỉ ghi đè (**override**) đúng trường mà nó đang muốn kiểm tra.
- **Dùng bộ đếm tuần tự** (`seq += 1`) hoặc seed cố định thay cho `Math.random()` để nếu bài test thất bại trên CI, bạn có thể tái hiện lại y hệt dữ liệu đó trên máy mình.

```js
let seq = 0;

export function buildUser(overrides = {}) {
  seq += 1;
  return {
    email: `user-${seq}@example.com`,
    name: `User ${seq}`,
    role: 'member',
    ...overrides,
  };
}
```

## Chốt kiến thức – Ghi vào vở

- Factory sinh dữ liệu mặc định hợp lệ và cho override đúng field cần test, luôn trả về object mới.
- Ưu tiên bộ đếm tuần tự hoặc giá trị cố định thay cho `Math.random()` để bài test luôn tái hiện được.

**Đọc thêm:** [Node.js: SQLite API](https://nodejs.org/api/sqlite.html) · [Node.js: Test Runner API](https://nodejs.org/api/test.html)
