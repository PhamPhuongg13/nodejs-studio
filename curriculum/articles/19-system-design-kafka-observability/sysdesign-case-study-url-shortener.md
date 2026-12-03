# Thực hành: Thiết kế dịch vụ rút gọn URL

Bài case study tổng kết Module 19 giải một đề bài System Design kinh điển: thiết kế **dịch vụ rút gọn URL** (giống Bitly) phục vụ **10.000 lượt đọc/giây (read-heavy)** với độ trễ cực thấp mà vẫn thống kê được lượt bấm link.

## Kiến trúc tổng thể cho 10.000 RPS

1. **Sinh mã ngắn `Base62` không va chạm trong `O(1)`**: thay vì sinh chuỗi ngẫu nhiên rồi phải lặp `SELECT` kiểm tra trùng trong DB, hãy dùng bộ đếm số nguyên tăng dần (từ DB sequence hoặc Redis counter) rồi mã hóa sang hệ cơ số 62 (`0-9, a-z, A-Z`) — đảm bảo duy nhất 100% không cần truy vấn kiểm tra lại!
2. **Đọc siêu nhanh với Redis Cache-Aside + Negative Caching**: khi nhận `GET /:code`, đọc từ **Redis** trước (`< 1 ms`). Nếu mã không tồn tại trong DB, cache lại trạng thái "không có" trong vài chục giây (*Negative Caching*) để chặn bot quét mã giả đâm thủng xuống DB.
3. **Trả `302 Found` và đẩy thống kê click bất đồng bộ**:
   - Dùng **`302 Found`** (tạm thời) thay vì `301` (vĩnh viễn) nếu bạn cần đếm chính xác lượt click (vì `301` khiến trình duyệt cache luôn và lần sau đi thẳng tới đích không qua server của bạn!).
   - Tuyệt đối không chạy `UPDATE links SET clicks = clicks + 1` đồng bộ trong luồng redirect — hãy đẩy sự kiện click vào **Queue/Kafka** để worker gom batch cập nhật DB sau.

## Chốt kiến thức – Ghi vào vở

- Hệ thống đọc-nặng 10k RPS dùng **Redis Cache-Aside + Negative Caching** kết hợp sinh mã **Base62** từ counter `O(1)` không va chạm.
- Trả **HTTP `302`** để giữ quyền thống kê và đẩy sự kiện click qua **Queue/Kafka** thay vì `UPDATE` DB đồng bộ.

**Đọc thêm:** [System Design Primer: URL Shortener](https://github.com/donnemartin/system-design-primer#step-2-create-a-high-level-design) · [MDN: HTTP Redirections (301 vs 302)](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Redirections)
