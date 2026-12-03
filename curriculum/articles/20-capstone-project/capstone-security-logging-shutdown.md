# Dự án cuối khóa: Bảo mật và vận hành

Trước khi đóng gói container đưa lên server, bạn rà soát ba chốt chặn vận hành cốt lõi giúp ứng dụng chạy bền bỉ và an toàn trong môi trường thật:

- **Structured Log Redaction**: mọi log đều in dạng JSON kèm `requestId`; trước khi ghi log, tự động thay thế giá trị của các khóa nhạy cảm (`password`, `token`, `refreshToken`, `authorization`, `secret`) bằng `'[REDACTED]'`.
- **Security Headers & Rate Limiting**: bật `helmet`, cấu hình `cors` với allowlist `origin` cụ thể và đặt rate limit cho các route đăng nhập/tạo tài khoản.
- **Health vs Readiness + Graceful Draining**: `/healthz` báo tiến trình còn sống; `/readyz` trả `200` khi DB sẵn sàng và lập tức chuyển sang **`503`** khi `isShuttingDown = true` để Load Balancer rút server khỏi vòng quay êm ái, hoàn tất các request đang chạy rồi mới đóng DB pool.

## Chốt kiến thức – Ghi vào vở

- Áp dụng Log Redaction ẩn toàn bộ khóa nhạy cảm (`password`, `token`, `authorization`, `secret`) thành `'[REDACTED]'`.
- Tách `/healthz` và `/readyz` (chuyển sang `503` ngay khi bắt đầu draining) để hỗ trợ Graceful Shutdown không rớt request.

**Đọc thêm:** [Express 5: Security Best Practices](https://expressjs.com/en/advanced/best-practice-security.html) · [Pino: Log Redaction](https://github.com/pinojs/pino/blob/main/docs/redaction.md)
