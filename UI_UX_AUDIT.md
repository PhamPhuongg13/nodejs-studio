# Node.js Studio — Independent UI/UX Audit

**Ngày kiểm tra:** 2026-12-02  
**Vai trò:** UI/UX Specialist độc lập (read-only đối với product source)  
**Kết luận:** **CHƯA ĐẠT Vertical Slice UI/UX Gate** do một lỗi responsive mức High tại viewport bắt buộc 390×844.

## Phạm vi và bằng chứng

- Đọc `DESIGN_SYSTEM.md` và đối chiếu các component chính: `App.tsx`, `IdeWorkspace.tsx`, `TopNavBar.tsx`, `RoadmapSidebar.tsx`, `LearnPane.tsx`, `RightWorkspace.tsx`, `CodeTab.tsx`, các modal và token trong `index.css`.
- Chạy app thật với DB tạm `/private/tmp/nodejs-studio-ui-audit.db`.
- Quan sát ảnh render thật ở 1440×900, 1280×800 và 390×844, Light/Dark.
- Đối chiếu trực tiếp cấu trúc trang Solidity Studio đang mở tại `smartcontractlearn.vercel.app`: topbar, course syllabus, lesson pane và coding workspace.
- Dùng checklist responsive/accessibility của `ui-ux-pro-max`. Truy vấn hướng dẫn theo stack React không trả về kết quả riêng cho stack, nên phần đánh giá dùng quy tắc UX chung và bằng chứng source/render thực tế.

Ảnh bằng chứng nằm tại `qa-artifacts/ui-ux/`:

- `light-1440x900-loaded.png`
- `dark-1440x900.png`
- `dark-1280x800.png`
- `light-390x844-loaded.png`
- `dark-390x844.png`
- `regression-dark-390x844.png` (chụp lại sau các thay đổi source đồng thời lúc 12:51–12:52)

Các ảnh Light ban đầu không có hậu tố `loaded` chỉ ghi lại loading skeleton; không dùng chúng để kết luận chất lượng nội dung đã tải.

## Findings

### UIUX-01 — High — Mobile workspace bị cắt ngang ở 390×844

**Bằng chứng:** `light-390x844-loaded.png` và `dark-390x844.png` cho kết quả giống nhau:

- Chỉ thấy ba tab Learn / Video / Code; tab Quiz nằm ngoài phần nhìn thấy.
- H1, mô tả, progress card và nội dung objectives bị cắt ở cạnh phải thay vì wrap trong viewport.
- Nút `Next lesson` ở footer bị cắt gần như toàn bộ.
- Cụm điều khiển phía phải topbar nằm ngoài viewport.
- Không có cách cuộn ngang hữu ích vì root chủ động `overflow-hidden`; người dùng chỉ mất nội dung.

**Regression source mới nhất:** `regression-dark-390x844.png` vẫn tái hiện đầy đủ lỗi sau khi Vite nhận các thay đổi mới ở `IdeWorkspace`, `TopNavBar`, `LearnPane`, `index.css` và `CodeTab`. Finding vẫn mở, không phải kết quả từ snapshot đã lỗi thời.

**Không phù hợp:** Design System yêu cầu không có horizontal overflow tại 390px và bốn tab mobile phải sử dụng được.

**Component liên quan:**

- `apps/web/src/App.tsx` — flex column root.
- `apps/web/src/components/layout/IdeWorkspace.tsx` — mobile root, tablist và active pane chưa chặn min-content width ở mọi tầng.
- `apps/web/src/components/learn/LearnPane.tsx` — nội dung/footer biểu hiện hậu quả của container bị rộng hơn viewport.

**Đề xuất nhỏ nhất:** thêm `min-w-0 w-full` vào flex item `IdeWorkspace` và active mobile pane/container; thêm `min-w-0` cho các tab/button con nếu vẫn còn min-content pressure. Không dùng `overflow-x-hidden` như bản sửa duy nhất vì nó chỉ che lỗi. Sau sửa phải đo `scrollWidth === clientWidth` và chụp lại 390×844 ở cả hai theme.

### UIUX-02 — Medium — Vùng chạm mobile nhỏ hơn chuẩn thực dụng 44×44

**Bằng chứng source/render:** menu, Help, theme và Settings trong `TopNavBar.tsx` dùng `h-8`/`w-8` (32px). Nút collapse, clear search và các filter chip trong `RoadmapSidebar.tsx` còn nhỏ hơn. Tab mobile cao 44px là đạt theo một chiều, nhưng các điều khiển topbar/drawer quan trọng không đạt.

**Tác động:** tăng tỷ lệ chạm nhầm, đặc biệt trên màn hình 390px và với người dùng vận động tinh hạn chế.

**Đề xuất nhỏ nhất:** giữ icon 14–16px nhưng mở hit area lên tối thiểu 44×44 trên breakpoint mobile; chip lọc tối thiểu cao 36px và có khoảng cách đủ. Có thể dùng pseudo hit-area nếu không muốn tăng chiều cao thị giác của topbar.

### UIUX-03 — Medium — Drawer mobile chưa hoàn chỉnh về modal accessibility

**Bằng chứng source:** drawer trong `IdeWorkspace.tsx` là `div` fixed có backdrop. Escape đã được xử lý toàn cục trong `App.tsx`, nhưng drawer chưa có `role="dialog"`, `aria-modal="true"`, tên truy cập, focus trap, initial focus và restore focus về nút menu.

