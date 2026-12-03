# Đường dẫn và thông tin hệ thống

Một lỗi kinh điển khi viết code Node.js trên macOS hoặc Linux là tự nối đường dẫn bằng dấu gạch chéo `'/'`: `const file = dir + '/' + name`. Đoạn code đó chạy bình thường trên máy bạn, nhưng sang Windows (vốn dùng `'\'`) hoặc khi `dir` đã có sẵn dấu `'/'` ở cuối thì đường dẫn trở nên méo mó hoặc hỏng hẳn.

Node.js giải quyết vấn đề này bằng hai module chuẩn: `node:path` để thao tác đường dẫn đúng theo từng hệ điều hành, và `node:os` để đọc thông tin phần cứng/hệ thống đang chạy.

## Làm việc với đường dẫn bằng `node:path`

Hai hàm bạn sẽ dùng thường xuyên nhất là `path.join()` và `path.resolve()`. Nhìn qua chúng khá giống nhau, nhưng mục đích khác hẳn:

- `path.join(...parts)`: ghép các đoạn đường dẫn lại với nhau và chuẩn hóa (rút gọn `.`, `..`, bỏ dấu gạch chéo thừa) theo chuẩn của hệ điều hành hiện tại.
- `path.resolve(...parts)`: biến chuỗi đường dẫn thành **đường dẫn tuyệt đối** (nếu chưa bắt đầu từ gốc, nó lấy thư mục làm việc hiện tại làm điểm tựa).

```js
import path from 'node:path';

const joined = path.join('uploads', 'avatars/', '../temp', 'user-1.png');
const resolved = path.resolve('uploads', 'user-1.png');
const info = path.parse('/var/log/app/error.log');

console.log({ joined, resolved, name: info.name, ext: info.ext });
```

```output
{
  joined: 'uploads/temp/user-1.png',
  resolved: '/workspace/uploads/user-1.png',
  name: 'error',
  ext: '.log'
}
```

Nếu bạn chạy trên Windows nhưng cần tạo đường dẫn chuẩn URL/Linux (ví dụ cho Docker hay đường dẫn web), hãy dùng `path.posix.join(...)` thay vì viết tay `'/'`.

## Cẩn thận lỗ hổng Path Traversal khi nhận tên file từ người dùng

Giả sử API của bạn cho phép tải file trong thư mục `/app/public` dựa vào tên file người dùng gửi lên. Kẻ xấu không gửi `avatar.png`, mà gửi `../../etc/passwd`. Nếu bạn chỉ dùng `path.join('/app/public', userInput)`, kết quả sẽ thoát ra khỏi thư mục `public`!

Nhiều người nghĩ dùng `path.basename(userInput)` là đủ, nhưng đôi khi ứng dụng thật sự cần cho phép thư mục con hợp lệ như `2026/avatar.png`. Cách kiểm tra đúng chuẩn là `path.resolve()` cả thư mục gốc lẫn đường dẫn đích, rồi kiểm tra xem đường dẫn đích có nằm gọn bên trong thư mục gốc hay không:

```js
import path from 'node:path';

function resolveSafePath(rootDir, userInput) {
  const root = path.resolve(rootDir);
  const target = path.resolve(root, userInput);

  if (target !== root && !target.startsWith(root + path.sep)) {
    throw new Error('Đường dẫn vượt ra ngoài thư mục cho phép');
  }
  return target;
}

console.log(resolveSafePath('/app/public', 'images/logo.png'));
```

```output
/app/public/images/logo.png
```

Chú ý chi tiết `root + path.sep` ở điều kiện `startsWith`: nếu thiếu `path.sep`, một thư mục tên `/app/public-secret` vẫn có thể qua mặt kiểm tra đối với `/app/public`!

## Đọc thông tin hệ thống với `node:os`

Module `node:os` cho bạn biết máy chủ đang chạy thuộc nền tảng nào, có bao nhiêu nhân CPU khả dụng, hoặc thư mục tạm nằm ở đâu:

```js
import os from 'node:os';

console.log({
  platform: os.platform(),             // 'darwin', 'linux', 'win32'
  arch: os.arch(),                     // 'arm64', 'x64'
  workers: os.availableParallelism(),  // số luồng song song khuyến nghị
  tempDir: os.tmpdir(),                // thư mục tạm của OS
});
```

Trong Node.js hiện đại, `os.availableParallelism()` được ưu tiên hơn `os.cpus().length` khi tính số worker tối ưu vì nó tôn trọng giới hạn CPU của container (như Docker/Kubernetes). Ngoài ra, hãy nhớ rằng mọi thông tin từ `node:os` chỉ mang tính **mô tả môi trường**, không dùng làm cơ chế bảo mật hay xác thực danh tính máy.

## Chốt kiến thức – Ghi vào vở

- Dùng `node:path` (`join`, `resolve`, `parse`) thay vì nối chuỗi `'/'` thủ công; cần chuẩn POSIX cố định thì dùng `path.posix`.
- Chống path traversal bằng cách `path.resolve()` cả `root` và `target`, rồi kiểm tra `target.startsWith(root + path.sep)`.
- Dùng `node:os` để lấy `platform()`, `arch()`, `tmpdir()` và `availableParallelism()` (tính số worker chuẩn xác hơn trong container).

## Đọc thêm

- [Node.js: Path](https://nodejs.org/api/path.html)
- [Node.js: OS](https://nodejs.org/api/os.html)
