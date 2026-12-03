# Lưu cache và làm mới dữ liệu

Đặt Redis trước Database giúp giảm tới 80–90% tải truy vấn đọc. Nhưng câu hỏi khó nhất của caching luôn là: *"Khi dữ liệu gốc trong Database thay đổi, làm sao để Cache không trả về dữ liệu cũ rích?"*

## Mô hình Cache-Aside chuẩn

1. **Khi đọc (`GET`)**: kiểm tra Redis trước. Nếu có (**Cache Hit**), trả về ngay. Nếu không có (**Cache Miss**), đọc từ Database, lưu vào Redis kèm thời hạn `EX` (TTL), rồi trả cho client.
2. **Khi ghi/sửa (`UPDATE`/`DELETE`)**: cập nhật Database thành công xong, gọi **`DEL key`** trên Redis để xóa bản cache cũ (đơn giản và ít lỗi lệch dữ liệu hơn so với việc cố cập nhật thẳng vào cache).

## Ba kỹ thuật giúp Cache bền vững ở tải cao

- **Negative Caching**: nếu truy vấn `product:999` không tồn tại trong DB, hãy cache một giá trị đánh dấu đặc biệt (như `'__NULL__'` với TTL ngắn 30 giây) để ngăn kẻ xấu gửi 10.000 request hỏi ID không tồn tại đâm xuyên thẳng xuống DB (*Cache Penetration*).
- **TTL Jitter**: thay vì đặt mọi key hết hạn đúng 300 giây, hãy cộng thêm vài giây ngẫu nhiên (`300 + random(0..30)`) để tránh hàng nghìn key hết hạn cùng một tích tắc gây quá tải DB (*Cache Avalanche*).
- **Fail-Open Fallback**: nếu Redis tạm thời mất kết nối khi đang đọc cache, bắt lỗi nhẹ nhàng rồi đọc thẳng từ Database để API không chết theo Redis.

## Chốt kiến thức – Ghi vào vở

- **Cache-Aside**: Đọc Cache → Miss thì đọc DB + Set TTL → Khi ghi DB thì `DEL` Cache.
- Dùng Negative Caching, TTL Jitter và fail-open fallback để bảo vệ database khi tải cao hoặc Redis gặp sự cố tạm thời.

**Đọc thêm:** [Redis: Caching Patterns](https://redis.io/docs/latest/develop/use/client-side-caching/) · [AWS: Database Caching Best Practices](https://docs.aws.amazon.com/whitepapers/latest/database-caching-strategies-using-redis/caching-patterns.html)
