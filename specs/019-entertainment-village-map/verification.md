# Verification — 019 Giải trí — bản đồ thành phố 3D và sảnh chờ

## QA — Playwright MCP

### Lần chạy lại 2026-12-10-1925-rerun (TC-131 sau bản sửa `42e0eec0`)

- Commit `49fd3050`, bản build dựng lại (`node .sdd/scripts/sdd.mjs run build`), script `testing/e2e/TC-131.spec.ts` (2 test) chạy trực tiếp,
  server hermetic cổng 4312; bước 3 dùng `tests/perf/run.mjs --screens S26 --suite load,steady,back` (server riêng 4230). Spec `clarified`
  (chờ duyệt lại) — chạy theo yêu cầu, không đổi trạng thái.
- **Cách QA xác lập "trước V26-107":** số 357 ms (`docs/perf/runs/2026-12-09-0645-low`) đo khi máy rảnh hơn; trên máy dùng chung hôm nay chính
  bản trước V26-107 đo 470 – 585 ms. Nên mốc được đo **cùng phiên, xen kẽ**: bản build web của commit `13a31aac` (commit cuối trước V26-107) —
  `git archive 13a31aac apps/web packages/shared tsconfig*.json` vào `.qa-base-13a31aac/` trong repo, `vite build` của repo, `apps/web/dist`
  hoán đổi bằng bản sao (một Vite dev server đang chạy khóa thư mục đổi tên trong `apps/web`), luôn khôi phục và xóa thư mục tạm (đã kiểm:
  `apps/web/dist` trùng bản hiện tại, `docs/perf/runs/` không còn lượt tạm). Thứ tự: mid (hiện tại, trước), low ×3 (hiện tại, trước), desk1
  (hiện tại, trước); so trung vị với cùng dao động máy như trước (tác vụ ±100 ms, sẵn sàng ±10 %, FPS ±2, khung > 100 ms ±3, quay lại ±25 %).
  Script bước 3 được sửa theo cách này (tự dựng mốc); kỳ vọng của test case không đổi.

| Hồ sơ | Bản | Sẵn sàng (ms) | FPS TB / p5 | Khung > 100 ms | Tác vụ dài lớn nhất (ms) | Quay lại (ms) | Tam giác |
|-------|-----|---------------|-------------|----------------|--------------------------|---------------|----------|
| mid | hiện tại | 4425 | 58,5 / 59,5 | 3 | 264 | 245 | 501k |
| mid | trước V26-107 | 4216 | 58,7 / 59,5 | 3 | 270 | 247 | 402k |
| low (trung vị 3 lần) | hiện tại | 9711 | 52,1 / 30 | 5 | **446** (412 / 446 / 499) | 428 | 501k |
| low (trung vị 3 lần) | trước V26-107 | 9643 | 52,9 / 30 | 6 | **459** (459 / 429 / 575) | 470 | 374k |
| desk1 | hiện tại | 1844 | 59,9 / 59,9 | 0 | 205 | 191 | 426k |
| desk1 | trước V26-107 | 1751 | 59,9 / 59,5 | 0 | 195 | 174 | 387k |

  Thêm một lần đo bản trước V26-107 trên `low` trong phiên (lượt A/B đầu, dừng giữa chừng): 470 ms (`perf/base-2026-12-10-1920-low-*`).
- **Kết quả: TC-131 Pass** — bước 1: 0 / 126 000 điểm ảnh đổi ở cầu, núi, biển hồ khi giảm chuyển động; bước 2: cầu 11,4 %, núi 7,8 % điểm ảnh
  đổi trong 1 s (99 – 100 % là màu nước), biển hồ 39,3 % trong 2,8 s (99 % màu nước), hồ công viên 1,6 %; 0 yêu cầu ảnh / mô hình khi mở S26;
  bước 3: không mục nào xấu hơn bản trước V26-107 đo cùng phiên (tác vụ dài `low` 446 vs 459 ms). Ghi chú: trung vị 446 ms cũng nằm trong
  357 + 100 ms của mốc cũ; lần chậm nhất 499 ms thì không — mốc cùng phiên là phép so công bằng.
- Bằng chứng: [testing/runs/2026-12-10-1925-rerun/results.json](testing/runs/2026-12-10-1925-rerun/results.json),
  `testing/runs/2026-12-10-1925-rerun/perf/` (`cur-*` / `base-*` summary + results), `screenshots/` (8 ảnh). `npx tsc -p specs/tsconfig.json`: 0 lỗi.
