# Quan hệ và giao dịch trong Prisma

Khi làm việc với các bảng liên kết trong Prisma, sự tiện lợi của `include` đôi khi dẫn tới hai rủi ro quen thuộc: tải thừa toàn bộ cột nhạy cảm (như `passwordHash`) hoặc quên dùng `tx` bên trong transaction.

## Chọn lọc trường bằng `select` và `include`

Mặc định `prisma.user.findUnique({ where: { id } })` lấy **mọi cột** của bảng `User`. Với các API công khai, hãy chủ động dùng `select` để chỉ trả đúng những cột cần thiết:

```js
const user = await prisma.user.findUnique({
  where: { id: userId },
  select: {
    id: true,
    name: true,
    orders: {
      select: { id: true, totalCents: true },
      orderBy: { createdAt: 'desc' },
      take: 10,
    },
  },
});
```

## Giao dịch nguyên tử với `$transaction(async (tx) => ...)`

Tương tự bài toán trừ kho ở Module 07, Prisma cung cấp `$transaction` để bọc nhiều thao tác trong cùng một transaction. Có hai quy tắc bắt buộc ở đây:
1. **Mọi truy vấn bên trong callback phải gọi qua `tx`**, không được gọi qua `prisma` bên ngoài (nếu gọi `prisma.*`, câu lệnh đó chạy ngoài transaction!).
2. Để chống oversell nguyên tử, dùng `tx.product.updateMany` kèm điều kiện `stock: { gte: qty }` và kiểm tra `result.count === 1`:

```js
await prisma.$transaction(async (tx) => {
  const updated = await tx.product.updateMany({
    where: { id: productId, stock: { gte: qty } },
    data: { stock: { decrement: qty } },
  });

  if (updated.count !== 1) {
    throw new Error('Không đủ tồn kho');
  }

  return tx.order.create({
    data: { userId, productId, quantity: qty },
  });
});
```

## Chốt kiến thức – Ghi vào vở

- Dùng `select`/`include` có chủ đích để tránh tải dư dữ liệu hoặc lộ cột nhạy cảm như `passwordHash`.
- Trong `$transaction(async (tx) => ...)`, mọi thao tác bắt buộc phải gọi qua `tx`; dùng `updateMany` kèm `{ gte: qty }` và kiểm tra `count === 1` để trừ kho nguyên tử.

**Đọc thêm:** [Prisma Transactions](https://www.prisma.io/docs/orm/v7/prisma-client/queries/transactions) · [Prisma Relations](https://www.prisma.io/docs/orm/v7/prisma-schema/data-model/relations)
