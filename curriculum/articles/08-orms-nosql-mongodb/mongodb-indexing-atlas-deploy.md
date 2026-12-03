# Index và triển khai MongoDB

Cũng giống như SQL, một collection MongoDB không có index sẽ phải quét toàn bộ tài liệu (`COLLSCAN`) mỗi khi bạn tìm kiếm hay sắp xếp. Khi đưa ứng dụng lên MongoDB Atlas ở môi trường production, có hai việc bạn cần làm chuẩn ngay từ đầu: thiết kế đúng **Compound Index** và quản lý vòng đời **`MongoClient`**.

## Compound Index theo quy tắc ESR (Equality → Sort → Range)

Giả sử API của bạn thường xuyên lấy danh sách bài viết của một người dùng, sắp xếp mới nhất trước:
`collection.find({ ownerId, status: 'published' }).sort({ createdAt: -1 })`.

Một compound index đặt đúng thứ tự sẽ giúp MongoDB vừa lọc nhanh vừa trả kết quả đã sắp xếp sẵn mà không cần sort trong RAM:

```js
await posts.createIndex({ ownerId: 1, status: 1, createdAt: -1 });
```

Nhớ thứ tự **ESR**: các trường so sánh bằng (**E**quality: `ownerId`, `status`) đứng trước, tiếp theo là trường sắp xếp (**S**ort: `createdAt: -1`), cuối cùng mới tới trường lọc khoảng (**R**ange: `$gt`, `$lt`).

## Kết nối MongoDB Atlas an toàn với một `MongoClient` dùng chung

Giống như `Pool` của PostgreSQL hay `PrismaClient`, hãy khởi tạo **một `MongoClient` duy nhất** khi ứng dụng khởi động, đọc `MONGODB_URI` từ biến môi trường, và đóng bằng `client.close()` khi nhận tín hiệu tắt server (`SIGTERM`/`SIGINT`). Tuyệt đối không in `MONGODB_URI` ra log vì chuỗi kết nối chứa sẵn username và password của database!

## Chốt kiến thức – Ghi vào vở

- Compound index `{ ownerId: 1, createdAt: -1 }` giúp lọc `ownerId` và sắp xếp `createdAt` hiệu quả mà không phải sort thủ công trong RAM.
- Dùng chung một `MongoClient` cho cả vòng đời ứng dụng, đọc URI từ biến môi trường và không bao giờ log URI chứa mật khẩu.

**Đọc thêm:** [MongoDB: Compound Indexes](https://www.mongodb.com/docs/manual/core/indexes/index-types/index-compound/) · [MongoDB Atlas: Connect](https://www.mongodb.com/docs/atlas/connect-to-database-deployment/)
