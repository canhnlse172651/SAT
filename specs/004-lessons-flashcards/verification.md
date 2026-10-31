# Verification — 004-lessons-flashcards

## QA — Playwright MCP

- **Lần chạy:** 2026-10-31 15:46 (giờ Việt Nam), HEAD 22aece0 (code 004 = 0633d24 / T065), server e2e hermetic (`tests/e2e/server.mjs`), Chromium;
  GV 1280 × 800, HV 390 × 844. Báo cáo: [testing/runs/2026-10-31-1546/report.md](testing/runs/2026-10-31-1546/report.md), kết quả máy đọc:
  [results.json](testing/runs/2026-10-31-1546/results.json), ảnh: `testing/runs/2026-10-31-1546/screenshots/`.
- **Phạm vi:** TC-080 (test case đổi: ẩn cả hai phần), TC-127 qua Playwright MCP; TC-098 (đo hiệu năng) bằng script đã lưu, cuộn mượt bật, không trace;
  hồi quy toàn bộ 126 script với 1 worker ([2026-10-31-1600-replay](testing/runs/2026-10-31-1600-replay/report.md) 124/126), ca đỏ chạy riêng lại
  ([1607](testing/runs/2026-10-31-1607-replay-TC-055/report.md) TC-055 Pass sau sửa locator; [1608](testing/runs/2026-10-31-1608-replay-TC-098/report.md) TC-098 Fail).
- **Kết quả:** 125/126 ca E2E + API Pass, **1 Fail**, 0 Bị chặn, 4 Thủ công (TC-101, TC-102, TC-103, TC-105 — hướng dẫn trong test-cases.md).
  - **TC-098** (NFR-1, bước 2): chọn một mục lục đưa tên bước lên đầu sau 2 240–2 575 ms ở p95 khi trình duyệt cuộn mượt (cần ≤ 1 s); khi trình
    duyệt nhảy thẳng 362–447 ms. Cuộn 60 khung hình/s ở p95 và mọi chỉ số NFR-1 / NFR-2 khác đạt. Nguyên nhân khả dĩ: ứng dụng dùng
    `scrollTo({ behavior: smooth })` của trình duyệt (`use-lesson-scroll.ts:103`), hiệu ứng dài theo quãng đường.
- **Script:** TC-080 cập nhật theo test case; TC-098 `test.use({ ...SMOOTH, trace: off })` (như các ca cuộn mượt khác; trace của Playwright làm số đo
  khung hình rơi còn 30/s); TC-055 locator `exact: true`; lint `no-explicit-any` sửa bằng kiểu `QaWindow` — không đổi kỳ vọng.
- **Traceability:** `node .sdd/scripts/sdd.mjs trace 004` ([trace.md](testing/runs/2026-10-31-1546/trace.md)) → mọi AC / NFR có task và script;
  mục "Gaps": **None.**

**Verdict:** FAIL — TC-098 (NFR-1 bước 2, chi tiết trong báo cáo); truy vết đủ, ca thủ công có hướng dẫn.
