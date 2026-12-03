# Đăng nhập và phân quyền khác nhau thế nào?

Khi xây dựng tính năng bảo mật cho backend, hai khái niệm đầu tiên nhưng cũng hay bị gộp chung nhất là **Authentication** (xác thực danh tính — *"Bạn là ai?"*) và **Authorization** (phân quyền — *"Bạn có được phép làm việc này không?"*).

Nhầm lẫn giữa hai bước này là nguyên nhân dẫn tới lỗ hổng phổ biến nhất trên API hiện đại: **BOLA / IDOR** (*Broken Object Level Authorization*).

## `401 Unauthorized` vs `403 Forbidden`

- **`401 Unauthorized`**: client **chưa đăng nhập** hoặc token/session hết hạn, không hợp lệ. Server chưa biết bạn là ai.
- **`403 Forbidden`**: server **đã biết bạn là ai** (đăng nhập hợp lệ), nhưng tài khoản của bạn **không đủ quyền** thực hiện hành động đó (ví dụ user thường gọi endpoint `/admin/stats` hoặc sửa đơn hàng của người khác).

## Phòng chống lỗ hổng IDOR / BOLA

Hãy xem đoạn code tưởng chừng vô hại sau:

```js
// ❌ Lỗ hổng IDOR: chỉ kiểm tra đã đăng nhập, quên kiểm tra chủ sở hữu!
app.get('/orders/:orderId', requireAuth, async (req, res) => {
  const order = await orderRepo.findById(req.params.orderId);
  if (!order) return res.sendStatus(404);
  return res.json(order);
});
```

Bất kỳ người dùng nào đã đăng nhập cũng có thể đổi số `orderId` từ `101` thành `102` trên URL để đọc trộm đơn hàng của người khác!

Cách sửa đúng chuẩn là luôn kiểm tra **`ownerId` (hoặc `tenantId`) lấy từ phiên đăng nhập phía server (`req.user.id`)** — tuyệt đối không tin `userId` do client gửi trong body hay query — tốt nhất là lọc ngay trong câu truy vấn database:

```js
// ✅ An toàn: lọc theo cả orderId lẫn ownerId từ server
const order = await orderRepo.findByIdAndOwner(req.params.orderId, req.user.id);
```

## Chốt kiến thức – Ghi vào vở

- `401 Unauthorized` dùng khi chưa xác thực danh tính; `403 Forbidden` dùng khi đã xác thực nhưng không đủ quyền.
- Luôn kiểm tra `ownerId`/`tenantId` từ server trên từng tài nguyên để ngăn lỗ hổng IDOR/BOLA.

**Đọc thêm:** [OWASP API1: Broken Object Level Authorization](https://owasp.org/API-Security/editions/2023/en/0xa1-broken-object-level-authorization/) · [MDN: 401](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/401) · [MDN: 403](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/403)
