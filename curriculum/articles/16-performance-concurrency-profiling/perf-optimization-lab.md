# Thực hành: Tăng tốc endpoint

Bài lab tổng kết Module 16 ghép tất cả kỹ thuật tối ưu hiệu năng của module thành một đường ống hoàn chỉnh cho một endpoint vừa tốn CPU vừa có nhiều request trùng lặp: **LRU Cache + Single-Flight + Worker Pool có giới hạn hàng đợi**.

## Đường đi tối ưu từ nhanh nhất đến nặng nhất

1. **Kiểm tra Cache trước**: nếu có kết quả còn hạn (`ttlMs`), trả về ngay lập tức trong `< 1 ms`.
2. **Gom request trùng bằng Single-Flight**: nếu cache trống nhưng đang có một tác vụ tính toán cho đúng `key` đó đang chạy trong Worker, đợi chung Promise đó thay vì đẩy thêm việc vào Worker Pool.
3. **Đẩy sang Worker Pool khi thực sự cần tính mới**: chuyển công việc CPU nặng sang Worker Thread để Event Loop chính vẫn rảnh tiếp nhận các route khác.
4. **Từ chối nhanh khi quá tải**: nếu hàng đợi của Worker Pool đã chạm `maxQueue`, lập tức trả về **`503 Service Unavailable`** kèm header **`Retry-After`** để bảo vệ server khỏi sập dây chuyền vì tràn RAM.

## Chốt kiến thức – Ghi vào vở

- Kiểm tra Cache + Single-Flight trước khi đẩy việc vào Worker Pool giúp tối ưu thông lượng và giảm tải CPU tối đa.
- Luôn giới hạn độ dài hàng đợi (`maxQueue`) và trả `503` + `Retry-After` khi hệ thống quá tải.

**Đọc thêm:** [Express: Production Performance](https://expressjs.com/en/advanced/best-practice-performance.html) · [Node.js: Performance Hooks](https://nodejs.org/api/perf_hooks.html)
