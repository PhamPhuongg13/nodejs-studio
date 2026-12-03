# Giao dịch và tính toàn vẹn

Hãy hình dung thao tác chuyển 500.000đ từ tài khoản A sang tài khoản B gồm hai câu SQL:
1. Trừ 500.000đ của tài khoản A.
2. Cộng 500.000đ cho tài khoản B.

Nếu câu 1 chạy xong mà ngay tích tắc đó server mất điện hoặc câu 2 bị lỗi ràng buộc, tiền của A đã bị trừ nhưng B chưa hề nhận được! **Transaction** sinh ra để gom nhiều câu SQL thành một khối **"tất cả cùng thành công, hoặc tất cả cùng hủy bỏ"** (*Atomicity*).

## `BEGIN` → `COMMIT` / `ROLLBACK`

```js
import { DatabaseSync } from 'node:sqlite';

function transfer(db, fromId, toId, amount) {
  db.exec('BEGIN IMMEDIATE');
  try {
    const deduct = db.prepare('UPDATE accounts SET balance = balance - ? WHERE id = ? AND balance >= ?').run(amount, fromId, amount);
    if (deduct.changes !== 1) throw new Error('Số dư không đủ');

    const credit = db.prepare('UPDATE accounts SET balance = balance + ? WHERE id = ?').run(amount, toId);
    if (credit.changes !== 1) throw new Error('Không tìm thấy tài khoản nhận');

    db.exec('COMMIT');
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}
```

## Hai nguyên tắc sống còn với Transaction

1. **Trong SQLite, dùng `BEGIN IMMEDIATE` khi có ghi dữ liệu**: `BEGIN` mặc định (*deferred*) chỉ lấy khóa đọc lúc đầu; nếu hai kết nối cùng đọc rồi mới xin nâng cấp lên khóa ghi, SQLite buộc phải hủy ngay một bên với lỗi `SQLITE_BUSY`. `BEGIN IMMEDIATE` giành quyền ghi ngay từ đầu nên tránh được xung đột nâng cấp khóa này.
2. **Giữ Transaction cực ngắn — tuyệt đối không `await fetch(...)` bên trong**: trong suốt lúc transaction đang mở, các dòng dữ liệu liên quan có thể bị khóa, khiến mọi request khác phải xếp hàng chờ. Hãy gọi API ngoài, tính toán và validate xong xuôi **trước**, rồi mới mở transaction chỉ để chạy nhanh các câu SQL và `COMMIT` ngay.

## Chốt kiến thức – Ghi vào vở

- Transaction (`BEGIN` / `COMMIT` / `ROLLBACK`) đảm bảo nhiều câu SQL cùng thành công hoặc cùng hoàn tác sạch sẽ.
- Trong SQLite, dùng `BEGIN IMMEDIATE` cho transaction có ghi để giảm lỗi xung đột khóa.
- Luôn `ROLLBACK` trong `catch`, giữ transaction ngắn nhất có thể và không bao giờ gọi `fetch()` hay I/O mạng bên trong transaction.

**Đọc thêm:** [SQLite: Transactions](https://www.sqlite.org/lang_transaction.html) · [PostgreSQL: Transaction Isolation](https://www.postgresql.org/docs/current/transaction-iso.html)
