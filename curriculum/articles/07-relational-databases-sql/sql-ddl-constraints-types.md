# Tạo bảng và ràng buộc dữ liệu

Nhiều lập trình viên chỉ kiểm tra dữ liệu hợp lệ ở tầng JavaScript/API (ví dụ `if (stock >= 1)`), rồi bỏ trống mọi ràng buộc khi tạo bảng trong SQL. Nhưng khi hai request chạy song song cùng lúc (*race condition*) hoặc có một script khác ghi thẳng vào database, chỉ có **ràng buộc (constraints) ở tầng Database** mới là chốt chặn cuối cùng bảo vệ dữ liệu không bị hỏng.

## Bốn ràng buộc thiết yếu khi `CREATE TABLE`

- **`NOT NULL`**: bắt buộc phải có giá trị, không được bỏ trống.
- **`UNIQUE`**: không cho phép trùng lặp giữa các dòng (ví dụ `email`, `slug`).
- **`CHECK (...)`**: kiểm tra điều kiện logic ngay trong SQL (ví dụ `CHECK (price >= 0)` hoặc `CHECK (stock >= 0)`).
- **`FOREIGN KEY ... REFERENCES ...`**: đảm bảo giá trị tham chiếu thực sự tồn tại ở bảng cha.

```sql
CREATE TABLE products (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  sku TEXT NOT NULL UNIQUE,
  price_cents INTEGER NOT NULL CHECK (price_cents >= 0),
  stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0)
);
```

## Lưu tiền tệ bằng `INTEGER` (đơn vị nhỏ nhất), KHÔNG dùng `REAL`/`FLOAT`

Hãy thử gõ `0.1 + 0.2` trong JavaScript — kết quả là `0.30000000000000004`! Các kiểu số thực dấu phẩy động (`REAL`, `FLOAT`, `DOUBLE`) trong SQL cũng gặp đúng sai số nhị phân tương tự. Với tiền tệ hoặc số đếm, hãy lưu bằng **`INTEGER` theo đơn vị nhỏ nhất** (ví dụ VNĐ, hoặc `cents` thay vì đô-la lẻ; trên PostgreSQL có thể dùng `NUMERIC`/`DECIMAL` cho số thập phân chính xác).

## Chốt kiến thức – Ghi vào vở

- Dùng `NOT NULL`, `UNIQUE`, `CHECK` và `FOREIGN KEY` để database tự bảo vệ tính đúng đắn dữ liệu ngay cả khi API gặp race condition.
- Lưu tiền và số đếm bằng `INTEGER` theo đơn vị nhỏ nhất (hoặc `NUMERIC`) thay vì `REAL`/`FLOAT` để tránh sai số dấu phẩy động.

**Đọc thêm:** [SQLite: CREATE TABLE](https://www.sqlite.org/lang_createtable.html) · [SQLite: Datatypes](https://www.sqlite.org/datatype3.html)
