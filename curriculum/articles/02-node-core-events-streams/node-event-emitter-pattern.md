# Lắng nghe sự kiện với EventEmitter

Trong trình duyệt, bạn quen với `button.addEventListener('click', ...)`: khi người dùng bấm nút, hàm lắng nghe được gọi. Ở phía Node.js không có nút bấm hay DOM, nhưng hàng loạt thứ hoạt động theo đúng nhịp "có sự kiện thì báo": một kết nối mạng mới mở, một khúc dữ liệu vừa đọc xong từ file, hoặc một tiến trình vừa kết thúc.

Đằng sau gần như toàn bộ cơ chế đó trong Node.js là lớp **`EventEmitter`** từ module `node:events`.

## Đăng ký và phát sự kiện: `on`, `once`, `emit`

Một đối tượng `EventEmitter` đóng vai trò như bảng thông báo trung tâm: một bên gọi `emit(eventName, data)` để phát tín hiệu, các bên quan tâm gọi `on(eventName, listener)` để đăng ký nhận.

```js
import { EventEmitter } from 'node:events';

const bus = new EventEmitter();

bus.on('order:created', (order) => {
  console.log('Gửi email cho đơn:', order.id);
});

bus.once('server:ready', () => {
  console.log('Server khởi động xong (chỉ báo 1 lần)');
});

bus.emit('server:ready');
bus.emit('server:ready'); // Không chạy listener once nữa
bus.emit('order:created', { id: 'ORD-101' });
```

```output
Server khởi động xong (chỉ báo 1 lần)
Gửi email cho đơn: ORD-101
```

Một chi tiết rất quan trọng nhưng hay bị hiểu nhầm: **`emit()` gọi các listener một cách đồng bộ** theo đúng thứ tự chúng được đăng ký. Nó không tự đẩy sang Event Loop hay chạy song song. Nếu một listener chạy vòng lặp nặng, lệnh ngay sau `bus.emit(...)` sẽ phải đợi.

Để gỡ bỏ listener khi không cần nữa, dùng `off(eventName, listener)` (hoặc `removeListener`). Chú ý bạn **phải truyền đúng tham chiếu hàm** đã dùng lúc `on()`, nếu truyền một arrow function mới `() => {}` thì Node sẽ không tìm thấy để gỡ.

## Quy tắc sống còn với sự kiện `'error'`

`EventEmitter` có một sự kiện đặc biệt mang tên `'error'`. Nếu bạn gọi `emitter.emit('error', new Error(...))` mà **chưa có bất kỳ listener nào lắng nghe `'error'`**, Node.js sẽ ném lỗi ra ngoài và làm **sập toàn bộ tiến trình**.

```js
import { EventEmitter } from 'node:events';

const worker = new EventEmitter();

worker.on('error', (err) => {
  console.error('Đã bắt lỗi an toàn:', err.message);
});

worker.emit('error', new Error('Mất kết nối tạm thời'));
console.log('Chương trình vẫn chạy tiếp bình thường');
```

```output
Đã bắt lỗi an toàn: Mất kết nối tạm thời
Chương trình vẫn chạy tiếp bình thường
```

Vì hầu hết Stream và HTTP server trong Node đều kế thừa từ `EventEmitter`, luôn gắn listener `'error'` (hoặc dùng `pipeline()` / `try-catch` phù hợp) để tránh sập ứng dụng ngoài ý muốn.

## Cẩn thận rò rỉ bộ nhớ (Memory Leak) từ listener

Mỗi listener là một hàm — và như bạn đã học ở bài Closure, hàm sẽ giữ tham chiếu tới các biến xung quanh nó. Nếu bạn đăng ký `emitter.on(...)` bên trong một request handler chạy lặp đi lặp lại mà quên `off(...)` hoặc dùng `once(...)`, danh sách listener sẽ phình to mãi không được thu dọn.

Khi một sự kiện có hơn 10 listener mặc định, Node.js sẽ in cảnh báo `MaxListenersExceededWarning`. Đừng vội tắt cảnh báo bằng cách tăng `setMaxListeners(1000)` — cảnh báo đó là dấu hiệu nhắc bạn kiểm tra xem mình có đang quên gỡ listener hay không.

## Chốt kiến thức – Ghi vào vở

- `on` lắng nghe nhiều lần, `once` tự gỡ sau lần đầu, `off` gỡ thủ công (cần đúng tham chiếu hàm ban đầu).
- `emit()` gọi các listener **đồng bộ** theo thứ tự đăng ký.
- Sự kiện `'error'` không có listener sẽ làm crash tiến trình Node — luôn có handler `'error'`.
- Quên gỡ listener trong vòng lặp hoặc per-request gây rò rỉ bộ nhớ; `MaxListenersExceededWarning` là tín hiệu cần sửa gốc chứ không chỉ tăng giới hạn.

## Đọc thêm

- [Node.js: Events](https://nodejs.org/api/events.html)
