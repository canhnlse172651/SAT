---
id: 022
slug: daily-conversation-topics
title: Giao tiếp hằng ngày theo chủ đề
status: implementing
branch: feat/022-daily-conversation-topics
created: 2026-11-11
updated: 2026-11-11
approved_by: canh
approved_at: 2026-11-11
---

# Daily Conversation Topics (Giao tiếp hằng ngày theo chủ đề)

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

Học viên (HV) học tiếng Trung trong lớp qua bài học, bài tập, bài thi (004 – 006) và tự học từ vựng, chữ Hán, nghe nói,
thi thử (012 – 015), nhưng chưa có chỗ luyện **giao tiếp theo tình huống đời sống**: vào nhà hàng gọi món, nhận phòng
khách sạn, mặc cả ở chợ, đi taxi. Chủ dự án (canh, 2026-11-11) yêu cầu, nguyên văn: «làm thêm session học các câu giao
tiếp thông dựng hằng ngày qua các chủ đề, ví dụ như nhà hàng, hotel ... ví dụ vào nhà hàng sẽ mô phỏng các hoạt động như
gọi món, thanh toán ..., bạn sáng tạo bổ sung thêm kịch bản; từ kịch bản và hoạt động như thực tế hằng ngày giúp học
viên học được giao tiếp theo chủ để daily».

Module 022 định nghĩa **Giao tiếp hằng ngày** trong khu Tự học / Giải trí (chỉ HV, không phụ thuộc lớp). Trên bản đồ
thành phố S26 (019) có thêm **"Phố giao tiếp"**: một con phố với **8 tòa nhà chủ đề** — Nhà hàng, Khách sạn, Siêu thị &
chợ, Trà sữa & cà phê, Đi lại & hỏi đường, Bệnh viện & nhà thuốc, Ngân hàng & bưu điện, Ga tàu & sân bay. Chạm một tòa
nhà thì nhân vật của HV đi tới cửa rồi mở màn hình chủ đề **S29** với **3 tình huống**, mỗi tình huống là một chuỗi
hoạt động thật (ví dụ Nhà hàng: gọi món; gọi thêm và đổi món; thanh toán), cấp **HSK 1 – 3**. Chọn một tình huống mở
màn hình **S30**: một cảnh 2D của nơi chốn với nhân vật chibi của HV (011) và nhân vật kia (phục vụ, lễ tân, tài xế…).
Hội thoại diễn ra **theo lượt**: nhân vật kia nói một câu (chữ Hán, pinyin có dấu thanh, nghĩa tiếng Việt ẩn / hiện
được), HV **chọn câu trả lời đúng trong 3 câu**; chọn sai thì nhận **gợi ý** vì sao chưa đúng rồi chọn lại — không bao
giờ "thua"; hết tình huống là phần **"Tổng kết"** với câu mẫu và từ mới. **Giọng đọc tiếng Trung của chính thiết bị**
đọc từng câu ("Nghe", "Nghe chậm", "Tự động đọc"); thiết bị không có giọng tiếng Trung thì chỉ hiển thị chữ. Nội dung
là **bộ cố định 8 chủ đề × 3 tình huống** do nhóm sản phẩm viết, giống nhau cho mọi workspace, GV không sửa. Tiến độ
(đã hoàn thành, lần ít lỗi nhất) là dữ liệu riêng của HV — Giáo viên (GV) không thấy, không vào xếp hạng (008) hay
dashboard (009); không có thưởng xu.

## 2. Goals & Success Metrics

| Goal | Metric | Target |
|------|--------|--------|
| Được dùng | Tỷ lệ HV đã kích hoạt hoàn thành ≥ 1 tình huống trong 30 ngày sau phát hành | ≥ 25% |
| Học trọn tình huống | Tỷ lệ lần học đã hiển thị câu đầu tiên đi tới câu cuối của kịch bản, 30 ngày đầu | ≥ 70% |
| Học qua nhiều nơi chốn | Trung bình số chủ đề có ≥ 1 tình huống hoàn thành, của mỗi HV đã hoàn thành ít nhất một tình huống, 60 ngày sau phát hành | ≥ 3 |
| Tiến bộ khi học lại | Trung vị số lỗi ở lần hoàn thành thứ hai so với lần đầu của cùng HV và cùng tình huống (HV có ≥ 2 lần hoàn thành), 60 ngày đầu | ≤ 50% |
| Người mới dùng được | Kiểm thử khả dụng 10 HV HSK 1 – 2 trên điện thoại: học trọn "Nhà hàng · Gọi món" không cần giúp, mỗi người ≤ 6 phút | ≥ 8/10 HV |
| Nghe được trên thiết bị thật | Tỷ lệ lần mở S30 trên thiết bị có giọng đọc tiếng Trung Phổ thông, báo cáo hằng tuần 8 tuần đầu | báo cáo 8/8 tuần; dưới 70% trên điện thoại thì người duyệt cân nhắc âm thanh thu sẵn (§9) |
| Nội dung đúng | Số lỗi chữ Hán, pinyin, nghĩa hay cấp HSK còn lại trong 24 tình huống sau lượt sửa cuối trước phát hành | 0 (NFR-4) |
| Riêng tư | Số trường tiến độ của một HV gửi tới thiết bị của HV khác hoặc GV | 0 (NFR-7) |

## 3. Actors & Context

- **Học viên (HV)** — mọi HV đã kích hoạt, không bị khóa của workspace (001), không cần thuộc lớp nào (V14-1, V15). Học
  tiếng Trung HSK 1 – 3, muốn nói được những câu dùng thật khi đi ăn, đi mua sắm, đi lại, ở khách sạn. Dùng điện thoại
  là chính (360–430 px, cầm dọc), cũng dùng máy tính. Đã có bản đồ thành phố S26 và nhân vật đi bộ (019), nhân vật chibi
  (011). Hôm nay chưa có chỗ luyện giao tiếp theo tình huống: phần "Đóng vai" của 014 (S18) còn ở bản nháp, chưa xây.
- **Giáo viên (GV)** — chủ workspace (D1). **Không dùng, không thấy, không sửa** Giao tiếp hằng ngày (như mọi phần Tự
  học, V15): không có màn hình GV, không thấy tiến độ của HV.
- **Hệ thống** — cung cấp bộ nội dung cố định, hiển thị hội thoại theo lượt, đọc câu bằng giọng đọc của thiết bị, ghi
  tiến độ của HV.
- **Nhóm sản phẩm (người viết nội dung)** — viết 24 tình huống theo quy tắc nội dung (§7, REQ-11); một giáo viên tiếng
  Trung đọc soát và chủ dự án duyệt trước khi phát hành (NFR-4).
- **Module 019** — sở hữu S26 (bản đồ, công trình, tên lơ lửng, nhân vật đi bộ, danh sách tương đương, bản 2D, menu
  "Chỉ đường"); 022 thêm Phố giao tiếp, 8 công trình chủ đề và một dòng menu theo REQ-2 (tác động lên câu chữ của 019 ở
  §10). **Module 021** sở hữu dòng menu thứ 6 "Số may mắn". **Module 011** sở hữu nhân vật chibi của HV.

## 4. User Stories

- US-1 (P1): Là HV, tôi muốn vào một tòa nhà chủ đề trên Phố giao tiếp và học một tình huống bằng cách chọn câu trả lời
  đúng theo từng lượt, để luyện những câu sẽ dùng thật hằng ngày.
  - Why this priority: là lõi của yêu cầu; thiếu nó không có module.
  - Independent test: HV Trần Minh Anh mở S26 → chạm tòa nhà "Nhà hàng" (nhãn "0/3") → nhân vật đi tới cửa → S29 "Nhà
    hàng", 餐厅 cāntīng, "Đã hoàn thành 0/3 tình huống", 3 thẻ "Gọi món" (HSK 2), "Gọi thêm và đổi món" (HSK 3), "Thanh
    toán" (HSK 2), đều "Chưa học" → "Bắt đầu" ở "Gọi món" → S30 "Gọi món · Nhà hàng", "Lượt 1/5", bối cảnh, phục vụ nói
    欢迎光临！请问几位？, 3 phương án 两位。 / 两个菜。 / 二位。 (thứ tự ngẫu nhiên) → chọn 两位。 → câu thành bong bóng của HV,
    phục vụ nói câu tiếp, "Lượt 2/5" … → đúng cả 5 lượt → 不客气，菜马上就来。 → "Xem tổng kết".
- US-2 (P1): Là HV, khi chọn sai tôi muốn biết vì sao chưa đúng và được chọn lại, không bị "thua".
  - Why this priority: học từ lỗi là giá trị chính của cách luyện này; không có gợi ý thì HV đoán mò.
  - Independent test: lượt 1 chọn 二位。 → phương án đó "Chưa đúng" và không chọn lại được, khung gợi ý "Chưa đúng" —
    "Trước lượng từ (位, 个, 杯…) số 2 nói là 两, không nói 二." → chọn 两位。 → đi tiếp; tổng kết "Số lỗi lần này: 1".
- US-3 (P1): Là HV, tôi muốn nghe từng câu bằng giọng tiếng Trung, nghe chậm, và bật / tắt pinyin và nghĩa tiếng Việt.
  - Why this priority: giao tiếp là nghe và nói; chữ không thôi chưa đủ.
  - Independent test: điện thoại có giọng đọc tiếng Trung: "Tự động đọc" bật sẵn → câu của phục vụ được đọc khi xuất
    hiện; "Nghe chậm" đọc chậm hơn; tắt "Pinyin" → pinyin biến mất khỏi mọi câu và phương án; bật "Nghĩa" → nghĩa tiếng
    Việt hiện; mở lại S30 trên cùng máy → công tắc giữ lựa chọn; máy không có giọng tiếng Trung → "Thiết bị của bạn chưa
    có giọng đọc tiếng Trung, nên chỉ hiển thị chữ.", không có "Nghe", vẫn học trọn tình huống.
- US-4 (P1): Là HV, hết tình huống tôi muốn xem lại câu mẫu và từ mới để ghi nhớ.
  - Why this priority: biến một lần chơi thành một lần học có thể ôn lại.
  - Independent test: "Xem tổng kết" → "Bạn đã hoàn thành tình huống Gọi món!", "Số lỗi lần này: 1", "Lần tốt nhất: 1
    lỗi", "Câu mẫu" 5 cặp câu, "Từ mới" 10 từ (欢迎光临 … 马上), mỗi mục có "Nghe" → "Tình huống tiếp theo" mở "Gọi thêm và
    đổi món"; "Về chủ đề" → S29: "Gọi món" "Đã hoàn thành", "Lần tốt nhất: 1 lỗi", "Đã hoàn thành 1/3 tình huống".
- US-5 (P1): Là HV, tôi muốn tiến độ của tôi được giữ trên mọi thiết bị và chỉ tôi thấy.
  - Why this priority: quy tắc Tự học (V15) và cô lập workspace (D1); tiến độ cho HV biết nên học gì tiếp.
  - Independent test: tiếp US-4 → S26: tòa nhà "Nhà hàng" có nhãn "1/3"; máy tính của Minh Anh cũng "1/3"; học lại với
    0 lỗi → "Lần tốt nhất: 0 lỗi"; học lại với 3 lỗi → vẫn "0 lỗi"; rời giữa chừng → không đổi; Thu Hà (cùng workspace)
    thấy "0/3"; GV mở S29 bằng đường dẫn → A05; T01, T04, T11, T15, T23 – T28 không có gì về Giao tiếp hằng ngày.
- US-6 (P1): Là HV HSK 1 – 3, tôi muốn có nhiều nơi chốn đời sống với tình huống hợp cấp của tôi.
  - Why this priority: chủ dự án muốn "nhiều chủ đề, sáng tạo thêm kịch bản"; một chủ đề không đủ thói quen học.
  - Independent test: lần lượt mở 8 tòa nhà → mỗi S29 có đúng 3 tình huống với tên, cấp, vai và mục tiêu của §7; mỗi
    chủ đề có ít nhất một tình huống HSK 1 hoặc HSK 2.
- US-7 (P2): Là HV, tôi muốn tìm Phố giao tiếp nhanh bằng "Chỉ đường" hoặc danh sách.
  - Why this priority: tiện; chạm tòa nhà trên bản đồ (US-1) đã đủ để vào.
  - Independent test: S26 → "Chỉ đường" → menu 7 dòng, dòng cuối "Phố giao tiếp" → nhân vật đi tới biển hiệu "Phố giao
    tiếp", không mở gì; danh sách tương đương / bản 2D có 8 mục chủ đề kèm "{x}/3", chọn một mục mở S29 ngay.
- US-8 (P2): Là HV dùng bàn phím hay trình đọc màn hình, tôi muốn học trọn một tình huống mà không cần chuột.
  - Why this priority: không loại HV nào khỏi tính năng.
  - Independent test: chỉ dùng bàn phím + trình đọc màn hình: câu của phục vụ được thông báo kèm tên vai, tiêu điểm vào
    phương án đầu tiên, phím 2 chọn phương án thứ hai, "Chưa đúng" và gợi ý được đọc, chữ Hán được đọc bằng giọng tiếng
    Trung của trình đọc màn hình.

## 5. Functional Requirements

### REQ-1: Access and full-window screens — Quyền truy cập và màn hình toàn cửa sổ (S29, S30)

<!-- Story: US-1, US-5 · Priority: P1 · Screens: S29, S30, S26, A01, A05 -->

- AC-1.1: WHEN HV mở S29 hoặc S30 THE SYSTEM SHALL hiển thị màn hình đó ở chế độ toàn cửa sổ — không có thanh tab, thanh bên, thanh đầu trang của HV hay nút giỏ hàng "Cửa hàng" — với nút "Quay lại" ở góc trên bên trái.
- AC-1.2: THE SYSTEM SHALL cho mọi tài khoản HV đã kích hoạt và không bị khóa dùng S29 và S30 với cùng nội dung và chức năng, không đòi hỏi thuộc lớp nào và không phụ thuộc lớp, giáo trình, trạng thái lớp hay Kho tự học (016) của workspace.
- AC-1.3: IF người chưa đăng nhập mở S29 hoặc S30 (kể cả qua đường dẫn trực tiếp) THEN THE SYSTEM SHALL chuyển đến A01 và, sau khi đăng nhập thành công bằng tài khoản HV, mở lại đúng màn hình đã yêu cầu — S30 bắt đầu một lần học mới từ câu đầu tiên của tình huống.
- AC-1.4: IF tài khoản GV mở S29 hoặc S30 (kể cả qua đường dẫn trực tiếp) THEN THE SYSTEM SHALL hiển thị A05 "Không tìm thấy nội dung bạn yêu cầu." và không hiển thị chủ đề, tình huống, lời thoại hay tiến độ nào.
- AC-1.5: IF HV mở S29 của một chủ đề hoặc S30 của một tình huống không có trong bảng "Chủ đề và tình huống" (§7) THEN THE SYSTEM SHALL hiển thị A05 "Không tìm thấy nội dung bạn yêu cầu."
- AC-1.6: IF không tải được nội dung hoặc tiến độ của S29, hay lời thoại của S30 THEN THE SYSTEM SHALL hiển thị "Không tải được nội dung. Vui lòng thử lại." kèm nút "Thử lại", và không hiển thị trạng thái "Chưa học", thẻ tình huống trống hay lời thoại thay thế cho phần không tải được.

