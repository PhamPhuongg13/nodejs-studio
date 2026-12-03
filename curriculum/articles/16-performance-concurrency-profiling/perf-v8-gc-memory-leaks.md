# Tìm lỗi rò rỉ bộ nhớ

Server Node.js mới bật lên chỉ tốn 60 MB RAM, nhưng cứ chạy 3 ngày lại tự tăng dần lên 512 MB, 1 GB rồi sập với lỗi `JavaScript heap out of memory`! Đó là dấu hiệu kinh điển của **Memory Leak** (rò rỉ bộ nhớ) — các đối tượng lẽ ra phải được Garbage Collector (GC) dọn dẹp nhưng vẫn bị giữ tham chiếu ở đâu đó.

## Đọc đúng các chỉ số trong `process.memoryUsage()`

- **`heapUsed`**: bộ nhớ V8 đang dùng cho các object JavaScript. Nếu `heapUsed` tăng bậc thang không bao giờ giảm sau mỗi đợt GC, khả năng cao bạn đang bị leak trong code JS.
- **`external` / `arrayBuffers`**: bộ nhớ của các `Buffer` / C++ addon nằm ngoài V8 heap.
- **`rss` (*Resident Set Size*)**: tổng RAM thực tế toàn tiến trình đang chiếm trên hệ điều hành. Nếu `heapUsed` ổn định nhưng `rss` tăng vọt, thủ phạm thường là `Buffer` stream chưa được giải phóng.

## Hai nguyên nhân rò rỉ bộ nhớ phổ biến nhất

1. **Cache `Map` trong RAM không có giới hạn**: lưu kết quả vào một `Map` toàn cục mà quên xóa bớt hoặc không đặt TTL — càng nhiều user truy cập, `Map` càng phình to vô hạn! Luôn dùng **Bounded LRU Cache** (giới hạn `maxSize`) kèm `ttlMs`.
2. **Quên gỡ `EventEmitter` listener / `setInterval`**: gắn listener vào emitter sống lâu (như `process` hoặc bus toàn cục) cho mỗi request mà không `.off()` khi xong — mỗi listener giữ theo cả closure chứa `req`/`res`!

## Chốt kiến thức – Ghi vào vở

- Theo dõi cả `heapUsed`, `external`/`arrayBuffers` và `rss` trong production để khoanh vùng rò rỉ JS hay `Buffer`.
- Luôn đặt giới hạn kích thước (bounded LRU/TTL) cho mọi cache trong RAM và dọn dẹp `EventEmitter` listener / timer khi kết thúc vòng đời.

**Đọc thêm:** [Node.js: V8](https://nodejs.org/api/v8.html) · [Node.js: `process.memoryUsage()`](https://nodejs.org/api/process.html#processmemoryusage)
