---
feature: 019
generated: 2026-11-04
last_run: —
---

# Test cases — 019 Giải trí — bản đồ làng 3D và sảnh chờ

<!--
Viết bởi /module 019 (trước khi code, cập nhật lại khi code xong); trạng thái do /test-module 019 ghi sau mỗi lần chạy.
Mỗi test case một dòng bảng, ô đầu "TC-###", ô CUỐI = trạng thái: Pass | Fail | Chưa chạy | Thủ công | Bị chặn.
Văn xuôi tiếng Việt; mã TC, mã AC và đường dẫn giữ nguyên. Không viết code test trong module.
-->

## Tóm tắt

| Tổng | Pass | Fail | Bị chặn | Chưa chạy | Thủ công | Lần chạy cuối |
|------|------|------|---------|-----------|----------|---------------|
| 62 | 0 | 0 | 0 | 61 | 1 | — |

## Dữ liệu và tài khoản dùng chung

- **Máy chủ:** server e2e hermetic (`node .sdd/scripts/sdd.mjs run test:modules -- 019`, NODE_ENV=test) hoặc `npm run dev` sau seed.
  HV kiểm ở 390 × 844 (NFR-4 / NFR-5 thêm 360 × 640, 430 × 932, 1280 × 720, 1920 × 1080). GV ở 1280 × 720.
- **Tài khoản (seed):** GV **Cô Lan** `lan@sat.dev` / `LanHSK2026`; HV `hv1…hv3@sat.dev` / `HocVien2026`. Phiên nhanh:
  `POST /api/dev/session {"role":"HV"}` (luôn cùng một HV) hoặc `{"role":"HV","userId":"<id>"}`. HV mới: GV `POST /api/students`
  → `POST /api/students/<id>/activate`. Workspace B: GV thứ hai đăng ký ở A02.
- **VOC30** = `POST /api/dev/game/vocabulary {"preset":"sample"}` (HSK 1: 30 từ, HSK 2: 12 từ). Kho rỗng: `{"words":[],"replace":true}`.
- **W(n)** = `POST /api/dev/game/wallet {"balance":n}` (phiên HV). Lượt 018 đang diễn ra: sảnh chờ "AI là triệu phú" → "Vào chơi" →
  đi thể lệ, đặt cược 50 → rời trang.
- **Màn hình:** S26 = `/giai-tri`; S27 = `/giai-tri/chay-cung-chibi` và `/giai-tri/ai-la-trieu-phu`. S22 cũ `/tu-hoc/tro-choi`.
- **Công trình** (§7): nhãn là nút có `data-item` = `runner` "Chạy cùng chibi", `quiz` "AI là triệu phú", `store` "Cửa hàng",
  `soon1…soon3` "Sắp ra mắt"; tên trợ năng "{tên}. {mô tả}" (+ nhãn). Thân công trình 3D: bấm vào điểm neo ngay dưới nhãn.
- **Trạng thái S26:** `[data-village]` (JSON `scene` = `loading|3d|2d|still`, `zoom`, `minZoom`, `maxZoom`, `target`, `highlight`, `fps`).
  2D: chạy Chromium với `--disable-webgl`. Giảm chuyển động: `page.emulateMedia({ reducedMotion: 'reduce' })`.
- **Đã xây (2026-11-05):** nhãn công trình là nút (pill) nổi trên công trình, thứ tự §7, mũi tên di chuyển; ở 3× nhãn có thể ra
  ngoài khung — kéo bắt đầu ở giữa bản đồ. 2D: Chromium `--disable-webgl --disable-3d-apis` (S26 = lưới 6 thẻ `.village-card`, S27 = hình
  `.lobby-figure2d`). Sảnh chờ trò chạy: "Chế độ chơi" là 2 nút radio "3D" / "Chế độ đơn giản" (lưu `localStorage sat.village.runnerMode`),
  "Âm thanh" là switch (trò chạy: `sat.game.sound`, chưa có → tắt; AI là triệu phú: `sat.quiz.sound`). Màn hình đang tải:
  `.village-loading[data-loading=loading|failed]`. Phiên `POST /api/dev/session {"role":"HV"}` dùng lại một HV — dừng lượt 018 đang mở
  giữa các ca. TC-010 (AC-3.1) chờ 012 xây S13 → ghi "Bị chặn" tới khi đó.

## Danh sách test case

