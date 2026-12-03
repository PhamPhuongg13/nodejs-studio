# Lấy dữ liệu từ object và array

**Bài 004 · Module 00 · ID:** `js-destructuring-spread-rest`  
**Nên học trước:** `js-execution-context-hoisting` · **Thời gian gợi ý:** 20 phút

Một API nhận hồ sơ người dùng gồm `id`, `name`, `email`, `passwordHash` và `profile`. Khi trả dữ liệu cho client, ta chỉ muốn gửi tên, mã và thành phố. Làm sao chọn đúng field mà không vô tình làm lộ thông tin nhạy cảm? Hôm nay ta dùng destructuring để lấy dữ liệu có chủ đích, rồi kết hợp optional chaining và nullish coalescing để xử lý field có thể vắng mặt.

## Lấy đúng những field cần dùng

```js
const user = { id: 7, name: 'An', role: 'admin' };
const { id, name } = user;

console.log(id, name);
```

```text
7 An
```

`{ id, name } = user` đọc hai thuộc tính cùng tên rồi gán vào hai biến. Cú pháp này gọi là *object destructuring*. Nếu tên biến trong chương trình nên diễn đạt rõ nghĩa hơn tên field, ta có thể đổi tên ngay lúc lấy:

```js
const { name: displayName } = user;
console.log(displayName);
```

```text
An
```

Ở đây `name` là tên thuộc tính cần đọc; `displayName` là tên biến mới. Cách viết là `propertyName: variableName`, dễ đọc ngược nếu mới học.

Ta có thể đặt giá trị mặc định cho field bị thiếu:

```js
const profile = { name: undefined };
const { name: displayName = 'Guest' } = profile;
console.log(displayName);
```

```text
Guest
```

Default chỉ được dùng khi giá trị là `undefined` (kể cả thuộc tính không tồn tại). Nếu `name` là `null`, `false` hay chuỗi rỗng, giá trị ấy được giữ nguyên. Array destructuring thì dựa vào vị trí, không dựa vào tên:

```js
const [first, , third] = ['red', 'green', 'blue'];
console.log(first, third);
```

```text
red blue
```

Dấu phẩy thứ hai bỏ qua phần tử ở giữa. Mẫu này hữu ích khi một API trả về tuple có thứ tự đã biết.

## Dấu `...` có thể gom lại hoặc mở rộng ra

Hai cách dùng `...` dưới đây nhìn giống nhau nhưng có vai trò khác nhau:

```js
const user = {
  id: 7,
  name: 'An',
  email: 'an@example.com',
  passwordHash: 'secret-hash',
};

const { passwordHash, ...publicUser } = user;
console.log(publicUser);
```

```text
{ id: 7, name: 'An', email: 'an@example.com' }
```

Trong destructuring, `...publicUser` gom các thuộc tính chưa lấy vào một object mới. Cách gom này gọi là *rest*. Ta đã tách `passwordHash` riêng, vì vậy nó không nằm trong `publicUser`. Tuy nhiên, khi thiết kế phản hồi API, cách an toàn hơn thường là tạo rõ danh sách field được phép trả về; đừng dựa vào việc loại một field nhạy cảm duy nhất nếu object có thể nhận thêm field bí mật khác.

Ở phía bên phải phép gán, `...` mở rộng thuộc tính của object. Đây là *spread*:

```js
const defaults = { port: 3000, debug: false };
const overrides = { port: 4000 };
const config = { ...defaults, ...overrides };

console.log(config);
console.log(defaults.port);
```

```text
{ port: 4000, debug: false }
3000
```

Các thuộc tính của `overrides` xuất hiện sau nên giá trị `port` của nó thắng. `defaults` không bị sửa. Bài Code `mergeConfig(defaults, overrides)` kiểm tra cả thứ tự ưu tiên lẫn việc không mutate hai object đầu vào.

Spread tạo một bản sao **nông**. Object ngoài là object mới, nhưng object lồng bên trong vẫn có thể là cùng tham chiếu:

