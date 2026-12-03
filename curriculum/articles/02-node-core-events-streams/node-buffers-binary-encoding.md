# Dữ liệu nhị phân và Buffer

JavaScript trong trình duyệt chủ yếu làm việc với chuỗi (`string`), số và JSON. Nhưng khi làm backend với Node.js, bạn thường xuyên phải chạm vào dữ liệu thô từ ổ cứng, gói tin mạng, ảnh upload hay luồng nén gzip — tất cả đều là **dãy các byte (0–255)** chứ không phải chữ cái.

**`Buffer`** là kiểu dữ liệu dựng sẵn của Node.js (thực chất là một lớp con của `Uint8Array`) dùng để lưu trữ và thao tác trực tiếp trên vùng nhớ chứa các byte đó.

## Byte khác với ký tự (`string`)

Một sai lầm phổ biến là nghĩ `str.length` bằng số byte. Với tiếng Anh (ASCII), 1 ký tự chiếm 1 byte. Nhưng với tiếng Việt có dấu hoặc emoji trong chuẩn UTF-8, một ký tự có thể tốn 2, 3 hoặc 4 byte.

```js
const text = 'Phở';
const buf = Buffer.from(text, 'utf8');

console.log('Số ký tự:', text.length);
console.log('Số byte:', buf.length);
console.log('Hex:', buf.toString('hex'));
console.log('Base64:', buf.toString('base64'));
```

```output
Số ký tự: 3
Số byte: 5
Hex: 5068e1bb9f
Base64: UGjhu58=
```

Chữ `ở` một mình chiếm tới 3 byte (`e1 bb 9f`). Chính vì thế, nếu bạn cắt đôi một `Buffer` giữa chừng lúc đọc luồng dữ liệu mạng rồi gọi `.toString('utf8')` từng mảnh riêng lẻ, ký tự tiếng Việt nằm vắt qua ranh giới hai mảnh sẽ bị vỡ thành dấu ``. Khi ghép nhiều chunk `Buffer` thành text, hãy dùng `StringDecoder('utf8')` (từ `node:string_decoder`) để nó giữ lại những byte lẻ cho tới khi nhận đủ byte của ký tự đó.

## `Buffer.alloc` vs `Buffer.allocUnsafe`, và `base64`

Khi cần tạo một `Buffer` rỗng có kích thước cố định:
- `Buffer.alloc(16)`: cấp phát 16 byte và **điền số 0 sạch sẽ** ngay lập tức. An toàn cho mọi trường hợp thông thường.
- `Buffer.allocUnsafe(16)`: cấp phát nhanh hơn vì bỏ qua bước xóa trắng, nhưng vùng nhớ đó có thể còn sót dữ liệu cũ trong RAM. Chỉ dùng khi bạn chắc chắn sẽ ghi đè 100% byte ngay sau đó.

Ngoài ra, đừng nhầm lẫn **`base64`** là mã hóa bảo mật! Base64 chỉ là một cách **biểu diễn** dữ liệu nhị phân thành chữ cái ASCII an toàn để truyền qua JSON hoặc URL; bất kỳ ai cũng có thể giải mã ngược lại bằng `Buffer.from(str, 'base64')` trong một nốt nhạc.

Cuối cùng, khi cắt một đoạn con bằng `buf.subarray(start, end)`, đoạn con này **chia sẻ chung vùng nhớ** với `Buffer` gốc chứ không sao chép ra bản mới. Sửa byte ở `subarray` sẽ làm thay đổi cả `Buffer` gốc.

## Chốt kiến thức – Ghi vào vở

- `Buffer` (kế thừa `Uint8Array`) đại diện cho dãy byte thô; dùng `Buffer.from()` và `.toString()` (`utf8`, `hex`, `base64`) để chuyển đổi.
- `buf.length` đếm **byte**, không phải số ký tự (`'Phở'.length === 3` nhưng tốn `5` byte UTF-8).
- Dùng `StringDecoder('utf8')` khi giải mã nhiều chunk stream để tránh vỡ ký tự đa byte.
- Base64 chỉ là định dạng biểu diễn, không phải mã hóa; `Buffer.alloc` an toàn vì xóa sạch vùng nhớ; `subarray` chia sẻ chung bộ nhớ với buffer gốc.

## Đọc thêm

- [Node.js: Buffer](https://nodejs.org/api/buffer.html)
