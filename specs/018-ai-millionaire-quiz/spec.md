---
id: 018
slug: ai-millionaire-quiz
title: AI millionaire quiz game
status: implementing
branch: feat/018-ai-millionaire-quiz
created: 2026-11-04
updated: 2026-12-05
approved_by: canh
approved_at: 2026-12-05
reopened_reason: V26-99 performance: adaptive quality instead of still, no blur over the live canvas, 3D error after failed recovery, perf NFRs
---

# AI Millionaire Quiz Game (AI là triệu phú)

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

> **Đồng bộ 2026-12-03 (V26-95, theo code đang chạy):** (1) **Lối vào là bản đồ "Giải trí" S26** (V26-44, 019) thay
> trang "Trò chơi" S22: công trình "AI là triệu phú" → màn hình đang tải → sảnh chờ S27 (chỉ "Âm thanh") → "Vào chơi" →
> S25; nhãn "Đang chơi dở" nằm trên công trình của S26; "Thoát" và "Về Trò chơi" mở S26; "Lịch sử xu" mở từ góc S26. (2)
> **Ví xu dùng chung** với mua / trúng số may mắn (021), thưởng nhiệm vụ (023) và cúng dường (024) — AC-12.3. (3)
> **Nhiệm vụ hằng ngày (023, V26-89)**: mỗi lượt được kết toán và mỗi câu được chấm đúng được báo cho 023; thông báo
> hoàn thành nhiệm vụ trên S25 không dừng đồng hồ (REQ-18). Sửa (giữ mã): US-1, AC-1.1, AC-1.2, AC-1.6, AC-1.7, AC-3.6,
> AC-10.6, AC-11.4, AC-12.1, AC-12.3, AC-12.4, NFR-1, NFR-9. Thêm: REQ-18 (AC-18.1 – AC-18.3). Không đánh số lại, không
> AC nào bị bỏ. §1, §3, §7, §8, §10 – §12 cập nhật; §12 Session 2026-12-03 (V26-95).

> **Thay đổi 2026-12-04 (V26-96, V26-97, theo code đang chạy):** (1) **Bỏ bản 2D của trường quay** (V26-96): khi 3D không
> chạy được (không có WebGL, phần 3D không tải được, trường quay gặp lỗi hay mất ngữ cảnh đồ họa) S25 chỉ hiển thị khung
> xương, "Không tải được hình 3D", lời giải thích và "Về trang chủ" (S01) — không bản 2D, không thử lại (AC-14.3 bỏ,
> AC-14.6 – AC-14.8 mới). Trường quay "đứng yên" khi chạy chậm hay giảm chuyển động vẫn là 3D (AC-14.4, AC-14.5 — AC-14.5
> làm rõ cách đo khung hình). (2) **Ghi lại hành vi đã sửa theo QA 2026-12-03:** bảng câu hỏi hiển thị "Số dư: {n} xu"
> (AC-12.7); "Bạn đang có một lượt chơi chưa kết thúc." là thông báo trên lượt được mở lại (AC-11.9). (3) **Làm rõ AC-11.8**:
> câu trả lời / trợ giúp cho câu đã hết giờ và các yêu cầu không được thực hiện không phải thao tác giữ lượt (AC-11.10).
> V26-97 (Q1 – Q6) không có câu nào về 018. Sửa (giữ mã): US-6, AC-11.8, AC-14.5, NFR-7. Bỏ: AC-14.3 (giữ mã, đánh dấu
> "bỏ"). Thêm: AC-11.9, AC-11.10, AC-12.7, AC-14.6 – AC-14.8. Không đánh số lại; §1, §8 – §12 cập nhật; §12 Session
> 2026-12-04 (V26-96, V26-97).

> **Thay đổi 2026-12-05 (V26-99 — hiệu năng khu Giải trí, theo code đang chạy):** (1) **Máy chậm không mất chuyển
> động**: trường quay 3D không còn "đứng yên" khi khung hình chậm — hệ thống hạ chất lượng hình (độ phân giải vẽ, rồi tần
> số vẽ chuyển động trang trí; trường quay không có bóng đổ nên không có bậc bóng) và nâng lại khi mượt; "đứng yên" chỉ còn
> khi thiết bị yêu cầu giảm chuyển động (AC-14.5 viết lại, AC-14.4 giữ). (2) **3D tự phục hồi**: ngữ cảnh đồ họa bị mất được
> chờ tới 3 giây, trường quay vẽ lại như trước và lượt không bị ảnh hưởng (AC-14.10); phần 3D tải lỗi được thử lại sau 0,5
> giây và 1,5 giây, rồi tải lại trang một lần — trường hợp phần 3D cũ sau một bản phát hành mới (AC-14.11); màn hình lỗi
> 3D chỉ hiện khi phục hồi thất bại (AC-14.6 viết lại) và mỗi lần hiện được ghi lại kèm lý do (AC-14.9). (3) **Ngân sách
> hiệu năng V26-99** cho S25 (NFR-1, NFR-3 viết lại; NFR-11 mới), đo bằng `node .sdd/scripts/sdd.mjs run perf`. S25 không
> có lớp làm mờ (blur) nào trên canvas 3D nên không AC nào đổi vì việc bỏ blur. Sửa (giữ mã): US-6, AC-14.5, AC-14.6, NFR-1,
> NFR-3, §2. Thêm: AC-14.9 – AC-14.11, NFR-11. Không AC nào bị bỏ, không đánh số lại; §1, §8 – §12 cập nhật; §12 Session
> 2026-12-05 (V26-99).

## 1. Summary

Từ V26-25 / V26-33 Học viên (HV) kiếm **xu** bằng trò chạy 3D của module 017 (tối đa 300 xu mỗi ngày) và tiêu xu ở Cửa
hàng, nhưng ngoài trò chạy HV chưa có cách nào khác dùng xu gắn với việc luyện tiếng Trung. Stakeholder yêu cầu
(canh, 2026-11-04): "làm thêm game 'AI là triệu phú'. UI 3D … phần trên chiếm diện tích 6/10, phần dưới chiếm diện tích
4/10 … nhân vật chibi người chơi và nhân vật chibi MC đang ngồi với nhau … phần dưới sẽ là phần show bộ câu hỏi … 20 câu
hỏi … thể lệ luật chơi … từng step … confirm đặt cược xu … x3 số xu cược … sai … thì thua => mất hết xu đã cược".

Module 018 định nghĩa trò chơi đố vui **"AI là triệu phú"** trong khu **Tự học** (chỉ HV, không phụ thuộc lớp), theo
kiểu chương trình truyền hình cùng tên. **"AI là triệu phú" là tên tạm** dùng cho xây dựng và QA; tên chính thức phải
được chốt trước khi lên production (điều kiện phát hành ở §10) và việc đổi tên không làm sai lịch sử xu đã có
(AC-12.6). Mở từ bản đồ "Giải trí" S26 (019 — công trình "AI là triệu phú" → màn hình đang tải → sảnh chờ S27 →
"Vào chơi"), HV đi qua **thể lệ từng bước**
(bấm "Tiếp" tới hết), **đặt cược xu** từ ví xu của 017 và xác nhận, rồi trả lời **20 câu hỏi tiếng Trung** (từ vựng
"Đã xuất bản" của một cấp HSK trong Kho tự học — 016), mỗi câu **4 đáp án A – D**, **30 giây**. Nút **"Trợ giúp"** ở góc
trên bên phải của bảng câu hỏi mở hộp liệt kê các trợ giúp, mỗi loại dùng được **một lần mỗi lượt**: **"50:50"** và
**"Bỏ qua câu hỏi"** (V26-43 — câu bị bỏ qua không tính đúng, không tính sai và không được thay bằng câu khác).
**Sai câu thứ 3 là thua ngay và mất toàn bộ xu cược; trả lời hết 20 câu với ít nhất 18 câu đúng là thắng và nhận
3 lần số xu cược.** Màn hình mới **S25** toàn cửa sổ: **60% chiều cao phía trên** là trường quay 3D với nhân vật chibi
của HV (011) và nhân vật chibi **MC** ngồi cùng nhau, MC nói qua bong bóng lời thoại; **40% phía dưới** là bảng câu hỏi.
Giao diện theo khái niệm và bố cục của ảnh tham khảo (trường quay, thanh câu hỏi hình lục giác, lưới đáp án 2 × 2);
**cả trường quay lẫn bảng câu hỏi dùng tông màu xanh navy / xanh dương của bộ ảnh tham khảo** (V26-36, V26-41 — thay
V26-40), không sao chép logo, chữ tên hay âm nhạc của chương trình; trên máy tính (từ 1024 px) bảng câu hỏi trải hết
chiều rộng cửa sổ, không gói trong cột hẹp ở giữa (AC-6.5). Thiết bị chậm vẫn thấy trường quay chuyển động — chỉ chất lượng hình được hạ (V26-99,
AC-14.5); hình 3D bị gián đoạn thì tự phục hồi (AC-14.10, AC-14.11); chỉ khi không phục hồi được hay thiết bị không chạy
được 3D thì S25 mới hiển thị thông báo "Không tải được hình 3D" kèm nút "Về trang chủ" — không có bản 2D (V26-96, AC-14.6). Đáp án đúng chỉ được hệ thống biết và chấm, ví xu
không bao giờ âm, cược bị trừ và tiền thắng được cộng đúng một lần. Lượt, cược và kết quả là dữ liệu riêng của HV —
không hiển thị cho Giáo viên (GV), không vào xếp hạng lớp (008) hay dashboard (009).

## 2. Goals & Success Metrics

| Goal | Metric | Target |
|------|--------|--------|
| Thêm lý do luyện tiếng Trung bằng xu | Tỷ lệ HV đã chơi trò chạy 017 trong một tuần cũng chơi ≥ 1 lượt AI là triệu phú trong tuần đó, đo 30 ngày sau phát hành | ≥ 30% |
| Chơi = luyện tập thật | Trung vị số câu được trả lời (kể cả hết giờ) trong một lượt đã kết thúc | ≥ 10 câu |
| Thể lệ dễ hiểu | Tỷ lệ HV trả lời đúng "Sai câu thứ mấy thì thua?" và "Thắng nhận bao nhiêu?" ngay sau khi đi hết thể lệ, trong kiểm thử khả dụng | ≥ 9/10 HV |
| Ví xu đúng | Số lần số dư âm, cược bị trừ hai lần, tiền thắng cộng hai lần hoặc cộng cho lượt thua | 0 (AC-4.6, AC-10.2, AC-12.3, NFR-5) |
| Không lộ đáp án | Số câu có đáp án đúng được gửi tới thiết bị trước khi HV trả lời hoặc hết giờ | 0 (AC-8.1, NFR-6) |
| Theo dõi kinh tế xu (không giới hạn cược được chấp nhận — Q-2) | Trung vị xu ròng (tổng xu thắng − tổng xu cược) từ 018 mỗi HV có chơi trong tuần, báo cáo cho người duyệt hằng tuần trong 8 tuần đầu sau khi phát hành | được báo cáo 8/8 tuần; tuần nào trung vị > 2.100 xu / HV / tuần (= 7 × 300 xu của 017) thì người duyệt xem lại luật cược; MVP không có biện pháp hạn chế nào |
| Chạy mượt trên điện thoại (sửa V26-99) | Khung hình/giây trung bình / phần trăm thứ 5 của trường quay 3D khi chơi, đo bằng `node .sdd/scripts/sdd.mjs run perf` | tầm trung ≥ 55 / ≥ 45; yếu ≥ 30 / ≥ 25 (NFR-3) |
| Riêng tư | Số trường lượt, cược, kết quả của một HV gửi tới thiết bị của HV khác hoặc GV | 0 (NFR-9) |

## 3. Actors & Context

- **Học viên (HV)** — mọi HV đã kích hoạt, không bị khóa của workspace (001), không cần thuộc lớp nào (V14-1, V15). Dùng
  điện thoại là chính (360–430 px, cầm dọc), trên máy tính chơi bằng chuột hoặc bàn phím. Đã có ví xu và "Lịch sử xu"
  (017), nhân vật chibi (011) và bản đồ "Giải trí" S26 (019). Mở "AI là triệu phú" từ công trình cùng tên trên S26 qua
  sảnh chờ S27 ("Vào chơi"); cần ít nhất 10 xu để cược. Xu kiếm được bằng trò chạy (017), số may mắn (021) và nhiệm vụ
  hằng ngày (023); tiêu ở Cửa hàng (017), số may mắn (021) và cúng dường (024).
- **Giáo viên (GV)** — chủ workspace (D1). **Không dùng và không thấy** trò chơi (như mọi phần Tự học, V15); không đặt
  luật, mức cược hay tỷ lệ thưởng. Gián tiếp quyết định nội dung câu hỏi qua Kho tự học (016): từ GV xuất bản, sửa hay
  lưu trữ ở T24 là từ được dùng (hay không còn được dùng) cho lượt sau.
- **MC** — nhân vật chibi cố định do hệ thống điều khiển (không phải tài khoản, không phải HV): dẫn thể lệ, đọc câu,
  phản ứng khi đúng / sai / "50:50" / "Bỏ qua câu hỏi" / kết quả bằng lời thoại có sẵn (§7).
- **Hệ thống** — chọn từ và tạo câu hỏi, giữ đáp án đúng, chấm và tính giờ mỗi câu theo thời gian của hệ thống, trừ cược
  và cộng tiền thắng trên ví xu của 017, kết thúc lượt bỏ dở.
- **Module 017** — sở hữu ví xu, giao dịch, "Lịch sử xu" và giới hạn 300 xu mỗi ngày của trò chạy; 018 trừ / cộng xu trên
  cùng ví theo các AC riêng của 018 (REQ-4, REQ-10, REQ-12).
- **Module 019** — sở hữu bản đồ S26 (công trình "AI là triệu phú", nhãn "Đang chơi dở", góc số dư và "Lịch sử xu"),
  màn hình đang tải và sảnh chờ S27 (019 REQ-7, REQ-8, REQ-10); 018 cung cấp tên, mô tả, trạng thái lượt đang diễn ra
  và lựa chọn âm thanh của S25.
- **Module 023** — nhiệm vụ hằng ngày: nhận báo cáo lượt đã kết toán và câu được chấm đúng của 018 (REQ-18).
- **Module 011** — nhân vật chibi của HV (đã lưu hoặc mặc định) và danh mục nhân vật dùng để vẽ MC.

## 4. User Stories

- US-1 (P1): Là HV, tôi muốn đọc thể lệ từng bước, đặt cược xu rồi trả lời 20 câu tiếng Trung trong trường quay cùng MC,
  để luyện từ vựng HSK và có cơ hội nhân ba số xu.
  - Why this priority: là lõi của yêu cầu; thiếu nó không có trò chơi.
  - Independent test: Kho tự học có 150 từ HSK 1 "Đã xuất bản"; HV Trần Minh Anh có 500 xu → S26 → công trình "AI là triệu phú"
    → sảnh chờ S27 → "Vào chơi" (sửa V26-95, trước là S22) → S25 toàn cửa sổ, phía trên nhân vật của Minh Anh và MC ngồi cùng nhau, phía dưới "Bước 1/8" → chọn "Tiếp" 8 lần →
    "Đặt cược", "Số dư: 500 xu" → cấp "HSK 1", nhập 100 → "Đặt cược" → hộp "Xác nhận đặt cược" có "Thắng (đúng ít nhất
    18/20 câu): nhận 300 xu." → "Xác nhận cược" → số dư 400 xu, "Câu 1/20", "Sai 0/2", đồng hồ 30 → trả lời 20 câu, sai
    1 → "Bạn đã thắng!", "Nhận: 300 xu (lãi 200 xu)", "Số dư mới: 700 xu".
- US-2 (P1): Là HV, tôi muốn luật thua rõ ràng và ví xu luôn đúng — cược chỉ bị trừ một lần, không cược quá số dư, tiền
  thắng được cộng đúng một lần — để tin vào trò chơi.
  - Why this priority: cược mất xu thật của HV; lỗi ví làm mất niềm tin và GV không có công cụ xử lý.
  - Independent test: Minh Anh có 150 xu, mở S25 trên hai điện thoại, cược 100 xu ở cả hai gần như cùng lúc → đúng một
    lượt bắt đầu, máy kia nhận "Bạn đang có một lượt chơi chưa kết thúc." và mở lượt đó; số dư 50 xu; sai câu 2, 5, 7 →
    lượt dừng ngay ở câu 7, "Bạn đã thua", "Mất: 100 xu"; "Lịch sử xu" có đúng một dòng "Cược AI là triệu phú −100 xu".
- US-3 (P1): Là HV, tôi muốn lượt chơi, cược và kết quả của tôi là riêng tư và không ảnh hưởng điểm lớp.
  - Why this priority: quy tắc Tự học (V15) và cô lập workspace (D1).
  - Independent test: Minh Anh chơi 3 lượt → GV mở T01, T04, T11, T15, T23–T28 không thấy lượt, cược hay kết quả nào; Thu
    Hà (cùng lớp) mở S12 của Minh Anh không thấy; GV mở S25 bằng đường dẫn trực tiếp → A05.
- US-4 (P2): Là HV, tôi muốn mở "Trợ giúp" để dùng "50:50" (bỏ 2 đáp án sai) và "Bỏ qua câu hỏi", mỗi loại một lần
  mỗi lượt, khi không chắc.
  - Why this priority: giữ một yếu tố đặc trưng của chương trình; trò chơi vẫn chơi được khi chưa có.
  - Independent test: ở câu 4 chọn "Trợ giúp" → hộp "Trợ giúp" liệt kê "50:50" và "Bỏ qua câu hỏi", cả hai "Còn" →
    chọn "50:50" → hộp đóng, còn 2 đáp án (1 đúng), đồng hồ vẫn chạy; ở câu 6 mở "Trợ giúp" → "50:50" hiển thị "Đã dùng"
    → chọn "Bỏ qua câu hỏi" → câu 6 hiển thị "Bỏ qua" cùng đáp án đúng, "Sai 0/2" không đổi → "Câu tiếp" → "Câu 7/20";
    bảng "Kết quả" liệt kê từ của câu 6 với nhãn "Bỏ qua".
- US-5 (P2): Là HV, tôi muốn quay lại đúng lượt đang chơi sau khi lỡ đóng thẻ hoặc mất mạng, để không mất cược vô lý.
  - Why this priority: điện thoại hay bị gián đoạn; không chặn việc chơi.
  - Independent test: đang ở câu 6 còn 20 giây, đóng thẻ, mở lại S25 sau 5 giây → câu 6 còn khoảng 15 giây; đóng thẻ ở câu
    9 rồi mở lại sau 1 phút → câu 9 "Hết giờ!", "Sai" tăng 1, nút "Câu tiếp".
