# Đọc file: đồng bộ hay bất đồng bộ?

Đọc một file cấu hình hay ghi log là việc quen thuộc nhất khi làm việc với hệ thống tệp qua module `node:fs`. Nhưng ngay ở bước đầu tiên, Node.js đặt trước mặt bạn hai lựa chọn cho cùng một thao tác: `fs.readFileSync` (đồng bộ) và `fs.readFile` (bất đồng bộ). Chọn sai chỗ có thể làm cả server đứng hình.

## Tại sao `readFileSync` làm chậm cả server?

Khi gọi `fs.readFileSync()`, luồng chính (Event Loop) của Node.js phải **đứng yên chờ** hệ điều hành đọc xong toàn bộ file từ ổ đĩa rồi mới chạy tiếp dòng code kế tiếp.

```js
import fs from 'node:fs';

// Đồng bộ: chặn Event Loop cho tới khi đọc xong
const configText = fs.readFileSync('./config.json', 'utf8');
console.log('Độ dài cấu hình:', configText.length);
```

Với một **script CLI ngắn** hoặc **lúc server mới khởi động** (đọc file cấu hình một lần trước khi mở cổng nhận request), dùng `*Sync` rất gọn và hợp lý. Nhưng nếu đặt `readFileSync` bên trong một route HTTP đang phục vụ hàng trăm người dùng cùng lúc, mọi request khác đều bị kẹt cứng trong lúc chờ đĩa cứng phản hồi.

## Đọc bất đồng bộ theo kiểu Callback (`error-first`)

Để không chặn Event Loop, `fs.readFile()` giao việc đọc file cho lớp I/O bên dưới và trả quyền điều khiển ngay cho JavaScript chạy việc khác. Khi đọc xong, Node gọi hàm callback bạn truyền vào:

```js
import fs from 'node:fs';

fs.readFile('./missing.txt', 'utf8', (err, data) => {
  if (err) {
    if (err.code === 'ENOENT') {
      console.log('File không tồn tại, dùng giá trị mặc định.');
      return;
    }
    throw err;
  }
  console.log('Nội dung:', data);
});

console.log('Dòng này chạy trước khi đọc file xong!');
```

```output
Dòng này chạy trước khi đọc file xong!
File không tồn tại, dùng giá trị mặc định.
```

Chú ý hai quy ước kinh điển của Node.js ở đây:
1. **Error-first callback**: tham số đầu tiên luôn là `err` (`null` nếu thành công), tham số thứ hai mới là dữ liệu `data`. Luôn kiểm tra `if (err)` trước khi chạm vào `data`.
2. **Encoding**: nếu bạn truyền `'utf8'`, `data` trả về là `string`; nếu **bỏ trống** encoding, `data` trả về là `Buffer` nhị phân.

| Cách đọc | Hành vi Event Loop | Khi nào nên dùng |
|---|---|---|
| `fs.readFileSync` | Chặn main thread tới khi xong | Script CLI, đọc cấu hình một lần lúc khởi động |
| `fs.readFile` (callback) | Không chặn, trả kết quả qua `(err, data)` | Hiểu API nền tảng & đọc code cũ |
| `fs/promises` (`await readFile`) | Không chặn, dùng được `async/await` | Code ứng dụng & server hiện đại (bài tiếp theo) |

## Chốt kiến thức – Ghi vào vở

- `readFileSync` chặn toàn bộ Event Loop — chỉ dùng ở CLI script hoặc lúc khởi động app, tránh dùng trong request handler.
- Callback trong `node:fs` theo chuẩn **error-first** `(err, data)`: luôn kiểm tra `err` (ví dụ `err.code === 'ENOENT'`) trước khi dùng `data`.
- Không truyền encoding (`'utf8'`) thì `readFile` trả về `Buffer` thay vì `string`.

## Đọc thêm

- [Node.js: File system](https://nodejs.org/api/fs.html)
