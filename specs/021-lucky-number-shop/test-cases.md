---
feature: 021
generated: 2026-11-09
last_run: —
---

# Test cases — 021 Cửa hàng số may mắn

<!--
Viết bởi /module 021 (trước khi code, cập nhật lại khi code xong); trạng thái do /test-module 021 ghi sau mỗi lần chạy.
Mỗi AC có ≥ 1 test case E2E hoặc API; NFR kiểm được cũng vậy. Câu chữ mong đợi đúng như spec.md §7.
-->

## Tóm tắt

| Tổng | Pass | Fail | Bị chặn | Chưa chạy | Thủ công | Lần chạy cuối |
|------|------|------|---------|-----------|----------|---------------|
| 85 | 0 | 0 | 0 | 83 | 2 | — |

## Dữ liệu và tài khoản dùng chung

- **Tài khoản (seed):** GV **Cô Lan** `lan@sat.dev` / `LanHSK2026`; HV `hv1…hv3@sat.dev` / `HocVien2026`. Đăng nhập nhanh
  `POST /api/dev/session {"role":"GV"}` hoặc `{"role":"HV","userId":"<id>"}`. **HV mới:** GV `POST /api/students
  {"displayName","email":"hv+<số>@sat.dev"}` → `POST /api/students/<id>/activate` → phiên HV. Mỗi test dùng HV mới khi cần trạng
  thái sạch (hộp "Cách chơi" tự mở lần đầu: bấm "Tôi đã hiểu" trước các bước khác — gọi tắt **đóng Cách chơi**). **Workspace B:**
  GV thứ hai đăng ký ở A02 (`DELETE /api/dev/throttles` trước), HV của B tạo bằng phiên GV B.
- **S28** = `/giai-tri/so-may-man`. Trạng thái để kiểm tra: phần tử `[data-lucky]` (JSON: `status`, `openDay`, `latest` = `{day,
  status: none|drawing|done}`, `selected`, `tickets`, `offsetMs`); ô số `[data-n="38"]` (thuộc tính, không phải chữ hiển thị).
- **W(n)** = `POST /api/dev/game/wallet {"balance":n}` bằng phiên HV (không ghi giao dịch).
- **Đồng hồ máy chủ** (chung cho cả máy chủ): `GET /api/lucky` → `now` (ISO) → **đặt giờ hh:mm:ss** = `POST /api/dev/clock
  {"advanceMs": <tới lần kế tiếp của hh:mm:ss giờ VN>}`; **sang ngày** = advance 86.400.000; `DELETE /api/dev/clock` khi xong.
  Đồng hồ thiết bị: `page.clock`.
- **Quay số (chỉ dev / test):** **Preset(a…j)** = `POST /api/dev/lucky/preset {"numbers":[10 số]}` (phiên HV hoặc GV của workspace)
  → lần quay số **đang mở lúc gọi** của workspace dùng 10 số này (gọi trước 20:00 của ngày đó; phản hồi `{ day }`); **Quét** = `POST /api/dev/lucky/sweep` (chạy ngay một lượt quay + trả thưởng, cả khi
  đang Ngừng, không chờ 3 giây sau 20:00; bình thường máy chủ tự chạy mỗi 5 giây, bắt đầu 3 giây sau 20:00); **Ngừng** / **Chạy lại** = `POST /api/dev/lucky/pause
  {"paused":true|false}` (giả lập hệ thống không hoạt động: không quay, không trả thưởng); **Dữ liệu HV** = `GET
  /api/dev/lucky/data?userId=<id>` (phiên GV) → số vé đang chờ, kết quả, cờ "Cách chơi" của HV đó.
- **Mua qua API:** `POST /api/lucky/tickets {"day":"<openDay>","numbers":[…],"requestId":"<uuid v4>"}` (phiên HV).
- **Lưu ý khi dời đồng hồ:** phiên GV hết hạn sau 8 giờ (đồng hồ máy chủ) — tạo phiên GV mới (`POST /api/dev/session`) sau khi dời
  xa. Lần đầu mở S26 có hộp "Quy tắc trò chuyện" (020) — bấm "Tôi đã hiểu". Tên lơ lửng của tòa nhà nằm dưới thanh trên cùng thì
  ẩn (019) — kéo bản đồ hoặc Tab tới tên đó (tiêu điểm làm nó hiện) rồi Enter.
- **"Lịch sử xu"** = mở S26 `/giai-tri` → "Lịch sử xu". Màn hình chưa có trong prototype — spec.md là chuẩn.

## Danh sách test case

