# Chạy và build dự án TypeScript

Khi dự án TypeScript lớn lên (đặc biệt là mô hình **monorepo** có thư mục `packages/shared` dùng chung cho cả `apps/api` và `apps/web`), bạn cần bộ lệnh `scripts` rõ ràng trong `package.json` để phân biệt rạch ròi giữa chạy dev nhanh, kiểm tra lỗi kiểu, biên dịch ra JavaScript và chạy production.

## Bốn script chuẩn cho mọi dự án TypeScript

```json
{
  "scripts": {
    "dev": "tsx watch src/server.ts",
    "typecheck": "tsc --noEmit",
    "build": "tsc -p tsconfig.json",
    "start": "node dist/server.js"
  }
}
```

- **`dev` (`tsx watch` hoặc `node --watch`)**: chạy nhanh khi lập trình nhờ cơ chế strip type tức thì, tự khởi động lại khi sửa file. **Lưu ý:** `tsx` và `node` không thực hiện type-check — đừng bao giờ coi chạy được `dev` là code đã đúng kiểu!
- **`typecheck` (`tsc --noEmit`)**: kiểm tra toàn bộ lỗi kiểu trên toàn dự án mà không sinh file rác; chạy bắt buộc trong CI trước khi merge.
- **`build` (`tsc`)**: biên dịch `.ts` ra thư mục `dist/` (`.js` + `.d.ts`).
- **`start` (`node dist/server.js`)**: chạy mã JavaScript đã build ở production — khởi động nhanh và không cần công cụ dev.

Trong monorepo, luôn build các package nền tảng dùng chung (`packages/shared`) **trước** các ứng dụng phụ thuộc (`apps/api`, `apps/web`), hoặc dùng TypeScript Project References (`tsc -b`) để tự động hóa thứ tự build.

## Chốt kiến thức – Ghi vào vở

- Tách 4 script rõ ràng: `dev` (`tsx watch`), `typecheck` (`tsc --noEmit`), `build` (`tsc` ra `dist/`), `start` (`node dist/index.js`).
- Không dùng `tsx` hay `node` thay thế `tsc --noEmit` vì chúng chỉ strip type chứ không kiểm tra lỗi kiểu.
- Trong monorepo, luôn build package dùng chung (`packages/shared`) trước các app phụ thuộc.

**Đọc thêm:** [TypeScript: Project References](https://www.typescriptlang.org/docs/handbook/project-references.html) · [Node.js: TypeScript Support](https://nodejs.org/api/typescript.html)
