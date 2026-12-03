# Tạo kiểu tái sử dụng

Giả sử bạn viết một hàm bọc response API `{ ok: true, data: ... }` hoặc một hàm lọc lấy vài trường công khai từ một object bất kỳ. Nếu gán kiểu `data: any`, bạn sẽ mất hoàn toàn gợi ý code (autocomplete) ở nơi gọi hàm. **Generics (`<T>`)** và **Utility Types** giúp bạn viết các hàm dùng chung mà vẫn giữ nguyên vẹn thông tin kiểu từ đầu vào tới đầu ra.

## Generics (`<T>`, `<K extends keyof T>`)

```ts
export function pickFields<T extends Record<string, unknown>, K extends keyof T>(
  source: T,
  keys: readonly K[]
): Pick<T, K> {
  const result = {} as Pick<T, K>;
  for (const key of keys) {
    if (Object.hasOwn(source, key)) {
      result[key] = source[key];
    }
  }
  return result;
}

const user = { id: 1, email: 'an@example.com', passwordHash: 'secret' };
const publicUser = pickFields(user, ['id', 'email']);
// TypeScript suy ra chính xác: { id: number; email: string }
```

## Utility Types: Chỉ tồn tại ở Compile-time!

Các Utility Types có sẵn như `Pick<T, K>`, `Omit<T, K>`, `Partial<T>`, `Readonly<T>` cực kỳ tiện để tạo kiểu DTO (ví dụ `Omit<User, 'passwordHash'>` cho response, `Partial<UpdateUserInput>` cho PATCH).

**Cảnh báo quan trọng:** Utility Types chỉ kiểm tra lúc biên dịch, **không tự xóa dữ liệu lúc chạy**! Nếu bạn viết `const dto: Omit<User, 'passwordHash'> = userFromDb;` và trả thẳng `res.json(dto)`, trường `passwordHash` **vẫn bị gửi ra mạng**! Luôn tạo object mới ở runtime (như hàm `pickFields` với `Object.hasOwn` ở trên) để lọc bỏ trường nhạy cảm thật sự.

## Chốt kiến thức – Ghi vào vở

- Generics (`<T>`, `<K extends keyof T>`) giữ nguyên mối liên hệ kiểu giữa đầu vào và đầu ra thay vì làm mất kiểu như `any`.
- `Pick`, `Omit`, `Partial`, `Readonly` giúp tạo biến thể DTO nhanh chóng nhưng chỉ tồn tại lúc compile-time.
- Luôn tạo object mới ở runtime (dùng `Object.hasOwn`) để loại bỏ trường nhạy cảm như `passwordHash` trước khi trả JSON.

**Đọc thêm:** [TypeScript: Generics](https://www.typescriptlang.org/docs/handbook/2/generics.html) · [TypeScript: Utility Types](https://www.typescriptlang.org/docs/handbook/utility-types.html)
