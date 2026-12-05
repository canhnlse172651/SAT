# Verification — 017 Trò chơi chạy chibi, xu và Cửa hàng

## QA — Playwright MCP

### Lần chạy 2026-12-03-0759 (đủ 204 ca, hai phần, spec V26-95)

- **Lần chạy:** 2026-12-03, phần 1 07:59 → ~10:15 (TC-001 – TC-096), phần 2 ~10:30 → ~13:30 (TC-097 – TC-204) giờ Việt Nam, commit
  7b065e7 (+ thay đổi chưa commit của nhánh), bản build có sẵn; server hermetic riêng `PORT=4217 node tests/e2e/server.mjs` (khởi động lại
  một lần trước TC-150 / TC-152). Spec 017 đang `approved` (V26-95) — chạy theo yêu cầu, không đổi trạng thái. Không dùng Playwright MCP
  (3 lần QA song song): mỗi ca là script đã lưu `testing/e2e/TC-###.spec.ts` (+ `helpers.ts`), chạy bằng `playwright.modules.config.ts`
  (`SAT_QA_PORT=4217`, 1 worker), lô `b1 … b15-replay3d` và `c1 … c10`.
  Báo cáo: [testing/runs/2026-12-03-0759/report.md](testing/runs/2026-12-03-0759/report.md), kết quả
  [testing/runs/2026-12-03-0759/results.json](testing/runs/2026-12-03-0759/results.json), ảnh `testing/runs/2026-12-03-0759/screenshots/`.
- **Kết quả (204 ca):** **182 Pass**, 12 Fail, 5 Bị chặn, 5 Thủ công (TC-146, TC-147, TC-160, TC-161, TC-195 — giữ hướng dẫn). E2E / API:
  182 / 199 Pass.
  - Lỗi code: TC-061 (121 lần bắt đầu song song → 503, không 429); TC-136, TC-139 (404 sai vai trò có message "Resource not found",
    khác A05 — `common/auth/auth.guard.ts:64`); TC-150, TC-152 (thao tác ví đồng thời → 500 / 503, E11000 `coin_transactions`, ví kẹt —
    lỗi đã báo); TC-151 (gửi trùng `submissionId` song song: cộng một lần nhưng 2/5 `replayed: false`); TC-153 (từ chối `notActive` không ghi
    `game.run.rejected`); TC-157 (công tắc "Âm thanh" 40 × 24 px, nút "Nữ" / "Áo" ở S24 rộng 41–42 px, nhãn ba cổng chồng nhau ở 360 / 390 px);
    TC-192 ("Quay lại" từ Cửa hàng mở bằng bảng "Kết thúc lượt" bắt đầu lượt đơn giản mới, tiêu điểm ở body).
  - Vấn đề test case: TC-047 (2 câu trong 8 giây → `tooManyQuestions`); TC-104 (VOC30 không có âm thanh → không có câu nghe); TC-125
    ("28 dòng", danh mục 34 món); bước 6 của TC-153 (145 câu luôn `unknownQuestion`).
  - Bị chặn: TC-001, TC-006 (chờ 012); TC-035 (không thể xảy ra theo AC-5.2); TC-124 (chờ 016); TC-159 (server hermetic LOG_LEVEL=warn — cần
    server dev để thấy dòng log mức info).
- **Traceability:** `node .sdd/scripts/sdd.mjs trace 017` → 117 dòng AC / NFR ✅, 5 ❌. Gaps:
  - AC-1.1 has no test citing "017:AC-1.1" (TC-001 Bị chặn, chờ 012)
  - AC-1.5 has no test citing "017:AC-1.5" (TC-006 Bị chặn, chờ 012)
  - AC-22.1, AC-22.2, AC-22.3 have no task (V26-95 — `tasks.md` chưa cập nhật; script TC-200 – TC-203 đã trích dẫn và Pass)

**Verdict:** FAIL — 9 ca Fail do lỗi code (TC-061, TC-136, TC-139, TC-150, TC-151, TC-152, TC-153, TC-157, TC-192), 4 test case cần sửa
(TC-047, TC-104, TC-125, TC-153 bước 6), 5 ca Bị chặn (TC-001, TC-006, TC-035, TC-124, TC-159); trace còn 2 AC chưa có script và 3 AC chưa có task.
