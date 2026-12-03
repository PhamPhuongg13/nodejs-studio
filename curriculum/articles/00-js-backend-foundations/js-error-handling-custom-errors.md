# Xử lý lỗi: để chương trình nói rõ điều gì đã hỏng

Một API nhận `POST /users`. Người dùng gửi email sai định dạng, trong khi một request khác gặp lỗi kết nối database. Nếu cả hai đều bị trả về chung một thông báo “Có lỗi”, client không biết có nên sửa dữ liệu rồi gửi lại hay chờ server phục hồi. Ta cần nhận diện lỗi, xử lý đúng tầng và giữ lại thông tin để gỡ lỗi.

Trong JavaScript, `throw` dừng luồng chạy hiện tại và chuyển quyền điều khiển tới `catch` phù hợp gần nhất. Hãy bắt đầu với dữ liệu JSON mà client gửi lên:

```js
const body = '{"email":';

try {
  const user = JSON.parse(body);
  console.log(user.email);
} catch (error) {
  console.log(error instanceof SyntaxError); // true
  console.log('JSON không hợp lệ');
}
```

`JSON.parse` ném `SyntaxError`; vì lời gọi nằm trong `try`, `catch` nhận được lỗi ấy. Dòng đọc `user.email` không chạy. Một `catch` chỉ bắt lỗi phát sinh trong `try` của nó; lỗi ném ở ngoài phạm vi đó sẽ tiếp tục đi lên hàm gọi.

## Ném `Error`, rồi chỉ bắt điều mình xử lý được

Khi tự báo lỗi, dùng `Error` object để có `message`, `name` và `stack` phục vụ ghi log, thay vì ném chuỗi:

```js
function requireEmail(email) {
  if (typeof email !== 'string' || !email.includes('@')) {
    throw new Error('Email không hợp lệ');
  }
  return email;
}
```

`throw 'Email không hợp lệ'` vẫn hợp lệ về cú pháp, nhưng chuỗi không có stack theo cách một `Error` thông thường có. Một `catch` rộng cũng không nên âm thầm nuốt mọi lỗi:

```js
function parseJson(text) {
  try {
    return { ok: true, value: JSON.parse(text) };
  } catch (error) {
    if (error instanceof SyntaxError) {
      return { ok: false, error: 'INVALID_JSON' };
    }
    throw error;
  }
}

console.log(parseJson('{"id":1}'));
// { ok: true, value: { id: 1 } }
console.log(parseJson('{oops'));
// { ok: false, error: 'INVALID_JSON' }
```

Hàm này có cách xử lý rõ ràng cho `SyntaxError`: biến dữ liệu JSON hỏng thành kết quả mà caller có thể hiểu. Với loại lỗi khác, nó ném lại bằng `throw error` để tầng trên xử lý hoặc ghi log. Nếu thay bằng `return null` cho mọi lỗi, lỗi lập trình hay lỗi hệ thống có thể bị che giấu.

## `finally` dành cho việc dọn dẹp

`finally` chạy sau `try` và `catch`, kể cả khi đang có `return` hoặc `throw`:

```js
function readResult() {
  try {
    return 'ket-qua';
  } finally {
    console.log('don-dep');
  }
}

console.log(readResult());
// don-dep
// ket-qua
```

Giá trị trả về đã được xác định trong `try`, nhưng `finally` chạy trước khi hàm thật sự hoàn tất. Đây là nơi phù hợp để giải phóng tài nguyên đã mở, nếu API bạn dùng yêu cầu dọn dẹp. Đừng đặt `return` trong `finally`:

```js
function dangerous() {
  try {
    throw new Error('Lỗi gốc');
  } finally {
    return 'fallback';
  }
}

console.log(dangerous()); // fallback; lỗi gốc đã bị nuốt
```

`return` trong `finally` ghi đè cả `throw` lẫn `return` trước đó. Một `throw` mới trong `finally` cũng có thể che mất lỗi gốc. Hãy để `finally` tập trung dọn dẹp, và cẩn thận nếu chính thao tác dọn dẹp có thể thất bại.

## Lỗi nhập liệu cần có loại riêng

`Error` chung chung chưa cho tầng HTTP biết lỗi nào là input sai, lỗi nào là sự cố server. Ta tạo một lớp lỗi để phân loại:

```js
class ValidationError extends Error {
  constructor(message, field) {
    super(message);
    this.name = 'ValidationError';
    this.code = 'VALIDATION_ERROR';
    this.field = field;
  }
}

const error = new ValidationError('Email không hợp lệ', 'email');
console.log(error instanceof ValidationError); // true
console.log(error instanceof Error);           // true
console.log(error.message);                    // Email không hợp lệ
console.log(error.field);                      // email
```

