# Quản lý nhóm worker thread

Khi truyền một `Buffer` hoặc mảng dữ liệu 50 MB từ main thread sang Worker bằng `worker.postMessage(data)`, mặc định Node.js phải **sao chép (structured clone)** toàn bộ 50 MB đó sang bộ nhớ của Worker — vừa chậm vừa tốn gấp đôi RAM!

## Transferables (Zero-Copy `O(1)`) vs `SharedArrayBuffer` + `Atomics`

1. **Transferable Objects (`postMessage(ab, [ab])`)**: thay vì sao chép, bạn **chuyển hẳn quyền sở hữu** vùng nhớ `ArrayBuffer` đó sang Worker trong thời gian hằng số `O(1)`! Sau khi chuyển, main thread không còn truy cập được `ab` nữa (`ab.byteLength === 0`), nên hoàn toàn **không có race condition**.
2. **`SharedArrayBuffer` + `Atomics`**: nếu nhiều luồng bắt buộc phải **cùng đọc và ghi** chung một vùng nhớ tại một thời điểm, hai luồng ghi đè đồng thời vào cùng ô nhớ sẽ gây *data race* sai kết quả. Khi đó, bắt buộc phải dùng các thao tác nguyên tử như `Atomics.add(view, index, 1)` và `Atomics.load(view, index)`.

## Thiết kế Worker Pool có `maxQueue` (Backpressure)

Một Worker Pool tốt luôn có hai tham số giới hạn: `poolSize` (số worker tối đa) và `maxQueue` (số công việc tối đa được xếp hàng chờ). Khi lưu lượng tăng đột biến làm hàng đợi chạm trần `maxQueue`, Pool phải **từ chối nhanh** (để API trả về `503 Service Unavailable`) thay vì cho xếp hàng vô tận làm tràn RAM.

## Chốt kiến thức – Ghi vào vở

- Dùng Transferables (`postMessage(ab, [ab])`) để chuyển quyền sở hữu `ArrayBuffer` zero-copy trong `O(1)` mà không lo race condition.
- Khi nhiều luồng cùng ghi `SharedArrayBuffer`, bắt buộc dùng `Atomics.add` / `Atomics.load` để tránh data race.
- Đặt `poolSize` cố định và `maxQueue` giới hạn để tạo backpressure, từ chối nhanh khi quá tải thay vì tràn RAM.

**Đọc thêm:** [MDN: Transferable Objects](https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API/Transferable_objects) · [MDN: Atomics](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Atomics)
