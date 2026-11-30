---
feature: 023
generated: 2026-11-17
updated: 2026-11-30 (spec V26-62 – V26-64)
last_run: 2026-11-30-1604
---

# Test cases — 023 Nhiệm vụ hằng ngày

<!--
Viết bởi /module 023 (trước khi code, cập nhật lại khi code xong); trạng thái do /test-module 023 ghi sau mỗi lần chạy.
Mỗi dòng: ô đầu "TC-###", ô CUỐI = trạng thái: Pass | Fail | Chưa chạy | Thủ công | Bị chặn. Script của agent QA:
testing/e2e/TC-###.spec.ts, tiêu đề chứa "023:AC-n.m".
-->

## Tóm tắt

| Tổng | Pass | Fail | Bị chặn | Chưa chạy | Thủ công | Lần chạy cuối |
|------|------|------|---------|-----------|----------|---------------|
| 105 | 11 | 0 | 0 | 88 | 6 | 2026-11-30-1604 |

## Dữ liệu và tài khoản dùng chung

- **Tài khoản (seed):** GV **Cô Lan** `lan@sat.dev` / `LanHSK2026`; HV `hv1…hv3@sat.dev` / `HocVien2026`. Đăng nhập nhanh
  `POST /api/dev/session {"role":"GV"}` hoặc `{"role":"HV","userId":"<id>"}`. **HV mới** (nhiệm vụ sạch): phiên GV `POST
  /api/students {"displayName","email":"hv+<số>@sat.dev"}` → `POST /api/students/<id>/activate` → phiên HV. **Workspace B:**
  GV thứ hai đăng ký ở A02 (`DELETE /api/dev/throttles` trước), HV của B tạo bằng phiên GV B.
- **Đặt trước nhiệm vụ của hôm nay (chỉ dev / test):** phiên HV `POST /api/dev/missions {"ids":["<dễ>","<vừa>","<khó>"],
  "progress":[a1,a2,a3], "boxSeen": false}` (mọi trường tùy chọn; `ids` ghi đè 3 nhiệm vụ của ngày, `progress` đặt tiến độ,
  không vượt mục tiêu). Mã nhiệm vụ (§7, từ 2026-11-30): Dễ `bridge` (Dạo qua cầu gỗ), `gazebo` (Nghỉ chân ở chòi nghỉ mát), `try-on` (Mặc
  thử 3 món ở Cửa hàng), `run-1` (Chơi 1 lượt Chạy cùng chibi); Vừa `run-10`, `street-1@<chủ đề>` ("Hoàn thành chủ đề
  {tên chủ đề}" — chủ đề `khach-san` (5 chặng), `sieu-thi-cho`, `tra-sua-ca-phe`, `di-lai`, `benh-vien`, `ngan-hang-buu-dien`,
  `ga-tau-san-bay` (Ga tàu, 3 chặng), `san-bay` (Sân bay, 4 chặng)); Khó `quiz-5`, `run-20`, `restaurant` (Hoàn thành chủ đề
  Nhà hàng, 5 chặng). **Nhiệm vụ cũ (đặt bằng dev, không còn được chọn — AC-3.7):** Vừa `restaurant-1` (Vào Nhà hàng và gọi
  món), `street-1@<tình huống HSK 1 – 2>` (ví dụ `street-1@khach-san-1`); Khó `restaurant-2` (Hoàn thành 2 chặng ở Nhà hàng),
  `street-2@<tình huống HSK 3>` (ví dụ `street-2@khach-san-2`, `street-2@ga-tau-san-bay-2` «Làm thủ tục bay»,
  `street-2@ga-tau-san-bay-3` «Tàu bị trễ»).
- **Đọc nhiệm vụ:** `GET /api/missions/today` → `{ now, day, missions: [{ slot: easy|medium|hard, id, progress, target,
  xu, state: doing|done|claimed, completedAt }], bonus: { done, state: locked|done|claimed }, boxSeen, panelSeen }`. Nhận
  thưởng qua API: `POST /api/missions/claims {"day":"YYYY-MM-DD","slot":"easy|medium|hard|bonus"}` → 200 `{ result:
  claimed|already, amount, balance, today }` hoặc 409 `MISSION_DAY_OVER` / `MISSION_NOT_DONE`.
- **Đồng hồ hệ thống:** `POST /api/dev/clock {"advanceMs": n}` (dời giờ máy chủ, ví dụ tới 23:59:58 VN), `DELETE
  /api/dev/clock`. Ví: `POST /api/dev/game/wallet {"balance": n, "earnedToday": n}`. Từ vựng Kho tự học: `POST
  /api/dev/game/vocabulary` (seed đã có đủ từ cho mọi cấp; workspace mới cần nạp để có nhiệm vụ Chạy cùng chibi / AI là
  triệu phú).
- **Hoạt động qua API (phiên HV):** lượt chạy `POST /api/game/runs` → `…/answers` → `…/result` (017); AI là triệu phú
  `POST /api/quiz/rounds` (cược) → `…/answer` (018; đáp án đúng: `GET /api/dev/game/quiz/current`); chặng câu chuyện `POST
  /api/conversation/story/stages {"topic":"<chủ đề>","runId":"<UUID mới cho lần đi>","stage":k,"mistakes":0}` (Nhà hàng: bỏ
  `topic`); mọi chủ đề là câu chuyện 3D trên S31 (022 REQ-27), S30 không còn mở; tới nơi `POST /api/missions/events {"kind":"place","place":"bridge|gazebo"}`; chọn món `POST
  /api/missions/events {"kind":"tryOn","itemId":"<mã món>"}`.
