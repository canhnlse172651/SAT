# Verification — 022 Giao tiếp hằng ngày theo chủ đề

## QA — Playwright MCP

### Lần chạy 2026-12-09-0547-api (TC-059, TC-085 thành script trong testing/e2e — khoảng trống trace AC-11.4, AC-11.8)

- Script Playwright **không trình duyệt** (`playwright.modules.config.ts`, máy chủ hermetic cổng 4263 chỉ để cấu hình chạy được), nhập nội dung dựng sẵn và bộ kiểm tra từ `packages/shared/src/conversation` (`checkScript`, `checkStory`, `RESTAURANT_STORY_SCRIPT`, `STORY_STAGES`).
- **TC-059** (AC-11.4, NFR-4) Pass: 21 tình huống chủ đề 2 – 8 + 9 câu chuyện theo định nghĩa của chúng — 0 vấn đề tự động. **TC-085** (AC-11.8) Pass: 5 chặng đúng bảng §7; câu 11 / 10 / 8 / 8 / 5, lượt 5 / 6 / 4 / 4 / 2, từ mới 10 / 10 / 7 / 6 / 1; đoạn nối 1 / 1 / 0 / 1 câu, 0 lượt; tổng 21 lượt, 34 từ mới; mọi câu / phương án đủ chữ Hán, pinyin, nghĩa.
- Kết quả máy: [testing/runs/2026-12-09-0547-api/results.json](testing/runs/2026-12-09-0547-api/results.json), [trace.md](testing/runs/2026-12-09-0547-api/trace.md).
- **`node .sdd/scripts/sdd.mjs trace 022`** (2026-12-09, thoát 0): **Gaps None** (AC-11.4 → TC-059.spec.ts, AC-11.8 → TC-085.spec.ts).
- Toàn module không đổi: 231 / 235 E2E / API Pass, 4 Fail hiệu năng (TC-141, TC-242, TC-244, TC-245), 10 Thủ công.

**Verdict:** FAIL — còn 4 Fail hiệu năng; trace không còn khoảng trống.

### Lần chạy lại toàn bộ 2026-12-08-1659-replay (hồi quy)

- Script Playwright đã lưu (không MCP), server hermetic riêng cổng 4262 (`LOG_LEVEL=info`), bản build sẵn có, commit 7e85a69 + thay đổi chưa commit (mã bản đồ S26 dùng chung đổi; S31 chỉ thêm tải trước). Lô 1: 212 script / 233 test, 3,0 giờ, 232 pass, 1 fail (TC-125); thử lại một lần (fail cùng chỗ); TC-125 sửa script rồi pass.
- **API (Vitest):** `… run test -- --project shared src/conversation` → `Test Files 5 passed (5)` · `Tests 89 passed (89)` (TC-059, TC-077, TC-085, TC-185); `… --project shared src/city.test.ts` → `Test Files 1 passed (1)` · `Tests 59 passed (59)` (TC-160, TC-232, TC-233).
- **Kết quả:** **231/235 E2E / API Pass**, 4 Fail, 0 Bị chặn, 10 Thủ công (có hướng dẫn). Không có hồi quy. Báo cáo: [testing/runs/2026-12-08-1659-replay/report.md](testing/runs/2026-12-08-1659-replay/report.md).
- **Fail — perf (đã biết, không chạy lại harness):** TC-141 (bước 2: S31 sẵn sàng 4,4 s mid / 9,5 s low; phần script bước 1, 3 đạt), TC-242 (heap +4,6 MB mid), TC-244 (S31 mid 1 khung > 100 ms, tác vụ dài 208 ms), TC-245 (S26 sẵn sàng 4,3 s mid / 9,1 s low); hồ sơ desktop chưa đo.
- **Script sửa (kỳ vọng giữ nguyên):** TC-125 — tiêu điểm về nút "Lịch sử hội thoại" đến sau `setTimeout(0)` của app (đo: ngay lúc đóng = BODY, 100 ms sau = nút); script nay `expect.poll` ≤ 1 s.
- **`node .sdd/scripts/sdd.mjs trace 022`:** 174 AC, 172 ✅; Gaps — AC-11.4, AC-11.8 không có test trích "022:AC-11.4" / "022:AC-11.8" (đã biết; được kiểm bằng Vitest `packages/shared/src/conversation` qua TC-059 / TC-085 — Pass, nhưng các test đó không trích mã AC).

