# Node.js Studio — Hướng dẫn viết bài học V2

## Người học và mục tiêu

Viết như một người hướng dẫn giàu kinh nghiệm đang giải thích trực tiếp cho một học viên mới. Dùng tiếng Việt tự nhiên, gần gũi và chính xác. Mỗi bài giúp người học trả lời một câu hỏi cụ thể, tự chạy được ví dụ, giải thích được kết quả và biết khi nào dùng kiến thức đó. Giữ đủ nội dung kỹ thuật của bài hiện có; chuyển cách giải thích, không xóa khái niệm để làm bài ngắn đi.

## Mạch dạy

1. **Mở đầu:** Một tình huống nhỏ hoặc kết quả code khiến người học tò mò.
2. **Mục tiêu:** 2–4 việc người học có thể làm sau bài. Không chép lại đoạn giải thích.
3. **Kiến thức trọng tâm:** Đi từ câu hỏi hoặc vấn đề, tới trực giác, tên gọi, quy tắc và giới hạn. Giải thích thuật ngữ trước khi dùng lặp lại.
4. **Ví dụ minh họa:** Code ngắn, đầu ra dự kiến và từng bước giải thích vì sao có đầu ra đó. Bắt đầu bằng JavaScript thường trước ứng dụng backend.
5. **Ứng dụng thực tế:** Nối kiến thức với một việc trong Node.js hoặc Express.
6. **Lỗi thường gặp:** Chỉ ra giả định sai, hậu quả và cách sửa có thể kiểm chứng.
7. **Chốt kiến thức – Ghi vào vở:** 2–4 ý ngắn, có thể tự nhớ và áp dụng.
8. **Tài liệu đọc thêm:** Liên kết đúng chủ đề, ưu tiên nguồn giáo dục dễ đọc và tài liệu chính thức.

Các phần này là mạch giảng linh hoạt, không bắt buộc mỗi phần thành một heading cứng. `whyThisMatters`, `objectives`, `sections`, `codeExamples`, `commonMistakes`, `summary` và `readingSources` trong schema hiện tại vẫn là nguồn dữ liệu của giao diện.

## Giọng văn và độ sâu

- Dùng tiếng Việt tự nhiên, câu ngắn, một ý chính mỗi đoạn. Tránh đoạn văn dày kiểu giáo trình hoặc tài liệu API. Giải thích “vì sao” bằng ví dụ hoặc phản ví dụ.
- Đặt câu hỏi suy nghĩ rồi trả lời ngay sau khi người học đã có đủ dữ kiện.
- Dùng sơ đồ khi thứ tự, luồng dữ liệu hoặc quan hệ phạm vi khó nhìn bằng chữ.
- Không lặp một đoạn ở mục tiêu, nội dung và tóm tắt. Không dùng heading tiếng Anh nếu tiếng Việt rõ hơn.
- **P0:** giải thích sâu qua nhiều bước nhỏ, có ví dụ cơ bản và lỗi quan trọng. **P1:** đủ để áp dụng độc lập nhưng vẫn dễ theo. **P2:** giới thiệu cách dùng và giới hạn. **P3:** định hướng khi nào cần tìm hiểu thêm.
- Phân biệt mô hình đơn giản cho người mới với hành vi thật của Node.js khi thứ tự hoặc kết quả phụ thuộc ngữ cảnh.

## Biên tập và kiểm tra

- Đọc [MDN JavaScript Guide](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide), [JavaScript.info](https://javascript.info/), [Node.js Learn](https://nodejs.org/en/learn), [W3Schools JavaScript](https://www.w3schools.com/js/) và tài liệu chính thức theo chủ đề. Tự tổng hợp bằng lời Việt; không sao chép hoặc dịch nguyên bài.
- Trước khi giao bài, chạy ví dụ để đối chiếu đầu ra; kiểm tra quiz hỏi đúng điều đã dạy, đáp án và giải thích không quá tuyệt đối; giữ video, bài tập và quiz đang hoạt động.
- Mỗi mục tiêu phải có ví dụ, bài tập hoặc câu hỏi tương ứng. Code bắt buộc chỉ dùng kiến thức đã được dạy trong Learn. Quiz chỉ kiểm tra nội dung người học đã gặp.
- Gắn nhãn rõ **“Thử thách nâng cao, không bắt buộc”** cho nội dung vượt khỏi đường học chính. Không dùng kiến thức ở phần này làm điều kiện hoàn thành bài.
- Mọi bài phải có **“Chốt kiến thức – Ghi vào vở”** và tài liệu đọc thêm đã chọn lọc. Dùng sơ đồ, bảng hoặc tương tác khi chúng giúp người học thấy mối quan hệ rõ hơn; không thêm chỉ để đủ hình thức.
- Giữ `id`, `slug`, `prerequisites` và đường dẫn để không làm mất tiến độ. Chỉ cập nhật `title` ở cả index và JSON bài học.
- Ba bài hiệu chuẩn là chuẩn tham chiếu trước khi sửa hàng loạt 215 bài còn lại. Educational Director duyệt cách dạy trước khi mở rộng.
