# Giữ ngữ cảnh của request

Khi hai người dùng A và B cùng gửi HTTP request tới server trong cùng một thời điểm, hai chuỗi `async/await` của họ chạy xen kẽ nhau trên cùng một tiến trình Node.js. Nếu bạn muốn mọi dòng log ở các hàm sâu bên trong (từ controller → service → repository) đều tự động in kèm `requestId` của đúng người dùng đó mà không phải truyền `requestId` làm tham số qua 10 tầng hàm, bạn sẽ làm thế nào?

Tuyệt đối **không** lưu `currentRequestId` vào biến toàn cục (hai request xen kẽ nhau sẽ ghi đè lên nhau ngay lập tức!). Công cụ sinh ra cho việc này trong Node.js là **`AsyncLocalStorage`** từ `node:async_hooks`.

## `AsyncLocalStorage`: Ngăn chứa riêng cho từng chuỗi bất đồng bộ

Hãy hình dung `AsyncLocalStorage` như một chiếc hộp gắn theo đúng chuỗi thực thi bắt đầu từ `storage.run(store, fn)`. Dù bên trong `fn` có `await`, `setTimeout`, hay gọi qua nhiều module khác nhau, lời gọi `storage.getStore()` luôn trả về đúng `store` của lượt chạy đó — hoàn toàn tách biệt với các request khác đang chạy song song.

```js
import { AsyncLocalStorage } from 'node:async_hooks';
import { setTimeout as delay } from 'node:timers/promises';

const requestContext = new AsyncLocalStorage();

async function writeAuditLog(action) {
  const store = requestContext.getStore();
  console.log(`[req:${store?.requestId ?? 'none'}] ${action}`);
}

async function handleRequest(requestId) {
  return requestContext.run({ requestId }, async () => {
    await delay(Math.random() * 20);
    await writeAuditLog('Đã lưu đơn hàng');
  });
}

await Promise.all([handleRequest('A-101'), handleRequest('B-202')]);
```

```output
[req:B-202] Đã lưu đơn hàng
[req:A-101] Đã lưu đơn hàng
```

Dù `B-202` và `A-101` chạy xen kẽ và xong lệch thứ tự, mỗi chuỗi `async/await` vẫn đọc chính xác `requestId` của riêng mình mà hàm `handleRequest` không cần truyền `requestId` vào `writeAuditLog`.

## Lưu ý khi sử dụng trong ứng dụng thực tế

- **Khởi tạo ở ranh giới ngoài cùng**: đặt `requestContext.run({ requestId, userId }, next)` tại middleware đầu vào của HTTP request (hoặc lúc bắt đầu một background job).
- **Luôn xử lý `undefined`**: nếu một hàm dùng chung được gọi từ script CLI hoặc unit test bên ngoài `run()`, `requestContext.getStore()` sẽ trả về `undefined` — luôn dùng optional chaining (`store?.requestId`).
- **Không dùng để giấu mọi thứ**: chỉ lưu metadata xuyên suốt như `requestId`, `traceId`, `logger`; dữ liệu nghiệp vụ chính của hàm vẫn nên truyền qua tham số rõ ràng để code dễ đọc và dễ test.

## Chốt kiến thức – Ghi vào vở

- `AsyncLocalStorage` (`node:async_hooks`) giữ ngữ cảnh tách biệt cho từng chuỗi `async/await` bắt đầu bằng `context.run(store, fn)`.
- Khởi tạo ngữ cảnh ở ranh giới request (middleware) và luôn kiểm tra trường hợp `getStore()` trả `undefined` khi gọi ngoài ngữ cảnh.
- Tránh dùng biến toàn cục cho dữ liệu theo từng request vì các tác vụ bất đồng bộ chạy xen kẽ sẽ ghi đè lẫn nhau.

**Đọc thêm:** [Node.js: Asynchronous context tracking](https://nodejs.org/api/async_context.html)
