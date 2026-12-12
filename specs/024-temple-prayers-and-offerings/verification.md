# Verification — 024 Chùa — cầu nguyện và cúng dường

## QA — Playwright MCP

### Lần chạy 2026-12-09-0612-rerun (TC-016 sau bản sửa biểu tượng "Chùa" bằng mặt phẳng cắt)

- **Mã thử:** HEAD `b261f5fb` + thay đổi chưa commit; `apps/*/dist` dựng sẵn 2026-12-09 06:10 (không dựng lại); máy chủ kín riêng cổng
  4267; script đã lưu chạy bằng `playwright.modules.config.ts` (1 worker, Chromium có WebGL, DPR 3), không dùng trình duyệt MCP; lô 1
  (phán định cũ của 0601 → đỏ như mong đợi), QA xem ảnh biểu tượng phóng to 4 lần rồi sửa phán định theo đúng ảnh, lô 2 (xanh — ảnh
  cùng nội dung với lô 1).
- **Kết quả:** **TC-016 Pass** (AC-3.1, NFR-9). 8 dòng cấp trên cùng đúng thứ tự, không thanh cuộn, mỗi dòng ≥ 44 px, "Chùa" không
  trong menu con nào. Biểu tượng "Chùa" nay là một khối cắt gọn trên nền màu trời: 1280 — chánh điện góc trên trái (mái trên, dải đỏ,
  mái dưới trên hàng cột đỏ / dải đấu củng), sân lát đá có đèn đá và lư hương, cổng ba gian góc dưới phải (≈ 1/3 bề rộng hình, 4 cột đỏ
  chân vàng, mái giữa cao + 2 mái bên viền vàng); 390 (hướng nhìn dọc của 019) — cổng góc trên phải, chánh điện góc dưới trái (mái trên,
  đầu hồi đỏ, tầng mái dưới). Không còn tường bao, khóm tre hay phía sau khuôn viên; chỉ một mép cỏ mỏng dọc mép nền bị cắt và một chấm
  xám xanh nhỏ (đèn đá / ngọn thông) cạnh chánh điện ở 390.
- **Toàn module:** **118 / 119** ca E2E / API Pass, 0 Fail, 1 Bị chặn (TC-079, T23 của 016), 5 Thủ công, 0 Chưa chạy.
- **Kết quả máy:** [testing/runs/2026-12-09-0612-rerun/results.json](testing/runs/2026-12-09-0612-rerun/results.json), ảnh
  `testing/runs/2026-12-09-0612-rerun/screenshots/` (kèm `TC-016-*-icon-x4.png`), [trace.md](testing/runs/2026-12-09-0612-rerun/trace.md);
  report.md không tạo được trong phiên QA phụ — nội dung trong báo cáo gửi phiên điều phối và trong progress.md.
- **Trace** (`node .sdd/scripts/sdd.mjs trace 024`, 2026-12-09, thoát 0): **Gaps: None**.

**Verdict:** chưa `verified` — mọi ca E2E / API đã chạy đều Pass, nhưng TC-079 Bị chặn và spec đang `clarified` (chờ duyệt lại V26-103);
không đổi trạng thái.

### Lần chạy 2026-12-09-0601-rerun (TC-016, TC-024, TC-025 sau bản sửa của implementer)

- **Mã thử:** HEAD `815914f` + thay đổi chưa commit; `apps/*/dist` dựng sẵn 2026-12-09 ~06:30 (không dựng lại); máy chủ kín riêng cổng
  4266; script đã lưu chạy bằng `playwright.modules.config.ts` (1 worker, Chromium có WebGL), không dùng trình duyệt MCP; lô 1 (3 ca,
  phán định cũ của TC-016), QA xem ảnh biểu tượng phóng to rồi sửa phán định theo đúng ảnh, lô 2 (TC-016 chạy lại — ảnh giống lô 1).
- **Kết quả:** **2 / 3 Pass** — TC-024 (AC-4.4), TC-025 (AC-4.5) Pass: `temple-live.ts` nay áp `player.seat` khi `join`, bảng dưới / dòng
  của trang đang mở đổi ngay khi 24 bot ngồi kín (4 nút, "Ngồi vào bồ đoàn" tắt; dòng "Các bồ đoàn đều đã có người ngồi…"), 0 "Ra sân
  chùa", 0 dòng mời "Vào chánh điện…". **TC-016 Fail** (lỗi app, đã tiến bộ): cổng nay là phần rõ (4 cột đỏ chân vàng, 3 mái), mái hai
  tầng chánh điện thấy phía sau, không còn phía sau khuôn viên; nhưng khung vẫn có khóm tre và tường bao — 1280: khóm tre chiếm góc trên
  phải (≈ 1/6 bề rộng × 1/3 bề cao), mảnh tre góc dưới trái, tường đỏ mép phải / mép dưới; 390: tường bao đỏ dọc mép trên tới cổng, mảnh
  tre góc trên trái / dưới phải, đoạn tường bên phải cổng. Kỳ vọng "không có tường bao, khóm tre" chưa đạt.