- **Trên S26 (`/giai-tri`):** nút có tên bắt đầu bằng "Nhiệm vụ" (`.missions-button`, huy hiệu `.missions-button__badge`
  với `data-badge` = số hoặc `dot`); hộp `role=dialog` tên "Nhiệm vụ hôm nay"; bảng `role=dialog` tên "Nhiệm vụ hằng ngày",
  mỗi dòng `[data-mission="<mã>"][data-state="doing|done|claimed"]` (tên đọc được = "{độ khó}, {tên}, {a} trên {b}, cộng
  {x} xu, {trạng thái}"), dòng thưởng `[data-mission="bonus"][data-state="locked|done|claimed"]`; dòng kết quả nhận thưởng
  `.missions-panel__line`; thông báo hoàn thành `.mission-notice__text` trong vùng `role=status` (nút "Đóng" không nhận Tab).
  Hộp "Quy tắc trò chuyện" của 020 hiện ở lần mở S26 đầu tiên của tài khoản — chọn "Tôi đã hiểu" trước (trừ TC kiểm tra thứ
  tự hộp; hộp nhiệm vụ chờ tối đa 4 giây cho 020 trả lời có cần hộp quy tắc không). Bản 2D: chặn WebGL bằng init script (như
  019 / 022): nút "Nhiệm vụ" nền đục, "Bạn đã tới …" là `.village-soon` (`role=status`).
- **Vị trí bảng:** cửa sổ rộng hơn 430 px: bảng ở bên trái cột nút tròn (cạnh trên ngang nút "Nhiệm vụ") nên "Chỉ đường",
  phóng to / thu nhỏ vẫn bấm được; từ 430 px trở xuống: dưới nút, toàn chiều ngang trừ 8 px — che cột nút tròn, nên TC-041
  bước "Chỉ đường" chạy ở 1280 × 800.
- **Trạng thái bản đồ (3D):** `[data-village]` (JSON) có `guide` (điểm / công trình đang được dẫn tới, ví dụ `bridge`,
  `conv1`), `goal` (đích đang đi, `null` khi đứng yên). "Chỉ đường" → "Hồ và cầu gỗ" là cách đi nhanh tới cầu. Mã phần
  thưởng gồm cả mã nhiệm vụ: đặt lại nhiệm vụ khác cho cùng ô trong ngày (`/api/dev/missions`) thì ô đó lại "Đang làm";
  thưởng hoàn thành của ngày chỉ nhận một lần — TC cần nhận thưởng hoàn thành dùng HV mới.

## Danh sách test case

| TC | AC / NFR | Loại | Vai trò | Tiền điều kiện | Các bước | Kết quả mong đợi | Màn hình | Script | Trạng thái |
|----|----------|------|---------|----------------|----------|------------------|----------|--------|------------|
| TC-001 | AC-1.1 | E2E | HV | HV mới, không thuộc lớp nào | 1. Mở `/giai-tri`, đóng hộp quy tắc 2. Chọn "Nhiệm vụ" | Bảng "Nhiệm vụ hằng ngày" có 3 nhiệm vụ của hôm nay — như HV có lớp (so với hv1) | S26 | | Chưa chạy |
| TC-002 | AC-1.2 | E2E | HV | hv1 | 1. Mở S01, S13, thanh tab 2. Mở `/giai-tri` | Không có mục tab / màn hình mới cho nhiệm vụ; trên S26 có nút "Nhiệm vụ"; đường dẫn của bảng vẫn là `/giai-tri` | S26 | | Chưa chạy |
| TC-003 | AC-1.3 | API | GV | Phiên GV | 1. `GET /api/missions/today` 2. `POST /api/missions/claims` 3. `POST /api/missions/events` 4. Mở `/giai-tri` | 1–3: 404 `NOT_FOUND` giống A05, không có dữ liệu nhiệm vụ; 4: trang A05 "Không tìm thấy nội dung bạn yêu cầu." | A05 | | Chưa chạy |
| TC-004 | AC-1.4 | E2E | — | Chưa đăng nhập | 1. `GET /api/missions/today` 2. Mở `/giai-tri` 3. Đăng nhập hv1 | 1: 401; 2: chuyển A01 `?returnTo=/giai-tri`; 3: mở lại S26 | A01 | | Chưa chạy |
| TC-005 | AC-2.1, AC-2.3 | API | HV | HV mới, đủ từ vựng, số dư 100 | 1. `GET /api/missions/today` | Đúng 3 nhiệm vụ: slot easy (+30) / medium (+40) / hard (+50), mã thuộc đúng độ khó của §7, 3 hoạt động khác nhau; Vừa là `run-10` hoặc `street-1@<chủ đề>` với chủ đề thuộc `khach-san`, `sieu-thi-cho`, `tra-sua-ca-phe`, `di-lai`, `benh-vien`, `ngan-hang-buu-dien`, `ga-tau-san-bay`, `san-bay` (tên "Hoàn thành chủ đề {tên chủ đề}"); Khó là `quiz-5`, `run-20` hoặc `restaurant` — không bao giờ `restaurant-1`, `restaurant-2`, `street-2…` | — | | Chưa chạy |
| TC-006 | AC-2.2 | API | HV | 12 HV mới cùng workspace | 1. Mỗi HV `GET /api/missions/today` | Mỗi HV có bộ hợp lệ; các HV không cùng một bộ (≥ 3 bộ khác nhau); nhiệm vụ được chọn ngay ở lần GET đầu | — | | Chưa chạy |
| TC-007 | AC-2.2 | API | HV | HV mới chưa mở S26 | 1. `POST /api/conversation/story/stages {"topic":"khach-san","runId":"<UUID mới>","stage":1,"mistakes":0}` 2. `GET /api/missions/today` | Nhiệm vụ của ngày đã được chọn ở bước 1 (3 dòng, `day` hôm nay); nếu Vừa là `street-1@khach-san` ("Hoàn thành chủ đề Khách sạn") thì tiến độ đã là 1/5, nhiệm vụ khác 0 | — | | Chưa chạy |
| TC-008 | AC-2.3 | API | HV | Workspace mới không có từ vựng; 20 HV mới | 1. Mỗi HV `GET /api/missions/today` | Không HV nào có `run-1`, `run-10`, `run-20`, `quiz-5` | — | | Chưa chạy |
| TC-009 | AC-2.3 | API | HV | 20 HV mới, đủ từ vựng, số dư 9 xu (dev wallet trước lần GET đầu) | 1. Mỗi HV `GET /api/missions/today` | Không HV nào có `quiz-5` | — | | Chưa chạy |
| TC-010 | AC-2.4 | E2E | HV | hv1 có nhiệm vụ hôm nay | 1. Ghi 3 mã 2. Đặt số dư 0 xu (dev) 3. Tải lại S26 trên trình duyệt thứ hai cùng tài khoản | Cùng 3 nhiệm vụ, cùng tiến độ / trạng thái; không có nút đổi / bỏ / thêm nhiệm vụ | S26 | | Chưa chạy |
| TC-011 | AC-2.5 | API | HV | Dev preset `bridge` done chưa nhận | 1. Dời đồng hồ qua 00:00 VN 2. `GET /api/missions/today` 3. `POST …/claims` ngày cũ slot easy | 2: `day` mới, 3 nhiệm vụ mới, tiến độ 0; 3: 409 `MISSION_DAY_OVER`, số dư không đổi | — | | Chưa chạy |
| TC-012 | AC-3.1 | API | HV | Preset `run-1`, `run-10`, `quiz-5` | 1. Chơi Chế độ đơn giản, trả lời 4 câu (3 đúng), gửi kết quả 2. GET | `run-1` 1/1 "done", `run-10` 3/10 | — | | Chưa chạy |
| TC-013 | AC-3.1 | API | HV | Preset `bridge`, `street-1@khach-san`, `quiz-5`; số dư 100 | 1. Cược 10 xu, trả lời đúng 3 câu rồi sai 3 câu (thua) 2. Cược lượt mới, đúng 2 câu 3. GET | `quiz-5` 3/5 sau lượt 1, 5/5 "done" sau lượt 2 | — | | Chưa chạy |
| TC-014 | AC-3.1 | E2E | HV | Preset `bridge`, `street-1@khach-san`, `restaurant` | 1. Mở S31 Nhà hàng, học xong chặng 1 2. Mở S31 Khách sạn, học xong chặng 1 3. GET | `restaurant` ("Hoàn thành chủ đề Nhà hàng") 1/5, `street-1@khach-san` ("Hoàn thành chủ đề Khách sạn") 1/5 — chặng của chủ đề này không tính cho nhiệm vụ của chủ đề kia | S31 | | Chưa chạy |
| TC-015 | AC-3.1 | E2E | HV | Preset `try-on`, `run-10`, `restaurant` | 1. Mở S24, chọn 2 món khác nhau, chọn lại món 1 2. Chọn món thứ 3 3. GET | 2/3 sau bước 1, 3/3 "done" sau bước 2 | S24 | | Chưa chạy |
| TC-016 | AC-3.1 | E2E | HV | Preset `bridge`, `street-1@sieu-thi-cho`, `run-20` | 1. S26 3D: "Chỉ đường" → "Hồ và cầu gỗ" 2. Chờ tới nơi | "Dạo qua cầu gỗ" 1/1 "Hoàn thành" | S26 | | Chưa chạy |
| TC-017 | AC-3.1 | E2E | HV | Preset `gazebo`, `street-1@sieu-thi-cho`, `run-20` | 1. "Chỉ đường" → "Chòi nghỉ mát" 2. Chờ tới nơi | "Nghỉ chân ở chòi nghỉ mát" 1/1 "Hoàn thành" | S26 | | Chưa chạy |
| TC-018 | AC-3.2 | API | HV | Preset `run-10` 0/10 | 1. Bắt đầu lượt đơn giản, trả lời 5 câu đúng 2. Dời đồng hồ qua 00:00 3. Gửi kết quả 4. GET | Lượt tính cho ngày mới (nếu ngày mới có nhiệm vụ trò chạy), không cho ngày cũ; ngày cũ không còn nhận được | — | | Chưa chạy |
| TC-019 | AC-3.3 | API | HV | Preset `run-1`, `street-1@khach-san`, `quiz-5` | 1. Lượt đơn giản kết thúc không trả lời câu nào 2. AI là triệu phú: câu sai, hết giờ, "Bỏ qua câu hỏi" 3. Rời S31 Khách sạn giữa chặng 1 (trước câu cuối) 4. `POST events tryOn` khi không có `try-on` 5. Học xong một chặng Nhà hàng | Không tiến độ nào tăng (chặng Nhà hàng không thuộc nhiệm vụ nào của ngày); event tryOn trả 200 mà không đổi gì | — | | Chưa chạy |
| TC-020 | AC-3.4 | API | HV | Preset `run-10`; dev wallet `earnedToday: 300` | 1. Chơi lượt đơn giản 4 câu đúng 2. GET | Lượt được +0 xu (giới hạn) nhưng `run-10` 4/10; tiến độ không bao giờ giảm sau "Bắt đầu lại từ đầu" ở S31 | — | | Chưa chạy |
| TC-021 | AC-3.5 | E2E | HV | Preset `bridge`, `street-1@tra-sua-ca-phe`, `run-20` với tiến độ [0, 2, 0] | 1. Không mở S26; học xong chặng 1 Trà sữa & cà phê trên S31 (hoặc `POST /api/conversation/story/stages {"topic":"tra-sua-ca-phe",…,"stage":1}`) 2. Mở S26 → "Nhiệm vụ" | "Hoàn thành chủ đề Trà sữa & cà phê" 3/3, dòng "Hoàn thành" + "Nhận thưởng"; huy hiệu "1" | S26 | | Chưa chạy |
| TC-022 | AC-4.1 | E2E | HV | hv1, 1280 × 800 và 390 × 844 | 1. Mở S26 2. Đo nút "Nhiệm vụ" 3. Rê chuột / Tab tới nút | Nút tròn 48 px ở cạnh phải ngay dưới số dư và "Lịch sử xu", không chồng nút / bảng nào của 019 / 020; chú thích "Nhiệm vụ" | S26 | | Chưa chạy |
| TC-023 | AC-4.2 | E2E | HV | hv1; lần 2 chặn WebGL | 1. S26 3D: xem nút 2. S26 2D | 3D: kiểu giọt nước như các nút tròn 019; 2D: nút "Nhiệm vụ" nền đục cạnh số dư, cùng huy hiệu, mở cùng bảng | S26 | | Chưa chạy |
| TC-024 | AC-4.3 | E2E | HV | Preset tiến độ lần lượt: [0,0,0] → [1,0,0] → cả 3 xong → nhận hết | 1. Tải lại S26 ở mỗi bước, đọc huy hiệu và tên nút | Chấm, tên "Nhiệm vụ, còn 3 nhiệm vụ đang làm" → "1", "Nhiệm vụ, 1 phần thưởng chờ nhận" → "4" → không huy hiệu, "Nhiệm vụ, đã nhận hết phần thưởng hôm nay" | S26 | | Chưa chạy |
| TC-025 | AC-4.4 | E2E | HV | Preset `bridge`, `street-1@khach-san`, `restaurant` với tiến độ [0, 0, 4] | 1. S26: đi tới cầu gỗ 2. Đo thời gian huy hiệu đổi 3. Sang S31 Nhà hàng, học xong một chặng chưa học hôm nay rồi "Quay lại" | Huy hiệu "1" ≤ 3 giây sau khi tới cầu; khi quay lại S26 huy hiệu "2" hiện ngay | S26 | | Chưa chạy |
| TC-026 | AC-4.5 | E2E | HV | Chặn `GET /api/missions/today` (route abort) | 1. Mở S26 2. Chọn "Nhiệm vụ" 3. Bỏ chặn, "Thử lại" | Không huy hiệu; bảng có "Không tải được nhiệm vụ. Vui lòng thử lại." + "Thử lại", không có số 0; bản đồ vẫn dùng được; sau "Thử lại" hiện 3 nhiệm vụ | S26 | | Chưa chạy |
| TC-027 | AC-5.1 | E2E | HV | HV mới (preset `bridge`, `street-1@khach-san`, `quiz-5`, boxSeen false) | 1. Mở S26, "Tôi đã hiểu" ở hộp quy tắc | Hộp "Nhiệm vụ hôm nay": "Hôm nay · {dd/MM/yyyy}", câu "Hoàn thành nhiệm vụ để nhận xu. Nhớ nhận thưởng trước 00:00 — phần thưởng chưa nhận sẽ mất khi sang ngày mới.", 3 dòng Dễ / Vừa / Khó với tên ("Dạo qua cầu gỗ", "Hoàn thành chủ đề Khách sạn", "Trả lời đúng 5 câu trong AI là triệu phú"), "+30 xu" / "+40 xu" / "+50 xu", "0/1" "0/5" "0/5", "Hoàn thành cả 3 nhiệm vụ: +50 xu", nút "Xem nhiệm vụ", "Để sau" | S26 | | Chưa chạy |
| TC-028 | AC-5.2 | E2E | HV | Như TC-027 | 1. "Xem nhiệm vụ" | Hộp đóng, bảng "Nhiệm vụ hằng ngày" mở | S26 | | Chưa chạy |
| TC-029 | AC-5.3 | E2E | HV | Như TC-027 | 1. "Để sau" (lần 2: Esc) | Hộp đóng, không bảng nào mở, bản đồ giữ góc nhìn | S26 | | Chưa chạy |
| TC-030 | AC-5.4 | E2E | HV | Hộp đã đóng trên máy 1 | 1. Tải lại S26 2. Mở S26 ở trình duyệt thứ hai | Không tự hiện lại trong ngày | S26 | | Chưa chạy |
| TC-031 | AC-5.1 | E2E | HV | HV mới; mở bảng trước bằng nút khi hộp chưa hiện (dev `boxSeen:false`, mở bảng trên máy 2) | 1. Máy 2 mở bảng 2. Máy 1 mở S26 | Hộp không hiện ở máy 1 | S26 | | Chưa chạy |
| TC-032 | AC-5.5 | E2E | HV | HV mới chưa thấy hộp quy tắc | 1. Mở S26 2. Xem hộp nào hiện 3. "Tôi đã hiểu" | Chỉ hộp "Quy tắc trò chuyện" trước; hộp nhiệm vụ hiện ngay sau khi nó đóng; không bao giờ 2 hộp cùng lúc; "Lịch sử xu" đang mở → hộp nhiệm vụ chờ tới khi đóng | S26 | | Chưa chạy |
| TC-033 | AC-5.6 | E2E | HV | Trì hoãn `GET /api/missions/today` 3 giây | 1. Mở S26 | Không có hộp trống; hộp hiện khi tải xong; rời S26 trước đó → không hiện | S26 | | Chưa chạy |
| TC-034 | AC-6.1 | E2E | HV | hv1 | 1. Chọn "Nhiệm vụ" | Bảng: tiêu đề "Nhiệm vụ hằng ngày", "Hôm nay · {ngày}", "Đóng", 3 dòng Dễ / Vừa / Khó, dòng "Hoàn thành cả 3 nhiệm vụ", dòng "Làm mới sau …", "Xu từ nhiệm vụ không tính vào giới hạn 300 xu mỗi ngày của Chạy cùng chibi." | S26 | | Chưa chạy |
| TC-035 | AC-6.2 | E2E | HV | Preset tiến độ [1, 0, 0], easy đã nhận; medium xong chưa nhận | 1. Mở bảng | Mỗi dòng: độ khó, tên + mô tả nguyên văn §7, thanh + "{a}/{b}", "+{x} xu", đúng 1 trạng thái ("Đã nhận" / "Hoàn thành" + "Nhận thưởng" / "Đang làm" + "Đi tới"), trạng thái có chữ (không chỉ màu) | S26 | | Chưa chạy |
| TC-036 | AC-6.3 | E2E | HV | Preset `bridge`; bảng mở | 1. Từ bảng "Đi tới" là dời; dùng "Chỉ đường" → "Hồ và cầu gỗ", mở lại bảng khi tới 2. Máy 2 làm tiến độ, máy 1 mở lại bảng | Dòng cập nhật ≤ 3 giây trên máy đó; thay đổi từ máy khác thấy ở lần mở kế tiếp | S26 | | Chưa chạy |
| TC-037 | AC-6.4 | E2E | HV | Dời đồng hồ về 07:31 VN | 1. Mở bảng 2. Dời tới 23:30, mở lại 3. Dời tới 23:59:30 | "Làm mới sau 16 giờ 29 phút" → "Làm mới sau 30 phút" → "Làm mới sau chưa đầy 1 phút"; luôn có "Phần thưởng chưa nhận sẽ mất lúc 00:00."; theo giờ máy chủ (đồng hồ trình duyệt lệch 10 phút không đổi kết quả) | S26 | | Chưa chạy |
| TC-038 | AC-7.1 | E2E | HV | 1280 × 800, 390 × 844, 640 × 360 | 1. Mở bảng 2. Đo | Nền đục; rộng 360 – 420 px (> 430 px) hoặc toàn chiều ngang trừ 8 px mỗi bên (≤ 430 px); không cao quá bản đồ − 16 px trên / dưới; 640 × 360 cuộn bên trong | S26 | | Chưa chạy |
| TC-039 | AC-7.2 | E2E | HV | Bảng mở | 1. "Đóng" 2. Mở lại, Esc 3. Mở lại, chạm bản đồ ngoài bảng | Bảng đóng mỗi lần; lần chạm bản đồ không đặt đích, nhân vật không đi, không công trình nào được chọn | S26 | | Chưa chạy |
| TC-040 | AC-7.3 | E2E | HV | Mở "Chỉ đường"; lần 2 mở danh sách người chơi; lần 3 mở "Kênh chung" | 1. Chọn "Nhiệm vụ" | Menu / danh sách đóng; bảng chat thu gọn thành nút tròn; bảng nhiệm vụ mở | S26 | | Chưa chạy |
| TC-041 | AC-7.4 | E2E | HV | Bảng nhiệm vụ mở | 1. "Chỉ đường" 2. Mở lại, "Lịch sử xu" 3. Mở lại, nút "Kênh chung" | Bảng nhiệm vụ đóng mỗi lần, không bao giờ mở cùng lúc với chúng | S26 | | Chưa chạy |
| TC-042 | AC-8.1 | E2E | HV | Preset `bridge` 1/1; số dư 100 | 1. Bảng → "Nhận thưởng" của "Dạo qua cầu gỗ" | "+30 xu đã được cộng vào ví."; dòng "Đã nhận"; số dư ở góc 130 xu; huy hiệu cập nhật | S26 | | Chưa chạy |
| TC-043 | AC-8.2 | E2E | HV | Preset 3 nhiệm vụ xong; số dư 100 | 1. Mở S26, đóng hộp, không nhận 2. Dời qua 00:00 3. GET ví | Số dư vẫn 100 ở mọi bước — không tự cộng | S26 | | Chưa chạy |
| TC-044 | AC-8.3 | E2E | HV | Preset `bridge` xong chưa nhận | 1. Dời qua 00:00 2. Mở bảng | Nhiệm vụ ngày cũ không còn; không nhận được (API 409 `MISSION_DAY_OVER`) | S26 | | Chưa chạy |
| TC-045 | AC-9.1 | E2E | HV | Preset [1, 0, 0] | 1. Mở bảng | Dòng "Hoàn thành cả 3 nhiệm vụ" "+50 xu" "1/3", không nút | S26 | | Chưa chạy |
| TC-046 | AC-9.2 | E2E | HV | Preset cả 3 xong, chưa nhận nhiệm vụ nào | 1. Mở bảng | Dòng thưởng "Hoàn thành" + "Nhận thưởng" ngay, không cần nhận 3 nhiệm vụ trước | S26 | | Chưa chạy |
| TC-047 | AC-9.3 | E2E | HV | Như TC-046; số dư 100 | 1. "Nhận thưởng" ở dòng thưởng | "+50 xu đã được cộng vào ví.", dòng "Đã nhận", số dư 150, huy hiệu "3" | S26 | | Chưa chạy |
| TC-048 | AC-9.4 | API | HV | HV mới; preset easy `bridge`, medium `street-1@benh-vien`, hard `quiz-5`, tiến độ [1, 3, 5] | 1. Nhận 3 nhiệm vụ + thưởng 2. Gửi lại mỗi yêu cầu 3 lần 3. "Lịch sử xu" | Tổng +170 xu đúng 4 giao dịch; lần gửi lại `already` | — | | Chưa chạy |
| TC-049 | AC-10.1 | E2E | HV | Preset `bridge` xong; hai trình duyệt mở bảng | 1. Cả hai chọn "Nhận thưởng" gần như cùng lúc 2. Bấm đúp ở máy 1 | Một giao dịch +30 xu; máy kia "Phần thưởng này đã được nhận.", dòng "Đã nhận", số dư đúng | S26 | | Chưa chạy |
| TC-050 | AC-10.2 | E2E | HV | Preset `bridge`, `street-1@khach-san`, `run-20` với tiến độ [0, 5, 0] (Vừa xong); đồng hồ 23:59:58 VN; bảng mở | 1. Dời đồng hồ +3 s 2. Chọn "Nhận thưởng" của "Hoàn thành chủ đề Khách sạn" (yêu cầu tới sau 00:00) | "Đã sang ngày mới. Phần thưởng của ngày {dd/MM/yyyy} không còn nhận được." (ngày cũ), không cộng xu, bảng hiện 3 nhiệm vụ ngày mới | S26 | | Chưa chạy |
| TC-051 | AC-10.3 | E2E | HV | Preset `bridge` xong; chặn `POST /api/missions/claims` | 1. "Nhận thưởng" | "Chưa nhận được thưởng. Vui lòng thử lại."; dòng vẫn "Hoàn thành" + "Nhận thưởng"; số dư không đổi | S26 | | Chưa chạy |
| TC-052 | AC-10.4 | E2E | HV | Đồng hồ 23:59:57 VN; bảng mở (lần 2: hộp mở) | 1. Chờ 8 giây (dời đồng hồ +3 s) | ≤ 5 giây sau 00:00: 3 nhiệm vụ ngày mới, "Đã sang ngày mới. Đây là nhiệm vụ của hôm nay.", huy hiệu mới, không cộng xu ngày cũ | S26 | | Chưa chạy |
| TC-053 | AC-11.1 | E2E | HV | Như TC-048 sau khi nhận | 1. S26 "Lịch sử xu" | "Nhiệm vụ hằng ngày: Dạo qua cầu gỗ +30 xu", "Nhiệm vụ hằng ngày: Hoàn thành chủ đề Bệnh viện & nhà thuốc +40 xu", "Nhiệm vụ hằng ngày: Trả lời đúng 5 câu trong AI là triệu phú +50 xu", "Thưởng hoàn thành 3 nhiệm vụ +50 xu", mỗi dòng "dd/MM/yyyy HH:mm" và "Số dư {n} xu" | S26 | | Chưa chạy |
| TC-054 | AC-11.2 | API | HV | dev wallet `earnedToday: 300`; preset `bridge` xong | 1. Nhận thưởng 2. `GET /api/game/home` (hoặc S27 runner) | Thưởng +30 xu được cộng; "Hôm nay: 300/300 xu" không đổi | S27 | | Chưa chạy |
| TC-055 | AC-11.3 | API | HV | Số dư 100; preset cả 3 xong | 1. Gửi đồng thời: 4 yêu cầu nhận thưởng, mua 1 món giá 60, cược 018 20 xu, mua 1 số 021 2. GET ví + lịch sử | Mỗi thao tác hợp lệ đúng 1 lần, số dư không âm, số dư cuối = 100 + cộng − trừ (khớp tổng lịch sử) | — | | Chưa chạy |
| TC-056 | AC-11.4 | E2E | HV | Như TC-042, số dư 1.000 | 1. Nhận +50 xu 2. Mở S24, S25, S27, S28 | Góc S26 "1.050 xu" ngay; các màn khác hiện "1.050 xu" khi mở | S26, S24, S25, S27, S28 | | Chưa chạy |
| TC-057 | AC-11.5 | E2E | HV / GV | hv1, GV | 1. Tìm trên S26, S10, T* cách đổi thưởng, nhận cho HV khác, chuyển xu, nhận ngày cũ | Không có nút / màn hình nào làm được; API nhận ngày cũ 409 | S26 | | Chưa chạy |
| TC-058 | AC-12.1 | E2E | HV | Preset `run-1` | 1. S27 → chơi Chế độ đơn giản, trả lời 1 câu, kết thúc lượt | Trên S23 (bảng "Kết thúc lượt") ≤ 3 giây: "Hoàn thành nhiệm vụ "Chơi 1 lượt Chạy cùng chibi"! Mở Nhiệm vụ trên bản đồ để nhận +30 xu." | S23 | | Chưa chạy |
| TC-059 | AC-12.1 | E2E | HV | Lần lượt preset `try-on` 2/3 / `quiz-5` 4/5 / `street-1@khach-san` 4/5 / `restaurant` 4/5 / `bridge` 0/1 | 1. Hoàn thành từng nhiệm vụ trên S24 (món thứ 3), S25 (câu đúng thứ 5), S31 Khách sạn (một chặng chưa học hôm nay), S31 Nhà hàng (một chặng chưa học hôm nay), S26 (tới cầu) | Thông báo "Hoàn thành nhiệm vụ "{tên nhiệm vụ}"! Mở Nhiệm vụ trên bản đồ để nhận +{x} xu." hiện trên đúng màn hình đó ≤ 3 giây (ví dụ "Hoàn thành nhiệm vụ "Hoàn thành chủ đề Khách sạn"! Mở Nhiệm vụ trên bản đồ để nhận +40 xu."). S30 hiện không mở cho chủ đề nào (mọi chủ đề là câu chuyện 3D — 022 REQ-27), nên không có bước trên S30 | S24, S25, S31, S26 | | Chưa chạy |
| TC-060 | AC-12.2 | E2E | HV | HV mới; preset `bridge`, `street-1@sieu-thi-cho`, `restaurant` với tiến độ [1, 3, 4] | 1. Mở S31 Nhà hàng, học xong một chặng chưa học hôm nay | "Hoàn thành nhiệm vụ "Hoàn thành chủ đề Nhà hàng"! Bạn đã xong cả 3 nhiệm vụ hôm nay — mở Nhiệm vụ trên bản đồ để nhận thưởng." | S31 | | Chưa chạy |
| TC-061 | AC-12.3 | E2E | HV | Preset `quiz-5` 4/5 | 1. S25 trả lời đúng câu thứ 5 2. Quan sát thông báo, đồng hồ, tiêu điểm | Thông báo ở cạnh trên, có "Đóng", tự ẩn sau 6 giây, không che đáp án / "Tiếp tục", tiêu điểm không đổi, đồng hồ 30 giây không dừng; `role=status` đọc một lần | S25 | | Chưa chạy |
| TC-062 | AC-12.4 | E2E | HV | Preset `bridge`; bảng mở trong lúc nhân vật đi (đi qua cầu bằng "Chỉ đường" rồi mở bảng ngay) | 1. Nhân vật tới cầu khi bảng mở | Không có thông báo; dòng chuyển "Hoàn thành" | S26 | | Chưa chạy |
| TC-063 | AC-12.5 | E2E | HV | Hai HV cùng ở thành phố; HV A preset `bridge` | 1. A tới cầu 2. Xem màn hình B 3. A tải lại S26 | B không thấy thông báo / huy hiệu của A; A thấy thông báo một lần, không lặp lại khi tải lại | S26 | | Chưa chạy |
| TC-064 | AC-13.1 | E2E | HV | Preset `bridge`, `run-10`, `restaurant` | 1. Bảng → "Đi tới" ở "Hoàn thành chủ đề Nhà hàng" | Bảng đóng, dấu đích tại cửa Nhà hàng, nhân vật đi, góc nhìn đi theo, Nhà hàng được làm nổi bật (`[data-village].guide` = `conv1`) | S26 | | Chưa chạy |
| TC-065 | AC-13.2 | E2E | HV | Như TC-064 | 1. Chờ tới nơi 2. Chạm Nhà hàng | Dừng, dấu đích biến mất, quay về phía cửa, S31 KHÔNG mở; bước 2 mở S31 | S26 | | Chưa chạy |
| TC-066 | AC-13.3 | E2E | HV | Nhân vật đang đứng ở cửa "Cửa hàng"; preset `try-on` | 1. "Đi tới" | Bảng đóng, không dấu đích, không đi, không mở S24 | S26 | | Chưa chạy |
| TC-067 | AC-13.4 | E2E | HV | `prefers-reduced-motion: reduce`; preset `gazebo` | 1. "Đi tới" | Nhân vật đặt ngay ở chòi, không hoạt ảnh bước, góc nhìn dịch không trượt, nhiệm vụ "Hoàn thành" | S26 | | Chưa chạy |
| TC-068 | AC-13.5 | E2E | HV | 2D (WebGL tắt); preset `street-1@khach-san`, lần 2 `run-1` | 1. "Đi tới" | Bảng đóng; thẻ "Khách sạn" (lần 2: thẻ "Chạy cùng chibi") cuộn vào khung và có tiêu điểm, không mở | S26 | | Chưa chạy |
| TC-069 | AC-13.6 | E2E | HV | 2D; preset `bridge` | 1. "Đi tới" | Bảng đóng, "Bạn đã tới Hồ và cầu gỗ.", nhiệm vụ "Hoàn thành" (lần 2 `gazebo`: "Bạn đã tới Chòi nghỉ mát.") | S26 | | Chưa chạy |
| TC-070 | AC-14.1 | E2E | HV | HV A, B cùng workspace ở thành phố; A có thông báo | 1. B xem nhân vật A, "Kênh chung", S09, S10, S12 của A 2. B `GET /api/missions/today` | B không thấy gì về nhiệm vụ của A; GET của B chỉ trả nhiệm vụ của B | S26, S10 | | Chưa chạy |
| TC-071 | AC-14.2 | E2E | GV | GV, HV có nhiệm vụ đã nhận | 1. GV mở T01, T04, T11, T15, T23 – T28 | Không có chữ / số nào về nhiệm vụ; không có cài đặt nhiệm vụ | T01 | | Chưa chạy |
| TC-072 | AC-14.3 | API | HV | HV của workspace B | 1. `POST /api/missions/claims` với ngày hợp lệ (yêu cầu tự tạo chỉ tới HV khác bằng trường lạ) 2. Đường dẫn lạ `/api/missions/x` | 404 `NOT_FOUND` như A05, giống hệt nhau; không thao tác dữ liệu HV khác | — | | Chưa chạy |
| TC-073 | AC-14.4 | E2E | HV / GV | HV có `bridge` xong chưa nhận | 1. GV khóa HV 2. HV gọi API 3. GV mở khóa cùng ngày, HV đăng nhập, nhận thưởng | 2: 401 khóa, không có gì mới; 3: nhận được +30 xu | S26 | | Chưa chạy |
| TC-074 | AC-14.5 | API | GV | HV có nhiệm vụ | 1. GV xóa HV 2. Kiểm tra `daily_missions` (dev) / đăng nhập HV | Không còn truy cập; dữ liệu nhiệm vụ của HV bị xóa | — | | Chưa chạy |
| TC-075 | AC-15.1 | E2E | HV | Chỉ bàn phím | 1. Tab tới "Lịch sử xu" rồi Tab 2. Enter 3. Tab trong bảng 4. Enter trên "Nhận thưởng" 5. Esc | "Nhiệm vụ" ngay sau "Lịch sử xu"; Tab đi "Đóng" → các nút "Đi tới" / "Nhận thưởng" theo thứ tự dòng; Enter / Space kích hoạt; Esc đóng | S26 | | Chưa chạy |
| TC-076 | AC-15.2 | E2E | HV | Bàn phím | 1. Mở bảng 2. Tab nhiều lần 3. Esc 4. Hộp hằng ngày: "Để sau" | Tiêu điểm vào tiêu đề; Tab không ra khỏi bảng; đóng → tiêu điểm về "Nhiệm vụ" (trừ "Đi tới" / "Xem nhiệm vụ") | S26 | | Chưa chạy |
| TC-077 | AC-15.3 | E2E | HV | Preset `bridge` 0/1 | 1. Đọc tên dòng 2. Hoàn thành khi bảng mở 3. Nhận thưởng | Tên "Dễ, Dạo qua cầu gỗ, 0 trên 1, cộng 30 xu, Đang làm"; vùng live thông báo thay đổi và kết quả nhận; không đọc từng phút đếm ngược | S26 | | Chưa chạy |
| TC-078 | AC-15.4 | E2E | HV | `prefers-reduced-motion: reduce` | 1. Xem huy hiệu, hộp, bảng, thông báo | Không có hoạt ảnh (animation / transition = none) | S26 | | Chưa chạy |
| TC-079 | AC-15.5 | E2E | HV | `prefers-reduced-transparency: reduce` (lần 2 `forced-colors: active`) | 1. Xem nút "Nhiệm vụ" | Nền đục ≥ 95 %, cùng vị trí / kích thước / huy hiệu | S26 | | Chưa chạy |
| TC-080 | NFR-1 | E2E | HV | 4G giả lập, 360 px | 1. Mở S26 ×10 2. Đo nút, hộp, bảng | Nút ≤ 1 s sau các nút S26; bảng mở ≤ 200 ms; tải thêm ≤ 30 KB nén | S26 | | Chưa chạy |
| TC-081 | NFR-2 | API | HV | 20 HV đồng thời (rút gọn) | 1. Ghi hoạt động, đo tới khi GET thấy tiến độ 2. Đo nhận thưởng | Tiến độ thấy ≤ 3 s p95; nhận thưởng ≤ 1 s p95 | — | | Chưa chạy |
| TC-082 | NFR-3 | API | HV | Preset cả 3 xong | 1. 50 lần: 2 yêu cầu nhận cùng một phần thưởng song song (dev reset ngày giữa các lần) | 0 lần cộng hai lần; số dư khớp lịch sử | — | | Chưa chạy |
| TC-083 | NFR-4 | API | HV | Đồng hồ 23:59:58 | 1. Gửi nhận thưởng trước và sau 00:00:00 | Trước 00:00: cộng; từ 00:00:00: 409, không cộng | — | | Chưa chạy |
| TC-084 | NFR-5 | API | — | — | 1. Chạy `node .sdd/scripts/sdd.mjs run test -- packages/shared/src/missions.test.ts` | C = 17 tổ hợp hợp lệ khi mọi nhiệm vụ đủ điều kiện (10 khi không có AI là triệu phú, 3 khi không có Chạy cùng chibi); trong 1.000 × 17 lần chọn mỗi tổ hợp xuất hiện 850 – 1.150 lần, 100 % đúng AC-2.1; 0 lần có #6 `restaurant-1` hay #11 `street-2…`; 1.000 lần với số dư 9 xu không có `quiz-5`; dưới 10 mục từ vựng ở mọi cấp: không có `run-*` hay `quiz-5` | — | | Chưa chạy |
| TC-085 | NFR-6 | API | HV | hv1 | 1. Nhận thưởng nhiệm vụ chưa xong 2. Thưởng hoàn thành khi < 3 3. Gửi trường `xu` / `progress` lạ 4. `events` place / tryOn không thuộc ngày, vượt mục tiêu, món không tồn tại 5. `POST /api/dev/missions` khi NODE_ENV=production | 1–2: 409 `MISSION_NOT_DONE`; 3: 400; 4: không đổi gì (món lạ 400); 5: không tồn tại | — | | Chưa chạy |
| TC-086 | NFR-7 | E2E | HV | axe-core trên S26 với bảng / hộp / thông báo mở, nền bản đồ trắng và đen | 1. Quét | 0 lỗi AA; nút và huy hiệu tương phản ≥ 3:1 | S26 | | Chưa chạy |
| TC-087 | NFR-8 | E2E | HV | 360 × 640, 390 × 844, 1024 × 768, 1920 × 1080 | 1. Mở bảng, đo | Không cuộn ngang; vùng chạm ≥ 44 px; 390 × 844 và 1024 × 768 thấy đủ 3 dòng + thưởng + "Làm mới sau" không cuộn; không chữ bị cắt; nút không chồng | S26 | | Chưa chạy |
| TC-088 | NFR-9 | E2E | HV | Như TC-070, 2 workspace | 1. Ghi mọi phản hồi mạng của B và GV trên S09, S10, S12, S23 – S31, T* | Không có trường nhiệm vụ của A | — | | Chưa chạy |
| TC-089 | NFR-10 | Thủ công | — | Log API khi chạy TC-005, TC-042, TC-050 | 1. Đọc log | `missions.pick`, `missions.progress`, `missions.claim`, `missions.expired` có thời điểm, mã HV, workspace, ngày, xu, kết quả; không có tên / email | — | | Thủ công |
| TC-090 | NFR-2 | Thủ công | HV | 1.000 HV đồng thời (môi trường tải) | 1. Kiểm thử tải | p95 ≤ 3 s, 100 % ≤ 10 s | — | | Thủ công |
| TC-091 | NFR-8 | Thủ công | HV | Điện thoại thật Android / iPhone | 1. Dùng nút, hộp, bảng, "Đi tới" | Dễ dùng một tay, không chồng chữ | S26 | | Thủ công |
| TC-092 | §2 | Thủ công | Chủ dự án | 30 ngày sau phát hành | 1. Tính chỉ số §2 từ log | Báo cáo tuần 8/8; mọi HV-ngày ≤ 170 xu | — | | Thủ công |
| TC-093 | NFR-7 | Thủ công | HV | Trình đọc màn hình thật (TalkBack / VoiceOver) | 1. Mở bảng, nhận thưởng | Đọc đúng tên dòng và kết quả một lần | S26 | | Thủ công |
| TC-094 | AC-12.3 | Thủ công | HV | Thiết bị thật | 1. Chơi lượt 3D khi thông báo hiện | Lượt chạy không giật / dừng | S23 | | Thủ công |
| TC-095 | AC-2.6 | API | HV | hv1; nhiệm vụ đặt bằng `POST /api/dev/missions` với `street-1@khach-san` | 1. `GET /api/missions/today` 2. Mở bảng "Nhiệm vụ hằng ngày" | Dòng "Hoàn thành chủ đề Khách sạn" · "Vừa" · "+40 xu" · "0/5", mô tả "Vào Khách sạn ở Phố giao tiếp và học hết 5 chặng của câu chuyện trong hôm nay. Mỗi chặng học xong hôm nay được tính một lần."; "Đi tới" đưa nhân vật tới cửa "Khách sạn" | S26 | [TC-095](testing/e2e/TC-095.spec.ts) | Pass |
| TC-096 | AC-3.6 | E2E | HV | như TC-095 | 1. Học chặng 1 Khách sạn 2. "Bắt đầu lại từ đầu", học lại chặng 1 3. Học chặng 2 – 5 | 1: "1/5" 2: vẫn "1/5" (chặng đã tính trong ngày không tính lại) 3: "Hoàn thành" + "Nhận thưởng"; thông báo hoàn thành trên S31 | S31, S26 | [TC-096](testing/e2e/TC-096.spec.ts) | Pass |
| TC-097 | AC-3.7 | API | HV | hv1; nhiệm vụ cũ (đặt bằng dev) `street-2@khach-san-2` qua `POST /api/dev/missions` | 1. Học chặng 3 Khách sạn (S31, cuộc gọi báo phòng có vấn đề) 2. `GET /api/missions/today` | Nhiệm vụ "Học tình huống «Báo phòng có vấn đề» ở Khách sạn" đạt 1/1 — chặng 3 tính như tình huống 2.2 | — | [TC-097](testing/e2e/TC-097.spec.ts) | Pass |
| TC-098 | AC-2.6, AC-6.2 | API | HV | hv1; preset `bridge`, `street-1@san-bay`, `quiz-5` qua `POST /api/dev/missions` | 1. `GET /api/missions/today` 2. Mở bảng "Nhiệm vụ hằng ngày" | Vừa: `street-1@san-bay`, `target` 4, `xu` 40; dòng "Hoàn thành chủ đề Sân bay" · "Vừa" · "+40 xu" · "0/4", mô tả "Vào Sân bay ở ngoại ô và học hết 4 chặng của câu chuyện trong hôm nay. Mỗi chặng học xong hôm nay được tính một lần."; trạng thái "Đang làm" + "Đi tới" | S26 | [TC-098](testing/e2e/TC-098.spec.ts) | Pass |
| TC-099 | AC-13.1, AC-13.2 | E2E | HV | Như TC-098, S26 3D, nhân vật ở quảng trường | 1. Bảng → "Đi tới" ở "Hoàn thành chủ đề Sân bay" 2. Chờ tới nơi | 1: bảng đóng, dấu đích tại cửa "Sân bay" ở ngoại ô (`[data-village].guide` = `airport`), nhân vật đi qua đường ra ngoại ô, góc nhìn đi theo, "Sân bay" được làm nổi bật 2: dừng ở cửa, dấu đích biến mất, quay về phía cửa, S31 Sân bay KHÔNG mở | S26 | [TC-099](testing/e2e/TC-099.spec.ts) | Pass |
| TC-100 | AC-3.6, AC-12.1 | E2E | HV | Như TC-098 | 1. Mở S31 Sân bay, học xong chặng 1, đọc GET 2. Học xong một chặng Ga tàu, đọc GET 3. Học xong chặng 2 – 4 Sân bay | 1: "1/4" 2: vẫn "1/4" — chặng Ga tàu không tính cho Sân bay 3: "4/4" "Hoàn thành"; trên S31 ≤ 3 giây: "Hoàn thành nhiệm vụ "Hoàn thành chủ đề Sân bay"! Mở Nhiệm vụ trên bản đồ để nhận +40 xu." | S31, S26 | [TC-100](testing/e2e/TC-100.spec.ts) | Pass |
| TC-101 | AC-2.6, AC-13.1, AC-13.5 | E2E | HV | hv1; preset `bridge`, `street-1@ga-tau-san-bay`, `quiz-5` | 1. Mở bảng 2. S26 3D: "Đi tới" ở dòng Vừa 3. Bản 2D (WebGL tắt): mở bảng, "Đi tới" | 1: "Hoàn thành chủ đề Ga tàu" · "+40 xu" · "0/3", mô tả "Vào Ga tàu ở ngoại ô và học hết 3 chặng của câu chuyện trong hôm nay. Mỗi chặng học xong hôm nay được tính một lần." 2: dấu đích tại cửa "Ga tàu" (`guide` = `station`), không phải "Sân bay"; tới nơi không mở S31 3: thẻ "Ga tàu" cuộn vào khung và có tiêu điểm, không mở | S26 | [TC-101](testing/e2e/TC-101.spec.ts) | Pass |
| TC-102 | AC-3.7, AC-13.1 | API | HV | hv1; nhiệm vụ cũ (đặt bằng dev) `street-2@ga-tau-san-bay-2`; lần 2 `street-2@ga-tau-san-bay-3` | 1. `GET /api/missions/today`, mở bảng, "Đi tới" 2. Học xong chặng 1 Sân bay (`POST /api/conversation/story/stages {"topic":"san-bay",…,"stage":1}`), GET 3. Lần 2: học xong chặng 2 Ga tàu (`topic` `ga-tau-san-bay`, `stage` 2), GET | 1: "Học tình huống «Làm thủ tục bay» ở Ga tàu" (mục tiêu 1) vẫn hiển thị, "Đi tới" tới cửa "Ga tàu" (`guide` = `station`) 2: 1/1 "Hoàn thành" — chặng 1 Sân bay tính như tình huống 8.2 3: "Học tình huống «Tàu bị trễ» ở Ga tàu" 1/1 — chặng 2 Ga tàu tính như 8.3; chặng 1 Ga tàu (8.1) không tính | S26 | [TC-102](testing/e2e/TC-102.spec.ts) | Pass |
| TC-103 | AC-2.3, AC-2.6 | API | HV | 30 HV mới đủ từ vựng, số dư 100; sau đó dời đồng hồ qua 00:00 VN 3 lần | 1. Mỗi HV `GET /api/missions/today` ở mỗi ngày (120 bộ) | Không bộ nào có `street-2…` (#11), `restaurant-1` (#6) hay `restaurant-2`; mọi Vừa `street-1@…` đều là mã chủ đề 2 – 9 (dạng "Hoàn thành chủ đề {X}"), không bao giờ mã tình huống (`…-1`, `…-2`, `…-3`) | — | [TC-103](testing/e2e/TC-103.spec.ts) | Pass |
| TC-104 | NFR-5, AC-2.6 | API | — | — | 1. Chạy `node .sdd/scripts/sdd.mjs run test -- packages/shared/src/missions.test.ts` (test "[023:NFR-5] over 8 000 picks with #7 …" và "[023:AC-2.6] … a topic drawn uniformly") | Trong 8.000 lần chọn có #7, đủ 8 chủ đề 2 – 9 (`khach-san` … `ga-tau-san-bay`, `san-bay`) và mỗi chủ đề được chọn 850 – 1.150 lần; 0 lần #7 dạng tình huống | — | [TC-104](testing/e2e/TC-104.spec.ts) | Pass |
| TC-105 | NFR-10 | API | — | Máy chủ kiểm thử (`tests/e2e/server.mjs`) ghi log ra tệp; chạy TC-005, TC-100, TC-042, TC-050 | 1. Đọc các dòng log `missions.*` của các lần chạy đó | Có `missions.pick` (3 nhiệm vụ, chủ đề đã cố định của #7, nhiệm vụ bị loại vì điều kiện), `missions.progress` (chặng được tính / không được tính cho "Hoàn thành chủ đề Sân bay" và lý do), `missions.claim` (số xu, kết quả), `missions.expired`; mỗi dòng có thời điểm, mã HV, workspace, ngày; không có họ tên hay email | — | [TC-105](testing/e2e/TC-105.spec.ts) | Pass |

## Ghi chú lần chạy

- 2026-11-30-1604 (QA, script, **chạy lại một phần** sau 68be513; commit 0a92dd4): 1 / 1 Pass — TC-105 (server kiểm thử riêng cổng 4185, `LOG_LEVEL=info`): `missions.progress` nay ghi `topic`, `stage`, `mission`, `counted`, `progress` / `target` (chặng Sân bay 1 – 4 → 1/4 … 4/4) và với chặng Ga tàu `counted: false`, `reason: "otherTopic"`. Script siết lại các kiểm tra này. Kết quả: [testing/runs/2026-11-30-1604/results.json](testing/runs/2026-11-30-1604/results.json), log `server-log.jsonl`. TC-001 – TC-094 chưa chạy.

- 2026-11-30-1500 (QA, Playwright MCP + script, **chạy một phần: TC-095 – TC-105** theo chủ dự án; commit d172c5d): 10 / 11 Pass, 1 Fail (TC-105 — dòng log `missions.progress` chỉ có `event: "stage"` và `completed`, không cho biết chặng được tính / không được tính cho "Hoàn thành chủ đề Sân bay" và lý do). Mỗi script dùng một HV mới thay cho hv1; TC-105 tự chạy server kiểm thử thứ hai (cổng 4185, `LOG_LEVEL=info`, log vào `server-log.jsonl`) vì `tests/e2e/server.mjs` cố định `LOG_LEVEL=warn`. Kết quả: [testing/runs/2026-11-30-1500/results.json](testing/runs/2026-11-30-1500/results.json). TC-001 – TC-094 không chạy lần này.

- 2026-11-30 (spec V26-62 – V26-64, implementer): theo spec 023 đã cập nhật (1558387). Viết lại TC-005, 007, 013 – 017, 019, 021, 025, 027, 048, 050, 053, 059, 060, 064, 068, 084 — bỏ các nhiệm vụ đã thôi giao làm nhiệm vụ của ngày (`restaurant-1`, `restaurant-2`, `street-1` / `street-2` dạng tình huống), dùng `street-1@<chủ đề>` và `restaurant`; S30 không còn mở nên thông báo hoàn thành chỉ kiểm tra trên S31. Thêm TC-098 – TC-105: "Hoàn thành chủ đề Sân bay" (0/4, "Đi tới" → "Sân bay"), "Hoàn thành chủ đề Ga tàu" ("Đi tới" → "Ga tàu"), nhiệm vụ cũ của chủ đề 8 tính theo chặng Sân bay / Ga tàu, #11 không bao giờ được chọn, phân bố 8 chủ đề (NFR-5), log (NFR-10 trước chỉ có dòng Thủ công). Khách sạn 5 chặng: TC-095, TC-096.

- 2026-11-29 (V26-61, implementer): TC-095 – TC-097 thêm cho nhiệm vụ "Hoàn thành chủ đề {X}" và nhiệm vụ cũ của chủ đề vừa chuyển.

<!-- Mới nhất ở trên. -->
