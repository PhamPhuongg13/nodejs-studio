# Mã trạng thái HTTP và yêu cầu lặp lại

Một lỗi rất phổ biến khi mới viết API là lúc nào cũng trả về `200 OK`, kể cả khi dữ liệu đầu vào sai hoặc không tìm thấy bản ghi, rồi nhét `{ ok: false, error: 'Not found' }` vào JSON. Làm vậy khiến trình duyệt, CDN, thư viện `fetch` và hệ thống giám sát (monitoring) đều hiểu nhầm rằng mọi thứ đang hoạt động bình thường!

HTTP đã định nghĩa sẵn hệ thống **Status Code** chuẩn để mọi bên (client, proxy, cache, load balancer) hiểu ngay kết quả xử lý mà không cần mổ xẻ nội dung JSON bên trong.

## 5 nhóm Status Code cốt lõi

| Nhóm | Ý nghĩa | Các mã gặp hằng ngày |
|---|---|---|
| `2xx` | Thành công | `200 OK`, `201 Created` (tạo mới), `204 No Content` (xóa/cập nhật xong, không cần body) |
| `3xx` | Chuyển hướng / Cache | `301` / `302` (redirect), `304 Not Modified` (dữ liệu cache vẫn còn mới) |
| `4xx` | Lỗi phía Client | `400 Bad Request` (sai dữ liệu), `401 Unauthorized` (chưa đăng nhập), `403 Forbidden` (không đủ quyền), `404 Not Found`, `409 Conflict` (trùng dữ liệu), `429 Too Many Requests` |
| `5xx` | Lỗi phía Server | `500 Internal Server Error`, `502 Bad Gateway`, `503 Service Unavailable`, `504 Gateway Timeout` |

```js
function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, { 'content-type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(payload));
}

// Tạo đơn hàng thành công -> 201, không phải 200
sendJson(res, 201, { id: 'ord_123', status: 'created' });
```

## Idempotency: Điều gì xảy ra khi một request bị gửi lặp lại?

Giả sử người dùng bấm nút "Xác nhận" trên điện thoại trong thang máy, mạng chập chờn khiến ứng dụng tự động gửi lại đúng request đó 3 lần.

Một method có tính **Idempotent** nghĩa là: **gọi 1 lần hay gọi lặp lại 5 lần giống hệt nhau, trạng thái cuối cùng trên server vẫn y như nhau**.
- **`GET`, `PUT`, `DELETE` là Idempotent**: đọc thông tin 5 lần không đổi dữ liệu; đặt `PUT /users/1` thành `{ name: 'An' }` 5 lần thì kết quả vẫn là `'An'`; xóa `/orders/9` lần đầu mất đơn, lần 2–5 trả `404` nhưng trạng thái hệ thống vẫn là "đơn 9 không tồn tại".
- **`POST` KHÔNG Idempotent**: gửi `POST /orders` 3 lần sẽ tạo ra **3 đơn hàng riêng biệt** (hoặc trừ tiền 3 lần!). Vì vậy khi làm thanh toán hoặc tạo đơn với `POST`, hệ thống thực tế thường yêu cầu client gửi kèm một mã `Idempotency-Key` trong header để server nhận ra các lần gửi trùng.

## Chốt kiến thức – Ghi vào vở

- Dùng đúng status code (`200/201/204`, `304`, `400/401/403/404/409/429`, `500/503`) thay vì trả `200 OK` kèm cờ lỗi trong JSON.
- `GET`, `PUT`, `DELETE` có tính idempotent (gọi lặp lại giữ nguyên trạng thái đích); `POST` không idempotent.

**Đọc thêm:** [MDN: HTTP Status Codes](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status) · [MDN: HTTP Methods](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Methods)
