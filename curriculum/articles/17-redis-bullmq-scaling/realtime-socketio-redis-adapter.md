# Mở rộng Socket.IO với Redis

Khi bạn chạy 1 server Socket.IO, mọi người dùng đều kết nối vào cùng một tiến trình Node.js nên `io.to('room-1').emit(...)` gửi tới tất cả mọi người trong phòng. Nhưng khi bạn tăng lên 3 instance Node.js sau Load Balancer để chịu tải lớn hơn, User A đang nối vào Instance 1 còn User B đang nối vào Instance 2 — lệnh `emit` trên Instance 1 sẽ không tự động chạm tới User B!

## `@socket.io/redis-adapter` và Sticky Sessions

- **Redis Adapter**: gắn `@socket.io/redis-adapter` dùng cặp `pubClient` và `subClient = pubClient.duplicate()` vào mỗi instance Socket.IO. Khi Instance 1 phát tin nhắn vào `'room-1'`, Redis Adapter chuyển tiếp qua Redis Pub/Sub tới Instance 2 và 3 để giao cho đúng các socket đang giữ phòng đó.
- **Sticky Sessions (Session Affinity)**: khi trình duyệt kết nối Socket.IO bằng bước bắt tay HTTP long-polling trước khi nâng cấp lên WebSocket, nhiều request liên tiếp phải đi vào **cùng một instance** trong lúc bắt tay; nếu Load Balancer chia lung tung sang instance khác sẽ gặp lỗi `400 Session ID unknown`. Hãy bật Sticky Sessions trên Load Balancer (ví dụ theo cookie) nếu vẫn bật long-polling fallback.

## Chốt kiến thức – Ghi vào vở

- Dùng `@socket.io/redis-adapter` (`pubClient` + `subClient = pubClient.duplicate()`) để broadcast xuyên suốt nhiều Node.js instances.
- Bật Sticky Sessions trên Load Balancer nếu hỗ trợ HTTP long-polling handshake.

**Đọc thêm:** [Socket.IO: Redis Adapter](https://socket.io/docs/v4/redis-adapter/) · [Socket.IO: Using Multiple Nodes](https://socket.io/docs/v4/using-multiple-nodes/)
