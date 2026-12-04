# Verification — 025 Ứng dụng cài đặt (PWA)

## QA — Playwright MCP

### Lần chạy 2026-12-04-2055 (toàn module)

- **Mã thử:** HEAD `d7d4259` + các thay đổi chưa commit có sẵn trong cây làm việc (thuộc 017 – 024, không thuộc 025); bản build
  `node .sdd/scripts/sdd.mjs run build` 2026-12-04 20:53; máy chủ `tests/e2e/server.mjs` cổng 4173. GV 1280 × 800, HV 390 × 844,
  "iPhone 13", iPad đời mới (UA Macintosh + cảm ứng). Luồng chính chạy tay bằng Playwright MCP, sau đó mỗi ca được lưu thành
  `testing/e2e/TC-###.spec.ts` và chạy lại.
- **Kết quả:** **56 / 56** ca tự động (E2E + API) **Pass**; 0 Fail; 0 Bị chặn; 4 ca Thủ công (TC-003, TC-046, TC-053, TC-056 — thiết bị
  thật / HTTPS) có hướng dẫn trong test-cases.md và report.md.
- **Replay không AI:** `node .sdd/scripts/sdd.mjs run test:modules -- 025` → 56/56 Pass
  ([testing/runs/2026-12-04-2128-replay/report.md](testing/runs/2026-12-04-2128-replay/report.md)).
- **Báo cáo:** [testing/runs/2026-12-04-2055/report.md](testing/runs/2026-12-04-2055/report.md); dữ liệu máy:
  [results.json](testing/runs/2026-12-04-2055/results.json); log máy chủ TC-060:
  [TC-060-server-log.txt](testing/runs/2026-12-04-2055/TC-060-server-log.txt).
- **Trace** (`node .sdd/scripts/sdd.mjs trace 025`, đầy đủ: [trace.md](testing/runs/2026-12-04-2055/trace.md)): 42 / 42 AC có task
  và script QA; **Gaps: None.**
- **Mô phỏng** (theo test-cases.md): lời mời cài, ứng dụng đã cài (`display-mode: standalone`), iPhone / iPad, mất mạng, mạng chậm và
  chunk đã gỡ được giả lập trong Chromium; "máy chủ có bản mới" (TC-042, TC-043) được tạo ở biên mạng thay vì dựng lại máy chủ dùng
  chung (chi tiết trong report.md).
- **Quan sát ngoài 025** (không làm ca nào Fail): sau khi HV đăng xuất ở S10, A01 giữ `returnTo=/hv/ho-so` nên tài khoản đăng nhập kế
  tiếp mở S10 thay vì S01 (001); bộ lọc nhiều TC của `run test:modules` hỏng trên Windows (dấu `|` trong lệnh shell).

**Verdict:** PASS
