# Đọc và ghi file với Promise

Viết nhiều thao tác đọc/ghi file lồng nhau bằng callback rất dễ tạo thành "callback hell" khó đọc và khó bắt lỗi gọn gàng. Node.js cung cấp sẵn **`node:fs/promises`** để bạn viết thao tác tệp bằng `async/await` sạch sẽ mà vẫn giữ Event Loop hoàn toàn thông thoáng.

## Đọc, ghi và nối thêm nội dung

Các hàm phổ biến nhất trong `node:fs/promises` là `readFile`, `writeFile` và `appendFile`:

```js
import { appendFile, readFile, writeFile } from 'node:fs/promises';

await writeFile('./notes.txt', 'Dòng 1\n', 'utf8');
await appendFile('./notes.txt', 'Dòng 2\n', 'utf8');

const content = await readFile('./notes.txt', 'utf8');
console.log(content.trim());
```

```output
Dòng 1
Dòng 2
```

Những điểm cần nhớ để tránh lỗi ngớ ngẩn trong thực tế:
- `writeFile` **mặc định ghi đè** toàn bộ file cũ (hoặc tạo file mới nếu chưa có). Nếu muốn giữ nội dung cũ và viết tiếp vào cuối, dùng `appendFile`.
- `writeFile` không có khóa tự động khi nhiều tiến trình hoặc nhiều request ghi vào **cùng một file cùng lúc** — hai lần ghi đè chồng lên nhau có thể làm hỏng dữ liệu.
- Nếu đường dẫn do người dùng gửi lên, luôn xác thực bằng `path.resolve()` + kiểm tra thư mục gốc trước khi truyền vào `readFile` hay `writeFile`.

## Bắt lỗi gọn với `try / catch` và đóng `FileHandle` đúng cách

Với `async/await`, bạn xử lý lỗi hệ thống tệp bằng `try / catch` quen thuộc thay vì kiểm tra `if (err)` ở mọi callback:

```js
import { readFile } from 'node:fs/promises';

async function readOptionalJson(filePath) {
  try {
    const raw = await readFile(filePath, 'utf8');
    return JSON.parse(raw);
  } catch (error) {
    if (error.code === 'ENOENT') return null; // File chưa tồn tại là hợp lệ
    throw error; // Lỗi khác (sai quyền, JSON hỏng) phải báo lên trên
  }
}
```

Khi cần mở file để đọc/ghi nhiều lần liên tiếp bằng `open()` (trả về một `FileHandle`), hệ điều hành chỉ cấp số lượng file descriptor có hạn. Nếu mở xong mà gặp lỗi giữa chừng rồi quên đóng, server sẽ sớm bị lỗi `EMFILE: too many open files`. Luôn đặt `await handle.close()` trong khối **`finally`** (hoặc dùng `await using` ở môi trường hỗ trợ):

```js
import { open } from 'node:fs/promises';

const handle = await open('./data.txt', 'r');
try {
  const info = await handle.stat();
  console.log('Kích thước (bytes):', info.size);
} finally {
  await handle.close();
}
```

## Chốt kiến thức – Ghi vào vở

- Dùng `node:fs/promises` (`readFile`, `writeFile`, `appendFile`) để dùng `async/await` mà không chặn Event Loop.
- `writeFile` mặc định ghi đè và không tự an toàn khi nhiều tác vụ ghi đồng thời vào một file.
- Khi dùng `try / catch`, phân biệt rõ lỗi chấp nhận được (như `ENOENT`) và lỗi thật cần ném lại.
- Mở `FileHandle` bằng `open()` luôn phải gọi `await handle.close()` trong `finally`.

## Đọc thêm

- [Node.js: fs/promises API](https://nodejs.org/api/fs.html#promises-api)
