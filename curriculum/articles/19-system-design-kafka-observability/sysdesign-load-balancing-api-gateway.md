# Cân bằng tải và API Gateway

Khi một server Node.js không còn gánh nổi lưu lượng truy cập, bạn đặt thêm nhiều bản sao Node.js chạy song song và đặt một **Load Balancer** (như Nginx, HAProxy, AWS ALB) ở phía trước để chia đều request vào từng máy.

## L4 vs L7 Load Balancing và API Gateway

- **Layer 4 (Transport — TCP/Port)**: chỉ nhìn địa chỉ IP và cổng để chuyển tiếp gói tin cực nhanh với độ trễ cực thấp, không đọc nội dung HTTP.
- **Layer 7 (Application — HTTP)**: đọc được URL path, HTTP headers, Cookie, JWT — làm nền cho **API Gateway** (nơi tập trung xác thực JWT, rate limiting, định tuyến `/orders` sang Orders Service, `/users` sang Users Service).

## Thuật toán chia tải & điều kiện Stateless

- **Round Robin**: chia lần lượt 1–2–3–1–2–3. Hợp khi các request nặng nhẹ tương đương nhau.
- **Least Connections**: ưu tiên gửi request mới tới server đang có **ít kết nối mở nhất** — rất hiệu quả khi có request xử lý nhanh 10 ms xen kẽ với request nặng 2 giây!

Và luôn nhớ: để Load Balancer tự do điều hướng mọi request tới bất kỳ server nào, các server Node.js phía sau phải hoàn toàn **stateless** (session và cache đặt tập trung trên Redis/DB).

## Chốt kiến thức – Ghi vào vở

- **L4** định tuyến ở mức TCP/Port cực nhanh; **L7** hiểu HTTP path/header/JWT và làm nền cho API Gateway.
- Giữ Node.js stateless (session ở Redis) và dùng **Least Connections** khi thời gian xử lý request không đồng đều.

**Đọc thêm:** [NGINX: HTTP Load Balancing](https://docs.nginx.com/nginx/admin-guide/load-balancer/http-load-balancer/) · [Microservices.io: API Gateway](https://microservices.io/patterns/apigateway.html)
