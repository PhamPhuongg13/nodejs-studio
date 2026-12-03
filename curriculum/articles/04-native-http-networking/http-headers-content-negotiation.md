# Header và kiểu dữ liệu trả về

Nếu HTTP body là "món hàng" bên trong gói bưu kiện, thì **HTTP Headers** chính là "nhãn dán" bên ngoài: cho biết gói hàng này là JSON hay ảnh PNG, nặng bao nhiêu byte, ai gửi, có vé thông hành hợp lệ không, và có được phép lưu cache hay không.

## `Content-Type` vs `Accept`: Hai chiều của định dạng dữ liệu

Hai header này rất hay bị dùng ngược chiều nhau:
- **`Content-Type`**: mô tả định dạng của body **đang được gửi đi** (client gửi JSON lên thì đặt `Content-Type: application/json`; server trả HTML về thì đặt `Content-Type: text/html; charset=utf-8`).
- **`Accept`**: client nói với server rằng *"Tôi muốn nhận kết quả ở định dạng nào"* (ví dụ `Accept: application/json` hoặc `Accept: text/csv`).

Cơ chế server đọc `Accept` để chọn định dạng trả về phù hợp gọi là **Content Negotiation** (thương lượng nội dung):

```js
function handleReport(req, res) {
  const accept = req.headers.accept ?? 'application/json';

  // Báo cho proxy/cache biết response thay đổi tùy theo header Accept
  res.setHeader('Vary', 'Accept');

  if (accept.includes('text/csv')) {
    res.writeHead(200, { 'content-type': 'text/csv; charset=utf-8' });
    res.end('id,total\n1,50000\n');
    return;
  }

  res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify([{ id: 1, total: 50000 }]));
}
```

Để ý dòng `res.setHeader('Vary', 'Accept')`: nếu đứng trước server của bạn có một CDN hoặc reverse proxy, `Vary: Accept` ngăn CDN lấy nhầm bản JSON đã cache để trả cho một client đang đòi `text/csv`!

## An toàn khi đọc và ghi log Headers

`req.headers` là dữ liệu từ bên ngoài gửi vào, không đáng tin:
- Header `Authorization` (chứa Bearer token, Basic auth) và `Cookie` chứa thông tin xác thực nhạy cảm — **tuyệt đối không** `console.log(req.headers)` nguyên vẹn trong log production, hãy lọc ẩn (*redact*) chúng trước khi ghi log.
- Khi trả dữ liệu tải về hoặc nhúng nội dung, luôn đặt `Content-Type` chính xác kèm `charset=utf-8` cho text/JSON để trình duyệt không tự suy đoán sai kiểu file.

## Chốt kiến thức – Ghi vào vở

- `Content-Type` khai báo định dạng của body đang gửi/trả; `Accept` cho biết định dạng client muốn nhận.
- Khi trả nhiều định dạng khác nhau dựa theo `Accept`, luôn thêm `Vary: Accept` để cache không trộn nhầm bản lưu.
- Không bao giờ ghi raw `Authorization` hay `Cookie` header vào log.

**Đọc thêm:** [MDN: Content negotiation](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Content_negotiation) · [Node.js: HTTP](https://nodejs.org/api/http.html)
