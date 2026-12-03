# Làm việc với nhiều Promise: chọn đúng cách chờ

Dashboard cần hồ sơ, đơn hàng và cài đặt. Nếu mỗi API độc lập, chờ từng lượt sẽ cộng thời gian. Nếu gọi song song, khi một dịch vụ lỗi thì ta làm gì? Bài này phân biệt `Promise.all`, `Promise.allSettled`, `Promise.race` và `Promise.any` bằng các tình huống backend quen thuộc.

## Chạy việc độc lập cùng lúc

Lưu vào `dashboard.mjs` rồi chạy bằng Node.js:

```js
const getUser = () => new Promise(r =>
  setTimeout(() => r({ name: 'An' }), 30)
);
const getOrders = () => new Promise(r =>
  setTimeout(() => r(['DH-01']), 10)
);

const [user, orders] = await Promise.all([getUser(), getOrders()]);
console.log(user.name, orders);
// An [ 'DH-01' ]
```

Hai hàm được gọi khi tạo mảng đầu vào. `Promise.all` chờ cả hai hoàn thành. Dù đơn hàng xong trước, kết quả vẫn theo thứ tự input, nên `user` ở vị trí đầu.

Khi bước sau cần kết quả bước trước, hãy chờ tuần tự. Khi độc lập, khởi động cùng lúc:

```js
// Tuần tự
const user1 = await getUser();
const orders1 = await getOrders();

// Song song
const [user2, orders2] = await Promise.all([getUser(), getOrders()]);
```

## Khi mọi kết quả đều bắt buộc: Promise.all

Dùng `Promise.all` nếu thiếu bất kỳ kết quả nào cũng khiến thao tác tổng thể không thể tiếp tục, ví dụ trang cần cả hồ sơ lẫn cài đặt:

```js
async function loadDashboard(userId) {
  const [user, orders, settings] = await Promise.all([
    getUser(userId),
    getOrders(userId),
    getSettings(userId),
  ]);
  return { user, orders, settings };
}
```

Nếu một Promise reject, Promise tổng hợp reject. Đó là hành vi **fail-fast**. Nhưng các Promise còn lại không tự bị hủy; chúng có thể tiếp tục và tạo side effect. Muốn dừng I/O thật sự, API cần hỗ trợ tín hiệu như `AbortSignal`.

```js
const tasks = [
  Promise.resolve('hồ sơ'),
  Promise.reject(new Error('dịch vụ đơn hàng lỗi')),
  Promise.resolve('cài đặt'),
];
try {
  console.log(await Promise.all(tasks));
} catch (error) {
  console.log(error.message);
}
// dịch vụ đơn hàng lỗi
```

## Khi cần ghi nhận mọi kết quả: Promise.allSettled

Ví dụ gửi thông báo qua email, SMS và push: một kênh lỗi không nên làm mất thông tin hai kênh còn lại. `Promise.allSettled` chờ tất cả settle và trả trạng thái từng việc.

```js
const results = await Promise.allSettled([
  Promise.resolve('email đã gửi'),
  Promise.reject(new Error('SMS không khả dụng')),
  Promise.resolve('push đã gửi'),
]);

for (const result of results) {
  if (result.status === 'fulfilled') console.log('Thành công:', result.value);
  else console.log('Thất bại:', result.reason.message);
}
// Thành công: email đã gửi
// Thất bại: SMS không khả dụng
// Thành công: push đã gửi
```

Mỗi phần tử có `status`. Với `fulfilled`, đọc `value`; với `rejected`, đọc `reason`. Dùng cách này khi cần ghi log hoặc quyết định riêng cho từng tác vụ.

## Kết quả đầu tiên: race hay any?

- `Promise.race` nhận lần settle đầu tiên, dù thành công hay lỗi.
- `Promise.any` nhận lần **thành công** đầu tiên; bỏ qua lỗi cho đến khi có thành công. Nếu tất cả đều lỗi, nó reject bằng `AggregateError`.

```js
const nhanhHong = Promise.reject(new Error('A lỗi'));
const chamOk = new Promise(r => setTimeout(() => r('B thành công'), 30));

try {
  await Promise.race([nhanhHong, chamOk]);
} catch (error) {
  console.log('race:', error.message);
}
// race: A lỗi

console.log('any:', await Promise.any([nhanhHong, chamOk]));
// any: B thành công
```

`race` hữu ích khi cần kết quả settle sớm nhất; `any` hợp với nhiều nguồn dự phòng và chỉ cần một nguồn thành công. Cả hai đều không hủy Promise thua cuộc. Timeout dựng bằng `race` cũng không tự dừng tác vụ gốc. Dọn timer và dùng `AbortSignal` nếu API hỗ trợ hủy.

## Giới hạn số tác vụ

`ids.map(id => getUser(id))` kết hợp `Promise.all` dễ hiểu, nhưng với 10.000 ID có thể khởi động 10.000 request cùng lúc. Danh sách lớn cần giới hạn concurrency hoặc chia lô. Song song hóa giảm thời gian chờ; quá nhiều việc cùng lúc gây quá tải.

## Chốt kiến thức – Ghi vào vở

- `Promise.all` cần mọi kết quả; một lỗi làm kết quả tổng reject nhưng không tự hủy tác vụ khác.
- `Promise.allSettled` chờ tất cả, cho biết trạng thái từng tác vụ.
- `Promise.race` chọn lần settle đầu; `Promise.any` chọn lần thành công đầu.
- Kết quả giữ thứ tự input. Danh sách lớn cần giới hạn concurrency.

## Đọc thêm

- [MDN: Promise.all](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/all)
- [MDN: Promise.allSettled](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/allSettled)
- [MDN: Promise.race](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/race)
- [MDN: Promise.any](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/any)

