# Đặt kiểu cho Express 5

Khi đưa Express 5 sang TypeScript, nhiều người hay gặp cảnh đỏ lòm kiểu dữ liệu ở `req.params`, `req.body` hoặc `res.locals.user`. Express cung cấp sẵn các tham số generic cho `Request` và `Response`, nhưng bạn cần biết giới hạn thực sự của chúng để không tự lừa mình về độ an toàn lúc chạy.

## Định kiểu `Request` và `Response<ResBody, Locals>`

```ts
import type { Request, Response } from 'express';

interface TaskParams {
  taskId: string; // URL params luôn là string trước khi bạn tự parse!
}

interface AuthLocals {
  userId: number;
}

export function createGetTaskHandler(taskRepo: { findById: (id: number, userId: number) => Promise<unknown> }) {
  return async (req: Request<TaskParams>, res: Response<unknown, AuthLocals>) => {
    const id = Number(req.params.taskId);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'taskId không hợp lệ' });
    }

    const task = await taskRepo.findById(id, res.locals.userId);
    if (!task) return res.sendStatus(404);
    return res.json({ data: task });
  };
}
```

Chú ý hai điểm cốt lõi:
1. **Không bao giờ ép `req.params.taskId` thành `number` trong type (`{ taskId: number }`)**: Express luôn gán chuỗi vào `req.params`, nên khai báo kiểu `string` rồi tự parse và kiểm tra `Number.isInteger(id)` mới đúng sự thật.
2. **Dùng `res.locals` có kiểu rõ ràng (`Response<unknown, AuthLocals>`)**: đây là cách sạch nhất trong Express 5 để truyền `userId` từ middleware `requireAuth` sang handler mà không phải ép kiểu lại `req` toàn cục.

Tách handler thành factory nhận `taskRepo` giúp bạn viết unit test cho các nhánh `400`, `404`, `200` cực nhanh mà không cần khởi động HTTP server.

## Chốt kiến thức – Ghi vào vở

- `Request<Params, ResBody, ReqBody, ReqQuery, Locals>` và `Response<ResBody, Locals>` giúp định kiểu rõ ràng nhưng không tự validate lúc chạy.
- Luôn parse và kiểm tra số nguyên cho `req.params.id` thay vì ép kiểu `as number`; chia sẻ dữ liệu xác thực qua `res.locals` đã định kiểu.
- Tách handler thành factory nhận repository để dễ unit test từng nhánh HTTP status.

**Đọc thêm:** [Express 5: Error Handling](https://expressjs.com/en/guide/error-handling.html) · [TypeScript: Narrowing](https://www.typescriptlang.org/docs/handbook/2/narrowing.html)