- **Toàn module:** **117 / 118** ca E2E / API Pass, 1 Fail (TC-016 — lỗi app), 1 Bị chặn (TC-079, T23 của 016), 5 Thủ công, 0 Chưa chạy.
- **Kết quả máy:** [testing/runs/2026-12-09-0601-rerun/results.json](testing/runs/2026-12-09-0601-rerun/results.json), ảnh
  `testing/runs/2026-12-09-0601-rerun/screenshots/` (kèm `TC-016-*-icon-x4.png` phóng 4 lần),
  [trace.md](testing/runs/2026-12-09-0601-rerun/trace.md); report.md không tạo được trong phiên QA phụ — nội dung trong báo cáo gửi phiên
  điều phối và trong progress.md.
- **Trace** (`node .sdd/scripts/sdd.mjs trace 024`, 2026-12-09, thoát 0): **Gaps: None**.

**Verdict:** FAIL — TC-016 (lỗi app: tre và tường bao trong biểu tượng "Chùa"); TC-079 Bị chặn; spec đang `clarified` (chờ duyệt lại
V26-103) — không đặt `verified`.

### Lần chạy 2026-12-09-0532-rerun (TC-016, TC-104 sau bản sửa; 5 ca phủ định của V26-103)

- **Mã thử:** HEAD `7e85a69` + thay đổi chưa commit; `apps/*/dist` dựng sẵn 2026-12-09 05:30 (không dựng lại); máy chủ kín riêng cổng
  4263; script đã lưu chạy bằng `playwright.modules.config.ts` (1 worker, Chromium có WebGL), không dùng trình duyệt MCP; lô 1 (TC-016,
  TC-104 replay), lô 2 (TC-022 – TC-025, TC-124 script mới), lô 3 – 4 (TC-024, TC-025 sau khi sửa script).
- **Kết quả:** **4 / 7 Pass** — TC-104 (bước 6 nay đạt: `data-quality` 3 → 2), TC-022 (AC-4.3), TC-023 (AC-4.4, AC-4.2), TC-124 (AC-4.8,
  AC-4.6) Pass; **TC-016 Fail** (lỗi app: biểu tượng "Chùa" vẫn khung cả khuôn viên — mái chánh điện, khóm tre, góc tường —, cổng nhỏ ở
  góc, gần như y hệt ảnh 2026-12-08-2359 dù đã có bản sửa cắt khung); **TC-024, TC-025 Fail** chỉ ở bước 3 "chờ bảng dưới đổi": bot dev
  ngồi sẵn chỉ phát `join`, `temple-live.ts` không đọc `player.seat`, trang đang mở không cập nhật bồ đoàn (móc dev / reducer `join`);
  mọi kỳ vọng phủ định của AC-4.4 / AC-4.5 đạt (0 "Ra sân chùa", 0 dòng mời "Vào chánh điện…", kể cả bàn phím và vùng thông báo), và sau
  khi mở lại S32 dòng / nút của AC-6.7 đúng.
- **Toàn module:** **115 / 118** ca E2E / API Pass, 3 Fail (TC-016 — lỗi app; TC-024, TC-025 — móc dev bot), 1 Bị chặn (TC-079, T23 của
  016), 5 Thủ công có hướng dẫn, 0 Chưa chạy.
- **Kết quả máy:** [testing/runs/2026-12-09-0532-rerun/results.json](testing/runs/2026-12-09-0532-rerun/results.json), ảnh
  `testing/runs/2026-12-09-0532-rerun/screenshots/`, [report.md](testing/runs/2026-12-09-0532-rerun/report.md),
  [trace.md](testing/runs/2026-12-09-0532-rerun/trace.md).
- **Trace** (`node .sdd/scripts/sdd.mjs trace 024`, 2026-12-09, thoát 0): **Gaps: None** — AC-4.3, AC-4.4, AC-4.5, AC-4.8 nay có script
  TC-022 – TC-025, TC-124.

