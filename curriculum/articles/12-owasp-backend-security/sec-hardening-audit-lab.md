# Thực hành: Kiểm tra bảo mật API

Bài lab tổng kết Module 12 giúp bạn rèn tư duy của một kỹ sư kiểm thử bảo mật (Security Audit): nhìn một endpoint từ góc độ kẻ tấn công và vá lỗi theo đúng thứ tự ưu tiên từ nghiêm trọng nhất (P0) trở xuống.

## Trình tự phòng thủ chuẩn của một Endpoint

Mỗi endpoint thay đổi dữ liệu trong Express nên đi qua đầy đủ 6 chốt chặn từ ngoài vào trong:

```mermaid
flowchart LR
  A["1. Authn (Ai?)"] --> B["2. CSRF / Origin"]
  B --> C["3. Zod Allowlist (Input)"]
  C --> D["4. Authz (ownerId/tenantId)"]
  D --> E["5. Prepared SQL / DB"]
  E --> F["6. Lọc Output (Allowlist)"]
```

## Audit phải đi kèm Negative Tests

Một bài test chỉ kiểm tra *"Gửi dữ liệu đúng thì trả 201"* chưa thể gọi là an toàn. Khi kiểm tra bảo mật API, luôn viết thêm các **negative tests** chạy thật:
- Thiếu token hoặc token giả → phải trả `401`.
- User A truy cập hoặc sửa ID của User B (cross-user / cross-tenant) → phải trả `403` hoặc `404`.
- Gửi kèm field thừa nhạy cảm như `{ "role": "admin" }` → phải bị loại bỏ hoặc trả `400`.
- Chuỗi nghi vấn SQLi/NoSQLi (`' OR 1=1`, `{ "$ne": null }`) → không được làm lộ dữ liệu hay sập server `500`.

Luôn ưu tiên xử lý triệt để các lỗ hổng P0 (**BOLA/IDOR, SQL Injection, lộ secret**) trước khi chỉnh sửa những chi tiết nhỏ.

## Chốt kiến thức – Ghi vào vở

- Bảo vệ endpoint theo đúng trình tự: xác thực actor → kiểm CSRF/Origin → validate input allowlist → kiểm quyền owner/tenant → bind SQL → lọc output.
- Audit bảo mật phải đi kèm negative test (cross-user, payload thừa, thiếu token) chạy thực tế.
- Luôn ưu tiên vá các lỗi P0 (BOLA, SQLi, lộ secret) trước.

**Đọc thêm:** [OWASP: API Top 10](https://api-security.owasp.org/editions/2023/en/0x11-t10/) · [Express: Security Best Practices](https://expressjs.com/en/advanced/best-practice-security.html)
