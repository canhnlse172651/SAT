---
id: 024
slug: temple-prayers-and-offerings
title: Temple prayers and offerings
status: implementing
branch: feat/024-temple-prayers-and-offerings
created: 2026-11-30
updated: 2026-12-01
approved_by: canh
approved_at: 2026-12-01
reopened_reason: V26-67: temple moved to west outskirts, larger, paifang gate, bamboo, new hall look
---

# Temple prayers and offerings (Chùa — cầu nguyện và cúng dường)

<!--
SPEC = WHAT the system must do and WHY. Never HOW: no frameworks, tables, endpoints, class names.
Audience: product owner, QA, and the agents downstream. Every statement must be testable.

Machine-checked format (sdd check):
- Requirement heading:  ### REQ-<n>: <title>
- Acceptance criterion: - AC-<n>.<m>: <EARS sentence>      (n = parent REQ number)
- Non-functional:       - NFR-<n>: <category>: <measurable target with a number>
- EARS keywords stay in ENGLISH UPPERCASE even when the prose is in another language:
    Ubiquitous  THE SYSTEM SHALL <response>
    Event       WHEN <trigger> THE SYSTEM SHALL <response>
    State       WHILE <state> THE SYSTEM SHALL <response>
    Unwanted    IF <condition> THEN THE SYSTEM SHALL <response>
    Optional    WHERE <feature is included> THE SYSTEM SHALL <response>
- Every unknown → [NEEDS CLARIFICATION: <specific question>]. Never guess silently.
- Frontmatter status changes ONLY through the CLI (sdd set-status / sdd approve).
-->

## 1. Summary

Khu Giải trí của học viên (HV) đã có bản đồ thành phố 3D S26 (019) với nhân vật chibi đi bộ, thành phố trực tuyến (020),
ví xu (017) và vùng **ngoại ô** có "Sân bay" và "Ga tàu" (022). Chủ dự án (canh, 2026-11-30) muốn thêm một nơi yên tĩnh
mang văn hóa Trung Hoa, nguyên văn: «tạo một ngôi chùa theo phong cách phật giáo trung quốc ngoài ngoại ô , làm chức năng
cho user đến chùa cầu nguyện, và cúng dường , render UI ngôi chùa , khung viên chùa bên ngoài , khi vào trong là chánh
điện và có tượng phật ở chánh điện , có từng ô thảm tròn cho từng user ngồi vào lạy phật và cầu nguyện , có nút mở popup
input để nhập lời cầu nguyện và submit , có nút mở chế độ cúng dường , user cho đi số xu của mình để cúng dường , và các
lời cầu nguyện của các user sẽ được admin thấy hết và quản lí bằng 1 table».

Module 024 định nghĩa **Chùa**: một công trình mới **#17 "Chùa"** kiểu chùa Phật giáo Trung Hoa ở **vùng "Ngoại ô phía
tây"** của S26 — vùng riêng bên kia dải rừng phía tây, không chung với "Sân bay" / "Ga tàu" —, tới bằng **"Đường lên
chùa"** xuyên qua dải rừng đó (Sửa 2026-11-30, V26-67; trước đó: ở vùng ngoại ô phía nam của 022, lối rẽ từ "Đường ra
ngoại ô"). Chạm vào chùa thì nhân vật của HV đi tới cổng rồi mở màn hình mới **S32** toàn
cửa sổ: **sân chùa** 3D (cổng bài lâu 牌楼 ba gian, khóm tre hai bên sân, lư hương, đèn đá, mặt tiền chánh điện trên nền đá
hai cấp) → bước vào **chánh điện** 大雄宝殿 có **tượng
Phật** trên tòa sen, bàn thờ, hòm công đức và các hàng **bồ đoàn** (蒲团, thảm tròn). HV cho nhân vật **ngồi vào một bồ
đoàn**, **lạy Phật**, mở hộp **"Cầu nguyện"** để viết và gửi lời cầu nguyện, hoặc mở chế độ **"Cúng dường"** để cho đi một
số xu của mình — trừ khỏi ví 017 đúng một lần, không bao giờ âm, ghi trong "Lịch sử xu". Ở phía giáo viên (GV — "admin"
trong yêu cầu; dự án không có vai trò quản trị nào khác), màn hình mới **T29 "Lời cầu nguyện"** là một bảng chứa **mọi lời
cầu nguyện** của HV trong workspace.

**Ngoại lệ về riêng tư (theo yêu cầu của chủ dự án):** mọi dữ liệu Tự học / Giải trí xưa nay là riêng của HV, GV không
thấy gì (V15, 017 – 023). Riêng **lời cầu nguyện** của 024 thì **GV của workspace đọc được tất cả** — vì vậy hộp "Cầu
nguyện" luôn báo cho HV biết trước khi gửi. Học viên khác không bao giờ đọc được lời cầu nguyện của nhau; GV không thấy gì về việc cúng dường (xu vẫn riêng tư).
Chánh điện **dùng chung theo thời gian thực** như thành phố trực tuyến 020: HV cùng workspace thấy nhân vật và Họ tên của
nhau, mỗi bồ đoàn một người, 24 bồ đoàn; không có trò chuyện trong chùa. Trên T29 GV tìm, lọc theo HV và khoảng ngày,
đánh dấu "Đã đọc" / "Chưa đọc" (chủ dự án chọn các phương án đề xuất, 2026-11-30 — §12).

**Thay đổi V26-67 (chủ dự án, 2026-11-30):** chùa rời vùng ngoại ô của "Sân bay" / "Ga tàu" sang vùng **"Ngoại ô phía
tây"** riêng; khuôn viên **lớn gấp khoảng hai lần** mỗi chiều (rộng 22 – 26 m, sâu 14 – 18 m bản đồ) và chánh điện là tòa
nhà lớn nhất, cao nhất của mọi vùng ngoại ô; **cổng là cổng bài lâu 牌楼** ba gian (4 cột đỏ, mái giữa cao, hai mái bên
thấp, biển chữ 福); **khóm tre** hai bên sân trước; **chánh điện** trên nền đá hai cấp với lan can gỗ đỏ, bậc đá đôi lan
can đá trắng, mái hai tầng 重檐歇山顶 ngói ống xám đậm, cửa sổ tròn và cửa tròn đỏ đinh vàng — vẽ lại cả trên bản đồ S26 và
ở sân chùa S32 (REQ-2, REQ-3, REQ-4, §7). Bảo tháp, gác chuông và gác trống bỏ khỏi chùa. Chánh điện bên trong, lời cầu
nguyện, cúng dường, chánh điện dùng chung, T29 và riêng tư không đổi.

