# Thực hành: Đặt hàng và tồn kho

Bài lab cuối Module 07 giải quyết một bài toán thực tế kinh điển của backend thương mại điện tử: **chống bán quá số lượng tồn kho (oversell)** khi nhiều khách hàng cùng bấm nút "Mua ngay" cho món hàng cuối cùng trong cùng một tích tắc.

## Tại sao đọc rồi mới kiểm tra bằng `if` trong JavaScript sẽ bị Oversell?

Nếu bạn viết:
1. `SELECT stock FROM products WHERE id = 1` → thấy `stock = 1`.
2. `if (stock >= 1)` → cho qua.
3. `UPDATE products SET stock = stock - 1 WHERE id = 1`.

Khi hai request A và B đến cùng lúc, cả hai cùng đọc thấy `stock = 1` ở bước 1, cả hai đều qua được `if` ở bước 2, và cả hai cùng trừ 1 → `stock` tụt xuống `-1` (bán 2 đơn cho 1 món hàng)!

## Giải pháp nguyên tử: Trừ kho có điều kiện ngay trong `UPDATE` + Transaction

Thay vì kiểm tra ở JavaScript, hãy đẩy điều kiện `stock >= ?` **vào thẳng mệnh đề `WHERE` của câu `UPDATE`** và bọc chung với câu `INSERT INTO orders` bên trong một transaction `BEGIN IMMEDIATE`:

```js
export function placeOrder(db, { productId, userId, quantity }) {
  if (!Number.isInteger(quantity) || quantity <= 0) {
    throw new Error('Số lượng phải là số nguyên dương');
  }

  db.exec('BEGIN IMMEDIATE');
  try {
    // Trừ kho nguyên tử: chỉ thành công nếu tồn kho đủ ngay tại thời điểm ghi
    const updated = db
      .prepare('UPDATE products SET stock = stock - ? WHERE id = ? AND stock >= ?')
      .run(quantity, productId, quantity);

    if (updated.changes !== 1) {
      throw new Error('Sản phẩm không tồn tại hoặc không đủ tồn kho');
    }

    const order = db
      .prepare('INSERT INTO orders (user_id, product_id, quantity) VALUES (?, ?, ?)')
      .run(userId, productId, quantity);

    db.exec('COMMIT');
    return { orderId: Number(order.lastInsertRowid) };
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}
```

Vì `BEGIN IMMEDIATE` khóa quyền ghi tuần tự và `UPDATE ... WHERE stock >= ?` kiểm tra + trừ kho trong một thao tác nguyên tử duy nhất, nếu hai khách cùng mua 1 món hàng cuối cùng, người đến trước trừ được (`changes === 1`), người đến sau lập tức nhận `changes === 0` và `ROLLBACK` sạch sẽ — tồn kho không bao giờ bị âm!

## Chốt kiến thức – Ghi vào vở

- Dùng `UPDATE products SET stock = stock - ? WHERE id = ? AND stock >= ?` và kiểm tra `changes === 1` để chống oversell thay vì `SELECT` rồi `if` trong JavaScript.
- Bọc thao tác trừ kho và `INSERT orders` trong `BEGIN IMMEDIATE` ... `COMMIT`, luôn `ROLLBACK` trong `catch`.

**Đọc thêm:** [SQLite: Transactions](https://www.sqlite.org/lang_transaction.html) · [Node.js: SQLite API](https://nodejs.org/api/sqlite.html)