| TC | AC / NFR | Loại | Vai trò | Tiền điều kiện | Các bước | Kết quả mong đợi | Màn hình | Script | Trạng thái |
|----|----------|------|---------|----------------|----------|------------------|----------|--------|------------|
| TC-001 | AC-1.1 | E2E | HV | HV mới, W(1250), đóng Cách chơi | 1. Mở S28 ở 390×844 rồi 1280×800 | Toàn cửa sổ: không thanh tab, thanh bên, thanh đầu trang HV hay nút giỏ hàng; tiêu đề "Cửa hàng số may mắn"; "Quay lại" góc trên trái; "Số dư: 1.250 xu" góc trên phải; nút "Lịch sử quay số", "Cách chơi" | S28 | | Chưa chạy |
| TC-002 | AC-1.2 | E2E | HV | HV mới không thuộc lớp nào, W(200) | 1. Mở S28, đóng Cách chơi 2. Chọn 一 → "Mua" → "Xác nhận mua" | Dùng được như mọi HV: "Đã mua 1 số cho lần quay số 20:00 · {ngày}." | S28 | | Chưa chạy |
| TC-003 | AC-1.3 | E2E | Khách | Chưa đăng nhập | 1. Mở `/giai-tri/so-may-man` 2. Đăng nhập hv1 | Chuyển tới A01 (`returnTo`), sau đăng nhập mở lại S28 | A01, S28 | | Chưa chạy |
| TC-004 | AC-1.4 | E2E | GV | Phiên GV Cô Lan | 1. Mở `/giai-tri/so-may-man` 2. `GET /api/lucky` | A05 "Không tìm thấy nội dung bạn yêu cầu.", không số dư / số / vé; API 404 `NOT_FOUND` | A05 | | Chưa chạy |
| TC-005 | AC-1.5 | E2E | HV | HV mới, W(500) | 1. S26 → mục "Cửa hàng số may mắn" (danh sách) 2. Chọn 二, 三 → "Quay lại" 3. Mở lại S28 4. Chọn 四 → nút quay lại của trình duyệt 5. Mở S28 bằng đường dẫn → "Quay lại" | Bước 2, 4, 5 về S26 "Giải trí"; bước 3 không ô nào đang chọn; không trừ xu | S28, S26 | | Chưa chạy |
| TC-006 | AC-1.6 | E2E | HV | hv2 | 1. `page.route('**/api/lucky', r => r.abort())` 2. Mở S28 3. Bỏ chặn → "Thử lại" | Bước 2: "Không tải được Cửa hàng số may mắn. Vui lòng thử lại." + "Thử lại", không "0 xu", không vé / kết quả thay thế, "Mua" tắt hoặc không có; bước 3: S28 đầy đủ | S28 | | Chưa chạy |
| TC-007 | AC-2.1 | E2E | HV | hv2; HV của workspace B | 1. Mở S26 (3D) ở 1280×800 và 390×844 2. Tìm tên lơ lửng "Cửa hàng số may mắn" 3. Lặp với HV workspace B | Đúng một công trình "Cửa hàng số may mắn", ngoài lô Khu trò chơi, sát bên "Cửa hàng" trên cùng con phố, cửa quay ra phố; tên không chồng tên nào khác (hộp bao); cùng vị trí ở workspace B | S26 | | Chưa chạy |
| TC-008 | AC-2.2 | E2E | HV | hv2 | 1. S26 → chạm tên / tòa "Cửa hàng số may mắn" (không kéo) 2. Quay lại S26 (nhân vật đứng trước cửa) → chạm lại | Nhân vật đi tới điểm trước cửa, công trình được làm nổi bật khi đi, tới nơi mở S28 ngay (không màn hình đang tải, không sảnh chờ); lần 2 mở ngay | S26, S28 | | Chưa chạy |
| TC-009 | AC-2.3 | E2E | HV | hv2; trình duyệt tắt WebGL (bản 2D) | 1. S26 3D: Tab tới danh sách tương đương 2. Mục cuối 3. Chọn 4. Bản 2D: thẻ cuối → chọn | Mục / thẻ "Cửa hàng số may mắn" đứng sau mọi công trình của 019, mô tả "Chọn số may mắn bằng tiếng Trung, quay số lúc 20:00 mỗi ngày."; chọn → S28 ngay | S26, S28 | | Chưa chạy |
| TC-010 | AC-2.4 | E2E | HV | hv2 | 1. Chạm công trình → S28 → "Quay lại" 2. Mở S28 từ mục danh sách → "Quay lại" | Bước 1: nhân vật đứng trước cửa "Cửa hàng số may mắn", quay lưng về cửa, phóng to 50 %, nhân vật ở giữa, tiêu điểm ở công trình (tên lơ lửng); bước 2: tiêu điểm ở mục danh sách | S26 | | Chưa chạy |
| TC-011 | AC-2.5 | E2E | HV | hv2 | 1. S26 → "Chỉ đường" ở 360×640, 1280×720, 1920×1080 | 6 dòng: 5 điểm đến của 019 theo thứ tự rồi "Số may mắn" với biểu tượng 3D cửa hiệu; đủ 6 dòng không cần cuộn ở cả ba cỡ | S26 | | Chưa chạy |
| TC-012 | AC-2.6 | E2E | HV | hv2, nhân vật ở quảng trường | 1. "Chỉ đường" → "Số may mắn" | Nhân vật đi tới điểm trước cửa, công trình nổi bật khi đi, tới nơi quay về phía cửa; S28 không mở | S26 | | Chưa chạy |
| TC-013 | AC-3.1 | E2E | HV | hv2 | 1. Mở S28 2. Đọc chữ Hán + pinyin của 100 ô theo `data-n` | Khớp đủ 100 dòng bảng "100 số may mắn" (§7); không ô nào có 两 | S28 | | Chưa chạy |
| TC-014 | AC-3.2 | E2E | HV | hv2 | 1. Đọc pinyin ô 2, 10, 12, 20, 32, 99, 100 | "èr", "shí", "shí'èr", "èrshí", "sānshí'èr", "jiǔshíjiǔ", "yìbǎi" — chữ thường, viết liền | S28 | | Chưa chạy |
| TC-015 | AC-3.3 | E2E | HV | HV mới, W(1000), Preset(1–10), đã mua 一, 十一 rồi có kết quả | 1. Đọc chữ hiển thị (innerText bỏ các phần tử `.sr-only` — chỉ dành cho trình đọc màn hình; title, chú thích khi rê chuột / tiêu điểm) của lưới, hộp xác nhận, "Vé của tôi", "Kết quả mới nhất", hộp kết quả, "Lịch sử quay số" | Không có chữ số Ả Rập nào biểu thị số may mắn; số dư, giá, số lượng, ngày, giờ vẫn là chữ số | S28 | | Chưa chạy |
| TC-016 | AC-3.4 | E2E | HV | hv2 | 1. Đọc tên đọc được của ô 38 2. Chọn nó 3. Sau khi mua / có kết quả đọc lại | "Số 38, 三十八, sānshíbā" (chữ Hán `lang="zh-Hans"`, pinyin đánh dấu tiếng Trung), rồi ", Đã chọn" / ", Đã mua" / ", Trúng" / ", Trượt" đúng chỗ; "Số 38" không hiển thị | S28 | | Chưa chạy |
| TC-017 | AC-3.5 | E2E | HV | HV mới, W(500) | 1. Chọn 三十八, 八, 十八 → "Mua" 2. Xác nhận 3. Xem "Vé của tôi" và kết quả sau quay | Hộp, vé, số trúng thưởng đều xếp tăng dần (八, 十八, 三十八) | S28 | | Chưa chạy |
| TC-018 | AC-4.1 | E2E | HV | hv2 | 1. Mở S28 | Phần "Chọn số may mắn" có 100 ô theo thứ tự 1 → 100 (trái → phải, trên → dưới), không ô nào đang chọn | S28 | | Chưa chạy |
| TC-019 | AC-4.2 | E2E | HV | hv2 | 1. Mở S28 ở 1280, 768, 767, 390 px rộng | ≥ 768 px: 10 cột (一 … 十 cùng hàng đầu); < 768 px: 5 cột (一 … 五 hàng đầu), 20 hàng | S28 | | Chưa chạy |
| TC-020 | AC-4.3 | E2E | HV | hv2 | 1. Mở S28 ở 1280×800 và 1920×1080 | Lưới bên trái, cột phải có thông tin lần quay số, thanh chọn số, "Vé của tôi", "Kết quả mới nhất"; lưới ≥ 55 %, cả hai ≥ 90 % chiều rộng cửa sổ | S28 | | Chưa chạy |
| TC-021 | AC-4.4 | E2E | HV | HV mới, W(2000) | 1. Xem thanh chọn số 2. Chọn 3 ô 3. Chọn đủ 10 4. Mua 4 số, xem lại 5. Ở 390 và 1023 px cuộn trang | "Đã chọn 0/10", "Tổng: 0 xu", "Mua" tắt → "Đã chọn 3/10", "Tổng: 300 xu" → "Tổng: 1.000 xu" → sau mua 4: "Đã chọn 0/6"; < 1024 px thanh luôn ở cạnh dưới | S28 | | Chưa chạy |
| TC-022 | AC-4.5 | E2E | HV | hv2 | 1. Mở S28 ở 390×844, cuộn từ đầu tới cuối | Thứ tự: thông tin lần quay số, "Kết quả mới nhất", lưới "Chọn số may mắn", "Vé của tôi", nút "Lịch sử quay số" và "Cách chơi" | S28 | | Chưa chạy |
| TC-023 | AC-5.1 | E2E | HV | hv2 | 1. Chạm 一 2. Nhấp 二 3. Tiêu điểm 三 → Enter 4. Tiêu điểm 四 → Space | Mỗi ô thành đã chọn với dấu hiệu không chỉ màu (biểu tượng ✓ / viền); "Đã chọn 4/10", "Tổng: 400 xu" | S28 | | Chưa chạy |
| TC-024 | AC-5.2 | E2E | HV | hv2, đã chọn 一, 二 | 1. Chạm lại 一 | 一 bỏ chọn; "Đã chọn 1/10", "Tổng: 100 xu" | S28 | | Chưa chạy |
| TC-025 | AC-5.3 | E2E | HV | hv2 | 1. Chọn 10 ô 2. Chọn ô thứ 11 | Ô 11 không được chọn, 10 ô giữ nguyên, "Mỗi lần quay số bạn chỉ mua được tối đa 10 số." | S28 | | Chưa chạy |
| TC-026 | AC-5.4 | E2E | HV | HV mới, W(500) | 1. Mua 一, 二, 三 2. Chạm 一 | 3 ô "Đã mua" (biểu tượng + tên đọc được), không chọn được; "Bạn đã mua 3/10 số cho lần quay số này." | S28 | | Chưa chạy |
| TC-027 | AC-5.5 | E2E | HV | HV mới, W(1000) | 1. Mua 10 số 2. Chạm một ô khác | Không ô nào chọn được, "Mua" tắt, "Bạn đã mua đủ 10 số cho lần quay số này. Hãy chờ kết quả lúc 20:00." | S28 | | Chưa chạy |
| TC-028 | AC-6.1 | API | HV | hv2 | 1. Đặt giờ 19:59:50 → `GET /api/lucky` 2. Advance 15 000 → `GET /api/lucky` | Bước 1 `open.day` = hôm nay (VN); bước 2 = ngày mai | — | | Chưa chạy |
| TC-029 | AC-6.2 | E2E | HV | hv2 | 1. Đặt giờ 15:00:00, mở S28 2. `page.clock` thiết bị +10 phút, tải lại 3. Đặt giờ 20:00:05, tải lại | "Quay số lúc 20:00", "Hôm nay · {dd/MM/yyyy}", "Còn 05:00:00" (±1 s) cả khi đồng hồ thiết bị lệch; bước 3 "Ngày mai · {ngày mai}" | S28 | | Chưa chạy |
| TC-030 | AC-6.3 | E2E | HV | HV mới, W(500), Ngừng | 1. Đặt giờ 19:59:50, mở S28 2. Mua 一, 二; chọn 三 3. Chờ đồng hồ về 0 | Ngay khi về 0: "Ngày mai · …", lưới bỏ "Đã mua" của 一, 二, 三 vẫn đang chọn, "Kết quả mới nhất" có "Đang quay số…" với 一, 二 dưới "Số của bạn" | S28 | | Chưa chạy |
| TC-031 | AC-7.1 | E2E | HV | hv2, W(1000), giờ 15:00 | 1. Chọn 三十八, 八, 十八 → "Mua" | Hộp "Xác nhận mua số": "Lần quay số: 20:00 · {ngày}", 3 số, "3 số × 100 xu = 300 xu", "Mỗi số trúng nhận 1.000 xu.", "Xu được trừ ngay khi xác nhận và không được hoàn lại.", "Hủy", "Xác nhận mua" | S28 | | Chưa chạy |
| TC-032 | AC-7.2 | E2E | HV | như TC-031 | 1. "Hủy" 2. `GET /api/lucky` | Hộp đóng, 3 ô vẫn chọn, số dư không đổi, không vé | S28 | | Chưa chạy |
| TC-033 | AC-7.3 | E2E | HV | HV mới, W(1250), giờ 15:00 | 1. Chọn 八, 十八, 三十八 → "Mua" → "Xác nhận mua" 2. "Lịch sử xu" | "Đã mua 3 số cho lần quay số 20:00 · {ngày}.", "Số dư: 950 xu", 3 ô "Đã mua", "Vé của tôi" 3 số, "Đã chọn 0/7"; "Lịch sử xu" đúng một dòng "Mua số may mắn (3 số)" −300 xu | S28, S26 | | Chưa chạy |
| TC-034 | AC-7.4 | E2E | HV | HV mới, W(350) | 1. Chọn 4 ô | "Mua" tắt, "Bạn cần thêm 50 xu để mua các số đã chọn." | S28 | | Chưa chạy |
| TC-035 | AC-7.5 | E2E | HV | HV mới, W(99) | 1. Mở S28 2. Chọn 一 3. Bỏ chọn; mở "Lịch sử quay số", "Cách chơi" | Bước 1 "Bạn cần ít nhất 100 xu để mua một số. Chơi trò chơi để nhận thêm xu."; vẫn chọn được ô (bước 2 hiện "Bạn cần thêm 1 xu…"), các phần khác mở được | S28 | | Chưa chạy |
| TC-036 | AC-8.1 | E2E | HV | HV mới, W(500), hai thẻ A, B cùng mở S28 | 1. A: chọn 一 – 五 → mua 2. B (không tải lại): chọn 六 → "Mua" → "Xác nhận mua" | B: "Bạn không đủ xu để mua các số này.", số dư hiển thị thành "Số dư: 0 xu", không thêm vé | S28 | | Chưa chạy |
| TC-037 | AC-8.2 | E2E | HV | HV mới, W(1000), thẻ A, B | 1. A mua 三十八 2. B (chưa tải lại) chọn 三十八, 四十 → mua | B: "Một số bạn chọn đã được mua trước đó cho lần quay số này. Danh sách đã được cập nhật.", 三十八 "Đã mua" và bỏ chọn, 四十 vẫn chọn, không trừ xu | S28 | | Chưa chạy |
| TC-038 | AC-8.3 | E2E | HV | HV mới, W(2000), đã có 5 vé, thẻ A, B | 1. B chọn 5 số ("Đã chọn 5/5") 2. A mua thêm 2 số 3. B mua | B: "Mỗi lần quay số bạn chỉ mua được tối đa 10 số. Bạn còn mua được 3 số.", "Vé của tôi" 7 số, thanh chọn số cập nhật, không trừ xu | S28 | | Chưa chạy |
| TC-039 | AC-8.4 | E2E | HV | HV mới, W(500) | 1. Đặt giờ 19:59:45, mở S28, chọn 一 → "Mua" (hộp mở) 2. Advance 20 000 3. "Xác nhận mua" | "Lần quay số ngày {hôm nay} đã đóng lúc 20:00. Hãy mua lại cho lần quay số ngày {ngày mai}.", không trừ xu, không vé cho ngày nào, 一 vẫn chọn, S28 chuyển sang "Ngày mai" | S28 | | Chưa chạy |
| TC-040 | AC-8.5 | API | HV | HV mới, W(1000) | 1. Gửi cùng một yêu cầu mua (cùng `requestId`) 5 lần 2. Gửi song song 2 yêu cầu khác `requestId` từ 2 thẻ: [1–6] và [5–9] 3. Trên giao diện bấm "Xác nhận mua" 2 lần liền | Bước 1: một lần trừ, một bộ vé, một dòng "Lịch sử xu"; bước 2: không bao giờ hai vé cùng số hay > 10 vé, số dư không âm; bước 3: trừ một lần | S28 | | Chưa chạy |
| TC-041 | AC-8.6 | E2E | HV | HV mới, W(500) | 1. Chặn `POST **/api/lucky/tickets` (abort) → mua 一 2. Bỏ chặn; chặn chỉ phản hồi (`route.fetch()` rồi `abort`) → mua 二 3. Tải lại 4. Mua lại 二 | Bước 1: "Chưa mua được. Vui lòng thử lại.", 一 vẫn chọn, số dư / vé không đổi; bước 3: số dư và vé đúng như đã ghi (có 二); bước 4: bị từ chối theo AC-8.2, không trừ lần hai | S28 | | Chưa chạy |
| TC-042 | AC-9.1 | E2E | HV | HV mới, W(1000) | 1. Mua 3 số 2. Mua thêm 1 số qua API (thẻ khác) 3. Tải lại S28 | "Vé của tôi": "Lần quay số 20:00 · {ngày}", các số, "3/10 số · 300 xu" → sau tải lại 4 số, "4/10 số · 400 xu" | S28 | | Chưa chạy |
| TC-043 | AC-9.2 | E2E | HV | HV mới | 1. Mở S28 | "Vé của tôi": "Bạn chưa mua số nào cho lần quay số này." | S28 | | Chưa chạy |
| TC-044 | AC-10.1 | API | HV | hv2 không có vé | 1. Đặt giờ 20:00:05 → Quét 2. `GET /api/lucky/history` | Có lần quay số hôm nay với 10 số trúng thưởng dù không ai mua; mỗi ngày đúng một lần (Quét lại không thêm) | — | | Chưa chạy |
| TC-045 | AC-10.2 | API | HV | hv1, hv2 (cùng workspace), HV workspace B | 1. Sau một lần quay số, `GET /api/lucky` của cả ba | 10 số khác nhau trong 1 – 100; hv1 và hv2 cùng 10 số; workspace B có bộ riêng | — | | Chưa chạy |
| TC-046 | AC-10.3 | API | HV | hv2, Ngừng | 1. Trước 20:00: ghi mọi phản hồi `/api/lucky*` 2. Đặt giờ 20:01 (vẫn Ngừng): ghi lại 3. Chạy lại → Quét | Bước 1, 2: không phản hồi nào có số trúng thưởng của ngày đó (`latest.winners` null / "drawing"); chỉ sau bước 3 mới có | — | | Chưa chạy |
| TC-047 | AC-10.4 | API | HV | HV mới, W(500) | 1. Đặt giờ 19:59:58 → mua 一 qua API 2. Đặt giờ 20:00:01 → mua 二 cho hôm nay 3. Quét → `GET /api/lucky` | 一 thuộc lần hôm nay (có trong kết quả); 二 bị từ chối `LUCKY_DRAW_CLOSED`, không có trong lần đó | — | | Chưa chạy |
| TC-048 | AC-10.5 | API | HV | sau một lần quay số có vé | 1. Ghi số trúng thưởng và kết quả 2. Quét lại; Ngừng / Chạy lại; Quét | Số trúng thưởng, "Trúng" / "Trượt" và số dư không đổi | — | | Chưa chạy |
| TC-049 | AC-10.6 | E2E | HV | HV mới, W(500) | 1. Mua 一, 二 lúc 15:00 2. Ngừng → đặt giờ 20:10 3. Mở S28 4. Chạy lại (chờ ≤ 5 phút hoặc Quét) 5. Ngừng → sang ngày 2 lần → Chạy lại | Bước 3 "Đang quay số…"; bước 4 kết quả kèm "Quay muộn lúc 20:1x ngày {ngày}"; bước 5 hai lần quay số bị lỡ đều có, theo thứ tự ngày, mỗi lần một lần | S28 | | Chưa chạy |
| TC-050 | AC-11.1 | E2E | HV | HV mới, W(500), mua 八, 十八, 三十八; Preset(38 + 9 số khác không có 8, 18) | 1. Đặt giờ 20:00:05 → Quét 2. Mở S28 | 三十八 "Trúng"; 八, 十八 "Trượt" | S28 | | Chưa chạy |
| TC-051 | AC-11.2 | E2E | HV | HV mới, W(500), mua 一, 二, 三; Preset(1, 2, 3, …) | 1. Đăng xuất 2. Đặt giờ 20:00:05 → Quét 3. Đăng nhập, mở S26 → "Lịch sử xu" | Số dư 200 + 3.000 = 3.200 xu; đúng một dòng "Trúng số may mắn (3 số)" +3.000 xu | S26 | | Chưa chạy |
| TC-052 | AC-11.3 | API | HV | HV mới, W(300), 3 vé, 1 vé trúng (Preset) | 1. Quét 2. Quét lại 2 lần | Cộng đúng 1.000 xu một lần (số dư 1.000); vé trượt không cộng | — | | Chưa chạy |
| TC-053 | AC-11.4 | E2E | HV | HV mới, W(1000) | 1. Mở sảnh "Chạy cùng chibi" (S27) ghi "Hôm nay: x/300 xu" 2. Mua 10 số, trúng ≥ 1 (Preset), Quét 3. Mở lại S27 | "Hôm nay" không đổi; tiền thưởng (> 300 xu) cộng đủ | S27 | | Chưa chạy |
| TC-054 | AC-12.1 | E2E | HV | 3 HV mới: A có vé trúng 1 số, B có vé không trúng, C không vé (Preset) | 1. Quét 2. Mỗi HV mở S28, đóng hộp kết quả | "Kết quả mới nhất": "Quay số 20:00 · {ngày}", "Số trúng thưởng" 10 số, "Số của bạn" có "Trúng" / "Trượt"; A "Bạn trúng 1 số: +1.000 xu", B "Lần này bạn chưa trúng số nào.", C "Bạn không mua số nào ở lần quay số này." | S28 | | Chưa chạy |
| TC-055 | AC-12.2 | E2E | HV | HV mới có 2 vé, Ngừng | 1. Đặt giờ 20:00:30, mở S28 2. Chạy lại (không tải lại trang) | Bước 1: "Quay số 20:00 · {ngày}", "Đang quay số…", 2 vé dưới "Số của bạn" không nhãn, không số trúng thưởng; bước 2: kết quả hiện ≤ 30 giây không cần tải lại | S28 | | Chưa chạy |
| TC-056 | AC-12.3 | E2E | HV | Workspace B tạo lúc 21:00 (đặt giờ 21:00 rồi GV B đăng ký), HV của B | 1. HV B mở S28 | "Chưa có lần quay số nào. Lần quay số đầu tiên lúc 20:00 · {ngày mai}." | S28 | | Chưa chạy |
| TC-057 | AC-12.4 | E2E | HV | HV mới mua 八, 十八, 三十八; Preset có 38 | 1. Quét → mở S28 2. "Đóng" → tải lại 3. Mở S28 ở ngữ cảnh khác (máy khác) 4. Hôm sau mua 1 số không trúng, mở S28 lúc 19:59:50 và để mở qua 20:00 + Quét | Bước 1 hộp "Kết quả quay số 20:00 · {ngày}": 10 số, vé + "Trúng" / "Trượt", "Chúc mừng! Bạn trúng 1 số.", "+1.000 xu đã được cộng vào ví.", "Đóng"; bước 2, 3 không hộp; bước 4 hộp hiện khi kết quả có, "Lần này bạn chưa trúng số nào. Chúc bạn may mắn lần sau!" | S28 | | Chưa chạy |
| TC-058 | AC-12.5 | E2E | HV | HV mới, W(1000) | 1. Lặp 8 ngày: mua 1 số ở vài ngày, sang ngày lúc 20:00:05 → Quét (1 ngày Ngừng để có quay muộn) 2. "Lịch sử quay số" | Tối đa 7 lần mới nhất trước: "Quay số 20:00 · {ngày}" (+ "Quay muộn lúc …" khi có), 10 số, vé "Trúng" / "Trượt", "+1.000 xu" / "Không trúng" / "Bạn không mua số nào."; "Đóng" | S28 | | Chưa chạy |
| TC-059 | AC-12.6 | E2E | HV | HV của workspace mới (chưa có lần quay số) | 1. "Lịch sử quay số" | "Chưa có lần quay số nào." | S28 | | Chưa chạy |
| TC-060 | AC-13.1 | E2E | HV | như TC-057 sau khi trúng | 1. S26 → "Lịch sử xu" | "Mua số may mắn (3 số)" "−300 xu" và "Trúng số may mắn (1 số)" "+1.000 xu", mỗi dòng có "dd/MM/yyyy HH:mm" và "Số dư {n} xu"; vé trượt không thêm dòng | S26 | | Chưa chạy |
| TC-061 | AC-13.2 | API | HV | HV mới, W(1000), VOC30 (018) | 1. Gửi song song: mua 5 số (500), mua một món Cửa hàng, đặt cược 018 400 xu | Mỗi thao tác áp dụng đúng một lần hoặc bị từ chối; số dư cuối = 1000 − các khoản bị trừ thành công; không âm | — | | Chưa chạy |
| TC-062 | AC-13.3 | E2E | HV | HV mới, W(500) | 1. Mua 2 số trên S28 2. Mở S26, S24, sảnh S27, S25 3. Trúng (Preset + Quét) khi S28 đang mở | Bước 2 đều "300 xu"; bước 3 số dư S28 tăng khi kết quả hiện; định dạng "{n} xu" có dấu chấm | S28, S26, S24, S25, S27 | | Chưa chạy |
| TC-063 | AC-13.4 | API | HV | HV có vé | 1. Tìm nút hủy / đổi / hoàn trên S28 2. `DELETE /api/lucky/tickets`; mua cho ngày kia; thêm trường `price` / `payout` vào yêu cầu | Không có cách hủy / đổi / hoàn; API 404 / 400 `VALIDATION_ERROR`, ví và vé không đổi | S28 | | Chưa chạy |
| TC-064 | AC-14.1 | E2E | HV | HV mới | 1. Mở S28 2. "Tôi đã hiểu" → tải lại 3. Ngữ cảnh khác cùng HV | Bước 1 hộp "Cách chơi" 5 dòng đúng bảng §7 theo thứ tự + "Tôi đã hiểu"; bước 2, 3 không tự hiện | S28 | | Chưa chạy |
| TC-065 | AC-14.2 | E2E | HV | hv2 | 1. "Cách chơi" 2. "Tôi đã hiểu" | Hộp với cùng 5 dòng; đóng được | S28 | | Chưa chạy |
| TC-066 | AC-15.1 | API | HV | hv1 và hv2 cùng mua 三十八 | 1. `GET /api/lucky`, `/history` của hv2 | Chỉ vé của hv2; không trường nào cho biết số người mua / trúng hay vé của hv1 | — | | Chưa chạy |
| TC-067 | AC-15.2 | E2E | GV, HV | hv1 có vé và kết quả; HV workspace B | 1. GV mở T01, T04, T11, T15, T23 – T28 2. HV mở S09, S12, S26 thành phố + "Kênh chung" 3. HV B mở S28 | Không màn hình nào có vé / kết quả / số trúng thưởng của 021; HV B thấy số trúng thưởng khác | T01, S09, S26 | | Chưa chạy |
| TC-068 | AC-15.3 | API | HV | hv2; HV workspace B có kết quả ngày D | 1. `POST /api/lucky/results/<D>/seen` bằng HV không có kết quả ngày D 2. `…/results/abc/seen` 3. `…/results/2099-01-01/seen` | Cả ba: 404 với cùng `code` và `message` | — | | Chưa chạy |
| TC-069 | AC-15.4 | E2E | GV, HV | HV mới có 5 vé, Preset có 1 vé của HV | 1. GV khóa HV (T11) lúc 19:00 2. Đặt giờ 20:00:05 → Quét 3. GV mở khóa → HV mở S28 | Vé được quay, +1.000 xu đã vào ví, kết quả hiển thị | T11, S28 | | Chưa chạy |
| TC-070 | AC-15.5 | API | GV | HV mới có 3 vé | 1. GV xóa HV lúc 19:00 2. Dữ liệu HV 3. Đặt giờ 20:00:05 → Quét → Dữ liệu HV | Ngay sau xóa và sau quay: 0 vé chờ, 0 kết quả, không thưởng | — | | Chưa chạy |
| TC-071 | AC-16.1 | E2E | HV | hv2 | 1. Tab từ đầu trang tới cuối 2. Trong lưới: →, ↓, ←, ↑, Home, End ở 1280 (10 cột) và 390 (5 cột) 3. Enter / Space | Lưới là một điểm dừng Tab; mũi tên sang ô kề theo bố cục hiển thị (↓ từ 一 tới 十一 ở 10 cột, tới 六 ở 5 cột); Home / End tới đầu / cuối hàng; Enter / Space chọn / bỏ chọn | S28 | | Chưa chạy |
| TC-072 | AC-16.2 | E2E | HV | hv2 | 1. Chọn một ô 2. Gây các thông báo REQ-5 / REQ-7 / REQ-8 3. Kết quả hiện khi S28 đang mở 4. Kiểm tra đồng hồ | Vùng `aria-live` nhận "Đã chọn 1/10", từng thông báo và việc có kết quả; đồng hồ đếm ngược không nằm trong vùng thông báo | S28 | | Chưa chạy |
| TC-073 | AC-16.3 | E2E | HV | HV mới có vé đã có kết quả | 1. Mở từng hộp: "Xác nhận mua số", "Lịch sử quay số", "Cách chơi" (nút), hộp kết quả và "Cách chơi" tự mở 2. Tab nhiều lần 3. Esc | Tiêu điểm ở tiêu đề hộp, Tab không ra ngoài hộp, Esc như "Hủy" / "Đóng" / "Tôi đã hiểu"; tiêu điểm về nút đã mở, hoặc về tiêu đề "Cửa hàng số may mắn" khi hộp tự mở | S28 | | Chưa chạy |
| TC-074 | AC-16.4 | E2E | HV | hv2; `emulateMedia({ reducedMotion: 'reduce' })` | 1. Chọn ô, mở / đóng hộp, có kết quả | Không hoạt ảnh (transition / animation 0 s); mọi chức năng vẫn dùng được | S28 | | Chưa chạy |
| TC-075 | NFR-1 | E2E | HV | hv2; 390 px; mạng 4G giả lập (CDP 10 Mbps, 40 ms) | 1. Mở S28 (đo tới khi lưới + "Vé của tôi" + "Kết quả mới nhất" hiện) 2. Đo dung lượng tải thêm 3. Từ S26 chọn mục danh sách → đo tới khi S28 bắt đầu hiện | ≤ 2 giây; ≤ 300 KB sau nén ngoài phần S26; ≤ 1 giây | S28 | | Chưa chạy |
| TC-076 | NFR-2 | E2E | HV | hv2, W(500) | 1. Đo chạm ô → trạng thái 2. "Xác nhận mua" → "Đã mua…" 3. Bấm nút → hộp mở | ≤ 100 ms; ≤ 1 giây; ≤ 100 ms (một người dùng; tải 1.000 HV là kiểm thử tải riêng) | S28 | | Chưa chạy |
| TC-077 | NFR-3 | Thủ công | — | Môi trường kiểm thử tải | 1. 1.000 workspace, một workspace 300 HV × 10 vé, tới 20:00 | Mọi lần quay số + thưởng xong p95 ≤ 60 giây, 100 % ≤ 5 phút; S28 hiện kết quả ≤ 30 giây sau khi xong | — | | Thủ công |
| TC-078 | NFR-4 | E2E | HV | HV mới, W(5000) | 1. Đồng hồ thiết bị lệch +10 phút → đếm ngược so với `now` máy chủ 2. 50 lần mua qua API quanh 19:59:58 – 20:00:02 (đồng hồ máy chủ) | Lệch ≤ 1 giây; 0 lần mua nhận từ 20:00:00 được tính vào hôm nay, 0 lần mua thành công trước 20:00:00 bị bỏ | S28 | | Chưa chạy |
| TC-079 | NFR-5 | API | HV | HV mới, W(3000) | 1. 20 yêu cầu mua song song cho cùng lần quay số 2. 50 yêu cầu trộn mua số / mua món / đặt cược 3. Gửi lại yêu cầu 20 lần | ≤ 10 vé, không trùng số, số dư không âm, tổng trừ = tổng các thao tác thành công; 0 lần trừ hai lần | — | | Chưa chạy |
| TC-080 | NFR-6 | API | HV | hv2, W(1000) | 1. Gửi: số 0, 101, 3.5, "a", trùng nhau, `[]`, 11 số, ngày đã đóng, ngày chưa mở, trường `price` / `payout`, `requestId` sai 2. Gọi `/api/dev/*` không có ở production (đọc kế hoạch) | 100 % bị từ chối (400 / 409 / 404) không đổi ví hay vé; không phản hồi nào trước khi quay xong có số trúng thưởng | — | | Chưa chạy |
| TC-081 | NFR-7 | API | HV | hv2 | 1. 100 lần: sang ngày 20:00:05 → Quét, ghi 10 số trúng thưởng | 100 % lần có đúng 10 số khác nhau trong 1 – 100; tần suất từng số hợp lý (mẫu nhỏ; kiểm thử 10.000 lần ở môi trường kiểm thử) | — | | Chưa chạy |
| TC-082 | NFR-8 | E2E | HV | hv2 | 1. Đo tương phản chữ của lưới, thanh chọn, hộp 2. Đọc tên của 100 ô 3. Trạng thái đã chọn / Đã mua / Trúng / Trượt khi tắt màu (grayscale) | Tương phản ≥ 4,5:1; 100 / 100 tên theo AC-3.4 có `lang`; trạng thái nhận ra không cần màu | S28 | | Chưa chạy |
| TC-083 | NFR-9 | E2E | HV | hv2 | 1. Mở S28 ở 360×640, 430×932, 768×1024, 1920×1080 2. Đo ô, chữ, cuộn ngang | Không cuộn ngang; mỗi ô ≥ 44×44 px; chữ Hán ≥ 18 px, pinyin ≥ 11 px, không chữ nào bị cắt / xuống dòng / chồng; "Mua" thấy được không cần cuộn ở 360×640 | S28 | | Chưa chạy |
| TC-084 | NFR-10 | API | HV, GV | 2 HV có vé ở mỗi workspace A, B | 1. Ghi mọi phản hồi khi mở S09, S10, S12, S24 – S28 (HV), T01, T04, T11, T15, T23 – T28 (GV) | 0 trường vé / lần mua / kết quả / xu của HV khác; 0 số trúng thưởng của workspace khác; GV mở S28 → A05 | — | | Chưa chạy |
| TC-085 | NFR-11 | Thủ công | — | Nhật ký máy chủ kiểm thử | 1. Mua, bị từ chối, quay số, thưởng, xóa HV 2. Đọc nhật ký | Mỗi việc một dòng có cấu trúc (thời điểm, mã HV, workspace, loại, số xu, kết quả), không họ tên / email; số trúng thưởng chỉ ghi sau khi quay xong | — | | Thủ công |

## Ghi chú lần chạy

<!-- Mới nhất ở trên. -->
