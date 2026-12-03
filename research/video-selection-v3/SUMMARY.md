# Course-First Video Research V3 — Summary Report

**Generated:** 2026-12-03  
**Scope:** Toàn bộ 218 bài học / 21 modules của Node.js Studio  
**Nguyên tắc ưu tiên:** Ngôn ngữ (EN/VI nói trực tiếp) → Độ sát kiến thức & Timestamp → Độ mới (2026 → 2025 → 2024 → trước đó) → Độ phổ biến → Tính nhất quán nguồn học.

---

## 1. Tổng quan kết quả

| Chỉ số | Giá trị |
|---|---|
| Tổng số bài học | **218** |
| Tổng số bài đã có nguồn | **215 / 218** (98.6%) |
| Số bài `VERIFIED` | **215** |
| Số bài `LIKELY_SUITABLE` | **0** (đã kiểm tra & chốt toàn bộ 30 bài) |
| Số bài `VIDEO_PENDING` | **3** (giảm từ 13) |
| Số khóa học chính (`PRIMARY_COURSES.json`) | **14** (bao phủ **144** bài) |
| Số giảng viên / kênh duy nhất | **49** |
| Số Video ID duy nhất | **78** |

---

## 2. Hoàn thành 8 đầu việc bổ sung từ Product Owner

1. **Giải quyết `VIDEO_PENDING` (13 → 3):** Đã tìm và xác minh được **10/13** bài thiếu (`node-debugging-inspector`, `async-promisify-legacy-interop`, `express5-ejs-ssr-vs-json-api`, `auth-email-verification-flow`, `auth-forgot-reset-password`, `auth-signed-cookies-middleware`, `sec-secrets-env-hygiene`, `realtime-socketio-rooms-auth`, `realtime-websockets-ws-heartbeats`, `perf-node-permission-model-sandbox`). Chỉ còn **3 bài** giữ trung thực ở trạng thái `VIDEO_PENDING` do chưa có video YouTube chuyên biệt đạt chuẩn ngoài Shorts/bot.
2. **Xác minh 30 bài `LIKELY_SUITABLE` → `0`:** Kiểm tra trực tiếp `ytInitialPlayerResponse` cho toàn bộ 30 bài; **29 bài** xác minh `status=OK`, `playableInEmbed=true`, tiếng Anh chuẩn; riêng video `I2FlBe3DBis` (`prod-deploy-zero-downtime-migrations`) trả về `UNPLAYABLE` nên đã thay bằng `ace-sysdesign-2026` (`_PipiJ_i6Pk`, chapters 20–21).
3. **Sửa bằng chứng `IWF_fXIX31A` (*Advanced Node.js Full Course 2026*):** Xác nhận từ `streamingData.adaptiveFormats`: `defaultAudio=en-US.4 (English (US) original, audioIsDefault=true)`. Danh sách `ar, bn, nl-NL...` trước đó là 21 track phụ đề auto-translate/dubbing, không phải ngôn ngữ gốc.
4. **Khôi phục timestamp V2 / bản gốc:** Đã khôi phục timestamp gốc cho các bài bị mất ở bản nháp V3, tiêu biểu như `js-esm-modules-basics` — Traversy Media (`32M1al-Y6Ag`, `23:13–27:20` / `1393–1640`s) và `node-cjs-vs-esm-interop` (`19:36–27:20` / `1176–1640`s).
5. **Kiểm tra khóa dài gán nguyên video:** Đã gắn chính xác chapter `startSeconds` / `endSeconds` cho các khóa dài (`fcc-nestjs-2025`, `fcc-owasp-top10-2023`, `fcc-api-security-2025`, `devops-github-actions-2025`) và gỡ bỏ gán nguyên video cho các bài không thuộc chapter của khóa (ví dụ `node-debugging-inspector`, `express5-ejs-ssr-vs-json-api`, `sec-secrets-env-hygiene`, `test-vitest-typescript-setup`).
6. **Cập nhật nguồn mới hơn (2025–2026):**
   - **CI/CD:** Thay `nana-github-actions-docker` (2020) bằng `devops-github-actions-2025` (*DevOps Directive*, `Xwpi0ITkL3U`, 2025-09-24, 382K views, 20 chapters).
   - **Vitest:** Cập nhật `test-vitest-typescript-setup` sang `qtm3wjM2eGI` (2026-03-26, English ASR).
   - **Zod / Prisma:** Giữ `ZPa9I_pvRU0` (2026-02-25) cho Zod và `wds-prisma-60m` (`RebA5J-rlwg`, 561K views, 18 chapters) cho Prisma.
7. **Rà soát khóa JS cho Module 00:** Đã kiểm tra `EerdGm-ehJQ` (SuperSimpleDev — `playableInEmbed: false`) và `8dWL3wF_OMw` (Bro Code), quyết định giữ cụm nguồn hiện tại (Akshay Saini *Namaste JavaScript*, Web Dev Simplified, Dave Gray, Traversy Media) vì sát sư phạm hơn và đã `VERIFIED`.
8. **Loại khóa không sử dụng:** Đã gỡ `ace-nestjs-2025` (`lENNmjT0nyI`, 0 bài phủ) khỏi `PRIMARY_COURSES.json`.

