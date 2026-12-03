# Tạo Docker image gọn và an toàn

Nếu build một ứng dụng TypeScript bằng một `Dockerfile` đơn giản, image cuối cùng của bạn sẽ mang theo cả mã nguồn `.ts`, trình biên dịch `typescript`, `vitest` và hàng trăm MB `devDependencies` — vừa nặng, vừa mở rộng bề mặt tấn công không cần thiết, lại còn chạy dưới quyền `root` mặc định trong container!

## Multi-stage Build + `USER node`

**Multi-stage build** chia `Dockerfile` làm 2 giai đoạn rõ rệt:
1. **`builder`**: cài đủ dependencies, chạy `npm run build` để biên dịch TypeScript ra thư mục `dist/`.
2. **`runner`** (ảnh cuối cùng): chỉ cài production dependencies (`npm ci --omit=dev`), copy thư mục `dist/` từ stage `builder` sang, và chuyển sang người dùng không có quyền quản trị **`USER node`**.

```dockerfile
FROM node:24-slim AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:24-slim AS runner
WORKDIR /app
ENV NODE_ENV=production
COPY package*.json ./
RUN npm ci --omit=dev
COPY --from=builder /app/dist ./dist
USER node
CMD ["node", "dist/server.js"]
```

Image `node:24-slim` (trên nền Debian nhẹ) thường được ưu tiên hơn `alpine` khi dự án có các native module C/C++ cần tương thích glibc ổn định.

## Chốt kiến thức – Ghi vào vở

- Multi-stage Dockerfile tách stage `builder` (biên dịch) khỏi `runner` (chỉ giữ `dist/` và `--omit=dev`).
- Luôn đặt `USER node` ở stage cuối để container không chạy bằng quyền `root`, và ưu tiên `slim` khi cần tương thích native modules.

**Đọc thêm:** [Docker: Multi-stage builds](https://docs.docker.com/build/building/multi-stage)
