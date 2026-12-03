# Đo độ bao phủ và tránh test chập chờn

Không có gì làm mất lòng tin của cả team bằng một bộ **Flaky Test** — chạy 10 lần trên máy thì pass, đẩy lên CI bỗng fail ngẫu nhiên 1 lần dù không ai sửa dòng code nào đó!

## Code Coverage: Công cụ chỉ đường, không phải mục tiêu mù quáng

Chạy `node --test --experimental-test-coverage` (hoặc `vitest run --coverage`) cho bạn biết phần trăm dòng code và nhánh `if/else` đã được test chạy qua. Tuy nhiên, **95% coverage vẫn có thể bỏ sót bug** nếu bài test chỉ gọi hàm cho chạy qua mà không có assertion kiểm tra giá trị trả về hay trường hợp biên! Hãy dùng coverage để phát hiện những nhánh xử lý lỗi hoặc điều kiện biên bạn vô tình quên viết test.

## Loại bỏ 4 nguyên nhân gây Flaky Test

1. **Đụng cổng mạng cố định (`EADDRINUSE`)**: luôn dùng `port: 0` để hệ điều hành tự cấp cổng trống.
2. **Phụ thuộc đồng hồ thật & `setTimeout` thật**: dùng fake timers hoặc tiêm hàm `now()` thay vì `await delay(100)` mong manh.
3. **Dùng chung DB hoặc file tạm**: mỗi test phải dùng `:memory:` DB riêng hoặc thư mục tạm riêng, và dọn sạch trong `finally`.
4. **Sót timer / HTTP server chưa đóng**: luôn đóng server và `clearTimeout`/`clearInterval` trong `finally` hoặc `afterEach` để test runner thoát sạch.

## Chốt kiến thức – Ghi vào vở

- Code coverage giúp tìm vùng code chưa được test chạy qua, nhưng không thay thế được các assertion có ý nghĩa.
- Loại bỏ flaky test bằng `port: 0`, fake clock, DB cô lập và luôn dọn timer/connection trong `finally`.

**Đọc thêm:** [Node.js: Test Runner API](https://nodejs.org/api/test.html)
