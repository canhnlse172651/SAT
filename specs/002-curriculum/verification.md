# Verification — 002-curriculum

Verdict: PASS
Date: 2026-10-31
Commit: f6898c1

## QA — Playwright MCP

**Verdict:** PASS

- Run: [testing/runs/2026-10-31-1538/report.md](testing/runs/2026-10-31-1538/report.md) — 2026-10-31 15:38 (giờ Việt Nam),
  `feat/004-005-real-lesson-authoring` @ f6898c1 (T042: set publish notice uses the AC-9.2 wording), hermetic server (`tests/e2e/server.mjs`,
  in-memory MongoDB, port 4173), GV 1280 × 800.
- Executed with the Playwright MCP browser: the two cases that failed in run 2026-10-31-1518 — TC-033 and TC-081: **2/2 Pass**
  (set block now reads "Không thể xuất bản — Chưa hoàn chỉnh: Bộ bài tập cần ít nhất 1 câu hỏi để xuất bản" / "… Câu 1: Câu hỏi cần có đề bài
  (chữ hoặc hình ảnh)", items stay Nháp). Scripts unchanged.
- Regression replay of the T07 publishing / AI-approve scripts TC-030…TC-049 + TC-081 (one worker):
  [2026-10-31-1539-replay](testing/runs/2026-10-31-1539-replay/report.md) **21/21**. The remaining 58 scripts passed in the full replay
  [2026-10-31-1523-replay](testing/runs/2026-10-31-1523-replay/report.md); the only application change since is `SetNotices.tsx`.
- Result: **79/79 E2E/API Pass**, 0 Fail, 0 Bị chặn, 2 Thủ công (81 TC).
- Traceability (`node .sdd/scripts/sdd.mjs trace 002`, [trace.md](testing/runs/2026-10-31-1538/trace.md)): every AC linked to a saved
  script citing `002:AC-n.m`; **Gaps: none**.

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
