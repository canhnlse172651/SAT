# Verification — 004-lessons-flashcards

## QA — Playwright MCP

- **Lần chạy:** 2026-10-30 23:05 (giờ Việt Nam), commit 9a48af5 (feat/004-005-real-lesson-authoring), chạy lại sau fix mode; server e2e hermetic
  (`tests/e2e/server.mjs`), Chromium; GV 1280 × 800, HV 390 × 844 / 360 px. Báo cáo:
  [testing/runs/2026-10-30-2305/report.md](testing/runs/2026-10-30-2305/report.md), kết quả máy đọc:
  [results.json](testing/runs/2026-10-30-2305/results.json), ảnh: `testing/runs/2026-10-30-2305/screenshots/`.
- **Phạm vi:** phát lại toàn bộ 116 script (`node .sdd/scripts/sdd.mjs run test:modules -- 004`,
  [2026-10-30-2306-replay](testing/runs/2026-10-30-2306-replay/report.md): 111/116; TC-098, TC-099, TC-113 hỏng vì tải máy / ECONNRESET, chạy riêng
  Pass) và TC-113 chạy lại như người dùng qua Playwright MCP.
- **Kết quả:** 114/116 ca E2E + API Pass, 2 Fail (TC-026, TC-077), 0 Bị chặn, 4 Thủ công (TC-101, TC-102, TC-103, TC-105 — hướng dẫn
  trong test-cases.md). B7 (TC-113) đã đạt.
- **Script:** 116 script trong `testing/e2e/`, không đổi ở lần chạy này. Nên phát lại với 1 worker (ca hiệu năng nhạy với tải máy).
- **Traceability:** `node .sdd/scripts/sdd.mjs trace 004` → 123/123 AC có task và script; mục "Gaps": **None.**

| Lỗi | TC | AC / NFR | Tóm tắt |
|-----|----|----------|---------|
| B8 | TC-026 | AC-3.7, NFR-6 | Kết quả mong đợi "bảng … bị loại" lỗi thời sau khi AC-3.5 cho phép bảng (2026-10-30); ứng dụng đúng spec — cần sửa test case |
| B4 | TC-077 | AC-13.4 | HV nhận "Bạn không thuộc lớp này hoặc lớp không còn tồn tại" (003 AC-14.5) thay vì A05 — xung đột spec 003/004, chờ quyết định spec |

**Verdict:** FAIL — 2 ca chưa Pass (TC-026 test case lỗi thời B8; TC-077 xung đột spec B4); không còn lỗi ứng dụng so với spec 004. Trace đầy đủ;
các ca thủ công có hướng dẫn.
