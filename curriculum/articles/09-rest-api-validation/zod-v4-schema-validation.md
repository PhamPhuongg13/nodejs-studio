# Kiểm tra dữ liệu với Zod

Kiểm tra dữ liệu đầu vào bằng hàng chục câu `if (typeof body.email !== 'string' || ...)` thủ công rất dài dòng và dễ bỏ sót trường hợp biên. **Zod (v4)** giúp bạn khai báo hình dạng dữ liệu chuẩn dưới dạng một schema ngắn gọn, vừa kiểm tra hợp lệ, vừa chuẩn hóa (trim, ép kiểu) và suy ra kiểu TypeScript tự động.

## Dùng `safeParse()` ở biên HTTP và chỉ dùng `result.data`

Trong Express route hoặc middleware, hãy dùng `schema.safeParse(input)` thay vì `schema.parse(input)` nếu bạn muốn tự trả về lỗi `400` gọn gàng mà không cần `try/catch` riêng:

```js
import { z } from 'zod';

const createOrderSchema = z.object({
  title: z.string().trim().min(1).max(120),
  quantity: z.number().int().min(1).max(100),
});

const result = createOrderSchema.safeParse({ title: '  Sách Node  ', quantity: 2, isAdmin: true });
if (result.success) {
  // result.data tự động trim và LOẠI BỎ field thừa 'isAdmin'!
  console.log(result.data);
}
```

```output
{ title: 'Sách Node', quantity: 2 }
```

Luôn lấy dữ liệu từ **`result.data`** để đưa xuống Service/Database — tuyệt đối không quay lại dùng `req.body` gốc vì `req.body` vẫn còn các trường thừa chưa được lọc!

## Hai cái bẫy của `z.coerce` khi đọc Query Params

Khi parse `req.query` (mọi giá trị đều là chuỗi), nhiều người hay dùng `z.coerce.number()` hoặc `z.coerce.boolean()`. Hãy cẩn thận với hai hành vi ngầm của JavaScript:
1. **`Number("") === 0`**: nếu client gửi `?limit=`, `z.coerce.number()` biến chuỗi rỗng thành số `0`! Luôn kết hợp `.int().min(1).max(100)` (hoặc kiểm tra chuỗi không rỗng) để chặn `0` và số âm.
2. **`Boolean("false") === true`**: trong JavaScript, mọi chuỗi khác rỗng đều là truthy! `z.coerce.boolean().parse("false")` sẽ ra `true`! Với boolean trong query string, hãy parse tường minh bằng `z.enum(['true', 'false']).transform((v) => v === 'true')`.

## Chốt kiến thức – Ghi vào vở

- Dùng `schema.safeParse(input)` ở ranh giới HTTP và luôn sử dụng `result.data` đã được chuẩn hóa, loại bỏ field thừa thay cho `req.body` gốc.
- Cẩn thận với `z.coerce.number("") === 0` và `z.coerce.boolean("false") === true`; luôn đặt `.min()/.max()` và parse boolean string tường minh.

**Đọc thêm:** [Zod: Basics](https://zod.dev/basics) · [Zod: API](https://zod.dev/api)
