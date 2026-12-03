# JavaScript thực thi code như thế nào?

**Bài 001 · Module 00 · ID:** `js-execution-context-hoisting`  
**Nên học trước:** không có · **Thời gian gợi ý:** 25 phút

Khi bạn viết một hàm rồi để hàm này gọi tiếp một hàm khác, mọi thứ diễn ra rất tự nhiên. Nhưng đã bao giờ bạn tự hỏi: khi hàm bên trong chạy xong, làm sao JavaScript nhớ chính xác phải quay lại dòng nào để chạy tiếp? Và nếu hai nơi dùng chung một tên biến, làm sao nó biết phải lấy giá trị nào?

## Thứ tự thực thi và Call Stack

Hãy chạy thử đoạn code đơn giản dưới đây và quan sát thứ tự các dòng được in ra:

```js
function square(n) {
  return n * n;
}

function printSquare(x) {
  console.log('1. Bắt đầu tính');
  const result = square(x);
  console.log('2. Kết quả:', result);
}

printSquare(4);
console.log('3. Hoàn tất');
```

```output
1. Bắt đầu tính
2. Kết quả: 16
3. Hoàn tất
```

JavaScript chạy từng câu lệnh đồng bộ từ trên xuống dưới. Khi `printSquare(4)` gặp lời gọi `square(x)`, nó tạm dừng `printSquare`, nhảy vào chạy hết `square(4)`, nhận giá trị `16` rồi mới quay lại đúng dòng tiếp theo để in ra dòng 2. Xong xuôi hết `printSquare`, nó mới chạy tiếp dòng 3.

Để không bị lạc giữa các lời gọi lồng nhau như vậy, JavaScript dùng một cấu trúc gọi là **Call Stack** (ngăn xếp lời gọi). Bạn có thể hình dung nó như một chồng đĩa: hàm nào mới được gọi sẽ được đặt (**push**) lên trên cùng; hàm nào chạy xong sẽ được lấy (**pop**) ra khỏi đỉnh. Hàm vào sau cùng sẽ ra trước tiên — quy tắc này gọi là **LIFO** (*Last-In, First-Out*):

```diagram
1. Gọi printSquare(4)        -> Push printSquare
   ┌──────────────────┐
   │ printSquare(4)   │  <- Đỉnh stack (đang chạy)
   └──────────────────┘

2. Gặp square(4)             -> Push square lên trên (printSquare tạm dừng)
   ┌──────────────────┐
   │ square(4)        │  <- Đỉnh stack (vào sau, chạy trước - LIFO)
   ├──────────────────┤
   │ printSquare(4)   │  <- Tạm dừng, chờ square trả về
   └──────────────────┘

3. square(4) return 16       -> Pop square, quay lại printSquare
   ┌──────────────────┐
   │ printSquare(4)   │  <- Chạy tiếp console.log('2. Kết quả:', 16)
   └──────────────────┘

4. printSquare(4) xong       -> Pop printSquare -> Stack trống -> In '3. Hoàn tất'
```

## Execution Context: Tại sao mỗi lần gọi có không gian riêng?

Điều gì xảy ra nếu bạn gọi **cùng một hàm** nhiều lần với các tham số khác nhau? Hãy xem ví dụ sau:

```js
function multiply(a, b) {
  const product = a * b;
  return product;
}

const first = multiply(5, 3);
const second = multiply(20, 2);
console.log(first, second);
```

```output
15 40
```

Cả hai lần đều chạy cùng một đoạn code của hàm `multiply`, nhưng kết quả hoàn toàn tách biệt (`15` và `40`). Lý do là mỗi lần hàm được gọi, JavaScript tạo ra một môi trường làm việc riêng cho riêng lần gọi đó, gọi là **execution context**.

Bên trong mỗi execution context chứa:
- Tham số truyền vào (`a`, `b`) và biến cục bộ (`product`) của riêng lần gọi đó.
- Thông tin về phạm vi bên ngoài và vị trí cần quay về sau khi `return`.

Nhờ vậy, ngay cả khi một hàm gọi lại chính nó (đệ quy) hay được gọi lặp lại nhiều lần, biến cục bộ của lần gọi này không bao giờ ghi đè lên lần gọi khác. Khi hàm chạy xong và bị *pop* khỏi call stack, execution context của nó cũng được dọn đi.

## Khi lỗi xảy ra, stack trace kể lại đường đi

Khi một lỗi phát sinh giữa chừng, **stack trace** sẽ chụp lại đúng danh sách các hàm đang nằm trên call stack tại thời điểm đó:

```js
function getUser() {
  throw new Error('Không tìm thấy người dùng');
}

function loadProfile() {
  getUser();
}

try {
  loadProfile();
} catch (error) {
  console.log(error.stack.split('\n').slice(0, 3).join('\n'));
}
```

