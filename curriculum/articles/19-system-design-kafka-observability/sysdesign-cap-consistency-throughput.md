# Thiết kế hệ thống từ yêu cầu

Khi hệ thống chạy trên nhiều máy chủ ở các trung tâm dữ liệu khác nhau, đứt cáp hoặc nghẽn mạng giữa hai máy là chuyện chắc chắn sẽ xảy ra (*Network Partition*). Trong khoảnh khắc đó, bạn buộc phải đưa ra một lựa chọn đánh đổi rõ ràng theo định lý **CAP**: thà tạm từ chối request để bảo vệ dữ liệu đúng tuyệt đối (**CP**), hay vẫn tiếp tục phục vụ dù dữ liệu giữa các node có thể lệch nhau vài giây (**AP**)?

## CAP và tính toán năng lực bằng Little's Law

- **Chọn CP (Consistency)**: hệ thống thanh toán, trừ tồn kho, số dư ví — thà báo lỗi tạm thời còn hơn cho hai người rút cùng một số tiền.
- **Chọn AP (Availability)**: bảng tin mạng xã hội, lượt xem video, giỏ hàng gợi ý — ưu tiên luôn phản hồi nhanh, dữ liệu sẽ đồng bộ dần (*eventual consistency*).

Để ước lượng nhanh hệ thống cần bao nhiêu kết nối đồng thời (**Concurrency**), dùng công thức **Little's Law**:
`Concurrency = RPS × Latency (giây)`
Ví dụ: nếu API nhận `500 RPS` và mỗi request mất trung bình `0.1 giây` (100 ms), tại mọi thời điểm sẽ có trung bình `500 × 0.1 = 50` request đang chạy song song — từ đó bạn tính được chính xác kích thước DB connection pool và số container cần thiết.

## Chốt kiến thức – Ghi vào vở

- Trong mạng phân tán luôn có xác suất Partition (P), nên kiến trúc phải chọn ưu tiên **CP** (đúng dữ liệu) hoặc **AP** (sẵn sàng).
- Áp dụng **Little's Law** (`RPS × latency_s`) để tính dung lượng concurrency và kích thước pool chính xác.

**Đọc thêm:** [Martin Kleppmann: A Critique of the CAP Theorem](https://martin.kleppmann.com/2015/05/11/please-stop-calling-databases-cp-or-ap.html) · [AWS: Timeouts, retries, and backoff](https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/)
