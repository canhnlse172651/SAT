# Analysis — 008-scoring-leaderboard

**Verdict:** PASS
Date: 2026-10-29

Mode: lean — automated coverage check only

- `node .sdd/scripts/sdd.mjs check 008` → `✔ 008-scoring-leaderboard [approved] — 0 error(s), 0 warning(s)` (every REQ referenced in
  plan.md, every AC of spec.md covered by a task in tasks.md, Constitution Check present).
- test-cases.md: 66 TC (58 E2E, 6 API, 2 Thủ công), every AC covered — 87/87 ACs appear in at least one E2E or API test case, every NFR
  (1–8) has a test case (checked by script over the TC table, 2026-10-29).
- Note for QA: AC-9.6 can only be checked on S09 ↔ T04 until 011 builds S10 / S12 (TC-048).

## Re-plan 2026-12-12 — V26-24 / V26-26 bubbles (spec re-approved 2026-11-12) and release regression fixes

**Verdict:** PASS
Mode: lean — automated coverage check only

- plan.md: note "V26-24 / V26-26 name-and-score bubbles with the short name" (built code first in 93379f89, 7f1b4e40, aa5e4e4c) and
  "Release regression fixes" (TC-069, TC-078, TC-063, frontend only); tasks.md: T012 covers AC-7.12, AC-7.22 … AC-7.29, NFR-7.
- `node .sdd/scripts/sdd.mjs check 008` → `✔ 008-scoring-leaderboard [approved] — 0 error(s), 0 warning(s)`.
- test-cases.md: 87 TC (76 E2E, 8 API, 3 Thủ công); 109/109 ACs appear in at least one E2E or API test case (script over the TC table).
  New TC-081 … TC-087 (AC-7.22 … AC-7.29); TC-043, TC-073, TC-075 rewritten to the current spec (short name + score in `crowd`, a Nam /
  Chung hat for a Nam figure, bubbles around the podium) and back to "Chưa chạy".
