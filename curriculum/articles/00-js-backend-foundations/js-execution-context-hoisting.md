# JavaScript thực thi code như thế nào?

**Bài 001 · Module 00 · ID:** `js-execution-context-hoisting`  
**Nên học trước:** không có · **Thời gian gợi ý:** 25 phút

Một API gọi hàm xử lý đơn hàng, hàm ấy lại gọi hàm tìm người dùng. Nếu chương trình báo lỗi trong hàm tìm người dùng, làm sao bạn biết nó đi tới đó bằng đường nào? Và khi hàm tìm người dùng đọc một biến, nó lấy biến ở đâu? Hai câu hỏi này dẫn ta tới call stack và scope.

Sau bài này, bạn có thể tự dự đoán thứ tự vào và ra của các hàm, đọc hai dòng đầu của stack trace, giải thích biến được tìm theo nơi hàm được viết, và phân biệt hành vi của `function`, `var`, `let` trước dòng khai báo.

## Một lời gọi hàm tạm dừng công việc đang làm

Hãy chạy đoạn này bằng `node lesson.mjs`. Trước khi chạy, thử đoán ba dòng sẽ xuất hiện theo thứ tự nào.

```js
function getUser() {
  console.log('2. Đang tìm người dùng');
}

function processOrder() {
  console.log('1. Bắt đầu đơn hàng');
  getUser();
  console.log('3. Tiếp tục đơn hàng');
}

processOrder();
```

```output
1. Bắt đầu đơn hàng
2. Đang tìm người dùng
3. Tiếp tục đơn hàng
```

`processOrder()` bắt đầu trước. Khi gặp `getUser()`, JavaScript tạm dừng `processOrder`, chạy hết `getUser`, rồi quay về đúng dòng tiếp theo. Vì thế dòng 3 chỉ xuất hiện sau dòng 2. Mỗi lần gọi hàm có tham số và biến cục bộ của riêng lần gọi đó; ta gọi trạng thái đang thực thi ấy là *execution context*.

Bạn có thể hình dung **call stack** như một chồng giấy: đặt lời gọi mới lên trên, xử lý xong thì lấy tờ trên cùng ra. Với đoạn vừa chạy, chồng lời gọi thay đổi như sau:

```diagram
processOrder  →  processOrder + getUser  →  processOrder  →  (trống)
```

Điều này cũng giải thích vì sao ba lời gọi liên tiếp tới cùng một hàm không dùng chung biến cục bộ: mỗi lời gọi được tạo một context mới.

## Khi lỗi xảy ra, stack trace kể lại đường đi

```js
function getUser() {
  throw new Error('Không tìm thấy người dùng');
}

function processOrder() {
  getUser();
}

try {
  processOrder();
} catch (error) {
  console.log(error.stack.split('\n').slice(0, 3).join('\n'));
}
```

Đầu ra sẽ có dạng sau; tên tệp và số dòng phụ thuộc nơi bạn lưu code:

```output
Error: Không tìm thấy người dùng
    at getUser (...)
    at processOrder (...)
```

Dòng đầu cho biết loại lỗi và thông báo. `at getUser` là nơi tạo lỗi; dòng kế tiếp cho biết `processOrder` đã gọi nó. Khi sửa một lỗi backend, hãy bắt đầu ở frame trên cùng thuộc code của bạn, rồi lần xuống các frame gọi trước đó. Stack trace là ảnh chụp đường gọi tại thời điểm lỗi, không phải toàn bộ lịch sử chương trình.

## Hàm lấy biến theo nơi nó được viết

Call stack trả lời *hàm nào đang chạy*. Nó không quyết định hàm nhìn thấy biến nào. Xem ví dụ:

```js
const topic = 'JavaScript';

function showTopic() {
  console.log(topic);
}

function runLesson() {
  const topic = 'Node.js';
  showTopic();
}

runLesson();
```

```output
JavaScript
```