### REQ-2: Phố giao tiếp on the city map — Phố giao tiếp và các công trình chủ đề trên S26

<!-- Story: US-1, US-5, US-7 · Priority: P1 (AC-2.6, AC-2.7: P2) · Screens: S26, S29 -->

- AC-2.1: WHILE S26 (019) đang mở trên thiết bị hiển thị được hình 3D THE SYSTEM SHALL hiển thị "Phố giao tiếp" — 8 công trình chủ đề của bảng "Chủ đề và tình huống" (§7), mỗi chủ đề đúng một tòa nhà, đứng dọc cùng một con phố của thị trấn, bên ngoài công viên trung tâm và lô Khu trò chơi (019 §7), cửa ra vào quay ra con phố đó, cùng một biển hiệu ghi nguyên văn "Phố giao tiếp" ở đầu phố gần công viên trung tâm hơn — ở cùng vị trí cho mọi HV và mọi workspace.
- AC-2.2: THE SYSTEM SHALL hiển thị ngay phía trên mỗi công trình chủ đề tên lơ lửng là tên chủ đề (§7) kèm nhãn "{x}/3" — x là số tình huống của chủ đề đó HV đã hoàn thành (REQ-10), kể cả "0/3" — không chồng lên tên lơ lửng nào khác theo quy tắc của 019 AC-4.6, trong đó các công trình chủ đề đứng sau mọi công trình của 019 và 021 trong thứ tự nâng tên, theo thứ tự của §7.
- AC-2.3: WHEN HV chạm hoặc nhấp một công trình chủ đề trên S26 mà không kéo quá 10 px THE SYSTEM SHALL cho nhân vật của HV đi tới điểm trước cửa của công trình đó và làm nổi bật công trình trong lúc đi theo 019 AC-12.6, rồi — khi nhân vật tới nơi, hoặc ngay khi nhân vật đã đứng tại đó — mở S29 của chủ đề đó ngay, không qua màn hình đang tải hay sảnh chờ.
- AC-2.4: THE SYSTEM SHALL có mỗi chủ đề là một mục của danh sách tương đương (019 AC-11.1) và một thẻ của bản 2D (019 AC-11.3) của S26, đứng sau mọi công trình của 019 và 021 theo thứ tự của §7, gồm tên chủ đề, mô tả ngắn của §7 và nhãn "{x}/3", trong đó chọn mục hay thẻ đó mở S29 của chủ đề ngay mà không cần nhân vật đi tới.
- AC-2.5: WHEN S26 mở do HV quay lại từ S29 (AC-3.6) THE SYSTEM SHALL đặt nhân vật của HV đứng tại điểm trước cửa của công trình chủ đề đó, quay lưng về phía cửa, ở góc nhìn ban đầu của 019 (mức phóng to 50 %, nhân vật ở giữa cửa sổ), hiển thị nhãn "{x}/3" mới nhất của mọi công trình chủ đề và đặt tiêu điểm vào công trình đó — hoặc vào mục của danh sách tương đương hay thẻ của bản 2D khi S29 được mở từ đó.
- AC-2.6: WHEN HV mở menu "Chỉ đường" (019 REQ-14) THE SYSTEM SHALL hiển thị trong menu 7 dòng — 5 điểm đến của 019 theo thứ tự của 019, dòng "Số may mắn" của 021, rồi dòng thứ 7 có biểu tượng 3D của đầu Phố giao tiếp (biển hiệu "Phố giao tiếp" cùng ít nhất 2 công trình chủ đề phía sau) theo đúng quy tắc của 019 AC-14.7, AC-14.8 và tên ngắn "Phố giao tiếp" — và chứa đủ 7 dòng không cần cuộn ở mọi cửa sổ rộng 360 – 1920 px và cao 640 – 1080 px.
- AC-2.7: WHEN HV chọn dòng "Phố giao tiếp" trong menu "Chỉ đường" THE SYSTEM SHALL cho nhân vật đi tới điểm đầu phố — điểm của mặt đi được ngay trước biển hiệu "Phố giao tiếp" — như một điểm đến loại địa điểm của 019 REQ-15, không làm nổi bật công trình nào, và tới nơi thì dừng mà không mở S29 nào.
- AC-2.8: THE SYSTEM SHALL đặt Phố giao tiếp sao cho, ở tốc độ đi của nhân vật theo 019 AC-12.7, quãng đường từ điểm xuất phát giữa quảng trường tới điểm trước cửa của công trình chủ đề xa nhất mất không quá 8 giây.

### REQ-3: Topic screen — Màn hình chủ đề (S29)

<!-- Story: US-1, US-5, US-6 · Priority: P1 · Screens: S29, S30, S26 -->

- AC-3.1: WHEN S29 của một chủ đề mở THE SYSTEM SHALL hiển thị tiêu đề là tên chủ đề (§7), tên tiếng Trung của chủ đề bằng chữ Hán giản thể kèm pinyin có dấu thanh, mô tả ngắn của chủ đề, dòng "Đã hoàn thành {x}/3 tình huống" và đúng 3 thẻ tình huống của chủ đề theo thứ tự của §7.
- AC-3.2: THE SYSTEM SHALL hiển thị trên mỗi thẻ tình huống "Tình huống {k}" (k = 1 – 3), tên tình huống, tên tiếng Trung kèm pinyin, nhãn cấp "HSK {n}", dòng "Vai của bạn: {vai của HV}", mục tiêu của tình huống (§7) và trạng thái "Chưa học" hoặc "Đã hoàn thành" — "Đã hoàn thành" kèm "Lần tốt nhất: {b} lỗi" (REQ-10) — nhận ra được không chỉ dựa vào màu.
- AC-3.3: THE SYSTEM SHALL hiển thị trên mỗi thẻ tình huống nút "Bắt đầu" khi tình huống "Chưa học" hoặc nút "Học lại" khi tình huống "Đã hoàn thành", và cho HV bắt đầu mọi tình huống theo bất kỳ thứ tự nào, không khóa tình huống nào.
- AC-3.4: WHEN HV chọn "Bắt đầu" hoặc "Học lại" trên một thẻ tình huống THE SYSTEM SHALL mở S30 của tình huống đó với một lần học mới từ câu đầu tiên (REQ-5).
- AC-3.5: THE SYSTEM SHALL xếp 3 thẻ tình huống của S29 cạnh nhau trên một hàng, cùng trải hết chiều rộng cửa sổ thay vì gói trong một cột hẹp ở giữa, khi cửa sổ rộng từ 1024 px, và thành một cột theo thứ tự 1 – 3 khi cửa sổ hẹp hơn 1024 px.
- AC-3.6: WHEN HV chọn "Quay lại" trên S29 (kể cả khi S29 được mở qua đường dẫn trực tiếp), hoặc dùng thao tác quay lại của trình duyệt / điện thoại khi S29 được mở từ S26 THE SYSTEM SHALL mở S26 "Giải trí" (019) theo AC-2.5.

### REQ-4: Scene player layout — Bố cục màn hình tình huống (S30)

<!-- Story: US-1 · Priority: P1 · Screens: S30, S10 (011) -->

- AC-4.1: WHEN S30 của một tình huống mở THE SYSTEM SHALL hiển thị ở thanh trên nút "Quay lại", dòng "{tên tình huống} · {tên chủ đề}", tiến độ "Lượt {i}/{n}" — n là số lượt của HV trong tình huống, i là số thứ tự của lượt HV đầu tiên chưa được trả lời đúng, hoặc n khi mọi lượt đã được trả lời đúng — và các công tắc "Pinyin", "Nghĩa" (REQ-7) và "Tự động đọc" (REQ-8).
- AC-4.2: THE SYSTEM SHALL hiển thị trên S30 một cảnh 2D gồm hình minh họa nơi chốn của chủ đề (§7) làm nền, nhân vật chibi của HV (nhân vật đã lưu theo 011 với mọi trang bị đang mặc, hoặc nhân vật mặc định của 011) đứng bên trái kèm nhãn "Bạn · {vai của HV}", và nhân vật kia của tình huống đứng bên phải kèm nhãn "{vai} · {tên vai bằng chữ Hán} {pinyin}" (ví dụ "Phục vụ · 服务员 fúwùyuán").
- AC-4.3: THE SYSTEM SHALL hiển thị bối cảnh của tình huống (§7) ở đầu dòng hội thoại, rồi mỗi câu đã tới trong một bong bóng theo thứ tự kịch bản — câu của nhân vật kia ở bên trái, câu của HV ở bên phải — tự cuộn để câu mới nhất và các phương án đang chờ luôn nhìn thấy được, và cho HV cuộn lên xem lại mọi câu đã qua của lần học đó.
- AC-4.4: THE SYSTEM SHALL đặt cảnh 2D bên trái và dòng hội thoại cùng các phương án bên phải, cùng trải hết chiều rộng cửa sổ, khi cửa sổ rộng từ 1024 px, và đặt cảnh 2D phía trên (cao 25 – 40 % chiều cao cửa sổ), dòng hội thoại ở giữa và các phương án ở cạnh dưới cửa sổ khi cửa sổ hẹp hơn 1024 px.
- AC-4.5: IF không tải được nhân vật đã lưu của HV hoặc hình minh họa nơi chốn THEN THE SYSTEM SHALL vẫn mở tình huống — với nhân vật mặc định của 011, hoặc một nền trơn thay cho hình minh họa — và giữ mọi chức năng của S30.

### REQ-5: Turn-by-turn dialogue — Hội thoại theo lượt

<!-- Story: US-1 · Priority: P1 · Screens: S30 -->

- AC-5.1: WHEN một lần học bắt đầu THE SYSTEM SHALL hiển thị lần lượt các câu của kịch bản tình huống (§7) theo đúng thứ tự, mỗi câu gồm chữ Hán giản thể và — theo các công tắc của REQ-7 — pinyin có dấu thanh và nghĩa tiếng Việt, và dừng ở mỗi lượt của HV cho tới khi HV chọn đúng câu trả lời của lượt đó.
- AC-5.2: WHEN tới một lượt của HV THE SYSTEM SHALL hiển thị lời nhắc tiếng Việt của lượt đó (khi kịch bản có — §7) và đúng 3 phương án trả lời của lượt (1 câu đúng, 2 câu sai), mỗi phương án là một nút gồm chữ Hán và — theo công tắc — pinyin và nghĩa, với thứ tự 3 phương án được xáo ngẫu nhiên ở mỗi lần học.
- AC-5.3: WHEN câu kế tiếp của kịch bản là câu của nhân vật kia THE SYSTEM SHALL hiển thị câu đó 0,8 – 1,5 giây sau khi câu trước xuất hiện — câu đầu tiên của kịch bản thì ngay khi lần học bắt đầu — hoặc, khi "Tự động đọc" đang bật và thiết bị có giọng đọc tiếng Trung Phổ thông, ngay sau khi câu trước được đọc xong.
- AC-5.4: WHEN câu cuối của kịch bản (§7) đã hiển thị THE SYSTEM SHALL hiển thị nút "Xem tổng kết" ở chỗ của các phương án.
- AC-5.5: THE SYSTEM SHALL không kết thúc lần học là "thất bại", không giới hạn thời gian của lượt hay của lần học, và không giới hạn số lần HV chọn trong một lượt ngoài việc phương án đã chọn sai không chọn lại được (AC-6.2).

### REQ-6: Choosing a reply, hints and mistakes — Chọn câu trả lời, gợi ý và lỗi

<!-- Story: US-1, US-2 · Priority: P1 · Screens: S30 -->

- AC-6.1: WHEN HV chọn phương án đúng của một lượt THE SYSTEM SHALL đánh dấu phương án đó "Đúng" bằng một dấu hiệu nhìn thấy được không chỉ dựa vào màu trong 0,5 – 1 giây và bỏ khung gợi ý (nếu có), rồi thêm câu đó vào dòng hội thoại là câu của HV, bỏ các phương án của lượt và tiếp tục kịch bản theo AC-5.3.
- AC-6.2: WHEN HV chọn một phương án sai THE SYSTEM SHALL đánh dấu phương án đó "Chưa đúng" bằng một dấu hiệu nhìn thấy được không chỉ dựa vào màu, không cho chọn lại phương án đó trong lượt này, hiển thị khung gợi ý gồm tiêu đề "Chưa đúng" và gợi ý tiếng Việt riêng của phương án đó (§7), và giữ các phương án còn lại để HV chọn tiếp.
- AC-6.3: WHEN HV chọn phương án sai thứ hai trong cùng một lượt THE SYSTEM SHALL thay nội dung khung gợi ý bằng gợi ý của phương án vừa chọn, để lại đúng một phương án còn chọn được.
- AC-6.4: THE SYSTEM SHALL tính mỗi lần HV chọn một phương án sai là một lỗi của lần học — nhiều nhất 2 lỗi mỗi lượt — và cho HV đi tiếp như nhau dù có bao nhiêu lỗi.
- AC-6.5: WHILE phương án đúng của một lượt đã được chọn THE SYSTEM SHALL bỏ qua mọi lần chạm hay phím tiếp theo vào các phương án của lượt đó, để mỗi lượt có đúng một câu trả lời của HV trong dòng hội thoại và không có lỗi nào được tính thêm.

### REQ-7: Pinyin and meaning — Hiện / ẩn pinyin và nghĩa tiếng Việt

<!-- Story: US-3 · Priority: P1 (AC-7.3: P2) · Screens: S30 -->

- AC-7.1: THE SYSTEM SHALL hiển thị pinyin ngay dưới chữ Hán của mọi câu trong dòng hội thoại và mọi phương án chỉ khi công tắc "Pinyin" bật, và nghĩa tiếng Việt dưới câu hay phương án đó chỉ khi công tắc "Nghĩa" bật, áp dụng ngay khi HV đổi công tắc cho mọi câu đã hiển thị và mọi phương án đang chờ.
- AC-7.2: WHEN HV mở S30 lần đầu trên một thiết bị THE SYSTEM SHALL bật sẵn "Pinyin" và tắt sẵn "Nghĩa", và ở các lần mở S30 sau trên thiết bị đó dùng lựa chọn gần nhất của HV cho mọi tình huống.
- AC-7.3: WHILE công tắc "Nghĩa" tắt THE SYSTEM SHALL hiển thị ở mỗi câu của dòng hội thoại nút "Xem nghĩa" để hiện nghĩa tiếng Việt của riêng câu đó mà không đổi công tắc.

