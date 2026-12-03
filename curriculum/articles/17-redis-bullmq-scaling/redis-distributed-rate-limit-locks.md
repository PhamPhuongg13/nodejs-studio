# Giới hạn request trên nhiều server

Khi API của bạn chạy trên 4 container Node.js song song sau Load Balancer, một bộ đếm rate-limit hay một biến cờ khóa trong RAM của từng container là vô dụng — mỗi container chỉ nhìn thấy 1/4 số request! Để điều phối chính xác trên cả cụm server, trạng thái phải đặt tập trung trên **Redis**.

## Distributed Rate Limiter (Sliding Window / Token Bucket qua Lua)

Nếu chỉ dùng `INCR` rồi mới gọi `EXPIRE` thành 2 lệnh rời nhau, lỡ app sập đúng giữa 2 lệnh thì key sẽ tồn tại vĩnh viễn không bao giờ hết hạn! Trong Redis, hãy gộp logic kiểm tra + tăng bộ đếm + đặt TTL vào **một Lua script nguyên tử** (ví dụ dùng `ZSET` cho Sliding Window theo timestamp hoặc Token Bucket).

## Distributed Lock: TTL + `ownerToken` + Lua Compare-and-Delete

Khi nhiều worker cùng chạy cron job và bạn chỉ muốn **đúng 1 worker** được chạy tác vụ đó tại một thời điểm:
1. **Xin khóa nguyên tử kèm TTL**: `SET lock:billing <randomOwnerToken> NX PX 30000` (chỉ đặt nếu chưa tồn tại, tự hủy sau 30s phòng trường hợp worker đang giữ khóa bị crash).
2. **Nhả khóa an toàn**: tuyệt đối không gọi `DEL lock:billing` trực tiếp! Lỡ worker A chạy chậm quá 30s, khóa hết hạn và worker B đã lấy được khóa mới — nếu worker A gọi `DEL`, nó sẽ **xóa nhầm khóa của worker B**! Luôn dùng Lua script kiểm tra `if redis.call("get", KEYS[1]) == ARGV[1] then return redis.call("del", KEYS[1]) else return 0 end`.

## Chốt kiến thức – Ghi vào vở

- Rate Limiter trên cụm nhiều server phải dùng Redis tập trung (Sliding Window hoặc Token Bucket chạy nguyên tử qua Lua script).
- Distributed Lock luôn phải có TTL, `ownerToken` ngẫu nhiên và nhả khóa bằng Lua *compare-and-delete*.

**Đọc thêm:** [Redis: Distributed Locks](https://redis.io/docs/latest/develop/use/patterns/distributed-locks/) · [Redis: Rate Limiting](https://redis.io/glossary/rate-limiting/)
