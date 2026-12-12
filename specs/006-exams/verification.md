# Verification — 006-exams

## QA — Playwright MCP

### Lần chạy 2026-12-12-0157 (hồi quy trước phát hành, 18 ca "Chưa chạy")

- **Lần chạy:** 2026-12-12 01:57 → 02:19 giờ Việt Nam, commit 74ee2757, phiên QA độc lập, server e2e hermetic (`tests/e2e/server.mjs`) sau
  `sdd run build`, Chromium qua Playwright MCP; HV 390 × 844 / 360 × 740 / 1280 × 800 / 1024 × 768 theo ca. Báo cáo:
  [testing/runs/2026-12-12-0157/report.md](testing/runs/2026-12-12-0157/report.md), [results.json](testing/runs/2026-12-12-0157/results.json),
  ảnh `testing/runs/2026-12-12-0157/screenshots/`.
- **Phạm vi:** TC-065, TC-076, TC-113, TC-117 … TC-131 (AC-9.2, AC-9.6 – AC-9.16, AC-10.5 – AC-10.9, NFR-8, NFR-11 — chế độ thi V26-4 / V26-7).
- **Kết quả:** **18/18 Pass**. Mỗi ca có script `testing/e2e/TC-###.spec.ts`, phát lại riêng (`sdd run test:modules -- 006 TC-###`) 18/18 xanh
  (`runs/2026-12-12-0200-replay` … `0217-replay`). TC-065 / TC-076 / TC-113 viết lại (script cũ dùng bảng số câu luôn hiện / liên kết "Bài thi"),
  kỳ vọng không yếu đi; `helpers.ts` chỉ thêm helper mới. `tsc -p specs/tsconfig.json`, ESLint, Prettier sạch trên các file đã sửa.
- **Traceability:** `node .sdd/scripts/sdd.mjs trace 006` → mọi AC của 18 ca ✅ (AC-9.6 – 9.16: TC-117 … TC-131; AC-10.5 – 10.9: TC-076, TC-123 …
  TC-125); `## Gaps`: 10 mục — AC-17.1 – 17.4 và AC-18.1 – 18.6 (nhân vật cổ vũ) chưa có task và chưa có test case trích dẫn.
- **Quan sát:** O1 — ngay sau "Thoát" → "Thoát", S07 hiện trạng thái cũ của dòng bài thi ("Đang mở … / Vào thi") < 250 ms trước khi đổi thành
  "Đang làm · còn …" (kỳ vọng TC-124 vẫn đạt).
- **Còn đỏ ngoài phạm vi:** 19 script ở lần phát lại tuần tự 2026-12-11-2350-replay-w1 — TC-008, 027, 037, 063, 066, 069, 070, 071, 073, 074, 075,
  077, 080, 081, 084, 086, 087, 094, 116 (phần lớn là script cũ dùng bảng số câu trước V26-7; cần `/test-module 006` cho các ca đó).

**Verdict:** FAIL — 18/18 ca của lần chạy này Pass, nhưng module chưa đủ điều kiện: 19 script E2E khác còn đỏ trên code hiện tại và
`sdd trace 006` còn 10 gap (AC-17.x, AC-18.x).

### Lần chạy 2026-10-31-1814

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