- US-6 (P2): Là HV dùng điện thoại yếu, bật giảm chuyển động, dùng bàn phím hoặc trình đọc màn hình, tôi muốn chơi đầy đủ —
  trên điện thoại yếu trường quay vẫn chuyển động như trên máy mạnh; khi hình 3D bị gián đoạn tôi muốn nó tự phục hồi mà
  không ảnh hưởng tới lượt, và chỉ khi không phục hồi được hay thiết bị không hiển thị được hình 3D tôi mới được báo rõ và
  có đường về trang chủ (sửa 2026-12-04, V26-96; sửa 2026-12-05, V26-99).
  - Why this priority: không loại HV nào khỏi tính năng khi thiết bị chạy được 3D; không để HV kẹt ở màn hình trống khi không chạy được.
  - Independent test: CPU chậm 30× → trường quay vẫn chuyển động (không đứng yên), chất lượng hình hạ dần, câu đang hỏi
    được chấm bình thường; ở câu 2 làm mất ngữ cảnh đồ họa rồi trả lại sau 1 giây → trường quay vẽ lại, câu 2 và đồng hồ
    không đổi, không có màn hình lỗi; bật giảm chuyển động → trường quay 3D đứng yên, chơi hết một lượt bằng phím Tab, 1 – 4,
    Enter; trình duyệt tắt WebGL → S25 hiển thị khung xương, "Không tải được hình 3D", "Thiết bị hoặc kết nối mạng của bạn chưa hiển thị
    được phần này. Hãy kiểm tra kết nối rồi mở lại sau." và "Về trang chủ" → S01; không có bản 2D, không có nút thử lại.
- US-7 (P2): Là HV, tôi muốn bật / tắt nhạc nền và hiệu ứng âm thanh, và máy nhớ lựa chọn đó.
  - Why this priority: không khí chương trình; mặc định tắt nên không chặn gì.
  - Independent test: lần đầu mở S25 không có âm thanh; bật "Âm thanh" → nhạc nền phát; tải lại S25 → âm thanh vẫn bật.
- US-8 (P2): Là HV, tôi muốn sau lượt xem lại các từ đã được hỏi, nhất là từ trả lời sai, để học từ lỗi của mình.
  - Why this priority: biến trò chơi thành luyện tập; không chặn chơi.
  - Independent test: lượt thua ở câu 7 với 3 câu sai → "Ôn lại từ trong lượt" liệt kê 7 từ, 3 từ sai đầu danh sách kèm
    nhãn "Sai", pinyin, nghĩa và nút nghe.

## 5. Functional Requirements

### REQ-1: Access and entry — Quyền truy cập và lối vào (S26, S27, S25)

<!-- Story: US-1, US-3 · Priority: P1 · Screens: S26, S27 (019), S25, A01, A05 · Sửa 2026-12-03 (V26-95): AC-1.1, AC-1.2, AC-1.6, AC-1.7 — S22 được S26 thay -->

- AC-1.1: THE SYSTEM SHALL cung cấp cho bản đồ S26 "Giải trí" (019) công trình "AI là triệu phú" và cho sảnh chờ S27 của nó tên "AI là triệu phú" kèm dòng mô tả "Trả lời 20 câu tiếng Trung, đặt cược xu, thắng gấp 3.", không kèm số xu thắng, kết quả hay xếp hạng nào.
- AC-1.2: WHEN HV chọn "Vào chơi" trong sảnh chờ S27 của "AI là triệu phú" (019 AC-10.2) khi HV không có lượt AI là triệu phú nào đang diễn ra THE SYSTEM SHALL mở S25 "AI là triệu phú" ở chế độ toàn cửa sổ — không có thanh tab, thanh bên, thanh đầu trang của HV hay nút giỏ hàng "Cửa hàng" — với bảng "Thể lệ" ở bước 1.
- AC-1.3: THE SYSTEM SHALL cho mọi tài khoản HV đã kích hoạt và không bị khóa dùng S25 với cùng chức năng, không đòi hỏi thuộc lớp nào và không phụ thuộc lớp, giáo trình hay trạng thái lớp.
- AC-1.4: IF người chưa đăng nhập mở S25 (kể cả qua đường dẫn trực tiếp) THEN THE SYSTEM SHALL chuyển đến A01 và, sau khi đăng nhập thành công bằng tài khoản HV, mở lại S25 (tiếp tục lượt đang diễn ra theo AC-11.4 nếu có).
- AC-1.5: IF tài khoản GV mở S25 (kể cả qua đường dẫn trực tiếp) THEN THE SYSTEM SHALL hiển thị A05 "Không tìm thấy nội dung bạn yêu cầu." và không hiển thị số dư, lượt chơi hay câu hỏi nào.
- AC-1.6: WHILE HV có một lượt AI là triệu phú đang diễn ra THE SYSTEM SHALL hiển thị nhãn "Đang chơi dở" trên công trình "AI là triệu phú" của S26 (019 AC-4.4) và dòng "Bạn có một lượt đang chơi dở." trong sảnh chờ S27 của nó (019 AC-10.3).
- AC-1.7: WHEN HV chọn "Thoát" trên bảng "Thể lệ" hoặc bảng "Đặt cược" THE SYSTEM SHALL mở bản đồ S26 "Giải trí" (019 AC-3.2) mà không thay đổi số dư và không bắt đầu lượt nào.

### REQ-2: Rules walkthrough — Thể lệ từng bước

<!-- Story: US-1 · Priority: P1 · Screens: S25 -->

- AC-2.1: WHILE bảng "Thể lệ" đang mở THE SYSTEM SHALL hiển thị mỗi lần đúng một trong 8 bước thể lệ của §7 theo thứ tự, gồm tiêu đề bước, nội dung bước đúng nguyên văn §7, dòng "Bước {i}/8", nút "Tiếp" và nút "Thoát", và MC nói tiêu đề của bước trong bong bóng lời thoại.
- AC-2.2: WHEN HV chọn "Tiếp" ở bước 1 – 7 THE SYSTEM SHALL hiển thị bước kế tiếp.
- AC-2.3: WHEN HV chọn "Tiếp" ở bước 8 THE SYSTEM SHALL mở bảng "Đặt cược" (REQ-3).
- AC-2.4: THE SYSTEM SHALL không cho mở bảng "Đặt cược" từ bảng "Thể lệ" trước khi HV đã chọn "Tiếp" ở bước 8 trong lần mở S25 đó, và không có nút hay phím nào bỏ qua các bước thể lệ.
- AC-2.5: WHEN HV chọn "Trước" (có từ bước 2) THE SYSTEM SHALL hiển thị bước liền trước.
- AC-2.6: WHEN HV chọn "Xem lại thể lệ" trên bảng "Đặt cược" THE SYSTEM SHALL mở bảng "Thể lệ" ở bước 1 và chỉ mở lại bảng "Đặt cược" sau khi HV đi hết 8 bước theo AC-2.2 – AC-2.4.

### REQ-3: Bet entry — Bảng đặt cược và kiểm tra số xu cược

<!-- Story: US-1, US-2 · Priority: P1 · Screens: S25, S26 (019) · Content: 016 · Sửa 2026-12-03 (V26-95): AC-3.6 -->

- AC-3.1: WHEN bảng "Đặt cược" mở THE SYSTEM SHALL hiển thị tiêu đề "Đặt cược", số dư ví "Số dư: {n} xu" (017), ô chọn "Cấp HSK", ô "Số xu cược" để trống, dòng "Tối thiểu 10 xu, tối đa {n} xu." và các nút "Đặt cược", "Xem lại thể lệ", "Thoát".
- AC-3.2: THE SYSTEM SHALL liệt kê trong ô chọn "Cấp HSK" của bảng "Đặt cược" các cấp HSK 1, HSK 2, HSK 3, HSK 4, HSK 5, HSK 6 và "HSK 7–9" theo thứ tự đó, đánh dấu "Chưa đủ từ" kèm không cho chọn mọi cấp có ít hơn 20 mục từ vựng "Đã xuất bản" trong Kho tự học của workspace của HV (016), và chọn sẵn cấp của lượt AI là triệu phú gần nhất của HV (HSK 1 khi chưa có), hoặc cấp chọn được đầu tiên khi cấp đó không chọn được.
- AC-3.3: IF HV chọn "Đặt cược" khi ô "Số xu cược" trống hoặc không phải số nguyên dương (chỉ chữ số, cho phép dấu chấm phân cách hàng nghìn như "1.000") THEN THE SYSTEM SHALL không đặt cược, không trừ xu và hiển thị dưới ô "Nhập số xu cược là số nguyên."
- AC-3.4: IF HV chọn "Đặt cược" với số xu cược nhỏ hơn 10 THEN THE SYSTEM SHALL không đặt cược, không trừ xu và hiển thị dưới ô "Số xu cược tối thiểu là 10 xu."
- AC-3.5: IF HV chọn "Đặt cược" với số xu cược lớn hơn số dư THEN THE SYSTEM SHALL không đặt cược, không trừ xu và hiển thị dưới ô "Số xu cược không được lớn hơn số dư {n} xu."
- AC-3.6: WHILE số dư của HV nhỏ hơn 10 xu THE SYSTEM SHALL tắt ô "Số xu cược" và nút "Đặt cược" và hiển thị "Bạn cần ít nhất 10 xu để đặt cược. Chơi trò chơi chạy để nhận thêm xu." kèm nút "Về Trò chơi" mở bản đồ S26 "Giải trí" (019 AC-3.2).
- AC-3.7: IF mọi cấp HSK đều có ít hơn 20 mục từ vựng "Đã xuất bản" trong Kho tự học của workspace THEN THE SYSTEM SHALL tắt ô "Số xu cược" và nút "Đặt cược" và hiển thị "Kho tự học chưa có đủ từ vựng để chơi AI là triệu phú. Hãy quay lại sau."
- AC-3.8: IF không tải được số dư hoặc danh sách cấp HSK THEN THE SYSTEM SHALL hiển thị "Không tải được thông tin đặt cược. Vui lòng thử lại." kèm nút "Thử lại", không hiển thị số 0 thay thế và tắt "Đặt cược" cho tới khi tải được.

### REQ-4: Bet confirmation and deduction — Xác nhận cược và trừ xu

<!-- Story: US-1, US-2 · Priority: P1 · Screens: S25 -->

- AC-4.1: WHEN HV chọn "Đặt cược" với số xu cược {b} hợp lệ theo REQ-3 THE SYSTEM SHALL hiển thị hộp xác nhận "Xác nhận đặt cược" với các dòng "Cược: {b} xu · Cấp: {cấp HSK}", "Thắng (đúng ít nhất 18/20 câu): nhận {3 × b} xu.", "Sai câu thứ 3: thua và mất toàn bộ {b} xu cược.", "Xu cược được trừ ngay khi xác nhận và không được hoàn lại." và hai nút "Hủy", "Xác nhận cược".
- AC-4.2: WHEN HV chọn "Hủy" trong hộp "Xác nhận đặt cược" THE SYSTEM SHALL đóng hộp, giữ bảng "Đặt cược" với số xu cược và cấp đã chọn, không trừ xu và không bắt đầu lượt.
- AC-4.3: WHEN HV chọn "Xác nhận cược" khi số dư lớn hơn hoặc bằng {b} và HV không có lượt nào đang diễn ra THE SYSTEM SHALL trong cùng một thao tác trừ đúng {b} xu khỏi ví, ghi giao dịch "Cược AI là triệu phú" (AC-12.1) và bắt đầu một lượt 20 câu ở cấp đã chọn, rồi hiển thị số dư mới và câu 1 (REQ-7).
- AC-4.4: IF yêu cầu đặt cược đến khi số dư nhỏ hơn {b} (kể cả vì xu vừa được tiêu ở thiết bị khác) THEN THE SYSTEM SHALL không trừ xu, không bắt đầu lượt, hiển thị "Bạn không đủ xu để đặt cược này." và cập nhật số dư đang hiển thị.
- AC-4.5: IF yêu cầu đặt cược đến khi cấp đã chọn không còn đủ 20 mục từ vựng "Đã xuất bản" THEN THE SYSTEM SHALL không trừ xu, không bắt đầu lượt, hiển thị "Cấp HSK này không còn đủ từ vựng để chơi. Hãy chọn cấp khác." và cập nhật ô chọn "Cấp HSK" theo AC-3.2.
- AC-4.6: WHEN cùng một lần xác nhận cược được gửi nhiều lần (bấm nhiều lần, gửi lại sau mất kết nối) hoặc HV xác nhận cược ở hai thiết bị hay hai thẻ gần như cùng lúc THE SYSTEM SHALL trừ xu và bắt đầu lượt nhiều nhất một lần cho mỗi lần xác nhận, để mỗi HV có nhiều nhất một lượt đang diễn ra và không bao giờ để số dư âm.
- AC-4.7: IF việc đặt cược thất bại vì mất kết nối hay lỗi hệ thống THEN THE SYSTEM SHALL hiển thị "Chưa đặt cược được. Vui lòng thử lại.", giữ số xu cược và cấp đã chọn, và giữ nguyên số dư như trước lần đặt cược đó.

### REQ-5: Questions of a round — Câu hỏi của lượt

<!-- Story: US-1 · Priority: P1 · Screens: S25 · Content: 016 -->

- AC-5.1: WHEN một lượt bắt đầu THE SYSTEM SHALL chọn cho lượt 20 mục từ vựng khác nhau ở trạng thái "Đã xuất bản" thuộc cấp đã chọn trong Kho tự học của workspace của HV (016), một mục cho mỗi câu, với Chữ Hán, Pinyin có dấu thanh, nghĩa tiếng Việt đầu tiên và âm thanh phát âm (nếu có) của lần xuất bản gần nhất lúc lượt bắt đầu.
- AC-5.2: THE SYSTEM SHALL tạo mỗi câu theo một trong ba dạng: "Nghĩa → Chữ Hán" (thanh câu hỏi "Chọn chữ Hán của: {nghĩa}", đáp án là chữ Hán), "Chữ Hán → Pinyin" (thanh câu hỏi "{chữ Hán} · Chọn pinyin đúng", đáp án là pinyin có dấu thanh) và "Nghe → Chữ Hán" (thanh câu hỏi "Nghe và chọn chữ Hán" kèm nút "Nghe lại" và phát âm của từ, đáp án là chữ Hán).
- AC-5.3: THE SYSTEM SHALL tạo mỗi câu với đúng 4 đáp án gắn nhãn "A", "B", "C", "D" theo thứ tự ngẫu nhiên — 1 đáp án đúng của từ được hỏi và 3 đáp án nhiễu lấy từ 3 mục từ vựng khác cùng cấp — trong đó 4 đáp án có Chữ Hán khác nhau và Pinyin khác nhau (so không phân biệt hoa thường).
- AC-5.4: WHILE âm thanh của S25 đang tắt (REQ-13), hoặc từ của câu không có âm thanh phát âm THE SYSTEM SHALL không tạo câu dạng "Nghe → Chữ Hán" cho câu đó.
- AC-5.5: IF âm thanh của câu dạng "Nghe → Chữ Hán" không tải được trong 2 giây THEN THE SYSTEM SHALL đổi câu đó sang dạng "Nghĩa → Chữ Hán" của cùng từ trước khi bắt đầu đếm 30 giây của câu.
- AC-5.6: IF một mục từ vựng của lượt bị GV sửa, lưu trữ hoặc ngừng xuất bản trong khi lượt đang diễn ra THEN THE SYSTEM SHALL để lượt tiếp tục với nội dung đã chọn lúc bắt đầu lượt và chỉ áp dụng thay đổi cho các lượt bắt đầu sau đó.

### REQ-6: Studio layout and MC — Trường quay và MC (S25)

<!-- Story: US-1 · Priority: P1 · Screens: S25, S10 (011) -->

- AC-6.1: WHILE S25 đang mở trên thiết bị hiển thị được hình 3D THE SYSTEM SHALL chia màn hình theo chiều cao thành phần trên chiếm 60% — trường quay 3D với nhân vật chibi 3D của HV (nhân vật đã lưu theo 011 với mọi trang bị đang mặc, hoặc nhân vật mặc định của 011) và nhân vật chibi MC ngồi cùng nhau, cùng bong bóng lời thoại của MC — và phần dưới chiếm 40% chứa bảng đang dùng ("Thể lệ", "Đặt cược", câu hỏi hoặc "Kết quả").
- AC-6.2: THE SYSTEM SHALL vẽ MC bằng nhân vật chibi cố định của §7, giống nhau cho mọi HV và mọi workspace, không phải nhân vật của HV nào và không ai thay đổi được trong ứng dụng.
- AC-6.3: WHEN một sự kiện của bảng "Lời thoại MC" (§7) xảy ra THE SYSTEM SHALL hiển thị trong bong bóng lời thoại của MC đúng câu tương ứng của bảng đó và giữ câu đó cho tới sự kiện kế tiếp.
- AC-6.4: THE SYSTEM SHALL không để lời thoại MC, cử chỉ của nhân vật hay bất kỳ phần nào của trường quay cho biết đáp án đúng của câu đang hỏi trước khi câu đó được chấm.
- AC-6.5: WHILE S25 hiển thị trong cửa sổ rộng từ 1024 px THE SYSTEM SHALL trải phần dưới (bảng đang dùng, thanh câu hỏi và lưới đáp án 2 × 2) theo chiều rộng của cửa sổ thay vì gói trong một cột hẹp ở giữa.

### REQ-7: Answering a question — Trả lời câu hỏi

<!-- Story: US-1 · Priority: P1 · Screens: S25 -->

- AC-7.1: WHEN một câu được hiển thị THE SYSTEM SHALL hiển thị trong phần dưới "Câu {i}/20", "Sai {w}/2", "Cược: {b} xu", đồng hồ đếm ngược bắt đầu từ 30 giây, thanh câu hỏi theo AC-5.2, 4 nút đáp án "A: …", "B: …", "C: …", "D: …" xếp lưới 2 × 2 (A, B hàng trên; C, D hàng dưới), nút "Trợ giúp" ở góc trên bên phải của phần dưới (REQ-16), nút "Âm thanh" và nút "Dừng chơi".
- AC-7.2: WHEN HV chọn một đáp án (chạm, nhấp chuột, phím 1 – 4 hoặc A – D) trước khi hết giờ THE SYSTEM SHALL chốt đáp án đó làm câu trả lời không đổi được của câu, dừng đồng hồ và hiển thị kết quả do hệ thống chấm: đáp án đúng tô màu đúng, đáp án HV chọn tô màu sai nếu sai, dòng "{chữ Hán} · {pinyin} · {nghĩa}" của từ và lời thoại MC tương ứng (§7).
- AC-7.3: WHEN một câu được chấm là sai (chọn đáp án sai hoặc hết giờ) THE SYSTEM SHALL tăng số câu sai của lượt thêm 1 và hiển thị "Sai {w}/2" mới.
- AC-7.4: WHEN đồng hồ của một câu về 0 mà HV chưa chọn đáp án THE SYSTEM SHALL tính câu đó là sai, không cho chọn đáp án nào nữa và hiển thị "Hết giờ!" cùng đáp án đúng tô màu đúng và dòng "{chữ Hán} · {pinyin} · {nghĩa}".
- AC-7.5: WHEN một câu đã được chấm hoặc đã được bỏ qua (REQ-17) và lượt chưa kết thúc THE SYSTEM SHALL hiển thị nút "Câu tiếp" và chỉ hiển thị câu kế tiếp, với đồng hồ 30 giây mới, khi HV chọn nút đó.

### REQ-8: Grading and timing integrity — Hệ thống chấm và tính giờ

<!-- Story: US-2 · Priority: P1 · Screens: S25 -->

