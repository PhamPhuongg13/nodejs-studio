# Map, Set và bộ nhớ tra cứu

Bạn có 10.000 đơn hàng trong bộ nhớ. Mỗi lần cần tìm một đơn theo `id`, `orders.find(order => order.id === id)` lại đi từ đầu mảng cho đến khi gặp nó. Nếu cùng một tập dữ liệu phải được tra cứu nhiều lần, hãy lập chỉ mục một lần rồi lấy theo khóa:

```js
const orders = [
  { id: 101, total: 120 },
  { id: 102, total: 250 },
  { id: 103, total: 80 },
];

const ordersById = new Map(orders.map(order => [order.id, order]));
console.log(ordersById.get(102)); // { id: 102, total: 250 }
```

`map` của bài trước biến mỗi đơn thành cặp `[id, order]`. `new Map(...)` nhận các cặp đó để tạo bảng tra cứu. Việc lập bảng vẫn phải đi qua danh sách, nhưng các lần tìm sau thường nhanh hơn quét mảng từ đầu. Vì thế `Map` hữu ích khi bạn **tra cứu lặp lại** trên cùng tập dữ liệu; nếu chỉ tìm đúng một lần trong mảng nhỏ, `find` có thể đơn giản hơn.

## `Map`: khóa dẫn tới giá trị

`Map` có các thao tác dễ đọc: `set` để ghi, `get` để lấy, `has` để kiểm tra, `delete` để xóa và `size` để đếm.

```js
const usersById = new Map();
usersById.set(1, { name: 'An' });
usersById.set(2, { name: 'Bình' });

console.log(usersById.get(2)); // { name: 'Bình' }
console.log(usersById.has(3)); // false
console.log(usersById.size);   // 2
```

Khóa trong `Map` giữ đúng kiểu. Số `1` và chuỗi `'1'` là hai khóa khác nhau:

```js
const labels = new Map();
labels.set(1, 'number');
labels.set('1', 'string');
console.log(labels.size);   // 2
console.log(labels.get(1)); // number
```

Khóa còn có thể là object. Khi đó danh tính của object quyết định khóa, không phải nội dung nhìn thấy. `Map` duy trì thứ tự chèn khi bạn duyệt nó. So với object thông thường, `Map` phù hợp hơn khi đây thật sự là một tập mục khóa–giá trị có thể thêm, xóa, duyệt; object vẫn phù hợp cho bản ghi có các field cố định như `{ id, name }`.

`get` trả `undefined` nếu không có khóa. Nhưng bạn cũng có thể cố ý lưu giá trị `undefined`:

```js
const values = new Map();
values.set('optional', undefined);

console.log(values.get('optional')); // undefined
console.log(values.get('missing'));  // undefined
console.log(values.has('optional')); // true
console.log(values.has('missing'));  // false
```

Khi cần phân biệt “không tồn tại” với “tồn tại nhưng có giá trị `undefined`”, dùng `has`.

## `Set`: chỉ giữ giá trị xuất hiện một lần

Giả sử nhiều nguồn gửi về các ID `[3, 1, 3, 2, 1]`. `Set` giữ mỗi giá trị một lần, theo thứ tự xuất hiện đầu tiên:

```js
const ids = [3, 1, 3, 2, 1];
const uniqueIds = [...new Set(ids)];
console.log(uniqueIds); // [ 3, 1, 2 ]

const allowedIds = new Set(uniqueIds);
console.log(allowedIds.has(2)); // true
console.log(allowedIds.has(9)); // false
```

`new Set(ids)` tạo tập giá trị; spread `[...]` biến tập đó trở lại thành mảng. `has` hữu ích khi bạn cần kiểm tra một giá trị thuộc tập nhiều lần.

Với object, “giống nội dung” chưa chắc là “cùng giá trị”:

```js
const first = { id: 1 };
const second = { id: 1 };

console.log(new Set([first, second]).size); // 2
console.log(first === second);               // false
```

Hai object được tạo riêng có hai tham chiếu khác nhau. Nếu yêu cầu là loại user trùng **theo `id`**, hãy dùng chính `id` làm khóa hoặc giá trị so sánh:

```js
const users = [{ id: 1, name: 'An' }, { id: 1, name: 'An mới' }];
const ids = [...new Set(users.map(user => user.id))];
console.log(ids); // [ 1 ]

const lastUserById = new Map(users.map(user => [user.id, user]));
console.log(lastUserById.get(1).name); // An mới
```

