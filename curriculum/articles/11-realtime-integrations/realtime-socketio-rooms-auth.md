# Làm việc với Socket.IO

**Socket.IO** xây thêm nhiều tiện ích trên nền WebSocket (và fallback HTTP): tự động kết nối lại, phân phòng (**Rooms**), phát theo nhóm, và đồng bộ giữa nhiều server. Tuy nhiên, sự tiện lợi của `socket.join(room)` cũng rất dễ tạo lỗ hổng lộ dữ liệu nếu thiếu bước kiểm tra quyền.

## Xác thực ở `io.use()` và kiểm tra quyền trước `socket.join()`

```js
io.use(async (socket, next) => {
  const token = socket.handshake.auth?.token;
  const user = await verifyAppToken(token);
  if (!user) return next(new Error('Unauthorized'));
  socket.data.user = user;
  return next();
});

io.on('connection', (socket) => {
  socket.on('room:join', async (roomId) => {
    // BẮT BUỘC kiểm tra user có quyền vào roomId này không!
    const allowed = await roomRepo.isMember(roomId, socket.data.user.id);
    if (!allowed) return;
    await socket.join(`room:${roomId}`);
  });
});
```

## Mở rộng nhiều Server với Redis Adapter

Khi chạy 2 instance Node.js phía sau Load Balancer, User A nối vào Server 1 còn User B nối vào Server 2. Nếu Server 1 gọi `io.to('room:10').emit(...)`, mặc định Server 2 sẽ **không biết** để gửi cho User B! Khi chạy nhiều instance, bạn cần gắn **Redis Adapter** (`@socket.io/redis-adapter`) để các server chuyển tiếp sự kiện cho nhau qua Redis Pub/Sub. Và với các tin nhắn quan trọng (chat, thông báo đơn hàng), luôn **lưu vào database** chứ không chỉ bắn qua socket, để client tải lại được nếu lỡ rớt mạng đúng lúc gửi.

## Chốt kiến thức – Ghi vào vở

- Xác thực người dùng ở `io.use()` và luôn kiểm tra quyền sở hữu tài nguyên trước khi gọi `socket.join(...)`.
- Dùng Redis Adapter khi chạy nhiều instance Node.js, và luôn lưu sự kiện quan trọng vào DB để không mất tin khi rớt mạng.

**Đọc thêm:** [Socket.IO: Rooms](https://socket.io/docs/v4/rooms/) · [Socket.IO: Middlewares](https://socket.io/docs/v4/middlewares/) · [Socket.IO: Redis Adapter](https://socket.io/docs/v4/redis-adapter/)
