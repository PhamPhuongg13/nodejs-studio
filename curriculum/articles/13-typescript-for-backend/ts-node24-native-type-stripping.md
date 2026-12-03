# TypeScript giúp gì cho backend?

Khi dự án backend còn nhỏ, viết JavaScript thuần rất nhanh. Nhưng khi codebase lớn lên tới vài chục file — Controller gọi Service, Service gọi Repository — chỉ cần đổi tên một trường `userId` thành `ownerId` ở một file mà quên sửa ở chỗ khác, lỗi sẽ âm thầm nằm chờ tới lúc khách hàng bấm nút trên production mới nổ ra.

**TypeScript** bắt những lỗi lệch kiểu dữ liệu đó **ngay lúc bạn đang gõ code** (*compile-time*), trước khi chương trình kịp chạy.

## Node.js 24 chạy trực tiếp `.ts` bằng Type Stripping — nhưng KHÔNG Type-Check!

Trước đây, để chạy file `.ts` trong Node.js, bạn bắt buộc phải biên dịch ra `.js` bằng `tsc` hoặc cài công cụ ngoài. Từ **Node.js 24 LTS**, bạn có thể chạy thẳng `node server.ts` nhờ cơ chế **Type Stripping**: Node tự thay thế các phần khai báo type bằng khoảng trắng để V8 chạy như JavaScript bình thường.

Nhưng có hai điều **cực kỳ quan trọng** cần nhớ:
1. **Node.js chỉ xóa type, KHÔNG kiểm tra lỗi type**: nếu bạn truyền nhầm `string` vào hàm nhận `number`, `node server.ts` vẫn chạy bình thường! Bạn vẫn phải chạy `tsc --noEmit` trong lúc dev và trong CI.
2. **Chỉ dùng cú pháp có thể xóa được (Erasable Syntax)**: Node 24 chỉ chấp nhận các khai báo kiểu thuần túy (`type`, `interface`, `: string`, `import type`), và **từ chối** các cú pháp sinh ra code JS lúc chạy như `enum`, `namespace`, hay `constructor(public name: string)`.

```ts
// ✅ Cú pháp erasable chạy thẳng được trên Node 24
export interface User {
  id: number;
  email: string;
}

export function formatUser(user: User): string {
  return `${user.id}: ${user.email}`;
}
```

Cuối cùng, toàn bộ type của TypeScript biến mất hoàn toàn khi chạy thật — nên ở ranh giới nhận dữ liệu từ bên ngoài (`req.body`, JSON từ API ngoài), bạn vẫn **bắt buộc** kiểm tra bằng Zod hoặc type guard.

## Chốt kiến thức – Ghi vào vở

- Node.js 24 chạy trực tiếp `.ts` bằng **type stripping** (xóa phần type), nhưng **không** kiểm tra lỗi type — luôn chạy `tsc --noEmit` trong CI.
- Chỉ dùng cú pháp erasable (`type`, `interface`, type annotation, `import type`); tránh `enum`, `namespace` và parameter properties.
- Type biến mất lúc chạy nên luôn validate dữ liệu đầu vào (`unknown`) bằng Zod/type guard.

**Đọc thêm:** [Node.js: TypeScript Modules](https://nodejs.org/api/typescript.html) · [TypeScript: erasableSyntaxOnly](https://www.typescriptlang.org/tsconfig/erasableSyntaxOnly.html)
