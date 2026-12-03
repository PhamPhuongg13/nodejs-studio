# Trả HTML hay JSON?

Express có thể đóng cả hai vai trò: vừa làm server **SSR (Server-Side Rendering)** trả về trang HTML hoàn chỉnh bằng template engine như **EJS**, vừa làm **JSON API** phục vụ cho ứng dụng React/Vue hoặc mobile app. Hiểu rõ khi nào dùng kiểu nào và cách phòng chống lỗ hổng khi render HTML là kỹ năng nền tảng quan trọng.

## So sánh SSR (`res.render`) và JSON API (`res.json`)

| Tiêu chí | SSR (`res.render`) | JSON API (`res.json`) |
|---|---|---|
| Dữ liệu trả về | HTML đã ghép sẵn dữ liệu | Dữ liệu JSON thuần |
| Phù hợp cho | Trang nội dung cần SEO, trang đơn giản, email template | Ứng dụng SPA (React/Vue), mobile app, tích hợp đa nền tảng |
| Ai render giao diện? | Server Node.js | Trình duyệt / Mobile client |

```js
// JSON API
app.get('/api/profile', (_req, res) => {
  res.json({ name: 'An', role: 'member' });
});

// SSR với EJS (sau khi app.set('view engine', 'ejs'))
app.get('/profile', (_req, res) => {
  res.render('profile', { name: 'An' });
});
```

## Cẩn thận XSS khi render dữ liệu người dùng vào HTML

Trong EJS, có hai thẻ nhìn gần giống nhau nhưng khác nhau một trời một vực về bảo mật:
- `<%= userInput %>`: **tự động escape** các ký tự đặc biệt (`<`, `>`, `&`, `"`) thành HTML entity an toàn.
- `<%- userInput %>`: chèn **HTML thô** trực tiếp vào trang! Nếu `userInput` chứa `<script>...</script>`, đoạn mã độc sẽ chạy thẳng trên trình duyệt của người xem (**XSS**).

Vì vậy, **luôn dùng `<%= ... %>`** cho mọi dữ liệu đến từ người dùng hoặc database. Chỉ dùng `<%- ... %>` cho nội dung đã qua bộ làm sạch (sanitizer) tin cậy tuyệt đối.

## Chốt kiến thức – Ghi vào vở

- SSR (`res.render`) trả HTML hoàn chỉnh phù hợp cho trang cần SEO; JSON API (`res.json`) trả dữ liệu thuần cho SPA và mobile app.
- Trong EJS, luôn dùng thẻ escape `<%= ... %>` cho dữ liệu đầu vào để phòng chống XSS; tránh `<%- ... %>` với dữ liệu chưa được sanitize.

**Đọc thêm:** [Express: Using template engines](https://expressjs.com/en/guide/using-template-engines/) · [Express 5 Response API](https://expressjs.com/en/5x/api/)