### REQ-8: Listening with the device voice — Nghe bằng giọng đọc của thiết bị

<!-- Story: US-3 · Priority: P1 (AC-8.6: P2) · Screens: S30 -->

- AC-8.1: WHERE thiết bị có giọng đọc tiếng Trung Phổ thông THE SYSTEM SHALL hiển thị ở mỗi câu của dòng hội thoại nút "Nghe" (đọc chữ Hán của câu ở tốc độ bình thường) và nút "Nghe chậm" (đọc ở tốc độ bằng 0,6 lần tốc độ bình thường), dùng giọng đọc tiếng Trung Phổ thông của chính thiết bị — ưu tiên giọng của Trung Quốc đại lục, không bao giờ dùng giọng tiếng Quảng Đông.
- AC-8.2: WHEN HV chọn "Nghe" hoặc "Nghe chậm" khi một câu khác đang được đọc THE SYSTEM SHALL dừng câu đang đọc rồi đọc câu vừa chọn, để mỗi lúc chỉ có một câu được đọc.
- AC-8.3: WHILE công tắc "Tự động đọc" bật và thiết bị có giọng đọc tiếng Trung Phổ thông THE SYSTEM SHALL tự đọc ở tốc độ bình thường mỗi câu mới của nhân vật kia ngay khi câu đó xuất hiện và câu HV vừa chọn đúng ngay khi câu đó được thêm vào dòng hội thoại, với công tắc này bật sẵn ở lần mở S30 đầu tiên trên thiết bị và giữ lựa chọn gần nhất của HV trên thiết bị đó.
- AC-8.4: IF thiết bị không có giọng đọc tiếng Trung Phổ thông THEN THE SYSTEM SHALL không hiển thị "Nghe", "Nghe chậm" và "Tự động đọc", hiển thị trên S30 dòng "Thiết bị của bạn chưa có giọng đọc tiếng Trung, nên chỉ hiển thị chữ." và vẫn cho HV học trọn tình huống bằng chữ.
- AC-8.5: WHEN HV chọn một phương án, chọn "Xem tổng kết" hoặc rời S30 THE SYSTEM SHALL dừng ngay câu đang được đọc (nếu có) và chỉ đọc tiếp theo AC-8.2 hoặc AC-8.3.
- AC-8.6: IF việc đọc một câu thất bại THEN THE SYSTEM SHALL hiển thị cạnh câu đó "Không đọc được câu này. Hãy thử lại." và vẫn cho HV học tiếp.

### REQ-9: End-of-situation review — Tổng kết tình huống

<!-- Story: US-4 · Priority: P1 · Screens: S30, S29 -->

- AC-9.1: WHEN HV chọn "Xem tổng kết" THE SYSTEM SHALL hiển thị trên S30 phần "Tổng kết" gồm dòng "Bạn đã hoàn thành tình huống {tên tình huống}!", dòng "Số lỗi lần này: {k}" và dòng "Lần tốt nhất: {b} lỗi" tính cả lần học này (REQ-10).
- AC-9.2: THE SYSTEM SHALL hiển thị trong "Tổng kết" mục "Câu mẫu" gồm, theo thứ tự kịch bản, câu trả lời đúng của mọi lượt của HV, mỗi câu kèm câu của nhân vật kia đứng ngay trước nó trong kịch bản (nếu có) với tên vai, trong đó mọi câu đều có chữ Hán, pinyin và nghĩa tiếng Việt không phụ thuộc công tắc của REQ-7.
- AC-9.3: THE SYSTEM SHALL hiển thị trong "Tổng kết" mục "Từ mới" gồm 5 – 10 từ của tình huống theo thứ tự của §7, mỗi từ có chữ Hán, pinyin và nghĩa tiếng Việt.
- AC-9.4: WHERE thiết bị có giọng đọc tiếng Trung Phổ thông THE SYSTEM SHALL hiển thị nút "Nghe" ở mỗi câu của "Câu mẫu" và mỗi từ của "Từ mới", đọc theo AC-8.1 và AC-8.2.
- AC-9.5: THE SYSTEM SHALL hiển thị trong "Tổng kết" nút "Học lại" (một lần học mới của cùng tình huống từ câu đầu tiên, thứ tự phương án được xáo lại), nút "Tình huống tiếp theo" (mở S30 của tình huống kế tiếp của chủ đề — chỉ khi đây là tình huống 1 hoặc 2) và nút "Về chủ đề" (mở S29 của chủ đề).

### REQ-10: Progress — Tiến độ của HV

<!-- Story: US-5 · Priority: P1 (AC-10.3: P2) · Screens: S30, S29, S26 -->

- AC-10.1: WHEN câu cuối của kịch bản hiển thị trong một lần học THE SYSTEM SHALL ghi nhận cho HV tình huống đó là "Đã hoàn thành" cùng số lỗi của lần học, đặt "Lần tốt nhất" bằng số lỗi nhỏ nhất của mọi lần hoàn thành tình huống đó, và không bao giờ đưa một tình huống đã hoàn thành về "Chưa học".
- AC-10.2: IF HV rời S30 — bằng "Quay lại", thao tác quay lại, "Rời đi", tải lại, đóng ứng dụng hay đăng xuất — trước khi câu cuối của kịch bản hiển thị THEN THE SYSTEM SHALL không ghi nhận gì về lần học đó, giữ nguyên trạng thái và "Lần tốt nhất" trước đó, và bắt đầu lần mở S30 kế tiếp bằng một lần học mới từ câu đầu tiên.
- AC-10.3: WHEN HV chọn "Quay lại" trên S30 sau khi đã chọn đúng ít nhất một lượt và trước khi câu cuối của kịch bản hiển thị THE SYSTEM SHALL hiển thị hộp "Rời tình huống?" với dòng "Lần học này sẽ không được lưu." và hai nút "Ở lại", "Rời đi", và chỉ mở S29 khi HV chọn "Rời đi".
- AC-10.4: THE SYSTEM SHALL hiển thị cùng một tiến độ của HV — trạng thái và "Lần tốt nhất" của từng tình huống, "Đã hoàn thành {x}/3 tình huống" và nhãn "{x}/3" — trên mọi thiết bị của HV từ lần mở hoặc tải lại kế tiếp của S26, S29 hay S30.
- AC-10.5: IF không lưu được kết quả của một lần hoàn thành THEN THE SYSTEM SHALL vẫn cho xem "Tổng kết", hiển thị "Chưa lưu được kết quả lần này. Đang thử lại…", tự thử lại trong lúc S30 còn mở và bỏ dòng đó ngay khi lưu được.

### REQ-11: Built-in content — Nội dung cố định 8 chủ đề × 3 tình huống

<!-- Story: US-6 · Priority: P1 · Screens: S29, S30, T23–T28 -->

- AC-11.1: THE SYSTEM SHALL cung cấp đúng 8 chủ đề, mỗi chủ đề đúng 3 tình huống, với tên, tên tiếng Trung, mô tả ngắn, cấp HSK, vai, mục tiêu và trình tự hoạt động của bảng "Chủ đề và tình huống" (§7), giống nhau cho mọi workspace và mọi HV.
- AC-11.2: THE SYSTEM SHALL có cho mỗi tình huống một bối cảnh 1 – 2 câu tiếng Việt và một kịch bản 6 – 12 câu, trong đó 3 – 6 lượt của HV, theo đúng trình tự hoạt động của tình huống (§7), mỗi câu và mỗi phương án có chữ Hán giản thể, pinyin có dấu thanh và nghĩa tiếng Việt.
- AC-11.3: THE SYSTEM SHALL có ở mỗi lượt của HV đúng 3 phương án khác nhau — 1 câu đúng và 2 câu sai rõ ràng trong tình huống, mỗi câu sai thuộc một trong các loại sai nghĩa, không lịch sự, không hợp tình huống hoặc sai ngữ pháp thường gặp —, mỗi câu sai có gợi ý tiếng Việt riêng nói vì sao chưa đúng mà không chép nguyên câu đúng, và có lời nhắc tiếng Việt ở mọi lượt của HV không đứng ngay sau một câu của nhân vật kia.
- AC-11.4: THE SYSTEM SHALL chỉ dùng trong câu của nhân vật kia và câu trả lời đúng của một tình huống cấp HSK n những từ thuộc danh mục từ vựng HSK 1 – n của chuẩn HSK 9 cấp hoặc có trong "Từ mới" của tình huống đó, chỉ dùng điểm ngữ pháp thuộc HSK 1 – n, và chỉ dùng trong câu sai những từ thuộc HSK 1 – n hoặc đã có trong tình huống.
- AC-11.5: THE SYSTEM SHALL viết pinyin của mọi câu, phương án và từ theo "Quy tắc pinyin" của §7 — viết liền theo từ, viết hoa chữ cái đầu câu và tên riêng, dấu câu Latinh tương ứng, ghi biến điệu của 一 và 不, không ghi biến điệu thanh 3, thanh nhẹ không dấu.
- AC-11.6: THE SYSTEM SHALL dùng cho tình huống "Gọi món" của chủ đề "Nhà hàng" đúng nguyên văn kịch bản tham chiếu của §7 — cấp, vai, bối cảnh, mọi câu, phương án, gợi ý và từ mới.
- AC-11.7: THE SYSTEM SHALL không cung cấp cho GV hay HV cách thêm, sửa, ẩn, xóa hay sắp xếp lại chủ đề, tình huống, câu, phương án, gợi ý hay từ mới, và không hiển thị nội dung Giao tiếp hằng ngày trên bất kỳ màn hình GV nào, kể cả Kho tự học T23 – T28.

### REQ-12: Privacy, isolation and account changes — Riêng tư, cô lập workspace, khóa và xóa tài khoản

<!-- Story: US-5 · Priority: P1 · Screens: S29, S30, S26, S09, S10, S12, T01, T04, T11, T15, T23–T28, A05 -->

- AC-12.1: THE SYSTEM SHALL chỉ hiển thị tiến độ Giao tiếp hằng ngày của một HV (trạng thái, số lỗi, "Lần tốt nhất", "Đã hoàn thành {x}/3 tình huống", nhãn "{x}/3") cho chính HV đó, và không hiển thị nó trên bất kỳ màn hình GV nào, trên S09, S10, S12, trong thành phố trực tuyến hay "Kênh chung" (020), trong Điểm xếp hạng (008), tiến độ hay dashboard (009).
- AC-12.2: IF một yêu cầu xem hoặc ghi tiến độ chỉ tới HV khác, tới workspace khác hoặc tới tình huống không tồn tại THEN THE SYSTEM SHALL không thực hiện và trả lời giống hệt nhau cho mọi trường hợp đó như A05 "Không tìm thấy nội dung bạn yêu cầu."
- AC-12.3: WHILE tài khoản HV bị khóa theo 001 THE SYSTEM SHALL giữ nguyên tiến độ Giao tiếp hằng ngày của HV, để HV thấy lại đúng tiến độ đó khi tài khoản được mở khóa.
- AC-12.4: WHEN tài khoản HV bị xóa theo 001 THE SYSTEM SHALL làm tiến độ Giao tiếp hằng ngày của HV không còn truy cập được ngay và xóa vĩnh viễn nó trong vòng 24 giờ.
- AC-12.5: THE SYSTEM SHALL không cộng hay trừ xu (017), không thay đổi điểm, xếp hạng hay tiến độ lớp nào khi HV học hay hoàn thành một tình huống.

### REQ-13: Accessibility — Bàn phím, trình đọc màn hình và giảm chuyển động

<!-- Story: US-8 · Priority: P2 · Screens: S29, S30 -->

- AC-13.1: THE SYSTEM SHALL cho dùng toàn bộ S29 và S30 bằng bàn phím: Tab đi qua các nút theo thứ tự hiển thị, Enter hoặc Space chọn nút có tiêu điểm, và trên S30 phím 1, 2, 3 chọn phương án thứ nhất, thứ hai, thứ ba đang hiển thị khi phương án đó còn chọn được.
- AC-13.2: THE SYSTEM SHALL đánh dấu mọi chữ Hán là tiếng Trung giản thể và mọi pinyin là phiên âm tiếng Trung để trình đọc màn hình đọc đúng ngôn ngữ, và cho mỗi phương án tên đọc được gồm "Phương án {k}", chữ Hán, pinyin và nghĩa của phương án (khi đang hiển thị), cùng "Đúng" hoặc "Chưa đúng" khi phương án đã được chọn.
- AC-13.3: THE SYSTEM SHALL thông báo cho trình đọc màn hình mỗi câu mới của nhân vật kia kèm tên vai, kết quả "Đúng" hoặc "Chưa đúng" kèm gợi ý, và việc câu cuối của tình huống đã hiển thị, mà không đọc lại các câu cũ.
- AC-13.4: WHEN tới một lượt của HV, HV chọn một phương án sai hoặc phần "Tổng kết" mở THE SYSTEM SHALL đặt tiêu điểm bàn phím vào phương án đầu tiên còn chọn được của lượt, hoặc vào tiêu đề "Tổng kết" khi "Tổng kết" mở.
- AC-13.5: WHEN hộp "Rời tình huống?" mở THE SYSTEM SHALL đặt tiêu điểm vào tiêu đề hộp, giữ tiêu điểm trong hộp cho tới khi hộp đóng, cho phím Esc làm như nút "Ở lại", và khi hộp đóng bằng "Ở lại" hay Esc đưa tiêu điểm về nút "Quay lại".
- AC-13.6: WHILE thiết bị yêu cầu giảm chuyển động THE SYSTEM SHALL hiển thị S29 và S30 không có hoạt ảnh (bong bóng xuất hiện, nhân vật, dấu "Đúng" / "Chưa đúng", cuộn có hiệu ứng trượt), với mọi chức năng vẫn dùng được.

## 6. Non-Functional Requirements

