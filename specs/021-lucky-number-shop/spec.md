---
id: 021
slug: lucky-number-shop
title: Cửa hàng số may mắn
status: implementing
branch: feat/021-lucky-number-shop
created: 2026-11-09
updated: 2026-12-04
approved_by: canh
approved_at: 2026-12-04
reopened_reason: V26-96 bỏ 2D + V26-97 quyết định QA
---

# Lucky Number Shop (Cửa hàng số may mắn)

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

Học viên (HV) kiếm **xu** bằng trò chạy của module 017 (tối đa 300 xu mỗi ngày) và AI là triệu phú (018), tiêu xu ở
Cửa hàng (017) và cược ở 018. Chủ dự án (canh, 2026-11-09) muốn thêm một cách dùng xu khác gắn với tiếng Trung, nguyên
văn: «tạo thêm một cửa hàng bán số số may mắn — người chơi lại sẽ liệt kê các con số may mắn (100 con số) bằng tiếng
trung — user sẽ chọn và mua bất kỳ 1 hoặc nhiều con số với giá 100 su mỗi số => trúng thì x10 số su đó lên 100su =>
1000».

Module 021 định nghĩa **Cửa hàng số may mắn** trong khu Tự học / Giải trí (chỉ HV, không phụ thuộc lớp). Một cửa hiệu mới
**"Cửa hàng số may mắn"** đứng riêng trên một khối phố ở phía đông nam công viên trung tâm của bản đồ thành phố S26 (019;
V26-74 — trước đó: cạnh "Cửa hàng"); chạm vào thì nhân vật của HV đi tới cửa
rồi mở màn hình mới **S28** toàn cửa sổ. S28 liệt kê **100 số may mắn từ 1 đến 100 viết bằng chữ Hán giản thể** (一 … 十
… 三十八 … 一百) **kèm pinyin có dấu thanh** bên dưới, **không hiển thị chữ số Ả Rập** (trình đọc màn hình vẫn đọc giá trị
của số). HV chọn **1 – 10 số**, mỗi số **100 xu**, xác nhận rồi bị trừ xu một lần. **Mỗi ngày lúc 20:00 giờ Việt Nam**
hệ thống **quay ngẫu nhiên 10 số trúng thưởng** cho mỗi workspace — giống nhau cho mọi HV của workspace; **mỗi số đã mua
trùng một số trúng thưởng nhận 1.000 xu** (gấp 10 lần giá, lãi 900 xu), cộng tự động vào ví; HV thấy kết quả khi mở S28.
Mỗi số mua có 10 % cơ hội trúng nên kỳ vọng nhận lại bằng số xu đã mua. Mỗi HV mua **tối đa 10 số mỗi lần quay số**
(≤ 1.000 xu). Số trúng thưởng không ai biết trước giờ quay; ví xu không bao giờ âm, mỗi lần mua bị trừ và mỗi khoản
thưởng được cộng đúng một lần. Vé và tiền thưởng là dữ liệu riêng của HV — Giáo viên (GV) không thấy, không cấu hình gì,
không vào xếp hạng (008) hay dashboard (009); số trúng thưởng của ngày thì mọi HV của workspace đều thấy. Mỗi lần mua
thành công được báo cho Nhiệm vụ hằng ngày (023) như một lần "Mua số may mắn"; thông báo hoàn thành nhiệm vụ hiện ngay
trên S28 (V26-89).

## 2. Goals & Success Metrics

| Goal | Metric | Target |
|------|--------|--------|
| Thêm lý do dùng xu gắn với tiếng Trung | Tỷ lệ HV đã chơi trò chạy 017 trong một tuần cũng mua ≥ 1 số may mắn trong tuần đó, đo 30 ngày sau phát hành | ≥ 20% |
| Đọc được số bằng chữ Hán | Trong kiểm thử khả dụng với HV HSK 1 – 2, mỗi HV tìm trên lưới 5 số ngẫu nhiên được đọc bằng tiếng Việt (ví dụ "ba mươi tám"), mỗi số trong ≤ 15 giây | ≥ 8/10 HV đúng cả 5 số |
| Luật dễ hiểu | Tỷ lệ HV trả lời đúng "Mỗi số giá bao nhiêu?", "Trúng nhận bao nhiêu?" và "Mấy giờ quay số?" ngay sau khi đọc "Cách chơi", trong kiểm thử khả dụng | ≥ 9/10 HV |
| Ví xu đúng | Số lần số dư âm, trừ xu mua số hai lần, cộng thưởng hai lần, thiếu thưởng hoặc thưởng cho vé trượt | 0 (AC-8.5, AC-11.2, AC-11.3, AC-13.2, NFR-5) |
| Không lộ số trúng thưởng | Số lần số trúng thưởng (hay thông tin suy ra được) tới thiết bị trước khi lần quay số hoàn tất | 0 (AC-10.3, NFR-6) |
| Quay số công bằng | Tỷ lệ tổng xu thưởng / tổng xu mua số của 021 trên toàn hệ thống, mỗi tuần có ≥ 5.000 vé, trong 8 tuần đầu | 0,8 – 1,2 mỗi tuần (kỳ vọng 1,0); tuần nào ngoài khoảng thì kiểm tra việc quay số (NFR-7) |
| Theo dõi kinh tế xu | Trung bình và trung vị xu ròng (thưởng − mua) từ 021 của mỗi HV có mua số trong tuần, báo cáo cho người duyệt hằng tuần trong 8 tuần đầu | được báo cáo 8/8 tuần; MVP không có biện pháp hạn chế nào ngoài 10 vé mỗi lần quay số |
| Riêng tư | Số trường vé, lần mua, kết quả hay xu thưởng của một HV gửi tới thiết bị của HV khác hoặc GV | 0 (NFR-10) |

## 3. Actors & Context

- **Học viên (HV)** — mọi HV đã kích hoạt, không bị khóa của workspace (001), không cần thuộc lớp nào (V14-1, V15). Dùng
  điện thoại là chính (360–430 px, cầm dọc), trên máy tính dùng chuột hoặc bàn phím. Đã có ví xu và "Lịch sử xu" (017),
  bản đồ thành phố S26 và nhân vật đi bộ (019), nhân vật chibi (011). Hôm nay xu chỉ tiêu được ở Cửa hàng (017) và cược ở
  AI là triệu phú (018).
- **Giáo viên (GV)** — chủ workspace (D1). **Không dùng, không thấy và không cấu hình** Cửa hàng số may mắn (như mọi phần
  Tự học, V15): không có màn hình GV, không đổi giá, tỷ lệ thưởng, số số trúng thưởng hay giới hạn.
- **Hệ thống** — giữ lần quay số đang mở, nhận lần mua và trừ xu, quay 10 số trúng thưởng lúc 20:00 cho mỗi workspace,
  chấm vé trúng / trượt và cộng thưởng trên ví xu của 017, thực hiện bù lần quay số bị lỡ.
- **Module 017** — sở hữu ví xu, giao dịch, "Lịch sử xu"; 021 trừ / cộng xu trên cùng ví theo các AC riêng của 021
  (REQ-7, REQ-8, REQ-11, REQ-13).
- **Module 019** — sở hữu S26 (bản đồ, công trình, tên lơ lửng, nhân vật đi bộ, danh sách tương đương, menu "Chỉ đường",
  màn hình lỗi khi không hiển thị được hình 3D — bản 2D đã bỏ, V26-96); 021 thêm một công trình và một dòng menu theo REQ-2 (tác động lên câu chữ của 019 ở §10).

## 4. User Stories

- US-1 (P1): Là HV, tôi muốn chọn trong 100 số viết bằng chữ Hán và mua một hay nhiều số bằng xu trước 20:00, để có cơ
  hội nhận gấp 10 lần và quen mặt chữ số tiếng Trung.
  - Why this priority: là lõi của yêu cầu; thiếu nó không có cửa hàng.
  - Independent test: 15:00 ngày 09/11/2026, HV Trần Minh Anh có 1.250 xu, mở S28 → "Số dư: 1.250 xu", "Quay số lúc
    20:00", "Hôm nay · 09/11/2026", "Còn 05:00:00", lưới từ 一 yī tới 一百 yìbǎi, không có chữ số nào trên lưới → chọn
    八 bā, 十八 shíbā, 三十八 sānshíbā → "Đã chọn 3/10", "Tổng: 300 xu" → "Mua" → hộp "Xác nhận mua số" liệt kê 3 số,
    "3 số × 100 xu = 300 xu" → "Xác nhận mua" → "Đã mua 3 số cho lần quay số 20:00 · 09/11/2026.", "Số dư: 950 xu", 3 ô
    "Đã mua", "Vé của tôi" có 3 số, "Đã chọn 0/7".
- US-2 (P1): Là HV, tôi muốn thấy 10 số trúng thưởng của ngày, biết số nào của tôi trúng và được cộng thưởng tự động.
  - Why this priority: không có kết quả và tiền thưởng thì mua số vô nghĩa.
  - Independent test: tiếp US-1; lúc 20:00 lần quay số cho 10 số trong đó có 三十八 nhưng không có 八, 十八 → 20:05 Minh
    Anh mở S28 → hộp "Kết quả quay số 20:00 · 09/11/2026": "Chúc mừng! Bạn trúng 1 số.", "+1.000 xu đã được cộng vào ví.",
    三十八 "Trúng", 八 và 十八 "Trượt" → "Đóng" → "Số dư: 1.950 xu", "Kết quả mới nhất" giống hộp; "Lịch sử xu" trên S26
    có "Mua số may mắn (3 số) −300 xu" và "Trúng số may mắn (1 số) +1.000 xu"; Thu Hà (cùng workspace) thấy cùng 10 số.
- US-3 (P1): Là HV, tôi muốn ví xu luôn đúng — mua chỉ bị trừ một lần, không mua quá số dư hay quá 10 số, không mua trễ
  giờ quay, tiền thưởng cộng đúng một lần — để tin vào cửa hàng.
  - Why this priority: mua số tiêu xu thật của HV; GV không có công cụ sửa ví.
  - Independent test: Minh Anh có 500 xu, mở S28 trên hai điện thoại; máy A chọn 一 – 五, máy B chọn 六 – 十, cùng chọn
    "Xác nhận mua" → đúng một lần mua thành công, máy kia "Bạn không đủ xu để mua các số này.", "Số dư: 0 xu", "Lịch sử xu"
    có đúng một dòng "Mua số may mắn (5 số) −500 xu"; hộp xác nhận mở lúc 19:59:58, "Xác nhận mua" tới hệ thống lúc
    20:00:01 → "Lần quay số ngày 09/11/2026 đã đóng lúc 20:00. Hãy mua lại cho lần quay số ngày 10/11/2026.", không trừ xu.
- US-4 (P1): Là HV, tôi muốn vé và tiền thưởng của tôi là riêng tư và không ảnh hưởng điểm lớp.
  - Why this priority: quy tắc Tự học (V15) và cô lập workspace (D1).
  - Independent test: GV mở S28 bằng đường dẫn → A05; GV mở T01, T04, T11, T15, T23 – T28 → không thấy vé hay kết quả
    nào; Thu Hà mở S28 → thấy cùng số trúng thưởng nhưng không thấy vé của Minh Anh; HV workspace khác thấy 10 số khác.
- US-5 (P1): Là HV, tôi muốn tìm Cửa hàng số may mắn trên bản đồ thành phố và đi bộ tới đó như các cửa hiệu khác.
  - Why this priority: S26 là lối vào duy nhất của khu Giải trí (019); thiếu công trình thì HV không tìm thấy cửa hàng.
    Dòng menu "Chỉ đường" (AC-2.5, AC-2.6) là P2.
  - Independent test: S26 → tòa nhà "Cửa hàng số may mắn" đứng riêng trên khối phố phía đông nam công viên (ngay phía
    nam "Nhà sinh hoạt cộng đồng"), ngoài lô Khu trò chơi → chạm → nhân vật đi tới cửa → S28 → "Quay lại" → S26, nhân
    vật đứng trước cửa cửa hàng, quay lưng về cửa; danh sách tương đương có mục "Cửa hàng số may mắn" (thứ 7) mở S28
    ngay (thẻ của bản 2D: bỏ 2026-12-04, V26-96); (P2) "Chỉ đường" có dòng cấp trên cùng "Số may mắn" (thứ 4, sau "Công viên"), chọn → nhân vật đi tới
    cửa, không mở S28. (Sửa 2026-12-03, V26-95 theo V26-74, V26-90; trước đó: cạnh "Cửa hàng", dòng thứ 6 của 6 dòng.)
- US-6 (P2): Là HV, tôi muốn xem lại kết quả của 7 lần quay số gần nhất và vé của tôi trong từng lần.
  - Why this priority: tiện, không chặn việc mua hay nhận thưởng.
  - Independent test: sau 8 ngày có quay số, "Lịch sử quay số" liệt kê đúng 7 lần mới nhất trước, mỗi lần có 10 số và vé
    của Minh Anh kèm "Trúng" / "Trượt" hoặc "Bạn không mua số nào.".
- US-7 (P2): Là HV dùng bàn phím hay trình đọc màn hình, tôi muốn dùng đủ S28 và nghe được giá trị của từng số.
  - Why this priority: không loại HV nào khỏi tính năng.
  - Independent test: Tab vào lưới, mũi tên tới 三十八, Space → trình đọc màn hình đọc "Số 38, 三十八, sānshíbā, Đã chọn"
    và "Đã chọn 1/10"; Tab tới "Mua", Enter → tiêu điểm vào tiêu đề hộp "Xác nhận mua số"; Esc → về nút "Mua".
- US-8 (P2): Là HV, tôi muốn đọc luật chơi ngắn gọn trước khi mua lần đầu và xem lại bất cứ lúc nào.
  - Why this priority: luật rõ giảm thắc mắc; không chặn việc mua.
  - Independent test: lần đầu mở S28 → hộp "Cách chơi" 5 dòng → "Tôi đã hiểu"; mở lại S28 (cả trên máy khác) → không có
    hộp; chọn "Cách chơi" → hộp hiện lại.

## 5. Functional Requirements

### REQ-1: Access and the full-window screen — Quyền truy cập và màn hình toàn cửa sổ (S28)

<!-- Story: US-1, US-4, US-5 · Priority: P1 · Screens: S28, S26, A01, A05 -->

