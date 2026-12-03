# Giới hạn quyền của tiến trình Node.js

Mặc định khi chạy `node app.js`, tiến trình Node.js có toàn quyền của người dùng hiện tại: đọc mọi file bạn có quyền đọc (kể cả `~/.ssh/id_rsa`), ghi mọi thư mục, hoặc gọi lệnh shell qua `child_process`. Nếu dự án lỡ cài phải một package npm có mã độc, nó có thể làm bất cứ điều gì!

## Mô hình quyền `--permission` trong Node.js 24

Node.js 24 hỗ trợ chính thức cờ **`--permission`** theo nguyên tắc **Deny-by-Default**: khi bật cờ này, tiến trình bị **chặn mặc định** không được đọc/ghi filesystem, không được mở `child_process` hay `worker_threads` trừ khi bạn cấp quyền tường minh:

```sh
node --permission --allow-fs-read=/app/public --allow-fs-write=/app/tmp server.js
```

Trong code, bạn có thể kiểm tra trước khi thực hiện thao tác nhạy cảm bằng `process.permission.has('fs.write', targetPath)`. Và khi kiểm tra đường dẫn do người dùng gửi lên, luôn dùng `fs.realpathSync()` để giải quyết symlink thật trước khi so sánh tiền tố thư mục, kết hợp mô hình phòng thủ nhiều lớp (*defense-in-depth*) ở cả OS/container lẫn code ứng dụng.

## Chốt kiến thức – Ghi vào vở

- Cờ `--permission` trong Node 24 khóa chặt filesystem, `child_process`, `worker_threads` theo nguyên tắc deny-by-default.
- Luôn giải quyết `realpathSync` và kết hợp defense-in-depth khi chạy mã hoặc xử lý đường dẫn không tin cậy.

**Đọc thêm:** [Node.js: Permissions (`--permission`)](https://nodejs.org/api/permissions.html) · [Node.js: Security Best Practices](https://nodejs.org/learn/getting-started/security-best-practices)
