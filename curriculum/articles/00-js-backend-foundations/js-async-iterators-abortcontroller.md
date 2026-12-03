# Duyệt dữ liệu bất đồng bộ và hủy tác vụ

Bạn đang đọc một triệu dòng log. Người dùng đóng trang ở dòng thứ 100. Có nên xử lý nốt gần một triệu dòng nữa không? `for await...of` giúp đọc dữ liệu từng phần; `AbortController` báo cho tác vụ biết rằng nên dừng. Hai khái niệm phối hợp để xử lý stream và I/O mà không nạp mọi thứ vào bộ nhớ.

## Async generator: sinh từng giá trị khi cần

Bạn đã gặp `function*` để sinh lần lượt nhiều giá trị. `async function*` cũng làm vậy, nhưng mỗi lần lấy giá trị có thể phải chờ:

```js
async function* demSo() {
  yield 1;
  yield 2;
  yield 3;
}

for await (const n of demSo()) {
  console.log(n);
}
// 1
// 2
// 3
```

`for await...of` gọi `next()` theo thứ tự và chờ kết quả mỗi lượt. Vì vậy, vòng lặp đọc được async iterable như một stream hoặc trang dữ liệu mà không phải thu cả nguồn vào RAM trước.

## Đọc đến khi xong hoặc dừng sớm

```js
for await (const chunk of response.body) {
  processChunk(chunk);
  if (clientDaNgat()) break;
}
```

Khi gặp `break` hoặc `return`, vòng lặp gọi cleanup của iterator nếu có. Nhưng đừng mặc định rằng mọi tài nguyên bên ngoài đã đóng; nếu bạn tự mở file hoặc stream, hãy đóng nó trong `finally`. `for await...of` cần ngữ cảnh cho phép `await`, tức bên trong `async function` hoặc module.

## AbortController là tín hiệu, không phải phép thuật

`AbortController` phát một signal. Truyền signal cho API có hỗ trợ thì API mới có thể dừng tác vụ:

```js
const controller = new AbortController();
const { signal } = controller;

const request = fetch(url, { signal });
// Khi có yêu cầu dừng:
controller.abort(new Error('client ngắt kết nối'));
```

`controller.abort()` đặt `signal.aborted` thành true và phát sự kiện. Nhưng nếu hàm bạn gọi không nhận hoặc không nghe signal, công việc đó vẫn tiếp tục. Nói cách khác, abort là cơ chế hợp tác giữa bên yêu cầu và bên thực thi.

Trong vòng lặp do mình kiểm soát, có thể chủ động kiểm tra:

```js
for await (const item of source) {
  signal.throwIfAborted();
  await processItem(item);
}
```

`throwIfAborted()` ném `signal.reason` nếu tác vụ đã bị hủy. Đặt nó ở ranh giới phù hợp để vòng lặp dừng sớm.

## Timeout gọn bằng AbortSignal.timeout

Khi muốn tự hủy request sau một khoảng thời gian:

```js
const response = await fetch(url, {
  signal: AbortSignal.timeout(3000),
});
```

Node.js hỗ trợ `AbortSignal.timeout(ms)` để tạo signal tự kích hoạt sau thời gian chỉ định. Cách này hợp với timeout đơn giản. Khi cần chủ động hủy vì client ngắt kết nối hoặc người dùng bấm dừng, dùng `AbortController` và gọi `abort()` lúc phù hợp.

## Chạy thử kiểm tra signal

```js
const controller = new AbortController();
const { signal } = controller;

async function* source() {
  yield 'a';
  yield 'b';
  yield 'c';
}

let count = 0;
try {
  for await (const item of source()) {
    signal.throwIfAborted();
    console.log(item);
    count += 1;
    if (count === 1) controller.abort(new Error('dừng lại'));
  }
} catch (error) {
  console.log(error.message);
}
// a
// dừng lại
```

