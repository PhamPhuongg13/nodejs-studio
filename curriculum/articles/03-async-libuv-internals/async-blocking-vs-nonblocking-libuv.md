# Khi nào code làm Node.js bị chặn?

Node.js nổi tiếng với khả năng phục vụ hàng chục nghìn kết nối đồng thời chỉ với một luồng chạy JavaScript chính (*single-threaded event loop*). Nhưng chính vì chỉ có một luồng chính, chỉ cần một đoạn code chạy đồng bộ quá lâu, toàn bộ những người dùng khác đang chờ trên server đều bị đứng theo.

Hiểu rõ thứ gì chạy ở **main thread**, thứ gì được giao cho **hệ điều hành (OS kernel)** và thứ gì chạy trong **libuv thread pool** sẽ giúp bạn tránh được lỗi "treo server" rất phổ biến ở người mới làm Node.js.

## Blocking vs Non-Blocking: Khác nhau ở đâu?

- **Code Blocking (chặn)**: main thread phải đứng yên đợi việc đó làm xong mới được chạy dòng tiếp theo (ví dụ `fs.readFileSync`, `JSON.parse` một chuỗi 50 MB, hoặc vòng lặp `for` chạy 1 tỷ lần).
- **Code Non-Blocking (không chặn)**: main thread gửi yêu cầu xuống hệ thống bên dưới, rồi rảnh tay đi xử lý request khác ngay. Khi có kết quả, callback hoặc Promise mới quay lại chạy.

```js
import { readFile, readFileSync } from 'node:fs';

// Blocking: đứng đợi đọc xong file mới in dòng dưới
const syncData = readFileSync('./package.json', 'utf8');
console.log('1. Đọc đồng bộ xong:', syncData.length);

// Non-blocking: gửi yêu cầu đọc rồi chạy tiếp ngay
readFile('./package.json', 'utf8', (_err, asyncData) => {
  console.log('3. Đọc bất đồng bộ xong:', asyncData.length);
});
console.log('2. Main thread đã rảnh để làm việc khác!');
```

```output
1. Đọc đồng bộ xong: 420
2. Main thread đã rảnh để làm việc khác!
3. Đọc bất đồng bộ xong: 420
```

## Bên dưới Node.js: OS Kernel vs libuv Thread Pool

Không phải mọi thao tác I/O bất đồng bộ đều được xử lý giống nhau bên trong Node.js:

| Loại tác vụ | Nơi thực thi thực tế | Có chặn main thread không? |
|---|---|---|
| Network I/O (HTTP, TCP socket) | Cơ chế bất đồng bộ của OS kernel (`epoll`/`kqueue`) | Không |
| File I/O (`fs/promises`), `crypto.scrypt`, `zlib`, `dns.lookup` | **libuv thread pool** (mặc định **4 luồng**) | Không chặn main thread, nhưng có thể làm đầy 4 luồng pool |
| Vòng lặp JS nặng, `JSON.parse` lớn, Regex phức tạp | **Main thread (V8)** | **Có** — chặn toàn bộ server! |

Một hiểu nhầm rất hay gặp: *"Bọc một vòng lặp tính toán nặng vào `async function` thì nó sẽ không chặn nữa."* Sai hoàn toàn! `async/await` chỉ là cú pháp làm việc với Promise; phần code đồng bộ bên trong hàm `async` vẫn chạy trực tiếp trên **main thread**. Với tác vụ thuần CPU nặng, bạn phải chia nhỏ theo batch hoặc chuyển sang **Worker Threads** (`node:worker_threads`).

## Chốt kiến thức – Ghi vào vở

- Code đồng bộ (`readFileSync`, tính toán nặng) giữ chặt main thread và làm nghẽn toàn bộ request khác.
- Network I/O dựa vào OS kernel; file I/O và `crypto` nặng chạy trên `libuv` thread pool (mặc định 4 luồng).
- Dùng API async cho mọi I/O trong server; `async/await` không tự làm tác vụ CPU nặng thành non-blocking.

**Đọc thêm:** [Node.js: Blocking vs Non-Blocking](https://nodejs.org/learn/asynchronous-work/overview-of-blocking-vs-non-blocking) · [Do not block the Event Loop](https://nodejs.org/learn/asynchronous-work/dont-block-the-event-loop)
