# Tải file lên và xuống theo luồng

Khi người dùng tải một video hay file PDF 500 MB từ API của bạn, hoặc tua nhanh video tới phút thứ 10 trên trình duyệt, server không thể đọc cả file vào RAM rồi `res.send(buffer)`. Trình duyệt cần server hỗ trợ **HTTP Range Requests** và **Streaming** từng đoạn byte trực tiếp từ ổ cứng xuống mạng.

## Hỗ trợ `Range` Request (`206 Partial Content` và `416`)

Khi client gửi header `Range: bytes=0-1023`, quy trình xử lý chuẩn gồm:
1. Kiểm tra đường dẫn file an toàn (`path.resolve` + tiền tố thư mục gốc) để chặn path traversal, sau đó lấy kích thước `fileSize` qua `stat()`.
2. Nếu không có header `Range`: trả `200 OK` kèm `Accept-Ranges: bytes`, `Content-Length: fileSize` và stream toàn bộ file bằng `pipeline(createReadStream(filePath), res)`.
3. Nếu có `Range`: parse `start` và `end`. Nếu `start >= fileSize` hoặc khoảng không hợp lệ, trả về **`416 Range Not Satisfiable`** kèm header `Content-Range: bytes */${fileSize}`.
4. Nếu `Range` hợp lệ: trả về **`206 Partial Content`** với các header bắt buộc và chỉ đọc đúng đoạn byte đó:

```js
res.writeHead(206, {
  'Content-Range': `bytes ${start}-${end}/${fileSize}`,
  'Accept-Ranges': 'bytes',
  'Content-Length': end - start + 1,
  'Content-Type': 'application/octet-stream',
});

await pipeline(createReadStream(filePath, { start, end }), res);
```

Nhờ `{ start, end }` trong `createReadStream` kết hợp `pipeline()`, Express chỉ đọc đúng phần byte khách hàng cần và tự đóng file ngay lập tức nếu khách hàng bấm tắt tab giữa chừng.

## Chốt kiến thức – Ghi vào vở

- Hỗ trợ header `Range` bằng status `206 Partial Content`, `Content-Range`, `Accept-Ranges: bytes` và `416` khi khoảng vượt kích thước file.
- Dùng `createReadStream(path, { start, end })` kết hợp `pipeline()` để stream file lớn ổn định RAM và luôn kiểm tra chống path traversal.

**Đọc thêm:** [MDN: HTTP range requests](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Range_requests) · [Node.js: fs.createReadStream](https://nodejs.org/api/fs.html#fscreatereadstreampath-options)
