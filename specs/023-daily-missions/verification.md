# Verification — 023 Nhiệm vụ hằng ngày

## QA — Playwright MCP

### Lần chạy lại toàn bộ 2026-12-08-1659-replay (hồi quy)

- Script Playwright đã lưu (không MCP), server hermetic riêng cổng 4262 (`LOG_LEVEL=info`, `QA_MONGO_URI` / `QA_SERVER_LOG` cho TC-074), bản build sẵn có, commit 7e85a69 + thay đổi chưa commit (mã bản đồ S26 dùng chung: mép rừng zoom 0 %, hook QA, đỉnh bảng chat, EventSource → kiểm tra phiên, menu "Chỉ đường" tối V26-100, sửa chùa, vẽ biểu tượng giới hạn, `uploadLate` theo lô, tải trước màn đích). Một lô 115 script / 134 test, 43,6 phút. `npx tsc -p specs/tsconfig.json`: 0 lỗi trong `specs/023-daily-missions/`.
- **Kết quả:** **112/113 E2E / API Pass**, 1 Fail, 0 Bị chặn, 6 Thủ công (TC-089 – TC-094, có hướng dẫn). Không có hồi quy, không sửa script. Báo cáo: [testing/runs/2026-12-08-1659-replay/report.md](testing/runs/2026-12-08-1659-replay/report.md).
- **Fail — hiệu năng (đã biết):** TC-119 (NFR-11) — từ `docs/perf/runs/2026-12-05-1443-mid` / `-1451-low`: mid jank100 3, tác vụ dài 249 ms, sẵn sàng 4 319 ms, heap +4,6 MB; low jank100 6, tác vụ dài 443 ms, sẵn sàng 9 079 ms.
- **`node .sdd/scripts/sdd.mjs trace 023`:** 82/82 AC ✅, Gaps: None.

**Verdict:** FAIL — 1 ca E2E Fail (TC-119, ngân sách hiệu năng).

### Lần chạy lại 2026-12-08-1730-rerun (3 ca đã sửa code)

- script Playwright đã lưu (không MCP), server hermetic riêng cổng 4230 (`LOG_LEVEL=info`), bản build sau các bản sửa (không build lại), commit 7e85a69 + thay đổi chưa commit. **TC-040, TC-072, TC-086 Pass** — Tab + Enter tới "Nhiệm vụ" khi danh sách "Người chơi online" mở; 404 với câu A05; dòng thưởng 7,77 : 1 trên bản đồ trắng, axe 0 lỗi.
- Tổng module: 112/113 E2E / API Pass, 1 Fail (TC-119 — hiệu năng), 6 Thủ công. Báo cáo: [testing/runs/2026-12-08-1730-rerun/report.md](testing/runs/2026-12-08-1730-rerun/report.md).

### Lần chạy 2026-12-08-1226 (toàn bộ, spec V26-96 / V26-97 / V26-99)

- **Lần chạy:** 2026-12-08 12:26 → 13:55 giờ Việt Nam, commit 7e85a69 (+ thay đổi chưa commit của nhánh), bản build sẵn có 12:17 (không
  build lại); server hermetic riêng `PORT=4223 node tests/e2e/server.mjs`. Không dùng Playwright MCP (nhiều lần QA song song): mỗi ca là
  script đã lưu `testing/e2e/TC-###.spec.ts`, chạy bằng `playwright.modules.config.ts` (`SAT_QA_PORT=4223`, 1 worker), lô `b1 … b8`.
  `npx tsc -p specs/tsconfig.json`: 0 lỗi trong `specs/023-daily-missions/`.
  Báo cáo: [testing/runs/2026-12-08-1226/report.md](testing/runs/2026-12-08-1226/report.md), kết quả
  [testing/runs/2026-12-08-1226/results.json](testing/runs/2026-12-08-1226/results.json), ảnh `testing/runs/2026-12-08-1226/screenshots/`.
