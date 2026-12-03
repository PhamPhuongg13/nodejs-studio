# Callback và hẹn giờ: “xong thì gọi hàm này”

Server không thể đứng chờ từng lần đọc file hoặc từng timer rồi mới nhận request tiếp theo. Một cách giao việc là đưa cho API một **callback**: một hàm sẽ được gọi khi kết quả sẵn sàng. Cách này xuất hiện nhiều trong API Node.js đời cũ, và cũng là nền để hiểu Promise ở bài sau.

Trước hết, callback chỉ là một hàm được truyền như dữ liệu. Nó không nhất thiết bất đồng bộ: `map` ở bài trước gọi callback ngay trong lúc duyệt mảng. Còn với I/O hoặc timer, callback được gọi **sau khi** công việc hoàn tất. Thời điểm do API nhận callback quyết định.

## Đọc callback kiểu Node: lỗi trước, dữ liệu sau

Nhiều API Node dùng quy ước `(error, data)`. Khi thành công, `error` thường là `null`; khi thất bại, nó chứa `Error` và ta không nên dùng `data`.

```js
import { readFile } from 'node:fs';

readFile('message.txt', 'utf8', (error, data) => {
  if (error) {
    console.error('Không đọc được file:', error.message);
    return;
  }

  console.log(data.toUpperCase());
});
```

Để chạy ví dụ này, tạo `message.txt` trong thư mục hiện tại và dùng file `.mjs`. Tham số `'utf8'` giúp `data` là chuỗi. Nếu thiếu file, `error` có giá trị và nhánh `return` ngăn dòng `data.toUpperCase()` gây thêm `TypeError`, vốn sẽ che lỗi đọc file thật.

Ta có thể tự mô phỏng quy ước error-first mà không cần file:

```js
function loadConfig(path, callback) {
  if (path === 'missing.json') {
    callback(new Error('Không tìm thấy cấu hình'), undefined);
    return;
  }
  callback(null, { port: 3000 });
}

loadConfig('server.json', (error, config) => {
  if (error) return console.log('Lỗi:', error.message);
  console.log(config.port); // 3000
});

loadConfig('missing.json', (error, config) => {
  if (error) return console.log('Lỗi:', error.message);
  console.log(config.port);
});
// Lỗi: Không tìm thấy cấu hình
```

Hàm mô phỏng trên gọi callback **đồng bộ**; nó chỉ minh họa hình dạng `(error, value)`. `readFile` thật sẽ gọi callback sau khi việc đọc hoàn tất. Khi dùng một API nhận callback, hãy xem tài liệu của API để biết callback được gọi lúc nào, bao nhiêu lần và lỗi được chuyển bằng cách nào.

## Timer hẹn chạy, không hẹn chính xác tuyệt đối

`setTimeout` đặt lịch cho một lần gọi; `setInterval` đặt lịch lặp lại. Cả hai trả một handle để hủy. Trong Node.js, handle thường là object `Timeout`, không nên giả định đó là số.

```js
console.log('bắt đầu');
const handle = setTimeout(() => console.log('timer'), 0);
console.log('đang chạy đồng bộ');
clearTimeout(handle);
console.log('kết thúc');
// bắt đầu
// đang chạy đồng bộ
// kết thúc
```

Ngay cả delay `0` cũng không làm callback chen vào giữa các dòng đồng bộ. Ở đây, timer bị hủy trước khi callback có cơ hội chạy, nên không có chữ `timer` trong đầu ra. Nếu không hủy, callback sẽ chạy ở một lượt sau, khi call stack hiện tại đã trống.

Delay không phải lời hứa “chạy đúng tại mốc này”. Nếu code đồng bộ bận, callback phải chờ:

```js
const startedAt = Date.now();
setTimeout(() => {
  console.log(Date.now() - startedAt >= 100); // true
}, 100);

const busyUntil = Date.now() + 200;
while (Date.now() < busyUntil) {
  // Minh họa code đồng bộ đang chiếm luồng JS.
}
```

Timer được hẹn sau khoảng 100 ms, nhưng vòng lặp chiếm luồng khoảng 200 ms. Callback chỉ chạy sau khi vòng lặp kết thúc. Đừng dùng vòng lặp bận như thế trong server thật; đây chỉ là thí nghiệm để thấy vì sao timer có thể trễ.

Với việc lặp, hãy giữ handle và hủy khi không còn cần:

```js
let count = 0;
const interval = setInterval(() => {
  count += 1;
  console.log(count);
  if (count === 3) clearInterval(interval);
}, 100);
// 1, 2, 3 rồi dừng
```

