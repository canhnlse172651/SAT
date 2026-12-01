---
feature: 024
generated: 2026-11-30
last_run: —
---

# Test cases — 024 Chùa — cầu nguyện và cúng dường

<!--
Viết bởi /module 024 (trước khi code, cập nhật lại khi code xong); trạng thái do /test-module 024 ghi sau mỗi lần chạy.
Mỗi AC có ≥ 1 test case E2E hoặc API; NFR kiểm được cũng có test case. Câu chữ mong đợi đúng như spec §7 "Câu chữ giao diện".
-->

## Tóm tắt

| Tổng | Pass | Fail | Bị chặn | Chưa chạy | Thủ công | Lần chạy cuối |
|------|------|------|---------|-----------|----------|---------------|
| 110 | 0 | 0 | 0 | 106 | 4 | — |

## Dữ liệu và tài khoản dùng chung

- Seed (`npm run seed -w @sat/api` hoặc server e2e): workspace "Workspace của Cô Lan", GV **Cô Lan** `lan@sat.dev` / `LanHSK2026`,
  HV **Học viên Một / Hai / Ba** `hv1…hv3@sat.dev` / `HocVien2026`. Đăng nhập nhanh: `POST /api/dev/session { role, userId? }`.
- Workspace thứ hai: `POST /api/dev/session { role: "GV" }` không kèm `workspaceId` tạo workspace mới (GV khác), và
  `{ role: "HV", workspaceId }` cho HV của workspace đó.
- Số dư xu: `POST /api/dev/game/wallet { "balance": n }` (HV đang đăng nhập; không ghi giao dịch).
- Đồng hồ máy chủ: `POST /api/dev/clock { advanceMs }` / `DELETE /api/dev/clock`.
- HV khác trong chánh điện: `POST /api/dev/temple/bots { "count": n, "seated": k }` (bot HV của workspace đang đăng nhập; `seated`
  bot ngồi k bồ đoàn đầu tiên), `DELETE /api/dev/temple/bots`. Hai HV thật: hai ngữ cảnh trình duyệt.
- Đường dẫn: S26 `/giai-tri`, S32 `/giai-tri/chua`, T29 `/gv/kho-tu-hoc/loi-cau-nguyen`. HV ở 390 × 844, GV ở 1280 × 800.
- **Hai HV khác nhau** cho REQ-11: đăng nhập thật `POST /api/auth/login { email: "hv1@sat.dev" | "hv2@sat.dev", password: "HocVien2026" }`
  ở hai ngữ cảnh trình duyệt. (`/api/dev/session` không kèm `userId` luôn chọn HV đầu tiên — hai ngữ cảnh sẽ là cùng một người,
  tức là trường hợp "thẻ khác" của AC-11.6.)
- Quan sát S32 3D: khung cảnh có `data-area` ("court" | "hall") và `data-you` ("x,z,tư thế": stand / run / kneel / pray); tên HV khác
  là các nhãn `.temple-name`; giả lập khung hình thấp: `window.__templeFps = 10` (TC-104).
- S32 chạy trên mọi trình duyệt có WebGL; Playwright headless cần `--use-gl=angle --enable-unsafe-swiftshader` để thấy bản 3D.
- Gọi API trong trình duyệt (`fetch`, cookie phiên, `Origin` của trang): `GET /api/temple`, `POST /api/temple/prayers
  { requestId, text }`, `GET /api/temple/prayers`, `POST /api/temple/offerings { requestId, amount }`, `GET /api/temple-prayers`,
  `PATCH /api/temple-prayers/:id { read }`, `GET /api/game/transactions`.

## Danh sách test case