- **Tổng module (132 ca):** 127/131 E2E / API Pass, 2 Fail (TC-055 NFR-1, TC-116 NFR-11 — hiệu năng, không chạy lại), 2 Bị chặn (TC-010,
  TC-115), 1 Thủ công (TC-056). **Trace:** `node .sdd/scripts/sdd.mjs trace 019` (thoát 0) → Gaps: None.

**Verdict:** FAIL — còn TC-055, TC-116 Fail (hiệu năng) và TC-010, TC-115 Bị chặn; TC-131 đã Pass. Trạng thái không đổi: `clarified` — chờ duyệt lại.

### Lần chạy 2026-12-10-1002 (REQ-19: TC-126 – TC-132, V26-107 – V26-115)

- Bản build `node .sdd/scripts/sdd.mjs run build` (10:00, thoát 0) từ `4be94646`, server hermetic `node tests/e2e/server.mjs` cổng 4173,
  HV 1280 × 720 và 390 × 844. Thăm dò như người dùng + xem ảnh bằng Playwright MCP (`/giai-tri?qa=1` — trình duyệt MCP không bật
  `navigator.webdriver`; MCP vẽ ≈ 1 khung/giây nên mọi số đo thời gian lấy từ lần chạy lại script trên Chromium GPU, ANGLE D3D11).
  Spec `clarified` — QA chạy theo yêu cầu, không đổi trạng thái.
- **Script mới:** `testing/e2e/TC-126.spec.ts` … `TC-132.spec.ts` + bước chung `testing/e2e/north.ts` (chiếu điểm mặt đất lên màn hình từ
  các điểm `[data-village]`, kéo bản đồ cho điểm vào giữa rồi bấm); mỗi ca chạy lại một lệnh `run test:modules -- 019 TC-1xx` và cho cùng
  kết quả. TC-128 bước 4 = chạy lại TC-069: Pass (trang trại 17,1 s, Chùa 13,7, Ga tàu 14,0, Sân bay 14,1 s).
- **Kết quả: 6/7 Pass, 1 Fail.**
  - TC-126 (AC-19.1) Pass — bản đồ [−96,1; 96,1] × [−90,6; 88,6] trọn ở mức nhỏ nhất (cả 2 cỡ cửa sổ), núi ở góc tây bắc (28 đỉnh,
    3 lớp, tuyết, sườn rừng, hồ + thác), không tên / không nổi bật, bấm núi → dừng ở chân núi; qua dải rừng ngăn chỉ trên đường làng.
  - TC-127 (AC-19.2) Pass — một con sông liền từ hồ trên núi tới biển hồ, rộng 3,4 – 3,96 m, không ở ngoại ô phía tây, không lần đọc nào
    trên nước. Ghi chú: `spots.river` nằm 1,5 m cạnh cầu đường làng nên điểm đi được gần nhất là mặt cầu (0,8; −72,6); bấm thêm giữa
    dòng xa cầu → dừng trên bờ (17; −78). Đề nghị người viết test case dời điểm này.
  - TC-128 (AC-19.3) Pass — cầu đá lan can trắng; 6 lần đi qua sông dùng đủ 4 cầu, không qua nước; "Trang trại bò sữa" 17,2 – 17,3 s.
  - TC-129 (AC-19.4) Pass — 16 nhà gỗ Tây Nguyên (8 / 8 bờ, 5 kiểu, 16/16 xiên) trên nền đá, 6 chòi, 22 cau, 6 khu ruộng / 68 thửa;
    danh sách 19 mục, menu không đổi; bấm nhà / ruộng không mở gì, dừng ngoài vật cản.
  - TC-130 (AC-19.5) Pass — cửa #1 – #19 trùng trước V26-107, zoom 0,5 ở spawn, `pxPerMetre` điện thoại 22,89 (trước 23,02), kéo tới
    đủ 4 mép, trang trại và ngoại ô phía tây nguyên vẹn.
  - TC-132 (AC-19.2) Pass — biển hồ 30,4 × 43,8 m, lệch 44 %, xanh ngọc, không bọt / đá, 6 bến cách nhau ≥ 8,2 m; bấm giữa hồ → dừng
    0,44 m ngoài mép nước; mọi điểm cỏ quanh hồ và đầu 6 bến tới được.
  - **TC-131 (AC-19.6, NFR-1/2/11) Fail ở bước 3.** Bước 1 (giảm chuyển động: 0 điểm ảnh đổi ở cầu, núi, hồ) và bước 2 (chỉ nước lấp
    lánh: cầu 11,4 % / núi 8,0 % điểm ảnh đổi, 98 – 99 % màu nước; 0 tệp ảnh / mô hình khi mở S26) đạt. Bước 3 — mong đợi ngân sách không
    xấu hơn trước V26-107 (trong dao động đo); thực tế S26 hồ sơ `low`: **tác vụ dài lớn nhất khi tải 552 / 542 / 571 / 595 ms** (4 lần)
    so với **357 ms** (`docs/perf/runs/2026-12-09-0645-low`; NFR-2 hồ sơ yếu 300 ms; sau bản sửa `2026-12-10-1647-low` 403 ms); số tam giác
    374k → 501k. Mid 411 / 328 / 324 ms (trước 312, trong ±100 ms), desk1 213 / 203 ms (trước 291); readyMs nhanh hơn ở cả 3 hồ sơ
    (mid 4,5 – 4,8 s / 5,7; low 9,7 – 10,2 s / 10,8; desk1 2,0 s / 3,1), FPS và quay lại S26 như cũ. Script đỏ ở
    "low longTaskMax 595 ms > 357 ms + 100".