**Verdict:** FAIL — 4 Fail hiệu năng (TC-141, TC-242, TC-244, TC-245), trace còn 2 gap (AC-11.4, AC-11.8).

### Lần chạy lại 2026-12-08-1730-rerun (6 ca có code / test case sửa)

- Script Playwright đã lưu (không MCP), server hermetic riêng cổng 4230, bản build sau các bản sửa (không build lại), commit 7e85a69 + thay đổi chưa commit. **5/6 Pass:** TC-098, TC-128, TC-239, TC-236, TC-151. **Fail — code (hook QA): TC-171** — `qa().featureBoxes.conv2` (Khách sạn) chỉ có `revolvingDoor`, không đo được ≥ 2 đặc điểm; đường ray 41 px và conv1 / 5 / 6 / 7 nay đạt.
- TC-098: điểm chân của đầu bếp không ra khỏi vùng cảnh ở mọi cửa sổ ≤ 360×560 (vùng cảnh có chiều cao tối thiểu); "ngoài vùng cảnh" đọc là không nằm trọn trong vùng cảnh (đầu −5 px ở 360×640, như quy tắc hiện mũi tên của ứng dụng) — xem báo cáo nếu muốn định nghĩa khác.
- Vitest `packages/shared/src/city.test.ts` → `Tests 59 passed (59)` (TC-233, bước 3 của TC-151).
- Tổng module: 230/235 E2E / API Pass, 5 Fail (TC-171; hiệu năng TC-141, TC-242, TC-244, TC-245), 10 Thủ công. Báo cáo: [testing/runs/2026-12-08-1730-rerun/report.md](testing/runs/2026-12-08-1730-rerun/report.md).

### Lần chạy 2026-12-08-1228 — đủ 245 ca

- **Cách chạy:** script Playwright đã lưu (không MCP, theo yêu cầu lượt này), máy chủ hermetic riêng `PORT=4222 node tests/e2e/server.mjs`, 1 worker, Chromium; mã = commit 7e85a69 + thay đổi chưa commit trong cây làm việc (gồm mã V26-100 – V26-102 chưa có thay đổi spec); không chạy `sdd run build`. Ca hiệu năng đánh giá từ `docs/perf/runs/2026-12-05-1443-mid` và `docs/perf/runs/2026-12-05-1451-low` (không chạy lại perf). `npx tsc -p specs/tsconfig.json`: 0 lỗi trong 022. Báo cáo: [testing/runs/2026-12-08-1228/report.md](testing/runs/2026-12-08-1228/report.md), kết quả `results.json`, ảnh `screenshots/`.
- **API (Vitest):** `packages/shared/src/conversation` → `Test Files 5 passed (5)` · `Tests 89 passed (89)` (TC-059, TC-077, TC-085, TC-185); `packages/shared/src/city.test.ts` → `Test Files 1 passed (1)` · `Tests 59 passed (59)` (TC-160, TC-232, TC-233). Nhật ký: `testing/runs/2026-12-08-1228/vitest/`.
- **Kết quả:** **225 / 235 E2E/API Pass**, 9 Fail, 1 Bị chặn, 10 Thủ công (có hướng dẫn), 0 chưa chạy. Các Fail / Bị chặn của lượt 2026-12-03-1221 nay Pass: TC-003, TC-012, TC-028, TC-064, TC-074, TC-082, TC-095, TC-099, TC-138, TC-143, TC-144, TC-147, TC-150, TC-158, TC-167, TC-173, TC-230, TC-231.
- **Fail — mã:** TC-171 (360×640, zoom 0 %: đường ray "Ga tàu" chỉ 39 px < 40; hook `featureBoxes` không có kích thước từng chi tiết của conv1 / conv5 / conv6 / conv7 nên phần đó không đo được).
- **Fail — test case:** TC-098 (ở 390×844 đầu bếp luôn nằm trong vùng cảnh, không tạo được tiền điều kiện "nhân vật ngoài vùng nhìn"), TC-128 và TC-239 (chặng 1 Nhà hàng bắt đầu không có đoạn đi bộ nên không đo / tăng tốc được lần đi; đã thử ở Khách sạn ×20 thì đúng), TC-236 (bước 4 chỉ dời đồng hồ máy chủ, còn trình duyệt gửi lại chặng chưa xác nhận theo ngày của thiết bị — cần dời cả đồng hồ thiết bị). Chuyển cho product-analyst / người viết test case.
- **Fail — perf (khoảng cách đã biết, spec §12):** TC-141 (S31 sẵn sàng 4,4 s mid / 9,5 s low), TC-242 (heap tăng 4,6 MB > 2 MB mid), TC-244, TC-245; hồ sơ desktop chưa đo.
- **Bị chặn — mã:** TC-151 (S26 không có hook QA `houses` để so kiểu nhà / mặt bằng).
- **V26-100 – V26-102:** không ca nào hỏng vì các thay đổi chưa có spec này.
- **`node .sdd/scripts/sdd.mjs trace 022`** (2026-12-08): 174 AC, 172 ✅; Gaps — AC-11.4 has no test citing "022:AC-11.4"; AC-11.8 has no test citing "022:AC-11.8" (cả hai có kiểm tra tự động trong `packages/shared/src/conversation/*.test.ts`, TC-059 / TC-085 — Pass; không có script E2E nào trích dẫn token).

