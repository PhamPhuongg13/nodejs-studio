# Thử lại sau lỗi

Mạng internet không bao giờ hoàn hảo 100%: một request gọi sang cổng thanh toán hoặc database có thể rớt vì nghẽn mạng chớp nhoáng hoặc quá tải tạm thời. Cơ chế **retry** (thử lại) giúp hệ thống tự phục hồi mà người dùng không hề hay biết.

Nhưng nếu viết retry một cách ngây thơ kiểu "lỗi là gọi lại ngay lập tức trong vòng `for`", bạn có thể vô tình biến một sự cố nhỏ thành một cơn bão DDoS đánh sập chính dịch vụ đối tác.

## Khi nào ĐƯỢC và KHÔNG ĐƯỢC retry?

- **Nên retry**: lỗi mạng tạm thời (`ETIMEDOUT`, `ECONNRESET`), HTTP `429` (Too Many Requests), `502`, `503`, `504`.
- **Không retry**: lỗi do dữ liệu sai hoặc không có quyền (`400 Bad Request`, `401`, `403`, `404`). Dù thử lại 100 lần thì request sai vẫn sẽ sai!
- **Cẩn thận tính Idempotency**: nếu request là "trừ tiền 500k", retry mà server đích không kiểm tra trùng (*idempotency key*) có thể trừ tiền khách hàng hai lần! Chỉ retry những thao tác an toàn để lặp lại (như `GET`) hoặc đã có idempotency key.

## Exponential Backoff và Full Jitter

Thay vì thử lại liên tục mỗi 100 ms, ta dùng **Exponential Backoff**: thời gian chờ tăng theo lũy thừa của 2 sau mỗi lần thất bại (ví dụ `100ms → 200ms → 400ms → 800ms...`), có chặn trần tối đa `maxMs` và giới hạn số lần thử `maxAttempts`.

Tuy nhiên, nếu 1.000 client cùng bị lỗi vào lúc `10:00:00` và tất cả đều chờ đúng `200ms`, rồi cùng lúc `10:00:00.200` cả 1.000 client lại đồng loạt bắn request vào server — đó gọi là hiệu ứng **Thundering Herd** (đàn trâu dẫm đạp).

Để phân tán các lượt gọi lại đều ra theo thời gian, ta thêm **Full Jitter** (nhân trần chờ với một số ngẫu nhiên từ `0` đến `1`):

```js
import { setTimeout as delay } from 'node:timers/promises';

function computeDelayMs(attempt, baseMs, maxMs, random = Math.random) {
  const cap = Math.min(maxMs, baseMs * 2 ** attempt);
  return Math.floor(random() * cap);
}

export async function retryWithBackoff(fn, { maxAttempts = 3, baseMs = 100, maxMs = 2000 } = {}) {
  let lastError;
  for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      if (attempt === maxAttempts - 1) break;
      await delay(computeDelayMs(attempt, baseMs, maxMs));
    }
  }
  throw lastError;
}
```

## Chốt kiến thức – Ghi vào vở

- Chỉ retry lỗi tạm thời (timeout, 503) và chỉ lặp các thao tác an toàn hoặc có idempotency key; không retry lỗi 4xx như 400/401/404.
- **Exponential Backoff** tăng trần chờ theo `Math.min(maxMs, baseMs * 2 ** attempt)` và luôn giới hạn số lần thử.
- **Full Jitter** nhân trần chờ với số ngẫu nhiên `[0, 1)` để phân tán lượt thử lại, tránh hiệu ứng Thundering Herd.

**Đọc thêm:** [AWS: Timeouts, retries, and backoff with jitter](https://builder.aws.com/content/3EumjoZascWd1oZiEgL8ORlv3qE/timeouts-retries-and-backoff-with-jitter)
