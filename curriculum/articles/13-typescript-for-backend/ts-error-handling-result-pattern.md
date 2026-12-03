# Xử lý lỗi trong TypeScript

Trong JavaScript/TypeScript, khi gọi một hàm có dùng `throw new Error(...)`, chữ ký hàm `function findUser(id: number): Promise<User>` **không hề cho người gọi biết** hàm này có thể ném ra những lỗi gì (`NotFoundError`? `ConflictError`?). Kết quả là rất dễ quên xử lý một nhánh lỗi nghiệp vụ quan trọng.

## Mẫu `Result<T, E>`: Đưa lỗi nghiệp vụ vào hệ thống kiểu

Thay vì `throw` cho các lỗi nghiệp vụ dự kiến được (`400`, `404`, `409`), bạn trả về một **Discriminated Union** `Result<T, E>`:

```ts
export type Result<T, E> =
  | { ok: true; value: T }
  | { ok: false; error: E };

type OrderError =
  | { code: 'NOT_FOUND' }
  | { code: 'OUT_OF_STOCK'; available: number };

function mapErrorStatus(err: OrderError): number {
  switch (err.code) {
    case 'NOT_FOUND':
      return 404;
    case 'OUT_OF_STOCK':
      return 409;
    default: {
      const exhaustive: never = err;
      return exhaustive;
    }
  }
}
```

Nhờ `Result<T, E>`, TypeScript **bắt buộc** Controller phải kiểm tra `if (!res.ok)` trước khi đọc được `res.value`, và kiểm tra `never` trong `switch` đảm bảo mọi mã lỗi mới đều được ánh xạ HTTP status đầy đủ. Trong khi đó, các lỗi hạ tầng bất ngờ (đứt mạng DB, lỗi ổ đĩa → `500`/`503`) vẫn cứ để `throw` bình thường lên Global Error Middleware để không che giấu sự cố thật.

## Chốt kiến thức – Ghi vào vở

- `Result<T, E>` đưa các lỗi nghiệp vụ dự kiến vào hệ thống kiểu, buộc nơi gọi phải xử lý rõ nhánh `!ok`.
- Dùng `Result` cho domain error (`400`/`404`/`409`) và giữ exception cho lỗi hạ tầng bất ngờ (`500`/`503`).
- Kết hợp `switch` + `never` để đảm bảo mọi mã lỗi mới đều được ánh xạ HTTP status đầy đủ.

**Đọc thêm:** [TypeScript: Narrowing](https://www.typescriptlang.org/docs/handbook/2/narrowing.html) · [TypeScript: The `never` type](https://www.typescriptlang.org/docs/handbook/2/narrowing.html#the-never-type)
