# Làm việc với SQLite trong Node.js

SQLite là cơ sở dữ liệu gọn nhẹ lưu toàn bộ dữ liệu trong một tệp duy nhất trên đĩa (hoặc `:memory:` trên RAM khi chạy test), không cần cài server database riêng. Trước đây muốn dùng SQLite trong Node.js bạn phải cài package ngoài như `better-sqlite3` kèm biên dịch C++. Từ Node 22.5+ và ổn định trên **Node.js 24 LTS**, module **`node:sqlite`** (`DatabaseSync`) đã được tích hợp thẳng vào Node!

## Mở kết nối, bật `foreign_keys` và chế độ `WAL`

```js
import { DatabaseSync } from 'node:sqlite';

const db = new DatabaseSync('./app.db');

// 1. Bắt buộc bật khóa ngoại trên mỗi kết nối
db.exec('PRAGMA foreign_keys = ON;');

// 2. Với DB file thật, bật WAL để đọc và ghi không chặn nhau gay gắt
db.exec('PRAGMA journal_mode = WAL;');

db.exec(`
  CREATE TABLE IF NOT EXISTS notes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL
  );
`);
```

Chế độ **WAL (*Write-Ahead Logging*)** cho phép nhiều người đọc đồng thời trong khi vẫn có người đang ghi, cải thiện rõ rệt hiệu năng cho ứng dụng web nhỏ và vừa dùng SQLite.

## Bốn thao tác chuẩn với `prepare()`

Mọi câu lệnh có tham số đều đi qua `db.prepare(sql)` với placeholder `?`:
- `.run(...params)`: dùng cho `INSERT`, `UPDATE`, `DELETE` — trả về `{ changes, lastInsertRowid }`.
- `.get(...params)`: lấy **1 dòng đầu tiên** (hoặc `undefined` nếu không có).
- `.all(...params)`: lấy **mảng tất cả các dòng** khớp.

```js
const insert = db.prepare('INSERT INTO notes (title) VALUES (?)');
const info = insert.run('Học node:sqlite');

const note = db.prepare('SELECT id, title FROM notes WHERE id = ?').get(info.lastInsertRowid);
console.log(note);
```

```output
{ id: 1, title: 'Học node:sqlite' }
```

## Chốt kiến thức – Ghi vào vở

- `node:sqlite` (`DatabaseSync`) tích hợp sẵn trong Node 24 với `exec()`, `prepare()`, `.run()`, `.get()`, `.all()` không cần cài thư viện ngoài.
- Luôn dùng placeholder `?` để bind tham số, bật `PRAGMA foreign_keys = ON` trên mỗi kết nối và dùng `WAL` cho DB file.

**Đọc thêm:** [Node.js: SQLite API](https://nodejs.org/api/sqlite.html) · [SQLite: Write-Ahead Logging (WAL)](https://www.sqlite.org/wal.html)
