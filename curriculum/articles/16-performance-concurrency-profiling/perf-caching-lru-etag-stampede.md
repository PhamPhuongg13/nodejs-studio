# Bộ nhớ đệm và chống quá tải cache

Truy vấn báo cáo nặng mất 300 ms trên database mà dữ liệu chỉ thay đổi mỗi phút một lần — **Caching** giúp bạn lưu kết quả đó lại để các request sau nhận phản hồi trong dưới 1 ms. Nhưng viết cache sơ sài dễ gây hai sự cố ngược: tràn RAM (vì không giới hạn kích thước) và **Cache Stampede** (đàn trâu dẫm đạp).

## 1. Bounded LRU Cache `O(1)` bằng JavaScript `Map`

`Map` trong JavaScript giữ nguyên **thứ tự chèn**. Tận dụng tính chất đó, bạn viết được một **LRU Cache** (*Least Recently Used* — đầy thì xóa mục ít dùng nhất) trong `O(1)`:
- Khi `get(key)` trúng và chưa quá `ttlMs`: `cache.delete(key)` rồi `cache.set(key, entry)` lại để đẩy nó lên vị trí mới nhất!
- Khi `set(key, val)` làm `cache.size > maxSize`: xóa phần tử cũ nhất ở đầu `Map` bằng `cache.keys().next().value`.

## 2. Chống Cache Stampede bằng Single-Flight (`inFlight`)

Khi một cache key phổ biến vừa hết hạn vào đúng lúc có **500 request** cùng hỏi tới nó, cả 500 request thấy "cache miss" rồi đồng loạt bắn 500 câu SQL nặng xuống database cùng lúc!

Kỹ thuật **Single-Flight** giải quyết gọn gàng bằng một `inFlight = new Map()`: nếu key đang có một Promise chạy dở, 499 request đến sau **đợi chung đúng Promise đó** thay vì gọi DB lại, và luôn xóa `inFlight.delete(key)` trong `.finally()`! Kết hợp thêm **`ETag` + `If-None-Match`** để trả `304 Not Modified` giúp tiết kiệm luôn băng thông mạng.

## Chốt kiến thức – Ghi vào vở

- Tận dụng thứ tự chèn của `Map` (xóa rồi `set` lại khi hit) kèm `maxSize` và `ttlMs` để tạo LRU Cache `O(1)`.
- Chống **Cache Stampede** bằng Single-Flight (`inFlight` Map) để các request trùng cùng đợi một Promise và luôn xóa trong `.finally()`.
- Kết hợp `ETag` + `If-None-Match` để trả `304 Not Modified` tiết kiệm băng thông.

**Đọc thêm:** [MDN: HTTP Caching & ETag](https://developer.mozilla.org/en-US/docs/Web/HTTP/Caching) · [MDN: JavaScript `Map`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map)
