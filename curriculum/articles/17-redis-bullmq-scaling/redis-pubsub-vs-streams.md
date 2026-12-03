# Pub/Sub và Redis Streams

Redis có hai cơ chế truyền thông điệp rất hay bị dùng nhầm chỗ cho nhau: **Pub/Sub** và **Redis Streams**. Chọn nhầm công cụ có thể khiến hệ thống mất sạch đơn hàng hoặc sự kiện quan trọng khi worker khởi động lại!

## So sánh Redis Pub/Sub và Redis Streams

| Tiêu chí | Redis Pub/Sub (`PUBLISH` / `SUBSCRIBE`) | Redis Streams (`XADD` / `XREADGROUP`) |
|---|---|---|
| Lưu trữ tin nhắn | **Không lưu** (*fire-and-forget*) | **Append-only log** — lưu bền vững tới khi xóa/trim |
| Khi worker tắt hoặc rớt mạng | **Mất vĩnh viễn** tin nhắn phát trong lúc tắt | Tin nhắn vẫn nằm trong stream chờ xử lý lại |
| Chia tải nhiều Worker | Mọi subscriber đều nhận bản sao giống nhau | **Consumer Groups** chia đều việc + theo dõi **PEL** + **`XACK`** |
| Phù hợp cho | Tín hiệu tức thời (broadcast Socket.IO, invalidation nhẹ) | Xử lý sự kiện nghiệp vụ bền bỉ (gửi email, tạo hóa đơn, audit) |

Trong Redis Streams, khi một worker nhận tin nhắn qua `XREADGROUP`, tin nhắn đó vào danh sách đang xử lý (**PEL** — *Pending Entries List*). Chỉ khi worker xử lý xong và gọi **`XACK`**, Redis mới đánh dấu hoàn tất; nếu worker sập giữa chừng, worker khác có thể nhận lại tin nhắn đó để xử lý tiếp.

## Chốt kiến thức – Ghi vào vở

- **Redis Pub/Sub**: phát tức thời, không lưu trữ — chỉ dùng cho tín hiệu realtime thoáng qua (*transient*).
- **Redis Streams**: append-only log kèm Consumer Groups, PEL và `XACK` — dùng cho xử lý thông điệp bền bỉ, không được phép mất.

**Đọc thêm:** [Redis: Streams Tutorial](https://redis.io/docs/latest/develop/data-types/streams/) · [Redis: Pub/Sub](https://redis.io/docs/latest/develop/interact/pubsub/)