- AC-1.1: WHEN HV mở S28 "Cửa hàng số may mắn" THE SYSTEM SHALL hiển thị S28 ở chế độ toàn cửa sổ — không có thanh tab, thanh bên, thanh đầu trang của HV hay nút giỏ hàng "Cửa hàng" — với tiêu đề "Cửa hàng số may mắn", nút "Quay lại" ở góc trên bên trái, số dư ví "Số dư: {n} xu" (017) với dấu chấm phân cách hàng nghìn ở góc trên bên phải, và các nút "Lịch sử quay số", "Cách chơi".
- AC-1.2: THE SYSTEM SHALL cho mọi tài khoản HV đã kích hoạt và không bị khóa dùng S28 với cùng chức năng, không đòi hỏi thuộc lớp nào và không phụ thuộc lớp, giáo trình hay trạng thái lớp.
- AC-1.3: IF người chưa đăng nhập mở S28 (kể cả qua đường dẫn trực tiếp) THEN THE SYSTEM SHALL chuyển đến A01 và, sau khi đăng nhập thành công bằng tài khoản HV, mở lại S28.
- AC-1.4: IF tài khoản GV mở S28 (kể cả qua đường dẫn trực tiếp) THEN THE SYSTEM SHALL hiển thị A05 "Không tìm thấy nội dung bạn yêu cầu." và không hiển thị số dư, số trúng thưởng, vé hay lần quay số nào.
- AC-1.5: WHEN HV chọn "Quay lại" trên S28 (kể cả khi S28 được mở qua đường dẫn trực tiếp), hoặc dùng thao tác quay lại của trình duyệt / điện thoại khi S28 được mở từ S26 THE SYSTEM SHALL mở S26 "Giải trí" (019) theo AC-2.4 và bỏ mọi số đang chọn mà chưa mua.
- AC-1.6: IF không tải được thông tin của S28 (số dư, lần quay số đang mở, vé hay kết quả) THEN THE SYSTEM SHALL hiển thị "Không tải được Cửa hàng số may mắn. Vui lòng thử lại." kèm nút "Thử lại", không hiển thị số 0, vé trống hay kết quả thay thế cho phần không tải được, và tắt "Mua" cho tới khi tải được.

### REQ-2: Entrance on the city map — Công trình "Cửa hàng số may mắn" trên S26

<!-- Story: US-5 · Priority: P1 (AC-2.5, AC-2.6: P2) · Screens: S26, S28 · Sửa 2026-12-03 (V26-95): AC-2.1 — khối phố riêng phía đông nam công viên (V26-74), mặt tiền quay về phía nam (V26-76 rút lại bởi V26-81); AC-2.1, AC-2.3 — thứ tự #7 ngay sau 6 công trình đầu của 019 (019 thêm #18, #19 sau đó — V26-69, V26-70); AC-2.5 — dòng cấp trên cùng thứ 4 của menu 8 dòng (V26-90) · Sửa 2026-12-04 (V26-96): AC-2.3, AC-2.4 — bỏ thẻ của bản 2D (S26 không còn bản 2D), giữ mục của danh sách tương đương -->

- AC-2.1: WHILE S26 (019) đang mở trên thiết bị hiển thị được hình 3D THE SYSTEM SHALL hiển thị đúng một công trình "Cửa hàng số may mắn" — một cửa hiệu hai tầng ở cùng một vị trí cho mọi HV và mọi workspace, đứng riêng trên một khối phố của nó ở phía đông nam công viên trung tâm, ngay phía nam khối của "Nhà sinh hoạt cộng đồng" (019), bên ngoài lô Khu trò chơi (019 §7), không có nhà hay công trình nào khác trên khối đó, mặt tiền và cửa ra vào quay về phía nam ra con phố ở cạnh nam của khối, điểm trước cửa nằm trên vỉa hè của con phố đó, sao cho nhân vật đi từ điểm xuất phát giữa quảng trường tới điểm trước cửa ở tốc độ của 019 AC-12.7 trong không quá 8 giây — với tên "Cửa hàng số may mắn" lơ lửng ngay phía trên, không chồng lên tên lơ lửng nào khác theo quy tắc của 019 AC-4.6, trong đó công trình này là #7, đứng ngay sau 6 công trình #1 – #6 của 019 trong thứ tự nâng tên (Sửa 2026-12-03, V26-95 theo V26-74, V26-76, V26-81; trước đó: liền kề công trình "Cửa hàng" trên cùng con phố, đứng sau mọi công trình của 019).
- AC-2.2: WHEN HV chạm hoặc nhấp công trình "Cửa hàng số may mắn" trên S26 mà không kéo quá 10 px THE SYSTEM SHALL cho nhân vật của HV đi tới điểm trước cửa của công trình đó và làm nổi bật công trình trong lúc đi theo 019 AC-12.6, rồi — khi nhân vật tới nơi, hoặc ngay khi nhân vật đã đứng tại đó — mở S28 ngay, không qua màn hình đang tải hay sảnh chờ.
- AC-2.3: THE SYSTEM SHALL có "Cửa hàng số may mắn" là một mục của danh sách tương đương (019 AC-11.1) của S26, là mục thứ 7 — ngay sau 6 công trình #1 – #6 của 019 và trước các công trình của 022 —, với mô tả ngắn "Chọn số may mắn bằng tiếng Trung, quay số lúc 20:00 mỗi ngày.", trong đó chọn mục đó mở S28 ngay mà không cần nhân vật đi tới (Sửa 2026-12-03, V26-95; trước đó: đứng sau mọi công trình của 019 — nay 019 có thêm #18 "Nhà sinh hoạt cộng đồng" và #19 "Trang trại bò sữa" đứng sau). Thẻ "Cửa hàng số may mắn" của bản 2D (019 AC-11.3): bỏ 2026-12-04, V26-96 — S26 không còn bản 2D; khi không hiển thị được hình 3D, S26 hiện màn hình lỗi của 019 và không có thẻ "Cửa hàng số may mắn" nào.
- AC-2.4: WHEN S26 mở do HV quay lại từ S28 (AC-1.5) THE SYSTEM SHALL đặt nhân vật của HV đứng tại điểm trước cửa của công trình "Cửa hàng số may mắn", quay lưng về phía cửa, ở góc nhìn ban đầu của 019 (mức phóng to 50 %, nhân vật ở giữa cửa sổ), và đặt tiêu điểm vào công trình đó — hoặc vào mục của danh sách tương đương khi S28 được mở từ đó (thẻ của bản 2D: bỏ 2026-12-04, V26-96).
- AC-2.5: WHEN HV mở menu "Chỉ đường" (019 REQ-14) THE SYSTEM SHALL hiển thị dòng có tên ngắn "Số may mắn" và biểu tượng 3D của công trình "Cửa hàng số may mắn" theo đúng quy tắc của 019 AC-14.7, AC-14.8 là một dòng cấp trên cùng của menu (không nằm trong nhóm "Công viên" hay "Giao tiếp"), đứng thứ 4 trong 8 dòng cấp trên cùng theo thứ tự của 019 §7 "Điểm đến chỉ đường" — sau "Khu trò chơi", "Cửa hàng", "Công viên" và trước "Giao tiếp", "Chùa", "Nhà sinh hoạt cộng đồng", "Trang trại bò sữa" —, còn việc menu vừa cửa sổ hay cuộn bên trong theo quy tắc của 019 REQ-14 (Sửa 2026-12-03, V26-95 theo V26-90; trước đó: menu 6 dòng — 5 điểm đến của 019 rồi dòng thứ 6 "Số may mắn" —, đủ 6 dòng không cần cuộn ở cửa sổ cao 640 – 1080 px).
- AC-2.6: WHEN HV chọn dòng "Số may mắn" trong menu "Chỉ đường" THE SYSTEM SHALL cho nhân vật đi tới điểm trước cửa của công trình "Cửa hàng số may mắn" như điểm đến "Cửa hàng" của 019 REQ-15 — làm nổi bật công trình trong lúc đi, tới nơi thì quay về phía cửa — và không mở S28.

### REQ-3: Numbers in Chinese — Cách viết 100 số may mắn

<!-- Story: US-1, US-7 · Priority: P1 · Screens: S28 -->

- AC-3.1: THE SYSTEM SHALL hiển thị mỗi số may mắn từ 1 đến 100 bằng chữ Hán giản thể đúng như bảng "100 số may mắn" (§7) — 一 … 十, 十一 … 十九, 二十 … 九十九, 一百, dùng 二 chứ không dùng 两 — với pinyin có dấu thanh của số đó theo bảng này ngay bên dưới chữ Hán.
- AC-3.2: THE SYSTEM SHALL viết pinyin của số may mắn theo quy tắc của §7: chữ thường, các âm tiết của một số viết liền không có dấu cách, dấu cách âm "'" ngay trước âm tiết "èr" khi âm tiết đó không đứng đầu (十二 shí'èr, 三十二 sānshí'èr), mỗi âm tiết giữ thanh gốc, riêng 一百 viết "yìbǎi".
- AC-3.3: THE SYSTEM SHALL không hiển thị chữ số Ả Rập của số may mắn ở bất kỳ chỗ nào S28 hiển thị số may mắn — lưới, hộp xác nhận, "Vé của tôi", "Kết quả mới nhất", hộp kết quả, "Lịch sử quay số" — kể cả trong chú thích hiện khi di chuột hay khi có tiêu điểm, còn số dư, giá, số lượng, ngày và giờ vẫn viết bằng chữ số.
- AC-3.4: THE SYSTEM SHALL cho mỗi số may mắn hiển thị trên S28 một tên đọc được bắt đầu bằng "Số {n}" — {n} là giá trị của số bằng chữ số Ả Rập, chỉ được trình đọc màn hình đọc, không hiển thị — tiếp theo là chữ Hán và pinyin của số được đánh dấu là tiếng Trung, rồi trạng thái của số ở chỗ đó ("Đã chọn", "Đã mua", "Trúng" hoặc "Trượt") nếu có.
- AC-3.5: THE SYSTEM SHALL sắp mọi danh sách số may mắn trên S28 (số trúng thưởng, số trong hộp xác nhận, vé) theo giá trị tăng dần.

### REQ-4: Number grid and layout — Lưới số và bố cục S28

<!-- Story: US-1 · Priority: P1 · Screens: S28 -->

- AC-4.1: WHEN S28 mở THE SYSTEM SHALL hiển thị phần "Chọn số may mắn" là một lưới 100 ô, mỗi ô một số may mắn theo REQ-3, xếp theo giá trị từ 1 tới 100 từ trái sang phải rồi từ trên xuống, với không ô nào được chọn sẵn.
- AC-4.2: THE SYSTEM SHALL xếp lưới "Chọn số may mắn" thành 10 cột × 10 hàng (mỗi hàng 10 số liên tiếp, 1 – 10 ở hàng đầu) khi cửa sổ rộng từ 768 px, và thành 5 cột × 20 hàng (1 – 5 ở hàng đầu) khi cửa sổ hẹp hơn 768 px.
- AC-4.3: WHILE S28 hiển thị trong cửa sổ rộng từ 1024 px THE SYSTEM SHALL đặt lưới "Chọn số may mắn" bên trái và một cột bên phải gồm thông tin lần quay số (REQ-6), thanh chọn số (AC-4.4), "Vé của tôi" và "Kết quả mới nhất", cùng trải hết chiều rộng cửa sổ thay vì gói trong một cột hẹp ở giữa.
- AC-4.4: THE SYSTEM SHALL hiển thị trên S28 thanh chọn số gồm "Đã chọn {n}/{m}" — {n} là số ô đang chọn, {m} là 10 trừ số vé HV đã có cho lần quay số đang mở —, "Tổng: {n × 100} xu" với dấu chấm phân cách hàng nghìn và nút "Mua" (tắt khi n = 0), luôn nhìn thấy ở cạnh dưới cửa sổ khi cửa sổ hẹp hơn 1024 px.
- AC-4.5: WHILE S28 hiển thị trong cửa sổ hẹp hơn 1024 px THE SYSTEM SHALL xếp các phần thành một cột cuộn dọc theo thứ tự thông tin lần quay số, "Kết quả mới nhất", lưới "Chọn số may mắn", "Vé của tôi", rồi các nút "Lịch sử quay số" và "Cách chơi".

### REQ-5: Selecting numbers — Chọn và bỏ chọn số

<!-- Story: US-1, US-3 · Priority: P1 · Screens: S28 -->

- AC-5.1: WHEN HV chọn một ô chưa được chọn và chưa mua (chạm, nhấp, hoặc Enter / Space khi ô có tiêu điểm) khi n nhỏ hơn m THE SYSTEM SHALL đánh dấu ô đó là đã chọn bằng một dấu hiệu nhìn thấy được không chỉ dựa vào màu, và cập nhật "Đã chọn {n}/{m}" và "Tổng: {n × 100} xu" (AC-4.4).
- AC-5.2: WHEN HV chọn một ô đang được chọn THE SYSTEM SHALL bỏ chọn ô đó và cập nhật "Đã chọn {n}/{m}" và "Tổng: {n × 100} xu".
- AC-5.3: IF HV chọn một ô chưa được chọn khi n đã bằng m và m lớn hơn 0 THEN THE SYSTEM SHALL không chọn ô đó, giữ nguyên các ô đang chọn và hiển thị "Mỗi lần quay số bạn chỉ mua được tối đa 10 số."
- AC-5.4: WHILE HV có {b} vé (1 ≤ b ≤ 9) cho lần quay số đang mở THE SYSTEM SHALL đánh dấu ô của mỗi số đó là "Đã mua" bằng một dấu hiệu nhìn thấy được không chỉ dựa vào màu, không cho chọn các ô đó và hiển thị "Bạn đã mua {b}/10 số cho lần quay số này."
- AC-5.5: WHILE HV có 10 vé cho lần quay số đang mở THE SYSTEM SHALL đánh dấu 10 ô đó là "Đã mua", không cho chọn ô nào, tắt "Mua" và hiển thị "Bạn đã mua đủ 10 số cho lần quay số này. Hãy chờ kết quả lúc 20:00."

### REQ-6: Draw time and countdown — Giờ quay số và đồng hồ đếm ngược

<!-- Story: US-1, US-2 · Priority: P1 · Screens: S28 -->

- AC-6.1: THE SYSTEM SHALL coi lần quay số đang mở ở mỗi thời điểm là lần quay số có thời điểm quay 20:00:00 giờ Việt Nam kế tiếp theo thời gian của hệ thống — lần của hôm nay khi trước 20:00:00, lần của ngày mai từ 20:00:00 trở đi.
- AC-6.2: WHILE S28 đang mở THE SYSTEM SHALL hiển thị "Quay số lúc 20:00", dòng "Hôm nay · {dd/MM/yyyy}" hoặc "Ngày mai · {dd/MM/yyyy}" của lần quay số đang mở và đồng hồ đếm ngược "Còn {hh:mm:ss}" tới thời điểm quay của lần đó, tính theo thời gian của hệ thống, không theo đồng hồ của thiết bị.
- AC-6.3: WHEN đồng hồ đếm ngược về 0 trong lúc S28 đang mở THE SYSTEM SHALL chuyển ngay thông tin lần quay số, thanh chọn số và "Vé của tôi" sang lần quay số của ngày hôm sau, bỏ dấu "Đã mua" của lần vừa đóng khỏi lưới, giữ các ô đang chọn, và hiển thị các vé của lần vừa đóng trong "Kết quả mới nhất" theo AC-12.2 cho tới khi có kết quả.

### REQ-7: Buying — Xác nhận mua và trừ xu

<!-- Story: US-1, US-3 · Priority: P1 · Screens: S28 -->

