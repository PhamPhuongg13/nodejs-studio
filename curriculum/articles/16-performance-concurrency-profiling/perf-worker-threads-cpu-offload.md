# Chuyển việc nặng sang worker thread

Đọc file hay gọi SQL đã có libuv xử lý bất đồng bộ, không chặn main thread. Nhưng nếu API của bạn cần tính toán thuần CPU nặng — như xử lý ảnh, băm mật khẩu hàng loạt, nén dữ liệu lớn hay chạy thuật toán phức tạp — thì `async/await` không giúp được gì: code JS đó vẫn chạy trên main thread và làm đứng toàn bộ các request khác!

**`node:worker_threads`** cho phép bạn mở thêm các luồng JavaScript chạy song song trên nhiều nhân CPU khác nhau, giữ cho Event Loop chính luôn nhẹ nhàng tiếp nhận HTTP request.

## Tái sử dụng Worker Pool thay vì tạo mới mỗi Request

Mỗi lần gọi `new Worker(...)` tốn chi phí khởi tạo một V8 isolate mới (~10–50 ms và vài chục MB RAM). Nếu tạo một Worker mới cho mỗi HTTP request, server sẽ nhanh chóng hết RAM!

Cách làm chuẩn ở production:
1. Tạo sẵn một **Worker Pool** với số lượng worker vừa phải dựa theo `os.availableParallelism()` (tôn trọng giới hạn CPU của container).
2. Giao tiếp với Worker qua `postMessage` và luôn đặt **timeout** (ví dụ `AbortSignal.timeout`) để một tác vụ tính toán bị kẹt không chiếm dụng worker mãi mãi.
3. Giữ nguyên mọi thao tác mạng/database (I/O-bound) trên Event Loop chính — chỉ đẩy phần tính toán thuần CPU (CPU-bound) sang Worker!

## Chốt kiến thức – Ghi vào vở

- Dùng `node:worker_threads` cho tác vụ **CPU-bound** nặng; giữ các tác vụ **I/O-bound** trên Event Loop chính.
- Luôn tái sử dụng Worker Pool (kích thước theo `os.availableParallelism()`) kèm timeout thay vì tạo `new Worker()` cho mỗi request.

**Đọc thêm:** [Node.js: Worker Threads](https://nodejs.org/api/worker_threads.html) · [Node.js: Don't Block the Event Loop](https://nodejs.org/en/learn/asynchronous-work/dont-block-the-event-loop)
