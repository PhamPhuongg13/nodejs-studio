# Dự án cuối khóa: Đóng gói và phát hành

Bài cuối cùng của toàn bộ lộ trình Node.js Studio khép lại quy trình từ mã nguồn trên máy cá nhân đến sản phẩm sẵn sàng vận hành trên production:

1. **Đóng gói Docker tối ưu & an toàn**: dùng **Multi-stage Dockerfile** (`builder` biên dịch TypeScript → `runner` chỉ cài `npm ci --omit=dev` và copy `dist/`), chạy dưới quyền **`USER node`** không phải `root`, kèm `.dockerignore` loại bỏ `.env`, `.git`, `node_modules`.
2. **Tự động hóa kiểm tra qua GitHub Actions CI**: mọi thay đổi trước khi merge vào `main` đều phải đi qua quy trình `npm ci` → `typecheck` → `test` → `build` (và `docker build`), với quyền tối thiểu `permissions: { contents: read }`.
3. **Final Self-Audit**: kiểm tra lại toàn bộ checklist OWASP (BOLA, SQLi, HMAC, Secrets), test phục hồi khi shutdown, và tài liệu README/ADR trước khi phát hành.

Chúc mừng bạn đã hoàn thành trọn vẹn hành trình **21 modules — 218 bài học** từ nền tảng JavaScript, Node.js Core, Express 5, SQL/ORM, Bảo mật, TypeScript đến Kiến trúc hệ thống & Production!

## Chốt kiến thức – Ghi vào vở

- Đóng gói production bằng Multi-stage Dockerfile (`npm ci --omit=dev`, `USER node`) kèm `.dockerignore` chặt chẽ.
- Bắt buộc mọi thay đổi đi qua GitHub Actions CI (`npm ci` → `typecheck` → `test` → `build`) trước khi phát hành.

**Đọc thêm:** [Docker: Multi-stage Builds](https://docs.docker.com/build/building/multi-stage/) · [GitHub Actions: Building and Testing Node.js](https://docs.github.com/en/actions/use-cases-and-examples/building-and-testing/building-and-testing-nodejs)