**Verdict:** FAIL — 9 Fail (TC-098, TC-128, TC-141, TC-171, TC-236, TC-239, TC-242, TC-244, TC-245), 1 Bị chặn (TC-151), trace còn 2 gap.

### Lần chạy 2026-12-03-1221 — hoàn tất (phần 2, 2026-12-04)

- **Phần 2:** lượt QA thứ hai chạy 70 ca còn lại (TC-100, TC-124 – TC-191 trừ Thủ công, TC-229 – TC-234) cùng cách (script đã lưu, server hermetic cổng 4222, bản build có sẵn, 1 worker, batch `c1` – `c8`, `api2`): 56 Pass, 7 Fail, 7 Bị chặn. API: `node .sdd/scripts/sdd.mjs run test -- packages/shared/src/city.test.ts` → `Tests 48 passed (48)` (TC-160, TC-232, TC-233); `… run test -- packages/shared/src/conversation` → `Test Files 5 passed (5)` · `Tests 89 passed (89)` (TC-185). Báo cáo: [testing/runs/2026-12-03-1221/report.md](testing/runs/2026-12-03-1221/report.md).
- **Cả lượt:** 202 / 225 Pass, 15 Fail, 8 Bị chặn, 9 Thủ công (có hướng dẫn), 0 chưa chạy.
- **Fail mới:** TC-138 (404 của GV "Resource not found" — như TC-064), TC-141 (tải thêm 878 KB > 800 KB, phần lớn là font chữ Hán), TC-143 (360×640: bảng dưới cuộn ở 3/21 lượt), TC-144 (rời trang đúng lúc đang lưu → mất chặng), TC-167 (640×360: nhóm "Giao tiếp" cao 72 % > 70 %), TC-173 (storyOpen gửi 2 lần khi mở bằng mục danh sách / chạm "Ga tàu"), TC-231 (đèn cách chậu tre 3,05 m — cần xác minh có phải đèn ngã tư). **Bị chặn mới:** TC-147, TC-150, TC-158, TC-230 (giới hạn script: kéo bản đồ ngoại ô / chạm tên lơ lửng ở xa — phần chạy được đạt), TC-151 và TC-171 (`[data-village]` không có `houses` / kích thước từng đặc điểm), TC-168 (bước 1 cần bản build trước V26-57; bước 2 – 3 đạt).
- **`node .sdd/scripts/sdd.mjs trace 022`** (2026-12-04): Gaps — AC-2.9 has no task; AC-2.10 has no task; AC-11.4 has no test citing "022:AC-11.4"; AC-11.8 has no test citing "022:AC-11.8"; AC-22.7 has no task. (AC-11.4 / AC-11.8 có kiểm tra tự động trong `packages/shared/src/conversation/*.test.ts`; 3 AC thiếu task thuộc tasks.md, ngoài quyền của QA.)

**Verdict:** FAIL — 15 Fail (TC-003, TC-012, TC-028, TC-064, TC-074, TC-082, TC-095, TC-099, TC-138, TC-141, TC-143, TC-144, TC-167, TC-173, TC-231), 8 Bị chặn (TC-098, TC-147, TC-150, TC-151, TC-158, TC-168, TC-171, TC-230), trace còn 5 gap.

