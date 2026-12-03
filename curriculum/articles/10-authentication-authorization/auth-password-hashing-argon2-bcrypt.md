# Lưu mật khẩu an toàn

Quy tắc bất di bất dịch của bảo mật backend: **không bao giờ lưu mật khẩu dạng văn bản gốc (plaintext)** trong database. Nhưng nếu bạn chỉ dùng `createHash('sha256').update(password).digest('hex')`, mật khẩu của người dùng vẫn chưa an toàn!

## Tại sao không dùng SHA-256 hay MD5 cho mật khẩu?

`SHA-256` được thiết kế để chạy **cực nhanh**. Một card đồ họa hiện đại có thể thử hàng tỷ mật khẩu SHA-256 mỗi giây; nếu hai người dùng đặt cùng mật khẩu `123456`, mã hash của họ giống hệt nhau nên dễ bị tra ngược bằng bảng băm dựng sẵn (*rainbow table*).

Để lưu mật khẩu đúng chuẩn, bắt buộc phải dùng **Password KDF (Key Derivation Function)** chuyên dụng — chạy **chậm có chủ đích**, tốn RAM/CPU của kẻ dò mật khẩu, và luôn đi kèm một chuỗi **salt ngẫu nhiên riêng cho từng mật khẩu**:
- **Khuyến nghị hàng đầu**: `Argon2id` (hoặc `scrypt` có sẵn ngay trong `node:crypto` của Node.js!).

```js
import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';

export function hashPassword(password) {
  const salt = randomBytes(16).toString('hex');
  const derived = scryptSync(password, salt, 64).toString('hex');
  return `scrypt:16384:8:1:${salt}:${derived}`;
}

export function verifyPassword(password, storedHash) {
  const [, , , , salt, keyHex] = storedHash.split(':');
  const expected = Buffer.from(keyHex, 'hex');
  const actual = scryptSync(password, salt, 64);
  if (actual.length !== expected.length) return false;
  return timingSafeEqual(actual, expected);
}
```

Lưu cả tên thuật toán, thông số cost, `salt` và `hash` vào một chuỗi giúp bạn dễ dàng nâng cấp độ mạnh về sau mà không làm hỏng tài khoản người dùng cũ. Và luôn so sánh bằng `timingSafeEqual` để tránh rò rỉ thông tin qua thời gian chạy.

## Chốt kiến thức – Ghi vào vở

- Luôn dùng password KDF chuyên dụng (`Argon2id` hoặc `scrypt`) kèm `salt` ngẫu nhiên riêng cho mỗi mật khẩu — không dùng `SHA-256` hay `MD5`.
- Lưu đầy đủ thuật toán, tham số cost, salt, hash và đối chiếu bằng `crypto.timingSafeEqual`.

**Đọc thêm:** [OWASP: Password Storage Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html) · [Node.js: `crypto.scrypt`](https://nodejs.org/api/crypto.html#cryptoscryptpassword-salt-keylen-options-callback)
