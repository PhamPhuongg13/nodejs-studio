# Quản lý dự án với npm

Khi xây dựng một ứng dụng Node.js thực tế, bạn hiếm khi tự viết lại mọi thứ từ đầu — từ việc phân tích ngày tháng, kiểm tra dữ liệu đầu vào đến tạo HTTP server. Thay vào đó, bạn cài thêm các thư viện (package) từ cộng đồng thông qua **npm** (*Node Package Manager*).

Nhưng nếu chỉ gõ `npm install` mà không hiểu điều gì xảy ra bên dưới, rất dễ gặp cảnh "máy mình chạy ngon, sang máy đồng nghiệp hoặc lên server lại lỗi". Bí mật nằm ở ba thứ: `package.json`, `package-lock.json` và quy tắc đánh số phiên bản **SemVer**.

## `package.json` là bản thiết kế, `package-lock.json` là bản chụp chính xác

Khi khởi tạo dự án bằng `npm init -y`, npm tạo ra file `package.json`. Đây là nơi khai báo thông tin dự án, các lệnh chạy (`scripts`), hệ module (`"type": "module"`) và danh sách thư viện dự án cần.

Bên trong `package.json`, thư viện được chia thành hai nhóm rõ rệt:
- `dependencies`: những thư viện ứng dụng **cần khi chạy thật** ở production (ví dụ `express`, `zod`).
- `devDependencies`: những công cụ **chỉ cần lúc lập trình và kiểm thử** (ví dụ `vitest`, `typescript`, `eslint`), cài bằng `npm install -D <tên-package>`.

```json
{
  "name": "order-service",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "node --watch src/server.js",
    "test": "vitest run"
  },
  "dependencies": {
    "express": "^5.1.0"
  },
  "devDependencies": {
    "vitest": "^3.0.0"
  }
}
```

Khi bạn chạy `npm install`, ngoài việc tải code vào thư mục `node_modules/`, npm còn tạo hoặc cập nhật file **`package-lock.json`**. File này ghi lại **chính xác tuyệt đối** từng phiên bản và mã kiểm tra toàn vẹn (hash) của mọi package — kể cả các package phụ thuộc gián tiếp.

Quy tắc quan trọng khi làm việc nhóm hoặc dùng Git:
- **Không** commit thư mục `node_modules/` (nặng và dễ xung đột hệ điều hành).
- **Luôn** commit cả `package.json` lẫn `package-lock.json` để mọi người và CI/CD cài ra cùng một cây thư viện y hệt nhau.
- Trên server CI/CD, dùng `npm ci` thay cho `npm install`: `npm ci` cài đúng theo `package-lock.json` và báo lỗi ngay nếu file lock không khớp với `package.json`.

## Đọc hiểu phiên bản SemVer (`MAJOR.MINOR.PATCH`)

Hầu hết các thư viện Node tuân theo chuẩn **Semantic Versioning (SemVer)** dạng `MAJOR.MINOR.PATCH`, ví dụ `5.1.2`:

- **PATCH** (`2`): sửa lỗi nhỏ, tương thích ngược hoàn toàn.
- **MINOR** (`1`): thêm tính năng mới, vẫn tương thích ngược với code cũ.
- **MAJOR** (`5`): thay đổi lớn có thể làm gãy code cũ (*breaking changes*).

Trong `package.json`, bạn thường thấy dấu `^` hoặc `~` đứng trước số phiên bản. Chúng quy định phạm vi tự động nâng cấp khi chạy `npm update` hoặc cài mới chưa có lockfile:

| Ký hiệu | Ý nghĩa | Ví dụ với `1.4.2` |
|---|---|---|
| `1.4.2` (không dấu) | Khóa cứng đúng một phiên bản | Chỉ `1.4.2` |
| `~1.4.2` | Cho phép tăng **PATCH** trong cùng `1.4.x` | `>= 1.4.2` và `< 1.5.0` |
| `^1.4.2` (mặc định của npm) | Cho phép tăng **MINOR** và **PATCH** trong cùng `1.x.x` | `>= 1.4.2` và `< 2.0.0` |

Lưu ý nhỏ: với phiên bản `0.x.y` (chưa ổn định), dấu `^0.4.2` sẽ thận trọng hơn, chỉ cho phép tăng `PATCH` (`< 0.5.0`) vì ở giai đoạn `0.x`, bản minor cũng có thể chứa thay đổi phá vỡ tương thích.

## Chạy script và an toàn khi cài package

Thay vì nhớ hàng loạt cờ dài dòng, bạn gom các lệnh thường dùng vào mục `"scripts"` rồi chạy qua `npm run <tên-script>` (riêng `npm start` và `npm test` có thể bỏ chữ `run`).

Một điểm nhiều người mới hay bỏ qua: cài một package từ npm đồng nghĩa với việc cho phép code của người khác chạy trên máy bạn (nhiều package còn có script `postinstall` tự chạy ngay lúc cài). Trước khi thêm một thư viện mới, hãy kiểm tra nhanh lượt tải, lịch sử cập nhật trên npmjs/GitHub, và thỉnh thoảng chạy `npm audit` để phát hiện các lỗ hổng bảo mật đã biết trong cây phụ thuộc.

## Chốt kiến thức – Ghi vào vở

- `package.json` khai báo cấu hình, scripts và dải phiên bản phụ thuộc; `package-lock.json` khóa chính xác phiên bản thực tế.
- Commit cả `package.json` và `package-lock.json`; không commit `node_modules/`.
- Dùng `npm ci` trên môi trường tự động hóa (CI/CD) để cài đúng theo lockfile.
- SemVer gồm `MAJOR.MINOR.PATCH`: `^` cho phép nâng minor + patch, `~` chỉ cho phép nâng patch.
- Phân biệt rõ `dependencies` (runtime) và `devDependencies` (chỉ dùng khi dev/test).

## Đọc thêm

- [npm Docs: package.json](https://docs.npmjs.com/cli/v11/configuring-npm/package-json/)
- [Node.js: An introduction to the npm package manager](https://nodejs.org/learn/getting-started/an-introduction-to-the-npm-package-manager)
