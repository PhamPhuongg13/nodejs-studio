# Thực hành: Chuyển API sang TypeScript

Bài lab tổng kết Module 13 đưa một Express 5 API viết bằng JavaScript thuần sang **TypeScript strict mode** mà không làm gián đoạn hệ thống đang chạy — nâng cấp từng phần một cách có kiểm soát.

## Lộ trình chuyển đổi an toàn từng bước

1. **Bật `tsconfig.json` chuẩn `NodeNext` + `strict: true`** (có thể bật `allowJs: true` trong giai đoạn chuyển tiếp để file `.js` cũ và `.ts` mới chạy song song).
2. **Tách `createApp()` khỏi `listen()`**: giữ nguyên hợp đồng endpoint, status code và định dạng JSON trả về để toàn bộ integration test hiện có vẫn chạy qua bình thường.
3. **Định kiểu đầu vào bằng Zod + `z.infer`**: ở mỗi route `POST`/`PATCH`, gọi `schema.safeParse(req.body)`. Nếu thất bại, trả `400`; nếu thành công, truyền `result.data` (đã có type chính xác từ TypeScript!) xuống tầng Service/Repository.
4. **Dựa vào Express 5 error middleware**: giữ các route handler `async` gọn nhẹ; lỗi bất ngờ sẽ tự chảy về middleware 4 tham số `(err, req, res, next)` để trả `500` an toàn.

Chạy `npm run typecheck` song song với toàn bộ bộ test API là thước đo chắc chắn nhất xác nhận quá trình chuyển đổi sang TypeScript thành công.

## Chốt kiến thức – Ghi vào vở

- TypeScript không thay thế runtime validation: luôn dùng Zod `safeParse(req.body)` và xử lý tiếp trên `result.data`.
- Tách `createApp()` khỏi `listen()` để dễ giữ integration test xanh xuyên suốt quá trình nâng cấp từng route sang TypeScript.
- Trả `400` cho lỗi validation đầu vào, để Express 5 error middleware xử lý lỗi bất ngờ (`500`).

**Đọc thêm:** [Express 5 Migration Guide](https://expressjs.com/en/guide/migrating-5.html) · [Zod: Basics](https://zod.dev/basics)
