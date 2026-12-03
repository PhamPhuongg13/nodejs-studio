# Chạy nhiều dịch vụ với Docker Compose

Một ứng dụng Node.js thực tế hiếm khi đứng một mình: nó cần kết nối tới PostgreSQL, Redis, hoặc một worker chạy nền. **Docker Compose** cho phép bạn khởi động toàn bộ các container đó bằng một lệnh `docker compose up` và tự động nối chúng vào cùng một mạng nội bộ.

## Giao tiếp qua tên Service và giữ dữ liệu bằng Named Volume

Hai lỗi kinh điển khi mới viết `compose.yaml`:
1. **Dùng `localhost:5432` để gọi PostgreSQL**: bên trong container `api`, `localhost` là **chính container `api`**, không phải máy host hay container `postgres`! Bạn bắt buộc phải gọi theo **tên service** định nghĩa trong Compose: `postgres://app:pass@postgres:5432/mydb`.
2. **Dữ liệu biến mất khi xóa container**: luôn khai báo **Named Volume** (ví dụ `pg_data:/var/lib/postgresql/data`) cho database để giữ nguyên dữ liệu sau khi khởi động lại.

## Chờ Database thật sự sẵn sàng với `healthcheck`

`depends_on: [postgres]` mặc định chỉ đợi container `postgres` vừa *bật lên*, chứ chưa chắc PostgreSQL bên trong đã sẵn sàng nhận kết nối! Kết hợp `healthcheck` với `condition: service_healthy` giúp container `api` chỉ khởi động sau khi `pg_isready` đã thành công.

## Chốt kiến thức – Ghi vào vở

- Trong Docker Compose, các container gọi nhau bằng **tên service** (`postgres:5432`), không dùng `localhost`.
- Kết hợp `healthcheck` + `depends_on: service_healthy` để khởi động đúng thứ tự và dùng Named Volume để giữ dữ liệu database.

**Đọc thêm:** [Docker Compose Quickstart](https://docs.docker.com/compose/gettingstarted/)
