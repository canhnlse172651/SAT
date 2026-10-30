# Verification — 002-curriculum

Verdict: FAIL
Date: 2026-10-31
Commit: 838326a

## QA — Playwright MCP

**Verdict:** FAIL

- Run: [testing/runs/2026-10-31-0634/report.md](testing/runs/2026-10-31-0634/report.md) — 2026-10-31 06:34 (giờ Việt Nam),
  `feat/004-005-real-lesson-authoring` @ 838326a (002 together with 003–006 and 008, UI V23), hermetic server (`tests/e2e/server.mjs`,
  in-memory MongoDB, port 4173), GV 1280 × 800 / HV 390 × 844.
- Executed with the Playwright MCP browser: every case not yet Pass — TC-018, TC-059 (fixed since 2026-10-23), TC-038 (S11 of 003 now
  exists), TC-064, TC-065, TC-067 (rewritten for V23), TC-079, TC-080 (new): **8/8 Pass**; their scripts were saved / updated in place.
- Regression replay of all 78 saved scripts (`sdd run test:modules -- 002`): first replay 56/78 because 19 old scripts targeted 002's
  interim T07 editor and content shapes that 004/005 replaced (scripts fixed — locators and precondition data only, no expectation
  changed); final replay [2026-10-31-0653-replay](testing/runs/2026-10-31-0653-replay/report.md) **75/78**.
- Result: **75/78 E2E/API Pass**, 3 Fail, 0 Bị chặn, 2 Thủ công (80 TC).
- Traceability (`node .sdd/scripts/sdd.mjs trace 002`, [trace.md](testing/runs/2026-10-31-0634/trace.md)): 117/117 AC linked to a saved
  script citing `002:AC-n.m`; **Gaps: none**.

| Blocking item | AC | Kind | Summary | Likely cause |
|---------------|----|------|---------|--------------|
| TC-033 | AC-9.2 | Fail | B1 reason "chưa có tên bước học" instead of the TC's "Khối 1 (Văn bản) đang trống"; B3 an untitled set shows "Chưa lưu được: Tiêu đề bắt buộc, tối đa 150 ký tự" instead of "Không thể xuất bản — Chưa hoàn chỉnh: …" | B1 test case outdated (reason comes from 004); B3 app / 002↔005 conflict |
| TC-047 | AC-19.4 | Fail | "Không thể duyệt: Bước 2 · Khối 1 · Văn bản: chưa có chữ" — position instead of the item name "Bước AI 2" | reason: test case outdated; name: app / 002 AC-19.4 ↔ 004 AC-9.3 format |
| TC-048 | AC-19.5 | Fail | Exercise section answers "Nội dung của Bài đã thay đổi. Hãy xem lại danh sách trước khi duyệt." instead of "Nội dung của phần đã thay đổi. Vui lòng kiểm tra lại." | app / 002 AC-19.5 ↔ 005 message |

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

NFR-1 … NFR-4 and NFR-8 measured in run 2026-10-23-2227; their scripts (TC-008, TC-071, TC-072, TC-040, TC-075, TC-019) pass again in replay 2026-10-31-0653.
Measured on a developer machine against an in-memory MongoDB — indicative, not a production benchmark.
