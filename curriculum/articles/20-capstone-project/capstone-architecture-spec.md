# Dự án cuối khóa: Thiết kế hệ thống

Chúc mừng bạn đã đi tới Module 20 — dự án cuối khóa (*Capstone Project*), nơi bạn ghép toàn bộ kiến thức từ Module 00 đến Module 19 thành một hệ thống Backend hoàn chỉnh, có bảo mật, giao dịch nguyên tử, xử lý nền, kiểm thử tự động và đóng gói Docker/CI.

Trước khi viết dòng code đầu tiên, hãy chốt kiến trúc dữ liệu và các quyết định kỹ thuật (**ADR** — *Architecture Decision Record*).

## Thiết kế ERD và các Bất biến dữ liệu

1. **Tiền tệ bằng `INTEGER cents`**: mọi cột giá và tổng tiền (`price_cents`, `total_cents`) lưu bằng số nguyên để không bao giờ dính sai số dấu phẩy động.
2. **Snapshot giá lịch sử**: bảng `order_items` phải sao chép lại `unit_price_cents` tại thời điểm đặt hàng — nếu tuần sau cửa hàng tăng giá sản phẩm, hóa đơn cũ không bị thay đổi số tiền!
3. **Ràng buộc ngay trong Schema**: `UNIQUE(email)`, `CHECK (stock >= 0)`, `FOREIGN KEY` và bật `PRAGMA foreign_keys = ON`.
4. **Đồ thị phụ thuộc sạch (DAG không vòng)**: các module (`config`, `db`, `auth`, `orders`, `webhooks`) chỉ phụ thuộc một chiều, không import chéo vòng tròn; mỗi quyết định kiến trúc lớn (chọn SQLite WAL, JWT + Refresh Rotation, SSE) ghi lại ngắn gọn trong ADR.

## Chốt kiến thức – Ghi vào vở

- Chốt ERD với tiền tệ nguyên (`INTEGER cents`), snapshot giá lịch sử trong `order_items` và ràng buộc toàn vẹn ngay trong SQL schema.
- Viết ADR cho các quyết định kiến trúc lớn và giữ đồ thị phụ thuộc giữa các module thành DAG không vòng.

**Đọc thêm:** [ADR: Markdown Architectural Decision Records](https://adr.github.io/madr/) · [SQLite: Datatypes](https://www.sqlite.org/datatype3.html)
