# Mở rộng database

Nhiều người mới thiết kế hệ thống hay vội vàng nói tới **Sharding** ngay khi lượng người dùng mới có vài nghìn. Thực tế, Sharding kéo theo độ phức tạp khổng lồ (không `JOIN` được giữa các shard, distributed transaction rất khó). Hãy luôn đi từng bước theo đúng nấc thang mở rộng database!

## Nấc thang mở rộng Database từ đơn giản đến phức tạp

1. **Tuning & Index**: tối ưu câu SQL chậm, bỏ N+1 query, thêm đúng composite index (giải quyết được 80% vấn đề hiệu năng ban đầu).
2. **Caching (Redis)**: giảm tải truy vấn đọc lặp lại tới 90%.
3. **Read Replicas**: tách tải đọc sang các bản sao chỉ đọc (**Replicas**), giữ bản chính (**Primary**) chuyên xử lý ghi.
4. **Partitioning**: chia một bảng khổng lồ thành nhiều phân vùng vật lý theo thời gian (ví dụ bảng `logs_2026_12`) trên **cùng một DB server**.
5. **Sharding**: bước cuối cùng khi một máy chủ DB không còn chứa nổi dữ liệu hoặc lưu lượng ghi — chia dữ liệu ra **nhiều cụm DB độc lập** theo Shard Key (như `tenant_id` hoặc `user_id`).

## Che Replication Lag bằng Read-Your-Own-Writes

Khi dùng Read Replicas, có thể mất vài chục mili-giây để dữ liệu vừa ghi ở Primary đồng bộ sang Replica (*replication lag*). Nếu người dùng vừa bấm "Cập nhật hồ sơ" (ghi vào Primary) rồi chuyển trang đọc lại (vào Replica) mà thấy tên cũ, họ sẽ tưởng app bị lỗi! Giải pháp: đặt một cửa sổ **Read-Your-Own-Writes** (ví dụ ghim các lượt đọc của chính user đó về Primary trong 2–5 giây ngay sau khi họ vừa ghi).

## Chốt kiến thức – Ghi vào vở

- Đi theo đúng nấc thang mở rộng: **Tuning & Index → Cache → Read Replicas → Partitioning → Sharding**.
- Dùng cửa sổ *Read-Your-Own-Writes* (ghim đọc về Primary tạm thời sau khi ghi) để che replication lag.

**Đọc thêm:** [PostgreSQL: Table Partitioning](https://www.postgresql.org/docs/current/ddl-partitioning.html) · [PostgreSQL: High Availability & Replication](https://www.postgresql.org/docs/current/high-availability.html)