`super(message)` khởi tạo phần `Error` và phải được gọi trước khi dùng `this` trong constructor của lớp con. `extends` nối `ValidationError` với `Error`, nên `instanceof` nhận ra cả loại cụ thể lẫn loại cơ sở.

Ở tầng HTTP, ta có thể dùng loại lỗi để quyết định phản hồi. Ví dụ dưới đây minh họa logic xử lý; `res` là response object do framework cung cấp, không phải biến có sẵn khi chạy riêng đoạn code:

```js
function sendError(res, error) {
  if (error instanceof ValidationError) {
    return res.status(400).json({
      error: error.message,
      field: error.field,
    });
  }

  console.error(error);
  return res.status(500).json({ error: 'Lỗi server' });
}
```

Lỗi nhập liệu được trả về dưới dạng thông tin client có thể sửa. Lỗi không xác định được ghi log ở server, còn client chỉ nhận thông báo chung. Cách này tránh gửi stack trace hoặc chi tiết nội bộ ra ngoài. Phần tổ chức error handler trong Express sẽ được học kỹ ở module sau.

## Vì sao `return promise` không vào `catch`?

Trong hàm `async`, một Promise có thể reject **sau khi** khối `try` đã kết thúc. Xem hai cách viết gần giống nhau:

```js
const failLater = async () => {
  throw new Error('Không tải được đơn hàng');
};

async function withoutAwait() {
  try {
    return failLater();
  } catch (error) {
    console.log('Không chạy:', error.message);
  }
}

async function withAwait() {
  try {
    return await failLater();
  } catch (error) {
    console.log('Đã bắt:', error.message);
    return null;
  }
}

await withoutAwait().catch(error => console.log('Caller bắt:', error.message));
await withAwait();
// Caller bắt: Không tải được đơn hàng
// Đã bắt: Không tải được đơn hàng
```

Hãy chạy trong file `.mjs` hoặc môi trường hỗ trợ top-level `await`. Ở `withoutAwait`, `return failLater()` chuyển Promise ra caller; `catch` cục bộ không nhận rejection. Caller vẫn có thể xử lý nó, như `.catch(...)` ở trên. Ở `withAwait`, `await` quan sát Promise **bên trong `try`**, nên rejection đi vào `catch` cục bộ. Nếu muốn xử lý rejection ngay trong hàm, cần `await` tại đó; nếu chỉ chuyển tiếp kết quả, caller phải chịu trách nhiệm xử lý.

## Áp dụng vào bài Code

Bài đầu yêu cầu lớp `ValidationError` nhận `(message, field)` và có `name`, `code`, `field` chính xác:

```js
export class ValidationError extends Error {
  constructor(message, field) {
    super(message);
    this.name = 'ValidationError';
    this.code = 'VALIDATION_ERROR';
    this.field = field;
  }
}
```

Bài tiếp theo yêu cầu `parseJson(text)` trả `{ ok: true, value }` nếu hợp lệ, `{ ok: false, error: 'INVALID_JSON' }` nếu `JSON.parse` báo `SyntaxError`, còn lỗi khác phải được ném lại:

```js
export function parseJson(text) {
  try {
    return { ok: true, value: JSON.parse(text) };
  } catch (error) {
    if (error instanceof SyntaxError) {
      return { ok: false, error: 'INVALID_JSON' };
    }
    throw error;
  }
}
```

Bạn có thể đặt cả hai `export` trong một file để tự thử. Hãy kiểm tra thêm `new ValidationError('Sai', 'email') instanceof Error` là `true`, và `parseJson('null')` thành công với `value: null`: chuỗi JSON `null` hợp lệ, khác với một lỗi parse.

## Chốt kiến thức – Ghi vào vở

- Ném `Error` object để có thông tin gỡ lỗi. `catch` chỉ bắt lỗi phát sinh trong `try` tương ứng; không xử lý được thì `throw` lại.
- `finally` chạy cả khi `try` trả về hoặc ném lỗi. Tránh `return` hoặc `throw` mới trong đó vì có thể che kết quả và lỗi gốc.
- Tạo `class ValidationError extends Error`, gọi `super(message)` rồi gán thông tin cần thiết; dùng `instanceof` để phân loại.
- Muốn `try/catch` trong hàm `async` bắt Promise rejection, hãy `await` Promise **bên trong `try`**. `return promise` chuyển trách nhiệm xử lý cho caller.

**Đọc thêm:** [MDN: `try...catch`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/try...catch), [MDN: `Error`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Error), [MDN: `async function`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/async_function).

