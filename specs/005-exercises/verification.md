# Verification — 005-exercises

## QA — Playwright MCP

- **Lần chạy:** 2026-10-31-1800 (2026-10-31 18:00 → 18:15 giờ Việt Nam), commit d12a0d6 (T064 — sửa B1, `Pagination` giữ tiêu điểm chỉ với `keepFocus`
  ở S11), server e2e hermetic (`tests/e2e/server.mjs`), Chromium; GV 1280 × 800, HV 390 × 844. Báo cáo:
  [testing/runs/2026-10-31-1800/report.md](testing/runs/2026-10-31-1800/report.md), kết quả máy đọc: [results.json](testing/runs/2026-10-31-1800/results.json),
  hồi quy 1 worker: [replay/results.json](testing/runs/2026-10-31-1800/replay/results.json), ảnh: `testing/runs/2026-10-31-1800/screenshots/`.
- **Kết quả:** TC-149, TC-152, TC-120 chạy lại bằng Playwright MCP — **3/3 Pass**; hồi quy 30 script có đổi trang / bảng số câu / tiếp tục lượt làm
  (S05, S06, T21), 1 worker — **30/30 Pass**. Các ca còn lại giữ kết quả hồi quy đầy đủ 2026-10-31-1706 (d12a0d6 chỉ chạm `Pagination` + `SetList`).
  Toàn module: **149/149 ca E2E + API Pass**, 0 Fail, 0 Bị chặn, 4 Thủ công (TC-126 … TC-129 — hướng dẫn trong test-cases.md).
- **Traceability:** `node .sdd/scripts/sdd.mjs trace 005` → 184 AC, mọi AC có task và script (✅); `## Gaps` — `None.`
- **Lưu ý:** chọn câu trên bảng số câu bằng bàn phím giữ tiêu điểm trên nút của bảng (AC-14.12 đạt; NFR-7 không nói rõ cho bảng số câu) — xem báo cáo.

**Verdict:** PASS

Lần chạy trước: 2026-10-31-1706 (commit 1a85154) — 146/149 Pass, B1 (TC-120, TC-149, TC-152), Verdict FAIL; báo cáo
[testing/runs/2026-10-31-1706/report.md](testing/runs/2026-10-31-1706/report.md). 2026-10-31-0148 (commit 2199ad7) — 143/143 Pass, Verdict PASS; báo cáo
[testing/runs/2026-10-31-0148/report.md](testing/runs/2026-10-31-0148/report.md). 2026-10-31-0033 (commit 9c847ba) — 138/143 Pass, B1 / T1 / T2 / S1; báo cáo
[testing/runs/2026-10-31-0033/report.md](testing/runs/2026-10-31-0033/report.md). 2026-10-29-0004 (commit c1798b7) — 123/126 Pass, F1 (TC-130),
TC-102 / TC-122 Bị chặn; báo cáo [testing/runs/2026-10-29-0004/report.md](testing/runs/2026-10-29-0004/report.md). 2026-10-28-1452 (commit 25e2d28)
— 104/125 Pass, B1–B16; báo cáo [testing/runs/2026-10-28-1452/report.md](testing/runs/2026-10-28-1452/report.md).
