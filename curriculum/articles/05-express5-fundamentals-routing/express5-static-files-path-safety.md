# Phục vụ file tĩnh an toàn

Ngoài JSON API, nhiều ứng dụng backend cần trả về các tệp tĩnh như ảnh đại diện, file CSS/JS đã build, hoặc tài liệu PDF. Express tích hợp sẵn middleware **`express.static()`** giúp phục vụ file kèm theo `Content-Type`, `ETag` và kiểm tra chống path traversal.

Tuy nhiên, chỉ một chút bất cẩn trong cách truyền đường dẫn thư mục cũng có thể làm lộ file `.env` hoặc toàn bộ mã nguồn dự án ra ngoài internet!

## Không bao giờ mount thư mục gốc dự án — dùng `public/` và `import.meta.dirname`

Quy tắc vàng khi dùng `express.static`:
1. **Chỉ phục vụ một thư mục con dành riêng cho file công khai** (như `public/`), tuyệt đối không truyền `.` hay thư mục gốc chứa `package.json`, `.env`, `src/`.
2. **Gắn trên một tiền tố (prefix) rõ ràng** như `/assets` để tách biệt rạch ròi với các API route.
3. **Dùng đường dẫn tuyệt đối tính từ vị trí file hiện tại** bằng `import.meta.dirname` (có sẵn từ Node 20.11+ / Node 24) thay vì đường dẫn tương đối `'./public'` (vốn phụ thuộc vào việc bạn đứng ở thư mục nào khi gõ lệnh `node`):

```js
import path from 'node:path';
import express from 'express';

const app = express();
const publicDir = path.join(import.meta.dirname, 'public');

app.use(
  '/assets',
  express.static(publicDir, {
    dotfiles: 'ignore', // Từ chối ẩn các file bắt đầu bằng dấu chấm (.env, .git)
    index: false,       // Không tự trả index.html nếu không cần
    maxAge: '1h',
  })
);
```

Với cấu hình trên, file `public/logo.png` sẽ được truy cập tại `/assets/logo.png`. Nếu ai đó thử yêu cầu `/assets/../.env` hoặc `/assets/.git/config`, Express sẽ chặn lại an toàn và chuyển tiếp xuống handler `404` của bạn.

## Chốt kiến thức – Ghi vào vở

- Chỉ phục vụ file tĩnh từ một thư mục riêng (`public/`) gắn trên prefix rõ ràng (`/assets`).
- Luôn tạo đường dẫn tuyệt đối bằng `path.join(import.meta.dirname, 'public')` để không bị lệch theo thư mục làm việc (`cwd`).
- Giữ `dotfiles: 'ignore'` (mặc định) và cân nhắc `maxAge` phù hợp cho trình duyệt cache tài nguyên tĩnh.

**Đọc thêm:** [Express: Serving static files](https://expressjs.com/en/starter/static-files/) · [Node.js: ESM `import.meta.dirname`](https://nodejs.org/api/esm.html)
