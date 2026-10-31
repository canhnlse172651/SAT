# Verification — 002-curriculum

Verdict: FAIL
Date: 2026-10-31
Commit: 0633d24

## QA — Playwright MCP

**Verdict:** FAIL

- Run: [testing/runs/2026-10-31-1518/report.md](testing/runs/2026-10-31-1518/report.md) — 2026-10-31 15:18 (giờ Việt Nam),
  `feat/004-005-real-lesson-authoring` @ 0633d24 (after V24: 4e9c7d8 T041), hermetic server (`tests/e2e/server.mjs`, in-memory MongoDB,
  port 4173), GV 1280 × 800 / HV 390 × 844.
- Executed with the Playwright MCP browser: every case not yet Pass — TC-033, TC-038, TC-047, TC-048 (re-worded for V24), TC-081 (new):
  **3/5 Pass** (TC-038, TC-047, TC-048); TC-033 and TC-081 Fail. Scripts updated in place (TC-033, TC-047, TC-048), TC-081 written;
  TC-057 lost an unused import (lint/typecheck), no expectation changed.
- Regression replay of all 79 saved scripts (one worker): [2026-10-31-1523-replay](testing/runs/2026-10-31-1523-replay/report.md)
  **77/79**; the two red scripts re-run alone ([1526](testing/runs/2026-10-31-1526-replay/report.md), [1527](testing/runs/2026-10-31-1527-replay/report.md))
  fail at the same expectation.
- Result: **77/79 E2E/API Pass**, 2 Fail, 0 Bị chặn, 2 Thủ công (81 TC).
- Traceability (`node .sdd/scripts/sdd.mjs trace 002`, [trace.md](testing/runs/2026-10-31-1518/trace.md)): every AC linked to a saved
  script citing `002:AC-n.m`; **Gaps: none**.

| Blocking item | AC | Kind | Summary | Likely cause |
|---------------|----|------|---------|--------------|
| TC-033 | AC-9.2 | Fail | B3: "Xuất bản" on a titled set without questions shows the 005 block "Chưa thể xuất bản:" + "Bộ bài tập cần ít nhất 1 câu hỏi để xuất bản" instead of "Không thể xuất bản — Chưa hoàn chỉnh: {lý do}" (set stays Nháp — ok) | app: T07 `saveSet` checks in the browser and renders `SetNotices` "Chưa thể xuất bản:"; server answers the AC-9.2 text. Possible 002 AC-9.2 ↔ 005 AC-12.5 / prototype T09 wording conflict |
| TC-081 | AC-9.2 | Fail | B2: same block "Chưa thể xuất bản:" + "Câu 1: …" lines instead of "Không thể xuất bản — Chưa hoàn chỉnh: {lý do}"; B1 (empty title → "Chưa lưu được: …", no "Không thể xuất bản") passes | same as TC-033 |

Manual cases with instructions in test-cases.md: TC-073 (NFR-5 accessibility), TC-074 (NFR-7 structured logs).

### Non-functional requirements measured in this run

| NFR | Target | Measured | Method | Result |
|-----|--------|----------|--------|--------|
| NFR-1 | T05 page 1 ≤ 2 s with 300 curricula | 281 ms | TC-008 | Pass |
| NFR-2 | T06 (100 Bài), T18 (30+30) ≤ 2 s; save actions ≤ 1 s; Web/Mobile ≤ 1 s; AI replace 30+30 ≤ 3 s | 262 ms; 179 ms; 18–133 ms; 45 ms; 17 ms | TC-071 | Pass |
| NFR-3 | Bài 60 items ≤ 10 s; curriculum 20 Bài / 400 items ≤ 30 s | 29 ms; 100 ms | TC-072 | Pass |
| NFR-4 | HV sees changes ≤ 5 s | next request | TC-040 | Pass |
| NFR-5 | WCAG 2.1 AA, keyboard only | keyboard sorting automated (TC-022) | TC-073 | Thủ công |
| NFR-6 | 0 out-of-scope access | 0 (21 endpoints, 5 screens, other GV + HV; S11 of 003 shows A05) | TC-068, TC-038 | Pass |
| NFR-7 | structured log per mutation | — | TC-074 | Thủ công |
| NFR-8 | Hanzi, pinyin, Vietnamese verbatim | verbatim on T05/T06/T18/T21 | TC-075, TC-019 | Pass |

NFR-1 … NFR-4 and NFR-8 measured in run 2026-10-23-2227; their scripts (TC-008, TC-071, TC-072, TC-040, TC-075, TC-019) pass again in replay 2026-10-31-1523.
Measured on a developer machine against an in-memory MongoDB — indicative, not a production benchmark.
