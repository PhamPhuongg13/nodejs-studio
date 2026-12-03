# Kiểm thử với `node:test`

Bạn không nhất thiết phải cài thêm framework nặng nề mới viết được unit test cho Node.js. Từ Node 20 trở đi (và ổn định ở Node 24), Node.js tích hợp sẵn **`node:test`** và **`node:assert/strict`**, chạy trực tiếp bằng lệnh `node --test`.

## Viết test đồng bộ và bất đồng bộ với `node:test`

```js
import assert from 'node:assert/strict';
import test from 'node:test';

function divide(a, b) {
  if (b === 0) throw new RangeError('Không thể chia cho 0');
  return a / b;
}

async function fetchUser(id) {
  if (id <= 0) throw new Error('ID không hợp lệ');
  return { id, role: 'member' };
}

test('divide trả kết quả đúng và báo lỗi khi chia cho 0', () => {
  assert.equal(divide(10, 2), 5);
  assert.throws(() => divide(10, 0), RangeError); // Bọc trong arrow function!
});

test('fetchUser reject với ID <= 0', async () => {
  assert.deepEqual(await fetchUser(1), { id: 1, role: 'member' });
  await assert.rejects(fetchUser(0), /ID không hợp lệ/); // Luôn có await!
});
```

## Hai lỗi kinh điển khi dùng `node:assert/strict`

1. **Quên bọc hàm đồng bộ trong `assert.throws(() => fn())`**: nếu bạn viết `assert.throws(divide(10, 0))`, hàm `divide` sẽ nổ lỗi *trước khi* `assert.throws` kịp nhận nó!
2. **Quên `await` trước `assert.rejects(...)`**: thiếu `await`, bài test kết thúc ngay và luôn báo PASS dù Promise bên trong không hề reject!
3. **Độc lập thứ tự**: mỗi `test(...)` phải tự tạo dữ liệu và tự dọn dẹp tài nguyên riêng (không dùng chung biến toàn cục bị sửa qua lại) để test chạy song song vẫn ổn định.

## Chốt kiến thức – Ghi vào vở

- `node --test` kết hợp `node:test` và `node:assert/strict` chạy test trực tiếp không cần cài thư viện ngoài.
- Luôn `await assert.rejects(...)` cho hàm bất đồng bộ và `assert.throws(() => ...)` cho hàm đồng bộ.
- Mỗi test phải cô lập dữ liệu và tài nguyên riêng để không phụ thuộc thứ tự chạy.

**Đọc thêm:** [Node.js: Test Runner API](https://nodejs.org/api/test.html) · [Node.js: Discovering test runner](https://nodejs.org/learn/test-runner/introduction)
