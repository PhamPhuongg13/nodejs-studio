# Biến đổi dữ liệu theo luồng

Trong thực tế, hiếm khi bạn chỉ copy y nguyên một file từ chỗ này sang chỗ khác. Bạn thường muốn vừa đọc vừa làm sạch dữ liệu, chuyển định dạng, lọc bỏ dòng trống, hoặc thống kê ngay trên đường đi mà không phải chờ tải hết file vào RAM.

`Transform` stream sinh ra cho đúng nhiệm vụ đó: nó đứng ở giữa, nhận từng mảnh từ nguồn đọc (`Writable` side), biến đổi nó, rồi đẩy mảnh kết quả sang bước tiếp theo (`Readable` side).

## Cấu trúc của một `Transform` stream: `transform` và `flush`

Bạn có thể tạo `Transform` nhanh gọn bằng cách truyền hai hàm vào `new Transform({ ... })`:
- `transform(chunk, encoding, callback)`: chạy mỗi khi có một chunk mới đi vào. Bạn xử lý chunk, gọi `this.push(output)` (có thể gọi 0, 1 hoặc nhiều lần), rồi **luôn nhớ gọi `callback()`** để báo cho stream biết đã sẵn sàng nhận chunk tiếp theo.
- `flush(callback)`: chạy **một lần duy nhất** sau khi toàn bộ dữ liệu đầu vào đã kết thúc, trước khi stream đóng lại. Đây là nơi xả nốt phần dữ liệu còn giữ lại trong bộ đệm tạm.

```js
import { Readable, Transform } from 'node:stream';
import { pipeline } from 'node:stream/promises';

const prefixLines = new Transform({
  transform(chunk, _encoding, callback) {
    const text = chunk.toString('utf8').trim();
    if (text) {
      this.push(`[LOG] ${text}\n`);
    }
    callback();
  },
});

await pipeline(
  Readable.from(['start\n', '   \n', 'done\n']),
  prefixLines,
  process.stdout
);
```

```output
[LOG] start
[LOG] done
```

Lưu ý nếu quên gọi `callback()` (hoặc `callback(err)` khi có lỗi), đường ống stream sẽ bị treo vĩnh viễn tại chunk đó!

## Giữ an toàn ký tự UTF-8 đa byte bằng `StringDecoder`

Giống như đã lưu ý ở bài Buffer, một `Transform` nhận dữ liệu thô dạng `Buffer` hoàn toàn có thể nhận một chunk bị cắt ngang giữa ký tự tiếng Việt 3 byte. Nếu dùng `chunk.toString('utf8')` trực tiếp trên từng chunk, ký tự ở ranh giới sẽ bị biến dạng.

Giải pháp chuẩn là dùng `StringDecoder('utf8')` từ `node:string_decoder`:
- Trong `transform`: gọi `decoder.write(chunk)` — nếu cuối chunk có byte chưa đủ bộ, `StringDecoder` tự giữ lại nội bộ và ghép vào chunk kế tiếp.
- Trong `flush`: gọi `decoder.end()` để đẩy ra những byte cuối cùng (nếu có).

Ngoài ra, khi cần truyền **JavaScript object** (ví dụ từng bản ghi JSON đã parse) qua `Transform` thay vì `Buffer`/`string`, bạn bật cờ `objectMode: true` (hoặc `writableObjectMode` / `readableObjectMode` riêng cho từng đầu) khi khởi tạo `Transform`.

## Chốt kiến thức – Ghi vào vở

- `Transform` vừa nhận dữ liệu đầu vào qua `transform(chunk, enc, cb)` vừa đẩy kết quả ra qua `this.push(...)`.
- Luôn gọi `cb()` (hoặc `cb(err)`) trong `transform` và `flush` để không làm treo stream.
- Kết hợp `StringDecoder('utf8')` và `flush(cb)` để không vỡ ký tự tiếng Việt/emoji nằm vắt qua ranh giới hai chunk.
- Nối các bước `Transform` bằng `pipeline()` từ `node:stream/promises` để đảm bảo backpressure và dọn dẹp lỗi tự động.

## Đọc thêm

- [Node.js: Stream](https://nodejs.org/api/stream.html)
