# Verification — 020 Thành phố trực tuyến

## QA — Playwright MCP

### Lần chạy lại 2026-12-10-2005-rerun (TC-123, TC-124 sau bản sửa `f854ea7b`)

- **Cách chạy:** commit `f854ea7b`, bản build production 19:58 (mới hơn mọi nguồn — không build lại); server hermetic riêng `LOG_LEVEL=info PORT=4321 node tests/e2e/server.mjs`; script Playwright đã lưu, mỗi ca một lệnh `SAT_QA_PORT=4321 node .sdd/scripts/sdd.mjs run test:modules -- 020 TC-…` (2 – 3 HV, mỗi HV một context — không chạy trong một trình duyệt MCP), Chromium có WebGL. Spec `clarified` (chờ duyệt lại V26-106) — chạy theo yêu cầu, không đổi trạng thái. Kết quả máy: [testing/runs/2026-12-10-2005-rerun/results.json](testing/runs/2026-12-10-2005-rerun/results.json); ảnh `testing/runs/2026-12-10-2005-rerun/screenshots/`.
- **Kết quả: 2/2 Pass.**

| TC | AC | Kết quả | Bằng chứng / ghi chú |
|----|----|---------|----------------------|
| TC-123 | AC-16.6 | Pass | `TC-123-{1,4,5,6}.png` — bước 5 (lỗi cũ) đạt: hộp "Hồ sơ" của B mở, A chạm thân C (C ở (709, 387), B ở (640, 388) trên màn hình A, ngoài khung hộp) → hộp của C thay hộp B: `[data-city].profile` = {C, ok}, đúng 1 hộp thoại, tên đọc được = Họ tên C. Bước 1 – 4, 6 vẫn đạt (Hủy giữ hộp; "Đã chặn {B}." + hộp đóng; "Bỏ chặn" → "Đã bỏ chặn {B}.", hộp giữ "Chặn" + "Trò chuyện"; Đóng / Esc / chạm ngoài trả focus, chạm ngoài không đổi `goal`; B "Quay lại" → hộp đóng sau 51 ms + "{B} đã rời thành phố.") |
| TC-124 | AC-16.7 | Pass | `TC-124-{hd-1,hd-2-box,hd-4,phone-1,phone-4}.png` — bước 4 (lỗi cũ) đạt: giảm chuyển động + `prefers-contrast: more` → nền `rgba(28, 32, 22, 0.97)` ở 1280 × 720 và 390 × 844, cùng bố cục. Lần 1: `rgba(28, 32, 22, 0.7)`, không `backdrop-filter`, bo 24 px, chữ trắng, vòng focus xanh `rgb(196, 231, 143)`; 1280: cách mép phải 68 px ngay dưới thanh trên; 390: tấm đáy rộng hết, bo hai góc trên, sát mép dưới; nút ≥ 44 px; bàn phím: `dialog`, `aria-modal`, bẫy focus, Esc trả focus về "Hồ sơ" của dòng B, dòng ở xa có "Đi tới"; axe AA 0 vi phạm. Hai replay liên tiếp Pass |

- **Script sửa (thời gian, kỳ vọng không nới):** TC-124 — trước khi đo khung hộp, script chờ các hoạt ảnh vào của bộ UI (`overlay-rise` / `overlay-sheet` của hộp, mờ dần của lớp phủ; bỏ hoạt ảnh lặp vô hạn) kết thúc. Lý do: một replay của lượt sửa đo "phone run 1: on the bottom edge" = 3,16 px khi tấm đáy còn trượt vào; AC-16.7 nói về vị trí của hộp đã mở, mọi ngưỡng giữ nguyên (mép dưới ≤ 1 px, alpha 0,65 – 0,75 / ≥ 0,95). TC-123 không đổi.
- **Toàn module:** 120/121 E2E / API Pass, 0 Fail, 1 Bị chặn (TC-114 bước 5 — thiết bị thật), 5 Thủ công (có hướng dẫn), 0 Chưa chạy.
- **`node .sdd/scripts/sdd.mjs trace 020`:** thoát 0, 114 AC ✅, Gaps: None — [trace.md](testing/runs/2026-12-10-2005-rerun/trace.md).

**Verdict:** chưa `verified` — TC-114 Bị chặn; spec chờ duyệt lại (V26-106). Không đổi trạng thái (`clarified`).

### Lượt chạy 2026-12-10-1900 (V26-106 "Hồ sơ", TC-118 … TC-126)

