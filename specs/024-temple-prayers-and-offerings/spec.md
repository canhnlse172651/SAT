---
id: 024
slug: temple-prayers-and-offerings
title: Temple prayers and offerings
status: implementing
branch: feat/024-temple-prayers-and-offerings
created: 2026-11-30
updated: 2026-12-09
approved_by: canh
approved_at: 2026-12-09
reopened_reason: V26-103: AC-4.3/4.4/4.5/4.8 viết lại thành AC phủ định (trace gaps)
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
cửa sổ, ngay bên trong **chánh điện** 大雄宝殿 (Sửa 2026-12-08, V26-101; trước đó: S32 mở ở **sân chùa** 3D — cổng bài lâu
牌楼 ba gian, khóm tre hai bên sân, lư hương, đèn đá, mặt tiền chánh điện trên nền đá hai cấp — rồi HV bước vào chánh điện)
có **tượng Phật** trên tòa sen, bàn thờ, hòm công đức và các hàng **bồ đoàn** (蒲团, thảm tròn). HV cho nhân vật **ngồi vào một bồ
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
ở sân chùa S32 (REQ-2, REQ-3, REQ-4, §7; sân chùa S32 bỏ 2026-12-08, V26-101). Bảo tháp, gác chuông và gác trống bỏ khỏi chùa. Chánh điện bên trong, lời cầu
nguyện, cúng dường, chánh điện dùng chung, T29 và riêng tư không đổi.

