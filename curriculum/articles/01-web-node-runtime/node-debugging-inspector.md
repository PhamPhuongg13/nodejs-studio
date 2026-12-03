# Gỡ lỗi chương trình Node.js

`console.log` là công cụ quen thuộc và rất tiện cho những kiểm tra nhanh. Nhưng khi lỗi nằm sâu trong một chuỗi hàm gọi lồng nhau, hoặc một biến bị thay đổi bất ngờ ở đâu đó giữa vòng lặp, việc rải hàng chục dòng `console.log` rồi chạy đi chạy lại vừa chậm vừa dễ sót.

Đó là lúc bạn nên dùng **Node.js Inspector** — bộ công cụ cho phép tạm dừng chương trình đúng tại dòng nghi ngờ, soi giá trị từng biến ngay lúc đó và đi từng bước qua code.

## Đặt điểm dừng (Breakpoint) với `debugger;` và `--inspect`

Cách nhanh nhất để dừng chương trình tại một vị trí cụ thể là đặt câu lệnh `debugger;` vào code, rồi chạy Node với cờ `--inspect` (hoặc `--inspect-brk` nếu muốn dừng ngay từ dòng đầu tiên trước khi code kịp chạy):

```js
function calculateTotal(items) {
  let total = 0;
  for (const item of items) {
    debugger; // Chương trình tạm dừng tại đây khi bật inspector
    total += item.price ?? 0;
  }
  return total;
}

console.log(calculateTotal([{ name: 'Book', price: 0 }, { name: 'Pen', price: 10 }]));
```

Trong terminal, chạy lệnh:

```sh
node --inspect-brk app.js
```

Sau đó mở trình duyệt Chrome/Edge và truy cập `chrome://inspect`, chọn **inspect** bên dưới tiến trình Node của bạn. Giao diện DevTools quen thuộc sẽ mở ra với đầy đủ công cụ:
- **Step Over / Step Into**: chạy từng dòng hoặc đi sâu vào bên trong lời gọi hàm.
- **Scope**: xem giá trị mọi biến cục bộ, biến closure và biến toàn cục tại thời điểm dừng.
- **Call Stack**: xem danh sách các hàm đang xếp chồng dẫn tới dòng hiện tại.

Nếu chỉ làm việc trên terminal không có giao diện đồ họa, bạn vẫn có thể dùng chế độ CLI tích hợp sẵn bằng lệnh `node inspect app.js` (gõ `n` để đi tiếp dòng kế, `c` để chạy tiếp, `repl` để kiểm tra giá trị biến).

## Đọc Stack Trace từ trên xuống dưới

Khi chương trình gặp lỗi chưa được bắt, Node in ra **stack trace** — bản đồ chỉ đường nơi lỗi phát sinh:

```output
TypeError: Cannot read properties of undefined (reading 'toUpperCase')
    at formatUser (/workspace/src/formatter.js:12:24)
    at renderProfile (/workspace/src/profile.js:28:18)
    at main (/workspace/src/index.js:7:3)
```

Cách đọc hiệu quả:
1. Đọc dòng đầu tiên để biết **loại lỗi và thông điệp** (`TypeError: ...`).
2. Nhìn frame đầu tiên thuộc về **code của bạn** (thường nằm trên cùng, ở đây là `formatter.js` dòng `12`, cột `24`).
3. Lần xuống các frame bên dưới để hiểu *ai đã gọi* hàm đó và truyền dữ liệu sai vào từ đâu.

## Nguyên tắc an toàn và dọn dẹp sau khi sửa lỗi

Inspector thực chất cho phép thực thi bất kỳ mã JavaScript nào bên trong tiến trình Node đang chạy. Vì vậy:
- **Chỉ mở inspector trên `localhost` (`127.0.0.1`)** trong lúc phát triển. Tuyệt đối không chạy `--inspect=0.0.0.0` trên server công cộng hoặc production.
- Sau khi tìm ra nguyên nhân và sửa xong lỗi, hãy **xóa hết câu lệnh `debugger;`** và viết một bài test tái hiện đúng trường hợp lỗi vừa sửa để đảm bảo nó không quay lại về sau.

## Chốt kiến thức – Ghi vào vở

- Dùng `debugger;` kết hợp `node --inspect-brk` + `chrome://inspect` (hoặc `node inspect` trên CLI) để dừng code, soi biến và Call Stack trực tiếp.
- Đọc stack trace từ frame đầu tiên thuộc về code của mình để tìm gốc lỗi nhanh nhất.
- Inspector tương đương quyền thực thi code từ xa — chỉ gắn ở `localhost`, không mở ra mạng ngoài.
- Luôn xóa `debugger;` sau khi sửa xong và bổ sung test cho bug vừa tìm thấy.

## Đọc thêm

- [Node.js: Debugger](https://nodejs.org/api/debugger.html)