**Tác động:** người dùng bàn phím/screen reader có thể tab vào nội dung phía sau hoặc mất vị trí sau khi đóng drawer.

**Đề xuất nhỏ nhất:** dùng primitive Dialog/Sheet hiện có nếu dự án có; nếu không, bổ sung semantics, focus trap và restore focus quanh implementation hiện tại. Không cần viết lại sidebar.

### UIUX-04 — Medium — Khối hướng dẫn Code quá đặc, lấn chiều cao làm việc

**Bằng chứng:** ở cả `dark-1440x900.png` và `dark-1280x800.png`, phần hướng dẫn phía trên editor là một đoạn dài, chữ nhỏ và chiếm khoảng 200px chiều cao. Ở laptop, vùng editor/output bị nén đáng kể trước khi người học thao tác.

**Component liên quan:** `apps/web/src/components/workspace/CodeTab.tsx`.

**Đề xuất nhỏ nhất:** trình bày yêu cầu thành checklist/bullet theo hai nhiệm vụ đã có, giữ action “Ẩn đề bài”, và mặc định collapse sau lần Run đầu tiên hoặc nhớ trạng thái collapse. Không thay đổi nội dung bài tập.

### UIUX-05 — Low — Cỡ chữ bài đọc dài hơi nhỏ

**Bằng chứng source:** `.prose-learn` là 15px; mô tả cũng 15px. Line-height 1.65 và measure 68ch tốt, nhưng 15px làm nội dung kỹ thuật tiếng Việt dày hơn cần thiết khi đọc lâu.

**Component liên quan:** `apps/web/src/index.css`, `LearnPane.tsx`.

**Đề xuất nhỏ nhất:** tăng body prose lên 16px; giữ line-height 1.65 và max-width 68ch. Metadata/label có thể giữ kích thước hiện tại.

### UIUX-06 — Low — Chưa tôn trọng reduced motion

**Bằng chứng source:** có nhiều transition (`transition-colors`, `duration-*`) nhưng không có `@media (prefers-reduced-motion: reduce)` trong UI source.

**Đề xuất nhỏ nhất:** thêm một media query toàn cục tắt animation/transition không thiết yếu; không cần loại bỏ feedback tức thời như focus/active state.

## Những điểm đang làm tốt

- Desktop 1440×900 tạo đúng cảm giác “learning IDE”: ba pane rõ ràng, mật độ cao nhưng có trật tự, editor là vùng làm việc chính.
- Laptop 1280×800 vẫn sử dụng được; sidebar, lesson và code workspace có tỷ lệ hợp lý, không thấy clipping ngang trong ảnh.
- Light/Dark là hai palette thực sự, không phải đảo màu hời hợt. Border, canvas, sidebar, editor và trạng thái semantic giữ được phân cấp ở cả hai theme.
- Hệ importance P0–P3 được giới hạn ở badge/chip; không làm cả giao diện thành nhiều màu cạnh tranh.
- Typography phân vai tốt: sans cho nội dung, mono cho version/metadata/code. Heading bài học, description, objectives và prerequisite có thứ bậc rõ.
- Icon dùng Lucide nhất quán; không có emoji/icon phong cách lẫn lộn.
- Nút Run Code, Run Tests, Reset, Solution, Focus, Previous/Next đều thể hiện affordance thật và gắn đúng vùng ngữ cảnh; không thấy “button giả” qua quan sát UI/source.
- So với Solidity Studio, Node.js Studio giữ được cấu trúc cốt lõi syllabus → lesson → coding workspace, đồng thời có visual hierarchy chặt và chuyên nghiệp hơn ở desktop. Fidelity về mô hình tương tác là tốt; lỗi chính hiện tại nằm ở implementation responsive, không phải hướng art direction.

## Đánh giá theo tiêu chí UI/UX Vertical Slice

| Tiêu chí | Trạng thái | Nhận xét |
|---|---|---|
| Visual hierarchy | Tốt ở desktop/laptop | Ba vùng học tập rõ, action chính nổi bật |
| Typography/readability | Khá | Hierarchy tốt; prose 15px và code instructions hơi đặc |
| Spacing/layout | Tốt desktop, fail mobile | Không lãng phí khoảng trắng ở desktop; 390px bị clipping nghiêm trọng |
| Light/Dark | Đạt về thị giác | Palette nhất quán ở ảnh thật |
| Responsive | **Không đạt** | Lỗi UIUX-01 chặn nghiệm thu |
| Accessibility interaction | Chưa đạt hoàn toàn | Touch target, drawer focus, reduced motion |
| Solidity Studio fidelity | Tốt | Giữ đúng anatomy và workflow, có bản sắc Node.js riêng |

## Thứ tự sửa và regression tối thiểu

1. Sửa UIUX-01 trước; đây là blocker.
2. Chụp lại 390×844 Light/Dark và xác nhận đủ 4 tab, toàn bộ H1, footer Previous/Next, topbar controls; không có phần tử nào vượt viewport.
3. Mở drawer bằng bàn phím, kiểm tra focus trap, Escape và restore focus.
4. Kiểm tra hit target thực tế bằng DevTools/accessibility overlay.
5. Chụp lại 1280×800 sau thay đổi để bảo đảm sửa mobile không làm thay đổi layout desktop.
6. Sau khi blocker được sửa, thực hiện vòng independent UI re-review; báo cáo này không tự chuyển trạng thái sang PASS.

