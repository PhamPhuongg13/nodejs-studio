# `this`, prototype và class

**Bài 003 · Module 00 · ID:** `js-this-prototypes-classes`  
**Nên học trước:** `js-execution-context-hoisting` · **Thời gian gợi ý:** 25 phút

Bạn có một service với method `list()`. Gọi `service.list()` thì chạy, nhưng đưa `service.list` làm callback lại báo `Cannot read properties of undefined`. Method vẫn là method ấy; điều thay đổi là **cách gọi**. Để hiểu lỗi này, ta sẽ tìm hiểu `this`, rồi xem class và prototype đặt method ở đâu.

Học xong, bạn có thể dự đoán `this` khi gọi method trực tiếp hoặc tách ra, giải thích vì sao một instance tìm được method nằm trên prototype, và viết một `AppError extends Error` để phân biệt lỗi ứng dụng.

## `this` phụ thuộc vào lời gọi

```js
const user = {
  name: 'An',
  greet() {
    return `Xin chào, ${this.name}`;
  },
};

console.log(user.greet());
```

```text
Xin chào, An
```

Trong `user.greet()`, object trước dấu chấm là *receiver* của lời gọi, nên `this` bên trong `greet` là `user`. Bản thân hàm `greet` không “dính vĩnh viễn” với object ấy.

Lưu đoạn sau trong tệp `.mjs` để chạy ở chế độ ES module:

```js
const user = {
  name: 'An',
  greet() {
    return `Xin chào, ${this.name}`;
  },
};

const greet = user.greet;
try {
  console.log(greet());
} catch (error) {
  console.log(error.name);
}
```

```text
TypeError
```

`greet()` là lời gọi hàm độc lập, không còn receiver. Trong ES module và class method, strict mode làm `this` của lời gọi ấy là `undefined`; đọc `this.name` gây `TypeError`. Đây là nguyên nhân quen thuộc khi truyền `controller.list` cho router rồi bên trong method dùng `this.service`.

Nếu cần truyền method làm callback, bạn có thể gắn receiver trước:

```js
const greetAn = user.greet.bind(user);
console.log(greetAn());
```

```text
Xin chào, An
```

Chạy đoạn `bind` ngay sau ví dụ `user` phía trên. `bind(user)` tạo một hàm mới; khi gọi hàm mới, `this` đã được cố định là `user`. Một cách khác là wrapper `() => user.greet()`, để lời gọi thật vẫn ở dạng `user.greet()`. Arrow function không tự tạo `this` riêng mà lấy `this` từ môi trường nơi nó được viết; trong wrapper này ta dùng tên `user` trực tiếp, nên không cần dựa vào `this` của arrow.

## Vì sao instance có method dù không sở hữu nó?

```js
class User {
  constructor(name) {
    this.name = name;
  }

  greet() {
    return `Hi ${this.name}`;
  }
}

const an = new User('An');
console.log(an.greet());
console.log(Object.hasOwn(an, 'greet'));
console.log(Object.hasOwn(User.prototype, 'greet'));
```

```text
Hi An
false
true
```

`new User('An')` tạo instance rồi chạy constructor để đặt `name` lên chính instance. Method `greet` được đặt trên `User.prototype`, một object mà các instance của `User` có thể dùng chung. Khi đọc `an.greet`, JavaScript tìm trên `an` trước; không thấy thì theo liên kết `[[Prototype]]` tới `User.prototype`. Đường tìm kiếm này là *prototype chain*.

Class là cú pháp thuận tiện để tạo object, constructor và method trên prototype. Nó không tự bind method: `const fn = an.greet; fn()` vẫn mất receiver như ví dụ đầu. `static` method lại nằm trên class (ví dụ `User.createGuest()`), không nằm trên `an`.

## Một lỗi ứng dụng có thể kế thừa `Error`

Trong backend, ta muốn giữ `message` và stack trace như lỗi thông thường, đồng thời kèm HTTP status để tầng xử lý lỗi quyết định phản hồi. Class kế thừa `Error` đáp ứng nhu cầu đó:

```js
class AppError extends Error {
  constructor(message, status = 500) {
    super(message);
    this.name = 'AppError';
    this.status = status;
  }
}

const error = new AppError('Thiếu token', 401);
console.log(error.message, error.status, error.name);
console.log(error instanceof AppError, error instanceof Error);
```

```text
Thiếu token 401 AppError
true true
```

`super(message)` gọi constructor của `Error` để khởi tạo phần lỗi gốc. Trong constructor của class `extends`, phải gọi `super()` **trước khi dùng `this`**. `extends Error` nối prototype chain nên `instanceof Error` vẫn đúng. Tầng xử lý lỗi sau này có thể dùng `error instanceof AppError` để nhận diện loại lỗi và đọc `status`.

Bài Code dùng `CounterService` để kiểm tra `this.value` và vị trí của method trên prototype; bài thứ hai yêu cầu `AppError` có `message`, `name`, `status` và hai phép `instanceof` đúng. Cả hai đều dựa trực tiếp trên ví dụ vừa chạy.

## Chốt kiến thức – Ghi vào vở

- Với hàm thường, `obj.method()` đặt `this` là `obj`; tách method ra gọi riêng trong strict mode cho `this === undefined`.
- `bind(obj)` hoặc wrapper gọi lại `obj.method()` giúp callback giữ đúng receiver.
- Khi đọc thuộc tính, JavaScript tìm trên instance rồi đi lên prototype chain; class method thường nằm trên prototype.
- Class kế thừa `Error` cần gọi `super(message)` trước khi dùng `this`; `instanceof` đi theo prototype chain.

**Đọc thêm:** [MDN: `this`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/this) cho các cách gọi; [MDN: Inheritance and the prototype chain](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Inheritance_and_the_prototype_chain) cho cách tìm thuộc tính; [MDN: Classes](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes) cho `extends` và `super`.

