# Verification — 005-exercises

## QA — Playwright MCP

- **Lần chạy:** 2026-12-12-0146 (2026-12-12 01:46 → 02:05 giờ Việt Nam), commit 74ee2757, server e2e hermetic (`tests/e2e/server.mjs`), Playwright MCP
  (Chromium), GV 1280 × 800. Phạm vi: 7 ca "Chưa chạy" sau V25 / BUG-01 / BUG-02 — TC-001, TC-002, TC-003, TC-154, TC-155, TC-156, TC-157. Báo cáo:
  [testing/runs/2026-12-12-0146/report.md](testing/runs/2026-12-12-0146/report.md), [results.json](testing/runs/2026-12-12-0146/results.json),
  ảnh `testing/runs/2026-12-12-0146/screenshots/`.
- **Kết quả:** **6/7 Pass** (TC-001, TC-002, TC-003, TC-154, TC-155, TC-156 — replay từng script xanh), 0 Fail, **1 Bị chặn**: TC-157 (NFR-12) —
  tiền điều kiện "1 bộ 250 câu" trái AC-2.5 / AC-12.3, máy chủ trả 422 "Mỗi bộ bài tập có tối đa 100 câu hỏi"; test case cần sửa. Đo tham khảo
  10 bộ / 300 câu (1 bộ 100 câu): mở tab 933 ms, gõ p95 49 ms, thêm câu 46 – 59 ms (trong ngưỡng NFR-12 / ca).
- **Hồi quy toàn module:** không chạy lại ở lần này; hồi quy đầy đủ 2026-12-11 (`testing/runs/2026-12-11-2347-replay-w1`) còn 2 script đỏ: TC-013, TC-131.
- **Traceability:** `node .sdd/scripts/sdd.mjs trace 005` → mọi AC có task và script (✅), kể cả AC-1.16, AC-12.14, AC-18.7 (TC-154, TC-155);
  `## Gaps` — `None.`

**Verdict:** FAIL — TC-157 Bị chặn (test case: tiền điều kiện trái AC-2.5), TC-013 và TC-131 đỏ ở hồi quy 2026-12-11.

Lần chạy trước: 2026-10-31-1800 (commit d12a0d6) — 3/3 MCP + hồi quy 30/30, toàn module 149/149 Pass, Verdict PASS; báo cáo
[testing/runs/2026-10-31-1800/report.md](testing/runs/2026-10-31-1800/report.md). 2026-10-31-1706 (commit 1a85154) — 146/149 Pass, B1 (TC-120, TC-149, TC-152), Verdict FAIL; báo cáo
[testing/runs/2026-10-31-1706/report.md](testing/runs/2026-10-31-1706/report.md). 2026-10-31-0148 (commit 2199ad7) — 143/143 Pass, Verdict PASS; báo cáo
[testing/runs/2026-10-31-0148/report.md](testing/runs/2026-10-31-0148/report.md). 2026-10-31-0033 (commit 9c847ba) — 138/143 Pass, B1 / T1 / T2 / S1; báo cáo
[testing/runs/2026-10-31-0033/report.md](testing/runs/2026-10-31-0033/report.md). 2026-10-29-0004 (commit c1798b7) — 123/126 Pass, F1 (TC-130),
TC-102 / TC-122 Bị chặn; báo cáo [testing/runs/2026-10-29-0004/report.md](testing/runs/2026-10-29-0004/report.md). 2026-10-28-1452 (commit 25e2d28)
— 104/125 Pass, B1–B16; báo cáo [testing/runs/2026-10-28-1452/report.md](testing/runs/2026-10-28-1452/report.md).
