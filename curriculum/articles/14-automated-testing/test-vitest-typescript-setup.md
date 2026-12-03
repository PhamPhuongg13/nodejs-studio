# Kiểm thử TypeScript với Vitest

Trong các dự án TypeScript và monorepo hiện đại (như chính dự án Node.js Studio này), **Vitest** là công cụ kiểm thử rất được ưa chuộng vì chạy trực tiếp file `.ts` cực nhanh, hỗ trợ ESM tự nhiên và có API quen thuộc (`describe`, `it`, `expect`, `vi`).

## Phân biệt `.toBe()` và `.toEqual()`, `vitest run` vs `vitest`

- **`vitest`** (không cờ): chạy ở **watch mode** — tự động chạy lại test mỗi khi bạn lưu file lúc đang code.
- **`vitest run`**: chạy một lượt rồi thoát ngay với mã lỗi `0` hoặc `1` — bắt buộc dùng trong script CI/CD (`npm test`).
- **`.toBe(expected)`**: so sánh tham chiếu tuyệt đối (`Object.is`), dùng cho số, chuỗi, boolean (`expect(res.status).toBe(200)`).
- **`.toEqual(expected)`**: so sánh sâu từng thuộc tính bên trong **object hoặc mảng** (`expect(user).toEqual({ id: 1, name: 'An' })`). Dùng `.toBe()` cho object mới tạo sẽ luôn báo FAIL!

```ts
import { afterEach, describe, expect, it, vi } from 'vitest';

describe('calculateDiscount', () => {
  afterEach(() => {
    vi.restoreAllMocks(); // Luôn dọn mock sau mỗi bài test
  });

  it('áp dụng giảm 10% cho đơn từ 100k', () => {
    expect(calculateDiscount(100_000)).toEqual({ finalPrice: 90_000, rate: 0.1 });
  });
});
```

## Chốt kiến thức – Ghi vào vở

- Dùng `vitest run` cho CI (thoát sau khi chạy xong) và `vitest` cho watch mode lúc lập trình.
- Dùng `.toEqual()` khi so sánh object/mảng, `.toBe()` cho giá trị nguyên thủy, và luôn restore mocks (`vi.restoreAllMocks()`) sau mỗi test.
- Tách logic tính toán thành hàm thuần giúp unit test chạy siêu nhanh và không cần dựng HTTP server.

**Đọc thêm:** [Vitest: Getting Started](https://vitest.dev/guide/) · [Node.js: Test Runner](https://nodejs.org/api/test.html)
