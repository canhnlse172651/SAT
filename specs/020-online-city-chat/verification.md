# Verification — 020 Thành phố trực tuyến

## QA — Playwright MCP

### Lần chạy lại 2026-12-09-0549-rerun (TC-094 theo spec V26-104)

- Script Playwright đã lưu (không MCP), server hermetic riêng cổng 4263, bản build 2026-12-09 05:30 (không dựng lại), HEAD `7e85a69` + thay đổi chưa commit. Spec đang `clarified` (chờ duyệt lại V26-104) — chạy theo yêu cầu, không đổi trạng thái.
- **Script sửa theo kỳ vọng mới của TC-094** (AC-12.5, V26-104): tiêu đề; nút tròn "Kênh chung" / "Trò chuyện với {Tên}" và nút "Trò chuyện" nổi phải có viền mảnh (≤ 2 px) **cùng màu viền nút "Phóng to" của 019** (viền đó phải tối), bong bóng lời nói viền sáng mảnh; thêm kiểm vệt sáng `inset` ở mép trên. Không nới kiểm nào khác (độ đục ≤ 0,70, không nhòe, vệt sáng nền).
- **Kết quả:** **TC-094 Pass** ở 1280 × 720 và 390 × 844 — mọi phần tử `backdrop-filter: none`, độ đục tổng 0,628, viền nút tròn / nút nổi `1px rgb(23, 32, 48)` = nút "Phóng to", bong bóng `1px rgba(255, 255, 255, 0.75)`, vệt sáng `inset 0 1px 0 rgba(255, 255, 255, 0.75)`; ảnh: bản đồ vẫn rõ quanh / qua các nút. Kết quả máy: [testing/runs/2026-12-09-0549-rerun/results.json](testing/runs/2026-12-09-0549-rerun/results.json).
- **Toàn module:** 111/112 E2E / API Pass, 0 Fail, 1 Bị chặn (TC-114), 5 Thủ công (có hướng dẫn), 0 Chưa chạy.
- **`node .sdd/scripts/sdd.mjs trace 020`** (2026-12-09, thoát 0): Gaps None — [trace.md](testing/runs/2026-12-09-0549-rerun/trace.md).

**Verdict:** chưa `verified` — TC-114 Bị chặn; spec chờ duyệt lại (V26-104).

### Lần chạy lại toàn bộ 2026-12-08-1659-replay (hồi quy)

- Script Playwright đã lưu (không MCP), server hermetic riêng cổng 4262 (lô 2 – 3 `LOG_LEVEL=info` + `QA_MONGO_URI` / `QA_SERVER_LOG`), bản build sẵn có, commit 7e85a69 + thay đổi chưa commit (mã bản đồ S26 dùng chung: mép rừng zoom 0 %, hook QA, đỉnh bảng chat, EventSource → kiểm tra phiên, menu "Chỉ đường" tối V26-100, sửa chùa, vẽ biểu tượng giới hạn, `uploadLate` theo lô, tải trước màn đích).
- **Kết quả:** 110/112 E2E / API Pass, 1 Fail, 1 Bị chặn, 5 Thủ công (TC-075 – TC-077, TC-116, TC-117 — có hướng dẫn). Không có hồi quy. Báo cáo: [testing/runs/2026-12-08-1659-replay/report.md](testing/runs/2026-12-08-1659-replay/report.md), kết quả: `testing/runs/2026-12-08-1659-replay/results.json`.
- **Fail:** TC-094 (AC-12.5) — viền nút tròn chat / nút "Trò chuyện" nổi tối `1px rgb(23, 32, 48)` như nút 019, test case đòi "viền sáng mảnh" (đã biết — test case / spec mâu thuẫn, chờ thay đổi spec).
- **Bị chặn:** TC-114 (AC-9.9) bước 5 — không đóng băng được trang trong Chromium headless (đã biết); bước 1 – 4 đạt.
- **Script sửa (kỳ vọng giữ nguyên):** TC-067 (chờ sidebar GV route lazy), TC-100 (chờ 1,15 s giữa tin kênh và tin riêng — trước đó 429 do giới hạn 1 tin/giây).
- **`node .sdd/scripts/sdd.mjs trace 020`:** 105/105 AC ✅, Gaps: None.

