# Kiểm thử API từ đầu đến cuối

Các unit test và integration test thường chạy trên file `.ts` gốc hoặc qua `createApp()`. Nhưng trước khi đưa ứng dụng lên production, bạn cần một bước kiểm tra cuối cùng (**E2E Smoke Test**): khởi động **chính bản build thật (`node dist/server.js`)** với biến môi trường thật và gửi HTTP request thật tới các endpoint sống còn!

## Smoke Test trên bản build thật và `/health/ready`

Một smoke test gọn nhẹ (có thể chạy bằng `fetch` trong Node hoặc `request` context của Playwright) kiểm tra:
1. Tiến trình `node dist/server.js` khởi động thành công không thiếu file hay lỗi import ESM.
2. Endpoint **`GET /health/live`** trả `200 OK` (xác nhận process còn sống).
3. Endpoint **`GET /health/ready`** thực sự kiểm tra kết nối tới các dependency cốt lõi (như chạy `SELECT 1` trên database hoặc `PING` Redis): trả `200 OK` khi sẵn sàng và trả **`503 Service Unavailable`** nếu database chưa kết nối được.
4. Một luồng tạo → đọc → xóa cơ bản chạy thông suốt qua HTTP thật.

## Chốt kiến thức – Ghi vào vở

- Smoke test chạy trên bản build thật (`dist/`) để xác nhận server khởi động và phục vụ được request cốt lõi.
- Endpoint `/health/ready` phải kiểm tra trạng thái dependency thật (DB, Redis) và trả `503` khi chưa sẵn sàng.

**Đọc thêm:** [Playwright: API Testing](https://playwright.dev/docs/api-testing) · [Express 5: Error Handling](https://expressjs.com/en/guide/error-handling.html)
