# SOURCE_SELECTION_POLICY.md — Video & Reading Source Policy

## 1. Video Selection Workflow (Weighted Scoring)
1. Identify exact lesson concepts.
2. Check **Primary Source A**: Hỏi Dân IT (`PLncHg6Kn2JT4smWdJceM0bDg4YUF3yqLu`) — preferred when Vietnamese explanation is accurate and modern.
3. Check **Primary Source B**: Thapa Technical 2025 (`PLwGdqUZWnOp3KELplHtc-RnJ5xTUPqdgH`) — backbone for modern 2025 Node/Express topics; evaluate Hindi accessibility / English technical terms / subtitles.
4. Search additional vetted channels when missing or superior quality exists: Traversy Media, Dave Gray, Web Dev Simplified, freeCodeCamp, Sangam Mukherjee, Hussein Nasser, Net Ninja, Codevolution, Fireship, Node.js Official, NodeConf talks.
5. Score candidates:
   - Technical correctness: 25% (hard requirement)
   - Modern knowledge & APIs: 25%
   - Teaching clarity: 20%
   - Coverage & depth: 15%
   - Practical examples: 10%
   - Popularity & engagement: 5%
6. Record `verificationLevel`:
   - `METADATA_ONLY` | `DESCRIPTION_VERIFIED` | `TRANSCRIPT_VERIFIED` | `SOURCE_CODE_VERIFIED` | `CONTENT_REVIEWED` | `UNVERIFIED`
   - Never claim `CONTENT_REVIEWED` unless actually inspected.

## 2. Reading Source Policy
Preferred domains: `nodejs.org/learn`, `nodejs.org/api/`, `javascript.info`, `developer.mozilla.org`, `expressjs.com`, `w3schools.com`, `typescriptlang.org/docs/`, `prisma.io/docs/`, `orm.drizzle.team/docs/`, `mongoosejs.com/docs/`, `zod.dev`, `redis.io/docs/`, `docs.bullmq.io`, `docs.docker.com`, `cheatsheetseries.owasp.org`, `docs.nestjs.com`, `kafka.apache.org/documentation/`, `postgresql.org/docs/`, `dev.mysql.com/doc/`, `mongodb.com/docs/`.
- Direct topic URLs ONLY (never link solely to root homepages).
- Every reading source must include `verifiedAt` and `selectionRationale`.
