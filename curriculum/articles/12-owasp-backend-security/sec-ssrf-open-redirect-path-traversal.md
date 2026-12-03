# Chặn truy cập URL và đường dẫn nguy hiểm

Khi backend của bạn nhận một URL từ người dùng để tải ảnh/webhook, nhận một đường dẫn `next` để chuyển hướng sau khi đăng nhập, hoặc nhận một tên file để tải về, bạn đang mở cửa cho ba lỗ hổng cùng họ "đi lạc ra ngoài vùng cho phép": **SSRF**, **Open Redirect** và **Path Traversal**.

## Ba lỗ hổng và cách chặn chuẩn

| Lỗ hổng | Kẻ xấu làm gì? | Cách chặn an toàn |
|---|---|---|
| **SSRF** | Truyền `http://127.0.0.1:8080/admin` hoặc IP metadata cloud vào hàm `fetch()` của server | Đối chiếu `new URL().origin` với **allowlist** chính xác, chặn `username`/`password` trong URL (`url.username`), tắt `redirect: 'follow'` (`redirect: 'error'`) |
| **Open Redirect** | Truyền `?next=https://evil-phishing.com` sau đăng nhập để lừa nạn nhân | Chỉ chấp nhận đường dẫn tương đối bắt đầu bằng một dấu `/` duy nhất (từ chối `//evil.com` và `\`) hoặc đối chiếu origin allowlist |
| **Path Traversal** | Truyền `../../.env` vào API tải file | Tốt nhất dùng ánh xạ `fileId -> đường dẫn` trong DB; nếu nhận path thì `path.resolve(base, input)` và kiểm tra `target.startsWith(base + path.sep)` |

## Chốt kiến thức – Ghi vào vở

- Chống **SSRF** bằng exact origin allowlist, chặn userinfo và tắt tự động redirect khi gọi `fetch()`.
- Chống **Open Redirect** bằng đường dẫn tương đối bắt đầu bằng `/` (chặn `//` và `\`) hoặc allowlist origin.
- Chống **Path Traversal** bằng ánh xạ ID sang file, hoặc `path.resolve` kèm kiểm tra tiền tố `base + path.sep`.

**Đọc thêm:** [OWASP: SSRF Prevention](https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html) · [OWASP: Unvalidated Redirects](https://cheatsheetseries.owasp.org/cheatsheets/Unvalidated_Redirects_and_Forwards_Cheat_Sheet.html)
