# Nên kiểm thử backend như thế nào?

Viết xong một tính năng rồi mở Postman bấm thử vài lần chỉ xác nhận được *"hiện tại nó chạy"* — nhưng 2 tuần sau khi bạn sửa một hàm dùng chung, không có gì đảm bảo tính năng cũ vẫn còn hoạt động. **Kiểm thử tự động (Automated Testing)** giúp bạn phát hiện lỗi ngay trong vài giây sau mỗi lần sửa code.

Nhưng không phải bài test nào cũng nên viết giống nhau. Nếu mọi bài test đều phải khởi động server và nối database thật, bộ test sẽ chạy rất chậm; ngược lại, nếu mock hết mọi thứ, bạn sẽ bỏ sót lỗi SQL hay lỗi routing thật.

## Ba tầng kiểm thử cho Backend (Test Pyramid)

| Tầng kiểm thử | Kiểm tra cái gì? | Tốc độ | Mức độ dùng |
|---|---|---|---|
| **Unit Test** | Hàm logic thuần, tính giá, validation, edge cases | Cực nhanh (vài ms) | Nhiều nhất — bao phủ mọi nhánh rẽ & biên |
| **Integration Test** | Đường đi thực tế qua Express route → Service → Database thật (`:memory:` SQLite / test DB) | Trung bình | Trọng tâm cho các luồng API quan trọng (`200/400/403/404`) |
| **E2E Smoke Test** | Bản build thật đã đóng gói, kiểm tra server khởi động và vài luồng cốt lõi | Chậm hơn | Ít nhất — chỉ kiểm các đường sống còn trước khi release |

Quy tắc phân bổ thông minh: **phân bổ bài test theo mức độ rủi ro**, không lặp lại cùng một bộ 20 trường hợp biên ở cả 3 tầng. Logic tính tiền phức tạp kiểm kỹ ở Unit Test; ràng buộc SQL/phân quyền kiểm ở Integration Test; khởi động bản build thật kiểm ở Smoke Test.

## Chốt kiến thức – Ghi vào vở

- Unit test kiểm tra nhanh logic thuần & trường hợp biên; Integration test kiểm tra ranh giới HTTP/Database thật; E2E smoke test kiểm tra bản build hoàn chỉnh.
- Phân bổ test theo rủi ro thay vì lặp lại y hệt một bộ dữ liệu ở cả ba tầng.

**Đọc thêm:** [Node.js: Discovering test runner](https://nodejs.org/learn/test-runner/introduction) · [Node.js: Test Runner API](https://nodejs.org/api/test.html)
