# Giới hạn số tác vụ chạy cùng lúc

`Promise.all` giúp chạy nhiều tác vụ bất đồng bộ song song rất nhanh. Nhưng hãy thử nghĩ: nếu bạn có danh sách 5.000 ảnh cần tải hoặc 5.000 user cần gọi API ngoài, và bạn viết `await Promise.all(ids.map((id) => fetchUser(id)))`, cả **5.000 kết nối** sẽ đồng loạt mở ra trong cùng một tích tắc! Kết quả gần như chắc chắn là hết socket, sập server đích hoặc bị chặn vì gửi quá tải.

Giải pháp là kiểm soát **Concurrency** — chỉ cho phép tối đa `limit` tác vụ chạy cùng một thời điểm (ví dụ 5 hoặc 10), xong một cái mới lấy cái tiếp theo vào chạy.

## Viết hàm `mapLimit` giữ đúng thứ tự đầu vào

Một điểm tinh tế khi viết `mapLimit(items, limit, worker)`:
- Không được tạo trước mảng Promise (vì gọi `worker(item)` là nó chạy ngay lập tức!). Ta phải tạo một số lượng `workers` cố định (bằng `Math.min(limit, items.length)`), mỗi worker lấy từng chỉ số `index` tăng dần từ biến dùng chung.
- Lưu kết quả vào `results[currentIndex]` để dù tác vụ sau xong trước tác vụ trước, mảng trả về vẫn giữ **đúng thứ tự** của `items` ban đầu.

```js
export async function mapLimit(items, limit, task) {
  if (!Number.isInteger(limit) || limit < 1) {
    throw new RangeError('limit phải là số nguyên >= 1');
  }

  const results = new Array(items.length);
  let nextIndex = 0;

  async function runWorker() {
    while (nextIndex < items.length) {
      const current = nextIndex++;
      results[current] = await task(items[current], current);
    }
  }

  const workerCount = Math.min(limit, items.length);
  await Promise.all(Array.from({ length: workerCount }, () => runWorker()));
  return results;
}
```

Hãy để ý tại sao dòng `const current = nextIndex++;` lại an toàn không bị hai worker lấy trùng một số: JavaScript đơn luồng thực thi đoạn code đồng bộ từ `nextIndex++` đến trước `await` mà không bị ngắt quãng. Worker thứ nhất lấy `0` và tăng lên `1` xong rồi mới chạm `await`; lúc đó worker thứ hai mới chạy và lấy `1`.

## Phân biệt Concurrency Limit và Rate Limit

Hai khái niệm này thường đi cùng nhau nhưng kiểm soát hai thứ khác nhau:
- **Concurrency limit** (giới hạn đồng thời): tối đa bao nhiêu tác vụ **đang mở cùng lúc** (ví dụ tối đa 5 request đang chờ phản hồi).
- **Rate limit** (giới hạn tốc độ): tối đa bao nhiêu tác vụ được **bắt đầu trong một khoảng thời gian** (ví dụ tối đa 100 request mỗi phút theo quy định của API bên thứ ba).

## Chốt kiến thức – Ghi vào vở

- `Promise.all` không tự giới hạn số tác vụ đồng thời; hãy trì hoãn việc gọi hàm bằng worker pool như `mapLimit`.
- Ghi kết quả vào `results[current]` theo chỉ số giúp giữ nguyên thứ tự input dù các tác vụ xong lệch nhau.
- Concurrency limit giới hạn số tác vụ đang mở cùng lúc; rate limit giới hạn số tác vụ bắt đầu theo đơn vị thời gian.

**Đọc thêm:** [MDN: Promise.all](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/all)
