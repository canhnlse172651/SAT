---
feature: 022
generated: 2026-11-11
last_run: —
---

# Test cases — 022 Giao tiếp hằng ngày

<!--
Viết bởi /module 022 (trước khi code, cập nhật khi code xong); trạng thái do /test-module 022 ghi sau mỗi lần chạy.
Mỗi AC có ≥ 1 test case E2E hoặc API; NFR kiểm được cũng vậy. Câu chữ mong đợi đúng như spec.md §7.
-->

## Tóm tắt

| Tổng | Pass | Fail | Bị chặn | Chưa chạy | Thủ công | Lần chạy cuối |
|------|------|------|---------|-----------|----------|---------------|
| 84 | 0 | 0 | 0 | 80 | 4 | — |

## Dữ liệu và tài khoản dùng chung

- **Tài khoản (seed):** GV **Cô Lan** `lan@sat.dev` / `LanHSK2026`; HV `hv1…hv3@sat.dev` / `HocVien2026`. Đăng nhập nhanh
  `POST /api/dev/session {"role":"GV"}` hoặc `{"role":"HV","userId":"<id>"}`. **HV mới:** GV `POST /api/students
  {"displayName","email":"hv+<số>@sat.dev"}` → `POST /api/students/<id>/activate` → phiên HV (tiến độ sạch: mọi "0/3").
  **Workspace B:** GV thứ hai đăng ký ở A02 (`DELETE /api/dev/throttles` trước), HV của B tạo bằng phiên GV B.
- **Đường dẫn:** S29 = `/giai-tri/giao-tiep/<chủ đề>`, S30 = `/giai-tri/giao-tiep/<chủ đề>/<1|2|3>`; chủ đề: `nha-hang`,
  `khach-san`, `sieu-thi-cho`, `tra-sua-ca-phe`, `di-lai`, `benh-vien`, `ngan-hang-buu-dien`, `ga-tau-san-bay`.
- **Trạng thái S30 để kiểm tra:** `[data-scene]` (JSON: `situation`, `turn` (i), `turns` (n), `mistakes`, `ended`, `voice` =
  tên ngôn ngữ giọng đang dùng hoặc `none`, `saved` = `idle|saving|saved|retrying`); phương án đúng có thuộc tính
  `data-right="true"` (để chọn đúng / sai theo ý), phương án là nút có tên "Phương án {k}, …".
- **Giọng đọc giả lập** (Chromium không có sẵn giọng tiếng Trung): trước khi mở trang `page.addInitScript` thay
  `speechSynthesis` bằng bản giả có `getVoices()` = `[{ name: 'Test zh', lang: 'zh-CN', default: false, localService: true,
  voiceURI: 'zh' }]`, `speak(u)` ghi `{ text: u.text, rate: u.rate, lang: u.voice?.lang }` vào `window.__spoken` rồi gọi
  `u.onstart`, sau 400 ms `u.onend`; `cancel()` ghi `'cancel'`; `speaking`; `addEventListener('voiceschanged')`. Thêm
  `{ lang: 'zh-HK' }` để kiểm tra giọng Quảng Đông không được dùng. Không giả lập = thiết bị **không có giọng tiếng Trung**.
- **Tiến độ qua API:** `POST /api/conversation/progress/<id> {"mistakes": k}` (id = `nha-hang-1` …) bằng phiên HV;
  `GET /api/conversation/progress`.
- Lần đầu mở S26 có hộp "Quy tắc trò chuyện" (020) — bấm "Tôi đã hiểu". Tên lơ lửng nằm dưới thanh trên cùng thì ẩn (019)
  — kéo bản đồ hoặc Tab tới tên đó rồi Enter. Màn hình chưa có trong prototype — spec.md là chuẩn.

## Danh sách test case

