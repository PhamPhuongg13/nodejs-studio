# Thực hành tổng hợp: pipeline xử lý dữ liệu

Đã học riêng destructuring, Set, ESM, `for await` và `AbortSignal`. Giờ ghép chúng vào một việc gần với backend thật: nhận tên từ mảng hoặc luồng dữ liệu, chuẩn hóa, bỏ trống, loại trùng nhưng giữ thứ tự; nếu request bị hủy thì dừng sớm.

## Bước 1: làm sạch tên trước khi loại trùng

Với đầu vào `[' Ada ', 'bob', 'ADA', '', '  ']`, kết quả mong muốn là `['ada', 'bob']`.

Thứ tự thao tác rất quan trọng. Nếu loại trùng trước khi chuẩn hóa, `Ada` và `ADA` vẫn trông như hai chuỗi khác nhau. Hãy trim và lowercase trước, sau đó bỏ chuỗi rỗng, cuối cùng mới kiểm tra trùng.

```js
function normalizeName(value) {
  return value.trim().toLowerCase();
}

function prepareUsers(names) {
  if (!Array.isArray(names)) {
    throw new TypeError('names must be an array');
  }

  const seen = new Set();
  const result = [];
  for (const raw of names) {
    const name = normalizeName(raw);
    if (name && !seen.has(name)) {
      seen.add(name);
      result.push(name);
    }
  }
  return result;
}

console.log(prepareUsers([' Ada ', 'bob', 'ADA', '', '  ']));
// [ 'ada', 'bob' ]
```

Ta dùng vòng lặp tường minh để dễ theo dõi. `Set` lưu tên đã gặp. Khi một tên mới không rỗng, thêm nó vào `seen` và vào kết quả. Cách này giữ nguyên lần xuất hiện đầu tiên.

Nếu input không phải array, hàm ném `TypeError`. Trả mảng rỗng sẽ khiến caller tưởng dữ liệu hợp lệ nhưng tình cờ không có kết quả. Báo lỗi đúng kiểu giúp phát hiện sai ở ranh giới gọi hàm.

## Bước 2: tách hàm thành ESM module

Đặt phần chuẩn hóa trong `names.js`:

```js
export function normalizeName(value) {
  return value.trim().toLowerCase();
}
```

Trong `index.js`, import named export bằng relative path có phần mở rộng:

```js
import { normalizeName } from './names.js';

export function prepareUsers(names) {
  if (!Array.isArray(names)) {
    throw new TypeError('names must be an array');
  }
  const seen = new Set();
  const result = [];
  for (const raw of names) {
    const name = normalizeName(raw);
    if (name && !seen.has(name)) {
      seen.add(name);
      result.push(name);
    }
  }
  return result;
}
```

Giữ logic ở các hàm nhỏ giúp test từng phần. `normalizeName` chỉ chuẩn hóa một giá trị; `prepareUsers` xử lý danh sách và quy tắc đầu vào.

## Bước 3: xử lý nguồn bất đồng bộ và hủy giữa chừng

Trong ứng dụng thật, dữ liệu có thể đến từng phần từ stream hoặc API phân trang thay vì có sẵn trong mảng. Dùng `for await...of` để chờ từng giá trị:

```js
export async function collectActiveNames(source, signal) {
  signal.throwIfAborted(); // kiểm tra trước vòng lặp

  const seen = new Set();
  const result = [];

  for await (const raw of source) {
    signal.throwIfAborted(); // kiểm tra trước mỗi item
    const name = normalizeName(raw);
    if (name && !seen.has(name)) {
      seen.add(name);
      result.push(name);
    }
  }

  return result;
}
```

Kiểm tra signal cả trước vòng lặp lẫn bên trong. Nếu signal đã abort và source rỗng, vòng lặp không chạy lượt nào; chỉ kiểm tra bên trong sẽ bỏ sót trường hợp đó. Kiểm tra trước mỗi item cho phép dừng giữa chừng.

`AbortController` không tự dừng mọi hàm. Hàm này hợp tác bằng cách gọi `throwIfAborted()`; API ngoài cũng phải nhận signal nếu muốn tự dừng I/O của nó.

## Chốt kiến thức – Ghi vào vở

- Chuẩn hóa trước, lọc rỗng sau, rồi loại trùng để giữ đúng kết quả và thứ tự.
- Dùng `Set` để nhớ giá trị đã gặp; dùng `TypeError` khi đầu vào sai kiểu.
- Dùng `for await...of` để đọc async iterable từng phần.
- Kiểm tra abort trước vòng lặp và trước mỗi item; API phải hợp tác mới dừng được.

## Đọc thêm

- [MDN: Array.prototype.map()](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/map)
- [MDN: Set](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Set)
- [MDN: for await...of](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/for-await...of)
- [Node.js: AbortController](https://nodejs.org/api/globals.html#class-abortcontroller)

