# Gửi request với fetch

Không chỉ nhận request từ người dùng, một backend Node.js thường xuyên phải **gọi ra ngoài** tới các dịch vụ khác: cổng thanh toán, dịch vụ gửi email, hoặc một microservice nội bộ. Từ Node.js 18 trở đi (và ổn định ở Node 24 trên nền Undici), **`fetch()`** đã được tích hợp sẵn làm chuẩn giao tiếp HTTP client mà không cần cài thêm thư viện ngoài.

## Hai cái bẫy lớn khi dùng `fetch()`

**1. `fetch()` KHÔNG báo lỗi khi gặp `404` hay `500`:** khác với một số thư viện cũ, `fetch()` chỉ reject Promise khi mất mạng, lỗi DNS hoặc bị hủy bởi `AbortSignal`. Nếu server kia trả về `404 Not Found` hay `500 Internal Server Error`, Promise vẫn resolve bình thường! Vì vậy, luôn kiểm tra `res.ok` (tương đương status `200–299`):

```js
export async function fetchOrder(orderId) {
  const response = await fetch(`https://api.example.com/orders/${orderId}`, {
    signal: AbortSignal.timeout(4000),
  });

  if (!response.ok) {
    throw new Error(`API trả lỗi HTTP ${response.status}`);
  }

  return response.json();
}
```

**2. Luôn gắn timeout và đọc (hoặc hủy) body:** nếu không truyền `signal: AbortSignal.timeout(4000)`, một server bên kia bị treo có thể giữ socket của bạn mãi mãi. Ngoài ra, mỗi `response` chỉ được đọc body đúng **một lần** (`.json()` hoặc `.text()`); nếu bạn kiểm tra `!response.ok` và không đọc body lỗi đó, hãy gọi `await response.body?.cancel()` để giải phóng kết nối mạng ngay lập tức.

## An toàn khi URL đến từ người dùng (SSRF)

Nếu backend của bạn nhận một URL từ người dùng gửi lên (ví dụ tải ảnh đại diện từ link hoặc gọi webhook) rồi truyền thẳng vào `fetch(userUrl)`, kẻ xấu có thể nhập `http://127.0.0.1:8080/admin` hoặc `http://169.254.169.254/latest/meta-data` để tấn công vào mạng nội bộ của server (**SSRF** — *Server-Side Request Forgery*). Luôn kiểm tra scheme (`https:`) và đối chiếu hostname với danh sách cho phép (*allowlist*) trước khi gọi `fetch`.

## Chốt kiến thức – Ghi vào vở

- `fetch()` có sẵn trong Node.js (dựa trên Undici), không tự reject khi gặp `404`/`500` — luôn kiểm tra `res.ok`.
- Luôn truyền `AbortSignal.timeout(ms)` hoặc `AbortSignal.any(...)` để tránh treo kết nối vô hạn.
- Mỗi response body chỉ đọc một lần; gọi `res.body?.cancel()` nếu bỏ qua body; kiểm tra allowlist URL trước khi fetch để chống SSRF.

**Đọc thêm:** [Node.js: Fetch API](https://nodejs.org/learn/getting-started/fetch) · [MDN: Response](https://developer.mozilla.org/en-US/docs/Web/API/Response)