**Thay đổi V26-68 (chủ dự án, 2026-12-01):** **tượng Phật** trong chánh điện chi tiết và đẹp hơn theo một hình tham khảo
(tượng Phật ngồi tròn trịa kiểu chibi), chủ dự án chốt bản đã dựng: vẫn **màu vàng**, dáng hiền hòa, đầu to và tròn không
má phồng, mắt nhắm, miệng mỉm cười, bạch hào đỏ, **tóc đen** xoắn ốc có nhục kế, **không tóc mái**, tai nhỏ hơi nhô ra với
dái tai dài, thân thon vai hẹp, áo cà sa vàng đậm hở vai phải với dải chéo ngực viền đỏ, chuỗi hạt và vòng tay hạt, ấn
thiền định, hai lòng bàn chân ngửa, tòa sen tám cạnh hai vòng cánh hồng (§7 bảng "Chánh điện" #1). Không AC nào đổi câu
chữ; phần còn lại của chùa không đổi.

**Thay đổi V26-96, V26-97 và quyết định của chủ dự án ngày 2026-12-04:** (1) **bỏ bản 2D** (V26-96) — S32 không còn bản 2D,
S26 không còn thẻ 2D "Chùa"; khi hình 3D không chạy được (thiết bị không có 3D, phần hình 3D không tải được, khung cảnh gặp
lỗi hay mất hình), S32 hiện dưới thanh trên một khung xương, "Không tải được hình 3D", lời giải thích và nút "Về trang chủ"
(S01) (AC-15.1, AC-15.6); (2) **"Chùa" là mục cuối mở một nơi** của danh sách tương đương (V26-97 Q1, AC-2.4); (3) **góc nhìn
mở đầu của "Sân chùa" thấp hơn** — phối cảnh thấp từ phía bên phải cổng, thấy cổng 福, trọn nhân vật và trọn mặt tiền
chánh điện; sau lần đi đầu tiên góc nhìn nâng lên (AC-4.6, AC-4.8 — sân chùa bỏ 2026-12-08, V26-101); trên bản đồ S26 mặt tiền chánh điện nhìn thấy ở cửa sổ
rộng, điện thoại cầm dọc thấy cạnh bên (AC-2.1); (4) các sửa lỗi QA có đổi hành vi được ghi vào spec: HV bị khóa bị từ chối
ở thao tác kế tiếp và về A01 (AC-11.7), nối lại cùng trang giữ chỗ và bồ đoàn (AC-11.8), chạm khuôn viên hai bên chánh điện
không làm gì (AC-5.5), Esc trên "Xác nhận cúng dường" trả tiêu điểm về "Cúng dường {a} xu" (AC-15.3). Không AC nào bị đánh
số lại; phần bỏ ghi "(bỏ 2026-12-04, V26-96)".

**Thay đổi V26-99 (chủ dự án, 2026-12-04 — hiệu năng khu Giải trí; đưa vào spec 2026-12-05):** chủ dự án muốn mọi thao tác
trong khu Giải trí «thật tối ưu và mượt», đặc biệt trên điện thoại, và «không bị hạn chế bất kỳ tính năng nào». Với S32:
(1) **không cắt tính năng khi máy chậm** — chế độ "đứng yên" khi khung hình thấp (AC-15.5: dừng chuyển động trang trí) bị bỏ;
máy chậm chỉ bị hạ **chất lượng hình** từng bậc (độ phân giải vẽ, độ nét bóng, nhịp vẽ vật trang trí), nhân vật vẫn đi bộ,
vẫn lạy 3 lạy, nhân vật của HV khác vẫn đi tới chỗ của họ, khói hương, đèn lồng, khóm tre vẫn chuyển động (AC-15.7; khóm tre đứng yên từ V26-102); giảm
chuyển động vẫn là lựa chọn của HV (AC-15.4); (2) **hình 3D tự phục hồi** — mất hình 3D thì chờ tối đa 3 giây, có lại thì
khung cảnh tiếp tục với nguyên khu vực, chỗ đứng, bồ đoàn, hộp đang mở và sự có mặt trong chánh điện dùng chung (AC-15.8);
phần hình 3D không tải được thì thử lại hai lần, rồi tải lại trang một lần (bản phát hành mới) (AC-15.9); màn hình "Không tải
được hình 3D" chỉ hiện khi phục hồi thất bại (AC-15.1) và mỗi lần hiện được ghi lại cùng lý do (AC-15.10); (3) **ngân sách hiệu
năng** của plan §1 thay ngưỡng cũ (NFR-1, NFR-2, NFR-13), phần hình 3D của S32 tải song song với dữ liệu của chùa; chỗ bản
dựng hôm nay chưa đạt được ghi ở §12 là khoảng cách đã biết, không hạ ngân sách.

**Thay đổi V26-101 và V26-102 (chủ dự án, 2026-12-05; đưa vào spec 2026-12-08):** (1) **S32 mở thẳng bên trong chánh
điện, bỏ sân chùa** (V26-101, nguyên văn: «Khi chọn vào chùa thì đi thẳng vào bên trong luôn bỏ đi phần code chánh điện ,
sảnh bên ngoài») — chọn "Chùa" trên S26 (công trình #17, mục danh sách, dòng "Chỉ đường" không đổi) mở S32 với nhân vật
đứng ngay phía trong cửa chánh điện, quay về tượng Phật, thanh trên ghi "Chánh điện" và bảng dưới bắt đầu bằng "Chạm một
bồ đoàn trống để ngồi xuống lạy Phật." cùng "Ngồi vào bồ đoàn" (AC-4.1, AC-5.4). Bỏ khỏi S32: khung cảnh sân chùa (cổng bài
lâu nhìn từ trong, sân lát đá, lư hương, khóm tre và đèn đá của sân, mặt tiền chánh điện), góc nhìn phối cảnh của sân,
chạm cửa / bậc thềm, nút "Vào chánh điện", "Ra sân chùa", chạm cửa để ra và màn tối dần giữa hai khu vực (AC-4.3, AC-4.4,
AC-4.5, AC-4.8 bỏ — từ 2026-12-09, V26-103, viết lại thành AC phủ định: những thứ đó không còn có; AC-1.1, AC-4.1, AC-4.2, AC-4.6, AC-4.7, AC-5.4, AC-6.7, REQ-11, AC-15.2, AC-15.4, AC-15.7, AC-15.8,
NFR-1, NFR-2, NFR-10, NFR-11, NFR-13 sửa); "Quay lại" rời chùa như trước (AC-1.5). Chánh điện (tượng Phật, bàn thờ, hòm
công đức, cột, 24 bồ đoàn dùng chung, khuôn viên hai bên điện — V26-85), lạy Phật, cầu nguyện, cúng dường, chùa 3D trên
bản đồ S26 (cổng, tre, chánh điện), T29 và nhiệm vụ của 023 không đổi. (2) **Khóm tre không còn đung đưa** (V26-102,
nguyên văn: «Remove code hiệu ứng tre đông đưa đi») — 6 khóm tre ở khuôn viên hai bên chánh điện S32 và 4 khóm tre ở sân
trước của công trình "Chùa" trên S26 đứng yên (cùng hình, cùng chỗ); khói hương, đèn lồng đung đưa, ngọn nến và các chuyển
động khác của bản đồ không đổi (§7, AC-15.4, AC-15.7). Không AC nào bị đánh số lại; phần bỏ ghi "(bỏ 2026-12-08, V26-101)".
**V26-103 (2026-12-09):** bốn AC bỏ (AC-4.3, AC-4.4, AC-4.5, AC-4.8) được viết lại — cùng số — thành AC phủ định kiểm được
(không có "Sân chùa" / "Vào chánh điện", chạm cửa không đưa ra ngoài và không có "Ra sân chùa", không có dòng mời vào chánh điện,
không có góc nhìn phối cảnh) để mỗi AC đều có test case; hành vi của S32 không đổi.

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
  "Ngoại ô phía tây" (dải rừng ngăn phía tây, "Đường lên chùa"), công trình #17 và dòng menu "Chùa" (REQ-2, REQ-3; tác động
  ghi ở §10; Sửa 2026-11-30, V26-67 — trước đó: công trình #17 ở vùng ngoại ô của 022; Sửa 2026-12-03, V26-90 — dòng "Chùa"
  nay là dòng cấp trên cùng thứ 6 của 8, trước đó: dòng #10).
- **Module 023** — Nhiệm vụ hằng ngày (V26-89): mỗi lời cầu nguyện được lưu và mỗi lần cúng dường được trừ xu được báo cho
  023 (nhiệm vụ "Cầu nguyện và cúng dường ở Chùa" / "Cầu nguyện ở Chùa"); thông báo hoàn thành nhiệm vụ của 023 hiện trên
  S32 (AC-8.6, AC-10.7). Việc rút nhiệm vụ, phần thưởng và "Nhận thưởng" thuộc 023.
- **Module 020** — thành phố trực tuyến trên S26; HV rời S26 để vào S32 thì rời thành phố theo 020 AC-1.4; trong chùa HV cùng
  workspace thấy nhau theo thời gian thực theo cùng cách (REQ-11), không có trò chuyện.

## 4. User Stories

- US-1 (P1): Là HV, tôi muốn tìm ngôi chùa ở ngoại ô trên bản đồ, đi bộ tới rồi vào thẳng chánh điện, để trải nghiệm một
  ngôi chùa Trung Hoa.
  - Why this priority: là lối vào và khung cảnh của toàn bộ tính năng.
  - Independent test: 09:00 ngày 01/12/2026, HV Trần Minh Anh mở S26 → chạm công trình "Chùa" ở vùng "Ngoại ô phía tây" →
    nhân vật đi theo "Đường lên chùa" xuyên qua dải rừng phía tây tới cổng bài lâu trong 10 – 18 giây → S32 mở ngay bên
    trong "Chánh điện": nhân vật đứng ngay phía trong cửa, quay về tượng Phật trên tòa sen, trước các hàng bồ đoàn; thanh
    trên ghi "Chánh điện" → "Quay lại" → S26, nhân vật đứng trước cổng chùa. (Sửa 2026-12-08, V26-101; trước đó: S32 mở ở
    "Sân chùa" với nhân vật ngay trong cổng, khóm tre, lư hương, mặt tiền chánh điện → "Vào chánh điện" → màn hình tối dần
    rồi hiện "Chánh điện". Sửa 2026-11-30, V26-67; trước đó: theo "Đường ra ngoại ô", thấy gác chuông, gác trống.)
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
  - Independent test: S26 → "Chỉ đường" → menu có 8 dòng cấp trên cùng, dòng thứ 6 "Chùa" (sau "Giao tiếp") → nhân vật đi
    tới trước cổng chùa, quay về phía cổng, không mở S32. (Sửa 2026-12-03, V26-90; trước đó: menu 10 dòng, dòng 10 "Chùa".)
- US-7 (P2): Là HV, tôi muốn thấy các học viên khác đang ở chùa cùng lúc ngồi trên các bồ đoàn khác.
  - Why this priority: chủ dự án nói "từng ô thảm tròn cho từng user" và đã chọn chánh điện dùng chung (Q-4 = A); việc
    cầu nguyện và cúng dường của từng HV vẫn dùng được khi chưa có phần này.
  - Independent test: Minh Anh và Thu Hà cùng mở S32 → mỗi người thấy nhân vật của người kia
    kèm họ tên, ngồi trên bồ đoàn người đó đã chọn; bồ đoàn đó không chọn được với người còn lại; Minh Anh chọn "Quay lại" → nhân vật của
    Minh Anh biến khỏi S32 của Thu Hà trong ≤ 2 giây và bồ đoàn trống lại.
- US-8 (P2): Là HV dùng bàn phím, trình đọc màn hình, thiết bị yếu hoặc cần giảm chuyển động, tôi muốn dùng đủ mọi chức
  năng của chùa.
  - Why this priority: không loại HV nào khỏi tính năng.
  - Independent test: S32 mở trong chánh điện; Tab tới "Ngồi vào bồ đoàn", Enter → nhân vật ngồi vào bồ đoàn trống gần
    nhất (Sửa 2026-12-08, V26-101; trước đó: Tab tới "Vào chánh điện", Enter → nhân vật vào chánh điện trước); "Cầu nguyện" → tiêu điểm vào tiêu đề hộp; thiết bị không có 3D → "Không tải được
    hình 3D" với nút "Về trang chủ" (Sửa 2026-12-04, V26-96; trước đó: bản 2D có đủ "Lạy Phật", "Cầu nguyện", "Cúng
    dường").

## 5. Functional Requirements

### REQ-1: Access and the full-window screen — Quyền truy cập và màn hình toàn cửa sổ (S32)

<!-- Story: US-1, US-5 · Priority: P1 · Screens: S32, S26, A01, A05 · Sửa 2026-12-08 (V26-101): AC-1.1 tên khu vực luôn là "Chánh điện" -->

- AC-1.1: WHEN HV mở S32 "Chùa" THE SYSTEM SHALL hiển thị S32 ở chế độ toàn cửa sổ — không có thanh tab, thanh bên, thanh đầu trang của HV hay nút giỏ hàng "Cửa hàng" — với nút "Quay lại" ở góc trên bên trái, tiêu đề "Chùa · 寺庙 sìmiào", tên khu vực "Chánh điện" và nút "Lời cầu nguyện của tôi" ở góc trên bên phải (Sửa 2026-12-08, V26-101; trước đó: tên khu vực nhân vật đang ở, "Sân chùa" hoặc "Chánh điện").
- AC-1.2: THE SYSTEM SHALL cho mọi tài khoản HV đã kích hoạt và không bị khóa dùng S32 với cùng chức năng, không đòi hỏi thuộc lớp nào và không phụ thuộc lớp, giáo trình hay trạng thái lớp.
- AC-1.3: IF người chưa đăng nhập mở S32 (kể cả qua đường dẫn trực tiếp) THEN THE SYSTEM SHALL chuyển đến A01 và, sau khi đăng nhập thành công bằng tài khoản HV, mở lại S32.
- AC-1.4: IF tài khoản GV mở S32 (kể cả qua đường dẫn trực tiếp) THEN THE SYSTEM SHALL hiển thị A05 "Không tìm thấy nội dung bạn yêu cầu." và không hiển thị chùa, số dư hay lời cầu nguyện nào.
- AC-1.5: WHEN HV chọn "Quay lại" trên S32 (kể cả khi S32 được mở qua đường dẫn trực tiếp), hoặc dùng thao tác quay lại của trình duyệt / điện thoại khi S32 được mở từ S26 THE SYSTEM SHALL mở S26 "Giải trí" theo AC-2.5, bỏ lời cầu nguyện đang viết mà chưa gửi và số xu cúng dường chưa xác nhận, không ghi lời cầu nguyện và không trừ xu nào.
- AC-1.6: IF không tải được dữ liệu của S32 (dữ liệu của chùa hoặc số dư ví — khi hình 3D không chạy được thì theo AC-15.1) THEN THE SYSTEM SHALL hiển thị "Không tải được Chùa. Vui lòng thử lại." kèm nút "Thử lại" và nút "Quay lại", không hiển thị số dư thay thế và không cho mở "Cầu nguyện" hay "Cúng dường" cho tới khi tải được.

### REQ-2: The temple on the city map — Công trình "Chùa" ở ngoại ô (S26)

<!-- Story: US-1 · Priority: P1 · Screens: S26, S32 · Sửa 2026-11-30 (V26-67): AC-2.1, AC-2.2, AC-2.4 — chùa ở vùng "Ngoại ô phía tây" riêng, tới bằng "Đường lên chùa" xuyên dải rừng phía tây, khuôn viên lớn gấp khoảng hai lần, cổng bài lâu, khóm tre, chánh điện mới; thêm AC-2.7 (kéo, phóng to, góc nhìn trên bản đồ mở rộng) · Sửa 2026-12-04 (V26-96, V26-97, chủ dự án): AC-2.1 mặt tiền chánh điện nhìn thấy ở cửa sổ rộng, điện thoại cầm dọc thấy cạnh bên; AC-2.4 bỏ thẻ 2D, "Chùa" là mục cuối mở một nơi (V26-97 Q1); AC-2.5 bỏ thẻ 2D -->

- AC-2.1: WHILE S26 (019) đang mở trên thiết bị hiển thị được hình 3D THE SYSTEM SHALL hiển thị ở phía tây của thị trấn, bên kia một dải rừng ngăn phía tây, vùng "Ngoại ô phía tây" của §7 — tách khỏi vùng ngoại ô có "Sân bay" và "Ga tàu" (022 §7 "Ngoại ô") và không có công trình nào khác — với đúng một công trình #17 "Chùa" ở cùng vị trí cho mọi HV và mọi workspace, khuôn viên rộng 22 – 26 mét bản đồ và sâu 14 – 18 mét bản đồ, điểm trước cửa cách điểm trước cửa của "Sân bay" và của "Ga tàu" mỗi nơi ít nhất 30 mét bản đồ, với đủ mọi đặc điểm tối thiểu của bảng "Diện mạo chùa trên bản đồ" (§7) và tên "Chùa" lơ lửng ngay phía trên, không chồng lên tên lơ lửng nào khác theo 019 AC-4.6 — trong đó mặt tiền chánh điện quay về "Đường lên chùa" (tường gạch xám có cửa sổ tròn, cửa chính tròn màu đỏ, biển ngang trên cửa của #5) nhìn thấy được ở hướng nhìn bản đồ của cửa sổ rộng từ 1024 px, còn ở cửa sổ cầm dọc (cao hơn 1,1 lần chiều rộng) mà 019 xoay hướng nhìn bản đồ thì chánh điện quay cạnh bên (đầu hồi, mái hai tầng, tường bên) về phía người xem và các chi tiết mặt tiền đó không bắt buộc nhìn thấy (Sửa 2026-11-30, V26-67; trước đó: ở vùng ngoại ô của 022 trên khu đất riêng cạnh "Sân bay" và "Ga tàu", điểm trước cửa cách mỗi nơi ít nhất 12 mét bản đồ. Sửa 2026-12-04, chủ dự án: thêm câu về mặt tiền theo hướng nhìn).
- AC-2.2: THE SYSTEM SHALL nối thị trấn với điểm trước cửa của "Chùa" bằng đúng một lối đi lát đá "Đường lên chùa" — bắt đầu từ đầu phía tây của một con phố của thị trấn hoặc từ bãi cỏ phía tây của thị trấn và xuyên qua dải rừng ngăn phía tây —, tính vào mặt đi được "Đường lên chùa" và bãi cỏ của vùng "Ngoại ô phía tây", tính là vật cản dải rừng ngăn phía tây (trừ "Đường lên chùa"), tường chùa, cổng (trừ điểm trước cửa), chánh điện cùng nền và lan can, khóm tre, cây, đèn đá và lư hương của công trình, và cho nhân vật đi ở tốc độ của 019 AC-12.7 theo lộ trình không dài quá 1,2 lần lộ trình ngắn nhất, sao cho quãng đường từ điểm xuất phát giữa quảng trường tới điểm trước cửa của "Chùa" mất từ 10 đến 18 giây (Sửa 2026-11-30, V26-67; trước đó: lối đi rẽ từ "Đường ra ngoại ô" của 022, vật cản gồm cả các tòa nhà khác và bảo tháp).
- AC-2.3: WHEN HV chạm hoặc nhấp công trình "Chùa" hay một phần ghi ở cột "Phần chọn được" của bảng "Diện mạo chùa trên bản đồ" (§7) mà không kéo quá 10 px THE SYSTEM SHALL cho nhân vật của HV đi tới điểm trước cửa của "Chùa", làm nổi bật công trình trong lúc đi theo 019 AC-12.6, rồi — khi nhân vật tới nơi, hoặc ngay khi nhân vật đã đứng tại đó — mở S32 ngay, không qua màn hình đang tải hay sảnh chờ.
- AC-2.4: THE SYSTEM SHALL có "Chùa" là một mục của danh sách tương đương (019 AC-11.1) của S26, là mục #17 — ngay sau "Sân bay" (#15) và "Ga tàu" (#16) của 022 và là mục cuối cùng của danh sách mở một nơi; sau nó chỉ có hai mục công trình cảnh quan "Nhà sinh hoạt cộng đồng" (#18) và "Trang trại bò sữa" (#19) của 019, không mở gì (019 AC-4.8) —, với mô tả ngắn "Lạy Phật, cầu nguyện và cúng dường ở ngôi chùa ngoại ô.", trong đó chọn mục đó mở S32 ngay mà không cần nhân vật đi tới (Sửa 2026-11-30, V26-67; trước đó: hình 2D cho thấy ít nhất 2 đặc điểm tối thiểu bất kỳ. Sửa 2026-12-03, V26-95; trước đó: đứng sau mọi công trình đã có. Sửa 2026-12-04, V26-97 Q1: "Chùa" là mục cuối mở một nơi. Thẻ "Chùa" của bản 2D của S26 (019 AC-11.3) và hình 2D của chùa — bỏ 2026-12-04, V26-96).
- AC-2.5: WHEN S26 mở do HV quay lại từ S32 (AC-1.5) THE SYSTEM SHALL đặt nhân vật của HV đứng tại điểm trước cửa của "Chùa", quay lưng về phía cổng, ở góc nhìn ban đầu của 019 (mức phóng to 50 %, nhân vật ở giữa cửa sổ), và đặt tiêu điểm vào công trình đó — hoặc vào mục của danh sách tương đương khi S32 được mở từ đó (thẻ của bản 2D — bỏ 2026-12-04, V26-96).
- AC-2.6: WHILE thiết bị yêu cầu giảm chuyển động (019 AC-11.5) hoặc S26 đã dừng chuyển động liên tục (019 AC-11.6) THE SYSTEM SHALL hiển thị đứng yên mọi chi tiết ghi ở cột "Chuyển động trang trí" của bảng "Diện mạo chùa trên bản đồ" (§7) và giữ mọi chức năng của S26.
- AC-2.7: THE SYSTEM SHALL áp dụng các quy tắc kéo, phóng to và góc nhìn của 019 cho toàn bộ bản đồ gồm cả vùng "Ngoại ô phía tây" — kéo tới khi bất kỳ điểm nào bên trong mép bìa rừng, kể cả hai vùng ngoại ô, tới giữa cửa sổ (019 AC-5.1); mức nhỏ nhất (0 %) giữ toàn bộ bản đồ đã mở rộng cùng một dải bìa rừng ở mỗi phía trọn trong cửa sổ; góc nhìn đi theo nhân vật trên cả "Đường lên chùa" (019 AC-13.1) —, hiển thị dải bìa rừng bao quanh toàn bộ bản đồ đã mở rộng ở cả bốn phía, và giữ góc nhìn ban đầu của 019 (mức 50 %, nhân vật ở giữa cửa sổ) (thêm 2026-11-30, V26-67).

### REQ-3: "Chỉ đường" row "Chùa" — Dòng "Chùa" của menu "Chỉ đường" (S26)

<!-- Story: US-6 · Priority: P2 · Screens: S26 · Sửa 2026-11-30 (V26-67): AC-3.1 — biểu tượng là cổng bài lâu và mái hai tầng của chánh điện; dòng "Chùa" đi tới điểm trước cửa mới ở vùng "Ngoại ô phía tây" (AC-2.1) · Sửa 2026-12-03 (V26-95 theo V26-90): AC-3.1, AC-3.3, AC-3.4 — "Chùa" là dòng cấp trên cùng thứ 6 của 8 (menu có hai dòng nhóm "Công viên", "Giao tiếp") -->

- AC-3.1: WHEN HV mở menu "Chỉ đường" (019 REQ-14) THE SYSTEM SHALL hiển thị dòng có tên ngắn "Chùa" và biểu tượng 3D vẽ từ bản đồ cho thấy cổng bài lâu ba gian cùng mái hai tầng của chánh điện theo đúng quy tắc của 019 AC-14.7 và AC-14.8 là một dòng cấp trên cùng của menu (không nằm trong nhóm "Công viên" hay "Giao tiếp"), đứng thứ 6 trong 8 dòng cấp trên cùng theo thứ tự của 019 §7 "Điểm đến chỉ đường" — "Khu trò chơi", "Cửa hàng", "Công viên", "Số may mắn", "Giao tiếp", "Chùa", "Nhà sinh hoạt cộng đồng", "Trang trại bò sữa" —, và chứa đủ 8 dòng cấp trên cùng không cần cuộn ở mọi cửa sổ rộng 360 – 1920 px và cao 680 – 1080 px (Sửa 2026-11-30, V26-67; trước đó: biểu tượng cổng chùa cùng mái chánh điện. Sửa 2026-12-03, V26-95 theo V26-90; trước đó: menu 10 dòng — 9 dòng đã có rồi dòng thứ 10 "Chùa" —, đủ 10 dòng không cần cuộn).
- AC-3.2: WHEN HV chọn dòng "Chùa" trong menu "Chỉ đường" THE SYSTEM SHALL đóng menu, đặt dấu đích tại điểm trước cửa của "Chùa", làm nổi bật công trình trong lúc nhân vật đi tới như điểm đến loại công trình "Cửa hàng" của 019 AC-15.1, và khi tới nơi dừng nhân vật, quay nhân vật về phía cổng mà không mở S32 (019 AC-15.3).
- AC-3.3: IF cửa sổ cao dưới 680 px THEN THE SYSTEM SHALL cho cuộn các dòng cấp trên cùng bên trong menu theo 019 AC-14.9 mà không hiển thị thanh cuộn, với ít nhất 5 dòng trọn vẹn nhìn thấy cùng lúc ở cửa sổ cao 360 px (Sửa 2026-12-03, V26-95 theo V26-90; trước đó: cuộn 10 dòng).
- AC-3.4: THE SYSTEM SHALL cho dòng "Chùa" dùng được bằng bàn phím và trình đọc màn hình như mọi dòng của menu (019 AC-14.4), với tên đọc được là "Chùa" và vị trí của dòng trong các dòng cấp trên cùng của menu (thứ 6 của 8) (Sửa 2026-12-03, V26-95 theo V26-90; trước đó: vị trí trong menu 10 dòng).

### REQ-4: Opening inside the main hall — Vào chùa: mở ngay trong chánh điện (S32)

<!-- Story: US-1 · Priority: P1 · Screens: S32 · Sửa 2026-11-30 (V26-67): bảng "Sân chùa" (§7) vẽ lại — cổng bài lâu nhìn từ trong, khóm tre hai bên sân, mặt tiền chánh điện giống trên bản đồ, bỏ gác chuông / gác trống; thêm AC-4.7 (độ sắc nét) · Sửa 2026-12-04 (chủ dự án, TC-020): AC-4.6 góc nhìn nâng lên sau lần đi đầu tiên, "Chánh điện" không đổi; thêm AC-4.8 (góc nhìn mở đầu thấp từ phía bên phải cổng) · Sửa 2026-12-08 (V26-101): S32 mở thẳng trong chánh điện, bỏ sân chùa — tên REQ trước đó "The temple courtyard — Sân chùa (S32)"; AC-4.1, AC-4.2, AC-4.6, AC-4.7 viết lại; AC-4.3, AC-4.4, AC-4.5, AC-4.8 bỏ (giữ số) · Sửa 2026-12-09 (V26-103): AC-4.3, AC-4.4, AC-4.5, AC-4.8 viết lại thành AC phủ định kiểm được (không còn sân chùa, "Vào chánh điện", "Ra sân chùa", dòng mời vào chánh điện, góc nhìn phối cảnh) để mọi AC đều có kiểm thử -->

- AC-4.1: WHEN S32 mở THE SYSTEM SHALL hiển thị ngay khu vực "Chánh điện" ở dạng 3D với đủ mọi đặc điểm tối thiểu của bảng "Chánh điện" (§7) — không qua sân chùa, cổng hay màn chuyển cảnh nào —, giống nhau cho mọi HV và mọi workspace, với nhân vật chibi của HV (011, như đang mặc) đứng ngay phía trong cửa chánh điện, quay mặt về phía tượng Phật, và bảng dưới của AC-5.4 (của AC-6.7 khi cả 24 bồ đoàn đều có người ngồi) (Sửa 2026-12-08, V26-101; trước đó: S32 mở ở khu vực "Sân chùa" với đủ các đặc điểm của bảng "Sân chùa", nhân vật đứng ngay phía trong cổng, quay mặt về phía chánh điện).
- AC-4.2: WHEN HV chạm hoặc nhấp (không kéo quá 10 px) một điểm của mặt đi được của chánh điện THE SYSTEM SHALL đặt dấu đích tại điểm đó và cho nhân vật đi tới theo lộ trình vòng qua mọi vật cản của bảng "Chánh điện" (§7), kể cả các bồ đoàn, còn khi điểm chạm thuộc một vật cản khác — kể cả cửa chánh điện — thì đặt dấu đích tại điểm của mặt đi được gần điểm đó nhất như 019 AC-12.5, không rời chùa và không mở gì (tượng Phật, bàn thờ, hòm công đức, cột theo AC-5.2; bồ đoàn theo AC-6.1, AC-6.6; khuôn viên hai bên điện theo AC-5.5) (Sửa 2026-12-08, V26-101; trước đó: một điểm "trong khu vực đang hiển thị", vật cản "của bảng §7 tương ứng").
- AC-4.3: THE SYSTEM SHALL không có ở S32 khu vực "Sân chùa" cũng như nút, mục danh sách hay thông báo "Vào chánh điện" — kể cả khi dùng bàn phím hay trình đọc màn hình —, và tên khu vực trên thanh trên luôn là "Chánh điện" từ lúc S32 mở tới lúc HV rời S32 (S32 luôn mở trong chánh điện theo AC-4.1) (Sửa 2026-12-09, V26-103: viết lại thành AC phủ định kiểm được; trước: WHEN HV chạm cửa hay bậc thềm của chánh điện, hoặc chọn nút "Vào chánh điện" THE SYSTEM SHALL cho nhân vật đi tới điểm trước cửa chánh điện, làm tối dần khung cảnh trong ≤ 1 giây rồi hiển thị "Chánh điện" với nhân vật ngay phía trong cửa — bỏ 2026-12-08, V26-101).
- AC-4.4: WHEN HV chạm cửa chánh điện — khi nhân vật đứng hay đang quỳ trên bồ đoàn — THE SYSTEM SHALL giữ HV trong "Chánh điện": không làm tối khung cảnh, không đổi tên khu vực, không mở gì, chỉ cho nhân vật (đứng dậy trước nếu đang quỳ, AC-6.4) đi tới điểm của mặt đi được gần cửa nhất ngay phía trong điện như AC-4.2; bảng dưới không bao giờ có nút "Ra sân chùa" (dù nhân vật đứng, quỳ hay cả 24 bồ đoàn đều có người ngồi — AC-5.4, AC-6.1, AC-6.7) và HV chỉ rời S32 bằng "Quay lại" (AC-1.5) (Sửa 2026-12-09, V26-103: viết lại thành AC phủ định kiểm được; trước: WHEN HV đang ở "Chánh điện" chọn nút "Ra sân chùa" — chỉ có khi nhân vật đứng — hoặc chạm cửa chánh điện, kể cả khi đang quỳ THE SYSTEM SHALL cho nhân vật đi tới cửa, làm tối dần khung cảnh trong ≤ 1 giây và hiển thị "Sân chùa" với nhân vật trước cửa chánh điện quay về phía cổng — Sửa 2026-12-03, V26-95; bỏ 2026-12-08, V26-101).
- AC-4.5: THE SYSTEM SHALL không hiển thị ở bất kỳ chỗ nào của S32 — bảng dưới, dòng thông báo, hộp thoại hay vùng đọc của trình đọc màn hình — dòng "Vào chánh điện để lạy Phật, cầu nguyện và cúng dường."; lúc S32 mở, bảng dưới là của AC-5.4 (của AC-6.7 khi cả 24 bồ đoàn đều có người ngồi) (Sửa 2026-12-09, V26-103: viết lại thành AC phủ định kiểm được; trước: WHILE nhân vật của HV ở "Sân chùa" THE SYSTEM SHALL hiển thị ở bảng dưới dòng "Vào chánh điện để lạy Phật, cầu nguyện và cúng dường." và nút "Vào chánh điện" — bỏ 2026-12-08, V26-101).
- AC-4.6: THE SYSTEM SHALL tự đặt góc nhìn của S32 đi theo nhân vật mà HV không cần kéo — từ chiều rộng 1024 px thấy trọn chánh điện, hẹp hơn thì mỗi mét bản đồ ≥ 40 px và nhân vật luôn nằm trọn trong phần khung cảnh không bị bảng dưới che —, với góc nhìn của "Chánh điện" như trước V26-101 (Sửa 2026-12-08, V26-101: bỏ góc nhìn mở đầu và góc nhìn nâng lên của "Sân chùa" — Sửa 2026-12-04, chủ dự án; trước đó: "thấy trọn khu vực đang hiển thị").
- AC-4.7: THE SYSTEM SHALL vẽ khung cảnh 3D của S32 chi tiết và sắc nét như S26 (019) — ở chất lượng cao nhất độ phân giải theo tỉ lệ điểm ảnh của thiết bị tới tối đa 2, cạnh mịn (khử răng cưa, hoặc tỉ lệ điểm ảnh 2 thay cho khử răng cưa), bóng đổ mềm; trên máy chậm chỉ hạ theo AC-15.7 (Sửa 2026-12-05, V26-99) —, mọi hình khối dựng bằng chương trình (0 tệp mô hình 3D tải từ ngoài) và trong ngưỡng tải, khung hình của NFR-1 và NFR-2 (thêm 2026-11-30, V26-67; Sửa 2026-12-08, V26-101: bỏ câu "với cổng bài lâu và mặt tiền chánh điện ở "Sân chùa" giống cổng (#2) và chánh điện (#5) của bảng "Diện mạo chùa trên bản đồ"" — S32 không còn sân chùa).
- AC-4.8: THE SYSTEM SHALL không bao giờ hiển thị S32 bằng góc nhìn phối cảnh của sân chùa (góc thấp phía ngoài cổng hướng về chánh điện): từ lúc mở, kể cả sau khi đi lại, đổi cỡ cửa sổ, "Dùng ở đây" (AC-11.6) hay khi hình 3D được phục hồi (AC-15.8), khung cảnh luôn là góc nhìn của "Chánh điện" theo AC-4.6 — không phối cảnh: các mép song song của sàn, các hàng bồ đoàn và các cột vẫn song song trên màn hình, bồ đoàn ở hàng xa không nhỏ hơn hàng gần — (móc QA của khung cảnh, §12 Session 2026-12-09: kiểu góc nhìn "orthographic", khu vực "hall") (Sửa 2026-12-09, V26-103: viết lại thành AC phủ định kiểm được; trước: WHEN S32 mở ở "Sân chùa" THE SYSTEM SHALL hiển thị khung cảnh bằng một góc nhìn phối cảnh thấp, đặt phía ngoài cổng và lệch sang bên phải cổng, hướng về chánh điện, sao cho cổng bài lâu, trọn nhân vật và trọn mặt tiền chánh điện cùng nhìn thấy — thêm 2026-12-04, chủ dự án, TC-020; bỏ 2026-12-08, V26-101).

### REQ-5: The main hall — Chánh điện, tượng Phật và bồ đoàn (S32)

<!-- Sửa 2026-12-03 (V26-95 theo V26-85): bảng "Chánh điện" (§7) thêm #7 — hai bên chánh điện là khuôn viên chùa như sân ngoài; câu chữ AC-5.1 không đổi (đã dẫn tới mọi đặc điểm của bảng) · Sửa 2026-12-04 (sửa lỗi QA): AC-5.2 nêu rõ "phía trước"; thêm AC-5.5 (chạm khuôn viên hai bên điện không làm gì) -->
<!-- Story: US-1, US-2 · Priority: P1 · Screens: S32 · Sửa 2026-12-01 (V26-68): bảng "Chánh điện" (§7) dòng #1 — tượng Phật chi tiết hơn theo hình tham khảo (dáng tròn trịa kiểu chibi, vẫn màu vàng, tóc đen xoắn ốc không tóc mái, tai nhỏ dái dài, thân thon, áo cà sa có dải chéo ngực, chuỗi hạt, ấn thiền định, tòa sen tám cạnh); câu chữ AC-5.1 – AC-5.4 không đổi · Sửa 2026-12-08 (V26-101): AC-5.4 chỉ còn nút "Ngồi vào bồ đoàn" (bỏ "Ra sân chùa"); bảng "Chánh điện" (§7) #7 khóm tre đứng yên (V26-102) -->

- AC-5.1: WHILE nhân vật của HV ở "Chánh điện" THE SYSTEM SHALL hiển thị đủ mọi đặc điểm tối thiểu của bảng "Chánh điện" (§7) — tượng Phật ngồi kiết già trên tòa sen ở giữa phía trong cùng, bàn thờ, hòm công đức 功德箱, cột đỏ, đèn lồng hoặc phướn treo — và đúng 24 bồ đoàn tròn xếp thành 4 hàng × 6 đối diện tượng Phật, dùng chung cho mọi HV của workspace đang ở chánh điện (REQ-11).
- AC-5.2: THE SYSTEM SHALL coi tượng Phật, tòa sen, bàn thờ, hòm công đức và các cột là vật cản không chọn được — chạm vào chỉ đưa nhân vật tới điểm của mặt đi được gần nhất phía trước vật được chạm (phía cửa chánh điện; với tượng Phật và tòa sen: sàn trước bàn thờ), không mở gì — sao cho nhân vật không bao giờ đứng trên hay phía sau bàn thờ, bên cạnh hay trên bệ tượng, hoặc phía sau cột được chạm (Sửa 2026-12-04, QA TC-028: nêu rõ "phía trước" là phía cửa, tượng → trước bàn thờ).
- AC-5.3: WHILE nhân vật của HV ở "Chánh điện" THE SYSTEM SHALL chỉ cho nhân vật đi, đứng yên, quỳ trên bồ đoàn, chắp tay và lạy, không có động tác chờ nào khác của 011 / 019 như vẫy tay, nhảy hay xoay người.
- AC-5.4: WHILE nhân vật của HV ở "Chánh điện" và không ngồi trên bồ đoàn nào THE SYSTEM SHALL hiển thị ở bảng dưới dòng "Chạm một bồ đoàn trống để ngồi xuống lạy Phật." cùng nút "Ngồi vào bồ đoàn" (Sửa 2026-12-08, V26-101; trước đó: hai nút "Ngồi vào bồ đoàn" và "Ra sân chùa").
- AC-5.5: IF HV chạm hoặc nhấp một điểm của khuôn viên hai bên chánh điện bên ngoài hai tường bên của điện (§7 bảng "Chánh điện" #7 — cỏ, khóm tre, bụi cây, đèn đá, lối đi, tường bao, cây thông) THEN THE SYSTEM SHALL không đặt dấu đích, giữ nhân vật ở nguyên chỗ và tư thế (kể cả khi đang quỳ) và không mở gì (thêm 2026-12-04, QA TC-113).

### REQ-6: Sitting and bowing — Ngồi vào bồ đoàn và lạy Phật (S32)

<!-- Story: US-2 · Priority: P1 · Screens: S32 · Sửa 2026-12-08 (V26-101): AC-6.7 bỏ nút "Ra sân chùa" -->

- AC-6.1: WHEN HV chạm một bồ đoàn trống, hoặc chọn "Ngồi vào bồ đoàn" (chọn bồ đoàn trống gần nhân vật nhất) THE SYSTEM SHALL cho nhân vật đi tới bồ đoàn đó, quỳ trên bồ đoàn quay mặt về phía tượng Phật, và hiển thị ở bảng dưới bốn nút "Lạy Phật", "Cầu nguyện", "Cúng dường" và "Đứng dậy".
- AC-6.2: WHEN HV chọn "Lạy Phật" khi nhân vật đang quỳ trên bồ đoàn THE SYSTEM SHALL cho nhân vật chắp tay và lạy 3 lạy liên tiếp trong 4 – 8 giây, tắt nút "Lạy Phật" trong lúc lạy rồi bật lại khi xong, và không ghi nhận gì về việc lạy.
- AC-6.3: WHEN HV chọn "Đứng dậy" THE SYSTEM SHALL cho nhân vật đứng dậy cạnh bồ đoàn, coi bồ đoàn đó là trống và hiển thị lại bảng dưới của AC-5.4.
- AC-6.4: WHEN HV đang ngồi chạm một điểm của mặt đi được hoặc một bồ đoàn trống khác THE SYSTEM SHALL cho nhân vật đứng dậy rồi đi tới điểm đó, hoặc tới bồ đoàn đó và quỳ xuống theo AC-6.1.
- AC-6.5: THE SYSTEM SHALL cho nhân vật của HV ngồi nhiều nhất một bồ đoàn mỗi lúc, và chỉ hiển thị các nút "Lạy Phật", "Cầu nguyện", "Cúng dường" khi nhân vật đang quỳ trên bồ đoàn, trừ khi cả 24 bồ đoàn đều có người ngồi (AC-6.7) (ngoại lệ "ở bản 2D (AC-15.1)" — bỏ 2026-12-04, V26-96).
- AC-6.6: IF HV chạm một bồ đoàn đang có nhân vật của HV khác ngồi THEN THE SYSTEM SHALL không cho nhân vật ngồi vào đó, giữ nguyên vị trí và hiển thị "Bồ đoàn này đã có người ngồi. Hãy chọn bồ đoàn khác."
- AC-6.7: WHILE nhân vật của HV ở "Chánh điện", không ngồi trên bồ đoàn nào và cả 24 bồ đoàn đều có nhân vật của HV khác ngồi THE SYSTEM SHALL hiển thị ở bảng dưới dòng "Các bồ đoàn đều đã có người ngồi. Bạn vẫn có thể lạy Phật, cầu nguyện và cúng dường khi đứng." cùng các nút "Lạy Phật", "Cầu nguyện", "Cúng dường" và "Ngồi vào bồ đoàn" ở trạng thái tắt, trong đó "Lạy Phật" cho nhân vật đứng chắp tay lạy 3 lạy như AC-6.2 (Sửa 2026-12-08, V26-101; trước đó: các nút "Lạy Phật", "Cầu nguyện", "Cúng dường" và "Ra sân chùa", "Ngồi vào bồ đoàn" bị tắt).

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
- AC-8.6: WHEN hệ thống ghi nhận một lời cầu nguyện mới theo AC-7.2 — không tính lần gửi lặp lại của cùng lời đó (AC-7.6) hay lời bị từ chối (AC-8.1, AC-8.2) — THE SYSTEM SHALL báo lời cầu nguyện đó cho Nhiệm vụ hằng ngày (023) đúng một lần như một lần "cầu nguyện ở Chùa" của HV vào thời điểm hệ thống ghi nhận, và — khi việc đó làm một nhiệm vụ của HV trong ngày "Hoàn thành" — hiển thị trên S32 thông báo hoàn thành nhiệm vụ của 023 (023 REQ-12) ở cạnh trên màn hình, không che bảng dưới hay hộp nào đang mở, không lấy tiêu điểm và không dừng động tác lạy hay việc đi lại (thêm 2026-12-03, V26-95 theo V26-89).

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
- AC-10.6: THE SYSTEM SHALL không giới hạn số lần hay tổng số xu cúng dường mỗi ngày (ngoài AC-9.2), không cung cấp cho HV hay GV cách hủy, hoàn lại hay chuyển cho người khác xu đã cúng dường, không cộng xu nào cho HV vì lạy Phật, cầu nguyện hay cúng dường, và không tính xu cúng dường vào số xu "Hôm nay: {x}/300 xu" hay giới hạn 300 xu mỗi ngày của trò chạy (017) — xu thưởng của Nhiệm vụ hằng ngày (023) cho nhiệm vụ cầu nguyện / cúng dường là của 023, chỉ cộng khi HV chọn "Nhận thưởng" của 023, không phải của chùa (Sửa 2026-12-03, V26-95 theo V26-89: thêm câu về 023).
- AC-10.7: WHEN một lần cúng dường thành công theo AC-9.5 trừ xu khỏi ví — không tính lần gửi lặp lại của cùng lần xác nhận (AC-10.2) hay lần bị từ chối (AC-10.1) — THE SYSTEM SHALL báo lần cúng dường đó cho Nhiệm vụ hằng ngày (023) đúng một lần như một lần "cúng dường ở Chùa" của HV vào thời điểm hệ thống ghi nhận, không kèm số xu, và — khi việc đó làm một nhiệm vụ của HV trong ngày "Hoàn thành" — hiển thị trên S32 thông báo hoàn thành nhiệm vụ của 023 như AC-8.6 (thêm 2026-12-03, V26-95 theo V26-89).

### REQ-11: Other students in the hall — Học viên khác trong chánh điện (S32)

<!-- Story: US-7 · Priority: P2 · Screens: S32 · Q-4 = A (chủ dự án, 2026-11-30): chánh điện dùng chung theo thời gian thực như 020 · Sửa 2026-12-04 (sửa lỗi QA TC-076, TC-078): AC-11.6 nêu rõ; thêm AC-11.7 (HV bị khóa / xóa), AC-11.8 (nối lại cùng trang) · Sửa 2026-12-08 (V26-101): S32 chỉ còn chánh điện — AC-11.1, AC-11.6, AC-11.7, AC-11.8 bỏ "khu vực" / "Sân chùa"; nơi mở sau cùng bắt đầu ngay trong cửa chánh điện -->

- AC-11.1: WHILE một HV khác của cùng workspace đang mở S32 THE SYSTEM SHALL hiển thị nhân vật chibi của HV đó (011, như đang mặc) tại vị trí hiện tại — đang đi, đứng, quỳ trên bồ đoàn của người đó hay đang lạy — với Họ tên của HV đó lơ lửng phía trên, trong ≤ 500 ms sau mỗi lần nhân vật đó di chuyển, ngồi, đứng dậy hay lạy, và cho nhân vật của HV đi xuyên qua nhân vật khác như 020 AC-1.8 (Sửa 2026-12-08, V26-101; trước đó: chỉ HV "ở cùng khu vực ("Sân chùa" hoặc "Chánh điện")").
- AC-11.2: THE SYSTEM SHALL không cho HV nào thấy nội dung lời cầu nguyện, việc gửi lời cầu nguyện, số xu cúng dường hay việc cúng dường của HV khác ở bất kỳ màn hình nào, kể cả trên S32, S26, trong thành phố trực tuyến hay "Kênh chung" (020).
- AC-11.3: THE SYSTEM SHALL không có trò chuyện, lời mời trò chuyện hay bong bóng lời nói giữa các HV trên S32.
- AC-11.4: WHEN một HV rời S32 (chọn "Quay lại", đăng xuất, mở màn hình khác) THE SYSTEM SHALL bỏ nhân vật của HV đó khỏi S32 của mọi HV khác và coi bồ đoàn HV đó đang ngồi là trống trong ≤ 2 giây, và trong ≤ 10 giây khi thiết bị mất kết nối, thẻ bị đóng, hoặc tài khoản bị khóa hay bị xóa theo 001.
- AC-11.5: WHEN hai HV chọn cùng một bồ đoàn trống gần như cùng lúc THE SYSTEM SHALL cho đúng một HV ngồi vào bồ đoàn đó, cho nhân vật của HV kia dừng trước bồ đoàn và hiển thị cho HV kia thông báo của AC-6.6.
- AC-11.6: IF HV mở S32 ở một thẻ hay thiết bị khác trong khi đang ở chùa THEN THE SYSTEM SHALL chỉ hiển thị nhân vật của HV đó một lần cho người khác, theo nơi mở sau cùng — nhân vật không biến mất khỏi S32 của người khác mà chuyển tới chỗ của nơi mở sau cùng, tức ngay phía trong cửa chánh điện (AC-4.1), và bồ đoàn HV đang ngồi ở nơi trước trống lại —, và hiển thị ở nơi trước dòng "Bạn đang ở chùa trên một thẻ hoặc thiết bị khác." kèm nút "Dùng ở đây" (Sửa 2026-12-04, QA TC-078: nêu rõ nhân vật không biến mất và nơi mở sau cùng bắt đầu ở cổng; Sửa 2026-12-08, V26-101: nơi mở sau cùng bắt đầu ngay trong cửa chánh điện, trước đó: "Sân chùa" ngay phía trong cổng).
- AC-11.7: IF tài khoản HV bị khóa hay bị xóa theo 001 trong lúc HV đang mở S32 THEN THE SYSTEM SHALL từ chối thao tác kế tiếp của HV trên S32 — đi, ngồi vào bồ đoàn, đứng dậy, lạy, gửi lời cầu nguyện, cúng dường hay mở "Lời cầu nguyện của tôi" — không cho HV khác thấy thao tác đó, không ghi nhận gì, và chuyển HV tới A01 (thêm 2026-12-04, QA TC-076; Sửa 2026-12-08, V26-101: bỏ "đổi khu vực").
- AC-11.8: WHEN trang S32 đang mở của HV mất kết nối rồi tự nối lại trước khi HV bị coi là đã rời theo AC-11.4 THE SYSTEM SHALL giữ nhân vật của HV trên S32 của mọi HV khác suốt thời gian đó — không biến mất rồi hiện lại — ở nguyên vị trí và bồ đoàn đang ngồi, và không hiển thị dòng của AC-11.6 trên trang đó (thêm 2026-12-04, QA TC-078; Sửa 2026-12-08, V26-101: bỏ "khu vực").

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

### REQ-15: 3D failure and accessibility — Khi hình 3D không chạy được, bàn phím, trình đọc màn hình và giảm chuyển động (S32)

<!-- Story: US-8 · Priority: P2 · Screens: S32, S01 · Sửa 2026-11-30 (V26-67): AC-15.1 thêm hình 2D bên ngoài (cổng bài lâu, mái hai tầng), AC-15.4 thêm khóm tre · Sửa 2026-12-04 (V26-96): AC-15.1 bỏ bản 2D — thay bằng màn hình "Không tải được hình 3D"; thêm AC-15.6 ("Về trang chủ"); AC-15.3 nêu rõ nút nhận lại tiêu điểm khi đóng "Xác nhận cúng dường" (QA TC-102) · Sửa 2026-12-05 (V26-99): AC-15.1 chỉ khi phục hồi thất bại; AC-15.5 bỏ; thêm AC-15.7 (chất lượng thích ứng), AC-15.8 (mất hình rồi có lại), AC-15.9 (thử lại phần hình 3D), AC-15.10 (ghi nhận lý do) · Sửa 2026-12-08 (V26-101, V26-102): AC-15.2 bỏ "Vào chánh điện", "Ra sân chùa" và thông báo đổi khu vực; AC-15.4, AC-15.7 bỏ việc đổi khu vực và khóm tre (tre luôn đứng yên); AC-15.8 bỏ "khu vực" -->

- AC-15.1: IF thiết bị không hiển thị được hình 3D, phần hình 3D của S32 vẫn không tải được sau các lần thử lại và lần tải lại trang của AC-15.9, khung cảnh 3D gặp lỗi khi dựng, hoặc hình 3D bị mất khi đang hiển thị mà không có lại trong 3 giây (AC-15.8) THEN THE SYSTEM SHALL hiển thị bên dưới thanh trên của S32 (nút "Quay lại" và tiêu đề "Chùa · 寺庙 sìmiào", không có tên khu vực hay nút "Lời cầu nguyện của tôi") một khung xương của màn hình, tiêu đề "Không tải được hình 3D" nhận tiêu điểm, dòng "Thiết bị hoặc kết nối mạng của bạn chưa hiển thị được phần này. Hãy kiểm tra kết nối rồi mở lại sau." và nút "Về trang chủ", không có bản 2D, nút thử lại hay nút "Lạy Phật", "Cầu nguyện", "Cúng dường" nào, và không đưa nhân vật của HV vào chùa dùng chung (REQ-11) (Sửa 2026-12-05, V26-99: màn hình chỉ hiện khi phục hồi thất bại — trước đó hiện ngay khi phần hình 3D không tải được lần đầu hay ngay khi mất hình; Sửa 2026-12-04, V26-96; trước đó: bản 2D của S32 với hình 2D của chùa và của chánh điện, dòng "Thiết bị của bạn không hiển thị được hình 3D. Bạn vẫn dùng được đầy đủ." và ba nút "Lạy Phật", "Cầu nguyện", "Cúng dường" — bỏ 2026-12-04, V26-96).
- AC-15.2: THE SYSTEM SHALL cho dùng toàn bộ S32 bằng bàn phím — Tab đi qua "Quay lại" và các nút của bảng dưới theo thứ tự hiển thị; "Ngồi vào bồ đoàn" và "Đứng dậy" làm nhân vật ngồi / đứng như khi chạm — và thông báo cho trình đọc màn hình lần ngồi xuống ("Bạn đã ngồi vào bồ đoàn."), lần lạy xong và mỗi thông báo của REQ-6 – REQ-10 (Sửa 2026-12-08, V26-101; trước đó: thêm "Vào chánh điện", "Ra sân chùa" làm nhân vật đi và thông báo mỗi lần đổi khu vực "Bạn đang ở {tên khu vực}.").
- AC-15.3: WHEN hộp "Cầu nguyện", "Bỏ lời cầu nguyện đang viết?", bảng "Cúng dường", hộp "Xác nhận cúng dường" hoặc bảng "Lời cầu nguyện của tôi" mở THE SYSTEM SHALL đặt tiêu điểm vào tiêu đề hộp (với hộp "Cầu nguyện": vào ô "Lời cầu nguyện của bạn"), giữ tiêu điểm trong hộp cho tới khi hộp đóng, cho phím Esc làm như nút "Hủy", "Tiếp tục viết" hoặc "Đóng" của hộp, và khi hộp đóng đưa tiêu điểm về nút đã mở hộp — với hộp "Xác nhận cúng dường": nút "Cúng dường {a} xu" của bảng "Cúng dường" vẫn mở (Sửa 2026-12-04, QA TC-102: nêu rõ nút nhận lại tiêu điểm).
- AC-15.4: WHILE thiết bị yêu cầu giảm chuyển động THE SYSTEM SHALL hiển thị S32 không có chuyển động liên tục hay hoạt ảnh — nhân vật đặt ngay tại điểm đích hoặc trên bồ đoàn, không có hoạt ảnh lạy (thay bằng dòng "Bạn đã lạy Phật."), khói hương, đèn lồng và ngọn nến đứng yên — với mọi chức năng vẫn dùng được (Sửa 2026-11-30, V26-67: thêm khóm tre; Sửa 2026-12-08, V26-101, V26-102: bỏ "đổi khu vực tức thì không làm tối dần" — không còn đổi khu vực —, khóm tre nay luôn đứng yên nên không còn trong danh sách, thêm ngọn nến của bàn thờ; trước đó: "khói hương, đèn lồng, cây và khóm tre đứng yên").
- AC-15.5: IF khung cảnh 3D của S32 chạy dưới 20 khung hình/giây liên tục trong 5 giây THEN THE SYSTEM SHALL dừng mọi chuyển động trang trí liên tục như AC-15.4 cho tới khi HV rời S32, không hiển thị thông báo lỗi và vẫn cho dùng mọi chức năng (bỏ 2026-12-05, V26-99 — thay bằng AC-15.7: máy chậm chỉ hạ chất lượng hình, không dừng chuyển động nào).
- AC-15.6: WHEN HV chọn "Về trang chủ" trên màn hình "Không tải được hình 3D" của S32 (AC-15.1) THE SYSTEM SHALL mở S01 "Lớp của tôi" của HV mà không ghi lời cầu nguyện hay trừ xu nào (thêm 2026-12-04, V26-96).
- AC-15.7: WHILE khung cảnh 3D của S32 vẽ chậm hơn khoảng 40 khung hình/giây liên tục trong khoảng 3 giây trên thiết bị của HV THE SYSTEM SHALL chỉ hạ chất lượng hình từng bậc — trước hết độ phân giải vẽ, rồi độ nét bóng, rồi nhịp vẽ chuyển động trang trí (không dưới 20 lần/giây) — và nâng lại từng bậc sau khoảng 10 giây vẽ mượt, trong khi vẫn giữ mọi chuyển động và chức năng: nhân vật của HV đi bộ tới đích (không nhảy chỗ), "Lạy Phật" chạy đủ 3 lạy (AC-6.2), nhân vật của HV khác đi bộ tới chỗ của họ và lạy (AC-11.1), khói hương, đèn lồng và ngọn nến vẫn chuyển động, không hiển thị thông báo nào; chỉ khi thiết bị yêu cầu giảm chuyển động thì khung cảnh đứng yên theo AC-15.4 (thêm 2026-12-05, V26-99, thay AC-15.5; Sửa 2026-12-08, V26-101, V26-102: bỏ "đổi khu vực có làm tối dần" và khóm tre — tre luôn đứng yên —, thêm ngọn nến; trước đó: "khói hương, đèn lồng, cây và khóm tre vẫn chuyển động").
- AC-15.8: WHEN hình 3D của S32 bị mất khi đang hiển thị (ví dụ điện thoại chuyển ứng dụng, thiết bị thiếu bộ nhớ đồ họa) và có lại trong 3 giây THE SYSTEM SHALL tiếp tục khung cảnh với nguyên trạng thái — nhân vật ở chỗ và tư thế hiện tại (kể cả đang quỳ trên bồ đoàn của mình hay đang đi / lạy dở, những việc vẫn tiếp diễn trong lúc mất hình), hộp đang mở và chữ đang viết giữ nguyên, nhân vật của HV khác ở chỗ hiện tại của họ —, giữ nhân vật của HV trên S32 của mọi HV khác suốt thời gian đó (không bị coi là đã rời theo AC-11.4, bồ đoàn không trống lại), không tải lại dữ liệu của chùa, không hiển thị màn hình "Không tải được hình 3D" và không ghi hay trừ gì thêm (thêm 2026-12-05, V26-99; Sửa 2026-12-08, V26-101: bỏ "cùng khu vực").
- AC-15.9: IF phần hình 3D của S32 không tải được (mạng chập chờn, hoặc tệp đã bị thay sau một bản phát hành mới) THEN THE SYSTEM SHALL tự thử tải lại sau 0,5 giây rồi sau 1,5 giây, và nếu vẫn không được mà thẻ trình duyệt đó chưa tự tải lại trang vì lý do này trong phiên thì tải lại trang đúng một lần (S32 mở lại từ đầu, không ghi lời cầu nguyện hay trừ xu nào), chỉ hiển thị màn hình của AC-15.1 khi lần tải sau đó vẫn thất bại (thêm 2026-12-05, V26-99).
- AC-15.10: WHEN màn hình "Không tải được hình 3D" của S32 hiển thị THE SYSTEM SHALL ghi nhận đúng một lần cho mỗi lần hiển thị: màn hình S32, lý do (thiết bị không có 3D / phần hình 3D không tải được / mất hình không có lại / lỗi khi dựng khung cảnh) và loại thiết bị (kích thước cửa sổ, tỉ lệ điểm ảnh, màn hình cảm ứng hay không, trình duyệt rút gọn) cùng thời điểm, mã HV và mã workspace như mọi dòng nhật ký của NFR-10, không kèm họ tên, email, lời cầu nguyện hay nội dung tự do nào (thêm 2026-12-05, V26-99).

## 6. Non-Functional Requirements

- NFR-1: Performance: từ lúc nhân vật tới cửa "Chùa" (hoặc chọn mục "Chùa" của danh sách tương đương, hoặc mở đường dẫn S32) tới khi "Chánh điện" 3D sẵn sàng (vẽ xong khung đầu tiên, nhân vật đi được) ≤ 2 giây trên điện thoại tầm trung với 4G nhanh, ≤ 3,5 giây trên điện thoại yếu với 4G chậm và ≤ 1 giây trên máy tính với Wi-Fi (thiết bị chuẩn của plan hiệu năng V26-99 §1), phần hình 3D của S32 được tải cùng lúc với dữ liệu của chùa (không chờ dữ liệu xong mới tải); quay lại S26 từ S32 tới khi bản đồ dùng được ≤ 0,5 giây (tầm trung) / ≤ 1 giây (yếu) / ≤ 0,3 giây (máy tính); lần mở S32 đầu tiên tải thêm ≤ 500 KB dữ liệu sau nén ngoài phần S26 đã tải, dùng 0 tệp mô hình 3D tải từ bên ngoài (mọi hình khối dựng bằng chương trình như 019 §7); đo bằng `node .sdd/scripts/sdd.mjs run perf` (giả lập thiết bị và mạng) và trên thiết bị thật khi có (Sửa 2026-12-05, V26-99; trước đó: "Sân chùa" p95 ≤ 3 giây trên 4G ≥ 10 Mbps ở 360 px, bắt đầu hiển thị p95 ≤ 1 giây. Sửa 2026-12-08, V26-101: đo tới khi "Chánh điện" sẵn sàng thay cho "Sân chùa"; bỏ ngưỡng "chuyển giữa Sân chùa và Chánh điện hoàn tất p95 ≤ 1,5 giây" — không còn đổi khu vực).
- NFR-2: Performance: trong 60 giây tương tác trong chánh điện (đi lại, ngồi vào bồ đoàn, lạy, mở hộp), S32 đạt trung bình ≥ 55 và phần trăm thứ 5 ≥ 45 khung hình/giây, 0 khung hình dài hơn 100 ms và không tác vụ nào chiếm luồng chính quá 200 ms trên điện thoại tầm trung (iPhone XR / 11 iOS 15+, Android 4 GB RAM); trung bình ≥ 30 và phần trăm thứ 5 ≥ 25 khung hình/giây, ≤ 1 khung hình dài hơn 100 ms mỗi phút và tác vụ luồng chính ≤ 300 ms trên điện thoại yếu (Android 3 GB RAM); 60 / ≥ 55 khung hình/giây, 0 khung hình dài hơn 100 ms và tác vụ ≤ 100 ms trên máy tính chip đồ họa tích hợp — mà không tắt chuyển động hay chức năng nào (AC-15.7); bộ nhớ sau 3 vòng S26 ↔ S32 tăng không quá 2 MB; đo bằng `node .sdd/scripts/sdd.mjs run perf`; S26 có thêm vùng "Ngoại ô phía tây" (dải rừng ngăn phía tây, "Đường lên chùa", công trình "Chùa" với khóm tre — V26-67) vẫn đạt ngân sách của 019 và tải thêm ≤ 150 KB dữ liệu sau nén; nhân vật bắt đầu đi p95 ≤ 150 ms sau khi chạm (Sửa 2026-12-05, V26-99; trước đó: trung vị ≥ 30 và phần trăm thứ 5 ≥ 24 khung hình/giây trên điện thoại Android tầm trung 4 GB RAM và iPhone Safari iOS 17+. Sửa 2026-12-08, V26-101: "trong chánh điện", trước đó: "ở sân chùa và chánh điện").
- NFR-3: Performance: với 1.000 HV mở S32 đồng thời trên toàn hệ thống (tới 300 HV cùng một workspace), từ lúc chọn "Gửi lời cầu nguyện" tới khi hiển thị "Lời cầu nguyện của bạn đã được gửi." p95 ≤ 1 giây, từ lúc chọn "Xác nhận" cúng dường tới khi hiển thị "Bạn đã cúng dường {a} xu…" và số dư mới p95 ≤ 1 giây, và mọi hộp, bảng mở p95 ≤ 100 ms sau khi chọn nút.
- NFR-4: Performance: với một workspace có 50.000 lời cầu nguyện (10% dài 500 ký tự), T29 hiển thị trang đầu p95 ≤ 2 giây, chuyển trang p95 ≤ 1 giây, áp dụng tìm kiếm hay bộ lọc p95 ≤ 1 giây và cập nhật "Chưa đọc: {u}" sau "Đánh dấu đã đọc" p95 ≤ 500 ms ở chiều rộng 1280 px.
- NFR-5: Reliability: trong kiểm thử 50 yêu cầu đồng thời của một HV gồm cúng dường, mua món (017), đặt cược (018), mua số (021) và nhận thưởng nhiệm vụ (023), số dư không bao giờ âm và số dư sau cùng đúng bằng số dư trước cộng các khoản được cộng trừ các khoản bị trừ đã được ghi nhận; trong 1.000 lần cúng dường có gửi lại yêu cầu, 0 lần trừ xu hai lần; trong 1.000 lần gửi lời cầu nguyện có gửi lại yêu cầu, 0 lời cầu nguyện bị ghi hai lần và 0 lời cầu nguyện đã báo "đã được gửi" bị thiếu trên T29.
- NFR-6: Security: 100% yêu cầu giả mạo trong bộ kiểm thử bị từ chối mà không thay đổi ví, lời cầu nguyện hay trạng thái đọc nào — số xu không phải số nguyên, nhỏ hơn 10, lớn hơn 100.000 hoặc lớn hơn số dư; cúng dường hay gửi lời cầu nguyện thay HV khác; lời cầu nguyện rỗng, dài hơn 500 ký tự hoặc là lời thứ 11 trong ngày giờ Việt Nam; GV gửi lời cầu nguyện hay cúng dường; HV đọc dữ liệu của T29 hay đổi trạng thái đọc; GV đọc hay đánh dấu lời cầu nguyện của workspace khác; HV gửi vị trí hay bồ đoàn thay HV khác hoặc ngồi vào bồ đoàn đang có người —; 0 trong 100 đoạn chèn mã (thẻ, mã chạy, liên kết, ký tự điều khiển) đặt trong lời cầu nguyện được thực thi hay hiển thị như định dạng trên T29 hay "Lời cầu nguyện của tôi".
- NFR-7: Privacy: 0 lời cầu nguyện, lần cúng dường hay số xu cúng dường của một HV được gửi tới thiết bị của HV khác hoặc của GV workspace khác, 0 dữ liệu cúng dường (lần, số xu, tổng) được gửi tới thiết bị của bất kỳ GV nào, và 0 vị trí hay Họ tên của HV ở chùa được gửi tới thiết bị của workspace khác, kiểm chứng bằng kiểm thử tự động bao phủ 100% màn hình S09, S10, S12, S24 – S32, T01, T04, T11, T15, T23 – T29 với ít nhất 2 HV có lời cầu nguyện và lần cúng dường ở ít nhất 2 workspace; 100% lần GV mở S32 trong kiểm thử nhận A05; 0 nội dung lời cầu nguyện xuất hiện trong nhật ký hệ thống.
- NFR-8: Accessibility: S32 (bảng dưới, hộp "Cầu nguyện", bảng "Cúng dường", mọi hộp xác nhận, màn hình "Không tải được hình 3D" — Sửa 2026-12-04, V26-96; trước đó: bản 2D) và T29 đạt WCAG 2.1 AA (tương phản chữ ≥ 4,5:1; các tiêu chí 1.4.3, 1.4.11, 2.1.1, 2.4.3, 2.4.7, 3.3.1, 3.3.2, 4.1.2, 4.1.3); 100% nút và ô nhập có tên đọc được; quy tắc tiêu điểm của AC-15.3 đúng trong 100% lần thử.
- NFR-9: Usability: S32 dùng được ở chiều rộng 360–430 px cầm dọc và từ 1024 px bằng chuột và bàn phím, không có cuộn ngang ở 360–1920 px; mọi nút và mỗi bồ đoàn có vùng chạm ≥ 44×44 px ở 360×640; ở 360×640 khi bàn phím ảo đang mở, ô "Lời cầu nguyện của bạn", dòng báo giáo viên đọc được và nút "Gửi lời cầu nguyện" tới được không cần cuộn ngang; T29 ở 1280–1920 px không có cuộn ngang với lời cầu nguyện dài 500 ký tự; menu "Chỉ đường" 8 dòng cấp trên cùng (Sửa 2026-12-03, V26-90; trước đó: 10 dòng), mỗi dòng cao ≥ 44 px.
- NFR-10: Observability: 100% lần mở S32 (nguồn: công trình, mục danh sách, đường dẫn — Sửa 2026-12-04, V26-96: bỏ nguồn thẻ 2D và chế độ bản 3D / 2D), lần ngồi / đứng dậy, lần gửi lời cầu nguyện (chỉ độ dài, không bao giờ nội dung), lần từ chối lời cầu nguyện (lý do), lần cúng dường (số xu, kết quả), lần từ chối cúng dường (lý do), lần GV mở T29 (trang) và lần S32 hiện màn hình "Không tải được hình 3D" (lý do và loại thiết bị theo AC-15.10 — thêm 2026-12-05, V26-99; Sửa 2026-12-08, V26-101: bỏ "lần đổi khu vực") được ghi nhật ký có cấu trúc gồm thời điểm, mã HV hoặc GV, mã workspace, loại thao tác và kết quả, không chứa họ tên, email hay nội dung lời cầu nguyện, truy vết được trong ≥ 90 ngày.
- NFR-11: Usability: trong 10 ảnh chụp S26 (mức 50 %, chùa ở giữa) và S32 (chánh điện lúc mở) ở 360×640 và 1280×720, 100% đặc điểm tối thiểu của các bảng "Diện mạo chùa trên bản đồ" và "Chánh điện" (§7) nhìn thấy được, mỗi đặc điểm có cạnh hiển thị ≥ 12 px — trừ, ở 360×640, các chi tiết mặt tiền chánh điện trên S26 (tường gạch có cửa sổ tròn, cửa chính tròn, biển trên cửa — bản đồ xoay hướng nhìn, AC-2.1) (Sửa 2026-12-04, chủ dự án; Sửa 2026-12-08, V26-101: bỏ ảnh và bảng "Sân chùa" cùng ngoại lệ cổng bài lâu ở "Sân chùa" lúc mở); trong lần xem lại của ít nhất 1 người am hiểu chùa Phật giáo Trung Hoa, 0 chi tiết bị đánh giá là sai hoặc thiếu tôn trọng.
- NFR-12: Capacity: mỗi workspace có tới 100 HV cùng ở chùa và toàn hệ thống tới 1.000 HV cùng ở chùa mà nhân vật của HV khác vẫn hiển thị chuyển động, ngồi, đứng dậy và lạy p95 ≤ 500 ms và S32 vẫn đạt các ngưỡng khung hình của NFR-2 khi 24 nhân vật ngồi và 26 nhân vật đứng trong chánh điện, kiểm chứng bằng kiểm thử tải 30 phút với 100 HV của một workspace đi lại, ngồi, đứng dậy liên tục; trong 1.000 lần hai HV chọn cùng một bồ đoàn gần như cùng lúc, 0 lần hai nhân vật cùng ngồi một bồ đoàn.
- NFR-13: Reliability: trong 20 lần làm mất hình 3D của S32 khi đang đứng hay đang quỳ trong "Chánh điện" rồi trả lại sau ≤ 1 giây, 100% lần khung cảnh vẽ lại trong ≤ 2 giây sau khi có lại với nguyên chỗ, tư thế, hộp đang mở và sự có mặt trong chánh điện dùng chung (AC-15.8), 0 lần hiện màn hình "Không tải được hình 3D"; trong 20 lần phần hình 3D của S32 không tải được ở lần đầu rồi tải được ở một lần thử lại, 100% S32 mở bình thường không tải lại trang; khi phần hình 3D không bao giờ tải được, mỗi thẻ trình duyệt tải lại trang nhiều nhất 1 lần mỗi phiên rồi hiện màn hình của AC-15.1 (0 vòng tải lại); 100% lần hiện màn hình đó được ghi nhận với lý do (AC-15.10) (thêm 2026-12-05, V26-99; Sửa 2026-12-08, V26-101: "đang đứng hay đang quỳ trong Chánh điện", trước đó: "đang ở Sân chùa hay đang quỳ trong Chánh điện", bỏ "nguyên khu vực").

## 7. Key Entities

- **Chùa (công trình #17 trên S26)** — một công trình của bản đồ 019 ở vùng **"Ngoại ô phía tây"** (dưới), cùng vị trí cho
  mọi HV và workspace; khuôn viên rộng 22 – 26 m × sâu 14 – 18 m bản đồ, cổng quay ra "Đường lên chùa"; có điểm trước cửa
  (trước gian giữa của cổng bài lâu, cách điểm trước cửa của "Sân bay" và "Ga tàu" ≥ 30 m), tên lơ lửng "Chùa", mục #17 trong
  danh sách tương đương (mục cuối mở một nơi — V26-97; thẻ 2D — bỏ 2026-12-04, V26-96), dòng "Chùa" của menu "Chỉ đường" (dòng cấp trên cùng thứ 6 của 8 — V26-90; trước
  đó: #10); khi chọn: mở S32 ngay (AC-2.1, AC-2.3, AC-2.4).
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
- **Khu vực của S32** — chỉ có "Chánh điện": S32 mở ngay phía trong cửa chánh điện (AC-4.1); không có khu vực nào khác hay
  việc đổi khu vực; rời chùa bằng "Quay lại" (AC-1.5) (Sửa 2026-12-08, V26-101; trước đó: "Sân chùa" (mở đầu) và "Chánh
  điện", nhân vật ở đúng một khu vực mỗi lúc, đổi khu vực qua cửa chánh điện — AC-4.3, AC-4.4, bỏ).
- **Bồ đoàn** — thảm tròn trong chánh điện, xếp hàng đối diện tượng Phật; trống hoặc có một nhân vật ngồi; nhân vật của một
  HV ngồi nhiều nhất một bồ đoàn (AC-6.5). Đúng 24 bồ đoàn (4 hàng × 6), dùng chung cho mọi HV của workspace đang ở chánh
  điện (AC-5.1, REQ-11). Việc ngồi và lạy không được lưu.
- **Người ở chùa** — HV của một workspace đang mở S32 (một lần cho mỗi HV, theo nơi mở sau cùng — AC-11.6): vị trí, bồ đoàn
  đang ngồi; chỉ HV cùng workspace đang ở chùa thấy (AC-11.1); không lưu sau khi HV rời (AC-11.4). Người mới vào (hay mở ở
  thẻ / thiết bị khác) bắt đầu ngay trong cửa chánh điện (Sửa 2026-12-08, V26-101; trước đó: có thêm khu vực, chỉ HV cùng
  khu vực thấy nhau, người mới vào bắt đầu ở cổng).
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
  yên khi giảm chuyển động (Sửa 2026-12-05, V26-99: khung hình thấp không còn làm đứng yên — chỉ hạ chất lượng hình theo
  019 / AC-15.7; Sửa 2026-12-08, V26-102: khóm tre #3 không còn chuyển động — đứng yên ở mọi lúc, khói hương #4 và đèn lồng
  #7 vẫn chuyển động); "Gợi ý thiết kế" không phải tiêu chí. Dựng bằng hình khối như 019 §7, không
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
  | 3 | Sân trước lát đá giữa cổng và chánh điện; mỗi bên sân ít nhất một khóm tre (tổng ≥ 2 khóm), mỗi khóm ≥ 8 cây tre cao thấp khác nhau, có tán lá ở ngọn; mỗi khóm mọc trên một ụ đất và chân mọi cây tre nằm trên ụ đất đó, không cây nào mọc ra ngoài vùng đất trồng (V26-73) | khóm tre | — (khóm tre đứng yên — V26-102; trước đó: tre đung đưa nhẹ) | tre có thể mọc thêm dọc vài mét cuối "Đường lên chùa" — tre ngoài khuôn viên không chọn được (chạm = đi tới điểm gần nhất, 019 AC-12.5) |
  | 4 | Một lư hương lớn bằng đồng giữa sân trước và ít nhất 2 đèn đá trong khuôn viên | lư hương | khói hương bay lên | — |
  | 5 | Chánh điện ở cuối sân, quay mặt về cổng: đứng trên nền gạch / đá xám hai cấp; lan can gỗ đỏ quanh hiên; phía trước là bậc đá đôi (hai dãy bậc) có lan can đá trắng; mái hai tầng kiểu trùng thiềm hiết sơn (重檐歇山顶) lợp ngói ống xám đậm, đầu đao vểnh mạnh, có vật trang trí ở hai đầu nóc; đầu hồi màu đỏ có phù điêu vàng; cột đỏ; tường gạch xám có cửa sổ tròn; cửa chính tròn màu đỏ đính đinh vàng; một biển ngang trên cửa (thêm 2026-12-04) | chánh điện, nền, bậc đá | — | biển 大雄宝殿 trên cửa (chữ không bắt buộc đọc được trên bản đồ); trên bản đồ hiên có thể thu sát tường (cột áp tường, cửa sổ nằm giữa các cột) để mặt tiền hiện rõ từ góc nhìn của bản đồ |
  | 6 | Chánh điện là tòa nhà có mặt bằng lớn nhất và cao nhất (tính cả mái) trong mọi vùng ngoại ô (kể cả nhà ga hành khách, đài kiểm soát và nhà ga tàu của 022), và cao hơn cổng | — | — | — |
  | 7 | Ít nhất 2 đèn lồng đỏ treo ở cổng | — | đèn lồng đung đưa nhẹ | — |

  Hướng nhìn (Sửa 2026-12-04, chủ dự án — AC-2.1, NFR-11): cổng và mặt tiền chánh điện quay về "Đường lên chùa" (phía
  đông). Ở hướng nhìn bản đồ của cửa sổ rộng từ 1024 px, mọi đặc điểm của #5 — kể cả tường gạch có cửa sổ tròn, cửa chính
  tròn đỏ và biển trên cửa — nhìn thấy được; ở cửa sổ cầm dọc (cao hơn 1,1 lần chiều rộng) 019 xoay hướng nhìn bản đồ nên
  chánh điện quay cạnh bên về phía người xem: thấy nền, mái hai tầng, đầu hồi và tường bên, còn tường mặt tiền, cửa sổ
  tròn, cửa tròn và biển không bắt buộc nhìn thấy.

- **Bảng "Sân chùa" (S32) — bỏ 2026-12-08 (V26-101).** S32 không còn sân chùa: bảng này không còn là tiêu chí kiểm thử
  (AC-4.1, AC-4.7, NFR-11 không dẫn tới nó nữa). Lịch sử: bảng có 6 đặc điểm — cổng bài lâu của bảng "Diện mạo chùa trên bản
  đồ" #2 nhìn từ phía trong (nhân vật xuất phát ngay trong cổng), sân lát đá rộng, lư hương đồng giữa sân có khói hương, mỗi
  bên sân ≥ 1 khóm tre (≥ 8 cây, trên ụ đất — V26-73; tre đung đưa nhẹ), ≥ 4 đèn đá, mặt tiền chánh điện như bảng "Diện mạo
  chùa trên bản đồ" #5 với biển 大雄宝殿 (V26-67: bỏ gác chuông / gác trống, cây tùng / bách) —; mặt đi được: sân, bậc đá đôi,
  hiên tới cửa chánh điện; góc nhìn mở đầu phối cảnh thấp từ phía ngoài, bên phải cổng, nâng lên sau lần đi đầu tiên
  (2026-12-04, AC-4.8). Cổng bài lâu, khóm tre, lư hương, đèn đá và mặt tiền chánh điện vẫn có trên bản đồ S26 (bảng "Diện
  mạo chùa trên bản đồ" ở trên).

- **Bảng "Chánh điện" (S32 — AC-4.1, AC-5.1, AC-5.2, NFR-11).** Mặt đi được: sàn giữa các hàng bồ đoàn và khoảng trước cửa. Vật cản:
  tượng, tòa sen, bàn thờ, hòm công đức, cột, bồ đoàn (trừ khi ngồi vào). S32 mở ở đây: nhân vật xuất phát ngay phía trong
  cửa, quay về tượng Phật (AC-4.1); cửa chánh điện chỉ là một phần của khung cảnh — chạm vào như chạm vật cản (đi tới sàn gần
  nhất, AC-4.2), không ra ngoài (Sửa 2026-12-08, V26-101).

  | # | Đặc điểm tối thiểu | Chuyển động trang trí |
  |---|--------------------|-----------------------|
  | 1 | Tượng Phật màu vàng ngồi kiết già thiền định trên tòa sen, ở giữa phía trong cùng, cao (tính cả tòa sen) ít nhất 3 lần chiều cao nhân vật chibi đứng, có vầng hào quang phía sau. Dáng hiền hòa, tròn trịa kiểu chibi (Sửa 2026-12-01, V26-68): **đầu** to và tròn — chiều ngang chỉ hơi hẹp hơn chiều cao, không thuôn kiểu trái xoan —, không có má phồng ra hai bên; **mặt**: mắt nhắm (mí cong), lông mày cong, miệng mỉm cười nhẹ, mũi nhỏ, một chấm đỏ (bạch hào) giữa hai lông mày; **tóc màu đen**: các lọn xoắn ốc phủ đỉnh và sau đầu, trên đỉnh là nhục kế (búi lọn xoắn với một núm nhỏ); **không có tóc mái** — trán để trống, các lọn bắt đầu cao trên đỉnh đầu; **tai** nhỏ, hơi nhô ra khỏi đầu, dái tai dài; **thân** thon (không mập tròn như thân chibi), vai hẹp và xuôi; **áo cà sa** màu vàng đậm hơn phủ vai trái, vai phải để trần; một dải vải chéo ngực từ vai trái xuống hông phải, có viền đỏ và một hàng chấm vàng; chuỗi hạt ở cổ và vòng hạt ở cả hai cổ tay; hai tay đặt trong lòng, tay phải trên tay trái, hai ngón cái chạm nhau (ấn thiền định); hai lòng bàn chân ngửa lên ở phía trước, thấy các ngón chân; **tòa sen**: bệ đá tám cạnh, hai vòng cánh sen màu hồng, mặt ngồi màu vàng | — |
  | 2 | Bàn thờ dài trước tượng có ít nhất 2 nến, một lư hương nhỏ, hoa và mâm quả | ngọn nến lay nhẹ |
  | 3 | Hòm công đức có chữ 功德箱 đặt trước bàn thờ | — |
  | 4 | Ít nhất 4 cột đỏ và ít nhất 4 đèn lồng hoặc phướn (幡) treo | — |
  | 5 | Đúng 24 bồ đoàn tròn màu vàng nghệ hoặc nâu, xếp 4 hàng × 6 đối diện tượng, khoảng giữa các hàng đủ cho nhân vật đi | — |
  | 6 | Ánh sáng ấm, sàn gỗ hoặc gạch | — |
  | 7 | (V26-85) Hai bên chánh điện — bên ngoài tường hai bên của điện — là khuôn viên chùa như sân ngoài, không phải nền đá trơn: mỗi bên một lối đi lát đá dọc theo điện có bó vỉa đá và 3 đèn đá; một vườn cỏ có 3 khóm tre (mỗi khóm ≥ 8 cây tre cao thấp khác nhau, có tán lá ở ngọn, mọc trên một ụ đất và chân mọi cây tre nằm trên ụ đất đó — như bảng "Diện mạo chùa trên bản đồ" #3) và bụi cây thấp; tường bao màu đỏ có mái ngói xám chạy dọc mỗi bên và sau hai góc sau của điện; cây thông trên sườn đồi bên ngoài tường và phía sau điện. Chỉ để trang trí: không đi được, không chọn được, không có công trình hay điểm đến nào | — (khóm tre đứng yên — V26-102; trước đó: khóm tre đung đưa nhẹ như ở sân) |

  Khuôn viên hai bên chánh điện (#7) không đổi góc nhìn, mặt đi được, bồ đoàn hay việc nào của bảng dưới; trên điện thoại
  góc nhìn đi theo nhân vật bên trong điện nên khuôn viên chỉ hiện ở hai mép khung cảnh (Sửa 2026-12-03, V26-95 theo V26-85;
  trước đó: quanh điện là nền đá trơn).

  Tượng Phật là hình trong cảnh: không chọn được, không mặc trang bị, không chuyển động, không có hiệu ứng vui nhộn nào
  (AC-5.2, AC-5.3). Gợi ý thiết kế: tượng Phật Thích Ca Mâu Ni (释迦牟尼佛) như chánh điện chùa Hán truyền.

  Các chi tiết của tượng ở dòng #1 (mặt, tóc, tai, áo, dải chéo ngực, chuỗi hạt, tay, chân, tòa sen) được kiểm tra trên ảnh
  chụp "Chánh điện" ở 1280×720 (phóng to ảnh khi cần); ngưỡng cạnh ≥ 12 px của NFR-11 áp dụng cho cả tượng như một đặc điểm
  (V26-68). Gợi ý thiết kế (V26-68, theo bản chủ dự án đã chốt): mặt (không tính tóc và tai) rộng khoảng 0,7 lần chiều cao;
  thân rộng khoảng 0,65 lần và sâu khoảng 0,8 lần so với một thân tròn cùng chiều cao; da và mặt ngồi của tòa sen màu vàng
  kim, áo cà sa vàng đậm hơn; tóc đen với đầu mỗi lọn sáng hơn một chút để các lọn hiện rõ.

- **Dòng "Chùa" của menu "Chỉ đường" (bổ sung bảng "Điểm đến chỉ đường" của 019 §7 — AC-3.1, AC-3.2):** dòng cấp trên
  cùng thứ 6 của 8, sau "Giao tiếp" và trước "Nhà sinh hoạt cộng đồng", không thuộc nhóm nào (Sửa 2026-12-03, V26-90;
  trước đó: #10); tên ngắn
  "Chùa"; biểu tượng 3D: cổng bài lâu ba gian cùng phần trước của chánh điện với mái hai tầng — khung hình bỏ tường bao,
  khóm tre và phía sau khuôn viên, để cổng là một phần rõ của hình chứ không chỉ vài điểm ảnh ở góc (Sửa 2026-12-04, QA
  TC-016); điểm đích: điểm trước cửa của "Chùa" ở vùng
  "Ngoại ô phía tây"; loại: công trình — làm nổi bật khi đi tới, tới nơi quay về phía cổng, không mở gì. Thứ tự trong danh
  sách tương đương theo AC-2.4 (thẻ 2D — bỏ 2026-12-04, V26-96) (Sửa 2026-11-30, V26-67; trước đó: cổng chùa cùng mái chánh điện, điểm đích ở vùng
  ngoại ô của 022).

- **Câu chữ giao diện (nguyên văn; {n}, {a}, {s}, {k}, {t}, {m}, {u} là số; ngày "dd/MM/yyyy", giờ "HH:mm" giờ Việt
  Nam):**

  | Chỗ | Câu chữ | AC |
  |-----|---------|----|
  | S26 | tên lơ lửng / mục / dòng menu "Chùa" · mô tả "Lạy Phật, cầu nguyện và cúng dường ở ngôi chùa ngoại ô." | AC-2.1, AC-2.4, AC-3.1 |
  | Thanh trên S32 | "Quay lại" · "Chùa · 寺庙 sìmiào" · "Chánh điện" · "Lời cầu nguyện của tôi" (bỏ 2026-12-08, V26-101: "Sân chùa") | AC-1.1 |
  | Bảng dưới | "Chạm một bồ đoàn trống để ngồi xuống lạy Phật." · "Ngồi vào bồ đoàn" · "Lạy Phật" · "Cầu nguyện" · "Cúng dường" · "Đứng dậy" · "Bồ đoàn này đã có người ngồi. Hãy chọn bồ đoàn khác." · "Các bồ đoàn đều đã có người ngồi. Bạn vẫn có thể lạy Phật, cầu nguyện và cúng dường khi đứng." (bỏ 2026-12-08, V26-101: "Vào chánh điện để lạy Phật, cầu nguyện và cúng dường." · "Vào chánh điện" · "Ra sân chùa") | REQ-5, REQ-6 |
  | Hộp "Cầu nguyện" | "Cầu nguyện" · "Lời cầu nguyện của bạn" · "Viết lời cầu nguyện của bạn…" · "{n}/500" · "Hôm nay: {k}/10 lời cầu nguyện" · "Giáo viên của bạn đọc được lời cầu nguyện này. Học viên khác không đọc được." · "Hủy" · "Gửi lời cầu nguyện" · "Hãy viết lời cầu nguyện trước khi gửi." · "Bỏ lời cầu nguyện đang viết?" · "Tiếp tục viết" · "Bỏ" | AC-7.1, AC-7.3, AC-7.4 |
  | Kết quả cầu nguyện | "Lời cầu nguyện của bạn đã được gửi." · "Chưa gửi được lời cầu nguyện. Vui lòng thử lại." · "Hôm nay bạn đã gửi đủ 10 lời cầu nguyện. Hãy quay lại vào ngày mai." | AC-7.2, AC-7.5, AC-8.2 |
  | Lời cầu nguyện của tôi | "Lời cầu nguyện của tôi" · "Xem thêm" · "Đóng" · "Bạn chưa gửi lời cầu nguyện nào." | AC-8.4, AC-8.5 |
  | Bảng "Cúng dường" | "Cúng dường" · "Số dư: {n} xu" · "Bạn đã cúng dường tổng cộng {t} xu" · "10 xu" · "50 xu" · "100 xu" · "500 xu" · "Số xu khác" · "Xu cúng dường được trừ khỏi ví và không được hoàn lại." · "Đóng" · "Cúng dường {a} xu" · "Số xu phải là số nguyên từ 10 đến 100.000 xu." · "Bạn không đủ xu. Số dư: {s} xu." · "Bạn chưa đủ xu để cúng dường. Chơi trò chơi để nhận thêm xu." | AC-9.1 – AC-9.3, AC-9.6, AC-9.7 |
  | Hộp xác nhận | "Xác nhận cúng dường" · "Bạn cúng dường {a} xu. Xu đã cúng dường không được hoàn lại." · "Hủy" · "Xác nhận" | AC-9.4 |
  | Kết quả cúng dường | "Bạn đã cúng dường {a} xu. Cảm ơn tấm lòng của bạn." · "Bạn không đủ xu để cúng dường {a} xu." · "Chưa cúng dường được. Vui lòng thử lại." | AC-9.5, AC-10.1, AC-10.3 |
  | "Lịch sử xu" (017) | "Cúng dường ở chùa" | AC-10.4 |
  | Hình 3D không chạy được (V26-96) | "Không tải được hình 3D" · "Thiết bị hoặc kết nối mạng của bạn chưa hiển thị được phần này. Hãy kiểm tra kết nối rồi mở lại sau." · "Về trang chủ" | AC-15.1, AC-15.6 |
  | Trình đọc màn hình / giảm chuyển động | "Bạn đã lạy Phật." · "Bạn đã ngồi vào bồ đoàn." (bỏ 2026-12-08, V26-101: "Bạn đang ở {tên khu vực}."; bỏ 2026-12-04, V26-96: "Thiết bị của bạn không hiển thị được hình 3D. Bạn vẫn dùng được đầy đủ.") | AC-15.2, AC-15.4 |
  | Lỗi tải S32 | "Không tải được Chùa. Vui lòng thử lại." · "Thử lại" | AC-1.6 |
  | T29 | "Lời cầu nguyện" · "Lời cầu nguyện học viên gửi ở Chùa trong mục Giải trí. Học viên được báo trước rằng giáo viên đọc được lời cầu nguyện." · "Tổng: {n} lời cầu nguyện" · "Thời gian" · "Học viên" · "Lời cầu nguyện" · "Chưa có lời cầu nguyện nào. Học viên gửi lời cầu nguyện ở Chùa trong mục Giải trí." · "Trạng thái" · "Không tải được danh sách lời cầu nguyện. Vui lòng thử lại." · "Thử lại" | REQ-12 |
  | T29 — quản lý | "Tìm theo nội dung hoặc tên học viên" · "Tìm thấy {m} lời cầu nguyện" · "Học viên" · "Tất cả học viên" · "Từ ngày" · "Đến ngày" · "Không có lời cầu nguyện nào khớp với tìm kiếm và bộ lọc." · "Xóa bộ lọc" · "Ngày bắt đầu phải trước hoặc bằng ngày kết thúc." · "Chưa đọc" · "Đã đọc" · "Chưa đọc: {u}" · "Đánh dấu đã đọc" · "Đánh dấu chưa đọc" | REQ-13 |
  | S32 — người khác ở chùa | Họ tên lơ lửng trên nhân vật của HV khác · "Bạn đang ở chùa trên một thẻ hoặc thiết bị khác." · "Dùng ở đây" | AC-11.1, AC-11.6 |

- Tham chiếu (không thuộc module này): ví xu, giao dịch, "Lịch sử xu", giới hạn 300 xu / ngày (017); S26, công trình, nhân
  vật đi bộ, danh sách tương đương, menu "Chỉ đường" (019); màn hình "Không tải được hình 3D" dùng chung của các màn hình
  Giải trí (V26-96); ngoại ô, "Đường ra ngoại ô", "Sân bay", "Ga tàu" (022);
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
- **HV bị khóa trong lúc đang ở S32:** nhân vật biến khỏi S32 của người khác trong ≤ 10 giây (AC-11.4); thao tác kế tiếp
  của HV đó trên S32 — kể cả chỉ chạm sàn để đi, ngồi, đứng dậy hay lạy — bị từ chối và HV về A01 (AC-11.7; Sửa 2026-12-04,
  QA TC-076; trước đó: chỉ thao tác gọi tới hệ thống mới về A01); lời cầu nguyện đã gửi vẫn hiện trên T29 (AC-14.5). **HV bị xóa:** lời cầu nguyện biến mất khỏi T29 ngay, bị xóa hẳn trong 24 giờ (AC-14.6).
- **GV mở S32 / HV mở T29 / chưa đăng nhập:** A05 / S01 / A01 (AC-1.4, AC-14.4, AC-1.3; T29 khi chưa đăng nhập → A01 theo quy tắc chung của các màn hình T*). HV mở đường dẫn tới lời cầu
  nguyện của người khác → A05 (AC-14.3).
- **Cả 24 bồ đoàn đều có người ngồi:** HV thứ 25 trong chánh điện đứng, vẫn lạy Phật, cầu nguyện, cúng dường được
  (AC-6.7); khi một bồ đoàn trống lại, "Ngồi vào bồ đoàn" bật lại.
- **Hai HV chạm cùng một bồ đoàn gần như cùng lúc:** đúng một người ngồi được, người kia nhận thông báo của AC-6.6 (AC-11.5).
- **HV đang ngồi thì mất mạng:** sau ≤ 10 giây nhân vật biến mất, bồ đoàn trống lại cho người khác (AC-11.4).
- **Một HV mở S32 trên điện thoại và máy tính:** người khác chỉ thấy một nhân vật (AC-11.6), không lúc nào biến mất; nhân
  vật chuyển tới ngay trong cửa chánh điện (nơi mở sau cùng bắt đầu ở đó), bồ đoàn ở nơi trước trống lại. Tải lại trang
  cũng là một lần mở mới: bắt đầu ngay trong cửa chánh điện. (Sửa 2026-12-08, V26-101; trước đó: "Sân chùa" ngay trong cổng.)
- **Mạng chập chờn vài giây trên cùng một trang S32:** trang tự nối lại; người khác vẫn thấy nhân vật ở nguyên chỗ / bồ
  đoàn, không biến mất rồi hiện lại (AC-11.8); mất kết nối lâu hơn ngưỡng của AC-11.4 thì nhân vật biến mất, bồ đoàn trống.
- **HV khác đang gửi lời cầu nguyện hay cúng dường:** người xung quanh chỉ thấy nhân vật lạy một lạy, không thấy nội dung,
  số xu hay việc cúng dường (AC-11.2).
- **Chạm tượng Phật, bàn thờ, hòm công đức, một cột:** chỉ đi tới sàn ngay phía trước vật đó (tượng → trước bàn thờ), không
  mở gì, không bao giờ đứng sau bàn thờ, cạnh bệ tượng hay sau cột (AC-5.2).
- **Chạm cỏ, tre, đèn đá, tường bao ở khuôn viên hai bên chánh điện:** không có gì xảy ra — không dấu đích, nhân vật không
  đi, không đứng dậy nếu đang quỳ (AC-5.5).
- **Chạm cửa chánh điện từ bên trong:** như chạm một vật cản — nhân vật đi tới sàn gần nhất ngay trong cửa, không rời chùa,
  không mở gì, không có màn tối dần (AC-4.2); rời chùa chỉ bằng "Quay lại" hay thao tác quay lại (AC-1.5). (Sửa 2026-12-08,
  V26-101; trước đó: "Chạm cửa tròn của chánh điện ở Sân chùa" như chọn "Vào chánh điện", chạm cửa từ bên trong ra sân chùa.)
- **Đang quỳ trên bồ đoàn mà muốn ra sân chùa** (bỏ 2026-12-08, V26-101 — không còn sân chùa; chỉ "Quay lại" rời chùa, kể cả
  khi đang quỳ, AC-1.5, AC-11.4): bảng dưới chỉ có "Lạy Phật", "Cầu nguyện", "Cúng dường", "Đứng dậy"
  (AC-6.1) — không có "Ra sân chùa"; chạm cửa chánh điện → nhân vật đứng dậy rồi đi ra (AC-4.4); hoặc "Đứng dậy" rồi "Ra
  sân chùa" (cách dùng bàn phím, AC-15.2). (Sửa 2026-12-03, V26-95; trước đó: "Đang ngồi rồi chọn 'Ra sân chùa'".)
- **Nhiệm vụ hằng ngày (023, V26-89):** HV có nhiệm vụ "Cầu nguyện và cúng dường ở Chùa" → gửi 1 lời cầu nguyện = 1/2,
  cúng dường 10 xu = 2/2, nhiệm vụ "Hoàn thành", thông báo của 023 hiện ở cạnh trên S32 (AC-8.6, AC-10.7); gửi thêm lời
  cầu nguyện hay cúng dường lần nữa cùng ngày → không tính thêm, không thông báo lần hai; lần gửi lặp lại, lời quá 10 lời
  / ngày, lần cúng dường không đủ xu → không báo cho 023; HV chỉ có "Cầu nguyện ở Chùa" (dưới 10 xu lúc rút nhiệm vụ) → 1
  lời cầu nguyện là xong. Xu thưởng chỉ cộng khi chọn "Nhận thưởng" trên S26 (023); GV không thấy nhiệm vụ nào (T29 vẫn chỉ
  có lời cầu nguyện).
- **Thiết bị yếu:** khung hình thấp → giữ 3D và mọi chuyển động (đi bộ, lạy, người khác đi tới chỗ, khói hương, đèn lồng,
  ngọn nến — khóm tre luôn đứng yên từ V26-102), chỉ hạ độ phân giải vẽ, độ nét bóng và nhịp vẽ vật trang trí, nâng lại khi mượt; không báo gì (AC-15.7). (Sửa
  2026-12-05, V26-99; trước đó: dừng chuyển động trang trí — AC-15.5, bỏ.)
- **Mất hình 3D rồi có lại trong 3 giây (điện thoại chuyển ứng dụng rồi quay lại, thiếu bộ nhớ đồ họa):** khung cảnh vẽ
  lại với nguyên chỗ, tư thế, hộp đang mở và chữ đang viết; việc đi, lạy dở vẫn tiếp diễn trong lúc mất hình; HV khác
  vẫn thấy nhân vật của HV ở nguyên bồ đoàn; không tải lại dữ liệu, không màn hình lỗi (AC-15.8). Thẻ chạy nền lâu hơn mà
  trình duyệt trả lại hình khi thẻ hiện lại trong 3 giây kể từ lúc mất → vẫn như trên.
- **Phần hình 3D không tải được (mạng chập chờn, bản phát hành mới thay tệp):** thử lại sau 0,5 giây và 1,5 giây; vẫn
  không được → tải lại trang một lần cho thẻ đó trong phiên (S32 mở lại từ đầu, lời đang viết mất như AC-1.5, không ghi hay
  trừ gì); lần sau vẫn không được → màn hình "Không tải được hình 3D" (AC-15.9, AC-15.1). Lần thứ hai trong cùng phiên thẻ
  không tải lại trang nữa (không có vòng tải lại).
- **Mất 3D giữa chừng không phục hồi được (mất hình quá 3 giây, lỗi khung cảnh):** S32 thay bằng màn hình "Không tải được hình 3D" (AC-15.1) — hộp đang
  mở đóng lại, lời cầu nguyện đang viết mà chưa gửi và số xu chưa xác nhận bị bỏ, không ghi gì (như AC-1.5); lời đã gửi và
  xu đã trừ giữ nguyên; nhân vật rời chùa dùng chung (người khác thấy biến mất theo AC-11.4). "Về trang chủ" → S01,
  "Quay lại" → S26 (AC-15.6, AC-1.5). (Sửa 2026-12-04, V26-96; trước đó: chuyển sang bản 2D, giữ hộp đang mở. Sửa
  2026-12-05, V26-99: chỉ sau 3 giây chờ hình có lại — AC-15.8.)
- **Không có 3D ngay từ đầu (thiết bị không hỗ trợ, phần hình 3D không tải được):** chỉ có màn hình "Không tải được hình
  3D"; không có cách cầu nguyện hay cúng dường trên thiết bị đó (V26-96); "Lời cầu nguyện của tôi" không có trên màn hình
  này.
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
- **Đang mở S32 lúc bản V26-101 được phát hành (trang cũ chưa tải lại):** trang cũ có thể vẫn gửi kèm khu vực "Sân chùa" /
  "Chánh điện" khi đi; hệ thống bỏ qua phần đó và HV khác thấy nhân vật đi trong chánh điện như mọi lần đi khác (AC-11.1);
  lần mở S32 kế tiếp bắt đầu ngay trong cửa chánh điện (AC-4.1). Không có dữ liệu nào cần chuyển (vị trí trong chùa không
  được lưu).
- **Khóm tre (V26-102):** trên S26 (4 khóm ở sân trước của "Chùa") và ở khuôn viên hai bên chánh điện S32 (6 khóm) đứng yên ở
  mọi lúc — có hay không giảm chuyển động, máy nhanh hay chậm; khói hương, đèn lồng, ngọn nến vẫn chuyển động trừ khi giảm
  chuyển động (§7, AC-15.4, AC-15.7).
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
- Thưởng xu, huy hiệu hay "phúc" của chùa cho việc lạy, cầu nguyện, cúng dường (Sửa 2026-12-03, V26-89: nhiệm vụ hằng ngày
  (023) về cầu nguyện / cúng dường nay có — chùa chỉ báo việc đã làm cho 023, AC-8.6, AC-10.7; thưởng là của 023); nhiệm vụ
  của 023 về lạy Phật.
- Trò chuyện trong chùa (AC-11.3); chùa trong "Kênh chung" (020).
- GV cấu hình chùa (bật / tắt, mức cúng dường, câu chữ); GV vào S32.
- Nhiều chùa, công trình của tôn giáo khác; công trình, điểm đến hay dòng "Chỉ đường" nào khác ở vùng "Ngoại ô phía tây";
  đường nối thẳng giữa hai vùng ngoại ô (V26-67); gác chuông, gác trống, bảo tháp (bỏ ở V26-67).
- Bản nháp lời cầu nguyện, sửa hay xóa lời đã gửi (AC-8.3); lọc từ cấm cho lời cầu nguyện (AC-8.1).
- T29: ẩn, xóa, xuất tệp, trả lời; đánh dấu đã đọc hàng loạt; bộ lọc theo trạng thái đọc.
- GV thấy việc cúng dường; giới hạn cúng dường mỗi ngày; "công đức" hay phần thưởng cho việc cúng dường (AC-10.6, AC-14.2).
- Bản 2D của S32 và thẻ 2D "Chùa" trên S26 (bỏ 2026-12-04, V26-96); nút thử lại hình 3D trên màn hình "Không tải được hình
  3D"; cầu nguyện hay cúng dường trên thiết bị không chạy được 3D (V26-96).
- Chế độ "đứng yên" khi khung hình thấp (bỏ 2026-12-05, V26-99 — AC-15.5); tùy chọn chất lượng hình do HV tự chọn; thông
  báo nào cho HV khi chất lượng hình được hạ hay nâng (V26-99).
- Sân chùa trong S32 (bỏ 2026-12-08, V26-101): khung cảnh sân chùa, "Vào chánh điện", "Ra sân chùa", ra / vào qua cửa
  chánh điện, màn tối dần giữa hai khu vực; khuôn viên bên ngoài của chùa chỉ còn trên bản đồ S26. Khóm tre đung đưa trên
  S26 hay S32 (bỏ 2026-12-08, V26-102).

## 10. Assumptions & Dependencies

Quyết định của stakeholder được dùng: D1 (workspace riêng của mỗi GV), V14-1 / V15 (Tự học chỉ cho HV, không cần lớp,
riêng tư — **024 là ngoại lệ có chủ đích cho lời cầu nguyện**), V19-1 (HV mở màn hình T* → S01), V26-25 / V26-33 (ví xu,
"Lịch sử xu" của 017), V26-44 – V26-50 (019 — S26, công trình, nhân vật đi bộ, menu "Chỉ đường"), V26-46 (020), V26-53
(021 — tiền lệ một công trình mới mở màn hình toàn cửa sổ, trừ xu trên ví 017), V26-57 / V26-64 (022 — ngoại ô, "Sân bay"
#15, "Ga tàu" #16, menu 9 dòng), **V26-66** (2026-11-30: module 024 — yêu cầu của chủ dự án, xem §12), **V26-67**
(2026-11-30: chùa ra vùng "Ngoại ô phía tây", lớn hơn, cổng bài lâu, khóm tre, chánh điện vẽ lại — xem §12), và — làm trong
mã trước, đưa vào spec ở **V26-95** (2026-12-03, §12) — **V26-73** (chân tre trên ụ đất — sửa lỗi), **V26-85** (khuôn viên
chùa hai bên chánh điện), **V26-89** (lời cầu nguyện và lần cúng dường báo cho Nhiệm vụ hằng ngày 023, thông báo trên S32),
**V26-90** (menu "Chỉ đường" 8 dòng cấp trên cùng, "Chùa" thứ 6), **V26-96** (2026-12-04: bỏ bản 2D của mọi màn hình Giải
trí; khi 3D không chạy được hiện "Không tải được hình 3D" + "Về trang chủ" — §12), **V26-97** (2026-12-04: câu trả lời Q1
của chủ dự án — "Chùa là mục cuối" — §12) và quyết định của chủ dự án ngày 2026-12-04 về góc nhìn mở đầu thấp hơn của
"Sân chùa" (TC-020, §12), **V26-99** (2026-12-04: hiệu năng khu Giải trí — chất lượng thích ứng thay chế độ "đứng yên",
  hình 3D tự phục hồi, ghi nhận lý do màn hình lỗi 3D, ngân sách hiệu năng của `docs/perf/2026-12-04-giai-tri-performance-plan.md`
  §1; vòng đời khung cảnh Giải trí theo ADR-0014 — §12), **V26-101** (2026-12-05: S32 mở thẳng bên trong chánh điện, bỏ sân
  chùa — §12) và **V26-102** (2026-12-05: khóm tre không còn đung đưa — §12).

Phụ thuộc module:

- **017** — ví xu (số dư nguyên không âm, không trừ hai lần), giao dịch, "Lịch sử xu". 024 thêm loại giao dịch "Cúng dường ở
  chùa" (AC-10.4). **Cần sửa ở lần đổi spec 017 kế tiếp:** AC-7.8 (trừ xu chỉ qua việc mua) phải cho phép cúng dường như đã
  cần cho 018 / 021; AC-8.4 thêm loại giao dịch; AC-17.5 thêm S32 vào các màn hình toàn cửa sổ không có nút giỏ hàng; §7
  "Giao dịch xu"; NFR-4 / NFR-5 tính cả cúng dường. Trong lúc chờ, về các điểm này 024 là chuẩn.
- **019** — (V26-96) S26 không còn bản 2D, màn hình "Không tải được hình 3D" là của 019 / dùng chung; (V26-99) bản đồ S26
  được giữ sống trong cả lần vào khu Giải trí — S32 mở bên trên, quay lại không dựng lại bản đồ (024 AC-2.5 và ngân sách quay
  lại của NFR-1 dựa vào đó), việc thử lại phần hình 3D, chờ hình có lại 3 giây và ghi nhận lý do màn hình lỗi là quy tắc
  chung của các màn hình Giải trí (024 AC-15.1, AC-15.8 – AC-15.10 là phần của S32); bản đồ xoay hướng
  nhìn ở cửa sổ cầm dọc (024 AC-2.1 dựa vào đó). S26 và mọi quy tắc trên đó áp dụng nguyên vẹn cho công trình #17 và dòng menu "Chùa" (V26-90: dòng cấp trên
  cùng thứ 6 của 8 — các mục "#10", "→ 10" dưới đây là lịch sử; 019 có thêm #18, #19 sau "Chùa"). **Cần sửa ở lần đổi spec 019
  kế tiếp:** bảng "Công trình trên bản đồ" thêm #17; bảng "Điểm đến chỉ đường" thêm #10 và số dòng menu (019 AC-14.2, NFR-10)
  → 10; AC-12.7 (thời gian đi tới công trình xa nhất — chùa và ngoại ô có ngưỡng riêng 10 – 18 giây ở 024 AC-2.2); NFR-4 (tên
  lơ lửng không chồng, tính cả #17). **Thêm từ V26-67:** §7 bản đồ có thêm vùng "Ngoại ô phía tây" (dải rừng ngăn phía tây,
  "Đường lên chùa") và giới hạn kéo / mức 0 % tính cả vùng đó (024 AC-2.7); mọi câu chữ của 019 nói chùa ở ngoại ô phía nam
  sửa theo 024. **Thêm từ V26-102:** câu chữ của 019 §7 về công trình #17 ("tre đung đưa nhẹ") sửa theo bảng "Diện mạo
  chùa trên bản đồ" #3 của 024 — khóm tre đứng yên (019 sửa trong cùng đợt thay đổi).
- **022** — ngoại ô của "Sân bay" / "Ga tàu", "Đường ra ngoại ô", bìa rừng và giới hạn bản đồ. **Cần sửa ở lần đổi spec 022
  kế tiếp:** AC-2.6, AC-24.3, AC-24.4, NFR-9 ("9 dòng" → 10; ngưỡng không cuộn từ 640 px → 680 px vì 10 × 44 px cùng lề > 70
  % của 640 px); NFR-15 / NFR-16 (ngân sách tải và khung hình tính cả chùa — 024 NFR-2). **Sửa 2026-11-30 (V26-67):** chùa
  không còn ở vùng ngoại ô của 022 — bỏ các điểm cũ "§7 'Ngoại ô' thêm khu 'Chùa' và 'Đường lên chùa'" và "AC-23.4 thêm
  'Đường lên chùa'"; thay bằng: AC-23.1 / AC-23.7 (bìa rừng quanh "toàn bộ bản đồ đã mở rộng", mức 0 %) tính cả vùng "Ngoại
  ô phía tây" của 024; mọi câu chữ của 022 nói chùa ở cạnh "Sân bay" / "Ga tàu" sửa theo 024. 022 đang ở `draft` /
  `clarified` (V26-65) nên có thể gộp ngay khi duyệt lại.
- **021** — AC-2.5 ("6 dòng") đã lỗi thời từ 022; số dòng menu theo 024 AC-3.1 khi sửa 021. (V26-95: 021 AC-2.5 nay nói
  "Số may mắn" là dòng cấp trên cùng thứ 4 của 8, ngưỡng không cần cuộn theo 019 / 024 AC-3.1.)
- **020** — không đổi spec: HV mở S32 thì rời thành phố theo 020 AC-1.4. Chánh điện dùng chung (Q-4 = A) cần hiện diện theo
  thời gian thực riêng cho chùa (REQ-11) — kế hoạch dùng lại cách truyền của 020 (ADR-0013: một tiến trình, giữ trong bộ
  nhớ) và ghi tác động; không có trò chuyện nên không dùng bộ lọc từ cấm hay giới hạn tốc độ tin nhắn của 020.
- **016 / 017 (T28)** — T29 là một mục mới của thanh điều hướng Kho tự học, sau "Giá Cửa hàng" (giả định, §12); 016 không
  đổi hành vi.
- **011** — nhân vật chibi như đang mặc; 024 chỉ thêm động tác quỳ, chắp tay, lạy (AC-5.3, AC-6.2) — kế hoạch nói rõ chỗ thêm.
- **001** — tài khoản HV (kích hoạt, khóa, xóa), định tuyến theo vai trò, A01, A05. Lời cầu nguyện và lần cúng dường là dữ
  liệu của HV, xóa trong 24 giờ theo cơ chế của 001 AC-20.6 (AC-14.6); kế hoạch nối việc này vào luồng xóa HV.
- **023** — (Sửa 2026-12-03, V26-89; trước đó: "không đổi: chùa không có nhiệm vụ") nhiệm vụ "Hoạt động" của 023 có "Cầu
  nguyện và cúng dường ở Chùa" (1 lời cầu nguyện + 1 lần cúng dường) và "Cầu nguyện ở Chùa"; 024 báo mỗi lời cầu nguyện
  được lưu và mỗi lần cúng dường được trừ xu cho 023, đúng một lần (AC-8.6, AC-10.7), và hiện thông báo hoàn thành của 023
  trên S32; quy tắc rút nhiệm vụ, phần thưởng, "Nhận thưởng" và riêng tư của nhiệm vụ thuộc 023. **008, 009, 003 – 006** —
  không phụ thuộc (AC-14.1, AC-14.2).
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
cũng không mở câu hỏi mới: chủ dự án chốt bản đã dựng (§12 "Session 2026-12-01 — V26-68"). Thay đổi V26-96 / V26-97 và
quyết định góc nhìn 2026-12-04 không mở câu hỏi mới; các điểm chi tiết là giả định ở §12 "Session 2026-12-04 (V26-96,
V26-97)" — đáng chú ý: câu trả lời Q1 «Chùa là mục cuối» được hiểu là "mục cuối mở một nơi" vì danh sách tương đương của
019 (AC-11.1) và mã vẫn có hai mục cảnh quan #18, #19 sau "Chùa". Thay đổi V26-101 / V26-102 (2026-12-08) không mở câu hỏi
mới; các điểm chi tiết là giả định ở §12 "Session 2026-12-08 (V26-101, V26-102)".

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

### Session 2026-12-03 (V26-95)

Đồng bộ spec với mã đã xây theo quyết định V26-95 (chủ dự án canh, 2026-12-03: «update hết lại tất cả các spec và test case
của tất cả feature và module còn thiếu trước»; chạy không hỏi — headless). Các quyết định dưới đây đã làm trong mã trước
(ghi "Applied in code — spec change pending" ở `docs/steering/decisions.md`); mã là chuẩn khi dòng quyết định và mã khác
nhau. Không AC nào bị bỏ hay đánh số lại; AC mới: AC-8.6, AC-10.7.

Quyết định của chủ dự án đưa vào spec:

- Q: Khóm tre của chùa (S26 và "Sân chùa") mọc thế nào? → A: Chân mọi cây tre nằm trên ụ đất của khóm, không cây nào mọc ra ngoài vùng đất trồng — sửa lỗi, không đổi hành vi (§7 bảng "Diện mạo chùa trên bản đồ" #3, bảng "Sân chùa" #4) (source: stakeholder V26-73 — «các cây tre ở chùa đang render ngoài vùng đất trồng»; mã: `temple-model.ts` — chân cây ≤ 0,6 r từ tâm, ụ đất 0,7 r)
- Q: Hai bên chánh điện trông thế nào? → A: Như khuôn viên bên ngoài: lối đi lát đá có bó vỉa và 3 đèn đá mỗi bên, vườn cỏ với 3 khóm tre đung đưa và bụi cây thấp, tường bao đỏ mái ngói xám, cây thông trên sườn đồi ngoài tường và sau điện; chỉ để trang trí — góc nhìn, mặt đi được, bồ đoàn, các nút không đổi (§7 bảng "Chánh điện" #7) (source: stakeholder V26-85 — «Khi vào bên trong chùa chỗ có tượng phật thì background 2 bên là như khuôn viên bên ngoài chùa»; mã: `temple-art.ts` `hallGrounds`, `HALL_SIDE_BAMBOO`)
- Q: Dòng "Chùa" ở đâu trong "Chỉ đường"? → A: Dòng cấp trên cùng thứ 6 trong 8 — Khu trò chơi, Cửa hàng, Công viên, Số may mắn, Giao tiếp, **Chùa**, Nhà sinh hoạt cộng đồng, Trang trại bò sữa —, không thuộc nhóm nào; đi tới cổng như trước (AC-3.1, AC-3.3, AC-3.4, §7) (source: stakeholder V26-90; mã: `village-items.ts` `DESTINATIONS`)
- Q: Cầu nguyện, cúng dường có liên quan tới Nhiệm vụ hằng ngày không? → A: Có — mỗi lời cầu nguyện được lưu và mỗi lần cúng dường được trừ xu được báo cho 023 (nhiệm vụ "Cầu nguyện và cúng dường ở Chùa" hay "Cầu nguyện ở Chùa"); thông báo hoàn thành nhiệm vụ của 023 hiện trên S32 (AC-8.6, AC-10.7 mới; §9, §10 sửa) (source: stakeholder V26-89; mã: `temple.service.ts` `missions.record(… { kind: 'prayer' })` sau khi lưu lời cầu nguyện, `{ kind: 'offering' }` khi lần cúng dường không phải lần gửi lại; `TemplePage.tsx` `MissionNotice`)

Giả định của product-analyst (người duyệt có thể sửa khi duyệt lại):

- Q: AC-4.4 đòi nút "Ra sân chùa" khi đang quỳ nhưng AC-6.1 chỉ cho bốn nút (QA 2026-12-01-0429, TC-024) — theo bên nào? → A: Theo mã và AC-6.1: khi quỳ bảng dưới chỉ có "Lạy Phật", "Cầu nguyện", "Cúng dường", "Đứng dậy"; ra sân chùa bằng chạm cửa chánh điện (nhân vật đứng dậy rồi đi ra) hoặc "Đứng dậy" rồi "Ra sân chùa". AC-4.4 sửa câu chữ cho rõ; AC-6.1 không đổi (AC-4.4, §8) (source: assumption — product-analyst, V26-95 — mã `TemplePage.tsx`: khi `seat !== null` các nút là `bow, pray, offer, standUp`; chạm cửa gọi `exitHall` → `walk` → đứng dậy trước; giữ bảng dưới gọn khi quỳ như AC-6.1 đã được QA xác nhận)
- Q: Thứ tự mục "Chùa" trong danh sách tương đương / thẻ 2D? → A: #17 — sau "Sân bay" (#15), "Ga tàu" (#16), trước "Nhà sinh hoạt cộng đồng" (#18) và "Trang trại bò sữa" (#19) mà 019 thêm sau (V26-69, V26-70); "đứng sau mọi công trình đã có" không còn là "đứng cuối" (AC-2.4) (source: assumption — product-analyst, V26-95 — đúng thứ tự `CITY_ITEM_IDS` / `VILLAGE_ITEMS` của mã)
- Q: Menu 8 dòng cấp trên cùng có còn ngưỡng "không cần cuộn từ cửa sổ cao 680 px"? → A: Có — 8 dòng cấp trên cùng ít hơn 10 dòng cũ nên vẫn vừa từ 680 px; dưới 680 px cuộn bên trong không thanh cuộn, ≥ 5 dòng trọn vẹn ở 360 px (AC-3.1, AC-3.3); dòng con của "Công viên" / "Giao tiếp" mở thành menu con của 019 (source: assumption — product-analyst, V26-95 — giữ ngưỡng đã duyệt, chỉ đổi số dòng)
- Q: Lời cầu nguyện / lần cúng dường nào được báo cho 023? → A: Chỉ lời được lưu lần đầu và lần cúng dường trừ xu lần đầu; lần gửi lặp lại, lời bị từ chối (rỗng, quá 500 ký tự, quá 10 lời / ngày), lần cúng dường không đủ xu thì không; báo đúng một lần, không kèm nội dung hay số xu; 023 tự tính mỗi loại một lần mỗi ngày (AC-8.6, AC-10.7) (source: assumption — product-analyst, V26-95 — đúng mã; GV vẫn không thấy xu, HV khác không thấy gì — AC-11.2, AC-14.2 không đổi)
- Q: Thông báo trên S32 trông thế nào? → A: Là thông báo hoàn thành của 023 (023 REQ-12: câu chữ, 6 giây, "Đóng", một lần), ở cạnh trên S32, không che bảng dưới hay hộp, không lấy tiêu điểm, không dừng lạy hay đi lại; 024 không đặt câu chữ riêng (AC-8.6) (source: assumption — product-analyst, V26-95 — mã dùng chung `MissionNotice`)
- Q: AC-10.6 ("không cộng xu nào cho HV vì lạy Phật, cầu nguyện hay cúng dường") còn đúng? → A: Đúng cho chùa — chùa không cộng xu; xu thưởng nhiệm vụ là của 023, chỉ cộng khi HV chọn "Nhận thưởng"; AC-10.6 thêm câu nói rõ điều đó (AC-10.6, §9) (source: assumption — product-analyst, V26-95)
- Q: Khuôn viên hai bên chánh điện có đổi AC-5.1? → A: Không đổi câu chữ — AC-5.1 đã dẫn tới mọi đặc điểm của bảng "Chánh điện"; thêm dòng #7 vào bảng và một test case riêng (TC-113) để các ca đã chạy của AC-5.1 giữ kết quả; trên điện thoại khuôn viên chỉ hiện ở hai mép vì góc nhìn đi theo nhân vật (§7) (source: assumption — product-analyst, V26-95 — đúng mô tả của dòng V26-85)
- Q: Tre của V26-73 kiểm thử thế nào mà không đổi kết quả các ca đã chạy? → A: Thêm tiêu chí vào bảng §7 (#3, #4) và một test case riêng (TC-112) chụp gần các khóm tre trên S26 và ở "Sân chùa" (source: assumption — product-analyst, V26-95)

### Session 2026-12-04 (V26-96, V26-97)

Đưa vào spec: **V26-96** (chủ dự án canh, 2026-12-04, nguyên văn: «trường hợp mạng yếu hay tuột FPS gì đó thì hiện tại đang
show bản 2D đúng không, tôi muốn bỏ hẳn luôn chức năng show 2D, và chỉ hiển thị skeleton và thông báo lỗi cho người dùng biết
sau đó có button cho user quay lại trang chính bên ngoài, xóa luôn các code liên quan đến chức năng backup cho 3D bằng 2D để k
có dead code»; trả lời thêm: FPS thấp giữ 3D và dừng chuyển động; nút về trang chủ HV S01; chỉ các màn Giải trí), **V26-97**
(câu trả lời các mâu thuẫn QA ngày 2026-12-03 — Q1 «Chùa là mục cuối»), quyết định của chủ dự án ngày 2026-12-04 khi xem
TC-020 (chọn góc nhìn mở đầu thấp hơn), và các sửa lỗi QA đã làm trong mã có đổi hành vi (kế hoạch
`docs/bugs/2026-12-04-qa-017-024-fix-plan.md` §024). Mã hiện tại là chuẩn. Không AC nào bị đánh số lại; AC mới: AC-4.8,
AC-5.5, AC-11.7, AC-11.8, AC-15.6; phần bỏ ghi "(bỏ 2026-12-04, V26-96)".

Quyết định của chủ dự án đưa vào spec:

- Q: Khi 3D không chạy được thì S32 hiện gì? → A: Không còn bản 2D; dưới thanh trên của S32 là khung xương, "Không tải được hình 3D", "Thiết bị hoặc kết nối mạng của bạn chưa hiển thị được phần này. Hãy kiểm tra kết nối rồi mở lại sau." và "Về trang chủ" (S01); không có nút thử lại (AC-15.1, AC-15.6; AC-2.4, AC-2.5, AC-6.5, NFR-8, NFR-10, §7, §8, §9) (source: stakeholder V26-96; mã: `features/village/Scene3DError.tsx`, `TemplePage.tsx` `has3d`)
- Q: Khung hình thấp thì sao? → A: Giữ 3D, dừng chuyển động trang trí (AC-15.5 không đổi) (source: stakeholder V26-96 — «FPS thấp giữ 3D và dừng chuyển động»)
- Q: Thứ tự mục "Chùa"? → A: «Chùa là mục cuối» (AC-2.4) (source: stakeholder V26-97 Q1)
- Q: Góc nhìn khi S32 mở ở "Sân chùa"? → A: Thấp hơn — phối cảnh thấp từ phía bên phải cổng; cửa sổ rộng thấy cổng 福, trọn nhân vật, trọn mặt tiền chánh điện; điện thoại thấy trọn mặt tiền và nhân vật, cổng một phần; sau lần đi đầu tiên góc nhìn nâng lên; chánh điện không đổi (AC-4.6, AC-4.8, NFR-11, §7) (source: stakeholder — chủ dự án canh 2026-12-04, TC-020; mã: `temple-scene.ts` `COURT_EYE`, `COURT_EYE_NARROW`, `COURT_EYE_FOLLOW`)

Giả định của product-analyst (người duyệt có thể sửa khi duyệt lại):

- Q: «Chùa là mục cuối» khi danh sách tương đương của 019 vẫn có hai mục cảnh quan #18, #19 sau "Chùa"? → A: Hiểu là "Chùa" là **mục cuối mở một nơi**: #17 sau "Sân bay", "Ga tàu"; sau nó chỉ có "Nhà sinh hoạt cộng đồng", "Trang trại bò sữa" (không mở gì, 019 AC-4.8). Câu hỏi Q1 gốc là về lưới thẻ 2D (019 không có thẻ cho #18, #19 → "Chùa" là thẻ cuối); lưới đó bị bỏ ở V26-96 (AC-2.4, TC-012) (source: assumption — product-analyst, V26-97 — mã `village-items.ts` `VILLAGE_ITEMS` và 019 AC-11.1 vẫn có mục #18, #19; TC-011 đã Pass với thứ tự đó; không sửa spec 019)
- Q: Màn hình lỗi 3D của S32 có những gì của thanh trên? → A: "Quay lại" (→ S26 theo AC-1.5) và tiêu đề; không có tên khu vực và "Lời cầu nguyện của tôi"; tiêu điểm vào tiêu đề "Không tải được hình 3D"; HV không vào chùa dùng chung (AC-15.1) (source: assumption — product-analyst, V26-96 — mã `TemplePage.tsx`: thanh trên chỉ hiện tên khu vực và "Lời cầu nguyện của tôi" khi có 3D; kết nối chùa dùng chung chỉ mở khi có 3D)
- Q: AC-1.6 ("Không tải được Chùa", "Thử lại") còn không? → A: Còn, nhưng chỉ cho dữ liệu của chùa / số dư; hình 3D không chạy được theo AC-15.1 (không thử lại) (source: assumption — product-analyst, V26-96 — mã: `status === 'error'` khác `has3d === false`)
- Q: Mất 3D giữa chừng thì lời đang viết? → A: Bị bỏ như khi rời S32 (AC-1.5), không ghi gì; lời đã gửi, xu đã trừ giữ nguyên (§8) (source: assumption — product-analyst, V26-96 — màn hình lỗi thay cả S32)
- Q: Mặt tiền chánh điện trên S26 — điện thoại khác máy tính? → A: Cửa sổ từ 1024 px thấy đủ mặt tiền (tường gạch, cửa sổ tròn, cửa tròn đỏ, biển); cửa sổ cầm dọc (cao > 1,1 lần rộng) bản đồ xoay hướng nhìn theo 019 nên thấy cạnh bên — không bắt buộc thấy chi tiết mặt tiền; biển trên cửa thêm vào #5 (AC-2.1, §7, NFR-11) (source: assumption — product-analyst, 2026-12-04 — theo yêu cầu của orchestrator và mã `MAP_HALL` (hiên thu sát tường), `city-scene.ts` `azimuth`)
- Q: Các sửa lỗi QA có đổi hành vi ghi vào đâu? → A: HV bị khóa: thao tác kế tiếp nào trên S32 cũng bị từ chối, về A01 (AC-11.7, TC-076); nối lại cùng trang giữ chỗ và bồ đoàn, thẻ / thiết bị khác bắt đầu ở cổng, không biến mất (AC-11.8, AC-11.6, TC-078); chạm cửa tròn vào chánh điện (AC-4.3 đã nói, §8); chạm tượng / bàn thờ / hòm công đức / cột → sàn ngay phía trước (AC-5.2, TC-028); chạm khuôn viên hai bên điện không làm gì (AC-5.5, TC-113); Esc trên "Xác nhận cúng dường" → tiêu điểm về "Cúng dường {a} xu" (AC-15.3, TC-102); dòng menu đọc vị trí "6 / 8" (AC-3.4 đã nói, TC-019); biểu tượng "Chùa" bỏ tường / tre để cổng rõ (§7, TC-016) (source: assumption — product-analyst, 2026-12-04 — mã `temple-hub.ts` `join()`, `temple-live.ts`, `temple-scene.ts` `onUp`, `OfferingDialog.tsx`, `DirectionsMenu.tsx`, `city-scene.ts` biểu tượng "temple")
- Q: Test case nào đổi? → A: TC-012 (Q1, không còn thẻ 2D), TC-020 (góc nhìn mở đầu, nâng lên sau lần đi), TC-008 / TC-110 (mặt tiền S26 ở máy tính, cạnh bên ở điện thoại), TC-016 / TC-111 (kiểm hình theo thiết kế hiện tại), TC-072 (chạy lại trên máy rảnh, giữ ≤ 500 ms), TC-028, TC-076, TC-078, TC-102, TC-113 (AC mới / nêu rõ), TC-100 viết lại thành màn hình lỗi 3D; thêm TC-117 (phần 3D không tải được / mất hình giữa chừng), TC-118 (nối lại cùng trang). Các dòng đổi để "Chưa chạy", kết quả trước giữ trong ô (source: assumption — product-analyst, 2026-12-04)
- Q: Trạng thái? → A: 024 `draft` → `clarified`, chờ chủ dự án duyệt lại (`sdd approve`); `tasks.md` thêm T021 (V26-96) và T022 (sửa lỗi QA, góc nhìn) — mã đã làm trước, chưa commit (source: assumption — product-analyst, 2026-12-04)

### Session 2026-12-05 (V26-99)

Đưa vào spec: **V26-99** (chủ dự án canh, 2026-12-04, nguyên văn: «tôi muốn bạn plan để tối ưu code và performance của tab
giải trí, bao gồm render map, trò chơi 3D, luyện nói 3D… tất cả các hoạt động user tương tác trong map phải thật tối ưu và
mượt => không xảy ra giựt lag và lỗi giữa chừng, bao gồm trên web và thiết bị di động; đặc biệt tôi muốn học viên truy cập
bằng điện thoại phải thật mượt mà và không bị hạn chế bất kỳ tính năng nào của hệ thống trong phần trò chơi» → plan
`docs/perf/2026-12-04-giai-tri-performance-plan.md` → «Ok bắt đầu làm đi»; các câu hỏi §8 của plan không được trả lời từng câu —
khuyến nghị của plan được dùng làm giả định). ADR-0014 (vòng đời khung cảnh Giải trí). Mã hiện tại là chuẩn. Không AC nào bị
đánh số lại; AC bỏ: AC-15.5 ("(bỏ 2026-12-05, V26-99)"); AC viết lại: AC-15.1, AC-4.7; AC mới: AC-15.7 – AC-15.10; NFR viết lại:
NFR-1, NFR-2, NFR-10; NFR mới: NFR-13.

- Q: Máy chậm (khung hình thấp) thì S32 làm gì? → A: Không dừng chuyển động nào; chỉ hạ từng bậc độ phân giải vẽ → độ nét bóng → nhịp vẽ chuyển động trang trí (không dưới 20 lần/giây), nâng lại sau khoảng 10 giây mượt; nhân vật đi bộ, lạy 3 lạy, HV khác đi tới chỗ, khói / đèn lồng / tre chuyển động; không thông báo (AC-15.7; AC-15.5 bỏ) (source: stakeholder V26-99 — «không bị hạn chế bất kỳ tính năng nào»; thay câu trả lời V26-96 «FPS thấp giữ 3D và dừng chuyển động»)
- Q: Ngưỡng "chậm" và nhịp nâng / hạ? → A: Khoảng 40 khung hình/giây kéo dài khoảng 3 giây thì hạ một bậc, khoảng 10 giây trên 50 khung hình/giây thì nâng một bậc — như mã (AC-15.7 dùng "khoảng" để không khóa con số kỹ thuật) (source: assumption — product-analyst, V26-99)
- Q: Giảm chuyển động còn không? → A: Còn, là lựa chọn của HV và là trường hợp duy nhất S32 đứng yên (AC-15.4 không đổi) (source: assumption — product-analyst, V26-99 — plan §1 "Nguyên tắc không hạn chế tính năng")
- Q: Mất hình 3D (ngữ cảnh WebGL) thì sao? → A: Chờ tối đa 3 giây; có lại → khung cảnh tiếp tục với nguyên khu vực, chỗ, tư thế, hộp đang mở, chữ đang viết; việc đi / lạy dở tiếp diễn trong lúc mất hình; HV vẫn có mặt trong chánh điện dùng chung; không tải lại dữ liệu (AC-15.8); không có lại → màn hình "Không tải được hình 3D" như trước (AC-15.1) (source: assumption — product-analyst, V26-99 — plan P3-1, mã `context-guard`)
- Q: S32 có hiện "Đang tải lại hình…" trong lúc chờ như S26 không? → A: Không — dòng đó là của S26 (019); trên S32 khung cảnh chỉ tạm không vẽ, các nút vẫn dùng được (source: assumption — product-analyst, V26-99 — như mã)
- Q: Phần hình 3D không tải được? → A: Thử lại sau 0,5 giây và 1,5 giây; vẫn không được → tải lại trang một lần cho mỗi phiên thẻ (bản phát hành mới đã thay tệp); lần sau vẫn không được → màn hình lỗi; không bao giờ tải lại vòng (AC-15.9) (source: assumption — product-analyst, V26-99 — plan P3-2)
- Q: Ghi nhận màn hình lỗi 3D gồm gì? → A: Màn hình S32, lý do (thiết bị không có 3D / phần hình 3D không tải được / mất hình không có lại / lỗi khi dựng), loại thiết bị (cửa sổ, tỉ lệ điểm ảnh, cảm ứng, trình duyệt rút gọn) — một lần mỗi lần hiện; mã HV / workspace gắn như mọi dòng nhật ký, không họ tên, email hay nội dung tự do; không lưu trữ ngoài nhật ký (AC-15.10, NFR-10) (source: assumption — product-analyst, V26-99 — plan P3-3)
- Q: Ngân sách hiệu năng của S32? → A: Theo plan §1: 3D sẵn sàng ≤ 2 / ≤ 3,5 / ≤ 1 giây (tầm trung / yếu / máy tính), quay lại S26 ≤ 0,5 / ≤ 1 / ≤ 0,3 giây, khung hình ≥ 55 / p5 ≥ 45 (tầm trung), ≥ 30 / p5 ≥ 25 (yếu), 60 / ≥ 55 (máy tính), 0 khung > 100 ms (yếu ≤ 1 / phút), tác vụ dài ≤ 200 / ≤ 300 / ≤ 100 ms, bộ nhớ ≤ 2 MB sau 3 vòng; đo bằng `node .sdd/scripts/sdd.mjs run perf` (NFR-1, NFR-2) (source: assumption — product-analyst, V26-99 — plan §1 "đề xuất", owner không trả lời từng câu)
- Q: Thiết bị thật để đo? → A: Chưa có; đo bằng giả lập (CPU / mạng / thiết bị) của `sdd run perf`; số đo trên thiết bị thật bổ sung khi có (source: assumption — product-analyst, V26-99 — decisions V26-99 "emulation only")
- Q: Khoảng cách đã biết (bản dựng 2026-12-05 chưa đạt ngân sách)? → A: Giữ ngân sách làm mục tiêu, không hạ: S32 3D sẵn sàng 2,9 giây ở tầm trung (ngân sách 2 giây) và 6,6 giây ở yếu / 4G chậm (ngân sách 3,5 giây); tác vụ dài nhất 0,27 giây ở tầm trung (≤ 0,2) và 0,51 giây ở yếu (≤ 0,3); khung hình (59,7 / 59,5 tầm trung, 56,4 / 59,5 yếu), 0 khung > 100 ms, quay lại S26 0,22 – 0,26 giây đạt (`docs/perf/runs/2026-12-05-1443-mid/summary.md`, `docs/perf/runs/2026-12-05-1451-low/summary.md`; GPU Intel UHD 630 giả lập); bộ đo chưa có mục khôi phục ngữ cảnh cho S32 (chỉ S26, S31) — NFR-13 kiểm bằng TC-119, TC-120 (source: assumption — product-analyst, V26-99)
- Q: AC-4.7 "cạnh được khử răng cưa" khi mã tắt khử răng cưa ở tỉ lệ điểm ảnh 2? → A: Cạnh mịn bằng khử răng cưa hoặc bằng tỉ lệ điểm ảnh 2; độ phân giải tối đa 2 và bóng mềm là chất lượng cao nhất, máy chậm hạ theo AC-15.7 (source: assumption — product-analyst, V26-99 — plan P0-5, như mã)
- Q: Làm mờ nền (blur) trên khung cảnh 3D của S32? → A: S32 không có lớp phủ làm mờ nền nào trên khung cảnh 3D (bảng dưới, hộp, thông báo đều đục) — không AC nào đổi; thông báo hoàn thành nhiệm vụ trên S32 theo 023 (source: assumption — product-analyst, V26-99 — kiểm `temple.css`)
- Q: S32 tải phần hình 3D khi nào? → A: Cùng lúc với dữ liệu của chùa, không chờ dữ liệu xong (NFR-1); bản đồ S26 được giữ sống bên dưới nên quay lại không dựng lại bản đồ (019, ADR-0014) (source: assumption — product-analyst, V26-99 — plan P1-1, P2-2)
- Q: Móc QA? → A: `data-area`, `data-you`, `data-camera`, mới `data-quality` (bậc chất lượng, 0 = cao nhất) và `window.__templeFps` (giả lập máy chậm) chỉ có dưới tự động hóa (`navigator.webdriver`) hoặc `?qa=1`; không phải hành vi cho HV, ghi trong test-cases.md (source: assumption — product-analyst, V26-99 — plan P0-3)
- Q: Test case nào đổi? → A: Viết lại TC-104 (AC-15.7, bỏ ô Script), TC-117 (thử lại + tải lại trang, lỗi sau 3 giây mất hình); kỳ vọng đổi TC-110 (tỉ lệ điểm ảnh theo `data-quality`), TC-105 (bỏ NFR-1, NFR-2); thêm TC-119 (mất hình → có lại), TC-120 (thử lại phần hình 3D), TC-121 (ghi nhận lý do), TC-122 (đo hiệu năng, Thủ công); TC-100, TC-103, TC-113 giữ nguyên (source: assumption — product-analyst, V26-99)
- Q: Trạng thái? → A: 024 `draft` → `clarified`, chờ chủ dự án duyệt lại (`sdd approve`); `tasks.md` thêm T023 `[x]` (mã V26-99 đã làm 2026-12-04 / 12-05) (source: assumption — product-analyst, V26-99)

### Session 2026-12-08 (V26-101, V26-102)

Đưa vào spec hai quyết định của chủ dự án (canh, 2026-12-05) đã làm trong mã trước (chưa commit; mã hiện tại là chuẩn):
**V26-101** — nguyên văn: «Là cái chùa — Khi chọn vào chùa thì đi thẳng vào bên trong luôn bỏ đi phần code chánh điện , sảnh
bên ngoài» (orchestrator hiểu: mở ngay bên trong và bỏ mã của khu vực bên ngoài phía trước chánh điện); **V26-102** — nguyên
văn: «Remove code hiệu ứng tre đông đưa đi». Quyết định trong `docs/steering/decisions.md`. Không AC nào bị đánh số lại; AC bỏ
(giữ số, ghi "(bỏ 2026-12-08, V26-101)"): AC-4.3, AC-4.4, AC-4.5, AC-4.8; AC viết lại: AC-1.1, AC-4.1, AC-4.2, AC-4.6, AC-4.7,
AC-5.4, AC-6.7, AC-11.1, AC-11.6, AC-11.7, AC-11.8, AC-15.2, AC-15.4, AC-15.7, AC-15.8; NFR sửa: NFR-1, NFR-2, NFR-10, NFR-11,
NFR-13; §7 bảng "Sân chùa" bỏ (giữ một đoạn lịch sử), cột "Chuyển động trang trí" của khóm tre đổi thành "—".

Quyết định của chủ dự án đưa vào spec:

- Q: Chọn "Chùa" thì mở ở đâu? → A: Thẳng bên trong chánh điện — nhân vật đứng ngay trong cửa, quay về tượng Phật; thanh trên "Chánh điện"; bảng dưới "Chạm một bồ đoàn trống để ngồi xuống lạy Phật." + "Ngồi vào bồ đoàn" (AC-1.1, AC-4.1, AC-5.4) (source: stakeholder V26-101; mã: `TemplePage.tsx` (`areaName` = `TEMPLE_TEXT.hall`, các nút `sit` / `sitOff`), `temple-scene.ts` `place(you, TEMPLE_POINTS.hallIn, …)`, `temple-text.ts` `hallLine`, `sit`)
- Q: Sân chùa còn gì trong S32? → A: Không còn gì — bỏ khung cảnh sân (cổng nhìn từ trong với biển 福 và đèn lồng, sân lát đá, lư hương có khói, khóm tre và đèn đá của sân, mặt tiền chánh điện với 大雄宝殿), góc nhìn phối cảnh của sân, chạm cửa / bậc thềm, "Vào chánh điện", "Ra sân chùa", chạm cửa để ra, màn tối dần giữa hai khu vực (AC-4.3, AC-4.4, AC-4.5, AC-4.8 bỏ; §7, §9) (source: stakeholder V26-101; mã: `temple-art.ts` bỏ `courtSteps`, `temple-scene.ts` bỏ `changeArea`, `courtAim`, `PerspectiveCamera`, `temple-text.ts` bỏ `court`, `courtLine`, `enter`, `exit`, `inArea`)
- Q: Khóm tre còn đung đưa? → A: Không — 6 khóm ở khuôn viên hai bên chánh điện S32 và 4 khóm ở sân trước của "Chùa" trên S26 đứng yên (cùng hình, cùng chỗ); khói hương, đèn lồng, ngọn nến và chuyển động khác không đổi (§7 bảng "Diện mạo chùa trên bản đồ" #3, bảng "Chánh điện" #7, AC-15.4, AC-15.7, §8) (source: stakeholder V26-102; mã: `temple-art.ts` `hallGrounds` dựng tre tĩnh, `templeMotionSteps` chỉ còn khói, đèn lồng, ngọn nến; `city-places.ts` bỏ `swing` của tre)

Giả định của product-analyst (người duyệt có thể sửa khi duyệt lại):

- Q: Giữ hay xóa số của các AC về sân chùa? → A: Giữ số, ghi "(bỏ 2026-12-08, V26-101 — …)" sau câu cũ như AC-15.5 (V26-99); REQ-4 đổi tên thành "Opening inside the main hall — Vào chùa: mở ngay trong chánh điện (S32)" và giữ các AC còn dùng được (mở trong chánh điện, đi lại, góc nhìn, độ sắc nét) (source: assumption — product-analyst, V26-101 — quy ước của spec: không đánh số lại)
- Q: Chạm cửa chánh điện từ bên trong giờ làm gì? → A: Như chạm một vật cản — nhân vật đi tới sàn gần nhất ngay trong cửa, không ra ngoài, không mở gì; rời chùa chỉ bằng "Quay lại" (AC-4.2, §7, §8) (source: assumption — product-analyst, V26-101 — mã `temple-scene.ts` `onUp`: không còn chạm `exitDoor`, điểm chạm ở cửa đi tới điểm đi được gần nhất)
- Q: Khi cả 24 bồ đoàn có người, bảng dưới còn nút gì? → A: "Lạy Phật", "Cầu nguyện", "Cúng dường" và "Ngồi vào bồ đoàn" (tắt) — "Ra sân chùa" bỏ (AC-6.7) (source: assumption — product-analyst, V26-101 — mã `TemplePage.tsx` `acts = [...practice, 'sitOff']`)
- Q: Trình đọc màn hình còn đọc "Bạn đang ở Chánh điện." lúc mở? → A: Không — thông báo đó chỉ có khi đổi khu vực, nay không còn; "Chánh điện" vẫn là tên của khung cảnh và của bảng dưới (AC-15.2, §7) (source: assumption — product-analyst, V26-101 — mã: `TEMPLE_TEXT.inArea` bỏ; `sceneLabel(areaName)`, `aria-label={areaName}` giữ)
- Q: HV khác trong chùa thấy nhau thế nào khi chỉ còn một khu vực? → A: Mọi HV cùng workspace đang mở S32 thấy nhau (không còn "cùng khu vực"); người mới vào và thẻ / thiết bị khác bắt đầu ngay trong cửa chánh điện; một trang cũ còn gửi kèm khu vực khi đi thì hệ thống bỏ qua phần đó (AC-11.1, AC-11.6, §7 "Người ở chùa", §8) (source: assumption — product-analyst, V26-101 — mã `temple-hub.ts` `ENTRY` = `hallIn`, sự kiện `move` và người chơi không còn `area`; trường thừa của thân yêu cầu bị bỏ qua theo `templeMoveBodySchema`)
- Q: Ngọn nến dưới giảm chuyển động / máy chậm? → A: Thêm "ngọn nến" vào AC-15.4 (đứng yên khi giảm chuyển động) và AC-15.7 (vẫn chuyển động khi máy chậm) thay cho "cây và khóm tre" — bảng "Chánh điện" #2 đã ghi "ngọn nến lay nhẹ"; mã dừng mọi chuyển động trang trí khi giảm chuyển động (source: assumption — product-analyst, V26-102 — mã `temple-scene.ts` `motion.tick(still ? 0 : t)`, `temple-art.ts` `templeMotionSteps`)
- Q: NFR thay đổi thế nào? → A: NFR-1 đo tới khi "Chánh điện" sẵn sàng, bỏ ngưỡng chuyển khu vực p95 ≤ 1,5 giây; NFR-2, NFR-13 chỉ còn chánh điện; NFR-10 bỏ "lần đổi khu vực"; NFR-11 bỏ ảnh / bảng "Sân chùa" và ngoại lệ cổng ở sân chùa; các ngân sách khác giữ nguyên (source: assumption — product-analyst, V26-101 — không hạ ngân sách nào; S32 nay dựng ít hình hơn)
- Q: Phần còn lại? → A: Chùa trên bản đồ S26 (cổng bài lâu, khóm tre — nay đứng yên —, lư hương, đèn đá, chánh điện), chánh điện bên trong (tượng Phật, bàn thờ, hòm công đức, cột, 24 bồ đoàn, khuôn viên hai bên — V26-85), lạy Phật, cầu nguyện, cúng dường, T29, riêng tư, nhiệm vụ 023, màn hình lỗi 3D và phục hồi (V26-96, V26-99) không đổi (source: assumption — product-analyst, V26-101)
- Q: Test case nào đổi? → A: Bỏ (AC bỏ): TC-022, TC-023, TC-024, TC-025. Viết lại / kỳ vọng đổi: TC-001, TC-002, TC-020, TC-021, TC-026, TC-030, TC-038, TC-072, TC-073, TC-078, TC-100, TC-101, TC-103, TC-104, TC-110, TC-112, TC-113, TC-117, TC-119, TC-120; thêm TC-123 (khóm tre đứng yên, chuyển động khác vẫn chạy — V26-102). Các ca đổi để "Chưa chạy", kết quả trước giữ trong ô; script đã lưu do QA viết lại (`helpers.ts` `enterHall` bấm "Vào chánh điện") (source: assumption — product-analyst, 2026-12-08)
- Q: Trạng thái? → A: 024 `draft` → `clarified`, chờ chủ dự án duyệt lại (`sdd approve`); `tasks.md` thêm T024 `[x]` (mã V26-101 / V26-102 đã làm 2026-12-05, chưa commit) (source: assumption — product-analyst, 2026-12-08)

### Session 2026-12-09 (V26-103)

Chạy không hỏi (headless). `sdd trace 024` báo khoảng trống AC-4.3, AC-4.4, AC-4.5, AC-4.8: bốn AC bỏ theo V26-101 vẫn là câu
"THE SYSTEM SHALL …" khẳng định nên vẫn đòi một script QA trích dẫn, và công cụ trace không có khái niệm "AC bỏ" — chặn `verified`.
Không đổi hành vi nào của S32; mã V26-101 là chuẩn. Quyết định trong `docs/steering/decisions.md` (V26-103).

- Q: Làm gì với AC bỏ để trace không còn khoảng trống? → A: Viết lại cùng số (không đánh số lại) thành AC phủ định kiểm được — nêu cái không còn được có — và giữ ghi chú "(Sửa 2026-12-09, V26-103: viết lại thành AC phủ định kiểm được; trước: … bỏ 2026-12-08, V26-101)" (source: assumption — product-analyst, V26-103 — quy ước của dự án cho AC bỏ; không sửa công cụ trace)
- Q: AC-4.3 nói gì? → A: S32 không có khu vực "Sân chùa", không có nút / mục / thông báo "Vào chánh điện" (cả bàn phím, trình đọc màn hình), tên khu vực luôn "Chánh điện" (source: assumption — product-analyst, V26-103 — mã: `temple-text.ts` không còn `court`, `enter`, `courtLine`; `TemplePage.tsx` `areaName` cố định `TEMPLE_TEXT.hall`)
- Q: Chạm cửa chánh điện giờ làm gì, có ghi vào AC-4.4? → A: Có — giữ HV trong điện: không tối, không đổi khu vực, không mở gì, nhân vật (đứng dậy trước nếu đang quỳ) đi tới điểm đi được gần cửa nhất ngay trong điện như AC-4.2; không có nút "Ra sân chùa" ở bất kỳ trạng thái nào (đứng, quỳ, đủ 24 người); rời chỉ bằng "Quay lại" (source: assumption — product-analyst, V26-103 — mã: `temple-scene.ts` `onUp` (vật cản → `obstacleFront`, điểm sàn → `onTap floor`, không còn `exitDoor` / `changeArea`), `TemplePage.tsx` `onTap` → `walk`, `acts` chỉ gồm `practice` + `standUp` / `sit` / `sitOff`; QA TC-021 bước 3 Pass 2026-12-08)
- Q: AC-4.5 nói gì? → A: Dòng "Vào chánh điện để lạy Phật, cầu nguyện và cúng dường." không xuất hiện ở đâu trên S32 (bảng dưới, thông báo, hộp thoại, vùng đọc); bảng dưới lúc mở là của AC-5.4 / AC-6.7 (source: assumption — product-analyst, V26-103 — mã: chuỗi không còn trong `features/temple`)
- Q: AC-4.8 nói gì, có nhắc móc QA? → A: Không bao giờ có góc nhìn phối cảnh của sân chùa; khung cảnh luôn là góc nhìn của "Chánh điện" (AC-4.6) ở mọi lúc (đi lại, đổi cỡ cửa sổ, "Dùng ở đây", phục hồi 3D) — điều người dùng thấy: các mép song song vẫn song song, bồ đoàn hàng xa không nhỏ hơn hàng gần; móc QA của khung cảnh (Session 2026-12-05) báo kiểu "orthographic", khu vực "hall" (source: assumption — product-analyst, V26-103 — mã: `temple-scene.ts` chỉ có `OrthographicCamera`, `data-camera` `kind: 'orthographic'`, `data-area` `'hall'`)
- Q: Test case nào đổi? → A: TC-022 (AC-4.3), TC-023, TC-024 (AC-4.4), TC-025 (AC-4.5) từ "Bỏ" thành ca phủ định sống; thêm TC-124 (AC-4.8). Cả 5 "Chưa chạy", Script "—" (QA viết, tiêu đề trích `024:AC-4.x`) (source: assumption — product-analyst, V26-103)
- Q: Trạng thái? → A: 024 `implementing` → `draft` → `clarified`, chờ chủ dự án duyệt lại (`sdd approve`) (source: assumption — product-analyst, V26-103)