- AC-7.1: WHEN HV chọn "Mua" khi có {n} ô đang chọn THE SYSTEM SHALL hiển thị hộp "Xác nhận mua số" gồm dòng "Lần quay số: 20:00 · {dd/MM/yyyy}" của lần quay số đang mở, {n} số đang chọn theo REQ-3, dòng "{n} số × 100 xu = {n × 100} xu", dòng "Mỗi số trúng nhận 1.000 xu.", dòng "Xu được trừ ngay khi xác nhận và không được hoàn lại." và hai nút "Hủy", "Xác nhận mua".
- AC-7.2: WHEN HV chọn "Hủy" trong hộp "Xác nhận mua số" THE SYSTEM SHALL đóng hộp, giữ các ô đang chọn, không trừ xu và không ghi vé nào.
- AC-7.3: WHEN HV chọn "Xác nhận mua" và hệ thống nhận yêu cầu trước thời điểm quay của lần quay số ghi trong hộp, khi số dư lớn hơn hoặc bằng {n × 100}, HV chưa có vé nào cho lần đó với một trong các số đã chọn và có nhiều nhất 10 vé cho lần đó sau khi mua THE SYSTEM SHALL trong cùng một thao tác trừ đúng {n × 100} xu khỏi ví, ghi {n} vé của HV cho lần quay số đó và ghi giao dịch "Mua số may mắn ({n} số)" (AC-13.1), rồi hiển thị "Đã mua {n} số cho lần quay số 20:00 · {dd/MM/yyyy}.", số dư mới, các số mới trong "Vé của tôi" và là "Đã mua" trên lưới, không còn ô nào đang chọn.
- AC-7.4: WHILE tổng {n × 100} của các ô đang chọn lớn hơn số dư {s} THE SYSTEM SHALL tắt "Mua" và hiển thị trong thanh chọn số "Bạn cần thêm {n × 100 − s} xu để mua các số đã chọn."
- AC-7.5: WHILE số dư nhỏ hơn 100 xu và không có ô nào đang chọn THE SYSTEM SHALL hiển thị trong thanh chọn số "Bạn cần ít nhất 100 xu để mua một số. Chơi trò chơi để nhận thêm xu." và vẫn cho chọn ô, xem "Vé của tôi", "Kết quả mới nhất", "Lịch sử quay số" và "Cách chơi".
- AC-7.6: WHEN một lần mua thành công theo AC-7.3 được hệ thống ghi — không tính yêu cầu gửi lại của một lần mua đã ghi (AC-8.5) hay lần mua bị từ chối (REQ-8) — THE SYSTEM SHALL báo lần mua đó cho Nhiệm vụ hằng ngày (023) đúng một lần như một lần "Mua số may mắn" của HV vào thời điểm hệ thống ghi nhận, và — khi lần mua đó làm một nhiệm vụ của HV trong ngày "Hoàn thành" — hiển thị trên S28 thông báo hoàn thành nhiệm vụ của 023 (023 REQ-12) ở cạnh trên màn hình, không che thanh chọn số hay hộp nào đang mở, không lấy tiêu điểm và không chặn thao tác nào trên S28 (thêm 2026-12-03, V26-95 theo V26-89).

### REQ-8: Purchase rejections and integrity — Từ chối mua và chống trừ xu sai

<!-- Story: US-3 · Priority: P1 · Screens: S28 -->

- AC-8.1: IF yêu cầu mua đến khi số dư nhỏ hơn {n × 100} (kể cả vì xu vừa được tiêu ở thiết bị khác) THEN THE SYSTEM SHALL không trừ xu, không ghi vé nào, hiển thị "Bạn không đủ xu để mua các số này." và cập nhật số dư đang hiển thị.
- AC-8.2: IF yêu cầu mua có một số mà HV đã có vé cho cùng lần quay số (ví dụ vừa mua ở thiết bị khác) THEN THE SYSTEM SHALL không trừ xu, không ghi vé nào, hiển thị "Một số bạn chọn đã được mua trước đó cho lần quay số này. Danh sách đã được cập nhật.", cập nhật "Vé của tôi", đánh dấu các số đó "Đã mua" và bỏ chọn chúng.
- AC-8.3: IF yêu cầu mua làm HV có hơn 10 vé cho lần quay số đó THEN THE SYSTEM SHALL không trừ xu, không ghi vé nào, hiển thị "Mỗi lần quay số bạn chỉ mua được tối đa 10 số. Bạn còn mua được {m} số." và cập nhật "Vé của tôi" cùng thanh chọn số.
- AC-8.4: IF hệ thống nhận yêu cầu mua vào hoặc sau thời điểm quay của lần quay số ghi trong hộp "Xác nhận mua số" THEN THE SYSTEM SHALL không trừ xu, không ghi vé cho lần quay số nào, hiển thị "Lần quay số ngày {dd/MM/yyyy} đã đóng lúc 20:00. Hãy mua lại cho lần quay số ngày {dd/MM/yyyy}." (ngày của lần đã đóng, rồi ngày của lần quay số đang mở mới), giữ các ô đang chọn và chuyển S28 sang lần quay số đang mở mới theo AC-6.3.
- AC-8.5: WHEN cùng một lần xác nhận mua được gửi nhiều lần (bấm nhiều lần, gửi lại sau mất kết nối) hoặc HV xác nhận mua ở hai thiết bị hay hai thẻ gần như cùng lúc THE SYSTEM SHALL trừ xu và ghi vé nhiều nhất một lần cho mỗi lần xác nhận, sao cho HV không bao giờ có hai vé cùng một số hay hơn 10 vé cho một lần quay số và số dư không bao giờ âm, và trả cho mỗi yêu cầu đúng kết quả hệ thống đã ghi — thành công theo AC-7.3 hoặc từ chối theo REQ-8 —, không bao giờ báo lỗi hệ thống cho một lần mua đã được ghi (Sửa 2026-12-04, V26-96: ghi rõ sau lỗi QA TC-079 — mua đồng thời từng báo lỗi dù xu đã bị trừ).
- AC-8.6: IF việc mua thất bại vì mất kết nối hay lỗi hệ thống THEN THE SYSTEM SHALL hiển thị "Chưa mua được. Vui lòng thử lại.", giữ các ô đang chọn, và hiển thị số dư cùng "Vé của tôi" đúng như hệ thống đã ghi nhận — không đổi so với trước lần mua đó khi lần mua không được ghi nhận.

### REQ-9: My tickets — Vé của tôi

<!-- Story: US-1 · Priority: P1 · Screens: S28 -->

- AC-9.1: THE SYSTEM SHALL hiển thị trên S28 phần "Vé của tôi" gồm dòng "Lần quay số 20:00 · {dd/MM/yyyy}" của lần quay số đang mở, mọi số HV đã mua cho lần đó theo REQ-3 (kể cả số mua ở thiết bị khác, từ lần mở hoặc tải lại S28 kế tiếp) và dòng "{b}/10 số · {b × 100} xu".
- AC-9.2: IF HV chưa có vé nào cho lần quay số đang mở THEN THE SYSTEM SHALL hiển thị trong "Vé của tôi" dòng "Bạn chưa mua số nào cho lần quay số này." thay cho danh sách số.

### REQ-10: Daily draw — Lần quay số hằng ngày

<!-- Story: US-2, US-3 · Priority: P1 · Screens: S28 -->

- AC-10.1: THE SYSTEM SHALL thực hiện cho mỗi workspace đúng một lần quay số mỗi ngày với thời điểm quay 20:00:00 giờ Việt Nam — lần đầu tiên là lần lúc 20:00:00 đầu tiên sau khi workspace có Cửa hàng số may mắn (021 được phát hành, hoặc workspace được tạo nếu sau đó) — kể cả ngày không HV nào mua số.
- AC-10.2: WHEN một lần quay số được thực hiện THE SYSTEM SHALL chọn 10 số khác nhau trong 1 – 100 bằng một nguồn ngẫu nhiên an toàn về mật mã, sao cho mọi bộ 10 số có khả năng được chọn như nhau, không phụ thuộc vào vé đã mua (số nào, bao nhiêu vé, của ai) hay kết quả các lần trước, và dùng cùng 10 số đó cho mọi HV của workspace.
- AC-10.3: THE SYSTEM SHALL không xác định các số trúng thưởng của một lần quay số trước thời điểm quay của lần đó, và không gửi chúng — hay thông tin suy ra được chúng — tới bất kỳ thiết bị nào trước khi lần quay số đó hoàn tất.
- AC-10.4: THE SYSTEM SHALL tính vào mỗi lần quay số đúng các vé đã được mua thành công cho lần đó — mọi lần mua hệ thống nhận trước thời điểm quay của lần đó, kể cả lần mua được ghi nhận sát thời điểm quay, và không lần mua nào hệ thống nhận vào hoặc sau thời điểm đó.
- AC-10.5: THE SYSTEM SHALL giữ nguyên các số trúng thưởng và kết quả "Trúng" / "Trượt" của mọi vé sau khi một lần quay số hoàn tất — không quay lại, không sửa —, kể cả khi việc quay hay trả thưởng bị gián đoạn rồi chạy tiếp.
- AC-10.6: IF hệ thống không hoạt động vào thời điểm quay của một hay nhiều lần quay số THEN THE SYSTEM SHALL thực hiện mỗi lần quay số bị lỡ đúng một lần, theo thứ tự ngày, trong vòng 5 phút sau khi hệ thống hoạt động trở lại, với các vé của lần đó theo AC-10.4, trả thưởng theo REQ-11, và hiển thị cạnh ngày của lần đó dòng "Quay muộn lúc {HH:mm} ngày {dd/MM/yyyy}".

### REQ-11: Winnings — Trả thưởng

<!-- Story: US-2, US-3 · Priority: P1 · Screens: S28, S26 ("Lịch sử xu") -->

- AC-11.1: WHEN một lần quay số hoàn tất THE SYSTEM SHALL đánh dấu mỗi vé của lần đó là "Trúng" khi số của vé là một trong 10 số trúng thưởng, ngược lại là "Trượt".
- AC-11.2: WHEN một lần quay số hoàn tất và một HV có {k} vé "Trúng" (k ≥ 1) trong lần đó THE SYSTEM SHALL tự động cộng vào ví của HV đúng một lần {k × 1.000} xu bằng một giao dịch "Trúng số may mắn ({k} số)" (AC-13.1), kể cả khi HV không mở S28 hay không đăng nhập lúc đó.
- AC-11.3: THE SYSTEM SHALL trả đúng 1.000 xu cho mỗi vé "Trúng" (gồm cả 100 xu đã mua, lãi 900 xu), không trả xu nào cho vé "Trượt" hay cho số HV không mua, và không trả thưởng hai lần cho cùng một vé.
- AC-11.4: THE SYSTEM SHALL không tính xu mua số hay xu thưởng của Cửa hàng số may mắn vào số xu "Hôm nay: {x}/300 xu" và giới hạn 300 xu mỗi ngày của trò chạy (017), và không giới hạn số xu thưởng mỗi ngày.

### REQ-12: Results and draw history — Kết quả và lịch sử quay số

<!-- Story: US-2, US-6 · Priority: P1 (AC-12.5, AC-12.6: P2) · Screens: S28 -->

- AC-12.1: WHILE lần quay số có thời điểm quay gần nhất đã qua đã hoàn tất THE SYSTEM SHALL hiển thị trên S28 phần "Kết quả mới nhất" gồm dòng "Quay số 20:00 · {dd/MM/yyyy}" của lần đó, 10 số trúng thưởng theo REQ-3 dưới nhãn "Số trúng thưởng", các vé của HV trong lần đó dưới nhãn "Số của bạn", mỗi vé kèm nhãn nhìn thấy được "Trúng" hoặc "Trượt", và dòng "Bạn trúng {k} số: +{k × 1.000} xu" khi k ≥ 1, "Lần này bạn chưa trúng số nào." khi HV có vé nhưng k = 0, hoặc "Bạn không mua số nào ở lần quay số này." khi HV không có vé.
- AC-12.2: WHILE lần quay số có thời điểm quay gần nhất đã qua chưa hoàn tất THE SYSTEM SHALL hiển thị trong "Kết quả mới nhất" dòng "Quay số 20:00 · {dd/MM/yyyy}" của lần đó, dòng "Đang quay số…" và các vé của HV trong lần đó dưới nhãn "Số của bạn" không kèm "Trúng" / "Trượt", không hiển thị số trúng thưởng nào, rồi hiển thị kết quả theo AC-12.1 ngay khi lần quay số hoàn tất mà HV không cần tải lại.
- AC-12.3: IF workspace chưa có lần quay số nào có thời điểm quay đã qua THEN THE SYSTEM SHALL hiển thị trong "Kết quả mới nhất" dòng "Chưa có lần quay số nào. Lần quay số đầu tiên lúc 20:00 · {dd/MM/yyyy}."
- AC-12.4: WHEN HV mở S28 — hoặc lần quay số hoàn tất trong lúc S28 đang mở — khi HV có ít nhất một vé trong lần quay số hoàn tất gần nhất và chưa từng thấy hộp kết quả của lần đó trên thiết bị nào THE SYSTEM SHALL hiển thị một lần hộp "Kết quả quay số 20:00 · {dd/MM/yyyy}" gồm 10 số trúng thưởng, các vé của HV trong lần đó kèm "Trúng" / "Trượt", dòng "Chúc mừng! Bạn trúng {k} số." và "+{k × 1.000} xu đã được cộng vào ví." khi k ≥ 1 hoặc "Lần này bạn chưa trúng số nào. Chúc bạn may mắn lần sau!" khi k = 0, và nút "Đóng".
- AC-12.5: WHEN HV chọn "Lịch sử quay số" THE SYSTEM SHALL hiển thị bảng "Lịch sử quay số" liệt kê tối đa 7 lần quay số đã hoàn tất gần nhất của workspace, mới nhất trước, mỗi lần gồm "Quay số 20:00 · {dd/MM/yyyy}" (kèm "Quay muộn lúc {HH:mm} ngày {dd/MM/yyyy}" khi có — AC-10.6), 10 số trúng thưởng, các vé của HV trong lần đó kèm "Trúng" / "Trượt", và "+{k × 1.000} xu", "Không trúng" hoặc "Bạn không mua số nào.", cùng nút "Đóng".
- AC-12.6: IF workspace chưa có lần quay số nào đã hoàn tất THEN THE SYSTEM SHALL hiển thị trong bảng "Lịch sử quay số" dòng "Chưa có lần quay số nào."

### REQ-13: Wallet and coin history — Ví xu và "Lịch sử xu"

<!-- Story: US-2, US-3 · Priority: P1 · Screens: S28, S26 ("Lịch sử xu" — 019 AC-6.2), S24, S25, S27 -->

- AC-13.1: THE SYSTEM SHALL ghi mỗi lần mua thành công là một giao dịch xu loại "Mua số may mắn ({n} số)" với "−{n × 100} xu" và mỗi lần trả thưởng là một giao dịch loại "Trúng số may mắn ({k} số)" với "+{k × 1.000} xu", hiển thị trong "Lịch sử xu" (017, mở từ S26 theo 019 AC-6.2) cùng thời điểm "dd/MM/yyyy HH:mm" giờ Việt Nam và "Số dư {n} xu" sau giao dịch, còn vé "Trượt" không thêm giao dịch nào.
- AC-13.2: WHEN mua số hay trả thưởng của Cửa hàng số may mắn, mua món ở Cửa hàng (017), cộng xu từ trò chạy (017) hoặc đặt cược hay cộng tiền thắng AI là triệu phú (018) của cùng một HV xảy ra gần như cùng lúc THE SYSTEM SHALL áp dụng mỗi thao tác đúng một lần, không bao giờ để số dư âm, và giữ số dư sau cùng bằng số dư trước cộng mọi khoản được cộng trừ mọi khoản bị trừ.
- AC-13.3: WHEN số dư thay đổi vì Cửa hàng số may mắn THE SYSTEM SHALL hiển thị số dư mới trên S28 ngay sau khi thao tác hoàn tất — với tiền thưởng, ngay khi kết quả của lần quay số hiển thị trên S28 —, và trên S26, S24, S25, S27 cùng mọi thiết bị khác của HV ở lần mở hoặc tải lại kế tiếp, cùng định dạng "{n} xu" với dấu chấm phân cách hàng nghìn.
- AC-13.4: THE SYSTEM SHALL không cung cấp cho HV hay GV cách hủy, đổi hay trả lại vé đã mua, hoàn xu đã mua số, mua vé cho lần quay số khác ngoài lần đang mở, chuyển vé hay xu thưởng cho người khác, hay đổi giá 100 xu mỗi số, mức thưởng 1.000 xu, số lượng 10 số trúng thưởng hay giới hạn 10 vé mỗi lần quay số.