```js
const original = { profile: { city: 'Huế' } };
const copy = { ...original };
copy.profile.city = 'Đà Nẵng';
console.log(original.profile.city);
```

```text
Đà Nẵng
```

Ta chỉ sao chép lớp ngoài; `copy.profile` vẫn trỏ tới object `profile` cũ. Vì vậy spread không phải cách tự động tạo deep clone.

## Đọc field lồng nhau khi dữ liệu có thể thiếu

Nếu `user.profile` có thể chưa được khai báo, biểu thức `user.profile.city` sẽ ném `TypeError`. Optional chaining (`?.`) dừng truy cập khi gặp `null` hoặc `undefined`:

```js
const user = { id: 7 };
console.log(user.profile?.city);
console.log(user.profile?.city ?? 'Unknown');
```

```text
undefined
Unknown
```

`user.profile` đang là `undefined`, nên `?.city` trả `undefined` thay vì cố đọc `city`. Sau đó toán tử `??` (nullish coalescing) dùng giá trị dự phòng chỉ khi vế trái là `null` hoặc `undefined`.

Khác biệt này rất hữu ích với query parameter hoặc cấu hình số. `||` xem mọi giá trị falsy như `0`, `false`, `''` là thiếu; `??` giữ nguyên chúng:

```js
const options = { limit: 0, debug: false, label: '' };
console.log(options.limit || 20, options.limit ?? 20);
console.log(options.debug ?? true, options.label ?? 'default');
```

```text
20 0
false
```

Nếu `0` nghĩa là “không lấy bản ghi nào”, dùng `|| 20` sẽ âm thầm đổi yêu cầu thành lấy 20 bản ghi. `?? 20` chỉ dự phòng khi client không gửi giá trị (`null` hoặc `undefined`). Optional chaining và `??` giúp đọc dữ liệu an toàn, nhưng **không thay thế validation**: dữ liệu từ request vẫn cần kiểm tra kiểu, giới hạn và trường bắt buộc.

## Ghép thành DTO công khai

DTO là object được tạo để chuyển dữ liệu giữa các tầng hoặc trả cho client. Ta chọn field rõ ràng, đặt default khi thiếu, và đọc `city` an toàn:

```js
function toPublicProfile(user) {
  const { id, name: displayName = 'Guest', profile } = user;
  return {
    id,
    displayName,
    city: profile?.city ?? 'Unknown',
  };
}

console.log(toPublicProfile({ id: 1, secret: 'token' }));
```

```text
{ id: 1, displayName: 'Guest', city: 'Unknown' }
```

`secret` không được chọn vào object trả về. `name` thiếu nên nhận `Guest`; `profile` thiếu nên `?.city` cho `undefined`, rồi `??` thay bằng `Unknown`. Đó chính là hành vi mà bài Code yêu cầu từ `toPublicProfile(user)`. Trường hợp `profile.city` là chuỗi rỗng vẫn phải giữ chuỗi rỗng, vì `??` không coi nó là thiếu.

## Chốt kiến thức – Ghi vào vở

- Object destructuring lấy field theo tên; array destructuring lấy theo vị trí. Default chỉ chạy với `undefined`.
- Rest (`...rest`) gom phần còn lại trong destructuring; spread (`...object`) mở rộng thuộc tính. Với object, field phía sau ghi đè field trùng phía trước.
- Spread chỉ tạo bản sao nông; object lồng nhau vẫn có thể dùng chung tham chiếu.
- `?.` dừng khi gặp `null`/`undefined`; `??` chỉ fallback với hai giá trị ấy nên giữ được `0`, `false` và `''`.
- Tạo DTO bằng cách liệt kê rõ field được phép trả về; vẫn validate input riêng.

**Đọc thêm:** [MDN: Destructuring](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Destructuring) cho object, array và default; [MDN: Spread syntax](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Spread_syntax) cho thứ tự ghi đè và copy nông; [MDN: Optional chaining](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Optional_chaining) cho cách truy cập an toàn.

