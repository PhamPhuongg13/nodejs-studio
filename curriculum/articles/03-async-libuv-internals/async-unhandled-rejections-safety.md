# Xử lý lỗi bất đồng bộ chưa được bắt

Trong code đồng bộ, một lỗi `throw` không có `try / catch` sẽ làm dừng chương trình ngay lập tức. Với Promise, nếu một Promise bị `reject` mà không có `.catch()` hoặc `await` nằm trong `try / catch`, lỗi đó trở thành **`unhandledRejection`** — một trong những nguyên nhân phổ biến nhất khiến server Node.js tự sập giữa chừng.

## Vì sao quên `.catch()` làm sập tiến trình Node.js?

Từ Node.js 15 trở đi (bao gồm Node 24 hiện đại), hành vi mặc định khi xảy ra `unhandledRejection` là **ném lỗi và thoát tiến trình với mã lỗi khác 0** (crash). Lý do rất hợp lý: một lỗi không ai xử lý đồng nghĩa với trạng thái ứng dụng có thể đã sai lệch; tiếp tục chạy âm thầm còn nguy hiểm hơn việc khởi động lại sạch sẽ.

Một bẫy rất hay gặp là gọi tác vụ chạy nền (*fire-and-forget*) mà quên gắn `.catch()`:

```js
async function sendAuditEmail(userId) {
  throw new Error(`SMTP timeout cho user ${userId}`);
}

// ❌ Nguy hiểm: không await và cũng không có .catch() -> gây unhandledRejection!
// sendAuditEmail(42);

// ✅ An toàn: luôn gắn .catch() cho tác vụ nền
sendAuditEmail(42).catch((error) => {
  console.error('Gửi email nền thất bại:', error.message);
});
```

```output
Gửi email nền thất bại: SMTP timeout cho user 42
```

Một bẫy tinh vi khác: tạo một Promise bị reject *trước*, rồi mãi một vòng Event Loop sau mới gắn `.catch()`. Node.js kiểm tra `unhandledRejection` ngay khi kết thúc lượt chạy hiện tại; vì vậy luôn gắn `.catch()` hoặc `await` **ngay tại thời điểm khởi tạo Promise**.

## Tầng bảo vệ cuối cùng: `unhandledRejection` và `uncaughtException`

Ở cấp toàn cục `process`, Node.js có hai sự kiện:
- `process.on('unhandledRejection', (reason) => ...)`: bắt Promise bị reject sót.
- `process.on('uncaughtException', (error) => ...)`: bắt lỗi đồng bộ thoát ra ngoài cùng.

Tuyệt đối **không** dùng hai sự kiện này để "nuốt lỗi và cho server chạy tiếp như chưa có gì xảy ra" — đặc biệt với `uncaughtException`, bộ nhớ hoặc kết nối đang mở có thể đã ở trạng thái hỏng. Vai trò đúng của chúng là **ghi log khẩn cấp, đóng server/database gọn gàng (graceful shutdown), rồi thoát tiến trình** để trình quản lý (Docker, Kubernetes, systemd) khởi động lại một bản sạch sẽ.

## Chốt kiến thức – Ghi vào vở

- Mọi Promise bị reject không có handler kịp thời đều tạo `unhandledRejection` và mặc định làm sập tiến trình Node.js hiện đại.
- Các tác vụ chạy nền (fire-and-forget) phải gắn `.catch()` ngay khi khởi tạo để chịu trách nhiệm xử lý lỗi.
- `unhandledRejection` / `uncaughtException` chỉ dùng để log, dọn dẹp tài nguyên và thoát an toàn cho supervisor khởi động lại — không dùng để che lỗi và chạy tiếp.

**Đọc thêm:** [Node.js: Process events](https://nodejs.org/api/process.html)
