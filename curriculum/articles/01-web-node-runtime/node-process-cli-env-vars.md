# Tham số dòng lệnh và biến môi trường

Khi chạy một chương trình backend hay một công cụ dòng lệnh (CLI), bạn không thể sửa cứng cổng `3000` hay mật khẩu database trực tiếp trong code. Mỗi môi trường — máy cá nhân, máy test, server thật — có cấu hình và thông số khác nhau.

Node.js cung cấp hai kênh truyền thông tin từ bên ngoài vào chương trình thông qua đối tượng toàn cục `process` (hoặc `import process from 'node:process'`): **tham số dòng lệnh (`process.argv`)** và **biến môi trường (`process.env`)**.

## Đọc tham số dòng lệnh với `process.argv`

Giả sử bạn chạy lệnh sau trong terminal:

```sh
node greet.js Alice --upper
```

Bên trong `greet.js`, mảng `process.argv` chứa toàn bộ chuỗi của lệnh đó:

```js
import process from 'node:process';

console.log(process.argv);
```

```output
[
  '/usr/local/bin/node',
  '/workspace/greet.js',
  'Alice',
  '--upper'
]
```

Hai phần tử đầu tiên luôn là đường dẫn tới file thực thi `node` và đường dẫn tới file script đang chạy. Do đó, các tham số mà người dùng thực sự truyền vào luôn bắt đầu từ vị trí thứ 2: `process.argv.slice(2)`.

```js
const args = process.argv.slice(2);
const name = args[0] ?? 'bạn';
const isUpper = args.includes('--upper');

const message = `Xin chào, ${name}!`;
console.log(isUpper ? message.toUpperCase() : message);
```

Nếu CLI có nhiều cờ phức tạp dạng `--port 8080` hoặc `-v`, thay vì tự tách chuỗi dễ sai, Node.js có sẵn hàm `parseArgs` trong `node:util` để phân tích an toàn và gọn gàng.

## Biến môi trường qua `process.env` — luôn là chuỗi!

`process.env` chứa các biến môi trường mà hệ điều hành hoặc file `.env` truyền vào. Có một cái bẫy rất phổ biến ở đây: **mọi giá trị trong `process.env` đều là `string` (hoặc `undefined`)**, kể cả khi bạn đặt `PORT=8080` hay `DEBUG=true`.

```js
import process from 'node:process';

// Giả sử ENV có PORT="8080" và ENABLE_CACHE="false"
const rawPort = process.env.PORT ?? '3000';
const port = Number(rawPort);

// Cẩn thận: Boolean("false") trong JS vẫn là true!
const enableCache = process.env.ENABLE_CACHE === 'true';

console.log({ port, typeOfPort: typeof port, enableCache });
```

```output
{ port: 8080, typeOfPort: 'number', enableCache: false }
```

Cách làm sạch và an toàn nhất là **parse và kiểm tra toàn bộ `process.env` một lần duy nhất lúc ứng dụng khởi động** (thường gom vào một file `config.js`). Nếu thiếu biến bắt buộc hoặc sai định dạng (ví dụ `PORT=abc`), hãy ném lỗi rõ ràng ngay từ đầu thay vì để server chạy lên rồi mới hỏng giữa chừng.

Với môi trường local, bạn có thể lưu biến môi trường trong file `.env` và nạp thẳng bằng Node 20+ mà không cần cài thêm thư viện ngoài:

```sh
node --env-file=.env server.js
```

Tuyệt đối **không commit file `.env` chứa secret (mật khẩu, API key, JWT secret)** lên Git — luôn đưa `.env` vào `.gitignore` và chỉ commit file mẫu `.env.example` không chứa giá trị thật.

## Thoát chương trình đúng cách với `process.exitCode`

Khi một lệnh CLI gặp lỗi tham số hoặc cấu hình không hợp lệ, hệ điều hành dựa vào **exit code** để biết lệnh thành công (`0`) hay thất bại (khác `0`, thường là `1`).

Nhiều người hay gọi `process.exit(1)` ngay lập tức, nhưng `process.exit()` cắt ngang tiến trình ngay tức thì — các dòng `console.log` hoặc thao tác ghi file đang chờ trong buffer có thể chưa kịp hoàn tất. Thay vào đó, hãy gán `process.exitCode = 1` và để hàm kết thúc tự nhiên:

```js
import process from 'node:process';

const port = Number(process.env.PORT ?? '3000');
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  console.error('PORT không hợp lệ:', process.env.PORT);
  process.exitCode = 1;
} else {
  console.log('Sẵn sàng chạy ở cổng', port);
}
```

## Chốt kiến thức – Ghi vào vở

- Tham số người dùng truyền vào CLI nằm từ `process.argv.slice(2)`; CLI nhiều cờ nên dùng `parseArgs` từ `node:util`.
- Mọi giá trị trong `process.env` đều là `string` hoặc `undefined` — luôn parse và validate một lần lúc khởi động.
- Dùng `node --env-file=.env` ở local và luôn đưa `.env` vào `.gitignore` để không lộ secrets.
- Ưu tiên gán `process.exitCode = 1` thay vì gọi `process.exit(1)` đột ngột để tránh làm mất log hoặc dữ liệu đang ghi dở.

## Đọc thêm

- [Node.js: Process](https://nodejs.org/api/process.html)
