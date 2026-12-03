# Khi nào dùng MongoDB?

Không phải dữ liệu nào cũng dễ ép vào các hàng và cột cố định của SQL. Khi bạn lưu hồ sơ sản phẩm có thuộc tính thay đổi liên tục theo từng ngành hàng (áo có size/màu, laptop có CPU/RAM, sách có ISBN/số trang), cấu trúc **Document** dạng JSON (BSON) của **MongoDB** mang lại sự linh hoạt rất cao.

## Embed vs Reference, và giới hạn 16 MB

Trong MongoDB, mỗi bản ghi là một **document** nằm trong một **collection**, với kích thước tối đa **16 MB mỗi document**. Quyết định thiết kế quan trọng nhất là khi nào **nhúng (embed)** dữ liệu con vào trong document cha, và khi nào **tách collection rồi tham chiếu (reference)** bằng ID:

- **Embed**: khi dữ liệu con nhỏ, có giới hạn rõ ràng và hầu như luôn được đọc cùng lúc với cha (ví dụ: 2–3 địa chỉ giao hàng của một user, hoặc các dòng `items` của một đơn hàng).
- **Reference**: khi dữ liệu con **tăng trưởng không giới hạn** theo thời gian (ví dụ: bình luận của một bài viết nổi tiếng có thể lên tới hàng trăm nghìn cái, hoặc lịch sử log hoạt động). Nhúng mảng tăng vô hạn sẽ chạm trần 16 MB và làm chậm thao tác ghi.

## Chọn MongoDB hay PostgreSQL (`JSONB`)?

Ngày nay, PostgreSQL cũng có cột `JSONB` rất mạnh để lưu dữ liệu bán cấu trúc, còn MongoDB cũng đã hỗ trợ multi-document transaction. Hãy chọn dựa trên **mô hình truy cập dữ liệu (access pattern)** và yêu cầu toàn vẹn:
- Nếu dữ liệu có nhiều quan hệ chéo phức tạp, cần ràng buộc chặt chẽ (`FOREIGN KEY`, `JOIN` nhiều chiều, báo cáo tài chính): **PostgreSQL** thường tự nhiên hơn.
- Nếu dữ liệu thiên về từng cụm document độc lập, schema tiến hóa nhanh theo từng loại thực thể, và cần mở rộng ngang (sharding) dễ dàng: **MongoDB** rất phù hợp.

## Chốt kiến thức – Ghi vào vở

- MongoDB lưu BSON document (tối đa 16 MB/document); embed dữ liệu nhỏ có giới hạn đọc cùng nhau, tách collection và reference khi dữ liệu con tăng vô hạn.
- Chọn giữa MongoDB và PostgreSQL (`JSONB`) dựa trên access pattern và bài toán toàn vẹn dữ liệu thực tế.

**Đọc thêm:** [MongoDB: Data Modeling](https://www.mongodb.com/docs/manual/data-modeling/) · [PostgreSQL: JSON Types](https://www.postgresql.org/docs/current/datatype-json.html)
