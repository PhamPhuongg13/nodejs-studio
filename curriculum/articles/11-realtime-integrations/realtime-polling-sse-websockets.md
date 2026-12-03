# Chọn cách cập nhật theo thời gian thực

Khi xây dựng tính năng thông báo mới, bảng giá chứng khoán hay chat trực tuyến, bạn không muốn người dùng phải bấm F5 mới thấy dữ liệu mới. Trên Node.js có ba cách phổ biến để cập nhật dữ liệu theo thời gian thực: **Polling**, **SSE (Server-Sent Events)** và **WebSocket**.

## So sánh Polling, SSE và WebSocket

| Tiêu chí | Short / Long Polling | SSE (`text/event-stream`) | WebSocket (`ws://` / `wss://`) |
|---|---|---|---|
| Chiều giao tiếp | Client hỏi định kỳ | **Một chiều**: Server → Client | **Hai chiều** song song (full-duplex) |
| Giao thức nền | HTTP chuẩn | HTTP chuẩn (rất dễ qua proxy/firewall) | Nâng cấp từ HTTP sang kết nối WebSocket riêng |
| Tự kết nối lại | Tự gọi lại ở client | Trình duyệt `EventSource` **tự reconnect** | Phải tự viết logic reconnect + heartbeat |
| Khi nào nên chọn | Cập nhật chậm (vài chục giây/lần) | Thông báo, live feed, tiến trình AI/export | Chat hai chiều, game, bảng vẽ cộng tác |

Quy tắc chọn nhanh: **đừng mặc định chọn WebSocket** cho mọi bài toán realtime! Nếu chỉ cần server đẩy thông báo hoặc tiến độ xử lý xuống trình duyệt (một chiều), SSE đơn giản hơn, nhẹ hơn và chạy trên HTTP chuẩn rất ổn định. Chỉ nâng cấp lên WebSocket khi client thực sự cần gửi tin liên tục với độ trễ thấp.

## Chốt kiến thức – Ghi vào vở

- **Polling** đơn giản trên HTTP chuẩn nhưng tốn request và có độ trễ; **SSE** tối ưu cho đẩy sự kiện một chiều từ server; **WebSocket** dành cho giao tiếp hai chiều độ trễ thấp.
- Chỉ nâng cấp lên WebSocket khi thực sự cần luồng hai chiều liên tục.

**Đọc thêm:** [MDN: Server-sent events](https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server-sent_events) · [MDN: WebSocket API](https://developer.mozilla.org/en-US/docs/Web/API/WebSockets_API)
