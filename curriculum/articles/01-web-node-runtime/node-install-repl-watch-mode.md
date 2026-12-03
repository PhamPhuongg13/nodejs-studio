# Cài Node.js và chạy chương trình

Bạn cần một cách để kiểm tra nhanh biểu thức JavaScript, chạy file bài học và tự khởi động lại ứng dụng khi sửa code. Với Node.js, đây là ba việc khác nhau: REPL, chạy file và chế độ watch.

## Cài Node.js bản LTS

Cài bản LTS từ trang chính thức của [Node.js](https://nodejs.org/en/download). Nếu nhiều dự án cần các bản khác nhau, dùng version manager như `nvm` hoặc `fnm` để chuyển phiên bản theo project.

Sau khi cài, mở terminal và kiểm tra:

```sh
node --version
npm --version
```

Lệnh đầu cho biết runtime Node đang chạy; lệnh sau cho biết npm. Trong dự án, hãy theo phiên bản Node mà project yêu cầu thay vì dựa vào số phiên bản ghi nhớ.

## REPL: thử nhanh trong terminal

Chạy `node` mà không đưa tên file sẽ mở REPL (Read-Eval-Print Loop):

```text
> 2 + 2
4
> 'xin chào'.toUpperCase()
'XIN CHÀO'
> .exit
```

REPL rất tiện để thử biểu thức nhỏ hoặc xem một API trả gì. Nhưng code mất khi thoát và khó chạy lại như một bài kiểm tra. Khi cần lưu hoặc tái sử dụng, hãy đặt code vào file.

## Chạy file và truyền đối số

Tạo `hello.js`:

```js
console.log('Xin chào từ Node.js!');
console.log('Node version:', process.version);
```

Chạy bằng `node hello.js`. Muốn kiểm tra cú pháp mà không thực thi, dùng `node --check hello.js`.

Các đối số sau tên file có thể đọc qua `process.argv`:

```js
// Chạy: node greet.js An 25
const [,, name, age] = process.argv;
console.log(`Chào ${name}, ${age} tuổi`);
```

Hai phần tử đầu của `process.argv` là đường dẫn Node và đường dẫn script; các đối số người dùng bắt đầu từ vị trí thứ ba.

Node cũng có thể nạp biến môi trường từ tệp khi chạy:

```sh
node --env-file=.env app.js
```

Không đưa secrets vào repo công khai; tệp môi trường phải được loại khỏi version control.

## Tự chạy lại khi sửa: node --watch

Trong lúc phát triển, có thể dùng:

```sh
node --watch server.js
```

Node theo dõi file liên quan và khởi động lại process khi phát hiện thay đổi. Đây là tiện ích dev. Production cần cách quản lý, giám sát và khởi động lại có chủ đích; đừng coi watch mode là process manager.

## Bài Code — giữ nguyên ID

**`exercise-1` — Lập lệnh chạy Node khi phát triển.** Viết `nodeCommand(script, watch=false)` trả về argv cho terminal. Khi `watch=true` trả `["node","--watch",script]`, nếu không thì trả `["node",script]`. Từ chối script rỗng hoặc không kết thúc bằng `.js`, `.mjs` hoặc `.cjs`.

Tệp `index.js`:

```js
export function nodeCommand(script, watch = false) {
  // Chuẩn bị lệnh node.
}
```

## Video

[Node.js Installation Step By Step in 2025](https://www.youtube.com/watch?v=fu4cnZ9LbNQ), Thapa Technical. Manifest ghi `METADATA_ONLY` và chưa xác minh ngày đăng/thời lượng. Phần lệnh và watch mode nên đối chiếu tài liệu Node.js hiện hành bên dưới.

## Quiz — giữ nguyên câu hỏi và đáp án

### q1 · Lệnh kiểm tra Node đã cài?

- a. npm install node
- b. node --version **(đúng)**
- c. node --watch
- d. node repl

Giải thích: lệnh in phiên bản runtime đang được gọi trong terminal.

### q2 · REPL dùng để làm gì?

- a. Thử biểu thức tương tác **(đúng)**
- b. Quản lý production
- c. Cài package
- d. Mở HTTP port

Giải thích: REPL chạy biểu thức tương tác; code cần kiểm thử lặp lại nên lưu trong file.

### q3 · node --watch làm gì?

- a. Đổi phiên bản Node
- b. Tạo test
- c. Deploy server
- d. Chạy lại khi tệp liên quan đổi **(đúng)**

Giải thích: watch mode khởi động lại process phát triển sau khi file thay đổi.

### q4 · Vì sao dùng version manager?

- a. Tự sửa code
- b. Thay package.json
- c. Đổi Node theo dự án **(đúng)**
- d. Tạo DNS

Giải thích: version manager cho phép mỗi project chọn bản Node phù hợp.

## Chốt kiến thức – Ghi vào vở

- Dùng bản LTS và xác nhận bằng `node --version`; npm xem bằng `npm --version`.
- `node` mở REPL; `node app.js` chạy file; `node --check` chỉ kiểm cú pháp.
- `node --watch` tiện cho dev và restart khi tệp đổi.
- Dùng version manager khi nhiều project cần các bản Node khác nhau.

## Đọc thêm

- [Node.js: Command-line options](https://nodejs.org/api/cli.html)
- [Tải Node.js chính thức](https://nodejs.org/en/download)
