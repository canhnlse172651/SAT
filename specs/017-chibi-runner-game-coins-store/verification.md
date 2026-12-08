# Verification — 017 Trò chơi chạy chibi, xu và Cửa hàng

## QA — Playwright MCP

### Lần phát lại toàn module 2026-12-09-0035-replay (sau bản sửa hiệu năng S23 / S24 và tải trước màn hình đích)

- Script Playwright đã lưu (không MCP — lượt QA khác chạy song song ở 4262), server hermetic riêng cổng 4261 (lô 1 mức log mặc định;
  lô 2 – 5 `LOG_LEVEL=info`, `SAT_QA_LOG`, `SAT_QA_MONGO`), bản build 23:57 dùng chung (không build lại), commit 7e85a69 + thay đổi chưa
  commit. 211 script; 13 script lỗi thời (TC-058 – 060, 064, 105 – 107, 111 – 116 — ca đã bỏ theo V26-96) chạy đỏ, không tính.
- **Kết quả: 196/201 E2E / API Pass**, 1 Fail (TC-219 — harness hiệu năng `sdd run perf`, không chạy lại trên máy dùng chung; kết quả
  cũ giữ), 4 Bị chặn (TC-001, TC-006 — S13 chưa xây; TC-124 — T23 của 016 "Đang xây dựng"; TC-148 — cần hồ sơ harness), 5 Thủ công
  có hướng dẫn. **TC-190 nay Pass** (tải thêm 0,03 MB, đổi lựa chọn p95 93 ms, thử đồ p95 174 ms, fps trung vị 60).
- Script sửa (không nới kỳ vọng): TC-048 (đọc `data-game-state` không chờ khi phần tử được tạo lại sau "Chơi lại" — lỗi script, lượt 2
  chạy đúng), TC-017 (chờ 3 s thời gian thật cho âm thanh câu nghe; với đồng hồ trang dừng câu nghe đầu tiên, chưa tải trước, rơi vào
  AC-5.6 "đổi thành câu nghĩa" — môi trường / script). Thời gian: TC-009, TC-213 đạt khi chạy lại một lần.
- **Kết quả máy:** [testing/runs/2026-12-09-0035-replay/results.json](testing/runs/2026-12-09-0035-replay/results.json), ảnh
  `testing/runs/2026-12-09-0035-replay/screenshots/`, trace [trace.md](testing/runs/2026-12-09-0035-replay/trace.md) (report.md không
  tạo được trong phiên QA phụ).
- **Trace** (`node .sdd/scripts/sdd.mjs trace 017`, thoát 1): AC-1.1, AC-1.5 chưa có script (TC-001 / TC-006 Bị chặn — S13); script lỗi
  thời trích AC-7.9, AC-12.2 – 12.4, AC-12.7 … không còn trong spec.md (cần xóa script lỗi thời — quyết định của chủ module / người).

**Verdict:** FAIL — TC-219 Fail (hiệu năng, chưa đo lại); TC-001, TC-006, TC-124, TC-148 Bị chặn; trace còn khoảng trống.

### Lần chạy lại 2026-12-08-1730-rerun (ca đã sửa code sau QA 12:30)

- script Playwright đã lưu (không MCP), server hermetic riêng cổng 4230 (`LOG_LEVEL=info`), bản build sau các bản sửa (không build lại), commit 7e85a69 + thay đổi chưa commit. **TC-159 (NFR-9) Pass** — 9/9 thao tác có dòng log có cấu trúc (thời điểm, `userId`, `workspaceId`, kết quả); từ chối lưu giá (400) nay ghi `store.price.rejected` `result:'rejected'`; không họ tên / email.
- Tổng module: 195/201 E2E / API Pass, 2 Fail (TC-190, TC-219 — hiệu năng), 4 Bị chặn, 5 Thủ công. Báo cáo: [testing/runs/2026-12-08-1730-rerun/report.md](testing/runs/2026-12-08-1730-rerun/report.md).

### Lần chạy 2026-12-08-1230 (chạy lại có chọn lọc — 7 ca đã sửa)

- **Báo cáo:** [testing/runs/2026-12-08-1230/report.md](testing/runs/2026-12-08-1230/report.md) · `testing/runs/2026-12-08-1230/results.json`.
- **Cách chạy:** script Playwright đã lưu (không MCP), server hermetic riêng cổng 4217 với `LOG_LEVEL=info`, commit 7e85a69, bản build 2026-12-08 có sẵn.
- **Kết quả lần chạy lại:** 6/7 Pass — TC-186, TC-214, TC-218, TC-188, TC-157, TC-108 (script viết lại theo test case mới). **Fail — lỗi code: TC-159**
  (từ chối lưu giá do kiểm tra đầu vào — 400 `VALIDATION_ERROR` — không ghi `store.price.rejected`; dòng thành công không có trường kết quả).