- NFR-1: Performance: S29 hiển thị đầy đủ (tên, mô tả, 3 thẻ tình huống kèm tiến độ) p95 ≤ 2 giây trên mạng 4G (≥ 10 Mbps) ở chiều rộng 360 px và bắt đầu hiển thị p95 ≤ 1 giây sau khi nhân vật tới cửa công trình chủ đề hoặc sau khi chọn mục / thẻ của chủ đề; câu đầu tiên của S30 hiển thị p95 ≤ 2 giây sau khi chọn "Bắt đầu", "Học lại" hoặc "Tình huống tiếp theo" trên 4G; lần mở S29 và S30 đầu tiên tải thêm ≤ 600 KB dữ liệu sau nén ngoài phần S26 đã tải, trong đó hình minh họa của mỗi nơi chốn ≤ 150 KB.
- NFR-2: Performance: dấu "Đúng" / "Chưa đúng" và khung gợi ý hiển thị p95 ≤ 100 ms sau khi chạm hoặc nhấn phím chọn phương án; đổi công tắc "Pinyin" / "Nghĩa" áp dụng cho mọi câu p95 ≤ 100 ms; trên thiết bị tham chiếu (iPhone với Safari iOS 17 trở lên và điện thoại Android tầm trung 4 GB RAM với Chrome bản hiện hành, cả hai có giọng đọc tiếng Trung Phổ thông) giọng đọc bắt đầu p95 ≤ 500 ms sau khi chọn "Nghe" hay "Nghe chậm", và "Nghe chậm" một câu kéo dài ≥ 1,4 lần "Nghe" của cùng câu đó.
- NFR-3: Reliability: khi câu đầu tiên của S30 đã hiển thị, 100% lần học trong kiểm thử 100 lần mất kết nối ở một lượt ngẫu nhiên vẫn đi được tới "Tổng kết"; khi kết nối trở lại trong lúc S30 còn mở, kết quả được lưu ≤ 10 giây sau đó; trong 100 lần lưu có gửi lại yêu cầu, 0 lần hoàn thành bị mất hay làm sai "Lần tốt nhất"; với 100 chuỗi lần học có số lỗi ngẫu nhiên, kể cả hai thiết bị của một HV hoàn thành gần như cùng lúc, "Lần tốt nhất" luôn bằng số lỗi nhỏ nhất đã lưu và 0 tình huống đã hoàn thành trở về "Chưa học".
- NFR-4: Content quality: 100% trong 24 tình huống đạt mọi quy tắc nội dung khi kiểm tra tự động — bối cảnh có, 6 – 12 câu, 3 – 6 lượt của HV, mỗi lượt đúng 3 phương án khác nhau với đúng 1 câu đúng, mỗi câu sai có gợi ý, lời nhắc có ở mọi lượt không đứng ngay sau câu của nhân vật kia, mỗi câu và phương án có đủ chữ Hán / pinyin / nghĩa, 5 – 10 từ mới, pinyin chỉ dùng chữ Latinh và dấu thanh hợp lệ, số âm tiết pinyin khớp số chữ Hán (trừ 儿 hóa), mọi từ ngoài danh mục HSK 1 – n có trong "Từ mới" (AC-11.4); 100% tình huống được một giáo viên tiếng Trung đọc soát (chữ Hán, pinyin, nghĩa, độ tự nhiên, cấp HSK, câu sai rõ ràng) và được chủ dự án duyệt trước khi phát hành, với 0 lỗi còn lại sau lượt sửa cuối.
- NFR-5: Accessibility: S29 và S30 (kể cả "Tổng kết" và hộp "Rời tình huống?") đạt WCAG 2.1 AA (tương phản chữ ≥ 4,5:1; các tiêu chí 1.3.1, 1.4.1, 1.4.3, 1.4.11, 2.1.1, 2.4.3, 2.4.7, 3.1.2, 4.1.2, 4.1.3); 100% chữ Hán và pinyin được đánh dấu ngôn ngữ theo AC-13.2; trạng thái "Đúng", "Chưa đúng", "Chưa học", "Đã hoàn thành" nhận ra được không cần màu trong 100% trường hợp; 100% chức năng dùng được bằng bàn phím với tiêu điểm nhìn thấy được; quy tắc tiêu điểm của AC-13.4 và AC-13.5 đúng trong 100% lần thử.
- NFR-6: Usability: S29 và S30 dùng được ở chiều rộng 360–430 px cầm dọc và từ 1024 px bằng chuột và bàn phím, không có cuộn ngang ở 360–1920 px; mọi nút và phương án có vùng chạm ≥ 44×44 px; chữ Hán trong dòng hội thoại và phương án cao ≥ 20 px, pinyin và nghĩa ≥ 13 px; 0 chữ bị cắt hay chồng lên nhau ở 360×640 – 430×932 và 1024×768 – 1920×1080; ở 360×640 với "Pinyin" bật và "Nghĩa" tắt, câu mới nhất của nhân vật kia và cả 3 phương án nhìn thấy cùng lúc không cần cuộn ở 100% lượt của 24 tình huống; từ 1024 px cảnh 2D rộng 35 – 50% và cảnh cùng phần hội thoại rộng ≥ 90% chiều rộng cửa sổ.
- NFR-7: Privacy: 0 trường tiến độ Giao tiếp hằng ngày của một HV được gửi tới thiết bị của HV khác hoặc của GV, kiểm chứng bằng kiểm thử tự động bao phủ 100% màn hình S09, S10, S12, S26, S29, S30, T01, T04, T11, T15, T23 – T28 với ít nhất 2 HV có tiến độ ở ít nhất 2 workspace; 100% lần GV mở S29 / S30 trong kiểm thử nhận A05; 0 dữ liệu cá nhân (họ tên, email, mã HV) có trong văn bản gửi cho giọng đọc của thiết bị.
- NFR-8: Compatibility: 100% chức năng của S29 và S30 hoạt động trên Safari iOS 16.4 trở lên, Chrome Android 10 trở lên và 2 phiên bản chính mới nhất của Chrome, Edge, Firefox, Safari trên máy tính — "Nghe", "Nghe chậm", "Tự động đọc" trên mọi thiết bị trong số đó có giọng đọc tiếng Trung Phổ thông, AC-8.4 trên thiết bị không có —, kiểm chứng trên ≥ 2 iPhone và ≥ 2 điện thoại Android thật trước mỗi bản phát hành.
- NFR-9: Usability: với 8 công trình chủ đề và biển hiệu "Phố giao tiếp" trên S26, các ngưỡng của 019 vẫn đạt — 0 px chồng lấn giữa các tên lơ lửng (kể cả nhãn "{x}/3") ở mọi góc nhìn và vùng chạm ≥ 44×44 px (019 NFR-4), tốc độ khung hình trên thiết bị tham chiếu (019 NFR-2), menu "Chỉ đường" 7 dòng, mỗi dòng cao ≥ 44 px, không cần cuộn ở mọi cửa sổ rộng 360 – 1920 px và cao 640 – 1080 px và cao ≤ 70% chiều cao cửa sổ ở 360×640 – 430×932 (019 NFR-10) —, và lần mở S26 đầu tiên tải thêm ≤ 300 KB dữ liệu sau nén so với khi không có 022.
- NFR-10: Observability: 100% lần bắt đầu tình huống, lần hoàn thành (tình huống, số lỗi, thời lượng), lần rời trước khi xong (lượt đã tới), thiết bị không có giọng đọc tiếng Trung Phổ thông (họ hệ điều hành / trình duyệt), lỗi đọc câu và lỗi lưu kết quả (kèm số lần thử lại) được ghi nhật ký có cấu trúc gồm thời điểm, mã HV, mã workspace, mã tình huống, loại thao tác và kết quả, không chứa họ tên, email hay lời thoại, truy vết được trong ≥ 90 ngày.

## 7. Key Entities

- **Chủ đề giao tiếp** — một nơi chốn đời sống (8 chủ đề, bảng dưới): số thứ tự, tên (tên lơ lửng trên S26, tiêu đề
  S29), tên tiếng Trung + pinyin, mô tả ngắn, hình minh họa nơi chốn (nền của S30), một **công trình chủ đề** trên Phố
  giao tiếp với **điểm trước cửa** (như mọi công trình của 019), đúng 3 tình huống. Cố định, giống nhau cho mọi HV và
  workspace (AC-11.1, AC-11.7).
- **Tình huống giao tiếp** — một chuỗi hoạt động thật ở nơi chốn đó: chủ đề, thứ tự 1 – 3, tên + tên tiếng Trung, cấp
  HSK 1 – 3, **vai của HV** và **nhân vật kia** (tên vai tiếng Việt + chữ Hán + pinyin), **mục tiêu** (hiển thị trên
  S29), **bối cảnh** (1 – 2 câu tiếng Việt, đầu S30), **trình tự hoạt động** (bảng dưới), **kịch bản**, **từ mới**.
- **Kịch bản** — 6 – 12 **câu** theo thứ tự; mỗi câu: người nói (nhân vật kia hoặc HV), chữ Hán giản thể, pinyin, nghĩa
  tiếng Việt. Mỗi câu của HV là một **lượt** (3 – 6 lượt mỗi tình huống) gồm đúng 3 **phương án** (1 đúng là câu của kịch
  bản; 2 sai, mỗi câu sai có chữ Hán, pinyin, nghĩa, loại sai và **gợi ý** tiếng Việt riêng) và **lời nhắc** tiếng Việt
  khi lượt không đứng ngay sau câu của nhân vật kia (AC-11.2, AC-11.3).
- **Từ mới** — 5 – 10 từ của tình huống: chữ Hán, pinyin, nghĩa tiếng Việt; gồm mọi từ của câu nhân vật kia và câu
  đúng nằm ngoài danh mục HSK 1 – n (AC-11.4).
- **Lần học** — một lần HV đi qua một tình huống trên S30: thứ tự phương án đã xáo của mỗi lượt, các phương án đã chọn,
  số **lỗi** (mỗi lần chọn sai = 1 lỗi, ≤ 2 mỗi lượt). Chỉ tồn tại trong lúc S30 mở; được ghi nhận khi câu cuối hiển thị
  (AC-10.1), không được ghi nhận gì nếu HV rời trước (AC-10.2); không lưu dở để học tiếp.
- **Tiến độ tình huống** — với mỗi HV và mỗi tình huống: "Chưa học" / "Đã hoàn thành", **Lần tốt nhất** = số lỗi nhỏ nhất
  của mọi lần hoàn thành. "{x}/3" của một chủ đề = số tình huống "Đã hoàn thành" của chủ đề. Riêng của HV, chung cho mọi
  thiết bị (AC-10.4, REQ-12).
- **Cài đặt trên thiết bị** — "Pinyin" (bật sẵn), "Nghĩa" (tắt sẵn), "Tự động đọc" (bật sẵn): lưu trên từng thiết bị,
  không theo tài khoản (AC-7.2, AC-8.3).
- **Giọng đọc tiếng Trung Phổ thông của thiết bị** — một giọng đọc có sẵn trên thiết bị / trình duyệt của HV mà ngôn ngữ
  là tiếng Trung Phổ thông (Trung Quốc đại lục được ưu tiên; Đài Loan, Singapore được dùng khi không có); giọng tiếng
  Quảng Đông (Hồng Kông) không tính (AC-8.1, AC-8.4). Văn bản gửi cho giọng đọc chỉ là chữ Hán của câu / từ.

**Bảng "Chủ đề và tình huống" (nguyên văn — AC-2.1, AC-2.4, AC-3.1, AC-3.2, AC-11.1).** Tên, tên tiếng Trung, mô tả
ngắn, tên tình huống, cấp, vai, mục tiêu là câu chữ hiển thị; trình tự hoạt động là tiêu chí cho người viết kịch bản và
người đọc soát (AC-11.2); cột "Hình" chỉ để định hướng thiết kế.

| # | Chủ đề (tên lơ lửng, tiêu đề S29) | Tên tiếng Trung | Mô tả ngắn | Hình minh họa nơi chốn (S30) | Công trình trên S26 (gợi ý) |
|---|------------------------------------|-----------------|------------|------------------------------|-----------------------------|
| 1 | Nhà hàng | 餐厅 cāntīng | Gọi món, gọi thêm, đổi món và thanh toán ở nhà hàng. | Phòng ăn có bàn gỗ, quầy, đèn lồng | Nhà hàng mái ngói đỏ, đèn lồng, biển 餐厅 |
| 2 | Khách sạn | 酒店 jiǔdiàn | Nhận phòng, báo phòng có vấn đề và trả phòng. | Sảnh có quầy lễ tân | Tòa 4 tầng, mái hiên trước cửa, biển 酒店 |
| 3 | Siêu thị & chợ | 超市和市场 chāoshì hé shìchǎng | Tìm hàng, hỏi giá, mặc cả và thanh toán. | Kệ hàng siêu thị và sạp hoa quả | Siêu thị mặt kính, sạp hoa quả trước cửa |
| 4 | Trà sữa & cà phê | 奶茶店和咖啡馆 nǎichádiàn hé kāfēiguǎn | Gọi đồ uống theo ý mình: cỡ, đường, đá, mang đi. | Quầy gọi đồ uống có bảng thực đơn | Quán nhỏ có cốc trà sữa lớn trên mái |
| 5 | Đi lại & hỏi đường | 出行和问路 chūxíng hé wèn lù | Hỏi đường, đi taxi và đi tàu điện ngầm. | Góc phố có taxi và lối xuống tàu điện ngầm | Trạm có mái che, taxi đỗ, biển tàu điện ngầm |
| 6 | Bệnh viện & nhà thuốc | 医院和药店 yīyuàn hé yàodiàn | Đặt lịch khám, tả triệu chứng và mua thuốc. | Phòng khám và quầy thuốc | Tòa trắng có chữ thập xanh |
| 7 | Ngân hàng & bưu điện | 银行和邮局 yínháng hé yóujú | Đổi tiền, làm thẻ ngân hàng và gửi bưu kiện. | Quầy giao dịch có vách kính | Tòa có cột trước cửa, hòm thư xanh |
| 8 | Ga tàu & sân bay | 火车站和机场 huǒchēzhàn hé jīchǎng | Mua vé tàu, làm thủ tục bay và hỏi khi bị trễ. | Sảnh ga có bảng giờ tàu | Nhà ga mái vòm có đồng hồ lớn |

