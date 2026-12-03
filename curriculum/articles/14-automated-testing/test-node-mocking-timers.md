# Giả lập hàm và thời gian

Làm sao viết test cho một hàm hết hạn token sau 15 phút hoặc một hàm retry chờ 5 giây mà không phải bắt bộ test ngồi đợi thật 15 phút? Và làm sao test hàm gọi dịch vụ gửi email bên ngoài mà không gửi email thật mỗi lần chạy CI?

Câu trả lời là **Dependency Injection (tiêm phụ thuộc)** kết hợp **Mocking** và **Fake Timers** (`mock.timers` trong `node:test`).

## Tiêm phụ thuộc đơn giản và `mock.fn()`

Thay vì gọi cứng `Date.now()` hoặc `sendEmail()` bên trong logic, hãy cho phép truyền chúng qua tham số mặc định:

```js
import assert from 'node:assert/strict';
import test, { mock } from 'node:test';

function isExpired(expiresAtMs, now = Date.now) {
  return now() > expiresAtMs;
}

test('token hết hạn khi đồng hồ vượt quá expiresAtMs', () => {
  const fakeNow = mock.fn(() => 2000);
  assert.equal(isExpired(1500, fakeNow), true);
  assert.equal(fakeNow.mock.callCount(), 1);
});
```

## Giả lập đồng hồ (`mock.timers`) — Luôn reset trong `afterEach` / `finally`!

Khi cần test `setTimeout` hoặc `setInterval`, dùng `mock.timers.enable({ apis: ['setTimeout', 'Date'] })` rồi tua thời gian tức thì bằng `mock.timers.tick(5000)`. **Quy tắc bắt buộc:** luôn gọi `mock.timers.reset()` trong `finally` hoặc `afterEach` để không làm nhiễm đồng hồ giả sang các bài test phía sau!

Chỉ mock ở **ranh giới ngoài** (đồng hồ, API bên thứ ba, gửi email), không nên mock chính hàm bạn đang muốn kiểm tra hay mock giả hết cả SQL/database.

## Chốt kiến thức – Ghi vào vở

- Tiêm phụ thuộc (`now = Date.now`) hoặc dùng `mock.fn()` ở ranh giới ngoài giúp bài test chạy tức thì và lặp lại chính xác (*deterministic*).
- Luôn gọi `mock.timers.reset()` trong `afterEach` hoặc `finally` để không ảnh hưởng tới các bài test khác.

**Đọc thêm:** [Node.js: Test Runner Mocking](https://nodejs.org/api/test.html)
