# Verification — 004-lessons-flashcards

## QA — Playwright MCP

- **Lần chạy:** 2026-10-30 23:36 (giờ Việt Nam), commit 3b078a8 (feat/004-005-real-lesson-authoring), sau khi spec 004 được duyệt lại
  (AC-13.4 sửa, AC-13.9 mới — V22-7); server e2e hermetic (`tests/e2e/server.mjs`), Chromium; GV 1280 × 800, HV 390 × 844. Báo cáo:
  [testing/runs/2026-10-30-2336/report.md](testing/runs/2026-10-30-2336/report.md), kết quả máy đọc:
  [results.json](testing/runs/2026-10-30-2336/results.json), ảnh: `testing/runs/2026-10-30-2336/screenshots/`.
- **Phạm vi:** TC-026, TC-077 (test case đổi) chạy như người dùng qua Playwright MCP, script cập nhật, phát lại Pass
  ([2339-replay](testing/runs/2026-10-30-2339-replay/report.md), [2340-replay](testing/runs/2026-10-30-2340-replay/report.md)). 114 ca còn lại:
  phát lại toàn bộ trên 9a48af5 ([2026-10-30-2305](testing/runs/2026-10-30-2305/report.md)); code ứng dụng không đổi từ đó.
- **Kết quả:** 116/116 ca E2E + API Pass, 0 Fail, 0 Bị chặn, 4 Thủ công (TC-101, TC-102, TC-103, TC-105 — hướng dẫn trong test-cases.md).
  B4 (TC-077) và B8 (TC-026) đóng; B7 (TC-113) đóng ở lần 23:05.
- **Script:** 116 script trong `testing/e2e/` (TC-026, TC-077 cập nhật theo test case mới; TC-077 cite `004:AC-13.9`). Nên phát lại với 1 worker
  (ca hiệu năng TC-098, TC-099 nhạy với tải máy).
- **Traceability:** `node .sdd/scripts/sdd.mjs trace 004` → 124/124 AC có task và script; mục "Gaps": **None.**

**Verdict:** PASS — mọi ca E2E / API Pass trên code hiện tại, mọi AC được truy vết, các ca thủ công có hướng dẫn.
