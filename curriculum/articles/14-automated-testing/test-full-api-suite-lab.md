# Thực hành: Bộ test cho API

Bài lab tổng kết Module 14 yêu cầu bạn xây dựng một bộ test hoàn chỉnh cho Express 5 + SQLite API bằng cách tập trung vào **các bất biến (invariants)** của hệ thống thay vì chỉ test cho có số lượng.

## Thiết kế bộ test từ các Bất biến (Invariants)

1. **Chuẩn hóa & validation ở biên HTTP**: gửi title thừa khoảng trắng phải được trim; gửi dữ liệu thiếu hoặc sai kiểu phải nhận `400` kèm cấu trúc lỗi nhất quán.
2. **Toàn vẹn dữ liệu trong SQLite**: chèn bản ghi trùng `UNIQUE` phải nhận `409 Conflict`; thao tác nhiều bước (như đặt hàng trừ kho) phải giữ đúng số dư ngay cả khi có lỗi giữa chừng.
3. **Cô lập tuyệt đối giữa các bài test**: mỗi bài test khởi tạo một `DatabaseSync(':memory:')` riêng, chạy trên `createApp()` gắn cổng `0` (hoặc gọi handler trực tiếp), và đóng cả DB lẫn server trong `finally`.

Khi mọi bất biến đều được kiểm chứng tự động chỉ bằng một lệnh `npm test`, bạn có thể tự tin tái cấu trúc hoặc nâng cấp thư viện mà không sợ làm gãy tính năng cũ.

## Chốt kiến thức – Ghi vào vở

- Xây dựng bộ test từ các bất biến: chuẩn hóa đầu vào, kiểm lỗi hợp đồng (`400`/`404`/`409`) và ràng buộc dữ liệu trong SQLite.
- Dùng `:memory:` SQLite cô lập cho từng bài test và luôn đóng DB/server trong `finally`.

**Đọc thêm:** [Node.js: Test Runner API](https://nodejs.org/api/test.html) · [Node.js: SQLite API](https://nodejs.org/api/sqlite.html)
