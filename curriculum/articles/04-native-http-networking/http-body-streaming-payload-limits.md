# Đọc request lớn và giới hạn dung lượng

Một HTTP server không giới hạn kích thước request body chẳng khác nào cửa hàng mở toang kho cho người lạ đổ rác vào vô tận. Chỉ cần một client gửi `POST` với body 2 GB (hoặc gửi từng byte một cách chậm chạp để giữ kết nối mở mãi — kiểu tấn công **Slowloris**), server của bạn sẽ cạn sạch RAM hoặc hết sạch socket phục vụ người dùng thật.

## Đếm byte thực nhận, không tin `Content-Length`

Nhiều người kiểm tra `Number(req.headers['content-length']) > maxBytes` rồi yên tâm đọc tiếp. Nhưng `Content-Length` là header do client tự điền — client xấu hoàn toàn có thể khai báo `Content-Length: 100` hoặc gửi dạng `Transfer-Encoding: chunked` (không có `Content-Length`), rồi bơm vào 500 MB dữ liệu!

Cách duy nhất an toàn là **vừa đọc vừa cộng dồn kích thước thực tế từng chunk**, và ngắt ngay lập tức với `413 Payload Too Large` ngay khi tổng byte vượt ngưỡng:

```js
export async function readBodyWithLimit(req, maxBytes = 64 * 1024) {
  const chunks = [];
  let totalBytes = 0;

  for await (const chunk of req) {
    totalBytes += chunk.length;
    if (totalBytes > maxBytes) {
      const error = new Error('Payload vượt quá giới hạn cho phép');
      error.statusCode = 413;
      throw error;
    }
    chunks.push(chunk);
  }

  return Buffer.concat(chunks).toString('utf8');
}
```

Khi `readBodyWithLimit` ném lỗi `413`, bạn trả `res.writeHead(413)` và gọi `req.destroy()` để đóng ngay kết nối đang bơm dữ liệu thừa.

## Đặt timeout cho Server và dùng parser chuẩn cho `multipart`

Ngoài giới hạn dung lượng, luôn cấu hình thời gian chờ tối đa trên `http.Server` (Node.js đã có giá trị mặc định an toàn nhưng bạn có thể siết chặt hơn theo nhu cầu API):
- `server.headersTimeout`: thời gian tối đa chờ client gửi xong phần HTTP headers.
- `server.requestTimeout`: thời gian tối đa cho toàn bộ request.

Với dữ liệu upload file dạng `multipart/form-data`, không bao giờ tự viết regex tách boundary thủ công hay nạp cả file vào mảng `chunks` trong RAM; hãy dùng `stream.pipeline()` ghi thẳng ra đĩa/cloud storage hoặc dùng thư viện streaming chuyên dụng có giới hạn kích thước file và số lượng trường.

## Chốt kiến thức – Ghi vào vở

- Luôn đếm tổng `chunk.length` thực nhận khi đọc `req` và ngắt với `413` nếu vượt ngưỡng — không tin hoàn toàn `Content-Length`.
- Cấu hình `headersTimeout` và `requestTimeout` để chống các kết nối gửi chậm kéo dài (Slowloris).
- Với file upload lớn, xử lý qua `pipeline()` có giới hạn byte thay vì gom toàn bộ vào RAM.

**Đọc thêm:** [Node.js: HTTP](https://nodejs.org/api/http.html) · [Node.js: Backpressuring in Streams](https://nodejs.org/en/learn/modules/backpressuring-in-streams)