- **Cần sửa (`/module 019`):** tác vụ dài ≈ 550 – 600 ms khi mở S26 trên hồ sơ `low` (CPU ×4) — hồ sơ CPU khi tải, phần dựng / tải lên
  GPU của núi, sông, bản làng, biển hồ (+127k tam giác); đưa về ≤ 357 ms (trong dao động) rồi chạy lại TC-131.
- **Kết quả máy:** [testing/runs/2026-12-10-1002/results.json](testing/runs/2026-12-10-1002/results.json) (số đo từng hồ sơ trong
  `measurements`), ảnh `testing/runs/2026-12-10-1002/screenshots/` (64), bộ đo `testing/runs/2026-12-10-1002/perf/*-summary.md`, lần chạy
  lại `testing/runs/2026-12-10-1002/replays/` (report.md của lần chạy không tạo được trong phiên QA phụ — nội dung ở mục này).
- **Tổng module (132 ca):** **126/131 E2E / API Pass**, 3 Fail (TC-055 NFR-1, TC-116 NFR-11, TC-131 bước 3 — hiệu năng), 2 Bị chặn
  (TC-010, TC-115 bước 5 – 6), 1 Thủ công (TC-056); 0 Chưa chạy.
- **Trace:** `node .sdd/scripts/sdd.mjs trace 019` (2026-12-10, thoát 0) → AC-19.1 – AC-19.6 dẫn tới TC-126 – TC-132, **Gaps: None**.

**Verdict:** FAIL — TC-131 bước 3 (tác vụ dài S26 hồ sơ `low`), TC-055, TC-116 Fail (hiệu năng); TC-010, TC-115 Bị chặn. Trạng thái
không đổi: `clarified` — chờ duyệt lại.

### Lần chạy lại 2026-12-09-0615-rerun (hồi quy biểu tượng / NFR-10 sau bản sửa biểu tượng "Chùa")

- Script Playwright đã lưu (không MCP), server hermetic riêng cổng 4267, bản build dùng chung 06:10 (không build lại), HEAD `b261f5fb` +
  thay đổi chưa commit. Lý do: biểu tượng "Chùa" của "Chỉ đường" nay vẽ bằng mặt phẳng cắt (cổng + nửa trước chánh điện, bề ngang cổng,
  nền màu trời) chỉ trong lúc vẽ biểu tượng đó.
- **Phạm vi (27 ca, 49 test):** TC-014 – TC-016, TC-060, TC-079 – TC-098 (TC-092 có giả lập CPU ×12 trong script), TC-103 – TC-105.
- **Kết quả: 27/27 Pass.** NFR-10 (TC-090, 360 × 640 … 1920 × 1080, DPR 1 / 2): mở menu p95 13,0 – 16,2 ms; đủ 20 biểu tượng sau
  678 – 1 355 ms (≤ 2 s; chậm nhất 1920 × 1080 @2 — 1 355 ms, 1280 × 720 @2 — 1 086 ms). TC-091 (AC-14.7): `iconSpan` mọi địa điểm 0,91,
  hai workspace cho cùng biểu tượng; so ảnh với 2026-12-09-0010 chỉ "Chùa" đổi (khối cắt trên nền trời, vẫn hướng nhìn chéo và màu của
  bản đồ), 19 biểu tượng còn lại không đổi. TC-092 (AC-14.8): 0 biểu tượng lúc mở menu, 8 ô chờ 44 × 44, không xê dịch.
