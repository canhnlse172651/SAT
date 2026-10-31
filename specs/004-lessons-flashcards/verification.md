# Verification — 004-lessons-flashcards

## QA — Playwright MCP

- **Lần chạy:** 2026-10-31 14:10 (giờ Việt Nam), commit 67b3566 (feat/004-005-real-lesson-authoring), sau V23 (S03 / T21 là một trang bài
  học có mục lục); server e2e hermetic (`tests/e2e/server.mjs`), Chromium; GV 1280 × 800, HV 390 × 844. Báo cáo:
  [testing/runs/2026-10-31-1410/report.md](testing/runs/2026-10-31-1410/report.md), kết quả máy đọc:
  [results.json](testing/runs/2026-10-31-1410/results.json), ảnh: `testing/runs/2026-10-31-1410/screenshots/`.
- **Phạm vi:** ca mới / đổi TC-008, TC-053, TC-066, TC-080, TC-083, TC-084, TC-098, TC-121 … TC-130 dò bằng Playwright MCP, ghi script, chạy lại;
  hồi quy toàn bộ 126 script với 1 worker ([2026-10-31-1355-replay](testing/runs/2026-10-31-1355-replay/report.md) 121/126), 5 ca hỏng chạy
  riêng lại ([2026-10-31-1405-replay](testing/runs/2026-10-31-1405-replay/report.md): TC-092, TC-130 Pass sau sửa locator; 3 ca vẫn Fail).
- **Kết quả:** 123/126 ca E2E + API Pass, **3 Fail**, 0 Bị chặn, 4 Thủ công (TC-101, TC-102, TC-103, TC-105 — hướng dẫn trong test-cases.md).
  - **TC-080** (AC-13.5, bước 2): ẩn phần Bài học của Bài chỉ có phần đó → HV về S11 ("Bài này chưa có nội dung…") thay vì S02. Xung đột test
    case ↔ 003 AC-17.2 (Bài còn phần Bài tập không ẩn vẫn mở được); cần sửa tiền đề / kết quả mong đợi của test case.
  - **TC-098** (NFR-1): cuộn trang 15–20 khung hình/s ở p95 trên 4G + CPU 4× (cần ≥ 50); các chỉ số NFR-1 / NFR-2 khác đạt.
  - **TC-127** (AC-7.6 / AC-14.14, bước 2): chọn "Mobile" từ "Web" ở đầu trang làm khung cuộn 66 px, tên Bài khuất; quy tắc đổi bố cục giữ bước
    đang xem (002 AC-16.9) cần ngoại lệ cho đầu trang, hoặc test case đổi.
- **Script:** 126 script trong `testing/e2e/` (TC-121 … TC-130 mới; 7 ca đổi viết lại; TC-092 sửa locator). Ca "cuộn mượt" chạy Chromium với
  `--enable-smooth-scrolling` (Chromium headless mặc định không cuộn mượt). Nên phát lại với 1 worker.
- **Traceability:** `node .sdd/scripts/sdd.mjs trace 004` → 131/131 AC / NFR có task và script; mục "Gaps": **None.**

**Verdict:** FAIL — TC-080, TC-098, TC-127 (chi tiết trong báo cáo); truy vết đủ, ca thủ công có hướng dẫn.
