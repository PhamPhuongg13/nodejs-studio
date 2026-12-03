# Kết hợp Zod và TypeScript

Viết `interface CreateOrderBody` ở một chỗ rồi viết lại đúng từng ấy trường trong `createOrderSchema` ở chỗ khác rất dễ bị lệch nhau khi dự án thay đổi. Với **`z.infer<typeof schema>`**, bạn chỉ định nghĩa cấu trúc dữ liệu **một lần duy nhất** bằng Zod — nó vừa là bộ kiểm tra dữ liệu lúc chạy (*runtime validation*), vừa tự sinh ra kiểu TypeScript lúc biên dịch (*static type*).

## Một nguồn chân lý duy nhất: `z.infer` (và `z.input` vs `z.output`)

```ts
import { z } from 'zod';

const createOrderSchema = z.object({
  productId: z.number().int().positive(),
  note: z.string().trim().default(''),
});

// Tự động suy ra: { productId: number; note: string }
type CreateOrderDto = z.infer<typeof createOrderSchema>;
```

Khi schema có `.default()` hoặc `.transform()`, kiểu đầu vào thô (`z.input<typeof schema>` — `note` là tùy chọn) khác với kiểu đầu ra sau khi parse (`z.output<typeof schema>` — `note` luôn là `string`). `z.infer` chính là `z.output`.

Sau khi `const parsed = createOrderSchema.safeParse(req.body)` thành công, **luôn truyền `parsed.data`** xuống Service thay vì dùng `req.body` gốc. Và kể cả khi bạn chia sẻ schema này trong monorepo để frontend dùng chung cho form, **backend vẫn luôn phải tự gọi `safeParse()` lại từ đầu** và tự kiểm tra quyền sở hữu!

## Chốt kiến thức – Ghi vào vở

- `z.infer<typeof schema>` tạo nguồn chân lý duy nhất cho cả kiểm tra runtime (Zod) lẫn static type (TypeScript).
- Luôn dùng `parsed.data` sau `safeParse` thành công, và phân biệt `z.input` với `z.output` khi dùng `.default()`/`.transform()`.
- Chia sẻ schema với frontend giúp đồng bộ form, nhưng backend vẫn bắt buộc tự parse và kiểm tra quyền độc lập.

**Đọc thêm:** [Zod: Basics](https://zod.dev/basics) · [TypeScript: Type Inference](https://www.typescriptlang.org/docs/handbook/type-inference.html)
