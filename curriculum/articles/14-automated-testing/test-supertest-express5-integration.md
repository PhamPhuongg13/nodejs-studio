# Kiểm thử API Express

Unit test kiểm tra từng hàm riêng lẻ rất tốt, nhưng nó không phát hiện được việc bạn gắn nhầm thứ tự middleware, quên `express.json()`, hay viết sai đường dẫn route `/api/v1/orders`! **Integration Test** chạy request HTTP thật đi qua toàn bộ đường ống Express 5 để kiểm chứng sự phối hợp đó.

## Tách `createApp()` để test không đụng cổng mạng

Nhờ thói quen tách `createApp()` khỏi `app.listen(3000)` ở Module 05, trong bài test bạn có thể dùng `supertest(createApp())` hoặc khởi động server trên **cổng ngẫu nhiên `port: 0`** (hệ điều hành tự cấp một cổng trống, tránh xung đột khi nhiều file test chạy song song):

```js
import assert from 'node:assert/strict';
import http from 'node:http';
import test from 'node:test';

test('POST /orders trả 400 khi thiếu title', async () => {
  const server = http.createServer(createApp());
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));

  try {
    const { port } = server.address();
    const res = await fetch(`http://127.0.0.1:${port}/orders`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({}),
    });

    assert.equal(res.status, 400);
    const body = await res.json();
    assert.ok(body.error);
  } finally {
    await new Promise((resolve) => server.close(resolve)); // Luôn đóng server!
  }
});
```

Khi viết integration test cho API, luôn kiểm tra đủ **status code**, **headers** (như `content-type`) và **JSON body** cho cả luồng thành công (`200`/`201`) lẫn các luồng lỗi (`400`, `403`, `404`).

## Chốt kiến thức – Ghi vào vở

- Tách `createApp()` khỏi `listen()` để chạy integration test sạch sẽ, dùng `port: 0` (hoặc `supertest`) và luôn đóng server trong `finally`.
- Kiểm tra đủ status code, headers và JSON body cho cả luồng thành công lẫn luồng lỗi (`400`, `403`, `404`).

**Đọc thêm:** [Express 5: Error Handling](https://expressjs.com/en/guide/error-handling.html) · [Node.js: Test Runner API](https://nodejs.org/api/test.html)
