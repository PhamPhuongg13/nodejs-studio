# Đặt thời hạn và hủy tác vụ

Một lời gọi `fetch()` sang API đối tác không có timeout có thể treo hàng phút nếu server bên kia bị kẹt. Khi hàng trăm request cùng treo như vậy, server của bạn sẽ cạn kiệt kết nối và sập theo.

Node.js hiện đại giải quyết bài toán này chuẩn xác bằng **`AbortController`** và **`AbortSignal`** — thay vì những mẹo cũ như `Promise.race` chỉ bỏ mặc request chạy ngầm.

## Tại sao `Promise.race` không đủ?

Nhiều người hay tạo timeout bằng `Promise.race([fetch(url), timeoutPromise(3000)])`. Cách này làm hàm trả về lỗi sau 3 giây thật, nhưng **`fetch(url)` ở phía sau không hề bị hủy** — nó vẫn tiếp tục giữ socket mạng và tiêu tốn tài nguyên cho đến khi server kia trả lời.

Thay vào đó, hãy truyền trực tiếp `signal` vào các API hỗ trợ hủy (`fetch`, `fs/promises`, `timers/promises`, `http.request`):

```js
try {
  const response = await fetch('https://api.example.com/orders', {
    signal: AbortSignal.timeout(3000),
  });
  console.log('Status:', response.status);
} catch (error) {
  if (error.name === 'TimeoutError') {
    console.error('Quá thời hạn 3 giây, kết nối đã được hủy!');
  } else {
    throw error;
  }
}
```

`AbortSignal.timeout(3000)` tự động tạo một signal kích hoạt hủy sau 3.000 ms (và ném `TimeoutError`) mà bạn không cần tự tạo `setTimeout` hay nhớ `clearTimeout`.

## Gộp nhiều tín hiệu hủy với `AbortSignal.any`

Trong server thực tế, một thao tác có thể cần dừng vì **hai lý do**: hoặc quá thời hạn (timeout 3 giây), hoặc người dùng vừa đóng trình duyệt/ngắt kết nối (`callerSignal`).

Node.js hỗ trợ gộp nhiều signal lại bằng `AbortSignal.any([...])`:

```js
export async function fetchWithDeadline(url, callerSignal, timeoutMs = 3000) {
  const combinedSignal = callerSignal
    ? AbortSignal.any([callerSignal, AbortSignal.timeout(timeoutMs)])
    : AbortSignal.timeout(timeoutMs);

  const response = await fetch(url, { signal: combinedSignal });
  return response.json();
}
```

Signal nào kích hoạt trước (người dùng hủy hoặc hết giờ), `combinedSignal` lập tức chuyển sang trạng thái aborted và hủy ngay I/O đang chạy.

## Chốt kiến thức – Ghi vào vở

- Dùng `AbortSignal.timeout(ms)` để đặt giới hạn thời gian cho mọi I/O ra bên ngoài thay vì tự quản lý timer.
- Dùng `AbortSignal.any([callerSignal, AbortSignal.timeout(ms)])` để gộp tín hiệu hủy từ người gọi và timeout.
- Luôn truyền `signal` vào API hỗ trợ hủy (`fetch`, `timers/promises`) thay vì dùng `Promise.race` để tránh rò rỉ tài nguyên chạy ngầm.

**Đọc thêm:** [MDN: AbortSignal.timeout()](https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal/timeout_static) · [Node.js: AbortSignal](https://nodejs.org/api/globals.html#class-abortsignal)
