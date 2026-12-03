# Các kiểu dữ liệu thường dùng

Khi nhận dữ liệu từ `JSON.parse()` hoặc `req.body`, nhiều người mới hay dùng `any` cho nhanh (`const data: any = ...`). Nhưng `any` thực chất là tắt hoàn toàn TypeScript cho biến đó — nó lây lan ra mọi hàm nhận biến ấy và làm mất hết tác dụng bảo vệ của TypeScript.

## Dùng `unknown` và Type Guard tại Runtime

Thay vì `any`, mọi dữ liệu chưa kiểm chứng từ bên ngoài phải mang kiểu **`unknown`**. TypeScript sẽ không cho bạn đọc thuộc tính trên `unknown` cho tới khi bạn **thu hẹp kiểu (narrowing)** bằng kiểm tra runtime thực sự:

```ts
export interface LoginPayload {
  email: string;
  password: string;
}

export function isLoginPayload(value: unknown): value is LoginPayload {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return false;
  }
  const record = value as Record<string, unknown>;
  return typeof record.email === 'string' && typeof record.password === 'string';
}
```

Chú ý hai chi tiết kinh điển trong JavaScript: `typeof null === 'object'` và `typeof [] === 'object'`. Vì vậy, khi viết type guard cho object, luôn loại trừ `value === null` và `Array.isArray(value)` trước khi kiểm tra các trường bên trong!

## Discriminated Unions + `never` để không sót nhánh

Khi một đối tượng có nhiều trạng thái khác nhau (ví dụ kết quả thanh toán: thành công có `transactionId`, thất bại có `reason`), hãy dùng **Discriminated Union** với một trường chung như `status`:

```ts
type PaymentResult =
  | { status: 'paid'; transactionId: string }
  | { status: 'failed'; reason: string };

function formatPayment(result: PaymentResult): string {
  switch (result.status) {
    case 'paid':
      return `Đã thanh toán: ${result.transactionId}`;
    case 'failed':
      return `Thất bại: ${result.reason}`;
    default: {
      const exhaustive: never = result; // Báo lỗi compile nếu sau này thêm status mới mà quên xử lý!
      return exhaustive;
    }
  }
}
```

## Chốt kiến thức – Ghi vào vở

- Nhận dữ liệu bên ngoài dưới dạng `unknown` (tránh `any`) và thu hẹp kiểu bằng kiểm tra runtime thực sự.
- Khi viết type guard cho object, luôn loại `null` và `Array.isArray`, rồi kiểm tra từng thuộc tính.
- Dùng Discriminated Unions kèm kiểm tra `never` trong `switch` để không bao giờ bỏ sót trạng thái mới.

**Đọc thêm:** [TypeScript: Narrowing](https://www.typescriptlang.org/docs/handbook/2/narrowing.html) · [TypeScript: Everyday Types](https://www.typescriptlang.org/docs/handbook/2/everyday-types.html)
