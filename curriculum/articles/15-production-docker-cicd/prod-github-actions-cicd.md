# Tự động kiểm tra với GitHub Actions

Chạy `npm test` bằng tay trên máy trước khi push rất dễ bị quên khi đang vội sửa gấp một lỗi. **GitHub Actions (CI)** tự động tạo một máy ảo sạch sẽ trên cloud mỗi khi bạn mở Pull Request, cài dependencies từ đầu bằng `npm ci` và chạy toàn bộ bước kiểm tra chất lượng trước khi cho phép merge.

## Workflow CI chuẩn và nguyên tắc quyền tối thiểu

Một file `.github/workflows/ci.yml` gọn gàng cho Node.js 24 gồm các bước: `checkout` → `setup-node` (chọn `node-version: 24`, bật `cache: 'npm'`) → `npm ci` → `npm run lint` → `npm run typecheck` → `npm test` → `docker build`.

Về bảo mật CI/CD:
- Luôn khai báo quyền tối thiểu ở đầu workflow: `permissions: { contents: read }`.
- Với Pull Request gửi từ repository fork bên ngoài, GitHub mặc định không cấp `secrets` cho workflow `pull_request` — tuyệt đối không chuyển sang dùng `pull_request_target` kết hợp checkout code từ fork vì sẽ làm lộ toàn bộ secrets của dự án!

## Chốt kiến thức – Ghi vào vở

- Workflow CI chuẩn chạy trên `pull_request` với Node 24, `npm ci`, `lint`, `typecheck`, `test` và `docker build`.
- Áp dụng quyền tối thiểu (`permissions: contents: read`) và không cấp secrets cho mã nguồn từ fork bên ngoài.

**Đọc thêm:** [GitHub Actions: Node.js CI Tutorial](https://docs.github.com/en/actions/tutorials/build-and-test-code/nodejs)
