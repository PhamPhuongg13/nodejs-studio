# Tạo model với Mongoose

MongoDB bản thân không ép cấu trúc cố định cho từng collection. Nhưng trong ứng dụng thực tế, bạn vẫn muốn đảm bảo mọi `User` đều có `email` dạng chuỗi và mọi `Product` đều có `price >= 0`. **Mongoose** bổ sung lớp Schema và Model ở tầng ứng dụng Node.js để kiểm soát cấu trúc đó.

## Validator trong `updateOne` / `findOneAndUpdate`

Khi bạn gọi `await user.save()`, Mongoose tự động chạy toàn bộ các rule trong Schema (`required`, `min`, `enum`). Nhưng có một cái bẫy rất nhiều người dính: **mặc định `updateOne()` và `findOneAndUpdate()` KHÔNG chạy schema validator**!

Để không bị lọt dữ liệu sai khi cập nhật, luôn truyền `{ runValidators: true }` (và `new: true` nếu muốn nhận lại bản ghi sau khi sửa):

```js
const updated = await Product.findOneAndUpdate(
  { _id: productId },
  { $set: { price: newPrice } },
  { new: true, runValidators: true }
);
```

## Lưu ý khi viết Hook (`pre('save')`): Dùng `function ()`, KHÔNG dùng Arrow Function

Mongoose cho phép gắn hook chạy trước khi lưu (ví dụ chuẩn hóa email hoặc hash mật khẩu). Bên trong `schema.pre('save', ...)`, Mongoose gắn document hiện tại vào từ khóa **`this`**. Nếu bạn dùng arrow function `async () => { ... }`, `this` sẽ bị mất và trỏ sai ngữ cảnh!

```js
userSchema.pre('save', function () {
  if (this.isModified('email')) {
    this.email = this.email.trim().toLowerCase();
  }
});
```

Giữ hook thật gọn và thuần túy chuẩn hóa/ràng buộc cục bộ — tránh gọi API ngoài hay làm nghiệp vụ nặng bên trong Mongoose hook để code dễ theo dõi.

## Chốt kiến thức – Ghi vào vở

- Mongoose Schema kiểm tra dữ liệu ở tầng ứng dụng; khi dùng `updateOne` hoặc `findOneAndUpdate` phải bật `{ runValidators: true }`.
- Trong `pre('save')`, luôn dùng `function ()` thường (không dùng arrow function) để `this` trỏ đúng document, và giữ hook thật gọn nhẹ.

**Đọc thêm:** [Mongoose: Schemas](https://mongoosejs.com/docs/guide.html) · [Mongoose: Validation](https://mongoosejs.com/docs/validation.html)