| Tình huống | Tên · tên tiếng Trung | Cấp | Vai của bạn · nhân vật kia | Mục tiêu (S29) | Trình tự hoạt động |
|------------|------------------------|-----|----------------------------|----------------|--------------------|
| 1.1 | Gọi món · 点菜 diǎn cài | HSK 2 | Khách · Phục vụ 服务员 fúwùyuán | Báo số người, gọi món ăn và đồ uống, xác nhận lại món. | Kịch bản tham chiếu (nguyên văn, dưới) |
| 1.2 | Gọi thêm và đổi món · 加菜和换菜 jiā cài hé huàn cài | HSK 3 | Khách · Phục vụ 服务员 fúwùyuán | Gọi phục vụ, đổi món quá cay, gọi thêm cơm và xin thêm đũa. | 1) gọi phục vụ tới bàn; 2) nói món vừa mang ra quá cay, hỏi đổi được không; 3) chọn món không cay phục vụ gợi ý; 4) gọi thêm một bát cơm; 5) xin thêm một đôi đũa; 6) phục vụ xác nhận, HV cảm ơn |
| 1.3 | Thanh toán · 买单 mǎidān | HSK 2 | Khách · Phục vụ 服务员 fúwùyuán | Gọi tính tiền, trả bằng điện thoại và xin gói đồ ăn mang về. | 1) gọi phục vụ tính tiền; 2) phục vụ báo tổng tiền → hỏi trả bằng điện thoại được không; 3) quét mã, báo đã trả; 4) xin gói đồ ăn còn thừa mang về; 5) chào ra về |
| 2.1 | Nhận phòng · 入住 rùzhù | HSK 2 | Khách · Lễ tân 前台 qiántái | Báo đã đặt phòng, đưa hộ chiếu, hỏi tầng và giờ ăn sáng. | 1) lễ tân chào → nói đã đặt phòng và nói tên; 2) lễ tân xin hộ chiếu → đưa hộ chiếu; 3) lễ tân báo số phòng → hỏi phòng ở tầng mấy, thang máy ở đâu; 4) hỏi giờ và chỗ ăn sáng; 5) nhận thẻ phòng, cảm ơn |
| 2.2 | Báo phòng có vấn đề · 房间有问题 fángjiān yǒu wèntí | HSK 3 | Khách · Lễ tân 前台 qiántái | Báo điều hòa hỏng, xin thêm khăn tắm, hỏi mật khẩu Wi-Fi. | 1) gọi điện xuống lễ tân, nói số phòng; 2) báo điều hòa không chạy; 3) lễ tân hẹn 10 phút có người lên sửa → đồng ý; 4) xin thêm hai khăn tắm; 5) hỏi mật khẩu Wi-Fi; 6) cảm ơn |
| 2.3 | Trả phòng · 退房 tuìfáng | HSK 3 | Khách · Lễ tân 前台 qiántái | Trả phòng, thanh toán, gửi hành lý và nhờ gọi taxi. | 1) báo muốn trả phòng, nói số phòng; 2) lễ tân hỏi có dùng đồ uống trong phòng không → trả lời; 3) thanh toán, nhận hóa đơn; 4) nhờ giữ hành lý tới 3 giờ chiều; 5) nhờ gọi taxi ra sân bay; 6) cảm ơn, chào |
| 3.1 | Tìm hàng trong siêu thị · 在超市找东西 zài chāoshì zhǎo dōngxi | HSK 1 | Khách hàng · Nhân viên siêu thị 店员 diànyuán | Hỏi chỗ bán sữa, hoa quả và hỏi giá. | 1) hỏi nhân viên sữa ở đâu; 2) nhân viên chỉ chỗ → hỏi hoa quả ở đâu; 3) hỏi táo bao nhiêu tiền; 4) cảm ơn |
| 3.2 | Hỏi giá và mặc cả · 问价和讲价 wèn jià hé jiǎngjià | HSK 2 | Khách hàng · Người bán hàng 老板 lǎobǎn | Hỏi giá theo cân, mặc cả và mua đúng số lượng. | 1) hỏi giá táo một cân (斤); 2) người bán báo giá → nói đắt quá, đề nghị rẻ hơn; 3) người bán bớt nếu mua nhiều → mua hai cân; 4) trả tiền, nhận tiền thối, kiểm tra, cảm ơn |
| 3.3 | Thanh toán ở quầy · 在收银台付钱 zài shōuyíntái fù qián | HSK 2 | Khách hàng · Thu ngân 收银员 shōuyínyuán | Trả lời về thẻ thành viên, túi và trả tiền bằng điện thoại. | 1) thu ngân hỏi có thẻ thành viên không → trả lời không có; 2) hỏi có cần túi không → xin một túi; 3) báo tổng tiền → hỏi trả bằng điện thoại được không; 4) quét mã, nhận hóa đơn, cảm ơn |
| 4.1 | Gọi trà sữa · 点奶茶 diǎn nǎichá | HSK 2 | Khách · Nhân viên quán 店员 diànyuán | Chọn cỡ, độ ngọt, đá, thêm trân châu và mang đi. | 1) nhân viên hỏi uống gì → gọi một cốc trà sữa; 2) chọn cỡ lớn; 3) chọn nửa đường; 4) chọn ít đá; 5) thêm trân châu; 6) chọn mang đi, trả tiền |
| 4.2 | Gọi cà phê · 点咖啡 diǎn kāfēi | HSK 1 | Khách · Nhân viên quán 店员 diànyuán | Gọi cà phê nóng hoặc đá, hỏi giá và trả tiền. | 1) gọi một cốc cà phê; 2) nhân viên hỏi nóng hay đá → chọn; 3) hỏi bao nhiêu tiền; 4) trả tiền, cảm ơn |
| 4.3 | Đồ uống bị làm nhầm · 饮料做错了 yǐnliào zuòcuò le | HSK 3 | Khách · Nhân viên quán 店员 diànyuán | Lịch sự báo đồ uống bị làm nhầm và nhờ làm lại. | 1) lịch sự gọi nhân viên, nói đồ uống không đúng; 2) giải thích đã gọi ít đường nhưng rất ngọt; 3) nhân viên xin lỗi, xem hóa đơn, đề nghị làm lại → đồng ý; 4) hỏi phải đợi bao lâu; 5) nhận đồ uống mới, cảm ơn |
| 5.1 | Hỏi đường · 问路 wèn lù | HSK 1 | Người hỏi đường · Người qua đường 路人 lùrén | Hỏi ga tàu điện ngầm ở đâu, hiểu chỉ đường và hỏi có xa không. | 1) chào và hỏi ga tàu điện ngầm ở đâu; 2) người qua đường chỉ đi thẳng rồi rẽ trái → nhắc lại để xác nhận; 3) hỏi có xa không; 4) cảm ơn |
| 5.2 | Đi taxi · 打车 dǎchē | HSK 2 | Hành khách · Tài xế 司机 sījī | Nói nơi muốn đến, nhờ dừng ở cổng và trả tiền. | 1) tài xế hỏi đi đâu → nói nơi đến; 2) tài xế hỏi có vội không → trả lời; 3) nhờ dừng ở cổng phía trước; 4) hỏi bao nhiêu tiền, trả tiền, cảm ơn |
| 5.3 | Đi tàu điện ngầm · 坐地铁 zuò dìtiě | HSK 2 | Hành khách · Nhân viên ga 工作人员 gōngzuò rényuán | Hỏi đi tuyến nào, đổi tuyến ở đâu, mua vé và đi mấy ga. | 1) hỏi tới một ga thì đi tuyến số mấy; 2) hỏi đổi tuyến ở ga nào; 3) hỏi mua vé ở đâu; 4) hỏi phải đi mấy ga; 5) cảm ơn |
| 6.1 | Đặt lịch khám · 预约看病 yùyuē kàn bìng | HSK 2 | Người gọi điện · Nhân viên bệnh viện 工作人员 gōngzuò rényuán | Gọi điện đặt lịch khám, chọn ngày giờ, đọc tên và số điện thoại. | 1) gọi điện, nói muốn đặt lịch khám; 2) nhân viên hỏi khám gì → nói bị đau họng; 3) chọn ngày, giờ; 4) nói tên và số điện thoại; 5) nhân viên nhắc lại lịch → xác nhận, cảm ơn |
| 6.2 | Khám bệnh · 看医生 kàn yīshēng | HSK 3 | Bệnh nhân · Bác sĩ 医生 yīshēng | Tả triệu chứng, nói bị từ khi nào và hỏi cách uống thuốc. | 1) bác sĩ hỏi không khỏe ở đâu → nói đau đầu, sốt; 2) bác sĩ hỏi từ khi nào → từ hôm qua; 3) bác sĩ hỏi có ho không → trả lời; 4) bác sĩ dặn nghỉ ngơi, uống nhiều nước, uống thuốc → hỏi uống thuốc thế nào; 5) cảm ơn bác sĩ |
| 6.3 | Mua thuốc · 买药 mǎi yào | HSK 2 | Khách hàng · Dược sĩ 药师 yàoshī | Tả triệu chứng cảm, ho, hỏi một ngày uống mấy lần. | 1) nói bị cảm, ho; 2) dược sĩ hỏi có sốt không → trả lời; 3) dược sĩ đưa thuốc → hỏi một ngày uống mấy lần; 4) hỏi bao nhiêu tiền, trả tiền |
| 7.1 | Đổi tiền · 换钱 huàn qián | HSK 2 | Khách hàng · Nhân viên ngân hàng 工作人员 gōngzuò rényuán | Đổi tiền sang nhân dân tệ, hỏi tỷ giá và đếm lại tiền. | 1) nói muốn đổi đô la Mỹ sang nhân dân tệ; 2) hỏi tỷ giá hôm nay; 3) nhân viên xin hộ chiếu → đưa hộ chiếu, nói số tiền; 4) nhận tiền, đếm lại, cảm ơn |
| 7.2 | Làm thẻ ngân hàng · 办银行卡 bàn yínhángkǎ | HSK 3 | Khách hàng · Nhân viên ngân hàng 工作人员 gōngzuò rényuán | Làm thẻ ngân hàng, đưa giấy tờ, đọc số điện thoại. | 1) nói muốn làm một thẻ ngân hàng; 2) nhân viên hỏi giấy tờ → đưa hộ chiếu; 3) đọc số điện thoại; 4) nhân viên mời đặt mật khẩu → báo đã đặt xong; 5) hỏi khi nào dùng được thẻ, cảm ơn |
| 7.3 | Gửi bưu kiện · 寄包裹 jì bāoguǒ | HSK 2 | Khách hàng · Nhân viên bưu điện 工作人员 gōngzuò rényuán | Gửi đồ về Việt Nam, nói đồ trong hộp, chọn gửi nhanh. | 1) nói muốn gửi đồ về Việt Nam; 2) nhân viên hỏi trong hộp có gì → quần áo và sách; 3) nhân viên cân, báo giá gửi nhanh / gửi thường → chọn gửi nhanh; 4) hỏi mấy ngày tới; 5) viết địa chỉ, trả tiền, cảm ơn |
| 8.1 | Mua vé tàu · 买火车票 mǎi huǒchēpiào | HSK 2 | Hành khách · Nhân viên bán vé 售票员 shòupiàoyuán | Mua vé tàu đi Thượng Hải ngày mai, chọn giờ và chỗ ngồi. | 1) nói muốn mua vé đi Thượng Hải ngày mai; 2) nhân viên hỏi đi buổi sáng hay chiều → chọn chuyến; 3) chọn ghế hạng hai; 4) đưa hộ chiếu; 5) trả tiền, hỏi mấy giờ tàu chạy |
| 8.2 | Làm thủ tục bay · 办登机手续 bàn dēngjī shǒuxù | HSK 3 | Hành khách · Nhân viên sân bay 工作人员 gōngzuò rényuán | Đưa hộ chiếu, chọn ghế cạnh cửa sổ, gửi hành lý, hỏi cửa lên máy bay. | 1) đưa hộ chiếu và vé; 2) nhân viên hỏi ngồi cạnh cửa sổ hay lối đi → chọn cửa sổ; 3) nhân viên hỏi có hành lý ký gửi không → đặt vali lên cân; 4) hỏi cửa lên máy bay số mấy, mấy giờ lên máy bay; 5) cảm ơn |
| 8.3 | Tàu bị trễ · 火车晚点了 huǒchē wǎndiǎn le | HSK 3 | Hành khách · Nhân viên ga 工作人员 gōngzuò rényuán | Hỏi vì sao tàu chưa tới, giờ đi mới và chỗ ngồi chờ. | 1) hỏi nhân viên vì sao tàu chưa tới; 2) nhân viên báo tàu trễ một tiếng → hỏi giờ đi mới; 3) hỏi chỗ ngồi chờ, chỗ mua đồ ăn; 4) hỏi có cần đổi vé không; 5) cảm ơn |

Phân bố cấp: HSK 1 — 3 tình huống (3.1, 4.2, 5.1); HSK 2 — 13; HSK 3 — 8; mỗi chủ đề có ít nhất một tình huống HSK 1
hoặc HSK 2. Kịch bản đầy đủ của 23 tình huống ngoài 1.1 (bối cảnh, câu, phương án, gợi ý, lời nhắc, từ mới) **được
viết trong lúc xây module** theo đúng các quy tắc của REQ-11 và mục này, rồi **chủ dự án duyệt** cùng lượt đọc soát của
giáo viên tiếng Trung (NFR-4); mục tiêu, cấp, vai và trình tự hoạt động ở bảng trên là ràng buộc cho người viết.

**Kịch bản tham chiếu "Nhà hàng · Gọi món" (nguyên văn — AC-11.6).** Cấp HSK 2. Vai của bạn: "Khách". Nhân vật kia:
"Phục vụ · 服务员 fúwùyuán". Bối cảnh: "Bạn và một người bạn vào một nhà hàng mì vào buổi trưa. Phục vụ ra đón ở cửa."
11 câu, 5 lượt của HV, không lượt nào cần lời nhắc.

| Câu | Người nói | Chữ Hán | Pinyin | Nghĩa tiếng Việt |
|-----|-----------|---------|--------|------------------|
| 1 | Phục vụ | 欢迎光临！请问几位？ | Huānyíng guānglín! Qǐngwèn jǐ wèi? | Chào mừng quý khách! Xin hỏi đi mấy người ạ? |
| 2 | Bạn (lượt 1) | 两位。 | Liǎng wèi. | Hai người. |
| 3 | Phục vụ | 这边请。这是菜单，您想吃点儿什么？ | Zhèbiān qǐng. Zhè shì càidān, nín xiǎng chī diǎnr shénme? | Mời đi lối này. Đây là thực đơn, anh/chị muốn ăn gì ạ? |
| 4 | Bạn (lượt 2) | 我要一碗牛肉面。 | Wǒ yào yì wǎn niúròumiàn. | Cho tôi một bát mì bò. |
| 5 | Phục vụ | 好的。还要别的吗？ | Hǎo de. Hái yào biéde ma? | Vâng. Anh/chị gọi thêm gì nữa không ạ? |
| 6 | Bạn (lượt 3) | 再要一盘饺子。 | Zài yào yì pán jiǎozi. | Gọi thêm một đĩa sủi cảo. |
| 7 | Phục vụ | 喝点儿什么？我们有茶和果汁。 | Hē diǎnr shénme? Wǒmen yǒu chá hé guǒzhī. | Anh/chị uống gì ạ? Quán có trà và nước ép. |
| 8 | Bạn (lượt 4) | 一杯果汁，谢谢。 | Yì bēi guǒzhī, xièxie. | Một cốc nước ép, cảm ơn. |
| 9 | Phục vụ | 好的，一碗牛肉面、一盘饺子、一杯果汁。请等一下。 | Hǎo de, yì wǎn niúròumiàn, yì pán jiǎozi, yì bēi guǒzhī. Qǐng děng yíxià. | Vâng, một bát mì bò, một đĩa sủi cảo, một cốc nước ép. Xin chờ một chút. |
| 10 | Bạn (lượt 5) | 对，谢谢！ | Duì, xièxie! | Đúng rồi, cảm ơn! |
| 11 | Phục vụ | 不客气，菜马上就来。 | Bú kèqi, cài mǎshàng jiù lái. | Không có gì, món ăn có ngay ạ. |

