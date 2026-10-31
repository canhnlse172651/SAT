# Verification — 006-exams

## QA — Playwright MCP

- **Lần chạy:** 2026-10-31-1814 (18:14 → 18:36 giờ Việt Nam), commit bd54c5f, **phiên QA độc lập**, server e2e hermetic (`tests/e2e/server.mjs`),
  Chromium; GV 1280 × 800, HV 390 × 844. Báo cáo: [testing/runs/2026-10-31-1814/report.md](testing/runs/2026-10-31-1814/report.md), kết quả máy đọc:
  [results.json](testing/runs/2026-10-31-1814/results.json), ảnh `testing/runs/2026-10-31-1814/screenshots/`; hồi quy
  [replay/replay.log](testing/runs/2026-10-31-1814/replay/replay.log), chạy lại riêng [solo/](testing/runs/2026-10-31-1814/solo/solo.log).
- **Kết quả:** **113/113 ca E2E + API Pass**, 0 Fail, 0 Bị chặn, 3 Thủ công (TC-112 hiệu năng dưới tải, TC-114 thiết bị thật, TC-115 đọc log —
  hướng dẫn trong test-cases.md).
- **Cách chạy:** TC-116 (câu chữ bước 4 đã sửa: chỉ hình mục Cột B) qua Playwright MCP như người dùng → Pass; script cập nhật tại chỗ (bỏ 2 `any`),
  phát lại Pass. Hồi quy cả 113 script tuần tự (`npx playwright test -c playwright.modules.config.ts --workers=1 -g "[006:"`): 112/113; TC-014 Fail một
  lần do đua tải T22 trong script → chạy lại riêng 3/3 Pass; script chờ hai thẻ tải bài thi (tiền điều kiện), kỳ vọng không đổi; chạy lại 2/2 Pass.
- **Kiểm tra:** `sdd run lint` không có lỗi trong `specs/006-*`; `sdd run typecheck` exit 0.
- **Traceability:** `node .sdd/scripts/sdd.mjs trace 006` → mọi AC (AC-1.1 … AC-16.5) có task và script trích dẫn `006:AC-n.m`, ✅
  (AC-9.2: TC-065, TC-116; AC-14.3: TC-096, TC-116); `## Gaps` → `None.`
- **Quan sát:** U1 — hộp xác nhận nộp bài đọc liền "…tất cả câu hỏiSau khi nộp…" với trình đọc màn hình; hồi quy cần `--workers=1`.
- **Lần trước:** 2026-10-31-0228 — 112/113, Verdict FAIL (TC-116 câu chữ vượt spec, nay đã sửa test case).

**Verdict:** PASS — mọi ca E2E/API Pass trên code hiện tại, trace không thiếu, 3 ca thủ công có hướng dẫn.
