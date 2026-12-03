# Dùng Web Streams trong Node.js

Khi bạn dùng `fetch()` có sẵn trong Node.js để tải một file lớn từ API bên ngoài, `response.body` không phải là Node.js `Readable` stream quen thuộc mà là một **Web `ReadableStream`** (chuẩn WHATWG dùng chung với trình duyệt).

Vì vậy, nếu bạn thử truyền thẳng `response.body` vào `pipeline(...)` hoặc gọi `.pipe(...)` của Node.js theo thói quen cũ, code sẽ báo lỗi ngay. Biết cách nối hai thế giới Stream này giúp bạn xử lý dữ liệu mạng mượt mà mà không phải tải cả file vào RAM.

## Điểm khác biệt giữa Web Streams và Node Streams

| Đặc điểm | Web Streams (WHATWG) | Node.js Streams |
|---|---|---|
| Nơi thường gặp | `fetch().body`, Web APIs, Edge runtime | `node:fs`, `node:http`, `node:zlib` |
| Dữ liệu phát ra | Thường là `Uint8Array` | Thường là `Buffer` |
| Cách đọc trực tiếp | `getReader()` hoặc `for await...of` | `for await...of`, `pipeline()`, `'data'` |
| Cơ chế khóa | `getReader()` khóa stream cho tới khi `releaseLock()` | Một consumer tại một thời điểm |

```js
const stream = new ReadableStream({
  start(controller) {
    controller.enqueue(new TextEncoder().encode('Xin chào '));
    controller.enqueue(new TextEncoder().encode('Web Stream!'));
    controller.close();
  },
});

for await (const chunk of stream) {
  console.log(chunk.constructor.name, new TextDecoder().decode(chunk));
}
```

```output
Uint8Array Xin chào 
Uint8Array Web Stream!
```

Chú ý: nếu bạn gọi `const reader = stream.getReader()`, stream bị **khóa** (`stream.locked === true`) — không ai khác có thể đọc nó cho tới khi bạn gọi `reader.releaseLock()`. Mỗi stream chỉ phục vụ một bên đọc tại một thời điểm.

## Chuyển đổi qua lại với `Readable.fromWeb` và `Readable.toWeb`

May mắn là bạn không cần tải hết `fetch().body` bằng `await response.text()` hay `await response.arrayBuffer()` chỉ để ghi xuống đĩa. Module `node:stream` cung cấp sẵn hai hàm chuyển đổi cầu nối giữ nguyên cơ chế luồng và backpressure:

- `Readable.fromWeb(webStream)`: biến Web `ReadableStream` thành Node `Readable` để đưa thẳng vào `pipeline()` hoặc ghi ra file qua `createWriteStream()`.
- `Readable.toWeb(nodeStream)`: chiều ngược lại — biến Node `Readable` thành Web `ReadableStream` (ví dụ khi trả về `new Response(Readable.toWeb(fileStream))`).

```js
import { createWriteStream } from 'node:fs';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';

async function downloadToFile(url, targetPath) {
  const response = await fetch(url);
  if (!response.ok || !response.body) {
    throw new Error(`Tải thất bại: ${response.status}`);
  }

  await pipeline(
    Readable.fromWeb(response.body),
    createWriteStream(targetPath)
  );
}
```

Đoạn code trên tải thẳng dữ liệu từ mạng xuống ổ cứng từng chunk một, mức dùng RAM gần như phẳng lỳ dù file nặng hàng gigabyte.

## Chốt kiến thức – Ghi vào vở

- `fetch().body` trả về Web `ReadableStream` (chunk là `Uint8Array`), khác với Node `Readable` (thường là `Buffer`).
- Dùng `Readable.fromWeb()` và `Readable.toWeb()` để nối hai chuẩn stream trong `pipeline()` mà không nạp toàn bộ dữ liệu vào RAM.
- `getReader()` sẽ khóa Web stream cho tới khi `releaseLock()`; mỗi stream chỉ có một consumer tại một thời điểm.

## Đọc thêm

- [Node.js: Web Streams API](https://nodejs.org/api/webstreams.html)
- [Node.js: Stream](https://nodejs.org/api/stream.html)
