# Mã hóa và tạo mã định danh

Khi lưu mật khẩu người dùng, tạo mã giao dịch ngẫu nhiên, hay kiểm tra xem một file tải về có bị sửa đổi hay không, bạn không thể tự viết hàm băm hay dùng `Math.random()`. `Math.random()` có thể đoán trước được, còn tự chế thuật toán bảo mật rất dễ tạo lỗ hổng.

Node.js tích hợp sẵn module `node:crypto` dựa trên thư viện chuẩn OpenSSL, cho phép bạn băm dữ liệu, tạo ID chuẩn UUID, sinh token ngẫu nhiên an toàn và so sánh chuỗi bí mật đúng cách.

## Băm dữ liệu một chiều với `createHash`

**Hashing** (băm) biến một dữ liệu bất kỳ thành một chuỗi có độ dài cố định. Điểm mấu chốt: hàm băm chạy **một chiều** — từ hash không thể dịch ngược lại dữ liệu gốc, và chỉ cần đổi 1 ký tự ở đầu vào, chuỗi hash đầu ra sẽ thay đổi hoàn toàn.

```js
import { createHash } from 'node:crypto';

function sha256(input) {
  return createHash('sha256').update(input).digest('hex');
}

console.log(sha256('hello'));
console.log(sha256('hello!'));
```

```output
2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824
ce06092fb948d9ffac7d1a376e404b26b7575bcc11ee05a4615fef4fec3a308b
```

Hashing rất phù hợp để kiểm tra toàn vẹn file (*checksum*), tạo dấu vân tay dữ liệu (*fingerprint*) hoặc làm cache key. **Nhưng tuyệt đối không dùng SHA-256 trần để lưu mật khẩu!** SHA-256 được thiết kế để chạy cực nhanh (hàng tỷ lần mỗi giây trên GPU), nên kẻ tấn công có thể dò mật khẩu bằng từ điển rất dễ dàng. Để lưu mật khẩu, luôn dùng hàm chuyên dụng chậm có chủ đích kèm salt như `scrypt` (có sẵn trong `node:crypto`) hoặc `argon2`.

## Tạo ID với `randomUUID()` và tạo secret với `randomBytes()`

Khi cần mã định danh duy nhất cho bản ghi, đơn hàng hay `requestId` để theo dõi log, dùng `randomUUID()`:

```js
import { randomBytes, randomUUID } from 'node:crypto';

const requestId = randomUUID();
const apiToken = randomBytes(32).toString('hex');

console.log({ requestId, tokenLength: apiToken.length });
```

```output
{
  requestId: '9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d',
  tokenLength: 64
}
```

Phân biệt rõ mục đích sử dụng:
- `randomUUID()`: tạo chuỗi UUID v4 chuẩn (36 ký tự có gạch ngang), dùng để **định danh** (ID).
- `randomBytes(32)`: sinh byte ngẫu nhiên mật độ entropy cao, dùng làm **chuỗi bí mật** (API key, session token, reset password token). Không dùng `Math.random()` cho bất kỳ thứ gì liên quan đến bảo mật.

## So sánh chuỗi bí mật bằng `timingSafeEqual`

Khi so sánh chữ ký webhook hoặc API token bằng toán tử `===`, JavaScript dừng ngay ở ký tự đầu tiên khác nhau. Kẻ tấn công tinh vi có thể đo chênh lệch thời gian phản hồi cực nhỏ (*timing attack*) để đoán từng ký tự của token.

Để tránh lộ thông tin qua thời gian chạy, dùng `timingSafeEqual` trên hai `Buffer` có **cùng độ dài**:

```js
import { timingSafeEqual } from 'node:crypto';

function verifySecret(provided, expected) {
  const a = Buffer.from(provided);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

console.log(verifySecret('secret-123', 'secret-123'));
console.log(verifySecret('secret-124', 'secret-123'));
```

```output
true
false
```

Lưu ý dòng `if (a.length !== b.length) return false;` — `timingSafeEqual` sẽ ném lỗi `RangeError` nếu hai `Buffer` khác độ dài, nên luôn kiểm tra độ dài trước khi gọi.

## Chốt kiến thức – Ghi vào vở

- `createHash('sha256')` băm một chiều để kiểm tra toàn vẹn hoặc tạo fingerprint — **không** dùng SHA-256 trần cho mật khẩu (mật khẩu phải dùng `scrypt` hoặc `argon2` kèm salt).
- Dùng `randomUUID()` cho ID định danh; dùng `randomBytes()` cho secret/token; không dùng `Math.random()` cho bảo mật.
- So sánh secret bằng `timingSafeEqual` (luôn kiểm tra hai `Buffer` có cùng `length` trước).

## Đọc thêm

- [Node.js: Crypto](https://nodejs.org/api/crypto.html)