**Verdict:** FAIL — TC-016 (lỗi app), TC-024 / TC-025 (móc dev bot không làm trang đang mở thấy bồ đoàn kín); TC-079 Bị chặn; spec đang
`clarified` (chờ duyệt lại V26-103) — không đặt `verified`.

### Lần chạy 2026-12-08-2359-rerun (chạy lại có chọn lọc sau bản sửa QA NG của 2026-12-08-1457)

- **Mã thử:** HEAD `7e85a69` + thay đổi chưa commit; `apps/*/dist` dựng sẵn 23:57 (không dựng lại); máy chủ kín riêng cổng 4261; replay
  script đã lưu (`playwright.modules.config.ts`, 1 worker, Chromium có WebGL), không dùng trình duyệt MCP; lô 1 (8 ca) + lô 2 (TC-008,
  TC-104, TC-119).
- **Kết quả lần chạy lại:** **6 / 8 Pass** — TC-008, TC-013, TC-033, TC-038, TC-078, TC-119 Pass (TC-119 chạy lại một lần: lô 1 549 ms
  > 500 ms là thời gian máy bận, lô 2 269 ms); **TC-016 Fail** (biểu tượng "Chùa" y như trước — cả khuôn viên, cổng nhỏ ở góc),
  **TC-104 Fail** (bước 6 `data-quality` vẫn 3 sau 15 s, trình duyệt 60 fps: 901 khung, 100 % < 20 ms).
- **Toàn module:** **111 / 114** ca E2E / API Pass, 2 Fail (TC-016, TC-104 — lỗi app), 1 Bị chặn (TC-079, T23 của 016), 5 Thủ công có
  hướng dẫn, 4 Bỏ.
- **Kết quả máy:** [testing/runs/2026-12-08-2359-rerun/results.json](testing/runs/2026-12-08-2359-rerun/results.json), ảnh
  `testing/runs/2026-12-08-2359-rerun/screenshots/`, trace [trace.md](testing/runs/2026-12-08-2359-rerun/trace.md) (report.md không
  tạo được trong phiên QA phụ — nội dung trong báo cáo gửi phiên điều phối và trong progress.md).
- **Trace** (`node .sdd/scripts/sdd.mjs trace 024`, 2026-12-09 00:1x, thoát 1): Gaps AC-4.3, AC-4.4, AC-4.5, AC-4.8 — AC đã bỏ (V26-101)
  vẫn nằm trong spec.md (như lần trước).

**Verdict:** FAIL — TC-016, TC-104 Fail (lỗi app); TC-079 Bị chặn; trace còn 4 khoảng trống của AC đã bỏ.

### Lần chạy 2026-12-08-1457 (toàn module, sau V26-99 / V26-101 / V26-102)

- **Mã thử:** HEAD `7e85a69` + thay đổi chưa commit của nhánh; bản dựng `apps/*/dist` có sẵn (không dựng lại — dùng chung với QA 019);
  máy chủ `tests/e2e/server.mjs` cổng 4251; Chromium GPU (`--use-angle=d3d11`), replay script đã lưu bằng
  `playwright.modules.config.ts` (1 worker, 5 lượt `batches/b1` … `b5`, lượt sau thắng theo TC); kiểm bằng Playwright MCP (`?qa=1`) khi
  cần. HV 390 × 844 hoặc khung của từng ca, GV 1280 × 800.
- **Script:** `helpers.ts` viết lại cho S32 mở thẳng trong chánh điện (`inHall`, camera orthographic); xóa TC-022 – TC-025 (AC bỏ);
  viết lại / viết mới TC-020, 021, 026, 073, 076, 078, 100, 101, 103, 104, 110, 112, 113, 117 – 121, 123; sửa cách đo (không nới kỳ
  vọng) — xem báo cáo.
- **Kết quả:** **108 / 114** ca E2E / API Pass, 5 Fail, 1 Bị chặn (TC-079); 5 ca Thủ công (TC-105 – TC-108, TC-122) có hướng dẫn;
  4 ca Bỏ (TC-022 – TC-025).
- **Báo cáo:** [testing/runs/2026-12-08-1457/report.md](testing/runs/2026-12-08-1457/report.md); dữ liệu máy:
  [results.json](testing/runs/2026-12-08-1457/results.json); trace: [trace.md](testing/runs/2026-12-08-1457/trace.md).
- **Trace** (`node .sdd/scripts/sdd.mjs trace 024`, thoát 1): 96 / 100 AC có script; Gaps: AC-4.3, AC-4.4, AC-4.5, AC-4.8 — các AC
  này **đã bỏ** (V26-101, "bỏ … giữ số") nhưng vẫn nằm trong spec.md nên `sdd trace` vẫn đòi trích dẫn. QA không viết test cho AC đã bỏ;
  cần product-analyst (cách ghi AC bỏ) hoặc công cụ `sdd trace` (bỏ qua AC có "(bỏ …)") xử lý.

