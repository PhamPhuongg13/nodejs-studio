# Đọc, ghi và tổng hợp trong MongoDB

Khi dùng driver chính thức `mongodb` trong Node.js, thao tác đọc/ghi tài liệu diễn ra dưới dạng JavaScript object gần gũi với JSON. Nhưng chính sự tự do đó lại tạo ra một lỗ hổng bảo mật đặc trưng của NoSQL nếu bạn đưa thẳng dữ liệu người dùng vào bộ lọc (**NoSQL Injection**).

## Thao tác CRUD an toàn và chống NoSQL Injection

Nếu bạn viết `collection.findOne({ email: req.body.email })` mà không kiểm tra `typeof req.body.email === 'string'`, kẻ xấu có thể gửi JSON `{ "email": { "$ne": null } }` — MongoDB sẽ hiểu là *"tìm bất kỳ user nào có email khác null"* và trả về tài khoản đầu tiên trong database!

Quy tắc bắt buộc:
- **Tuyệt đối không** truyền thẳng `req.body` hoặc `req.query` vào `filter` hay `$set`. Hãy trích xuất từng trường đã validate kiểu rõ ràng.
- Khi gọi `updateOne` hoặc `deleteOne`, đặt filter hẹp (ví dụ `{ _id, ownerId }`) và kiểm tra `result.matchedCount === 1` hoặc `result.deletedCount === 1`.

```js
const result = await orders.updateOne(
  { _id: orderId, ownerId: currentUserId },
  { $set: { status: 'cancelled' } }
);

if (result.matchedCount !== 1) {
  throw new Error('Không tìm thấy đơn hàng thuộc quyền sở hữu của bạn');
}
```

## Tổng hợp dữ liệu với Aggregation Pipeline

Thay vì kéo hàng chục nghìn document về Node.js để đếm, hãy dùng **Aggregation Pipeline** xử lý ngay trên MongoDB. Đặt `$match` lên **đầu tiên** để thu hẹp dữ liệu sớm (và tận dụng index), rồi mới tới `$group` và `$project`:

```js
const summary = await orders.aggregate([
  { $match: { status: 'paid' } },
  { $group: { _id: '$userId', totalSpent: { $sum: '$totalCents' }, count: { $sum: 1 } } },
  { $project: { _id: 0, userId: '$_id', totalSpent: 1, count: 1 } },
]).toArray();
```

## Chốt kiến thức – Ghi vào vở

- Không đưa `req.body`/`req.query` thô vào filter MongoDB để tránh NoSQL Injection; luôn kiểm tra `matchedCount`/`deletedCount`.
- Trong Aggregation Pipeline, luôn đặt `$match` ở bước đầu tiên trước `$group` và `$project` để giảm lượng dữ liệu quét.

**Đọc thêm:** [MongoDB: CRUD Operations](https://www.mongodb.com/docs/manual/crud/) · [MongoDB: Aggregation](https://www.mongodb.com/docs/manual/aggregation/)