### Lần chạy 2026-12-03-1221 (một phần, spec V26-95)

- **Lần chạy:** 2026-12-03-1221 (12:21 → 15:00 giờ Việt Nam), commit 7b065e7 (+ thay đổi chưa commit của nhánh), server e2e hermetic
  (`tests/e2e/server.mjs`, cổng 4222, bản build có sẵn), Chromium trên GPU của máy, 1 worker; máy dùng chung với 2 lượt QA khác. Không dùng
  Playwright MCP: mỗi TC chạy bằng script đã lưu `testing/e2e/TC-###.spec.ts`. Báo cáo: [testing/runs/2026-12-03-1221/report.md](testing/runs/2026-12-03-1221/report.md),
  kết quả máy đọc: [testing/runs/2026-12-03-1221/results.json](testing/runs/2026-12-03-1221/results.json).
- **Phạm vi:** chạy lại TC-192 – TC-228 (37 / 37 Pass); script mới TC-001 – TC-123 (trừ Thủ công); TC-059 / TC-077 / TC-085 bằng
  `node .sdd/scripts/sdd.mjs run test -- packages/shared/src/conversation` → `Test Files 5 passed (5)` · `Tests 89 passed (89)`.
- **Kết quả:** 146 / 155 Pass, 8 Fail, 1 Bị chặn; 70 chưa chạy (TC-100, TC-124 – TC-191 trừ Thủ công, TC-229 – TC-234); 9 Thủ công.
- **Fail:** TC-003 (returnTo `/giai-tri/…` bị bỏ qua sau đăng nhập — `features/auth/return-to.ts`), TC-012 và TC-082 (360×640: nhóm
  "Giao tiếp" phải cuộn 470 > 424 px, hàng 43,2 – 43,9 px < 44), TC-028 (câu đầu hiện ≈ 0,8 s sau khi chặng bắt đầu), TC-064 (404 của GV
  `message` "Resource not found" ≠ "Không tìm thấy nội dung bạn yêu cầu."), TC-074 (đường dẫn S29 / S30 cũ tải chunk `TopicPage` / `ScenePage`),
  TC-095 (chạm bạn đi cùng: nhân vật của HV vẫn dịch ≈ 118 px — cần xác minh), TC-099 (dấu chỉ còn sau khi chạm — cần xác minh).
  **Bị chặn:** TC-098 (ở 390×844 đầu bếp nằm trong vùng cảnh khi mở lại ở chặng 3).
- **`node .sdd/scripts/sdd.mjs trace 022`:** 40 AC chưa có script trích dẫn — AC-2.9, AC-2.10, AC-10.6, AC-11.4, AC-11.8, AC-11.9, AC-11.10,
  AC-21.2 – AC-21.5, AC-22.1 – AC-22.7, AC-23.1 – AC-23.8, AC-24.1 – AC-24.4, AC-25.1 – AC-25.5, AC-26.1 – AC-26.5 (các TC tương ứng chưa chạy;
  AC-11.4 / AC-11.8 đã có kiểm tra tự động trong `packages/shared/src/conversation/*.test.ts`, ngoài phạm vi trace).

**Verdict:** FAIL — 8 Fail (TC-003, TC-012, TC-028, TC-064, TC-074, TC-082, TC-095, TC-099), 1 Bị chặn (TC-098), 70 TC chưa chạy, trace còn 40 AC.

### Lần chạy lại 2026-11-30-1604 (một phần, sau edca58d / 68be513 / 0a92dd4)

- **Lần chạy:** 2026-11-30-1604 (16:04 → 16:30 giờ Việt Nam), commit 0a92dd4, server e2e hermetic (`tests/e2e/server.mjs`, cổng 4173,
  bản build 15:57 gồm cả ba commit sửa), Chromium trên GPU của máy; TC-227 thêm Firefox và WebKit; HV 1280 × 800. Chạy nối tiếp từng TC
  (`run test:modules -- 022 TC-###`, 1 worker). Kết quả máy đọc: [testing/runs/2026-11-30-1604/results.json](testing/runs/2026-11-30-1604/results.json),
  ảnh `testing/runs/2026-11-30-1604/screenshots/`.
- **Phạm vi:** TC-193, TC-194, TC-198, TC-199, TC-200, TC-216, TC-223, TC-227 + kiểm tra tên lơ lửng Sân bay / phòng 816 và bong bóng sau khi
  đổi khu (quan sát O1 – O4 của lần 1411). **Kết quả:** 8 / 8 Pass.