- AC-8.1: THE SYSTEM SHALL tự chấm mọi câu trả lời, không gửi tới thiết bị của HV đáp án đúng của một câu (hay thông tin suy ra được đáp án đó) trước khi câu đó được chấm, và không dùng kết quả đúng / sai do thiết bị gửi.
- AC-8.2: THE SYSTEM SHALL tính 30 giây của mỗi câu theo thời gian của hệ thống từ lúc hệ thống đưa ra câu đó, và chấm là hết giờ (sai) mọi câu trả lời hệ thống nhận được quá 32 giây sau lúc đó.
- AC-8.3: IF không gửi được câu trả lời của HV vì mất kết nối hay lỗi hệ thống THEN THE SYSTEM SHALL giữ câu đang hiển thị, chưa đánh dấu đáp án nào là đúng hay sai, hiển thị "Chưa gửi được câu trả lời. Vui lòng thử lại." kèm nút "Thử lại" gửi lại đúng đáp án HV đã chọn, và chấm câu trả lời gửi lại theo AC-8.2.
- AC-8.4: IF hệ thống nhận câu trả lời cho một câu đã được chấm hoặc đã được bỏ qua, cho một câu chưa được đưa ra hoặc cho một lượt đã kết thúc THEN THE SYSTEM SHALL không thay đổi kết quả của lượt và hiển thị trạng thái hiện tại của lượt theo AC-11.4.

### REQ-9: Lifeline 50:50 — Trợ giúp 50:50 (trong hộp "Trợ giúp")

<!-- Story: US-4 · Priority: P2 · Screens: S25 -->

- AC-9.1: WHEN HV chọn "50:50" trong hộp "Trợ giúp" (REQ-16) khi câu đang hiển thị chưa được chấm và HV chưa dùng "50:50" trong lượt THE SYSTEM SHALL đóng hộp "Trợ giúp", ẩn đúng 2 đáp án sai do hệ thống chọn, giữ đáp án đúng và 1 đáp án sai ở vị trí và nhãn cũ, hiển thị lời thoại MC của "50:50" (§7) và hiển thị "50:50" trong hộp "Trợ giúp" ở trạng thái "Đã dùng", không chọn được, cho tới hết lượt.
- AC-9.2: WHILE HV dùng "50:50" THE SYSTEM SHALL không dừng, không đặt lại và không cộng thêm thời gian cho đồng hồ của câu.
- AC-9.3: IF yêu cầu dùng "50:50" lần thứ hai trong cùng một lượt, cho câu đã được chấm hoặc đã được bỏ qua, hoặc phím của một đáp án đã bị ẩn được nhấn THEN THE SYSTEM SHALL không thực hiện và giữ nguyên câu, đáp án và kết quả của lượt.
- AC-9.4: IF việc dùng "50:50" thất bại vì mất kết nối hay lỗi hệ thống THEN THE SYSTEM SHALL hiển thị "Chưa dùng được 50:50. Vui lòng thử lại.", giữ đủ 4 đáp án và giữ "50:50" dùng được trong lượt.

### REQ-10: Win, loss and result — Thắng, thua và bảng kết quả

<!-- Story: US-1, US-2, US-8 · Priority: P1 (AC-10.5: P2) · Screens: S25, S26 (019) · Sửa 2026-12-03 (V26-95): AC-10.6 -->

- AC-10.1: WHEN câu sai thứ 3 của lượt (kể cả hết giờ) được chấm THE SYSTEM SHALL kết thúc lượt ngay là thua, không đưa ra thêm câu nào, không hoàn lại xu cược, MC nói lời thoại "Thua" (§7) và thay nút "Câu tiếp" bằng nút "Xem kết quả".
- AC-10.2: WHEN câu 20 được chấm hoặc được bỏ qua (REQ-17) khi lượt chưa thua và có ít nhất 18 câu đúng THE SYSTEM SHALL kết thúc lượt là thắng, cộng vào ví của HV đúng một lần {3 × b} xu với giao dịch "Thắng AI là triệu phú" ngay khi chấm (kể cả khi HV không còn ở S25), MC nói lời thoại "Thắng" (§7) và hiển thị nút "Xem kết quả".
- AC-10.3: WHEN HV chọn "Xem kết quả" của một lượt thắng THE SYSTEM SHALL hiển thị bảng "Kết quả" với tiêu đề "Bạn đã thắng!", các dòng "Đúng {k}/20 câu", "Cược: {b} xu", "Nhận: {3 × b} xu (lãi {2 × b} xu)", "Số dư mới: {n} xu" và các nút "Chơi lại", "Về Trò chơi".
- AC-10.4: WHEN HV chọn "Xem kết quả" của một lượt thua THE SYSTEM SHALL hiển thị bảng "Kết quả" với tiêu đề "Bạn đã thua", các dòng "Dừng ở câu {i}/20 · Đúng {k} câu", "Mất: {b} xu", "Số dư: {n} xu" và các nút "Chơi lại", "Về Trò chơi".
- AC-10.5: THE SYSTEM SHALL hiển thị trên bảng "Kết quả" phần "Ôn lại từ trong lượt" liệt kê mỗi từ đã được hỏi trong lượt đúng một lần, các từ sai (kể cả hết giờ) trước kèm nhãn "Sai", tiếp theo từ của câu đã bỏ qua (REQ-17) kèm nhãn "Bỏ qua", rồi các từ trả lời đúng, mỗi từ gồm Chữ Hán, Pinyin, nghĩa tiếng Việt và nút nghe phát âm khi từ có âm thanh.
- AC-10.6: WHEN HV chọn "Chơi lại" trên bảng "Kết quả" THE SYSTEM SHALL mở bảng "Đặt cược" (không qua bảng "Thể lệ") với cấp HSK của lượt vừa chơi được chọn sẵn và ô "Số xu cược" để trống, còn "Về Trò chơi" mở bản đồ S26 "Giải trí" (019 AC-3.2).
- AC-10.7: WHEN câu 20 được chấm hoặc được bỏ qua khi lượt chưa thua nhưng có ít hơn 18 câu đúng (đã bỏ qua một câu và sai 2 câu) THE SYSTEM SHALL kết thúc lượt là thua, không hoàn lại xu cược, không cộng xu nào, MC nói lời thoại "Thua" (§7) và hiển thị nút "Xem kết quả".

### REQ-11: Leaving, resuming and quitting — Rời đi, chơi tiếp và dừng chơi

<!-- Story: US-5, US-2 · Priority: P2 (AC-11.1, AC-11.2, AC-11.5, AC-11.8, AC-11.10: P1) · Screens: S25, S26, S27 (019) · Sửa 2026-12-03 (V26-95): AC-11.4 · Sửa 2026-12-04 (V26-96, V26-97): AC-11.8 làm rõ; thêm AC-11.9, AC-11.10 -->

- AC-11.1: WHEN HV chọn "Dừng chơi" trong lượt đang diễn ra THE SYSTEM SHALL hỏi "Dừng chơi? Bạn sẽ thua lượt này và mất {b} xu đã cược." với nút "Ở lại" (mặc định, đóng hộp) và "Dừng chơi", trong khi đồng hồ của câu đang hỏi vẫn chạy.
- AC-11.2: WHEN HV xác nhận "Dừng chơi" THE SYSTEM SHALL kết thúc lượt là thua, không hoàn lại xu cược và hiển thị bảng "Kết quả" theo AC-10.4 và AC-10.5.
- AC-11.3: WHILE một lượt đang diễn ra mà HV không ở S25 (dùng thao tác quay lại, đóng thẻ, đóng trình duyệt, khóa màn hình hoặc mất kết nối) THE SYSTEM SHALL giữ lượt đang diễn ra cho tới khi lượt kết thúc theo AC-11.5, tiếp tục tính giờ của câu đang hỏi theo thời gian của hệ thống (AC-8.2) trong suốt lúc HV vắng mặt và chấm câu đó là hết giờ (sai) khi quá thời gian, nhưng không đưa ra câu kế tiếp cho tới khi HV chọn "Câu tiếp".
- AC-11.4: WHEN HV mở S25 trên bất kỳ thiết bị nào (từ "Vào chơi" của sảnh chờ S27, đường dẫn trực tiếp hoặc sau khi đăng nhập) khi HV có một lượt đang diễn ra THE SYSTEM SHALL không hiển thị bảng "Thể lệ" hay "Đặt cược" mà mở đúng trạng thái hiện tại của lượt — câu đang hỏi với thời gian còn lại theo thời gian của hệ thống, hoặc câu đã chấm kèm "Câu tiếp" hay "Xem kết quả" — và MC nói lời thoại "Chơi tiếp" (§7).
- AC-11.5: IF một lượt đang diễn ra trải qua 60 phút liên tục (theo thời gian của hệ thống) không có thao tác nào của HV trong lượt (AC-11.8) THEN THE SYSTEM SHALL kết thúc lượt là thua tại mốc 60 phút sau thao tác cuối, không hoàn lại xu cược, và không cho lượt tiếp tục khi HV mở S25 sau mốc đó.
- AC-11.6: WHEN HV mở S25 lần đầu sau khi một lượt của HV đã kết thúc trong lúc HV không ở S25 (theo AC-11.3 hoặc AC-11.5) mà HV chưa xem kết quả của lượt đó THE SYSTEM SHALL hiển thị bảng "Kết quả" của lượt đó một lần (AC-10.3 hoặc AC-10.4) kèm dòng "Lượt chơi này đã kết thúc khi bạn không ở trong trò chơi."
- AC-11.7: IF HV xác nhận cược khi HV đã có một lượt đang diễn ra (mở ở thiết bị hoặc thẻ khác) THEN THE SYSTEM SHALL không trừ xu, không bắt đầu lượt mới, hiển thị "Bạn đang có một lượt chơi chưa kết thúc." và mở lượt đang diễn ra theo AC-11.4.
- AC-11.8: WHEN hệ thống nhận và thực hiện một thao tác của HV trong lượt đang diễn ra — đặt cược thành công (bắt đầu lượt), chọn đáp án cho câu đang hỏi chưa được chấm trong 32 giây của AC-8.2 (kể cả "Thử lại" gửi lại đáp án), dùng "50:50", dùng "Bỏ qua câu hỏi", chọn "Câu tiếp" khi câu đã được chấm hoặc đã được bỏ qua, hoặc mở / mở lại S25 khi lượt đó đang diễn ra (AC-11.4) — THE SYSTEM SHALL tính lại 60 phút của AC-11.5 từ thời điểm hệ thống nhận thao tác đó, không phụ thuộc thời điểm đặt cược hay tổng thời gian của lượt; yêu cầu không được thực hiện không phải thao tác (AC-11.10).
- AC-11.9: WHEN S25 mở lượt đang diễn ra theo AC-11.7 THE SYSTEM SHALL hiển thị "Bạn đang có một lượt chơi chưa kết thúc." trên bảng câu hỏi của lượt đó, phía trên thanh câu hỏi, dưới dạng thông báo được trình đọc màn hình đọc ngay, cho tới khi HV chọn "Câu tiếp".
- AC-11.10: IF hệ thống nhận một yêu cầu của HV trong lượt mà không thực hiện — câu trả lời, "50:50" hay "Bỏ qua câu hỏi" cho một câu đã được chấm, đã được bỏ qua hoặc đã hết giờ (kể cả câu hết giờ trong lúc HV vắng mặt theo AC-11.3 và câu được chấm là hết giờ vì yêu cầu đến quá 32 giây sau lúc đưa ra câu theo AC-8.2, AC-17.4), cho câu chưa được đưa ra hoặc cho đáp án đã bị ẩn; "Câu tiếp" khi câu đang hỏi chưa được chấm; hoặc việc thiết bị báo đồng hồ của câu đã về 0 — THEN THE SYSTEM SHALL không tính yêu cầu đó là thao tác của AC-11.8 và giữ mốc 60 phút của AC-11.5 tính từ thao tác được thực hiện trước đó.

### REQ-12: Wallet and history — Ví xu và lịch sử xu

<!-- Story: US-2 · Priority: P1 · Screens: S26 (019, "Lịch sử xu" của 017), S27 (019), S24 (017), S25 · Sửa 2026-12-03 (V26-95): AC-12.1, AC-12.3, AC-12.4 · Thêm 2026-12-04 (V26-96, theo code): AC-12.7 -->

- AC-12.1: THE SYSTEM SHALL ghi mỗi lần đặt cược thành công là một giao dịch xu loại "Cược AI là triệu phú" với "−{b} xu" và mỗi lượt thắng là một giao dịch loại "Thắng AI là triệu phú" với "+{3 × b} xu", hiển thị trong "Lịch sử xu" (017 AC-8.4, mở từ góc S26) cùng thời điểm "dd/MM/yyyy HH:mm" giờ Việt Nam và "Số dư {n} xu" sau giao dịch, còn lượt thua không thêm giao dịch nào.
- AC-12.2: THE SYSTEM SHALL không tính xu cược hay xu thắng của AI là triệu phú vào số xu "Hôm nay: {x}/300 xu" và giới hạn 300 xu mỗi ngày của trò chạy (017), và không giới hạn số xu cược (ngoài số dư), số xu thắng hay số lượt mỗi ngày.
- AC-12.3: WHEN đặt cược, cộng tiền thắng, mua món ở Cửa hàng (017), cộng xu từ trò chạy (017), mua số hoặc cộng tiền trúng số may mắn (021), nhận thưởng nhiệm vụ hằng ngày (023) hoặc cúng dường (024) của cùng một HV xảy ra gần như cùng lúc THE SYSTEM SHALL áp dụng mỗi thao tác đúng một lần, không bao giờ để số dư âm, và số dư sau cùng bằng số dư trước cộng mọi khoản được cộng trừ mọi khoản bị trừ.
- AC-12.4: WHEN số dư thay đổi vì AI là triệu phú THE SYSTEM SHALL hiển thị số dư mới trên S25 ngay sau khi thao tác hoàn tất và trên S26, sảnh chờ S27, S24 cùng mọi thiết bị khác của HV ở lần mở hoặc tải lại kế tiếp, cùng định dạng "{n} xu" với dấu chấm phân cách hàng nghìn.
- AC-12.5: THE SYSTEM SHALL không cung cấp cho HV hay GV cách hủy cược, hoàn xu cược, đổi số xu cược sau khi xác nhận hay chuyển xu thắng cho người khác.
- AC-12.6: WHEN tên trò chơi "AI là triệu phú" (tên tạm — §10) được đổi trong một bản phát hành mới THE SYSTEM SHALL hiển thị trong "Lịch sử xu" mọi giao dịch cược và thắng của trò chơi đã có từ trước (kể cả của các lượt trước bản phát hành đó) với tên mới — "Cược {tên mới}", "Thắng {tên mới}" — và giữ nguyên số xu, thời điểm và "Số dư {n} xu" của từng dòng.
- AC-12.7: WHILE phần dưới của S25 hiển thị một câu hỏi của lượt THE SYSTEM SHALL hiển thị số dư ví "Số dư: {n} xu" (dấu chấm phân cách hàng nghìn) trong cùng hàng với "Câu {i}/20", "Sai {w}/2" và "Cược: {b} xu", cập nhật ngay sau khi trừ cược (AC-4.3) và ngay sau khi cộng tiền thắng (AC-10.2).

### REQ-13: Sound — Âm thanh

<!-- Story: US-7 · Priority: P2 · Screens: S25 -->

- AC-13.1: THE SYSTEM SHALL hiển thị trên S25 ở mọi bảng nút bật / tắt "Âm thanh", ở trạng thái tắt trên thiết bị mà HV chưa từng bật âm thanh của S25.
- AC-13.2: WHILE âm thanh của S25 đang bật THE SYSTEM SHALL phát nhạc nền lặp lại, hiệu ứng khi trả lời đúng, trả lời sai, hết giờ, mỗi giây trong 5 giây cuối của đồng hồ, khi thắng và khi thua, và phát âm của câu "Nghe → Chữ Hán" (AC-5.2).
- AC-13.3: WHILE âm thanh của S25 đang tắt THE SYSTEM SHALL không phát âm thanh nào trên S25.
- AC-13.4: WHEN HV bật hoặc tắt "Âm thanh" THE SYSTEM SHALL áp dụng ngay và giữ lựa chọn đó trên thiết bị đó cho các lần mở S25 sau, không đổi lựa chọn trên thiết bị khác.

### REQ-14: Accessibility, 3D error and reduced motion — Bàn phím, trình đọc màn hình, màn hình lỗi 3D và giảm chuyển động

<!-- Story: US-6 · Priority: P2 · Screens: S25, S01 · Sửa 2026-12-04 (V26-96): AC-14.3 bỏ (bản 2D), AC-14.5 làm rõ cách đo; thêm AC-14.6 – AC-14.8; tiêu đề cũ "… bản 2D và giảm chuyển động" · Sửa 2026-12-05 (V26-99): AC-14.5 hạ chất lượng thay đứng yên, AC-14.6 chỉ khi phục hồi thất bại; thêm AC-14.9 – AC-14.11 -->


