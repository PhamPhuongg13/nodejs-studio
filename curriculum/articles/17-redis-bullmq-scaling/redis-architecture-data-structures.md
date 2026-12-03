# Redis lưu dữ liệu như thế nào?

Khi một ứng dụng Node.js chạy trên nhiều container song song, bạn không thể dùng `Map` trong RAM của từng container để chia sẻ cache, đếm rate-limit hay quản lý hàng đợi công việc. **Redis** là kho lưu trữ dữ liệu trong RAM tốc độ cực cao (tính bằng sub-millisecond) dùng chung cho toàn bộ cụm server.

## Năm cấu trúc dữ liệu cốt lõi trong Redis

- **String (`SET`, `GET`, `INCR`, `SET ... EX 60 NX`)**: lưu giá trị đơn, bộ đếm nguyên tử hoặc khóa phân tán (chỉ đặt nếu chưa tồn tại).
- **Hash (`HSET`, `HGETALL`)**: lưu object nhiều trường (như giỏ hàng, hồ sơ ngắn) và cập nhật từng field mà không phải parse lại cả chuỗi JSON.
- **List (`LPUSH` / `RPOP`)**: danh sách tuần tự đơn giản (nhưng với job queue production, hãy dùng Streams hoặc BullMQ).
- **Set (`SADD`, `SISMEMBER`)**: tập hợp không trùng lặp (ví dụ danh sách user đang online hoặc token đã thu hồi).
- **Sorted Set / ZSET (`ZADD`, `ZRANGEBYSCORE`)**: tập hợp có điểm số sắp xếp sẵn — rất mạnh cho bảng xếp hạng realtime và **Sliding Window Rate Limiter** theo timestamp!

## Cảnh báo sống còn: Chọn đúng `maxmemory-policy`

| Vai trò của Redis | Chính sách `maxmemory-policy` | Lý do |
|---|---|---|
| **Làm Cache** | `allkeys-lru` | Tự động đuổi các key ít dùng nhất khi RAM đầy để giữ app chạy |
| **Làm Queue (BullMQ) / Lock / Rate-Limit** | **`noeviction`** (bắt buộc!) | Nếu để `allkeys-lru`, Redis sẽ âm thầm **xóa mất job hoặc lock** khi thiếu RAM! |

## Chốt kiến thức – Ghi vào vở

- Chọn đúng cấu trúc dữ liệu Redis (`String`, `Hash`, `List`, `Set`, `ZSET`) theo bài toán để đạt tốc độ tối đa.
- Tách biệt chính sách bộ nhớ: `allkeys-lru` cho Redis Cache, và bắt buộc **`noeviction`** cho Redis dùng làm BullMQ Queue hay Lock.

**Đọc thêm:** [Redis: Data Types Overview](https://redis.io/docs/latest/develop/data-types/) · [Redis: Connect with Node.js](https://redis.io/docs/latest/develop/connect/clients/nodejs/)