- **Kết quả máy:** [testing/runs/2026-12-09-0615-rerun/results.json](testing/runs/2026-12-09-0615-rerun/results.json), ảnh
  `testing/runs/2026-12-09-0615-rerun/screenshots/`, [trace.md](testing/runs/2026-12-09-0615-rerun/trace.md) (report.md không tạo được
  trong phiên QA phụ).
- **Tổng module (116 ca):** **111/115 E2E / API Pass**, 2 Fail (TC-055 NFR-1, TC-116 NFR-11 — hiệu năng, kết quả 2026-12-08-2200), 2 Bị
  chặn (TC-010, TC-115 bước 5 – 6), 1 Thủ công (TC-056).
- **Trace:** `node .sdd/scripts/sdd.mjs trace 019` (2026-12-09, thoát 0) → **Gaps: None**.

**Verdict:** FAIL (không đổi) — TC-055, TC-116 Fail (hiệu năng); TC-010, TC-115 Bị chặn; bản sửa biểu tượng "Chùa" không gây hồi quy.

### Lần chạy lại 2026-12-09-0010-rerun (TC-031 + các ca "Chỉ đường" / biểu tượng / NFR-10 + TC-115)

- Script Playwright đã lưu (không MCP — lượt QA khác chạy song song ở 4262), server hermetic riêng cổng 4261, bản build dùng chung 23:57
  (không build lại), commit 7e85a69 + thay đổi chưa commit. Lý do: `SOON_MS` 3300; vẽ biểu tượng "Chỉ đường" được điều tiết (3 / khung,
  bắt đầu muộn hơn); móc QA có chế độ gọn (chỉ cho bộ đo hiệu năng).
- **Phạm vi (26 ca, 48 test):** TC-031, TC-060, TC-079 – TC-098, TC-103, TC-104, TC-105, TC-115.
- **Kết quả: 25/26 Pass**, 1 Bị chặn. TC-031 Pass (dòng "Sắp ra mắt" hiện 3 299 ms). TC-092 nay Pass (CPU ×12: 0 biểu tượng lúc menu mở,
  ô chờ 44 × 44 cùng cỡ, không xê dịch khi biểu tượng tới). TC-090 (NFR-10) Pass ở cả 6 kích thước × DPR 1 / 2. TC-115: bước 1 – 4 đạt
  (về từ S27 / S24 / S28 / S31 / S32 trong 107 – 210 ms, không màn tải; sau S01 dựng lại), bước 5 – 6 **Bị chặn** — Chromium headless
  không ẩn được trang (`visibilityState` vẫn "visible"), như đã biết.
- **Kết quả máy:** [testing/runs/2026-12-09-0010-rerun/results.json](testing/runs/2026-12-09-0010-rerun/results.json), ảnh
  `testing/runs/2026-12-09-0010-rerun/screenshots/`, trace [trace.md](testing/runs/2026-12-09-0010-rerun/trace.md) (report.md không tạo
  được trong phiên QA phụ).
- **Tổng module (116 ca):** **111/115 E2E / API Pass**, 2 Fail (TC-055 NFR-1, TC-116 NFR-11 — hiệu năng, kết quả 2026-12-08-2200), 2 Bị
  chặn (TC-010 S13 chưa xây, TC-115 bước 5 – 6 headless), 1 Thủ công (TC-056, có hướng dẫn).
- **Trace:** `node .sdd/scripts/sdd.mjs trace 019` (2026-12-09 00:3x, thoát 0) → **"## Gaps — None."**

**Verdict:** FAIL — TC-055, TC-116 Fail (hiệu năng); TC-010, TC-115 Bị chặn; trace không còn khoảng trống.

### Lần chạy 2026-12-08-2200 (V26-100 + hồi quy toàn bộ)

