# Event Loop và Promise: ai được chạy tiếp trước?

Bạn vừa dùng callback để nói “xong việc thì gọi hàm này”. Bây giờ hãy hình dung server nhận hai yêu cầu: yêu cầu đầu đang chờ đọc tệp, yêu cầu sau chỉ cần trả một chuỗi. Node.js không cần đứng im đợi tệp; nó có thể tiếp tục xử lý công việc khác. Nhưng nếu chính JavaScript chạy một phép tính đồng bộ quá lâu, mọi callback khác lại phải chờ. Để hiểu khác biệt đó, ta cần theo dõi **call stack**, các hàng công việc và event loop.

Hãy bắt đầu bằng một quy tắc đủ dùng cho các ví dụ trong bài: đoạn JavaScript đồng bộ hiện tại chạy hết; sau đó các callback Promise đã sẵn sàng và `queueMicrotask` được xử lý; timer tới hạn mới có cơ hội chạy. Đây là cách đọc một trường hợp đơn giản, không phải sơ đồ đầy đủ mọi pha của Node.js.

## Đọc từng dòng trước khi đoán kết quả

Lưu đoạn sau vào `order.mjs`, rồi chạy `node order.mjs`:

```js
console.log('A');
setTimeout(() => console.log('timer'), 0);
Promise.resolve().then(() => console.log('B'));
console.log('C');
```

Kết quả là `A`, `C`, `B`, `timer`, mỗi chữ trên một dòng. `A` in ngay. `setTimeout` đăng ký một callback để chạy sau, chứ không gọi nó tại chỗ. `Promise.resolve()` tạo Promise đã hoàn thành, nhưng callback trong `.then()` vẫn được xếp vào hàng microtask. Cuối cùng `C` in ngay. Khi đoạn đồng bộ đã kết thúc, Node xử lý `B` rồi mới đến timer. Con số `0` không có nghĩa “chen vào ngay bây giờ”.

Thêm `queueMicrotask` để thấy thứ tự trong cùng hàng:

```js
const log = [];
log.push('sync-1');
setTimeout(() => log.push('timer-1'), 0);
Promise.resolve().then(() => log.push('micro-1'));
queueMicrotask(() => log.push('micro-2'));
setTimeout(() => log.push('timer-2'), 0);
log.push('sync-2');
setTimeout(() => console.log(log), 25);
// ['sync-1', 'sync-2', 'micro-1', 'micro-2', 'timer-1', 'timer-2']
```

Đây chính là tình huống của bài Code: điền `PREDICTED_ORDER` trước khi chạy kiểm tra. Hai lần `log.push` đồng bộ đứng đầu. Hai microtask được đăng ký theo thứ tự `micro-1`, rồi `micro-2`. Sau đó hai timer cùng ngưỡng được đăng ký theo thứ tự. Timer cuối cùng chỉ để in kết quả sau khi các việc kia đã chạy. Đừng suy từ ví dụ này rằng *mọi* callback I/O, `setImmediate` và timer luôn có một thứ tự cố định.

## Promise là kết quả tương lai, không phải luồng chạy riêng

Promise có ba trạng thái thường cần nhớ: `pending`, `fulfilled`, `rejected`. Hàm được truyền vào `new Promise` chạy **ngay**, còn handler `.then` hoặc `.catch` chạy sau. Thử đoạn này:

```js
console.log('đầu');
const result = new Promise((resolve) => {
  console.log('đang tạo Promise');
  resolve(42);
});
result.then((value) => console.log('kết quả', value));
console.log('cuối');
// đầu
// đang tạo Promise
// cuối
// kết quả 42
```

Vì executor chạy đồng bộ, đừng bỏ tác vụ nặng vào đó rồi mong Promise làm server rảnh hơn. Promise giúp mô tả lúc nào có kết quả và nối các bước phụ thuộc; nó không tự chuyển phép tính JavaScript sang một luồng khác.

Một Promise bị từ chối cần được xử lý ở nơi có thể quyết định phải làm gì. `.catch` nhận lỗi từ bước trước; `await` cho phép dùng `try/catch` theo kiểu quen thuộc:

```js
async function loadSettings() {
  throw new Error('Không đọc được cấu hình');
}

try {
  await loadSettings();
} catch (error) {
  console.log(error.message);
}
// Không đọc được cấu hình
```

Nếu bỏ `await` trong khối `try` và chỉ `return loadSettings()`, lỗi bất đồng bộ sẽ không đi qua `catch` cục bộ đó. Caller vẫn có thể bắt Promise trả về, nhưng bạn phải biết bên nào chịu trách nhiệm xử lý.

## `await` tạm dừng hàm nào?

Đặt đoạn này vào `await.mjs`:

```js
async function loadName() {
  console.log('B');
  const name = await Promise.resolve('An');
  console.log('D', name);
}

console.log('A');
loadName();
console.log('C');
// A
// B
// C
// D An
```

Lời gọi `loadName()` chạy ngay đến `await`, nên `B` xuất hiện trước `C`. Phần sau `await` được tiếp tục qua microtask, nên `D An` đến sau `C`. `await` không đóng băng toàn bộ chương trình; nó tạm dừng riêng hàm `async` đó và trả lại quyền chạy cho code gọi nó. Nếu caller cần kết quả hoặc cần biết lỗi, caller cũng phải `await loadName()` hoặc gắn handler cho Promise trả về.

