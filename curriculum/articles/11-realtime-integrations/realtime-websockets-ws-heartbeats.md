# Kết nối WebSocket

Khi dùng thư viện **`ws`** trên Node.js, kết nối WebSocket bắt đầu bằng một HTTP request có header `Upgrade: websocket`. Ngay tại khoảnh khắc bắt tay đó, bạn phải kiểm tra bảo mật kỹ lưỡng y như với một API route bình thường.

## Xác thực ngay lúc Upgrade và giới hạn `maxPayload`

1. **Xác thực trước khi nâng cấp kết nối**: kiểm tra session/JWT và `Origin` ngay ở bước `httpServer.on('upgrade', ...)` hoặc `verifyClient`. Tuyệt đối không cho kết nối mở rồi mới tin `userId` do client tự gửi trong tin nhắn JSON!
2. **Đặt `maxPayload`** (ví dụ `64 * 1024` bytes) khi tạo `new WebSocketServer({ maxPayload: 65536 })` để chặn client gửi một khung tin 500 MB làm tràn RAM.

## Phát hiện kết nối chết (Zombie) bằng Heartbeat `ping` / `pong`

Khi điện thoại mất sóng hoặc người dùng rút dây mạng, TCP đôi khi không kịp báo đóng kết nối cho server. Để dọn sạch các kết nối xác sống (*zombie connections*), server định kỳ gửi `ws.ping()` và kiểm tra cờ `isAlive`:

```js
wss.on('connection', (ws) => {
  ws.isAlive = true;
  ws.on('pong', () => {
    ws.isAlive = true;
  });
});

const interval = setInterval(() => {
  for (const ws of wss.clients) {
    if (!ws.isAlive) {
      ws.terminate(); // Đóng cưỡng bức kết nối không phản hồi
      continue;
    }
    ws.isAlive = false;
    ws.ping();
  }
}, 30000);
```

Trước khi `ws.send(data)` cho một client, có thể kiểm tra `ws.bufferedAmount` để phát hiện client mạng quá chậm đang nghẽn hàng đợi gửi, tránh làm phình bộ nhớ server.

## Chốt kiến thức – Ghi vào vở

- Xác thực user, kiểm tra `Origin` và đặt `maxPayload` ngay lúc HTTP Upgrade; không tin `userId` tự khai trong payload tin nhắn.
- Dùng heartbeat `ping`/`pong` (`isAlive`) để `terminate()` kết nối zombie và theo dõi `bufferedAmount` trước khi gửi dữ liệu lớn.

**Đọc thêm:** [ws: How to detect and close broken connections](https://github.com/websockets/ws#how-to-detect-and-close-broken-connections) · [MDN: WebSocket API](https://developer.mozilla.org/en-US/docs/Web/API/WebSockets_API)
