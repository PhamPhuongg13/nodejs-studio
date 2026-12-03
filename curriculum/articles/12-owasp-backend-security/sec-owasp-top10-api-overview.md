# Những rủi ro bảo mật phổ biến

Khi triển khai một API ra internet, bảo mật không phải là việc gắn thêm một thư viện ở phút cuối, mà là nhìn rõ các điểm tin cậy (*trust boundary*) — nơi dữ liệu từ người dùng đi vào hệ thống của bạn. **OWASP API Security Top 10 (2023)** tổng hợp 10 rủi ro phổ biến nhất trên thực tế, trong đó ba lỗi phân quyền đứng đầu bảng mà lập trình viên backend nào cũng phải nắm chắc.

## Ba lỗi phân quyền cốt lõi: BOLA, BFLA và BOPLA

| Mã rủi ro | Tên đầy đủ | Bản chất lỗi | Cách phòng chống |
|---|---|---|---|
| **API1: BOLA** | Broken Object Level Authorization | Người dùng A đổi `:id` trên URL để đọc/sửa tài nguyên của người dùng B | Luôn kiểm tra `ownerId`/`tenantId` từ phiên đăng nhập ngay trong truy vấn DB |
| **API5: BFLA** | Broken Function Level Authorization | User thường gọi thẳng endpoint quản trị (`DELETE /admin/users/5`) | Gắn middleware kiểm tra vai trò/quyền rõ ràng cho từng nhóm route |
| **API3: BOPLA** | Broken Object Property Level Authorization | API trả thừa cột nhạy cảm (`passwordHash`), hoặc cho `PATCH` ghi đè field cấm (`role: "admin"`) | Dùng allowlist/schema cho **cả input lẫn output** |

```js
// Lọc output rõ ràng trước khi trả JSON (chống lộ field nhạy cảm)
function toPublicUser(user) {
  return { id: user.id, name: user.name, email: user.email };
}
```

## Threat Model thực tế

Trước khi viết code cho một tính năng mới, hãy tự hỏi 3 câu ngắn gọn: *Ai được gọi endpoint này? Dữ liệu nào không được phép lộ ra? Nếu client cố tình gửi `id` hoặc field giả thì chuyện gì xảy ra?* Viết thêm các bài test tiêu cực (cross-user, sai vai trò, payload thừa) cho từng luồng là cách kiểm chứng chắc chắn nhất.

## Chốt kiến thức – Ghi vào vở

- OWASP API Top 10 (2023) giúp rà soát rủi ro theo tài sản và ranh giới tin cậy (*trust boundary*).
- Phân biệt rõ **BOLA** (sai quyền trên object ID), **BFLA** (sai quyền trên route/chức năng) và **BOPLA** (lộ hoặc ghi đè field cấm).
- Luôn kiểm tra quyền ở server theo user đã xác thực, dùng allowlist cho cả input lẫn output.

**Đọc thêm:** [OWASP API Security Top 10 (2023)](https://api-security.owasp.org/editions/2023/en/0x11-t10/) · [OWASP: BOLA](https://api-security.owasp.org/editions/2023/en/0xa1-broken-object-level-authorization/)
