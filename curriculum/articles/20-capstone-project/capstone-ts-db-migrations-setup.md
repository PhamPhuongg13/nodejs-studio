# Dự án cuối khóa: Dựng nền tảng TypeScript

Bước đầu tiên khi dựng dự án cuối khóa là tạo bộ khung TypeScript strict mode, validate cấu hình môi trường lúc khởi động, và xây dựng **Migration Runner** tự động cho `node:sqlite`.

## Fail-Fast Config với Zod v4 và Migration Runner

1. **Kiểm tra cấu hình trước khi mở cổng**: dùng Zod v4 validate `DB_PATH`, `JWT_SECRET` (tối thiểu 32 ký tự), `PORT` ngay lúc khởi động. Nếu thiếu biến bắt buộc, chỉ in tên biến lỗi và dừng ngay — tuyệt đối không dùng fallback nguy hiểm kiểu `|| 'dev-secret'`.
2. **Migration Runner an toàn với Transaction**: tạo bảng `_migrations (id TEXT PRIMARY KEY, applied_at TEXT NOT NULL)`. Khi chạy migrate, mở transaction cho từng file migration chưa áp dụng, chạy SQL nâng cấp schema và chèn tên file vào `_migrations` — đảm bảo mọi máy khởi động ra cùng một schema giống hệt nhau.

## Chốt kiến thức – Ghi vào vở

- Validate cấu hình bắt buộc (`DB_PATH`, `JWT_SECRET`, `PORT`) lúc khởi động bằng Zod v4 thay vì dùng fallback mặc định nguy hiểm.
- Migration Runner dùng bảng `_migrations` + Transaction để chạy tuần tự và an toàn.

**Đọc thêm:** [Node.js: `node:sqlite` DatabaseSync](https://nodejs.org/api/sqlite.html) · [Zod: API](https://zod.dev/api)
