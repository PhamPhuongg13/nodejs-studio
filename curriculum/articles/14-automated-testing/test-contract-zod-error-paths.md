# Kiểm tra hợp đồng và trường hợp lỗi

Client (frontend/mobile) phụ thuộc chặt chẽ vào **hợp đồng API** (status code và cấu trúc JSON) cả khi thành công lẫn khi thất bại. Nhiều bộ test chỉ kiểm tra trường hợp đẹp (`200`/`201`) mà bỏ qua các nhánh lỗi — dẫn tới lúc có sự cố thật, API bất ngờ trả về HTML hoặc làm lộ stack trace của lỗi `500`!

## Bao phủ đủ `400 / 401 / 403 / 404 / 409` và lỗi `500` an toàn

Với mỗi endpoint quan trọng, bộ integration test nên kiểm tra rõ:
- **`400 Bad Request`**: thiếu trường bắt buộc, sai kiểu dữ liệu (Zod issues rõ ràng).
- **`401 Unauthorized` / `403 Forbidden`**: thiếu token, token sai, hoặc User A truy cập tài nguyên của User B.
- **`404 Not Found` / `409 Conflict`**: ID không tồn tại, hoặc tạo trùng khóa `UNIQUE` (như email đã đăng ký).
- **`500 Internal Server Error`**: giả lập repository ném lỗi bất ngờ → xác nhận server trả `500` với thông báo chung an toàn, **tuyệt đối không** chứa câu SQL lỗi hay `stack` trace trong JSON trả về!

## Chốt kiến thức – Ghi vào vở

- Kiểm thử đầy đủ các nhánh lỗi `400`/`401`/`403`/`404`/`409` để giữ hợp đồng API nhất quán với client.
- Xác nhận lỗi `500` bất ngờ trả thông báo chung an toàn, không rò rỉ chi tiết nội bộ hay stack trace.

**Đọc thêm:** [Express 5: Error Handling](https://expressjs.com/en/guide/error-handling.html) · [Node.js: Test Runner API](https://nodejs.org/api/test.html)
