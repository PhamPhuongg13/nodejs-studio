# Các giai đoạn của Event Loop trong Node.js

Ở Module 00, bạn đã làm quen với quy tắc đơn giản: code đồng bộ chạy trước, rồi tới microtask (`Promise.then`), rồi tới `setTimeout`. Quy tắc đó giải thích đúng phần lớn tình huống, nhưng trong Node.js còn có thêm `setImmediate` và `process.nextTick`, cùng với thứ tự các pha của **libuv Event Loop**.

Nắm được 3 pha cốt lõi của Event Loop sẽ giúp bạn hiểu ngay tại sao cùng là "chạy sau", lúc thì `setTimeout(fn, 0)` chạy trước, lúc thì `setImmediate` lại chạy trước.

## Ba pha bạn gặp nhiều nhất: Timers → Poll → Check

Mỗi vòng lặp của `libuv` đi qua nhiều pha, nhưng trong thực tế lập trình Node.js, ba pha quan trọng nhất là:
1. **Timers**: chạy các callback của `setTimeout` và `setInterval` đã tới hạn.
2. **Poll**: lấy và chạy các callback I/O vừa hoàn thành (đọc file, nhận gói tin mạng...).
3. **Check**: chạy các callback đăng ký bằng `setImmediate()`.

Xen giữa **mỗi callback** (trước khi Event Loop chuyển sang callback hay pha kế tiếp), Node.js luôn xả sạch hai hàng đợi ưu tiên đặc biệt: **`process.nextTick`** (chạy trước) và **Microtasks** (`Promise.then`, `queueMicrotask` — chạy ngay sau đó). Chúng **không** phải là một pha của libuv mà là phần chen ngang giữa các bước!

```mermaid
flowchart LR
  T["Timers (setTimeout)"] -->|"xả nextTick + Microtasks"| P["Poll (I/O callbacks)"]
  P -->|"xả nextTick + Microtasks"| C["Check (setImmediate)"]
  C -->|"xả nextTick + Microtasks"| T
```

## Vì sao `setImmediate` thắng `setTimeout(..., 0)` bên trong I/O?

Hãy thử chạy hai lệnh này ở cấp top-level so với bên trong một callback đọc file:

```js
import { readFile } from 'node:fs';

readFile('./package.json', () => {
  setTimeout(() => console.log('timeout'), 0);
  setImmediate(() => console.log('immediate'));
});
```

```output
immediate
timeout
```

Khi callback của `readFile` chạy, Event Loop đang đứng ở pha **Poll**. Sau pha Poll là pha **Check** ngay lập tức! Vì thế `setImmediate` luôn chạy ở pha Check của vòng hiện tại trước khi Event Loop quay vòng lên lại pha Timers để kiểm tra `setTimeout(..., 0)`.

Ngược lại, nếu đặt hai dòng đó ở **top-level** ngoài I/O, thứ tự giữa `setTimeout(..., 0)` và `setImmediate` là **không cố định** (tùy vào tốc độ khởi tạo tiến trình mất ít hơn hay lớn hơn 1 ms). Đừng bao giờ viết code phụ thuộc vào thứ tự top-level của hai hàm này.

## Chốt kiến thức – Ghi vào vở

- Ba pha chính của Event Loop: **Timers** (`setTimeout`), **Poll** (I/O callbacks) và **Check** (`setImmediate`).
- `process.nextTick` và microtasks (`Promise.then`, `queueMicrotask`) được xả ngay giữa các callback chứ không phải một pha của `libuv`.
- Từ bên trong I/O callback (pha Poll), `setImmediate` luôn chạy trước `setTimeout(..., 0)`.

**Đọc thêm:** [Node.js: The Node.js Event Loop](https://nodejs.org/learn/asynchronous-work/event-loop-timers-and-nexttick)
