# Quản lý phiên bản API

API của bạn chạy ổn định và có hàng nghìn ứng dụng mobile đang gọi vào `/api/v1/orders`. Một ngày, bạn cần đổi tên trường `total` thành `totalCents` và thay đổi cấu trúc object `customer`. Nếu sửa thẳng trên `/api/v1/orders`, toàn bộ app trên máy người dùng chưa kịp cập nhật sẽ sập ngay lập tức!

## Khi nào cần tăng Version (`/api/v2`)?

- **Không cần đổi version** (*backward-compatible*): thêm một endpoint mới, hoặc thêm một field tùy chọn mới vào response (client cũ chỉ đọc những field nó biết và bỏ qua field mới).
- **Bắt buộc tăng major version (`/api/v2`)** (*breaking change*): xóa hoặc đổi tên field đang có, đổi kiểu dữ liệu (từ `number` sang `string`), hoặc thay đổi ý nghĩa của HTTP status code.

## Envelope Response gọn nhẹ và nhất quán

Thay vì mỗi endpoint trả một kiểu cấu trúc khác nhau, hãy thống nhất một khung (**envelope**) đơn giản cho toàn bộ API:

```js
// Thành công (kèm status 200 hoặc 201)
res.status(200).json({
  data: { id: 'ord_1', totalCents: 150000 },
  meta: { page: 1, limit: 20 }, // tùy chọn cho danh sách
});

// Thất bại (luôn đi kèm đúng status 4xx/5xx, KHÔNG dùng 200 OK!)
res.status(400).json({
  error: {
    code: 'VALIDATION_ERROR',
    message: 'Số lượng phải lớn hơn 0',
    requestId: req.requestId,
  },
});
```

Nhờ cấu trúc nhất quán `{ data }` / `{ error: { code, message, requestId } }`, frontend và mobile app chỉ cần viết một bộ xử lý response dùng chung cho toàn bộ ứng dụng.

## Chốt kiến thức – Ghi vào vở

- Chỉ tăng major version (`/api/v2`) khi có breaking change; thêm field tùy chọn mới không cần đổi version.
- Thống nhất envelope gọn nhẹ `{ data }` khi thành công và `{ error: { code, message, requestId } }` khi lỗi, luôn đi kèm đúng HTTP status code.

**Đọc thêm:** [MDN: HTTP Status](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status) · [Google Cloud: API Versioning](https://cloud.google.com/blog/products/api-management/api-design-which-version-of-versioning-is-right-for-you)