- **Kết quả:** **109 / 113 Pass** (E2E / API), 4 Fail, 0 Bị chặn; 6 Thủ công (TC-089 – TC-094) không chạy, có hướng dẫn.
  Lỗi của lần 2026-12-03-1111 đã sửa: TC-004, TC-036, TC-055, TC-075, TC-087, TC-112 nay Pass.
  - Lỗi code: TC-040 (AC-7.3 — khi danh sách "Người chơi online" mở, Tab không tới được nút "Nhiệm vụ", tiêu điểm bị giữ trong danh sách;
    chuột / chạm đạt), TC-072 (AC-14.3 — `POST /api/missions/x` → 404 `NOT_FOUND` với message "Cannot POST /api/missions/x", không phải
    câu A05; bước 1 400 và bước 3 đạt), TC-086 (NFR-7 — axe 0 lỗi, nhưng dòng thưởng của hộp "Hoàn thành cả 3 nhiệm vụ: +50 xu" 4,42 : 1
    trên bản đồ trắng).
  - Hiệu năng: TC-119 (NFR-11) — đánh giá từ `docs/perf/runs/2026-12-05-1443-mid` và `docs/perf/runs/2026-12-05-1451-low` (không chạy perf
    harness theo yêu cầu): mid sẵn sàng 4 319 ms (≤ 3 000), 3 khung > 100 ms (0), tác vụ dài 249 ms (≤ 200), heap +4,6 MB (≤ 2); low sẵn
    sàng 9 079 ms (≤ 5 000), 6 khung > 100 ms (≤ 1), tác vụ dài 443 ms (≤ 300). Bước mở / đóng bảng 10 lần chưa đo.
  - Thay đổi code chưa có spec V26-100 / V26-101 / V26-102: không làm ca nào Fail.
- **Traceability:** `node .sdd/scripts/sdd.mjs trace 023` → 82 / 82 AC ✅ (mọi AC có task và script trích dẫn), Gaps: None.

**Verdict:** FAIL — 4 ca E2E Fail (TC-040, TC-072, TC-086 lỗi code; TC-119 ngân sách hiệu năng).

### Lần chạy 2026-12-03-1111 (toàn bộ, spec V26-89 / V26-95)

- **Lần chạy:** 2026-12-03 11:11 → 13:10 giờ Việt Nam, commit 7b065e7 (+ thay đổi chưa commit của nhánh), bản build sẵn có 11:03; server
  hermetic riêng `PORT=4223 node tests/e2e/server.mjs` (TC-105: server log riêng cổng 4291). Spec 023 đang `clarified` (chờ duyệt lại) —
  chạy theo yêu cầu, không đổi trạng thái. Không dùng Playwright MCP (3 lần QA song song): mỗi ca là script đã lưu
  `testing/e2e/TC-###.spec.ts`, chạy bằng `playwright.modules.config.ts` (`SAT_QA_PORT=4223`, 1 worker), lô `batches/b1 … b9`.
  Báo cáo: [testing/runs/2026-12-03-1111/report.md](testing/runs/2026-12-03-1111/report.md), kết quả
  [testing/runs/2026-12-03-1111/results.json](testing/runs/2026-12-03-1111/results.json), ảnh `testing/runs/2026-12-03-1111/screenshots/`.
- **Kết quả:** **99 / 108 Pass** (E2E / API), 9 Fail, 0 Bị chặn; 6 Thủ công (TC-089 – TC-094) không chạy, có hướng dẫn.
  - Lỗi code: TC-004 (AC-1.4 — `return-to.ts` không nhận `/giai-tri`, đăng nhập về /hv), TC-036 (AC-6.3 — mở lại bảng không tải lại
    nhiệm vụ), TC-040 (AC-7.3 — hộp "Người chơi online" là modal, scrim chặn nút "Nhiệm vụ"), TC-055 (AC-11.3 — 6–7 / 8 thao tác ví đồng
    thời trả 500, E11000 `coin_transactions` trong `wallet.flush`), TC-075 (AC-15.1 — sau "Nhận thưởng" tiêu điểm về body, Esc không
    đóng bảng), TC-086 (NFR-7) / TC-112 (AC-7.5) — "Hoàn thành" 3,66 : 1 trên bản đồ trắng (axe 0 lỗi), TC-087 (NFR-8 — 390 × 844 và
    1024 × 768 phải cuộn mới thấy dòng thưởng và "Làm mới sau").
  - Nghi vấn test case: TC-072 (AC-14.3 — yêu cầu có trường lạ `userId` trả 400 `VALIDATION_ERROR`, TC mong 404; mâu thuẫn TC-085 bước 3).
