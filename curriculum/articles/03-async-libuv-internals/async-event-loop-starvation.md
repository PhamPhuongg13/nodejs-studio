# Tránh làm Event Loop bị nghẽn

Hãy tưởng tượng một quán cà phê chỉ có 1 nhân viên pha chế (main thread). Nếu một vị khách đứng đặt một ly mất 30 giây đồng hồ không rời quầy, 50 vị khách phía sau dù chỉ muốn lấy chai nước suối cũng phải đứng chờ chết trân. Hiện tượng đó trong Node.js gọi là **Event Loop Starvation** (đói tài nguyên vòng lặp sự kiện).

## Hai nguyên nhân gây nghẽn phổ biến

**1. Tác vụ đồng bộ dài trên main thread:** duyệt một mảng 5 triệu phần tử, parse một chuỗi JSON quá lớn, hoặc dùng một biểu thức chính quy (Regex) viết kém gây *catastrophic backtracking* (**ReDoS**) khiến CPU quay 100% trên một request.

**2. Lạm dụng `process.nextTick` đệ quy:** như bạn vừa học ở bài trước, Node luôn xả hết hàng đợi `nextTick` trước khi chuyển sang pha I/O. Nếu một hàm cứ tự gọi lại mình bằng `process.nextTick(repeat)`, pha Poll (nơi nhận HTTP request và I/O) sẽ **không bao giờ được chạm tới**!

```js
// ❌ Nguy hiểm: I/O bị bỏ đói hoàn toàn
function spinNextTick() {
  process.nextTick(spinNextTick);
}
```

## Chia nhỏ theo batch và nhường Event Loop bằng `setImmediate`

Nếu bắt buộc phải xử lý một danh sách lớn trên main thread (chẳng hạn tính toán nhẹ trên 100.000 mục), bạn có thể chia nhỏ công việc thành từng lô (**batch**) và nhường lại Event Loop sau mỗi lô bằng `setImmediate` từ `node:timers/promises`:

```js
import { setImmediate as nextLoopTurn } from 'node:timers/promises';

export async function processInBatches(items, batchSize, handleItem) {
  for (let i = 0; i < items.length; i += batchSize) {
    const slice = items.slice(i, i + batchSize);
    for (const item of slice) {
      handleItem(item);
    }
    // Nhường lại cho pha Timers và Poll phục vụ I/O xen kẽ
    await nextLoopTurn();
  }
}
```

Nhờ `await nextLoopTurn()`, sau mỗi batch (ví dụ 1.000 phần tử), Event Loop có cơ hội nhận thêm HTTP request mới và trả lời các kết nối đang chờ trước khi quay lại xử lý batch tiếp theo ở pha Check.

Bên cạnh đó, để phòng thủ từ đầu vào:
- Luôn giới hạn kích thước payload JSON nhận từ client (ví dụ 100 KB hoặc 1 MB).
- Tránh các Regex lồng lặp `(a+)+` trên chuỗi do người dùng nhập.
- Nếu công việc thực sự nặng về CPU (nén ảnh, mã hóa lớn, AI inference), hãy đưa sang **Worker Threads** hoặc một worker service riêng.

## Chốt kiến thức – Ghi vào vở

- Event Loop starvation xảy ra khi tác vụ đồng bộ dài hoặc chuỗi `nextTick` đệ quy chiếm giữ main thread khiến I/O không thể chạy.
- Chia nhỏ công việc theo batch và `await setImmediate()` (`node:timers/promises`) giúp Event Loop có khe hở phục vụ request xen kẽ.
- Luôn giới hạn kích thước đầu vào, tránh Regex dễ gây ReDoS, và chuyển tác vụ CPU nặng thật sự sang Worker Threads.

**Đọc thêm:** [Do not block the Event Loop](https://nodejs.org/learn/asynchronous-work/dont-block-the-event-loop)
