# Tham số truy vấn

Tham số truy vấn (**Query Parameters** — phần đứng sau dấu `?` như `/products?page=2&limit=20&sort=price`) là công cụ chính cho tìm kiếm, lọc và phân trang trong API.

Nếu bạn từng dùng Express 4, có hai thay đổi lớn trong **Express 5** về `req.query` mà bạn cần biết ngay để không bị bất ngờ.

## Express 5 dùng query parser `"simple"` và `req.query` là read-only

1. **Mặc định là `"simple"` (không phân tích nested object)**: ở Express 4, gửi `?filter[status]=active` tự động biến thành object lồng `{ filter: { status: 'active' } }` (thông qua `qs`), đôi khi gây lỗ hổng *prototype pollution* hoặc tốn CPU với query độc hại. Ở Express 5, mặc định là parser `"simple"` (tương đương `URLSearchParams`): key `'filter[status]'` giữ nguyên là chuỗi phẳng. Nếu thực sự cần nested query, bạn phải bật tường minh `app.set('query parser', 'extended')`.
2. **`req.query` là getter chỉ đọc (read-only)**: trong Express 5, bạn **không thể** gán đè `req.query = ...` như trước nữa; mỗi lần đọc `req.query`, Express tính toán từ URL gốc. Muốn lưu dữ liệu đã chuẩn hóa, hãy tạo một biến mới hoặc gắn vào `res.locals`.

## Chuẩn hóa phân trang và bộ lọc an toàn

Người dùng hoàn toàn có thể gửi `?limit=9999999` hoặc `?limit=-5` hoặc lặp tham số `?limit=10&limit=20` (lúc đó `req.query.limit` là một **mảng** chứ không phải chuỗi!). Luôn kiểm tra kiểu `string`, ép số nguyên và kẹp trong khoảng hợp lý:

```js
export function parsePagination(query, maxLimit = 100) {
  const rawPage = typeof query.page === 'string' ? Number(query.page) : 1;
  const rawLimit = typeof query.limit === 'string' ? Number(query.limit) : 20;

  const page = Number.isInteger(rawPage) && rawPage >= 1 ? rawPage : 1;
  const limit =
    Number.isInteger(rawLimit) && rawLimit >= 1 ? Math.min(rawLimit, maxLimit) : 20;

  return { page, limit, offset: (page - 1) * limit };
}
```

Với tham số `sort` hoặc `filter`, tuyệt đối không nối thẳng giá trị từ `req.query.sort` vào câu SQL (`ORDER BY ...`). Hãy đối chiếu qua một **allowlist** các cột hợp lệ (ví dụ `new Set(['created_at', 'price'])`).

## Chốt kiến thức – Ghi vào vở

- Express 5 mặc định dùng query parser `"simple"` (phẳng, an toàn) và biến `req.query` thành read-only getter.
- Kiểm tra `typeof value === 'string'` (tránh trường hợp client gửi lặp key thành mảng), ép số nguyên và kẹp `1 <= limit <= maxLimit`.
- Luôn dùng allowlist cho `sort` và `filter` thay vì tin tưởng chuỗi từ `req.query`.

**Đọc thêm:** [Express 5 Migration Guide](https://expressjs.com/en/guide/migrating-5/) · [Express 5 Request API](https://expressjs.com/en/5x/api/)
