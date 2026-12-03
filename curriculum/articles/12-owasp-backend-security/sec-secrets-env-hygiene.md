# Quản lý khóa bí mật

Một trong những sự cố bảo mật phổ biến và tốn kém nhất là vô tình đẩy file `.env` chứa `DATABASE_URL` hoặc `JWT_SECRET` lên GitHub công khai, hoặc viết chuỗi fallback kiểu `process.env.JWT_SECRET || 'dev-secret'` ngay trong code production!

## Nguyên tắc giữ sạch Secret (Secrets Hygiene)

1. **Ngoài mã nguồn, ngoài frontend, ngoài log**: giữ mọi khóa bí mật trong biến môi trường hoặc trình quản lý secret của hạ tầng (Vercel Env, AWS Secrets Manager). Không bao giờ gắn tiền tố `VITE_` hay `NEXT_PUBLIC_` cho secret vì chúng sẽ bị đóng gói thẳng vào mã JavaScript gửi xuống trình duyệt!
2. **`.gitignore` cho `.env`, chỉ commit `.env.example`**: file `.env.example` chỉ liệt kê tên biến (`JWT_SECRET=`, `DATABASE_URL=`) để đồng nghiệp biết cần cấu hình gì.
3. **Fail fast khi khởi động**: kiểm tra mọi biến môi trường bắt buộc ngay lúc app khởi động. Nếu thiếu `JWT_SECRET`, ném lỗi dừng app ngay lập tức chứ **tuyệt đối không** dùng giá trị mặc định `'secret123'`.
4. **Nếu lỡ lộ lên Git**: xóa file ở commit mới là **chưa đủ** vì lịch sử Git vẫn lưu nguyên commit cũ! Bạn bắt buộc phải **thu hồi và xoay vòng (rotate)** toàn bộ key đó ngay lập tức.

## Chốt kiến thức – Ghi vào vở

- Giữ mọi secret ngoài mã nguồn, frontend bundle và log; đưa `.env` vào `.gitignore` và chỉ commit `.env.example`.
- Validate biến môi trường ngay lúc khởi động (fail fast) thay vì dùng chuỗi fallback hard-coded.
- Nếu lỡ lộ secret lên Git, bắt buộc phải thu hồi và thay (rotate) key ngay lập tức.

**Đọc thêm:** [Node.js: Environment Variables](https://nodejs.org/api/environment_variables.html) · [OWASP: Secrets Management](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html)
