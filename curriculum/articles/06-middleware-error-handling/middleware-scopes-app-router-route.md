# Middleware chạy ở đâu?

Không phải middleware nào cũng cần chạy cho toàn bộ ứng dụng. Có thứ cần chạy cho mọi request (như gắn `requestId`, parse JSON), có thứ chỉ cần bảo vệ một nhóm API quản trị (`/admin/*`), và có thứ chỉ gắn riêng cho đúng một endpoint đăng nhập (`POST /login`).

Express cho phép bạn kiểm soát phạm vi ảnh hưởng của middleware qua ba cấp độ.

## Ba cấp độ gắn Middleware: App → Router → Route

| Cấp độ | Cách gắn | Phạm vi áp dụng | Ví dụ điển hình |
|---|---|---|---|
| **App-level** | `app.use(fn)` | Mọi request đi vào `app` | Request logger, `express.json()`, CORS |
| **Router-level** | `router.use(fn)` | Chỉ các route nằm trong `router` đó | Middleware kiểm tra quyền cho `/admin` |
| **Route-level** | `router.post('/login', limiter, handler)` | Chỉ duy nhất endpoint đó | Rate limiter cho `/login`, upload file cho `/avatar` |

```js
import { Router } from 'express';

const adminRouter = Router();

// Chỉ bảo vệ các route bên trong adminRouter
adminRouter.use(requireAdmin);

// Route-level: thêm auditLog chỉ cho hành động xóa user
adminRouter.delete('/users/:id', auditLog, (req, res) => {
  res.sendStatus(204);
});

app.use('/api/admin', adminRouter);
```

## Phân biệt `req.baseUrl`, `req.path` và `req.originalUrl`

Khi một router được mount dưới prefix `/api/admin`, bên trong router đó ba thuộc tính URL trên `req` mang giá trị khác nhau:
- `req.originalUrl`: giữ nguyên đường dẫn đầy đủ ban đầu từ client (ví dụ `'/api/admin/users/42?force=true'`). Rất hữu ích khi ghi log!
- `req.baseUrl`: chứa phần prefix nơi router được mount (`'/api/admin'`).
- `req.path`: chỉ còn phần đường dẫn tương đối bên trong router (`'/users/42'`).

## Chốt kiến thức – Ghi vào vở

- Chọn đúng phạm vi middleware: `app.use` cho toàn cục, `router.use` cho nhóm tính năng, route-level cho từng endpoint cụ thể.
- Bên trong router đã mount: `req.baseUrl` là prefix của router, `req.path` là phần tương đối, còn `req.originalUrl` giữ nguyên URL đầy đủ ban đầu.

**Đọc thêm:** [Express: Using middleware](https://expressjs.com/en/guide/using-middleware/) · [Express: Routing](https://expressjs.com/en/guide/routing/)
