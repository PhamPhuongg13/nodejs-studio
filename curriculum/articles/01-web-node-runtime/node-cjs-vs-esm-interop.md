# Hai cách dùng module trong Node.js

Bạn đã quen với `import` và `export` của ES Modules (ESM) ở các bài trước. Nhưng khi mở một dự án Node.js có sẵn hoặc đọc tài liệu cũ hơn, bạn sẽ thường xuyên bắt gặp `require()` và `module.exports`. Đó là **CommonJS (CJS)** — hệ thống module đầu tiên của Node.js trước khi chuẩn ESM ra đời.

Hiểu cả hai hệ thống và cách chúng nói chuyện với nhau sẽ giúp bạn đọc được mọi dự án Node thực tế và xử lý gọn các lỗi `"Cannot use import statement outside a module"` hay `"require is not defined"`.

## CommonJS vs ESM: Khác nhau từ cách nạp

Trong **CommonJS**, `require()` là một hàm chạy **đồng bộ** ngay tại thời điểm thực thi. Khi gọi `require('./math.cjs')`, Node đọc file, thực thi nó và trả về giá trị của `module.exports`.

```js
// math.cjs
function add(a, b) {
  return a + b;
}

module.exports = { add };
```

```js
// app.cjs
const { add } = require('./math.cjs');
console.log(add(2, 3));
```

```output
5
```

Còn trong **ES Modules**, `import` và `export` là cú pháp **tĩnh** (static) được phân tích trước khi code chạy. Nhờ vậy, Node biết trước cấu trúc phụ thuộc giữa các file, hỗ trợ top-level `await`, và giữ **live binding** (khi giá trị export thay đổi, bên import cũng thấy).

| Tiêu chí | CommonJS (CJS) | ES Modules (ESM) |
|---|---|---|
| Cú pháp chính | `require()` / `module.exports` | `import` / `export` |
| Thời điểm phân tích | Lúc chạy (runtime, đồng bộ) | Trước khi chạy (static) |
| Đường dẫn tương đối | Có thể bỏ `.js` | Bắt buộc ghi rõ phần mở rộng (`.js`, `.mjs`) |
| Biến toàn cục riêng | Có `__dirname`, `__filename`, `require` | Không có sẵn (dùng `import.meta.dirname` từ Node 20.11+) |
| Top-level `await` | Không hỗ trợ | Hỗ trợ |

## Làm sao Node biết một file `.js` là CJS hay ESM?

Node.js quyết định hệ module của một file dựa vào **đuôi file** và trường `"type"` trong `package.json` gần nhất:

- File `.mjs` **luôn** là ESM, bất kể `package.json`.
- File `.cjs` **luôn** là CommonJS, bất kể `package.json`.
- File `.js` sẽ là **ESM** nếu `package.json` có `"type": "module"`, ngược lại mặc định là **CommonJS**.

Với các module có sẵn của Node như `fs`, `path`, `crypto`, bạn nên luôn dùng tiền tố `node:` (ví dụ `import path from 'node:path'` hoặc `require('node:path')`). Cách viết này vừa rõ ràng là đang gọi built-in module, vừa tránh bị nhầm nếu trong `node_modules` vô tình có package trùng tên.

## Cho ESM và CJS gọi lẫn nhau

Trong thực tế, dự án mới thường viết bằng ESM nhưng vẫn cần dùng các thư viện cũ viết bằng CommonJS.

**Từ ESM gọi sang CJS** hoạt động trực tiếp: bạn có thể dùng `import` như bình thường. Toàn bộ `module.exports` của file CJS sẽ trở thành **default export** khi import vào ESM:

```js
// legacy-config.cjs
module.exports = { port: 3000, env: 'production' };
```

```js
// server.mjs
import config from './legacy-config.cjs';

console.log(config.port);
```

```output
3000
```

Nếu file CJS export một object (`module.exports = { add, subtract }`), Node cũng thường cố gắng nhận diện các named export phổ biến, nhưng an toàn nhất vẫn là import default rồi destructure nếu cần.

**Chiều ngược lại — từ CJS gọi sang ESM** — phức tạp hơn một chút vì ESM hỗ trợ top-level `await` nên không thể nạp đồng bộ bằng `require()` trong mọi trường hợp (từ Node 22.12+ một số module ESM không có top-level await mới dùng được `require()`). Cách tương thích ổn định ở mọi phiên bản Node là dùng **dynamic `import()`**, vốn trả về một `Promise`:

```js
// app.cjs
async function run() {
  const { formatDate } = await import('./date-utils.mjs');
  console.log(formatDate(new Date('2026-01-01')));
}

run();
```

Vì `import()` trả về `Promise`, bạn cần gọi nó bên trong một hàm `async` hoặc xử lý bằng `.then()`.

## Chốt kiến thức – Ghi vào vở

- CommonJS dùng `require()` / `module.exports` (nạp lúc chạy); ESM dùng `import` / `export` (phân tích tĩnh, hỗ trợ top-level `await`).
- Đuôi `.mjs` ép buộc ESM, `.cjs` ép buộc CJS; đuôi `.js` phụ thuộc `"type"` trong `package.json`.
- Luôn dùng tiền tố `node:` cho built-in module (`node:fs`, `node:path`).
- ESM import được file CJS qua default import; từ CJS gọi ESM an toàn nhất bằng `await import(...)`.

## Đọc thêm

- [Node.js: ECMAScript modules](https://nodejs.org/api/esm.html)