### Lần chạy 2026-12-03-1105 (toàn module, sau V26-95)

- **Mã thử:** HEAD `7b065e7` + thay đổi chưa commit (V26-85, V26-89, V26-90 / V26-91), bản build có sẵn 2026-12-03 11:03; máy chủ
  `tests/e2e/server.mjs` cổng 4224; Chromium trên GPU, chạy script đã lưu trực tiếp bằng Playwright (1 worker, máy chịu tải 3 lượt QA
  song song). Script viết mới / viết lại: TC-011, TC-012, TC-016, TC-019, TC-024, TC-112 – TC-116; sửa TC-015, TC-018 theo menu 8 dòng.
- **Kết quả:** **96 / 112** ca tự động Pass, 15 Fail, 1 Bị chặn (TC-079); 4 ca Thủ công (TC-105 – TC-108) có hướng dẫn.
- **Báo cáo:** [testing/runs/2026-12-03-1105/report.md](testing/runs/2026-12-03-1105/report.md); dữ liệu máy:
  [results.json](testing/runs/2026-12-03-1105/results.json); trace: [trace.md](testing/runs/2026-12-03-1105/trace.md).
- **Trace** (`node .sdd/scripts/sdd.mjs trace 024`): mọi AC có script; Gaps: "AC-8.6 has no task", "AC-10.7 has no task" (tasks.md).

### Lần chạy 2026-12-01-0429 (toàn module)

- **Mã thử:** `e835f9d`, build ở git worktree tách rời tại HEAD; máy chủ `tests/e2e/server.mjs` cổng 4173; Chromium trên GPU; HV 390 × 844
  hoặc khung của từng ca, GV 1280 × 800. Chạy 3 phần nối tiếp (TC-001 – 035, 036 – 071, 072 – 111). Mỗi script chạy lại bằng
  `run test:modules -- 024 TC-###` cho cùng kết quả.
- **Kết quả:** **92 / 107** ca tự động Pass, 14 Fail, 1 Bị chặn; 4 ca Thủ công (TC-105 – TC-108) có hướng dẫn trong test-cases.md.
- **Báo cáo:** [testing/runs/2026-12-01-0429/report.md](testing/runs/2026-12-01-0429/report.md); dữ liệu máy: [results.json](testing/runs/2026-12-01-0429/results.json).
- **Trace** (`node .sdd/scripts/sdd.mjs trace 024`, đầy đủ: [trace.md](testing/runs/2026-12-01-0429/trace.md)): mọi AC đều có script.

## Gaps

- AC-4.3 has no test citing "024:AC-4.3"
- AC-4.4 has no test citing "024:AC-4.4"
- AC-4.5 has no test citing "024:AC-4.5"
- AC-4.8 has no test citing "024:AC-4.8"

(AC đã bỏ theo V26-101 nhưng còn trong spec.md — phía spec / công cụ trace; các gap "AC-8.6 / AC-10.7 has no task" của lần trước đã hết.)

**Verdict:** FAIL

Còn lỗi (lần chạy 2026-12-08-1457):
- TC-008 (AC-2.1, NFR-11): đầu đao hai tầng mái chánh điện trên S26 không vểnh (mọi đặc điểm khác đạt, mặt tiền thấy ở 1280).
- TC-013 (AC-2.5): sau "Quay lại" từ S32 (mở bằng chạm công trình), S26 ở 50 %, nhân vật đúng ở cửa nhưng không ở giữa phần bản đồ (lệch 136 px ngang ở 390 × 844).
- TC-016 (AC-3.1, NFR-9): biểu tượng "Chùa" trong "Chỉ đường" gồm cả tường bao, khóm tre; cổng bài lâu chỉ là mảng nhỏ ở góc.
- TC-078 (AC-11.6): thẻ cũ chọn "Dùng ở đây" giữ nhân vật của mình ở chỗ cũ thay vì bắt đầu ngay trong cửa chánh điện (HV khác thấy ở cửa).
- TC-104 (AC-15.7): `data-quality` không nâng lại sau 15 s mượt khi chỉ có chuyển động trang trí; lạy trên bồ đoàn móc QA báo "kneel", test case đòi "pray".
- TC-079 (AC-12.1): Bị chặn, vì T23 (016) chưa có.
- Trace: 4 gap của AC đã bỏ (xem trên).