- **Traceability:** `node .sdd/scripts/sdd.mjs trace 023` → 73 / 78 AC ✅ (mọi AC có script trích dẫn); 5 gap "AC has no task"
  (AC-2.7, AC-2.8, AC-3.8, AC-5.7, AC-7.5 — `tasks.md` chưa có task cho các AC V26-89, không thuộc QA).

**Verdict:** FAIL — 9 ca E2E / API Fail (TC-004, TC-036, TC-040, TC-055, TC-072, TC-075, TC-086, TC-087, TC-112); trace còn 5 AC chưa có task.

### Lần chạy lại 2026-11-30-1604 (một phần, sau 68be513)

- **Lần chạy:** 2026-11-30-1604, commit 0a92dd4; TC-105 tự chạy server kiểm thử thứ hai (cổng 4185, cùng cấu hình hermetic nhưng
  `LOG_LEVEL=info`, log vào `server-log.jsonl`), bản build 15:57 gồm 68be513. Kết quả: [testing/runs/2026-11-30-1604/results.json](testing/runs/2026-11-30-1604/results.json),
  log `testing/runs/2026-11-30-1604/server-log.jsonl`.
- **Kết quả:** 1 / 1 Pass — TC-105 (NFR-10): `missions.progress` của 4 chặng Sân bay ghi `mission: "street-1@san-bay"`, `counted: true`,
  `progress` / `target` 1/4 … 4/4 (chặng 4 `completed: ["street-1@san-bay"]`); chặng 1 Ga tàu ghi `counted: false`, `reason: "otherTopic"`,
  `missionTopic: "san-bay"`. `missions.pick`, `missions.claim`, `missions.expired` như lần trước; mọi dòng có `time`, `userId`, `workspaceId`,
  `day`, không tên / email. Script siết lại: so đúng `[stage, mission, counted, progress, target]` và `counted: false` + `reason`.
- **Traceability:** `node .sdd/scripts/sdd.mjs trace 023` → 9 AC ✅, 64 AC chưa có script trích dẫn (TC-001 – TC-094 chưa chạy).

Verdict của lần này (đã thay bằng lần 2026-12-03-1111): FAIL — chạy một phần (TC-001 – TC-094 chưa chạy, trace còn 64 AC thiếu); mọi ca TC-095 – TC-105 hiện Pass.

### Lần chạy 2026-11-30-1500

- **Lần chạy:** 2026-11-30-1500 (15:00 → 16:30 giờ Việt Nam), commit d172c5d, server e2e hermetic (`tests/e2e/server.mjs`, cổng 4173);
  TC-105 dùng thêm một server kiểm thử cùng cấu hình nhưng `LOG_LEVEL=info` (cổng 4185, log vào `server-log.jsonl`) vì
  `tests/e2e/server.mjs` cố định `LOG_LEVEL=warn`. Chromium trên GPU của máy, HV 1280 × 800. Kết quả máy đọc:
  [testing/runs/2026-11-30-1500/results.json](testing/runs/2026-11-30-1500/results.json), ảnh `testing/runs/2026-11-30-1500/screenshots/`,
  script `testing/e2e/TC-095.spec.ts` … `TC-105.spec.ts` (+ `helpers.ts`, dùng lại helper của 022).
- **Phạm vi:** **chạy một phần** theo chủ dự án — TC-095 – TC-105 (11 ca). **Không chạy:** TC-001 – TC-094 (88 ca E2E / API còn "Chưa
  chạy", 6 ca Thủ công).
- **Kết quả:** 10 / 11 Pass, 1 Fail.
  - TC-105 (NFR-10): có `missions.pick` (3 nhiệm vụ, mã chủ đề của #7, `skipped`), `missions.claim` (`amount`, `result`, `reason`
    `dayOver`), `missions.expired` (`count`); mọi dòng có `time`, `userId`, `workspaceId`, `day`, không tên / email — **nhưng**
    `missions.progress` chỉ có `event: "stage"` và `completed: []` / `["street-1@san-bay"]`: không dòng nào cho biết chặng Sân bay được
    tính cho "Hoàn thành chủ đề Sân bay" (tiến độ a/b) hay chặng Ga tàu không được tính và vì sao.
- **Traceability:** `node .sdd/scripts/sdd.mjs trace 023` → 9 AC ✅, 64 AC chưa có script trích dẫn (các TC chưa chạy lần này).

Verdict của lần này (đã thay bằng lần 1604): FAIL — TC-105 Fail; trace còn 64 AC thiếu.
