# Modules — import và export

Một file JavaScript phình lên thành hàng nghìn dòng rất khó đọc và sửa. Trong Node.js hiện đại, ta chia chương trình thành các **module**: file nào muốn chia sẻ hàm hoặc dữ liệu thì export; file cần dùng thì import. Bài này tập trung vào ESM, chuẩn module JavaScript phổ biến hiện nay.

## Từ một file dài sang hai module

Tạo hai file cạnh nhau, `math.js` và `app.js`:

```js
// math.js
export function cong(a, b) { return a + b; }
export const PI = 3.14159;
```

```js
// app.js
import { cong, PI } from './math.js';
console.log(cong(2, 3)); // 5
console.log(PI);         // 3.14159
```

`export` công khai những tên module cho phép file khác dùng. Cú pháp `import { cong, PI }` lấy các **named export** bằng đúng tên. Trong Node.js, đường dẫn tương đối ESM cần ghi phần mở rộng `.js`. Đặt `"type": "module"` trong `package.json`, hoặc dùng đuôi `.mjs`, để Node hiểu file là ESM.

## Named export và default export

Một module có thể có nhiều named export. Module cũng có thể có một default export:

```js
// math.js
export function cong(a, b) { return a + b; }
export const PI = 3.14;

// app.js
import { cong, PI } from './math.js';

// app-entry.js
export default function main() {
  console.log('Ứng dụng bắt đầu');
}
import main from './app-entry.js';
```

Named import dùng ngoặc nhọn và tên phải khớp. Default import không dùng ngoặc nhọn, và phía import được tự đặt tên. Thông thường, named export giúp nhìn nhanh file đang dùng thành phần nào; default export tiện khi module có một mục đích chính.

## Live binding: import nhìn thấy giá trị hiện tại

Named import không phải bản sao độc lập. Nó là **live binding** tới binding được export:

```js
// counter.js
export let count = 0;
export function tang() { count += 1; }

// app.js
import { count, tang } from './counter.js';
tang();
tang();
console.log(count); // 2
```

`count` sau hai lần gọi là 2 vì import phản ánh binding đang được export. Từ module nhập, bạn không thể gán lại tên import; hãy thay đổi giá trị qua API của module sở hữu nó. Điều này giúp giới hạn nơi thay đổi shared state.

## Khi nào code module chạy?

Phần top-level của module chạy khi module được nạp lần đầu. Nếu nhiều file import cùng một module, Node dùng module đã cache thay vì chạy lại toàn bộ top-level mỗi lần. Vì vậy, nên tránh đặt side effect nặng hoặc khó kiểm soát ở top-level nếu không cần.

Relative import cần phần mở rộng rõ ràng:

```js
import { cong } from './math.js'; // đúng trong Node ESM
// import { cong } from './math'; // không dựa vào Node tự thêm .js
```

Bundler đôi khi tự tìm phần mở rộng; điều đó không có nghĩa Node ESM làm tương tự.

## Nạp module theo điều kiện

Static import được phân tích trước khi code thường chạy. Khi chỉ cần một module trong trường hợp cụ thể, dùng dynamic import. Nó trả Promise:

```js
async function main() {
  if (process.argv.includes('--bao-cao')) {
    const { render } = await import('./baoCao.js');
    render();
  }
}
await main();
```

Đây là nền tảng cho lazy loading, plugin hoặc nhánh chạy có điều kiện. Với phần lớn dependency cố định, static import vẫn dễ đọc và dễ phân tích hơn.

## Chốt kiến thức – Ghi vào vở

- ESM chia code thành module: export công khai tên, import dùng lại.
- Named export dùng ngoặc nhọn; default export dùng cú pháp import không ngoặc.
- Named import là live binding, không phải bản sao; module top-level chỉ chạy khi được nạp lần đầu.
- Node ESM cần phần mở rộng cho relative import; `import()` động trả Promise.

## Đọc thêm

- [Node.js: ECMAScript modules](https://nodejs.org/api/esm.html)

