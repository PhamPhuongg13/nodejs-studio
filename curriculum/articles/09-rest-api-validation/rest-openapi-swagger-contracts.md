# Viết tài liệu API với OpenAPI

Viết API xong mà chỉ gửi tin nhắn chat cho team frontend kiểu *"Gọi POST /orders truyền `title` với `qty` nha"* rất nhanh lỗi thời: chỉ sau 2 tuần không ai nhớ `400` trả cấu trúc gì, `qty` tối đa bao nhiêu, hay endpoint nào cần Bearer token.

**OpenAPI (phiên bản 3.1)** là chuẩn đặc tả API bằng file YAML hoặc JSON giúp máy đọc được — từ một file `openapi.yaml`, bạn có thể tự động dựng giao diện **Swagger UI** để frontend thử API trực tiếp, sinh SDK TypeScript hoặc kiểm tra hợp đồng dữ liệu.

## Cấu trúc một đặc tả OpenAPI 3.1 gọn gàng

```yaml
openapi: 3.1.0
info:
  title: Orders API
  version: 1.0.0
paths:
  /api/v1/orders:
    post:
      summary: Tạo đơn hàng mới
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required: [productId, quantity]
              properties:
                productId: { type: integer, minimum: 1 }
                quantity: { type: integer, minimum: 1, maximum: 100 }
      responses:
        '201':
          description: Tạo thành công
        '400':
          description: Dữ liệu đầu vào không hợp lệ
```

## OpenAPI là bản hợp đồng, KHÔNG tự thực thi bảo mật

Một hiểu nhầm hay gặp là nghĩ rằng chỉ cần ghi `minimum: 1` hoặc `security: bearerAuth` vào file OpenAPI thì server sẽ tự chặn request sai. Thực tế, **OpenAPI chỉ là tài liệu mô tả hợp đồng** (trừ khi bạn dùng thêm gateway/plugin validate theo schema). Backend Node.js của bạn vẫn **bắt buộc** phải tự chạy middleware Zod validation và kiểm tra JWT/Session trong code thật.

## Chốt kiến thức – Ghi vào vở

- OpenAPI 3.1 mô tả endpoint, schema và các nhánh response (`200`, `201`, `400`) theo chuẩn máy đọc được cho Swagger UI và sinh client SDK.
- Tài liệu OpenAPI chỉ mô tả hợp đồng; server vẫn phải tự thực thi validation và authentication trong code.

**Đọc thêm:** [OpenAPI Specification 3.1.1](https://spec.openapis.org/oas/v3.1.1.html) · [Swagger: What is OpenAPI?](https://swagger.io/docs/specification/v3_0/about/)
