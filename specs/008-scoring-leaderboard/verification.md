# Verification — 008-scoring-leaderboard

## QA — Playwright MCP

- **Lần chạy:** 2026-12-12-0223 (02:23 → 03:10 giờ Việt Nam), hồi quy trước phát hành cho 23 ca (TC-001, TC-005, TC-006, TC-012, TC-016,
  TC-019, TC-043, TC-055, TC-063, TC-064, TC-067 … TC-079), commit 74ee2757, server e2e hermetic (`tests/e2e/server.mjs`, :4173), Chromium;
  HV 390 × 844 (TC-064: 360 / 430 / 1280 / 1920 px), GV 1280 × 800 (TC-064 T04: 1024 / 1280 px). Báo cáo:
  [testing/runs/2026-12-12-0223/report.md](testing/runs/2026-12-12-0223/report.md), kết quả máy đọc:
  [results.json](testing/runs/2026-12-12-0223/results.json), ảnh: `testing/runs/2026-12-12-0223/screenshots/`.
- **Kết quả:** **17/23 Pass**, 5 Fail, 1 Bị chặn (các ca 008 khác và 3 ca Thủ công không chạy lại trong lần này).
  - Lỗi app: **TC-069** (đổi lớp không chọn lại "Bài" theo AC-11.14), **TC-078** (dưới ~2 khung hình/giây sân khấu không dừng — khung cách
    > 0,5 s bị bỏ qua khi đo), **TC-063** (S09 p95 2 044 ms MCP / 4 018 ms headless > 2 s; T04 607 / 2 052 ms; API p95 125 / 131 ms).
  - Lỗi test case: **TC-043** (`figures.crowd` có `name`, `score` theo AC-7.12 / NFR-7; `avatarUrl` trong `top` được phép — AC-9.1, 011 AC-12.1),
    **TC-075** (bong bóng tên rút gọn + điểm quanh bục theo AC-7.12), **TC-073** Bị chặn ("Vương miện" chỉ Nữ → 400 genderMismatch với nhân vật Nam).
  - D-REL-1: không ca nào trong phạm vi bị ảnh hưởng.
- **Cách chạy:** từng ca như người dùng trong Playwright MCP, rồi replay riêng từng script (`run test:modules -- 008 TC-###`); 9 script cũ viết
  lại theo bố cục S09 mới, 13 script mới (TC-067 … TC-079), `helpers.ts` chỉ bổ sung. Đồng hồ dev đặt lại sau mỗi ca có dời đồng hồ.
- **Traceability:** `node .sdd/scripts/sdd.mjs trace 008` → 101/109 AC ✅; `## Gaps`: AC-7.22 … AC-7.29 không có task và không có script
  trích dẫn (AC mới của spec mở lại — cần /sdd-tasks và test case trước).

**Verdict:** FAIL — 6 ca trong lần chạy này không Pass (TC-043, TC-063, TC-069, TC-073, TC-075, TC-078); module vẫn FAIL vì các script đỏ khác
và 8 AC chưa được trace. Không đổi trạng thái module.

## QA — Playwright MCP (lần chạy 2026-10-29, lịch sử)

- **Lần chạy:** 2026-10-29-2303 (23:03 → 23:20 giờ Việt Nam), commit 9662093, server e2e hermetic (`tests/e2e/server.mjs`), Chromium;
  GV 1280 × 800 (TC-064 1024 × 768), HV 390 × 844. Báo cáo: [testing/runs/2026-10-29-2303/report.md](testing/runs/2026-10-29-2303/report.md),
  kết quả máy đọc: [results.json](testing/runs/2026-10-29-2303/results.json) (+ `playwright.json`, `playwright-TC-014-replay.json`,
  `full-run.log`), ảnh: `testing/runs/2026-10-29-2303/screenshots/`. Lần trước: [2026-10-29-1806](testing/runs/2026-10-29-1806/report.md)
  (60/64, F1–F4 — đã sửa ở 6c533aa).
- **Kết quả:** **64/64 ca E2E + API Pass**, 0 Fail, 0 Bị chặn, 2 Thủ công (TC-065 tương phản / huy hiệu, TC-066 log `score.change` —
  hướng dẫn trong test-cases.md).
- **Cách chạy:** cả 64 script tuần tự (`--workers=1`, 9,4 phút): 63 Pass; TC-014 Fail vì bước "+1 giờ" vượt nửa đêm giờ Việt Nam và script
  so định dạng giờ cũ → sửa script (`roomToday`, `dd/mm/yyyy HH:mm`), `run test:modules -- 008 TC-014` Pass. Playwright MCP: TC-030, TC-049,
  TC-064 (1024 px) kiểm như người dùng, Pass. TC-063: API p95 GV 482 ms / HV 416 ms; màn hình p95 S09 1 431 ms, T04 1 481 ms.
- **Độc lập:** chạy trong cùng phiên với `/module 008` (fix mode) theo yêu cầu người dùng.
- **Traceability:** `node .sdd/scripts/sdd.mjs trace 008` → 87/87 AC (AC-1.1 … AC-13.5) có task và script trích dẫn `008:AC-n.m`, đều ✅;
  `## Gaps` → `None.`
- **Kiểm tra script:** `run lint` ✔, `run typecheck` ✔.

**Verdict:** PASS — mọi ca E2E / API Pass, 87/87 AC được trace, 2 ca thủ công có hướng dẫn.
