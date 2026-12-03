# Tách route, controller và service

Một sai lầm rất hay gặp khi mới viết backend bằng Express là đặt cả câu lệnh SQL, logic tính tiền giảm giá, kiểm tra tồn kho và `res.status(201).json(...)` chung vào một hàm route. Kết quả là khi muốn viết unit test cho logic tính giảm giá, bạn buộc phải dựng cả HTTP server; còn khi muốn tái sử dụng logic đó cho một CLI job hoặc queue worker, bạn lại phải copy-paste code!

Giải pháp là phân tách trách nhiệm theo kiến trúc phân lớp rõ ràng:

```mermaid
flowchart LR
  R["Route (Định tuyến URL)"] --> C["Controller (Dịch HTTP req/res)"]
  C --> S["Service (Logic nghiệp vụ thuần)"]
  S --> D["Repository (Truy vấn Database)"]
```

## Vai trò của từng lớp

- **Route**: chỉ ánh xạ method + path + middleware (validation, auth) tới Controller.
- **Controller**: đọc dữ liệu từ `req` (`params`, `query`, `body`), gọi Service, rồi chuyển kết quả thành HTTP status code + JSON qua `res`.
- **Service**: chứa toàn bộ quy tắc nghiệp vụ (tính giá, kiểm tra điều kiện, tạo đơn). **Tuyệt đối không truyền `req` hay `res` vào Service!** Nhờ vậy Service chỉ là JavaScript thuần, cực kỳ dễ unit test và dùng lại được ở mọi nơi.
- **Repository**: lo việc đọc/ghi với database (SQL/NoSQL), trả về dữ liệu sạch cho Service.

```js
// orderService.js — không biết gì về HTTP hay Express
export function createOrderService(orderRepo) {
  return {
    async placeOrder({ userId, amount }) {
      if (amount <= 0) {
        const err = new Error('Số tiền phải lớn hơn 0');
        err.statusCode = 400;
        throw err;
      }
      return orderRepo.insert({ userId, amount });
    },
  };
}
```

```js
// orderController.js — chỉ dịch giữa HTTP và Service
export function createOrderController(orderService) {
  return {
    async create(req, res) {
      const order = await orderService.placeOrder({
        userId: req.user.id,
        amount: req.body.amount,
      });
      return res.status(201).json(order);
    },
  };
}
```

Nhờ truyền `orderRepo` vào `createOrderService(orderRepo)` (*dependency injection* đơn giản), khi viết unit test cho `placeOrder`, bạn chỉ cần truyền một object `orderRepo` giả trong RAM mà không cần mở kết nối PostgreSQL hay chạy HTTP server.

## Chốt kiến thức – Ghi vào vở

- **Route** gắn đường dẫn, **Controller** dịch HTTP (`req`/`res`), **Service** xử lý nghiệp vụ thuần, **Repository** truy cập database.
- Không truyền `req` hoặc `res` vào Service để giữ logic độc lập với HTTP.
- Tiêm Repository vào Service qua tham số giúp viết unit test nhanh và sạch.

**Đọc thêm:** [Express Routing](https://expressjs.com/en/guide/routing/) · [Node.js: Test runner](https://nodejs.org/api/test.html)