---

## 3. So sánh mức độ phân mảnh trước và sau (V1/V2 → V3)

| Tiêu chí | Giáo trình gốc (V1) | V2 Audit (Lesson-first) | V3 (Course-first) |
|---|---|---|---|
| Số Video ID duy nhất | `171` | `~109` + thay thế lẻ | **`78`** (**-54.4%** so với gốc) |
| Nguồn không đạt (Hindi/Hinglish/lỗi ID/chết) | `62` video (`83` bài) | Đã loại bỏ | **0** |
| Tỷ lệ bao phủ bởi 14 khóa chính | Thấp (rải rác) | Trung bình | **144 / 218 bài** (66.1%) |
| Hệ sinh thái trụ cột (Ace Dev Hub 2025–2026) | 0 bài | 0 bài | **112 / 218 bài** (51.4%) |

---

## 4. Độ bao phủ của từng Khóa học chính (14 khóa)

| Course ID | Khóa học | Giảng viên | Ngày đăng | Lượt xem | Số bài phủ |
|---|---|---|---|---|---|
| `ace-nodejs-2026` | Node JS Full Course 2026 (17 Hours) | Sangam Mukherjee | 2026-07-13 | 203,088 | **66** |
| `ace-sysdesign-2026` | System Design Full Course 2026 | Sangam Mukherjee | 2026-09-08 | 121,861 | **26** |
| `ace-microservices-2026` | Node JS Microservices Full Course 2026 | Sangam Mukherjee | 2026-08-03 | 42,545 | **9** |
| `ace-adv-node-2026` | Advanced Node.js Full Course 2026 | Sangam Mukherjee | 2026-09-28 | 22,233 | **6** |
| `donny-clean-arch-ts` | Clean Architecture in TypeScript | Donny Roufs | 2023-10-26 | 39,820 | **6** |
| `tom-testing-express` | Testing Express REST API With Jest & Supertest | TomDoesTech | 2021-10-12 | 141,337 | **6** |
| `ace-ts-2026` | TypeScript Full Course 2026 | Sangam Mukherjee | 2025-10-27 | 84,440 | **5** |
| `fcc-api-security-2025` | API Security Fundamentals (2025) | freeCodeCamp.org | 2025-01-30 | 97,267 | **4** |
| `fcc-owasp-top10-2023` | OWASP API Security Top 10 Course | freeCodeCamp.org | 2023-08-30 | 135,959 | **4** |
| `traversy-nodejs-2024` | Node.js Crash Course | Traversy Media | 2024-04-23 | 671,496 | **3** |
| `fcc-docker-node` | Learn Docker - DevOps with Node.js & Express | freeCodeCamp.org | 2021-04-29 | 394,266 | **3** |
| `fcc-nestjs-2025` | NestJS Course for Beginners (2025) | freeCodeCamp.org | 2025-12-02 | 105,670 | **2** |
| `wds-prisma-60m` | Learn Prisma In 60 Minutes | Web Dev Simplified | 2022-07-05 | 561,580 | **2** |
| `devops-github-actions-2025` | Complete GitHub Actions Course (2025) | DevOps Directive | 2025-09-24 | 382,646 | **2** |
| *(Supplementary)* | Các bài nền tảng JS, MongoDB, Streams, Testing, Auth, Realtime, Security | Đã `VERIFIED` 100% | — | — | **71** |

---

## 5. Các bài còn lại ở trạng thái `VIDEO_PENDING` (3 bài)

1. `02-node-core-events-streams/node-fs-directories-atomic-writes` — Cần video tiếng Anh chuyên sâu về atomic file writes (`write temp + fs.rename`) trong Node.js.
2. `06-middleware-error-handling/middleware-404-method-not-allowed` — Cần video Express về phân biệt `404 Not Found` và `405 Method Not Allowed` (`Allow` header).
3. `07-relational-databases-sql/db-n-plus-one-optimization` — Cần video giải thích chi tiết N+1 query problem & cách xử lý bằng `JOIN` / batching (hiện tìm thấy chỉ ở dạng Shorts).

---

## 6. Giới hạn xác minh

- Ngôn ngữ nói, trạng thái `status=OK`, `playableInEmbed=true`, ngày đăng, lượt xem và danh sách chapter gốc của toàn bộ 14 khóa chính và các video bổ sung đều được xác minh qua `ytInitialPlayerResponse` của YouTube.
- Không tự suy đoán timestamp; các video ngắn chuyên biệt không có chapter trong description được ghi `startSeconds: null, endSeconds: null`.
- Chưa mở headless browser để phát thử `<iframe>` trực tiếp từng video.
