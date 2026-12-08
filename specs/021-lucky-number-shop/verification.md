# Verification — 021 Cửa hàng số may mắn

## QA — Playwright MCP

### Lượt 2026-12-08 13:21 — chạy lại có chọn lọc

[Báo cáo](testing/runs/2026-12-08-1321/report.md) · [results.json](testing/runs/2026-12-08-1321/results.json). Commit `7e85a69`, bản build 2026-12-08 có sẵn;
máy chủ kiểm thử riêng cổng 4217; Playwright trực tiếp, 1 worker.

- **TC-056 (AC-12.3): Pass** — workspace tạo lúc 21:00 (đồng hồ dev): "Chưa có lần quay số nào. Lần quay số đầu tiên lúc 20:00 · {ngày mai}." (F4 đã làm).
- **Tổng module** (2026-12-05-1635 với TC-056 thay thế): **85/85 Pass** (E2E + API), 0 Fail, 0 Bị chặn, 2 Thủ công (TC-077, TC-085 — có hướng dẫn trong `test-cases.md`).
- `node .sdd/scripts/sdd.mjs trace 021` (2026-12-08): 75/75 AC có task và script trích `021:AC-n.m`; **Gaps: None.**

**Verdict:** PASS — mọi ca E2E / API Pass, mọi AC được truy vết, ca thủ công có hướng dẫn.

### Lượt 2026-12-05 16:35

Lượt chạy **2026-12-05 16:35** (giờ VN) — hồi quy toàn bộ sau F1 / F2, V26-96, V26-99 — [báo cáo](testing/runs/2026-12-05-1635/report.md) · [results.json](testing/runs/2026-12-05-1635/results.json).
Commit `7e85a69` (bản build dùng chung, không build lại); máy chủ kiểm thử riêng cổng 4221 (`tests/e2e/server.mjs`); Playwright chạy trực tiếp
1 worker (4 lượt QA song song nên không dùng trình duyệt MCP dùng chung); script phát lại ở `testing/e2e/`.

- **84/85 Pass** (E2E + API), **0 Fail**, **1 Bị chặn**, 2 Thủ công (TC-077 NFR-3 kiểm thử tải, TC-085 NFR-11 nhật ký — có hướng dẫn trong `test-cases.md`, chưa thực hiện).
- Lỗi của lượt 2026-12-03 đã hết: TC-003 (F2, quay về S28 sau đăng nhập), TC-079 (F1, thao tác ví song song: 0 phản hồi 5xx, quay số sau đó hoàn tất); TC-081 Pass khi chạy ngay sau TC-079.
- Script cập nhật (kỳ vọng không nới): TC-009 (V26-96 — không thẻ 2D), TC-040 / TC-079 (kỳ vọng mới của test case), TC-041 (service worker 025 → chặn mạng ở mức ngữ cảnh), TC-069 (chờ HV hết "sending" trước khi khóa), TC-082 (đo tương phản ở trạng thái ổn định). TC-007 sát ngưỡng trong lô do tải (8,3 s), chạy lại riêng 5,2 s.
- **Bị chặn**
  - TC-056 (AC-12.3) — máy chủ kiểm thử không tạo được workspace "lúc 21:00": `createdAt` của workspace (module 001) theo giờ thật, không theo đồng hồ dev (fix plan F4, chưa làm). Không phải lỗi của 021.

`node .sdd/scripts/sdd.mjs trace 021` (2026-12-05): 75/75 AC (AC-1.1 … AC-16.4, AC-7.6) có task và script `testing/e2e/TC-###.spec.ts` trích `021:AC-n.m` (✅); **Gaps: None.**

**Verdict:** FAIL — chỉ còn TC-056 Bị chặn (hạ tầng kiểm thử: thời điểm tạo workspace theo đồng hồ thật); mọi ca E2E / API khác Pass, trace không có khoảng trống. Việc tiếp: làm F4 (`createdAt` của workspace theo `Clock`, module 001) rồi `/test-module 021 TC-056`.
