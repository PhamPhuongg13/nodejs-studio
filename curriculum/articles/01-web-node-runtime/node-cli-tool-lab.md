# Thực hành: Công cụ kiểm tra hệ thống

Ở các bài trước trong Module 01, bạn đã làm quen từng mảnh ghép rời rạc: đọc `process.argv`, kiểm tra `process.env`, xử lý đường dẫn an toàn bằng `node:path`, tạo mã định danh bằng `node:crypto` và quản lý exit code. Bài thực hành này ghép tất cả lại thành một công cụ dòng lệnh (CLI) gọn gàng, dễ test và an toàn.

## Tách logic thuần khỏi phần đọc/ghi Terminal

Sai lầm phổ biến nhất khi viết CLI là nhồi `process.argv`, `console.log` và `process.exitCode` vào chung một hàm lớn. Làm vậy rất khó viết test tự động vì mỗi lần test lại phải giả lập cả tiến trình terminal.

Thay vào đó, hãy chia CLI thành hai lớp rõ ràng:
1. **Lớp logic thuần (pure functions)**: nhận mảng `argv` (hoặc chuỗi lệnh), phân tích tham số, kiểm tra hợp lệ và trả về dữ liệu (hoặc ném lỗi rõ ràng).
2. **Lớp I/O ở rìa ngoài**: lấy `process.argv.slice(2)`, gọi lớp logic thuần, in kết quả (hoặc JSON nếu chạy trong pipeline) và đặt `process.exitCode = 1` nếu có lỗi.

```js
// parser.js — logic thuần, không phụ thuộc process.argv hay console.log
export function parseAddCommand(argv) {
  const [command, ...rest] = argv;
  if (command !== 'add') {
    throw new Error('Lệnh hợp lệ duy nhất là "add <title>"');
  }

  const title = rest.join(' ').trim();
  if (!title) {
    throw new Error('Thiếu nội dung công việc');
  }

  return { command, title };
}
```

## Làm cho hàm tạo dữ liệu dễ kiểm thử (Dependency Injection)

Trong ứng dụng thật, mỗi task mới cần một `id` duy nhất tạo bởi `randomUUID()` và thời gian tạo `createdAt`. Nếu bạn gọi cứng `randomUUID()` bên trong hàm tạo task, bài test sẽ không thể đoán trước giá trị `id` để so sánh chính xác.

Giải pháp rất nhẹ nhàng: đặt `randomUUID` làm **giá trị mặc định của tham số** (*dependency injection* đơn giản):

```js
import { randomUUID } from 'node:crypto';

export function createTask(title, generateId = randomUUID) {
  return {
    id: generateId(),
    title: title.trim(),
    done: false,
  };
}

// Dùng thật: tự sinh UUID
console.log(createTask('Học Node.js'));

// Khi test: truyền hàm giả cố định để kiểm tra kết quả
console.log(createTask('Viết test', () => 'task-001'));
```

```output
{ id: 'f47ac10b-58cc-4372-a567-0e02b2c3d479', title: 'Học Node.js', done: false }
{ id: 'task-001', title: 'Viết test', done: false }
```

## An toàn khi CLI nhận đường dẫn hoặc chạy lệnh

Khi mở rộng CLI sang nhận đường dẫn file hoặc thư mục từ người dùng:
- Luôn dùng `path.resolve()` kết hợp kiểm tra `target.startsWith(root + path.sep)` để chặn đường dẫn thoát ra ngoài thư mục cho phép (`../../...`).
- Tuyệt đối **không** ghép thẳng tham số `argv` từ người dùng vào một chuỗi lệnh shell (ví dụ `exec(\`ls \${userInput}\`)`) vì sẽ mở ra lỗ hổng command injection. Nếu bắt buộc gọi tiến trình ngoài, hãy truyền mảng đối số riêng qua `execFile` hoặc `spawn`.

Khi kết thúc ở lớp ngoài cùng:

```js
import process from 'node:process';
import { parseAddCommand } from './parser.js';

try {
  const parsed = parseAddCommand(process.argv.slice(2));
  const task = createTask(parsed.title);
  console.log(JSON.stringify(task));
} catch (error) {
  console.error('Lỗi:', error.message);
  console.error('Cách dùng: node cli.js add <nội dung>');
  process.exitCode = 1;
}
```

In hướng dẫn sử dụng ngắn gọn khi người dùng gõ sai cú pháp và đặt `process.exitCode = 1` giúp công cụ của bạn hoạt động chuẩn xác cả khi người dùng chạy tay lẫn khi ghép vào script tự động.

## Chốt kiến thức – Ghi vào vở

- Tách phần parse/validate thuần túy ra khỏi `process.argv`, `console.log` và `process.exitCode` để dễ viết unit test.
- Truyền `generateId = randomUUID` làm tham số mặc định giúp production dùng UUID thật còn test kiểm soát được đầu ra.
- Kiểm tra đường dẫn người dùng bằng `path.resolve` + tiền tố `root + path.sep`; không bao giờ ghép `argv` vào chuỗi shell.
- Báo lỗi rõ kèm hướng dẫn sử dụng và gán `process.exitCode = 1` khi đầu vào sai.

## Đọc thêm

- [Node.js: Command-line API](https://nodejs.org/api/cli.html)
- [Node.js: Process](https://nodejs.org/api/process.html)
- [Node.js: Path](https://nodejs.org/api/path.html)
