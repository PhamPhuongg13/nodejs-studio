# Phân quyền và kiểm tra chủ sở hữu

Kiểm tra `user.role === 'admin'` (**RBAC** — *Role-Based Access Control*) chỉ giải quyết được một nửa bài toán phân quyền. Thực tế còn có câu hỏi quan trọng hơn: *"User A là `member`, User B cũng là `member` — làm sao chắc chắn User A không sửa được hóa đơn của User B, và nhân viên Công ty X không xem được dữ liệu của Công ty Y?"*

Đó là lúc bạn kết hợp **RBAC** với **ABAC** (*Attribute-Based Access Control*: kiểm tra thuộc tính như `tenantId`, `ownerId`, `status`) và nguyên tắc **Deny by Default** (mặc định từ chối trừ khi có điều kiện cho phép rõ ràng).

## Kết hợp RBAC Middleware và lọc theo `tenantId` / `ownerId` trong DB

```js
export function requireRole(...allowedRoles) {
  const allowed = new Set(allowedRoles);
  return (req, res, next) => {
    if (!req.user) return res.sendStatus(401);
    if (!allowed.has(req.user.role)) return res.sendStatus(403);
    return next();
  };
}
```

Còn ở tầng Repository/Service, luôn đưa `tenant_id` (và `owner_id` nếu không phải admin của tenant) **vào thẳng mệnh đề `WHERE`** của câu SQL, và luôn viết test chéo tenant (User của Tenant A gọi ID của Tenant B phải nhận `403` hoặc `404`).

## Chốt kiến thức – Ghi vào vở

- Kết hợp **RBAC** (vai trò) với **ABAC** (`tenantId`, `ownerId`, `status`) và luôn áp dụng nguyên tắc *deny by default*.
- Lọc theo `tenant_id` / `owner_id` ngay trong câu truy vấn database và kiểm thử chéo tenant trong bộ test.

**Đọc thêm:** [OWASP: Authorization Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html) · [OWASP API1: BOLA](https://owasp.org/API-Security/editions/2023/en/0xa1-broken-object-level-authorization/)