Câu sai của từng lượt (câu đúng là câu của HV ở bảng trên):

| Lượt | Chữ Hán | Pinyin | Nghĩa tiếng Việt | Loại sai | Gợi ý (nguyên văn) |
|------|---------|--------|------------------|----------|--------------------|
| 1 | 两个菜。 | Liǎng gè cài. | Hai món. | Sai nghĩa | Phục vụ hỏi 几位 — có mấy người, không hỏi gọi mấy món. Hãy trả lời số người. |
| 1 | 二位。 | Èr wèi. | Hai người. | Sai ngữ pháp | Trước lượng từ (位, 个, 杯…) số 2 nói là 两, không nói 二. |
| 2 | 我要一杯牛肉面。 | Wǒ yào yì bēi niúròumiàn. | Cho tôi một cốc mì bò. | Sai ngữ pháp | 杯 là lượng từ cho đồ uống đựng trong cốc. Mì đựng trong bát nên dùng lượng từ khác. |
| 2 | 我不吃饭。 | Wǒ bù chī fàn. | Tôi không ăn cơm. | Không hợp tình huống | Bạn vào nhà hàng để ăn và phục vụ đang hỏi bạn muốn ăn gì. Hãy gọi một món. |
| 3 | 是，我要。 | Shì, wǒ yào. | Vâng, tôi muốn. | Sai nghĩa | Câu này chưa nói bạn muốn gọi thêm món gì nên phục vụ không biết mang gì ra. Hãy nói tên món. |
| 3 | 再见！ | Zàijiàn! | Tạm biệt! | Không hợp tình huống | Bạn mới gọi món, chưa ăn và chưa thanh toán — chưa phải lúc chào tạm biệt. |
| 4 | 我要一杯咖啡。 | Wǒ yào yì bēi kāfēi. | Cho tôi một cốc cà phê. | Không hợp tình huống | Phục vụ vừa nói quán có trà và nước ép — không có cà phê. Hãy chọn một đồ uống trong số đó. |
| 4 | 给我果汁！ | Gěi wǒ guǒzhī! | Đưa nước ép cho tôi! | Không lịch sự | Câu này cộc lốc như ra lệnh, thiếu lịch sự với người phục vụ. Hãy nói số lượng và cảm ơn. |
| 5 | 不客气。 | Bú kèqi. | Không có gì. | Không hợp tình huống | 不客气 dùng để đáp lại lời cảm ơn. Phục vụ đang nhắc lại các món — hãy xác nhận và cảm ơn. |
| 5 | 我没有要果汁。 | Wǒ méiyǒu yào guǒzhī. | Tôi không gọi nước ép. | Sai nghĩa | Ở lượt trước bạn đã gọi một cốc nước ép, nên phục vụ nhắc lại đúng món. |

Từ mới (theo thứ tự hiển thị):

| # | Chữ Hán | Pinyin | Nghĩa tiếng Việt |
|---|---------|--------|------------------|
| 1 | 欢迎光临 | huānyíng guānglín | chào mừng quý khách |
| 2 | 位 | wèi | vị, người (lượng từ lịch sự chỉ người) |
| 3 | 菜单 | càidān | thực đơn |
| 4 | 碗 | wǎn | bát (lượng từ: một bát) |
| 5 | 盘 | pán | đĩa (lượng từ: một đĩa) |
| 6 | 饺子 | jiǎozi | sủi cảo |
| 7 | 牛肉面 | niúròumiàn | mì bò |
| 8 | 果汁 | guǒzhī | nước ép hoa quả |
| 9 | 别的 | biéde | cái khác, món khác |
| 10 | 马上 | mǎshàng | ngay, lập tức |

**Quy tắc pinyin (AC-11.5):** (1) viết liền theo từ như từ điển (càidān, niúròumiàn, biéde), các từ cách nhau một dấu
cách, trợ từ 的 / 了 / 吗 viết riêng (hǎo de, wǎndiǎn le); (2) viết hoa chữ cái đầu câu và tên riêng (Shànghǎi); (3) dấu
câu theo câu chữ Hán, dạng Latinh — "，" và "、" thành ",", "。" thành ".", "！" thành "!", "？" thành "?"; (4) ghi biến
điệu của 一 và 不 như sách HSK (yì wǎn, yí gè, yíxià, bú kèqi), không ghi biến điệu thanh 3 (nǐ hǎo); (5) thanh nhẹ không
dấu (xièxie, jiǎozi, kèqi); (6) 儿 hóa viết "r" liền âm tiết trước (diǎnr). Pinyin trong "Từ mới" và tên tiếng Trung
viết chữ thường, trừ tên riêng.

**Câu chữ giao diện (nguyên văn; {x}, {k}, {b}, {i}, {n} là số):**

| Chỗ | Câu chữ | AC |
|-----|---------|----|
| S26 (019) | biển hiệu "Phố giao tiếp" · tên lơ lửng / mục / thẻ = tên chủ đề (§7) · nhãn "{x}/3" · mô tả ngắn (§7) · dòng menu "Chỉ đường" "Phố giao tiếp" | AC-2.1, AC-2.2, AC-2.4, AC-2.6 |
| S29 | tên chủ đề · tên tiếng Trung + pinyin · mô tả ngắn · "Đã hoàn thành {x}/3 tình huống" · "Tình huống {k}" · tên tình huống · "HSK {n}" · "Vai của bạn: {vai}" · mục tiêu · "Chưa học" · "Đã hoàn thành" · "Lần tốt nhất: {b} lỗi" · "Bắt đầu" · "Học lại" · "Quay lại" | REQ-3 |
| Thanh trên S30 | "Quay lại" · "{tên tình huống} · {tên chủ đề}" · "Lượt {i}/{n}" · "Pinyin" · "Nghĩa" · "Tự động đọc" | AC-4.1 |
| Cảnh S30 | "Bạn · {vai của HV}" · "{vai} · {chữ Hán} {pinyin}" | AC-4.2 |
| Hội thoại | bối cảnh · lời nhắc · "Nghe" · "Nghe chậm" · "Xem nghĩa" · "Đúng" · "Chưa đúng" (dấu trên phương án và tiêu đề khung gợi ý) · gợi ý (§7) · "Xem tổng kết" · "Phương án {k}" (tên đọc được) | REQ-5 – REQ-8, AC-13.2 |
| Giọng đọc | "Thiết bị của bạn chưa có giọng đọc tiếng Trung, nên chỉ hiển thị chữ." · "Không đọc được câu này. Hãy thử lại." | AC-8.4, AC-8.6 |
| Tổng kết | "Tổng kết" · "Bạn đã hoàn thành tình huống {tên tình huống}!" · "Số lỗi lần này: {k}" · "Lần tốt nhất: {b} lỗi" · "Câu mẫu" · "Từ mới" · "Nghe" · "Học lại" · "Tình huống tiếp theo" · "Về chủ đề" · "Chưa lưu được kết quả lần này. Đang thử lại…" | REQ-9, AC-10.5 |
| Rời giữa chừng | "Rời tình huống?" · "Lần học này sẽ không được lưu." · "Ở lại" · "Rời đi" | AC-10.3 |
| Lỗi tải | "Không tải được nội dung. Vui lòng thử lại." · "Thử lại" | AC-1.6 |

- **Công trình chủ đề trên S26 (bổ sung bảng "Công trình trên bản đồ" của 019 §7 — AC-2.1 – AC-2.5):** #8 – #15 = 8
  chủ đề theo thứ tự của §7 (#8 Nhà hàng … #15 Ga tàu & sân bay), đứng sau 6 công trình của 019 và công trình #7 "Cửa
  hàng số may mắn" của 021; loại "Chủ đề giao tiếp (022, S29)"; mô tả ngắn như bảng trên; khi chọn: mở S29 của chủ đề
  ngay (không màn hình đang tải, không sảnh chờ); vị trí: dọc cùng một con phố, ngoài công viên trung tâm và lô Khu trò
  chơi, cửa quay ra con phố đó — là tiêu chí kiểm thử; gợi ý thiết kế (không phải tiêu chí): một con phố phía nam công
  viên trung tâm, đối diện Khu trò chơi; có **điểm trước cửa** như mọi công trình của 019. Các nhà trang trí và kiểu nhà
  của 019 vẫn đủ số lượng tối thiểu của 019 §7 (công trình chủ đề không được tính là nhà trang trí).
- **Biển hiệu "Phố giao tiếp":** cổng hoặc biển đứng ở đầu phố gần công viên trung tâm hơn, ghi nguyên văn "Phố giao
  tiếp"; là vật trang trí và vật cản của bản đồ (không chọn được; chạm vào thì như chạm điểm không đi được — 019 AC-12.5).
  **Điểm đầu phố** = điểm của mặt đi được ngay trước biển hiệu.
- **Dòng "Phố giao tiếp" của menu "Chỉ đường" (bổ sung bảng "Điểm đến chỉ đường" của 019 §7 — AC-2.6, AC-2.7):** #7,
  sau dòng #6 "Số may mắn" của 021; tên ngắn "Phố giao tiếp"; biểu tượng 3D: đầu Phố giao tiếp với biển hiệu và ít nhất
  2 công trình chủ đề phía sau; điểm đích: điểm đầu phố; loại: địa điểm — không làm nổi bật công trình nào, tới nơi
  không mở gì.
- Tham chiếu (không thuộc module này): S26, công trình, nhân vật đi bộ, danh sách tương đương, bản 2D, menu "Chỉ đường"
  (019); dòng "Số may mắn" (021); nhân vật chibi (011); tài khoản HV, khóa, xóa, A01, A05 (001); thành phố trực tuyến
  (020).

## 8. Edge Cases & Error Handling

- **Chọn sai cả hai câu sai của một lượt:** 2 lỗi, chỉ còn câu đúng chọn được; khung gợi ý là gợi ý của câu sai vừa chọn
  (AC-6.3, AC-6.4). Lần học có 5 lượt sai hết → 10 lỗi, vẫn hoàn thành, không "thua" (AC-5.5).
- **Chạm nhanh nhiều lần:** chạm câu đúng hai lần hay chạm câu sai ngay sau câu đúng → chỉ lần chạm câu đúng đầu tiên
  được tính, không thêm lỗi, không thêm bong bóng (AC-6.5). Chạm câu sai đã đánh dấu "Chưa đúng" → không có gì xảy ra,
  không thêm lỗi (AC-6.2).
- **Lần tốt nhất:** lần đầu 4 lỗi → "Lần tốt nhất: 4 lỗi"; lần sau 6 lỗi → vẫn 4; lần sau 0 lỗi → "Lần tốt nhất: 0 lỗi"
  (AC-10.1). Hai thiết bị cùng hoàn thành một tình huống gần như cùng lúc (2 lỗi và 1 lỗi) → "Lần tốt nhất: 1 lỗi"
  (NFR-3).
- **Rời giữa chừng:** "Quay lại" sau lượt 3 → hộp "Rời tình huống?"; "Ở lại" → tiếp tục đúng chỗ cũ; "Rời đi" → S29,
  không ghi nhận gì (AC-10.2, AC-10.3). "Quay lại" khi chưa chọn đúng lượt nào → về S29 ngay, không hỏi. Thao tác quay
  lại của trình duyệt, tải lại, đóng ứng dụng → không hỏi, không ghi nhận. Mở lại → lần học mới từ câu đầu tiên.
- **Câu cuối đã hiển thị nhưng chưa chọn "Xem tổng kết":** tình huống đã được ghi nhận (AC-10.1); rời S30 lúc đó không mất
  kết quả, không hỏi "Rời tình huống?".
- **Mất kết nối giữa lần học:** học tiếp được tới "Tổng kết" (NFR-3); lưu kết quả thất bại → "Chưa lưu được kết quả lần
  này. Đang thử lại…" và tự thử lại (AC-10.5); HV rời S30 trước khi lưu được → lần học đó không được ghi nhận (giới hạn
  đã biết; ghi nhật ký — NFR-10). Mất kết nối khi mở S29 / S30 → "Không tải được nội dung. Vui lòng thử lại." (AC-1.6).
- **Không có giọng đọc tiếng Trung Phổ thông:** chỉ có chữ, dòng thông báo của AC-8.4 hiện mỗi lần mở S30; HV cài thêm
  giọng đọc → lần mở S30 sau có "Nghe". Thiết bị chỉ có giọng tiếng Quảng Đông → coi như không có (AC-8.1, AC-8.4).
  Thiết bị chỉ có giọng tiếng Trung Phổ thông của Đài Loan → được dùng (§7).
- **Trình duyệt chặn tự đọc** (ví dụ chưa có thao tác chạm trên trang): câu vẫn hiển thị; nếu không đọc được thì như
  AC-8.6; "Nghe" vẫn dùng được.
- **Đang tự đọc thì HV chọn phương án:** câu đang đọc dừng ngay, câu HV vừa chọn đúng được đọc (AC-8.5, AC-8.3).
- **Đổi công tắc giữa lần học:** áp dụng ngay cho mọi câu đã hiển thị và mọi phương án (AC-7.1); "Tổng kết" luôn có đủ
  pinyin và nghĩa (AC-9.2, AC-9.3).
- **Câu dài, nghĩa tiếng Việt dài ở 360 px:** xuống dòng, không cắt chữ, không cuộn ngang (NFR-6).
- **"Tình huống tiếp theo" ở tình huống 3:** không hiển thị; chỉ có "Học lại" và "Về chủ đề" (AC-9.5).
- **Đường dẫn trực tiếp:** chưa đăng nhập → A01 → màn hình đã yêu cầu (AC-1.3); GV → A05 (AC-1.4); chủ đề / tình huống
  không tồn tại → A05 (AC-1.5); S30 mở bằng đường dẫn → lần học mới từ đầu, "Quay lại" → S29 của chủ đề đó; S29 mở bằng
  đường dẫn → "Quay lại" → S26 (AC-3.6).
- **HV mới kích hoạt:** mọi tình huống "Chưa học", mọi nhãn "0/3", "Đã hoàn thành 0/3 tình huống".
- **HV bị khóa giữa lần học:** yêu cầu kế tiếp bị từ chối theo 001 (về A01), lần học không được ghi nhận; tiến độ cũ giữ
  nguyên (AC-12.3). **HV bị xóa:** tiến độ không truy cập được ngay, xóa trong 24 giờ (AC-12.4).
- **Nội dung đổi ở bản phát hành sau** (sửa câu của một tình huống): trạng thái "Đã hoàn thành" và "Lần tốt nhất" giữ
  nguyên theo tình huống (giả định §12); lần học đang mở trên một thiết bị dùng bản đã tải cho tới khi học xong.
