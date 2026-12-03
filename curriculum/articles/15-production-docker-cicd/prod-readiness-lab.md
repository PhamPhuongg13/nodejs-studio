# Thực hành: Chuẩn bị API để triển khai

Bài lab tổng kết Module 15 ghép các mảnh ghép sẵn sàng cho production vào một service Node.js hoàn chỉnh: **validate env fail-fast**, **structured logging có `requestId`**, và **health/readiness probe gắn với `drain()`**.

## Checklist sẵn sàng Production

1. **Khởi động an toàn**: parse toàn bộ biến môi trường qua Zod schema trước khi mở cổng; thiếu biến bắt buộc thì log tên biến và thoát ngay.
2. **Tách `/healthz` và `/readyz`**:
   - `/healthz` trả `200 OK` khi tiến trình còn sống.
   - `/readyz` chỉ trả `200 OK` khi kiểm tra DB thành công **và** cờ `isDraining === false`.
3. **Trạng thái `drain()` một chiều**: một khi tiến trình nhận tín hiệu tắt và bật `drain()`, trạng thái đó không bao giờ quay ngược lại `ready` — `/readyz` lập tức trả `503` để hạ tầng ngừng gửi traffic mới, trong khi các request đang xử lý dở được chạy nốt trước khi đóng DB pool.

## Chốt kiến thức – Ghi vào vở

- Validate `process.env` fail-fast lúc khởi động; tách bạch `/healthz` (200) và `/readyz` (chỉ 200 khi dependency sẵn sàng và chưa drain).
- Trạng thái `drain()` mang tính một chiều: một khi đã bật thì `/readyz` luôn trả `503` cho tới khi tắt hẳn.

**Đọc thêm:** [Express: Health Checks and Graceful Shutdown](https://expressjs.com/en/advanced/healthcheck-graceful-shutdown/)
