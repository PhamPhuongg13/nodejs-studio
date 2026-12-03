# Nén dữ liệu theo luồng

Gửi một file JSON 5 MB qua mạng tốn nhiều băng thông và thời gian chờ, nhưng nếu nén lại bằng **gzip** hoặc **brotli**, kích thước thường giảm xuống chỉ còn khoảng 10–20%. Và thay vì nén toàn bộ dữ liệu trong RAM rồi mới gửi, Node.js cung cấp module `node:zlib` với các **Transform stream** để vừa đọc vừa nén (hoặc vừa nhận vừa giải nén) ngay trên đường ống.

## Nén và giải nén trực tiếp trong `pipeline()`

`createGzip()` và `createGunzip()` từ `node:zlib` đều là các `Transform` stream chuẩn, nên bạn đặt chúng thẳng vào giữa `pipeline()` mà không cần viết thêm logic đệm dữ liệu:

```js
import { Readable, Writable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { createGunzip, createGzip } from 'node:zlib';

const compressedChunks = [];
const collector = new Writable({
  write(chunk, _enc, cb) {
    compressedChunks.push(chunk);
    cb();
  },
});

await pipeline(
  Readable.from(['{"ok":true,"items":[1,2,3,4,5]}']),
  createGzip(),
  collector
);

const zipped = Buffer.concat(compressedChunks);
console.log('Kích thước sau nén (bytes):', zipped.length);
```

```output
Kích thước sau nén (bytes): 50
```

Một lưu ý dễ nhầm: dữ liệu sau khi nén là **dãy byte nhị phân (binary)**, không phải chữ cái UTF-8. Nếu bạn gọi `zipped.toString('utf8')`, kết quả sẽ toàn ký tự rác không giải nén ngược lại được. Khi cần truyền qua kênh chỉ nhận text, hãy giữ nguyên `Buffer` hoặc encode sang `base64`.

## Chọn Gzip hay Brotli, và phòng chống Zip Bomb

| Thuật toán | Tỷ lệ nén | Tốc độ & CPU | Khi nào nên chọn |
|---|---|---|---|
| **Gzip** (`createGzip`) | Tốt | Rất nhanh, nhẹ CPU | API JSON realtime, nén log, stream động |
| **Brotli** (`createBrotliCompress`) | Cao hơn Gzip ~15–20% với text | Nén chậm hơn, tốn CPU hơn | File tĩnh (HTML/CSS/JS) nén sẵn một lần |

Ngoài ra, khi giải nén dữ liệu do người dùng hoặc hệ thống ngoài gửi lên bằng `createGunzip()`, hãy cảnh giác với **Zip Bomb** — một file nén chỉ nặng vài chục KB nhưng khi giải nén lại phình ra hàng gigabyte làm sập server.

Cách phòng vệ đơn giản và hiệu quả là đặt một `Transform` đếm tổng số byte đầu ra ngay sau `createGunzip()`: nếu tổng byte vượt ngưỡng cho phép (ví dụ 10 MB), gọi `callback(new Error('Vượt quá giới hạn giải nén'))` để `pipeline()` ngắt và hủy toàn bộ stream ngay lập tức.

## Chốt kiến thức – Ghi vào vở

- `createGzip()`, `createGunzip()`, `createBrotliCompress()` từ `node:zlib` là `Transform` stream, dùng trực tiếp trong `pipeline()`.
- Dữ liệu nén là binary — không chuyển sang `'utf8'` trực tiếp (nếu cần dạng text thì dùng `base64`).
- Chọn **Gzip** cho tốc độ / API động; chọn **Brotli** cho file tĩnh cần tỷ lệ nén cao.
- Luôn giới hạn tổng số byte đầu ra khi giải nén dữ liệu từ bên ngoài để chống tấn công phình nổ bộ nhớ (Zip Bomb).

## Đọc thêm

- [Node.js: Zlib](https://nodejs.org/api/zlib.html)
