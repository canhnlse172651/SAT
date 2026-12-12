# Verification — 004-lessons-flashcards

## QA — Playwright MCP

- **Lần chạy:** 2026-12-12 01:36 (giờ Việt Nam), HEAD 74ee2757, server e2e hermetic (`tests/e2e/server.mjs`), Chromium, GV 1280 × 800.
  Báo cáo: [testing/runs/2026-12-12-0136/report.md](testing/runs/2026-12-12-0136/report.md), kết quả máy đọc: [results.json](testing/runs/2026-12-12-0136/results.json),
  ảnh: `testing/runs/2026-12-12-0136/screenshots/`, truy vết: [trace.md](testing/runs/2026-12-12-0136/trace.md).
- **Phạm vi:** chỉ 5 ca "Chưa chạy" sau V25 (T067 — bước mới / bước Nháp soạn trong hộp thoại soạn mục của 002): TC-003, TC-004, TC-005 (câu chữ mới),
  TC-131, TC-132 (mới). Không hồi quy toàn bộ 132 script trong lần này.
- **Kết quả lần chạy:** **5/5 Pass** (MCP + phát lại từng script, 1 worker: [0141-replay](testing/runs/2026-12-12-0141-replay/report.md),
  [0142-replay](testing/runs/2026-12-12-0142-replay/report.md)). TC-131 bước 4: hộp thoại là modal — bước 1 giữ trình soạn tại chỗ trong khung và sửa
  được sau khi đóng hộp thoại (cách hiểu của QA, ghi trong báo cáo).
- **Script:** TC-003, TC-004, TC-005 viết lại theo test case mới; TC-131, TC-132 mới. ESLint + Prettier sạch.
- **Traceability:** `node .sdd/scripts/sdd.mjs trace 004` → AC-1.10 có TC-131, AC-2.5 / AC-2.6 có TC-132; mục "Gaps": **None.**

**Verdict:** FAIL — lần chạy này 5/5 Pass (TC-003, TC-004, TC-005, TC-131, TC-132), nhưng module chưa được hồi quy toàn bộ sau V25 / T067: các
script khác (đặc biệt các script bấm "Thêm bước học" / "Thêm sau" rồi sửa trong khung) chưa được phát lại trên code hiện tại trong lần này. Cần
`node .sdd/scripts/sdd.mjs run test:modules -- 004` xanh toàn bộ trước khi đổi verdict.

### Lần chạy trước — 2026-10-31 16:29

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

Verdict lần đó: PASS — mọi ca E2E / API Pass, truy vết đủ, ca thủ công có hướng dẫn.