- **Thiết bị không hiển thị được 3D:** bản 2D của S26 có 8 thẻ chủ đề kèm "{x}/3", mở S29 ngay (AC-2.4); không có "Chỉ
  đường" (019 AC-11.3).
- **Giảm chuyển động:** nhân vật trên S26 tới cửa ngay (019 AC-11.5); S29 / S30 không hoạt ảnh (AC-13.6).
- **Cửa sổ 768 – 1023 px (máy tính bảng):** bố cục như điện thoại — thẻ tình huống một cột, cảnh 2D phía trên (AC-3.5,
  AC-4.4). Điện thoại cầm ngang: cảnh 2D vẫn 25 – 40 % chiều cao, phần hội thoại cuộn được.
- **Thành phố trực tuyến (020):** mở S29 là rời S26 — nhân vật của HV biến khỏi bản đồ của HV khác, trò chuyện riêng kết
  thúc theo 020 AC-1.4, AC-7.7; quay lại S26 là vào lại thành phố.
- **Đang đi tới một tòa nhà chủ đề thì chọn "Chỉ đường" hay chạm chỗ khác:** hành động mở S29 đang chờ bị bỏ (019
  AC-12.8, AC-15.1).
- **Tên lơ lửng dày đặc:** 15 công trình; tên của công trình chủ đề được nâng theo 019 AC-4.6, nối với tòa nhà bằng
  đường mảnh, không chồng lên nhau (AC-2.2, NFR-9).

## 9. Out of Scope

- Nhận diện giọng nói, chấm phát âm / thanh điệu, thu âm giọng HV, nói câu trả lời thay cho việc chọn (giai đoạn sau).
- Hội thoại tự do với AI; kịch bản rẽ nhánh (nhiều câu đúng dẫn tới diễn biến khác nhau); HV tự gõ câu trả lời.
- GV thêm / sửa / ẩn chủ đề hay tình huống, nội dung riêng theo workspace (Kho tự học 016), GV xem tiến độ hay thống kê
  của HV, màn hình GV cho Giao tiếp hằng ngày.
- Thưởng xu, huy hiệu, điểm, bảng xếp hạng Giao tiếp hằng ngày; chia sẻ kết quả; hiển thị tiến độ trong thành phố trực
  tuyến hay "Kênh chung" (020). Chủ dự án có thể thêm thưởng xu ở phiên bản sau.
- Âm thanh thu sẵn của người thật hay giọng đọc tải từ máy chủ; tự cài giọng đọc cho thiết bị; chọn giọng hay tốc độ
  khác "Nghe" / "Nghe chậm"; nghe một phương án trước khi chọn.
- Cấp HSK 4 trở lên; chữ phồn thể; nghĩa bằng ngôn ngữ khác tiếng Việt.
- Lối vào từ S13 "Tự học", từ thanh tab hay từ màn hình khác ngoài S26 (và đường dẫn trực tiếp); tìm kiếm hay lọc tình
  huống theo cấp; thêm từ mới vào bộ từ cá nhân / ôn tập lặp lại của 012.
- Lưu lần học dở để học tiếp; chế độ thi có giới hạn thời gian hay chấm điểm; khóa tình huống theo thứ tự hay theo cấp.
- Cảnh 3D cho S30; hoạt ảnh nhân vật nói / khẩu hình; nhân vật kia tùy chỉnh được.
- Thêm chủ đề hay tình huống ngoài 8 × 3 trong phiên bản này.
- Sửa spec 014, 016, 019, 021 (tác động ghi ở §10, làm ở lần đổi spec của từng module).

## 10. Assumptions & Dependencies

Quyết định của stakeholder được dùng: D1 (workspace riêng của mỗi GV), V14-1 / V15 (Tự học chỉ cho HV, không cần lớp,
riêng tư, không vào xếp hạng hay dashboard), V26-44 – V26-50 (019 — S26, công trình, nhân vật đi bộ, menu "Chỉ đường"),
V26-53 (021 — công trình #7, dòng menu #6, tiền lệ thêm công trình và dòng menu vào S26), **V26-54** (2026-11-11: module
022 — bốn quyết định của chủ dự án và các giả định ở §12).

Phụ thuộc module:

- **019** — S26 và mọi thứ trên đó. 022 thêm Phố giao tiếp (8 công trình #8 – #15, biển hiệu) và dòng menu #7 theo REQ-2;
  mọi quy tắc khác của 019 (đi bộ, góc nhìn, giọt nước, tên lơ lửng, bản 2D, giảm chuyển động) áp dụng nguyên vẹn cho
  chúng. **Cần sửa ở lần đổi spec 019 kế tiếp (không sửa trong phiên này — 019 đang được xây dựng):** §7 bảng "Công
  trình trên bản đồ" thêm #8 – #15 (022 §7) và câu về công trình bên ngoài lô; §7 "Bản đồ thành phố" thêm Phố giao tiếp
  và biển hiệu vào thành phần tối thiểu, AC-4.1, AC-4.2 (công trình chủ đề ngoài lô); một AC như AC-7.4 cho #8 – #15 (mở
  S29 ngay, "Quay lại" về S26); AC-2.4 (sảnh chờ S27 của công trình chủ đề → A05); AC-4.4 / AC-11.1 (nhãn "{x}/3" cạnh tên
  lơ lửng và trong tên đọc được); AC-12.2 (quay lại từ S29 → điểm trước cửa công trình chủ đề, quay lưng về cửa); AC-12.7
  (công trình xa nhất tính cả #8 – #15 — AC-2.8); §7 "Điểm đến chỉ đường" thêm #7 "Phố giao tiếp" và AC-14.2 "đúng 5 dòng"
  → 7 (cùng dòng #6 của 021); AC-15.1, AC-15.3 (điểm đến loại địa điểm "Phố giao tiếp"); NFR-3 (S29 bắt đầu hiển thị p95
  ≤ 1 giây như S24); NFR-4 (tên lơ lửng không chồng, tính cả #8 – #15 và nhãn); NFR-10 ("cả 5 điểm đến", "đủ cả 5 dòng" →
  7). Trong lúc chờ, về Phố giao tiếp, công trình #8 – #15 và dòng menu #7, 022 là chuẩn; 019 vẫn là chuẩn cho mọi thứ
  khác trên S26.
- **021** — **Cần sửa ở lần đổi spec 021 kế tiếp (021 đang được xây dựng):** AC-2.5 "6 dòng … chứa đủ 6 dòng" → 7 dòng
  với dòng #7 "Phố giao tiếp" của 022 (AC-2.6). Thứ tự nâng tên lơ lửng: công trình #7 của 021 trước các công trình chủ
  đề. Trong lúc chờ, về số dòng menu, 022 là chuẩn.
- **014 (bản nháp)** — phần **"Đóng vai theo kịch bản"** của S18 trùng với 022 và **bỏ ở lần đổi spec 014 kế tiếp**
  (quyết định 1 của chủ dự án; không sửa 014 trong phiên này). Phần cần bỏ hoặc sửa: §1 (đóng vai), §2 chỉ số "Đóng vai
  được làm trọn", US-5, AC-1.4 (S18 còn 2 tab "Nói theo", "Tiến độ"), AC-2.1 / AC-2.2 (bộ lọc "Tình huống" của tab "Đóng
  vai"), AC-8.2 ("đi tiếp đóng vai bằng Bỏ qua"), AC-9.3 (giới hạn 30 giây của lượt đóng vai), AC-11.4 / AC-11.6 (kịch
  bản đóng vai trong "Tiến độ"), REQ-12, REQ-13, REQ-14, NFR-4, NFR-5, NFR-8, NFR-10 (phần đóng vai). 014 giữ nghe từ và
  câu, nghe hiểu, nói theo. Luyện nói trong tình huống (thu âm, chấm phát âm) không thuộc 022 (§9).
- **016 (bản nháp)** — hệ quả của việc bỏ đóng vai ở 014 (giả định của product-analyst, chủ dự án xác nhận ở lần đổi
  spec 016): loại mục kho "kịch bản đóng vai" (016 §1, §3, US-3 phần kịch bản, AC-2.4, AC-3.1, AC-3.6 …) không còn người
  dùng; 022 không dùng Kho tự học (AC-1.2, AC-11.7).
- **011** — không đổi spec: S30 hiển thị nhân vật đã lưu (kể cả trang bị đang mặc) hoặc nhân vật mặc định ở dạng 2D, như
  hình 2D tĩnh mà 019 AC-11.4 đã dùng.
- **017** — không phụ thuộc chức năng (không có xu — AC-12.5). Ở lần đổi spec 017 kế tiếp, AC-17.5 (các màn hình toàn
  cửa sổ không có nút giỏ hàng) nên thêm S29, S30 (như S28 của 021); trong lúc chờ, AC-1.1 của 022 là chuẩn.
- **020** — không đổi spec: mở S29 là rời thành phố theo 020 AC-1.4 ("màn hình khác"); công trình chủ đề là công trình
  của bản đồ 019 (vật cản, có điểm trước cửa) nên kiểm tra lộ trình của 020 theo mặt đi được của 019 tự bao gồm chúng.
- **001** — tài khoản HV (kích hoạt, khóa, xóa), định tuyến theo vai trò, A01, A05. **Không cần đổi spec 001:** tiến độ
  là dữ liệu tự học của HV, xóa trong 24 giờ theo cơ chế của 001 AC-20.6 (AC-12.4); kế hoạch phải nối việc này vào luồng
  xóa HV của 001.
- **008, 009, 003 – 006, 012, 013, 015** — không phụ thuộc; dữ liệu 022 không vào điểm, tiến độ lớp hay dashboard
  (AC-12.1, AC-12.5).
