# Hàm xử lý array: từ dữ liệu thô đến kết quả API

Một API lấy về 1.000 user, nhưng màn hình chỉ cần những người đang hoạt động và mỗi người chỉ có `id`, `name`. Nếu sửa trực tiếp từng object rồi trả về, những phần khác đang dùng cùng danh sách có thể nhận dữ liệu đã bị thay đổi. Ta cần vừa chọn và biến đổi dữ liệu, vừa giữ nguyên đầu vào.

```js
const users = [
  { id: 1, name: 'An', active: true, email: 'an@example.com' },
  { id: 2, name: 'Bình', active: false, email: 'binh@example.com' },
  { id: 3, name: 'Chi', active: true, email: 'chi@example.com' },
];

const response = users
  .filter(user => user.active === true)
  .map(user => ({ id: user.id, name: user.name }));

console.log(response);
// [ { id: 1, name: 'An' }, { id: 3, name: 'Chi' } ]
console.log(users.length); // 3
```

Đọc từ trái sang phải: `filter` giữ An và Chi, sau đó `map` tạo object mới chỉ chứa hai trường cần trả về. `users` vẫn có đủ ba phần tử và đầy đủ trường. Đây là một pipeline nhỏ để tạo dữ liệu trả về API.

## Vì sao có thể đưa hàm vào `filter` và `map`?

Trong JavaScript, hàm là một giá trị. Bạn có thể gán nó cho biến, truyền nó cho hàm khác rồi gọi sau:

```js
const isActive = user => user.active === true;
const activeUsers = users.filter(isActive);

console.log(activeUsers.map(user => user.name)); // [ 'An', 'Chi' ]
```

`filter` nhận `isActive` làm **callback** và tự gọi nó cho từng user. Hàm nhận hoặc trả về một hàm khác được gọi là *higher-order function* (hàm bậc cao). `map`, `filter` và `reduce` đều thuộc nhóm này. Bạn mô tả việc phải làm với từng phần tử; chúng đảm nhiệm việc duyệt mảng.

## Chọn, biến đổi và gộp

Ba phương thức có ba câu hỏi khác nhau:

| Muốn làm gì? | Phương thức | Kết quả |
| --- | --- | --- |
| Giữ phần tử nào? | `filter(predicate)` | Mảng mới gồm phần tử thỏa điều kiện |
| Mỗi phần tử sẽ thành gì? | `map(transform)` | Mảng mới có kết quả tương ứng từng phần tử |
| Gộp cả mảng thành gì? | `reduce(combine, initialValue)` | Giá trị tích lũy cuối cùng |

Ví dụ, hãy tính doanh thu từ các đơn đã thanh toán:

```js
const orders = [
  { status: 'paid', amount: 100 },
  { status: 'pending', amount: 50 },
  { status: 'paid', amount: 200 },
];

const totalPaid = orders
  .filter(order => order.status === 'paid')
  .reduce((sum, order) => sum + order.amount, 0);

console.log(totalPaid); // 300
```

Sau `filter`, chỉ còn các đơn 100 và 200. `reduce` bắt đầu với `sum = 0`, cộng 100 rồi cộng 200. Số `0` là giá trị khởi đầu, đồng thời là kết quả hợp lý khi không có đơn nào đã thanh toán:

```js
console.log([].reduce((sum, amount) => sum + amount, 0)); // 0
```

Nếu bỏ giá trị khởi đầu, `reduce` trên mảng rỗng ném `TypeError`. Vì vậy, với phép cộng hãy truyền `0`; với phép gộp vào mảng có thể truyền `[]`; còn với object có thể truyền `{}` khi đó thật sự là kiểu kết quả bạn muốn.

Một lỗi nhỏ dễ gây bối rối là quên `return` trong callback của `map`:

```js
const ids = users.map(user => { user.id; });
console.log(ids); // [ undefined, undefined, undefined ]

const correctIds = users.map(user => user.id);
console.log(correctIds); // [ 1, 2, 3 ]
```

Cặp `{}` sau dấu `=>` ở dòng đầu là **thân hàm**, không phải biểu thức được trả về. Khi dùng thân hàm, hãy viết `return user.id`. Nếu chỉ cần một biểu thức, bỏ `{}`. Khi trả về object literal, bọc object trong `(...)` như `user => ({ id: user.id })` để JavaScript không hiểu nhầm `{}` thành thân hàm.

`map` dành cho việc tạo mảng kết quả. Nếu mục đích chỉ là ghi log hoặc thực hiện tác động phụ cho mỗi phần tử, dùng `forEach` hoặc vòng lặp sẽ thể hiện ý định rõ hơn.

## Mảng mới vẫn có thể chứa object cũ

`map` và `filter` tạo mảng mới, nhưng điều đó không tự sao chép sâu từng object. Xem ví dụ:

```js
const original = [{ id: 1, name: 'An' }];
const selected = original.filter(user => user.id === 1);

console.log(selected === original);       // false: hai mảng khác nhau
console.log(selected[0] === original[0]); // true: cùng một object
```