### REQ-14: Rules — "Cách chơi"

<!-- Story: US-8 · Priority: P2 · Screens: S28 -->

- AC-14.1: WHEN HV mở S28 lần đầu tiên bằng tài khoản của mình (trên bất kỳ thiết bị nào) THE SYSTEM SHALL hiển thị hộp "Cách chơi" gồm 5 dòng nguyên văn của bảng "Cách chơi" (§7) theo thứ tự và nút "Tôi đã hiểu", và không tự hiển thị lại hộp này ở các lần mở S28 sau khi HV đã đóng nó.
- AC-14.2: WHEN HV chọn nút "Cách chơi" trên S28 THE SYSTEM SHALL hiển thị hộp "Cách chơi" với cùng 5 dòng và nút "Tôi đã hiểu" để đóng hộp.

### REQ-15: Privacy, isolation and account changes — Riêng tư, cô lập workspace, khóa và xóa tài khoản

<!-- Story: US-4 · Priority: P1 · Screens: S28, S09, S12, T01, T04, T11, T15, T23–T28, A05 -->

- AC-15.1: THE SYSTEM SHALL chỉ hiển thị vé, lần mua, kết quả "Trúng" / "Trượt" và xu thưởng Cửa hàng số may mắn của một HV cho chính HV đó, và không cho HV nào biết bao nhiêu HV hay những HV nào đã mua hay đã trúng một số.
- AC-15.2: THE SYSTEM SHALL chỉ hiển thị số trúng thưởng của một lần quay số cho HV của workspace đó, và không hiển thị vé, lần mua, kết quả hay số trúng thưởng của Cửa hàng số may mắn trên bất kỳ màn hình GV nào, trên S09, S12, trong thành phố trực tuyến hay "Kênh chung" (020), trong Điểm xếp hạng (008), tiến độ hay dashboard (009).
- AC-15.3: IF một yêu cầu xem hoặc thao tác chỉ tới vé, lần mua hay kết quả của HV khác, tới lần quay số của workspace khác hoặc tới thứ không tồn tại THEN THE SYSTEM SHALL không thực hiện và trả lời giống hệt nhau cho mọi trường hợp đó như A05 "Không tìm thấy nội dung bạn yêu cầu."
- AC-15.4: WHILE tài khoản HV bị khóa theo 001 THE SYSTEM SHALL giữ nguyên vé, lần mua và giao dịch của HV, vẫn tính các vé đã mua vào lần quay số của chúng và vẫn trả thưởng cho vé "Trúng" theo REQ-11.
- AC-15.5: WHEN tài khoản HV bị xóa theo 001 THE SYSTEM SHALL làm vé, lần mua và kết quả Cửa hàng số may mắn của HV không còn truy cập được ngay, không tính vé của HV vào lần quay số nào diễn ra sau lúc xóa, không trả thưởng cho HV sau lúc xóa, và xóa vĩnh viễn các dữ liệu đó (cùng ví và giao dịch theo 017 AC-11.5) trong vòng 24 giờ.

### REQ-16: Accessibility — Bàn phím, trình đọc màn hình và giảm chuyển động

<!-- Story: US-7 · Priority: P2 · Screens: S28 -->

- AC-16.1: THE SYSTEM SHALL cho dùng toàn bộ S28 bằng bàn phím: Tab đi qua các phần và nút theo thứ tự hiển thị với lưới số là một điểm dừng Tab; trong lưới, phím mũi tên chuyển tiêu điểm sang ô kề theo hàng và cột của bố cục đang hiển thị (AC-4.2), Home / End tới ô đầu / cuối của hàng, Enter hoặc Space chọn / bỏ chọn ô có tiêu điểm.
- AC-16.2: THE SYSTEM SHALL thông báo cho trình đọc màn hình mỗi thay đổi của "Đã chọn {n}/{m}", mỗi thông báo của REQ-5, REQ-7, REQ-8 và việc kết quả của một lần quay số vừa hiển thị trên S28 đang mở, và không thông báo từng giây của đồng hồ đếm ngược.
- AC-16.3: WHEN hộp "Xác nhận mua số", "Kết quả quay số …", "Lịch sử quay số" hoặc "Cách chơi" mở THE SYSTEM SHALL đặt tiêu điểm vào tiêu đề hộp, giữ tiêu điểm trong hộp cho tới khi hộp đóng, cho phím Esc làm như nút "Hủy", "Đóng" hoặc "Tôi đã hiểu" của hộp, và khi hộp đóng đưa tiêu điểm về nút đã mở hộp, hoặc về tiêu đề "Cửa hàng số may mắn" khi hộp tự mở.
- AC-16.4: WHILE thiết bị yêu cầu giảm chuyển động THE SYSTEM SHALL hiển thị S28 không có hoạt ảnh (chọn ô, mở và đóng hộp, hiện kết quả), với mọi chức năng vẫn dùng được.

## 6. Non-Functional Requirements

- NFR-1: Performance: S28 hiển thị đầy đủ (số dư, thông tin lần quay số, lưới 100 ô có chữ Hán và pinyin, "Vé của tôi", "Kết quả mới nhất") p95 ≤ 2 giây trên mạng 4G (≥ 10 Mbps) ở chiều rộng 360 px; lần mở S28 đầu tiên tải thêm ≤ 300 KB dữ liệu sau nén ngoài phần S26 đã tải; S28 bắt đầu hiển thị p95 ≤ 1 giây sau khi nhân vật tới cửa công trình hoặc sau khi chọn mục "Cửa hàng số may mắn" của danh sách tương đương (thẻ của bản 2D: bỏ 2026-12-04, V26-96).
- NFR-2: Performance: với 1.000 HV mở S28 đồng thời trên toàn hệ thống (tới 300 HV cùng một workspace), một ô hiện trạng thái đã chọn / bỏ chọn p95 ≤ 100 ms sau khi chạm hoặc nhấn phím; từ lúc chọn "Xác nhận mua" tới khi hiển thị "Đã mua {n} số…" và số dư mới p95 ≤ 1 giây; mọi hộp mở p95 ≤ 100 ms sau khi chọn nút.
- NFR-3: Performance: với 1.000 workspace quay số cùng lúc 20:00:00, trong đó một workspace có 300 HV × 10 vé, mọi lần quay số hoàn tất và mọi khoản thưởng được cộng p95 ≤ 60 giây và 100% ≤ 5 phút sau 20:00:00 (khi hệ thống đang hoạt động); S28 đang mở hiển thị kết quả ≤ 30 giây sau khi lần quay số của nó hoàn tất; lần quay số bị lỡ được thực hiện ≤ 5 phút sau khi hệ thống hoạt động trở lại (AC-10.6).
- NFR-4: Reliability: đồng hồ đếm ngược lệch ≤ 1 giây so với thời gian còn lại theo hệ thống, kể cả khi đồng hồ của thiết bị lệch tới 10 phút; trong kiểm thử 1.000 lần mua tới hệ thống trong khoảng 19:59:58 – 20:00:02 (đồng hồ kiểm thử), 0 lần mua nhận vào hoặc sau 20:00:00 được tính vào lần quay số của ngày đó và 0 lần mua thành công nhận trước 20:00:00 bị bỏ khỏi lần đó (AC-8.4, AC-10.4).
- NFR-5: Reliability: trong kiểm thử 50 yêu cầu mua số, mua món (017) và đặt cược (018) đồng thời của một HV, số dư không bao giờ âm và tổng xu bị trừ đúng bằng tổng giá các lần mua số được ghi vé cộng các món được ghi sở hữu cộng các cược của lượt đã bắt đầu; trong 1.000 lần mua có gửi lại yêu cầu, 0 lần trừ xu hai lần; trong cả hai kiểm thử đồng thời, 0 yêu cầu mua số nhận lỗi hệ thống và mọi lần quay số sau đó vẫn hoàn tất theo NFR-3 (Sửa 2026-12-04, V26-96); với 20 yêu cầu mua đồng thời của một HV cho một lần quay số, 0 HV có hơn 10 vé hay hai vé cùng một số; trong 100 lần quay số có việc trả thưởng bị ngắt rồi chạy lại, 0 khoản thưởng cộng hai lần, 0 khoản thưởng bị thiếu và 0 khoản thưởng cho vé "Trượt".
- NFR-6: Security: 100% yêu cầu giả mạo trong bộ kiểm thử chống gian lận bị từ chối mà không thay đổi ví hay vé — số ngoài 1 – 100, không phải số nguyên, trùng nhau trong cùng yêu cầu, yêu cầu không có số nào hoặc hơn 10 số, vượt 10 vé mỗi lần quay số, số HV đã có vé, mua cho lần quay số đã đóng hoặc chưa mở, giá hay mức thưởng do thiết bị gửi, yêu cầu cộng thưởng hay quay số từ thiết bị, vé / lần mua của HV khác hoặc workspace khác, đọc lần quay số của workspace khác; 0 số trúng thưởng (hay dữ liệu suy ra được) có trong dữ liệu gửi tới thiết bị hay trong nhật ký trước khi lần quay số hoàn tất, kiểm tra tự động trên 100 lần quay số.
- NFR-7: Fairness: số trúng thưởng được chọn bằng nguồn ngẫu nhiên an toàn về mật mã; trong kiểm thử 10.000 lần quay số ở môi trường kiểm thử, mỗi số 1 – 100 là số trúng thưởng ở 8,5% – 11,5% số lần quay và 100% lần quay có đúng 10 số khác nhau trong 1 – 100; trong 1.000 lần quay số kiểm thử mà mọi vé đều mua cùng 10 số, tỷ lệ vé trúng là 8% – 12% (không phụ thuộc vé đã mua).
- NFR-8: Accessibility: S28 (lưới, thanh chọn số, mọi hộp) đạt WCAG 2.1 AA (tương phản chữ ≥ 4,5:1; các tiêu chí 1.4.1, 1.4.3, 1.4.11, 2.1.1, 2.4.3, 2.4.7, 4.1.2, 4.1.3); 100% trong 100 số có tên đọc được theo AC-3.4 với chữ Hán và pinyin được đánh dấu là tiếng Trung; trạng thái đã chọn, "Đã mua", "Trúng", "Trượt" nhận ra được không cần màu trong 100% trường hợp; quy tắc tiêu điểm của AC-16.3 đúng trong 100% lần thử.
- NFR-9: Usability: S28 dùng được ở chiều rộng 360–430 px cầm dọc và từ 1024 px bằng chuột và bàn phím, không có cuộn ngang ở 360–1920 px; mỗi ô của lưới có vùng chạm ≥ 44×44 px; trong mọi ô chữ Hán cao ≥ 18 px và pinyin ≥ 11 px, 0 chữ Hán hay pinyin bị cắt, xuống dòng giữa âm tiết hay chồng lên nhau trong cả 100 ô ở 360×640 – 430×932 và 768×1024 – 1920×1080; nút "Mua" nhìn thấy được không cần cuộn ở 360×640; từ 1024 px lưới rộng ≥ 55% và lưới cùng cột bên phải rộng ≥ 90% chiều rộng cửa sổ.
- NFR-10: Privacy: 0 trường vé, lần mua, kết quả hay xu của một HV được gửi tới thiết bị của HV khác hoặc của GV và 0 số trúng thưởng của một workspace được gửi tới thiết bị của workspace khác, kiểm chứng bằng kiểm thử tự động bao phủ 100% màn hình S09, S10, S12, S24 – S28, T01, T04, T11, T15, T23 – T28 với ít nhất 2 HV có vé ở ít nhất 2 workspace; 100% lần GV mở S28 trong kiểm thử nhận A05.
- NFR-11: Observability: 100% lần mua, từ chối mua (kèm lý do), lần quay số (workspace, ngày, thời điểm thực hiện, đúng giờ hay quay muộn, số vé, số vé trúng), cộng thưởng và xóa dữ liệu khi HV bị xóa được ghi nhật ký có cấu trúc gồm thời điểm, mã HV (nếu có), mã workspace, loại thao tác, số xu (nếu có) và kết quả, không chứa họ tên hay email, truy vết được trong ≥ 90 ngày; số trúng thưởng chỉ được ghi sau khi lần quay số hoàn tất; lần quay số và vé được giữ ≥ 90 ngày để giải đáp thắc mắc (trừ khi HV bị xóa — AC-15.5).

## 7. Key Entities

- **Số may mắn** — một số nguyên từ 1 đến 100, hiển thị bằng chữ Hán giản thể và pinyin có dấu thanh theo bảng dưới
  (AC-3.1, AC-3.2), không bao giờ bằng chữ số Ả Rập trên màn hình (AC-3.3). Cố định cho mọi HV và workspace, không ai sửa.
- **Lần quay số** — của một workspace và một ngày (giờ Việt Nam): thời điểm quay = 20:00:00 giờ Việt Nam của ngày đó;
  trạng thái (đang mở = nhận mua; đang quay = thời điểm quay đã qua, chưa có kết quả; đã hoàn tất); 10 số trúng thưởng
  khác nhau (chỉ có khi đã hoàn tất — AC-10.3); thời điểm hoàn tất; có quay muộn hay không (AC-10.6). Đúng một lần mỗi
  workspace mỗi ngày (AC-10.1); không sửa sau khi hoàn tất (AC-10.5). **Lần quay số đang mở** = lần có thời điểm quay kế
  tiếp (AC-6.1); **lần quay số gần nhất** = lần có thời điểm quay gần nhất đã qua ("Kết quả mới nhất" — AC-12.1, AC-12.2).
- **Vé** — một số may mắn HV đã mua cho một lần quay số: HV, workspace, lần quay số, số, lần mua, kết quả (chờ quay /
  "Trúng" / "Trượt"). Mỗi HV nhiều nhất một vé cho mỗi số và nhiều nhất 10 vé cho mỗi lần quay số (AC-8.2, AC-8.3,
  AC-8.5). Nhiều HV có thể có vé cùng một số cho cùng một lần quay số (vé không độc quyền). Không hủy, không chuyển
  (AC-13.4).
- **Lần mua** — một lần "Xác nhận mua" được hệ thống ghi nhận: HV, lần quay số, 1 – 10 số, tổng = số số × 100 xu,
  thời điểm hệ thống nhận; trừ xu một lần bằng một giao dịch; tất cả hoặc không gì (AC-7.3, AC-8.1 – AC-8.4).
- **Giao dịch xu (017)** — thêm hai loại: "Mua số may mắn ({n} số)" (trừ {n × 100} xu, gắn với một lần mua) và "Trúng số
  may mắn ({k} số)" (cộng {k × 1.000} xu, gắn với một HV trong một lần quay số) (AC-13.1). Ví, số dư, "Lịch sử xu" thuộc
  017.