`showTopic` được **viết** ở ngoài `runLesson`. Khi đọc `topic`, JavaScript tìm trong phạm vi của `showTopic`, rồi ra phạm vi bao quanh nơi hàm ấy được định nghĩa. Nó thấy `'JavaScript'`. Biến `topic` bên trong `runLesson` không chen vào đường tìm kiếm đó dù `runLesson` là nơi gọi hàm. Quy tắc này là *lexical scope*.

Nếu muốn `showTopic` dùng giá trị của người gọi, hãy truyền giá trị qua tham số: `function showTopic(topic) { console.log(topic); }` rồi gọi `showTopic(topic)` trong `runLesson`. Đây cũng là cách viết rõ ràng hơn khi dữ liệu đi qua các tầng service của backend.

## Vì sao có tên đọc được trước khai báo, có tên thì không?

Trước khi thực thi một phạm vi, JavaScript chuẩn bị các *binding* (tên biến, tên hàm) trong phạm vi ấy. Người ta gọi nhóm hành vi này là *hoisting*. Hãy xem từng trường hợp, đừng hình dung các dòng code được chuyển chỗ.

```js
console.log(greet('An'));

function greet(name) {
  return `Xin chào, ${name}`;
}
```

```output
Xin chào, An
```

`function declaration` được chuẩn bị cùng hàm của nó, nên lời gọi ở đầu tệp hoạt động. Với `var`, binding được chuẩn bị nhưng giá trị ban đầu là `undefined`:

```js
console.log(typeof count);
var count = 4;
console.log(count);
```

```output
undefined
4
```

Dòng đầu chưa chạy phép gán `4`, nên `count` vẫn là `undefined`. Dòng `var` có phạm vi hàm (hoặc module nếu ở đầu module), không có phạm vi block như `let`.

```js
try {
  console.log(port);
} catch (error) {
  console.log(error.name);
}

let port = 3000;
console.log(port);
```

```output
ReferenceError
3000
```

`let` và `const` cũng được ghi nhận trước, nhưng không được đọc trước khi dòng khởi tạo chạy. Khoảng từ đầu block đến dòng đó gọi là *temporal dead zone*. Với `const`, bạn còn phải gán giá trị ngay khi khai báo. `class` cũng có vùng không thể đọc sớm tương tự. Đặt khai báo trước chỗ dùng giúp tránh lỗi và dễ đọc hơn, dù một số khai báo hàm có thể gọi sớm.

| Khai báo | Phạm vi (Scope) | Đọc trước dòng khai báo | Có thể gán lại? |
| --- | --- | --- | --- |
| `function` | Function / Block (strict) | Gọi được ngay | Có |
| `var` | Function / Module | Trả về `undefined` | Có |
| `let` | Block (`{ ... }`) | `ReferenceError` (TDZ) | Có |
| `const` | Block (`{ ... }`) | `ReferenceError` (TDZ) | Không |

Thử liên hệ bài Code: `scopeReport()` cần cho thấy `var` là `undefined` trước phép gán và một `let` trong block che tên bên ngoài. `traceCalls()` cần ghi `outer:enter`, `middle:enter`, `inner`, `middle:leave`, `outer:leave`. Bạn đã có đủ quy tắc để tự dựng hai kết quả đó mà không cần timer.

## Chốt kiến thức – Ghi vào vở

- Call stack ghi các lời gọi đang hoạt động; hàm mới vào đỉnh, xong thì rời đỉnh.
- Stack trace bắt đầu ở nơi lỗi xuất hiện rồi lần về các hàm đã gọi nó.
- Hàm tìm biến theo nơi **được viết**, không theo nơi được gọi.
- `function declaration` gọi được trước dòng khai báo; `var` đọc sớm là `undefined`; đọc `let`/`const`/`class` trước khởi tạo gây `ReferenceError`.

**Đọc thêm:** [MDN: JavaScript execution model](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Execution_model) để xem call stack và môi trường thực thi; [MDN: Hoisting](https://developer.mozilla.org/en-US/docs/Glossary/Hoisting) để phân biệt các kiểu khai báo.

