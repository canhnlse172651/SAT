# Verification — 002-curriculum

Verdict: PASS
Date: 2026-10-31
Commit: f6898c1

## QA — Playwright MCP

**Verdict:** FAIL

### Run 2026-12-12 01:19 — TC-027, TC-082 … TC-094 only

- Run: [testing/runs/2026-12-12-0119/report.md](testing/runs/2026-12-12-0119/report.md) — 2026-12-12 01:19 (giờ Việt Nam),
  `feat/024-temple-prayers-and-offerings` @ 74ee2757 (release 2026-12, D-REL-1 on), hermetic server (`tests/e2e/server.mjs`, in-memory
  MongoDB, port 4173), GV 1280 × 800, Playwright MCP.
- Scope: the 14 cases marked "Chưa chạy" — TC-027 (AC-7.6, AC-7.10), TC-082 (AC-7.6, AC-20.1, NFR-2), TC-083 (AC-20.3, AC-7.14),
  TC-084 (AC-20.4, AC-20.5, AC-7.13), TC-085 (AC-20.1, AC-20.5), TC-086 (AC-20.6, AC-12.1), TC-087 (AC-7.9), TC-088 (AC-7.11,
  AC-21.1, AC-21.2, AC-21.6), TC-089 (AC-20.2, AC-21.7, AC-7.12), TC-090 (AC-21.3, AC-9.1, AC-9.2), TC-091 (AC-21.4, AC-12.1),
  TC-092 (AC-21.5, AC-9.3, AC-9.4), TC-093 (NFR-5, AC-20.5), TC-094 (AC-7.12).
- Result: **14/14 Pass** (0 Fail, 0 Bị chặn, 0 Thủ công); every saved script replayed green one TC per command
  ([0127-replay](testing/runs/2026-12-12-0127-replay/), [0130-replay](testing/runs/2026-12-12-0130-replay/),
  [0131-replay](testing/runs/2026-12-12-0131-replay/)). NFR-2 item dialog: click → focus in "Tên bước học" 81 ms (≤ 1 s).
- Traceability (`node .sdd/scripts/sdd.mjs trace 002`, [trace.md](testing/runs/2026-12-12-0119/trace.md)): **Gaps: None** — AC-20.x and
  AC-21.x are now linked to TC-082 … TC-093.
- Verdict stays **FAIL** for the module: this run did not re-run the other saved scripts, and the latest full replay
  [2026-12-11-2250-replay](testing/runs/2026-12-11-2250-replay/report.md) has 59/79 green. Module status not changed by this run.

### Run 2026-10-31 15:38 (history — verdict then: PASS)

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
