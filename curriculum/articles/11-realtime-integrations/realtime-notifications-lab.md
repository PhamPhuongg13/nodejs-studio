# Thực hành: Luồng thông báo

Bài lab tổng kết Module 11 giải quyết một bài toán thực tế rất hay gặp: xây dựng hệ thống thông báo realtime bằng **Database + SSE** sao cho **không bao giờ mất thông báo** ngay cả khi người dùng mất mạng 10 giây rồi kết nối lại.

## Database là Source of Truth, SSE chỉ là kênh đẩy tức thời

Sai lầm phổ biến nhất khi làm thông báo realtime là chỉ đẩy sự kiện qua SSE/WebSocket mà không lưu vào database trước. Nếu đúng lúc đó người dùng đang đi vào thang máy mất sóng, thông báo đó mất vĩnh viễn!

Kiến trúc bền vững hoạt động theo 3 bước:
1. **Ghi vào Database trước**: lưu thông báo vào bảng `notifications(id, user_id, message, read_at)` với `id` tăng dần (hoặc cursor) và tạo index `(user_id, id)`.
2. **Đẩy sự kiện qua SSE**: sau khi `INSERT` thành công, phát thông báo mới kèm `id: <notification.id>` tới các kết nối SSE đang mở của đúng `user_id` đó.
3. **Replay khi kết nối lại (`Last-Event-ID`)**: khi trình duyệt tự động reconnect qua `EventSource`, nó tự gửi header `Last-Event-ID`. Server chỉ việc truy vấn các thông báo bị lỡ bằng câu SQL cực nhanh nhờ index:

```sql
SELECT id, message, read_at
FROM notifications
WHERE user_id = ? AND id > ?
ORDER BY id ASC;
```

Và đừng quên bảo mật ở mức đối tượng (BOLA): cả API đọc danh sách, luồng SSE lẫn API đánh dấu đã đọc (`markAsRead`) đều **bắt buộc** lọc kèm `WHERE id = ? AND user_id = ?` theo đúng người dùng đã đăng nhập!

## Chốt kiến thức – Ghi vào vở

- Database là nguồn chân lý (*source of truth*): luôn lưu thông báo vào DB trước rồi mới đẩy sự kiện qua SSE/WebSocket.
- Dùng cursor (`id > lastEventId`) kết hợp index `(user_id, id)` để phát lại chính xác các thông báo bị lỡ khi client reconnect.
- Mọi truy vấn đọc và đánh dấu đã đọc (`markAsRead`) đều phải ràng buộc `user_id` của người dùng đã xác thực.

**Đọc thêm:** [MDN: Server-sent events](https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server-sent_events) · [OWASP: BOLA](https://owasp.org/API-Security/editions/2023/en/0xa1-broken-object-level-authorization/)
