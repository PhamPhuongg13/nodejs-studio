# Quản lý thư mục và ghi file an toàn

Khi một ứng dụng cần tạo thư mục lưu upload, đọc danh sách file, hoặc cập nhật một file JSON quan trọng đang có người khác đọc, những thao tác tưởng chừng đơn giản như `mkdir` hay `writeFile` lại có thể để lộ dữ liệu bị cắt nửa chừng nếu chương trình sập đúng lúc đang ghi.

## Tạo thư mục lồng nhau, đọc danh sách và phân biệt `stat` vs `lstat`

Để tạo một cây thư mục nhiều cấp (ví dụ `data/2026/12`) mà không báo lỗi nếu thư mục đã tồn tại sẵn, dùng `{ recursive: true }`:

```js
import { lstat, mkdir, readdir } from 'node:fs/promises';
import path from 'node:path';

await mkdir('./storage/logs/2026', { recursive: true });

const entries = await readdir('./storage/logs', { withFileTypes: true });
for (const entry of entries) {
  console.log(entry.name, entry.isDirectory() ? '(thư mục)' : '(tệp)');
}
```

Khi kiểm tra thông tin của một đường dẫn, Node có hai hàm dễ nhầm:
- `stat(target)`: nếu `target` là một **symbolic link** (symlink), `stat` sẽ đi theo link để kiểm tra file/thư mục đích.
- `lstat(target)`: kiểm tra **chính symlink đó** (`info.isSymbolicLink() === true`) mà không đi theo. Dùng `lstat` rất quan trọng khi kiểm tra bảo mật để tránh kẻ xấu đặt symlink trỏ ra ngoài thư mục cho phép.

## Ghi file nguyên tử (Atomic Write) với file tạm + `rename`

Giả sử bạn cập nhật trực tiếp file `state.json` bằng `writeFile`. Nếu mất điện hoặc process bị tắt khi mới ghi được 40% dung lượng, `state.json` sẽ bị hỏng (JSON cụt nửa chừng) và không đọc lại được nữa.

Kỹ thuật chuẩn để tránh rủi ro này là **Atomic Write** (ghi vào file tạm rồi mới đổi tên sang file đích):

1. Đảm bảo thư mục cha tồn tại (`mkdir(..., { recursive: true })`).
2. Ghi toàn bộ dữ liệu mới vào một file tạm nằm **trong cùng thư mục** với file đích (ví dụ `state.json.tmp-9f2a`).
3. Gọi `rename(tempPath, targetPath)`. Trên cùng một phân vùng/thư mục, hệ điều hành đổi con trỏ tên file gần như tức thời: tiến trình khác đọc `state.json` hoặc thấy bản cũ hoàn chỉnh, hoặc thấy bản mới hoàn chỉnh — **không bao giờ thấy file ghi dở**.
4. Nếu có lỗi ở bước ghi hoặc `rename`, dọn sạch file tạm trong `catch` bằng `unlink` rồi ném lại lỗi gốc.

```js
import { randomUUID } from 'node:crypto';
import { mkdir, rename, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';

export async function atomicWriteFile(targetPath, content) {
  const dir = path.dirname(targetPath);
  await mkdir(dir, { recursive: true });

  const tempPath = path.join(dir, `.${path.basename(targetPath)}.tmp-${randomUUID()}`);
  try {
    await writeFile(tempPath, content, 'utf8');
    await rename(tempPath, targetPath);
  } catch (error) {
    await unlink(tempPath).catch(() => {}); // Dọn rác file tạm nếu lỗi
    throw error;
  }
}
```

Tại sao file tạm bắt buộc phải nằm **cùng thư mục** (hoặc ít nhất cùng ổ đĩa/filesystem) với file đích? Vì `rename` chỉ mang tính tức thời trong cùng một filesystem; nếu đặt file tạm ở `/tmp` rồi `rename` sang `/var/app`, hệ điều hành có thể phải copy từng byte hoặc báo lỗi `EXDEV`.

## Chốt kiến thức – Ghi vào vở

- Dùng `mkdir(dir, { recursive: true })` để tạo nhiều cấp thư mục an toàn; dùng `readdir(dir, { withFileTypes: true })` để phân biệt file/thư mục mà không cần gọi thêm `stat`.
- `lstat()` kiểm tra chính symlink thay vì đi theo tới đích như `stat()`.
- Atomic write: ghi ra file tạm **cùng thư mục**, sau đó `rename()` sang đích để tránh hỏng dữ liệu khi crash giữa chừng.
- Luôn `unlink()` file tạm trong `catch` rồi ném lại lỗi gốc để không để sót rác.

## Đọc thêm

- [Node.js: File system](https://nodejs.org/api/fs.html)
