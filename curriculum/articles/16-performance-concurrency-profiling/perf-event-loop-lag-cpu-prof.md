# Tìm nguyên nhân Event Loop chậm

API bình thường chạy 10 ms, nhưng khi có 50 người dùng cùng lúc lại vọt lên 800 ms dù CPU vẫn chưa chạm 100%. Làm sao biết main thread của Node.js đang bị kẹt ở đâu thay vì đoán mò?

## Đo độ trễ thực tế với `monitorEventLoopDelay()` và `eventLoopUtilization()`

Module chuẩn `node:perf_hooks` cung cấp hai công cụ đo sức khỏe Event Loop cực kỳ nhẹ, có thể chạy ngay trong production:

```js
import { monitorEventLoopDelay, performance } from 'node:perf_hooks';

const histogram = monitorEventLoopDelay({ resolution: 20 });
histogram.enable();

// Sau một khoảng thời gian chạy tải:
const p99Ms = histogram.percentile(99) / 1e6; // Chuyển từ nanosecond sang ms!
const elu = performance.eventLoopUtilization();
console.log({ p99LagMs: p99Ms.toFixed(2), utilization: elu.utilization.toFixed(2) });
```

Nếu `p99LagMs` nhảy vọt (ví dụ > 50–100 ms) hoặc `eventLoopUtilization` tiến sát `1.0`, nghĩa là main thread đang bị một đoạn JavaScript đồng bộ giữ chặt!

## Tìm chính xác hàm JS ăn CPU bằng `node --cpu-prof`

Khi đã biết Event Loop bị nghẽn, bạn chạy ứng dụng với cờ **`node --cpu-prof server.js`**, tái hiện lại tải, rồi tắt server. Node sẽ sinh ra một tệp `.cpuprofile` — mở tệp đó trong Chrome DevTools (tab *Performance*) hoặc `speedscope.app` để xem **Flamegraph**: thanh nào rộng nhất trên biểu đồ chính là hàm JavaScript đang ngốn nhiều thời gian CPU nhất (thường là `JSON.parse`, Regex, hoặc vòng lặp tính toán).

## Chốt kiến thức – Ghi vào vở

- Dùng `monitorEventLoopDelay()` (chia `1e6` để đổi sang mili-giây) và `eventLoopUtilization()` để giám sát sức khỏe main thread.
- Dùng `node --cpu-prof` kết hợp Flamegraph để xác định chính xác hàm JavaScript gây nghẽn CPU.

**Đọc thêm:** [Node.js: `monitorEventLoopDelay`](https://nodejs.org/api/perf_hooks.html#perf_hooksmonitoreventloopdelayoptions) · [Node.js: Profiling Applications](https://nodejs.org/en/learn/getting-started/profiling)
