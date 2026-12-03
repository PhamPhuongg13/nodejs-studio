# Ngăn mã độc trong HTML

**XSS (*Cross-Site Scripting*)** xảy ra khi dữ liệu do người dùng nhập vào (như tên hiển thị, bình luận, link profile) được render lại trên trang web mà không xử lý an toàn, khiến trình duyệt thực thi nhầm đoạn mã đó như **HTML hoặc JavaScript**. Kẻ tấn công có thể lợi dụng XSS để đánh cắp token trong bộ nhớ trình duyệt hoặc thực hiện hành động thay mặt nạn nhân.

## Xử lý đúng theo từng ngữ cảnh đầu ra

Không có một hàm `escape()` chung cho mọi vị trí — bạn phải xử lý đúng theo **ngữ cảnh** nơi dữ liệu xuất hiện:

1. **Văn bản trong HTML (HTML body)**: luôn escape 5 ký tự đặc biệt (`&`, `<`, `>`, `"`, `'`) trên server (như `<%= ... %>` trong EJS), hoặc dùng `element.textContent` (không dùng `innerHTML`) ở phía trình duyệt.
2. **Đường dẫn trong thuộc tính `href` / `src`**: escape HTML thôi **chưa đủ**! Nếu người dùng nhập `javascript:alert(1)` làm link website cá nhân rồi bạn đặt vào `<a href="<%= user.website %>">`, người dùng bấm vào link đó sẽ chạy ngay mã JavaScript độc hại! Luôn parse bằng `new URL(link)` và chỉ cho phép giao thức **`https:`** hoặc **`http:`**:

```js
export function toSafeHttpUrl(rawUrl) {
  try {
    const parsed = new URL(rawUrl);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:' ? parsed.toString() : null;
  } catch {
    return null;
  }
}
```

Đặt `HttpOnly` cho cookie phiên và bật **CSP** là các lớp giảm thiểu thiệt hại rất quan trọng, nhưng **output encoding + URL protocol allowlist** mới là tuyến phòng thủ gốc rễ chống XSS.

## Chốt kiến thức – Ghi vào vở

- XSS xảy ra khi dữ liệu người dùng không được xử lý và bị trình duyệt thực thi như HTML/JavaScript.
- Luôn xử lý theo đúng ngữ cảnh: escape/textContent cho HTML text, và kiểm tra protocol `https:`/`http:` qua `new URL()` cho link `href`/`src`.
- Cookie `HttpOnly` và CSP là lớp hỗ trợ quan trọng, không thay thế được output encoding.

**Đọc thêm:** [OWASP: XSS Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html) · [MDN: XSS](https://developer.mozilla.org/en-US/docs/Web/Security/Attacks/XSS)
