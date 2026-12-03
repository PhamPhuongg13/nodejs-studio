# Chuyển callback sang Promise

Khi làm việc với các thư viện cũ hoặc một số API lâu đời trong Node.js, bạn vẫn sẽ gặp những hàm nhận callback kiểu `(err, result) => ...` thay vì trả về Promise. Để dùng được với `async/await` hoặc `Promise.all` mà không phải tự bọc `new Promise(...)` lặp đi lặp lại, `node:util` cung cấp sẵn **`util.promisify`**.

## Dùng `util.promisify` cho hàm callback chuẩn error-first

`util.promisify(fn)` nhận vào một hàm có tham số cuối cùng là callback dạng `(err, value)` và trả về một hàm mới trả về `Promise`:

```js
import { promisify } from 'node:util';

function legacyFindUser(id, callback) {
  if (id <= 0) {
    callback(new Error('ID không hợp lệ'));
    return;
  }
  callback(null, { id, name: 'An' });
}

const findUser = promisify(legacyFindUser);

console.log(await findUser(7));
```

```output
{ id: 7, name: 'An' }
```

Nếu `legacyFindUser` gọi `callback(err)`, `await findUser(...)` sẽ tự động reject Promise với lỗi `err` đó để bạn bắt bằng `try / catch`.

## Hai lưu ý dễ vấp khi dùng `promisify`

1. **Method của object cần `.bind()`**: nếu bạn promisify một method nằm trên object (ví dụ `promisify(client.query)`), giá trị `this` bên trong `query` sẽ bị mất khi tách hàm ra. Hãy viết `const queryAsync = promisify(client.query).bind(client)`.
2. **Ưu tiên Promise API gốc nếu đã có**: đừng dùng `promisify(fs.readFile)` khi Node.js đã có sẵn `import { readFile } from 'node:fs/promises'` hay `import { setTimeout } from 'node:timers/promises'`. API gốc luôn tối ưu hơn và hỗ trợ tốt hơn các tính năng mới như `AbortSignal`.
3. **Callback không chuẩn**: nếu thư viện cũ dùng callback không theo chuẩn `(err, singleResult)` (ví dụ trả nhiều tham số hoặc không có `err` ở đầu), `promisify` sẽ không hoạt động đúng — khi đó bạn tự bọc bằng `new Promise((resolve, reject) => ...)` một cách tường minh.

## Chốt kiến thức – Ghi vào vở

- `util.promisify` chuyển hàm callback chuẩn error-first `(err, result)` ở tham số cuối sang hàm trả về `Promise`.
- Nhớ dùng `.bind(receiver)` khi promisify method của một object để không mất `this`.
- Luôn ưu tiên dùng Promise API gốc (`node:fs/promises`, `node:timers/promises`, `node:stream/promises`) khi Node.js đã cung cấp sẵn.

**Đọc thêm:** [Node.js: util.promisify](https://nodejs.org/api/util.html#utilpromisifyoriginal)
