# Tải file lên an toàn

`express.json()` chỉ đọc được dữ liệu JSON; khi người dùng tải lên ảnh đại diện hay tài liệu PDF từ trình duyệt, dữ liệu được gửi ở định dạng **`multipart/form-data`**. Trong hệ sinh thái Express, middleware phổ biến nhất để đọc `multipart/form-data` là **`multer`**.

Nhưng tính năng upload file cũng là một trong những cửa ngõ rủi ro bảo mật cao nhất của ứng dụng web nếu thiếu các hàng rào giới hạn.

## Chỉ gắn `multer` cho đúng route upload và luôn đặt `limits`

Tuyệt đối không dùng `app.use(upload.any())` cho toàn bộ ứng dụng. Hãy gắn `multer` ở cấp route (`upload.single('avatar')`) và luôn cấu hình `limits` chặt chẽ:

```js
import multer from 'multer';

const upload = multer({
  dest: '/var/app/private-uploads', // Lưu NGOÀI thư mục public/!
  limits: {
    fileSize: 2 * 1024 * 1024, // Tối đa 2 MB mỗi file
    files: 1,                  // Tối đa 1 file mỗi request
  },
});

app.post('/profile/avatar', upload.single('avatar'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'Chưa chọn tệp tải lên' });
  }
  return res.status(201).json({ fileId: req.file.filename, size: req.file.size });
});
```

## Ba nguyên tắc an toàn bắt buộc khi nhận file upload

1. **Không tin `originalname` hay `mimetype` từ client**: kẻ xấu có thể đổi tên một script độc hại thành `avatar.png` hoặc sửa header `Content-Type: image/png` rất dễ dàng. Luôn tự sinh tên file ngẫu nhiên (UUID), bỏ hoàn toàn đường dẫn gốc của client, và kiểm tra **magic bytes** (vài byte đầu thực sự của file) nếu cần xác minh đúng loại ảnh/PDF.
2. **Lưu ngoài thư mục `public/`**: không bao giờ lưu trực tiếp file người dùng tải lên vào thư mục đang mở `express.static('public')`. Nếu kẻ xấu upload được file `.html` hoặc `.svg` chứa `<script>`, trình duyệt mở file đó trực tiếp sẽ kích hoạt XSS trên domain của bạn.
3. **Bắt `MulterError` trong Error Middleware**: khi file vượt `fileSize`, `multer` ném ra `MulterError` với `err.code === 'LIMIT_FILE_SIZE'`; hãy bắt lỗi này để trả về `413` hoặc `400` rõ ràng thay vì `500`.

## Chốt kiến thức – Ghi vào vở

- Chỉ gắn `multer` cho đúng route cần upload và luôn giới hạn `fileSize`, `files` qua `limits`.
- Không tin `mimetype` hoặc `originalname` từ client; tự sinh tên file ngẫu nhiên và kiểm tra nội dung thực khi cần.
- Lưu file upload **ngoài** thư mục `public/` để tránh biến file người dùng thành mã thực thi trực tiếp trên domain.

**Đọc thêm:** [Multer Official Repository](https://github.com/expressjs/multer) · [Express: Using middleware](https://expressjs.com/en/guide/using-middleware/)
