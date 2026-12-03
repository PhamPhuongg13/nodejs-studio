# Thực hành: Xuất dữ liệu ở nền

Bài lab tổng kết Module 17 áp dụng quy trình chuẩn cho các tác vụ nặng mất nhiều thời gian (như xuất báo cáo CSV/PDF hàng trăm nghìn dòng): **trả lời ngay `202 Accepted`**, xử lý ngầm trong queue, chống bấm đúp bằng **`Idempotency-Key`**, và cho client theo dõi tiến độ qua endpoint trạng thái.

## Luồng API chuẩn cho Tác vụ nền

1. **`POST /exports` (Tạo job bất đồng bộ)**:
   - Kiểm tra header `Idempotency-Key`. Nếu đã có job gắn với key này trước đó, **trả lại ngay `202 Accepted` kèm `jobId` cũ** để không tạo 2 file xuất giống hệt nhau khi người dùng bấm đúp!
   - Nếu là yêu cầu mới: lưu trạng thái ban đầu, đẩy job vào queue, rồi trả **`202 Accepted`** kèm header **`Location: /exports/<jobId>`** và body `{ jobId, status: 'queued' }`.
2. **`GET /exports/:id` (Kiểm tra tiến độ & kết quả)**:
   - Kiểm tra quyền sở hữu (`userId`) và trả `200 OK` với `{ id, status, progress, result, error }` (hoặc `404` nếu không tồn tại).
   - Worker trong quá trình chạy gọi `job.updateProgress(percent)` để client cập nhật thanh tiến trình mượt mà.

## Chốt kiến thức – Ghi vào vở

- `POST /exports`: kiểm tra `Idempotency-Key` để trả lại `202` với `jobId` cũ nếu trùng; tạo job mới thì đẩy queue và trả `202 Accepted` kèm `Location: /exports/<jobId>`.
- `GET /exports/:id`: trả `200` với `{ id, status, progress, result, error }` (hoặc `404` nếu không tồn tại), luôn kèm kiểm tra quyền sở hữu.

**Đọc thêm:** [MDN: 202 Accepted](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/202) · [BullMQ: Job Progress & Getters](https://docs.bullmq.io/guide/jobs/getters)
