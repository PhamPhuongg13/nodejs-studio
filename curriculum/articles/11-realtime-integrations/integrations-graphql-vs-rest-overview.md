# Chọn REST, GraphQL hay tRPC

Khi thiết kế API cho một dự án mới, bạn thường nghe tới ba lựa chọn: **REST**, **GraphQL** và **tRPC**. Mỗi kiểu giải quyết một nỗi đau khác nhau — chọn đúng giúp team đi rất nhanh, chọn sai dễ tự rước thêm độ phức tạp không cần thiết.

## So sánh nhanh REST, GraphQL và tRPC

| Tiêu chí | REST | GraphQL | tRPC |
|---|---|---|---|
| Tổ chức | Theo resource (`/orders/:id`) | Một endpoint (`/graphql`), client chọn field | Gọi hàm RPC trực tiếp giữa TS backend & TS frontend |
| Overfetching / Underfetching | Có thể dư field hoặc cần gọi 2–3 endpoint | Client tự chọn **đúng field** cần lấy | Theo kiểu hàm định nghĩa sẵn |
| HTTP Caching (CDN / `ETag`) | Tận dụng **rất tốt** chuẩn HTTP | Khó hơn vì phần lớn dùng `POST` | Tùy cấu hình (hỗ trợ `GET` query) |
| Thách thức đặc trưng | Quản lý version khi dữ liệu biến động nhiều | N+1 query (cần **DataLoader**), giới hạn depth/complexity, phân quyền từng resolver | Chỉ phát huy tối đa khi cả backend lẫn frontend đều dùng **TypeScript** chung monorepo |

Với các API CRUD thông thường, API công khai cho nhiều bên thứ ba, hoặc hệ thống cần tận dụng tối đa HTTP caching (`ETag`, `Cache-Control`, CDN), **REST** vẫn là lựa chọn đơn giản, bền vững và ít rắc rối vận hành nhất. Chỉ dùng GraphQL khi giao diện thực sự có nhiều màn hình phức tạp cần ghép dữ liệu đa chiều và bạn sẵn sàng đầu tư xử lý DataLoader + bảo vệ depth/rate limit.

## Chốt kiến thức – Ghi vào vở

- REST tổ chức theo resource và tận dụng tốt HTTP caching/status codes; GraphQL cho client tự chọn field để giảm overfetching và underfetching.
- GraphQL đòi hỏi giải quyết N+1 bằng DataLoader, giới hạn depth/complexity và phân quyền ở từng resolver.
- Với CRUD thông thường hoặc API cần HTTP cache mạnh, REST thường đơn giản và hiệu quả hơn.

**Đọc thêm:** [GraphQL: Learn](https://graphql.org/learn/) · [GraphQL: Security](https://graphql.org/learn/security/) · [MDN: REST](https://developer.mozilla.org/en-US/docs/Glossary/REST)
