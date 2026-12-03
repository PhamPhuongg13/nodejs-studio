# Request đi qua NestJS thế nào?

Khác với Express chỉ có một danh sách middleware phẳng chạy nối tiếp nhau, **NestJS** chia đường đi của một request thành các trạm chuyên trách rõ ràng để mỗi lớp chỉ làm đúng một nhiệm vụ.

```mermaid
flowchart LR
  M["Middleware"] --> G["Guards (AuthZ)"]
  G --> I1["Interceptors (Pre)"]
  I1 --> P["Pipes (Validation)"]
  P --> H["Route Handler"]
  H --> I2["Interceptors (Post)"]
```

## Thứ tự thực thi và vai trò từng thành phần

1. **Middleware**: chạy đầu tiên (tương tự Express middleware: logging, requestId).
2. **Guards (`CanActivate`)**: quyết định request có **quyền** đi tiếp không (kiểm tra JWT, Role, Permission); từ chối thì trả `401` hoặc `403`.
3. **Interceptors (Pre/Post)**: bọc trước và sau handler — đo thời gian chạy, biến đổi response, hoặc gắn logging.
4. **Pipes (`ValidationPipe` / `ParseIntPipe`)**: kiểm tra và ép kiểu dữ liệu đầu vào trước khi vào Controller handler; sai thì trả `400`.
5. **Exception Filters**: bắt mọi lỗi ném ra từ Guard, Pipe, Interceptor hoặc Handler để chuẩn hóa thành JSON response thống nhất.

## Chốt kiến thức – Ghi vào vở

- Thứ tự chuẩn của NestJS: **Middleware → Guards → Interceptors (Pre) → Pipes → Handler → Interceptors (Post)**.
- **Exception Filters** chuẩn hóa mọi lỗi phát sinh từ các tầng trên thành JSON thống nhất.

**Đọc thêm:** [NestJS: Request Lifecycle](https://docs.nestjs.com/faq/request-lifecycle) · [NestJS: Guards](https://docs.nestjs.com/guards)
