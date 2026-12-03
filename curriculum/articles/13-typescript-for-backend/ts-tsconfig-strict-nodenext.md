# Cấu hình TypeScript chặt chẽ

Cài TypeScript vào dự án nhưng lại để cấu hình lỏng lẻo (`strict: false`) chẳng khác nào lắp cửa an toàn mà quên khóa chốt: TypeScript sẽ lờ đi `null`/`undefined` và ngầm gán `any` ở nhiều chỗ, khiến lỗi vẫn lọt xuống production.

## Các cờ bắt buộc trong `tsconfig.json` cho Backend Node.js

```json
{
  "compilerOptions": {
    "target": "ES2023",
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "erasableSyntaxOnly": true,
    "allowImportingTsExtensions": true,
    "noEmit": true
  }
}
```

Ý nghĩa của ba nhóm cấu hình cốt lõi:
- **`strict: true` + `noUncheckedIndexedAccess: true`**: `strict` bật kiểm tra `null`/`undefined` chặt chẽ (`strictNullChecks`) và cấm ngầm định `any` (`noImplicitAny`). Còn `noUncheckedIndexedAccess` nhắc bạn rằng `arr[0]` hoặc `dict[key]` hoàn toàn có thể là **`undefined`**!
- **`module: "NodeNext"` + `moduleResolution: "NodeNext"`**: ép TypeScript kiểm tra quy tắc import ESM giống hệt cách Node.js chạy thật (như bắt buộc có phần mở rộng trong đường dẫn tương đối).
- **`noEmit: true` + `erasableSyntaxOnly: true` + `allowImportingTsExtensions: true`**: bộ ba chuẩn khi bạn chạy trực tiếp `.ts` trên Node.js 24 và dùng `tsc --noEmit` để kiểm tra lỗi kiểu.

## Chốt kiến thức – Ghi vào vở

- Bật `strict: true` và `noUncheckedIndexedAccess: true` để bắt sớm lỗi `undefined` khi truy cập mảng hoặc object.
- Dùng `module: "NodeNext"` và `moduleResolution: "NodeNext"` để khớp đúng quy tắc module của Node.js.
- Khi chạy `.ts` trực tiếp trên Node 24, kết hợp `noEmit`, `allowImportingTsExtensions` và `erasableSyntaxOnly` kèm `tsc --noEmit` trong CI.

**Đọc thêm:** [TypeScript: TSConfig Reference](https://www.typescriptlang.org/tsconfig/) · [Node.js: TypeScript Modules](https://nodejs.org/api/typescript.html)