- AC-14.1: THE SYSTEM SHALL cho chơi toàn bộ S25 bằng bàn phím: Tab tới mọi nút theo thứ tự hiển thị, Enter hoặc Space kích hoạt nút có tiêu điểm, phím 1 – 4 hoặc A – D chọn đáp án tương ứng khi câu chưa được chấm.
- AC-14.2: THE SYSTEM SHALL để trình đọc màn hình bỏ qua trường quay 3D, đọc mỗi lời thoại mới của MC như văn bản, đọc mỗi nút đáp án với tên "Đáp án {chữ cái}: {nội dung}", đánh dấu chữ Hán và pinyin là tiếng Trung, và thông báo "Còn 10 giây" khi đồng hồ còn 10 giây.
- AC-14.3: THE SYSTEM SHALL không hiển thị bản 2D hay hình tĩnh thay cho trường quay 3D của S25 khi 3D không chạy được, mà hiển thị màn hình lỗi 3D theo AC-14.6 (bỏ 2026-12-04, V26-96 — trước là bản 2D tĩnh của trường quay với mọi chức năng chơi).
- AC-14.4: WHILE thiết bị yêu cầu giảm chuyển động THE SYSTEM SHALL hiển thị trường quay không có chuyển động liên tục (nhân vật đứng yên, đèn và góc nhìn không chuyển động) và chuyển câu, chuyển bảng không có hoạt ảnh, với mọi chức năng của S25 vẫn dùng được.
- AC-14.5: WHILE trường quay 3D đang chuyển động (thiết bị không yêu cầu giảm chuyển động) và khung hình chậm — thời gian trung bình (làm mượt) giữa các khung hình của trường quay vượt 25 ms (dưới khoảng 40 khung hình/giây) liên tục 3 giây, không tính 2 giây đầu sau khi trường quay bắt đầu chuyển động, lúc thẻ bị ẩn và mọi khoảng cách giữa hai khung hình trên 250 ms — THE SYSTEM SHALL hạ chất lượng hình của trường quay từng bậc, trước hết độ phân giải vẽ (tới tỉ lệ 1 điểm ảnh vẽ cho mỗi điểm ảnh CSS) rồi tần số vẽ chuyển động trang trí (không dưới 20 khung hình/giây), nâng lại một bậc sau 10 giây liên tục các khung hình nhanh hơn 20 ms, và vẫn giữ mọi chuyển động của trường quay (nhân vật, phản ứng của HV và MC sau mỗi câu, đèn), vẫn hiển thị trường quay 3D (không chuyển sang trạng thái đứng yên của AC-14.4 hay màn hình lỗi của AC-14.6), không hiển thị thông báo nào và không ảnh hưởng tới đồng hồ hay việc trả lời (sửa 2026-12-05, V26-99 — trước là dừng mọi chuyển động tới khi rời S25 khi trung bình dưới 20 khung hình/giây trong 5 giây).
- AC-14.6: IF thiết bị không hiển thị được hình 3D (không có WebGL), phần 3D của S25 vẫn không tải được sau các lần thử lại và lần tải lại trang của AC-14.11, trường quay gặp lỗi khi dựng hay khi vẽ, hoặc ngữ cảnh đồ họa của trường quay bị mất mà không trở lại trong 3 giây (AC-14.10) THEN THE SYSTEM SHALL thay toàn bộ S25 bằng màn hình lỗi 3D gồm khung xương (skeleton) của màn hình, tiêu đề "Không tải được hình 3D", dòng "Thiết bị hoặc kết nối mạng của bạn chưa hiển thị được phần này. Hãy kiểm tra kết nối rồi mở lại sau." và nút "Về trang chủ", không hiển thị bản 2D, bảng "Thể lệ", "Đặt cược", câu hỏi, "Kết quả" hay nút thử lại nào (sửa 2026-12-05, V26-99 — trước là ngay khi phần 3D không tải được hay ngữ cảnh đồ họa bị mất).
- AC-14.7: WHEN HV chọn "Về trang chủ" trên màn hình lỗi 3D của S25 THE SYSTEM SHALL mở trang chủ của HV (S01) mà không thay đổi số dư hay lượt nào.
- AC-14.8: WHILE S25 hiển thị màn hình lỗi 3D khi HV có một lượt đang diễn ra THE SYSTEM SHALL giữ lượt như khi HV không ở S25 (AC-11.3) — đồng hồ của câu đang hỏi vẫn chạy theo thời gian của hệ thống, không có thao tác nào trên màn hình lỗi tác động tới lượt, và trên thiết bị không hiển thị được hình 3D việc mở S25 không mở lượt và không phải thao tác của AC-11.8 — để HV chơi tiếp theo AC-11.4 khi mở lại S25 trên thiết bị hiển thị được hình 3D trước mốc của AC-11.5.
- AC-14.9: WHEN S25 hiển thị màn hình lỗi 3D của AC-14.6 THE SYSTEM SHALL ghi lại về hệ thống đúng một lần cho mỗi lần hiển thị một sự kiện gồm mã màn hình "S25", lý do — "noWebGL" (thiết bị không có WebGL), "chunk" (phần 3D không tải được), "contextLost" (ngữ cảnh đồ họa không trở lại trong 3 giây) hoặc "init" (trường quay lỗi khi dựng hay khi vẽ) — và loại thiết bị (họ trình duyệt và hệ điều hành kèm số phiên bản chính, tỉ lệ điểm ảnh, kích thước cửa sổ, màn hình cảm ứng hay không), không chứa họ tên, email, chuỗi nhận diện trình duyệt đầy đủ hay dữ liệu lượt, và việc ghi lại (kể cả khi thất bại) không thay đổi màn hình lỗi.
- AC-14.10: IF ngữ cảnh đồ họa của trường quay bị mất khi S25 đang hiển thị (ví dụ điện thoại chuyển sang ứng dụng khác, thiếu bộ nhớ đồ họa) và trở lại trong vòng 3 giây THEN THE SYSTEM SHALL vẽ lại trường quay đúng như trước khi mất (nhân vật của HV và MC, phản ứng sau câu vừa chấm) và tiếp tục chuyển động, giữ nguyên bảng đang mở, lời thoại MC, lượt, câu đang hỏi, đáp án đã chọn, trạng thái trợ giúp và đồng hồ theo thời gian của hệ thống, không hiển thị màn hình lỗi 3D hay thông báo nào, và trong lúc chờ vẫn cho dùng bảng phía dưới với đồng hồ vẫn chạy.
- AC-14.11: IF phần 3D của S25 không tải được THEN THE SYSTEM SHALL tự tải lại phần đó sau 0,5 giây rồi sau 1,5 giây mà không hiển thị thông báo lỗi nào, nếu vẫn không tải được thì tải lại trang đúng một lần trong phiên của thẻ trình duyệt (trường hợp phần 3D cũ đã được thay bằng một bản phát hành mới; trang mở lại S25 theo AC-1.2 hoặc lượt đang diễn ra theo AC-11.4), và chỉ hiển thị màn hình lỗi 3D của AC-14.6 khi phần 3D vẫn không tải được sau lần tải lại đó.

### REQ-15: Privacy and isolation — Riêng tư và cô lập workspace

<!-- Story: US-3 · Priority: P1 · Screens: S25, S09, S12, T01, T04, T11, T15, T23–T28, A05 -->

- AC-15.1: THE SYSTEM SHALL chỉ hiển thị lượt chơi, số xu cược, câu trả lời và kết quả AI là triệu phú của một HV cho chính HV đó.
- AC-15.2: THE SYSTEM SHALL không hiển thị lượt chơi, cược hay kết quả AI là triệu phú của HV trên bất kỳ màn hình GV nào, trên S09 hay S12, và không dùng chúng trong Điểm xếp hạng (008), tiến độ hay dashboard (009).
- AC-15.3: IF một yêu cầu xem hoặc thao tác chỉ tới lượt AI là triệu phú của HV khác, của workspace khác hoặc không tồn tại THEN THE SYSTEM SHALL không thực hiện và trả lời giống hệt nhau cho mọi trường hợp đó như A05 "Không tìm thấy nội dung bạn yêu cầu."
- AC-15.4: WHILE tài khoản HV bị khóa theo 001 THE SYSTEM SHALL giữ nguyên các lượt đã kết thúc và giao dịch của HV, và vẫn kết thúc lượt đang diễn ra là thua 60 phút sau thao tác cuối của HV theo AC-11.5.
- AC-15.5: WHEN tài khoản HV bị xóa theo 001 THE SYSTEM SHALL xóa vĩnh viễn mọi lượt AI là triệu phú của HV (cùng ví và giao dịch theo 017 AC-11.5) trong vòng 24 giờ.

### REQ-16: Help button and lifeline list — Nút "Trợ giúp" và hộp "Trợ giúp"

<!-- Story: US-4 · Priority: P2 · Screens: S25 · Thêm 2026-11-04 (V26-43) -->

- AC-16.1: WHILE phần dưới của S25 hiển thị một câu hỏi của lượt đang diễn ra THE SYSTEM SHALL hiển thị nút "Trợ giúp" ở góc trên bên phải của phần dưới, và không hiển thị nút này trên bảng "Thể lệ", "Đặt cược" hay "Kết quả".
- AC-16.2: WHEN HV chọn "Trợ giúp" THE SYSTEM SHALL mở hộp "Trợ giúp" liệt kê theo thứ tự "50:50" rồi "Bỏ qua câu hỏi", mỗi mục gồm tên, dòng mô tả đúng nguyên văn bảng "Trợ giúp" của §7 và trạng thái "Còn" hoặc "Đã dùng" của lượt, cùng nút "Đóng".
- AC-16.3: WHILE hộp "Trợ giúp" đang mở THE SYSTEM SHALL tiếp tục chạy đồng hồ của câu đang hỏi theo AC-8.2 — không dừng, không đặt lại, không cộng thêm thời gian — và vẫn hiển thị thời gian còn lại.
- AC-16.4: WHILE câu đang hiển thị đã được chấm, đã hết giờ hoặc đã được bỏ qua THE SYSTEM SHALL hiển thị trong hộp "Trợ giúp" mọi mục ở trạng thái không chọn được, kèm dòng "Chỉ dùng được trợ giúp khi câu đang hỏi chưa được trả lời."
- AC-16.5: IF đồng hồ của câu về 0 khi hộp "Trợ giúp" đang mở THEN THE SYSTEM SHALL đóng hộp, không dùng trợ giúp nào và hiển thị kết quả hết giờ theo AC-7.4.
- AC-16.6: WHEN HV chọn "Đóng", nhấn phím Esc hoặc chọn bên ngoài hộp "Trợ giúp" THE SYSTEM SHALL đóng hộp mà không dùng trợ giúp nào và đưa tiêu điểm về nút "Trợ giúp".

### REQ-17: Lifeline skip question — Trợ giúp "Bỏ qua câu hỏi"

<!-- Story: US-4 · Priority: P2 · Screens: S25 · Thêm 2026-11-04 (V26-43) -->

- AC-17.1: WHEN HV chọn "Bỏ qua câu hỏi" trong hộp "Trợ giúp" khi câu đang hiển thị chưa được chấm, chưa hết giờ và HV chưa dùng "Bỏ qua câu hỏi" trong lượt (kể cả khi đã dùng "50:50" ở chính câu đó) THE SYSTEM SHALL đóng hộp, kết thúc câu đó ngay là "Bỏ qua", dừng đồng hồ, không cho chọn đáp án nào của câu nữa, hiển thị nhãn "Bỏ qua" cùng đáp án đúng tô màu đúng, dòng "{chữ Hán} · {pinyin} · {nghĩa}" và lời thoại MC "Bỏ qua câu hỏi" (§7), và hiển thị "Bỏ qua câu hỏi" trong hộp "Trợ giúp" ở trạng thái "Đã dùng" cho tới hết lượt.
- AC-17.2: THE SYSTEM SHALL không tính câu đã bỏ qua là câu đúng hay câu sai — "Sai {w}/2" không đổi — không thay câu đó bằng câu khác, giữ lượt 20 câu với đánh số "Câu {i}/20" như cũ, và xác định thắng / thua của lượt theo AC-10.1, AC-10.2 và AC-10.7 trên các câu được chấm.
- AC-17.3: IF yêu cầu dùng "Bỏ qua câu hỏi" lần thứ hai trong cùng một lượt, cho câu đã được chấm hoặc đã được bỏ qua, cho câu chưa được đưa ra hoặc cho lượt đã kết thúc THEN THE SYSTEM SHALL không thực hiện, giữ nguyên câu, đáp án và kết quả của lượt và hiển thị trạng thái hiện tại của lượt theo AC-11.4.
- AC-17.4: IF hệ thống nhận yêu cầu "Bỏ qua câu hỏi" quá 32 giây sau lúc đưa ra câu đang hỏi THEN THE SYSTEM SHALL chấm câu đó là hết giờ (sai) theo AC-8.2, không tính là đã dùng "Bỏ qua câu hỏi" và hiển thị "Hết giờ!" theo AC-7.4.
- AC-17.5: WHEN cùng một yêu cầu "Bỏ qua câu hỏi" được gửi nhiều lần (bấm nhiều lần, gửi lại sau mất kết nối, hai thẻ hay hai thiết bị) THE SYSTEM SHALL bỏ qua câu nhiều nhất một lần và tính "Bỏ qua câu hỏi" là đã dùng nhiều nhất một lần trong lượt.
- AC-17.6: IF việc dùng "Bỏ qua câu hỏi" thất bại vì mất kết nối hay lỗi hệ thống THEN THE SYSTEM SHALL hiển thị "Chưa bỏ qua được câu hỏi. Vui lòng thử lại.", giữ câu đang hỏi với đồng hồ vẫn chạy và giữ "Bỏ qua câu hỏi" ở trạng thái "Còn".

### REQ-18: Daily missions hook — Báo cho nhiệm vụ hằng ngày (023)

<!-- Story: US-1 · Priority: P2 · Screens: S25, S26 (019) · Thêm 2026-12-03 (V26-95; theo V26-56, V26-89 của 023) -->

- AC-18.1: WHEN hệ thống kết toán một lượt đã kết thúc — thắng, thua vì câu sai thứ 3, thua vì ít hơn 18 câu đúng, "Dừng chơi" hoặc quá 60 phút không thao tác — THE SYSTEM SHALL báo lượt đó cho nhiệm vụ hằng ngày (023) đúng một lần, cả khi lượt thua và cả khi HV không còn ở S25; việc lượt có được tính cho nhiệm vụ hay không do 023 quyết định.
- AC-18.2: WHEN hệ thống chấm một câu là đúng THE SYSTEM SHALL báo câu đúng đó cho nhiệm vụ hằng ngày (023) đúng một lần, và không báo câu sai, câu hết giờ, câu bỏ qua hay câu trả lời bị bỏ qua theo AC-8.4.
- AC-18.3: WHEN một nhiệm vụ hằng ngày của HV được hoàn thành trong lúc HV đang ở S25 THE SYSTEM SHALL cho thông báo hoàn thành nhiệm vụ của 023 hiển thị trên S25 mà không dừng, đặt lại hay cộng thời gian cho đồng hồ của câu đang hỏi, không lấy tiêu điểm bàn phím và không đổi bảng đang dùng.

## 6. Non-Functional Requirements

- NFR-1: Performance: S25 hiển thị đầy đủ bảng "Thể lệ" (hoặc lượt đang diễn ra) p95 ≤ 2 giây trên mạng 4G (≥ 10 Mbps) ở chiều rộng 360 px và phần dưới không chờ trường quay; trường quay 3D sẵn sàng (khung hình đầu tiên được vẽ) ≤ 2 giây trên điện thoại tầm trung (4G nhanh), ≤ 3,5 giây trên điện thoại yếu (4G chậm) và ≤ 1 giây trên máy tính (Wi-Fi) — ngân sách V26-99 (`docs/perf/2026-12-04-giai-tri-performance-plan.md` §1), đo bằng `node .sdd/scripts/sdd.mjs run perf`; lần mở S25 đầu tiên tải thêm ≤ 1,5 MB dữ liệu sau nén ngoài phần 3D nhân vật đã dùng ở S10, S27 (sửa 2026-12-05, V26-99 — trước: trường quay 3D p95 ≤ 3 giây).
- NFR-2: Performance: với 1.000 HV chơi đồng thời trên toàn hệ thống (tới 300 HV cùng một workspace), từ lúc chọn "Xác nhận cược" tới khi câu 1 hiển thị p95 ≤ 1 giây; từ lúc chọn đáp án tới khi kết quả chấm hiển thị p95 ≤ 500 ms; "Câu tiếp" tới câu kế tiếp p95 ≤ 500 ms; "50:50" tới khi 2 đáp án bị ẩn p95 ≤ 500 ms; "Bỏ qua câu hỏi" tới khi câu hiển thị "Bỏ qua" p95 ≤ 500 ms; hộp "Trợ giúp" mở p95 ≤ 100 ms sau khi chọn "Trợ giúp".
- NFR-3: Performance: khi chơi trên S25 (chuyển bảng, trả lời, mở "Trợ giúp", HV và MC phản ứng), trường quay 3D đạt khung hình/giây trung bình ≥ 55 và phần trăm thứ 5 ≥ 45 trên điện thoại tầm trung, ≥ 30 và ≥ 25 trên điện thoại yếu, 60 và ≥ 55 trên máy tính; số khung hình dài hơn 100 ms là 0 (điện thoại yếu ≤ 1 mỗi phút); không tác vụ nào chặn luồng chính quá 200 ms (điện thoại yếu 300 ms, máy tính 100 ms) — thiết bị chuẩn và ngân sách theo V26-99 (`docs/perf/2026-12-04-giai-tri-performance-plan.md` §1), đo bằng `node .sdd/scripts/sdd.mjs run perf`; đáp án được chọn hiện trạng thái đã chọn p95 ≤ 100 ms sau khi chạm hoặc nhấn phím (sửa 2026-12-05, V26-99 — trước: trung vị ≥ 30, phần trăm thứ 5 ≥ 24 khung hình/giây trên thiết bị tham chiếu của 017).
- NFR-4: Reliability: thời gian còn lại hiển thị trên đồng hồ lệch ≤ 1 giây so với thời gian còn lại theo hệ thống (AC-8.2) ở mọi thời điểm, kể cả khi đồng hồ của thiết bị lệch tới 10 phút và sau khi mở lại S25 theo AC-11.4.
- NFR-5: Reliability: trong kiểm thử 50 yêu cầu đặt cược và mua món đồng thời của một HV, số dư không bao giờ âm và tổng xu bị trừ đúng bằng tổng cược của các lượt đã bắt đầu cộng tổng giá các món đã ghi sở hữu; trong 1.000 lượt có gửi lại yêu cầu, 0 lần trừ cược hai lần và 0 lần cộng tiền thắng hai lần; 100% lượt thắng được cộng tiền thắng trong ≤ 5 giây sau khi câu 20 được chấm, kể cả khi thiết bị đã mất kết nối.
- NFR-6: Security: 100% yêu cầu giả mạo trong bộ kiểm thử chống gian lận bị từ chối mà không thay đổi ví hay kết quả lượt (câu trả lời cho câu chưa đưa ra hoặc đã chấm, kết quả đúng / sai do thiết bị tự khai, câu trả lời đến quá 32 giây, "50:50" lần hai, "Bỏ qua câu hỏi" lần hai, cho câu đã chấm hoặc đến quá 32 giây, số xu cược nhỏ hơn 10, không nguyên, âm hoặc lớn hơn số dư, đặt cược khi đang có lượt, yêu cầu cộng tiền thắng từ thiết bị, mã lượt của HV khác hoặc workspace khác); 0 đáp án đúng xuất hiện trong dữ liệu gửi tới thiết bị trước khi câu được chấm, kiểm tra tự động trên 100 lượt.
- NFR-7: Accessibility: S25 (mọi bảng, hộp xác nhận và hộp "Trợ giúp") đạt WCAG 2.1 AA (tương phản chữ ≥ 4,5:1), 100% thao tác dùng được bằng bàn phím với tiêu điểm nhìn thấy được và tên đọc được bằng trình đọc màn hình; 100% chữ Hán và pinyin được đánh dấu là tiếng Trung; khi bảng hoặc câu thay đổi, tiêu điểm đặt vào tiêu đề bảng hoặc thanh câu hỏi, khi hộp "Trợ giúp" mở tiêu điểm đặt vào tiêu đề hộp và khi hộp đóng tiêu điểm về nút "Trợ giúp" (hoặc thanh câu hỏi khi câu đã kết thúc), khi màn hình lỗi 3D (AC-14.6) hiện tiêu điểm đặt vào tiêu đề "Không tải được hình 3D" trong 100% lần thử; mỗi mục trợ giúp có tên đọc được gồm tên, mô tả và trạng thái "Còn" / "Đã dùng".
- NFR-8: Usability: S25 dùng được ở chiều rộng 360–430 px cầm dọc và từ 1024 px bằng chuột và bàn phím, không có cuộn ngang ở 360–1920 px; phần trên chiếm 60% ± 2 điểm phần trăm chiều cao cửa sổ ở 360×640 – 430×932 và 1280×720 – 1920×1080; mọi nút có vùng chạm ≥ 44×44 px; chữ Hán cao ≥ 28 px trên thanh câu hỏi và ≥ 24 px trên nút đáp án, pinyin ≥ 18 px ở chiều rộng 360 px; 0 px chồng lấn giữa các nút đáp án; nút "Tiếp", "Đặt cược", "Câu tiếp", "Xem kết quả", "Trợ giúp" nhìn thấy được không cần cuộn ở 360×640; ở 1024–1920 px nội dung phần dưới (thanh câu hỏi, lưới đáp án) rộng ≥ 90% chiều rộng cửa sổ (AC-6.5).
- NFR-9: Privacy: 0 trường lượt chơi, số xu cược, câu trả lời hay kết quả AI là triệu phú của một HV được gửi tới thiết bị của HV khác hoặc của GV, kiểm chứng bằng kiểm thử tự động bao phủ 100% màn hình S09, S10, S12, S26, S27, S25, T01, T04, T11, T15, T23–T28 với ít nhất 2 HV có lượt chơi ở ít nhất 2 workspace; 100% lần GV mở S25 trong kiểm thử nhận A05.
- NFR-10: Observability: 100% lần đặt cược, từ chối đặt cược (kèm lý do), bắt đầu lượt, chấm câu (đúng / sai / hết giờ), dùng "50:50", dùng "Bỏ qua câu hỏi", từ chối trợ giúp (kèm lý do), kết thúc lượt (thắng / thua / thua vì ít hơn 18 câu đúng / dừng chơi / quá 60 phút không thao tác) và cộng tiền thắng được ghi nhật ký có cấu trúc gồm thời điểm, mã HV, mã workspace, mã lượt, loại thao tác, số xu (nếu có) và kết quả, không chứa họ tên, email hay nội dung đáp án, truy vết được trong ≥ 90 ngày.
- NFR-11: Reliability: trong 20 lần làm mất ngữ cảnh đồ họa của trường quay khi đang có lượt rồi trả lại sau ≤ 2 giây, 100% lần trường quay được vẽ lại với bảng, câu, đồng hồ (lệch ≤ 1 giây so với hệ thống) và phản ứng của nhân vật như trước và 0 lần hiện màn hình lỗi 3D (AC-14.10); trong 20 lần phần 3D lỗi tải ở lần đầu rồi tải được ở một lần thử lại, 0 lần hiện màn hình lỗi 3D (AC-14.11); 100% lần màn hình lỗi 3D hiện được ghi lại đúng một lần kèm lý do (AC-14.9) (thêm 2026-12-05, V26-99).