- **Thứ tự phát hành:** sau 019 (S26) và 021 (dòng menu #6). Không phụ thuộc 016, 017.
- **`specs/modules.json`**: đăng ký 022 với màn hình S29, S30 (đã làm cùng spec này). **Prototype**
  `specs/screen-flow-design.html` chưa có S26 – S30 — khi lệch, spec này là chuẩn.
- Mã màn hình S29, S30 là hai mã S kế tiếp còn trống (S28 thuộc 021; S21 đã bị bỏ theo V26-23 và không dùng lại).

Giả định và lưu ý cho kế hoạch:

- **Viết nội dung là một phần lớn của module:** 23 kịch bản còn lại được viết trong lúc xây theo §7 và REQ-11; một giáo
  viên tiếng Trung đọc soát và chủ dự án duyệt trước khi phát hành (NFR-4). Kế hoạch phải có bước kiểm tra tự động các
  quy tắc nội dung (NFR-4) và bước duyệt của chủ dự án; danh mục từ vựng HSK 1 – 3 của chuẩn HSK 9 cấp cần có sẵn ở dạng
  kiểm tra được. Cấp HSK của từng từ trong kịch bản tham chiếu (§7) **phải được đối chiếu với danh mục chính thức khi
  viết**: nếu một từ của câu nhân vật kia hay câu đúng nằm ngoài HSK 1 – 2 mà không có trong "Từ mới", kịch bản tham
  chiếu được sửa qua một lần đổi spec (AC-11.6 là nguyên văn).
- **Giọng đọc của thiết bị:** chất lượng, tên và tốc độ thật của giọng đọc khác nhau theo thiết bị; một số giọng đọc là
  giọng trực tuyến gửi văn bản của câu cho nhà cung cấp giọng đọc — văn bản chỉ là nội dung cố định của 022, không có dữ
  liệu cá nhân (NFR-7). QA cần cách giả lập "có / không có giọng đọc tiếng Trung Phổ thông" và quan sát lệnh đọc (câu,
  tốc độ) trên trình duyệt kiểm thử; kế hoạch phải nêu cách làm.
- **Kiểm thử ngẫu nhiên:** thứ tự phương án xáo ngẫu nhiên (AC-5.2); QA cần chọn phương án theo nội dung chữ Hán, không
  theo vị trí.
- **Hình minh họa:** 8 hình nơi chốn 2D và hình nhân vật kia cho mỗi vai (§7) cần được vẽ / chọn; không dùng hình có bản
  quyền của bên thứ ba khi chưa có giấy phép (kế hoạch nêu nguồn).

## 11. Open Questions

Không có câu hỏi mở chặn việc lập kế hoạch (2026-11-11). Chủ dự án đã quyết định vị trí, cách luyện, nội dung và âm
thanh (§12). Các điểm người duyệt nên xem trước khi duyệt đều là giả định có lý do ở §12, quan trọng nhất:

- **Danh sách 8 chủ đề × 3 tình huống**, tên, cấp HSK và mục tiêu (§7) — đặc biệt đổi "Taxi & hỏi đường" thành "Đi lại
  & hỏi đường" (thêm tàu điện ngầm) và thứ tự 3 tình huống của Bệnh viện (đặt lịch → khám → mua thuốc).
- **Kịch bản tham chiếu "Nhà hàng · Gọi món"** (§7) — câu chữ, câu sai, gợi ý, từ mới; có một câu sai loại "sai ngữ
  pháp" (二位 / 两位), loại câu sai mà yêu cầu ban đầu chưa nêu.
- **Mặc định công tắc:** "Pinyin" bật, "Nghĩa" tắt, "Tự động đọc" bật; "Tổng kết" luôn có đủ pinyin và nghĩa.
- **Ghi nhận khi câu cuối hiển thị**, không lưu lần học dở; hộp "Rời tình huống?" chỉ khi đã trả lời đúng ít nhất một
  lượt.
- **Vị trí Phố giao tiếp:** dọc một con phố ngoài công viên và Khu trò chơi, biển hiệu ở đầu gần công viên, nhãn "{x}/3"
  luôn hiện (kể cả "0/3"); dòng menu "Chỉ đường" #7 "Phố giao tiếp".
- Tác động lên 014 / 016 / 019 / 021 / 017 (§10).

## 12. Clarifications Log

### Session 2026-11-11

Yêu cầu của chủ dự án (canh, 2026-11-11, qua orchestrator, nguyên văn): «làm thêm session học các câu giao tiếp thông
dựng hằng ngày qua các chủ đề, ví dụ như nhà hàng, hotel ... ví dụ vào nhà hàng sẽ mô phỏng các hoạt động như gọi món,
thanh toán ..., bạn sáng tạo bổ sung thêm kịch bản; từ kịch bản và hoạt động như thực tế hằng ngày giúp học viên học
được giao tiếp theo chủ để daily». Quyết định V26-54 trong `docs/steering/decisions.md`.

Quyết định của chủ dự án (canh, 2026-11-11, qua orchestrator — đã trả lời, không hỏi lại):

- Q: Đặt tính năng ở đâu? → A: Module mới 022; mỗi chủ đề là một tòa nhà trên bản đồ thành phố S26 của 019 (Nhà hàng, Khách sạn, …); nhân vật của HV đi tới cửa rồi chủ đề mở. Module 014 (bản nháp) giữ luyện nghe / nói chung; phần "đóng vai theo kịch bản" (S18) trùng và bỏ ở lần đổi spec 014 kế tiếp — ghi ở §10, không sửa 014 (REQ-2, §10) (source: stakeholder — quyết định 1)
- Q: HV luyện thế nào? → A: Hội thoại theo lượt: nhân vật kia của cảnh (phục vụ, lễ tân, …) nói một câu (chữ Hán + pinyin có dấu thanh, nghĩa tiếng Việt ẩn / hiện được); HV chọn câu trả lời đúng trong 3 câu; chọn sai thì có gợi ý và chọn lại; hết tình huống là phần ôn câu mẫu và từ mới (REQ-5 – REQ-7, REQ-9) (source: stakeholder — quyết định 2)
- Q: Nội dung từ đâu? → A: Bộ cố định có sẵn do nhóm sản phẩm viết — khoảng 8 chủ đề × 3 tình huống, HSK 1 – 3, giống nhau cho mọi workspace; GV không sửa trong phiên bản này (REQ-11) (source: stakeholder — quyết định 3)
- Q: Âm thanh? → A: Giọng đọc tiếng Trung của chính thiết bị đọc từng câu ("Nghe" + nghe chậm); thiết bị không có giọng tiếng Trung thì chỉ hiển thị chữ (REQ-8) (source: stakeholder — quyết định 4)

Giả định do orchestrator đề xuất (chủ dự án có thể sửa khi duyệt):

- Q: Chủ đề và tình huống nào? → A: 8 chủ đề đời sống, mỗi chủ đề 3 tình huống là một chuỗi hoạt động cụ thể: Nhà hàng (gọi món; gọi thêm / đổi món; thanh toán), Khách sạn (nhận phòng; hỏi dịch vụ / báo hỏng; trả phòng), Siêu thị / chợ (hỏi giá; mặc cả; thanh toán), Trà sữa / cà phê (gọi đồ uống: cỡ, đường, đá; mang đi / tại chỗ…), Taxi & hỏi đường, Bệnh viện / nhà thuốc, Ngân hàng / bưu điện, Ga tàu / sân bay; HSK 1 – 3, nêu cấp của từng tình huống (§7) (source: assumption — orchestrator, V26-54 — product-analyst chỉnh tên và tình huống ở mục dưới)
- Q: Trên bản đồ thế nào? → A: Các tòa nhà chủ đề đứng chung dọc một con phố "Phố giao tiếp" có biển hiệu ở đầu phố, mỗi tòa có tên lơ lửng như công trình khác, có trong danh sách tương đương / bản 2D sau các công trình của 019 / 021; dòng "Chỉ đường" mới "Phố giao tiếp" (dòng #7, sau "Số may mắn" của 021) đưa nhân vật tới đầu phố; menu vẫn đủ mọi dòng không cần cuộn ở cửa sổ rộng 360 – 1920 px, cao ≥ 640 px; chạm tòa nhà → đi tới cửa → mở chủ đề; tác động lên câu chữ 019 / 021 ghi ở §10 (REQ-2) (source: assumption — orchestrator, V26-54 — cùng cách 021 thêm công trình và dòng menu)
- Q: Màn hình? → A: S29 = một chủ đề (toàn cửa sổ như S28, "Quay lại" về S26, 3 tình huống với cấp, mục tiêu ngắn, "Chưa học" / "Đã hoàn thành" và số lỗi của lần tốt nhất); S30 = trình phát tình huống (cảnh 2D: hình nền nơi chốn, nhân vật chibi của HV (011) và nhân vật kia, bong bóng hội thoại, phương án, "Lượt {i}/{n}", công tắc "Pinyin" / "Nghĩa", "Nghe" / "Nghe chậm", "Tự động đọc" theo thiết bị, phần ôn cuối với "Học lại" / "Tình huống tiếp theo") (REQ-1, REQ-3, REQ-4) (source: assumption — orchestrator, V26-54 — S29, S30 là hai mã S kế tiếp còn trống; product-analyst giữ cách chia này)
- Q: Quy tắc nội dung? → A: Mỗi tình huống 6 – 12 câu với 3 – 6 lượt của HV; mỗi lượt đúng 1 câu đúng + 2 câu sai hợp lý (sai nghĩa, sai mức lịch sự hoặc không hợp tình huống), mỗi câu sai có gợi ý tiếng Việt riêng; mọi câu có chữ Hán, pinyin, nghĩa tiếng Việt; 5 – 10 từ mới mỗi tình huống ở phần ôn; thứ tự phương án xáo mỗi lần học; một tình huống tham chiếu viết nguyên văn ở §7 (Nhà hàng · Gọi món), các tình huống khác có tên, cấp, mục tiêu và trình tự hoạt động; các kịch bản còn lại viết trong lúc xây theo các quy tắc này và chủ dự án duyệt (REQ-11, §7) (source: assumption — orchestrator, V26-54)
- Q: Tiến độ? → A: Riêng của HV (quy tắc Tự học V15): trạng thái hoàn thành và số lỗi ít nhất của mỗi tình huống, hiện trên S29 và trên tòa nhà / thẻ ("{x}/3"); không bao giờ cho GV, không vào xếp hạng / dashboard / thành phố 020; không có thưởng xu trong phiên bản này (REQ-10, REQ-12) (source: assumption — orchestrator, V26-54)
- Q: Rời giữa chừng, thua? → A: Rời giữa tình huống thì không lưu lần học đó; tình huống không bao giờ "thất bại" (AC-5.5, AC-10.2) (source: assumption — orchestrator, V26-54)
- Q: Ai dùng, trợ năng? → A: Chỉ HV (GV → A05), mọi HV đã kích hoạt của workspace, không cần lớp; bàn phím, trình đọc màn hình, giảm chuyển động; đánh dấu ngôn ngữ cho tiếng Trung; WCAG AA; điện thoại 360 – 430 px và máy tính (REQ-1, REQ-13, NFR-5, NFR-6) (source: assumption — orchestrator, V26-54)
- Q: Ngoài phạm vi? → A: Nhận diện giọng nói / chấm phát âm, thu âm, hội thoại AI, GV sửa nội dung, thưởng xu, âm thanh người thật, HSK 4+ (§9) (source: assumption — orchestrator, V26-54)

Giả định thêm của product-analyst (chủ dự án có thể sửa khi duyệt):

- Q: Tên và tình huống cụ thể? → A: "Taxi & hỏi đường" thành **"Đi lại & hỏi đường"** (hỏi đường, đi taxi, đi tàu điện ngầm — tàu điện ngầm là cách đi lại hằng ngày ở thành phố Trung Quốc); Siêu thị & chợ = tìm hàng trong siêu thị (HSK 1), hỏi giá và mặc cả ở chợ, thanh toán ở quầy; Trà sữa & cà phê = gọi trà sữa, gọi cà phê (HSK 1), đồ uống bị làm nhầm; Bệnh viện & nhà thuốc theo thứ tự đặt lịch khám → khám bệnh → mua thuốc; Ngân hàng & bưu điện = đổi tiền, làm thẻ, gửi bưu kiện; Ga tàu & sân bay = mua vé tàu, làm thủ tục bay, tàu bị trễ; phân bố HSK 1: 3, HSK 2: 13, HSK 3: 8, mỗi chủ đề có ít nhất một tình huống HSK ≤ 2 (§7) (source: assumption — product-analyst, V26-54 — phủ nhu cầu hằng ngày của người học sống / du lịch ở Trung Quốc; mỗi tòa nhà có lối vào dễ cho người mới)
- Q: Tên tiếng Trung? → A: Mỗi chủ đề và tình huống có tên tiếng Trung + pinyin hiển thị trên S29 cạnh tên tiếng Việt (AC-3.1, AC-3.2) (source: assumption — product-analyst, V26-54 — thêm từ vựng chủ đề, không tốn chỗ; tên lơ lửng trên bản đồ vẫn chỉ tiếng Việt như các công trình khác)
- Q: Câu sai loại nào? → A: Thêm loại **"sai ngữ pháp thường gặp"** (ví dụ 二位 thay 两位, 一杯牛肉面) bên cạnh sai nghĩa, không lịch sự, không hợp tình huống; mọi câu sai phải sai rõ ràng trong tình huống (AC-11.3) (source: assumption — product-analyst, V26-54 — lỗi lượng từ / 二 – 两 là lỗi phổ biến nhất của người Việt học HSK 1 – 3)
- Q: Bối cảnh và lời nhắc? → A: Mỗi tình huống có bối cảnh 1 – 2 câu tiếng Việt ở đầu S30; lượt của HV không đứng ngay sau câu của nhân vật kia (ví dụ HV mở lời gọi phục vụ) có lời nhắc tiếng Việt (AC-4.3, AC-5.2, AC-11.3) (source: assumption — product-analyst, V26-54 — không có câu hỏi thì HV không biết phải nói gì)
- Q: Từ ngữ theo cấp HSK kiểm tra thế nào? → A: Câu của nhân vật kia và câu đúng chỉ dùng từ HSK 1 – n (chuẩn HSK 9 cấp mà sản phẩm dùng) hoặc từ có trong "Từ mới"; câu sai chỉ dùng từ HSK 1 – n hoặc từ đã có trong tình huống; ngữ pháp HSK 1 – n do giáo viên đọc soát (AC-11.4, NFR-4) (source: assumption — product-analyst, V26-54 — tình huống thật cần vài từ chủ đề như 欢迎光临, 菜单; đưa chúng vào "Từ mới" thay vì cấm)
- Q: Pinyin viết thế nào? → A: Viết liền theo từ, hoa đầu câu và tên riêng, dấu câu Latinh, ghi biến điệu 一 / 不 như sách HSK, không ghi biến điệu thanh 3, thanh nhẹ không dấu, 儿 hóa "r" (§7 "Quy tắc pinyin", AC-11.5) (source: assumption — product-analyst, V26-54 — cách viết của giáo trình HSK chuẩn; khác cách viết số đơn lẻ của 021 vì đây là câu)
- Q: Mặc định công tắc? → A: "Pinyin" bật, "Nghĩa" tắt, "Tự động đọc" bật, lưu theo thiết bị; nút "Xem nghĩa" từng câu khi "Nghĩa" tắt; "Tổng kết" luôn có đủ pinyin và nghĩa (AC-7.1 – AC-7.3, AC-8.3, AC-9.2) (source: assumption — product-analyst, V26-54 — có nghĩa sẵn thì HV chọn theo tiếng Việt mà không đọc tiếng Trung; người mới vẫn xem được nghĩa từng câu)
- Q: Tốc độ "Nghe chậm" và giọng nào? → A: 0,6 lần tốc độ bình thường; chỉ giọng tiếng Trung Phổ thông, ưu tiên Trung Quốc đại lục, dùng Đài Loan / Singapore khi không có; không bao giờ dùng giọng Quảng Đông (AC-8.1, NFR-2) (source: assumption — product-analyst, V26-54 — chuẩn HSK là tiếng Phổ thông; giọng Quảng Đông đọc chữ Hán sai âm cho người học HSK)
- Q: Khi nào ghi nhận hoàn thành? → A: Ngay khi câu cuối của kịch bản hiển thị (trước khi chọn "Xem tổng kết"), lưu lại tự động khi mất mạng; rời trước đó thì không ghi gì; hộp "Rời tình huống?" chỉ hiện khi HV đã chọn đúng ít nhất một lượt (REQ-10) (source: assumption — product-analyst, V26-54 — HV đã học hết thì không nên mất kết quả vì chưa bấm "Xem tổng kết"; hỏi lại khi chưa có gì để mất là phiền)
- Q: Lỗi và "Lần tốt nhất"? → A: Mỗi lần chọn sai = 1 lỗi, tối đa 2 mỗi lượt (sau 2 lần sai chỉ còn câu đúng); "Lần tốt nhất" = số lỗi nhỏ nhất của mọi lần hoàn thành; trạng thái không bao giờ quay về "Chưa học" (AC-6.4, AC-10.1) (source: assumption — product-analyst, V26-54 — "fewest mistakes" của orchestrator thành quy tắc kiểm thử được)
- Q: "Câu mẫu" là gì? → A: Câu đúng của mọi lượt của HV, mỗi câu kèm câu của nhân vật kia ngay trước nó (cặp hỏi – đáp), có nút "Nghe" (AC-9.2, AC-9.4) (source: assumption — product-analyst, V26-54 — câu trả lời chỉ có nghĩa khi đi cùng câu hỏi)
- Q: Nhãn trên bản đồ, biển hiệu và độ xa? → A: Nhãn "{x}/3" luôn hiện, kể cả "0/3"; biển hiệu "Phố giao tiếp" ở đầu phố gần công viên trung tâm hơn, không chọn được; công trình chủ đề xa nhất ≤ 8 giây đi bộ từ điểm xuất phát (giữ 019 AC-12.7); gợi ý đặt phố ở phía nam công viên, đối diện Khu trò chơi (AC-2.1, AC-2.2, AC-2.8) (source: assumption — product-analyst, V26-54 — "0/3" cho HV biết tòa nhà nào chưa học; giữ nhịp đi bộ của 019)
- Q: Bố cục S29 / S30? → A: Từ 1024 px: S29 ba thẻ một hàng, S30 cảnh trái / hội thoại phải, trải hết chiều rộng; dưới 1024 px: một cột, cảnh S30 phía trên cao 25 – 40 %, phương án ở cạnh dưới; ở 360 × 640 câu mới nhất và 3 phương án thấy cùng lúc (AC-3.5, AC-4.4, NFR-6) (source: assumption — product-analyst, V26-54 — chủ dự án nhiều lần yêu cầu không gói nội dung máy tính trong cột hẹp ở giữa (018 AC-6.5, 019 AC-8.3, 021 AC-4.3))
- Q: Bàn phím? → A: Phím 1 – 3 chọn phương án, tiêu điểm vào phương án đầu tiên còn chọn được ở mỗi lượt và sau mỗi lần chọn sai (AC-13.1, AC-13.4) (source: assumption — product-analyst, V26-54 — chọn nhanh không cần Tab nhiều lần)
- Q: Nội dung đổi ở bản sau thì tiến độ sao? → A: Giữ trạng thái và "Lần tốt nhất" theo tình huống, kể cả khi câu chữ của tình huống được sửa (§8) (source: assumption — product-analyst, V26-54 — sửa lỗi nội dung không nên xóa công học của HV)
- Q: 016 có bị ảnh hưởng? → A: Bỏ đóng vai ở 014 làm loại mục "kịch bản đóng vai" của Kho tự học (016) không còn người dùng; ghi ở §10 để xét ở lần đổi spec 016 (source: assumption — product-analyst, V26-54 — hệ quả của quyết định 1; chủ dự án xác nhận khi sửa 016)
