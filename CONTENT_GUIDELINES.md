# CONTENT_GUIDELINES.md — Four-Part Lesson & Vietnamese Writing Standard

## 1. Pedagogical Voice
- **Language**: Natural, crisp Vietnamese explanations; keep canonical English engineering terms (`Event Loop`, `Middleware`, `Callback Queue`, `Microtask`, `Backpressure`, `Idempotency`, `ACID`, `Race Condition`).
- **Blend**: Readable like W3Schools + systematic like JavaScript.info + technically exact like official Node.js/MDN docs.
- **Originality**: Synthesize and explain from verified sources; never copy-paste external articles verbatim.
- **Modernization**: Target Node.js 24/26 LTS & Express 5. When a selected video shows older patterns (e.g., Express 4 callback error wrappers, CommonJS-only, older Node APIs), explicitly add a **"Cập nhật hiện đại (Node 24+ / Express 5)"** callout inside `Learn`.

## 2. Mandatory 4-Part Structure per Lesson
1. **PART 1 — LEARN**:
   - `objectives`: 2–4 concrete, concise, measurable goals. Do not copy lesson paragraphs into objectives.
   - `whyThisMatters`: Backend engineering motivation + why this lesson has its `P0`–`P3` tag.
   - `prerequisites`: Validated lesson IDs (empty only for entry lessons).
   - `conceptExplanation`: Structured sections with mental models, `underTheHood` runtime mechanics when applicable, runnable `codeExamples`, optional clean diagram schematic, `commonMistakes`, and `summary` ("Chốt kiến thức – Ghi vào vở").
   - `readingSources`: Direct topic URLs (Primary + Official Reference + Optional Additional), `verifiedAt`, `selectionRationale`.
2. **PART 2 — VIDEO**:
   - Curated single primary YouTube video (`videoId`, `url`, `title`, `instructor`, `publishedAt`, `duration`, `language`, `subtitlesAvailable`, `startSeconds`, `endSeconds`, `verificationLevel`, `selectionReason`).
   - Long compilation videos MUST specify exact `startSeconds` / `endSeconds`.
3. **PART 3 — CODE**:
   - Real executable exercise (`predict-output`, `implement`, `complete-code`, `debug`, `refactor`, `build-module`, `build-api`, `database-lab`, `integration`).
   - `starterFiles`, `referenceSolution`, `visibleTests`, `mandatoryTests`, `hints`, `executionProfile`, `timeLimitMs`, `expectedBehavior`.
   - Must test understanding and application, never trivial copy-paste. Mandatory exercises may only require concepts already taught in Learn.
4. **PART 4 — QUIZ**:
   - P0: 5–7 questions (passing mastery threshold ≥ 90%).
   - P1: 4–5 questions (passing mastery threshold ≥ 80%).
   - P2/P3: 2–4 questions.
   - Types: `multiple-choice`, `multiple-answer`, `predict-output`, `debugging`, `scenario`.
   - Every question must include `explanation` (why right + common misconception) and `testedConcept`. Quiz questions may only assess concepts already taught in Learn.

## 3. V2 Educational Review Gate

- Introduce each new concept through a problem or question, intuition, a short explanation, simple code, expected output, and a step-by-step reason for that output.
- Every lesson must include **“Chốt kiến thức – Ghi vào vở”** and selected reading resources.
- Label material beyond the required path **“Thử thách nâng cao, không bắt buộc”**. Do not test it in mandatory Code or Quiz.
- P0/P1 lessons can be deep, but difficulty must rise in small steps across Learn, Code, and Quiz.
- Use diagrams, tables, or interactive demonstrations only when they materially improve understanding. The schema is a container, not a reason to repeat content or force unnecessary sections.
