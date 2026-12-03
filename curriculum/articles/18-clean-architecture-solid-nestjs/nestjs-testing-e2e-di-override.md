# Kiểm thử ứng dụng NestJS

Một điểm mạnh lớn của hệ thống DI trong NestJS là khả năng **thay thế một phụ thuộc bên ngoài (như cổng thanh toán hay dịch vụ gửi email) bằng bản giả lập ngay trong bài E2E test** mà vẫn giữ nguyên toàn bộ Controller, Pipe, Guard và Exception Filter chạy thật!

## `Test.createTestingModule` và `overrideProvider`

```ts
const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
  .overrideProvider(EmailGateway)
  .useValue({ sendReceipt: vi.fn().mockResolvedValue(undefined) })
  .compile();

const app = moduleRef.createNestApplication();
await app.init();
// ... chạy request test, và LUÔN đóng app trong afterAll/finally:
await app.close();
```

**Lưu ý quan trọng:** chỉ dùng `overrideProvider` để cách ly dịch vụ bên thứ ba; hãy giữ nguyên các bài test chạy **`AuthGuard` và `ValidationPipe` thật** để đảm bảo phân quyền (`401`/`403`) và kiểm tra đầu vào (`400`) hoạt động đúng như production!

## Chốt kiến thức – Ghi vào vở

- Dùng `overrideProvider` trong `Test.createTestingModule` để cách ly dịch vụ ngoài mà vẫn kiểm chứng toàn bộ DI, Pipe và Exception Filter.
- Luôn giữ test chạy `AuthGuard` thật và gọi `await app.close()` khi dọn dẹp để không treo kết nối.

**Đọc thêm:** [NestJS: Testing](https://docs.nestjs.com/fundamentals/testing) · [Vitest: Guide](https://vitest.dev/guide/)