## 7. Key Entities

- **Lượt AI là triệu phú** — một lần chơi do hệ thống bắt đầu khi HV xác nhận cược: HV, workspace, cấp HSK, số xu cược
  (số nguyên ≥ 10), thời điểm đặt cược, thời điểm thao tác cuối được thực hiện của HV trong lượt (AC-11.8, AC-11.10), 20 câu, câu hiện tại, số câu
  đúng, số câu sai (0 – 3), câu đã dùng "50:50" (nếu có), câu đã dùng "Bỏ qua câu hỏi" (nếu có — V26-43), trạng thái
  (đang diễn ra / thắng / thua), cách kết thúc (hết 20 câu với ≥ 18 câu đúng / hết 20 câu với ít hơn 18 câu đúng / sai
  câu thứ 3 / "Dừng chơi" / quá 60 phút không thao tác),
  thời điểm kết thúc, số xu thắng (3 × cược hoặc 0), HV đã xem kết quả hay chưa. Mỗi HV có nhiều nhất một lượt đang diễn
  ra (AC-4.6). Không sửa, không xóa (trừ khi tài khoản bị xóa — AC-15.5).
- **Câu hỏi của lượt** — từ vựng (016), dạng câu (AC-5.2), 4 đáp án A – D và đáp án đúng (chỉ hệ thống biết trước khi
  chấm — AC-8.1), 2 đáp án bị ẩn khi dùng "50:50", thời điểm hệ thống đưa ra câu, đáp án HV chọn, thời điểm hệ thống
  nhận, kết quả (đúng / sai / hết giờ / bỏ qua).
- **Giao dịch xu (017)** — thêm hai loại: "Cược AI là triệu phú" (trừ {b} xu) và "Thắng AI là triệu phú" (cộng {3 × b}
  xu), mỗi giao dịch gắn với một lượt (AC-12.1). Mỗi giao dịch mang loại cố định (cược / thắng của trò chơi này), không
  mang tên trò chơi; tên hiển thị trong "Lịch sử xu" lấy theo tên hiện hành của trò chơi (AC-12.6). Ví xu, số dư và
  "Lịch sử xu" thuộc 017.
- **MC** — nhân vật chibi cố định, vẽ theo cách 011 vẽ nhân vật, ghép từ danh mục nhân vật của 011 (giả định §12):
  nhân vật gốc Nam, màu da "Sáng", Tóc ngắn rẽ ngôi màu Đen, Áo vest, Cà vạt, Quần dài, Giày da; không đội nón, không
  mặc bộ trang phục. Không thuộc HV nào; không có ví, không sở hữu món.
- **Thể lệ (8 bước, nguyên văn — AC-2.1):**

  | Bước | Tiêu đề | Nội dung |
  |------|---------|----------|
  | 1/8 | Chào mừng | Chào mừng bạn đến với AI là triệu phú! Bạn sẽ trả lời 20 câu hỏi về từ vựng tiếng Trung của cấp HSK bạn chọn. |
  | 2/8 | Đặt cược | Trước khi chơi, bạn đặt cược từ 10 xu đến toàn bộ số xu bạn có. Xu cược bị trừ ngay khi bạn xác nhận và không được hoàn lại. |
  | 3/8 | Câu hỏi | Mỗi câu có 4 đáp án A, B, C, D và chỉ có 1 đáp án đúng. Chọn một đáp án là chốt câu trả lời, không đổi được. |
  | 4/8 | Thời gian | Bạn có 30 giây cho mỗi câu. Hết giờ mà chưa chọn đáp án thì câu đó tính là sai. |
  | 5/8 | Khi nào thua | Bạn được sai tối đa 2 câu. Sai câu thứ 3 là thua ngay và mất toàn bộ xu đã cược. |
  | 6/8 | Khi nào thắng | Trả lời hết 20 câu với ít nhất 18 câu đúng là thắng: bạn nhận gấp 3 lần số xu cược. |
  | 7/8 | Trợ giúp | Bấm "Trợ giúp" để xem các trợ giúp. Mỗi lượt bạn được dùng 50:50 một lần (bỏ đi 2 đáp án sai) và Bỏ qua câu hỏi một lần (câu đó không tính đúng, không tính sai và không có câu thay thế, nên bạn vẫn cần ít nhất 18 câu đúng để thắng). Đồng hồ vẫn chạy. |
  | 8/8 | Rời trò chơi | Nếu bạn rời đi giữa chừng, đồng hồ của câu đang hỏi vẫn chạy. Quay lại trong vòng 60 phút kể từ thao tác cuối của bạn để chơi tiếp. Chọn "Dừng chơi" hoặc để quá 60 phút không thao tác là thua và mất xu cược. |

- **Lời thoại MC (nguyên văn — AC-6.3):**

  | Sự kiện | Lời thoại |
  |---------|-----------|
  | Bảng "Thể lệ", mỗi bước | Tiêu đề của bước (bảng Thể lệ) |
  | Mở bảng "Đặt cược" | Bạn muốn cược bao nhiêu xu? |
  | Câu 1 hiển thị | Xin chào! Chúng ta bắt đầu với câu hỏi số 1. |
  | Câu 2 – 20 hiển thị | Câu hỏi số {i}. Mời bạn chọn đáp án. |
  | Trả lời đúng | Chính xác! |
  | Trả lời sai | Rất tiếc! Đáp án đúng là {chữ cái}. |
  | Hết giờ | Hết giờ! Đáp án đúng là {chữ cái}. |
  | Dùng "50:50" | Tôi đã bỏ đi hai đáp án sai. Chúc bạn may mắn! |
  | Dùng "Bỏ qua câu hỏi" | Chúng ta bỏ qua câu này. Đáp án đúng là {chữ cái}. |
  | Thắng | Xin chúc mừng! Bạn đã thắng {3 × b} xu! |
  | Thua (sai câu thứ 3, hết 20 câu với ít hơn 18 câu đúng, "Dừng chơi", quá 60 phút không thao tác) | Rất tiếc, bạn dừng bước ở câu {i}. Hẹn gặp lại! |
  | Chơi tiếp (AC-11.4) | Chào mừng bạn quay lại! Chúng ta tiếp tục nhé. |

- **Trợ giúp (nguyên văn — AC-16.2):** mỗi loại dùng được một lần mỗi lượt; trạng thái "Còn" / "Đã dùng".

  | Thứ tự | Tên | Mô tả |
  |--------|-----|-------|
  | 1 | 50:50 | Bỏ đi 2 đáp án sai của câu đang hỏi. |
  | 2 | Bỏ qua câu hỏi | Bỏ qua câu đang hỏi: không tính đúng, không tính sai và không có câu thay thế. |

- **Lựa chọn âm thanh** — bật / tắt, lưu trên từng thiết bị, riêng cho S25 (AC-13.4).
- Tham chiếu (không thuộc module này): ví xu, giao dịch, "Lịch sử xu" và giới hạn ngày (017); bản đồ S26, màn hình
  đang tải và sảnh chờ S27 (019); nhiệm vụ hằng ngày và thông báo hoàn thành (023); nhân vật chibi, nhân
  vật mặc định và danh mục nhân vật (011); Mục từ vựng và trạng thái "Đã xuất bản" (016); tài khoản HV, khóa, xóa (001).

## 8. Edge Cases & Error Handling

- HV có đúng 10 xu: cược 10 được; thắng nhận 30. Có 9 xu: bảng "Đặt cược" tắt cược, gợi ý chơi trò chạy (AC-3.6). Thể lệ
  vẫn xem được.
- Nhập "1.000" khi có 1.250 xu: hợp lệ, cược 1.000. Nhập "12,5", "-5", "abc", "1 000": "Nhập số xu cược là số nguyên."
  (AC-3.3). Nhập 1.251: "Số xu cược không được lớn hơn số dư 1.250 xu." (AC-3.5). Cược toàn bộ số dư: được (AC-3.1).
- Cấp HSK có đúng 20 từ "Đã xuất bản": chơi được, mọi từ được hỏi đúng một lần; có 19: "Chưa đủ từ" (AC-3.2). Cấp đã
  chơi lần trước nay thiếu từ: cấp chọn được đầu tiên được chọn sẵn (AC-3.2).
- GV lưu trữ từ ngay trước khi HV xác nhận cược làm cấp còn 19 từ: không trừ xu, "Cấp HSK này không còn đủ từ vựng…"
  (AC-4.5). GV sửa từ giữa lượt: lượt dùng nội dung cũ (AC-5.6).
- Số dư giảm ở thiết bị khác (mua món ở S24) khi đang mở hộp xác nhận cược: yêu cầu bị từ chối nếu không đủ (AC-4.4).
- Bấm "Xác nhận cược" nhiều lần hoặc mạng chập chờn: trừ nhiều nhất một lần (AC-4.6); trả lời mất nhưng cược đã thành
  công: lần gửi lại mở đúng lượt đã bắt đầu, không trừ lần hai (AC-4.6, AC-11.4).
- Hai thẻ cùng mở một lượt: trả lời ở thẻ A; thẻ B (cũ) trả lời cùng câu → không đổi kết quả, thẻ B cập nhật trạng thái
  hiện tại (AC-8.4).
- Trả lời đúng vào giây 29,5 nhưng hệ thống nhận ở giây 31,8: vẫn được chấm (trong 32 giây — AC-8.2); nhận ở giây 32,1:
  hết giờ, sai. Mạng mất khi gửi đáp án và "Thử lại" sau 40 giây: hết giờ, sai (AC-8.3). Đồng hồ thiết bị bị chỉnh sai:
  không ảnh hưởng (NFR-4).
- Đồng hồ về 0 đúng lúc HV chạm đáp án: hệ thống quyết định theo thời điểm nhận (AC-8.2); màn hình hiển thị kết quả của
  hệ thống.
- Dùng "50:50" khi còn 2 giây: đồng hồ không được cộng thêm (AC-9.2). Dùng "50:50" ở câu 20: được. Không dùng: không
  ảnh hưởng gì.
- Sai câu 1, 2: "Sai 2/2", vẫn chơi; sai câu thứ 3 ở bất kỳ câu nào (kể cả câu 20): thua ngay (AC-10.1). Sai 2 câu và
  đúng 18: thắng ở câu 20 (AC-10.2).
- Đóng thẻ ở câu 9 khi đã "Sai 2/2", quay lại sau 1 phút: câu 9 hết giờ là câu sai thứ 3 → lượt đã thua; mở S25 hiển thị
  bảng "Kết quả" với "Lượt chơi này đã kết thúc khi bạn không ở trong trò chơi." (AC-11.3, AC-11.6). Rời đi ở câu 20 khi
  có 1 câu sai, câu 20 hết giờ: thắng, tiền thắng được cộng không cần mở lại (AC-10.2).
- Rời đi khi câu đã chấm (đang chờ "Câu tiếp"): không có đồng hồ câu nào chạy; mở lại S25 trong vòng 60 phút kể từ thao
  tác cuối thì chơi tiếp được và lần mở đó tính lại 60 phút (AC-11.8); không thao tác 60 phút liên tục: thua, mở S25 sau
  mốc đó chỉ thấy "Kết quả" (AC-11.5, AC-11.6). Ví dụ: cược lúc 20:00, trả lời câu 5 lúc 20:04, rời đi; mở lại lúc 20:50
  → chơi tiếp, mốc mới 21:50; không mở lại → thua lúc 21:04.
- Lượt dài do HV đọc chậm hay nghỉ giữa các câu (ví dụ 75 phút từ lúc cược tới câu 20) nhưng không lần nghỉ nào đủ 60
  phút: không thua vì thời gian (AC-11.8).
- Rời đi khi câu đang hỏi: đồng hồ của câu vẫn chạy và câu hết giờ sau tối đa 30 giây (AC-11.3); rời đi để tra đáp án
  không có lợi. Mở hộp "Dừng chơi" rồi để đó: không phải thao tác trong lượt, đồng hồ vẫn chạy (AC-11.1).
- Mở S25 bằng đường dẫn khi chưa đăng nhập giữa lượt: đăng nhập rồi về đúng lượt (AC-1.4, AC-11.4); thời gian đăng nhập
  vẫn tính vào đồng hồ của câu.
- HV bị khóa giữa lượt: không đăng nhập được (001); lượt kết thúc là thua 60 phút sau thao tác cuối của HV (AC-15.4,
  AC-11.5). HV bị xóa: dữ
  liệu lượt bị xóa trong 24 giờ (AC-15.5).
- Âm thanh bật nhưng trình duyệt chặn tự phát âm thanh: âm thanh bắt đầu ở lần chạm / nhấn phím kế tiếp; câu "Nghe → Chữ
  Hán" không tải được âm thanh trong 2 giây: đổi sang "Nghĩa → Chữ Hán" (AC-5.5).
- Nghĩa rất dài: thanh câu hỏi hiển thị tối đa 2 dòng rồi "…"; đầy đủ trong dòng từ sau khi chấm và ở "Ôn lại từ trong
  lượt" (AC-7.2, AC-10.5).
- (V26-99) Ngữ cảnh đồ họa bị mất giữa lượt (điện thoại chuyển ứng dụng, thiếu bộ nhớ đồ họa): hệ thống chờ tới 3 giây —
  trong lúc đó trường quay có thể trống nhưng bảng phía dưới vẫn dùng được, đồng hồ vẫn chạy; ngữ cảnh trở lại thì trường
  quay vẽ lại như trước, lượt, câu, đáp án đã chọn, trợ giúp và đồng hồ không đổi, không thông báo (AC-14.10).
- (V26-99) Phần 3D không tải được (mạng yếu): tự thử lại sau 0,5 giây và 1,5 giây, rồi tải lại trang một lần trong phiên
  của thẻ; sau một bản phát hành mới phần 3D cũ không còn — lần tải lại đó lấy bản mới và mở lại lượt đang diễn ra (AC-14.11,
  AC-11.4); chỉ khi vẫn lỗi sau lần tải lại mới hiện màn hình lỗi 3D, ghi lý do "chunk" (AC-14.6, AC-14.9).
- (V26-96, sửa V26-99) Thiết bị mất 3D giữa lượt mà không phục hồi được (ngữ cảnh đồ họa không trở lại trong 3 giây —
  lý do "contextLost" —, trường quay lỗi khi vẽ — lý do "init"): S25 chuyển sang màn hình lỗi 3D "Không tải được hình 3D" +
  "Về trang chủ", không bản 2D, không nút thử lại (AC-14.6, AC-14.9); lượt vẫn diễn ra như khi HV rời S25, đồng hồ câu
  đang hỏi vẫn chạy (AC-14.8, AC-11.3); mở lại S25 trên thiết bị chạy được 3D trong vòng 60 phút kể từ thao tác cuối thì chơi
  tiếp (AC-11.4). Thiết bị không có WebGL mở S25 khi đang có lượt: chỉ thấy màn hình lỗi, lượt không được mở, mốc 60 phút
  không được tính lại (AC-14.8), lý do "noWebGL" (AC-14.9).
- (sửa V26-99) Thiết bị chậm (thời gian trung bình giữa các khung hình > 25 ms liên tục 3 giây, không tính 2 giây đầu, lúc
  thẻ bị ẩn và các khoảng > 250 ms): trường quay vẫn chuyển động; hệ thống hạ độ phân giải vẽ rồi tần số vẽ chuyển động
  trang trí (≥ 20 khung hình/giây) và nâng lại sau 10 giây mượt; không đứng yên, không thông báo, không màn hình lỗi
  (AC-14.5). Giảm chuyển động: trường quay 3D đứng yên ngay — trường hợp duy nhất trường quay đứng yên (AC-14.4).
- (V26-97, QA TC-071 / TC-121) Câu trả lời hoặc trợ giúp đến cho câu đã hết giờ không phải thao tác giữ lượt (AC-11.10). Ví
  dụ: cược lúc t0, không trả lời câu 1 (hết giờ lúc t0 + 30 giây), gửi đáp án hay "Bỏ qua câu hỏi" cho câu 1 lúc t0 + 4
  phút → câu 1 vẫn là hết giờ, "Bỏ qua câu hỏi" vẫn "Còn", mốc vẫn là t0 → lượt thua lúc t0 + 60 phút. Muốn giữ lượt, HV
  phải "Câu tiếp" (câu đã chấm), trả lời câu mới trong 30 giây, dùng trợ giúp cho câu đang hỏi, hoặc mở lại S25.
- (V26-96) Thẻ B xác nhận cược khi thẻ A đang có lượt: thẻ B mở lượt đó với thông báo "Bạn đang có một lượt chơi chưa kết
  thúc." trên bảng câu hỏi, mất đi khi chọn "Câu tiếp" (AC-11.7, AC-11.9); bảng câu hỏi luôn có "Số dư: {n} xu" (AC-12.7).
- Thao tác quay lại của trình duyệt / điện thoại trong lượt: rời S25 về màn hình trước; lượt vẫn diễn ra (AC-11.3), công trình
  "AI là triệu phú" trên S26 hiển thị "Đang chơi dở" (AC-1.6).
- (V26-95) Đường dẫn cũ tới S22 hoặc "Thoát" / "Về Trò chơi": mở S26, không còn trang S22 (AC-1.7, AC-3.6, AC-10.6).
  Mở S25 bằng đường dẫn trực tiếp (không qua S26 / S27): vẫn được, theo AC-1.2 hoặc AC-11.4.
- (V26-95) Nhiệm vụ "Chơi 1 lượt AI là triệu phú" (023): lượt thua cũng được báo; lượt bỏ dở được báo khi hệ thống kết
  toán nó là thua (sau 60 phút không thao tác — có thể chỉ được ghi nhận khi HV hay hệ thống mở lại lượt đó), tính cho
  ngày hệ thống kết toán (AC-18.1; 023 quyết định ngày tính).
- Thắng với số xu rất lớn (ví dụ cược 1.000.000): hiển thị đủ chữ số với dấu chấm (AC-12.4), không cuộn ngang (NFR-8).
- GV mở S25 bằng đường dẫn: A05 (AC-1.5). HV mở đường dẫn tới lượt của người khác: A05 (AC-15.3).
- Trợ giúp (V26-43): mở hộp "Trợ giúp" rồi để đó — đồng hồ vẫn chạy; về 0 thì hộp đóng và câu hết giờ (AC-16.3, AC-16.5).
  Mở hộp khi câu đã chấm: mọi mục không chọn được (AC-16.4). Mở / đóng hộp không phải thao tác trong lượt của AC-11.8;
  dùng một trợ giúp thì là.
