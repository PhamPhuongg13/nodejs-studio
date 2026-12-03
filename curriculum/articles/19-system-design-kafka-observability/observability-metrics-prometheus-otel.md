# Quan sát hệ thống qua log và số liệu

Khi hệ thống có 10 service chạy song song và người dùng báo *"Web chậm quá!"*, bạn cần biết ngay: chậm ở service nào, do CPU, do Database hay do API đối tác? **Observability** (Khả năng quan sát) dựa trên ba trụ cột bổ trợ nhau: **Metrics**, **Traces** và **Logs**.

## Ba trụ cột Observability & bẫy High Cardinality

- **Metrics (Prometheus — phương pháp RED)**: đo tổng quan theo thời gian gồm **R**ate (số request/giây), **E**rrors (tỷ lệ lỗi) và **D**uration (Histogram `p50`/`p95`/`p99`) — cực kỳ nhẹ để vẽ biểu đồ và bắn cảnh báo toàn cụm.
- **Traces (OpenTelemetry)**: theo dõi hành trình của **một request cụ thể** qua nhiều service/DB thông qua các **Span** gắn chung một `traceId`, chỉ ra ngay bước nào chiếm 800 ms trong tổng 1 giây.
- **Logs (JSON + `traceId`)**: ghi lại chi tiết ngữ cảnh lỗi tại đúng `traceId` đó.

**Cảnh báo sống còn với Prometheus (High Cardinality):** tuyệt đối **không** đưa `userId` hoặc đường dẫn thô `/users/12345` vào label `route` của metric! Hàng triệu `userId` sẽ tạo ra hàng triệu chuỗi thời gian riêng biệt làm tràn RAM và sập máy chủ Prometheus. Luôn chuẩn hóa về route mẫu `/users/:id`.

## Chốt kiến thức – Ghi vào vở

- **Metrics** (RED Histogram) cảnh báo triệu chứng toàn cụm; **Traces** tìm nút cổ chai theo Span; **Logs** gắn `traceId` giữ ngữ cảnh chi tiết.
- Luôn chuẩn hóa route (`/users/:id`) trong label metric để tránh bùng nổ *High Cardinality* trong Prometheus.

**Đọc thêm:** [OpenTelemetry: Node.js Getting Started](https://opentelemetry.io/docs/languages/js/getting-started/nodejs/) · [Prometheus: Metric & Label Naming](https://prometheus.io/docs/practices/naming/)