- **Cách chạy:** commit `49fd3050`, bản build dựng lại đầu lượt (`node .sdd/scripts/sdd.mjs run build` → "✓ built in 2.16s"); server hermetic riêng `PORT=4311 LOG_LEVEL=info node tests/e2e/server.mjs` (log đọc qua `QA_SERVER_LOG` cho TC-125); 9 script Playwright mới `testing/e2e/TC-118.spec.ts` … `TC-126.spec.ts` (+ `testing/e2e/profile-helpers.ts`), một lô, 1 worker, Chromium có GPU. Các ca cần 2 – 4 HV cùng lúc, mỗi HV một context trình duyệt riêng, nên chạy bằng script (không trong một trình duyệt MCP). Mỗi script tự tạo workspace mới — không phụ thuộc thứ tự. Chạy lại TC-123 qua `node .sdd/scripts/sdd.mjs run test:modules -- 020 TC-123` ([2026-12-10-1919-replay](testing/runs/2026-12-10-1919-replay/report.md)): cùng lỗi, cùng bước. Spec `clarified` (chờ duyệt lại V26-106) — chạy theo yêu cầu, không đổi trạng thái. Kết quả máy (bước, lỗi, log): [testing/runs/2026-12-10-1900/results.json](testing/runs/2026-12-10-1900/results.json); ảnh `testing/runs/2026-12-10-1900/screenshots/`.
- **Kết quả: 7/9 Pass, 2 Fail.**

| TC | AC | Kết quả | Bằng chứng / ghi chú |
|----|----|---------|----------------------|
| TC-118 | AC-16.1 | Pass | `TC-118-{hd,phone}-{body,name}.png` — chạm thân / tên lơ lửng của B ở gần → đúng một hộp "Hồ sơ" (`profile` = {B, ok} sau 6 – 189 ms), không thẻ người chơi, không "Đi tới"; `goal` của A không đổi — 1280 × 720 và 390 × 844 |
| TC-119 | AC-16.2 | Pass | `TC-119-*.png` — B ở Chòi nghỉ mát: thẻ AC-3.1 ("Đi tới", "Chặn", "Đóng"; không ảnh bìa / "Hồ sơ"; `profile` = null), A không đổi đích; sau "Đi tới" tên lơ lửng mở "Hồ sơ" |
| TC-120 | AC-16.3 | Pass | `TC-120-{B,C}.png` — ảnh của B tải được (`/api/profile-photos/…` 200, không chung lớp), "Đang học: {3 lớp bắt đầu gần nhất} +1 lớp", không lớp Sắp bắt đầu / Đã kết thúc / đã rời; C: ảnh mặc định, "Chưa có lớp đang học"; không canvas |
| TC-121 | AC-16.4 | Pass | 200 đúng 5 khóa `avatarUrl, classLine, coverUrl, id, name`; không email / SĐT / ghi chú / xu / mã nhân vật trong trả lời, chữ hay cây trợ năng của hộp; không liên kết |
| TC-122 | AC-16.5 | Pass | `TC-122-*.png` — mời từ hộp (hộp đóng, "Đang chờ … đồng ý…", hết hạn sau 31 s), đang trò chuyện → mở thẻ "Trò chuyện với {B}" không mời lại; bận → "Đang bận" không nút; A bận → nút tắt |
| TC-123 | AC-16.6 | **Fail** | bước 5 — xem dưới; bước 1 – 4, 6 đạt (Chặn / Hủy, "Đã chặn …", "Bỏ chặn", "Đã bỏ chặn …", Đóng / Esc trả focus về tên lơ lửng, chạm ngoài không đổi `goal`, B rời → hộp đóng sau 50 ms + "{B} đã rời thành phố.") |
| TC-124 | AC-16.7 | **Fail** | bước 4 — xem dưới; bước 1 – 3 đạt (nền `rgba(28, 32, 22, 0.7)`, không `backdrop-filter`, bo 24 px, chữ trắng, vòng focus xanh `rgb(196, 231, 143)`, 1280: cách mép phải 68 px ngay dưới thanh trên, 390: tấm đáy rộng hết, bo 24/24/0/0, nút ≥ 44 px; bàn phím qua "Hồ sơ" của dòng B: `dialog`, `aria-modal`, bẫy focus, Esc trả focus; dòng ở xa có "Đi tới"; axe AA 0 vi phạm) |
| TC-125 | AC-16.8 | Pass | (a) 200; (b) – (f) cùng một 404 `NOT_FOUND` (giống hệt nhau); (g) 401; ảnh 200 khi cả hai ở thành phố, 404 sau khi B rời; 8 dòng `city.profile.view` chỉ id |
| TC-126 | AC-16.9 | Pass | `TC-126-*.png` — 500: hộp giữ Họ tên, "Hồ sơ", "Ở gần", "Không tải được hồ sơ." + "Thử lại" (69 × 44 px), ảnh mặc định, không "Chưa có lớp đang học"; Chặn / Trò chuyện / Đóng dùng được; "Thử lại" → "Đang tải hồ sơ…" → dòng lớp + ảnh thật |

