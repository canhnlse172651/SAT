# Verification — 024 Chùa — cầu nguyện và cúng dường

## QA — Playwright MCP

### Lần chạy 2026-12-01-0429 (toàn module)

- **Mã thử:** `e835f9d`, build ở git worktree tách rời tại HEAD; máy chủ `tests/e2e/server.mjs` cổng 4173; Chromium trên GPU; HV 390 × 844
  hoặc khung của từng ca, GV 1280 × 800. Chạy 3 phần nối tiếp (TC-001 – 035, 036 – 071, 072 – 111). Mỗi script chạy lại bằng
  `run test:modules -- 024 TC-###` cho cùng kết quả.
- **Kết quả:** **92 / 107** ca tự động Pass, 14 Fail, 1 Bị chặn; 4 ca Thủ công (TC-105 – TC-108) có hướng dẫn trong test-cases.md.
- **Báo cáo:** [testing/runs/2026-12-01-0429/report.md](testing/runs/2026-12-01-0429/report.md); dữ liệu máy: [results.json](testing/runs/2026-12-01-0429/results.json).
- **Trace** (`node .sdd/scripts/sdd.mjs trace 024`, đầy đủ: [trace.md](testing/runs/2026-12-01-0429/trace.md)): mọi AC đều có script.

## Gaps

None.

**Verdict:** FAIL

Còn lỗi:
- TC-070 (AC-10.5, NFR-5): các lệnh trừ xu đồng thời làm ví hỏng (`wallet.service.ts` `flush()`, 017).
- TC-076 (AC-11.4): HV bị khóa vẫn dùng được S32.
- TC-078 (AC-11.6): mở thẻ thứ hai làm HV biến mất / hiện lại ở cổng với người khác.
- TC-003 (AC-1.3): đăng nhập lại không quay về S32.
- TC-023 (AC-4.3): chạm cửa tròn không vào chánh điện.
- TC-028 (AC-5.2): chạm tượng / cột / hòm công đức, nhân vật dừng sau vật.
- TC-102 (AC-15.3): Esc trên "Xác nhận cúng dường" trả tiêu điểm sai nút.
- TC-019 (AC-3.4): dòng "Chùa" thiếu vị trí 10 / 10.
- TC-008, TC-110 (AC-2.1, AC-4.7): mặt tiền chánh điện trên S26 bị mái che, khác S32.
- TC-020 (AC-4.1): nhân vật bị cổng che lúc mở S32.
- TC-016 (AC-3.1): biểu tượng "Chùa" chưa cho thấy cổng bài lâu.
- TC-111 (AC-5.1, AC-5.3): áo cà sa ngược bên, thiếu núm nhục kế, không thấy miệng.
- TC-024 (AC-4.4): mâu thuẫn spec với AC-6.1. Cần chủ dự án quyết định.
- TC-079 (AC-12.1): Bị chặn, vì T23 (016) chưa có.
