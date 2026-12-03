# Gửi sự kiện từ server với SSE

**Server-Sent Events (SSE)** biến một HTTP response bình thường thành một đường ống mở dài hạn để server đẩy từng sự kiện xuống trình duyệt bất cứ lúc nào có dữ liệu mới. Không cần thư viện nặng nề — bạn có thể viết SSE ngay trên Express 5 chỉ với vài dòng!

## Định dạng chuẩn của SSE và quản lý kết nối trên Express 5

Một response SSE bắt buộc có header `Content-Type: text/event-stream; charset=utf-8`, và mỗi sự kiện kết thúc bằng **hai dấu xuống dòng (`\n\n`)**:

```js
app.get('/events', (req, res) => {
  res.writeHead(200, {
    'Content-Type': 'text/event-stream; charset=utf-8',
    'Cache-Control': 'no-cache',
    Connection: 'keep-alive',
  });

  const sendEvent = (event, data) => {
    const line = `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
    // Nếu buffer đầy (false), tạm chờ 'drain' trước khi đẩy tiếp (backpressure)
    if (!res.write(line)) {
      res.once('drain', () => {});
    }
  };

  // Gửi ping giữ kết nối mỗi 25s để proxy không tự đóng vì tưởng idle
  const heartbeat = setInterval(() => res.write(': ping\n\n'), 25000);

  sendEvent('connected', { ok: true });

  // BẮT BUỘC dọn timer và listener khi client đóng tab!
  req.on('close', () => {
    clearInterval(heartbeat);
  });
});
```

Luôn encode JSON trên **một dòng** sau `data: ` (vì `JSON.stringify` mặc định không có xuống dòng thô), và luôn dọn sạch `setInterval` / subscription trong `req.on('close')` để không rò rỉ bộ nhớ khi người dùng đóng trình duyệt.

## Chốt kiến thức – Ghi vào vở

- SSE dùng `Content-Type: text/event-stream`, kết thúc mỗi event bằng `\n\n` và encode JSON trên 1 dòng `data:`.
- Luôn gửi heartbeat `: ping\n\n` định kỳ, tôn trọng backpressure khi `res.write()` trả `false`, và dọn timer/listener trong `req.on('close')`.

**Đọc thêm:** [MDN: Using server-sent events](https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server-sent_events) · [Node.js: `response.write`](https://nodejs.org/api/http.html#responsewritechunk-encoding-callback)