Interval không tự biết khi nào công việc của bạn đã xong. Nếu quên `clearInterval`, callback tiếp tục được lên lịch và có thể giữ process Node chạy.

## Khi callback bắt đầu lồng nhau

Một việc phụ thuộc kết quả việc trước dễ tạo nhiều tầng callback:

```js
getUser(userId, (error, user) => {
  if (error) return handleError(error);

  getProfile(user.id, (error, profile) => {
    if (error) return handleError(error);

    getSettings(user.id, (error, settings) => {
      if (error) return handleError(error);
      renderPage(user, profile, settings);
    });
  });
});
```

Đây là đoạn minh họa luồng, các hàm `getUser`, `getProfile`, `getSettings`, `handleError` và `renderPage` cần được định nghĩa trong ứng dụng thật. Mỗi tầng phải tự kiểm tra lỗi. Nếu thêm bước nữa, code càng lệch phải và đường đi khi có lỗi càng khó theo dõi. Tình trạng này thường được gọi là *callback hell*. Có thể tách các callback thành hàm có tên; với API hỗ trợ Promise, `async/await` giúp mô tả chuỗi phụ thuộc rõ hơn.

Với API callback cũ, một cách chuyển sang Promise là nối `error` với `reject` và dữ liệu với `resolve`:

```js
import { readFile } from 'node:fs';

function readText(path) {
  return new Promise((resolve, reject) => {
    readFile(path, 'utf8', (error, data) => {
      if (error) return reject(error);
      resolve(data);
    });
  });
}

// Trong hàm async hoặc file .mjs:
// const text = await readText('message.txt');
```

Promise chỉ chấp nhận kết quả cuối cùng một lần. Với việc đọc file trong Node hiện đại, thường nên dùng sẵn `node:fs/promises` thay vì tự viết wrapper; ví dụ này giúp bạn hiểu cách hai kiểu API nối với nhau.

Đừng tưởng `try/catch` bên ngoài sẽ bắt được lỗi ném từ callback chạy sau:

```js
try {
  setTimeout(() => {
    // Lỗi ở đây xảy ra sau khi khối try đã kết thúc.
    // throw new Error('Lỗi trong callback');
  }, 0);
} catch (error) {
  console.log('Không bắt được lỗi ở lần chạy sau');
}
```

Đoạn `throw` được chú thích để ví dụ không làm process dừng. Khi cần xử lý lỗi của callback, xử lý **trong callback** hoặc chuyển lỗi qua cơ chế mà API cung cấp (như error-first hoặc Promise rejection).

## Áp dụng vào bài Code

Bài `scheduleGreeting(name, delay, callback)` phải hẹn lời chào rồi trả về hàm hủy timer:

```js
export function scheduleGreeting(name, delay, callback) {
  const timer = setTimeout(() => {
    callback(`Hello, ${name}`);
  }, delay);

  return () => clearTimeout(timer);
}
```

Gọi `const cancel = scheduleGreeting('An', 100, console.log)` sẽ lên lịch in `Hello, An`. Gọi `cancel()` trước khi timer chạy thì callback không được gọi. Hàm hủy giữ `timer` nhờ closure đã học ở bài trước.

Bài `handleResult` kiểm tra lỗi trước và trả đúng giá trị do callback được chọn trả về:

```js
export function handleResult(error, value, onSuccess, onError) {
  if (error != null) return onError(error);
  return onSuccess(value);
}
```

`error != null` ở đây cố ý chấp nhận cả `null` và `undefined` là “không lỗi”; các giá trị khác đi vào `onError`. Cả hai `export` có thể ở cùng file khi tự thử.

## Chốt kiến thức – Ghi vào vở

- Callback là hàm truyền cho code khác gọi; nó có thể chạy ngay hoặc chạy sau, tùy API.
- Với quy ước Node `(error, data)`, kiểm tra `error` trước khi dùng `data`.
- `setTimeout` chạy một lần; `setInterval` lặp. Giữ handle để dùng `clearTimeout` hoặc `clearInterval`.
- Delay là thời gian hẹn tối thiểu, không bảo đảm thời điểm chạy chính xác. `setTimeout(fn, 0)` vẫn chờ code đồng bộ hiện tại kết thúc.
- Callback lồng sâu khó quản lý lỗi; tách hàm hoặc chuyển sang Promise/`async` khi phù hợp.

**Đọc thêm:** [Node.js: Timers](https://nodejs.org/api/timers.html), [Node.js: JavaScript asynchronous programming and callbacks](https://nodejs.org/learn/asynchronous-work/javascript-asynchronous-programming-and-callbacks), [Node.js: `fs/promises`](https://nodejs.org/api/fs.html#promises-api).

