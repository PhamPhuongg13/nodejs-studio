# Chuẩn bị cấu hình khi triển khai

Code chạy trên máy cá nhân, môi trường staging và server production hoàn toàn giống nhau — thứ duy nhất thay đổi là **cấu hình** (chuỗi kết nối database, cổng mạng, JWT secret, chế độ log). Theo nguyên tắc **12-Factor App**, cấu hình phải được tách khỏi mã nguồn và truyền qua **biến môi trường (`process.env`)**.

## Validate Fail-Fast lúc khởi động bằng Zod

Đừng đợi tới khi người dùng gọi `POST /auth/login` mới phát hiện thiếu `JWT_SECRET`! Hãy kiểm tra toàn bộ `process.env` **một lần duy nhất lúc khởi động** trước khi gọi `app.listen()`:

```js
import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  DATABASE_URL: z.string().min(1),
  JWT_SECRET: z.string().min(32),
});

export function loadConfig(rawEnv = process.env) {
  const parsed = envSchema.safeParse(rawEnv);
  if (!parsed.success) {
    // CHỈ log tên biến lỗi, TUYỆT ĐỐI không in giá trị secret ra console!
    const badKeys = parsed.error.issues.map((i) => i.path.join('.')).join(', ');
    console.error(`Cấu hình môi trường không hợp lệ tại: ${badKeys}`);
    process.exit(1);
  }
  return parsed.data;
}
```

## Chốt kiến thức – Ghi vào vở

- Tách cấu hình khỏi mã nguồn theo 12-Factor App; validate toàn bộ `process.env` một lần lúc khởi động trước khi `app.listen()`.
- Khi cấu hình lỗi, chỉ log **tên biến** bị sai (không in giá trị secret) rồi dừng tiến trình ngay (*fail-fast*).

**Đọc thêm:** [Zod: Basics](https://zod.dev/basics)