| TC | AC / NFR | Loại | Vai trò | Tiền điều kiện | Các bước | Kết quả mong đợi | Màn hình | Script | Trạng thái |
|----|----------|------|---------|----------------|----------|------------------|----------|--------|------------|
| TC-001 | AC-1.1 | E2E | HV | hv2 | 1. Mở S29 `nha-hang` rồi S30 `nha-hang/1` ở 390×844 và 1280×800 | Toàn cửa sổ: không thanh tab, thanh bên, thanh đầu trang HV, nút giỏ hàng; "Quay lại" góc trên trái | S29, S30 | | Chưa chạy |
| TC-002 | AC-1.2 | E2E | HV | HV mới không thuộc lớp nào | 1. Mở S29 `khach-san` 2. "Bắt đầu" tình huống 1 | Cùng nội dung như HV khác, học được | S29, S30 | | Chưa chạy |
| TC-003 | AC-1.3 | E2E | Khách | Chưa đăng nhập | 1. Mở `/giai-tri/giao-tiep/nha-hang/2` 2. Đăng nhập hv1 | Tới A01 (`returnTo`), sau đăng nhập mở đúng S30 tình huống 2 từ câu đầu tiên | A01, S30 | | Chưa chạy |
| TC-004 | AC-1.4 | E2E | GV | Phiên GV | 1. Mở S29 `nha-hang`, S30 `nha-hang/1` 2. `GET /api/conversation/progress` | A05 "Không tìm thấy nội dung bạn yêu cầu.", không chủ đề / lời thoại / tiến độ; API 404 | A05 | | Chưa chạy |
| TC-005 | AC-1.5 | E2E | HV | hv2 | 1. Mở `/giai-tri/giao-tiep/vu-tru` 2. `/giai-tri/giao-tiep/nha-hang/4` | A05 "Không tìm thấy nội dung bạn yêu cầu." | A05 | | Chưa chạy |
| TC-006 | AC-1.6 | E2E | HV | hv2 | 1. Chặn `**/api/conversation/progress` (abort) 2. Mở S29 `nha-hang` 3. Bỏ chặn → "Thử lại" | "Không tải được nội dung. Vui lòng thử lại." + "Thử lại", không "Chưa học" hay thẻ trống; sau thử lại đầy đủ | S29 | | Chưa chạy |
| TC-007 | AC-2.1 | E2E | HV | hv2 (3D) | 1. Mở S26 ở 1280×800, tìm biển "Phố giao tiếp" và 8 tên chủ đề | 8 công trình (mỗi chủ đề một tòa) dọc cùng một con phố, ngoài công viên và lô Khu trò chơi, cửa quay ra phố; biển hiệu "Phố giao tiếp" ở chỗ phố gần công viên nhất; cùng vị trí với HV workspace B | S26 | | Chưa chạy |
| TC-008 | AC-2.2 | E2E | HV | HV mới đã hoàn thành `nha-hang-1` (API) | 1. Mở S26 2. Đọc tên lơ lửng 8 chủ đề | Mỗi tên kèm "{x}/3": "Nhà hàng" "1/3", các chủ đề khác "0/3"; không tên nào chồng nhau | S26 | | Chưa chạy |
| TC-009 | AC-2.3 | E2E | HV | hv2 | 1. Chạm / Enter vào tên "Khách sạn" | Nhân vật đi tới cửa, tòa nhà được làm nổi bật, tới nơi mở S29 "Khách sạn" ngay (không màn đang tải, không sảnh chờ) | S26, S29 | | Chưa chạy |
| TC-010 | AC-2.4 | E2E | HV | hv2; bản 2D (tắt WebGL) | 1. Danh sách tương đương / thẻ 2D | 8 mục chủ đề sau mọi công trình 019 và 021, theo thứ tự §7, có tên, mô tả ngắn, "{x}/3"; chọn → S29 ngay | S26 | | Chưa chạy |
| TC-011 | AC-2.5 | E2E | HV | hv2 | 1. Từ tòa "Nhà hàng" mở S29 → hoàn thành 1 tình huống → "Về chủ đề" → "Quay lại" | S26: nhân vật đứng trước cửa "Nhà hàng", quay lưng về cửa, phóng to 50 %, ở giữa; tiêu điểm ở tòa đó; nhãn "{x}/3" mới nhất | S26 | | Chưa chạy |
| TC-012 | AC-2.6 | E2E | HV | hv2 | 1. "Chỉ đường" ở 360×640, 1280×720, 1920×1080 | 7 dòng: 5 của 019, "Số may mắn", rồi "Phố giao tiếp" có biểu tượng 3D; đủ 7 dòng không cần cuộn | S26 | | Chưa chạy |
| TC-013 | AC-2.7 | E2E | HV | hv2 | 1. "Chỉ đường" → "Phố giao tiếp" | Nhân vật đi tới trước biển hiệu "Phố giao tiếp", không công trình nào nổi bật, không mở S29 | S26 | | Chưa chạy |
| TC-014 | AC-2.8 | E2E | HV | hv2, nhân vật ở quảng trường | 1. Đo thời gian đi tới cửa công trình chủ đề xa nhất (chạm tên, đo tới khi S29 mở) | ≤ 8 giây | S26 | | Chưa chạy |
| TC-015 | AC-3.1 | E2E | HV | HV mới | 1. Mở S29 `nha-hang` | Tiêu đề "Nhà hàng", 餐厅 cāntīng, "Gọi món, gọi thêm, đổi món và thanh toán ở nhà hàng.", "Đã hoàn thành 0/3 tình huống", đúng 3 thẻ theo thứ tự §7 | S29 | | Chưa chạy |
| TC-016 | AC-3.2 | E2E | HV | HV mới đã hoàn thành `nha-hang-1` với 1 lỗi | 1. Đọc 3 thẻ | "Tình huống 1" "Gọi món" 点菜 diǎn cài "HSK 2" "Vai của bạn: Khách", mục tiêu §7, "Đã hoàn thành" + "Lần tốt nhất: 1 lỗi" (có biểu tượng, không chỉ màu); thẻ 2, 3 "Chưa học" | S29 | | Chưa chạy |
| TC-017 | AC-3.3 | E2E | HV | như TC-016 | 1. Đọc nút từng thẻ 2. "Bắt đầu" ở thẻ 3 trước thẻ 2 | Thẻ 1 "Học lại", thẻ 2, 3 "Bắt đầu"; thẻ 3 mở được, không khóa | S29 | | Chưa chạy |
| TC-018 | AC-3.4 | E2E | HV | hv2 | 1. "Bắt đầu" thẻ 2 | S30 tình huống 2, câu đầu tiên, "Lượt 1/{n}" | S30 | | Chưa chạy |
| TC-019 | AC-3.5 | E2E | HV | hv2 | 1. S29 ở 1280 và 1920 2. Ở 390 và 1023 | ≥ 1024: 3 thẻ một hàng, trải hết chiều rộng; < 1024: một cột theo thứ tự 1 – 3 | S29 | | Chưa chạy |
| TC-020 | AC-3.6 | E2E | HV | hv2 | 1. S26 → tòa → S29 → "Quay lại" 2. Mở S29 bằng đường dẫn → "Quay lại" 3. S26 → S29 → nút quay lại trình duyệt | Cả ba về S26 "Giải trí" theo AC-2.5 | S29, S26 | | Chưa chạy |
| TC-021 | AC-4.1 | E2E | HV | hv2 | 1. Mở S30 `nha-hang/1` | Thanh trên: "Quay lại", "Gọi món · Nhà hàng", "Lượt 1/5", công tắc "Pinyin", "Nghĩa", "Tự động đọc" (khi có giọng) | S30 | | Chưa chạy |
| TC-022 | AC-4.2 | E2E | HV | hv2 có nhân vật đã mặc trang bị | 1. Xem cảnh 2D | Nền nhà hàng, nhân vật của HV bên trái nhãn "Bạn · Khách", phục vụ bên phải nhãn "Phục vụ · 服务员 fúwùyuán" | S30 | | Chưa chạy |
| TC-023 | AC-4.3 | E2E | HV | hv2 | 1. Học tới lượt 4 2. Cuộn lên | Bối cảnh ở đầu; mỗi câu một bong bóng (nhân vật kia trái, HV phải) theo thứ tự; câu mới nhất và phương án luôn thấy; cuộn lên xem lại được | S30 | | Chưa chạy |
| TC-024 | AC-4.4 | E2E | HV | hv2 | 1. S30 ở 1280×800 2. Ở 390×844 | ≥ 1024: cảnh trái, hội thoại + phương án phải, trải hết chiều rộng; < 1024: cảnh trên (25 – 40 % chiều cao), hội thoại giữa, phương án ở cạnh dưới | S30 | | Chưa chạy |
| TC-025 | AC-4.5 | E2E | HV | hv2 | 1. Chặn `**/api/game/home` (nhân vật) rồi mở S30 | Tình huống vẫn mở với nhân vật mặc định, mọi chức năng dùng được | S30 | | Chưa chạy |
| TC-026 | AC-5.1 | E2E | HV | hv2 | 1. Học trọn `nha-hang/1` | Các câu hiện đúng thứ tự kịch bản tham chiếu, mỗi câu chữ Hán (+ pinyin theo công tắc), dừng ở mỗi lượt tới khi chọn đúng | S30 | | Chưa chạy |
| TC-027 | AC-5.2 | E2E | HV | hv2 | 1. Tới lượt 1, ghi thứ tự 3 phương án 2. "Học lại" 3 lần | Đúng 3 phương án (两位。/ 两个菜。/ 二位。), mỗi phương án chữ Hán + pinyin; thứ tự đổi giữa các lần; lời nhắc tiếng Việt khi kịch bản có | S30 | | Chưa chạy |
| TC-028 | AC-5.3 | E2E | HV | hv2, "Tự động đọc" tắt hoặc không giọng | 1. Đo khoảng cách hiện câu nhân vật kia sau câu trước | 0,8 – 1,5 giây; câu đầu tiên hiện ngay khi bắt đầu; có giọng giả lập + "Tự động đọc" bật: câu sau hiện ngay sau khi đọc xong câu trước | S30 | | Chưa chạy |
| TC-029 | AC-5.4 | E2E | HV | hv2 | 1. Trả lời đúng tới lượt cuối | Sau câu cuối (不客气，菜马上就来。) nút "Xem tổng kết" ở chỗ phương án | S30 | | Chưa chạy |
| TC-030 | AC-5.5 | E2E | HV | hv2 | 1. Chọn sai hết ở mọi lượt, chờ 2 phút ở một lượt | Không có "thất bại", không đếm giờ; vẫn tới "Xem tổng kết" với 10 lỗi | S30 | | Chưa chạy |
| TC-031 | AC-6.1 | E2E | HV | hv2 | 1. Lượt 1 chọn 两位。 | Dấu "Đúng" (biểu tượng + chữ) 0,5 – 1 giây, câu vào dòng hội thoại là câu của HV, phương án biến mất, kịch bản tiếp | S30 | | Chưa chạy |
| TC-032 | AC-6.2 | E2E | HV | hv2 | 1. Lượt 1 chọn 二位。 2. Chạm lại nó | "Chưa đúng" trên phương án (không chỉ màu), không chọn lại được; khung "Chưa đúng" — "Trước lượng từ (位, 个, 杯…) số 2 nói là 两, không nói 二."; 2 phương án còn lại chọn được | S30 | | Chưa chạy |
| TC-033 | AC-6.3 | E2E | HV | hv2 | 1. Lượt 1 chọn 二位。 rồi 两个菜。 | Khung gợi ý đổi sang gợi ý của 两个菜。; chỉ còn 两位。 chọn được | S30 | | Chưa chạy |
| TC-034 | AC-6.4 | E2E | HV | HV mới | 1. Lượt 1 sai 2 lần, lượt 3 sai 1 lần, còn lại đúng → tổng kết | "Số lỗi lần này: 3"; `[data-scene].mistakes` = 3 | S30 | | Chưa chạy |
| TC-035 | AC-6.5 | E2E | HV | hv2 | 1. Chạm câu đúng 2 lần thật nhanh, rồi chạm câu sai ngay sau | Một bong bóng câu của HV, không thêm lỗi | S30 | | Chưa chạy |
| TC-036 | AC-7.1 | E2E | HV | hv2, giữa lượt 3 | 1. Tắt "Pinyin" 2. Bật "Nghĩa" | Pinyin biến mất khỏi mọi câu đã hiện và phương án; nghĩa tiếng Việt hiện dưới mọi câu và phương án, áp dụng ngay | S30 | | Chưa chạy |
| TC-037 | AC-7.2 | E2E | HV | Ngữ cảnh trình duyệt mới | 1. Mở S30 2. Tắt "Pinyin", bật "Nghĩa" 3. Mở S30 tình huống khác | Lần đầu: "Pinyin" bật, "Nghĩa" tắt; lần sau giữ lựa chọn | S30 | | Chưa chạy |
| TC-038 | AC-7.3 | E2E | HV | hv2, "Nghĩa" tắt | 1. "Xem nghĩa" ở câu 1 | Chỉ câu 1 hiện nghĩa; công tắc vẫn tắt | S30 | | Chưa chạy |
| TC-039 | AC-8.1 | E2E | HV | Giọng giả lập zh-CN + zh-HK | 1. "Nghe" câu 1 2. "Nghe chậm" câu 1 | Mỗi câu có "Nghe", "Nghe chậm"; `__spoken` có chữ Hán của câu, rate 1 rồi 0,6, giọng zh-CN (không zh-HK) | S30 | | Chưa chạy |
| TC-040 | AC-8.2 | E2E | HV | Giọng giả lập | 1. "Nghe" câu 1, ngay sau "Nghe" câu 3 | `cancel` trước khi đọc câu 3; mỗi lúc một câu | S30 | | Chưa chạy |
| TC-041 | AC-8.3 | E2E | HV | Giọng giả lập, ngữ cảnh mới | 1. Mở S30 2. Chọn đúng lượt 1 3. Tắt "Tự động đọc", tải lại | "Tự động đọc" bật sẵn; câu mới của phục vụ và câu HV vừa chọn đúng được đọc tự động; sau khi tắt giữ trạng thái tắt | S30 | | Chưa chạy |
| TC-042 | AC-8.4 | E2E | HV | Không giả lập giọng | 1. Mở S30, học trọn | Không "Nghe", "Nghe chậm", "Tự động đọc"; dòng "Thiết bị của bạn chưa có giọng đọc tiếng Trung, nên chỉ hiển thị chữ."; học trọn được | S30 | | Chưa chạy |
| TC-043 | AC-8.5 | E2E | HV | Giọng giả lập (onend sau 3 s) | 1. Đang đọc câu thì chọn một phương án 2. Đang đọc thì "Quay lại" | `cancel` ngay mỗi lần | S30 | | Chưa chạy |
| TC-044 | AC-8.6 | E2E | HV | Giọng giả lập gọi `onerror` | 1. "Nghe" câu 1 | Cạnh câu: "Không đọc được câu này. Hãy thử lại."; vẫn học tiếp được | S30 | | Chưa chạy |
| TC-045 | AC-9.1 | E2E | HV | HV mới | 1. Học trọn `nha-hang/1` với 1 lỗi → "Xem tổng kết" | "Tổng kết": "Bạn đã hoàn thành tình huống Gọi món!", "Số lỗi lần này: 1", "Lần tốt nhất: 1 lỗi" | S30 | | Chưa chạy |
| TC-046 | AC-9.2 | E2E | HV | như TC-045, "Pinyin" và "Nghĩa" tắt | 1. Đọc "Câu mẫu" | 5 cặp câu (câu phục vụ + câu đúng của HV) theo thứ tự, có tên vai, mỗi câu chữ Hán + pinyin + nghĩa dù công tắc tắt | S30 | | Chưa chạy |
| TC-047 | AC-9.3 | E2E | HV | như TC-045 | 1. Đọc "Từ mới" | 10 từ 欢迎光临 … 马上 theo thứ tự §7, mỗi từ chữ Hán + pinyin + nghĩa | S30 | | Chưa chạy |
| TC-048 | AC-9.4 | E2E | HV | Giọng giả lập | 1. "Nghe" ở một câu mẫu và một từ | Đọc chữ Hán của câu / từ đó | S30 | | Chưa chạy |
| TC-049 | AC-9.5 | E2E | HV | hv2 | 1. Tổng kết tình huống 1: "Tình huống tiếp theo" 2. Tổng kết tình huống 3 3. "Học lại" 4. "Về chủ đề" | Bước 1 mở tình huống 2; bước 2 không có "Tình huống tiếp theo"; bước 3 lần học mới, phương án xáo lại; bước 4 S29 | S30, S29 | | Chưa chạy |
| TC-050 | AC-10.1 | E2E | HV | HV mới | 1. Hoàn thành `nha-hang-1` với 4 lỗi, rồi 6 lỗi, rồi 0 lỗi; xem S29 sau mỗi lần | "Lần tốt nhất: 4 lỗi" → 4 → 0; luôn "Đã hoàn thành" | S29 | | Chưa chạy |
| TC-051 | AC-10.2 | E2E | HV | HV mới | 1. Học tới lượt 3 → "Quay lại" → "Rời đi" 2. Lần khác: tải lại giữa chừng 3. Mở lại S30 | Không ghi nhận gì (S29 vẫn "Chưa học"); mở lại là lần học mới từ câu đầu | S29, S30 | | Chưa chạy |
| TC-052 | AC-10.3 | E2E | HV | hv2 | 1. "Quay lại" khi chưa chọn đúng lượt nào 2. Học qua lượt 1 → "Quay lại" → "Ở lại" → "Quay lại" → "Rời đi" | Bước 1 về S29 ngay; bước 2 hộp "Rời tình huống?" — "Lần học này sẽ không được lưu.", "Ở lại" (tiếp đúng chỗ), "Rời đi" → S29 | S30 | | Chưa chạy |
| TC-053 | AC-10.4 | E2E | HV | HV mới, 2 ngữ cảnh (2 thiết bị) | 1. Thiết bị A hoàn thành `khach-san-1` 2. Thiết bị B mở / tải lại S26, S29 | B thấy "Khách sạn" "1/3", "Đã hoàn thành 1/3 tình huống", trạng thái và "Lần tốt nhất" như A | S26, S29 | | Chưa chạy |
| TC-054 | AC-10.5 | E2E | HV | HV mới | 1. Chặn `POST **/api/conversation/progress/**` 2. Học trọn → tổng kết 3. Bỏ chặn | Tổng kết vẫn hiện, "Chưa lưu được kết quả lần này. Đang thử lại…"; sau khi bỏ chặn dòng biến mất ≤ 10 giây, S29 "Đã hoàn thành" | S30 | | Chưa chạy |
| TC-055 | AC-11.1 | E2E | HV | hv2 | 1. Mở lần lượt 8 S29 | Mỗi chủ đề đúng 3 tình huống với tên, tên tiếng Trung, mô tả, cấp, vai, mục tiêu của §7 | S29 | | Chưa chạy |
| TC-056 | AC-11.2 | E2E | HV | hv2 | 1. Mở 24 S30, đếm câu và lượt | Mỗi tình huống có bối cảnh, 6 – 12 câu, 3 – 6 lượt, mọi câu / phương án có chữ Hán, pinyin, nghĩa; trình tự theo §7 | S30 | | Chưa chạy |
| TC-057 | AC-11.3 | E2E | HV | hv2 | 1. Ở mỗi lượt của 24 tình huống chọn lần lượt 2 câu sai | Mỗi lượt đúng 3 phương án khác nhau, 1 đúng; mỗi câu sai có gợi ý riêng không chép nguyên câu đúng; lượt không đứng sau câu nhân vật kia có lời nhắc | S30 | | Chưa chạy |
| TC-058 | AC-11.4 | Thủ công | Giáo viên tiếng Trung | Bảng 24 kịch bản (`packages/shared/src/conversation/`) | 1. Đối chiếu từ / ngữ pháp với danh mục HSK 1 – n | Từ ngoài HSK 1 – n có trong "Từ mới"; ngữ pháp đúng cấp | — | | Thủ công |
| TC-059 | AC-11.4 | API | — | Kho mã | 1. Chạy `node .sdd/scripts/sdd.mjs run test -- packages/shared/src/conversation` | Kiểm tra tự động nội dung (NFR-4) đều đạt | — | | Chưa chạy |
| TC-060 | AC-11.5 | E2E | HV | hv2 | 1. Đọc pinyin của câu 1, 4, 9, 11 của `nha-hang/1` | "Huānyíng guānglín! Qǐngwèn jǐ wèi?", "Wǒ yào yì wǎn niúròumiàn.", "… Qǐng děng yíxià.", "Bú kèqi, cài mǎshàng jiù lái." | S30 | | Chưa chạy |
| TC-061 | AC-11.6 | E2E | HV | hv2, "Nghĩa" bật | 1. Học `nha-hang/1`, chọn mọi câu sai rồi đúng 2. Đọc tổng kết | Đúng nguyên văn kịch bản tham chiếu §7: cấp, vai, bối cảnh, 11 câu, 10 câu sai + gợi ý, 10 từ mới | S30 | | Chưa chạy |
| TC-062 | AC-11.7 | E2E | GV, HV | Phiên GV; hv2 | 1. GV mở T23 – T28 2. HV tìm nút thêm / sửa / ẩn trên S29 / S30 | Không màn GV nào có Giao tiếp hằng ngày; không có cách sửa nội dung | T23, S29 | | Chưa chạy |
| TC-063 | AC-12.1 | E2E | GV, HV | hv1 có tiến độ | 1. GV mở T01, T04, T11, T15, T23 – T28 2. hv2 mở S09, S12 (hồ sơ hv1), S26 thành phố, "Kênh chung" | Không chỗ nào có tiến độ của hv1 | T01, S09, S26 | | Chưa chạy |
| TC-064 | AC-12.2 | API | HV | hv2 | 1. `POST /api/conversation/progress/khong-co` 2. `/progress/abc!` 3. GV gọi `GET /api/conversation/progress` | Cả ba 404 cùng `code` và `message` | — | | Chưa chạy |
| TC-065 | AC-12.3 | E2E | GV, HV | HV mới hoàn thành `nha-hang-1` | 1. GV khóa (T11) 2. GV mở khóa 3. HV đăng nhập, S29 | Tiến độ còn nguyên | S29 | | Chưa chạy |
| TC-066 | AC-12.4 | E2E | GV | HV mới có tiến độ | 1. GV xóa HV 2. Đăng nhập lại bằng HV đó | Không đăng nhập được; tiến độ không truy cập được (dữ liệu xóa — kiểm tra nhật ký `game.purge`) | T11 | | Chưa chạy |
| TC-067 | AC-12.5 | E2E | HV | HV mới, W(100) (`POST /api/dev/game/wallet`) | 1. Hoàn thành 2 tình huống 2. Mở S26 "Lịch sử xu", S09 | Số dư vẫn 100 xu, không giao dịch mới; điểm lớp không đổi | S26, S09 | | Chưa chạy |
| TC-068 | AC-13.1 | E2E | HV | hv2 | 1. Chỉ bàn phím: Tab trên S29 → Enter "Bắt đầu" 2. Trên S30 phím 2 rồi 1 | Tab theo thứ tự hiển thị; Enter / Space chọn; phím 1 – 3 chọn phương án tương ứng khi còn chọn được | S29, S30 | | Chưa chạy |
| TC-069 | AC-13.2 | E2E | HV | hv2 | 1. Đọc `lang` của chữ Hán / pinyin 2. Tên đọc được của phương án trước và sau khi chọn | `lang="zh-Hans"` / `zh-Latn-pinyin`; "Phương án 1, 两位。, Liǎng wèi." (+ nghĩa khi hiện) và "…, Chưa đúng" / "…, Đúng" | S30 | | Chưa chạy |
| TC-070 | AC-13.3 | E2E | HV | hv2 | 1. Theo dõi vùng `aria-live` suốt một tình huống | Mỗi câu mới của nhân vật kia kèm tên vai, "Đúng" / "Chưa đúng" + gợi ý, câu cuối đã hiện; không đọc lại câu cũ | S30 | | Chưa chạy |
| TC-071 | AC-13.4 | E2E | HV | hv2 | 1. Tới một lượt 2. Chọn sai 3. "Xem tổng kết" | Tiêu điểm vào phương án đầu tiên còn chọn được; rồi tiêu đề "Tổng kết" | S30 | | Chưa chạy |
| TC-072 | AC-13.5 | E2E | HV | hv2 qua lượt 1 | 1. "Quay lại" → hộp 2. Tab nhiều lần 3. Esc | Tiêu điểm ở tiêu đề "Rời tình huống?", không ra ngoài hộp; Esc như "Ở lại", tiêu điểm về "Quay lại" | S30 | | Chưa chạy |
| TC-073 | AC-13.6 | E2E | HV | `emulateMedia({ reducedMotion: 'reduce' })` | 1. Học một tình huống | Không hoạt ảnh (bong bóng, dấu, cuộn trượt); mọi chức năng dùng được | S30 | | Chưa chạy |
| TC-074 | NFR-1 | E2E | HV | 4G giả lập, 390 px | 1. Mở S29, đo 2. "Bắt đầu", đo câu đầu 3. Đo dung lượng tải thêm | S29 ≤ 2 giây; câu đầu ≤ 2 giây; ≤ 600 KB sau nén (hình mỗi nơi ≤ 150 KB) | S29, S30 | | Chưa chạy |
| TC-075 | NFR-2 | E2E | HV | Giọng giả lập | 1. Đo chạm phương án → dấu 2. Đổi công tắc → áp dụng | ≤ 100 ms; ≤ 100 ms ("Nghe" trên thiết bị thật: TC-081) | S30 | | Chưa chạy |
| TC-076 | NFR-3 | E2E | HV | HV mới | 1. Đặt `context.setOffline(true)` ở một lượt, học tới tổng kết 2. Trực tuyến lại 3. Gửi lại yêu cầu lưu nhiều lần; 2 ngữ cảnh hoàn thành gần như cùng lúc với 2 và 1 lỗi | Tới tổng kết; lưu ≤ 10 giây sau khi có mạng; "Lần tốt nhất: 1 lỗi"; không về "Chưa học" | S30 | | Chưa chạy |
| TC-077 | NFR-4 | API | — | Kho mã | 1. Chạy kiểm tra nội dung tự động (TC-059) | 24/24 tình huống đạt mọi quy tắc tự động | — | | Chưa chạy |
| TC-078 | NFR-5 | E2E | HV | hv2 | 1. Đo tương phản S29 / S30 / tổng kết / hộp 2. Trạng thái khi tắt màu 3. Bàn phím toàn trình | ≥ 4,5:1; trạng thái nhận ra không cần màu; tiêu điểm nhìn thấy | S29, S30 | | Chưa chạy |
| TC-079 | NFR-6 | E2E | HV | hv2 | 1. S29 / S30 ở 360×640, 430×932, 1024×768, 1920×1080 2. Ở 360×640 qua mọi lượt của 3 tình huống dài nhất | Không cuộn ngang; vùng chạm ≥ 44×44; chữ Hán ≥ 20 px, pinyin / nghĩa ≥ 13 px; không cắt chữ; câu mới nhất + 3 phương án thấy cùng lúc; ≥ 1024 cảnh 35 – 50 %, tổng ≥ 90 % | S29, S30 | | Chưa chạy |
| TC-080 | NFR-7 | API | HV, GV | 2 HV có tiến độ ở 2 workspace | 1. Ghi mọi phản hồi khi mở các màn hình của NFR-7 | 0 trường tiến độ của HV khác; GV mở S29 / S30 → A05; văn bản gửi cho giọng đọc chỉ là chữ Hán | — | | Chưa chạy |
| TC-081 | NFR-8 | Thủ công | HV | ≥ 2 iPhone, ≥ 2 Android, trình duyệt máy tính | 1. Học một tình huống, "Nghe" / "Nghe chậm" / "Tự động đọc" | Hoạt động; "Nghe chậm" ≥ 1,4 lần "Nghe"; máy không có giọng → AC-8.4 | S30 | | Thủ công |
| TC-082 | NFR-9 | E2E | HV | hv2 | 1. S26 ở 390×844, 1280×720, 1920×1080, zoom 0 – 100 % 2. "Chỉ đường" ở 360×640 | 0 chồng tên (kể cả "{x}/3"); menu 7 dòng ≥ 44 px, không cuộn, ≤ 70 % chiều cao; S26 tải thêm ≤ 300 KB | S26 | | Chưa chạy |
| TC-083 | NFR-10 | Thủ công | — | Nhật ký máy chủ kiểm thử | 1. Bắt đầu, hoàn thành, rời giữa chừng, không giọng, lỗi đọc, lỗi lưu 2. Đọc nhật ký | Mỗi việc một dòng `conversation.*` có thời điểm, mã HV, workspace, tình huống, loại, kết quả; không họ tên / email / lời thoại | — | | Thủ công |
| TC-084 | NFR-4 | Thủ công | Chủ dự án | Bảng 24 kịch bản đã đọc soát | 1. Duyệt nội dung | 0 lỗi còn lại sau lượt sửa cuối | — | | Thủ công |

## Ghi chú lần chạy

<!-- Mới nhất ở trên. -->
