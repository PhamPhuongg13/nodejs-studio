# Đo tốc độ của API

Khi sếp hỏi *"API đặt hàng chạy nhanh không?"*, câu trả lời *"Trung bình 40 ms"* có thể đang che giấu một sự thật khó chịu: 95% người dùng nhận kết quả trong 15 ms, nhưng 5% người dùng còn lại phải đợi tới **3 giây** vì một truy vấn SQL thiếu index hoặc GC pause!

## Đánh giá bằng Percentiles (`p50`, `p95`, `p99`), KHÔNG dùng Average

- **`p50` (Median)**: một nửa số request nhanh hơn ngưỡng này — phản ánh trải nghiệm thông thường.
- **`p95` / `p99`**: 95% hoặc 99% số request nhanh hơn ngưỡng này — bắt đúng các trường hợp chậm đuôi (*tail latency*) khiến khách hàng khó chịu.
- **Error Rate**: đo song song tỷ lệ lỗi (`5xx` hoặc timeout) dưới tải cao; nhanh mà trả lỗi thì vô nghĩa!

## Nguyên tắc Load Test đáng tin cậy

1. **Luôn Warmup V8 JIT**: vài trăm request đầu tiên lúc server mới bật luôn chậm hơn vì V8 đang biên dịch nóng (*JIT compilation*) và pool kết nối DB đang mở mới. Hãy bỏ qua giai đoạn warmup trước khi ghi số liệu.
2. **Giám sát cả CPU, RAM (RSS) và Event Loop Delay** trong suốt bài test để biết server nghẽn ở đâu.
3. **Cẩn thận Coordinated Omission**: nếu công cụ benchmark gửi request mới *chỉ sau khi* request cũ trả lời xong, lúc server bị khựng 2 giây nó sẽ không gửi thêm request nào — làm số liệu `p99` đẹp giả tạo! Hãy dùng công cụ phát tải theo tốc độ cố định (constant arrival rate).

## Chốt kiến thức – Ghi vào vở

- Đánh giá API bằng `p50`, `p95`, `p99` và error rate thay vì giá trị trung bình (*average latency*).
- Luôn warmup V8 JIT và theo dõi đồng thời CPU, RSS và Event Loop delay khi load test.
- Lưu ý hiện tượng *Coordinated Omission* khi đọc kết quả benchmark.

**Đọc thêm:** [Node.js: Performance Measurement (`node:perf_hooks`)](https://nodejs.org/api/perf_hooks.html) · [Express: Performance Best Practices](https://expressjs.com/en/advanced/best-practice-performance.html)
