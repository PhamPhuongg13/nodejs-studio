# Tổ chức route với Router

Khi ứng dụng mới có 3–4 route, đặt tất cả vào `app.js` vẫn rất gọn. Nhưng khi dự án lớn lên tới hàng chục tính năng (`/users`, `/orders`, `/products`, `/payments`), file `app.js` sẽ phình to thành hàng nghìn dòng khó bảo trì.

**`express.Router()`** giúp bạn chia nhỏ các nhóm route theo từng tính năng thành những "mini-app" độc lập rồi gắn (mount) vào `app` chính.

## Mount Router theo prefix và tránh lặp đường dẫn

Bên trong router con, bạn chỉ viết đường dẫn tương đối (`'/'`, `'/:id'`) thay vì lặp lại `'/orders'` ở mọi nơi:

```js
// routes/orders.js
import { Router } from 'express';

export const ordersRouter = Router();

ordersRouter.get('/', (_req, res) => {
  res.json({ items: [] });
});

ordersRouter.get('/:orderId', (req, res) => {
  res.json({ orderId: req.params.orderId });
});
```

```js
// app.js
import express from 'express';
import { ordersRouter } from './routes/orders.js';

const app = express();
app.use('/api/v1/orders', ordersRouter);
```

Khi gắn bằng `app.use('/api/v1/orders', ordersRouter)`, đường dẫn `'/'` bên trong router sẽ tương ứng với `GET /api/v1/orders`, còn `'/:orderId'` tương ứng với `GET /api/v1/orders/:orderId`.

## Chia sẻ tham số từ Router cha bằng `{ mergeParams: true }`

Đôi khi bạn muốn lồng router con vào bên trong router cha, ví dụ `GET /orgs/:orgId/members/:memberId`. Mặc định, `membersRouter` sẽ **không** nhìn thấy `req.params.orgId` của router cha. Để router con đọc được đầy đủ tham số từ cấp cha, chỉ cần truyền `{ mergeParams: true }` khi khởi tạo:

```js
const membersRouter = Router({ mergeParams: true });

membersRouter.get('/:memberId', (req, res) => {
  res.json({ orgId: req.params.orgId, memberId: req.params.memberId });
});

orgsRouter.use('/:orgId/members', membersRouter);
```

## Chốt kiến thức – Ghi vào vở

- `express.Router()` tách nhóm route theo từng tính năng với đường dẫn tương đối `/` và `/:id`.
- Mount bằng `app.use('/prefix', router)` và tránh lặp lại prefix bên trong router con.
- Bật `{ mergeParams: true }` khi router con lồng nhau cần đọc `req.params` từ router cha.

**Đọc thêm:** [Express Router API](https://expressjs.com/en/5x/api/) · [Express Routing](https://expressjs.com/en/guide/routing/)