`Set` trên `id` cho danh sách ID duy nhất. `Map` theo `id` còn giữ được cả user; nếu ID trùng, lần `set` sau thay giá trị trước. Trong ví dụ, user “An mới” thắng.

## `WeakMap`: metadata đi theo vòng đời object

Đôi khi bạn muốn lưu thông tin phụ cho một object mà không thêm field vào chính object đó. Ví dụ, một request đã được kiểm tra quyền hay chưa:

```js
const requestState = new WeakMap();
const request = { url: '/api/users' };

requestState.set(request, { authorized: true });
console.log(requestState.get(request)); // { authorized: true }
console.log(requestState.has({ url: '/api/users' })); // false
```

`get` phải dùng **đúng object `request`** đã được đưa vào `set`. Object literal ở dòng cuối có cùng `url` nhưng là object mới, nên `has` trả `false`.

Khác biệt về bộ nhớ là lý do chọn `WeakMap`: một `Map` thông thường giữ tham chiếu tới khóa và giá trị; miễn entry còn trong `Map`, object dùng làm khóa vẫn có thể bị giữ trong bộ nhớ. `WeakMap` không giữ khóa sống chỉ vì khóa nằm trong nó. Khi không còn tham chiếu mạnh nào khác tới object khóa, garbage collector **có thể** thu hồi object và entry tương ứng. Ta không dự đoán được thời điểm thu hồi.

Vì sự tồn tại của entry phụ thuộc vào garbage collection, `WeakMap` không có `size` hay cách duyệt tất cả key. Bạn chỉ dùng `set`, `get`, `has`, `delete` với một key cụ thể. Hãy dùng nó cho metadata gắn với vòng đời object, không dùng khi cần liệt kê toàn bộ dữ liệu.

Điều này không biến `WeakMap` thành cache tổng quát. Nếu khóa là ID dạng số hoặc chuỗi, bạn cần `Map`; cache bằng `Map` phải có cơ chế xóa, giới hạn số mục hoặc thời gian hết hạn. Nếu cứ thêm dữ liệu cho mọi request mà không dọn, bộ nhớ sẽ tăng.

## Áp dụng vào bài Code

Bài `indexById(users)` cần trả một `Map` từ ID đến user. ID trùng thì user xuất hiện sau thắng, và mảng đầu vào không bị sửa:

```js
export function indexById(users) {
  return new Map(users.map(user => [user.id, user]));
}
```

Ở đây `map` tạo mảng cặp khóa–giá trị, còn `Map` xây chỉ mục. Hàm không sửa mảng đầu vào, nhưng các **user object vẫn là cùng tham chiếu**. Nếu sau đó gọi `index.get(id).name = ...`, object đầu vào cũng đổi; yêu cầu bài Code chỉ đòi hỏi không sửa mảng khi lập chỉ mục.

Bài `uniqueIds(ids)` trả các ID duy nhất theo thứ tự gặp đầu tiên:

```js
export function uniqueIds(ids) {
  return [...new Set(ids)];
}
```

Hai đoạn `export` có thể đặt trong cùng một file để tự thử. Chẳng hạn `uniqueIds([2, 1, 2])` phải ra `[2, 1]`; `indexById([{ id: 1, name: 'A' }, { id: 1, name: 'B' }]).get(1).name` phải là `'B'`.

## Chốt kiến thức – Ghi vào vở

- `Map` lưu cặp khóa–giá trị, cho phép khóa ở nhiều kiểu và giữ thứ tự chèn. Dùng `has(key)` để kiểm tra sự tồn tại của khóa.
- `Set` giữ các giá trị duy nhất theo thứ tự xuất hiện đầu tiên. Hai object cùng nội dung nhưng khác tham chiếu vẫn là hai phần tử.
- Muốn loại object trùng theo một field, dùng field đó làm khóa trong `Map` hoặc giá trị trong `Set`.
- `WeakMap` lưu metadata theo object mà không giữ object khóa sống chỉ vì entry đó; nó không có `size` hoặc iteration.
- Cache bằng `Map` cần giới hạn hoặc xóa dữ liệu hết hạn để tránh tích lũy bộ nhớ.

**Đọc thêm:** [MDN: `Map`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map), [MDN: `Set`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Set), [MDN: `WeakMap`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/WeakMap).