| TC | AC / NFR | Loại | Vai trò | Tiền điều kiện | Các bước | Kết quả mong đợi | Màn hình | Script | Trạng thái |
|----|----------|------|---------|----------------|----------|------------------|----------|--------|------------|
| TC-001 | AC-1.1 | E2E | HV | Học viên Một đăng nhập | 1. Mở `/giai-tri/chua` | S32 toàn cửa sổ: không có thanh tab, thanh đầu trang HV hay nút giỏ hàng; góc trên trái "Quay lại", tiêu đề "Chùa · 寺庙 sìmiào", tên khu vực "Sân chùa", góc trên phải "Lời cầu nguyện của tôi" | S32 | | Chưa chạy |
| TC-002 | AC-1.2 | E2E | HV | Học viên Ba không thuộc lớp nào (hoặc mọi lớp đã lưu trữ) | 1. Mở S32 2. Vào chánh điện, ngồi bồ đoàn, "Cầu nguyện" | Cùng chức năng như HV có lớp: S32 mở, các nút "Lạy Phật", "Cầu nguyện", "Cúng dường" có mặt | S32 | | Chưa chạy |
| TC-003 | AC-1.3 | E2E | Khách | Chưa đăng nhập | 1. Mở `/giai-tri/chua` 2. Đăng nhập bằng hv1@sat.dev | Bước 1 chuyển tới A01; sau khi đăng nhập mở lại S32 | A01, S32 | | Chưa chạy |
| TC-004 | AC-1.4 | E2E | GV | Cô Lan đăng nhập | 1. Mở `/giai-tri/chua` | A05 "Không tìm thấy nội dung bạn yêu cầu."; không có chùa, số dư hay lời cầu nguyện | A05 | | Chưa chạy |
| TC-005 | AC-1.5 | E2E | HV | S32 mở từ S26 (chạm "Chùa" trong danh sách công trình) | 1. "Cầu nguyện", gõ "Thử" 2. Chọn "Quay lại" | Mở S26 "Giải trí"; `GET /api/temple/prayers` không có lời "Thử"; số dư không đổi | S32, S26 | | Chưa chạy |
| TC-006 | AC-1.5 | E2E | HV | S32 mở bằng đường dẫn trực tiếp | 1. Chọn "Quay lại" | Mở S26 (không về trang trước của trình duyệt) | S32, S26 | | Chưa chạy |
| TC-007 | AC-1.6 | E2E | HV | Chặn `GET /api/temple` (route Playwright trả 500) | 1. Mở S32 2. Bỏ chặn, chọn "Thử lại" | Bước 1: "Không tải được Chùa. Vui lòng thử lại." với "Thử lại" và "Quay lại", không có số dư, không có "Cầu nguyện" / "Cúng dường"; bước 2: S32 hiển thị bình thường | S32 | | Chưa chạy |
| TC-008 | AC-2.1, NFR-11 | E2E | HV | Thiết bị có 3D | 1. Mở S26 2. "Chỉ đường" → "Chùa", chờ nhân vật tới nơi 3. Phóng to tới khi thấy rõ khuôn viên, chụp ảnh | "Chùa" đứng một mình ở vùng "Ngoại ô phía tây" (bên kia dải rừng phía tây, không cùng vùng với "Sân bay" / "Ga tàu"), tên lơ lửng "Chùa" không chồng tên khác; đủ 7 đặc điểm của bảng "Diện mạo chùa trên bản đồ": khuôn viên nền cao, tường đỏ son mái ngói xám; cổng bài lâu ba gian quay ra "Đường lên chùa" (4 cột đỏ chân vàng, mái giữa cao hơn hai mái bên, ngói xám đậm viền vàng, đầu đao vàng, rồng vàng trên nóc, xà nhiều màu, biển viền vàng chữ 福, nền đá có bậc); mỗi bên sân trước ≥ 1 khóm tre ≥ 8 cây có tán lá; lư hương đồng giữa sân, ≥ 2 đèn đá; chánh điện cuối sân trên nền xám hai cấp, lan can đỏ, bậc đá đôi lan can trắng, mái hai tầng ngói xám đầu đao vểnh, đầu hồi đỏ phù điêu vàng, cột đỏ, tường gạch xám cửa sổ tròn, cửa tròn đỏ đinh vàng; ≥ 2 đèn lồng đỏ ở cổng; không có bảo tháp, mái vàng | S26 | | Chưa chạy |
| TC-009 | AC-2.1 | API | HV | — | 1. Mở S26, đọc thuộc tính `data-village` (JSON) của bản đồ → `doors.temple`, `doors.airport`, `doors.station` (x, z), `features.temple` | Khoảng cách từ cửa "Chùa" tới cửa "Sân bay" và tới cửa "Ga tàu" đều ≥ 30 mét bản đồ (1 mét = 1,656 đơn vị → ≥ 49,68 đơn vị); cửa "Chùa" ở phía tây thị trấn (x nhỏ hơn mép tây thị trấn −41,9 ít nhất 10 mét bản đồ); `features.temple` có `paifang3`, `bambooGroves4`, `roof:doubleHipGable`, `roundDoor` và không có `pagoda` | S26 | | Chưa chạy |
| TC-010 | AC-2.2, AC-2.3 | E2E | HV | Nhân vật ở quảng trường (mở S26 lần đầu) | 1. Chạm công trình "Chùa" (không kéo) 2. Đo thời gian tới khi S32 mở | Nhân vật đi về phía tây theo con phố giữa thị trấn rồi "Đường lên chùa" (lối lát đá xuyên dải rừng phía tây) tới cổng, công trình được làm nổi bật khi đi; S32 mở ngay khi tới (không có màn hình đang tải hay sảnh chờ); thời gian đi 10 – 18 giây | S26, S32 | | Chưa chạy |
| TC-011 | AC-2.4 | E2E | HV | — | 1. Mở S26, mở danh sách công trình (bàn phím) 2. Chọn mục "Chùa" | Mục "Chùa" đứng cuối danh sách với mô tả "Lạy Phật, cầu nguyện và cúng dường ở ngôi chùa ngoại ô."; chọn → S32 mở ngay | S26, S32 | | Chưa chạy |
| TC-012 | AC-2.4 | E2E | HV | Thiết bị không có 3D (trình duyệt chạy với `--disable-webgl`, hoặc `addInitScript` xóa `WebGLRenderingContext`) | 1. Mở S26 bản 2D 2. Chọn thẻ "Chùa" | Thẻ "Chùa" cuối lưới, có mô tả và hình chùa cho thấy cổng bài lâu (4 cột đỏ, mái giữa cao, hai mái bên) và mái hai tầng của chánh điện; chọn → S32 | S26, S32 | | Chưa chạy |
| TC-013 | AC-2.5 | E2E | HV | S32 mở bằng chạm công trình | 1. "Quay lại" | S26 ở mức phóng to 50 %, nhân vật đứng tại điểm trước cửa "Chùa" quay lưng về cổng, ở giữa cửa sổ; tiêu điểm ở công trình "Chùa" | S26 | | Chưa chạy |
| TC-014 | AC-2.5 | E2E | HV | S32 mở từ mục danh sách | 1. "Quay lại" | Tiêu điểm trở về mục "Chùa" của danh sách tương đương | S26 | | Chưa chạy |
| TC-015 | AC-2.6 | E2E | HV | Giả lập `prefers-reduced-motion: reduce` | 1. Mở S26, đi tới chùa 2. Chụp hai ảnh cách 2 giây | Khói hương, đèn lồng đỏ ở cổng và các khóm tre đứng yên (hai ảnh giống nhau ở chùa); mọi chức năng S26 vẫn dùng được | S26 | | Chưa chạy |
| TC-016 | AC-3.1, NFR-9 | E2E | HV | Cửa sổ 1280 × 720 rồi 390 × 700 | 1. Mở "Chỉ đường" | Menu 10 dòng, 9 dòng cũ đúng thứ tự, dòng 10 "Chùa" có biểu tượng 3D vẽ từ bản đồ cho thấy cổng bài lâu ba gian và mái hai tầng của chánh điện; không có thanh cuộn, cả 10 dòng nhìn thấy; mỗi dòng cao ≥ 44 px | S26 | | Chưa chạy |
| TC-017 | AC-3.2 | E2E | HV | — | 1. "Chỉ đường" → "Chùa" | Menu đóng, dấu đích tại cửa "Chùa", công trình nổi bật khi đi; tới nơi nhân vật dừng, quay về phía cổng, S32 không mở | S26 | | Chưa chạy |
| TC-018 | AC-3.3 | E2E | HV | Cửa sổ 640 × 360 | 1. Mở "Chỉ đường" 2. Cuộn bằng con lăn / vuốt | Không có thanh cuộn hiển thị; ≥ 5 dòng trọn vẹn cùng lúc; cuộn tới được dòng "Chùa" | S26 | | Chưa chạy |
| TC-019 | AC-3.4 | E2E | HV | — | 1. Tab tới "Chỉ đường", Enter 2. Mũi tên xuống tới dòng cuối | Dòng cuối có tên đọc được "Chùa" và vị trí "10 / 10" (`aria-posinset` 10, `aria-setsize` 10); Enter đi tới chùa | S26 | | Chưa chạy |
| TC-020 | AC-4.1, NFR-11 | E2E | HV | — | 1. Mở S32 2. Chụp ảnh 360 × 640 và 1280 × 720 | "Sân chùa" 3D: cổng bài lâu nhìn từ trong (4 cột đỏ, mái giữa cao hai mái bên thấp, đầu đao vàng, biển viền vàng), sân lát đá rộng, lư hương đồng giữa sân có hương, mỗi bên sân ≥ 1 khóm tre ≥ 8 cây có tán lá, ≥ 4 đèn đá, chánh điện cuối sân với nền xám hai cấp, lan can đỏ, bậc đá đôi lan can trắng, mái hai tầng ngói xám đầu đao vểnh, đầu hồi đỏ phù điêu vàng, cột đỏ, cửa tròn đỏ, biển 大雄宝殿; không có gác chuông / gác trống, cây tùng / bách; nhân vật của HV (như đang mặc) đứng ngay trong cổng quay về chánh điện, không bị cổng che | S32 | | Chưa chạy |
| TC-021 | AC-4.2 | E2E | HV | Ở "Sân chùa" | 1. Chạm một điểm của sân 2. Chạm lư hương | Bước 1: dấu đích tại điểm đó, nhân vật đi vòng qua vật cản; bước 2: dấu đích ở điểm sân gần lư hương nhất, nhân vật không đi xuyên lư hương | S32 | | Chưa chạy |
| TC-022 | AC-4.3 | E2E | HV | Ở "Sân chùa" | 1. Chọn "Vào chánh điện" | Nhân vật đi tới cửa chánh điện, khung cảnh tối dần ≤ 1 giây rồi hiện "Chánh điện", nhân vật ngay trong cửa quay về tượng Phật; thanh trên đổi thành "Chánh điện" | S32 | | Chưa chạy |
| TC-023 | AC-4.3 | E2E | HV | Ở "Sân chùa" | 1. Chạm bậc thềm / cửa chánh điện | Như TC-022 | S32 | | Chưa chạy |
| TC-024 | AC-4.4 | E2E | HV | Đang ngồi trên bồ đoàn trong chánh điện | 1. Chọn "Ra sân chùa" | Nhân vật đứng dậy, đi tới cửa, tối dần ≤ 1 giây, hiện "Sân chùa" với nhân vật trước cửa chánh điện quay về cổng | S32 | | Chưa chạy |
| TC-025 | AC-4.5 | E2E | HV | Ở "Sân chùa" | 1. Xem bảng dưới | Dòng "Vào chánh điện để lạy Phật, cầu nguyện và cúng dường." và nút "Vào chánh điện" | S32 | | Chưa chạy |
| TC-026 | AC-4.6, NFR-9 | E2E | HV | 390 × 844 rồi 1280 × 720 | 1. Đi khắp sân, vào chánh điện | Góc nhìn tự theo nhân vật, không cần kéo; ở 1280 thấy trọn khu vực; ở 390 nhân vật luôn nằm trọn trong phần không bị bảng dưới che; không có cuộn ngang | S32 | | Chưa chạy |
| TC-027 | AC-5.1, NFR-11 | E2E | HV | Ở "Chánh điện" | 1. Chụp ảnh 1280 × 720 | Tượng Phật vàng ngồi kiết già trên tòa sen có hào quang, cao ≥ 3 lần chibi; bàn thờ ≥ 2 nến, lư hương nhỏ, hoa, mâm quả; hòm công đức 功德箱; ≥ 4 cột đỏ, ≥ 4 đèn lồng / phướn; đúng 24 bồ đoàn 4 hàng × 6 đối diện tượng; ánh sáng ấm | S32 | | Chưa chạy |
| TC-028 | AC-5.2 | E2E | HV | Ở "Chánh điện" | 1. Chạm tượng Phật 2. Chạm bàn thờ, hòm công đức, một cột | Không mở gì; nhân vật đi tới điểm sàn gần nhất phía trước; không bao giờ đứng trên / sau bàn thờ hay trên bệ tượng | S32 | | Chưa chạy |
| TC-029 | AC-5.3 | E2E | HV | Ở "Chánh điện", đứng yên 10 giây | 1. Quan sát nhân vật | Chỉ đứng yên (không vẫy tay, nhảy, xoay người); khi đi chỉ có động tác đi | S32 | | Chưa chạy |
| TC-030 | AC-5.4 | E2E | HV | Ở "Chánh điện", chưa ngồi | 1. Xem bảng dưới | "Chạm một bồ đoàn trống để ngồi xuống lạy Phật." với "Ngồi vào bồ đoàn" và "Ra sân chùa" | S32 | | Chưa chạy |
| TC-031 | AC-6.1 | E2E | HV | Ở "Chánh điện" | 1. Chạm một bồ đoàn trống | Nhân vật đi tới, quỳ trên bồ đoàn quay về tượng; bảng dưới có "Lạy Phật", "Cầu nguyện", "Cúng dường", "Đứng dậy" | S32 | | Chưa chạy |
| TC-032 | AC-6.1 | E2E | HV | Ở "Chánh điện", đứng cạnh hàng sau | 1. Chọn "Ngồi vào bồ đoàn" | Nhân vật ngồi vào bồ đoàn trống gần nhất | S32 | | Chưa chạy |
| TC-033 | AC-6.2 | E2E | HV | Đang quỳ trên bồ đoàn | 1. Chọn "Lạy Phật" 2. Đo thời gian tới khi nút bật lại | Nhân vật chắp tay lạy 3 lạy; "Lạy Phật" tắt trong lúc lạy, bật lại sau 4 – 8 giây; không có lời cầu nguyện hay giao dịch mới | S32 | | Chưa chạy |
| TC-034 | AC-6.3 | E2E | HV | Đang quỳ | 1. Chọn "Đứng dậy" | Nhân vật đứng cạnh bồ đoàn; bảng dưới như TC-030; bồ đoàn đó trống (HV khác chọn được) | S32 | | Chưa chạy |
| TC-035 | AC-6.4 | E2E | HV | Đang quỳ | 1. Chạm một điểm sàn 2. Ngồi lại, chạm bồ đoàn trống khác | Bước 1: đứng dậy rồi đi tới điểm; bước 2: đứng dậy, đi tới bồ đoàn mới và quỳ | S32 | | Chưa chạy |
| TC-036 | AC-6.5 | E2E | HV | Ở "Chánh điện", chưa ngồi, còn bồ đoàn trống | 1. Xem bảng dưới 2. Ngồi rồi xem số bồ đoàn mình chiếm (HV khác thấy) | Bước 1: không có "Lạy Phật", "Cầu nguyện", "Cúng dường"; bước 2: chỉ một bồ đoàn có nhân vật của HV | S32 | | Chưa chạy |
| TC-037 | AC-6.6 | E2E | HV | `POST /api/dev/temple/bots { count: 1, seated: 1 }` | 1. Ở "Chánh điện", chạm bồ đoàn bot đang ngồi | Nhân vật không ngồi vào, giữ vị trí; "Bồ đoàn này đã có người ngồi. Hãy chọn bồ đoàn khác." | S32 | | Chưa chạy |
| TC-038 | AC-6.7 | E2E | HV | `POST /api/dev/temple/bots { count: 24, seated: 24 }` | 1. Vào "Chánh điện" 2. "Lạy Phật" 3. "Cầu nguyện" | "Các bồ đoàn đều đã có người ngồi. Bạn vẫn có thể lạy Phật, cầu nguyện và cúng dường khi đứng." với "Lạy Phật", "Cầu nguyện", "Cúng dường", "Ra sân chùa"; "Ngồi vào bồ đoàn" tắt; lạy đứng 3 lạy; hộp "Cầu nguyện" mở | S32 | | Chưa chạy |
| TC-039 | AC-7.1 | E2E | HV | Đang quỳ; hôm nay đã gửi 2 lời | 1. "Cầu nguyện" | Hộp "Cầu nguyện": ô "Lời cầu nguyện của bạn" trống, gợi ý "Viết lời cầu nguyện của bạn…", "0/500", "Hôm nay: 2/10 lời cầu nguyện", dòng "Giáo viên của bạn đọc được lời cầu nguyện này. Học viên khác không đọc được." ngay trên "Hủy", "Gửi lời cầu nguyện" | S32 | | Chưa chạy |
| TC-040 | AC-7.2 | E2E | HV | Đang quỳ | 1. "Cầu nguyện", gõ "Con cầu mong kỳ thi HSK 3 tháng sau đạt kết quả tốt." 2. "Gửi lời cầu nguyện" | Hộp đóng, "Lời cầu nguyện của bạn đã được gửi.", nhân vật lạy một lạy; `GET /api/temple/prayers` có đúng lời đó với thời điểm hệ thống nhận | S32 | | Chưa chạy |
| TC-041 | AC-7.3 | E2E | HV | Hộp "Cầu nguyện" mở | 1. Nhấp ô rồi Tab ra 2. Gõ chỉ khoảng trắng / xuống dòng | "Gửi lời cầu nguyện" tắt; dưới ô "Hãy viết lời cầu nguyện trước khi gửi." | S32 | | Chưa chạy |
| TC-042 | AC-7.4 | E2E | HV | Hộp mở, đã gõ "Bình an" | 1. "Hủy" 2. "Tiếp tục viết" 3. Esc 4. "Bỏ" | Bước 1: "Bỏ lời cầu nguyện đang viết?"; bước 2: hộp giữ "Bình an"; bước 3: lại hỏi; bước 4: hộp đóng, không ghi gì | S32 | | Chưa chạy |
| TC-043 | AC-7.4 | E2E | HV | Hộp mở, ô trống | 1. Chạm ra ngoài hộp | Hộp đóng ngay, không hỏi | S32 | | Chưa chạy |
| TC-044 | AC-7.5 | E2E | HV | Chặn `POST /api/temple/prayers` (mất mạng) | 1. Gõ lời, "Gửi lời cầu nguyện" | Hộp vẫn mở với nguyên nội dung, "Chưa gửi được lời cầu nguyện. Vui lòng thử lại."; không có "đã được gửi" | S32 | | Chưa chạy |
| TC-045 | AC-7.6, NFR-5 | API | HV | — | 1. Gửi `POST /api/temple/prayers` cùng `requestId` 3 lần (song song) | Cả 3 trả cùng một lời cầu nguyện; danh sách của HV và T29 có đúng một dòng | — | | Chưa chạy |
| TC-046 | AC-7.6 | E2E | HV | Mạng chậm (route trì hoãn 2 giây) | 1. Bấm "Gửi lời cầu nguyện" 3 lần nhanh | Chỉ một lời được ghi | S32 | | Chưa chạy |
| TC-047 | AC-8.1 | E2E | HV | Hộp mở | 1. Gõ "  南无阿弥陀佛 🙏\nCầu cho mẹ khỏe  " 2. Gửi | Lưu đúng "南无阿弥陀佛 🙏\nCầu cho mẹ khỏe" (bỏ khoảng trắng hai đầu, giữ xuống dòng, chữ Hán và biểu tượng) | S32 | | Chưa chạy |
| TC-048 | AC-8.1 | E2E | HV | Hộp mở | 1. Dán đoạn 600 ký tự | Ô chỉ giữ 500 ký tự đầu, bộ đếm "500/500" | S32 | | Chưa chạy |
| TC-049 | AC-8.1, NFR-6 | API | HV | — | 1. `POST /api/temple/prayers` với text 501 ký tự 2. text "   " | 400 cho cả hai; không lời nào được ghi | — | | Chưa chạy |
| TC-050 | AC-8.1 | E2E | HV | Hộp mở | 1. Gửi "đồ ngốc" | Ghi nhận nguyên văn "đồ ngốc" (không che "***"); T29 hiển thị nguyên văn | S32, T29 | | Chưa chạy |
| TC-051 | AC-8.2 | E2E | HV | Hôm nay đã gửi 10 lời (qua API) | 1. "Cầu nguyện", gõ "Lời 11" 2. Gửi | Không ghi; hộp giữ "Lời 11"; "Hôm nay bạn đã gửi đủ 10 lời cầu nguyện. Hãy quay lại vào ngày mai." | S32 | | Chưa chạy |
| TC-052 | AC-8.2 | API | HV | 10 lời hôm nay | 1. `POST /api/dev/clock` sang 00:00:05 ngày mai (giờ VN) 2. `GET /api/temple` 3. Gửi một lời | `prayersToday` = 0; gửi được | — | | Chưa chạy |
| TC-053 | AC-8.3 | API | HV, GV | Có một lời cầu nguyện id X | 1. HV `PATCH /api/temple/prayers/X` / `DELETE /api/temple/prayers/X` 2. GV `PUT` / `DELETE /api/temple-prayers/X` | Không có cách sửa / xóa: 404 cho mọi yêu cầu; nội dung, thời điểm, người gửi không đổi | — | | Chưa chạy |
| TC-054 | AC-8.4 | E2E | HV | HV có 25 lời | 1. "Lời cầu nguyện của tôi" 2. "Xem thêm" | Bảng liệt kê 20 lời mới nhất trước, mỗi lời "dd/MM/yyyy HH:mm" và nội dung đầy đủ dạng văn bản; "Xem thêm" thêm 5 lời cũ rồi biến mất; có "Đóng", không có nút sửa / xóa | S32 | | Chưa chạy |
| TC-055 | AC-8.5 | E2E | HV | HV chưa gửi lời nào | 1. "Lời cầu nguyện của tôi" | "Bạn chưa gửi lời cầu nguyện nào." | S32 | | Chưa chạy |
| TC-056 | AC-9.1 | E2E | HV | Số dư 1.250 xu, đã cúng dường tổng 300 xu | 1. Đang quỳ, "Cúng dường" | Bảng "Cúng dường": "Số dư: 1.250 xu", "Bạn đã cúng dường tổng cộng 300 xu", "10 xu", "50 xu", "100 xu", "500 xu", ô "Số xu khác", "Xu cúng dường được trừ khỏi ví và không được hoàn lại.", "Đóng", nút cúng dường tắt | S32 | | Chưa chạy |
| TC-057 | AC-9.1 | E2E | HV | Chưa từng cúng dường | 1. "Cúng dường" | "Bạn đã cúng dường tổng cộng 0 xu" | S32 | | Chưa chạy |
| TC-058 | AC-9.2 | E2E | HV | Số dư 1.250 xu | 1. Chọn "100 xu" 2. Nhập "250" vào "Số xu khác" | Bước 1: "100 xu" đang chọn, nút "Cúng dường 100 xu" bật; bước 2: "Cúng dường 250 xu" bật | S32 | | Chưa chạy |
| TC-059 | AC-9.3 | E2E | HV | Số dư 200.000 xu | 1. Nhập lần lượt "10,5", "-50", "0", "9", "1e3", "abc", "100001" | Mỗi lần: nút tắt và "Số xu phải là số nguyên từ 10 đến 100.000 xu."; không tràn bố cục | S32 | | Chưa chạy |
| TC-060 | AC-9.4 | E2E | HV | Đã chọn 100 xu | 1. "Cúng dường 100 xu" 2. "Hủy" | Bước 1: hộp "Xác nhận cúng dường" với "Bạn cúng dường 100 xu. Xu đã cúng dường không được hoàn lại.", "Hủy", "Xác nhận"; bước 2: hộp đóng, vẫn chọn 100 xu, số dư không đổi | S32 | | Chưa chạy |
| TC-061 | AC-9.5 | E2E | HV | Số dư 1.250, tổng 0 | 1. Chọn 100 xu → "Cúng dường 100 xu" → "Xác nhận" 2. Mở lại "Cúng dường" | "Bạn đã cúng dường 100 xu. Cảm ơn tấm lòng của bạn.", số dư 1.150 xu, nhân vật lạy một lạy; bước 2: "Bạn đã cúng dường tổng cộng 100 xu" | S32 | | Chưa chạy |
| TC-062 | AC-9.6 | E2E | HV | Số dư 80 xu | 1. "Cúng dường" 2. Nhập "150" | "100 xu", "500 xu" tắt; bước 2: nút tắt, "Bạn không đủ xu. Số dư: 80 xu." | S32 | | Chưa chạy |
| TC-063 | AC-9.7 | E2E | HV | Số dư 5 xu | 1. "Cúng dường" | "Bạn chưa đủ xu để cúng dường. Chơi trò chơi để nhận thêm xu."; mọi mức chọn nhanh, ô "Số xu khác" và nút cúng dường tắt; "Đóng" dùng được | S32 | | Chưa chạy |
| TC-064 | AC-10.1 | API | HV | Số dư 100 | 1. `POST /api/temple/offerings { amount: 150 }` | 409, `error.code` `INSUFFICIENT_COINS`, số dư vẫn 100, không giao dịch | — | | Chưa chạy |
| TC-065 | AC-10.1 | E2E | HV | Số dư 100, S32 mở ở hai thẻ | 1. Thẻ A cúng dường 100 xu 2. Thẻ B (vẫn hiển thị 100) cúng dường 100 xu | Thẻ B: "Bạn không đủ xu để cúng dường 100 xu." và số dư hiển thị đổi thành 0 xu | S32 | | Chưa chạy |
| TC-066 | AC-10.2, NFR-5 | API | HV | Số dư 100 | 1. Gửi song song 5 `POST /api/temple/offerings { amount: 100 }` cùng một `requestId` 2. Gửi song song 2 yêu cầu `requestId` khác nhau | Bước 1: số dư 0, đúng 1 giao dịch; bước 2: 1 thành công, 1 `INSUFFICIENT_COINS`; số dư không bao giờ âm | — | | Chưa chạy |
| TC-067 | AC-10.3 | E2E | HV | Chặn `POST /api/temple/offerings` (lỗi mạng) | 1. Xác nhận cúng dường 100 xu | "Chưa cúng dường được. Vui lòng thử lại."; vẫn chọn 100 xu; số dư hiển thị không đổi | S32 | | Chưa chạy |
| TC-068 | AC-10.4 | E2E | HV | Vừa cúng dường 100 xu (số dư 1.150) | 1. "Quay lại" → S26 → "Lịch sử xu" | Dòng "Cúng dường ở chùa" "−100 xu", thời điểm "dd/MM/yyyy HH:mm", "Số dư 1.150 xu"; số dư S26 là 1.150 xu | S26 | | Chưa chạy |
| TC-069 | AC-10.4 | E2E | HV | Như trên | 1. Mở S24 Cửa hàng, S28 | Số dư 1.150 xu ở mọi màn hình | S24, S28 | | Chưa chạy |
| TC-070 | AC-10.5, NFR-5 | API | HV | Số dư 500 | 1. Song song: cúng dường 200, mua số may mắn 3 số (300 xu, 021), cúng dường 100 2. Đọc số dư và "Lịch sử xu" | Mỗi thao tác áp dụng đúng một lần hoặc bị từ chối vì không đủ xu; số dư cuối = 500 − tổng các khoản đã ghi; không âm | — | | Chưa chạy |
| TC-071 | AC-10.6 | API | HV | — | 1. Cúng dường 10 xu 15 lần trong ngày 2. `GET /api/game/home` (số xu hôm nay của trò chạy) | Cả 15 lần thành công (không giới hạn ngày); "Hôm nay: {x}/300 xu" không đổi; không có giao dịch cộng xu nào cho lạy / cầu nguyện / cúng dường; không có API hủy / hoàn | — | | Chưa chạy |
| TC-072 | AC-11.1 | E2E | HV ×2 | Học viên Một và Hai mở S32 ở hai ngữ cảnh | 1. Một vào chánh điện, ngồi bồ đoàn 2. Hai vào chánh điện | Hai thấy nhân vật của Một kèm "Học viên Một" quỳ trên bồ đoàn đó; khi Một đi / ngồi / đứng / lạy, Hai thấy trong ≤ 500 ms; nhân vật của Hai đi xuyên qua nhân vật của Một | S32 | | Chưa chạy |
| TC-073 | AC-11.1 | E2E | HV ×2 | Một ở "Sân chùa", Hai ở "Chánh điện" | 1. Quan sát | Mỗi người chỉ thấy người cùng khu vực | S32 | | Chưa chạy |
| TC-074 | AC-11.2, AC-11.3 | E2E | HV ×2 | Như TC-072 | 1. Một gửi lời cầu nguyện và cúng dường 100 xu 2. Hai quan sát S32, S26 "Kênh chung" | Hai chỉ thấy nhân vật của Một lạy một lạy; không thấy nội dung, việc gửi, số xu hay việc cúng dường; không có nút trò chuyện, lời mời hay bong bóng lời nói trên S32 | S32, S26 | | Chưa chạy |
| TC-075 | AC-11.4 | E2E | HV ×2 | Một đang ngồi, Hai xem | 1. Một chọn "Quay lại" 2. Một mở lại, ngồi, rồi đóng hẳn thẻ / tắt mạng | Bước 1: nhân vật Một biến khỏi S32 của Hai ≤ 2 giây, bồ đoàn trống lại; bước 2: ≤ 10 giây | S32 | | Chưa chạy |
| TC-076 | AC-11.4 | E2E | HV, GV | Một đang ngồi, Hai xem | 1. GV khóa tài khoản Học viên Một (T04) | ≤ 10 giây nhân vật Một biến khỏi S32 của Hai; Một bị đưa về A01 ở thao tác kế tiếp | S32 | | Chưa chạy |
| TC-077 | AC-11.5, NFR-12 | E2E | HV ×2 | Cả hai trong chánh điện | 1. Cùng lúc chạm cùng một bồ đoàn trống | Đúng một người ngồi; người kia dừng trước bồ đoàn với "Bồ đoàn này đã có người ngồi. Hãy chọn bồ đoàn khác." | S32 | | Chưa chạy |
| TC-078 | AC-11.6 | E2E | HV ×2 | Một mở S32 ở thẻ A, Hai xem | 1. Một mở S32 ở thẻ B 2. Thẻ A chọn "Dùng ở đây" | Hai chỉ thấy một nhân vật của Một (theo thẻ B); thẻ A hiện "Bạn đang ở chùa trên một thẻ hoặc thiết bị khác." với "Dùng ở đây"; bước 2: thẻ A dùng lại, thẻ B hiện dòng đó | S32 | | Chưa chạy |
| TC-079 | AC-12.1 | E2E | GV | Workspace có 3 lời cầu nguyện | 1. Cô Lan mở "Kho tự học" → "Lời cầu nguyện" | T29 trong khung GV, thanh bên "Kho tự học" đang chọn; dòng "Lời cầu nguyện học viên gửi ở Chùa trong mục Giải trí. Học viên được báo trước rằng giáo viên đọc được lời cầu nguyện."; "Tổng: 3 lời cầu nguyện"; bảng | T29 | | Chưa chạy |
| TC-080 | AC-12.2 | E2E | GV | 25 lời của 2 HV | 1. Mở T29 2. Trang 2 | Mới nhất trước, 20 dòng / trang; cột "Thời gian" (dd/MM/yyyy HH:mm giờ VN), "Học viên" (Họ tên), "Lời cầu nguyện" (đầy đủ), "Trạng thái" | T29 | | Chưa chạy |
| TC-081 | AC-12.3, NFR-6 | E2E | GV | HV gửi `<b>đậm</b> <script>alert(1)</script> https://example.com` và một lời 500 ký tự có xuống dòng | 1. Mở T29 | Hiển thị đúng từng ký tự dạng chữ (không in đậm, không chạy mã, không tạo liên kết); lời dài tự xuống dòng, không cắt, không cuộn ngang ở 1280 px | T29 | | Chưa chạy |
| TC-082 | AC-12.4 | E2E | GV | Workspace mới chưa có lời nào | 1. Mở T29 | "Chưa có lời cầu nguyện nào. Học viên gửi lời cầu nguyện ở Chùa trong mục Giải trí.", "Tổng: 0 lời cầu nguyện", không có bảng | T29 | | Chưa chạy |
| TC-083 | AC-12.5 | E2E | GV | Chặn `GET /api/temple-prayers` (500) | 1. Mở T29 2. Bỏ chặn, "Thử lại" | "Không tải được danh sách lời cầu nguyện. Vui lòng thử lại." + "Thử lại", không có "Tổng: 0" hay bảng trống; bước 2: bảng hiện | T29 | | Chưa chạy |
| TC-084 | AC-12.6 | E2E | GV, HV | GV đang mở T29 | 1. HV gửi một lời mới 2. GV xem (không tải lại) 3. GV tải lại | Bước 2: bảng không đổi; bước 3: lời mới ở đầu | T29 | | Chưa chạy |
| TC-085 | AC-13.1 | E2E | GV | Lời "Cầu cho Lân thi tốt" của Học viên Một; Học viên Hai có lời khác | 1. Gõ "lan" 2. Gõ "hoc vien hai" | Bước 1: lời có "Lân" hiện (không phân biệt hoa thường / dấu), về trang 1, "Tìm thấy {m} lời cầu nguyện"; bước 2: chỉ lời của Học viên Hai | T29 | | Chưa chạy |
| TC-086 | AC-13.2 | E2E | GV | Lời của 2 HV ở nhiều ngày | 1. "Học viên" = Học viên Một 2. "Từ ngày" = hôm qua, "Đến ngày" = hôm nay 3. Thêm ô tìm | Danh sách "Học viên" chỉ gồm HV có lời, theo Họ tên, mặc định "Tất cả học viên"; mỗi bước chỉ còn lời thỏa mọi điều kiện cùng lúc (tính cả hai ngày), về trang 1, "Tìm thấy {m} lời cầu nguyện" cập nhật | T29 | | Chưa chạy |
| TC-087 | AC-13.3 | E2E | GV | — | 1. Gõ "khongcochuoinay" 2. "Xóa bộ lọc" | "Không có lời cầu nguyện nào khớp với tìm kiếm và bộ lọc." + "Xóa bộ lọc"; bước 2: ô tìm, "Học viên", "Từ ngày", "Đến ngày" về mặc định, bảng đầy đủ | T29 | | Chưa chạy |
| TC-088 | AC-13.4 | E2E | GV | — | 1. "Từ ngày" 05/12/2026, "Đến ngày" 01/12/2026 | "Ngày bắt đầu phải trước hoặc bằng ngày kết thúc."; danh sách không lọc theo ngày | T29 | | Chưa chạy |
| TC-089 | AC-13.5 | E2E | GV | 3 lời mới | 1. Mở T29 | Mỗi lời mới: nhãn "Chưa đọc", chữ đậm; cạnh "Tổng: 3 lời cầu nguyện" là "Chưa đọc: 3" | T29 | | Chưa chạy |
| TC-090 | AC-13.6 | E2E | GV | Đang ở trang 2 với bộ lọc "Học viên" | 1. "Đánh dấu đã đọc" trên một dòng 2. "Đánh dấu chưa đọc" 3. Mở T29 ở thẻ khác | "Chưa đọc: {u}" giảm 1 ngay rồi tăng lại; trang và bộ lọc giữ nguyên; thẻ khác thấy trạng thái đã lưu | T29 | | Chưa chạy |
| TC-091 | AC-13.7 | E2E | GV | — | 1. Xem T29 | Không có nút sửa, ẩn, xóa, xuất tệp, gửi thay, trả lời hay đổi xu | T29 | | Chưa chạy |
| TC-092 | AC-14.1, NFR-7 | API | HV | Học viên Một có lời X | 1. Học viên Hai gọi `GET /api/temple/prayers` 2. Học viên Hai gọi `GET /api/temple-prayers` | Bước 1: chỉ lời của Hai (không có X); bước 2: 404 | — | | Chưa chạy |
| TC-093 | AC-14.1 | API | GV | Workspace 1 có lời X; GV workspace 2 | 1. GV2 `GET /api/temple-prayers` 2. GV2 `PATCH /api/temple-prayers/X { read: true }` | Bước 1: không có X; bước 2: 404 | — | | Chưa chạy |
| TC-094 | AC-14.1 | E2E | HV | Học viên Một đã cầu nguyện | 1. Học viên Hai mở S09 (bảng xếp hạng), S10 (hồ sơ của Một), S12, S26 "Kênh chung" | Không có dấu hiệu nào về lời cầu nguyện hay việc tới chùa của Một | S09, S10, S12, S26 | | Chưa chạy |
| TC-095 | AC-14.2, NFR-7 | API | GV | HV đã cúng dường | 1. GV mở T29 và kiểm tra mọi phản hồi mạng (`/api/temple-prayers`, `/api/students`) | Không có trường nào về cúng dường (số lần, số xu, tổng) | T29 | | Chưa chạy |
| TC-096 | AC-14.3 | API | HV, GV | Lời X của workspace 1 | 1. GV workspace 1 `PATCH /api/temple-prayers/000000000000000000000000` 2. `PATCH /api/temple-prayers/abc` 3. GV2 với X | Cả ba: 404 với cùng `error.code` `NOT_FOUND` và cùng thông điệp | — | | Chưa chạy |
| TC-097 | AC-14.4 | E2E | HV | Học viên Một | 1. Mở `/gv/kho-tu-hoc/loi-cau-nguyen` | Chuyển tới S01 "Lớp của tôi", không có lời cầu nguyện | S01 | | Chưa chạy |
| TC-098 | AC-14.5 | E2E | GV | Học viên Hai có lời; GV khóa Học viên Hai | 1. Mở T29 | Lời của Học viên Hai vẫn hiện; ví và giao dịch cúng dường của Hai còn (mở khóa rồi kiểm tra) | T29 | | Chưa chạy |
| TC-099 | AC-14.6 | E2E | GV | Học viên Ba có 2 lời và đã cúng dường | 1. GV xóa Học viên Ba (T04) 2. Mở T29 | Lời của Học viên Ba biến mất ngay, "Tổng: {n}" giảm 2; dữ liệu của Ba (lời, ví, giao dịch) không còn | T29 | | Chưa chạy |
| TC-100 | AC-15.1 | E2E | HV | Tắt WebGL (`--disable-webgl`, hoặc `addInitScript` xóa `WebGLRenderingContext`) | 1. Mở S32 2. "Lạy Phật" 3. "Cầu nguyện" 4. "Cúng dường" | Bản 2D: "Quay lại", tiêu đề, "Lời cầu nguyện của tôi", hình 2D chùa nhìn từ ngoài (tên "Chùa nhìn từ ngoài: cổng bài lâu ba gian và chánh điện mái hai tầng, tre hai bên sân" — cổng bài lâu và mái hai tầng), hình 2D chánh điện (tượng Phật, bàn thờ, bồ đoàn), "Thiết bị của bạn không hiển thị được hình 3D. Bạn vẫn dùng được đầy đủ.", ba nút dùng ngay; "Lạy Phật" → "Bạn đã lạy Phật." | S32 | | Chưa chạy |
| TC-101 | AC-15.2, NFR-8 | E2E | HV | Chỉ dùng bàn phím | 1. Tab tới "Vào chánh điện", Enter 2. Tab "Ngồi vào bồ đoàn", Enter 3. "Lạy Phật" 4. "Đứng dậy" | Thứ tự Tab: "Quay lại" → … → các nút bảng dưới; nhân vật đi / ngồi / đứng như khi chạm; vùng thông báo đọc "Bạn đang ở Chánh điện.", "Bạn đã ngồi vào bồ đoàn.", "Bạn đã lạy Phật." | S32 | | Chưa chạy |
| TC-102 | AC-15.3, NFR-8 | E2E | HV | Đang quỳ | 1. "Cầu nguyện" (Tab trong hộp, Esc) 2. "Cúng dường" → chọn → xác nhận → Esc 3. "Lời cầu nguyện của tôi" → Esc | Hộp "Cầu nguyện": tiêu điểm ở ô nhập, Tab không ra ngoài hộp; mỗi hộp khác: tiêu điểm ở tiêu đề; Esc = "Hủy" / "Tiếp tục viết" / "Đóng"; đóng hộp → tiêu điểm về nút đã mở | S32 | | Chưa chạy |
| TC-103 | AC-15.4 | E2E | HV | `prefers-reduced-motion: reduce` | 1. Mở S32, chạm một điểm 2. "Vào chánh điện" 3. Ngồi, "Lạy Phật" | Nhân vật đặt ngay tại đích; đổi khu vực tức thì không tối dần; không có hoạt ảnh lạy mà hiện "Bạn đã lạy Phật."; khói, đèn lồng, cây và khóm tre đứng yên; mọi chức năng dùng được | S32 | | Chưa chạy |
| TC-104 | AC-15.5 | E2E | HV | Giả lập khung hình thấp (`window.__templeFps = 10` hoặc CPU throttling 20×) | 1. Mở S32, chờ 6 giây | Chuyển động trang trí dừng; không có thông báo lỗi; mọi chức năng dùng được | S32 | | Chưa chạy |
| TC-105 | NFR-1, NFR-2, NFR-3, NFR-4, NFR-12 | Thủ công | HV, GV | Thiết bị tham chiếu, dữ liệu tải (50.000 lời; 100 HV) | Đo theo spec | Đạt ngưỡng p95 / khung hình / dung lượng của NFR-1 – NFR-4, NFR-12 | S32, T29 | | Thủ công |
| TC-106 | NFR-10 | Thủ công | — | Sau TC-040, TC-061, TC-079 | Đọc nhật ký API | Có `temple.open`, `temple.prayer` (chỉ độ dài), `temple.offering` (số xu, kết quả), `temple.admin.list`; không có họ tên, email hay nội dung lời cầu nguyện | — | | Thủ công |
| TC-107 | NFR-11 | Thủ công | Người am hiểu chùa | Ảnh chụp TC-008, TC-020, TC-027 | Xem lại | 0 chi tiết sai hoặc thiếu tôn trọng | S26, S32 | | Thủ công |
| TC-108 | NFR-9 | Thủ công | HV | Điện thoại thật 360 × 640 | Mở hộp "Cầu nguyện" với bàn phím ảo | Ô nhập, dòng báo giáo viên đọc được và "Gửi lời cầu nguyện" tới được không cần cuộn ngang | S32 | | Thủ công |
| TC-109 | AC-2.7 | E2E | HV | Cửa sổ 1280 × 800 | 1. Mở S26 2. Nhấn "Thu nhỏ" tới mức nhỏ nhất, chụp ảnh 3. Đọc `data-village` → `map`, `zoom` 4. Kéo bản đồ về phía vùng chùa tới hết mức 5. Mở lại S26, đọc `zoom` | Ở mức 0 % thấy trọn thị trấn, vùng ngoại ô "Sân bay" / "Ga tàu" và vùng "Ngoại ô phía tây" có chùa cùng dải bìa rừng ở cả bốn phía; `map` gồm cả vùng phía tây (x nhỏ nhất < −90); kéo được tới khi khuôn viên chùa ở giữa cửa sổ; khi mở lại S26 góc nhìn ban đầu vẫn là mức 50 %, nhân vật ở giữa | S26 | | Chưa chạy |
| TC-110 | AC-4.7, AC-2.1 | E2E | HV | Thiết bị có 3D, DPR 2 (`deviceScaleFactor: 2`) | 1. Mở S32, đọc kích thước canvas so với kích thước hiển thị 2. Chụp ảnh "Sân chùa" 3. Mở S26, đi tới chùa, chụp ảnh cổng và chánh điện 4. Xem danh sách tệp tải về (tab Network) | Canvas S32 vẽ ở tỉ lệ điểm ảnh 2 (hoặc giảm theo NFR khi cửa sổ quá lớn), cạnh mịn, có bóng đổ mềm; cổng bài lâu và mặt tiền chánh điện ở S32 giống cổng và chánh điện trên S26 (cùng số cột, mái, cửa tròn, cửa sổ tròn, bậc đá đôi); không tải tệp mô hình 3D nào (.glb / .gltf / .obj / .fbx) | S26, S32 | | Chưa chạy |

## Ghi chú lần chạy

<!-- Mới nhất ở trên. -->