Đầu ra sẽ có dạng sau (tên tệp và số dòng tùy thuộc nơi bạn lưu code):

```output
Error: Không tìm thấy người dùng
    at getUser (...)
    at loadProfile (...)
```

Đọc từ trên xuống: dòng đầu cho biết loại lỗi và thông báo. Dòng `at getUser` là nơi lỗi được tạo ra; dòng kế tiếp `at loadProfile` cho biết hàm nào đã gọi `getUser`. Khi gỡ lỗi, hãy bắt đầu nhìn từ frame trên cùng thuộc code của bạn, rồi lần xuống các frame bên dưới.

## Hàm tìm biến theo nơi nó được viết

Call stack trả lời câu hỏi *hàm nào đang chạy*, nhưng nó **không** quyết định hàm nhìn thấy biến nào. Xem ví dụ sau:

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

`showTopic` được **viết** ở bên ngoài `runLesson`. Khi cần đọc `topic`, JavaScript tìm trong phạm vi của chính `showTopic` trước, không thấy thì đi ra phạm vi bao quanh **nơi hàm được viết** và tìm thấy `'JavaScript'`. Biến `topic` bên trong `runLesson` không chen vào đường tìm kiếm đó dù `runLesson` là nơi gọi hàm. Quy tắc tìm biến theo vị trí viết code này gọi là *lexical scope*.

Nếu muốn `showTopic` dùng giá trị từ nơi gọi, bạn chỉ cần truyền nó qua tham số: `function showTopic(topic) { console.log(topic); }`.

## Hoisting: Trước khi code chạy, JavaScript chuẩn bị gì?

Trước khi thực thi một phạm vi, JavaScript quét qua và tạo sẵn **binding** — tức là mối liên kết giữa tên biến/tên hàm với vùng nhớ của nó trong phạm vi đó. Nhóm hành vi chuẩn bị trước này gọi là *hoisting* (lưu ý: JavaScript không hề di chuyển dòng code của bạn lên đầu tệp).

Với `function declaration`, cả tên hàm lẫn thân hàm đều được chuẩn bị sẵn, nên bạn có thể gọi hàm trước dòng khai báo:

```js
console.log(greet('An'));

function greet(name) {
  return `Xin chào, ${name}`;
}
```

```output
Xin chào, An
```

Với `var`, tên biến được tạo trước nhưng giá trị mặc định ban đầu là `undefined` cho đến khi dòng gán chạy qua:

```js
console.log(count);
var count = 4;
console.log(count);
```

```output
undefined
4
```

Còn với `let` và `const`, tên biến cũng được ghi nhận trước trong block, nhưng JavaScript **cấm đọc** trước khi dòng khởi tạo chạy. Khoảng từ đầu block đến dòng khai báo đó gọi là *temporal dead zone* (TDZ):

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

Với `const`, bạn còn bắt buộc phải gán giá trị ngay tại dòng khai báo và không thể gán lại sau đó. Dưới đây là bảng tóm tắt để bạn dễ đối chiếu:

| Khai báo | Phạm vi (Scope) | Đọc trước dòng khai báo | Gán lại giá trị |
| --- | --- | --- | --- |
| `function` | Function (hoặc Block trong strict mode / ES module) | Gọi được ngay | Có |
| `var` | Function; ở top-level là Global (script) hoặc Module (ES module) | Trả về `undefined` | Có |
| `let` | Block (`{ ... }`) | `ReferenceError` (TDZ) | Có |
| `const` | Block (`{ ... }`) | `ReferenceError` (TDZ) | Không |

Thử liên hệ bài tập ở tab **Code**: `scopeReport()` kiểm tra `var` trả về `undefined` trước phép gán và `let` trong block che biến bên ngoài; còn `traceCalls()` ghi lại thứ tự vào/ra của call stack (`outer:enter`, `middle:enter`, `inner`, `middle:leave`, `outer:leave`).

## Chốt kiến thức – Ghi vào vở

- **Call Stack** hoạt động theo thứ tự **LIFO**: hàm được gọi sau (*push* lên đỉnh) sẽ chạy xong và rời đi (*pop*) trước.
- Mỗi lần gọi hàm tạo ra một **Execution Context** riêng chứa tham số và biến cục bộ, giúp các lần gọi không đè dữ liệu của nhau.
- **Stack trace** liệt kê đường gọi hàm tại thời điểm lỗi, đọc từ trên xuống dưới.
- **Lexical scope**: hàm tìm biến theo nơi **được viết**, không theo nơi được gọi.
- **Hoisting**: `function declaration` gọi được trước khi khai báo; `var` đọc sớm ra `undefined`; đọc `let`/`const` trong TDZ gây `ReferenceError`.

**Đọc thêm:** [MDN: JavaScript execution model](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Execution_model) · [MDN: Hoisting](https://developer.mozilla.org/en-US/docs/Glossary/Hoisting)
