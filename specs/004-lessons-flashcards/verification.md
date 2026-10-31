# Verification — 004-lessons-flashcards

## QA — Playwright MCP

- **Lần chạy:** 2026-10-31 16:29 (giờ Việt Nam), HEAD 004bbb9 (T066: cuộn mục lục tự điều khiển, tối đa 400 ms), server e2e hermetic
  (`tests/e2e/server.mjs`), Chromium; HV 390 × 844 (TC-098), các script giữ khung nhìn của mình. Báo cáo:
  [testing/runs/2026-10-31-1629/report.md](testing/runs/2026-10-31-1629/report.md), kết quả máy đọc: [results.json](testing/runs/2026-10-31-1629/results.json),
  ảnh: `testing/runs/2026-10-31-1629/screenshots/`.
- **Phạm vi:** TC-098 qua Playwright MCP (bước 1–2, 4G + CPU 4×); script đo TC-098 chạy lại 3 lần
  ([1640-replay-TC-098](testing/runs/2026-10-31-1640-replay-TC-098/report.md) 3/3); script cuộn / mục lục TC-053, TC-080, TC-092, TC-121 … TC-130 chạy lại một
  lần, 1 worker ([1635-replay](testing/runs/2026-10-31-1635-replay/report.md) 13/13). Các ca còn lại giữ kết quả hồi quy toàn bộ 126 script của lần
  [1546](testing/runs/2026-10-31-1546/report.md) ([1600-replay](testing/runs/2026-10-31-1600-replay/report.md)) — T066 chỉ đổi `smooth-scroll.ts` và `use-lesson-scroll.ts`.
- **Kết quả:** **126/126 ca E2E + API Pass**, 0 Fail, 0 Bị chặn, 4 Thủ công (TC-101, TC-102, TC-103, TC-105 — hướng dẫn trong test-cases.md).
  - **TC-098** (NFR-1, bước 2): mục lục → tên bước ở đầu 477–671 ms (MCP, đo trong trang, 6 lần), 793–858 ms ở p95 (script, 3 lần), cần ≤ 1 s
    (trước T066: 2 240–2 575 ms). Mọi chỉ số NFR-1 / NFR-2 khác đạt (60 khung hình/s, 1,15 MB trước khi cuộn, mở bước 2,06–2,24 s).
- **Script:** không đổi.
- **Traceability:** `node .sdd/scripts/sdd.mjs trace 004` ([trace.md](testing/runs/2026-10-31-1629/trace.md)) → mọi AC / NFR có task và script;
  mục "Gaps": **None.**

**Verdict:** PASS — mọi ca E2E / API Pass, truy vết đủ, ca thủ công có hướng dẫn.