- **Đã xem kết quả** — với mỗi HV và mỗi lần quay số HV có vé: HV đã thấy hộp kết quả của lần đó hay chưa, chung cho mọi
  thiết bị (AC-12.4).
- **Đã đọc cách chơi** — với mỗi tài khoản HV: đã đóng hộp "Cách chơi" tự mở lần đầu hay chưa, chung cho mọi thiết bị
  (AC-14.1).
- **Bảng "100 số may mắn" (nguyên văn — AC-3.1, AC-3.2):** số = hàng + cột (ví dụ hàng 30, cột +8 → 38 → 三十八
  sānshíbā). Quy tắc: 1 – 10 là một chữ; 11 – 19 là 十 + đơn vị; 20, 30 … 90 là chữ số hàng chục + 十; 21 – 99 (không
  tròn chục) là chữ số hàng chục + 十 + đơn vị; 100 là 一百; luôn dùng 二, không dùng 两. Pinyin chữ thường, viết liền một
  từ, có dấu cách âm "'" trước "èr" khi không đứng đầu, mỗi âm tiết giữ thanh gốc; ngoại lệ duy nhất là 一百 yìbǎi (biến
  điệu của 一 trước thanh 3, cách viết thường dùng trong giáo trình HSK).

  | Hàng | +1 | +2 | +3 | +4 | +5 | +6 | +7 | +8 | +9 | +10 |
  |------|----|----|----|----|----|----|----|----|----|-----|
  | 0 | 一 yī | 二 èr | 三 sān | 四 sì | 五 wǔ | 六 liù | 七 qī | 八 bā | 九 jiǔ | 十 shí |
  | 10 | 十一 shíyī | 十二 shí'èr | 十三 shísān | 十四 shísì | 十五 shíwǔ | 十六 shíliù | 十七 shíqī | 十八 shíbā | 十九 shíjiǔ | 二十 èrshí |
  | 20 | 二十一 èrshíyī | 二十二 èrshí'èr | 二十三 èrshísān | 二十四 èrshísì | 二十五 èrshíwǔ | 二十六 èrshíliù | 二十七 èrshíqī | 二十八 èrshíbā | 二十九 èrshíjiǔ | 三十 sānshí |
  | 30 | 三十一 sānshíyī | 三十二 sānshí'èr | 三十三 sānshísān | 三十四 sānshísì | 三十五 sānshíwǔ | 三十六 sānshíliù | 三十七 sānshíqī | 三十八 sānshíbā | 三十九 sānshíjiǔ | 四十 sìshí |
  | 40 | 四十一 sìshíyī | 四十二 sìshí'èr | 四十三 sìshísān | 四十四 sìshísì | 四十五 sìshíwǔ | 四十六 sìshíliù | 四十七 sìshíqī | 四十八 sìshíbā | 四十九 sìshíjiǔ | 五十 wǔshí |
  | 50 | 五十一 wǔshíyī | 五十二 wǔshí'èr | 五十三 wǔshísān | 五十四 wǔshísì | 五十五 wǔshíwǔ | 五十六 wǔshíliù | 五十七 wǔshíqī | 五十八 wǔshíbā | 五十九 wǔshíjiǔ | 六十 liùshí |
  | 60 | 六十一 liùshíyī | 六十二 liùshí'èr | 六十三 liùshísān | 六十四 liùshísì | 六十五 liùshíwǔ | 六十六 liùshíliù | 六十七 liùshíqī | 六十八 liùshíbā | 六十九 liùshíjiǔ | 七十 qīshí |
  | 70 | 七十一 qīshíyī | 七十二 qīshí'èr | 七十三 qīshísān | 七十四 qīshísì | 七十五 qīshíwǔ | 七十六 qīshíliù | 七十七 qīshíqī | 七十八 qīshíbā | 七十九 qīshíjiǔ | 八十 bāshí |
  | 80 | 八十一 bāshíyī | 八十二 bāshí'èr | 八十三 bāshísān | 八十四 bāshísì | 八十五 bāshíwǔ | 八十六 bāshíliù | 八十七 bāshíqī | 八十八 bāshíbā | 八十九 bāshíjiǔ | 九十 jiǔshí |
  | 90 | 九十一 jiǔshíyī | 九十二 jiǔshí'èr | 九十三 jiǔshísān | 九十四 jiǔshísì | 九十五 jiǔshíwǔ | 九十六 jiǔshíliù | 九十七 jiǔshíqī | 九十八 jiǔshíbā | 九十九 jiǔshíjiǔ | 一百 yìbǎi |

- **Bảng "Cách chơi" (nguyên văn — AC-14.1, AC-14.2):**

  | # | Nội dung |
  |---|----------|
  | 1 | Chọn từ 1 đến 10 số trong 100 số may mắn viết bằng chữ Hán. Mỗi số giá 100 xu. |
  | 2 | Mỗi ngày lúc 20:00, hệ thống quay ngẫu nhiên 10 số trúng thưởng. Mọi học viên của giáo viên bạn có cùng kết quả. |
  | 3 | Mỗi số bạn mua trùng với một số trúng thưởng nhận 1.000 xu (gấp 10 lần giá số). Xu thưởng được cộng tự động vào ví. |
  | 4 | Số mua từ 20:00 trở đi thuộc lần quay số ngày hôm sau. Mỗi lần quay số bạn mua tối đa 10 số, mỗi số một lần. |
  | 5 | Xu đã dùng để mua số không được hoàn lại. Cửa hàng số may mắn chỉ dùng xu trong trò chơi, không dùng tiền thật. |

- **Câu chữ giao diện (nguyên văn; {n}, {m}, {b}, {k}, {s} là số; ngày "dd/MM/yyyy", giờ "HH:mm" giờ Việt Nam):**

  | Chỗ | Câu chữ | AC |
  |-----|---------|----|
  | S26 (019) | tên lơ lửng / mục "Cửa hàng số may mắn" (thẻ 2D: bỏ V26-96) · mô tả "Chọn số may mắn bằng tiếng Trung, quay số lúc 20:00 mỗi ngày." · dòng menu "Chỉ đường" "Số may mắn" | AC-2.1, AC-2.3, AC-2.5 |
  | Thanh trên S28 | "Cửa hàng số may mắn" · "Quay lại" · "Số dư: {n} xu" · "Lịch sử quay số" · "Cách chơi" | AC-1.1 |
  | Lần quay số | "Quay số lúc 20:00" · "Hôm nay · {dd/MM/yyyy}" / "Ngày mai · {dd/MM/yyyy}" · "Còn {hh:mm:ss}" | AC-6.2 |
  | Lưới, thanh chọn số | "Chọn số may mắn" · "Đã chọn {n}/{m}" · "Tổng: {n × 100} xu" · "Mua" · "Mỗi lần quay số bạn chỉ mua được tối đa 10 số." · "Bạn đã mua {b}/10 số cho lần quay số này." · "Bạn đã mua đủ 10 số cho lần quay số này. Hãy chờ kết quả lúc 20:00." · "Bạn cần thêm {x} xu để mua các số đã chọn." · "Bạn cần ít nhất 100 xu để mua một số. Chơi trò chơi để nhận thêm xu." | REQ-4, REQ-5, AC-7.4, AC-7.5 |
  | Tên đọc được | "Số {n}" + chữ Hán + pinyin + "Đã chọn" / "Đã mua" / "Trúng" / "Trượt" | AC-3.4 |
  | Hộp xác nhận | "Xác nhận mua số" · "Lần quay số: 20:00 · {dd/MM/yyyy}" · "{n} số × 100 xu = {n × 100} xu" · "Mỗi số trúng nhận 1.000 xu." · "Xu được trừ ngay khi xác nhận và không được hoàn lại." · "Hủy" · "Xác nhận mua" | AC-7.1 |
  | Kết quả mua | "Đã mua {n} số cho lần quay số 20:00 · {dd/MM/yyyy}." · "Bạn không đủ xu để mua các số này." · "Một số bạn chọn đã được mua trước đó cho lần quay số này. Danh sách đã được cập nhật." · "Mỗi lần quay số bạn chỉ mua được tối đa 10 số. Bạn còn mua được {m} số." · "Lần quay số ngày {dd/MM/yyyy} đã đóng lúc 20:00. Hãy mua lại cho lần quay số ngày {dd/MM/yyyy}." · "Chưa mua được. Vui lòng thử lại." | AC-7.3, REQ-8 |
  | Vé của tôi | "Vé của tôi" · "Lần quay số 20:00 · {dd/MM/yyyy}" · "{b}/10 số · {b × 100} xu" · "Bạn chưa mua số nào cho lần quay số này." | REQ-9 |
  | Kết quả mới nhất | "Kết quả mới nhất" · "Quay số 20:00 · {dd/MM/yyyy}" · "Số trúng thưởng" · "Số của bạn" · "Trúng" · "Trượt" · "Bạn trúng {k} số: +{k × 1.000} xu" · "Lần này bạn chưa trúng số nào." · "Bạn không mua số nào ở lần quay số này." · "Đang quay số…" · "Chưa có lần quay số nào. Lần quay số đầu tiên lúc 20:00 · {dd/MM/yyyy}." · "Quay muộn lúc {HH:mm} ngày {dd/MM/yyyy}" | AC-10.6, AC-12.1 – AC-12.3 |
  | Hộp kết quả | "Kết quả quay số 20:00 · {dd/MM/yyyy}" · "Chúc mừng! Bạn trúng {k} số." · "+{k × 1.000} xu đã được cộng vào ví." · "Lần này bạn chưa trúng số nào. Chúc bạn may mắn lần sau!" · "Đóng" | AC-12.4 |
  | Lịch sử quay số | "Lịch sử quay số" · "+{k × 1.000} xu" · "Không trúng" · "Bạn không mua số nào." · "Chưa có lần quay số nào." · "Đóng" | AC-12.5, AC-12.6 |
  | Cách chơi | "Cách chơi" · 5 dòng của bảng "Cách chơi" · "Tôi đã hiểu" | REQ-14 |
  | Lỗi tải | "Không tải được Cửa hàng số may mắn. Vui lòng thử lại." · "Thử lại" | AC-1.6 |
  | "Lịch sử xu" (017) | "Mua số may mắn ({n} số)" · "Trúng số may mắn ({k} số)" | AC-13.1 |