- Dùng "50:50" rồi "Bỏ qua câu hỏi" ở cùng một câu: được, cả hai thành "Đã dùng" (AC-17.1). Bỏ qua ở câu 1 hay câu 20:
  được; bỏ qua câu 20 kết thúc lượt và hệ thống xác định thắng / thua ngay (AC-10.2, AC-10.7).
- Đã bỏ qua 1 câu: thắng cần ≥ 18 câu đúng trong 19 câu được chấm, tức sai nhiều nhất 1 câu. Bỏ qua 1 câu và sai 2 câu
  (17 đúng): chưa thua giữa chừng ("Sai 2/2"), chơi tiếp tới câu 20 rồi thua vì ít hơn 18 câu đúng, mất cược (AC-10.7);
  câu sai thứ 3 vẫn thua ngay (AC-10.1). Bỏ qua và 0 câu sai: thắng với "Đúng 19/20 câu".
- Yêu cầu "Bỏ qua câu hỏi" đến hệ thống ở giây 31,5: được bỏ qua; ở giây 32,5: câu hết giờ, sai, "Bỏ qua câu hỏi" vẫn
  "Còn" (AC-17.4). Thẻ A trả lời, thẻ B (cũ) bỏ qua cùng câu gần như cùng lúc: yêu cầu hệ thống nhận trước quyết định, yêu
  cầu sau không đổi gì và thẻ đó cập nhật trạng thái hiện tại (AC-8.4, AC-17.3, AC-17.5).
- Đáp án đã chọn chưa gửi được (AC-8.3) rồi HV bỏ qua: yêu cầu nào hệ thống nhận trước quyết định câu đó (AC-8.4, AC-17.3).

## 9. Out of Scope

- Các trợ giúp khác của chương trình truyền hình có trong ảnh tham khảo: **hỏi ý kiến khán giả**, **gọi điện thoại cho
  người thân**; bảng tiền **"Tiền: … / Lấy"** để dừng và mang về xu (walk-away) — không có (quyết định 3 của người dùng).
- Thang tiền thưởng theo câu, mốc an toàn, câu khó dần theo thứ tự (không bắt buộc), thưởng khác 3 lần cược.
- Chơi không cược / chế độ luyện tập miễn phí; cược 0 xu; tặng xu khởi đầu.
- GV cấu hình luật, số câu, thời gian, mức cược tối thiểu hay tỷ lệ thưởng; GV xem lượt, cược hay thống kê của HV.
- Bảng xếp hạng AI là triệu phú, thi đấu với HV khác, nhiều người chơi, chia sẻ kết quả.
- Câu hỏi ngoài từ vựng của Kho tự học (ngữ pháp, câu, đọc hiểu, viết chữ); dùng nội dung bài học của lớp (004/005);
  ảnh hưởng tới SRS, từ khó hay bộ từ của 012.
- Giọng đọc của MC (lời thoại chỉ là chữ), MC do AI điều khiển, HV tùy chỉnh MC.
- Tạm dừng đồng hồ, đổi đáp án sau khi chọn, hủy cược, hoàn xu cược (kể cả khi mất mạng), chơi ngoại tuyến.
- Nút giỏ hàng "Cửa hàng" và thanh đầu trang HV trên S25 (S25 toàn cửa sổ).
- Sao chép logo, chữ tên chương trình hay âm nhạc của chương trình truyền hình trong ảnh tham khảo. **Màu sắc thì được
  dùng** (V26-36, V26-41 — thay V26-40): cả trường quay (60% trên) lẫn bảng câu hỏi (40% dưới) theo tông xanh navy /
  xanh dương của bộ ảnh tham khảo; bảng màu cụ thể thuộc `docs/design/DESIGN.md` S25, không phải hành vi của spec.
- (V26-96) Bản 2D hay hình tĩnh thay cho trường quay khi 3D không chạy được; chơi S25 trên thiết bị không có WebGL; nút
  "Thử lại" trên màn hình lỗi 3D (HV mở lại S25 sau; việc tự thử lại của AC-14.11 không có nút).
- (V26-99) Tùy chọn chất lượng hình do HV tự chọn; thông báo cho HV khi chất lượng hình được hạ hay nâng; dừng chuyển động
  vì thiết bị chậm (chỉ giảm chuyển động của thiết bị mới làm trường quay đứng yên).
- Trợ giúp khác ngoài "50:50" và "Bỏ qua câu hỏi"; dùng một trợ giúp quá một lần mỗi lượt; thay câu đã bỏ qua bằng câu
  khác hay kéo dài lượt quá 20 câu; tạm dừng đồng hồ khi hộp "Trợ giúp" đang mở; phím tắt riêng cho trợ giúp.
- Giới hạn xu thắng, xu cược hay số lượt mỗi ngày và mọi biện pháp hạn chế lạm phát xu (Q-2: chấp nhận "không giới hạn",
  theo dõi 8 tuần theo §2, xem lại luật khi vượt ngưỡng).
- Chọn tên chính thức của trò chơi (việc của người duyệt / pháp lý trước khi lên production — §10); spec chỉ yêu cầu đổi
  tên được mà không sai lịch sử xu (AC-12.6).

## 10. Assumptions & Dependencies

Quyết định của stakeholder được dùng: D1 (workspace riêng của mỗi GV), V14-1 / V15 (Tự học chỉ cho HV, không cần lớp,
riêng tư, không vào xếp hạng hay dashboard), V26-19 / V26-33 (nhân vật chibi của 011), V26-25 / V26-28 / V26-33 (ví xu,
"Lịch sử xu" của 017), **V26-34** (2026-11-04: module 018, bốn quyết định của người dùng và năm câu trả lời làm rõ
— §12), V26-35 – V26-39 (trường quay — chỉ trình bày, không đổi AC), **V26-36 / V26-41** (màu xanh navy / xanh dương của
bộ ảnh tham khảo cho cả trường quay và bảng câu hỏi; V26-40 bị thay thế), **V26-43** (2026-11-04: nút "Trợ giúp" + hộp
"Trợ giúp", trợ giúp mới "Bỏ qua câu hỏi", bảng câu hỏi trải hết chiều rộng từ 1024 px — REQ-16, REQ-17, AC-6.5, §12
Session 2026-11-04 (V26-43)), **V26-44** (019: bản đồ S26 và sảnh chờ S27 thay S22 làm lối vào), **V26-53 / V26-56 /
V26-66** (021, 023, 024 dùng cùng ví xu), **V26-89** (023: lượt đã kết toán tính cho ô "Trò chơi"), **V26-95** (2026-12-03:
đồng bộ spec với code — §12 Session 2026-12-03 (V26-95)), **V26-96** (2026-12-04: bỏ bản 2D của các màn Giải trí, màn
hình lỗi 3D chung "Không tải được hình 3D" + "Về trang chủ" — AC-14.3 bỏ, AC-14.6 – AC-14.8), **V26-97** (2026-12-04:
quyết định các mâu thuẫn QA của 019 – 024; không câu nào về 018 — AC-11.8 / AC-11.10 làm rõ theo code, §12 Session
2026-12-04 (V26-96, V26-97)), **V26-99** (2026-12-04 / 12-05: hiệu năng khu Giải trí — hạ chất lượng thay "đứng yên",
3D tự phục hồi, màn hình lỗi 3D chỉ khi phục hồi thất bại và được ghi lại, ngân sách hiệu năng; kế hoạch
`docs/perf/2026-12-04-giai-tri-performance-plan.md`, ADR-0014 — AC-14.5, AC-14.6 viết lại, AC-14.9 – AC-14.11, NFR-1, NFR-3,
NFR-11, §12 Session 2026-12-05 (V26-99)).

Quyết định của người dùng khi làm rõ (§12 Session 2026-11-04 (clarify)): tên "AI là triệu phú" là tên tạm; chấp nhận cược
không giới hạn và theo dõi kinh tế xu 8 tuần (§2); lượt bỏ dở thua sau 60 phút liên tục không thao tác (AC-11.5,
AC-11.8); đi hết thể lệ mỗi lần mở S25 khi không có lượt (AC-1.2, AC-2.4); HV tự chọn cấp HSK có ≥ 20 từ (AC-3.2).

Giả định (ghi ở §12 Session 2026-11-04): cược tối thiểu 10 xu; ba dạng câu theo 017 nhưng 4 đáp án; một chạm là chốt
đáp án; nút "Câu tiếp"; dung sai 2 giây; 8 bước thể lệ và lời thoại MC; MC ghép từ danh mục 011; âm thanh mặc định tắt;
một màn hình S25.

**Điều kiện phát hành (Q-1, quyết định của người dùng 2026-11-04):** "AI là triệu phú" là tên tạm cho xây dựng và QA.
Tên chính thức của trò chơi phải được người duyệt chốt (kèm ý kiến pháp lý về nhãn hiệu "Ai là triệu phú" / "Who Wants
to Be a Millionaire?") **trước khi 018 lên production**; khi đổi tên, mọi chuỗi giao diện chứa tên (công trình S26 và sảnh chờ
S27 — AC-1.1, AC-1.6; S25; thể lệ và lời thoại MC §7; các thông báo của REQ-3, REQ-4; "Lịch sử xu" AC-12.1) đổi theo qua một thay đổi spec
được duyệt lại, và các dòng "Lịch sử xu" đã có hiển thị tên mới (AC-12.6).

Phụ thuộc module:

- **017** — ví xu (số dư nguyên không âm, cùng cách chống trừ hai lần của việc mua), giao dịch, "Lịch sử xu". 018 thêm
  hai loại giao dịch (AC-12.1).
- **019** — bản đồ S26 "Giải trí" và sảnh chờ S27 là lối vào (V26-44): công trình "AI là triệu phú", nhãn "Đang chơi
  dở" (019 AC-4.4), màn hình đang tải, sảnh chờ chỉ có "Âm thanh" (019 REQ-10); mọi lối mở S22 mở S26 (019 AC-3.2).
  Màn hình lỗi 3D của AC-14.6 (V26-96) dùng cùng câu chữ với các màn Giải trí khác (S23, S24, S26, S27, S31, S32 — 017,
  019 – 024); việc sảnh chờ S27 hiển thị gì khi 3D không chạy được thuộc 019. Từ V26-99 mọi màn Giải trí dùng cùng cách
  phục hồi (chờ ngữ cảnh đồ họa 3 giây, thử lại phần 3D 0,5 / 1,5 giây, tải lại trang một lần) và cùng việc ghi lại lý do
  (AC-14.9 – AC-14.11); dòng "Đang tải lại hình…" khi chờ ngữ cảnh đồ họa chỉ có ở bản đồ S26 (019), không có ở S25.
- **021, 023, 024** — dùng cùng ví xu (AC-12.3). **023** nhận báo cáo lượt đã kết toán và câu được chấm đúng (REQ-18).
- **011** — nhân vật chibi của HV (đã lưu hoặc mặc định) vẽ trên S25 đúng như 011 vẽ; danh mục nhân vật dùng cho MC (§7).
  Không cần đổi spec 011.
- **016** — Mục từ vựng "Đã xuất bản" theo cấp (Chữ Hán, Pinyin, Nghĩa tiếng Việt, Âm thanh phát âm) của Kho tự học;
  018 là module đọc nội dung kho thứ ba (sau 012, 017), cùng quy tắc: chỉ "Đã xuất bản", thay đổi áp dụng cho lượt sau.
- **001** — tài khoản HV (kích hoạt, khóa, xóa), định tuyến theo vai trò, A01, A05. **Không cần đổi spec 001** (cùng cách
  của 017, V26-29): 018 tự sở hữu định tuyến (AC-1.4, AC-1.5) và việc dọn dữ liệu khi HV bị xóa (AC-15.5); kế hoạch phải
  nối việc dọn dữ liệu này vào luồng xóa HV của 001.
- **008, 009, 003 – 006** — không phụ thuộc; dữ liệu AI là triệu phú không vào điểm, tiến độ hay dashboard.
- **Thứ tự phát hành:** sau 017 (ví xu), 019 (lối vào S26 / S27) và 011. Như 017 (V26-31), có thể xây dựng và QA với bộ từ vựng thay thế
  của môi trường dev / test khi 016 chưa xây dựng; 018 chỉ lên production khi 016 đã có từ vựng thật **và** tên chính
  thức của trò chơi đã được chốt (điều kiện phát hành Q-1 ở trên).
