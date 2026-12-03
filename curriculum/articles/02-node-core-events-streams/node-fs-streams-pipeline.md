# Xử lý file lớn với pipeline

Ở bài trước bạn đã thấy Stream giúp đọc/ghi theo từng chunk và có cơ chế backpressure. Nhưng trong thực tế, khi bạn nối nhiều bước lại với nhau — ví dụ đọc file lớn → lọc từng dòng → ghi ra file mới — dùng hàm `.pipe()` truyền thống tiềm ẩn một bẫy lớn: **`.pipe()` không tự chuyển tiếp lỗi và không tự đóng các stream còn lại khi có sự cố**.

Nếu stream ở giữa ném lỗi hoặc người dùng ngắt kết nối HTTP giữa chừng, stream đọc file phía trước vẫn có thể mở lơ lửng và gây rò rỉ file descriptor.

## Tại sao `pipeline()` từ `node:stream/promises` là lựa chọn mặc định?

Hàm `pipeline(source, ...transforms, destination)` giải quyết triệt để hai vấn đề cùng lúc:
1. Tự động điều phối **backpressure** giữa tất cả các bước trong đường ống.
2. Nếu **bất kỳ** stream nào lỗi hoặc kết thúc sớm, `pipeline()` tự động hủy và đóng sạch mọi stream còn lại, đồng thời reject Promise để bạn bắt gọn bằng `try / catch`.

```js
import { createReadStream, createWriteStream } from 'node:fs';
import { Transform } from 'node:stream';
import { pipeline } from 'node:stream/promises';

const toUpper = new Transform({
  transform(chunk, _encoding, callback) {
    callback(null, chunk.toString('utf8').toUpperCase());
  },
});

// Nối đọc -> biến đổi -> ghi một cách an toàn
await pipeline(
  createReadStream('./input.txt'),
  toUpper,
  createWriteStream('./output.txt')
);
```

Nếu `input.txt` không tồn tại hoặc `output.txt` hết quyền ghi, `await pipeline(...)` ném lỗi ngay lập tức và không để sót stream nào đang mở.

## Cẩn thận khi tách dòng qua các chunk: Giữ lại phần dư (`remainder`)

Một lỗi rất hay gặp khi xử lý file text lớn bằng `Transform` stream là giả sử mỗi `chunk` chứa trọn vẹn các dòng kết thúc bằng `\n`. Thực tế, một dòng có thể bị cắt làm đôi: nửa đầu nằm ở cuối `chunk 1`, nửa sau nằm ở đầu `chunk 2`.

Để không làm đứt gãy dòng, `Transform` stream cần giữ một biến `remainder`:
- Trong `_transform(chunk, encoding, callback)`: nối `remainder` cũ vào đầu chunk mới, tách theo `\n`, giữ lại phần tử cuối cùng (chưa gặp `\n`) vào `remainder`, và `this.push(...)` các dòng đã hoàn chỉnh.
- Trong `_flush(callback)`: khi nguồn đã đọc hết dữ liệu, xả nốt phần `remainder` cuối cùng (nếu không rỗng) trước khi kết thúc!

```js
import { Transform } from 'node:stream';
import { StringDecoder } from 'node:string_decoder';

export function createLineCounter() {
  const decoder = new StringDecoder('utf8');
  let remainder = '';

  return new Transform({
    readableObjectMode: true,
    transform(chunk, _encoding, callback) {
      const text = remainder + decoder.write(chunk);
      const lines = text.split('\n');
      remainder = lines.pop() ?? '';
      for (const line of lines) {
        this.push(line);
      }
      callback();
    },
    flush(callback) {
      const last = remainder + decoder.end();
      if (last.length > 0) {
        this.push(last);
      }
      callback();
    },
  });
}
```

## Chốt kiến thức – Ghi vào vở

- Dùng `fs/promises` (`readFile`) cho file cấu hình nhỏ; dùng **Streams** cho file lớn hoặc dữ liệu liên tục để giữ RAM ổn định.
- Luôn ưu tiên `pipeline()` từ `node:stream/promises` thay cho `.pipe()` để tự xử lý backpressure và đóng sạch mọi stream khi có lỗi.
- Khi tách dòng trong `Transform`, luôn giữ phần dư (`remainder`) qua các chunk và xả nốt phần cuối trong `_flush()`.

## Đọc thêm

- [Node.js: How to use streams](https://nodejs.org/en/learn/modules/how-to-use-streams)
- [Node.js: Backpressuring in Streams](https://nodejs.org/en/learn/modules/backpressuring-in-streams)
- [Node.js: Stream & stream/promises](https://nodejs.org/api/stream.html)
