# HTTPS và reverse proxy

Trên máy cá nhân, server Node.js chạy HTTP thuần ở `http://127.0.0.1:3000`. Nhưng khi đưa ra internet, mọi kết nối bắt buộc phải chạy qua **HTTPS** (HTTP bọc trong lớp mã hóa **TLS**) để ngăn nghe lén và giả mạo dữ liệu trên đường truyền.

Trong thực tế triển khai production, thay vì tự quản lý chứng chỉ SSL/TLS bên trong code Node.js, kiến trúc phổ biến nhất là đặt một **Reverse Proxy** (như Nginx, Caddy, Cloudflare hoặc Vercel/AWS Load Balancer) đứng phía trước.

## TLS Termination: Proxy lo mã hóa, Node.js lo nghiệp vụ

Khi có Reverse Proxy đứng trước:
1. Người dùng kết nối **HTTPS** tới Reverse Proxy.
2. Proxy giải mã lớp TLS (*TLS Termination*) tại cửa ngõ, sau đó chuyển tiếp HTTP request vào ứng dụng Node.js chạy trong mạng nội bộ riêng tư (ví dụ `127.0.0.1:3000`).
3. Nhờ vậy, Node.js không phải gánh chi phí CPU giải mã TLS hay tự gia hạn chứng chỉ SSL, và một proxy có thể điều phối cho nhiều instance Node.js phía sau.

```mermaid
flowchart LR
  U["Người dùng (Trình duyệt)"] -->|"HTTPS (TLS)"| P["Reverse Proxy (Nginx / CDN)"]
  P -->|"HTTP nội bộ + X-Forwarded-*"| N["Node.js App (:3000)"]
```

## Cẩn thận khi đọc `X-Forwarded-Proto` và `X-Forwarded-For`

Vì kết nối từ Proxy vào Node.js là HTTP nội bộ, ứng dụng Node của bạn có thể tưởng nhầm request gốc không phải HTTPS, hoặc tưởng IP của người dùng là `127.0.0.1` (IP của proxy). Để khắc phục, Proxy thường gắn thêm các header như:
- `X-Forwarded-Proto`: giao thức gốc người dùng đã dùng (`https`).
- `X-Forwarded-For`: địa chỉ IP gốc của người dùng.

**Cảnh báo bảo mật quan trọng:** bất kỳ kẻ tấn công nào cũng có thể tự giả mạo header `X-Forwarded-For: 1.2.3.4` nếu request đi thẳng tới Node.js mà không qua Proxy! Vì vậy, chỉ được tin tưởng các header `X-Forwarded-*` khi server Node.js của bạn **chỉ nhận kết nối từ mạng nội bộ của Proxy tin cậy** và Proxy đó đã được cấu hình ghi đè (overwrite) các header này ở cửa vào.

## Chốt kiến thức – Ghi vào vở

- Reverse proxy thường đảm nhận giải mã HTTPS (*TLS termination*) rồi chuyển tiếp HTTP nội bộ tới Node.js.
- `X-Forwarded-Proto` và `X-Forwarded-For` giúp app biết giao thức và IP thật của client.
- Chỉ tin cậy `X-Forwarded-*` khi ứng dụng thực sự nằm sau một reverse proxy tin cậy đã cấu hình ghi đè header.

**Đọc thêm:** [Node.js: HTTPS](https://nodejs.org/api/https.html) · [MDN: Proxy servers and tunneling](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Proxy_servers_and_tunneling)