Nếu viết `selected[0].name = 'AN'`, `original[0].name` cũng thành `'AN'`. Điều này quan trọng với dữ liệu dùng chung, chẳng hạn kết quả cache hay object còn được một hàm khác tham chiếu.

Khi muốn đổi một trường, tạo object mới bằng spread:

```js
const original = [{ id: 1, name: 'An' }];
const updated = original.map(user => ({
  ...user,
  name: user.name.toUpperCase(),
}));

console.log(updated[0].name);  // AN
console.log(original[0].name); // An
console.log(updated[0] === original[0]); // false
```

`{ ...user }` sao chép các thuộc tính ở lớp ngoài, rồi `name` được ghi đè trên object mới. Đây vẫn là **sao chép nông**: nếu user có object lồng bên trong, object lồng đó vẫn được chia sẻ cho đến khi bạn tạo bản mới cho chính nó.

Khai báo `const` cũng không khiến nội dung mảng bất biến. `sort`, `reverse`, `push` và `splice` thay đổi mảng tại chỗ:

```js
const prices = [30, 10, 20];
const sorted = prices.toSorted((a, b) => a - b);

console.log(sorted); // [ 10, 20, 30 ]
console.log(prices); // [ 30, 10, 20 ]
```

Trong Node.js hiện đại, `toSorted()` tạo mảng đã sắp xếp mới. Bạn cũng có thể dùng `[...prices].sort((a, b) => a - b)`. Nếu gọi trực tiếp `prices.sort(...)`, chính `prices` bị đổi. Với số, hàm so sánh `(a, b) => a - b` giúp sắp xếp theo giá trị số thay vì thứ tự chuỗi mặc định.

## `map` không chờ hàm `async`

Giả sử cần tải từng user theo ID. Callback `async` luôn trả về `Promise`, còn `map` duyệt mảng đồng bộ và thu thập ngay các giá trị trả về đó:

```js
const ids = [1, 2];
const loadUser = async id => ({ id, name: `User ${id}` });

const pendingUsers = ids.map(async id => loadUser(id));
console.log(pendingUsers.every(value => value instanceof Promise)); // true

const loadedUsers = await Promise.all(pendingUsers);
console.log(loadedUsers);
// [ { id: 1, name: 'User 1' }, { id: 2, name: 'User 2' } ]
```

Hãy chạy đoạn này trong file `.mjs` hoặc môi trường hỗ trợ top-level `await`. `pendingUsers` là **mảng các Promise**, không phải một Promise chứa mảng user. `Promise.all` gom chúng thành một Promise; `await` đợi Promise đó hoàn tất để lấy mảng dữ liệu. Nếu một tác vụ thất bại, `Promise.all` sẽ reject. Với hàng nghìn yêu cầu mạng, còn phải giới hạn số tác vụ chạy đồng thời; bài về concurrency sẽ xử lý phần đó.

## Áp dụng vào bài Code

Bài thực hành yêu cầu `activeSummaries(users)` chỉ lấy user có `active === true`, đổi tên thành chữ hoa và trả object `{ id, label }` mà không sửa đầu vào:

```js
export function activeSummaries(users) {
  return users
    .filter(user => user.active === true)
    .map(user => ({
      id: user.id,
      label: user.name.toUpperCase(),
    }));
}
```

Điều kiện `=== true` loại những giá trị chỉ *truthy* như `1` hoặc `'yes'`. `map` tạo object mới nên cả mảng lẫn object đầu vào đều không bị sửa. Bài còn lại yêu cầu tổng `amount` của đơn `paid`, kể cả khi mảng rỗng:

```js
export function totalPaid(orders) {
  return orders
    .filter(order => order.status === 'paid')
    .reduce((sum, order) => sum + order.amount, 0);
}
```

Hai hàm trên dành cho **hai file bài tập riêng**; khi tự thử trong cùng một file, bạn có thể giữ cả hai `export`. Hãy tự kiểm tra thêm `activeSummaries([])` trả `[]`, `totalPaid([])` trả `0`, và dữ liệu đầu vào vẫn nguyên vẹn sau khi gọi hàm.

## Chốt kiến thức – Ghi vào vở

- `filter` chọn phần tử, `map` biến đổi từng phần tử, `reduce` gộp thành một giá trị.
- Truyền giá trị khởi đầu cho `reduce`; với tổng số, `0` giúp mảng rỗng trả `0`.
- `map` và `filter` tạo mảng mới nhưng object bên trong vẫn có thể là tham chiếu cũ. Đổi trường bằng object mới `{ ...item, field: nextValue }`.
- `sort()` sửa mảng tại chỗ; `toSorted()` hoặc `[...items].sort()` giữ mảng gốc.
- Callback `async` trong `map` tạo mảng Promise; dùng `await Promise.all(...)` để lấy mảng kết quả.

**Đọc thêm:** [MDN: `Array.prototype.map()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/map), [MDN: `filter()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/filter), [MDN: `reduce()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/reduce), [MDN: `toSorted()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/toSorted).

