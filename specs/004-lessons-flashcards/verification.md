# Verification — 004-lessons-flashcards

## QA — Playwright MCP

- **Lần chạy:** 2026-10-30 20:55 (giờ Việt Nam), commit 487b50e (feat/004-005-real-lesson-authoring), phiên QA độc lập; server e2e hermetic
  (`tests/e2e/server.mjs`), Chromium; GV 1280 × 800, HV 390 × 844 / 360 px. Báo cáo:
  [testing/runs/2026-10-30-2055/report.md](testing/runs/2026-10-30-2055/report.md), kết quả máy đọc:
  [results.json](testing/runs/2026-10-30-2055/results.json), ảnh: `testing/runs/2026-10-30-2055/screenshots/`.
- **Phạm vi:** hồi quy TC-001 … TC-105 bằng script đã lưu (`node .sdd/scripts/sdd.mjs run test:modules -- 004`, phát lại cuối
  [2026-10-30-2110-replay](testing/runs/2026-10-30-2110-replay/report.md): 109/116; ca hỏng chạy lại riêng) và ca mới / đổi TC-020, TC-106 … TC-120
  (Bộ ảnh, bảng, "Chi tiết" của từ) chạy như người dùng qua Playwright MCP rồi lưu script.
- **Kết quả:** 113/116 ca E2E + API Pass, 3 Fail (TC-026, TC-077, TC-113), 0 Bị chặn, 4 Thủ công (TC-101, TC-102, TC-103, TC-105 — hướng dẫn
  trong test-cases.md). Ca mới / đổi: 15/16 Pass.
- **Script:** 116 script trong `testing/e2e/` (TC-020 cập nhật theo AC-3.1 mới; TC-106 … TC-120 mới; TC-108 chờ con số dung lượng trước khi chọn tệp).
  Nên phát lại tuần tự: TC-023, TC-079, TC-098 chỉ hỏng khi chạy song song 3 worker.
- **Traceability:** `node .sdd/scripts/sdd.mjs trace 004` → 123/123 AC có task và script; mục "Gaps": **None.**

| Lỗi | TC | AC / NFR | Tóm tắt |
|-----|----|----------|---------|
| B7 | TC-113 | AC-3.5 | "Chèn bảng" chèn bảng 2 hàng × 1 cột (mong đợi 2 × 2) ở khối Văn bản và "Giải thích" — lỗi ứng dụng (`tableMarkup([[], []])`) |
| B8 | TC-026 | AC-3.7, NFR-6 | Kết quả mong đợi "bảng … bị loại" lỗi thời sau khi AC-3.5 cho phép bảng (2026-10-30); ứng dụng đúng spec — cần sửa test case |
| B4 | TC-077 | AC-13.4 | HV ngoài lớp nhận "Bạn không thuộc lớp này…" (003 AC-14.5) thay vì A05 — xung đột spec 003/004, chờ agent spec |

**Verdict:** FAIL — 3 ca chưa Pass (TC-113 lỗi B7; TC-026 test case lỗi thời B8; TC-077 xung đột spec B4). Trace đầy đủ; các ca thủ công có hướng dẫn.
