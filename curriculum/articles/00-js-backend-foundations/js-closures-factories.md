# Hàm nhớ biến (Closure)

**Bài 002 · Module 00 · ID:** `js-closures-factories`  
**Nên học trước:** `js-execution-context-hoisting` · **Thời gian gợi ý:** 30 phút

Giả sử hai khách hàng cùng dùng một API đếm số thao tác. Nếu cả hai cùng sửa một biến toàn cục `count`, số đếm sẽ lẫn nhau. Ta muốn tạo mỗi bộ đếm với trạng thái riêng và chỉ cho bên ngoài tăng hoặc đọc nó. Một hàm tạo hàm khác có thể làm việc này.

Sau bài này, bạn sẽ nhận ra khi một hàm dùng biến ở phạm vi bao quanh, tạo được hai bộ đếm độc lập, và giải thích vì sao callback trong vòng lặp `var` thường cho kết quả bất ngờ.

## Một hàm vẫn dùng được biến sau khi hàm tạo đã xong

```js
function makeCounter() {
  let count = 0;

  return function increment() {
    count += 1;
    return count;
  };
}

const counter = makeCounter();
console.log(counter());
console.log(counter());
```

```text
1
2
```

Lời gọi `makeCounter()` đã kết thúc trước khi ta gọi `counter()`. Thế mà `increment` vẫn tìm thấy `count`. Vì `increment` được **tạo bên trong** `makeCounter`, nó tiếp tục có quyền truy cập binding `count` ở nơi được tạo. Sự kết hợp giữa hàm và môi trường ấy gọi là *closure*.

Điểm quan trọng là hàm giữ liên hệ với **binding**, không chụp một bản sao của số `0`. Lần gọi đầu đổi `count` thành `1`; lần thứ hai đọc chính binding đã đổi ấy, rồi trả `2`.

## Mỗi lần gọi factory tạo một nơi giữ trạng thái khác nhau

```js
const first = makeCounter();
const second = makeCounter();

console.log(first(), first(), second(), first());
```

```text
1 2 1 3
```

Đoạn này chạy sau ví dụ `makeCounter` ngay phía trên. Mỗi lần `makeCounter()` chạy, JavaScript tạo một `count` mới. `first` giữ binding của lần tạo thứ nhất; `second` giữ binding của lần thứ hai. Hàm như `makeCounter` thường được gọi là *factory*: nó tạo ra một giá trị đã được cấu hình hoặc có trạng thái riêng.

Bài Code yêu cầu `makeCounter(start = 0)` trả object có `increment(step = 1)` và `value()`. Bạn có thể mở rộng ý tưởng vừa học: đặt `let count = start` trong factory, để cả hai method cùng dùng binding ấy. Sau `const c = makeCounter(2)`, `c.increment()` trả `3`, `c.increment(4)` trả `7`, và `c.value()` vẫn là `7`. Hai object do hai lần gọi factory tạo ra phải độc lập.

Closure cũng hữu ích khi cấu hình hàm mà không lặp tham số:

```js
function makeFormatter(prefix) {
  return function format(message) {
    return `${prefix}: ${message}`;
  };
}

const formatApi = makeFormatter('API');
const formatWorker = makeFormatter('WORKER');
console.log(formatApi('ready'));
console.log(formatWorker('ready'));
```

```text
API: ready
WORKER: ready
```

Hai hàm cùng chạy một đoạn logic, nhưng mỗi hàm nhớ `prefix` riêng. Bài Code `makeFormatter(prefix)` kiểm tra đúng điều này. Sau này bạn sẽ gặp lại cùng mẫu khi tạo middleware nhận cấu hình, chẳng hạn `createRateLimiter(10)`.

## Vì sao callback trong vòng lặp có thể cùng trả về 3?

Hãy dự đoán trước khi chạy:

```js
const readers = [];
for (var i = 0; i < 3; i += 1) {
  readers.push(() => i);
}
console.log(readers.map((read) => read()).join(', '));
```

```text
3, 3, 3
```

Ba hàm không được gọi trong vòng lặp; chúng chỉ được tạo rồi lưu lại. `var i` là **một binding chung** cho toàn bộ vòng lặp. Khi ta gọi các hàm, vòng lặp đã kết thúc và `i` là `3`, nên cả ba đọc cùng giá trị.

```js
const readers = [];
for (let i = 0; i < 3; i += 1) {
  readers.push(() => i);
}
console.log(readers.map((read) => read()).join(', '));
```

```text
0, 1, 2
```

Với `let` trong `for`, mỗi lượt có một binding `i` riêng. Hàm tạo ở lượt đầu đọc `0`, lượt thứ hai đọc `1`, lượt thứ ba đọc `2`. Điều này cũng giải thích callback timer: timer không làm closure “chụp ảnh” số; cấu trúc binding của `var` hay `let` quyết định hàm sẽ đọc gì khi đến lượt chạy.

## Trạng thái riêng cũng cần được giữ vừa đủ

Một closure sống bao lâu tùy nơi bạn cất nó. Nếu đặt nó trong listener hoặc timer chạy lâu, các giá trị mà nó còn tham chiếu có thể phải ở lại trong bộ nhớ. Ví dụ, nếu chỉ cần ID người dùng, hãy lấy `userId` rồi giữ ID ấy, thay vì để closure đọc toàn bộ object request về sau. Đây là cách giảm nguy cơ giữ dữ liệu lớn ngoài ý muốn; không có nghĩa mọi closure đều gây rò rỉ bộ nhớ.

`const` cũng không đóng băng dữ liệu bên trong object. Nếu closure giữ `const state = { count: 0 }`, bạn không gán lại được tên `state`, nhưng vẫn có thể đổi `state.count`. Chọn cách cập nhật rõ ràng và chỉ công khai method mà người dùng factory cần.

## Chốt kiến thức – Ghi vào vở

- Closure là hàm còn truy cập được binding trong môi trường nơi nó được tạo.
- Mỗi lời gọi factory tạo trạng thái riêng; hai counter không tự chia sẻ biến.
- Callback trong vòng lặp `var` đọc một binding chung; `let` tạo binding theo từng lượt.
- Closure sống lâu nên chỉ giữ dữ liệu cần dùng.

**Đọc thêm:** [MDN: Closures](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Closures) có ví dụ về factory, phạm vi và callback trong vòng lặp.