**Thay đổi V26-68 (chủ dự án, 2026-12-01):** **tượng Phật** trong chánh điện chi tiết và đẹp hơn theo một hình tham khảo
(tượng Phật ngồi tròn trịa kiểu chibi), chủ dự án chốt bản đã dựng: vẫn **màu vàng**, dáng hiền hòa, đầu to và tròn không
má phồng, mắt nhắm, miệng mỉm cười, bạch hào đỏ, **tóc đen** xoắn ốc có nhục kế, **không tóc mái**, tai nhỏ hơi nhô ra với
dái tai dài, thân thon vai hẹp, áo cà sa vàng đậm hở vai phải với dải chéo ngực viền đỏ, chuỗi hạt và vòng tay hạt, ấn
thiền định, hai lòng bàn chân ngửa, tòa sen tám cạnh hai vòng cánh hồng (§7 bảng "Chánh điện" #1). Không AC nào đổi câu
chữ; phần còn lại của chùa không đổi.

## 2. Goals & Success Metrics

| Goal | Metric | Target |
|------|--------|--------|
| Thêm một nơi trải nghiệm văn hóa Trung Hoa trong khu Giải trí | Tỷ lệ HV đã mở S26 trong một tuần cũng vào chánh điện của chùa trong tuần đó, đo 30 ngày sau phát hành | ≥ 15% |
| Cầu nguyện dễ làm | Kiểm thử khả dụng 10 HV trên điện thoại: từ quảng trường S26, tới chùa, vào chánh điện, ngồi vào bồ đoàn và gửi một lời cầu nguyện không cần giúp | ≥ 8/10 HV, mỗi người ≤ 120 giây |
| HV biết ai đọc lời cầu nguyện | Tỷ lệ HV trả lời đúng "Ai đọc được lời cầu nguyện của bạn?" (giáo viên — không phải học viên khác) ngay sau khi gửi, trong kiểm thử khả dụng | ≥ 9/10 HV |
| GV đọc được mọi lời cầu nguyện | Kiểm thử với 5 GV: trên T29 tìm lời cầu nguyện mới nhất của một HV cho trước trong workspace có ≥ 200 lời cầu nguyện | ≥ 4/5 GV, mỗi người ≤ 60 giây |
| Ví xu đúng | Số lần số dư âm, trừ xu cúng dường hai lần hoặc trừ sai số xu | 0 (AC-10.1, AC-10.2, NFR-5) |
| Riêng tư | Số lời cầu nguyện hay lần cúng dường của một HV tới thiết bị của HV khác hoặc của GV workspace khác | 0 (REQ-14, NFR-7) |
| Chùa trông đúng và trang nghiêm | Chủ dự án duyệt hình chùa trên S26 và S32 theo các bảng đặc điểm ở §7; người am hiểu chùa Phật giáo Trung Hoa xem lại | 100% đặc điểm có mặt; 0 chi tiết bị đánh giá là sai hoặc thiếu tôn trọng (NFR-11) |

## 3. Actors & Context

- **Học viên (HV)** — mọi HV đã kích hoạt, không bị khóa của workspace (001), không cần thuộc lớp nào (V14-1, V15). Dùng
  điện thoại là chính (360–430 px, cầm dọc), trên máy tính dùng chuột hoặc bàn phím. Đã có bản đồ S26 và nhân vật đi bộ
  (019), nhân vật chibi (011), ví xu và "Lịch sử xu" (017), ngoại ô với "Sân bay" / "Ga tàu" (022). Hôm nay xu chỉ được
  tiêu ở Cửa hàng (017), cược ở AI là triệu phú (018) và mua số may mắn (021).
- **Giáo viên (GV)** — chủ workspace, người quản trị duy nhất (D1). **Không vào chùa** (S32 là màn hình HV). Đọc mọi lời
  cầu nguyện của HV trong workspace trên **T29** (desktop ≥ 1280 px). Không cấu hình gì của chùa.
- **Hệ thống** — hiển thị chùa trên S26 và S32, ghi nhận lời cầu nguyện, trừ xu cúng dường trên ví của 017, hiển thị lời
  cầu nguyện cho GV.
- **Module 017** — sở hữu ví xu, giao dịch, "Lịch sử xu"; 024 thêm một loại giao dịch trừ xu (REQ-10).
- **Module 019 / 022** — sở hữu S26, ngoại ô của "Sân bay" / "Ga tàu", mặt đi được, menu "Chỉ đường"; 024 thêm vùng
  "Ngoại ô phía tây" (dải rừng ngăn phía tây, "Đường lên chùa"), công trình #17 và dòng menu #10 (REQ-2, REQ-3; tác động
  ghi ở §10; Sửa 2026-11-30, V26-67 — trước đó: công trình #17 ở vùng ngoại ô của 022).
- **Module 020** — thành phố trực tuyến trên S26; HV rời S26 để vào S32 thì rời thành phố theo 020 AC-1.4; trong chùa HV cùng
  workspace thấy nhau theo thời gian thực theo cùng cách (REQ-11), không có trò chuyện.

## 4. User Stories

- US-1 (P1): Là HV, tôi muốn tìm ngôi chùa ở ngoại ô trên bản đồ, đi bộ tới, dạo sân chùa rồi vào chánh điện, để trải
  nghiệm một ngôi chùa Trung Hoa.
  - Why this priority: là lối vào và khung cảnh của toàn bộ tính năng.
  - Independent test: 09:00 ngày 01/12/2026, HV Trần Minh Anh mở S26 → chạm công trình "Chùa" ở vùng "Ngoại ô phía tây" →
    nhân vật đi theo "Đường lên chùa" xuyên qua dải rừng phía tây tới cổng bài lâu trong 10 – 18 giây → S32 mở ở "Sân
    chùa", nhân vật đứng ngay trong cổng, thấy hai khóm tre hai bên sân, lư hương và mặt tiền chánh điện trên nền đá →
    "Vào chánh điện" (Sửa 2026-11-30, V26-67; trước đó: theo "Đường ra ngoại ô", thấy gác chuông, gác trống) → nhân vật đi tới cửa chánh điện, màn hình tối dần rồi
    hiện "Chánh điện" với tượng Phật trên tòa sen và các hàng bồ đoàn → "Quay lại" → S26, nhân vật đứng trước cổng chùa.
- US-2 (P1): Là HV, tôi muốn ngồi vào một bồ đoàn, lạy Phật và gửi lời cầu nguyện của mình, biết trước ai đọc được nó.
  - Why this priority: là lõi của yêu cầu ("ngồi vào lạy phật và cầu nguyện", "popup input … submit").
  - Independent test: tiếp US-1 → chạm một bồ đoàn trống → nhân vật đi tới, quỳ trên bồ đoàn hướng về tượng Phật → "Lạy
    Phật" → nhân vật chắp tay lạy 3 lạy → "Cầu nguyện" → hộp "Cầu nguyện" có dòng "Giáo viên của bạn đọc được lời cầu
    nguyện này. Học viên khác không đọc được." → gõ "Con cầu mong kỳ thi HSK 3 tháng sau đạt kết quả tốt." → "Gửi lời cầu
    nguyện" → "Lời cầu nguyện của bạn đã được gửi.", nhân vật chắp tay lạy một lạy.
- US-3 (P1): Là HV, tôi muốn cúng dường một số xu của mình ở chùa.
  - Why this priority: là phần thứ hai của yêu cầu ("user cho đi số xu của mình để cúng dường").
  - Independent test: Minh Anh có 1.250 xu, đang ngồi trên bồ đoàn → "Cúng dường" → bảng "Cúng dường" có "Số dư: 1.250
    xu" → chọn 100 xu → "Cúng dường 100 xu" → hộp "Xác nhận cúng dường" → "Xác nhận" → "Bạn đã cúng dường 100 xu. Cảm ơn
    tấm lòng của bạn.", số dư 1.150 xu; "Lịch sử xu" trên S26 có "Cúng dường ở chùa −100 xu".
- US-4 (P1): Là GV, tôi muốn xem mọi lời cầu nguyện của học viên trong workspace trong một bảng.
  - Why this priority: chủ dự án yêu cầu rõ ("admin thấy hết và quản lí bằng 1 table").
  - Independent test: tiếp US-2 → Cô Lan (GV của workspace) mở "Kho tự học" → "Lời cầu nguyện" → T29 có dòng mới nhất ở
    đầu bảng: thời gian "01/12/2026 09:03", học viên Trần Minh Anh, nội dung đúng như Minh Anh đã gõ, nhãn "Chưa đọc" → gõ
    "Minh Anh" vào ô tìm → chỉ còn các lời của Minh Anh → "Đánh dấu đã đọc" → "Chưa đọc: {u}" giảm 1; GV workspace khác
    không thấy dòng này.
- US-5 (P1): Là HV, tôi muốn ví xu luôn đúng và lời cầu nguyện của tôi không lộ cho học viên khác.
  - Why this priority: xu là tài sản của HV trong ứng dụng; lời cầu nguyện là điều riêng tư.
  - Independent test: Minh Anh có 100 xu, mở S32 trên hai điện thoại, cùng cúng dường 100 xu gần như cùng lúc → đúng một
    lần thành công, máy kia "Bạn không đủ xu để cúng dường 100 xu.", số dư 0 xu; Thu Hà (cùng workspace) không thấy lời cầu
    nguyện hay lần cúng dường nào của Minh Anh ở bất kỳ màn hình nào; GV mở S32 bằng đường dẫn → A05.
- US-6 (P2): Là HV, tôi muốn chọn "Chùa" trong menu "Chỉ đường" để nhân vật tự đi tới cổng chùa.
  - Why this priority: tiện, nhưng chạm công trình trên bản đồ đã đủ để tới chùa.
  - Independent test: S26 → "Chỉ đường" → menu 10 dòng, dòng 10 "Chùa" → nhân vật đi tới trước cổng chùa, quay về phía
    cổng, không mở S32.
- US-7 (P2): Là HV, tôi muốn thấy các học viên khác đang ở chùa cùng lúc ngồi trên các bồ đoàn khác.
  - Why this priority: chủ dự án nói "từng ô thảm tròn cho từng user" và đã chọn chánh điện dùng chung (Q-4 = A); việc
    cầu nguyện và cúng dường của từng HV vẫn dùng được khi chưa có phần này.
  - Independent test: Minh Anh và Thu Hà cùng mở S32 → mỗi người thấy nhân vật của người kia
    kèm họ tên, ngồi trên bồ đoàn người đó đã chọn; bồ đoàn đó không chọn được với người còn lại; Minh Anh chọn "Quay lại" → nhân vật của
    Minh Anh biến khỏi S32 của Thu Hà trong ≤ 2 giây và bồ đoàn trống lại.
- US-8 (P2): Là HV dùng bàn phím, trình đọc màn hình, thiết bị yếu hoặc cần giảm chuyển động, tôi muốn dùng đủ mọi chức
  năng của chùa.
  - Why this priority: không loại HV nào khỏi tính năng.
  - Independent test: Tab tới "Vào chánh điện", Enter → nhân vật vào chánh điện; Tab tới "Ngồi vào bồ đoàn", Enter → nhân
    vật ngồi vào bồ đoàn trống gần nhất; "Cầu nguyện" → tiêu điểm vào tiêu đề hộp; thiết bị không có 3D → bản 2D có đủ "Lạy
    Phật", "Cầu nguyện", "Cúng dường".

## 5. Functional Requirements

### REQ-1: Access and the full-window screen — Quyền truy cập và màn hình toàn cửa sổ (S32)

<!-- Story: US-1, US-5 · Priority: P1 · Screens: S32, S26, A01, A05 -->

- AC-1.1: WHEN HV mở S32 "Chùa" THE SYSTEM SHALL hiển thị S32 ở chế độ toàn cửa sổ — không có thanh tab, thanh bên, thanh đầu trang của HV hay nút giỏ hàng "Cửa hàng" — với nút "Quay lại" ở góc trên bên trái, tiêu đề "Chùa · 寺庙 sìmiào", tên khu vực nhân vật đang ở ("Sân chùa" hoặc "Chánh điện") và nút "Lời cầu nguyện của tôi" ở góc trên bên phải.
- AC-1.2: THE SYSTEM SHALL cho mọi tài khoản HV đã kích hoạt và không bị khóa dùng S32 với cùng chức năng, không đòi hỏi thuộc lớp nào và không phụ thuộc lớp, giáo trình hay trạng thái lớp.
- AC-1.3: IF người chưa đăng nhập mở S32 (kể cả qua đường dẫn trực tiếp) THEN THE SYSTEM SHALL chuyển đến A01 và, sau khi đăng nhập thành công bằng tài khoản HV, mở lại S32.
- AC-1.4: IF tài khoản GV mở S32 (kể cả qua đường dẫn trực tiếp) THEN THE SYSTEM SHALL hiển thị A05 "Không tìm thấy nội dung bạn yêu cầu." và không hiển thị chùa, số dư hay lời cầu nguyện nào.
- AC-1.5: WHEN HV chọn "Quay lại" trên S32 (kể cả khi S32 được mở qua đường dẫn trực tiếp), hoặc dùng thao tác quay lại của trình duyệt / điện thoại khi S32 được mở từ S26 THE SYSTEM SHALL mở S26 "Giải trí" theo AC-2.5, bỏ lời cầu nguyện đang viết mà chưa gửi và số xu cúng dường chưa xác nhận, không ghi lời cầu nguyện và không trừ xu nào.
- AC-1.6: IF không tải được S32 (khung cảnh chùa hoặc số dư ví) THEN THE SYSTEM SHALL hiển thị "Không tải được Chùa. Vui lòng thử lại." kèm nút "Thử lại" và nút "Quay lại", không hiển thị số dư thay thế và không cho mở "Cầu nguyện" hay "Cúng dường" cho tới khi tải được.

### REQ-2: The temple on the city map — Công trình "Chùa" ở ngoại ô (S26)

<!-- Story: US-1 · Priority: P1 · Screens: S26, S32 · Sửa 2026-11-30 (V26-67): AC-2.1, AC-2.2, AC-2.4 — chùa ở vùng "Ngoại ô phía tây" riêng, tới bằng "Đường lên chùa" xuyên dải rừng phía tây, khuôn viên lớn gấp khoảng hai lần, cổng bài lâu, khóm tre, chánh điện mới; thêm AC-2.7 (kéo, phóng to, góc nhìn trên bản đồ mở rộng) -->

- AC-2.1: WHILE S26 (019) đang mở trên thiết bị hiển thị được hình 3D THE SYSTEM SHALL hiển thị ở phía tây của thị trấn, bên kia một dải rừng ngăn phía tây, vùng "Ngoại ô phía tây" của §7 — tách khỏi vùng ngoại ô có "Sân bay" và "Ga tàu" (022 §7 "Ngoại ô") và không có công trình nào khác — với đúng một công trình #17 "Chùa" ở cùng vị trí cho mọi HV và mọi workspace, khuôn viên rộng 22 – 26 mét bản đồ và sâu 14 – 18 mét bản đồ, điểm trước cửa cách điểm trước cửa của "Sân bay" và của "Ga tàu" mỗi nơi ít nhất 30 mét bản đồ, với đủ mọi đặc điểm tối thiểu của bảng "Diện mạo chùa trên bản đồ" (§7) và tên "Chùa" lơ lửng ngay phía trên, không chồng lên tên lơ lửng nào khác theo 019 AC-4.6 (Sửa 2026-11-30, V26-67; trước đó: ở vùng ngoại ô của 022 trên khu đất riêng cạnh "Sân bay" và "Ga tàu", điểm trước cửa cách mỗi nơi ít nhất 12 mét bản đồ).
- AC-2.2: THE SYSTEM SHALL nối thị trấn với điểm trước cửa của "Chùa" bằng đúng một lối đi lát đá "Đường lên chùa" — bắt đầu từ đầu phía tây của một con phố của thị trấn hoặc từ bãi cỏ phía tây của thị trấn và xuyên qua dải rừng ngăn phía tây —, tính vào mặt đi được "Đường lên chùa" và bãi cỏ của vùng "Ngoại ô phía tây", tính là vật cản dải rừng ngăn phía tây (trừ "Đường lên chùa"), tường chùa, cổng (trừ điểm trước cửa), chánh điện cùng nền và lan can, khóm tre, cây, đèn đá và lư hương của công trình, và cho nhân vật đi ở tốc độ của 019 AC-12.7 theo lộ trình không dài quá 1,2 lần lộ trình ngắn nhất, sao cho quãng đường từ điểm xuất phát giữa quảng trường tới điểm trước cửa của "Chùa" mất từ 10 đến 18 giây (Sửa 2026-11-30, V26-67; trước đó: lối đi rẽ từ "Đường ra ngoại ô" của 022, vật cản gồm cả các tòa nhà khác và bảo tháp).
- AC-2.3: WHEN HV chạm hoặc nhấp công trình "Chùa" hay một phần ghi ở cột "Phần chọn được" của bảng "Diện mạo chùa trên bản đồ" (§7) mà không kéo quá 10 px THE SYSTEM SHALL cho nhân vật của HV đi tới điểm trước cửa của "Chùa", làm nổi bật công trình trong lúc đi theo 019 AC-12.6, rồi — khi nhân vật tới nơi, hoặc ngay khi nhân vật đã đứng tại đó — mở S32 ngay, không qua màn hình đang tải hay sảnh chờ.
- AC-2.4: THE SYSTEM SHALL có "Chùa" là một mục của danh sách tương đương (019 AC-11.1) và một thẻ của bản 2D (019 AC-11.3) của S26, đứng sau mọi công trình đã có, với mô tả ngắn "Lạy Phật, cầu nguyện và cúng dường ở ngôi chùa ngoại ô." và hình 2D của chùa cho thấy ít nhất cổng bài lâu (#2) và mái hai tầng của chánh điện (#5) của bảng "Diện mạo chùa trên bản đồ" (§7), trong đó chọn mục hay thẻ đó mở S32 ngay mà không cần nhân vật đi tới (Sửa 2026-11-30, V26-67; trước đó: hình 2D cho thấy ít nhất 2 đặc điểm tối thiểu bất kỳ).
- AC-2.5: WHEN S26 mở do HV quay lại từ S32 (AC-1.5) THE SYSTEM SHALL đặt nhân vật của HV đứng tại điểm trước cửa của "Chùa", quay lưng về phía cổng, ở góc nhìn ban đầu của 019 (mức phóng to 50 %, nhân vật ở giữa cửa sổ), và đặt tiêu điểm vào công trình đó — hoặc vào mục của danh sách tương đương hay thẻ của bản 2D khi S32 được mở từ đó.
- AC-2.6: WHILE thiết bị yêu cầu giảm chuyển động (019 AC-11.5) hoặc S26 đã dừng chuyển động liên tục (019 AC-11.6) THE SYSTEM SHALL hiển thị đứng yên mọi chi tiết ghi ở cột "Chuyển động trang trí" của bảng "Diện mạo chùa trên bản đồ" (§7) và giữ mọi chức năng của S26.
- AC-2.7: THE SYSTEM SHALL áp dụng các quy tắc kéo, phóng to và góc nhìn của 019 cho toàn bộ bản đồ gồm cả vùng "Ngoại ô phía tây" — kéo tới khi bất kỳ điểm nào bên trong mép bìa rừng, kể cả hai vùng ngoại ô, tới giữa cửa sổ (019 AC-5.1); mức nhỏ nhất (0 %) giữ toàn bộ bản đồ đã mở rộng cùng một dải bìa rừng ở mỗi phía trọn trong cửa sổ; góc nhìn đi theo nhân vật trên cả "Đường lên chùa" (019 AC-13.1) —, hiển thị dải bìa rừng bao quanh toàn bộ bản đồ đã mở rộng ở cả bốn phía, và giữ góc nhìn ban đầu của 019 (mức 50 %, nhân vật ở giữa cửa sổ) (thêm 2026-11-30, V26-67).

### REQ-3: "Chỉ đường" row "Chùa" — Dòng "Chùa" của menu "Chỉ đường" (S26)

<!-- Story: US-6 · Priority: P2 · Screens: S26 · Sửa 2026-11-30 (V26-67): AC-3.1 — biểu tượng là cổng bài lâu và mái hai tầng của chánh điện; dòng "Chùa" đi tới điểm trước cửa mới ở vùng "Ngoại ô phía tây" (AC-2.1) -->

- AC-3.1: WHEN HV mở menu "Chỉ đường" (019 REQ-14) THE SYSTEM SHALL hiển thị trong menu 10 dòng — 9 dòng đã có theo đúng thứ tự hiện hành (019, 021, 022), rồi dòng thứ 10 có tên ngắn "Chùa" và biểu tượng 3D vẽ từ bản đồ cho thấy cổng bài lâu ba gian cùng mái hai tầng của chánh điện theo đúng quy tắc của 019 AC-14.7 và AC-14.8 — và chứa đủ 10 dòng không cần cuộn ở mọi cửa sổ rộng 360 – 1920 px và cao 680 – 1080 px (Sửa 2026-11-30, V26-67; trước đó: biểu tượng cổng chùa cùng mái chánh điện).
- AC-3.2: WHEN HV chọn dòng "Chùa" trong menu "Chỉ đường" THE SYSTEM SHALL đóng menu, đặt dấu đích tại điểm trước cửa của "Chùa", làm nổi bật công trình trong lúc nhân vật đi tới như điểm đến loại công trình "Cửa hàng" của 019 AC-15.1, và khi tới nơi dừng nhân vật, quay nhân vật về phía cổng mà không mở S32 (019 AC-15.3).
- AC-3.3: IF cửa sổ cao dưới 680 px THEN THE SYSTEM SHALL cho cuộn 10 dòng bên trong menu theo 019 AC-14.9 mà không hiển thị thanh cuộn, với ít nhất 5 dòng trọn vẹn nhìn thấy cùng lúc ở cửa sổ cao 360 px.
- AC-3.4: THE SYSTEM SHALL cho dòng "Chùa" dùng được bằng bàn phím và trình đọc màn hình như mọi dòng của menu (019 AC-14.4), với tên đọc được là "Chùa" và vị trí của dòng trong menu 10 dòng.

### REQ-4: The temple courtyard — Sân chùa (S32)

<!-- Story: US-1 · Priority: P1 · Screens: S32 · Sửa 2026-11-30 (V26-67): bảng "Sân chùa" (§7) vẽ lại — cổng bài lâu nhìn từ trong, khóm tre hai bên sân, mặt tiền chánh điện giống trên bản đồ, bỏ gác chuông / gác trống; thêm AC-4.7 (độ sắc nét) -->

- AC-4.1: WHEN S32 mở THE SYSTEM SHALL hiển thị khu vực "Sân chùa" ở dạng 3D với đủ mọi đặc điểm tối thiểu của bảng "Sân chùa" (§7), giống nhau cho mọi HV và mọi workspace, với nhân vật chibi của HV (011, như đang mặc) đứng ngay phía trong cổng, quay mặt về phía chánh điện.
- AC-4.2: WHEN HV chạm hoặc nhấp (không kéo quá 10 px) một điểm của mặt đi được trong khu vực đang hiển thị THE SYSTEM SHALL đặt dấu đích tại điểm đó và cho nhân vật đi tới theo lộ trình vòng qua mọi vật cản của bảng §7 tương ứng, còn khi điểm chạm thuộc vật cản thì đặt dấu đích tại điểm của mặt đi được gần điểm đó nhất như 019 AC-12.5.
- AC-4.3: WHEN HV chạm cửa hay bậc thềm của chánh điện, hoặc chọn nút "Vào chánh điện" THE SYSTEM SHALL cho nhân vật đi tới điểm trước cửa chánh điện, rồi làm tối dần khung cảnh trong ≤ 1 giây và hiển thị khu vực "Chánh điện" với nhân vật đứng ngay phía trong cửa, quay mặt về phía tượng Phật, và đổi tên khu vực trên thanh trên thành "Chánh điện".
- AC-4.4: WHEN HV đang ở "Chánh điện" chọn nút "Ra sân chùa" hoặc chạm cửa chánh điện THE SYSTEM SHALL cho nhân vật đi tới cửa (đứng dậy trước nếu đang ngồi), làm tối dần khung cảnh trong ≤ 1 giây và hiển thị "Sân chùa" với nhân vật đứng trước cửa chánh điện, quay mặt về phía cổng.
- AC-4.5: WHILE nhân vật của HV ở "Sân chùa" THE SYSTEM SHALL hiển thị ở bảng dưới dòng "Vào chánh điện để lạy Phật, cầu nguyện và cúng dường." và nút "Vào chánh điện".
- AC-4.6: THE SYSTEM SHALL tự đặt góc nhìn của S32 đi theo nhân vật mà HV không cần kéo — từ chiều rộng 1024 px thấy trọn khu vực đang hiển thị, hẹp hơn thì mỗi mét bản đồ ≥ 40 px và nhân vật luôn nằm trọn trong phần khung cảnh không bị bảng dưới che.
- AC-4.7: THE SYSTEM SHALL vẽ khung cảnh 3D của S32 chi tiết và sắc nét như S26 (019) — độ phân giải theo tỉ lệ điểm ảnh của thiết bị tới tối đa 2, cạnh được khử răng cưa, bóng đổ mềm —, với cổng bài lâu và mặt tiền chánh điện ở "Sân chùa" giống cổng (#2) và chánh điện (#5) của bảng "Diện mạo chùa trên bản đồ" (§7), mọi hình khối dựng bằng chương trình (0 tệp mô hình 3D tải từ ngoài) và trong ngưỡng tải, khung hình của NFR-1 và NFR-2 (thêm 2026-11-30, V26-67).

### REQ-5: The main hall — Chánh điện, tượng Phật và bồ đoàn (S32)

<!-- Story: US-1, US-2 · Priority: P1 · Screens: S32 · Sửa 2026-12-01 (V26-68): bảng "Chánh điện" (§7) dòng #1 — tượng Phật chi tiết hơn theo hình tham khảo (dáng tròn trịa kiểu chibi, vẫn màu vàng, tóc đen xoắn ốc không tóc mái, tai nhỏ dái dài, thân thon, áo cà sa có dải chéo ngực, chuỗi hạt, ấn thiền định, tòa sen tám cạnh); câu chữ AC-5.1 – AC-5.4 không đổi -->

- AC-5.1: WHILE nhân vật của HV ở "Chánh điện" THE SYSTEM SHALL hiển thị đủ mọi đặc điểm tối thiểu của bảng "Chánh điện" (§7) — tượng Phật ngồi kiết già trên tòa sen ở giữa phía trong cùng, bàn thờ, hòm công đức 功德箱, cột đỏ, đèn lồng hoặc phướn treo — và đúng 24 bồ đoàn tròn xếp thành 4 hàng × 6 đối diện tượng Phật, dùng chung cho mọi HV của workspace đang ở chánh điện (REQ-11).
- AC-5.2: THE SYSTEM SHALL coi tượng Phật, tòa sen, bàn thờ, hòm công đức và các cột là vật cản không chọn được — chạm vào chỉ đưa nhân vật tới điểm của mặt đi được gần nhất phía trước, không mở gì — sao cho nhân vật không bao giờ đứng trên hay phía sau bàn thờ hoặc trên bệ tượng.
- AC-5.3: WHILE nhân vật của HV ở "Chánh điện" THE SYSTEM SHALL chỉ cho nhân vật đi, đứng yên, quỳ trên bồ đoàn, chắp tay và lạy, không có động tác chờ nào khác của 011 / 019 như vẫy tay, nhảy hay xoay người.
- AC-5.4: WHILE nhân vật của HV ở "Chánh điện" và không ngồi trên bồ đoàn nào THE SYSTEM SHALL hiển thị ở bảng dưới dòng "Chạm một bồ đoàn trống để ngồi xuống lạy Phật." cùng hai nút "Ngồi vào bồ đoàn" và "Ra sân chùa".

### REQ-6: Sitting and bowing — Ngồi vào bồ đoàn và lạy Phật (S32)

<!-- Story: US-2 · Priority: P1 · Screens: S32 -->

- AC-6.1: WHEN HV chạm một bồ đoàn trống, hoặc chọn "Ngồi vào bồ đoàn" (chọn bồ đoàn trống gần nhân vật nhất) THE SYSTEM SHALL cho nhân vật đi tới bồ đoàn đó, quỳ trên bồ đoàn quay mặt về phía tượng Phật, và hiển thị ở bảng dưới bốn nút "Lạy Phật", "Cầu nguyện", "Cúng dường" và "Đứng dậy".
- AC-6.2: WHEN HV chọn "Lạy Phật" khi nhân vật đang quỳ trên bồ đoàn THE SYSTEM SHALL cho nhân vật chắp tay và lạy 3 lạy liên tiếp trong 4 – 8 giây, tắt nút "Lạy Phật" trong lúc lạy rồi bật lại khi xong, và không ghi nhận gì về việc lạy.
- AC-6.3: WHEN HV chọn "Đứng dậy" THE SYSTEM SHALL cho nhân vật đứng dậy cạnh bồ đoàn, coi bồ đoàn đó là trống và hiển thị lại bảng dưới của AC-5.4.
- AC-6.4: WHEN HV đang ngồi chạm một điểm của mặt đi được hoặc một bồ đoàn trống khác THE SYSTEM SHALL cho nhân vật đứng dậy rồi đi tới điểm đó, hoặc tới bồ đoàn đó và quỳ xuống theo AC-6.1.
- AC-6.5: THE SYSTEM SHALL cho nhân vật của HV ngồi nhiều nhất một bồ đoàn mỗi lúc, và chỉ hiển thị các nút "Lạy Phật", "Cầu nguyện", "Cúng dường" khi nhân vật đang quỳ trên bồ đoàn, trừ ở bản 2D (AC-15.1) và khi cả 24 bồ đoàn đều có người ngồi (AC-6.7).
- AC-6.6: IF HV chạm một bồ đoàn đang có nhân vật của HV khác ngồi THEN THE SYSTEM SHALL không cho nhân vật ngồi vào đó, giữ nguyên vị trí và hiển thị "Bồ đoàn này đã có người ngồi. Hãy chọn bồ đoàn khác."
- AC-6.7: WHILE nhân vật của HV ở "Chánh điện", không ngồi trên bồ đoàn nào và cả 24 bồ đoàn đều có nhân vật của HV khác ngồi THE SYSTEM SHALL hiển thị ở bảng dưới dòng "Các bồ đoàn đều đã có người ngồi. Bạn vẫn có thể lạy Phật, cầu nguyện và cúng dường khi đứng." cùng các nút "Lạy Phật", "Cầu nguyện", "Cúng dường" và "Ra sân chùa", trong đó "Lạy Phật" cho nhân vật đứng chắp tay lạy 3 lạy như AC-6.2 và "Ngồi vào bồ đoàn" bị tắt.

### REQ-7: Writing and sending a prayer — Hộp "Cầu nguyện" (S32)

<!-- Story: US-2 · Priority: P1 · Screens: S32 -->

- AC-7.1: WHEN HV chọn "Cầu nguyện" THE SYSTEM SHALL mở hộp "Cầu nguyện" gồm ô nhập nhiều dòng có nhãn "Lời cầu nguyện của bạn" (trống, chữ gợi ý "Viết lời cầu nguyện của bạn…"), bộ đếm "{n}/500" ký tự, dòng "Hôm nay: {k}/10 lời cầu nguyện" ({k} là số lời cầu nguyện của HV đã được ghi nhận trong ngày giờ Việt Nam hiện tại), dòng luôn nhìn thấy ngay trên các nút "Giáo viên của bạn đọc được lời cầu nguyện này. Học viên khác không đọc được.", và hai nút "Hủy", "Gửi lời cầu nguyện".
- AC-7.2: WHEN HV chọn "Gửi lời cầu nguyện" với nội dung hợp lệ theo AC-8.1 THE SYSTEM SHALL ghi nhận đúng một lời cầu nguyện gồm nội dung đã nhập, HV, workspace và thời điểm hệ thống nhận, đóng hộp, hiển thị "Lời cầu nguyện của bạn đã được gửi." và cho nhân vật chắp tay lạy một lạy.
- AC-7.3: WHILE ô "Lời cầu nguyện của bạn" trống hoặc chỉ có khoảng trắng THE SYSTEM SHALL tắt nút "Gửi lời cầu nguyện" và hiển thị dưới ô "Hãy viết lời cầu nguyện trước khi gửi." khi ô đã từng có tiêu điểm.
- AC-7.4: WHEN HV chọn "Hủy", nhấn Esc hoặc chạm ra ngoài hộp khi ô có ít nhất một ký tự không phải khoảng trắng THE SYSTEM SHALL hỏi "Bỏ lời cầu nguyện đang viết?" với hai nút "Tiếp tục viết" (giữ hộp và nội dung) và "Bỏ" (đóng hộp, không ghi gì), còn khi ô trống thì đóng hộp ngay.
- AC-7.5: IF việc gửi thất bại vì mất kết nối hay lỗi hệ thống THEN THE SYSTEM SHALL giữ hộp mở với nguyên nội dung, hiển thị "Chưa gửi được lời cầu nguyện. Vui lòng thử lại." và không hiển thị "Lời cầu nguyện của bạn đã được gửi."
- AC-7.6: WHEN cùng một lần gửi được gửi nhiều lần (bấm nhiều lần, gửi lại sau mất kết nối) THE SYSTEM SHALL ghi nhận lời cầu nguyện đó nhiều nhất một lần.

### REQ-8: Prayer rules and own history — Quy tắc lời cầu nguyện và lời cầu nguyện của tôi

<!-- Story: US-2 · Priority: P1 (AC-8.4: P2) · Screens: S32 -->

- AC-8.1: THE SYSTEM SHALL nhận lời cầu nguyện là văn bản thuần ở bất kỳ ngôn ngữ nào (tiếng Việt, chữ Hán, pinyin, biểu tượng cảm xúc), giữ xuống dòng, dài từ 1 đến 500 ký tự sau khi bỏ khoảng trắng ở đầu và cuối, không cho gõ hay dán quá 500 ký tự, và ghi nhận nội dung đúng như HV đã viết — không thay, che hay chặn từ nào.
- AC-8.2: IF HV gửi lời cầu nguyện khi đã có 10 lời cầu nguyện được ghi nhận trong ngày giờ Việt Nam hiện tại THEN THE SYSTEM SHALL không ghi nhận, giữ hộp với nguyên nội dung và hiển thị "Hôm nay bạn đã gửi đủ 10 lời cầu nguyện. Hãy quay lại vào ngày mai."
- AC-8.3: THE SYSTEM SHALL không cho HV hay GV sửa nội dung, thời điểm hay người gửi của một lời cầu nguyện đã được ghi nhận, cũng không cho HV hay GV xóa nó (trừ khi tài khoản HV bị xóa — AC-14.6).
- AC-8.4: WHEN HV chọn "Lời cầu nguyện của tôi" THE SYSTEM SHALL mở bảng "Lời cầu nguyện của tôi" liệt kê mọi lời cầu nguyện của chính HV, mới nhất trước, 20 lời mỗi lần kèm nút "Xem thêm" khi còn lời cũ hơn, mỗi lời gồm thời điểm "dd/MM/yyyy HH:mm" giờ Việt Nam và nội dung đầy đủ dưới dạng văn bản thuần, cùng nút "Đóng" và không có nút sửa hay xóa nào.
- AC-8.5: IF HV chưa gửi lời cầu nguyện nào THEN THE SYSTEM SHALL hiển thị trong bảng "Lời cầu nguyện của tôi" dòng "Bạn chưa gửi lời cầu nguyện nào." thay cho danh sách.

### REQ-9: Offering mode — Chế độ "Cúng dường" (S32)

<!-- Story: US-3 · Priority: P1 · Screens: S32 -->

- AC-9.1: WHEN HV chọn "Cúng dường" THE SYSTEM SHALL mở bảng "Cúng dường" gồm "Số dư: {n} xu" với dấu chấm phân cách hàng nghìn, dòng riêng "Bạn đã cúng dường tổng cộng {t} xu" ({t} là tổng xu mọi lần cúng dường thành công của chính HV, kể cả 0), bốn mức chọn nhanh "10 xu", "50 xu", "100 xu", "500 xu", ô "Số xu khác", dòng "Xu cúng dường được trừ khỏi ví và không được hoàn lại.", nút "Đóng" và nút "Cúng dường {a} xu" (tắt khi chưa chọn số xu).
- AC-9.2: WHEN HV chọn một mức chọn nhanh hoặc nhập vào ô "Số xu khác" một số nguyên từ 10 đến 100.000 không lớn hơn số dư THE SYSTEM SHALL đánh dấu số xu đó là đang chọn và hiển thị nút "Cúng dường {a} xu" ở trạng thái bật.
- AC-9.3: IF số xu đang nhập trong ô "Số xu khác" không phải số nguyên, nhỏ hơn 10 hoặc lớn hơn 100.000 THEN THE SYSTEM SHALL tắt nút cúng dường và hiển thị dưới ô "Số xu phải là số nguyên từ 10 đến 100.000 xu."
- AC-9.4: WHEN HV chọn "Cúng dường {a} xu" THE SYSTEM SHALL hiển thị hộp "Xác nhận cúng dường" gồm dòng "Bạn cúng dường {a} xu. Xu đã cúng dường không được hoàn lại." và hai nút "Hủy" (đóng hộp, giữ số xu đang chọn, không trừ xu) và "Xác nhận".
- AC-9.5: WHEN HV chọn "Xác nhận" và hệ thống nhận yêu cầu khi số dư lớn hơn hoặc bằng {a} THE SYSTEM SHALL trong cùng một thao tác trừ đúng {a} xu khỏi ví và ghi giao dịch "Cúng dường ở chùa" (AC-10.4), rồi đóng hộp và bảng, hiển thị "Bạn đã cúng dường {a} xu. Cảm ơn tấm lòng của bạn.", số dư mới, cộng {a} vào tổng của dòng "Bạn đã cúng dường tổng cộng {t} xu" ở lần mở bảng kế tiếp, và cho nhân vật chắp tay lạy một lạy.
- AC-9.6: IF số xu đang chọn hoặc đang nhập lớn hơn số dư {s} THEN THE SYSTEM SHALL tắt nút cúng dường và hiển thị "Bạn không đủ xu. Số dư: {s} xu.", và hiển thị tắt mọi mức chọn nhanh lớn hơn số dư.
- AC-9.7: WHILE số dư nhỏ hơn 10 xu THE SYSTEM SHALL hiển thị trong bảng "Cúng dường" dòng "Bạn chưa đủ xu để cúng dường. Chơi trò chơi để nhận thêm xu.", tắt mọi mức chọn nhanh, ô "Số xu khác" và nút cúng dường, và vẫn cho chọn "Đóng".

### REQ-10: Offering and the wallet — Trừ xu cúng dường và "Lịch sử xu"

<!-- Story: US-3, US-5 · Priority: P1 · Screens: S32, S26 ("Lịch sử xu" — 019 AC-6.2), S24, S25, S27, S28 -->

- AC-10.1: IF yêu cầu cúng dường đến khi số dư nhỏ hơn {a} (kể cả vì xu vừa được tiêu ở thiết bị khác) THEN THE SYSTEM SHALL không trừ xu, không ghi giao dịch, hiển thị "Bạn không đủ xu để cúng dường {a} xu." và cập nhật số dư đang hiển thị.
- AC-10.2: WHEN cùng một lần xác nhận cúng dường được gửi nhiều lần (bấm nhiều lần, gửi lại sau mất kết nối) hoặc HV xác nhận cúng dường ở hai thiết bị hay hai thẻ gần như cùng lúc THE SYSTEM SHALL trừ xu nhiều nhất một lần cho mỗi lần xác nhận và không bao giờ để số dư âm.
- AC-10.3: IF việc cúng dường thất bại vì mất kết nối hay lỗi hệ thống THEN THE SYSTEM SHALL hiển thị "Chưa cúng dường được. Vui lòng thử lại.", giữ số xu đang chọn và hiển thị số dư đúng như hệ thống đã ghi nhận — không đổi so với trước lần đó khi lần đó không được ghi nhận.
- AC-10.4: THE SYSTEM SHALL ghi mỗi lần cúng dường thành công là một giao dịch xu loại "Cúng dường ở chùa" với "−{a} xu", hiển thị trong "Lịch sử xu" (017, mở từ S26 theo 019 AC-6.2) cùng thời điểm "dd/MM/yyyy HH:mm" giờ Việt Nam và "Số dư {n} xu" sau giao dịch, và hiển thị số dư mới trên S26, S24, S25, S27, S28 cùng mọi thiết bị khác của HV ở lần mở hoặc tải lại kế tiếp.
- AC-10.5: WHEN cúng dường và một thao tác khác trên ví của cùng HV — mua món hay cộng xu trò chạy (017), đặt cược hay cộng tiền thắng (018), mua số hay trả thưởng (021), nhận thưởng nhiệm vụ (023) — xảy ra gần như cùng lúc THE SYSTEM SHALL áp dụng mỗi thao tác đúng một lần, không bao giờ để số dư âm, và giữ số dư sau cùng bằng số dư trước cộng mọi khoản được cộng trừ mọi khoản bị trừ.
- AC-10.6: THE SYSTEM SHALL không giới hạn số lần hay tổng số xu cúng dường mỗi ngày (ngoài AC-9.2), không cung cấp cho HV hay GV cách hủy, hoàn lại hay chuyển cho người khác xu đã cúng dường, không cộng xu nào cho HV vì lạy Phật, cầu nguyện hay cúng dường, và không tính xu cúng dường vào số xu "Hôm nay: {x}/300 xu" hay giới hạn 300 xu mỗi ngày của trò chạy (017).

### REQ-11: Other students in the hall — Học viên khác trong chánh điện (S32)

<!-- Story: US-7 · Priority: P2 · Screens: S32 · Q-4 = A (chủ dự án, 2026-11-30): chánh điện dùng chung theo thời gian thực như 020 -->

- AC-11.1: WHILE một HV khác của cùng workspace đang mở S32 ở cùng khu vực ("Sân chùa" hoặc "Chánh điện") THE SYSTEM SHALL hiển thị nhân vật chibi của HV đó (011, như đang mặc) tại vị trí hiện tại — đang đi, đứng, quỳ trên bồ đoàn của người đó hay đang lạy — với Họ tên của HV đó lơ lửng phía trên, trong ≤ 500 ms sau mỗi lần nhân vật đó di chuyển, ngồi, đứng dậy hay lạy, và cho nhân vật của HV đi xuyên qua nhân vật khác như 020 AC-1.8.
- AC-11.2: THE SYSTEM SHALL không cho HV nào thấy nội dung lời cầu nguyện, việc gửi lời cầu nguyện, số xu cúng dường hay việc cúng dường của HV khác ở bất kỳ màn hình nào, kể cả trên S32, S26, trong thành phố trực tuyến hay "Kênh chung" (020).
- AC-11.3: THE SYSTEM SHALL không có trò chuyện, lời mời trò chuyện hay bong bóng lời nói giữa các HV trên S32.
- AC-11.4: WHEN một HV rời S32 (chọn "Quay lại", đăng xuất, mở màn hình khác) THE SYSTEM SHALL bỏ nhân vật của HV đó khỏi S32 của mọi HV khác và coi bồ đoàn HV đó đang ngồi là trống trong ≤ 2 giây, và trong ≤ 10 giây khi thiết bị mất kết nối, thẻ bị đóng, hoặc tài khoản bị khóa hay bị xóa theo 001.
- AC-11.5: WHEN hai HV chọn cùng một bồ đoàn trống gần như cùng lúc THE SYSTEM SHALL cho đúng một HV ngồi vào bồ đoàn đó, cho nhân vật của HV kia dừng trước bồ đoàn và hiển thị cho HV kia thông báo của AC-6.6.
- AC-11.6: IF HV mở S32 ở một thẻ hay thiết bị khác trong khi đang ở chùa THEN THE SYSTEM SHALL chỉ hiển thị nhân vật của HV đó một lần cho người khác, theo nơi mở sau cùng, và hiển thị ở nơi trước dòng "Bạn đang ở chùa trên một thẻ hoặc thiết bị khác." kèm nút "Dùng ở đây".

### REQ-12: Teacher's prayer table — Bảng "Lời cầu nguyện" của GV (T29)

<!-- Story: US-4 · Priority: P1 · Screens: T29, T23–T28 -->

- AC-12.1: WHEN GV chọn mục "Lời cầu nguyện" trong thanh điều hướng của Kho tự học THE SYSTEM SHALL mở T29 "Lời cầu nguyện" trong khung giao diện GV với mục "Kho tự học" trên thanh bên đang chọn, dòng "Lời cầu nguyện học viên gửi ở Chùa trong mục Giải trí. Học viên được báo trước rằng giáo viên đọc được lời cầu nguyện.", dòng "Tổng: {n} lời cầu nguyện" với dấu chấm phân cách hàng nghìn và bảng lời cầu nguyện.
- AC-12.2: THE SYSTEM SHALL liệt kê trong bảng của T29 mọi lời cầu nguyện đã được ghi nhận của mọi HV trong workspace của GV (hoặc những lời khớp bộ lọc của REQ-13), mới nhất trước, 20 dòng mỗi trang kèm phân trang, mỗi dòng gồm cột "Thời gian" ("dd/MM/yyyy HH:mm" giờ Việt Nam), cột "Học viên" với Họ tên của HV như GV đã nhập (V21-2), cột "Lời cầu nguyện" với nội dung đầy đủ và cột "Trạng thái" theo AC-13.5.
- AC-12.3: THE SYSTEM SHALL hiển thị nội dung mỗi lời cầu nguyện trên T29 đúng từng ký tự như đã được ghi nhận dưới dạng văn bản thuần — giữ xuống dòng, tự xuống dòng khi dài, không cắt bớt, không thực thi hay định dạng bất kỳ mã, thẻ hay liên kết nào trong nội dung.
- AC-12.4: IF workspace chưa có lời cầu nguyện nào THEN THE SYSTEM SHALL hiển thị trên T29 "Chưa có lời cầu nguyện nào. Học viên gửi lời cầu nguyện ở Chùa trong mục Giải trí." thay cho bảng, với "Tổng: 0 lời cầu nguyện".
- AC-12.5: IF không tải được danh sách lời cầu nguyện THEN THE SYSTEM SHALL hiển thị "Không tải được danh sách lời cầu nguyện. Vui lòng thử lại." kèm nút "Thử lại", không hiển thị "Tổng: 0" hay bảng trống thay thế.
- AC-12.6: WHEN một HV gửi lời cầu nguyện trong lúc GV đang mở T29 THE SYSTEM SHALL đưa lời cầu nguyện đó vào bảng ở lần GV mở lại, tải lại hoặc chuyển trang kế tiếp của T29, và giữ nguyên các dòng đang hiển thị cho tới lúc đó.

### REQ-13: Managing prayers — Quản lý lời cầu nguyện (T29)

<!-- Story: US-4 · Priority: P2 · Screens: T29 · Q-1 = A (chủ dự án, 2026-11-30): tìm, lọc theo HV và khoảng ngày, "Đã đọc" / "Chưa đọc"; không ẩn, không xuất -->

- AC-13.1: WHEN GV nhập ít nhất một ký tự vào ô "Tìm theo nội dung hoặc tên học viên" trên T29 THE SYSTEM SHALL chỉ hiển thị các lời cầu nguyện có nội dung hoặc Họ tên HV chứa chuỗi đã nhập — không phân biệt chữ hoa thường, có dấu hay không dấu —, đưa bảng về trang 1 và hiển thị "Tìm thấy {m} lời cầu nguyện" với dấu chấm phân cách hàng nghìn.
- AC-13.2: WHEN GV chọn một HV trong bộ lọc "Học viên" (mặc định "Tất cả học viên"; danh sách gồm mọi HV của workspace có ít nhất một lời cầu nguyện, theo Họ tên) hoặc chọn "Từ ngày" / "Đến ngày" (dd/MM/yyyy, giờ Việt Nam, tính cả hai ngày) THE SYSTEM SHALL chỉ hiển thị các lời cầu nguyện thỏa mọi điều kiện đang chọn cùng lúc với ô tìm kiếm, đưa bảng về trang 1 và cập nhật "Tìm thấy {m} lời cầu nguyện".
- AC-13.3: IF không lời cầu nguyện nào khớp ô tìm kiếm và bộ lọc đang chọn THEN THE SYSTEM SHALL hiển thị "Không có lời cầu nguyện nào khớp với tìm kiếm và bộ lọc." thay cho bảng, kèm nút "Xóa bộ lọc" đưa ô tìm kiếm, "Học viên", "Từ ngày" và "Đến ngày" về mặc định.
- AC-13.4: IF "Từ ngày" sau "Đến ngày" THEN THE SYSTEM SHALL không lọc theo khoảng ngày, giữ danh sách theo các điều kiện còn lại và hiển thị dưới hai ô "Ngày bắt đầu phải trước hoặc bằng ngày kết thúc."
- AC-13.5: THE SYSTEM SHALL hiển thị mỗi lời cầu nguyện là "Chưa đọc" — nhãn "Chưa đọc" và chữ đậm — từ lúc được ghi nhận cho tới khi GV đánh dấu đã đọc, sau đó là "Đã đọc" với chữ thường, và hiển thị cạnh "Tổng: {n} lời cầu nguyện" dòng "Chưa đọc: {u}".
- AC-13.6: WHEN GV chọn "Đánh dấu đã đọc" trên một dòng "Chưa đọc" (hoặc "Đánh dấu chưa đọc" trên một dòng "Đã đọc") THE SYSTEM SHALL đổi trạng thái của lời cầu nguyện đó, lưu lại cho mọi lần mở T29 sau trên mọi thiết bị, và cập nhật "Chưa đọc: {u}" ngay, giữ nguyên trang và bộ lọc đang xem.
- AC-13.7: THE SYSTEM SHALL không cho GV sửa, ẩn hay xóa lời cầu nguyện, xuất danh sách ra tệp, gửi lời cầu nguyện thay HV, trả lời HV qua chùa hay thay đổi xu của HV từ T29.

### REQ-14: Privacy, isolation and account changes — Riêng tư, cô lập workspace, khóa và xóa tài khoản

<!-- Story: US-5 · Priority: P1 · Screens: S32, T29, S09, S10, S12, S26, T01, T04, T11, T15, T23–T28, A05 -->

- AC-14.1: THE SYSTEM SHALL chỉ hiển thị lời cầu nguyện của một HV cho GV của workspace của HV đó trên T29 — ngoại lệ chủ dự án yêu cầu đối với quy tắc riêng tư của Tự học (V15) — và không hiển thị lời cầu nguyện, việc HV đã gửi lời cầu nguyện hay đã tới chùa cho bất kỳ HV nào khác, cho GV của workspace khác, trên S09, S10, S12, trong thành phố trực tuyến hay "Kênh chung" (020), trong Điểm xếp hạng (008), tiến độ hay dashboard (009), ngoại trừ việc HV cùng workspace đang ở S32 cùng lúc thấy nhân vật, Họ tên, chỗ ngồi và động tác lạy của nhau theo REQ-11.
- AC-14.2: THE SYSTEM SHALL chỉ hiển thị lần cúng dường, số xu cúng dường và tổng "Bạn đã cúng dường tổng cộng {t} xu" của một HV cho chính HV đó, và không hiển thị chúng cho GV (kể cả trên T29), cho HV khác, trong Điểm xếp hạng (008) hay dashboard (009).
- AC-14.3: IF một yêu cầu xem hoặc thao tác chỉ tới lời cầu nguyện hay lần cúng dường của HV khác, của workspace khác hoặc tới thứ không tồn tại THEN THE SYSTEM SHALL không thực hiện và trả lời giống hệt nhau cho mọi trường hợp đó như A05 "Không tìm thấy nội dung bạn yêu cầu."
- AC-14.4: IF HV mở T29 (kể cả qua đường dẫn trực tiếp) THEN THE SYSTEM SHALL chuyển HV tới S01 "Lớp của tôi" theo quy tắc chung của các màn hình T* (V19-1) mà không hiển thị lời cầu nguyện nào.
- AC-14.5: WHILE tài khoản HV bị khóa theo 001 THE SYSTEM SHALL giữ nguyên lời cầu nguyện và giao dịch cúng dường của HV, và vẫn hiển thị lời cầu nguyện của HV cho GV trên T29.
- AC-14.6: WHEN tài khoản HV bị xóa theo 001 THE SYSTEM SHALL làm lời cầu nguyện và lần cúng dường của HV không còn truy cập được ngay — kể cả trên T29 và trong "Tổng: {n} lời cầu nguyện" — và xóa vĩnh viễn các dữ liệu đó (cùng ví và giao dịch theo 017 AC-11.5) trong vòng 24 giờ.

### REQ-15: Fallbacks and accessibility — Bản 2D, bàn phím, trình đọc màn hình và giảm chuyển động (S32)

<!-- Story: US-8 · Priority: P2 · Screens: S32 · Sửa 2026-11-30 (V26-67): AC-15.1 thêm hình 2D bên ngoài (cổng bài lâu, mái hai tầng), AC-15.4 thêm khóm tre -->

- AC-15.1: IF thiết bị không hiển thị được hình 3D, hoặc khung cảnh 3D của S32 không tải được hay gặp lỗi khi đang hiển thị THEN THE SYSTEM SHALL hiển thị bản 2D của S32 — nút "Quay lại", tiêu đề, nút "Lời cầu nguyện của tôi", một hình 2D của chùa nhìn từ ngoài cho thấy cổng bài lâu và mái hai tầng của chánh điện (thêm 2026-11-30, V26-67), một hình 2D của chánh điện cho thấy tượng Phật, bàn thờ và các bồ đoàn, dòng "Thiết bị của bạn không hiển thị được hình 3D. Bạn vẫn dùng được đầy đủ." và ba nút "Lạy Phật", "Cầu nguyện", "Cúng dường" dùng được ngay không cần chọn bồ đoàn — trong đó "Lạy Phật" hiển thị "Bạn đã lạy Phật."
- AC-15.2: THE SYSTEM SHALL cho dùng toàn bộ S32 bằng bàn phím — Tab đi qua "Quay lại" và các nút của bảng dưới theo thứ tự hiển thị; "Vào chánh điện", "Ra sân chùa", "Ngồi vào bồ đoàn" và "Đứng dậy" làm nhân vật đi / ngồi / đứng như khi chạm — và thông báo cho trình đọc màn hình mỗi lần đổi khu vực ("Bạn đang ở {tên khu vực}."), lần ngồi xuống ("Bạn đã ngồi vào bồ đoàn."), lần lạy xong và mỗi thông báo của REQ-6 – REQ-10.
- AC-15.3: WHEN hộp "Cầu nguyện", "Bỏ lời cầu nguyện đang viết?", bảng "Cúng dường", hộp "Xác nhận cúng dường" hoặc bảng "Lời cầu nguyện của tôi" mở THE SYSTEM SHALL đặt tiêu điểm vào tiêu đề hộp (với hộp "Cầu nguyện": vào ô "Lời cầu nguyện của bạn"), giữ tiêu điểm trong hộp cho tới khi hộp đóng, cho phím Esc làm như nút "Hủy", "Tiếp tục viết" hoặc "Đóng" của hộp, và khi hộp đóng đưa tiêu điểm về nút đã mở hộp.
- AC-15.4: WHILE thiết bị yêu cầu giảm chuyển động THE SYSTEM SHALL hiển thị S32 không có chuyển động liên tục hay hoạt ảnh — nhân vật đặt ngay tại điểm đích hoặc trên bồ đoàn, đổi khu vực tức thì không làm tối dần, không có hoạt ảnh lạy (thay bằng dòng "Bạn đã lạy Phật."), khói hương, đèn lồng, cây và khóm tre đứng yên (Sửa 2026-11-30, V26-67: thêm khóm tre) — với mọi chức năng vẫn dùng được.
- AC-15.5: IF khung cảnh 3D của S32 chạy dưới 20 khung hình/giây liên tục trong 5 giây THEN THE SYSTEM SHALL dừng mọi chuyển động trang trí liên tục như AC-15.4 cho tới khi HV rời S32, không hiển thị thông báo lỗi và vẫn cho dùng mọi chức năng.

## 6. Non-Functional Requirements

- NFR-1: Performance: S32 hiển thị đầy đủ "Sân chùa" 3D p95 ≤ 3 giây trên mạng 4G (≥ 10 Mbps) ở chiều rộng 360 px và bắt đầu hiển thị p95 ≤ 1 giây sau khi nhân vật tới cửa "Chùa" hoặc sau khi chọn mục / thẻ "Chùa"; lần mở S32 đầu tiên tải thêm ≤ 500 KB dữ liệu sau nén ngoài phần S26 đã tải, dùng 0 tệp mô hình 3D tải từ bên ngoài (mọi hình khối dựng bằng chương trình như 019 §7); chuyển giữa "Sân chùa" và "Chánh điện" hoàn tất p95 ≤ 1,5 giây.
- NFR-2: Performance: trên thiết bị tham chiếu của 017 / 019 (điện thoại Android tầm trung 4 GB RAM, Chrome bản hiện hành) và trên iPhone với Safari iOS 17 trở lên, S32 đạt trung vị ≥ 30 khung hình/giây và phần trăm thứ 5 ≥ 24 khung hình/giây trong 60 giây đi lại ở sân chùa và chánh điện; S26 có thêm vùng "Ngoại ô phía tây" (dải rừng ngăn phía tây, "Đường lên chùa", công trình "Chùa" với khóm tre — V26-67) vẫn đạt 019 NFR-2 và 022 NFR-16 và tải thêm ≤ 150 KB dữ liệu sau nén; nhân vật bắt đầu đi p95 ≤ 150 ms sau khi chạm.
- NFR-3: Performance: với 1.000 HV mở S32 đồng thời trên toàn hệ thống (tới 300 HV cùng một workspace), từ lúc chọn "Gửi lời cầu nguyện" tới khi hiển thị "Lời cầu nguyện của bạn đã được gửi." p95 ≤ 1 giây, từ lúc chọn "Xác nhận" cúng dường tới khi hiển thị "Bạn đã cúng dường {a} xu…" và số dư mới p95 ≤ 1 giây, và mọi hộp, bảng mở p95 ≤ 100 ms sau khi chọn nút.
- NFR-4: Performance: với một workspace có 50.000 lời cầu nguyện (10% dài 500 ký tự), T29 hiển thị trang đầu p95 ≤ 2 giây, chuyển trang p95 ≤ 1 giây, áp dụng tìm kiếm hay bộ lọc p95 ≤ 1 giây và cập nhật "Chưa đọc: {u}" sau "Đánh dấu đã đọc" p95 ≤ 500 ms ở chiều rộng 1280 px.
- NFR-5: Reliability: trong kiểm thử 50 yêu cầu đồng thời của một HV gồm cúng dường, mua món (017), đặt cược (018), mua số (021) và nhận thưởng nhiệm vụ (023), số dư không bao giờ âm và số dư sau cùng đúng bằng số dư trước cộng các khoản được cộng trừ các khoản bị trừ đã được ghi nhận; trong 1.000 lần cúng dường có gửi lại yêu cầu, 0 lần trừ xu hai lần; trong 1.000 lần gửi lời cầu nguyện có gửi lại yêu cầu, 0 lời cầu nguyện bị ghi hai lần và 0 lời cầu nguyện đã báo "đã được gửi" bị thiếu trên T29.
- NFR-6: Security: 100% yêu cầu giả mạo trong bộ kiểm thử bị từ chối mà không thay đổi ví, lời cầu nguyện hay trạng thái đọc nào — số xu không phải số nguyên, nhỏ hơn 10, lớn hơn 100.000 hoặc lớn hơn số dư; cúng dường hay gửi lời cầu nguyện thay HV khác; lời cầu nguyện rỗng, dài hơn 500 ký tự hoặc là lời thứ 11 trong ngày giờ Việt Nam; GV gửi lời cầu nguyện hay cúng dường; HV đọc dữ liệu của T29 hay đổi trạng thái đọc; GV đọc hay đánh dấu lời cầu nguyện của workspace khác; HV gửi vị trí hay bồ đoàn thay HV khác hoặc ngồi vào bồ đoàn đang có người —; 0 trong 100 đoạn chèn mã (thẻ, mã chạy, liên kết, ký tự điều khiển) đặt trong lời cầu nguyện được thực thi hay hiển thị như định dạng trên T29 hay "Lời cầu nguyện của tôi".
- NFR-7: Privacy: 0 lời cầu nguyện, lần cúng dường hay số xu cúng dường của một HV được gửi tới thiết bị của HV khác hoặc của GV workspace khác, 0 dữ liệu cúng dường (lần, số xu, tổng) được gửi tới thiết bị của bất kỳ GV nào, và 0 vị trí hay Họ tên của HV ở chùa được gửi tới thiết bị của workspace khác, kiểm chứng bằng kiểm thử tự động bao phủ 100% màn hình S09, S10, S12, S24 – S32, T01, T04, T11, T15, T23 – T29 với ít nhất 2 HV có lời cầu nguyện và lần cúng dường ở ít nhất 2 workspace; 100% lần GV mở S32 trong kiểm thử nhận A05; 0 nội dung lời cầu nguyện xuất hiện trong nhật ký hệ thống.
- NFR-8: Accessibility: S32 (bảng dưới, hộp "Cầu nguyện", bảng "Cúng dường", mọi hộp xác nhận, bản 2D) và T29 đạt WCAG 2.1 AA (tương phản chữ ≥ 4,5:1; các tiêu chí 1.4.3, 1.4.11, 2.1.1, 2.4.3, 2.4.7, 3.3.1, 3.3.2, 4.1.2, 4.1.3); 100% nút và ô nhập có tên đọc được; quy tắc tiêu điểm của AC-15.3 đúng trong 100% lần thử.
- NFR-9: Usability: S32 dùng được ở chiều rộng 360–430 px cầm dọc và từ 1024 px bằng chuột và bàn phím, không có cuộn ngang ở 360–1920 px; mọi nút và mỗi bồ đoàn có vùng chạm ≥ 44×44 px ở 360×640; ở 360×640 khi bàn phím ảo đang mở, ô "Lời cầu nguyện của bạn", dòng báo giáo viên đọc được và nút "Gửi lời cầu nguyện" tới được không cần cuộn ngang; T29 ở 1280–1920 px không có cuộn ngang với lời cầu nguyện dài 500 ký tự; menu "Chỉ đường" 10 dòng, mỗi dòng cao ≥ 44 px.
- NFR-10: Observability: 100% lần mở S32 (nguồn: công trình, mục danh sách, thẻ 2D, đường dẫn; bản 3D hay 2D), lần đổi khu vực, lần ngồi / đứng dậy, lần gửi lời cầu nguyện (chỉ độ dài, không bao giờ nội dung), lần từ chối lời cầu nguyện (lý do), lần cúng dường (số xu, kết quả), lần từ chối cúng dường (lý do) và lần GV mở T29 (trang) được ghi nhật ký có cấu trúc gồm thời điểm, mã HV hoặc GV, mã workspace, loại thao tác và kết quả, không chứa họ tên, email hay nội dung lời cầu nguyện, truy vết được trong ≥ 90 ngày.
- NFR-11: Usability: trong 10 ảnh chụp S26 (mức 50 %, chùa ở giữa) và S32 (sân chùa, chánh điện) ở 360×640 và 1280×720, 100% đặc điểm tối thiểu của các bảng "Diện mạo chùa trên bản đồ", "Sân chùa" và "Chánh điện" (§7) nhìn thấy được, mỗi đặc điểm có cạnh hiển thị ≥ 12 px; trong lần xem lại của ít nhất 1 người am hiểu chùa Phật giáo Trung Hoa, 0 chi tiết bị đánh giá là sai hoặc thiếu tôn trọng.
- NFR-12: Capacity: mỗi workspace có tới 100 HV cùng ở chùa và toàn hệ thống tới 1.000 HV cùng ở chùa mà nhân vật của HV khác vẫn hiển thị chuyển động, ngồi, đứng dậy và lạy p95 ≤ 500 ms và S32 vẫn đạt các ngưỡng khung hình của NFR-2 khi 24 nhân vật ngồi và 26 nhân vật đứng trong chánh điện, kiểm chứng bằng kiểm thử tải 30 phút với 100 HV của một workspace đi lại, ngồi, đứng dậy liên tục; trong 1.000 lần hai HV chọn cùng một bồ đoàn gần như cùng lúc, 0 lần hai nhân vật cùng ngồi một bồ đoàn.

## 7. Key Entities

- **Chùa (công trình #17 trên S26)** — một công trình của bản đồ 019 ở vùng **"Ngoại ô phía tây"** (dưới), cùng vị trí cho
  mọi HV và workspace; khuôn viên rộng 22 – 26 m × sâu 14 – 18 m bản đồ, cổng quay ra "Đường lên chùa"; có điểm trước cửa
  (trước gian giữa của cổng bài lâu, cách điểm trước cửa của "Sân bay" và "Ga tàu" ≥ 30 m), tên lơ lửng "Chùa", mục trong
  danh sách tương đương và thẻ 2D, dòng "Chùa" (#10) của menu "Chỉ đường"; khi chọn: mở S32 ngay (AC-2.1, AC-2.3, AC-2.4).
  Nối với thị trấn bằng **"Đường lên chùa"** (AC-2.2). (Sửa 2026-11-30, V26-67; trước đó: ở vùng ngoại ô của 022, nối với
  "Đường ra ngoại ô", khuôn viên nhỏ hơn khoảng một nửa mỗi chiều.)
- **Ngoại ô phía tây** (V26-67 — AC-2.1, AC-2.2, AC-2.7) — vùng đất ở phía tây của thị trấn, bên ngoài dải bìa rừng cũ phía
  tây, tách khỏi vùng ngoại ô của "Sân bay" / "Ga tàu" (022 §7 "Ngoại ô"). Giữa thị trấn và vùng này là **dải rừng ngăn
  phía tây** (rừng cây rậm như bìa rừng, vật cản) mà chỉ **"Đường lên chùa"** cắt qua: một lối đi lát đá, bắt đầu ở đầu
  phía tây của một con phố của thị trấn hoặc ở bãi cỏ phía tây, kết thúc ở điểm trước cửa của "Chùa"; tre có thể mọc dọc
  vài mét cuối của lối đi. Trong vùng chỉ có "Chùa" — không công trình, điểm đến hay vật trang trí chọn được nào khác. Mặt
  đi được: "Đường lên chùa", bãi cỏ của vùng; vật cản: dải rừng ngăn (trừ lối đi), mọi phần của chùa, tre và cây. Bìa rừng
  bao quanh toàn bộ bản đồ đã mở rộng ở cả bốn phía; mức 0 % thấy trọn cả hai vùng ngoại ô; góc nhìn ban đầu không đổi
  (AC-2.7). Gợi ý thiết kế (không phải tiêu chí): "Đường lên chùa" nối tiếp đầu tây của con phố đông – tây giữa thị trấn,
  chùa trên một gò thấp, vài cây thông trên bãi cỏ quanh khuôn viên.
- **Khu vực của S32** — "Sân chùa" (mở đầu) và "Chánh điện"; nhân vật ở đúng một khu vực mỗi lúc; đổi khu vực qua cửa chánh
  điện (AC-4.3, AC-4.4).
- **Bồ đoàn** — thảm tròn trong chánh điện, xếp hàng đối diện tượng Phật; trống hoặc có một nhân vật ngồi; nhân vật của một
  HV ngồi nhiều nhất một bồ đoàn (AC-6.5). Đúng 24 bồ đoàn (4 hàng × 6), dùng chung cho mọi HV của workspace đang ở chánh
  điện (AC-5.1, REQ-11). Việc ngồi và lạy không được lưu.
- **Người ở chùa** — HV của một workspace đang mở S32 (một lần cho mỗi HV, theo nơi mở sau cùng — AC-11.6): khu vực, vị trí,
  bồ đoàn đang ngồi; chỉ HV cùng workspace đang ở cùng khu vực thấy (AC-11.1); không lưu sau khi HV rời (AC-11.4).
- **Lời cầu nguyện** — HV, workspace, nội dung (văn bản thuần, 1 – 500 ký tự), thời điểm hệ thống nhận, trạng thái đọc của GV
  ("Chưa đọc" / "Đã đọc" — AC-13.5). Tối đa 10 lời mỗi HV mỗi ngày giờ Việt Nam (AC-8.2). Không sửa, không xóa (AC-8.3);
  HV xem lại trong "Lời cầu nguyện của tôi" (AC-8.4); GV của workspace đọc được trên T29 kèm Họ tên HV (AC-12.2, AC-14.1);
  HV khác không bao giờ thấy (AC-11.2). Bị xóa khi HV bị xóa (AC-14.6).
- **Lần cúng dường** — HV, số xu, thời điểm hệ thống nhận; trừ xu một lần bằng một giao dịch "Cúng dường ở chùa" (AC-9.5,
  AC-10.4); không hoàn, không chuyển, không giới hạn mỗi ngày (AC-10.6). Số xu mỗi lần: số nguyên 10 – 100.000, không vượt số dư
  (AC-9.2). Chỉ HV đó thấy, kể cả tổng "Bạn đã cúng dường tổng cộng {t} xu" (AC-9.1, AC-14.2); GV không thấy gì.
- **Giao dịch xu (017)** — thêm một loại "Cúng dường ở chùa" (−{a} xu). Ví, số dư, "Lịch sử xu" thuộc 017.
- **Bảng "Diện mạo chùa trên bản đồ" (S26 — AC-2.1, AC-2.3, AC-2.4, AC-2.6, NFR-11).** Cột "Đặc điểm tối thiểu" là tiêu chí
  kiểm thử; "Phần chọn được": chạm vào như chạm thân công trình (mọi phần là vật cản khi đi); "Chuyển động trang trí": đứng
  yên khi giảm chuyển động hay khung hình thấp; "Gợi ý thiết kế" không phải tiêu chí. Dựng bằng hình khối như 019 §7, không
  tải mô hình 3D từ ngoài (NFR-1, NFR-2). Chữ Hán trên biển chỉ để trang trí (không có pinyin, không được đọc riêng).
  **Sửa 2026-11-30 (V26-67)** theo hai hình tham khảo của chủ dự án (không lưu trong kho mã, mô tả bằng lời ở #2 và #5):
  bảng vẽ lại toàn bộ; bỏ khỏi bảng cũ — bảo tháp ≥ 5 tầng mái (cũ #5; chánh điện nay là công trình cao nhất), mái ngói lưu
  ly vàng của chánh điện (cũ #4; nay ngói ống xám đậm), cổng 山门 kiểu cũ với biển 安乐寺 gợi ý (cũ #2; nay cổng bài lâu), ≥ 4
  cây tùng / bách (cũ #6; nay khóm tre), bậc đá 7 – 9 bậc lên cổng như một đặc điểm riêng (cũ #1; nay nền đá có bậc của
  cổng ở #2); giữ — tường đỏ son, lư hương, đèn đá, đèn lồng ở cổng.

  | # | Đặc điểm tối thiểu | Phần chọn được | Chuyển động trang trí | Gợi ý thiết kế |
  |---|--------------------|----------------|-----------------------|----------------|
  | 1 | Khuôn viên rộng 22 – 26 m và sâu 14 – 18 m bản đồ, nền cao hơn bãi cỏ quanh đó, bao bởi tường màu đỏ son có mái ngói xám chạy quanh (trừ chỗ cổng) | tường | — | chân tường đá xám |
  | 2 | Cổng bài lâu (牌楼) ba gian quay ra "Đường lên chùa", đứng trên một nền đá có bậc phía trước: 4 cột đỏ trên chân cột màu vàng; mái gian giữa cao hơn hai mái gian bên thấp hơn; mái ngói xám đậm có viền vàng, đầu đao vểnh lên màu vàng; trang trí rồng vàng trên nóc; xà ngang nhiều màu; một biển viền vàng có chữ 福 ở gian giữa; gian giữa là cửa của công trình | cổng, bậc đá của cổng | — | xà vẽ hoa văn xanh lục / lam / đỏ |
  | 3 | Sân trước lát đá giữa cổng và chánh điện; mỗi bên sân ít nhất một khóm tre (tổng ≥ 2 khóm), mỗi khóm ≥ 8 cây tre cao thấp khác nhau, có tán lá ở ngọn | khóm tre | tre đung đưa nhẹ | tre có thể mọc thêm dọc vài mét cuối "Đường lên chùa" — tre ngoài khuôn viên không chọn được (chạm = đi tới điểm gần nhất, 019 AC-12.5) |
  | 4 | Một lư hương lớn bằng đồng giữa sân trước và ít nhất 2 đèn đá trong khuôn viên | lư hương | khói hương bay lên | — |
  | 5 | Chánh điện ở cuối sân, quay mặt về cổng: đứng trên nền gạch / đá xám hai cấp; lan can gỗ đỏ quanh hiên; phía trước là bậc đá đôi (hai dãy bậc) có lan can đá trắng; mái hai tầng kiểu trùng thiềm hiết sơn (重檐歇山顶) lợp ngói ống xám đậm, đầu đao vểnh mạnh, có vật trang trí ở hai đầu nóc; đầu hồi màu đỏ có phù điêu vàng; cột đỏ; tường gạch xám có cửa sổ tròn; cửa chính tròn màu đỏ đính đinh vàng | chánh điện, nền, bậc đá | — | biển 大雄宝殿 trên cửa |
  | 6 | Chánh điện là tòa nhà có mặt bằng lớn nhất và cao nhất (tính cả mái) trong mọi vùng ngoại ô (kể cả nhà ga hành khách, đài kiểm soát và nhà ga tàu của 022), và cao hơn cổng | — | — | — |
  | 7 | Ít nhất 2 đèn lồng đỏ treo ở cổng | — | đèn lồng đung đưa nhẹ | — |

- **Bảng "Sân chùa" (S32 — AC-4.1, AC-4.7, NFR-11).** Mặt đi được: sân lát đá, bậc đá đôi và hiên tới cửa chánh điện. Vật
  cản: mọi thứ còn lại (tre, lư hương, đèn đá, lan can, tường, cổng). **Sửa 2026-11-30 (V26-67):** bảng vẽ lại; bỏ gác chuông
  钟楼 / gác trống 鼓楼 (cũ #4) và ≥ 4 cây tùng / bách (cũ #5) — thay bằng khóm tre; cổng và chánh điện nay giống bảng "Diện
  mạo chùa trên bản đồ" #2 / #5.

  | # | Đặc điểm tối thiểu | Chuyển động trang trí |
  |---|--------------------|-----------------------|
  | 1 | Cổng bài lâu của bảng "Diện mạo chùa trên bản đồ" #2 nhìn từ phía trong (4 cột đỏ, mái giữa cao và hai mái bên thấp, đầu đao vàng, biển viền vàng); nhân vật xuất phát ngay phía trong cổng | — |
  | 2 | Sân lát đá rộng | — |
  | 3 | Lư hương lớn bằng đồng giữa sân, có nén hương cắm | khói hương bay lên |
  | 4 | Mỗi bên sân ít nhất một khóm tre (tổng ≥ 2 khóm), mỗi khóm ≥ 8 cây tre cao thấp khác nhau, có tán lá ở ngọn | tre đung đưa nhẹ |
  | 5 | Ít nhất 4 đèn đá | — |
  | 6 | Chánh điện ở cuối sân với mặt tiền như bảng "Diện mạo chùa trên bản đồ" #5: nền xám hai cấp, lan can gỗ đỏ, bậc đá đôi có lan can đá trắng, mái hai tầng ngói ống xám đậm đầu đao vểnh mạnh, đầu hồi đỏ có phù điêu vàng, cột đỏ, tường gạch xám có cửa sổ tròn, cửa chính tròn màu đỏ đính đinh vàng, biển ngang 大雄宝殿 trên cửa | — |

- **Bảng "Chánh điện" (S32 — AC-5.1, AC-5.2, NFR-11).** Mặt đi được: sàn giữa các hàng bồ đoàn và khoảng trước cửa. Vật cản:
  tượng, tòa sen, bàn thờ, hòm công đức, cột, bồ đoàn (trừ khi ngồi vào).

  | # | Đặc điểm tối thiểu | Chuyển động trang trí |
  |---|--------------------|-----------------------|
  | 1 | Tượng Phật màu vàng ngồi kiết già thiền định trên tòa sen, ở giữa phía trong cùng, cao (tính cả tòa sen) ít nhất 3 lần chiều cao nhân vật chibi đứng, có vầng hào quang phía sau. Dáng hiền hòa, tròn trịa kiểu chibi (Sửa 2026-12-01, V26-68): **đầu** to và tròn — chiều ngang chỉ hơi hẹp hơn chiều cao, không thuôn kiểu trái xoan —, không có má phồng ra hai bên; **mặt**: mắt nhắm (mí cong), lông mày cong, miệng mỉm cười nhẹ, mũi nhỏ, một chấm đỏ (bạch hào) giữa hai lông mày; **tóc màu đen**: các lọn xoắn ốc phủ đỉnh và sau đầu, trên đỉnh là nhục kế (búi lọn xoắn với một núm nhỏ); **không có tóc mái** — trán để trống, các lọn bắt đầu cao trên đỉnh đầu; **tai** nhỏ, hơi nhô ra khỏi đầu, dái tai dài; **thân** thon (không mập tròn như thân chibi), vai hẹp và xuôi; **áo cà sa** màu vàng đậm hơn phủ vai trái, vai phải để trần; một dải vải chéo ngực từ vai trái xuống hông phải, có viền đỏ và một hàng chấm vàng; chuỗi hạt ở cổ và vòng hạt ở cả hai cổ tay; hai tay đặt trong lòng, tay phải trên tay trái, hai ngón cái chạm nhau (ấn thiền định); hai lòng bàn chân ngửa lên ở phía trước, thấy các ngón chân; **tòa sen**: bệ đá tám cạnh, hai vòng cánh sen màu hồng, mặt ngồi màu vàng | — |
  | 2 | Bàn thờ dài trước tượng có ít nhất 2 nến, một lư hương nhỏ, hoa và mâm quả | ngọn nến lay nhẹ |
  | 3 | Hòm công đức có chữ 功德箱 đặt trước bàn thờ | — |
  | 4 | Ít nhất 4 cột đỏ và ít nhất 4 đèn lồng hoặc phướn (幡) treo | — |
  | 5 | Đúng 24 bồ đoàn tròn màu vàng nghệ hoặc nâu, xếp 4 hàng × 6 đối diện tượng, khoảng giữa các hàng đủ cho nhân vật đi | — |
  | 6 | Ánh sáng ấm, sàn gỗ hoặc gạch | — |

  Tượng Phật là hình trong cảnh: không chọn được, không mặc trang bị, không chuyển động, không có hiệu ứng vui nhộn nào
  (AC-5.2, AC-5.3). Gợi ý thiết kế: tượng Phật Thích Ca Mâu Ni (释迦牟尼佛) như chánh điện chùa Hán truyền.

  Các chi tiết của tượng ở dòng #1 (mặt, tóc, tai, áo, dải chéo ngực, chuỗi hạt, tay, chân, tòa sen) được kiểm tra trên ảnh
  chụp "Chánh điện" ở 1280×720 (phóng to ảnh khi cần); ngưỡng cạnh ≥ 12 px của NFR-11 áp dụng cho cả tượng như một đặc điểm
  (V26-68). Gợi ý thiết kế (V26-68, theo bản chủ dự án đã chốt): mặt (không tính tóc và tai) rộng khoảng 0,7 lần chiều cao;
  thân rộng khoảng 0,65 lần và sâu khoảng 0,8 lần so với một thân tròn cùng chiều cao; da và mặt ngồi của tòa sen màu vàng
  kim, áo cà sa vàng đậm hơn; tóc đen với đầu mỗi lọn sáng hơn một chút để các lọn hiện rõ.

- **Dòng "Chùa" của menu "Chỉ đường" (bổ sung bảng "Điểm đến chỉ đường" của 019 §7 — AC-3.1, AC-3.2):** #10; tên ngắn
  "Chùa"; biểu tượng 3D: cổng bài lâu ba gian cùng mái hai tầng của chánh điện; điểm đích: điểm trước cửa của "Chùa" ở vùng
  "Ngoại ô phía tây"; loại: công trình — làm nổi bật khi đi tới, tới nơi quay về phía cổng, không mở gì. Thứ tự trong danh
  sách tương đương / thẻ 2D không đổi (Sửa 2026-11-30, V26-67; trước đó: cổng chùa cùng mái chánh điện, điểm đích ở vùng
  ngoại ô của 022).

- **Câu chữ giao diện (nguyên văn; {n}, {a}, {s}, {k}, {t}, {m}, {u} là số; ngày "dd/MM/yyyy", giờ "HH:mm" giờ Việt
  Nam):**

  | Chỗ | Câu chữ | AC |
  |-----|---------|----|
  | S26 | tên lơ lửng / mục / thẻ / dòng menu "Chùa" · mô tả "Lạy Phật, cầu nguyện và cúng dường ở ngôi chùa ngoại ô." | AC-2.1, AC-2.4, AC-3.1 |
  | Thanh trên S32 | "Quay lại" · "Chùa · 寺庙 sìmiào" · "Sân chùa" / "Chánh điện" · "Lời cầu nguyện của tôi" | AC-1.1 |
  | Bảng dưới | "Vào chánh điện để lạy Phật, cầu nguyện và cúng dường." · "Vào chánh điện" · "Chạm một bồ đoàn trống để ngồi xuống lạy Phật." · "Ngồi vào bồ đoàn" · "Ra sân chùa" · "Lạy Phật" · "Cầu nguyện" · "Cúng dường" · "Đứng dậy" · "Bồ đoàn này đã có người ngồi. Hãy chọn bồ đoàn khác." · "Các bồ đoàn đều đã có người ngồi. Bạn vẫn có thể lạy Phật, cầu nguyện và cúng dường khi đứng." | REQ-4 – REQ-6 |
  | Hộp "Cầu nguyện" | "Cầu nguyện" · "Lời cầu nguyện của bạn" · "Viết lời cầu nguyện của bạn…" · "{n}/500" · "Hôm nay: {k}/10 lời cầu nguyện" · "Giáo viên của bạn đọc được lời cầu nguyện này. Học viên khác không đọc được." · "Hủy" · "Gửi lời cầu nguyện" · "Hãy viết lời cầu nguyện trước khi gửi." · "Bỏ lời cầu nguyện đang viết?" · "Tiếp tục viết" · "Bỏ" | AC-7.1, AC-7.3, AC-7.4 |
  | Kết quả cầu nguyện | "Lời cầu nguyện của bạn đã được gửi." · "Chưa gửi được lời cầu nguyện. Vui lòng thử lại." · "Hôm nay bạn đã gửi đủ 10 lời cầu nguyện. Hãy quay lại vào ngày mai." | AC-7.2, AC-7.5, AC-8.2 |
  | Lời cầu nguyện của tôi | "Lời cầu nguyện của tôi" · "Xem thêm" · "Đóng" · "Bạn chưa gửi lời cầu nguyện nào." | AC-8.4, AC-8.5 |
  | Bảng "Cúng dường" | "Cúng dường" · "Số dư: {n} xu" · "Bạn đã cúng dường tổng cộng {t} xu" · "10 xu" · "50 xu" · "100 xu" · "500 xu" · "Số xu khác" · "Xu cúng dường được trừ khỏi ví và không được hoàn lại." · "Đóng" · "Cúng dường {a} xu" · "Số xu phải là số nguyên từ 10 đến 100.000 xu." · "Bạn không đủ xu. Số dư: {s} xu." · "Bạn chưa đủ xu để cúng dường. Chơi trò chơi để nhận thêm xu." | AC-9.1 – AC-9.3, AC-9.6, AC-9.7 |
  | Hộp xác nhận | "Xác nhận cúng dường" · "Bạn cúng dường {a} xu. Xu đã cúng dường không được hoàn lại." · "Hủy" · "Xác nhận" | AC-9.4 |
  | Kết quả cúng dường | "Bạn đã cúng dường {a} xu. Cảm ơn tấm lòng của bạn." · "Bạn không đủ xu để cúng dường {a} xu." · "Chưa cúng dường được. Vui lòng thử lại." | AC-9.5, AC-10.1, AC-10.3 |
  | "Lịch sử xu" (017) | "Cúng dường ở chùa" | AC-10.4 |
  | Bản 2D / trình đọc màn hình | "Thiết bị của bạn không hiển thị được hình 3D. Bạn vẫn dùng được đầy đủ." · "Bạn đã lạy Phật." · "Bạn đang ở {tên khu vực}." · "Bạn đã ngồi vào bồ đoàn." | AC-15.1, AC-15.2, AC-15.4 |
  | Lỗi tải S32 | "Không tải được Chùa. Vui lòng thử lại." · "Thử lại" | AC-1.6 |
  | T29 | "Lời cầu nguyện" · "Lời cầu nguyện học viên gửi ở Chùa trong mục Giải trí. Học viên được báo trước rằng giáo viên đọc được lời cầu nguyện." · "Tổng: {n} lời cầu nguyện" · "Thời gian" · "Học viên" · "Lời cầu nguyện" · "Chưa có lời cầu nguyện nào. Học viên gửi lời cầu nguyện ở Chùa trong mục Giải trí." · "Trạng thái" · "Không tải được danh sách lời cầu nguyện. Vui lòng thử lại." · "Thử lại" | REQ-12 |
  | T29 — quản lý | "Tìm theo nội dung hoặc tên học viên" · "Tìm thấy {m} lời cầu nguyện" · "Học viên" · "Tất cả học viên" · "Từ ngày" · "Đến ngày" · "Không có lời cầu nguyện nào khớp với tìm kiếm và bộ lọc." · "Xóa bộ lọc" · "Ngày bắt đầu phải trước hoặc bằng ngày kết thúc." · "Chưa đọc" · "Đã đọc" · "Chưa đọc: {u}" · "Đánh dấu đã đọc" · "Đánh dấu chưa đọc" | REQ-13 |
  | S32 — người khác ở chùa | Họ tên lơ lửng trên nhân vật của HV khác · "Bạn đang ở chùa trên một thẻ hoặc thiết bị khác." · "Dùng ở đây" | AC-11.1, AC-11.6 |

- Tham chiếu (không thuộc module này): ví xu, giao dịch, "Lịch sử xu", giới hạn 300 xu / ngày (017); S26, công trình, nhân
  vật đi bộ, danh sách tương đương, bản 2D, menu "Chỉ đường" (019); ngoại ô, "Đường ra ngoại ô", "Sân bay", "Ga tàu" (022);
  thành phố trực tuyến (020); nhân vật chibi (011); thanh điều hướng Kho tự học (016, T28 của 017); tài khoản HV, khóa,
  xóa, A01, A05 (001).

## 8. Edge Cases & Error Handling

- **Cúng dường đúng bằng số dư:** được, số dư về 0 xu. Số dư nhỏ hơn mức tối thiểu: bảng "Cúng dường" vẫn mở, mọi lựa chọn
  tắt (AC-9.7). Nhập 150 khi có 120 xu: "Bạn không đủ xu. Số dư: 120 xu." (AC-9.6).
- **Nhập số xu lạ:** "10,5", "-50", "0", "9", "1e3", "abc", để trống → nút tắt với "Số xu phải là số nguyên từ 10 đến
  100.000 xu." (AC-9.3); "100001" hay dán số rất lớn (99999999999) → cùng thông báo, không tràn bố cục (NFR-9). Có 80 xu:
  "100 xu" và "500 xu" bị tắt (AC-9.6). Cúng dường nhiều lần trong ngày: không giới hạn (AC-10.6).
- **Hai thiết bị cúng dường cùng lúc:** trừ đúng theo số dư, không bao giờ âm; thiết bị thua nhận "Bạn không đủ xu để cúng
  dường {a} xu." (AC-10.1, AC-10.2). Cúng dường cùng lúc với mua món ở S24 hay mua số ở S28: AC-10.5.
- **Mất mạng sau khi hệ thống đã ghi lần cúng dường:** S32 báo "Chưa cúng dường được…", khi có lại kết nối số dư đúng như đã
  ghi (AC-10.3); "Lịch sử xu" có đúng một dòng.
- **Bấm "Gửi lời cầu nguyện" nhiều lần / mạng chập chờn:** ghi nhiều nhất một lần (AC-7.6); T29 có đúng một dòng.
- **Lời cầu nguyện chỉ có khoảng trắng hay xuống dòng:** không gửi được (AC-7.3). Có khoảng trắng hai đầu: bỏ khi đếm và khi
  lưu (AC-8.1). Có chữ Hán, biểu tượng cảm xúc: giữ nguyên; mỗi biểu tượng tính theo cách bộ đếm hiển thị cho HV — kế hoạch
  phải chọn một cách đếm và dùng giống nhau ở bộ đếm và khi hệ thống kiểm tra.
- **Dán đoạn dài hơn 500 ký tự:** chỉ giữ 500 ký tự đầu, bộ đếm "500/500" (AC-8.1).
- **Lời thứ 11 trong ngày:** bị từ chối, giữ nội dung (AC-8.2); 00:00:00 giờ Việt Nam → "Hôm nay: 0/10" và gửi lại được.
  Lời có từ thô tục: ghi nhận nguyên văn, GV đọc nguyên văn (AC-8.1).
- **Lời cầu nguyện chứa thẻ / mã / đường dẫn** (`<b>`, `<script>`, `https://…`): T29 hiển thị nguyên văn như chữ, không tạo
  liên kết, không chạy gì (AC-12.3, NFR-6).
- **Lời cầu nguyện cho thấy HV gặp khó khăn nghiêm trọng** (ví dụ ý định tự làm hại): hệ thống không phát hiện hay cảnh báo
  tự động (§9); GV đọc trên T29 như mọi lời khác — xem lưu ý cho người duyệt ở §10.
- **Đóng thẻ / "Quay lại" khi đang viết:** không lưu bản nháp (AC-1.5); lần sau hộp trống.
- **HV bị khóa trong lúc đang ở S32:** lần thao tác kế tiếp nhận 401 của 001 → A01; lời cầu nguyện đã gửi vẫn hiện trên
  T29 (AC-14.5). **HV bị xóa:** lời cầu nguyện biến mất khỏi T29 ngay, bị xóa hẳn trong 24 giờ (AC-14.6).
- **GV mở S32 / HV mở T29 / chưa đăng nhập:** A05 / S01 / A01 (AC-1.4, AC-14.4, AC-1.3; T29 khi chưa đăng nhập → A01 theo quy tắc chung của các màn hình T*). HV mở đường dẫn tới lời cầu
  nguyện của người khác → A05 (AC-14.3).
- **Cả 24 bồ đoàn đều có người ngồi:** HV thứ 25 trong chánh điện đứng, vẫn lạy Phật, cầu nguyện, cúng dường được
  (AC-6.7); khi một bồ đoàn trống lại, "Ngồi vào bồ đoàn" bật lại.
- **Hai HV chạm cùng một bồ đoàn gần như cùng lúc:** đúng một người ngồi được, người kia nhận thông báo của AC-6.6 (AC-11.5).
- **HV đang ngồi thì mất mạng:** sau ≤ 10 giây nhân vật biến mất, bồ đoàn trống lại cho người khác (AC-11.4).
- **Một HV mở S32 trên điện thoại và máy tính:** người khác chỉ thấy một nhân vật (AC-11.6).
- **HV khác đang gửi lời cầu nguyện hay cúng dường:** người xung quanh chỉ thấy nhân vật lạy một lạy, không thấy nội dung,
  số xu hay việc cúng dường (AC-11.2).
- **Chạm tượng Phật, bàn thờ, hòm công đức:** chỉ đi tới điểm gần nhất phía trước, không mở gì (AC-5.2).
- **Đang ngồi rồi chọn "Ra sân chùa":** nhân vật đứng dậy rồi đi ra (AC-4.4).
- **Thiết bị yếu / mất 3D giữa chừng:** chuyển sang bản 2D (AC-15.1) hoặc dừng chuyển động trang trí (AC-15.5); hộp đang mở
  và nội dung đang gõ được giữ nguyên.
- **Điện thoại cầm ngang (640 × 360):** S32 dùng được, bảng dưới không che nhân vật (AC-4.6); menu "Chỉ đường" cuộn bên trong
  (AC-3.3).
- **Số dư rất lớn (1.250.000 xu):** hiển thị đủ với dấu chấm, không cuộn ngang (NFR-9).
- **Chạm "Chùa" khi nhân vật đang ở "Sân bay" / "Ga tàu":** nhân vật đi về thị trấn rồi theo "Đường lên chùa" — có thể lâu
  hơn 18 giây; ngưỡng 10 – 18 giây chỉ tính từ điểm xuất phát giữa quảng trường (AC-2.2). Hai vùng ngoại ô không nối thẳng
  với nhau (V26-67).
- **Chạm dải rừng ngăn phía tây, tre ngoài khuôn viên hay bìa rừng sau chùa:** đặt dấu đích ở điểm đi được gần nhất, không
  mở S32 (019 AC-12.5); chạm khóm tre trong khuôn viên = chạm công trình (AC-2.3, §7 #3).
- **Mức phóng to 0 %:** thấy trọn thị trấn, hai vùng ngoại ô và bìa rừng ở mỗi phía (AC-2.7); khung nhìn ban đầu vẫn là mức
  50 % quanh nhân vật ở quảng trường.
- **Đang ở sân chùa / chánh điện lúc phiên bản V26-67 được phát hành:** lần mở S26 kế tiếp nhân vật đứng tại điểm trước cửa
  mới (AC-2.5); không có dữ liệu nào cần chuyển (vị trí trên bản đồ không được lưu).
- **T29 khi có lời cầu nguyện mới lúc đang xem trang 3:** các dòng đang xem không nhảy; lần chuyển trang sau thứ tự có thể
  dịch một dòng (AC-12.6).
- **T29: tìm "lan" khớp "Lan", "Lân", "lần":** so khớp không phân biệt hoa thường và dấu (AC-13.1). "Từ ngày" 05/12 >
  "Đến ngày" 01/12 → báo lỗi, không lọc theo ngày (AC-13.4). GV đánh dấu đã đọc ở hai thẻ cùng lúc: trạng thái cuối giống
  nhau, "Chưa đọc" không âm (AC-13.6).

## 9. Out of Scope

- Tiền thật: nạp xu, cúng dường bằng tiền, chuyển xu tới chùa hay tổ chức tôn giáo thật; đổi xu ra tiền (017 AC-7.8 vẫn
  đúng: không có cách nạp xu).
- Học viên khác đọc lời cầu nguyện; "bức tường lời cầu nguyện" công khai; chia sẻ lời cầu nguyện; công bố người cúng dường
  hay bảng xếp hạng cúng dường.
- GV trả lời lời cầu nguyện, nhắn tin cho HV từ T29; thông báo (email, đẩy, huy hiệu) cho GV khi có lời cầu nguyện mới.
- Phân tích tự động nội dung lời cầu nguyện (phân loại, cảm xúc, phát hiện nguy cơ), AI trả lời lời cầu nguyện.
- Âm thanh: tiếng chuông, tiếng mõ, tụng kinh, nhạc nền.
- Các nghi thức khác: thắp hương, thắp nến, xin xăm (求签), gõ chuông / trống, đi quanh tháp; vật phẩm của chùa trong Cửa hàng;
  trang phục bị cấm hay bắt buộc khi vào chùa.
- Nội dung học tiếng Trung trong chùa (từ vựng, pinyin cho biển hiệu, câu hỏi); chữ Hán trên biển chỉ để trang trí.
- Thưởng xu, huy hiệu hay "phúc" cho việc lạy, cầu nguyện, cúng dường; nhiệm vụ hằng ngày (023) liên quan tới chùa.
- Trò chuyện trong chùa (AC-11.3); chùa trong "Kênh chung" (020).
- GV cấu hình chùa (bật / tắt, mức cúng dường, câu chữ); GV vào S32.
- Nhiều chùa, công trình của tôn giáo khác; công trình, điểm đến hay dòng "Chỉ đường" nào khác ở vùng "Ngoại ô phía tây";
  đường nối thẳng giữa hai vùng ngoại ô (V26-67); gác chuông, gác trống, bảo tháp (bỏ ở V26-67).
- Bản nháp lời cầu nguyện, sửa hay xóa lời đã gửi (AC-8.3); lọc từ cấm cho lời cầu nguyện (AC-8.1).
- T29: ẩn, xóa, xuất tệp, trả lời; đánh dấu đã đọc hàng loạt; bộ lọc theo trạng thái đọc.
- GV thấy việc cúng dường; giới hạn cúng dường mỗi ngày; "công đức" hay phần thưởng cho việc cúng dường (AC-10.6, AC-14.2).

## 10. Assumptions & Dependencies

Quyết định của stakeholder được dùng: D1 (workspace riêng của mỗi GV), V14-1 / V15 (Tự học chỉ cho HV, không cần lớp,
riêng tư — **024 là ngoại lệ có chủ đích cho lời cầu nguyện**), V19-1 (HV mở màn hình T* → S01), V26-25 / V26-33 (ví xu,
"Lịch sử xu" của 017), V26-44 – V26-50 (019 — S26, công trình, nhân vật đi bộ, menu "Chỉ đường"), V26-46 (020), V26-53
(021 — tiền lệ một công trình mới mở màn hình toàn cửa sổ, trừ xu trên ví 017), V26-57 / V26-64 (022 — ngoại ô, "Sân bay"
#15, "Ga tàu" #16, menu 9 dòng), **V26-66** (2026-11-30: module 024 — yêu cầu của chủ dự án, xem §12), **V26-67**
(2026-11-30: chùa ra vùng "Ngoại ô phía tây", lớn hơn, cổng bài lâu, khóm tre, chánh điện vẽ lại — xem §12).

Phụ thuộc module:

- **017** — ví xu (số dư nguyên không âm, không trừ hai lần), giao dịch, "Lịch sử xu". 024 thêm loại giao dịch "Cúng dường ở
  chùa" (AC-10.4). **Cần sửa ở lần đổi spec 017 kế tiếp:** AC-7.8 (trừ xu chỉ qua việc mua) phải cho phép cúng dường như đã
  cần cho 018 / 021; AC-8.4 thêm loại giao dịch; AC-17.5 thêm S32 vào các màn hình toàn cửa sổ không có nút giỏ hàng; §7
  "Giao dịch xu"; NFR-4 / NFR-5 tính cả cúng dường. Trong lúc chờ, về các điểm này 024 là chuẩn.
- **019** — S26 và mọi quy tắc trên đó áp dụng nguyên vẹn cho công trình #17 và dòng menu #10. **Cần sửa ở lần đổi spec 019
  kế tiếp:** bảng "Công trình trên bản đồ" thêm #17; bảng "Điểm đến chỉ đường" thêm #10 và số dòng menu (019 AC-14.2, NFR-10)
  → 10; AC-12.7 (thời gian đi tới công trình xa nhất — chùa và ngoại ô có ngưỡng riêng 10 – 18 giây ở 024 AC-2.2); NFR-4 (tên
  lơ lửng không chồng, tính cả #17). **Thêm từ V26-67:** §7 bản đồ có thêm vùng "Ngoại ô phía tây" (dải rừng ngăn phía tây,
  "Đường lên chùa") và giới hạn kéo / mức 0 % tính cả vùng đó (024 AC-2.7); mọi câu chữ của 019 nói chùa ở ngoại ô phía nam
  sửa theo 024.
- **022** — ngoại ô của "Sân bay" / "Ga tàu", "Đường ra ngoại ô", bìa rừng và giới hạn bản đồ. **Cần sửa ở lần đổi spec 022
  kế tiếp:** AC-2.6, AC-24.3, AC-24.4, NFR-9 ("9 dòng" → 10; ngưỡng không cuộn từ 640 px → 680 px vì 10 × 44 px cùng lề > 70
  % của 640 px); NFR-15 / NFR-16 (ngân sách tải và khung hình tính cả chùa — 024 NFR-2). **Sửa 2026-11-30 (V26-67):** chùa
  không còn ở vùng ngoại ô của 022 — bỏ các điểm cũ "§7 'Ngoại ô' thêm khu 'Chùa' và 'Đường lên chùa'" và "AC-23.4 thêm
  'Đường lên chùa'"; thay bằng: AC-23.1 / AC-23.7 (bìa rừng quanh "toàn bộ bản đồ đã mở rộng", mức 0 %) tính cả vùng "Ngoại
  ô phía tây" của 024; mọi câu chữ của 022 nói chùa ở cạnh "Sân bay" / "Ga tàu" sửa theo 024. 022 đang ở `draft` /
  `clarified` (V26-65) nên có thể gộp ngay khi duyệt lại.
- **021** — AC-2.5 ("6 dòng") đã lỗi thời từ 022; số dòng menu theo 024 AC-3.1 khi sửa 021.
- **020** — không đổi spec: HV mở S32 thì rời thành phố theo 020 AC-1.4. Chánh điện dùng chung (Q-4 = A) cần hiện diện theo
  thời gian thực riêng cho chùa (REQ-11) — kế hoạch dùng lại cách truyền của 020 (ADR-0013: một tiến trình, giữ trong bộ
  nhớ) và ghi tác động; không có trò chuyện nên không dùng bộ lọc từ cấm hay giới hạn tốc độ tin nhắn của 020.
- **016 / 017 (T28)** — T29 là một mục mới của thanh điều hướng Kho tự học, sau "Giá Cửa hàng" (giả định, §12); 016 không
  đổi hành vi.
- **011** — nhân vật chibi như đang mặc; 024 chỉ thêm động tác quỳ, chắp tay, lạy (AC-5.3, AC-6.2) — kế hoạch nói rõ chỗ thêm.
- **001** — tài khoản HV (kích hoạt, khóa, xóa), định tuyến theo vai trò, A01, A05. Lời cầu nguyện và lần cúng dường là dữ
  liệu của HV, xóa trong 24 giờ theo cơ chế của 001 AC-20.6 (AC-14.6); kế hoạch nối việc này vào luồng xóa HV.
- **023** — không đổi: chùa không có nhiệm vụ (§9). **008, 009, 003 – 006** — không phụ thuộc (AC-14.1, AC-14.2).
- **Thứ tự phát hành:** sau 017 (ví), 019 (S26) và phần ngoại ô của 022.
- **`specs/modules.json`**: đăng ký 024 với màn hình S32, T29 (đã làm cùng spec này). **Prototype**
  `specs/screen-flow-design.html` chưa có S32 / T29 — khi lệch, spec này là chuẩn. Mã S32 là mã S kế tiếp còn trống (S31
  thuộc 022), T29 là mã T kế tiếp còn trống (T28 thuộc 017).

Lưu ý cho người duyệt:

- **Dữ liệu nhạy cảm:** lời cầu nguyện và việc một HV tới chùa có thể cho thấy niềm tin tôn giáo, sức khỏe, gia đình của
  HV — những loại thông tin thường được xếp là dữ liệu cá nhân nhạy cảm (ở Việt Nam: Nghị định 13/2023/NĐ-CP về bảo vệ dữ
  liệu cá nhân xếp "quan điểm tôn giáo" vào nhóm nhạy cảm). Spec chỉ yêu cầu báo trước trên hộp "Cầu nguyện" (AC-7.1); người
  duyệt nên kiểm tra với người am hiểu pháp lý xem có cần sự đồng ý rõ ràng (ví dụ một ô đánh dấu lần đầu), thời hạn lưu
  giữ hay quy định khác không, nhất là khi HV có thể là trẻ vị thành niên. Spec này không phải ý kiến pháp lý.
- **Trách nhiệm của GV khi đọc:** GV có thể đọc được những lời cầu nguyện cho thấy HV đang gặp khó khăn; dự án không có quy
  trình hỗ trợ nào (§9). Người duyệt có thể muốn thêm một dòng hướng dẫn cho GV trên T29.
- **Tôn trọng tôn giáo:** chùa, tượng Phật và nghi thức được thể hiện trang nghiêm (AC-5.2, AC-5.3, NFR-11); việc "cúng
  dường" bằng xu trò chơi là quyết định của chủ dự án — xu không mua được bằng tiền (017).
- **Kinh tế xu:** cúng dường chỉ rút xu khỏi ví, không có gì đổi lại và không giới hạn mỗi ngày (Q-3 = A); HV nhỏ tuổi có
  thể cúng dường hết xu trong một lần (đã có hộp xác nhận "không được hoàn lại").
- **Lời cầu nguyện không lọc từ cấm (Q-5 = A):** GV đọc nguyên văn, kể cả từ thô tục.

## 11. Open Questions

Không còn câu hỏi mở (2026-11-30). Chủ dự án đã trả lời Q-1 – Q-5 (§12). Các điểm người duyệt có thể sửa khi duyệt là giả
định có ghi lý do ở §12 và các lưu ý ở §10. Thay đổi V26-67 không mở câu hỏi mới: chủ dự án ủy quyền cho người thực hiện
quyết định chi tiết; các quyết định đó ghi là giả định ở §12 "Session 2026-11-30 — V26-67". Thay đổi V26-68 (tượng Phật)
cũng không mở câu hỏi mới: chủ dự án chốt bản đã dựng (§12 "Session 2026-12-01 — V26-68").

## 12. Clarifications Log

### Session 2026-11-30

Yêu cầu của chủ dự án (canh, 2026-11-30, qua orchestrator, nguyên văn): «tạo một ngôi chùa theo phong cách phật giáo
trung quốc ngoài ngoại ô , làm chức năng cho user đến chùa cầu nguyện, và cúng dường , render UI ngôi chùa , khung viên
chùa bên ngoài , khi vào trong là chánh điện và có tượng phật ở chánh điện , có từng ô thảm tròn cho từng user ngồi vào lạy
phật và cầu nguyện , có nút mở popup input để nhập lời cầu nguyện và submit , có nút mở chế độ cúng dường , user cho đi số
xu của mình để cúng dường , và các lời cầu nguyện của các user sẽ được admin thấy hết và quản lí bằng 1 table». Quyết định
V26-66 trong `docs/steering/decisions.md`.

Từ yêu cầu của chủ dự án (source: stakeholder):

- Q: Chùa ở đâu, trông thế nào? → A: Chùa Phật giáo kiểu Trung Hoa ở ngoại ô; có khuôn viên bên ngoài và chánh điện bên trong với tượng Phật (REQ-2, REQ-4, REQ-5, §7) (source: stakeholder — yêu cầu nguyên văn)
- Q: HV làm gì ở chùa? → A: Ngồi vào bồ đoàn (thảm tròn) để lạy Phật và cầu nguyện; một nút mở hộp nhập lời cầu nguyện và gửi; một nút mở chế độ cúng dường để cho đi xu của mình (REQ-6, REQ-7, REQ-9) (source: stakeholder — yêu cầu nguyên văn)
- Q: Ai thấy lời cầu nguyện? → A: "Admin" thấy hết mọi lời cầu nguyện và quản lý bằng một bảng (REQ-12, REQ-13, AC-14.1) (source: stakeholder — yêu cầu nguyên văn)

Cách hiểu của orchestrator (source: assumption — orchestrator, V26-66):

- Q: "user" và "admin" là ai? → A: "user" = HV; "admin" = GV của workspace (dự án chỉ có hai vai trò, D1, V15) (source: assumption — orchestrator, V26-66 — không có vai trò quản trị nào khác)
- Q: Màn hình mới? → A: S32 = chùa (HV, toàn cửa sổ như S28 / S31: sân chùa → chánh điện); T29 = bảng lời cầu nguyện của GV (desktop) (REQ-1, REQ-12) (source: assumption — orchestrator, V26-66 — S31, T28 là mã cuối đã dùng)
- Q: Lối vào? → A: Công trình mới ở ngoại ô, tới bằng con đường đã có; thêm dòng "Chỉ đường"; danh sách tương đương / bản 2D như các công trình khác (REQ-2, REQ-3) (source: assumption — orchestrator, V26-66 — như 021 / 022)
- Q: Cúng dường trừ xu thế nào? → A: Qua ví 017, đúng một lần, không bao giờ âm, có giao dịch trong "Lịch sử xu" (REQ-10) (source: assumption — orchestrator, V26-66 — như 018 / 021)
- Q: Mâu thuẫn với quy tắc riêng tư của Tự học? → A: Ghi rõ là ngoại lệ do chủ dự án yêu cầu, chỉ cho lời cầu nguyện; hộp cầu nguyện phải báo HV rằng GV đọc được (AC-7.1, AC-14.1); việc cúng dường thì cần hỏi (Q-2) (source: assumption — orchestrator, V26-66)

Giả định của product-analyst (người duyệt có thể sửa khi duyệt):

- Q: Tên công trình, tên trên S32? → A: Tên lơ lửng, mục danh sách và dòng menu "Chùa"; tiêu đề S32 "Chùa · 寺庙 sìmiào"; tên riêng của chùa trên biển cổng chỉ là gợi ý thiết kế (AC-1.1, AC-2.1, §7) (source: assumption — product-analyst, V26-66 — chủ dự án không đặt tên; "Chùa" ngắn, vừa menu)
- Q: Chùa nằm đâu ở ngoại ô, đi bao lâu? → A: Khu đất riêng, cửa cách "Sân bay" và "Ga tàu" ≥ 12 m, nối với "Đường ra ngoại ô" bằng "Đường lên chùa"; 10 – 18 giây đi bộ từ quảng trường (AC-2.1, AC-2.2) (source: assumption — product-analyst, V26-66 — giữ ngưỡng 10 – 15 giây của 022 AC-23.6 và thêm 3 giây cho lối rẽ, để không phải nới bản đồ nhiều) — **thay bởi V26-67** (vùng "Ngoại ô phía tây", ≥ 30 m, cùng ngưỡng 10 – 18 giây; xem session V26-67)
- Q: Dòng "Chỉ đường"? → A: Dòng #10 (cuối) "Chùa"; 10 dòng không cần cuộn từ cửa sổ cao 680 px (10 × 44 px cùng lề ≈ 476 px ≤ 70 % của 680 px), thấp hơn thì cuộn bên trong không thanh cuộn (REQ-3) (source: assumption — product-analyst, V26-66 — cùng quy tắc 70 % của 019 NFR-10 / 022 NFR-9)
- Q: Bố cục S32? → A: Hai khu vực "Sân chùa" và "Chánh điện", đổi qua cửa chánh điện với khung cảnh tối dần ≤ 1 giây (như V26-62 đổi khu vực của Khách sạn); góc nhìn tự động như S31; bảng dưới chứa dòng hướng dẫn và các nút (REQ-4) (source: assumption — product-analyst, V26-66 — "khung viên chùa bên ngoài, khi vào trong là chánh điện")
- Q: Khi nào dùng được "Lạy Phật", "Cầu nguyện", "Cúng dường"? → A: Chỉ khi nhân vật quỳ trên bồ đoàn (bản 2D: luôn dùng được); "Lạy Phật" = 3 lạy, không lưu (AC-6.1, AC-6.2, AC-6.5) (source: assumption — product-analyst, V26-66 — "ngồi vào lạy phật và cầu nguyện"; 3 lạy là nghi thức thường gặp)
- Q: Tôn trọng tượng Phật? → A: Tượng, tòa sen, bàn thờ, hòm công đức là vật cản không chọn được; trong chánh điện nhân vật chỉ đi, đứng, quỳ, chắp tay, lạy (AC-5.2, AC-5.3, NFR-11) (source: assumption — product-analyst, V26-66 — tránh hình ảnh phản cảm với người theo đạo Phật)
- Q: Báo HV rằng GV đọc được thế nào? → A: Một dòng luôn nhìn thấy trên hộp "Cầu nguyện" mỗi lần mở: "Giáo viên của bạn đọc được lời cầu nguyện này. Học viên khác không đọc được." (AC-7.1) (source: assumption — product-analyst, V26-66 — yêu cầu của orchestrator; mỗi lần chứ không chỉ lần đầu vì nội dung nhạy cảm)
- Q: Có xác nhận trước khi trừ xu? → A: Có, hộp "Xác nhận cúng dường" ghi rõ không hoàn lại (AC-9.4) (source: assumption — product-analyst, V26-66 — như hộp xác nhận mua số của 021 AC-7.1; xu là tài sản của HV)
- Q: Đóng hộp khi đang viết? → A: Hỏi "Bỏ lời cầu nguyện đang viết?"; không lưu bản nháp (AC-7.4, AC-1.5) (source: assumption — product-analyst, V26-66 — tránh mất chữ vì chạm nhầm, không thêm dữ liệu nháp)
- Q: Sửa lời cầu nguyện đã gửi? → A: Không ai sửa được (AC-8.3); HV cũng không tự xóa được (Q-5 = A, session sau) (source: assumption — product-analyst, V26-66 — GV thấy đúng điều HV đã gửi)
- Q: T29 nằm đâu? → A: Một mục "Lời cầu nguyện" trong thanh điều hướng của Kho tự học (sau "Giá Cửa hàng" T28), thanh bên giữ "Kho tự học" (AC-12.1) (source: assumption — product-analyst, V26-66 — mọi thứ GV quản lý của khu Tự học / Giải trí đã nằm ở Kho tự học; không thêm mục vào thanh bên chính)
- Q: T29 hiển thị thế nào? → A: Mới nhất trước, 20 dòng / trang, ba cột "Thời gian", "Học viên", "Lời cầu nguyện" (đầy đủ, văn bản thuần), "Tổng: {n} lời cầu nguyện"; lời mới hiện ở lần tải kế tiếp, không cập nhật trực tiếp (REQ-12) (source: assumption — product-analyst, V26-66 — bảng phân trang chuẩn của dự án; không cần thời gian thực)
- Q: HV bị khóa / bị xóa? → A: Khóa → lời cầu nguyện vẫn hiện cho GV, xu giữ nguyên; xóa → biến mất ngay, xóa hẳn trong 24 giờ (AC-14.5, AC-14.6) (source: assumption — product-analyst, V26-66 — như dữ liệu Tự học khác, V14-5, 001 AC-20.6)
- Q: Xu cúng dường có tính vào giới hạn 300 xu / ngày? → A: Không; cúng dường không cho xu nào (AC-10.6) (source: assumption — product-analyst, V26-66 — giới hạn 300 là giới hạn kiếm xu của trò chạy)
- Q: Trò chuyện trong chùa? → A: Không có (AC-11.3) (source: assumption — product-analyst, V26-66 — chùa là nơi yên tĩnh; tránh thêm bề mặt kiểm duyệt)
- Q: Bản 2D, bàn phím, giảm chuyển động? → A: Như 017 / 019 / 022: bản 2D có đủ "Lạy Phật", "Cầu nguyện", "Cúng dường"; mọi thao tác có nút tương đương; giảm chuyển động thì không hoạt ảnh (REQ-15) (source: assumption — product-analyst, V26-66 — quy tắc chung của các màn hình 3D)

### Session 2026-11-30 — câu trả lời của chủ dự án

Chủ dự án (canh, 2026-11-30, qua orchestrator, nguyên văn): «làm theo recommend của bạn» — chọn phương án đề xuất (★) cho
cả năm câu hỏi.

- Q: T29 "quản lý" gồm những thao tác nào ngoài xem và phân trang? → A: Xem + tìm theo nội dung hoặc tên HV + lọc theo HV và khoảng ngày + đánh dấu "Đã đọc" / "Chưa đọc" (dòng chưa đọc in đậm, "Chưa đọc: {u}"); không ẩn, không xuất (REQ-13, AC-12.2) (source: stakeholder — owner canh, Q-1 = A)
- Q: GV thấy những gì? → A: Họ tên HV kèm mỗi lời cầu nguyện; không thấy gì về cúng dường / xu (AC-12.2, AC-14.2) (source: stakeholder — owner canh, Q-2 = A)
- Q: Cúng dường: mức xu, giới hạn, tác dụng? → A: Số nguyên 10 – 100.000 xu mỗi lần, không vượt số dư; mức nhanh 10 / 50 / 100 / 500 + "Số xu khác"; không giới hạn mỗi ngày; chỉ là cách tiêu xu; dòng riêng tư "Bạn đã cúng dường tổng cộng {t} xu" (REQ-9, AC-10.6) (source: stakeholder — owner canh, Q-3 = A)
- Q: HV khác trong chánh điện và số bồ đoàn? → A: Dùng chung theo thời gian thực như 020: HV thấy nhân vật và Họ tên của nhau, mỗi bồ đoàn một HV, 24 bồ đoàn (4 × 6); hết chỗ vẫn cầu nguyện / cúng dường khi đứng; không trò chuyện trên S32 (AC-5.1, AC-6.6, AC-6.7, REQ-11) (source: stakeholder — owner canh, Q-4 = A)
- Q: Quy tắc lời cầu nguyện? → A: 1 – 500 ký tự; không lọc từ cấm; tối đa 10 lời mỗi ngày giờ Việt Nam; HV xem lại "Lời cầu nguyện của tôi" (chỉ đọc, không sửa, không xóa) (REQ-7, REQ-8) (source: stakeholder — owner canh, Q-5 = A)

Giả định của product-analyst khi đưa các câu trả lời vào spec (người duyệt có thể sửa khi duyệt):

- Q: Khi cả 24 bồ đoàn đều có người, HV làm gì? → A: Đứng trong chánh điện với "Lạy Phật" (lạy khi đứng), "Cầu nguyện", "Cúng dường"; "Ngồi vào bồ đoàn" tắt cho tới khi có bồ đoàn trống (AC-6.7) (source: assumption — product-analyst, V26-66 — "khi kín chỗ vẫn cầu nguyện / cúng dường khi đứng" của Q-4 = A)
- Q: Hiện diện trong chùa? → A: Theo đúng các ngưỡng của 020: ≤ 500 ms cho chuyển động, rời trong ≤ 2 giây (≤ 10 giây khi mất kết nối, bị khóa hay bị xóa), một nhân vật cho mỗi HV theo nơi mở sau cùng, đi xuyên qua nhau; thấy nhau ở cùng khu vực (sân chùa hoặc chánh điện) (REQ-11) (source: assumption — product-analyst, V26-66 — "như 020")
- Q: HV biết còn gửi được bao nhiêu lời trong ngày? → A: Hộp "Cầu nguyện" hiện "Hôm nay: {k}/10 lời cầu nguyện" (AC-7.1) (source: assumption — product-analyst, V26-66 — tránh bị từ chối bất ngờ)
- Q: "Lời cầu nguyện của tôi" mở từ đâu, hiển thị thế nào? → A: Nút ở góc trên bên phải S32 (cả bản 2D), bảng mới nhất trước, 20 lời mỗi lần với "Xem thêm" (AC-1.1, AC-8.4, AC-8.5) (source: assumption — product-analyst, V26-66)
- Q: Tìm và lọc trên T29 chạy thế nào? → A: Ô tìm khớp nội dung hoặc Họ tên, không phân biệt hoa thường và dấu; bộ lọc "Học viên" chỉ gồm HV đã có lời cầu nguyện; "Từ ngày" / "Đến ngày" tính cả hai ngày; mọi điều kiện kết hợp với nhau; về trang 1 khi đổi; "Xóa bộ lọc" khi không có kết quả (AC-13.1 – AC-13.4) (source: assumption — product-analyst, V26-66)
- Q: Trạng thái đọc? → A: Mọi lời mới là "Chưa đọc" cho tới khi GV chọn "Đánh dấu đã đọc"; mở T29 không tự đánh dấu; có "Đánh dấu chưa đọc"; trạng thái đọc chỉ GV thấy (AC-13.5, AC-13.6) (source: assumption — product-analyst, V26-66 — đánh dấu tự động khi mở trang dễ làm GV bỏ sót lời trên các trang chưa xem)
- Q: Mức chọn nhanh vượt số dư? → A: Hiển thị nhưng bị tắt (AC-9.6) (source: assumption — product-analyst, V26-66)

### Session 2026-11-30 — V26-67 (vị trí, kích thước và diện mạo chùa)

Yêu cầu của chủ dự án (canh, 2026-11-30, qua orchestrator, nguyên văn): «mô hình chùa nằm bên dách ngoại ô của map vị trí
khác, không chung với sân bay, tăng kích thước chùa và khung cảnh trước sân có các cây tre, render lại UI chùa cho đẹp hơn,
bao gồm công trình chính diện và cổng» — kèm hai hình tham khảo (không lưu trong kho mã; mô tả bằng lời ở §7). Chủ dự án ủy
quyền cho người thực hiện tự quyết định chi tiết, không cần hỏi lại. Quyết định V26-67 trong `docs/steering/decisions.md`.

- Q: Chùa đặt ở đâu? → A: Ở ngoại ô nhưng ở vị trí khác, không chung với sân bay (AC-2.1) (source: stakeholder V26-67 — yêu cầu nguyên văn)
- Q: Kích thước và khung cảnh? → A: Chùa lớn hơn; sân trước có các cây tre (AC-2.1, §7 #1, #3; bảng "Sân chùa" #4) (source: stakeholder V26-67 — yêu cầu nguyên văn)
- Q: Vẽ lại những gì? → A: Vẽ lại chùa cho đẹp hơn, gồm chánh điện và cổng, theo hai hình tham khảo (AC-2.4, AC-3.1, AC-4.7, §7 #2, #5; bảng "Sân chùa" #1, #6) (source: stakeholder V26-67 — yêu cầu nguyên văn và hai hình)
- Q: Hình tham khảo chánh điện? → A: Chánh điện kiểu Trung Hoa trên nền gạch / đá xám hai cấp, lan can gỗ đỏ quanh hiên, bậc đá đôi có lan can đá trắng phía trước, mái hai tầng 重檐歇山顶 ngói ống xám đậm đầu đao vểnh mạnh, vật trang trí hai đầu nóc, đầu hồi đỏ có phù điêu vàng, cột đỏ, tường gạch xám có cửa sổ tròn, cửa tròn màu đỏ đính đinh vàng (§7 #5) (source: stakeholder V26-67 — hình tham khảo 1, mô tả của orchestrator)
- Q: Hình tham khảo cổng? → A: Cổng bài lâu 牌楼 ba gian: 4 cột đỏ trên chân cột vàng, mái giữa cao và hai mái bên thấp ngói xám đậm viền vàng, đầu đao vểnh màu vàng, rồng vàng trên nóc, xà nhiều màu, biển viền vàng chữ 福 ở giữa, đứng trên nền đá có bậc phía trước (§7 #2) (source: stakeholder V26-67 — hình tham khảo 2, mô tả của orchestrator)

Quyết định của người thực hiện theo ủy quyền của chủ dự án (người duyệt có thể sửa khi duyệt):

- Q: Vùng nào, nối thế nào? → A: Vùng mới "Ngoại ô phía tây" bên kia một dải rừng ngăn phía tây, tới bằng đúng một lối đi lát đá "Đường lên chùa" (từ đầu tây một con phố hoặc bãi cỏ phía tây); trong vùng chỉ có "Chùa"; bìa rừng bao quanh toàn bộ bản đồ mở rộng; mức 0 % thấy cả bản đồ mở rộng; kéo / góc nhìn đi theo ở mọi nơi; góc nhìn ban đầu không đổi (AC-2.1, AC-2.2, AC-2.7, §7 "Ngoại ô phía tây") (source: assumption — implementer V26-67 — "không chung với sân bay"; cùng cách làm như vùng ngoại ô của 022 AC-23.1 / AC-23.7)
- Q: Đi bao lâu, cách các nơi khác bao xa? → A: Từ quảng trường tới điểm trước cửa 10 – 18 giây ở tốc độ 019 AC-12.7, lộ trình ≤ 1,2 lần ngắn nhất; điểm trước cửa cách "Sân bay" và "Ga tàu" ≥ 30 m (thay ≥ 12 m) (AC-2.1, AC-2.2) (source: assumption — implementer V26-67 — giữ ngưỡng thời gian cũ; quy tắc khoảng cách chỉ còn để bảo đảm hai vùng thật sự tách nhau)
- Q: Lớn đến đâu? → A: Khuôn viên khoảng gấp đôi mỗi chiều: rộng 22 – 26 m, sâu 14 – 18 m bản đồ; chánh điện có mặt bằng lớn nhất và cao nhất trong mọi vùng ngoại ô và cao hơn cổng (AC-2.1, §7 #1, #6) (source: assumption — implementer V26-67 — "tăng kích thước chùa"; khoảng số cho QA đo được)
- Q: Trên bản đồ giữ / bỏ gì của bảng cũ? → A: Bảng "Diện mạo chùa trên bản đồ" vẽ lại 7 dòng: khuôn viên + tường đỏ, cổng bài lâu, sân trước với ≥ 2 khóm tre (mỗi khóm ≥ 8 cây cao thấp khác nhau, lá ở ngọn), lư hương + ≥ 2 đèn đá, chánh điện mới, chánh điện lớn nhất / cao nhất, ≥ 2 đèn lồng ở cổng; bỏ bảo tháp, ngói lưu ly vàng, cổng 山门 kiểu cũ, ≥ 4 cây tùng / bách, bậc đá 7 – 9 bậc như dòng riêng; "Phần chọn được" = tường, cổng (+ bậc), khóm tre trong khuôn viên, lư hương, chánh điện (+ nền, bậc); "Chuyển động trang trí" = tre đung đưa, khói hương, đèn lồng — đứng yên khi giảm chuyển động / dừng chuyển động, không nhấp nháy (§7, AC-2.3, AC-2.6) (source: assumption — implementer V26-67 — bảo tháp cao hơn chánh điện mâu thuẫn với "chánh điện cao nhất"; tre thay cho tùng / bách theo yêu cầu "cây tre")
- Q: Sân chùa S32 đổi gì? → A: Cổng bài lâu nhìn từ trong và mặt tiền chánh điện giống bản đồ; khóm tre hai bên sân; giữ lư hương, ≥ 4 đèn đá; bỏ gác chuông, gác trống và cây tùng / bách; vẽ chi tiết, sắc nét như 019 (tỉ lệ điểm ảnh tới 2, khử răng cưa, bóng mềm), dựng bằng chương trình, trong ngân sách NFR-1 / NFR-2; chánh điện bên trong (REQ-5) không đổi (AC-4.7, bảng "Sân chùa") (source: assumption — implementer V26-67 — hai bên sân dành cho tre, gác chuông / trống không có trong hình tham khảo)
- Q: Hình 2D? → A: Thẻ 2D / mục của S26 và bản 2D của S32 cho thấy ít nhất cổng bài lâu và mái hai tầng của chánh điện (AC-2.4, AC-15.1) (source: assumption — implementer V26-67)
- Q: Menu "Chỉ đường"? → A: Dòng #10 "Chùa" giữ vị trí, đi tới điểm trước cửa mới; biểu tượng 3D là cổng bài lâu và mái hai tầng; thứ tự danh sách tương đương / thẻ 2D không đổi (AC-3.1, §7) (source: assumption — implementer V26-67)
- Q: Phần còn lại? → A: Lời cầu nguyện, cúng dường, chánh điện dùng chung, T29, riêng tư không đổi; câu chữ của 019 / 022 nói chùa ở ngoại ô phía nam sửa ở lần đổi spec kế tiếp của chúng (§10) (source: assumption — implementer V26-67)
- Q: Trạng thái spec? → A: 024 từ `implementing` về `draft` rồi `clarified` để chờ duyệt lại; test-cases, kế hoạch và mã của REQ-2 – REQ-4, AC-15.1, AC-15.4 cập nhật sau khi duyệt (source: assumption — product-analyst, V26-67 — spec đã duyệt là hợp đồng, đổi AC cần duyệt lại)

### Session 2026-12-01 — V26-68 (diện mạo tượng Phật)

Qua nhiều lượt xem tượng Phật đã dựng trong chánh điện S32, chủ dự án (canh, 2026-12-01, qua orchestrator) yêu cầu, nguyên
văn theo thứ tự: «tượng phật muốn làm chi tiết và đẹp hơn» (kèm một hình tham khảo — tượng Phật ngồi tròn trịa kiểu chibi;
không lưu trong kho mã, mô tả bằng lời ở §7), «body tượng làm thon hơn , và tóc màu đen», «body ốm lại nữa , khuôn mặt thon
lại nữa , và bỏ đi 2 chi tiết má thừa 2 bên», «phần tóc mái phía trước bỏ đi , và phần 2 tai 2 bên làm gọn hơn», «khuôn mặt
làm nhỏ và thon gọn hơn nữa», «2 phần bên vai thon gọn lại xíu , và khuôn mặt theo dạng trái xoan chứ k phải dạng tròn»,
rồi «revert lại khuôn mặt như cũ , k làm theo trái xoan nữa và giữ tròn và thu hẹp chiều ngang lại xíu», «2 bên tai nhô ra
xíu», «tai nhỏ gọn lại xíu», và chốt: «ok chốt UI này , giờ update spec and test case». Quyết định V26-68 trong
`docs/steering/decisions.md`.

- Q: Tượng Phật trông thế nào? → A: Chi tiết và đẹp hơn, theo hình tham khảo (dáng tròn trịa kiểu chibi) (§7 bảng "Chánh điện" #1) (source: stakeholder V26-68 — yêu cầu nguyên văn và hình tham khảo)
- Q: Thân, vai? → A: Thân thon (không mập tròn), vai hẹp và xuôi (§7 "Chánh điện" #1) (source: stakeholder V26-68 — «body tượng làm thon hơn», «body ốm lại nữa», «2 phần bên vai thon gọn lại xíu»)
- Q: Tóc? → A: Màu đen, lọn xoắn ốc và nhục kế; không có tóc mái, trán để trống (§7 "Chánh điện" #1) (source: stakeholder V26-68 — «tóc màu đen», «phần tóc mái phía trước bỏ đi»)
- Q: Khuôn mặt? → A: Tròn (không trái xoan), chiều ngang hơi hẹp lại; không có má phồng hai bên (§7 "Chánh điện" #1) (source: stakeholder V26-68 — «bỏ đi 2 chi tiết má thừa 2 bên», «revert lại khuôn mặt như cũ , k làm theo trái xoan nữa và giữ tròn và thu hẹp chiều ngang lại xíu»)
- Q: Tai? → A: Nhỏ, gọn, hơi nhô ra khỏi đầu, dái tai dài (§7 "Chánh điện" #1) (source: stakeholder V26-68 — «2 tai 2 bên làm gọn hơn», «2 bên tai nhô ra xíu», «tai nhỏ gọn lại xíu»)
- Q: Bản nào là chuẩn? → A: Bản tượng đã dựng lúc chủ dự án chốt; spec mô tả nó bằng các đặc điểm tối thiểu kiểm tra được (§7 "Chánh điện" #1) (source: stakeholder V26-68 — «ok chốt UI này , giờ update spec and test case»)

Giả định của product-analyst khi đưa bản đã chốt vào spec (người duyệt có thể sửa khi duyệt):

- Q: Màu tượng? → A: Vẫn màu vàng (da và tòa sen vàng kim, áo cà sa vàng đậm hơn); không lấy màu của hình tham khảo (§7 "Chánh điện" #1) (source: assumption — product-analyst, V26-68 — chủ dự án không yêu cầu đổi màu; dòng #1 cũ đã ghi "màu vàng" và người thực hiện giữ nguyên)
- Q: Các chi tiết khác của bản đã dựng (mắt nhắm, lông mày cong, mỉm cười, mũi nhỏ, bạch hào đỏ, áo cà sa hở vai phải với dải chéo ngực viền đỏ chấm vàng, chuỗi hạt, vòng tay hạt, ấn thiền định, lòng bàn chân ngửa, tòa sen tám cạnh hai vòng cánh hồng mặt ngồi vàng) có là tiêu chí kiểm thử? → A: Có — ghi vào dòng #1 như đặc điểm tối thiểu; tỉ lệ thuần hình ảnh chỉ là "Gợi ý thiết kế" (§7 "Chánh điện") (source: assumption — product-analyst, V26-68 — "chốt UI này" = bản đã dựng là chuẩn; tỉ lệ khó đo trên ảnh)
- Q: NFR-11 (cạnh ≥ 12 px) với các chi tiết nhỏ như bạch hào, ngón chân? → A: Ngưỡng áp dụng cho cả tượng như một đặc điểm; các chi tiết kiểm tra trên ảnh chụp "Chánh điện" ở 1280×720, phóng to ảnh khi cần (§7 ghi chú dưới bảng "Chánh điện") (source: assumption — product-analyst, V26-68 — góc nhìn của chánh điện tự động, không phóng to được; giữ NFR-11 không đổi)
- Q: AC và trạng thái? → A: Không AC nào đổi câu chữ (AC-5.1 đã dẫn tới mọi đặc điểm của bảng "Chánh điện"); spec vẫn `clarified`, chờ duyệt lại cùng V26-67; test-cases của AC-5.1 do người thực hiện cập nhật (source: assumption — product-analyst, V26-68)
