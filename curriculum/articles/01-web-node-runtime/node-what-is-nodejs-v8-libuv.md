# Node.js là gì?

Bạn đã viết JavaScript trong trình duyệt. Cùng ngôn ngữ đó cũng có thể chạy ở server, đọc file, mở kết nối và nhận HTTP request. Môi trường thực thi ấy là **Node.js**. Hiểu Node gồm V8, libuv và các API hệ thống sẽ giúp bạn biết khi nào ứng dụng xử lý I/O tốt, và khi nào code CPU nặng làm mọi request chờ.

## Runtime khác với framework

Runtime là môi trường thực thi chương trình. Node.js mang JavaScript ra ngoài trình duyệt và cung cấp các module như `node:fs`, `node:http` và `node:crypto`.

Node không phải web framework. Express, Fastify và NestJS được xây trên Node, bổ sung cách tổ chức ứng dụng web. Hãy nghĩ Node là nền chạy; framework là bộ công cụ xây trên nền đó.

## V8 thực thi JavaScript

V8 là JavaScript engine được dùng trong Chrome và Node.js. Nó phân tích, tối ưu và thực thi JavaScript. Node tái sử dụng V8 nhưng bổ sung khả năng tương tác với hệ thống.

Bạn có thể đọc các phiên bản đang chạy thay vì đoán:

```js
import process from 'node:process';

console.log(process.versions.node); // phiên bản Node
console.log(process.versions.v8);   // phiên bản V8 bên trong
console.log(process.versions.uv);   // phiên bản libuv
```

Node, V8 và libuv có số phiên bản riêng; nâng cấp Node có thể mang theo phiên bản V8/libuv khác.

## libuv và cách chờ I/O

libuv hỗ trợ event loop và một số loại I/O. Với nhiều hoạt động mạng, hệ điều hành thông báo khi socket sẵn sàng, nhờ vậy không cần một thread riêng cho mỗi kết nối. Một số công việc như filesystem, crypto và DNS có thể dùng thread pool. **Không phải mọi I/O đều chạy trong thread pool**; cách thực thi tùy loại hoạt động.

```js
import { readFile } from 'node:fs/promises';

const data = await readFile('./config.json', 'utf8');
console.log('Đọc xong:', data.length, 'ký tự');
```

Trong khi I/O bất đồng bộ đang chờ, event loop có thể xử lý việc khác. Khi kết quả sẵn sàng, Promise tiếp tục. Nhưng đoạn JavaScript đồng bộ vẫn chạy trên main thread.

## Điểm mạnh và giới hạn

Node phù hợp ứng dụng nhiều việc chờ I/O: API, realtime, proxy. Tuy nhiên, vòng lặp tính toán nặng trên main thread sẽ chiếm thời gian của event loop. Trong lúc đó, request khác phải đợi:

```js
function busy() {
  let sum = 0;
  for (let i = 0; i < 1e7; i += 1) sum += Math.sqrt(i);
  return sum;
}

console.time('busy');
busy();
console.timeEnd('busy');
// Các callback JS khác chỉ chạy khi busy() trả về.
```

Khi CPU-bound work thực sự gây nghẽn, hãy đo trước rồi cân nhắc chia nhỏ công việc, dùng `worker_threads` hoặc chuyển sang service chuyên biệt. Worker không phải mặc định cần có; nó thêm chi phí phối hợp và trao đổi dữ liệu.

## Chốt kiến thức – Ghi vào vở

- Node.js là runtime JavaScript ngoài trình duyệt; Express là framework chạy trên Node.
- V8 thực thi JavaScript; libuv hỗ trợ event loop và một số I/O.
- Nhiều network I/O không cần một thread riêng cho mỗi kết nối; một số việc khác dùng thread pool.
- Code CPU nặng trên main thread chặn event loop; đo trước khi chọn cách offload.

## Đọc thêm

- [Node.js: Introduction to Node.js](https://nodejs.org/learn/getting-started/introduction-to-nodejs)
- [Node.js: The Node.js Event Loop](https://nodejs.org/en/learn/asynchronous-work/event-loop-timers-and-nexttick)
- [libuv: Thread pool work scheduling](https://docs.libuv.org/en/v1.x/threadpool.html)
