# Nhúng hay tham chiếu dữ liệu?

Hai câu hỏi thực tế nhất khi thiết kế collection trong MongoDB là: *"Dữ liệu con nên nhúng thẳng vào trong document hay tách ra collection riêng?"* và *"Khi xóa một bản ghi, làm sao giữ lại dấu vết mà không hiện nhầm ra ngoài?"*

## Embed vs Reference

- **Embed (nhúng)**: đặt mảng/object con trực tiếp trong document cha. Hợp khi dữ liệu con **ít, có giới hạn trên** và luôn đọc cùng cha (ví dụ: các dòng `items` trong một đơn hàng, hoặc `shippingAddress`). Chỉ cần 1 lần đọc là có đủ.
- **Reference (tham chiếu)**: lưu `parentId` ở collection con riêng. Bắt buộc dùng khi dữ liệu con **tăng vô hạn** (bình luận, log, giao dịch) hoặc cần truy vấn/phân trang độc lập mà không cần tải cha.

## Soft Delete (`deletedAt`): Đừng bao giờ quên lọc ở mọi nơi!

Trong nhiều hệ thống, thay vì xóa vĩnh viễn (`deleteOne`), người ta đánh dấu xóa mềm bằng cách gán thời điểm xóa `deletedAt: new Date()` (những bản ghi đang hoạt động có `deletedAt: null`).

Cái bẫy phổ biến nhất của Soft Delete là bạn thêm `deletedAt: null` vào `findAll()`, nhưng lại **quên** thêm nó vào `findById()`, `countDocuments()`, hoặc `updateOne()` — khiến người dùng vẫn sửa được bản ghi đã xóa hoặc số đếm phân trang bị sai! Giải pháp sạch nhất là đóng gói điều kiện `{ deletedAt: null }` tập trung ngay bên trong các phương thức của **Repository** để không một tầng nào phía trên có thể quên.

## Chốt kiến thức – Ghi vào vở

- Embed dữ liệu nhỏ, có giới hạn, đọc cùng nhau; dùng Reference khi dữ liệu con tăng vô hạn hoặc cần truy vấn độc lập.
- Với Soft Delete (`deletedAt`), mọi truy vấn đọc/đếm/sửa trong Repository đều phải lọc kèm `{ deletedAt: null }`.

**Đọc thêm:** [MongoDB: Data Modeling](https://www.mongodb.com/docs/manual/data-modeling/) · [MongoDB: Unbounded Arrays](https://www.mongodb.com/docs/manual/data-modeling/design-antipatterns/unbounded-arrays/)
