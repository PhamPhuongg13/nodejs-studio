# Rủi ro từ dữ liệu và gói npm

Không chỉ câu SQL hay cookie mới có lỗ hổng — ngay cả một vòng lặp merge object, một biểu thức chính quy (Regex) viết ẩu, hay một package bạn mới cài bằng `npm install` cũng có thể làm sập hoặc chiếm quyền server Node.js.

## 1. Prototype Pollution

Nếu bạn viết hàm gộp object đệ quy từ `req.body` mà không lọc key, kẻ xấu gửi JSON `{"__proto__": {"isAdmin": true}}` có thể chèn thuộc tính vào `Object.prototype` dùng chung cho toàn bộ ứng dụng!
- **Phòng chống**: luôn lọc trường bằng **allowlist** (hoặc Zod schema), từ chối các key nguy hiểm (`__proto__`, `constructor`, `prototype`) ở mọi độ sâu, và dùng **`Object.hasOwn(obj, key)`** (hoặc `Map`) thay vì đọc trực tiếp `obj[key]`.

## 2. ReDoS (Regular Expression Denial of Service)

Vì Node.js chạy Regex trên **main thread**, một Regex có lặp lồng nhau như `/^(a+)+$/` khi gặp chuỗi đầu vào dài toàn chữ `'a'` kết thúc bằng `'!'` sẽ khiến CPU quay 100% hàng chục giây — làm treo toàn bộ Event Loop chỉ bằng 1 request!
- **Phòng chống**: tránh Regex lặp lồng nhau (*catastrophic backtracking*), và luôn giới hạn độ dài chuỗi (`max(200)`) trước khi chạy Regex.

## 3. Supply Chain (Chuỗi cung ứng npm)

Mỗi package cài từ npm là mã nguồn bên thứ ba chạy trực tiếp trong ứng dụng của bạn. Hãy luôn khóa phiên bản qua `package-lock.json`, cài trên CI bằng `npm ci`, chạy `npm audit` định kỳ, và hạn chế cài thêm package mới nếu Node.js chuẩn đã làm sẵn (như `fetch`, `node:crypto`, `node:sqlite`).

## Chốt kiến thức – Ghi vào vở

- Chặn **Prototype Pollution** bằng allowlist key, loại bỏ `__proto__`/`constructor`/`prototype` và ưu tiên `Object.hasOwn()` / `Map`.
- Phòng **ReDoS** bằng cách tránh Regex lồng lặp backtracking và luôn giới hạn độ dài input trước khi khớp.
- Bảo vệ chuỗi cung ứng npm bằng `package-lock.json`, `npm ci`, `npm audit` và giảm phụ thuộc không cần thiết.

**Đọc thêm:** [OWASP: Prototype Pollution Prevention](https://cheatsheetseries.owasp.org/cheatsheets/Prototype_Pollution_Prevention_Cheat_Sheet.html) · [Node.js: Security Best Practices](https://nodejs.org/learn/getting-started/security-best-practices)
