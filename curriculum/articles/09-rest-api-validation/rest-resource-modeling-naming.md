# Thiết kế tài nguyên cho REST API

Khi mới xây dựng API, người ta rất dễ đặt tên URL theo kiểu động từ: `/getUsers`, `/createOrder`, `/deleteTask?id=5`. Khi dự án lớn lên tới 50 endpoint, danh sách URL trở nên lộn xộn và không nhất quán.

**REST** giải quyết vấn đề này bằng một quy ước đơn giản: **URL là danh từ chỉ tài nguyên**, còn **HTTP method là động từ** thể hiện hành động trên tài nguyên đó.

## Quy chuẩn đặt tên URL và ánh xạ Method

| Hành động | HTTP Method | URL chuẩn REST | Ghi chú |
|---|---|---|---|
| Lấy danh sách | `GET` | `/tasks` | Không gây thay đổi dữ liệu |
| Tạo mới | `POST` | `/tasks` | Trả `201 Created` |
| Lấy chi tiết | `GET` | `/tasks/:id` | Trả `404` nếu không tồn tại |
| Cập nhật | `PATCH` / `PUT` | `/tasks/:id` | Dùng method ghi, không dùng `GET` |
| Xóa | `DELETE` | `/tasks/:id` | Trả `204 No Content` |

Tuyệt đối **không bao giờ** dùng `GET /tasks/5/delete` để xóa dữ liệu! Vì trình duyệt, prefetch hoặc bot tìm kiếm có thể tự động gọi link `GET`, gây mất dữ liệu ngoài ý muốn.

## Giới hạn độ sâu Nested Resource

Khi một tài nguyên thuộc về tài nguyên khác (ví dụ task của một user), đường dẫn `/users/:userId/tasks` rất tự nhiên. Nhưng hãy giữ độ sâu **tối đa 1–2 tầng**. Nếu bạn viết `/orgs/:orgId/teams/:teamId/projects/:projectId/tasks/:taskId`, URL vừa dài dòng vừa khó bảo trì. Lúc đó hãy đưa thẳng về `/projects/:projectId/tasks` hoặc dùng query string `/tasks?projectId=...&status=open` cho việc lọc, sắp xếp và phân trang.

## Chốt kiến thức – Ghi vào vở

- REST URL dùng **danh từ số nhiều** (`/tasks`, `/tasks/:id`), HTTP method thể hiện hành động; tuyệt đối không dùng `GET` để sửa hoặc xóa.
- Giữ nested resource tối đa 1–2 tầng và dùng query string cho filter, sort và pagination.

**Đọc thêm:** [MDN: HTTP Methods](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Methods) · [Express Routing](https://expressjs.com/en/guide/routing/)