- Script Playwright đã lưu (không MCP — lượt QA 024 chạy song song), server hermetic riêng cổng 4252, bản build dùng chung 21:55 (không build lại), commit 7e85a69 + thay đổi chưa commit. Kết quả: [testing/runs/2026-12-08-2200/results.json](testing/runs/2026-12-08-2200/results.json), nhật ký: [replay.log](testing/runs/2026-12-08-2200/replay.log), ảnh: `testing/runs/2026-12-08-2200/screenshots/` (report.md không ghi được trong phiên QA phụ — nội dung tóm tắt ở đây).
- **V26-100: 8/8 Pass** — TC-060, TC-080, TC-093, TC-094, TC-095, TC-096, TC-098, TC-103. Khung tối `rgba(28, 32, 22, 0.7)` (0,97 ở các chế độ AC-16.3), viền 1 px `rgba(255, 255, 255, 0.08)`, bo 24 px, chữ trắng (18,24:1 trên nền đen, 6,18:1 trên nền trắng, ≥ 7,8:1 trên bản đồ), `padding-right` 0, biểu tượng sát mép trong viền phải (0 px) ở menu và menu con, đường phân cách thuộc dòng dưới, lề trong 2 px trên / trái không lọt xuống bản đồ, vòng tiêu điểm `rgb(196, 231, 143)`, dòng nhóm mở nền `rgba(8, 10, 6, 0.72)` + ‹ xanh lá; dòng nhóm ‹ · tên · biểu tượng; 4 nút tròn vẫn giọt nước không blur. Script viết lại: TC-080, TC-096, TC-098; cập nhật: TC-060, TC-093, TC-094, TC-095, TC-103 (không nới kỳ vọng).
- **Hồi quy 114 script (157 test):** 108/114 Pass lần đầu, 109/114 sau khi chạy lại TC-089 riêng (lần 1 thiếu mẫu dưới CPU ×25 khi máy bận — môi trường).
  - **Fail mới — TC-031 (AC-7.5, mã nguồn):** dòng "Trò chơi này sắp ra mắt. Hãy quay lại sau." hiện 2 999,4 ms / 2 998,9 ms (< 3 s). `VillagePage.tsx` `SOON_MS = 3000` khởi động trong `useEffect`, không chừa biên — gợi ý đếm từ khung đã vẽ hoặc 3 200 ms.
  - Đã biết: TC-055 (NFR-1, hiệu năng), TC-116 (NFR-11, không chạy bộ đo trên máy dùng chung), TC-010 (S13 chưa xây), TC-092 (không giữ được biểu tượng chưa sẵn sàng), TC-115 (bước 2 – 3 runner / store đạt; lần này kẹt ở S28 vì hộp "Cách chơi" của 021 hiện muộn sau lần kiểm một lần của script; bước 5 – 6 headless không ẩn trang được).
  - Quan sát (không phải lỗi theo AC): khung 70 % để lộ tên lơ lửng phía sau (vd. "Cửa hàng số may mắn" sau dòng "Sân bay"), chữ chồng làm dòng khó đọc hơn — để chủ sản phẩm xem.
- **Tổng module (116 ca):** **109/115 E2E / API Pass**, 3 Fail (TC-031, TC-055, TC-116), 3 Bị chặn (TC-010, TC-092, TC-115), 1 Thủ công (TC-056, có hướng dẫn).
- **Trace:** `node .sdd/scripts/sdd.mjs trace 019` (2026-12-08 23:5x) → bảng REQ → AC → task → script đủ, **"## Gaps — None."**

**Verdict:** FAIL — 3 ca Fail (TC-031 mã nguồn; TC-055 / TC-116 hiệu năng), 3 ca Bị chặn; trace không còn khoảng trống.

### Lần chạy lại 2026-12-08-1730-rerun (2 ca đã sửa)

- script Playwright đã lưu (không MCP), server hermetic riêng cổng 4230 (`LOG_LEVEL=info`), bản build sau các bản sửa (không build lại), commit 7e85a69 + thay đổi chưa commit. **TC-091 (AC-14.7) Pass** — biểu tượng "Ga tàu" có nhà ga với tháp đồng hồ + đầu mái sân ga, đường ray, chỗ chắn tàu (đoàn tàu chỉ một mẩu dưới mái — để chủ sản phẩm xem). **TC-019 (AC-5.2) Pass** — zoom 0 % sau khi lề rừng giảm còn 0,4 m: toàn bản đồ + dải rừng cả bốn phía ở 1280×720, 390×844, 360×640 (ảnh đính kèm).
- Ca V26-100 không chạy (spec chờ duyệt lại). Tổng module: 109/115 E2E / API Pass, 3 Fail (TC-055, TC-096, TC-116), 3 Bị chặn, 1 Thủ công. Báo cáo: [testing/runs/2026-12-08-1730-rerun/report.md](testing/runs/2026-12-08-1730-rerun/report.md).

