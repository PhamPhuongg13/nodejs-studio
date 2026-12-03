# Course-First Video Research V3 — Summary Report

**Generated:** 2026-12-03  
**Scope:** Toàn bộ 218 bài học / 21 modules của Node.js Studio  
**Nguyên tắc ưu tiên:** Ngôn ngữ (EN/VI nói trực tiếp) → Độ sát kiến thức & Timestamp → Độ mới (2026 → 2025 → 2024 → trước đó) → Độ phổ biến → Tính nhất quán nguồn học.

---

## 1. Tổng quan kết quả

| Chỉ số | Giá trị |
|---|---|
| Tổng số bài học | **218** |
| Tổng số bài đã có nguồn | **205 / 218** (94.0%) |
| Số bài `VERIFIED` | **175** |
| Số bài `LIKELY_SUITABLE` | **30** |
| Số bài `VIDEO_PENDING` | **13** |
| Số khóa học chính (`PRIMARY_COURSES.json`) | **14** (bao phủ **143** bài) |
| Số giảng viên / kênh duy nhất | **44** |
| Số Video ID duy nhất | **69** |

---

## 2. So sánh mức độ phân mảnh trước và sau (V1/V2 → V3)

| Tiêu chí | Giáo trình gốc (V1) | V2 Audit (Lesson-first) | V3 (Course-first) |
|---|---|---|---|
| Số Video ID duy nhất | `171` | `~109` + thay thế lẻ | **`69`** (**-59.6%** so với gốc) |
| Nguồn không đạt (Hindi/Hinglish/lỗi ID/chết) | `62` video (`83` bài) | Đã loại bỏ | **0** |
| Tỷ lệ bao phủ bởi 14 khóa chính | Thấp (rải rác) | Trung bình | **143 / 218 bài** (65.6%) |
| Hệ sinh thái trụ cột (Ace Dev Hub 2025–2026) | 0 bài | 0 bài | **111 / 218 bài** (50.9%) |

---

## 3. Độ bao phủ của từng Khóa học chính

| Course ID | Khóa học | Giảng viên | Ngày đăng | Lượt xem | Số bài phủ |
|---|---|---|---|---|---|
| `ace-nodejs-2026` | Node JS Full Course 2026 (17 Hours) | Sangam Mukherjee | 2026-07-13 | 203,088 | **66** |
| `ace-sysdesign-2026` | System Design Full Course 2026 | Sangam Mukherjee | 2026-09-08 | 121,861 | **25** |
| `ace-microservices-2026` | Node JS Microservices Full Course 2026 | Sangam Mukherjee | 2026-08-03 | 42,545 | **9** |
| `tom-testing-express` | Testing Express REST API With Jest & Supertest | TomDoesTech | 2021-10-12 | 141,337 | **7** |
| `ace-adv-node-2026` | Advanced Node.js Full Course 2026 | Sangam Mukherjee | 2026-09-28 | 22,233 | **6** |
| `donny-clean-arch-ts` | Clean Architecture in TypeScript | Donny Roufs | 2023-10-26 | 39,820 | **6** |
| `ace-ts-2026` | TypeScript Full Course 2026 | Sangam Mukherjee | 2025-10-27 | 84,440 | **5** |
| `fcc-api-security-2025` | API Security Fundamentals (2025) | freeCodeCamp.org | 2025-01-30 | 97,264 | **4** |
| `fcc-owasp-top10-2023` | OWASP API Security Top 10 Course | freeCodeCamp.org | 2023-08-30 | 135,959 | **4** |
| `fcc-nestjs-2025` | NestJS Course for Beginners (2025) | freeCodeCamp.org | 2025-12-02 | 105,670 | **4** |
| `fcc-docker-node` | Learn Docker - DevOps with Node.js & Express | freeCodeCamp.org | 2021-04-29 | 394,266 | **3** |
| `wds-prisma-60m` | Learn Prisma In 60 Minutes | Web Dev Simplified | 2022-07-05 | 561,580 | **2** |
| `nana-github-actions-docker` | GitHub Actions & CI/CD Pipeline with Docker | TechWorld with Nana | 2020-10-08 | 2,409,976 | **2** |
| *(Supplementary)* | Các bài nền tảng JS (Akshay Saini, WDS), MongoDB, Streams, Testing | Nhiều nguồn đã `VERIFIED`/`LIKELY_SUITABLE` | — | — | **62** |

---

## 4. Các nhóm kiến thức còn thiếu (`VIDEO_PENDING`: 13 bài)

1. **Node.js Core & Runtime chuyên sâu (4 bài):** `node-debugging-inspector`, `node-fs-directories-atomic-writes`, `async-promisify-legacy-interop`, `perf-node-permission-model-sandbox` (Node 24 `--permission`).
2. **Express / SQL chuyên biệt (4 bài):** `express5-ejs-ssr-vs-json-api`, `middleware-404-method-not-allowed`, `db-n-plus-one-optimization`, `sec-secrets-env-hygiene`.
3. **Auth Flows & Signed Cookies (3 bài):** `auth-email-verification-flow`, `auth-forgot-reset-password`, `auth-signed-cookies-middleware`.
4. **Realtime WebSockets & Socket.IO (2 bài):** `realtime-socketio-rooms-auth`, `realtime-websockets-ws-heartbeats`.

---

## 5. Giới hạn xác minh

- Ngôn ngữ nói của 14 khóa chính được xác minh bằng metadata `ytInitialPlayerResponse` của YouTube (bao gồm `audioIsDefault` trên track `en-US` hoặc kênh ASR `en` duy nhất, `playableInEmbed: true`, ngày đăng, lượt xem và danh sách chapter gốc).
- Không tự suy đoán timestamp; các video không có chapter trong description được ghi `startSeconds: null, endSeconds: null` và gán nguyên video chuyên biệt.
- Chưa mở headless browser để phát thử `<iframe>` trực tiếp từng video.
