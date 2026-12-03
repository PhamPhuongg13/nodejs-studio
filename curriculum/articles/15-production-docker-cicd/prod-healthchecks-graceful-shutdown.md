# Kiểm tra sức khỏe và tắt server an toàn

Khi triển khai bản mới lên Docker, Kubernetes hay cloud platform, hệ thống điều phối cần biết hai việc: *"Container này đã sẵn sàng nhận traffic chưa?"* và *"Khi tôi ra lệnh tắt container cũ, nó có chờ xử lý nốt các request đang chạy dở rồi mới tắt không?"*

## Tách bạch `/healthz` (Liveness) và `/readyz` (Readiness)

- **`GET /healthz`** (*Liveness*): kiểm tra tiến trình Node.js còn sống và Event Loop còn phản hồi (`200 OK`).
- **`GET /readyz`** (*Readiness*): kiểm tra các phụ thuộc (như database) có sẵn sàng không **và** server có đang tắt dần (`isDraining`) hay không. Ngay khi bắt đầu quá trình shutdown, `/readyz` lập tức trả **`503 Service Unavailable`** để Load Balancer ngừng gửi request mới vào!

## Trình tự Graceful Shutdown chuẩn khi nhận `SIGTERM` / `SIGINT`

```js
let isDraining = false;

async function shutdown(signal) {
  if (isDraining) return; // Idempotent: tránh chạy 2 lần nếu nhận nhiều tín hiệu
  isDraining = true;

  // 1. Ngừng nhận kết nối mới, chờ các request đang chạy hoàn tất
  server.close(async () => {
    await dbPool.end();
    process.exit(0);
  });

  // 2. Đặt deadline an toàn (ví dụ 10s) phòng trường hợp kết nối keep-alive bị treo
  setTimeout(() => process.exit(1), 10000).unref();
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
```

## Chốt kiến thức – Ghi vào vở

- `/healthz` báo tiến trình còn sống; `/readyz` kiểm tra dependency thật và chuyển sang `503` ngay khi bắt đầu shutdown.
- Trình tự shutdown chuẩn: bật `isDraining` (idempotent) → `server.close()` → đóng DB pool → có timer deadline thoát an toàn.

**Đọc thêm:** [Express: Health Checks and Graceful Shutdown](https://expressjs.com/en/advanced/healthcheck-graceful-shutdown/)