- **Kết quả mong đợi được sửa theo spec** (QA tự đối chiếu spec.md; chỉ đổi đúng hàng đó, không yếu hơn AC):
  - TC-193 (bước S30 của chủ đề 9) và TC-223 bước 2: `/giai-tri/giao-tiep/san-bay/1` → A05 "Không tìm thấy nội dung bạn yêu cầu.". Căn cứ:
    **AC-1.5** (S30 của một tình huống không có trong bảng "Chủ đề và tình huống" → A05); **AC-27.6** chủ đề 9 không có tình huống riêng và
    chỉ chuyển "mọi đường dẫn tới **S29** của chủ đề 9" sang S31; §7 "Tình huống 8.2": "đường dẫn S29 hay S31 của chủ đề 9 mở S31 'Sân bay'"
    (không nói S30). Thêm AC-1.5 vào cột AC của hai ca.
  - TC-194: chặng 2 – 5 = "Gặp nhân viên buồng phòng", "Báo phòng có vấn đề", "Gọi đồ ăn lên phòng", "Trả phòng". Căn cứ: **AC-11.13** và
    bảng "Câu chuyện Khách sạn" (§7, 5 chặng); AC-11.11 nay chỉ áp dụng cho chủ đề 3 – 7, nên cột AC đổi thành AC-11.13.
  - TC-198: mở lại sau chặng 1 → vùng cảnh ở phòng 816 với vali trên giá, nhân vật ngay trong cửa phòng, sảnh và lễ tân không hiện. Căn cứ:
    **AC-14.4** ("mọi nhân vật và đồ vật như lúc đoạn nối sau chặng đó kết thúc"), đoạn nối sau chặng 1 của bảng "Câu chuyện Khách sạn"
    ("nhân vật được đưa lên phòng 816 (ngay trong cửa phòng), vali nằm trên giá") và §7 trường hợp biên "Khách sạn — đổi khu vực" ("vùng
    cảnh ở phòng 816 với vali trên giá"). Kết quả cũ (thang máy, lễ tân sau quầy) mâu thuẫn với spec.
- **Ca từng Fail / Bị chặn nay Pass:** TC-227 — WebKit chạy được trên `http://127.0.0.1:4173` (không còn `Strict-Transport-Security`, CSP không
  còn `upgrade-insecure-requests`); script bỏ đường vòng `localhost`.
- **Quan sát (không làm ca nào Fail):**
  - O1 đã sửa: 2D sảnh chặng 1 không còn tên "Phục vụ phòng (qua điện thoại)". O3 đã sửa: với `speechSynthesis` giả và `SpeechSynthesisUtterance` thật của Chromium (bộ đặt `voice` từ chối giọng
    giả) chặng 1 Khách sạn vẫn chạy tới "Đã xong chặng 1/5: Nhận phòng", không kẹt (script tạm, không lưu). O2 đã sửa khi đổi khu: không
    bong bóng của chặng trước ở phòng 816 (chặng 2) và ở sảnh (chặng 5).
  - O4 Sân bay đã sửa: 5 tên ("Bạn", "Nhân viên sân bay", "Nhân viên đổi tiền", "Nhân viên bán thẻ SIM", "Nhân viên xuất cảnh") không giao
    nhau ở đầu cả 4 chặng. **Còn lại:** phòng 816 khi mở lại ở chặng 2, nhãn "Bạn" và tên "Nhân viên buồng phòng · 客房服务员 kèfáng
    fúwùyuán" chồng 39 × 8 px (nửa trên chữ "Bạn" bị che, `screenshots/TC-198-1.png`, `QA-names-room-resume.png`).
  - Mới: sau đoạn nối chặng 2 Khách sạn ("nhân viên buồng phòng không còn trong phòng") bong bóng cuối 不客气，祝您住得愉快！ của nhân viên
    buồng phòng vẫn ở mép phải vùng cảnh, chỉ về người đã rời phòng (`QA-bubble-3.png`; AC-17.2 giữ bong bóng tới câu kế tiếp, AC-17.1 /
    AC-17.3 bong bóng chỉ về người nói) — cần chủ dự án / product-analyst xác định.
  - 2D sảnh: tên "Lễ tân · 前台 qiántái" bị dấu chỉ "Nói chuyện" che (`TC-200-1.png`). A05: tiêu đề hiển thị dấu tiếng Việt tách rời trong
    Chromium headless (`TC-223-2.png`, ngoài 022).
- **Traceability:** `node .sdd/scripts/sdd.mjs trace 022` → 34 AC ✅, 131 AC chưa có script trích dẫn (TC-001 – TC-191 chưa chạy).

**Verdict:** FAIL — chạy một phần (TC-001 – TC-191 chưa chạy, trace còn 131 AC thiếu); mọi ca TC-192 – TC-228 hiện Pass.

### Lần chạy 2026-11-30-1411

- **Lần chạy:** 2026-11-30-1411 (14:11 → 16:20 giờ Việt Nam), commit d172c5d, server e2e hermetic (`tests/e2e/server.mjs`, cổng 4173),
  Chromium trên GPU của máy (ANGLE / D3D11) + Firefox / WebKit cho TC-227; HV 1280 × 800, 390 × 844, 1900 × 1000, 1920 × 1080 DPR 2.
  Kết quả máy đọc: [testing/runs/2026-11-30-1411/results.json](testing/runs/2026-11-30-1411/results.json), ảnh:
  `testing/runs/2026-11-30-1411/screenshots/`, script: `testing/e2e/TC-192.spec.ts` … `TC-228.spec.ts` (+ `helpers.ts`).
- **Phạm vi:** **chạy một phần** theo chủ dự án — TC-192 – TC-228 (37 ca). **Không chạy:** TC-001 – TC-191 (182 ca E2E / API còn
  "Chưa chạy", 9 ca Thủ công).
- **Kết quả:** 32 / 37 Pass, 4 Fail, 1 Bị chặn.
  - TC-193 (bước `/giai-tri/giao-tiep/san-bay/1`) và TC-223 (bước 2): A05 thay vì S31 "Sân bay · 机场 jīchǎng" — mâu thuẫn giữa hai TC
    và AC-1.5 / d172c5d (tình huống không có trong bảng → A05); cần chủ dự án chọn.
  - TC-194: kết quả mong đợi còn "chặng 2 Báo phòng có vấn đề, chặng 3 Trả phòng" (câu chuyện 3 chặng); ứng dụng theo AC-11.13 (chặng 2
    "Gặp nhân viên buồng phòng") — sửa test case.
  - TC-198: mở lại sau chặng 1, nhân vật đứng trong phòng 816 (`at` = `room`), không ở thang máy, không thấy lễ tân như TC mong; vị trí
    này trùng điểm cuối đoạn nối 1 (AC-14.4) — cần chủ dự án quyết TC hay ứng dụng.
  - TC-227 Bị chặn: WebKit không tải ứng dụng trên server http (CSP `upgrade-insecure-requests` + HSTS → tệp tĩnh bị nâng lên https,
    "SSL connect error"); Chromium và Firefox Pass.
- **Quan sát (không làm ca nào Fail):** 2D Khách sạn hiện tên "Phục vụ phòng (qua điện thoại) · 客房送餐 kèfáng sòngcān" ở góc trên trái khi
  ở sảnh chặng 1 (AC-15.9); bong bóng của chặng trước còn lại sau khi đổi khu (phòng 816 / sảnh); lỗi `SpeechSynthesisUtterance.voice` làm
  kẹt `phase` `walking` ("Unhandled UI error"); tên lơ lửng chồng nhau ở Sân bay và phòng 816.
- **Môi trường:** Chromium headless mặc định (SwiftShader ~12 khung hình/giây) đưa S31 vào chế độ đứng yên (AC-21.5) nên script chạy
  Chromium trên GPU; `run test:modules` với nhiều TC hỏng trên Windows (`|` qua cmd.exe) và chạy song song làm TC-203 (dời đồng hồ) ảnh
  hưởng ca khác → chạy `--workers=1`.
- **Traceability:** `node .sdd/scripts/sdd.mjs trace 022` → 33 AC ✅, 132 AC chưa có script trích dẫn (các TC chưa chạy lần này).

Verdict của lần này (đã thay bằng lần 1604): FAIL — TC-193, TC-194, TC-198, TC-223 Fail; TC-227 Bị chặn; trace còn 132 AC thiếu.