- **Lần chạy:** 2026-12-08-1242 (chạy lại có chọn lọc 9 ca đã sửa) — [testing/runs/2026-12-08-1242/report.md](testing/runs/2026-12-08-1242/report.md) (Playwright trực tiếp, không qua MCP; 1 worker; server 4217; bản build 2026-12-08).
- **Lần chạy lại:** 8/9 Pass — TC-024, TC-071, TC-106, TC-060, TC-108, TC-099, TC-054, TC-019; **Fail mã nguồn: TC-091** (biểu tượng "Ga tàu" không cho thấy nhà ga / sân ga).
- **Kết quả tổng (116 ca, 2026-12-05-0935 với các ca trên thay thế):** **108/115 Pass (E2E/API)**, 4 Fail, 3 Bị chặn, 1 Thủ công (TC-056, có hướng dẫn), 0 chưa chạy.
  - Fail mã nguồn / hiệu năng: TC-091; TC-055 / TC-116 (ngân sách hiệu năng theo docs/perf/runs 2026-12-05 — không chạy bộ đo trên máy dùng chung).
  - Fail test case: TC-096 (không còn khe giữa hai dòng menu — vùng V26-100, chờ thay đổi spec).
  - Bị chặn: TC-010 (S13 chưa xây), TC-092 (không giữ được biểu tượng ở trạng thái chưa sẵn sàng), TC-115 bước 5 – 6 (Chromium headless không ẩn trang được).
- **Trace:** `node .sdd/scripts/sdd.mjs trace 019` (2026-12-08) → bảng REQ → AC → task → script đủ, **"## Gaps — None."**

**Verdict:** FAIL — 4 ca Fail (TC-091 mã nguồn, TC-055 / TC-116 hiệu năng, TC-096 test case), 3 ca Bị chặn; trace không còn khoảng trống.

### Lần chạy 2026-12-05-0935

- **Lần chạy:** 2026-12-05-0935 (hồi quy toàn bộ sau sửa NG 12-03, V26-96 / V26-97 / V26-99) — [testing/runs/2026-12-05-0935/report.md](testing/runs/2026-12-05-0935/report.md) (Playwright trực tiếp, không qua MCP — 4 lượt QA song song; 1 worker; server 4219; bản build dùng chung).
- **Kết quả (116 ca):** **100/115 Pass (E2E/API)**, 12 Fail, 3 Bị chặn, 1 Thủ công (TC-056, có hướng dẫn), 0 chưa chạy.
  - Fail mã nguồn: TC-024, TC-071 ("Lịch sử xu" dừng cả lần đi tới điểm vỉa hè — hồi quy AC-6.2), TC-106, TC-060 (màn hình lỗi 3D của S26 để tiêu điểm ở h1 "Giải trí"), TC-108 (tên ẩn dưới thanh trên vẫn chọn công trình), TC-091 (biểu tượng "Ga tàu"), TC-099 (trang tự tải lại không giữ "Đang tải Giải trí…" trong lúc khởi động), TC-019 (chụm hai ngón không đổi zoom trong script — chưa xác định), TC-055 / TC-116 (ngân sách hiệu năng theo docs/perf/runs 2026-12-05 — không chạy bộ đo trên máy dùng chung).
  - Fail test case: TC-054 (bước 4 quá ngắn để đọc ≥ 3 trạng thái đi), TC-096 (không còn khe giữa hai dòng menu).
  - Bị chặn: TC-010 (S13 chưa xây), TC-092 (không giữ được biểu tượng ở trạng thái chưa sẵn sàng), TC-115 bước 5 – 6 (Chromium headless không ẩn trang được; bước 1 – 4 đạt).
- **Trace:** `node .sdd/scripts/sdd.mjs trace 019` → bảng REQ → AC → task → script đủ, **"## Gaps — None."**

**Verdict:** FAIL — 12 ca Fail (10 mã nguồn / hiệu năng, 2 test case), 3 ca Bị chặn; trace không còn khoảng trống.
