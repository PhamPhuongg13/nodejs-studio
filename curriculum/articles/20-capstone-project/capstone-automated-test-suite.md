# Dự án cuối khóa: Viết bộ test

Một hệ thống Backend không thể gọi là hoàn thiện nếu thiếu bộ kiểm thử tự động chứng minh mọi luồng nghiệp vụ và rào chắn bảo mật đều hoạt động đúng. Trong bài này, bạn tổ chức bộ test 3 lớp cho dự án cuối khóa:

- **Domain Unit Tests**: kiểm tra logic tính tiền nguyên `cents`, chuyển đổi trạng thái đơn hàng hợp lệ/không hợp lệ — chạy thuần trong vài mili-giây.
- **Integration Tests với SQLite thật (`:memory:`)**: kiểm tra đăng ký/đăng nhập, Refresh Token reuse detection, đặt hàng trừ kho nguyên tử & rollback khi thiếu hàng, và ranh giới phân trang cursor.
- **Security Regression Tests**: kiểm tra các kịch bản tấn công thực tế — User A đọc đơn của User B phải trả `403`, thiếu/hết hạn JWT phải trả `401`, webhook sai chữ ký HMAC phải bị từ chối.

Mỗi bài test khởi tạo database cô lập và đóng tài nguyên sạch sẽ trong `finally`/`afterEach` để không bao giờ bị flaky khi chạy song song.

## Chốt kiến thức – Ghi vào vở

- Phủ đủ 3 nhóm test: **Domain Unit Tests**, **Integration Tests (Real SQLite `:memory:`)** và **Security Regression Tests** (`401`/`403`/HMAC).
- Đảm bảo từng bài test cô lập hoàn toàn và đóng DB/server sạch sẽ sau khi chạy.

**Đọc thêm:** [Node.js: Test Runner](https://nodejs.org/api/test.html) · [Vitest: Guide](https://vitest.dev/guide/testing-types)
