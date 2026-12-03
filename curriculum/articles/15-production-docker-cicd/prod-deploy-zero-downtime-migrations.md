# Triển khai không gián đoạn

Khi cập nhật một ứng dụng đang có hàng nghìn người dùng truy cập, bạn không thể tắt server 5 phút để chạy migration rồi bật lại (*downtime*). Trong cơ chế **Rolling Deploy** (triển khai cuốn chiếu), các container chạy phiên bản mới **`v2`** được bật lên song song trong khi các container **`v1`** vẫn đang phục vụ nốt request cũ.

## Chiến lược Expand → Contract cho Database Migration

Nếu `v2` đổi tên hoặc xóa ngay một cột mà `v1` đang dùng trong `SELECT`, toàn bộ container `v1` đang chạy song song sẽ sập ngay lập tức! Để triển khai không gián đoạn (**Zero-Downtime**), mọi thay đổi schema phá vỡ tương thích phải đi theo trình tự **Expand and Contract**:
1. **Expand**: chỉ **thêm** cột mới (cho phép `NULL` hoặc có giá trị mặc định) để `v1` vẫn chạy bình thường.
2. **Deploy-compatible (`v2`)**: code `v2` ghi vào **cả cột cũ lẫn cột mới**, đọc ưu tiên cột mới (fallback cột cũ).
3. **Backfill**: chạy script chép dữ liệu cũ sang cột mới cho các dòng lịch sử.
4. **Verify & Stop-old**: kiểm tra dữ liệu khớp 100%, tắt hết các container `v1`.
5. **Contract**: khi chỉ còn `v2` chạy, mới xóa cột cũ trong một migration sau đó.

## Chốt kiến thức – Ghi vào vở

- Trong rolling deploy, `v1` và `v2` chạy song song nên mọi thay đổi DB ban đầu phải tương thích ngược với `v1`.
- Tuân thủ trình tự **Expand → Deploy-compatible → Backfill → Verify → Stop-old → Contract** để không làm sập phiên bản cũ.

**Đọc thêm:** [Docker: Healthcheck](https://docs.docker.com/engine/containers/run/#healthcheck)