- **Cần ở nơi khác (ghi 2026-11-04; phần của 017 đã sửa ở 017 V26-95 — AC-7.8, AC-8.4, AC-17.5, §7):**
  - **017** AC-2.1: danh sách nút của S22 thêm "AI là triệu phú" (018 AC-1.1, AC-1.6); AC-7.8 ("chỉ cộng xu qua lượt
    chơi … trừ xu chỉ qua việc mua") phải cho phép cược và tiền thắng của 018; AC-8.4: loại giao dịch thêm "Cược AI là
    triệu phú", "Thắng AI là triệu phú", tên hiển thị trong "Lịch sử xu" theo loại giao dịch và tên hiện hành của trò
    chơi (018 AC-12.6); AC-17.5: thêm S25 vào các màn hình toàn cửa sổ không có nút giỏ hàng; §7 "Giao
    dịch xu": hai loại mới; NFR-4 / NFR-5 (đồng thời, chống giả mạo) tính cả cược và tiền thắng.
  - **`specs/modules.json`**: đăng ký 018 với màn hình S25 (đã làm cùng spec này).
  - **Prototype** `specs/screen-flow-design.html` chưa có S25 và các chuỗi giao diện của 018 — khi lệch, spec này là chuẩn.
- **Tác động của 019 "Giải trí" (V26-44, 2026-11-04) — đã sửa ở V26-95 (AC-1.1, AC-1.2, AC-1.6, AC-1.7, AC-3.6, AC-10.6):** bản đồ làng S26 thay S22 làm lối vào các trò chơi; mọi lối mở
  S22 (kể cả "Thoát" của AC-1.7, "Về Trò chơi" của AC-3.6 và AC-10.6) mở S26 (019); vào 018 bằng: S26 → mục "AI là
  triệu phú" → sảnh chờ S27 → "Vào chơi" → S25 theo AC-1.2 (thể lệ, đặt cược và chọn cấp HSK vẫn ở S25). AC-1.1 và
  AC-1.6 (nút và nhãn "Đang chơi dở" trên S22) được thay bằng mục trên bản đồ và nhãn của 019; câu chữ của AC-1.1,
  AC-1.2, AC-1.6, AC-1.7, AC-3.6, AC-10.6 sửa theo ở lần đổi spec 018 kế tiếp — không sửa trong lần đổi V26-43 này vì 018
  đang được xây dựng; khi lệch, 019 là chuẩn cho lối vào.
- Mã màn hình S25 là mã S kế tiếp còn trống (S21 đã dùng rồi bỏ ở V26-20 / V26-23, không dùng lại; S22 – S24 thuộc 017).
- Trường quay 3D khó quan sát bằng công cụ kiểm thử: kế hoạch (plan) phải nêu cách QA đọc được trạng thái lượt (câu, đáp
  án, đồng hồ, lời thoại MC dưới dạng chữ — AC-14.2) và cách điều khiển thời gian của hệ thống khi kiểm thử hết giờ và
  60 phút không thao tác (AC-11.5, AC-11.8); từ V26-99 cả trạng thái trường quay (3D / đứng yên chỉ khi giảm chuyển động)
  và bậc chất lượng hình hiện tại (0 = tốt nhất — AC-14.5).

## 11. Open Questions

Không còn câu hỏi mở (2026-12-05, V26-99: kế hoạch hiệu năng được chủ sản phẩm duyệt bằng «Ok bắt đầu làm đi», các câu
hỏi §8 của kế hoạch không được trả lời từng câu — khuyến nghị của kế hoạch được áp dụng như giả định ở §12 Session
2026-12-05 (V26-99); chỗ chưa đạt ngân sách ghi ở đó là khoảng cách đã biết, không phải câu hỏi).
Trước đó: không còn câu hỏi mở (2026-12-04, V26-96 / V26-97: quyết định của chủ sản phẩm và hành vi của code; giả định ở §12 Session
2026-12-04 (V26-96, V26-97)).
Trước đó: không còn câu hỏi mở (2026-12-03, V26-95: chỉ đồng bộ câu chữ theo code; giả định ở §12 Session 2026-12-03 (V26-95)).
Trước đó: không còn câu hỏi mở (2026-11-04, cả sau thay đổi V26-43). Các câu đã đóng qua `/sdd-clarify 018` (chi tiết ở §12 Session 2026-11-04 (clarify)):

- Q-1 (§1, tên / nhãn hiệu) — đã đóng: "AI là triệu phú" là tên tạm cho xây dựng và QA; tên chính thức chốt trước khi lên
  production (điều kiện phát hành ở §10); đổi tên không làm sai "Lịch sử xu" (AC-12.6).
- Q-2 (AC-12.2, §2, lạm phát xu) — đã đóng: chấp nhận cược không giới hạn; theo dõi chỉ số "Theo dõi kinh tế xu" ở §2
  hằng tuần trong 8 tuần, xem lại khi trung vị > 2.100 xu / HV / tuần; MVP không có biện pháp hạn chế (§9).

## 12. Clarifications Log

### Session 2026-11-04

Yêu cầu của stakeholder (canh, 2026-11-04, nguyên văn): "làm thêm game 'AI là triệu phú'. UI 3D. layout màn hình chia
ra 2 phần trên và dưới, phần trên chiếm diện tích 6/10, phần dưới chiếm diện tích 4/10. layout màn hình phía trên sẽ là
nhân vật chibi người chơi và nhân vật chibi MC đang ngồi với nhau. layout màn hình phía dưới sẽ là phần show bộ câu
hỏi. mà UI làm theo concept của ảnh [ảnh chụp] — chỉ follow concept và layout, còn prototype vẫn theo của web trước giờ.
về luật chơi thì sẽ có 20 câu hỏi. trước khi start game sẽ nói về thể lệ luật chơi cho người chơi chi tiết từng step và
người chơi sẽ bấm next từng cái cho đến khi clear hết tất cả. và sẽ có confirm đặt cược xu. nếu trả lời đúng hết 18/20
câu thì sẽ thắng và được x3 số xu cược. chỉ cần trả lời sai 2 câu thì thua => mất hết xu đã cược". Ảnh tham khảo: trường
quay, MC ngồi sau bàn có màn hình, bong bóng lời thoại, logo tròn có số đếm ngược, nút về trang chủ và âm thanh, ba nút
trợ giúp (khán giả, gọi điện, 50:50), bảng tiền "Tiền / Lấy", thanh câu hỏi lục giác và lưới 2 × 2 đáp án lục giác. Quyết
định V26-34 trong `docs/steering/decisions.md`.

Quyết định của người dùng (canh, 2026-11-04, qua orchestrator):

- Q: Thắng / thua thế nào (yêu cầu gốc vừa "đúng 18/20" vừa "sai 2 câu thì thua")? → A: Được sai tối đa 2 câu; lượt kết thúc ngay là **thua** ở câu sai thứ 3 và mất toàn bộ xu cược; trả lời hết 20 câu với ≥ 18 câu đúng là **thắng** và nhận 3 × cược (hoàn cược + lãi 2 × cược) (AC-10.1, AC-10.2) (source: stakeholder — quyết định 1)
- Q: Có giới hạn cược, số lượt, và tiền thắng có tính vào giới hạn 300 xu / ngày của 017 không? → A: Không giới hạn mức cược (từ mức tối thiểu tới toàn bộ số dư), không giới hạn số lượt mỗi ngày; tiền thắng không tính vào giới hạn 300 xu / ngày (giới hạn đó chỉ cho trò chạy và Chế độ đơn giản của 017 [2026-12-04, V26-96: "Chế độ đơn giản" của 017 bị bỏ; giới hạn chỉ còn cho trò chạy]) (AC-3.5, AC-12.2) (source: stakeholder — quyết định 2; hệ quả kinh tế được người dùng chấp nhận ở Session 2026-11-04 (clarify), Q-2)
- Q: Giữ gì từ ảnh tham khảo? → A: Giữ đồng hồ 30 giây mỗi câu (hết giờ = sai), trợ giúp "50:50" một lần mỗi lượt (bỏ 2 đáp án sai), nút âm thanh (nhạc nền + hiệu ứng, bật / tắt, nhớ trên thiết bị). Không giữ: hỏi ý kiến khán giả, gọi điện thoại cho người thân, bảng tiền "Lấy" (§9) (source: stakeholder — quyết định 3)
- Q: Module mới hay sửa 017? → A: Module mới 018, phụ thuộc 017 (ví xu, giao dịch, "Lịch sử xu", S22), 011 (nhân vật của HV, vẽ chibi, MC cố định), 016 (từ vựng Kho tự học) (§10) (source: stakeholder — quyết định 4)
- Q: Bố cục và luồng? → A: Màn hình toàn cửa sổ như S23; 60% trên là trường quay 3D với nhân vật của HV và MC ngồi cùng nhau, MC nói qua bong bóng; 40% dưới là bảng câu hỏi (thanh câu hỏi, 4 đáp án 2 × 2, "Câu {i}/20", "Sai {w}/2", đồng hồ, "50:50", âm thanh, dừng chơi). Vào từ S22 → thể lệ từng bước (mỗi bước một luật, "Tiếp", phải đi hết) → đặt cược + hộp xác nhận (số xu, thắng × 3, sai câu thứ 3 mất cược; trừ xu khi xác nhận) → 20 câu → kết quả (thắng / thua, xu thay đổi, số dư mới, "Chơi lại", về S22). Giao diện theo khái niệm và bố cục của ảnh, màu và kiểu theo hệ thiết kế hiện có (REQ-1 – REQ-7, REQ-10) (source: stakeholder)

Giả định (người duyệt có thể sửa khi duyệt):

- Q: Mức cược tối thiểu? → A: 10 xu (AC-3.4); số dư dưới 10 xu → không cược được, gợi ý chơi trò chạy (AC-3.6) (source: assumption — bằng giá tối thiểu GV đặt được ở T28 của 017; đủ nhỏ để HV mới chơi được sau một lượt chạy)
- Q: Câu hỏi lấy từ đâu, dạng nào? → A: Từ vựng "Đã xuất bản" của một cấp HSK HV chọn trong Kho tự học (016); ba dạng của 017 ("Nghĩa → Chữ Hán", "Chữ Hán → Pinyin", "Nghe → Chữ Hán") nhưng 4 đáp án A – D; 20 từ khác nhau mỗi lượt; cấp cần ≥ 20 từ (đủ cho 20 câu và 3 đáp án nhiễu); không bắt buộc khó dần (REQ-5, AC-3.2) (source: user canh via /sdd-clarify, 2026-11-04 — giả định ban đầu được người dùng xác nhận "Tự chọn cấp", xem Session 2026-11-04 (clarify))
- Q: Chọn đáp án có cần bước "chốt" như truyền hình không? → A: Không — một chạm / một phím là chốt, không đổi được (AC-7.2), và thể lệ bước 3 nói rõ (source: assumption — đơn giản, hợp đồng hồ 30 giây trên điện thoại; bước "Câu tiếp" cho HV thời gian đọc đáp án đúng)
- Q: Chuyển câu thế nào? → A: Sau khi chấm, HV chọn "Câu tiếp"; đồng hồ 30 giây của câu sau chỉ bắt đầu lúc đó (AC-7.5); không có giới hạn tối thiểu thời gian trả lời như 017 AC-7.9 vì đáp án không được gửi trước và trò chơi có cược (source: assumption — nhịp do HV quyết định giữa các câu, chống gian lận bằng chấm ở hệ thống (AC-8.1))
- Q: Chống gian lận? → A: Như 017 AC-12.8: đáp án đúng không được gửi tới thiết bị trước khi chấm; hệ thống chấm; đồng hồ do hệ thống tính với dung sai 2 giây cho độ trễ mạng (32 giây); câu trả lời trùng / sai câu bị bỏ qua (REQ-8, NFR-6) (source: assumption — Hiến chương V; cược là xu thật của HV)
- Q: Rời đi / mất mạng giữa lượt sau khi cược? → A: Lượt vẫn diễn ra, đồng hồ của câu đang hỏi vẫn chạy (hết giờ = sai), không có câu mới cho tới "Câu tiếp"; mở lại S25 trên bất kỳ thiết bị nào trong vòng 60 phút kể từ thao tác cuối của HV trong lượt thì chơi tiếp đúng chỗ; 60 phút liên tục không thao tác là thua, không hoàn xu; kết quả của lượt kết thúc khi vắng mặt được hiển thị một lần ở lần mở sau; "Dừng chơi" có xác nhận = thua (REQ-11) (source: assumption — không ai mất cược vì lỡ đóng thẻ, nhưng không thể rời đi để tra cứu mà không mất giờ; 60 phút ≫ 20 × 30 giây) — mốc 60 phút: **quyết định của người dùng** ở Session 2026-11-04 (clarify) thay giả định ban đầu "60 phút kể từ lúc đặt cược" (AC-11.5, AC-11.8)
- Q: Hai thẻ / hai thiết bị? → A: Mỗi HV nhiều nhất một lượt đang diễn ra; cược ở nơi thứ hai bị từ chối và mở lượt đang diễn ra (AC-4.6, AC-11.7) (source: assumption — tránh cược song song và trừ xu ngoài ý muốn)
- Q: Ví xu và lịch sử? → A: Dùng chung ví của 017, trừ cược trong cùng một thao tác với việc bắt đầu lượt, cùng cách chống trừ hai lần như việc mua của 017 (AC-4.3, AC-4.6, AC-12.3); hai loại giao dịch mới "Cược AI là triệu phú" (−) và "Thắng AI là triệu phú" (+); lượt thua không có giao dịch riêng; 017 AC-8.4 / AC-7.8 cần sửa (§10) (source: assumption — HV hiểu số dư từ "Lịch sử xu" như mọi giao dịch khác)
- Q: Riêng tư? → A: Như 017 REQ-13: GV không thấy, không vào 008 / 009, GV mở S25 → A05, yêu cầu tới lượt người khác → A05; xóa HV → xóa lượt trong 24 giờ (REQ-15) (source: assumption — quy tắc Tự học V15)
- Q: Bàn phím, trình đọc màn hình, không có 3D, giảm chuyển động, thiết bị chậm? → A: Như 017 REQ-21: phím 1 – 4 / A – D, Enter; trường quay là trang trí, lời thoại MC đọc được; không có 3D → bản 2D chơi đầy đủ [thay thế 2026-12-04, V26-96: không có bản 2D — màn hình lỗi 3D "Không tải được hình 3D" + "Về trang chủ", AC-14.3 bỏ, AC-14.6 – AC-14.8]; giảm chuyển động → không chuyển động liên tục; dưới 20 khung hình/giây trong 5 giây → trường quay đứng yên (REQ-14) (source: assumption — không loại HV nào; 3D chỉ là trang trí)
- Q: MC là ai? → A: Nhân vật chibi cố định ghép từ danh mục 011: Nam, màu da "Sáng", Tóc ngắn rẽ ngôi màu Đen, Áo vest, Cà vạt, Quần dài, Giày da; không phải HV, không ai sửa được (AC-6.2, §7) (source: assumption — Áo vest + Cà vạt hợp hình ảnh người dẫn chương trình; dùng lại món đã có của 011 / 017)
- Q: Lời thoại MC? → A: 11 câu cố định theo sự kiện (§7), chỉ là chữ, không đọc thành tiếng (source: assumption — đủ để "MC nói" như ảnh tham khảo mà vẫn kiểm thử được bằng chữ; giọng đọc ngoài phạm vi)
- Q: Âm thanh mặc định bật hay tắt? → A: Tắt cho tới khi HV bật trên thiết bị đó; nhớ trên thiết bị; riêng cho S25; khi tắt không có câu "Nghe → Chữ Hán" (AC-13.1, AC-5.4) (source: assumption — trình duyệt chặn tự phát âm thanh; HV hay chơi nơi công cộng)
- Q: Thể lệ phải đi lại mỗi lượt? → A: Mỗi lần mở S25 từ S22 (hoặc đường dẫn) khi không có lượt đang diễn ra: đi hết 8 bước, không bỏ qua (AC-1.2, AC-2.4); "Chơi lại" từ bảng "Kết quả" mở thẳng bảng "Đặt cược" kèm nút "Xem lại thể lệ" (AC-10.6, AC-2.6) (source: user canh via /sdd-clarify, 2026-11-04 — giả định ban đầu được người dùng xác nhận "Mỗi lần mở trò chơi", xem Session 2026-11-04 (clarify))
- Q: Màn hình mới? → A: Một màn hình S25 "AI là triệu phú" với các bảng "Thể lệ", "Đặt cược", câu hỏi, "Kết quả" ở phần dưới; S22 có thêm nút "AI là triệu phú" (AC-1.1) (source: assumption — trường quay giữ nguyên suốt luồng; S25 là mã S kế tiếp còn trống, S21 không dùng lại)
- Q: Tên? → A: Dùng cách viết của người dùng "AI là triệu phú" (chương trình truyền hình viết "Ai là triệu phú") làm tên tạm; tên chính thức chốt trước production (source: assumption — giữ đúng chữ người dùng; vấn đề nhãn hiệu Q-1 được người dùng quyết định ở Session 2026-11-04 (clarify))

### Session 2026-11-04 (clarify)

`/sdd-clarify 018` — người dùng (canh, 2026-11-04) trả lời 5 câu hỏi; mọi câu là quyết định của người dùng, không phải
giả định.

- Q: Tên "AI là triệu phú" có thể đụng nhãn hiệu của chương trình truyền hình "Ai là triệu phú" / "Who Wants to Be a Millionaire?" — giữ hay đổi (Q-1)? → A: "Tên tạm, chốt trước production": giữ "AI là triệu phú" làm tên tạm cho xây dựng và QA; tên chính thức phải được chốt trước khi lên production (điều kiện phát hành ở §10); loại giao dịch trong "Lịch sử xu" là loại cố định, không gắn với tên hiển thị, nên sau khi đổi tên mọi dòng cũ hiển thị tên mới (§1, §7, §9, §10, AC-12.6 mới) (source: user canh via /sdd-clarify)
- Q: Cược không giới hạn có thể làm lạm phát xu (300 → 8.100 xu sau 3 lượt thắng cược toàn bộ) — giữ hay thêm giới hạn (Q-2)? → A: "Chấp nhận, theo dõi 8 tuần": giữ cược không giới hạn (từ 10 xu tới toàn bộ số dư), không giới hạn số lượt hay xu thắng mỗi ngày; chỉ số "Theo dõi kinh tế xu" ở §2 báo cáo hằng tuần trong 8 tuần sau phát hành, người duyệt xem lại luật khi trung vị xu ròng từ 018 > 2.100 xu / HV / tuần; MVP không có biện pháp hạn chế (§2, §9, AC-12.2) (source: user canh via /sdd-clarify)
- Q: Rời đi giữa lượt — khi nào lượt bị xử thua? → A: "60 phút từ thao tác cuối": lượt chỉ thua (xu cược giữ lại, không hoàn) sau 60 phút liên tục không có thao tác nào của HV trong lượt — thao tác là đặt cược, trả lời, dùng "50:50", "Câu tiếp", hoặc mở / mở lại S25 khi đang có lượt; đồng hồ của câu đang hỏi vẫn chạy ở hệ thống khi HV vắng mặt (hết giờ = sai, như trước) nên rời đi không giúp tra đáp án. Thay mốc "60 phút kể từ lúc đặt cược" (AC-11.3, AC-11.5 viết lại; AC-11.8 mới; AC-15.4, §7 thể lệ bước 8 và lời thoại MC, §8, NFR-10, §10 cập nhật) (source: user canh via /sdd-clarify)
- Q: Thể lệ 8 bước phải đi lại khi nào? → A: "Mỗi lần mở trò chơi": xác nhận giả định — đi hết 8 bước mỗi lần mở S25 khi không có lượt đang diễn ra, không bỏ qua; "Chơi lại" từ bảng "Kết quả" mở thẳng bảng "Đặt cược" (kèm "Xem lại thể lệ") (AC-1.2, AC-2.4, AC-2.6, AC-10.6 không đổi) (source: user canh via /sdd-clarify)
- Q: Nguồn câu hỏi? → A: "Tự chọn cấp": xác nhận giả định — HV chọn bất kỳ cấp HSK nào có ≥ 20 mục từ vựng "Đã xuất bản"; lượt gồm 20 từ của cấp đó; câu "Nghe → Chữ Hán" chỉ khi âm thanh bật và từ có âm thanh (AC-3.2, REQ-5 không đổi) (source: user canh via /sdd-clarify)

### Session 2026-11-04 (V26-43)

Yêu cầu thay đổi của người dùng (canh, 2026-11-04, qua orchestrator; spec từ `implementing` về `draft` để sửa, chờ duyệt
lại). Quyết định V26-43 trong `docs/steering/decisions.md`.

Quyết định của người dùng:

- Q: Trợ giúp hiển thị và dùng thế nào? → A: Nút "Trợ giúp" ở góc trên bên phải của bảng câu hỏi (40% dưới); chọn nút mở hộp liệt kê các trợ giúp với tên, một dòng mô tả và trạng thái còn / đã dùng; HV dùng trợ giúp ngay trong hộp đó. "50:50" chuyển vào hộp, vẫn một lần mỗi lượt (AC-7.1, REQ-9 viết lại AC-9.1, AC-9.3; REQ-16 mới) (source: stakeholder)
- Q: Trợ giúp mới? → A: "Bỏ qua câu hỏi", một lần mỗi lượt. Câu bị bỏ qua không được thay; không tính đúng, không tính sai; lượt vẫn hiển thị 20 câu nên nhiều nhất 19 câu được chấm; thắng vẫn cần ≥ 18 câu đúng (→ 3 × cược); câu sai thứ 3 vẫn thua mất cược. Không dùng được sau khi câu đã được trả lời / chấm hay đã hết giờ; dùng thì câu kết thúc ngay và sang câu sau bằng "Câu tiếp" như thường. Bảng "Kết quả" / "Ôn lại từ trong lượt" ghi câu đó là "Bỏ qua". Hệ thống quyết định (chấm ở hệ thống, gửi lại không dùng hai lần) (REQ-17 mới; AC-7.5, AC-8.4, AC-10.2, AC-10.5, AC-11.8 viết lại; AC-10.7 mới; §7 thể lệ bước 7, lời thoại MC, bảng "Trợ giúp") (source: stakeholder)
- Q: Màu sắc và bố cục? → A: Trường quay **và** bảng câu hỏi dùng tông xanh navy / xanh dương của bộ ảnh tham khảo (V26-36, V26-41; V26-40 bị thay thế) — §1, §9 viết lại (logo, chữ tên, âm nhạc vẫn không sao chép); trên máy tính (từ 1024 px) bảng câu hỏi trải hết chiều rộng, không có cột hẹp ở giữa (AC-6.5 mới, NFR-8) (source: stakeholder)

Giả định (người duyệt có thể sửa khi duyệt lại):

- Q: Đồng hồ khi hộp "Trợ giúp" đang mở? → A: Vẫn chạy, không dừng, không cộng giờ, thời gian còn lại vẫn nhìn thấy; về 0 thì hộp đóng và câu hết giờ (AC-16.3, AC-16.5) (source: assumption — giống "50:50" (AC-9.2) và "Dừng chơi" (AC-11.1); mở hộp để "câu giờ" sẽ thành cách gian lận thời gian)
- Q: Hai trợ giúp trong cùng một lượt, cùng một câu? → A: Được dùng cả hai trong một lượt, kể cả ở cùng một câu theo thứ tự "50:50" rồi "Bỏ qua câu hỏi"; "50:50" đã dùng ở câu bị bỏ qua vẫn tính là đã dùng (AC-17.1) (source: assumption — người dùng đề xuất; mỗi trợ giúp có giới hạn riêng nên không cần luật chặn thêm)
- Q: Bỏ qua 1 câu và sai 2 câu (17 câu đúng) — kết thúc thế nào? → A: Không thua giữa chừng vì luật thua ngay chỉ áp dụng cho câu sai thứ 3; lượt chạy tới câu 20 rồi kết thúc là **thua** (ít hơn 18 câu đúng), mất cược, không có giao dịch mới (AC-10.7) (source: assumption — hệ quả trực tiếp của "thắng cần ≥ 18 câu đúng"; không thêm luật kết thúc sớm mà người dùng chưa nêu). **Lưu ý cho người duyệt:** với luật đã chốt, "Bỏ qua câu hỏi" làm giảm số câu đúng tối đa đi 1 giống như một câu sai, nên không làm tăng khả năng thắng so với đoán một đáp án; giá trị của nó là không bị tính vào luật "sai câu thứ 3" và được xem đáp án đúng để học. Nếu muốn trợ giúp này có lợi thật, cần một quyết định khác (ví dụ thay câu, hoặc hạ ngưỡng thắng khi đã bỏ qua) qua thay đổi spec.
- Q: Bỏ qua có hiện đáp án đúng không? → A: Có — câu bỏ qua hiển thị đáp án đúng và dòng từ như câu hết giờ (AC-17.1); câu đã kết thúc nên không vi phạm AC-8.1 (source: assumption — trò chơi là luyện từ vựng; giống hành vi hết giờ AC-7.4)
- Q: Nút "Trợ giúp" khi câu đã được chấm? → A: Vẫn hiển thị, hộp mở được để xem trạng thái nhưng mọi mục không chọn được, kèm dòng giải thích (AC-16.4); không có nút trên bảng "Thể lệ", "Đặt cược", "Kết quả" (AC-16.1) (source: assumption — HV luôn xem được mình còn trợ giúp nào; tránh nút bấm không có tác dụng ngoài câu hỏi)
- Q: Thứ tự trong "Ôn lại từ trong lượt"? → A: Từ sai trước (nhãn "Sai"), rồi từ bỏ qua (nhãn "Bỏ qua"), rồi từ đúng (AC-10.5) (source: assumption — giữ nguyên ưu tiên "từ sai trước" của AC-10.5)
- Q: Câu chữ mới? → A: Thể lệ bước 7 đổi tiêu đề thành "Trợ giúp" và nội dung mới (§7, vẫn 8 bước); lời thoại MC "Chúng ta bỏ qua câu này. Đáp án đúng là {chữ cái}."; mô tả hai trợ giúp trong bảng "Trợ giúp" (§7); thông báo lỗi "Chưa bỏ qua được câu hỏi. Vui lòng thử lại." (AC-17.6) (source: assumption — cùng giọng văn với các câu chữ đã có của 018)
- Q: Lối vào khi 019 thay S22? → A: Ghi tác động ở §10; câu chữ AC-1.1, AC-1.2, AC-1.6, AC-1.7, AC-3.6, AC-10.6 sửa ở lần đổi spec 018 kế tiếp; trong lúc đó mọi lối mở S22 dẫn tới S26 theo 019 (source: assumption — không mở rộng lần đổi V26-43 ra ngoài yêu cầu khi 018 đang được xây dựng)

### Session 2026-12-03 (V26-95)

Yêu cầu của người dùng (canh, 2026-12-03, nguyên văn, qua orchestrator): «kiểm tra xem tất cả chức năng của tab giải trí
này, còn phần feature nào chưa update spec và testcase đồng nhất với code hay không» → «đầu tiên là update hết lại tất cả
các spec và test case của tất cả feature và module còn thiếu trước, làm đi». Phiên chạy không hỏi (headless như V26-65);
**code đang chạy là chuẩn** khi quyết định và code khác nhau. Áp dụng câu chữ mà V26-44, V26-53, V26-56, V26-66, V26-89
đã hoãn "tới lần đổi spec 018 kế tiếp". Sửa (giữ mã) US-1, AC-1.1, AC-1.2, AC-1.6, AC-1.7, AC-3.6, AC-10.6, AC-11.4,
AC-12.1, AC-12.3, AC-12.4, NFR-1, NFR-9; thêm REQ-18 (AC-18.1 – AC-18.3); §1, §3, §7, §8, §10, §11 cập nhật. Không đánh số
lại, không AC nào bị bỏ. Quyết định V26-95 trong `docs/steering/decisions.md`.

- Q: Vào "AI là triệu phú" bằng cách nào? → A: Bản đồ S26 "Giải trí" → công trình "AI là triệu phú" → màn hình đang tải → sảnh chờ S27 (tên, mô tả, số dư, "Cài đặt" chỉ có "Âm thanh", "Vào chơi", "Quay lại bản đồ") → "Vào chơi" mở S25 ở bước 1 của "Thể lệ", hoặc ở đúng trạng thái của lượt đang diễn ra; thể lệ, cấp HSK và đặt cược vẫn ở S25 (AC-1.1, AC-1.2, AC-11.4) (source: stakeholder — V26-44, 019 REQ-10; xác nhận trong code)
- Q: Nhãn "Đang chơi dở" ở đâu? → A: Trên công trình "AI là triệu phú" của S26 và dòng "Bạn có một lượt đang chơi dở." trong sảnh chờ; 018 cung cấp trạng thái lượt (AC-1.6) (source: stakeholder — 019 AC-4.4, AC-10.3)
- Q: "Thoát", "Về Trò chơi" mở gì? → A: Bản đồ S26 (đường dẫn cũ của S22 chuyển sang S26); nhãn "Về Trò chơi" giữ nguyên (AC-1.7, AC-3.6, AC-10.6) (source: assumption — product-analyst, V26-95: code giữ nhãn "Về Trò chơi" và chuyển S22 sang S26; 019 AC-3.2)
- Q: Lịch sử xu ở đâu? → A: Nút "Lịch sử xu" ở góc S26 (017 AC-8.4, 019 AC-6.2); nhãn "Cược AI là triệu phú", "Thắng AI là triệu phú" theo tên hiện hành (AC-12.1) (source: stakeholder — V26-44; nhãn theo code)
- Q: Những thao tác ví nào có thể đồng thời với cược / tiền thắng? → A: Thêm mua / trúng số may mắn (021), nhận thưởng nhiệm vụ (023), cúng dường (024) vào AC-12.3 (source: stakeholder — V26-53, V26-56, V26-66: các module đó ghi tác động lên 018 AC-12.3)
- Q: 018 báo gì cho nhiệm vụ hằng ngày? → A: Mỗi lượt khi hệ thống kết toán (thắng hay thua, kể cả dừng chơi và quá 60 phút) — cho "Chơi 1 lượt AI là triệu phú" của V26-89 — và mỗi câu được chấm đúng — cho nhiệm vụ cũ "Trả lời đúng 5 câu trong AI là triệu phú" của V26-56 (chỉ còn với lựa chọn đã lưu trước V26-89); thông báo hoàn thành của 023 trên S25 không dừng đồng hồ (REQ-18) (source: stakeholder — V26-56, V26-89 (023); cách báo theo code)
- Q: Lượt bỏ dở được báo lúc nào? → A: Lúc hệ thống kết toán lượt là thua (AC-11.5); hệ thống có thể chỉ ghi nhận việc kết toán khi lượt đó được mở lại hay được hỏi tới, nên ngày tính cho nhiệm vụ là ngày kết toán (AC-18.1, §8) (source: assumption — product-analyst, V26-95: code kết toán lượt quá hạn một cách lười khi có yêu cầu tới lượt)

### Session 2026-12-04 (V26-96, V26-97)

Quyết định của chủ sản phẩm (canh, 2026-12-04, nguyên văn, V26-96): «trường hợp mạng yếu hay tuột FPS gì đó thì hiện tại
đang show bản 2D đúng không, tôi muốn bỏ hẳn luôn chức năng show 2D, và chỉ hiển thị skeleton và thông báo lỗi cho người
dùng biết sau đó có button cho user quay lại trang chính bên ngoài, xóa luôn các code liên quan đến chức năng backup cho 3D
bằng 2D để k có dead code»; trả lời thêm: FPS thấp giữ 3D và dừng chuyển động; nút về trang chủ HV (S01); chỉ các màn Giải
trí. V26-97 (cùng ngày) trả lời các mâu thuẫn QA Q1 – Q6 của 019 – 024 — không câu nào về 018; các ca QA của 018 cần làm rõ
(TC-071, TC-121) được xử lý bằng giả định theo code dưới đây. Phiên không hỏi (headless); **code đang chạy là chuẩn**
(`features/quiz`, `features/village/Scene3DError.tsx`, `modules/game/quiz.service.ts`). Spec về `draft` rồi `clarified`,
chờ `sdd approve 018`. Sửa (giữ mã): US-6, AC-11.8, AC-14.5, NFR-7, tiêu đề REQ-14. Bỏ (giữ mã, đánh dấu "bỏ 2026-12-04,
V26-96"): AC-14.3. Thêm: AC-11.9, AC-11.10, AC-12.7, AC-14.6, AC-14.7, AC-14.8. Không đánh số lại.

- Q: Khi 3D của S25 không chạy được thì hiển thị gì? → A: Thay toàn bộ S25 bằng khung xương + "Không tải được hình 3D" + "Thiết bị hoặc kết nối mạng của bạn chưa hiển thị được phần này. Hãy kiểm tra kết nối rồi mở lại sau." + "Về trang chủ" (S01); không bản 2D, không thử lại; áp dụng khi không có WebGL, phần 3D không tải được, trường quay lỗi hay mất ngữ cảnh đồ họa (AC-14.3 bỏ, AC-14.6, AC-14.7, US-6, §8, §9) (source: stakeholder — V26-96)
- Q: FPS thấp / giảm chuyển động có phải "3D không chạy được" không? → A: Không — trường quay vẫn là 3D, chỉ dừng chuyển động liên tục (AC-14.4; AC-14.5 thêm "vẫn hiển thị trường quay 3D") (source: stakeholder — V26-96, trả lời thêm "FPS thấp giữ 3D và dừng chuyển động")
- Q: AC-14.5 đo "dưới 20 khung hình/giây trong 5 giây" thế nào? → A: Trung bình theo thời gian thực giữa các khung hình thật sự được vẽ trong 5 giây chạy liên tục; không tính 2 giây đầu sau khi trường quay bắt đầu chuyển động, lúc thẻ bị ẩn và khoảng dừng ≥ 5 giây; một khung nhanh lẫn trong các khung chậm không làm đếm lại (AC-14.5) (source: assumption — product-analyst, V26-96: theo code đã sửa sau QA TC-092 — trước đó QA đo 1 – 19 khung hình/giây suốt 12 giây mà trường quay không đứng yên)
- Q: Lượt đang diễn ra thì sao khi S25 hiện màn hình lỗi 3D? → A: Như khi HV rời S25: lượt vẫn diễn ra, đồng hồ câu đang hỏi chạy theo hệ thống, màn hình lỗi không có thao tác nào tác động tới lượt; trên thiết bị không có WebGL, mở S25 không mở lượt và không tính lại mốc 60 phút (khi phần 3D hỏng sau khi S25 đã mở thì lần mở đó vẫn là thao tác theo AC-11.8); mở lại S25 trên thiết bị chạy được 3D thì chơi tiếp (AC-14.8, AC-11.3, AC-11.4) (source: assumption — product-analyst, V26-96: code không mở lượt khi không có WebGL và chỉ đổi màn hình khi trường quay lỗi; không có bản 2D nên không thể chơi trên màn hình lỗi)
- Q: Màn hình lỗi 3D đặt tiêu điểm ở đâu? → A: Tiêu đề "Không tải được hình 3D"; lời giải thích được trình đọc màn hình đọc ngay (NFR-7) (source: assumption — product-analyst, V26-96: theo `Scene3DError.tsx`)
- Q: Sảnh chờ S27 của 018 có hình 2D cần bỏ không? → A: Spec 018 không mô tả hình 2D nào ở S27; sảnh chờ và màn hình lỗi của nó thuộc 019 (§10) (source: assumption — product-analyst, V26-96)
- Q: S25 có hiển thị số dư khi đang trả lời câu hỏi không? → A: Có — "Số dư: {n} xu" trong hàng "Câu {i}/20", "Sai {w}/2", "Cược: {b} xu", cập nhật ngay sau khi trừ cược và sau khi cộng tiền thắng; đây là cách AC-4.3 ("hiển thị số dư mới") và AC-12.4 ("số dư mới trên S25 ngay sau khi thao tác hoàn tất") được đáp ứng (AC-12.7) (source: assumption — product-analyst, V26-96: hành vi đã sửa sau QA TC-027 / TC-079)
- Q: "Bạn đang có một lượt chơi chưa kết thúc." hiển thị ở đâu khi thẻ thứ hai xác nhận cược? → A: Trên bảng câu hỏi của lượt được mở lại, phía trên thanh câu hỏi, đọc ngay bằng trình đọc màn hình, mất khi chọn "Câu tiếp" (AC-11.9) (source: assumption — product-analyst, V26-96: hành vi đã sửa sau QA TC-073)
- Q: Câu trả lời (hay "50:50", "Bỏ qua câu hỏi") đến cho một câu đã hết giờ có phải "thao tác" giữ lượt của AC-11.8 không? → A: Không — chỉ thao tác được hệ thống thực hiện mới tính lại 60 phút; câu trả lời / trợ giúp cho câu đã chấm, đã bỏ qua hay đã hết giờ (kể cả hết giờ khi vắng mặt hoặc đến quá 32 giây), cho câu chưa đưa ra hay đáp án đã ẩn, "Câu tiếp" khi câu chưa được chấm và việc thiết bị báo hết giờ đều không tính (AC-11.8 làm rõ, AC-11.10, §7, §8) (source: assumption — product-analyst, V26-96: theo `quiz.service.ts`, chỉ cập nhật thời điểm thao tác cuối khi yêu cầu được thực hiện; nếu không, một yêu cầu muộn bất kỳ giữ lượt mãi mà không chơi; QA TC-071, TC-121)

### Session 2026-12-05 (V26-99)

Yêu cầu của chủ sản phẩm (canh, 2026-12-04, nguyên văn, V26-99): «tôi muốn bạn plan để tối ưu code và performance của tab
giải trí, bao gồm render map, trò chơi 3D, luyện nói 3D… tất cả các hoạt động user tương tác trong map phải thật tối ưu và
mượt => không xảy ra giựt lag và lỗi giữa chừng, bao gồm trên web và thiết bị di động; đặc biệt tôi muốn học viên truy cập
bằng điện thoại phải thật mượt mà và không bị hạn chế bất kỳ tính năng nào của hệ thống trong phần trò chơi» → kế hoạch
`docs/perf/2026-12-04-giai-tri-performance-plan.md` → «Ok bắt đầu làm đi». Các câu hỏi §8 của kế hoạch không được trả lời
từng câu — khuyến nghị của kế hoạch được áp dụng như giả định. Phiên không hỏi (headless); **code đang chạy là chuẩn**
(`features/quiz`, `features/chibi/adaptive-quality.ts`, `features/chibi/context-guard.ts`, `lib/load-with-retry.ts`,
`features/village/Scene3DError.tsx`, `lib/client-events.ts`). Spec về `draft` rồi `clarified`, chờ `sdd approve 018`.
Sửa (giữ mã): US-6, AC-14.5, AC-14.6, NFR-1, NFR-3, §2. Thêm: AC-14.9, AC-14.10, AC-14.11, NFR-11. Không AC nào bị bỏ,
không đánh số lại.

- Q: Máy chậm thì trường quay làm gì thay cho "đứng yên"? → A: Vẫn chuyển động; hạ chất lượng hình từng bậc — độ phân giải vẽ (tối đa 2 → 1,5 → 1,25 → 1 điểm ảnh vẽ mỗi điểm ảnh CSS), rồi tần số vẽ chuyển động trang trí 30 → 20 khung hình/giây ở bậc cuối; trường quay không dùng bóng đổ nên bậc "độ nét bóng" của V26-99 không có tác dụng ở S25; nâng lại một bậc sau 10 giây mượt (AC-14.5) (source: assumption — product-analyst, V26-99: theo `studio-scene.ts` + `adaptive-quality.ts`; nguyên tắc "không hạn chế tính năng trên điện thoại" của kế hoạch §1)
- Q: Khi nào là "khung hình chậm"? → A: Thời gian trung bình làm mượt giữa các khung hình > 25 ms liên tục 3 giây (hạ một bậc); nâng khi 10 giây liên tục các khung hình < 20 ms; không tính 2 giây đầu, lúc thẻ bị ẩn, các khoảng > 250 ms (AC-14.5) (source: assumption — product-analyst, V26-99: giá trị mặc định của `createAdaptiveQuality`, `WARMUP_MS` 2 s)
- Q: Còn trường hợp nào trường quay đứng yên? → A: Chỉ khi thiết bị yêu cầu giảm chuyển động (AC-14.4, lựa chọn của người dùng — V26-99 giữ) (source: stakeholder — V26-99)
- Q: QA đọc trạng thái trường quay thế nào? → A: Như trước qua trạng thái kiểm thử của S25: `scene` = "3d" (hoặc "still" chỉ khi giảm chuyển động), thêm `quality` = bậc chất lượng hiện tại (0 = tốt nhất); cách đọc là việc của kế hoạch / test-cases (§10) (source: assumption — product-analyst, V26-99: `QuizPage.tsx` `data-quiz-state`)
- Q: Ngữ cảnh đồ họa bị mất thì sao? → A: Chờ tới 3 giây; trở lại thì trường quay vẽ lại như trước (lượt, câu, đồng hồ, phản ứng nhân vật giữ nguyên), không thông báo; trong lúc chờ bảng phía dưới vẫn dùng được (bảng là HTML, đồng hồ theo hệ thống); không trở lại trong 3 giây → màn hình lỗi 3D, lý do "contextLost", lượt giữ như AC-14.8. S25 không hiện dòng "Đang tải lại hình…" (chỉ S26 của 019 có) (AC-14.10, AC-14.6) (source: assumption — product-analyst, V26-99: `context-guard.ts` `CONTEXT_RESTORE_MS` = 3000, `studio-scene.ts` không xử lý `lost`)
- Q: Phần 3D không tải được? → A: Thử lại sau 0,5 giây và 1,5 giây; vẫn lỗi thì tải lại trang một lần trong phiên của thẻ (phần 3D cũ sau một bản phát hành mới); lỗi lần nữa trong cùng phiên hay lỗi bên trong phần 3D → màn hình lỗi 3D, lý do "chunk". Lần tải lại mở lại S25 — khi có lượt đang diễn ra, đó là lần mở S25 của AC-11.4 / AC-11.8 (AC-14.11) (source: assumption — product-analyst, V26-99: `load-with-retry.ts` `importWithRetry`, `Studio.tsx`)
- Q: Màn hình lỗi 3D được ghi lại thế nào? → A: Mỗi lần hiện một sự kiện về hệ thống: màn hình "S25", lý do noWebGL / chunk / contextLost / init, loại thiết bị rút gọn (họ trình duyệt + hệ điều hành + số phiên bản chính, tỉ lệ điểm ảnh, kích thước cửa sổ, cảm ứng); không họ tên, email, chuỗi nhận diện trình duyệt đầy đủ hay dữ liệu lượt (AC-14.9) (source: assumption — product-analyst, V26-99: `Scene3DError.tsx`, `lib/client-events.ts`)
- Q: S25 có lớp làm mờ (blur) trên canvas 3D cần bỏ không? → A: Không — bong bóng MC và các bảng của S25 không dùng làm mờ nền; không AC nào đổi (source: assumption — product-analyst, V26-99: `quiz.css` không có `backdrop-filter`)
- Q: Ngân sách hiệu năng nào áp dụng cho S25? → A: Kế hoạch §1: mở S25 → 3D sẵn sàng ≤ 2 s (tầm trung) / ≤ 3,5 s (yếu) / ≤ 1 s (máy tính); khung hình/giây khi tương tác ≥ 55 / p5 ≥ 45 (tầm trung), ≥ 30 / ≥ 25 (yếu), 60 / ≥ 55 (máy tính); khung > 100 ms: 0 (yếu ≤ 1 / phút); long task ≤ 200 ms (yếu 300, máy tính 100); khôi phục ngữ cảnh 3D ≤ 2 s giữ trạng thái; đo bằng `node .sdd/scripts/sdd.mjs run perf` (NFR-1, NFR-3, NFR-11). Chỉ tiêu "quay lại S26" và "bộ nhớ sau 3 vòng" thuộc S26 (019) (source: stakeholder — V26-99, kế hoạch §1 được duyệt)
- Q: Đo được bao nhiêu và còn khoảng cách nào? → A: Lần đo 2026-12-05 (giả lập trên máy i5-9400 + Intel UHD 630, `docs/perf/runs/2026-12-05-1443-mid/summary.md`, `…/2026-12-05-1451-low/summary.md`): S25 tầm trung 3D sẵn sàng 1,6 s (lần sau 1,2 s), 59,6 / 59,9 khung hình/giây, 0 khung > 100 ms — đạt; yếu 3,2 s (lần sau 2,8 s), 57,3 / 59,5, 0 khung > 100 ms — đạt. **Khoảng cách đã biết:** tác vụ dài nhất 0,36 s (tầm trung, ngân sách 0,2 s) và 0,42 s (yếu, ngân sách 0,3 s; lần tải ấm 0,8 s) — ngân sách giữ làm mục tiêu, không hạ. Máy tính (≤ 1 s, 60 / ≥ 55) và khôi phục ngữ cảnh của S25 chưa có trong bộ đo `perf` (khôi phục do TC-132 kiểm). Chưa đo trên điện thoại thật — chỉ giả lập (GPU vẫn là GPU máy tính) (source: assumption — product-analyst, V26-99: số đo của bộ `perf`; quyết định V26-99 "Real-device measurement: none available yet — emulation only")