**Verdict:** FAIL — 1 ca E2E Fail (TC-094, test case / spec) và 1 ca Bị chặn (TC-114).

### Lần chạy lại 2026-12-08-1730-rerun (2 ca đã sửa)

- script Playwright đã lưu (không MCP), server hermetic riêng cổng 4230 (`LOG_LEVEL=info`), bản build sau các bản sửa (không build lại), commit 7e85a69 + thay đổi chưa commit. **TC-083 (NFR-9) Pass** — chiều cao bảng > 430 px đúng công thức ± 1 px. **TC-106 (AC-1.9) Pass** — bước 2 theo test case mới (GV đặt lại mật khẩu của B, T11); B biến mất trên máy A ≤ 313 ms, thông báo đúng, thẻ S26 của B về A01 ở cả hai bước.
- Tổng module: 110/112 E2E / API Pass, 1 Fail (TC-094 — test case / spec), 1 Bị chặn (TC-114), 5 Thủ công. Báo cáo: [testing/runs/2026-12-08-1730-rerun/report.md](testing/runs/2026-12-08-1730-rerun/report.md).

- **Lượt chạy:** 2026-12-08-1227 (commit `7e85a69` + thay đổi chưa commit V26-100 – V26-102 của phiên khác), báo cáo: [testing/runs/2026-12-08-1227/report.md](testing/runs/2026-12-08-1227/report.md), kết quả: `testing/runs/2026-12-08-1227/results.json`.
- **Cách chạy:** script Playwright trực tiếp (không dùng trình duyệt MCP — nhiều lượt QA song song), một script mỗi test case trong `testing/e2e/`, máy chủ hermetic cổng 4220 trên bản build 2026-12-08, 1 worker, 10 lô; máy dùng chung. `npx tsc -p specs/tsconfig.json`: 0 lỗi trong `specs/020-online-city-chat/`.
- **Kết quả:** 108/112 Pass (E2E + API), 3 Fail, 1 Bị chặn, 5 Thủ công (TC-075 – TC-077, TC-116, TC-117 — có hướng dẫn; TC-116 / TC-117 đánh giá từ `docs/perf/runs/2026-12-05-1443-mid/` và `2026-12-05-1451-low/`, trùng các khoảng cách đã biết của spec §12).
- **Fail:**
  - TC-083 (NFR-9) — bảng chat ở cửa sổ > 430 px thấp hơn công thức NFR-9 12 px (khe 12 px dưới thanh trên; 1280×720: 632 thay vì 644 px) (lỗi code).
  - TC-094 (AC-12.5) — nút tròn chat và nút "Trò chuyện" nổi có viền mảnh tối `rgb(23, 32, 48)` như nút 019, test case đòi "viền sáng mảnh"; mọi điều kiện khác đạt (không nhòe, độ đục 0,628, vệt sáng) (test case / spec mâu thuẫn — cần quyết định).
  - TC-106 (AC-1.9) — thẻ S26 của B không về A01 sau khi phiên kết thúc (luồng thành phố trả 401 sáu lần, trang vẫn ở `/giai-tri`) (lỗi code); bước 2 dùng luồng quên mật khẩu không có cho HV (test case — chạy cách tương đương: GV đặt lại mật khẩu, đạt).
- **Bị chặn:** TC-114 (AC-9.9) bước 5 — CDP `Page.setWebLifecycleState frozen` không đóng băng trang trong Chromium headless; bước 1 – 4 đạt.
- **Các Fail của lượt 2026-12-03 đã đạt:** TC-004, TC-039, TC-053, TC-055, TC-065, TC-070, TC-081.
- **`node .sdd/scripts/sdd.mjs trace 020`:** 105/105 AC ✅ (mỗi AC có task và ít nhất một script `testing/e2e/TC-###.spec.ts` hoặc test nền), Gaps: None.

**Verdict:** FAIL — 3 ca E2E/API Fail (TC-083, TC-094, TC-106) và 1 ca Bị chặn (TC-114).