Khi nhiều bước phụ thuộc nhau, cách viết sau giúp nhìn rõ đường đi của dữ liệu:

```js
import { readFile } from 'node:fs/promises';

async function readConfig(path) {
  const text = await readFile(path, 'utf8');
  return JSON.parse(text);
}

try {
  const config = await readConfig('config.json');
  console.log(config.port);
} catch (error) {
  console.error('Không đọc được cấu hình:', error.message);
}
```

Tạo `config.json` chứa `{"port":3000}` rồi chạy file `.mjs` để thử. `readFile` là I/O bất đồng bộ; trong lúc chờ, Node có thể phục vụ công việc khác. `JSON.parse` vẫn chạy đồng bộ khi tệp đã được đọc xong. Với tệp rất lớn, riêng việc parse cũng có thể chiếm luồng JS đáng kể.

## Tại sao timer và I/O vẫn có thể chậm?

Event loop chỉ chuyển sang việc khác khi JavaScript hiện tại nhường quyền. Một vòng lặp đồng bộ dài giữ call stack bận. Tương tự, một microtask cứ xếp thêm microtask mãi có thể khiến timer và I/O chưa được phục vụ:

```js
let remaining = 3;
setTimeout(() => console.log('timer'), 0);

function step() {
  console.log('microtask', remaining);
  remaining -= 1;
  if (remaining > 0) queueMicrotask(step);
}

queueMicrotask(step);
// microtask 3
// microtask 2
// microtask 1
// timer
```

Ví dụ có điểm dừng để bạn chạy an toàn. Nếu thay điều kiện dừng bằng một chuỗi vô hạn, timer có thể không bao giờ được xử lý. Khi cần chia một phép tính lớn thành nhiều lượt để I/O có cơ hội chạy, `setImmediate` là một công cụ Node.js thích hợp hơn việc tiếp tục tự xếp microtask không giới hạn.

Node còn có `process.nextTick`, các pha cho timer, I/O và `setImmediate`. `process.nextTick` dùng hàng riêng. Ở đầu file CommonJS, callback `nextTick` chạy trước microtask Promise; ở đầu ES module, thứ tự đó có thể đảo vì module đã được đánh giá trong microtask. Khi kiểm tra một thứ tự phức tạp, hãy chạy ví dụ trong đúng môi trường và phiên bản Node của bạn, rồi đọc tài liệu thay vì học thuộc một bảng thứ tự cho mọi tình huống.

## Một cái bẫy khi đặt thời hạn cho Promise

`Promise.race` chọn kết quả đầu tiên nhưng không hủy Promise thua cuộc. Nếu tạo timer để báo hết hạn, hãy dọn timer khi cuộc đua kết thúc:

```js
async function withTimeout(promise, ms) {
  let timerId;
  const timeout = new Promise((_, reject) => {
    timerId = setTimeout(() => reject(new Error('Hết thời gian')), ms);
  });

  try {
    return await Promise.race([promise, timeout]);
  } finally {
    clearTimeout(timerId);
  }
}

console.log(await withTimeout(Promise.resolve('OK'), 500)); // OK
```

Đây là phần mở rộng, chưa cần cho bài Code. Chữ `await` trong `try` có vai trò thật: nó giữ `finally` đến khi cuộc đua hoàn tất. Bỏ `await` sẽ làm timer bị xóa quá sớm. Dọn timer không đồng nghĩa hủy được I/O đang chạy; muốn hủy tác vụ thật, API đó phải hỗ trợ cơ chế như `AbortSignal`.

## Tự kiểm tra trước khi sang bài sau

Trong bài Code, hãy viết sáu nhãn theo thứ tự: hai nhãn đồng bộ, hai nhãn microtask, rồi hai nhãn timer. Khi làm Quiz, hãy giải thích *vì sao* `D` trong microtask được xếp từ callback Promise vẫn xuất hiện trước timer. Nếu câu trả lời của bạn chỉ là “timer 0 luôn chạy cuối”, hãy sửa lại: timer chỉ chạy khi đến lượt phù hợp và stack, microtask hiện tại đã được xử lý.

## Chốt kiến thức – Ghi vào vở

- Code đồng bộ hiện tại chạy hết trước callback Promise và timer trong ví dụ cơ bản.
- Executor của `new Promise` chạy ngay; `.then`, `.catch` và phần tiếp tục sau `await` được xếp để chạy sau.
- `await` tạm dừng một hàm `async`, không chặn cả process Node.
- `setTimeout(fn, 0)` đặt lịch, không gọi `fn` ngay; timer có thể bị chậm bởi code đồng bộ hoặc chuỗi microtask dài.
- Node có thêm các pha và hàng `process.nextTick`; kiểm tra ngữ cảnh CommonJS/ESM khi dự đoán thứ tự phức tạp.
- `Promise.race` không tự hủy tác vụ thua cuộc. Dọn timer và dùng cơ chế hủy của API khi cần.

**Đọc thêm:** [Node.js: The Event Loop](https://nodejs.org/en/learn/asynchronous-work/event-loop-timers-and-nexttick), [Node.js: `process.nextTick` và `queueMicrotask`](https://nodejs.org/api/process.html#when-to-use-queuemicrotask-vs-processnexttick), [MDN: Using promises](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Using_promises), [MDN: `await`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/await).