- **Công trình "Cửa hàng số may mắn" trên S26 (bổ sung bảng "Công trình trên bản đồ" của 019 §7 — AC-2.1 – AC-2.4):**
  đứng ngay sau 6 công trình #1 – #6 của 019 (#7; sau nó là các công trình của 022, 024 rồi #18, #19 của 019); loại "Cửa
  hàng số may mắn (021, S28)"; mô tả ngắn như bảng câu chữ; khi chọn: mở S28 ngay (không màn hình đang tải, không sảnh
  chờ); vị trí — là tiêu chí kiểm thử: một khối phố riêng ở phía đông nam công viên trung tâm, ngay phía nam khối của
  "Nhà sinh hoạt cộng đồng" (#18), bên ngoài lô Khu trò chơi, trên khối không có nhà hay công trình nào khác; cửa hiệu hai
  tầng ở phía trước khối, mặt tiền và cửa quay về phía nam ra con phố ở cạnh nam của khối (như mọi công trình chính —
  V26-81), điểm trước cửa trên vỉa hè, đi từ quảng trường tới đó ≤ 8 giây; phía sau cửa hiệu là một khu vườn nhỏ (vật
  cản). Hình gợi ý (chỉ định hướng thiết kế, V26-74): hai tầng tường đỏ có đai và trụ ốp vàng, mặt tiền kính dưới mái hiên
  sọc đỏ – trắng, cửa viền vàng, hai đèn lồng đỏ đung đưa, bảng hiệu sáng 幸运数字 viền bóng đèn, gờ mái vàng, hai đồng xu
  vàng lớn ở hai góc trước của mái và một lồng quay số bằng các vòng vàng với bóng nhiều màu quay chậm trên mái (đứng yên
  khi giảm chuyển động); vườn sau có hai cây anh đào và luống hoa; chỉ có chữ Hán trên công trình, không có chữ số Ả Rập;
  có **điểm trước cửa** như mọi công trình của 019. (Sửa 2026-12-03, V26-95 theo V26-74, V26-76, V26-81; trước đó: liền kề
  "Cửa hàng" (#3) trên cùng con phố, mái hiên đỏ – vàng, đèn lồng đỏ, biển hiệu có một chữ số Hán.)
- **Dòng "Số may mắn" của menu "Chỉ đường" (bổ sung bảng "Điểm đến chỉ đường" của 019 §7 — AC-2.5, AC-2.6):** dòng cấp
  trên cùng thứ 4 của 8 (sau "Công viên", trước "Giao tiếp"; không thuộc nhóm nào — Sửa 2026-12-03, V26-90; trước đó: #6); tên
  ngắn "Số may mắn"; biểu tượng 3D: cửa hiệu "Cửa hàng số may mắn"; điểm đích: điểm trước cửa của công trình đó; loại:
  công trình — làm nổi bật khi đi tới, tới nơi quay về phía cửa, không mở gì.
- Tham chiếu (không thuộc module này): ví xu, giao dịch, "Lịch sử xu", giới hạn 300 xu / ngày của trò chạy (017); cược
  và tiền thắng AI là triệu phú (018); S26, công trình, nhân vật đi bộ, danh sách tương đương, menu "Chỉ đường", màn hình lỗi
  khi không hiển thị được hình 3D (019; bản 2D đã bỏ — V26-96); nhân vật chibi (011); tài khoản HV, khóa, xóa, A01, A05 (001).

## 8. Edge Cases & Error Handling

- **Ranh giới 20:00:** yêu cầu mua tới hệ thống lúc 19:59:59,9 → thuộc lần của hôm nay (AC-10.4); lúc 20:00:00,0 hay sau
  → bị từ chối với "Lần quay số ngày … đã đóng lúc 20:00. Hãy mua lại …", không trừ xu (AC-8.4). Mở hộp xác nhận lúc
  19:59:50 rồi để đó qua 20:00 → đồng hồ chuyển sang ngày mai (AC-6.3); "Xác nhận mua" bị từ chối vì hộp ghi lần đã đóng.
  Đồng hồ thiết bị sai → không ảnh hưởng (AC-6.2, NFR-4).
- **Mua từ 20:00 trở đi:** thuộc lần quay số ngày hôm sau (AC-6.1); "Hôm nay" thành "Ngày mai"; 10 vé của ngày hôm sau
  tính riêng (đã mua đủ 10 vé hôm nay không chặn việc mua cho ngày mai).
- **Đúng 100 xu:** mua được 1 số → "Số dư: 0 xu". 99 xu: chọn được, "Mua" tắt với "Bạn cần thêm 1 xu …" (AC-7.4); khi
  chưa chọn ô nào: "Bạn cần ít nhất 100 xu …" (AC-7.5). Có 350 xu và chọn 4 số: "Bạn cần thêm 50 xu …".
- **Đã có 7 vé:** "Đã chọn 0/3", "Bạn đã mua 7/10 số …"; chọn ô thứ 4 → "Mỗi lần quay số bạn chỉ mua được tối đa 10 số."
  (AC-5.3). Máy khác vừa mua thêm 2 → mua 3 bị từ chối "… Bạn còn mua được 1 số." (AC-8.3).
- **Mua lần lượt:** 3 số lúc 09:00 rồi 4 số lúc 18:00 cho cùng lần quay số → 7 vé, 2 giao dịch "Mua số may mắn (3 số)",
  "Mua số may mắn (4 số)".
- **Hai thiết bị, cùng một số:** máy A mua 三十八, máy B (chưa tải lại) mua 三十八 và 四十 → máy B bị từ chối toàn bộ, 三十八
  thành "Đã mua", 四十 vẫn được chọn (AC-8.2); không có vé 四十 nào được ghi cho tới khi HV mua lại.
- **Bấm "Xác nhận mua" nhiều lần / mạng chập chờn:** trừ nhiều nhất một lần (AC-8.5). Mất kết nối sau khi hệ thống đã ghi
  lần mua: S28 hiển thị "Chưa mua được…" rồi, khi có lại kết nối, số dư và "Vé của tôi" đúng như đã ghi (AC-8.6); HV mua
  lại cùng các số → bị từ chối theo AC-8.2, không trừ lần hai.
- **Số trúng thưởng không độc quyền:** Minh Anh và Thu Hà cùng mua 三十八 và 三十八 trúng → mỗi người nhận 1.000 xu; không
  ai biết người kia đã mua (AC-15.1).
- **Trúng nhiều số:** 3 vé trúng → một giao dịch "Trúng số may mắn (3 số) +3.000 xu" (AC-11.2); 10 vé trúng cả 10 → +10.000
  xu. Không trúng → không có giao dịch nào (AC-13.1).
- **HV không mở S28 nhiều ngày:** thưởng vẫn được cộng đúng giờ (AC-11.2); lần mở sau thấy hộp kết quả của lần quay số
  gần nhất có vé (AC-12.4); các lần trước trong "Lịch sử quay số" (AC-12.5).
- **Mở S28 lúc 20:00:30 khi lần quay số chưa hoàn tất:** "Kết quả mới nhất" hiển thị "Đang quay số…" và các vé của HV,
  không có nhãn (AC-12.2); "Vé của tôi" của lần mới trống (AC-9.2); kết quả hiện tự động khi xong (≤ 30 giây — NFR-3).
- **Hệ thống ngừng từ 19:30 tới 21:10:** không ai mua được trong lúc ngừng; lần quay số 20:00 được thực hiện trước 21:15
  với các vé mua trước 19:30, kèm "Quay muộn lúc 21:1x ngày …" (AC-10.6); lần mua sau 21:10 thuộc ngày hôm sau. Ngừng
  qua hai ngày → hai lần quay số bị lỡ được thực hiện theo thứ tự, mỗi lần một lần.
- **Việc trả thưởng bị ngắt giữa chừng:** chạy tiếp mà không cộng hai lần, không đổi số trúng thưởng (AC-10.5, NFR-5).
- **Workspace mới tạo lúc 21:00:** "Chưa có lần quay số nào. Lần quay số đầu tiên lúc 20:00 · {ngày mai}." (AC-12.3);
  HV vẫn mua được cho lần đó.
- **Ngày không ai mua:** vẫn có lần quay số và 10 số trúng thưởng (AC-10.1); "Lịch sử quay số" ghi "Bạn không mua số
  nào." (AC-12.5).
- **"Lịch sử quay số" khi mới có 3 lần:** liệt kê 3 lần; sau 10 ngày chỉ 7 lần gần nhất (AC-12.5).
- **Tài khoản kích hoạt sau một số lần quay số:** vẫn thấy các lần quay số trước của workspace với "Bạn không mua số nào."
- **HV bị khóa lúc 19:00 với 5 vé:** vé vẫn được quay, thưởng vẫn cộng vào ví (AC-15.4); mở khóa → thấy kết quả.
  **HV bị xóa lúc 19:00:** vé không được quay, không có thưởng, dữ liệu bị xóa trong 24 giờ (AC-15.5).
- **Đường dẫn trực tiếp:** chưa đăng nhập → A01 → S28 (AC-1.3); GV → A05 (AC-1.4); HV mở đường dẫn tới vé hay lần quay
  số của người khác / workspace khác → A05 (AC-15.3). "Quay lại" khi S28 mở bằng đường dẫn → S26 (AC-1.5).
- **Đóng hộp "Cách chơi" lần đầu bằng Esc:** coi như "Tôi đã hiểu" (AC-16.3); không tự hiện lại (AC-14.1). Lần đầu mở S28
  thì chưa có vé nên không có hộp kết quả cùng lúc.
- **Hộp kết quả trên hai thiết bị:** đã thấy trên điện thoại thì máy tính không hiện lại (AC-12.4).
- **Cửa sổ 768 – 1023 px (máy tính bảng):** lưới 10 × 10, bố cục một cột (AC-4.2, AC-4.5). Điện thoại cầm ngang (640 px):
  lưới 5 × 20.
- **Số dư rất lớn (ví dụ 1.250.000 xu):** hiển thị đủ chữ số với dấu chấm, không cuộn ngang (AC-1.1, NFR-9).
- **Thao tác quay lại của trình duyệt khi đang có hộp xác nhận mở:** rời S28 về S26, không mua, bỏ số đang chọn (AC-1.5).
- **Nhiều thao tác ví cùng lúc (V26-96, sau lỗi QA TC-079):** 20 yêu cầu mua số song song, hay mua số cùng lúc với mua
  món (017) / đặt cược (018) → mỗi yêu cầu nhận đúng kết quả đã ghi (thành công hoặc từ chối theo REQ-8), không bao giờ
  "lỗi hệ thống" cho một lần mua đã trừ xu (AC-8.5, AC-13.2). Nếu một thao tác ví trước đó của HV còn dở, lần quay số 20:00
  vẫn hoàn tất đúng hạn — phần dở được hoàn tất trước khi trả thưởng, lần quay số của workspace không bao giờ dừng mãi ở
  "Đang quay số…" (AC-10.1, AC-12.2, NFR-3).
- **Không hiển thị được hình 3D trên S26 (V26-96):** S26 hiện màn hình lỗi của 019, không có bản 2D hay thẻ "Cửa hàng số
  may mắn"; S28 mở bằng đường dẫn trực tiếp vẫn dùng đầy đủ (S28 không dùng hình 3D) (AC-2.3).
- **Nhiệm vụ "Mua số may mắn" của 023 (V26-89):** mua 1 số → nhiệm vụ "Hoàn thành", thông báo "Hoàn thành nhiệm vụ "Mua
  số may mắn"! …" hiện ở cạnh trên S28 trong khi "Đã mua …" vẫn hiện (AC-7.6); mua thêm lần nữa cùng ngày → không có thông
  báo thứ hai (023 AC-12.5); yêu cầu gửi lại sau khi mất mạng hay lần mua bị từ chối → không báo cho 023; HV không có
  nhiệm vụ đó hôm nay → không có thông báo, việc mua không đổi. Xu thưởng nhiệm vụ chỉ cộng khi HV chọn "Nhận thưởng" trên
  S26 (023), không phải trên S28.

## 9. Out of Scope

- Tiền thật, nạp hay mua xu bằng tiền, đổi xu ra tiền hay quà ngoài trò chơi (017 AC-7.8 vẫn đúng: không có cách nạp xu).
- GV cấu hình giá, mức thưởng, số số trúng thưởng, giờ quay số, giới hạn vé; GV xem vé, kết quả hay thống kê của HV; màn
  hình GV cho Cửa hàng số may mắn.
- Công bố người trúng hay số trúng thưởng trong "Kênh chung" hay thành phố trực tuyến (020); bảng xếp hạng người trúng;
  cho biết bao nhiêu người mua / trúng một số; chia sẻ kết quả.
- Phát âm (âm thanh) của số; luyện nghe / đọc số; câu hỏi về số; nhạc nền hay hiệu ứng âm thanh của S28.
- Khoảng số khác 1 – 100; số nhiều chữ số kiểu xổ số (ví dụ 2 – 6 chữ số); nhiều giải với mức thưởng khác nhau; giải độc
  đắc dồn tích; số không trúng được hoàn một phần.
- Mua trước cho nhiều lần quay số, mua định kỳ tự động, "Chọn ngẫu nhiên" (máy chọn hộ), "Bỏ chọn tất cả", lưu bộ số yêu
  thích.
- Hủy vé, đổi số, hoàn xu (kể cả khi mất mạng), chuyển vé hay xu cho người khác.
- Hoạt ảnh / chương trình quay số trực tiếp, đồng hồ quay số kiểu truyền hình; gian hàng 3D cho S28 (S28 là màn hình 2D,
  không có hình 3D, nên V26-96 không đổi S28).
- Bản 2D của S26 và thẻ "Cửa hàng số may mắn" trên đó (bỏ 2026-12-04, V26-96).
- Thông báo kết quả qua email, thông báo đẩy hay huy hiệu ngoài S28 (ví dụ nhãn "Có kết quả mới" trên công trình của S26).
- Cách để HV tự kiểm chứng tính ngẫu nhiên (ví dụ công bố mã băm trước giờ quay); kiểm toán bên ngoài.
- Giới hạn số lần quay số mỗi tuần, giới hạn xu thưởng hay biện pháp hạn chế lạm phát xu ngoài 10 vé mỗi lần quay số (theo
  dõi 8 tuần theo §2).
- Nút giỏ hàng "Cửa hàng" và thanh đầu trang HV trên S28 (S28 toàn cửa sổ); "Lịch sử xu" trên S28 (đã có trên S26).

## 10. Assumptions & Dependencies

Quyết định của stakeholder được dùng: D1 (workspace riêng của mỗi GV), V14-1 / V15 (Tự học chỉ cho HV, không cần lớp,
riêng tư, không vào xếp hạng hay dashboard), V26-25 / V26-33 (ví xu, "Lịch sử xu" của 017), V26-34 (018 — tiền lệ cược /
thưởng trên ví 017, không tính vào giới hạn 300 xu / ngày), V26-44 – V26-50 (019 — S26, công trình, nhân vật đi bộ, menu
"Chỉ đường" 5 dòng), **V26-53** (2026-11-09: module 021 — bốn quyết định của chủ dự án và các giả định ở §12), và —
làm trong mã trước, đưa vào spec ở **V26-95** (2026-12-03, §12) — **V26-74** (cửa hàng sang khối phố riêng phía đông nam
công viên, xây lớn hơn), **V26-76** / **V26-81** (các công trình chính quay về trung tâm, rồi rút lại: mặt tiền về phía
nam), **V26-89** (lần mua báo cho Nhiệm vụ hằng ngày 023, thông báo trên S28), **V26-90** (menu "Chỉ đường" 8 dòng cấp
trên cùng, "Số may mắn" thứ 4); và **V26-96** (2026-12-04, §12: các màn hình Giải trí không còn bản 2D — bỏ thẻ 2D của
công trình #7; S28 không đổi).

Phụ thuộc module:

- **017** — ví xu (số dư nguyên không âm, chống trừ hai lần như việc mua món), giao dịch, "Lịch sử xu". 021 thêm hai loại
  giao dịch (AC-13.1). **Cần sửa ở lần đổi spec 017 kế tiếp (không sửa trong phiên này — 017 đang được xây dựng / đã duyệt):**
  AC-7.8 ("chỉ cộng xu qua lượt chơi … trừ xu chỉ qua việc mua") phải cho phép mua số và tiền thưởng của 021 (như đã
  cần cho 018); AC-8.4: loại giao dịch thêm "Mua số may mắn ({n} số)", "Trúng số may mắn ({k} số)"; AC-17.5: thêm S28 vào
  các màn hình toàn cửa sổ không có nút giỏ hàng; §7 "Giao dịch xu": hai loại mới; NFR-4 / NFR-5 tính cả việc mua số và
  trả thưởng của 021. Trong lúc chờ, về các điểm này 021 là chuẩn.
- **019** — S26 và mọi thứ trên đó. 021 thêm công trình #7 và dòng menu #6 theo REQ-2; mọi quy tắc khác của 019 (đi bộ,
  góc nhìn, giọt nước, tên lơ lửng, giảm chuyển động; bản 2D đã bỏ — V26-96) áp dụng nguyên vẹn cho chúng. **Cần sửa ở lần đổi spec 019
  kế tiếp (cùng cách 020 ghi tác động; không sửa trong phiên này — 019 đang được xây dựng):** §7 bảng "Công trình trên bản
  đồ" thêm #7 "Cửa hàng số may mắn" (021 §7) và câu "Cửa hàng (#3) … là cửa hiệu bên ngoài lô" thêm #7; AC-4.2 (công
  trình bên ngoài lô: #3 và #7); một AC như AC-7.4 cho #7 (mở S28 ngay, "Quay lại" về S26); AC-2.4 (sảnh chờ S27 của "Cửa
  hàng số may mắn" → A05); AC-12.2 (quay lại từ S28 → điểm trước cửa của #7, quay lưng về cửa); AC-12.7 (3 – 8 giây tới
  cửa công trình xa nhất tính cả #7); §7 bảng "Điểm đến chỉ đường" thêm #6 "Số may mắn" và AC-14.2 "đúng 5 dòng" → 6;
  AC-15.1, AC-15.3, AC-15.5 (điểm đến loại công trình: "Cửa hàng" và "Số may mắn"); NFR-3 (S28 bắt đầu hiển thị p95 ≤ 1
  giây như S24); NFR-4 (tên lơ lửng không chồng, tính cả #7); NFR-10 ("cả 5 điểm đến", "đủ cả 5 dòng" → 6). Trong lúc
  chờ, về công trình #7 và dòng menu #6, 021 là chuẩn; 019 vẫn là chuẩn cho mọi thứ khác trên S26.
- **018** — không phụ thuộc chức năng; dùng chung ví. 018 AC-12.3 (các thao tác ví đồng thời) nên thêm mua số / trả
  thưởng của 021 ở lần đổi spec 018 kế tiếp; 021 AC-13.2 đã bao gồm cược và tiền thắng của 018.
- **020** — không đổi spec: công trình mới là một công trình của bản đồ 019 (vật cản, có điểm trước cửa), nên việc kiểm
  tra lộ trình của 020 (020 NFR-5) theo mặt đi được của 019 tự bao gồm nó; 021 không thêm gì vào thành phố trực tuyến hay
  "Kênh chung" (AC-15.2).
- **011** — không đổi spec (nhân vật chỉ xuất hiện trên S26 theo 019).
- **001** — tài khoản HV (kích hoạt, khóa, xóa), định tuyến theo vai trò, A01, A05. **Không cần đổi spec 001:** vé, lần
  mua, kết quả là dữ liệu tự học của HV, xóa trong 24 giờ theo cơ chế của 001 AC-20.6 (AC-15.5); kế hoạch phải nối việc
  này vào luồng xóa HV của 001.
- **008, 009, 003 – 006** — không phụ thuộc; dữ liệu 021 không vào điểm, tiến độ hay dashboard (AC-15.2).
- **Thứ tự phát hành:** sau 017 (ví) và 019 (S26). Không phụ thuộc 016 (không dùng Kho tự học).
- **023** (V26-89) — mỗi lần mua thành công được báo cho 023 như một lần "Mua số may mắn" (AC-7.6); thông báo hoàn thành
  nhiệm vụ của 023 hiện trên S28. 021 không quyết định nhiệm vụ nào được rút, phần thưởng hay việc "Nhận thưởng" — đó là
  của 023 (023 §7, REQ-12); 023 vẫn riêng tư như 021 (AC-15.2 không đổi).
- **019 — vị trí và menu (V26-74, V26-76, V26-81, V26-90; đưa vào spec ở V26-95):** công trình #7 nay đứng riêng trên khối
  phố phía đông nam công viên, phía nam khối "Nhà sinh hoạt cộng đồng" (#18, V26-69), mặt tiền quay về phía nam như mọi
  công trình chính (V26-76 quay các công trình về phía trung tâm, V26-81 rút lại); menu "Chỉ đường" nay có 8 dòng cấp
  trên cùng với hai dòng nhóm "Công viên" và "Giao tiếp" (V26-90), "Số may mắn" là dòng thứ 4. Các điểm "liền kề Cửa
  hàng", "#6", "6 dòng" ở mục 019 phía trên là lịch sử; 019 cập nhật bảng công trình và bảng "Điểm đến chỉ đường" của nó
  theo V26-95.
- **019 — V26-96 (2026-12-04):** S26 không còn bản 2D; khi không hiển thị được hình 3D, S26 hiện màn hình lỗi "Không tải
  được hình 3D" với "Về trang chủ" (019 quy định). 021 bỏ thẻ 2D của #7 (AC-2.3, AC-2.4, NFR-1), giữ mục của danh sách
  tương đương; mọi chỗ "bản 2D" của 021 ở các mục trên và ở §12 trước 2026-12-04 là lịch sử.
- **`specs/modules.json`**: đăng ký 021 với màn hình S28 (đã làm cùng spec này). **Prototype**
  `specs/screen-flow-design.html` chưa có S28 và chưa có S26 — khi lệch, spec này là chuẩn.
- Mã màn hình S28 là mã S kế tiếp còn trống (S25 thuộc 018, S26 – S27 thuộc 019; T28 thuộc 017 là màn hình GV khác loại).

Giả định và lưu ý cho kế hoạch:

- **Thời gian và kiểm thử:** QA cần công cụ dev / test (chỉ ở môi trường dev / test, không bao giờ ở production) để dời
  đồng hồ của hệ thống qua 20:00, để quan sát lần quay số đang quay / đã hoàn tất, để giả lập lần quay số bị lỡ (hệ thống
  ngừng qua 20:00) và để **đặt trước 10 số trúng thưởng của lần quay số kế tiếp** cho các ca trúng / trượt có thể lặp
  lại; kế hoạch phải nêu cách làm và chứng minh công cụ đặt trước không tồn tại ở production (NFR-6, Hiến chương V).
- **Nguồn ngẫu nhiên và thời điểm quay:** cách lên lịch lần quay số 20:00 cho mọi workspace, cách đảm bảo đúng một lần
  khi có nhiều tiến trình hay khởi động lại (AC-10.1, AC-10.5, AC-10.6) và cách ghi nhận lần mua sát 20:00 (AC-10.4)
  thuộc kế hoạch; MongoDB dùng máy chủ đơn, không có giao dịch nhiều tài liệu (tech.md) — kế hoạch phải giải thích cách
  trừ xu + ghi vé "trong cùng một thao tác" (AC-7.3) và cộng thưởng đúng một lần (AC-11.2).
- **Bố cục lưới trên điện thoại (giả định — §12):** lưới 10 × 10 có chữ Hán (tới 3 chữ) và pinyin (tới 9 chữ cái, ví dụ
  "jiǔshíjiǔ") không đọc được ở 360 px (mỗi ô ≈ 33 px); vì vậy dưới 768 px lưới là 5 cột × 20 hàng (AC-4.2), từ 768 px là
  10 × 10.
- **Lưu ý cho người duyệt (trò chơi may rủi):** Cửa hàng số may mắn là trò chơi may rủi dùng xu trong ứng dụng cho học
  viên có thể là trẻ vị thành niên. Không có tiền thật, xu không mua được bằng tiền và không đổi ra tiền (017 AC-7.8, §9),
  mỗi HV đặt tối đa 1.000 xu mỗi ngày (10 vé), kỳ vọng nhận lại bằng số xu đã mua (không "nhà cái" lấy phần, cũng không
  rút bớt xu khỏi nền kinh tế). Đây là quyết định của chủ dự án (V26-53); người duyệt có thể muốn kiểm tra quy định /
  chính sách nền tảng liên quan tới "xổ số" trước khi lên production, và giá trị học tập chỉ giới hạn ở việc đọc số 1 – 100.

## 11. Open Questions

Không có câu hỏi mở chặn việc lập kế hoạch (2026-11-09). Chủ dự án đã quyết định giờ quay số, số số trúng thưởng, giới hạn
vé và cách hiển thị (§12). Các điểm người duyệt có thể muốn đổi khi duyệt đều là giả định có ghi lý do ở §12, quan trọng
nhất:

- Lưới **5 cột × 20 hàng trên điện thoại** (dưới 768 px) thay cho 10 × 10, vì 10 × 10 có chữ Hán + pinyin không đọc được
  ở 360 px (AC-4.2, NFR-9).
- Yêu cầu mua tới hệ thống **từ 20:00:00 trở đi bị từ chối** (HV mua lại cho ngày hôm sau) thay vì tự chuyển sang lần quay
  số ngày hôm sau — để HV không bao giờ mua cho một ngày khác ngày ghi trong hộp xác nhận (AC-8.4).
- **Lần quay số diễn ra mọi ngày**, kể cả khi không ai mua (AC-10.1); hộp kết quả hiện một lần; hộp "Cách chơi" tự mở lần
  đầu (AC-12.4, AC-14.1).
- Vị trí và tên của dòng menu "Chỉ đường": **dòng cấp trên cùng thứ 4 của 8, "Số may mắn"** (AC-2.5; Sửa 2026-12-03,
  V26-90 — trước đó: dòng cuối (#6)).
- Lưu ý trò chơi may rủi ở §10.

## 12. Clarifications Log

### Session 2026-11-09

Yêu cầu của chủ dự án (canh, 2026-11-09, qua orchestrator, nguyên văn): «tạo thêm một cửa hàng bán số số may mắn — người
chơi lại sẽ liệt kê các con số may mắn (100 con số) bằng tiếng trung — user sẽ chọn và mua bất kỳ 1 hoặc nhiều con số với
giá 100 su mỗi số => trúng thì x10 số su đó lên 100su => 1000». Quyết định V26-53 trong `docs/steering/decisions.md`.

Quyết định của chủ dự án (canh, 2026-11-09, qua orchestrator — đã trả lời, không hỏi lại):

- Q: Quay số khi nào và cho ai? → A: Một lần quay số mỗi workspace mỗi ngày lúc 20:00 giờ Việt Nam, cùng kết quả cho mọi HV của workspace; HV mua số trước giờ quay; tiền thưởng tự động vào ví và HV thấy kết quả khi mở cửa hàng (REQ-6, REQ-10, REQ-11, REQ-12) (source: stakeholder — quyết định 1)
- Q: Bao nhiêu số trúng thưởng? → A: 10 số khác nhau trong 100 số, hệ thống quay ngẫu nhiên → mỗi số mua có 10 % cơ hội; kỳ vọng nhận lại bằng số xu đã mua (AC-10.2, AC-11.3) (source: stakeholder — quyết định 2)
- Q: Giới hạn mua? → A: Tối đa 10 số mỗi HV mỗi lần quay số (≤ 1.000 xu mỗi lần) (AC-5.3, AC-5.5, AC-8.3) (source: stakeholder — quyết định 3)
- Q: Hiển thị số thế nào? → A: Số 1 – 100 viết bằng chữ Hán giản thể (一 … 十 … 三十八 … 一百) với pinyin có dấu thanh bên dưới mỗi số; không hiển thị chữ số Ả Rập; trình đọc màn hình vẫn đọc giá trị của số (tên đọc được chứa số) (REQ-3) (source: stakeholder — quyết định 4)

Giả định do orchestrator đề xuất (người duyệt có thể sửa khi duyệt):

- Q: Module và màn hình? → A: Module mới 021, màn hình mới S28 (S27 thuộc 019, T28 thuộc 017); chỉ HV, thuộc Tự học / Giải trí; riêng tư như 017 / 018: vé và tiền thưởng chỉ HV đó thấy, không cho GV, không vào 008 / 009; số trúng thưởng của ngày mọi HV của workspace đều thấy; GV không có màn hình hay cài đặt nào (REQ-1, REQ-15, AC-13.4) (source: assumption — orchestrator, V26-53 — cùng quy tắc Tự học V15 và tiền lệ 018)
- Q: Lối vào? → A: Công trình mới "Cửa hàng số may mắn" trên S26, ngoài lô Khu trò chơi, cạnh "Cửa hàng", có tên lơ lửng; chạm → nhân vật đi tới cửa → S28; có trong danh sách tương đương và bản 2D (mở ngay); dòng thứ 6 của menu "Chỉ đường" (biểu tượng 3D + tên ngắn, đi tới mà không mở); câu chữ của 019 sửa ở lần đổi spec 019 kế tiếp (danh sách ở §10) (REQ-2) (source: assumption — orchestrator, V26-53 — cửa hàng không phải trò chơi nên đứng cạnh "Cửa hàng" như 019 V26-47 đặt "Cửa hàng"; cùng cách 020 ghi tác động lên 019)
- Q: Màn hình S28? → A: Toàn cửa sổ như S24 / S25 (không thanh tab / thanh bên, "Quay lại" về bản đồ), điện thoại và máy tính; lưới 100 số; chọn / bỏ chọn tới 10 số ("Đã chọn {n}/10", tổng "{n × 100} xu"); số dư; "Mua" → hộp xác nhận liệt kê số và tổng → trừ xu; đồng hồ đếm ngược ("Quay số lúc 20:00"); "Vé của tôi" của lần quay số kế tiếp; 10 số trúng thưởng của lần gần nhất với số của HV đánh dấu trúng / trượt và số xu thưởng; lịch sử 7 lần quay số gần nhất (REQ-1, REQ-4 – REQ-7, REQ-9, REQ-12) (source: assumption — orchestrator, V26-53 — bố cục lưới trên điện thoại sửa bởi product-analyst bên dưới)
- Q: Giá và thưởng? → A: Giá cố định 100 xu mỗi số; mỗi số trúng nhận 1.000 xu (gồm cả tiền mua, lãi 900 xu); nhiều số trúng trong một lần quay số thì nhận cho từng số; tiền thưởng không tính vào giới hạn 300 xu / ngày của trò chạy (như tiền thắng 018); không hủy, không hoàn (AC-7.1, AC-11.2 – AC-11.4, AC-13.4) (source: assumption — orchestrator, V26-53 — đúng "100su => 1000" của chủ dự án)
- Q: Số có độc quyền không, mua lúc 20:00 thì sao? → A: Không độc quyền: nhiều HV có thể giữ cùng một số cho cùng một lần quay số; một HV không mua cùng một số hai lần cho một lần quay số; lần mua tới hệ thống từ 20:00:00 giờ Việt Nam thuộc lần quay số ngày hôm sau — việc mua cho một lần quay số đóng đúng thời điểm quay (AC-6.1, AC-8.2, AC-10.4) (source: assumption — orchestrator, V26-53 — đơn giản, không ai "hết số"; cách xử lý lần mua đã mở hộp trước 20:00 nhưng tới sau 20:00: xem giả định của product-analyst bên dưới)
- Q: Ví xu? → A: Như 018: mua cần số dư ≥ tổng; số dư không bao giờ âm; mỗi lần mua bị trừ đúng một lần (bấm nhiều lần, hai thiết bị); giới hạn 10 vé giữ đúng khi đồng thời; mỗi khoản thưởng cộng đúng một lần; mọi khoản trừ / cộng hiện trong "Lịch sử xu" của 017 với nhãn rõ ràng (REQ-8, REQ-13) (source: assumption — orchestrator, V26-53 — Hiến chương V; xu là tài sản thật của HV trong ứng dụng)
- Q: Hệ thống ngừng lúc 20:00? → A: Lần quay số bị lỡ được thực hiện ngay khi có thể sau đó, với các vé mua trước 20:00 của ngày đó, trả thưởng đúng một lần; số trúng thưởng lấy từ nguồn ngẫu nhiên an toàn mật mã và không ai biết trước giờ quay (không gửi tới thiết bị nào trước 20:00) (AC-10.2, AC-10.3, AC-10.6) (source: assumption — orchestrator, V26-53 — không ai mất vé vì sự cố; công bằng)
- Q: HV bị xóa / bị khóa? → A: Xóa → vé bị xóa cùng dữ liệu của HV; khóa → vé vẫn được quay và trả thưởng (AC-15.4, AC-15.5) (source: assumption — orchestrator, V26-53 — như 018 AC-15.4 / AC-15.5 và 001 AC-20.6)
- Q: Pinyin viết thế nào? → A: Dạng từ điển: 十 shí, 十一 shíyī, 二十 èrshí, 三十八 sānshíbā, 一百 yìbǎi — quy tắc và bảng đủ 100 số ở §7 để QA kiểm tra (AC-3.1, AC-3.2) (source: assumption — orchestrator, V26-53)
- Q: Ngoài phạm vi? → A: Tiền thật, mua xu, công bố người trúng trong "Kênh chung" của 020, phát âm số, cài đặt của GV, khoảng số khác 1 – 100 (§9) (source: assumption — orchestrator, V26-53)

Giả định thêm của product-analyst (người duyệt có thể sửa khi duyệt):

- Q: Lưới 10 × 10 trên điện thoại? → A: Dưới 768 px lưới là 5 cột × 20 hàng (vẫn từ 1 tới 100, trái sang phải, trên xuống); từ 768 px là 10 × 10; mỗi ô ≥ 44 × 44 px, chữ Hán ≥ 18 px, pinyin ≥ 11 px, không chữ nào bị cắt (AC-4.2, NFR-9) (source: assumption — product-analyst, V26-53 — ở 360 px mỗi ô của lưới 10 cột chỉ ≈ 33 px, không chứa nổi 3 chữ Hán và pinyin 9 chữ cái như "jiǔshíjiǔ" ở cỡ đọc được; vùng chạm 44 px là chuẩn của dự án)
- Q: Lần mua đã xác nhận trong hộp ghi lần quay số hôm nay nhưng tới hệ thống sau 20:00:00? → A: Bị từ chối, không trừ xu, "Lần quay số ngày … đã đóng lúc 20:00. Hãy mua lại cho lần quay số ngày …", giữ các số đang chọn; HV mua lại nếu muốn (AC-8.4) (source: assumption — product-analyst, V26-53 — HV không bao giờ bị trừ xu cho một lần quay số khác ngày ghi trong hộp xác nhận; không làm hỏng quy tắc "mua từ 20:00 thuộc ngày hôm sau")
- Q: Mua một phần khi một số không hợp lệ? → A: Không — mỗi lần mua là tất cả hoặc không gì; số đã có vé được đánh dấu "Đã mua" và bỏ chọn để HV mua lại phần còn lại (AC-8.1 – AC-8.3, §7 "Lần mua") (source: assumption — product-analyst, V26-53 — một lần xác nhận đúng một giao dịch, dễ hiểu, dễ kiểm thử)
- Q: "Đã chọn {n}/10" khi đã có vé? → A: Mẫu số là số vé còn mua được: "Đã chọn {n}/{m}", m = 10 − số vé đã có; ô đã mua đánh dấu "Đã mua", không chọn được; thêm dòng "Bạn đã mua {b}/10 số cho lần quay số này." (AC-4.4, AC-5.4, AC-5.5) (source: assumption — product-analyst, V26-53 — "Đã chọn {n}/10" của orchestrator đúng khi chưa có vé, nhưng sẽ sai khi đã có vé)
- Q: Có quay số khi không ai mua? → A: Có, mọi workspace mọi ngày, để mọi HV luôn thấy "số trúng thưởng của ngày" và lịch sử liên tục (AC-10.1) (source: assumption — product-analyst, V26-53 — không tốn gì của HV; kế hoạch có thể tạo kết quả khi cần miễn là không xác định trước thời điểm quay — AC-10.3)
- Q: HV thấy kết quả thế nào? → A: Phần "Kết quả mới nhất" luôn có trên S28 (hiện "Đang quay số…" từ 20:00 tới khi xong); thêm một hộp "Kết quả quay số …" hiện một lần cho mỗi lần quay số HV có vé, chung cho mọi thiết bị; "Lịch sử quay số" là một bảng mở bằng nút, tối đa 7 lần đã hoàn tất kể cả lần mới nhất (REQ-12) (source: assumption — product-analyst, V26-53 — "thấy kết quả khi mở cửa hàng" của chủ dự án; hộp một lần giống bảng kết quả một lần của 018 AC-11.6)
- Q: Lần quay số bị lỡ hiển thị thế nào, bù trong bao lâu? → A: Trong vòng 5 phút sau khi hệ thống chạy lại, theo thứ tự ngày, kèm dòng "Quay muộn lúc {HH:mm} ngày {dd/MM/yyyy}" (AC-10.6, NFR-3) (source: assumption — product-analyst, V26-53 — "ngay khi có thể" thành con số kiểm thử được; dòng "quay muộn" giải thích vì sao tiền thưởng tới trễ)
- Q: Luật chơi? → A: Hộp "Cách chơi" 5 dòng (§7) tự mở lần đầu mỗi tài khoản, mở lại bằng nút "Cách chơi" (REQ-14) (source: assumption — product-analyst, V26-53 — luật may rủi phải rõ trước khi tiêu xu; mục tiêu "Luật dễ hiểu" ở §2; một lần mỗi tài khoản như "Quy tắc trò chuyện" của 020)
- Q: Tên đọc được và chú thích? → A: "Số {n}, {chữ Hán}, {pinyin}" + trạng thái; chữ số chỉ cho trình đọc màn hình, không có chú thích nhìn thấy chứa chữ số (AC-3.3, AC-3.4) (source: assumption — product-analyst, V26-53 — đúng quyết định 4: không hiển thị chữ số Ả Rập nhưng trình đọc màn hình vẫn đọc giá trị)
- Q: Dấu cách âm và biến điệu trong pinyin? → A: Có dấu cách âm "'" trước "èr" khi không đứng đầu (十二 shí'èr) theo quy tắc chính tả pinyin; không ghi biến điệu thanh nào ngoài 一百 yìbǎi mà orchestrator đã nêu (AC-3.2, §7) (source: assumption — product-analyst, V26-53 — quy tắc chính tả pinyin chuẩn; 一 chỉ đứng trước một âm tiết khác trong 一百)
- Q: Dòng menu "Chỉ đường"? → A: Dòng thứ 6 (cuối), tên ngắn "Số may mắn" (ngắn hơn và không trùng phần đầu với "Cửa hàng"), loại công trình như "Cửa hàng"; menu vẫn đủ 6 dòng không cần cuộn ở cửa sổ cao ≥ 640 px (AC-2.5, AC-2.6) (source: assumption — product-analyst, V26-53 — "a 6th row" của orchestrator; thứ tự có thể đổi khi sửa spec 019)
- Q: Bố cục trên máy tính và điện thoại? → A: Từ 1024 px: lưới bên trái, cột bên phải (lần quay số, thanh chọn số, "Vé của tôi", "Kết quả mới nhất"), trải hết chiều rộng; dưới 1024 px: một cột (lần quay số, "Kết quả mới nhất", lưới, "Vé của tôi", nút), thanh chọn số luôn ở cạnh dưới (REQ-4) (source: assumption — product-analyst, V26-53 — chủ dự án nhiều lần yêu cầu không gói nội dung máy tính trong cột hẹp ở giữa (018 AC-6.5, 019 AC-8.3); kết quả lên trước vì HV mở cửa hàng để xem kết quả)
- Q: Công bằng kiểm thử thế nào? → A: Kiểm thử thống kê 10.000 lần quay số và kiểm thử "mọi vé cùng 10 số" (NFR-7); chỉ số theo dõi tỷ lệ thưởng / mua hằng tuần (§2) (source: assumption — product-analyst, V26-53 — "ngẫu nhiên" phải đo được; ngưỡng ±1,5 điểm phần trăm ≈ ±5 độ lệch chuẩn nên không báo động giả)
- Q: Màn hình GV nào cần kiểm tra riêng tư? → A: Như 018: T01, T04, T11, T15, T23 – T28, cùng S09, S10, S12 phía HV (NFR-10) (source: assumption — product-analyst, V26-53 — cùng phạm vi kiểm thử riêng tư của 017 / 018)

### Session 2026-12-03 (V26-95)

Đồng bộ spec với mã đã xây theo quyết định V26-95 (chủ dự án canh, 2026-12-03: «update hết lại tất cả các spec và test case
của tất cả feature và module còn thiếu trước»; chạy không hỏi — headless). Các quyết định dưới đây đã làm trong mã trước
(ghi "Applied in code — spec change pending" ở `docs/steering/decisions.md`); mã là chuẩn khi dòng quyết định và mã khác
nhau. Không AC nào bị bỏ hay đánh số lại.

Quyết định của chủ dự án đưa vào spec:

- Q: Cửa hàng số may mắn đứng ở đâu? → A: Một khối phố riêng ở phía đông nam công viên, ngay phía nam khối "Nhà sinh hoạt cộng đồng", không có nhà nào khác trên khối, xây lớn hơn (hai tầng đỏ – vàng, bảng hiệu 幸运数字, lồng quay số trên mái) để dễ thấy trên bản đồ; cùng tên lơ lửng, cùng dòng "Số may mắn", cùng việc mở S28 và cùng thẻ 2D (AC-2.1, §7) (source: stakeholder V26-74 — «tòa nhà chỗ mua bingo ở đâu tui k thấy nữa» → «tách nó ra tòa nhà riêng đi dễ nhìn thấy trên bản đồ»; mã: `packages/shared/src/city.ts` `LUCKY_BLOCK` x 10 … 20, z 10 … 20)
- Q: Mặt tiền quay về đâu? → A: Về phía nam, ra con phố ở cạnh nam của khối (z = 20), như mọi công trình chính — V26-76 từng quay các công trình chính về phía trung tâm (cửa hàng quay về phía bắc, ra phố z = 10), V26-81 rút lại (AC-2.1, §7) (source: stakeholder V26-76, V26-81 — «revert lại hướng về cùng 1 hướng ra ngoài màn hình như cũ»; mã: `LANDMARK_TURNS.lucky = 0`)
- Q: Dòng "Số may mắn" của menu "Chỉ đường" ở đâu? → A: Một dòng cấp trên cùng, thứ 4 trong 8 dòng cấp trên cùng — Khu trò chơi, Cửa hàng, Công viên, **Số may mắn**, Giao tiếp, Chùa, Nhà sinh hoạt cộng đồng, Trang trại bò sữa —, không thuộc nhóm "Công viên" hay "Giao tiếp"; đi tới cửa như trước (AC-2.5, AC-2.6 không đổi, §7) (source: stakeholder V26-90 — «Phần bản đồ tinh gọn lại …»; mã: `apps/web/src/features/village/village-items.ts` `DESTINATIONS`)
- Q: Mua số có liên quan tới Nhiệm vụ hằng ngày không? → A: Có — mỗi lần mua thành công được hệ thống báo cho 023 như một lần "Mua số may mắn" (nhiệm vụ "Hoạt động" của 023); khi lần mua làm một nhiệm vụ "Hoàn thành", thông báo hoàn thành của 023 hiện trên S28 (AC-7.6 mới) (source: stakeholder V26-89; mã: `lucky.service.ts` `missions.record(… { kind: 'lucky' })` khi lần mua không phải lần gửi lại, `LuckyPage.tsx` `MissionNotice`, `lucky-store.ts` kiểm tra lại nhiệm vụ sau khi mua)

Giả định của product-analyst (người duyệt có thể sửa khi duyệt lại):

- Q: Thứ tự trong danh sách tương đương / thẻ 2D và thứ tự nâng tên? → A: #7, ngay sau 6 công trình #1 – #6 của 019 và trước các công trình của 022; "đứng sau mọi công trình của 019" không còn đúng vì 019 thêm #18 "Nhà sinh hoạt cộng đồng" và #19 "Trang trại bò sữa" ở cuối (V26-69, V26-70) (AC-2.1, AC-2.3) (source: assumption — product-analyst, V26-95 — đúng thứ tự `CITY_ITEM_IDS` / `VILLAGE_ITEMS` của mã)
- Q: "Rất dễ thấy" kiểm thử thế nào? → A: Tiêu chí đo được: khối riêng, không công trình nào khác trên khối, ngoài lô Khu trò chơi, mặt tiền về phía nam, điểm trước cửa trên vỉa hè, đi từ quảng trường tới cửa ≤ 8 giây; hình dáng (hai tầng, bảng hiệu, lồng quay số…) chỉ là gợi ý thiết kế như hình gợi ý cũ (AC-2.1, §7) (source: assumption — product-analyst, V26-95 — dòng quyết định ghi "plaza → door well under 8 s"; giữ cách §7 tách tiêu chí và gợi ý)
- Q: Menu 8 dòng có còn yêu cầu "không cần cuộn ở cửa sổ cao ≥ 640 px" của 021? → A: Không ghi trong 021 nữa — việc menu vừa cửa sổ hay cuộn bên trong thuộc 019 REQ-14 (và 024 AC-3.1, AC-3.3); 021 chỉ quy định dòng "Số may mắn" và vị trí của nó (AC-2.5) (source: assumption — product-analyst, V26-95 — menu nay có dòng nhóm và menu con, số dòng do 019 quyết định; tránh hai spec cùng quy định một ngưỡng)
- Q: Lần mua nào được báo cho 023? → A: Chỉ lần mua thành công được ghi lần đầu; yêu cầu gửi lại của cùng lần mua (AC-8.5) và lần mua bị từ chối không báo; báo đúng một lần, theo thời điểm hệ thống ghi nhận (AC-7.6) (source: assumption — product-analyst, V26-95 — đúng mã: `if (!out.replayed)`)
- Q: Thông báo trên S28 trông thế nào, có che gì không? → A: Là thông báo hoàn thành của 023 (câu chữ, 6 giây, nút "Đóng", hiện nhiều nhất một lần — 023 REQ-12), ở cạnh trên S28, không che thanh chọn số hay hộp đang mở, không lấy tiêu điểm, không chặn thao tác; 021 không đặt câu chữ riêng (AC-7.6, §8) (source: assumption — product-analyst, V26-95 — mã dùng chung `MissionNotice` của 023 như trên các màn hình hoạt động khác)
- Q: Riêng tư và ví có đổi không? → A: Không — nhiệm vụ của 023 riêng tư như 021 (AC-15.2 không đổi); xu thưởng nhiệm vụ chỉ cộng khi HV chọn "Nhận thưởng" trên S26 và thuộc 023, không phải giao dịch của 021 (AC-13.1 không đổi) (source: assumption — product-analyst, V26-95)
- Q: Khác biệt giữa dòng quyết định và mã? → A: Dòng V26-76 ghi cửa hàng "fronts street z = 10" (quay về phía bắc); V26-81 rút lại và mã đặt mặt tiền về phía nam, ra phố z = 20 như dòng V26-74 — spec theo mã (AC-2.1) (source: assumption — product-analyst, V26-95 — mã là chuẩn theo V26-95)

### Session 2026-12-04 (V26-96)

Quyết định V26-96 của chủ dự án (canh, 2026-12-04, nguyên văn): «trường hợp mạng yếu hay tuột FPS gì đó thì hiện tại đang show
bản 2D đúng không, tôi muốn bỏ hẳn luôn chức năng show 2D, và chỉ hiển thị skeleton và thông báo lỗi cho người dùng biết sau đó
có button cho user quay lại trang chính bên ngoài, xóa luôn các code liên quan đến chức năng backup cho 3D bằng 2D để k có dead
code»; đã làm trong mã trước (`docs/steering/decisions.md` V26-96 "Applied in code — spec change pending"). Cùng phiên: các sửa
lỗi QA 2026-12-03 của `docs/bugs/2026-12-04-qa-017-024-fix-plan.md` (F1) đổi hành vi nhìn thấy được. V26-97 không có điểm nào
cho 021. Chạy không hỏi (headless). Không AC nào bị đánh số lại; phần bỏ ghi "(bỏ 2026-12-04, V26-96)".

- Q: Thẻ 2D "Cửa hàng số may mắn" còn không? → A: Không — S26 không còn bản 2D; bỏ thẻ ở AC-2.3, AC-2.4, NFR-1, §7, §3, US-5; giữ mục của danh sách tương đương (thứ 7, mở S28 ngay); khi không hiển thị được hình 3D, S26 hiện màn hình lỗi của 019, không có thẻ nào (§8) (source: stakeholder V26-96; mã: `VillageGrid` đã xóa, `VillagePage.tsx` → `Scene3DError`)
- Q: S28 có đổi không? → A: Không — S28 là màn hình lưới số không dùng hình 3D, không có bản 2D để bỏ; mọi AC của REQ-1, REQ-3 – REQ-16 giữ nguyên ngoài phần ghi rõ dưới đây (§9) (source: stakeholder V26-96 — chỉ các màn Giải trí có hình 3D)
- Q: Mua số đồng thời từng trả lỗi hệ thống dù xu đã bị trừ (QA TC-079) — spec có nói gì? → A: Spec chưa nói rõ phản hồi; AC-8.5 nay ghi: mỗi yêu cầu nhận đúng kết quả hệ thống đã ghi (thành công hoặc từ chối theo REQ-8), không bao giờ báo lỗi hệ thống cho một lần mua đã được ghi; NFR-5 thêm "0 yêu cầu mua số nhận lỗi hệ thống" (source: assumption — product-analyst, V26-96 — đúng hành vi của mã sau sửa F1: lỗi sao chép sổ ví sau khi đã ghi không làm hỏng phản hồi; Hiến chương V)
- Q: Lần quay số có thể bị kẹt bởi một thao tác ví còn dở? → A: Không — AC-10.1 và NFR-3 đã đòi lần quay số hoàn tất đúng hạn; §8 ghi rõ: phần dở của ví được hoàn tất trước khi trả thưởng, lần quay số không dừng mãi ở "Đang quay số…"; không đổi AC (source: assumption — product-analyst, V26-96 — mã: `lucky-draws.ts` gọi `flushPending` cho từng người giữ vé trước khi trả thưởng)
- Q: TC-056 (workspace tạo lúc 21:00) bị chặn — có phải đổi spec? → A: Không — thời điểm tạo workspace lấy theo đồng hồ thật thay vì đồng hồ dev (hạ tầng kiểm thử của 001, fix plan F4); AC-12.3 giữ nguyên, TC-056 vẫn "Bị chặn" kèm ghi chú (source: assumption — product-analyst, V26-96)
