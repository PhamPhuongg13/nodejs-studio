# Thực hành: Phân tích log lớn

Đây là bài tổng hợp toàn bộ Module 02. Bài toán thực tế: server tạo ra các file log định dạng **NDJSON** (*Newline-Delimited JSON* — mỗi dòng là một object JSON độc lập) có thể nặng hàng trăm MB hoặc hàng GB. Nhiệm vụ của bạn là đọc và thống kê log đó mà **không** tải cả file vào RAM.

## Tại sao dùng NDJSON thay vì một mảng JSON lớn?

Nếu lưu log thành một mảng JSON khổng lồ `[{...}, {...}]`, bạn không thể ghi thêm 1 dòng log mới vào cuối file mà không phá ngoặc vuông `]`, và việc parse bằng `JSON.parse()` đòi hỏi đọc trọn vẹn cả file vào bộ nhớ.

Với NDJSON, mỗi dòng là một JSON hoàn chỉnh:
```text
{"level":"info","route":"/health","ms":4}
{"level":"error","route":"/orders","ms":120}
```
Nhờ vậy, bạn có thể dùng `createReadStream` đọc từng chunk nhỏ, cắt theo ký tự xuống dòng `\n` và parse từng dòng một — bộ nhớ RAM luôn ổn định dù file dài hàng triệu dòng.

## Công thức an toàn: `StringDecoder` + `pending` + xử lý dòng cuối

Như bạn đã học ở bài Buffer và Transform Stream, một chunk từ ổ cứng có thể cắt ngang **giữa một ký tự tiếng Việt** hoặc **giữa một dòng JSON**. Để không bao giờ mất dữ liệu hay parse lỗi oan, hãy kết hợp `StringDecoder('utf8')` và một biến `pending`:

```js
import { createReadStream } from 'node:fs';
import { StringDecoder } from 'node:string_decoder';

export async function countErrorLogs(filePath, maxLineLength = 64 * 1024) {
  const stream = createReadStream(filePath);
  const decoder = new StringDecoder('utf8');
  let pending = '';
  let errors = 0;

  const processLine = (rawLine) => {
    const line = rawLine.trim();
    if (!line) return; // Bỏ qua dòng trống
    const entry = JSON.parse(line); // Ném lỗi rõ ràng nếu JSON hỏng
    if (entry.level === 'error') errors += 1;
  };

  for await (const chunk of stream) {
    pending += decoder.write(chunk);
    if (pending.length > maxLineLength) {
      throw new Error('Dòng log vượt quá độ dài tối đa cho phép');
    }

    const lines = pending.split('\n');
    pending = lines.pop() ?? ''; // Giữ lại phần chưa kết thúc bằng \n
    for (const line of lines) processLine(line);
  }

  // Đừng quên xả nốt phần dư và dòng cuối cùng sau khi stream kết thúc!
  pending += decoder.end();
  processLine(pending);

  return errors;
}
```

Để ý ba chi tiết nhỏ nhưng quyết định độ tin cậy của hàm trên:
1. **Dòng cuối cùng**: file log thường không kết thúc bằng `\n` ở dòng cuối; nếu quên `pending += decoder.end()` rồi gọi `processLine(pending)` sau vòng `for await`, bạn sẽ bỏ sót đúng dòng cuối cùng!
2. **Dòng trống vs JSON lỗi**: dòng trống (`!line`) được bỏ qua an toàn, nhưng một dòng chứa JSON hỏng sẽ làm `JSON.parse` ném lỗi và khiến Promise reject rõ ràng thay vì âm thầm cho qua.
3. **Giới hạn độ dài dòng (`maxLineLength`)**: nếu nhận file từ bên ngoài, một file không có dấu `\n` dài 500 MB sẽ làm biến `pending` phình to vô hạn. Đặt ngưỡng `maxLineLength` giúp chặn sớm trước khi tràn RAM.

## Chốt kiến thức – Ghi vào vở

- NDJSON cho phép đọc và phân tích file log cực lớn từng dòng qua `createReadStream` với mức RAM ổn định.
- Kết hợp `StringDecoder('utf8')` và biến `pending` để cắt dòng qua ranh giới chunk, nhớ xả nốt `decoder.end()` và dòng cuối sau vòng lặp.
- Bỏ qua dòng trống, reject rõ khi gặp dòng JSON sai định dạng, và luôn giới hạn độ dài tối đa của mỗi dòng khi đọc dữ liệu từ nguồn ngoài.

## Đọc thêm

- [Node.js: File system](https://nodejs.org/api/fs.html)
- [Node.js: String decoder](https://nodejs.org/api/string_decoder.html)