Sau khi in `a`, chương trình abort. Ở lượt kế tiếp, `throwIfAborted()` ném lý do dừng và vòng lặp kết thúc. Signal không thể đảo ngược việc đã xử lý; vì vậy hãy kiểm tra đúng lúc trước khi bắt đầu một đơn vị công việc mới.

## Bài Code — đúng ID của lộ trình

1. **`ex-collect` — Thu dữ liệu async iterable.** Cài đặt `collect(source)` dùng `for await...of` để trả mảng các giá trị theo đúng thứ tự.

   Mã khởi đầu trong `index.js`:

   ```js
   export async function collect(source) {
     // Duyệt async iterable.
   }
   ```

   Gợi ý: tạo `result = []`; `for await` sẽ chờ và lấy từng giá trị. Môi trường `pure-js`, giới hạn và các kiểm tra giữ nguyên trong bài Code của ứng dụng.

2. **`ex-abortable-count` — Dừng xử lý theo signal.** Cài đặt `countUntilAborted(source, signal)`: duyệt async iterable, gọi `signal.throwIfAborted()` trước mỗi lần tăng count, rồi trả số item đã xử lý. Khi đã abort, phải ném reason của signal.

   Mã khởi đầu:

   ```js
   export async function countUntilAborted(source, signal) {
     // Dừng khi signal bị abort.
   }
   ```

   Gợi ý: signal có method `throwIfAborted()`; kiểm tra trong vòng lặp trước khi tăng count.

## Video

[Async iterators (for await ... of) in JavaScript](https://www.youtube.com/watch?v=I5oDbp_U-fQ). Lộ trình gắn video này với bài async iteration.

## Quiz — giữ nguyên ID, lựa chọn và đáp án

### q1 · next() của async iterator trả gì?

- a. Giá trị trực tiếp
- b. Array
- c. Promise của IteratorResult **(đúng)**
- d. AbortSignal

Giải thích: theo async iterator protocol, `next()` trả Promise giải ra object có `value` và `done`. Khái niệm: async iterator protocol.

### q2 · for await...of có thể dùng ở đâu?

- a. Mọi function đồng bộ
- b. Chỉ trong callback timer
- c. Chỉ trong browser
- d. Trong async function hoặc module **(đúng)**

Giải thích: cú pháp này cần ngữ cảnh cho phép `await`. Khái niệm: for await context.

### q3 · Gọi controller.abort() có tự hủy mọi Promise không?

- a. Không; API phải hỗ trợ signal **(đúng)**
- b. Có
- c. Chỉ Promise.all
- d. Chỉ Promise.race

Giải thích: AbortSignal phát tín hiệu; tác vụ phải nhận và xử lý tín hiệu để dừng thật. Khái niệm: AbortSignal cooperation.

### q-extra-1 · Muốn timeout fetch sau 3 giây trong Node 24 mà không tự quản lý timer thì dùng gì?

- a. `fetch(url, { signal: AbortSignal.timeout(3000) })` **(đúng)**
- b. `Promise.delay(3000)`
- c. `process.setMaxListeners(3000)`
- d. `fetch(url, { ttl: 3000 })`

Giải thích: `AbortSignal.timeout(ms)` tạo signal tự abort sau khoảng thời gian đó và kích hoạt hủy I/O được hỗ trợ. Khái niệm: AbortSignal.timeout.

## Chốt kiến thức – Ghi vào vở

- `async function*` sinh dữ liệu bất đồng bộ; `for await...of` chờ từng phần theo thứ tự.
- `break` dừng duyệt và gọi cleanup của iterator nếu có; tài nguyên tự mở vẫn cần được đóng đúng cách.
- `AbortController` phát signal; API phải hỗ trợ signal thì mới hủy được công việc.
- `signal.throwIfAborted()` kiểm tra và ném lý do; `AbortSignal.timeout(ms)` tạo timeout sẵn.

## Đọc thêm

- [MDN: for await...of](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/for-await...of)
- [MDN: AbortController](https://developer.mozilla.org/en-US/docs/Web/API/AbortController)
- [Node.js: AbortController](https://nodejs.org/api/globals.html#class-abortcontroller)

