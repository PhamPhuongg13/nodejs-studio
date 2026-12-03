# PUT, PATCH và cập nhật an toàn

Khi sửa một bản ghi qua REST API, bạn có hai lựa chọn: `PUT` và `PATCH`. Dùng nhầm hai method này (hoặc cho phép `PATCH` ghi đè mọi trường từ `req.body`) có thể làm mất dữ liệu cũ hoặc tạo lỗ hổng leo thang đặc quyền (*mass assignment* — ví dụ người dùng gửi thêm `{ "role": "admin" }` vào API sửa tên!).

## Phân biệt `PUT` và `PATCH`

- **`PUT /users/42`**: thay thế **toàn bộ** tài nguyên bằng dữ liệu mới gửi lên (idempotent: gửi lặp lại 5 lần kết quả vẫn y hệt). Nếu thiếu trường tùy chọn trong `PUT`, trường đó bị đặt lại về `null`/mặc định.
- **`PATCH /users/42`**: chỉ cập nhật **những trường được gửi lên** (ví dụ chỉ đổi `name`, giữ nguyên `email` và `role`). Vì nhận dữ liệu từng phần, `PATCH` **bắt buộc** phải lọc danh sách trường được phép sửa qua **allowlist** (hoặc schema validation) trước khi ghi xuống database!

```js
const ALLOWED_PATCH_FIELDS = new Set(['title', 'completed']);

function pickAllowedUpdates(body) {
  const updates = {};
  for (const key of Object.keys(body ?? {})) {
    if (ALLOWED_PATCH_FIELDS.has(key)) {
      updates[key] = body[key];
    }
  }
  return updates;
}
```

## Chống trùng lặp khi retry `POST` bằng `Idempotency-Key`

Khác với `PUT`/`DELETE`, `POST` không có tính idempotent. Để tránh việc khách hàng bấm gửi 2 lần (hoặc mạng tự retry) làm tạo ra 2 đơn hàng giống hệt nhau, client gửi kèm header `Idempotency-Key: <uuid>`. Server lưu lại `{ key, requestHash, responseStatus, responseBody }`:
- Nếu gặp lại cùng `key` với **cùng `requestHash`**: trả ngay `responseBody` cũ mà không tạo đơn mới!
- Nếu gặp lại cùng `key` nhưng **khác `requestHash`** (client tái sử dụng key cho dữ liệu khác): trả về `409 Conflict` hoặc `422`.

## Chốt kiến thức – Ghi vào vở

- `PUT` thay thế toàn bộ tài nguyên (idempotent); `PATCH` cập nhật từng phần và luôn phải lọc trường theo allowlist để chống mass assignment.
- Với `POST` quan trọng, dùng `Idempotency-Key` kèm kiểm tra fingerprint của payload để trả kết quả cũ khi retry mà không tạo trùng dữ liệu.

**Đọc thêm:** [MDN: PUT](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Methods/PUT) · [MDN: PATCH](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Methods/PATCH)
