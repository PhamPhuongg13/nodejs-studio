# Bắt đầu với Docker

"Trên máy tôi chạy bình thường, sao lên server lại lỗi thiếu thư viện hoặc sai phiên bản Node?" **Docker** giải quyết dứt điểm bài toán đó bằng cách đóng gói toàn bộ ứng dụng của bạn — đúng phiên bản Node.js 24, đúng `node_modules` và mã nguồn — vào một **Container Image** chạy đồng nhất ở mọi nơi.

## Tối ưu thứ tự Layer Cache trong `Dockerfile`

Docker xây dựng image theo từng lớp (**layer**) và lưu cache cho những lớp chưa thay đổi. Sai lầm phổ biến nhất là viết `COPY . .` trước rồi mới chạy `npm ci` — khi đó chỉ cần sửa 1 chữ trong code là Docker phải tải và cài lại toàn bộ `node_modules` từ đầu!

Thứ tự đúng để tận dụng cache tối đa:

```dockerfile
FROM node:24-slim
WORKDIR /app

# 1. Copy riêng file khai báo phụ thuộc trước
COPY package.json package-lock.json ./
RUN npm ci

# 2. Sau đó mới copy mã nguồn ứng dụng
COPY . .
CMD ["node", "dist/server.js"]
```

## Đừng quên `.dockerignore`!

Luôn tạo file `.dockerignore` (tương tự `.gitignore`) để loại bỏ `node_modules`, `.git`, `.env`, `logs`, `*.db` khỏi build context. Làm vậy vừa giúp `docker build` nhanh hơn gấp nhiều lần, vừa đảm bảo **không bao giờ nhúng nhầm file `.env` chứa secret vào trong Docker image**.

## Chốt kiến thức – Ghi vào vở

- Luôn `COPY package*.json` và chạy `npm ci` **trước** `COPY . .` để tận dụng Docker layer cache.
- Dùng `.dockerignore` loại bỏ `.env`, `.git`, `node_modules`, `logs`; tuyệt đối không nhúng secret vào Docker image.

**Đọc thêm:** [Docker: Optimize build cache](https://docs.docker.com/build/cache/optimize/)