- **Tổng module** (2026-12-05-1636 với các ca trên thay thế): E2E / API 201 → **194 Pass**, **3 Fail** (TC-159 lỗi code; TC-190, TC-219 hiệu năng theo
  harness 2026-12-05, không chạy lại), **4 Bị chặn** (TC-001, TC-006 chờ 012; TC-124 chờ 016; TC-148), 5 Thủ công (có hướng dẫn).
- **`node .sdd/scripts/sdd.mjs trace 017`** (2026-12-08):

```
- AC-1.1 has no test citing "017:AC-1.1"
- AC-1.5 has no test citing "017:AC-1.5"
- tests cite 017:AC-7.9, which is not in spec.md (TC-058, TC-059, TC-060)
- tests cite 017:AC-12.2 / 12.3 / 12.4, which is not in spec.md (TC-105, TC-106, TC-107)
- tests cite 017:AC-12.7 / 12.8 / 12.9, which is not in spec.md (TC-111 – TC-116)
```

**Verdict:** FAIL — TC-159 (lỗi code), TC-190, TC-219 (hiệu năng), 4 ca Bị chặn; `sdd trace` còn khoảng trống AC-1.1, AC-1.5 (chờ 012).
Trạng thái giữ `implementing` (T051 bị chặn).

### Lần chạy 2026-12-05-1636 (hồi quy toàn bộ, spec V26-99, 206 ca)

- **Báo cáo:** [testing/runs/2026-12-05-1636/report.md](testing/runs/2026-12-05-1636/report.md) · kết quả máy đọc: `testing/runs/2026-12-05-1636/results.json`.
- **Cách chạy:** script Playwright đã lưu (không MCP — 4 lần QA song song), server hermetic riêng cổng 4217, commit 7e85a69, bản build có sẵn; 60 ca
  "Chưa chạy" được viết / viết lại script, các ca khác phát lại (script cập nhật khi V26-96 đổi hành vi). Ca hiệu năng theo harness đánh giá từ
  `docs/perf/runs/2026-12-05-1443-mid` và `…-1451-low` (không chạy lại trên máy dùng chung).
- **Kết quả:** E2E / API 201 → **188 Pass**, **8 Fail**, **5 Bị chặn**; Thủ công 5 (có hướng dẫn).
  - Fail — lỗi code: TC-186, TC-214, TC-218 (tải trước phần 3D thêm 1 – 3 yêu cầu ngoài chuỗi thử lại 0,5 / 1,5 s; TC-218 "Quay lại" sau khi tự tải lại
    về S09 thay vì S26), TC-188 (`data-quality` chưa có khi gian hàng sẵn sàng), TC-157 (nút "Nữ" / "Áo" ở S24 thiếu 2 – 3/25 điểm vùng chạm 44 × 44).
  - Fail — hiệu năng theo harness: TC-190 (S24 mid 1 khung > 100 ms), TC-219 (S24 sẵn sàng 2,1 s mid / 5,2 s low; tác vụ dài S23 217 ms mid, S24 311 / 467 ms).
  - Fail — vấn đề test case: TC-108 (S26 không WebGL không có danh sách bàn phím để mở sảnh).
  - Bị chặn: TC-001, TC-006 (chờ 012), TC-124 (chờ 016), TC-159 (server hermetic LOG_LEVEL=warn — F4), TC-148 (độ trễ phím không có trong harness).
- **`node .sdd/scripts/sdd.mjs trace 017`** (2026-12-05): mọi AC đều có test trích dẫn, trừ hai khoảng trống và các trích dẫn từ script lỗi thời:

```
- AC-1.1 has no test citing "017:AC-1.1"
- AC-1.5 has no test citing "017:AC-1.5"
- tests cite 017:AC-7.9, which is not in spec.md (TC-058, TC-059, TC-060)
- tests cite 017:AC-12.2 / 12.3 / 12.4, which is not in spec.md (TC-105, TC-106, TC-107)
- tests cite 017:AC-12.7 / 12.8 / 12.9, which is not in spec.md (TC-111 – TC-116)
```

  (AC-1.1 / AC-1.5 chờ 012; TC-058 – 060, 105 – 107, 111 – 116 là script của TC đã bị V26-96 / V26-99 bỏ — giữ nguyên, không chạy.)

**Verdict:** FAIL — 5 ca lỗi code (TC-157, TC-186, TC-188, TC-214, TC-218), 2 ca hiệu năng (TC-190, TC-219), 1 test case cần sửa (TC-108), 5 ca Bị chặn;
`sdd trace` còn khoảng trống AC-1.1, AC-1.5. Trạng thái giữ `implementing` (T051 bị chặn).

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
