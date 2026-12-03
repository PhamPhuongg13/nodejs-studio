# Đọc và ghi dữ liệu theo luồng

`readFile` rất tiện cho file nhỏ vài kilobyte. Nhưng nếu người dùng tải lên một video 2 GB hoặc bạn cần xuất báo cáo CSV vài trăm nghìn dòng, việc nạp toàn bộ dữ liệu vào một biến trong RAM bằng `readFile` sẽ làm server hết bộ nhớ và sập ngay lập tức.

**Stream** giải quyết bài toán này bằng cách chia dữ liệu thành từng mảnh nhỏ (**chunk**, thường vài chục KB), xử lý xong mảnh nào thì giải phóng mảnh đó ngay. Nhờ vậy, bạn có thể xử lý file 10 GB mà bộ nhớ RAM của Node.js vẫn chỉ quanh quẩn vài chục MB.

## Bốn loại Stream cơ bản trong Node.js

Mọi stream trong `node:stream` đều kế thừa từ `EventEmitter` và thuộc một trong bốn nhóm chính:

- **Readable**: nguồn phát dữ liệu theo từng chunk (ví dụ `fs.createReadStream()`, HTTP request body).
- **Writable**: đích nhận dữ liệu (ví dụ `fs.createWriteStream()`, HTTP response, `process.stdout`).
- **Duplex**: vừa đọc vừa ghi độc lập trên cùng một kênh (ví dụ TCP socket).
- **Transform**: một dạng Duplex đặc biệt — nhận chunk đầu vào, biến đổi nó (nén gzip, mã hóa, tách dòng) rồi đẩy chunk mới ra đầu ra.

```mermaid
flowchart LR
  R["Readable (Nguồn đọc)"] -->|"chunk dữ liệu"| T["Transform (Biến đổi)"]
  T -->|"chunk đã xử lý"| W["Writable (Đích ghi)"]
  W -.->|"backpressure: pause / drain"| R
```

## Đọc Readable Stream bằng `for await...of`

Cách hiện đại và sạch nhất để đọc từng chunk từ một `Readable` stream là dùng vòng lặp `for await...of`:

```js
import { Readable } from 'node:stream';

const source = Readable.from(['chunk-1 ', 'chunk-2 ', 'chunk-3']);

for await (const chunk of source) {
  console.log('Nhận:', chunk.toString());
}
```

```output
Nhận: chunk-1 
Nhận: chunk-2 
Nhận: chunk-3
```

Nguyên tắc quan trọng: mỗi stream chỉ nên có **một cách tiêu thụ dữ liệu** tại một thời điểm — hoặc dùng `for await...of`, hoặc gắn sự kiện `'data'`, hoặc nối vào `pipeline()`. Trộn lẫn nhiều kiểu đọc trên cùng một stream sẽ làm mất hoặc rối thứ tự chunk.

## Backpressure: Đừng để nguồn nhanh làm ngập đích chậm

Hãy hình dung ổ cứng đọc dữ liệu ở tốc độ 500 MB/s, nhưng mạng gửi cho khách hàng chỉ chạy ở 5 MB/s. Nếu `Readable` cứ đẩy chunk liên tục không phanh, dữ liệu chưa kịp gửi sẽ chất đống trong RAM cho tới khi tràn bộ nhớ.

Cơ chế kiểm soát tốc độ đó gọi là **backpressure** (áp suất ngược):
1. Khi bạn gọi `writable.write(chunk)`, nếu bộ đệm nội bộ của `Writable` đã đầy (vượt ngưỡng `highWaterMark`), hàm `write()` trả về `false`.
2. Bên đọc cần **tạm dừng** đẩy thêm chunk cho tới khi `Writable` xả bớt và phát ra sự kiện `'drain'`.

May mắn là bạn không phải tự viết logic `pause()` / `'drain'` thủ công mỗi lần nối stream. Hàm `pipeline()` từ `node:stream/promises` tự động xử lý backpressure, đồng thời dọn dẹp và đóng toàn bộ stream nếu bất kỳ mắt xích nào gặp lỗi.

## Chốt kiến thức – Ghi vào vở

- Stream xử lý dữ liệu theo từng `chunk`, giữ RAM ổn định bất kể file lớn bao nhiêu.
- Bốn loại stream: `Readable` (đọc), `Writable` (ghi), `Duplex` (hai chiều), `Transform` (biến đổi).
- Dùng một kiểu tiêu thụ cho mỗi stream (`for await...of`, `'data'`, hoặc `pipeline`).
- Backpressure (`write()` trả `false` → chờ `'drain'`) bảo vệ RAM khi nguồn nhanh hơn đích; ưu tiên `pipeline()` từ `node:stream/promises` để tự quản lý cả backpressure lẫn lỗi.

## Đọc thêm

- [Node.js: Stream](https://nodejs.org/api/stream.html)