| TC | AC / NFR | Loại | Vai trò | Tiền điều kiện | Các bước | Kết quả mong đợi | Màn hình | Script | Trạng thái |
|----|----------|------|---------|----------------|----------|------------------|----------|--------|------------|
| TC-001 | AC-1.1 | E2E | HV | HV đăng nhập | 1. Mở S01 ở 390×844. 2. Mở S01 ở 1280×720. 3. Mở S07, S09, S10. | Thanh tab (điện thoại) và thanh bên (máy tính) có mục "Giải trí" ngay sau "Tự học" (thứ tự: Lớp của tôi, Bài thi, Tự học, Giải trí, Xếp hạng, Tài khoản) ở mọi màn hình có thanh tab / thanh bên | S01 S07 S09 S10 | | Chưa chạy |
| TC-002 | AC-1.2 | E2E | HV | HV đăng nhập ở S01 | 1. Chọn "Giải trí". | Mở `/giai-tri` (S26) toàn cửa sổ: không có thanh tab, thanh bên, thanh đầu trang HV hay nút giỏ hàng "Cửa hàng"; tiêu đề "Giải trí" và nút "Quay lại" ở góc trên bên trái | S26 | | Chưa chạy |
| TC-003 | AC-1.3 | E2E | HV | HV đăng nhập | 1. Từ S07 chọn "Giải trí", bấm "Quay lại". 2. Mở thẳng `/giai-tri` trong thẻ mới (gõ đường dẫn), bấm "Quay lại". | Bước 1: về S07. Bước 2: về S01 | S26 S07 S01 | | Chưa chạy |
| TC-004 | AC-1.4 | E2E | GV | GV đăng nhập | 1. Xem thanh bên ở T01, T02, T23. 2. Đăng xuất, xem A01 – A03. | Không có mục "Giải trí" ở bất kỳ màn hình GV nào hay A01 – A05 | T01 A01 | | Chưa chạy |
| TC-005 | AC-2.1 | E2E | HV | HV mới (không thuộc lớp nào) — GV `POST /api/students` + kích hoạt | 1. Đăng nhập HV mới, mở S26, chọn "AI là triệu phú" → S27. | S26 và S27 dùng được đầy đủ như HV có lớp | S26 S27 | | Chưa chạy |
| TC-006 | AC-2.2 | E2E | Khách | Chưa đăng nhập | 1. Mở `/giai-tri/chay-cung-chibi`. 2. Đăng nhập bằng HV. | Bước 1: chuyển tới A01 với `returnTo`. Bước 2: mở lại đúng S27 "Chạy cùng chibi" | A01 S27 | | Chưa chạy |
| TC-007 | AC-2.3 | E2E | GV | GV đăng nhập | 1. Mở `/giai-tri`. 2. Mở `/giai-tri/ai-la-trieu-phu`. | Cả hai: A05 "Không tìm thấy nội dung bạn yêu cầu.", không có số dư, công trình hay sảnh chờ | A05 | | Chưa chạy |
| TC-008 | AC-2.4 | E2E | HV | HV đăng nhập | 1. Mở `/giai-tri/khong-co`. 2. `/giai-tri/sap-ra-mat`. 3. `/giai-tri/cua-hang`. | Cả ba: A05 "Không tìm thấy nội dung bạn yêu cầu." | A05 | | Chưa chạy |
| TC-009 | AC-2.5 | API | HV + GV | HV A (W 500) và HV B (W 70) cùng workspace; GV | 1. HV A mở S26, S27 (ghi mọi phản hồi API). 2. HV B mở S26. 3. GV mở T01, T11, S09 / S12 của A. | A chỉ thấy "500 xu", B chỉ "70 xu"; mọi phản hồi chỉ chứa dữ liệu của chính HV; không màn hình GV / S09 / S12 / xếp hạng nào nhắc tới S26 / S27 | S26 S27 | | Chưa chạy |
| TC-010 | AC-3.1 | E2E | HV | HV đăng nhập; S13 đã có thẻ "Trò chơi" (012) | 1. Mở S13, chọn thẻ "Trò chơi". | Mở S26 theo AC-1.2 (khi 012 chưa xây S13: ghi Bị chặn) | S13 S26 | | Chưa chạy |
| TC-011 | AC-3.2 | E2E | HV | HV có xu, VOC30 | 1. Mở `/tu-hoc/tro-choi`. 2. Chơi một lượt chạy tới "Kết thúc lượt" → "Về Trò chơi". 3. S25 "Thoát" ở bảng Thể lệ. 4. Mở thẳng `/tu-hoc/cua-hang` trong thẻ mới → "Quay lại". | Mọi lần đều mở S26 `/giai-tri` (không còn S22) | S22 S23 S25 S24 S26 | | Chưa chạy |
| TC-012 | AC-3.3 | E2E | HV | HV có xu, VOC30 | 1. Mở S26: số dư, "Lịch sử xu", công trình "Cửa hàng", "AI là triệu phú". 2. Mở sảnh chờ "Chạy cùng chibi". | S26 có số dư + "Lịch sử xu" + công trình Cửa hàng + AI là triệu phú (nhãn "Đang chơi dở" khi có lượt); sảnh chờ trò chạy có "Cấp HSK", "Hôm nay: {x}/{giới hạn} xu", "Kỷ lục", "Cách chơi", "Vào chơi" với "3D" / "Chế độ đơn giản"; không còn trang S22 | S26 S27 | | Chưa chạy |
| TC-013 | AC-4.1 | E2E | HV | WebGL có | 1. Mở S26, chụp màn hình ở 390×844 và 1280×720. | Toàn cửa sổ là bản đồ 3D làng chibi pastel nhìn chéo từ trên xuống: đường đi uốn lượn, sông / suối có bờ đá, cây, nhà gỗ nhỏ và các công trình; `[data-village]` `scene:"3d"` | S26 | | Chưa chạy |
| TC-014 | AC-4.2 | E2E | HV | 2 HV ở 2 workspace | 1. Mỗi HV mở S26, đọc các nhãn `[data-item]` và vị trí (cùng cỡ cửa sổ). | Đúng 6 công trình, mỗi cái một lần: "Chạy cùng chibi", "AI là triệu phú", "Cửa hàng", 3 × "Sắp ra mắt"; tên lơ lửng ngay trên công trình; vị trí giống nhau cho 2 HV | S26 | | Chưa chạy |
| TC-015 | AC-4.3 | E2E | HV | 360×640, 390×844, 1280×720, 1920×1080 | 1. Mở S26, không kéo / phóng to; đo hộp của 6 nhãn. | Mọi nhãn và công trình nằm trọn trong cửa sổ | S26 | | Chưa chạy |
| TC-016 | AC-4.4 | E2E | HV | HV có lượt 018 đang diễn ra (đặt cược ở S25, rời đi) | 1. Mở S26. 2. Dừng lượt ở S25, mở lại S26. | Bước 1: nhãn "Đang chơi dở" cạnh tên "AI là triệu phú". Bước 2: không còn nhãn | S26 | | Chưa chạy |
| TC-017 | AC-4.5 | E2E | HV | 1280×720 | 1. Di chuột lên công trình "Cửa hàng". 2. Tab tới nhãn "AI là triệu phú". | Công trình được làm nổi bật bằng vầng sáng / viền nhìn thấy được (`[data-village]` `highlight` = id của công trình) | S26 | | Chưa chạy |
| TC-018 | AC-5.1 | E2E | HV | 390×844 | 1. Phóng to 2 lần. 2. Kéo bản đồ sang trái 2.000 px, lên 2.000 px. | Bản đồ dịch theo hướng kéo rồi dừng ở giới hạn; ảnh chụp không có vùng ngoài mép bản đồ (nền trống) quá 10% chiều rộng / cao | S26 | | Chưa chạy |
| TC-019 | AC-5.2 | E2E | HV | 1280×720 | 1. Cuộn bánh xe lên 20 lần. 2. Cuộn xuống 40 lần. 3. Trên 390×844 (touch) chụm / mở hai ngón. | `zoom` tăng tới `maxZoom` = 3 × `minZoom` rồi dừng; giảm về `minZoom` (thấy toàn bộ) rồi dừng; chụm đổi zoom trong cùng giới hạn | S26 | | Chưa chạy |
| TC-020 | AC-5.3 | E2E | HV | S26 mới mở | 1. Kiểm nút "Phóng to" / "Thu nhỏ". 2. Bấm "Phóng to" tới khi tắt. | Có hai nút; ở mức nhỏ nhất "Thu nhỏ" tắt; ở mức lớn nhất "Phóng to" tắt | S26 | | Chưa chạy |
| TC-021 | AC-5.4 | E2E | HV | S26 | 1. Bấm vào thân công trình "Cửa hàng" (không phải nhãn), tay rung 6 px. 2. Quay lại, bấm nhãn "Chạy cùng chibi". | Bước 1: mở S24. Bước 2: màn hình đang tải rồi S27 | S26 S24 S27 | | Chưa chạy |
| TC-022 | AC-5.5 | E2E | HV | S26 | 1. Nhấn giữ trên nhãn "Cửa hàng", kéo 40 px rồi thả. 2. Chụm bắt đầu trên công trình. | Bản đồ dịch / đổi zoom; không mở S24 hay màn hình đang tải | S26 | | Chưa chạy |
| TC-023 | AC-6.1 | E2E | HV | W(12500) | 1. Mở S26. | Góc trên bên phải "12.500 xu" và nút "Lịch sử xu" | S26 | | Chưa chạy |
| TC-024 | AC-6.2 | E2E | HV | HV có giao dịch; HV mới không có | 1. Kéo bản đồ, bấm "Lịch sử xu", đọc, đóng. 2. HV mới mở "Lịch sử xu". | Bước 1: bảng "Lịch sử xu" của 017 (mới nhất trước, ≤ 100 dòng) đè lên bản đồ; đóng → S26 cùng góc nhìn (`target`, `zoom` không đổi). Bước 2: "Chưa có giao dịch nào. Chơi một lượt để nhận xu đầu tiên." | S26 | | Chưa chạy |
| TC-025 | AC-6.3 | E2E | HV | W(500), VOC30 | 1. S26 → Cửa hàng, mua món 150 xu → "Quay lại". 2. Sảnh chờ AI là triệu phú → Vào chơi → đặt cược 50 → "Thoát" sau khi thua / dừng. | Bước 1: S26 hiện "350 xu" ngay. Bước 2: số dư mới ngay khi S26 hiển thị | S26 S24 S25 | | Chưa chạy |
| TC-026 | AC-6.4 | E2E | HV | Chặn `GET /api/game` (abort) | 1. Mở S26. 2. Kéo, phóng to, bấm "Cửa hàng". 3. Gỡ chặn, quay lại, bấm "Thử lại". | Bước 1: "Không tải được số dư." + "Thử lại", không có "0 xu". Bước 2: vẫn dùng được. Bước 3: hiện số dư | S26 | | Chưa chạy |
| TC-027 | AC-7.1 | E2E | HV | S26; `page.route` làm chậm `GET /api/game` 2 s | 1. Bấm "Chạy cùng chibi", đo thời điểm. 2. Không làm chậm, bấm "AI là triệu phú". | Trong 100 ms hiện màn hình đang tải toàn cửa sổ "Đang tải Chạy cùng chibi…" + chỉ báo tiến trình, kéo dài tới khi S27 sẵn sàng (~2 s) rồi mở S27; bước 2: hiện ≥ 600 ms rồi mở S27 "AI là triệu phú" | S26 S27 | | Chưa chạy |
| TC-028 | AC-7.2 | E2E | HV | Chặn `GET /api/game` (abort); lần 2 treo 16 s | 1. Bấm "Chạy cùng chibi". 2. Bấm "Thử lại" (gỡ chặn). 3. Treo phản hồi 16 s, bấm lại, chờ. 4. "Quay lại bản đồ". | Bước 1 và 3: "Không tải được Chạy cùng chibi. Vui lòng thử lại." + "Thử lại" + "Quay lại bản đồ". Bước 2: tải lại rồi mở S27. Bước 4: S26 | S26 S27 | | Chưa chạy |
| TC-029 | AC-7.3 | E2E | HV | Làm chậm `GET /api/game` 2 s | 1. Bấm "Chạy cùng chibi", ngay sau đó bấm "Cửa hàng" và Enter trên "AI là triệu phú". | Chỉ mở S27 "Chạy cùng chibi"; không mở S24 hay sảnh khác | S26 S27 | | Chưa chạy |
| TC-030 | AC-7.4 | E2E | HV | S26 | 1. Bấm "Cửa hàng". 2. Bấm "Quay lại" của S24. | Bước 1: S24 mở ngay, không có màn hình đang tải / sảnh chờ. Bước 2: về S26, tiêu điểm ở công trình "Cửa hàng" | S26 S24 | | Chưa chạy |
| TC-031 | AC-7.5 | E2E | HV | S26 | 1. Bấm công trình "Sắp ra mắt" thứ nhất. 2. Đo thời gian dòng thông báo. | Không mở màn hình nào, góc nhìn giữ nguyên; gần công trình hiện "Trò chơi này sắp ra mắt. Hãy quay lại sau." (`role="status"`) ít nhất 3 giây hoặc tới thao tác kế | S26 | | Chưa chạy |
| TC-032 | AC-8.1 | E2E | HV | W(500) | 1. Mở sảnh chờ "AI là triệu phú". 2. Mở sảnh chờ "Chạy cùng chibi". | Toàn cửa sổ (không thanh tab, thanh bên, đầu trang, giỏ hàng): vùng nhân vật + bảng có tên, mô tả §7 ("Trả lời 20 câu tiếng Trung, đặt cược xu, thắng gấp 3." / "Chạy cùng nhân vật của bạn, trả lời tiếng Trung, nhận xu."), "500 xu", "Cài đặt", "Vào chơi", "Quay lại bản đồ" | S27 | | Chưa chạy |
| TC-033 | AC-8.2 | E2E | HV | WebGL có; HV đang mặc trang bị (011) | 1. Mở sảnh chờ, chụp 2 ảnh cách 1 giây. | Vùng nhân vật vẽ nhân vật 3D của HV với trang bị đang mặc (`data-figure` = mô tả nhân vật), đứng và có chuyển động chờ (2 ảnh khác nhau) | S27 | | Chưa chạy |
| TC-034 | AC-8.3 | E2E | HV | 1280×720 và 1920×1080 | 1. Mở sảnh chờ, đo hộp vùng nhân vật và bảng. | Nhân vật bên trái, bảng bên phải cạnh nhau, mỗi phần 40–60% chiều rộng, cùng nhau ≥ 90% | S27 | | Chưa chạy |
| TC-035 | AC-8.4 | E2E | HV | 390×844 và 360×640 | 1. Mở sảnh chờ. | Nhân vật phía trên (30–50% chiều cao), bảng phía dưới; "Vào chơi" thấy được không cần cuộn ở 360×640 | S27 | | Chưa chạy |
| TC-036 | AC-8.5 | E2E | HV | Sảnh chờ "AI là triệu phú" | 1. Bấm "Quay lại bản đồ". 2. Mở lại sảnh, dùng nút quay lại của trình duyệt. | Cả hai: S26, tiêu điểm ở công trình "AI là triệu phú" | S27 S26 | | Chưa chạy |
| TC-037 | AC-8.6 | E2E | HV | Thiết bị mới (xóa localStorage) | 1. Sảnh chờ "AI là triệu phú": "Âm thanh" tắt; bật. 2. "Quay lại bản đồ", mở lại sảnh. 3. "Vào chơi" → S25 nút "Âm thanh". 4. Sảnh chờ "Chạy cùng chibi": "Âm thanh" theo lựa chọn của trò chạy. | Bước 1: mặc định tắt; bật áp dụng ngay. Bước 2: vẫn bật. Bước 3: S25 đang bật. Bước 4: công tắc riêng của trò chạy, đổi là lưu | S27 S25 | | Chưa chạy |
| TC-038 | AC-8.7 | E2E | HV | Mở thẳng `/giai-tri/chay-cung-chibi`, chặn `GET /api/game` | 1. Mở sảnh. 2. Gỡ chặn, "Thử lại". | Bước 1: "Không tải được thông tin trò chơi. Vui lòng thử lại." + "Thử lại", không có "0 xu", "Vào chơi" tắt. Bước 2: hiện số dư, "Vào chơi" bật | S27 | | Chưa chạy |
| TC-039 | AC-9.1 | E2E | HV | VOC30 (HSK 1: 30 từ, HSK 2: 12 từ), HV đã chạy 1 lượt | 1. Mở sảnh chờ "Chạy cùng chibi". 2. Bấm "Cách chơi". 3. Mở "Cấp HSK". | "Hôm nay: {x}/300 xu", "Kỷ lục: {d} m"; "Cách chơi" mở bảng của 017; "Cấp HSK" liệt kê 7 cấp, HSK 2 "— Chưa đủ từ" (tắt), chọn sẵn theo 017; "Chế độ chơi" có "3D" và "Chế độ đơn giản" | S27 | | Chưa chạy |
| TC-040 | AC-9.2 | E2E | HV | Thiết bị mới có WebGL | 1. Mở sảnh: đọc "Chế độ chơi". 2. Chọn "Chế độ đơn giản", quay lại bản đồ, mở lại. | Bước 1: "3D" chọn sẵn. Bước 2: "Chế độ đơn giản" chọn sẵn | S27 | | Chưa chạy |
| TC-041 | AC-9.3 | E2E | HV | VOC30 | 1. Chọn "HSK 1", "Chế độ đơn giản", "Vào chơi". 2. Lặp với "3D". | Bước 1: S23 Chế độ đơn giản HSK 1 (lượt bắt đầu theo 017). Bước 2: S23 3D | S27 S23 | | Chưa chạy |
| TC-042 | AC-9.4 | E2E | HV | Trình duyệt tắt WebGL | 1. Mở sảnh chờ "Chạy cùng chibi". | "3D" tắt, "Chế độ đơn giản" chọn sẵn, dòng "Thiết bị của bạn không chạy được trò chơi 3D. Hãy dùng Chế độ đơn giản." | S27 | | Chưa chạy |
| TC-043 | AC-9.5 | E2E | HV | Kho rỗng (`{"words":[],"replace":true}`) | 1. Mở sảnh chờ "Chạy cùng chibi". | "Vào chơi" tắt, dòng "Kho tự học chưa có đủ từ vựng để chơi. Hãy quay lại sau." | S27 | | Chưa chạy |
| TC-044 | AC-9.6 | E2E | HV | `page.route` trả 429 cho `POST /api/game/runs` | 1. Chọn "HSK 1", "Chế độ đơn giản", "Vào chơi". | Ở lại sảnh chờ, cài đặt giữ nguyên, hiện thông báo từ chối của 017 ("Bạn đã bắt đầu quá nhiều lượt…") | S27 | | Chưa chạy |
| TC-045 | AC-10.1 | E2E | HV | S27 "AI là triệu phú" | 1. Đọc phần "Cài đặt". | Chỉ có công tắc "Âm thanh"; không có cấp HSK, số xu cược hay thể lệ | S27 | | Chưa chạy |
| TC-046 | AC-10.2 | E2E | HV | Không có lượt 018 | 1. "Vào chơi". | S25 bảng "Thể lệ" bước 1/8 | S27 S25 | | Chưa chạy |
| TC-047 | AC-10.3 | E2E | HV | Có lượt 018 đang diễn ra | 1. Mở sảnh chờ "AI là triệu phú". | Dòng "Bạn có một lượt đang chơi dở." | S27 | | Chưa chạy |
| TC-048 | AC-10.4 | E2E | HV | Có lượt 018 đang ở câu 3 | 1. "Vào chơi". | S25 mở đúng câu 3 với thời gian còn lại, không qua "Thể lệ" / "Đặt cược" | S27 S25 | | Chưa chạy |
| TC-049 | AC-11.1 | E2E | HV | S26 | 1. Tab vào danh sách công trình, dùng mũi tên phải / trái, đọc tên trợ năng. 2. Enter trên "Cửa hàng"; Space trên "Sắp ra mắt". | 6 mục theo thứ tự §7, mỗi mục có tên "{tên}. {mô tả}" (+ "Sắp ra mắt" / "Đang chơi dở"); mũi tên đi qua các mục; Enter mở S24; Space hiện dòng "Sắp ra mắt" | S26 | | Chưa chạy |
| TC-050 | AC-11.2 | E2E | HV | S26 phóng to tối đa | 1. Tab tới mục "Sắp ra mắt" thứ 3 (ngoài khung). | Công trình được làm nổi bật và bản đồ dịch để nó nằm trọn trong cửa sổ | S26 | | Chưa chạy |
| TC-051 | AC-11.3 | E2E | HV | Trình duyệt tắt WebGL (`--disable-webgl`) | 1. Mở S26. 2. Bấm "AI là triệu phú", "Cửa hàng", "Sắp ra mắt". | Tiêu đề, "Quay lại", số dư, "Lịch sử xu", dòng "Thiết bị của bạn không hiển thị được bản đồ 3D. Bạn vẫn dùng được đầy đủ." và lưới 6 thẻ (hình, tên, mô tả, nhãn) theo §7; mọi hành động như bản 3D | S26 | | Chưa chạy |
| TC-052 | AC-11.4 | E2E | HV | Trình duyệt tắt WebGL | 1. Mở sảnh chờ "Chạy cùng chibi". | Vùng nhân vật hiện hình 2D tĩnh của nhân vật HV; mọi chức năng của sảnh chờ dùng được | S27 | | Chưa chạy |
| TC-053 | AC-11.5 | E2E | HV | `emulateMedia({ reducedMotion: "reduce" })` | 1. Mở S26, chụp 2 ảnh cách 1 giây. 2. Kéo, phóng to, chọn "AI là triệu phú". | Bước 1: `scene:"still"`, 2 ảnh giống nhau. Bước 2: kéo / phóng to / chọn vẫn dùng được; chuyển màn hình không hoạt ảnh | S26 S27 | | Chưa chạy |
| TC-054 | AC-11.6 | E2E | HV | WebGL có; `page.clock` tụt khung (`fastForward(200)` lặp ≥ 25 lần) | 1. Ở S26 tụt khung 5 giây. | Bản đồ đứng yên (`scene:"still"`), không thông báo lỗi, vẫn kéo / chọn được | S26 | | Chưa chạy |
| TC-055 | NFR-1 | E2E | HV | 4G giả lập (10 Mbps), 360 px | 1. Đo thời gian tới khi tiêu đề, số dư, danh sách hiển thị và khi bản đồ 3D hiện; đếm dung lượng tải thêm và tệp mô hình 3D. | p95 ≤ 2 s phần không 3D, ≤ 3 s bản đồ; ≤ 2 MB thêm; 0 tệp mô hình 3D (.glb/.gltf/.obj) | S26 | | Chưa chạy |
| TC-056 | NFR-2 | Thủ công | HV | Điện thoại Android tầm trung 4 GB, Chrome | 1. Kéo / phóng to liên tục 60 giây, đọc `fps` trong `[data-village]`. | Trung vị ≥ 30 fps, p5 ≥ 24; phản hồi thao tác ≤ 100 ms | S26 | | Thủ công |
| TC-057 | NFR-3 | E2E | HV | 4G giả lập | 1. Đo chọn công trình → màn hình đang tải; → S27; → nhân vật 3D; "Cửa hàng" → S24. | p95 ≤ 100 ms / ≤ 2 s / ≤ 3 s / ≤ 1 s | S26 S27 S24 | | Chưa chạy |
| TC-058 | NFR-4 | E2E | HV | 360×640, 430×932, 1280×720, 1920×1080 | 1. Đo cuộn ngang, vùng chạm của công trình / nút / mục, cỡ và tương phản chữ nhãn, chồng lấn giữa nhãn và với số dư / nút. | Không cuộn ngang; vùng chạm ≥ 44×44; chữ nhãn ≥ 14 px, tương phản ≥ 4,5:1; 0 px chồng lấn | S26 | | Chưa chạy |
| TC-059 | NFR-5 | E2E | HV | 1024, 1280, 1920 px; 390×844, 360×640 | 1. Đo vùng nhân vật / bảng của S27. | Rộng: mỗi phần 40–60%, cộng ≥ 90%; hẹp: nhân vật 30–50% chiều cao; "Vào chơi" thấy không cần cuộn ở 360×640 và 1280×720 | S27 | | Chưa chạy |
| TC-060 | NFR-6 | E2E | HV | axe-core | 1. Chạy axe trên S26, màn hình đang tải, S27. 2. Kiểm tiêu điểm khi mở S26 (tiêu đề), S27 (tên trò chơi), quay lại từ S27 / S24 (công trình). 3. Vùng thông báo "Đang tải …". | 0 lỗi AA; tiêu điểm đúng 100% lần; canvas `aria-hidden`; "Đang tải {tên}…" trong vùng `aria-live` | S26 S27 | | Chưa chạy |
| TC-061 | NFR-7 | API | HV + GV | 2 HV ở 2 workspace | 1. Ghi mọi phản hồi khi mỗi HV mở S26, S27. 2. GV mở `/giai-tri`, `/giai-tri/ai-la-trieu-phu` và mọi màn hình GV. | 0 trường của HV khác; GV nhận A05; không màn hình GV có "Giải trí" | S26 S27 | | Chưa chạy |
| TC-062 | NFR-8 | E2E | HV | WebGL có; sảnh chờ đã chọn "Chế độ đơn giản" + "HSK 1" | 1. Ở S26 gây `webglcontextlost`. 2. Ở S27 gây lỗi nhân vật 3D. | Bản 2D hiện trong ≤ 3 s, số dư đã tải và cài đặt đang chọn giữ nguyên | S26 S27 | | Chưa chạy |

## Ghi chú lần chạy

<!-- Mới nhất ở trên. -->