- **Fail TC-123 (AC-16.6) bước 5 — lỗi mã hoặc spec cần làm rõ.** A, B, C gần nhau (C bước sang ~1 m: B ở (640, 388), C ở (709, 387) trên màn hình A, ngoài khung hộp x 812 – 1212). Hộp "Hồ sơ" của B mở, A chạm thân C. *Mong đợi:* chỉ một hộp — hộp của C thay hộp B. *Thực tế:* hộp B đóng, không hộp nào mở (`[data-city].profile` = null, 0 dialog sau 2,6 s); phải chạm C lần nữa. Ảnh `screenshots/TC-123-5.png`. *Nguyên nhân có thể:* hộp là `Dialog` modal — lần chạm ngoài khung rơi vào lớp phủ và chỉ đóng hộp (vế "chạm ra ngoài hộp chỉ đóng hộp, không đặt đích" của AC-16.6), không tới canvas nên `CityLayer` (`openProfile` theo `sx, sy`) không nhận. Hai vế của AC-16.6 gặp nhau ở thao tác này: sửa mã (chạm ngoài hộp trúng một HV ở gần khác → mở hộp của HV đó) hoặc product-analyst / chủ dự án làm rõ AC-16.6 + TC-123.
- **Fail TC-124 (AC-16.7) bước 4 — lỗi mã.** Context `reducedMotion: 'reduce'` + CDP `prefers-contrast: more` (chẩn đoán thêm: `prefers-reduced-transparency: reduce` cho cùng kết quả; `matchMedia` của trang = true). *Mong đợi:* nền hộp đục (alpha ≥ 0,95), cùng bố cục. *Thực tế:* `rgba(28, 32, 22, 0.7)` ở 1280 × 720 và 390 × 844 (bố cục đúng như lần 1). Hộp "Người chơi online" (`.city-players`) cũng vẫn 0,7 (AC-12.3 — TC-086 không kiểm hộp thoại). Ảnh `screenshots/TC-124-{hd,phone}-4.png`. *Nguyên nhân có thể:* `apps/web/src/features/city/city.css` — khối `@media (prefers-reduced-transparency: reduce), (prefers-contrast: more), (forced-colors: active)` (~dòng 780) đặt `var(--chat-panel-solid)` (`#1c2016f7`) cho `body:has(.city-layer) .overlay__panel:is(.city-card, .city-players, .city-invite)`, nhưng quy tắc thường cùng bộ chọn ở ~dòng 800 (`var(--chat-panel)`, `#1c2016b3`) đứng sau nên thắng.
- **Ghi chú:** TC-125 — thông điệp 404 thật là "Không tìm thấy nội dung bạn yêu cầu." (thông điệp chung ADR-0006); test case ghi "Không tìm thấy nội dung" (tên A05) — script kiểm tiền tố và sự giống hệt giữa mọi trường hợp. GV bị `@Roles('HV')` chặn trước service nên không có dòng log (vẫn cùng 404). TC-120 / TC-123: ba nhân vật ở điểm xuất phát che thân nhau — script tách C (vào sau / bước sang ~1 m). TC-121: "điểm xếp hạng" = B là thành viên một lớp Đang học (không tạo bài nộp). Quan sát ngoài kỳ vọng: tiêu đề Họ tên của hộp dùng phông có chân (serif) — nhờ thiết kế xác nhận. Không có `pageerror` ở 9 script. `npx tsc -p specs/tsconfig.json`: 0 lỗi trong `specs/020-online-city-chat/` (0 lỗi toàn bộ).
- **Toàn module:** 118/121 E2E / API Pass, 2 Fail (TC-123, TC-124), 1 Bị chặn (TC-114), 5 Thủ công (có hướng dẫn), 0 Chưa chạy.
- **`node .sdd/scripts/sdd.mjs trace 020`:** thoát 0, 114 AC ✅ (AC-16.1 – AC-16.9 nối tới TC-118 … TC-126), Gaps: None — [trace.md](testing/runs/2026-12-10-1900/trace.md).

**Verdict:** FAIL — TC-123 (AC-16.6 bước 5), TC-124 (AC-16.7 bước 4) Fail; TC-114 Bị chặn; spec chờ duyệt lại (V26-106). Không đổi trạng thái (`clarified`).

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
