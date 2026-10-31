# Verification — 005-exercises

## QA — Playwright MCP

- **Lần chạy:** 2026-10-31-1706 (2026-10-31 17:06 → 17:50 giờ Việt Nam), commit 1a85154 (UI V23 phân trang S05 / S06 / T21), server e2e
  hermetic (`tests/e2e/server.mjs`), Chromium; GV 1280 × 800, HV 390 × 844. Báo cáo:
  [testing/runs/2026-10-31-1706/report.md](testing/runs/2026-10-31-1706/report.md), kết quả máy đọc:
  [results.json](testing/runs/2026-10-31-1706/results.json), hồi quy 1 worker: [replay/results.json](testing/runs/2026-10-31-1706/replay/results.json),
  hồi quy gốc (script cũ trên code mới): [baseline/results.json](testing/runs/2026-10-31-1706/baseline/results.json), ảnh: `testing/runs/2026-10-31-1706/screenshots/`.
- **Kết quả:** **146/149 ca E2E + API Pass**, **3 Fail** (TC-120, TC-149, TC-152), 0 Bị chặn, 4 Thủ công (TC-126 … TC-129 — hướng dẫn trong test-cases.md).
- **Cách chạy:** 16 ca Chưa chạy (V23) qua Playwright MCP / script mới — 13 Pass; script mới TC-148 … TC-153, viết lại TC-044, 069, 073, 076, 082, 093,
  116, 120, 133, 140; các script cũ chỉ sửa locator / dữ liệu tiền điều kiện (danh sách trong báo cáo). Hồi quy 149 script, 1 worker: 146/149; 3 Fail
  chạy lại riêng — vẫn Fail.
- **Toolchain:** `node .sdd/scripts/sdd.mjs run typecheck` exit 0; `run lint` — không lỗi nào trong `specs/005-exercises/` (lỗi còn lại thuộc thư mục khác).
- **Traceability:** `node .sdd/scripts/sdd.mjs trace 005` → 184 AC, mọi AC có task và script (✅); `## Gaps` — `None.`

**B1 (lỗi ứng dụng, mở):** sau "Trang trước" / "Trang sau" / số trang, `Pagination` dùng chung (67b3566) chuyển tiêu điểm sang số trang đang xem và
cuộn vùng nội dung tới điều khiển phân trang — câu đầu trang không ở đầu vùng nội dung, không nhận tiêu điểm (S05 AC-14.11 — TC-149; S06 AC-16.7 —
TC-152; NFR-7 S05 + T21 — TC-120). Quy tắc giữ tiêu điểm trong điều khiển là của 003 NFR-6 (S11), không phải của S05 / S06 / T21 (005 NFR-7).

**Verdict:** FAIL — TC-120, TC-149, TC-152 (B1). Mọi AC được trace, các ca thủ công có hướng dẫn.

Lần chạy trước: 2026-10-31-0148 (commit 2199ad7) — 143/143 Pass, Verdict PASS; báo cáo
[testing/runs/2026-10-31-0148/report.md](testing/runs/2026-10-31-0148/report.md). 2026-10-31-0033 (commit 9c847ba) — 138/143 Pass, B1 / T1 / T2 / S1; báo cáo
[testing/runs/2026-10-31-0033/report.md](testing/runs/2026-10-31-0033/report.md). 2026-10-29-0004 (commit c1798b7) — 123/126 Pass, F1 (TC-130),
TC-102 / TC-122 Bị chặn; báo cáo [testing/runs/2026-10-29-0004/report.md](testing/runs/2026-10-29-0004/report.md). 2026-10-28-1452 (commit 25e2d28)
— 104/125 Pass, B1–B16; báo cáo [testing/runs/2026-10-28-1452/report.md](testing/runs/2026-10-28-1452/report.md).
