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

## Bài Code — giữ nguyên hai bài tập

1. **`exercise-1` — Viết prepareUsers(names).** Với mảng string, trim, lowercase, bỏ tên rỗng và trùng lặp nhưng giữ thứ tự. Ném `TypeError` nếu đầu vào không phải mảng. Tệp `index.js`:

   ```js
   export function prepareUsers(names) {
     // Chuẩn hóa, lọc và loại trùng.
   }
   ```

   Gợi ý của lộ trình: đọc kỹ kiểu đầu vào/đầu ra; thử ví dụ đầu tiên rồi xét trường hợp biên.

2. **`exercise-async-integration` — Ghép ESM, async iteration, Set và AbortSignal.** Tạo named export `normalizeName` trong `names.js`. Import trong `index.js` và viết `async collectActiveNames(source, signal)`: duyệt async iterable, trim/lowercase, bỏ rỗng và trùng, giữ thứ tự. Gọi `signal.throwIfAborted()` trước vòng lặp và trước khi xử lý từng item.

   Tệp `index.js`:

   ```js
   import { normalizeName } from './names.js';
   export async function collectActiveNames(source, signal) {
     // Kiểm tra signal, duyệt async iterable và loại trùng.
   }
   ```

   Tệp `names.js`:

   ```js
   export function normalizeName(value) {
     // Trim và lowercase.
   }
   ```

   Gợi ý: đường dẫn relative cần `.js`; kiểm tra signal trước và trong vòng lặp; Set loại trùng mà vẫn giữ thứ tự kết quả.

## Video

[Map, Filter, Reduce, Set & Map in Javascript | Javascript Full Course #12](https://www.youtube.com/watch?v=UByPRYaMEkI), Coder Army. Lộ trình đánh dấu metadata `METADATA_ONLY`; ngày phát và thời lượng chưa được xác minh. Video tập trung vào thao tác mảng và Set; phần async iteration, lỗi và hủy được giải thích trong bài cùng nguồn đọc.

## Quiz — giữ nguyên ID và đáp án

### q1 · Pipeline chuẩn hóa nên làm gì trước khi loại trùng?

- a. Chuẩn hóa chữ và khoảng trắng **(đúng)**
- b. Đổi thứ tự ngẫu nhiên
- c. Gửi HTTP
- d. Ghi DB

Giải thích: trim và lowercase trước giúp Ada và ADA thành cùng một khóa. Khái niệm: thứ tự pipeline.

### q2 · Set giúp gì trong bài lab?

- a. Tự trim string
- b. Kiểm tra tên đã gặp **(đúng)**
- c. Tự await Promise
- d. Ném lỗi kiểu

Giải thích: Set lưu giá trị đã thấy và hỗ trợ kiểm tra membership; nó không chuẩn hóa chuỗi. Khái niệm: Set.

### q3 · Input không phải mảng thì nên làm gì?

- a. Bỏ qua
- b. Trả mảng rỗng
- c. Ném TypeError **(đúng)**
- d. Ghi log rồi tiếp tục

Giải thích: báo lỗi rõ để caller biết input sai, không giả vờ rằng kết quả rỗng hợp lệ. Khái niệm: kiểm tra input.

### q4 · Vì sao giữ hàm biến đổi thuần?

- a. Tự sửa input
- b. Tăng tốc mạng
- c. Thay thế DB
- d. Dễ test và dự đoán **(đúng)**

Giải thích: hàm thuần cho cùng đầu vào cùng kết quả và không sửa trạng thái ngoài. Khái niệm: hàm thuần.

### q5 · Async iterable được đọc từng giá trị đã await bằng vòng lặp nào?

- a. for await...of **(đúng)**
- b. for...in
- c. Array.map
- d. while(true) không await

Giải thích: `for await...of` gọi async iterator và chờ từng `next()`. Khái niệm: async iteration.

### q6 · AbortController có tự dừng collectActiveNames nếu hàm không kiểm tra signal không?

- a. Có, mọi Promise tự dừng
- b. Không, hàm phải hợp tác kiểm tra signal **(đúng)**
- c. Có, Set tự xóa
- d. Chỉ khi dùng ESM

Giải thích: AbortSignal chỉ là tín hiệu; hàm cần gọi `throwIfAborted()` hoặc truyền signal cho API hỗ trợ. Khái niệm: hủy tác vụ hợp tác.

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

