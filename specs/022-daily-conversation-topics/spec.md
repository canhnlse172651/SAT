---
id: 022
slug: daily-conversation-topics
title: Giao tiếp hằng ngày theo chủ đề
status: implementing
branch: feat/022-daily-conversation-topics
created: 2026-11-11
updated: 2026-11-26
approved_by: canh
approved_at: 2026-11-26
reopened_reason: V26-58 spec change: one branching conversation per topic (2 – 8), no situation picker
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

> **Cập nhật 2026-11-26 (V26-58 — mỗi chủ đề là một cuộc hội thoại liên tục rẽ nhánh, không còn chọn tình huống, theo
> chủ dự án):** chủ dự án (canh) yêu cầu, nguyên văn: «hiện tại tôi thấy là nó đang chia ra nhiều tình huống riêng lẻ
> giống như từng part , có cách nào gôm chung 1 câu chuyện, một cuộc hội thoại liên tục những sẽ xoay hoanh nhiều tính
> huống được không», rồi nói rõ: «ý tôi là vẫn giữ riêng từng chủ đề như nhà hàng , bệnh viện ... nhưng mà từng chủ đề
> ví dụ như là ngân hàng đang chi ra 3 phần với 3 tình huống khác nhau và user sẽ chọn 1 tình huống option trước khi vào
> ngân hàng , tôi bấm 1 phát là vào ngân hàng luôn và là một câu truyện thống nhất và sẽ tạo ra nhiều tính huống trong đó
> , ví dụ vừa lại nhân viên hỏi bạn đến làm gì , user trả lời đi làm thẻ thì sẽ theo kịch bản làm thẻ , user trả lời gửi
> tiền thì theo kịch bản gửi tiền». Đã thống nhất với chủ dự án (2026-11-26, «ok làm theo ý bạn»): với **chủ đề 2 – 8**,
> chạm công trình (hay "Sân bay" / "Ga tàu") là **vào thẳng cuộc hội thoại trên S30 — không còn màn hình chọn tình huống
> S29**; nhân vật kia chào và hỏi HV cần gì (ví dụ ngân hàng: 您好，请问您要办什么业务？); ở **lượt chọn việc** cả 3 câu trả
> lời đều đúng, mỗi câu là một việc và quyết định **nhánh** hội thoại đi theo; **3 tình huống hiện có của chủ đề thành 3
> nhánh** (thêm phần mở đầu chung, câu chuyển, chỉnh câu cho liền mạch); trong nhánh các lượt giữ như cũ (1 đúng + 2 sai,
> gợi ý, ≤ 2 lỗi mỗi lượt, không bao giờ "thua"); hết một nhánh nhân vật hỏi 还有别的事吗？ — HV chọn việc khác trong cùng
> lần ghé hoặc chào ra về rồi tới "Tổng kết"; vẫn là cảnh 2D S30; nhãn "{x}/3" là số nhánh đã hoàn thành; **Nhà hàng giữ
> nguyên câu chuyện 3D 5 chặng (S31)**. Kèm theo, ghi lại yêu cầu tiếp của chủ dự án sau V26-57 (2026-11-18): sân bay có
> **3 máy bay chở khách đỗ đứng yên trên sân đỗ, không lăn bánh**. Sửa §1 – §4 (US-1, US-4 – US-8, US-13; mới US-14); sửa
> AC-1.1, 1.3, 1.6, 2.2, 2.3, 2.4, 2.5, 2.7, 3.1 – 3.6 (REQ-3 thành "vào thẳng cuộc hội thoại"), 4.1 – 4.3, 5.1, 5.2, 5.4,
> 9.1 – 9.3, 9.5, 10.1 – 10.5, 11.1 – 11.4, 13.1 – 13.3, 13.5, 13.6, 22.5, 23.2, 23.5, 23.8, 24.2; mới AC-11.9, AC-11.10 và
> REQ-25 – REQ-26; sửa NFR-1, 3, 4, 5, 6, 10, 16, mới NFR-18; §7 – §12 cập nhật. Không đánh số lại, không AC nào bị bỏ;
> không có màn hình mới (S29 thôi hiển thị, chỉ còn chuyển tiếp). Giả định ở §12 Session 2026-11-26 (V26-58).

> **Cập nhật 2026-11-18 (V26-57 — các nơi chốn trông như thật, sân bay và ga tàu ở ngoại ô, theo chủ dự án):** chủ dự án
> (canh) yêu cầu, nguyên văn: «hiện tại các mô hình 3D chỉ là các tòa nhà , giờ tôi muốn thiết kế lại cho giống một nhà
> hàng . và sân bay thì sẽ là đem ra ngoại ô có đường băng và nhà ga cho hành khách , còn nhà ga tàu lửa cũng vậy , đem ra
> ngài ô và làm cho giống một nhà gà có đường ray này kia ,». Bốn câu trả lời của chủ dự án (2026-11-18): (1) **sân bay và
> ga tàu là hai nơi riêng ở ngoại ô, cùng một chủ đề** "Ga tàu & sân bay" — cả hai mở cùng S29, cùng 3 tình huống, không
> thêm kịch bản; (2) **thiết kế lại cả 7 tòa nhà chủ đề** của Phố giao tiếp cho giống nơi chốn thật (nhà hàng có bàn ngoài
> hiên, mái hiên, bảng thực đơn; khách sạn nhiều tầng, cửa xoay, mái che; siêu thị và sạp chợ; quán trà sữa / cà phê; bệnh
> viện và nhà thuốc có chữ thập; ngân hàng và bưu điện); (3) **bản đồ mở rộng**: một con đường xuyên qua dải rừng ra ngoại
> ô, nhân vật đi bộ tới đó như mọi nơi (khoảng 10 – 15 giây); (4) menu "Chỉ đường" thêm 2 dòng **"Sân bay"** và **"Ga
> tàu"** (7 → 9 dòng). Phố giao tiếp còn 7 công trình chủ đề (#8 – #14, chủ đề 1 – 7) với diện mạo mới; chủ đề 8 thành hai
> công trình ở ngoại ô — **#15 "Sân bay"** (đường băng có vạch và đèn, máy bay đỗ, sân đỗ, đài kiểm soát, nhà ga hành
> khách) và **#16 "Ga tàu"** (nhà ga có đồng hồ, sân ga có mái che, ≥ 2 đường ray trên tà vẹt, đoàn tàu đỗ, đèn tín hiệu,
> chỗ chắn tàu) —, mỗi nơi có tên lơ lửng riêng kèm cùng nhãn "{x}/3" của chủ đề 8; "Quay lại" từ S29 về đúng cửa đã vào.
> Nội dung, S29 / S30 / S31, tiến độ, riêng tư, không xu và nhiệm vụ 023 không đổi; không có màn hình mới. Sửa §1 – §4
> (US-6, US-7; mới US-12, US-13); sửa AC-2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 2.8; mới REQ-22 – REQ-24 (AC-22.1 – 22.6, AC-23.1 –
> 23.8, AC-24.1 – 24.4); sửa NFR-9, NFR-10, mới NFR-15 – NFR-17; §7 – §12 cập nhật. Không đánh số lại, không AC nào bị bỏ.
> Giả định ở §12 Session 2026-11-18 (V26-57).

> **Cập nhật 2026-11-12 (V26-55 — thí điểm nhà hàng 3D với câu chuyện liên tục, theo chủ dự án):** chủ dự án (canh)
> yêu cầu, nguyên văn: «hiện tại khi vào nhà hàng thì mô phỏng map 3D như đang trong nhà hàng thực thục tương tác với nhân
> viên, đầu bếp chibi như kịch bản đời thật và các câu giao tiếp sẽ hiện bong bóng chat trên đầu nhân vật , và sẽ là một
> kịch bản liên tục chứ không chia session như một bài học». **Chỉ chủ đề "Nhà hàng" là thí điểm** (chủ dự án): chạm tòa
> nhà "Nhà hàng" trên S26 thì nhân vật đi tới cửa rồi mở thẳng màn hình mới **S31** — một **phòng ăn 3D** (cửa vào, quầy
> thu ngân, các bàn, quầy bếp có gian bếp mở) với nhân vật chibi của HV, một bạn đi cùng, **phục vụ, đầu bếp và thu ngân**
> chibi cùng vài khách khác. HV **chạm nhân vật có dấu chỉ "Nói chuyện"** (hoặc nút "Nói chuyện với {vai}") thì nhân vật
> của mình đi tới đó và đoạn hội thoại bắt đầu (chủ dự án); câu của các nhân vật hiện thành **bong bóng chat trên đầu
> người nói**, 3 phương án (chữ Hán, pinyin, "Nghe") nằm trong **bảng ở cạnh dưới**, câu chọn đúng thành bong bóng trên
> đầu nhân vật của HV; chọn sai vẫn có gợi ý theo REQ-6, tối đa 2 lỗi mỗi lượt, không bao giờ "thua" (chủ dự án). Ba tình
> huống của Nhà hàng được **nối thành một câu chuyện liên tục 5 chặng** — vào quán và gọi món (kịch bản tham chiếu, nguyên
> văn) → gọi thêm và đổi món → trò chuyện với đầu bếp (mới) → thanh toán ở quầy thu ngân → ra về — với các đoạn nối giữa
> chặng; tiến độ **lưu theo chặng**: rời giữa chừng thì lần sau học tiếp từ đầu chặng đang dở, các chặng đã xong được giữ
> trên mọi thiết bị; nhãn trên bản đồ là "Chưa học" / "Đang học {k}/5" / "Đã hoàn thành" thay cho "{x}/3"; "Bắt đầu lại từ
> đầu" trong menu "Tùy chọn"; "Tổng kết" một lần ở cuối câu chuyện. Bản 2D, bàn phím / trình đọc màn hình và giảm chuyển
> động như các màn hình 3D của 017 / 019. **7 chủ đề còn lại giữ nguyên S29 / S30** cho tới khi chủ dự án duyệt thí điểm
> (lần đổi spec sau). Riêng tư, không xu, GV không thấy gì, nội dung cố định, quy tắc HSK 1 – 3 và lượt đọc soát / duyệt
> nội dung không đổi. Sửa §1 – §4 (US-1 – US-8; mới US-9 – US-11); sửa AC-1.1, 1.2, 1.3, 1.4, 1.6, 2.2, 2.3, 2.4, 2.5,
> 7.2, 8.3, 8.4, 8.5, 11.1, 11.2, 11.4, 11.6, 12.1, 12.5 (REQ-3, REQ-4, REQ-9, REQ-10 chỉ còn áp dụng cho chủ đề 2 – 8;
> REQ-5 – REQ-8 áp dụng cả cho S31 theo AC-17.5); mới AC-11.8 và REQ-14 – REQ-21; sửa NFR-2, 4, 5, 7, 8, 9, 10, mới NFR-11
> – NFR-14; §7 – §12 cập nhật. Không đánh số lại, không AC nào bị bỏ. Màn hình mới S31 (đăng ký trong
> `specs/modules.json`). Giả định ở §12 Session 2026-11-12 (V26-55).

## 1. Summary

Học viên (HV) học tiếng Trung trong lớp qua bài học, bài tập, bài thi (004 – 006) và tự học từ vựng, chữ Hán, nghe nói,
thi thử (012 – 015), nhưng chưa có chỗ luyện **giao tiếp theo tình huống đời sống**: vào nhà hàng gọi món, nhận phòng
khách sạn, mặc cả ở chợ, đi taxi. Chủ dự án (canh, 2026-11-11) yêu cầu, nguyên văn: «làm thêm session học các câu giao
tiếp thông dựng hằng ngày qua các chủ đề, ví dụ như nhà hàng, hotel ... ví dụ vào nhà hàng sẽ mô phỏng các hoạt động như
gọi món, thanh toán ..., bạn sáng tạo bổ sung thêm kịch bản; từ kịch bản và hoạt động như thực tế hằng ngày giúp học
viên học được giao tiếp theo chủ để daily».

Module 022 định nghĩa **Giao tiếp hằng ngày** trong khu Tự học / Giải trí (chỉ HV, không phụ thuộc lớp). Trên bản đồ
thành phố S26 (019) có thêm **"Phố giao tiếp"**: một con phố với **7 tòa nhà chủ đề** — Nhà hàng, Khách sạn, Siêu thị &
chợ, Trà sữa & cà phê, Đi lại & hỏi đường, Bệnh viện & nhà thuốc, Ngân hàng & bưu điện —, còn chủ đề thứ 8 **Ga tàu & sân
bay** có hai nơi ở ngoại ô của bản đồ: **sân bay** và **ga tàu** (V26-57; trước đó là tòa nhà thứ 8 trên phố). Chạm một tòa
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

**Thí điểm Nhà hàng 3D (V26-55, 2026-11-12).** Chủ đề **Nhà hàng** không còn S29 / S30: chạm tòa nhà "Nhà hàng" mở màn
hình **S31** — một **phòng ăn 3D** có phục vụ, đầu bếp và thu ngân chibi. HV chạm nhân vật có dấu chỉ (hoặc nút "Nói
chuyện với {vai}") thì nhân vật của mình đi tới đó; câu thoại hiện thành **bong bóng chat trên đầu người nói**, 3 phương
án nằm ở **bảng dưới**. Ba tình huống cũ của Nhà hàng được nối thành **một câu chuyện liên tục 5 chặng** — vào quán và gọi
món → gọi thêm và đổi món → trò chuyện với đầu bếp → thanh toán → ra về —, lưu theo chặng để lần sau học tiếp, "Tổng kết"
ở cuối câu chuyện. 7 chủ đề còn lại vẫn dùng S29 / S30 cho tới khi chủ dự án duyệt thí điểm.

**Nơi chốn như thật và ngoại ô (V26-57, 2026-11-18).** Chủ dự án thấy các công trình chủ đề "chỉ là các tòa nhà". 7 tòa
nhà của Phố giao tiếp được **thiết kế lại cho giống nơi chốn thật** — nhà hàng có mái hiên, đèn lồng, bàn ghế ngoài hiên
và bảng thực đơn; khách sạn cao nhiều tầng có mái che và cửa xoay; siêu thị mặt kính cạnh các sạp chợ; quán trà sữa có
cốc trà sữa lớn trên mái; trạm taxi và lối xuống tàu điện ngầm; bệnh viện có chữ thập đỏ và nhà thuốc; ngân hàng có hàng
cột cạnh bưu điện —, giữ nguyên chỗ, cửa, tên và nhãn tiến độ. **Bản đồ mở rộng ra ngoại ô**: một con đường xuyên qua dải
rừng dẫn tới **sân bay** (đường băng, máy bay đỗ, đài kiểm soát, nhà ga hành khách) và **ga tàu** (nhà ga, sân ga có mái
che, đường ray, đoàn tàu đỗ, chỗ chắn tàu); nhân vật của HV đi bộ ra đó trong 10 – 15 giây. Cả hai nơi mở cùng chủ đề "Ga
tàu & sân bay" (S29), và menu "Chỉ đường" có thêm hai dòng "Sân bay", "Ga tàu". Nội dung học không đổi.

**Một cuộc hội thoại liên tục cho mỗi chủ đề (V26-58, 2026-11-26).** Chủ dự án thấy 3 tình huống của một chủ đề "chia ra
nhiều tình huống riêng lẻ giống như từng part" và HV phải chọn tình huống trước khi vào. Từ V26-58, với **chủ đề 2 – 8**,
chạm công trình chủ đề là **vào thẳng S30**: nhân vật kia chào và hỏi HV cần làm gì (ở ngân hàng: 您好，请问您要办什么业务？
"Xin chào, anh/chị cần làm giao dịch gì ạ?"). Ở **lượt chọn việc** này cả 3 câu trả lời đều đúng — mỗi câu là một việc
(đổi tiền, làm thẻ, gửi bưu kiện) — và câu HV chọn quyết định **nhánh** mà cuộc hội thoại đi theo; 3 nhánh chính là 3 tình
huống cũ của chủ đề, nối vào phần mở đầu chung bằng câu chuyển. Trong nhánh, các lượt vẫn như trước (1 câu đúng, 2 câu
sai có gợi ý, không bao giờ "thua"). Hết một nhánh, nhân vật hỏi 还有别的事吗？ "Còn việc gì nữa không?": HV chọn một việc
khác trong cùng lần ghé hoặc chào ra về, rồi xem "Tổng kết" của cả lần ghé. Màn hình chọn tình huống S29 không còn hiển
thị; nhãn "{x}/3" trên bản đồ là số nhánh (tình huống) đã hoàn thành, tiến độ cũ được giữ. Nhà hàng vẫn là câu chuyện 3D
5 chặng trên S31. Kèm theo: sân bay ở ngoại ô có 3 máy bay đỗ đứng yên (yêu cầu tiếp của chủ dự án sau V26-57).

## 2. Goals & Success Metrics

| Goal | Metric | Target |
|------|--------|--------|
| Được dùng | Tỷ lệ HV đã kích hoạt hoàn thành ≥ 1 tình huống hoặc ≥ 1 chặng của câu chuyện Nhà hàng trong 30 ngày sau phát hành | ≥ 25% |
| Học trọn tình huống | Tỷ lệ nhánh (tình huống) đã bắt đầu trên S30 — câu đầu tiên sau lượt chọn việc đã hiển thị — đi tới câu cuối của nhánh (V26-58; trước đó: lần học đi tới câu cuối của kịch bản), 30 ngày đầu | ≥ 70% |
| Học qua nhiều nơi chốn | Trung bình số chủ đề có ≥ 1 tình huống hoàn thành (Nhà hàng: ≥ 1 chặng xong), của mỗi HV đã hoàn thành ít nhất một tình huống hoặc chặng, 60 ngày sau phát hành | ≥ 3 |
| Tiến bộ khi học lại | Trung vị số lỗi ở lần hoàn thành thứ hai so với lần đầu của cùng HV và cùng tình huống — hoặc tổng số lỗi của lần đi hoàn thành thứ hai so với lần đầu của câu chuyện Nhà hàng — (HV có ≥ 2 lần hoàn thành), 60 ngày đầu | ≤ 50% |
| Người mới dùng được | Kiểm thử khả dụng 10 HV HSK 1 – 2 trên điện thoại: chạm "Khách sạn", chọn việc nhận phòng ở lượt chọn việc và học trọn nhánh "Nhận phòng" (S30, V26-58) không cần giúp, mỗi người ≤ 6 phút; đi hết chặng 1 của câu chuyện Nhà hàng (S31, tính từ khi S31 mở) không cần giúp, mỗi người ≤ 8 phút | ≥ 8/10 HV ở mỗi phần |
| Học hết câu chuyện Nhà hàng (V26-55) | Tỷ lệ HV đã bắt đầu câu chuyện (câu đầu tiên của chặng 1 đã hiển thị) hoàn thành đủ 5 chặng trong 14 ngày sau đó, 30 ngày đầu | ≥ 50% |
| Học tiếp sau khi dừng (V26-55) | Tỷ lệ lần đi bị rời khi đã xong 1 – 4 chặng được học tiếp (thêm ≥ 1 chặng xong) trong 7 ngày, 30 ngày đầu | ≥ 50% |
| Thí điểm được ưa thích (V26-55) | Kiểm thử khả dụng 10 HV HSK 1 – 2 trên điện thoại, mỗi người học một tình huống trên S30 và chặng 1 – 3 của câu chuyện Nhà hàng trên S31, rồi chọn cách học muốn dùng tiếp; kết quả giúp chủ dự án duyệt thí điểm (§9) | ≥ 7/10 HV chọn cách học của S31 |
| Chạy được 3D (V26-55) | Tỷ lệ lần mở S31 hiển thị phòng 3D (không phải bản 2D), báo cáo hằng tuần 8 tuần đầu | báo cáo 8/8 tuần; ≥ 85% trên điện thoại |
| Nghe được trên thiết bị thật | Tỷ lệ lần mở S30 hoặc S31 trên thiết bị có giọng đọc tiếng Trung Phổ thông, báo cáo hằng tuần 8 tuần đầu | báo cáo 8/8 tuần; dưới 70% trên điện thoại thì người duyệt cân nhắc âm thanh thu sẵn (§9) |
| Nội dung đúng | Số lỗi chữ Hán, pinyin, nghĩa hay cấp HSK còn lại trong 21 tình huống của chủ đề 2 – 8 và 5 chặng (kể cả đoạn nối) của câu chuyện Nhà hàng sau lượt sửa cuối trước phát hành | 0 (NFR-4) |
| Riêng tư | Số trường tiến độ của một HV gửi tới thiết bị của HV khác hoặc GV | 0 (NFR-7) |
| Nhận ra nơi chốn (V26-57) | Kiểm thử khả dụng 10 HV: xem ảnh chụp S26 ở mức phóng to 50 % của từng nơi trong 9 nơi (7 công trình của Phố giao tiếp, "Sân bay", "Ga tàu") với tên lơ lửng đã ẩn, rồi nói đó là nơi nào | ≥ 8/10 HV nói đúng ở mỗi nơi |
| Tìm được ngoại ô (V26-57) | Kiểm thử khả dụng 10 HV trên điện thoại: từ quảng trường đưa nhân vật tới cửa "Sân bay" rồi tới cửa "Ga tàu" không cần giúp | ≥ 8/10 HV, mỗi người ≤ 90 giây cho cả hai |
| Ngoại ô được dùng (V26-57) | Tỷ lệ lần mở cuộc hội thoại (S30, V26-58; trước đó S29) của "Ga tàu & sân bay" bắt đầu bằng việc chạm "Sân bay" hay "Ga tàu" trên bản đồ 3D (không phải mục danh sách, thẻ 2D hay đường dẫn), báo cáo hằng tuần 8 tuần đầu (NFR-10) | báo cáo 8/8 tuần; ≥ 50% |
| Nhiều việc trong một lần ghé (V26-58) | Trung bình số nhánh hoàn thành trong một lần ghé S30 đã tới "Tổng kết" của chủ đề 2 – 8, 30 ngày đầu (NFR-10) | ≥ 1,5 |
| Hiểu lượt chọn việc (V26-58) | Kiểm thử khả dụng 10 HV HSK 1 – 2 trên điện thoại: chạm "Ngân hàng & bưu điện", được yêu cầu "hãy đi làm thẻ ngân hàng", rồi chọn đúng việc ở lượt chọn việc và — sau nhánh đó — chào ra về ở lượt hỏi thêm, không cần giúp | ≥ 8/10 HV |

## 3. Actors & Context

- **Học viên (HV)** — mọi HV đã kích hoạt, không bị khóa của workspace (001), không cần thuộc lớp nào (V14-1, V15). Học
  tiếng Trung HSK 1 – 3, muốn nói được những câu dùng thật khi đi ăn, đi mua sắm, đi lại, ở khách sạn. Dùng điện thoại
  là chính (360–430 px, cầm dọc), cũng dùng máy tính. Đã có bản đồ thành phố S26 và nhân vật đi bộ (019), nhân vật chibi
  (011). Hôm nay chưa có chỗ luyện giao tiếp theo tình huống: phần "Đóng vai" của 014 (S18) còn ở bản nháp, chưa xây.
- **Giáo viên (GV)** — chủ workspace (D1). **Không dùng, không thấy, không sửa** Giao tiếp hằng ngày (như mọi phần Tự
  học, V15): không có màn hình GV, không thấy tiến độ của HV.
- **Hệ thống** — cung cấp bộ nội dung cố định, hiển thị hội thoại theo lượt (S30 — từ V26-58 một cuộc hội thoại rẽ
  nhánh cho mỗi chủ đề 2 – 8) và câu chuyện Nhà hàng trong phòng ăn 3D (S31), đọc câu bằng giọng đọc của thiết bị, ghi tiến độ của HV (theo tình huống, và theo chặng với câu chuyện Nhà
  hàng).
- **Nhóm sản phẩm (người viết nội dung)** — viết 21 tình huống của chủ đề 2 – 8 (từ V26-58 là 21 nhánh, cùng phần mở
  đầu, câu chuyển, lượt hỏi thêm và phần kết của 7 cuộc hội thoại) và 5 chặng cùng các đoạn nối của câu chuyện Nhà hàng theo quy tắc nội dung (§7, REQ-11); một giáo viên tiếng Trung đọc soát và chủ dự án duyệt trước khi phát
  hành (NFR-4).
- **Module 019** — sở hữu S26 (bản đồ, công trình, tên lơ lửng, nhân vật đi bộ, danh sách tương đương, bản 2D, menu
  "Chỉ đường"); 022 thêm Phố giao tiếp, 8 công trình chủ đề và một dòng menu theo REQ-2 (tác động lên câu chữ của 019 ở
  §10). Trong phòng ăn của S31, 022 dùng lại cách đi bộ của 019 (dấu đích, lộ trình tránh vật cản, giảm chuyển động) theo
  REQ-16 và REQ-21. Từ V26-57, 022 còn đổi diện mạo 7 công trình chủ đề, mở rộng bản đồ ra **ngoại ô** (con đường xuyên
  rừng, "Sân bay", "Ga tàu") và thêm 2 dòng menu theo REQ-22 – REQ-24 (tác động lên câu chữ của 019 ở §10). **Module 021** sở hữu dòng menu thứ 6 "Số may mắn". **Module 011** sở hữu nhân vật chibi của HV; các
  nhân vật của nhà hàng (phục vụ, đầu bếp, thu ngân, bạn đi cùng, khách khác) là nhân vật chibi cố định cùng phong cách,
  do 022 định nghĩa (REQ-15).

## 4. User Stories

- US-1 (P1): Là HV, tôi muốn vào một tòa nhà chủ đề trên Phố giao tiếp và học một tình huống bằng cách chọn câu trả lời
  đúng theo từng lượt, để luyện những câu sẽ dùng thật hằng ngày.
  - Why this priority: là lõi của yêu cầu; thiếu nó không có module.
  - Independent test (V26-55: dùng chủ đề Khách sạn — Nhà hàng mở S31, xem US-9; V26-58: không còn S29): HV Trần Minh
    Anh mở S26 → chạm tòa nhà "Khách sạn" (nhãn "0/3") → nhân vật đi tới cửa → S30 mở ngay, thanh trên "Khách sạn", đầu
    dòng hội thoại "Khách sạn · 酒店 jiǔdiàn", mô tả ngắn, "Đã hoàn thành 0/3 tình huống", bối cảnh chung, lễ tân chào và
    hỏi cần gì → lượt chọn việc: 3 phương án (thứ tự ngẫu nhiên), mỗi phương án kèm tên việc "Nhận phòng", "Báo phòng có
    vấn đề", "Trả phòng" → chọn câu nhận phòng → câu thành bong bóng của HV, không có dấu "Đúng" / "Chưa đúng", không tính
    lỗi → thanh trên "Nhận phòng · Khách sạn", "Lượt 1/{n}", bối cảnh của nhánh, lễ tân nói tiếp, 3 phương án (1 đúng, 2
    sai) → chọn câu đúng … → câu cuối của nhánh → dòng "Đã xong tình huống Nhận phòng · 0 lỗi" → lễ tân hỏi 还有别的事吗？ →
    lượt hỏi thêm: 2 việc còn lại + câu chào ra về → chọn câu chào → lễ tân chào lại → "Xem tổng kết".
- US-2 (P1): Là HV, khi chọn sai tôi muốn biết vì sao chưa đúng và được chọn lại, không bị "thua".
  - Why this priority: học từ lỗi là giá trị chính của cách luyện này; không có gợi ý thì HV đoán mò.
  - Independent test: câu chuyện Nhà hàng (S31), chặng 1, lượt 1 chọn 二位。 → phương án đó "Chưa đúng" và không chọn lại
    được, khung gợi ý "Chưa đúng" — "Trước lượng từ (位, 个, 杯…) số 2 nói là 两, không nói 二." → chọn 两位。 → đi tiếp;
    "Tổng kết" cuối câu chuyện có "Chặng 1 · Vào quán và gọi món: 1 lỗi". Trên S30 của chủ đề 2 – 8 cùng quy tắc.
- US-3 (P1): Là HV, tôi muốn nghe từng câu bằng giọng tiếng Trung, nghe chậm, và bật / tắt pinyin và nghĩa tiếng Việt.
  - Why this priority: giao tiếp là nghe và nói; chữ không thôi chưa đủ.
  - Independent test: điện thoại có giọng đọc tiếng Trung: "Tự động đọc" bật sẵn → câu của nhân vật kia được đọc khi
    xuất hiện; "Nghe chậm" đọc chậm hơn; tắt "Pinyin" → pinyin biến mất khỏi mọi câu, bong bóng và phương án; bật "Nghĩa"
    → nghĩa tiếng Việt hiện; mở lại S30 hoặc S31 trên cùng máy → công tắc giữ lựa chọn; máy không có giọng tiếng Trung →
    "Thiết bị của bạn chưa có giọng đọc tiếng Trung, nên chỉ hiển thị chữ.", không có "Nghe", vẫn học trọn tình huống
    hay câu chuyện.
- US-4 (P1): Là HV, hết tình huống tôi muốn xem lại câu mẫu và từ mới để ghi nhớ.
  - Why this priority: biến một lần chơi thành một lần học có thể ôn lại.
  - Independent test (V26-58: tổng kết của cả lần ghé): tiếp US-1 với 1 lỗi trong nhánh "Nhận phòng" → "Xem tổng kết" →
    "Bạn đã hoàn thành 1 tình huống ở Khách sạn!", "Số lỗi lần này: 1", dòng "Nhận phòng: 1 lỗi · Lần tốt nhất: 1 lỗi",
    "Câu mẫu" chia theo tình huống (cặp câu hỏi – câu chọn việc, rồi một cặp câu cho mỗi lượt), "Từ mới" 5 – 10 từ của
    nhánh, mỗi mục có "Nghe" → "Học lại" → lần ghé mới từ câu chào của lễ tân, ở lượt chọn việc phương án nhận phòng có
    "Đã hoàn thành · Lần tốt nhất: 1 lỗi"; "Về bản đồ" → S26 trước cửa "Khách sạn", nhãn "1/3". (Tổng kết của câu chuyện
    Nhà hàng: US-10.)
- US-5 (P1): Là HV, tôi muốn tiến độ của tôi được giữ trên mọi thiết bị và chỉ tôi thấy.
  - Why this priority: quy tắc Tự học (V15) và cô lập workspace (D1); tiến độ cho HV biết nên học gì tiếp.
  - Independent test: tiếp US-4 → S26: tòa nhà "Khách sạn" có nhãn "1/3"; máy tính của Minh Anh cũng "1/3"; học lại với
    0 lỗi → "Lần tốt nhất: 0 lỗi"; học lại với 3 lỗi → vẫn "0 lỗi"; rời giữa một nhánh → nhánh đó không đổi, các nhánh đã
    xong trước đó trong lần ghé vẫn được giữ (V26-58); Thu Hà (cùng workspace)
    thấy "0/3" và "Nhà hàng" "Chưa học"; GV mở S29 (đường dẫn cũ), S30 hay S31 bằng đường dẫn → A05; T01, T04, T11, T15, T23 – T28 không
    có gì về Giao tiếp hằng ngày.
- US-6 (P1): Là HV HSK 1 – 3, tôi muốn có nhiều nơi chốn đời sống với tình huống hợp cấp của tôi.
  - Why this priority: chủ dự án muốn "nhiều chủ đề, sáng tạo thêm kịch bản"; một chủ đề không đủ thói quen học.
  - Independent test (V26-57: 7 tòa nhà trên Phố giao tiếp + 2 nơi ở ngoại ô): lần lượt mở 9 công trình chủ đề → 6 tòa
    nhà của chủ đề 2 – 7 và cả "Sân bay" lẫn "Ga tàu" mở cuộc hội thoại S30 của chủ đề (V26-58) với lượt chọn việc có đúng
    3 việc là 3 tình huống có tên và cấp của §7 — "Sân bay" và "Ga tàu" mở cùng cuộc hội thoại "Ga tàu & sân bay" —; tòa nhà "Nhà hàng" mở S31 với câu chuyện 5 chặng của §7; mỗi
    chủ đề có ít nhất một tình huống hoặc chặng HSK 1 hoặc HSK 2.
- US-7 (P2): Là HV, tôi muốn tìm Phố giao tiếp, sân bay và ga tàu nhanh bằng "Chỉ đường" hoặc danh sách.
  - Why this priority: tiện; chạm tòa nhà trên bản đồ (US-1, US-13) đã đủ để vào.
  - Independent test (V26-57: 9 dòng, 9 mục): S26 → "Chỉ đường" → menu 9 dòng, dòng 7 "Phố giao tiếp" → nhân vật đi tới
    biển hiệu "Phố giao tiếp", không mở gì; "Chỉ đường" → dòng 8 "Sân bay" → nhân vật đi theo con đường xuyên rừng tới cửa
    nhà ga hành khách, quay về phía cửa, không mở gì; dòng 9 "Ga tàu" tương tự với cửa nhà ga tàu; danh sách tương đương /
    bản 2D có 9 mục chủ đề — 6 mục kèm "{x}/3", mục "Nhà hàng" kèm "Chưa học", "Đang học {k}/5" hoặc "Đã hoàn thành", hai
    mục "Sân bay" và "Ga tàu" cùng kèm "{x}/3" của chủ đề Ga tàu & sân bay —, chọn một mục mở ngay cuộc hội thoại S30 của
    chủ đề (S31 với "Nhà hàng").
- US-8 (P2): Là HV dùng bàn phím hay trình đọc màn hình, tôi muốn học trọn một tình huống mà không cần chuột.
  - Why this priority: không loại HV nào khỏi tính năng.
  - Independent test: chỉ dùng bàn phím + trình đọc màn hình trên S30: câu của lễ tân được thông báo kèm tên vai, tiêu
    điểm vào phương án đầu tiên, ở lượt chọn việc phím 1 chọn việc thứ nhất (tên đọc được có tên việc), trong nhánh phím
    2 chọn phương án thứ hai, "Chưa đúng" và gợi ý được đọc, chữ Hán được đọc bằng giọng
    tiếng Trung của trình đọc màn hình. (Câu chuyện Nhà hàng: US-11.)
- US-9 (P1): Là HV, khi vào Nhà hàng tôi muốn ở trong một nhà hàng 3D như thật, tự đi tới phục vụ, đầu bếp, thu ngân và
  thấy câu thoại hiện thành bong bóng chat trên đầu nhân vật, để giao tiếp như ngoài đời (V26-55).
  - Why this priority: yêu cầu V26-55 của chủ dự án; kết quả thí điểm quyết định có làm cho 7 chủ đề còn lại hay không.
  - Independent test: Minh Anh (chưa học) mở S26 → tòa nhà "Nhà hàng" có nhãn "Chưa học" → chạm → nhân vật đi tới cửa →
    S31 "Nhà hàng · 餐厅 cāntīng", "Chặng 1/5": phòng ăn 3D, nhân vật của Minh Anh và bạn đi cùng đứng trong cửa vào, phục
    vụ ở cửa có dấu chỉ "Nói chuyện", đầu bếp sau quầy bếp, thu ngân sau quầy thu ngân, khách khác đang ăn; bảng dưới
    "Chặng 1/5 · Vào quán và gọi món", bối cảnh, "Tiếp theo: nói chuyện với Phục vụ ở Cửa vào.", nút "Nói chuyện với Phục
    vụ" → chạm phục vụ → nhân vật đi tới, quay về phía phục vụ → bong bóng "Phục vụ" 欢迎光临！请问几位？ trên đầu phục vụ →
    bảng dưới "Lượt 1/5" và 3 phương án 两位。 / 两个菜。 / 二位。 (thứ tự ngẫu nhiên), mỗi phương án có "Nghe" → chọn 两位。
    → "Đúng", bong bóng "Bạn" 两位。 trên đầu nhân vật của Minh Anh → bong bóng 这边请。这是菜单，… → phục vụ dẫn hai người
    tới bàn của bạn, hai người ngồi xuống → "Lượt 2/5" … → 不客气，菜马上就来。 → "Đã xong chặng 1/5: Vào quán và gọi món"
    → phục vụ mang món ra (câu nối) → dấu chỉ trên phục vụ cho chặng 2 … → chặng 3: dấu chỉ trên đầu bếp, chạm đầu bếp →
    nhân vật đi tới quầy bếp → bong bóng trên đầu đầu bếp.
- US-10 (P1): Là HV, tôi muốn câu chuyện Nhà hàng liên tục từ lúc vào quán tới lúc ra về, được học tiếp đúng chặng đã
  dừng và xem tổng kết cả câu chuyện (V26-55).
  - Why this priority: chủ dự án muốn "một kịch bản liên tục chứ không chia session"; câu chuyện dài hơn một tình huống
    nên phải học tiếp được.
  - Independent test: xong chặng 1 – 2 → "Quay lại" (không hỏi) → S26 trước cửa "Nhà hàng", nhãn "Đang học 2/5" → trên
    máy tính mở S31: "Tiếp tục từ chặng 3/5: Trò chuyện với đầu bếp", nhân vật ngồi ở bàn của bạn, dấu chỉ trên đầu bếp,
    "Lịch sử hội thoại" có mọi câu của chặng 1 – 2 → trả lời đúng 2 lượt của chặng 3 → "Quay lại" → hộp "Rời câu chuyện?"
    → "Rời đi" → mở lại → chặng 3 từ câu đầu tiên → đi hết chặng 5 → câu cuối của phục vụ hẹn gặp lại → "Xem tổng kết":
    "Bạn đã hoàn thành câu chuyện Nhà hàng!", "Số lỗi lần này: {k}", "Lần tốt nhất: {k} lỗi", số lỗi từng chặng, "Câu
    mẫu" và "Từ mới" chia theo chặng → "Về bản đồ" → nhãn "Đã hoàn thành"; mở lại S31 → lần đi mới ở cửa vào kèm "Đã hoàn
    thành · Lần tốt nhất: {k} lỗi"; xong chặng 1 rồi "Tùy chọn" → "Bắt đầu lại từ đầu" → hộp "Bắt đầu lại từ đầu?" → "Bắt
    đầu lại" → lần đi mới ở cửa vào, nhãn vẫn "Đã hoàn thành".
- US-11 (P2): Là HV có máy không hiển thị được 3D, dùng bàn phím / trình đọc màn hình hay cần giảm chuyển động, tôi muốn
  vẫn học trọn câu chuyện Nhà hàng (V26-55).
  - Why this priority: không loại HV nào khỏi thí điểm; mọi màn hình 3D của 017 / 019 đều có bản thay thế.
  - Independent test: trình duyệt tắt 3D → S31 bản 2D: dòng "Thiết bị của bạn không hiển thị được nhà hàng 3D. Bạn vẫn
    học được đầy đủ.", hình phòng ăn với các nhân vật 2D, bong bóng trên đầu nhân vật 2D, "Nói chuyện với Phục vụ" bắt
    đầu chặng 1, học trọn 5 chặng; chỉ bàn phím + trình đọc màn hình: Tab tới "Nói chuyện với Phục vụ", Enter → "Đang đi
    tới Phục vụ…", "Đã tới Cửa vào.", câu của phục vụ được đọc kèm tên vai, phím 1 – 3 chọn phương án, "Đã xong chặng 1/5:
    Vào quán và gọi món" được đọc, tiêu điểm về "Nói chuyện với Phục vụ"; thiết bị bật giảm chuyển động → nhân vật tới
    nơi ngay, không có hoạt ảnh.
- US-12 (P1): Là HV, tôi muốn mỗi tòa nhà chủ đề trông như nơi chốn thật — nhà hàng ra nhà hàng, khách sạn ra khách sạn —
  để nhận ra ngay mình sẽ học giao tiếp ở đâu (V26-57).
  - Why this priority: yêu cầu V26-57 của chủ dự án («các mô hình 3D chỉ là các tòa nhà»); nơi chốn nhận ra được biến bản
    đồ thành một phần của bài học.
  - Independent test: Minh Anh mở S26, chọn "Chỉ đường" → "Phố giao tiếp", ở mức phóng to 50 % đi dọc phố: "Nhà hàng" có
    mái hiên đỏ, đèn lồng đỏ, biển 餐厅, hiên trước có bàn ghế và ô che, bảng thực đơn cạnh cửa; "Khách sạn" là tòa cao
    nhất phố (≥ 4 tầng, ban công), mái che trước lối vào, cửa xoay, biển 酒店; "Siêu thị & chợ" mặt kính, xe đẩy trước cửa,
    sạp chợ mái sọc với thùng hoa quả; "Trà sữa & cà phê" có cốc trà sữa lớn trên mái và ô cửa gọi đồ uống; "Đi lại & hỏi
    đường" có trạm chờ, taxi đỗ, lối xuống tàu điện ngầm, cột biển chỉ đường; "Bệnh viện & nhà thuốc" là tòa trắng có chữ
    thập đỏ, xe cứu thương, cửa hiệu thuốc chữ thập xanh; "Ngân hàng & bưu điện" có hàng cột, bậc thềm, máy ATM, hòm thư
    xanh; tên lơ lửng và nhãn tiến độ như trước → chạm bàn ngoài hiên của "Nhà hàng" → nhân vật đi tới cửa nhà hàng → S31.
- US-13 (P1): Là HV, tôi muốn đi ra ngoại ô tới một sân bay có đường băng và một nhà ga tàu có đường ray, để học chủ đề
  Ga tàu & sân bay ở đúng nơi chốn (V26-57).
  - Why this priority: yêu cầu V26-57 («đem ra ngoại ô có đường băng và nhà ga cho hành khách», «nhà ga có đường ray»);
    hai nơi cùng một chủ đề (câu trả lời 1 của chủ dự án).
  - Independent test: Minh Anh ở quảng trường thu nhỏ hết cỡ → thấy cả thị trấn, dải rừng, con đường xuyên rừng và ngoại
    ô với "Sân bay" (đường băng có vạch và đèn, máy bay đỗ, đài kiểm soát, nhà ga hành khách) và "Ga tàu" (nhà ga có đồng
    hồ, sân ga có mái che, 2 đường ray, đoàn tàu đỗ, chỗ chắn tàu), tên lơ lửng "Sân bay · 0/3" và "Ga tàu · 0/3" → chạm
    nhà ga hành khách → nhân vật đi theo con đường xuyên rừng, góc nhìn đi theo, tới cửa sau 10 – 15 giây → S30 "Ga tàu &
    sân bay" (V26-58), "Đã hoàn thành 0/3 tình huống" → "Quay lại" → S26, nhân vật trước cửa nhà ga hành khách → chạm đường băng →
    nhân vật dừng ở điểm đi được gần nhất ngoài hàng rào, không lên đường băng → chạm đoàn tàu → nhân vật đi tới cửa nhà ga
    tàu, chỉ qua đường ray ở chỗ chắn tàu → cùng cuộc hội thoại "Ga tàu & sân bay" → chọn việc mua vé tàu, học xong nhánh "Mua vé tàu", chào ra
    về → "Về bản đồ" → S26 trước cửa nhà ga tàu; cả "Sân bay" và "Ga tàu" hiện "1/3".
- US-14 (P1): Là HV, tôi muốn bấm một lần là vào thẳng chủ đề, nói với nhân vật mình đến để làm gì rồi cuộc hội thoại đi
  theo việc đó, và làm thêm việc khác trong cùng lần ghé, như một câu chuyện liền mạch (V26-58).
  - Why this priority: yêu cầu V26-58 của chủ dự án («tôi bấm 1 phát là vào ngân hàng luôn và là một câu truyện thống
    nhất»); bỏ bước chọn tình huống làm cách học giống đời thật hơn.
  - Independent test: Minh Anh (chưa học) chạm "Ngân hàng & bưu điện" (nhãn "0/3") → nhân vật đi tới cửa → S30 mở ngay
    (không có màn hình chọn tình huống), nhân viên ngân hàng: 您好，请问您要办什么业务？ → lượt chọn việc: 3 câu (đổi tiền / làm
    thẻ / gửi bưu kiện, thứ tự ngẫu nhiên, mỗi câu kèm tên việc), không câu nào sai → chọn câu làm thẻ → nhánh "Làm thẻ
    ngân hàng" (1 lỗi) → "Đã xong tình huống Làm thẻ ngân hàng · 1 lỗi" → 还有别的事吗？ → lượt hỏi thêm: câu đổi tiền, câu
    gửi bưu kiện, câu chào ra về → chọn gửi bưu kiện → nhân viên ngân hàng chỉ sang quầy bưu điện, nhân vật bên phải đổi
    thành "Nhân viên bưu điện · 工作人员 gōngzuò rényuán" → nhánh "Gửi bưu kiện" giữa chừng (2 lượt đúng) → "Quay lại" →
    hộp "Rời cuộc hội thoại?" → "Rời đi" → S26 trước cửa ngân hàng, nhãn "1/3" (làm thẻ được giữ, gửi bưu kiện không) →
    vào lại → lần ghé mới từ câu chào, phương án làm thẻ có "Đã hoàn thành · Lần tốt nhất: 1 lỗi" và vẫn chọn được (học
    lại).

## 5. Functional Requirements

### REQ-1: Access and full-window screens — Quyền truy cập và màn hình toàn cửa sổ (S29, S30, S31)

<!-- Story: US-1, US-5, US-9, US-14 · Priority: P1 · Screens: S29, S30, S31, S26, A01, A05 · Sửa 2026-11-26 (V26-58): AC-1.1, AC-1.3, AC-1.6 — S29 không còn hiển thị -->

- AC-1.1: WHEN HV mở S30 hoặc S31 THE SYSTEM SHALL hiển thị màn hình đó ở chế độ toàn cửa sổ — không có thanh tab, thanh bên, thanh đầu trang của HV hay nút giỏ hàng "Cửa hàng" — với nút "Quay lại" ở góc trên bên trái, trong đó S29 không bao giờ được hiển thị và mọi lần mở S29 được chuyển tiếp theo AC-3.1 (chủ đề 2 – 8) hoặc AC-14.2 (Nhà hàng).
- AC-1.2: THE SYSTEM SHALL cho mọi tài khoản HV đã kích hoạt và không bị khóa dùng S29, S30 và S31 với cùng nội dung và chức năng, không đòi hỏi thuộc lớp nào và không phụ thuộc lớp, giáo trình, trạng thái lớp hay Kho tự học (016) của workspace.
- AC-1.3: IF người chưa đăng nhập mở S29, S30 hoặc S31 (kể cả qua đường dẫn trực tiếp) THEN THE SYSTEM SHALL chuyển đến A01 và, sau khi đăng nhập thành công bằng tài khoản HV, mở lại đúng màn hình đã yêu cầu — S29 hay S30 của chủ đề 2 – 8 mở S30 với một lần ghé mới từ câu đầu tiên của phần mở đầu (AC-3.1, AC-3.4, AC-25.1), S31 mở theo AC-14.3 hoặc AC-14.4.
- AC-1.4: IF tài khoản GV mở S29, S30 hoặc S31 (kể cả qua đường dẫn trực tiếp) THEN THE SYSTEM SHALL hiển thị A05 "Không tìm thấy nội dung bạn yêu cầu." và không hiển thị chủ đề, tình huống, câu chuyện, lời thoại hay tiến độ nào.
- AC-1.5: IF HV mở S29 của một chủ đề hoặc S30 của một tình huống không có trong bảng "Chủ đề và tình huống" (§7) THEN THE SYSTEM SHALL hiển thị A05 "Không tìm thấy nội dung bạn yêu cầu."
- AC-1.6: IF không tải được lời thoại hoặc tiến độ của cuộc hội thoại trên S30, hay nội dung hoặc tiến độ câu chuyện của S31 THEN THE SYSTEM SHALL hiển thị "Không tải được nội dung. Vui lòng thử lại." kèm nút "Thử lại", và không hiển thị trạng thái "Chưa học", "Đã hoàn thành 0/3 tình huống", lượt chọn việc thiếu dấu "Đã hoàn thành" của nhánh đã hoàn thành, lời thoại thay thế hay một lần đi mới từ chặng 1 thay cho phần không tải được.

### REQ-2: Phố giao tiếp on the city map — Phố giao tiếp và các công trình chủ đề trên S26

<!-- Story: US-1, US-5, US-7, US-9, US-13, US-14 · Priority: P1 (AC-2.6, AC-2.7: P2) · Screens: S26, S30, S31 · Sửa 2026-11-18 (V26-57): AC-2.1 – AC-2.6, AC-2.8 — Phố giao tiếp còn 7 công trình, chủ đề 8 là "Sân bay" và "Ga tàu" ở ngoại ô, menu 9 dòng · Sửa 2026-11-26 (V26-58): AC-2.2 – AC-2.5, AC-2.7 — chạm công trình mở thẳng cuộc hội thoại S30, không còn S29 -->

- AC-2.1: WHILE S26 (019) đang mở trên thiết bị hiển thị được hình 3D THE SYSTEM SHALL hiển thị "Phố giao tiếp" — 7 công trình chủ đề của chủ đề 1 – 7 trong bảng "Chủ đề và tình huống" (§7), mỗi chủ đề đúng một tòa nhà, đứng dọc cùng một con phố của thị trấn, bên ngoài công viên trung tâm và lô Khu trò chơi (019 §7), cửa ra vào quay ra con phố đó, cùng một biển hiệu ghi nguyên văn "Phố giao tiếp" ở đầu phố gần công viên trung tâm hơn — ở cùng vị trí cho mọi HV và mọi workspace, trong đó chủ đề 8 "Ga tàu & sân bay" không có tòa nhà trên Phố giao tiếp mà có hai công trình "Sân bay" và "Ga tàu" ở ngoại ô theo REQ-23.
- AC-2.2: THE SYSTEM SHALL hiển thị ngay phía trên mỗi công trình chủ đề #8 – #16 (§7) tên lơ lửng của công trình — tên chủ đề với 7 công trình của Phố giao tiếp, "Sân bay" và "Ga tàu" với hai công trình ở ngoại ô — kèm nhãn tiến độ — với chủ đề 2 – 8 nhãn "{x}/3", x là số tình huống của chủ đề đó HV đã hoàn thành — từ V26-58 là số nhánh của cuộc hội thoại của chủ đề (REQ-25), mỗi nhánh là một tình huống của §7 — (REQ-10), kể cả "0/3", cùng một nhãn trên cả "Sân bay" và "Ga tàu"; với chủ đề Nhà hàng nhãn trạng thái câu chuyện của AC-14.1 — không chồng lên tên lơ lửng nào khác theo quy tắc của 019 AC-4.6, trong đó các công trình chủ đề đứng sau mọi công trình của 019 và 021 trong thứ tự nâng tên, theo thứ tự #8 – #16 của §7.
- AC-2.3: WHEN HV chạm hoặc nhấp một công trình chủ đề trên S26 — kể cả "Sân bay", "Ga tàu" và mọi phần chọn được của công trình (§7 bảng "Diện mạo công trình chủ đề") — mà không kéo quá 10 px THE SYSTEM SHALL cho nhân vật của HV đi tới điểm trước cửa của công trình đó và làm nổi bật công trình trong lúc đi theo 019 AC-12.6, rồi — khi nhân vật tới nơi, hoặc ngay khi nhân vật đã đứng tại đó — mở ngay S30 với một lần ghé mới của cuộc hội thoại của chủ đề đó (REQ-25) — cuộc hội thoại "Ga tàu & sân bay" với "Sân bay" và "Ga tàu" —, hoặc S31 khi đó là công trình "Nhà hàng", không qua màn hình chọn tình huống, màn hình đang tải hay sảnh chờ.
- AC-2.4: THE SYSTEM SHALL có mỗi công trình chủ đề #8 – #16 (§7) là một mục của danh sách tương đương (019 AC-11.1) và một thẻ của bản 2D (019 AC-11.3) của S26, đứng sau mọi công trình của 019 và 021 theo thứ tự của §7, gồm tên lơ lửng của công trình, mô tả ngắn của §7 và nhãn tiến độ của AC-2.2, trong đó chọn mục hay thẻ đó mở ngay S30 với một lần ghé mới của cuộc hội thoại của chủ đề (REQ-25) — S31 với chủ đề Nhà hàng, cuộc hội thoại "Ga tàu & sân bay" với "Sân bay" và "Ga tàu" — mà không cần nhân vật đi tới.
- AC-2.5: WHEN S26 mở do HV quay lại từ S30 (AC-3.6, AC-9.5, AC-10.3) hoặc từ S31 (AC-14.5, AC-14.6, AC-20.4) THE SYSTEM SHALL đặt nhân vật của HV đứng tại điểm trước cửa của công trình chủ đề đã mở màn hình đó — với cuộc hội thoại "Ga tàu & sân bay" là công trình "Sân bay" hay "Ga tàu" mà HV đã chạm hoặc chọn để mở nó, kể cả sau "Học lại", và là "Sân bay" khi S30 đó không được mở từ một trong hai công trình (ví dụ qua đường dẫn trực tiếp) —, quay lưng về phía cửa, ở góc nhìn ban đầu của 019 (mức phóng to 50 %, nhân vật ở giữa cửa sổ), hiển thị nhãn tiến độ mới nhất (AC-2.2) của mọi công trình chủ đề và đặt tiêu điểm vào công trình đó — hoặc vào mục của danh sách tương đương hay thẻ của bản 2D khi S30 hay S31 được mở từ đó.
- AC-2.6: WHEN HV mở menu "Chỉ đường" (019 REQ-14) THE SYSTEM SHALL hiển thị trong menu 9 dòng — 5 điểm đến của 019 theo thứ tự của 019, dòng "Số may mắn" của 021, dòng thứ 7 có biểu tượng 3D của đầu Phố giao tiếp (biển hiệu "Phố giao tiếp" cùng ít nhất 2 công trình chủ đề phía sau) và tên ngắn "Phố giao tiếp", rồi dòng thứ 8 "Sân bay" và dòng thứ 9 "Ga tàu" của REQ-24, mọi biểu tượng theo đúng quy tắc của 019 AC-14.7, AC-14.8 — và chứa đủ 9 dòng không cần cuộn ở mọi cửa sổ rộng 360 – 1920 px và cao 640 – 1080 px.
- AC-2.7: WHEN HV chọn dòng "Phố giao tiếp" trong menu "Chỉ đường" THE SYSTEM SHALL cho nhân vật đi tới điểm đầu phố — điểm của mặt đi được ngay trước biển hiệu "Phố giao tiếp" — như một điểm đến loại địa điểm của 019 REQ-15, không làm nổi bật công trình nào, và tới nơi thì dừng mà không mở S30 hay S31 nào.
- AC-2.8: THE SYSTEM SHALL đặt Phố giao tiếp sao cho, ở tốc độ đi của nhân vật theo 019 AC-12.7, quãng đường từ điểm xuất phát giữa quảng trường tới điểm trước cửa của công trình chủ đề xa nhất trên Phố giao tiếp mất không quá 8 giây — "Sân bay" và "Ga tàu" ở ngoại ô theo AC-23.6.

### REQ-3: Topic entry without a situation picker — Vào thẳng cuộc hội thoại của chủ đề (S29 thôi hiển thị)

<!-- Story: US-1, US-5, US-6, US-14 · Priority: P1 · Screens: S30, S29 (chỉ chuyển tiếp), S26 · Sửa 2026-11-26 (V26-58): AC-3.1 – AC-3.6 — trước V26-58 REQ-3 là màn hình chủ đề S29 với 3 thẻ tình huống -->

> V26-55: REQ-3 chỉ còn áp dụng cho 7 chủ đề 2 – 8; S29 của chủ đề Nhà hàng mở S31 (AC-14.2).
> V26-58: S29 không còn hiển thị; chạm công trình chủ đề 2 – 8 mở thẳng cuộc hội thoại trên S30 (REQ-25, REQ-26). Các AC
> dưới đây thay nội dung cũ của S29 (thẻ tình huống, "Bắt đầu" / "Học lại", bố cục thẻ) bằng hành vi tương ứng trên S30.

- AC-3.1: IF HV mở S29 của một chủ đề 2 – 8, kể cả qua đường dẫn cũ, dấu trang hay đường dẫn trực tiếp THEN THE SYSTEM SHALL mở thay cho nó S30 của chủ đề đó với một lần ghé mới từ câu đầu tiên của phần mở đầu (AC-25.1), và không hiển thị màn hình chọn tình huống, thẻ tình huống hay nút "Bắt đầu" theo tình huống nào.
- AC-3.2: WHEN một lần ghé trên S30 bắt đầu THE SYSTEM SHALL hiển thị ở đầu dòng hội thoại, trước bối cảnh chung, tên chủ đề (§7), tên tiếng Trung của chủ đề bằng chữ Hán giản thể kèm pinyin có dấu thanh, mô tả ngắn của chủ đề và dòng "Đã hoàn thành {x}/3 tình huống" (REQ-10).
- AC-3.3: THE SYSTEM SHALL cho HV chọn ở lượt chọn việc và lượt hỏi thêm (REQ-26) mọi nhánh của chủ đề theo bất kỳ thứ tự nào, không khóa nhánh nào — kể cả nhánh đã "Đã hoàn thành" ở một lần ghé trước (học lại) —, trong đó mỗi nhánh được học nhiều nhất một lần trong một lần ghé.
- AC-3.4: IF HV mở S30 của một tình huống của chủ đề 2 – 8 (ví dụ tình huống 7.2 của §7) qua đường dẫn cũ, dấu trang hay đường dẫn trực tiếp THEN THE SYSTEM SHALL mở S30 của chủ đề đó với một lần ghé mới từ câu đầu tiên của phần mở đầu (AC-25.1), không bắt đầu thẳng vào nhánh của tình huống đó.
- AC-3.5: WHERE nhánh của một phương án ở lượt chọn việc hay lượt hỏi thêm đã "Đã hoàn thành" (REQ-10) THE SYSTEM SHALL hiển thị trên phương án đó dấu "Đã hoàn thành · Lần tốt nhất: {b} lỗi", nhận ra được không chỉ dựa vào màu, và vẫn cho chọn phương án đó.
- AC-3.6: WHEN HV chọn "Quay lại" trên S30 của chủ đề 2 – 8 (kể cả khi S30 được mở qua đường dẫn trực tiếp) mà không có nhánh đang diễn ra nào đã có lượt được trả lời đúng (AC-10.3), hoặc dùng thao tác quay lại của trình duyệt / điện thoại khi S30 được mở từ S26 THE SYSTEM SHALL mở S26 "Giải trí" (019) theo AC-2.5 ngay, không hỏi, và giữ mọi nhánh đã xong trong lần ghé.

### REQ-4: Scene player layout — Bố cục màn hình tình huống (S30)

<!-- Story: US-1, US-14 · Priority: P1 · Screens: S30, S10 (011) · Sửa 2026-11-26 (V26-58): AC-4.1 – AC-4.3 -->

> V26-55: S30 chỉ còn dùng cho 21 tình huống của chủ đề 2 – 8 (AC-14.2); bố cục của câu chuyện Nhà hàng là S31 (REQ-15 – REQ-18).
> V26-58: S30 là màn hình của cuộc hội thoại liên tục của mỗi chủ đề 2 – 8 (REQ-25), không còn của từng tình huống riêng.

- AC-4.1: WHEN S30 của một chủ đề mở THE SYSTEM SHALL hiển thị ở thanh trên nút "Quay lại", dòng "{tên chủ đề}" — trong lúc một nhánh đang diễn ra (§7) là "{tên tình huống} · {tên chủ đề}" với tên tình huống của nhánh đó —, tiến độ "Lượt {i}/{n}" chỉ trong lúc một nhánh đang diễn ra — n là số lượt của HV trong nhánh (không tính lượt chọn việc và lượt hỏi thêm), i là số thứ tự của lượt HV đầu tiên của nhánh chưa được trả lời đúng, hoặc n khi mọi lượt của nhánh đã được trả lời đúng — và các công tắc "Pinyin", "Nghĩa" (REQ-7) và "Tự động đọc" (REQ-8).
- AC-4.2: THE SYSTEM SHALL hiển thị trên S30 một cảnh 2D gồm hình minh họa nơi chốn của chủ đề (§7) làm nền, nhân vật chibi của HV (nhân vật đã lưu theo 011 với mọi trang bị đang mặc, hoặc nhân vật mặc định của 011) đứng bên trái kèm nhãn "Bạn · {vai của HV}" — vai của HV trong phần mở đầu theo bảng "Mở đầu cuộc hội thoại", trong nhánh theo tình huống (§7) —, và nhân vật kia đang nói chuyện với HV — nhân vật mở đầu trong phần mở đầu, nhân vật của nhánh trong nhánh đó và từ đó tới khi một nhân vật khác nói (§7) — đứng bên phải kèm nhãn "{vai} · {tên vai bằng chữ Hán} {pinyin}" (ví dụ "Phục vụ · 服务员 fúwùyuán"), đổi sang nhân vật mới cùng nhãn mới ngay khi câu đầu tiên của nhân vật đó xuất hiện.
- AC-4.3: THE SYSTEM SHALL hiển thị bối cảnh chung của cuộc hội thoại (§7) ngay sau phần đầu của AC-3.2 và bối cảnh của mỗi nhánh ngay trước câu đầu tiên của kịch bản nhánh đó, rồi mỗi câu đã tới trong một bong bóng theo thứ tự — câu của nhân vật kia ở bên trái kèm tên vai, câu của HV ở bên phải — tự cuộn để câu mới nhất và các phương án đang chờ luôn nhìn thấy được, và cho HV cuộn lên xem lại mọi câu đã qua của lần ghé đó.
- AC-4.4: THE SYSTEM SHALL đặt cảnh 2D bên trái và dòng hội thoại cùng các phương án bên phải, cùng trải hết chiều rộng cửa sổ, khi cửa sổ rộng từ 1024 px, và đặt cảnh 2D phía trên (cao 25 – 40 % chiều cao cửa sổ), dòng hội thoại ở giữa và các phương án ở cạnh dưới cửa sổ khi cửa sổ hẹp hơn 1024 px.
- AC-4.5: IF không tải được nhân vật đã lưu của HV hoặc hình minh họa nơi chốn THEN THE SYSTEM SHALL vẫn mở tình huống — với nhân vật mặc định của 011, hoặc một nền trơn thay cho hình minh họa — và giữ mọi chức năng của S30.

### REQ-5: Turn-by-turn dialogue — Hội thoại theo lượt

<!-- Story: US-1 · Priority: P1 · Screens: S30 · Sửa 2026-11-26 (V26-58): AC-5.1, AC-5.2, AC-5.4 -->

> V26-55: REQ-5 áp dụng cho S30 và — theo AC-17.5, trừ AC-5.4 — cho mỗi chặng của câu chuyện Nhà hàng trên S31.

- AC-5.1: WHEN một lần học bắt đầu — trên S30 là một lần ghé (REQ-25) — THE SYSTEM SHALL hiển thị lần lượt các câu của kịch bản (§7) theo đúng thứ tự — trên S30 là phần mở đầu, các nhánh HV chọn kèm câu chuyển, các lượt hỏi thêm và phần kết theo REQ-25 —, mỗi câu gồm chữ Hán giản thể và — theo các công tắc của REQ-7 — pinyin có dấu thanh và nghĩa tiếng Việt, và dừng ở mỗi lượt của HV cho tới khi HV chọn đúng câu trả lời của lượt đó, hoặc chọn một phương án ở lượt chọn việc hay lượt hỏi thêm (REQ-26).
- AC-5.2: WHEN tới một lượt của HV trong một nhánh của S30 hay trong một chặng của S31 THE SYSTEM SHALL hiển thị lời nhắc tiếng Việt của lượt đó (khi kịch bản có — §7) và đúng 3 phương án trả lời của lượt (1 câu đúng, 2 câu sai), mỗi phương án là một nút gồm chữ Hán và — theo công tắc — pinyin và nghĩa, với thứ tự 3 phương án được xáo ngẫu nhiên ở mỗi lần học.
- AC-5.3: WHEN câu kế tiếp của kịch bản là câu của nhân vật kia THE SYSTEM SHALL hiển thị câu đó 0,8 – 1,5 giây sau khi câu trước xuất hiện — câu đầu tiên của kịch bản thì ngay khi lần học bắt đầu — hoặc, khi "Tự động đọc" đang bật và thiết bị có giọng đọc tiếng Trung Phổ thông, ngay sau khi câu trước được đọc xong.
- AC-5.4: WHEN câu cuối của kịch bản (§7) — trên S30 là câu kết cuối cùng của phần kết của lần ghé (AC-25.4) — đã hiển thị THE SYSTEM SHALL hiển thị nút "Xem tổng kết" ở chỗ của các phương án.
- AC-5.5: THE SYSTEM SHALL không kết thúc lần học là "thất bại", không giới hạn thời gian của lượt hay của lần học, và không giới hạn số lần HV chọn trong một lượt ngoài việc phương án đã chọn sai không chọn lại được (AC-6.2).

### REQ-6: Choosing a reply, hints and mistakes — Chọn câu trả lời, gợi ý và lỗi

<!-- Story: US-1, US-2 · Priority: P1 · Screens: S30 -->

> V26-55: REQ-6 áp dụng cho S30 và — theo AC-17.5 — cho mỗi lượt của câu chuyện Nhà hàng trên S31.
> V26-58: trên S30, REQ-6 áp dụng cho mọi lượt trong một nhánh; lượt chọn việc và lượt hỏi thêm theo REQ-26 (mọi phương án đều được chấp nhận, không có gợi ý, không tính lỗi).

- AC-6.1: WHEN HV chọn phương án đúng của một lượt THE SYSTEM SHALL đánh dấu phương án đó "Đúng" bằng một dấu hiệu nhìn thấy được không chỉ dựa vào màu trong 0,5 – 1 giây và bỏ khung gợi ý (nếu có), rồi thêm câu đó vào dòng hội thoại là câu của HV, bỏ các phương án của lượt và tiếp tục kịch bản theo AC-5.3.
- AC-6.2: WHEN HV chọn một phương án sai THE SYSTEM SHALL đánh dấu phương án đó "Chưa đúng" bằng một dấu hiệu nhìn thấy được không chỉ dựa vào màu, không cho chọn lại phương án đó trong lượt này, hiển thị khung gợi ý gồm tiêu đề "Chưa đúng" và gợi ý tiếng Việt riêng của phương án đó (§7), và giữ các phương án còn lại để HV chọn tiếp.
- AC-6.3: WHEN HV chọn phương án sai thứ hai trong cùng một lượt THE SYSTEM SHALL thay nội dung khung gợi ý bằng gợi ý của phương án vừa chọn, để lại đúng một phương án còn chọn được.
- AC-6.4: THE SYSTEM SHALL tính mỗi lần HV chọn một phương án sai là một lỗi của lần học — nhiều nhất 2 lỗi mỗi lượt — và cho HV đi tiếp như nhau dù có bao nhiêu lỗi.
- AC-6.5: WHILE phương án đúng của một lượt đã được chọn THE SYSTEM SHALL bỏ qua mọi lần chạm hay phím tiếp theo vào các phương án của lượt đó, để mỗi lượt có đúng một câu trả lời của HV trong dòng hội thoại và không có lỗi nào được tính thêm.

### REQ-7: Pinyin and meaning — Hiện / ẩn pinyin và nghĩa tiếng Việt

<!-- Story: US-3 · Priority: P1 (AC-7.3: P2) · Screens: S30 -->

> V26-55: REQ-7 áp dụng cho S30 và — theo AC-17.5 — cho bong bóng, "Lịch sử hội thoại" và phương án của S31.

- AC-7.1: THE SYSTEM SHALL hiển thị pinyin ngay dưới chữ Hán của mọi câu trong dòng hội thoại và mọi phương án chỉ khi công tắc "Pinyin" bật, và nghĩa tiếng Việt dưới câu hay phương án đó chỉ khi công tắc "Nghĩa" bật, áp dụng ngay khi HV đổi công tắc cho mọi câu đã hiển thị và mọi phương án đang chờ.
- AC-7.2: WHEN HV mở S30 hoặc S31 lần đầu trên một thiết bị THE SYSTEM SHALL bật sẵn "Pinyin" và tắt sẵn "Nghĩa", và ở các lần mở S30 hay S31 sau trên thiết bị đó dùng lựa chọn gần nhất của HV — chung cho mọi tình huống và cho câu chuyện Nhà hàng.
- AC-7.3: WHILE công tắc "Nghĩa" tắt THE SYSTEM SHALL hiển thị ở mỗi câu của dòng hội thoại nút "Xem nghĩa" để hiện nghĩa tiếng Việt của riêng câu đó mà không đổi công tắc.

### REQ-8: Listening with the device voice — Nghe bằng giọng đọc của thiết bị

<!-- Story: US-3 · Priority: P1 (AC-8.6: P2) · Screens: S30 -->

> V26-55: REQ-8 áp dụng cho S30 và — theo AC-17.5 — cho bong bóng, câu nối và "Lịch sử hội thoại" của S31; "Nghe" của phương án trên S31 theo AC-18.2.
> V26-58: trên S30, REQ-8 áp dụng cho mọi câu của cuộc hội thoại — kể cả phần mở đầu, câu chuyển, câu hỏi thêm, câu HV chọn ở lượt chọn việc và lượt hỏi thêm, và phần kết (AC-26.5).

- AC-8.1: WHERE thiết bị có giọng đọc tiếng Trung Phổ thông THE SYSTEM SHALL hiển thị ở mỗi câu của dòng hội thoại nút "Nghe" (đọc chữ Hán của câu ở tốc độ bình thường) và nút "Nghe chậm" (đọc ở tốc độ bằng 0,6 lần tốc độ bình thường), dùng giọng đọc tiếng Trung Phổ thông của chính thiết bị — ưu tiên giọng của Trung Quốc đại lục, không bao giờ dùng giọng tiếng Quảng Đông.
- AC-8.2: WHEN HV chọn "Nghe" hoặc "Nghe chậm" khi một câu khác đang được đọc THE SYSTEM SHALL dừng câu đang đọc rồi đọc câu vừa chọn, để mỗi lúc chỉ có một câu được đọc.
- AC-8.3: WHILE công tắc "Tự động đọc" bật và thiết bị có giọng đọc tiếng Trung Phổ thông THE SYSTEM SHALL tự đọc ở tốc độ bình thường mỗi câu mới của nhân vật kia ngay khi câu đó xuất hiện và câu HV vừa chọn đúng ngay khi câu đó được thêm vào dòng hội thoại, với công tắc này bật sẵn ở lần mở S30 hay S31 đầu tiên trên thiết bị và giữ lựa chọn gần nhất của HV trên thiết bị đó, chung cho S30 và S31.
- AC-8.4: IF thiết bị không có giọng đọc tiếng Trung Phổ thông THEN THE SYSTEM SHALL không hiển thị "Nghe", "Nghe chậm" và "Tự động đọc", hiển thị trên S30 hoặc S31 dòng "Thiết bị của bạn chưa có giọng đọc tiếng Trung, nên chỉ hiển thị chữ." và vẫn cho HV học trọn tình huống hay câu chuyện bằng chữ.
- AC-8.5: WHEN HV chọn một phương án, chọn "Xem tổng kết" hoặc rời S30 hay S31 THE SYSTEM SHALL dừng ngay câu đang được đọc (nếu có) và chỉ đọc tiếp theo AC-8.2 hoặc AC-8.3.
- AC-8.6: IF việc đọc một câu thất bại THEN THE SYSTEM SHALL hiển thị cạnh câu đó "Không đọc được câu này. Hãy thử lại." và vẫn cho HV học tiếp.

### REQ-9: End-of-visit review — Tổng kết lần ghé (S30)

<!-- Story: US-4 · Priority: P1 · Screens: S30, S26 · Sửa 2026-11-26 (V26-58): AC-9.1 – AC-9.3, AC-9.5 — một "Tổng kết" cho cả lần ghé, thay cho tổng kết từng tình huống -->

> V26-55: REQ-9 chỉ còn áp dụng cho 21 tình huống của chủ đề 2 – 8; tổng kết câu chuyện Nhà hàng theo REQ-20.
> V26-58: "Tổng kết" mở sau phần kết của lần ghé và gồm mọi nhánh đã xong trong lần ghé đó.

- AC-9.1: WHEN HV chọn "Xem tổng kết" THE SYSTEM SHALL hiển thị trên S30 phần "Tổng kết" gồm dòng "Bạn đã hoàn thành {n} tình huống ở {tên chủ đề}!" (n = số nhánh đã xong trong lần ghé), dòng "Số lỗi lần này: {k}" (k = tổng số lỗi của các nhánh đó) và cho mỗi nhánh đã xong trong lần ghé, theo thứ tự đã học, một dòng "{tên tình huống}: {k} lỗi · Lần tốt nhất: {b} lỗi" với "Lần tốt nhất" tính cả lần ghé này (REQ-10).
- AC-9.2: THE SYSTEM SHALL hiển thị trong "Tổng kết" mục "Câu mẫu" chia theo các nhánh đã xong trong lần ghé, theo thứ tự đã học — mỗi phần có tiêu đề là tên tình huống — gồm câu HV đã chọn để vào nhánh kèm câu hỏi của nhân vật kia ngay trước nó, rồi câu trả lời đúng của mọi lượt của HV trong nhánh, mỗi câu kèm câu của nhân vật kia đứng ngay trước nó trong kịch bản nhánh (nếu có) với tên vai, trong đó mọi câu đều có chữ Hán, pinyin và nghĩa tiếng Việt không phụ thuộc công tắc của REQ-7.
- AC-9.3: THE SYSTEM SHALL hiển thị trong "Tổng kết" mục "Từ mới" gồm từ mới của phần mở đầu (khi có — AC-11.9) dưới tiêu đề "Mở đầu", rồi 5 – 10 từ của mỗi nhánh đã xong trong lần ghé dưới tiêu đề là tên tình huống, mỗi phần theo thứ tự của §7, mỗi từ có chữ Hán, pinyin và nghĩa tiếng Việt.
- AC-9.4: WHERE thiết bị có giọng đọc tiếng Trung Phổ thông THE SYSTEM SHALL hiển thị nút "Nghe" ở mỗi câu của "Câu mẫu" và mỗi từ của "Từ mới", đọc theo AC-8.1 và AC-8.2.
- AC-9.5: THE SYSTEM SHALL hiển thị trong "Tổng kết" nút "Học lại" (một lần ghé mới của cùng chủ đề từ câu đầu tiên của phần mở đầu, thứ tự phương án được xáo lại) và nút "Về bản đồ" (mở S26 theo AC-2.5), và không hiển thị nút "Tình huống tiếp theo" hay "Về chủ đề".

### REQ-10: Progress — Tiến độ của HV

<!-- Story: US-5, US-14 · Priority: P1 (AC-10.3: P2) · Screens: S30, S26 · Sửa 2026-11-26 (V26-58): AC-10.1 – AC-10.5 — tiến độ ghi theo nhánh, rời giữa nhánh vẫn giữ các nhánh đã xong -->

> V26-55: REQ-10 chỉ còn áp dụng cho 21 tình huống của chủ đề 2 – 8; tiến độ câu chuyện Nhà hàng theo REQ-19.
> V26-58: mỗi nhánh của cuộc hội thoại là một tình huống; tiến độ vẫn ghi theo tình huống, nên tiến độ đã có trước V26-58 được giữ nguyên.

- AC-10.1: WHEN câu cuối của một nhánh hiển thị trong một lần ghé THE SYSTEM SHALL ghi nhận cho HV tình huống của nhánh đó là "Đã hoàn thành" cùng số lỗi của nhánh trong lần ghé, đặt "Lần tốt nhất" bằng số lỗi nhỏ nhất của mọi lần hoàn thành tình huống đó — kể cả các lần hoàn thành đã ghi trước V26-58 —, và không bao giờ đưa một tình huống đã hoàn thành về "Chưa học".
- AC-10.2: IF HV rời S30 — bằng "Quay lại", thao tác quay lại, "Rời đi", tải lại, đóng ứng dụng hay đăng xuất — khi một nhánh đang diễn ra mà câu cuối của nó chưa hiển thị THEN THE SYSTEM SHALL không ghi nhận gì về nhánh đó kể cả lỗi của nó, giữ nguyên trạng thái và "Lần tốt nhất" trước đó của tình huống đó, giữ mọi nhánh đã xong trước đó trong cùng lần ghé, và bắt đầu lần mở S30 kế tiếp bằng một lần ghé mới từ câu đầu tiên của phần mở đầu.
- AC-10.3: WHEN HV chọn "Quay lại" trên S30 khi đã trả lời đúng ít nhất một lượt của nhánh đang diễn ra và câu cuối của nhánh đó chưa hiển thị THE SYSTEM SHALL hiển thị hộp "Rời cuộc hội thoại?" với dòng "Phần đang học của tình huống này sẽ không được lưu. Các tình huống đã xong vẫn được giữ." và hai nút "Ở lại", "Rời đi", và chỉ mở S26 (AC-2.5) khi HV chọn "Rời đi".
- AC-10.4: THE SYSTEM SHALL hiển thị cùng một tiến độ của HV — trạng thái và "Lần tốt nhất" của từng tình huống, "Đã hoàn thành {x}/3 tình huống", dấu "Đã hoàn thành · Lần tốt nhất: {b} lỗi" ở lượt chọn việc và lượt hỏi thêm (AC-3.5) và nhãn "{x}/3" — trên mọi thiết bị của HV từ lần mở hoặc tải lại kế tiếp của S26 hay S30.
- AC-10.5: IF không lưu được kết quả của một nhánh đã xong THEN THE SYSTEM SHALL vẫn cho HV học tiếp lần ghé và xem "Tổng kết", hiển thị "Chưa lưu được kết quả lần này. Đang thử lại…", tự thử lại trong lúc S30 còn mở và bỏ dòng đó ngay khi lưu được.

### REQ-11: Built-in content — Nội dung cố định 8 chủ đề (chủ đề 2 – 8: cuộc hội thoại 3 nhánh; Nhà hàng: câu chuyện 5 chặng)

<!-- Story: US-6, US-14 · Priority: P1 · Screens: S30, S31, T23–T28 · Sửa 2026-11-26 (V26-58): AC-11.1 – AC-11.4; mới AC-11.9, AC-11.10 -->

> V26-55: chủ đề Nhà hàng là một câu chuyện 5 chặng thay cho 3 tình huống (AC-11.1, AC-11.6, AC-11.8).
> V26-58: mỗi chủ đề 2 – 8 là một cuộc hội thoại — phần mở đầu chung, 3 nhánh là 3 tình huống đã có, lượt hỏi thêm, phần kết (AC-11.1, AC-11.2, AC-11.9, AC-11.10).

- AC-11.1: THE SYSTEM SHALL cung cấp đúng 8 chủ đề với tên, tên tiếng Trung và mô tả ngắn của bảng "Chủ đề và tình huống" (§7) — mỗi chủ đề 2 – 8 đúng một cuộc hội thoại gồm phần mở đầu, đúng 3 nhánh là 3 tình huống với tên, tên tiếng Trung, cấp HSK, vai, mục tiêu và trình tự hoạt động của bảng đó, lượt hỏi thêm và phần kết theo bảng "Mở đầu cuộc hội thoại" (§7), chủ đề Nhà hàng đúng một câu chuyện 5 chặng của bảng "Câu chuyện Nhà hàng" (§7) —, giống nhau cho mọi workspace và mọi HV.
- AC-11.2: THE SYSTEM SHALL có cho mỗi nhánh (tình huống) của chủ đề 2 – 8 một bối cảnh 1 – 2 câu tiếng Việt, một câu chọn việc, một câu chọn việc nối tiếp (có thể trùng câu chọn việc) và một kịch bản nhánh 5 – 12 câu — không tính câu chọn việc và câu chuyển —, trong đó 2 – 6 lượt của HV, theo đúng trình tự hoạt động của tình huống (§7) với bước đầu tiên có thể do câu chọn việc đảm nhận, mỗi câu và mỗi phương án có chữ Hán giản thể, pinyin có dấu thanh và nghĩa tiếng Việt.
- AC-11.3: THE SYSTEM SHALL có ở mỗi lượt của HV trong một nhánh hay một chặng đúng 3 phương án khác nhau — 1 câu đúng và 2 câu sai rõ ràng trong tình huống, mỗi câu sai thuộc một trong các loại sai nghĩa, không lịch sự, không hợp tình huống hoặc sai ngữ pháp thường gặp —, mỗi câu sai có gợi ý tiếng Việt riêng nói vì sao chưa đúng mà không chép nguyên câu đúng, và có lời nhắc tiếng Việt ở mọi lượt của HV không đứng ngay sau một câu của nhân vật kia.
- AC-11.4: THE SYSTEM SHALL chỉ dùng trong câu của nhân vật kia và câu trả lời đúng của một tình huống hay một chặng cấp HSK n — kể cả câu chọn việc, câu chọn việc nối tiếp và câu chuyển của nhánh đó, và câu nối của đoạn nối ngay trước chặng đó — những từ thuộc danh mục từ vựng HSK 1 – n của chuẩn HSK 9 cấp hoặc có trong "Từ mới" của tình huống hay chặng đó, chỉ dùng điểm ngữ pháp thuộc HSK 1 – n, và chỉ dùng trong câu sai những từ thuộc HSK 1 – n hoặc đã có trong tình huống hay câu chuyện.
- AC-11.5: THE SYSTEM SHALL viết pinyin của mọi câu, phương án và từ theo "Quy tắc pinyin" của §7 — viết liền theo từ, viết hoa chữ cái đầu câu và tên riêng, dấu câu Latinh tương ứng, ghi biến điệu của 一 và 不, không ghi biến điệu thanh 3, thanh nhẹ không dấu.
- AC-11.6: THE SYSTEM SHALL dùng cho chặng 1 "Vào quán và gọi món" của câu chuyện Nhà hàng (trước V26-55 là tình huống "Gọi món") đúng nguyên văn kịch bản tham chiếu của §7 — cấp, vai, bối cảnh, mọi câu, phương án, gợi ý và từ mới.
- AC-11.7: THE SYSTEM SHALL không cung cấp cho GV hay HV cách thêm, sửa, ẩn, xóa hay sắp xếp lại chủ đề, tình huống, câu, phương án, gợi ý hay từ mới, và không hiển thị nội dung Giao tiếp hằng ngày trên bất kỳ màn hình GV nào, kể cả Kho tự học T23 – T28.
- AC-11.8: THE SYSTEM SHALL có cho câu chuyện Nhà hàng đúng 5 chặng với tên, tên tiếng Trung, cấp, điểm gặp, nhân vật và trình tự hoạt động của bảng "Câu chuyện Nhà hàng" (§7), trong đó mỗi chặng có bối cảnh 1 – 2 câu tiếng Việt, 4 – 12 câu với 2 – 6 lượt của HV và 0 – 10 từ mới, mỗi đoạn nối có 0 – 2 câu nối của nhân vật kia và không có lượt của HV, cả câu chuyện có 15 – 25 lượt của HV và 20 – 40 từ mới, và mọi câu, câu nối và phương án có chữ Hán giản thể, pinyin có dấu thanh và nghĩa tiếng Việt.
- AC-11.9: THE SYSTEM SHALL có cho cuộc hội thoại của mỗi chủ đề 2 – 8, theo bảng "Mở đầu cuộc hội thoại" (§7): một nhân vật mở đầu và vai của HV trong phần mở đầu, một bối cảnh chung 1 – 2 câu tiếng Việt, một phần mở đầu 1 – 3 câu của nhân vật mở đầu kết thúc bằng câu hỏi HV cần làm gì, 0 – 2 câu chuyển cho mỗi cặp (người vừa hỏi, nhánh được chọn) mà nhân vật của nhánh khác người vừa hỏi, một câu hỏi thêm của nhân vật của mỗi nhánh, một câu chào ra về của HV, 1 – 2 câu kết cho mỗi nhân vật có thể đang nói chuyện với HV khi HV chào ra về, và 0 – 3 từ mới của phần mở đầu, trong đó mọi câu có chữ Hán giản thể, pinyin có dấu thanh và nghĩa tiếng Việt, không có câu sai hay gợi ý.
- AC-11.10: THE SYSTEM SHALL chỉ dùng trong phần mở đầu, câu hỏi thêm, câu chào ra về và câu kết của cuộc hội thoại một chủ đề những từ thuộc danh mục từ vựng HSK 1 – m — m là cấp HSK thấp nhất trong 3 tình huống của chủ đề đó (§7) — hoặc có trong từ mới của phần mở đầu, và chỉ dùng điểm ngữ pháp thuộc HSK 1 – m.

### REQ-12: Privacy, isolation and account changes — Riêng tư, cô lập workspace, khóa và xóa tài khoản

<!-- Story: US-5 · Priority: P1 · Screens: S29, S30, S31, S26, S09, S10, S12, T01, T04, T11, T15, T23–T28, A05 -->

- AC-12.1: THE SYSTEM SHALL chỉ hiển thị tiến độ Giao tiếp hằng ngày của một HV (trạng thái, số lỗi, "Lần tốt nhất", "Đã hoàn thành {x}/3 tình huống", nhãn "{x}/3", và với câu chuyện Nhà hàng lần đi đang dở, các chặng đã xong và nhãn "Chưa học" / "Đang học {k}/5" / "Đã hoàn thành") cho chính HV đó, và không hiển thị nó trên bất kỳ màn hình GV nào, trên S09, S10, S12, trong thành phố trực tuyến hay "Kênh chung" (020), trong Điểm xếp hạng (008), tiến độ hay dashboard (009).
- AC-12.2: IF một yêu cầu xem hoặc ghi tiến độ chỉ tới HV khác, tới workspace khác hoặc tới tình huống không tồn tại THEN THE SYSTEM SHALL không thực hiện và trả lời giống hệt nhau cho mọi trường hợp đó như A05 "Không tìm thấy nội dung bạn yêu cầu."
- AC-12.3: WHILE tài khoản HV bị khóa theo 001 THE SYSTEM SHALL giữ nguyên tiến độ Giao tiếp hằng ngày của HV, để HV thấy lại đúng tiến độ đó khi tài khoản được mở khóa.
- AC-12.4: WHEN tài khoản HV bị xóa theo 001 THE SYSTEM SHALL làm tiến độ Giao tiếp hằng ngày của HV không còn truy cập được ngay và xóa vĩnh viễn nó trong vòng 24 giờ.
- AC-12.5: THE SYSTEM SHALL không cộng hay trừ xu (017), không thay đổi điểm, xếp hạng hay tiến độ lớp nào khi HV học hay hoàn thành một tình huống, một chặng hay câu chuyện Nhà hàng.

### REQ-13: Accessibility — Bàn phím, trình đọc màn hình và giảm chuyển động

<!-- Story: US-8 · Priority: P2 · Screens: S30 · Sửa 2026-11-26 (V26-58): AC-13.1 – AC-13.3, AC-13.5, AC-13.6 -->

> V26-55: trợ năng của S31 theo REQ-21.

- AC-13.1: THE SYSTEM SHALL cho dùng toàn bộ S30 bằng bàn phím: Tab đi qua các nút theo thứ tự hiển thị, Enter hoặc Space chọn nút có tiêu điểm, và phím 1, 2, 3 chọn phương án thứ nhất, thứ hai, thứ ba đang hiển thị khi phương án đó còn chọn được — kể cả ở lượt chọn việc và lượt hỏi thêm.
- AC-13.2: THE SYSTEM SHALL đánh dấu mọi chữ Hán là tiếng Trung giản thể và mọi pinyin là phiên âm tiếng Trung để trình đọc màn hình đọc đúng ngôn ngữ, và cho mỗi phương án tên đọc được gồm "Phương án {k}", tên việc (ở lượt chọn việc và lượt hỏi thêm — AC-26.1, AC-26.2), chữ Hán, pinyin và nghĩa của phương án (khi đang hiển thị), "Đã hoàn thành" khi nhánh của phương án đã hoàn thành (AC-3.5), và "Đúng" hoặc "Chưa đúng" khi phương án của một lượt trong nhánh đã được chọn.
- AC-13.3: THE SYSTEM SHALL thông báo cho trình đọc màn hình mỗi câu mới của nhân vật kia kèm tên vai — kể cả khi nhân vật kia đổi người —, kết quả "Đúng" hoặc "Chưa đúng" kèm gợi ý, dòng "Đã xong tình huống {tên tình huống} · {k} lỗi" (AC-25.3) và việc câu cuối của lần ghé đã hiển thị, mà không đọc lại các câu cũ.
- AC-13.4: WHEN tới một lượt của HV, HV chọn một phương án sai hoặc phần "Tổng kết" mở THE SYSTEM SHALL đặt tiêu điểm bàn phím vào phương án đầu tiên còn chọn được của lượt, hoặc vào tiêu đề "Tổng kết" khi "Tổng kết" mở.
- AC-13.5: WHEN hộp "Rời cuộc hội thoại?" mở THE SYSTEM SHALL đặt tiêu điểm vào tiêu đề hộp, giữ tiêu điểm trong hộp cho tới khi hộp đóng, cho phím Esc làm như nút "Ở lại", và khi hộp đóng bằng "Ở lại" hay Esc đưa tiêu điểm về nút "Quay lại".
- AC-13.6: WHILE thiết bị yêu cầu giảm chuyển động THE SYSTEM SHALL hiển thị S30 không có hoạt ảnh (bong bóng xuất hiện, nhân vật, việc đổi nhân vật kia, dấu "Đúng" / "Chưa đúng", cuộn có hiệu ứng trượt), với mọi chức năng vẫn dùng được.

### REQ-14: Restaurant story entrance and leaving — Vào và rời câu chuyện Nhà hàng (S31)

<!-- Story: US-9, US-10 · Priority: P1 · Screens: S31, S26, S29, S30 -->

- AC-14.1: THE SYSTEM SHALL hiển thị cho chủ đề "Nhà hàng" — ở tên lơ lửng của công trình trên S26, mục của danh sách tương đương và thẻ của bản 2D — nhãn trạng thái câu chuyện của HV thay cho "{x}/3": "Đã hoàn thành" khi HV đã từng hoàn thành câu chuyện (AC-19.5), nếu chưa thì "Đang học {k}/5" khi lần đi hiện tại của HV có k ≥ 1 chặng đã xong (AC-19.2), còn lại "Chưa học".
- AC-14.2: IF HV mở S29 của chủ đề "Nhà hàng" hoặc S30 của một trong 3 tình huống 1.1 – 1.3 (§7), kể cả qua đường dẫn trực tiếp THEN THE SYSTEM SHALL mở S31 thay cho màn hình đó, theo AC-14.3 hoặc AC-14.4.
- AC-14.3: WHEN S31 mở khi HV không có lần đi nào đang dở THE SYSTEM SHALL bắt đầu một lần đi mới từ chặng 1 — nhân vật của HV và bạn đi cùng đứng ngay trong cửa vào, phục vụ đứng ở cửa vào, đầu bếp sau quầy bếp, thu ngân sau quầy thu ngân —, hiển thị dấu chỉ và bảng dưới của chặng 1 (AC-16.1), kèm dòng "Đã hoàn thành · Lần tốt nhất: {b} lỗi" khi HV đã từng hoàn thành câu chuyện.
- AC-14.4: WHEN S31 mở khi HV có một lần đi đang dở THE SYSTEM SHALL tiếp tục lần đi đó ở đầu chặng đầu tiên chưa xong — nhân vật của HV ở điểm gặp của chặng đã xong gần nhất, mọi nhân vật và đồ vật như lúc đoạn nối sau chặng đó kết thúc (§7) —, hiển thị dòng "Tiếp tục từ chặng {s}/5: {tên chặng}" cùng dấu chỉ và bảng dưới của chặng đó (AC-16.1), và đưa mọi bối cảnh, câu và câu nối của các chặng đã xong vào "Lịch sử hội thoại" (AC-17.4).
- AC-14.5: WHEN HV chọn "Quay lại" trên S31 (kể cả khi S31 được mở qua đường dẫn trực tiếp), hoặc dùng thao tác quay lại của trình duyệt / điện thoại khi S31 được mở từ S26, mà chưa trả lời đúng lượt nào của một chặng đang học THE SYSTEM SHALL mở S26 theo AC-2.5 ngay, không hỏi.
- AC-14.6: WHEN HV chọn "Quay lại" trên S31 khi đã trả lời đúng ít nhất một lượt của chặng đang học và câu cuối của chặng đó chưa hiển thị THE SYSTEM SHALL hiển thị hộp "Rời câu chuyện?" với dòng "Phần đang học của chặng này sẽ không được lưu. Các chặng đã xong vẫn được giữ." và hai nút "Ở lại", "Rời đi", và chỉ mở S26 (AC-2.5) khi HV chọn "Rời đi".

### REQ-15: 3D restaurant interior — Phòng ăn 3D và các nhân vật (S31)

<!-- Story: US-9 · Priority: P1 · Screens: S31, S10 (011) -->

- AC-15.1: THE SYSTEM SHALL hiển thị trên thanh trên của S31 nút "Quay lại", tên "Nhà hàng · 餐厅 cāntīng", tiến độ "Chặng {s}/5" — s là số thứ tự của chặng đang học hoặc của chặng kế tiếp chưa xong, 5 khi mọi chặng của lần đi đã xong — cùng hai nút "Lịch sử hội thoại" (AC-17.4) và "Tùy chọn" (AC-18.3), với vùng cảnh nhà hàng ở giữa và bảng dưới (REQ-18) ở cạnh dưới, cả hai trải hết chiều rộng cửa sổ.
- AC-15.2: WHILE S31 đang mở trên thiết bị hiển thị được hình 3D THE SYSTEM SHALL hiển thị trong vùng cảnh một phòng ăn 3D theo mục "Phòng ăn" của §7 — cửa vào ở tường trước, quầy thu ngân cạnh cửa vào, ít nhất 6 bàn có ghế trong đó có bàn của bạn, quầy bếp dọc tường sau với gian bếp mở phía sau, đèn lồng và bảng thực đơn chữ Hán —, cùng bố cục cho mọi HV và mọi workspace.
- AC-15.3: WHILE S31 đang mở trên thiết bị hiển thị được hình 3D THE SYSTEM SHALL hiển thị trong phòng nhân vật chibi 3D của HV (nhân vật đã lưu theo 011 với mọi trang bị đang mặc, hoặc nhân vật mặc định của 011) có vòng đánh dấu dưới chân và nhãn "Bạn", cùng bạn đi cùng, phục vụ, đầu bếp, thu ngân và ít nhất 2 khách khác theo bảng "Nhân vật trong nhà hàng" (§7), trong đó phục vụ, đầu bếp và thu ngân có hình dáng cố định nhận ra được theo vai và tên lơ lửng "{vai} · {chữ Hán} {pinyin}".
- AC-15.4: THE SYSTEM SHALL cho bạn đi cùng — không nói, không chọn được — luôn đi theo nhân vật của HV ở khoảng cách không quá 1,5 mét (§7) và ngồi cùng bàn của bạn, và cho các khách khác ngồi ăn ở bàn của họ, không chọn được.
- AC-15.5: THE SYSTEM SHALL tự điều khiển góc nhìn của vùng cảnh và không cho kéo, xoay hay phóng to thu nhỏ bằng tay: từ 1024 px giữ toàn bộ phòng trong vùng cảnh; hẹp hơn 1024 px đi theo nhân vật của HV và, trong một chặng, giữ trọn trong vùng cảnh cả nhân vật của HV, người đang nói và bong bóng của câu mới nhất.
- AC-15.6: IF không tải được nhân vật đã lưu của HV THEN THE SYSTEM SHALL vẫn mở S31 với nhân vật mặc định của 011 làm nhân vật của HV và giữ mọi chức năng của S31.

### REQ-16: Walking to the characters — Đi tới nhân vật (S31)

<!-- Story: US-9 · Priority: P1 · Screens: S31 -->

- AC-16.1: WHILE lần đi đang chờ HV bắt đầu một chặng THE SYSTEM SHALL hiển thị phía trên nhân vật của chặng đó (§7) một dấu chỉ có chữ "Nói chuyện" — khi nhân vật đó ở ngoài vùng cảnh, thêm một mũi tên ở mép vùng cảnh chỉ về phía nhân vật kèm tên vai —, và trong bảng dưới tiêu đề "Chặng {s}/5 · {tên chặng}" kèm tên tiếng Trung và pinyin của chặng, bối cảnh của chặng, dòng "Tiếp theo: nói chuyện với {vai} ở {điểm gặp}." và nút "Nói chuyện với {vai}".
- AC-16.2: WHEN HV chạm hoặc nhấp nhân vật có dấu chỉ mà không kéo quá 10 px, hoặc chọn "Nói chuyện với {vai}" THE SYSTEM SHALL bỏ dấu chỉ, hiển thị "Đang đi tới {vai}…" trong bảng dưới, cho nhân vật của HV đi tới điểm gặp của chặng (§7) theo AC-16.4 — hoặc không đi khi đã ở đó —, quay mặt về phía nhân vật đó và bắt đầu chặng ngay khi tới nơi.
- AC-16.3: WHEN HV chạm hoặc nhấp một điểm của sàn đi được (§7) mà không kéo quá 10 px trong lúc không có chặng hay đoạn nối nào đang diễn ra THE SYSTEM SHALL hiển thị dấu đích tại đó, cho nhân vật của HV đi tới theo AC-16.4 rồi bỏ dấu đích — chạm một điểm không đi được thì đích là điểm đi được gần nhất như 019 AC-12.5, chạm đích mới trong lúc đang đi thì đi tiếp tới đích mới như 019 AC-12.8.
- AC-16.4: THE SYSTEM SHALL cho nhân vật của HV đi bộ có hoạt ảnh bước đi và quay mặt theo hướng đi, chỉ trên sàn đi được, không xuyên qua tường, bàn, ghế, quầy hay nhân vật khác, theo lộ trình không dài quá 1,2 lần lộ trình ngắn nhất trên sàn đi được, với tốc độ không đổi sao cho đi từ điểm gặp Cửa vào tới điểm gặp Quầy bếp mất 2 – 5 giây.
- AC-16.5: IF HV chạm hoặc nhấp một nhân vật không có dấu chỉ trong lúc lần đi đang chờ HV bắt đầu một chặng THEN THE SYSTEM SHALL không di chuyển nhân vật của HV và hiển thị trong bảng dưới dòng "Bây giờ hãy nói chuyện với {vai}." với vai của nhân vật có dấu chỉ.
- AC-16.6: WHILE một chặng hay một đoạn nối đang diễn ra THE SYSTEM SHALL bỏ qua mọi lần chạm vào sàn và vào nhân vật, và chỉ di chuyển nhân vật của HV, bạn đi cùng và các nhân vật kia theo chuyển động của kịch bản (§7), mỗi chuyển động không quá 8 giây.

### REQ-17: Speech bubbles and dialogue history — Bong bóng chat và "Lịch sử hội thoại" (S31)

<!-- Story: US-9 · Priority: P1 · Screens: S31 -->

- AC-17.1: WHEN một câu của câu chuyện hay một câu nối xuất hiện THE SYSTEM SHALL hiển thị câu đó trong một bong bóng ngay phía trên đầu người nói — nhân vật kia, hoặc nhân vật của HV với câu HV vừa chọn đúng — có đuôi chỉ về người nói, gồm tên vai của người nói ("Bạn" với HV), chữ Hán, pinyin và nghĩa tiếng Việt theo công tắc của REQ-7, các nút "Nghe" và "Nghe chậm" (AC-8.1) và, khi "Nghĩa" tắt, nút "Xem nghĩa" (AC-7.3).
- AC-17.2: THE SYSTEM SHALL chỉ hiển thị mỗi lúc một bong bóng — của câu mới nhất — và giữ nó cho tới khi câu kế tiếp xuất hiện, nhân vật của HV bắt đầu đi hoặc "Tổng kết" mở, không bao giờ tự bỏ nó theo thời gian.
- AC-17.3: THE SYSTEM SHALL hiển thị bong bóng trọn trong vùng cảnh, không che thanh trên hay bảng dưới, rộng không quá 90 % chiều rộng vùng cảnh khi cửa sổ hẹp hơn 1024 px và không quá 420 px từ 1024 px, tự xuống dòng mà không cắt chữ, và khi đầu người nói ở sát mép hay ngoài vùng cảnh thì dời bong bóng vào trong vùng cảnh với đuôi vẫn chỉ về phía người nói.
- AC-17.4: WHEN HV chọn "Lịch sử hội thoại" THE SYSTEM SHALL mở một bảng phủ vùng cảnh — không che thanh trên và bảng dưới — liệt kê theo thứ tự xuất hiện mọi tiêu đề chặng, bối cảnh, câu và câu nối đã xuất hiện trong lần đi hiện tại (câu của HV là câu trả lời đúng, nhãn "Bạn"), mỗi câu có tên vai, chữ Hán, pinyin và nghĩa theo công tắc, "Nghe", "Nghe chậm" và "Xem nghĩa" như AC-17.1, cuộn tới mục mới nhất, thêm câu mới ngay khi chúng xuất hiện và đóng bằng nút "Đóng" hoặc phím Esc.
- AC-17.5: THE SYSTEM SHALL áp dụng cho mỗi chặng của câu chuyện trên S31 các quy tắc của AC-5.1 – AC-5.3, AC-5.5, REQ-6, REQ-7 và REQ-8 như trên S30, trong đó câu đã tới hiển thị bằng bong bóng (AC-17.1) và trong "Lịch sử hội thoại" (AC-17.4) thay cho dòng hội thoại của S30, phương án nằm trong bảng dưới (REQ-18), câu nối được hiển thị và đọc như câu của nhân vật kia, câu đứng sau một chuyển động của kịch bản xuất hiện khi chuyển động đó kết thúc, và câu cuối là câu cuối của chặng (§7).

### REQ-18: Bottom panel, options and "Tùy chọn" — Bảng dưới, phương án và "Tùy chọn" (S31)

<!-- Story: US-9, US-10 · Priority: P1 · Screens: S31 -->

- AC-18.1: WHEN tới một lượt của HV trên S31 THE SYSTEM SHALL hiển thị trong bảng dưới "Lượt {i}/{n}" (n là số lượt của chặng, i như AC-4.1 trong chặng), lời nhắc của lượt (khi có), khung gợi ý khi cần (AC-6.2) và 3 phương án của lượt (AC-5.2) — trên một hàng khi cửa sổ rộng từ 1024 px, thành một cột khi hẹp hơn 1024 px.
- AC-18.2: WHERE thiết bị có giọng đọc tiếng Trung Phổ thông THE SYSTEM SHALL có cạnh mỗi phương án của S31 một nút "Nghe" riêng, đọc chữ Hán của phương án ở tốc độ bình thường theo AC-8.1 và AC-8.2 mà không chọn phương án, không tính lỗi và không đổi trạng thái của lượt.
- AC-18.3: WHEN HV chọn "Tùy chọn" trên S31 THE SYSTEM SHALL mở một menu gồm các công tắc "Pinyin", "Nghĩa" (REQ-7) và "Tự động đọc" (AC-8.3, chỉ khi thiết bị có giọng đọc tiếng Trung Phổ thông) cùng mục "Bắt đầu lại từ đầu", và đóng menu khi HV chọn bên ngoài menu hoặc nhấn Esc.
- AC-18.4: WHEN HV chọn "Bắt đầu lại từ đầu" khi lần đi hiện tại có ít nhất một chặng đã xong hoặc đã có lượt được trả lời đúng trong chặng đang học THE SYSTEM SHALL hiển thị hộp "Bắt đầu lại từ đầu?" với dòng "Các chặng đã học trong lần này sẽ không được tính nữa." và hai nút "Bắt đầu lại", "Hủy", và chỉ bắt đầu lại khi HV chọn "Bắt đầu lại".
- AC-18.5: WHEN HV chọn "Bắt đầu lại" trong hộp "Bắt đầu lại từ đầu?", hoặc chọn "Bắt đầu lại từ đầu" khi lần đi chưa có chặng nào xong và chưa có lượt nào được trả lời đúng THE SYSTEM SHALL bỏ lần đi hiện tại cùng các chặng đã xong của nó, bắt đầu một lần đi mới theo AC-14.3 và giữ nguyên trạng thái "Đã hoàn thành" và "Lần tốt nhất" (nếu có) của HV.

### REQ-19: Continuous story and checkpoint — Câu chuyện liên tục và lưu chỗ đã dừng (S31)

<!-- Story: US-10 · Priority: P1 · Screens: S31, S26 -->

- AC-19.1: THE SYSTEM SHALL trình bày chủ đề Nhà hàng trên S31 là một câu chuyện liên tục gồm đúng 5 chặng theo thứ tự của bảng "Câu chuyện Nhà hàng" (§7), có đoạn nối của bảng "Đoạn nối" (§7) chạy ngay sau câu cuối của mỗi chặng 1 – 4, và chỉ cho bắt đầu một chặng khi mọi chặng trước nó của lần đi đã xong.
- AC-19.2: WHEN câu cuối của một chặng hiển thị THE SYSTEM SHALL ghi nhận cho HV chặng đó đã xong trong lần đi hiện tại cùng số lỗi của chặng, hiển thị trong bảng dưới "Đã xong chặng {s}/5: {tên chặng}", rồi — với chặng 1 – 4 — chạy đoạn nối kế tiếp và chờ HV bắt đầu chặng sau (AC-16.1).
- AC-19.3: IF HV rời S31 — bằng "Quay lại", "Rời đi", thao tác quay lại, tải lại, đóng ứng dụng hay đăng xuất — khi một chặng đã bắt đầu mà câu cuối của nó chưa hiển thị THEN THE SYSTEM SHALL giữ mọi chặng đã xong của lần đi, không ghi nhận gì về chặng đang dở kể cả lỗi của nó, và cho lần mở S31 kế tiếp tiếp tục theo AC-14.4 từ câu đầu tiên của chặng đó.
- AC-19.4: THE SYSTEM SHALL hiển thị cùng một tiến độ câu chuyện của HV — lần đi đang dở và các chặng đã xong của nó, trạng thái, "Lần tốt nhất" và nhãn của AC-14.1 — trên mọi thiết bị của HV từ lần mở hoặc tải lại kế tiếp của S26 hay S31.
- AC-19.5: WHEN câu cuối của chặng 5 hiển thị THE SYSTEM SHALL ghi nhận câu chuyện "Đã hoàn thành" cùng số lỗi của lần đi (tổng số lỗi của 5 chặng), đặt "Lần tốt nhất" bằng số lỗi nhỏ nhất của mọi lần đi đã hoàn thành, kết thúc lần đi, hiển thị nút "Xem tổng kết" trong bảng dưới, và không bao giờ đưa câu chuyện đã hoàn thành về "Chưa học" hay "Đang học".
- AC-19.6: IF không lưu được một chặng đã xong hay một lần hoàn thành câu chuyện THEN THE SYSTEM SHALL vẫn cho HV học tiếp và xem "Tổng kết", hiển thị "Chưa lưu được tiến độ. Đang thử lại…", tự thử lại trong lúc S31 còn mở và bỏ dòng đó ngay khi lưu được.

### REQ-20: Story summary — Tổng kết câu chuyện (S31)

<!-- Story: US-10 · Priority: P1 · Screens: S31, S26 -->

- AC-20.1: WHEN HV chọn "Xem tổng kết" trên S31 THE SYSTEM SHALL hiển thị phần "Tổng kết" phủ vùng cảnh và bảng dưới, gồm dòng "Bạn đã hoàn thành câu chuyện Nhà hàng!", "Số lỗi lần này: {k}", "Lần tốt nhất: {b} lỗi" tính cả lần đi này, và cho mỗi chặng một dòng "Chặng {s} · {tên chặng}: {k} lỗi".
- AC-20.2: THE SYSTEM SHALL hiển thị trong "Tổng kết" của S31 mục "Câu mẫu" chia theo chặng — mỗi phần có tiêu đề "Chặng {s} · {tên chặng}" — gồm, theo thứ tự câu chuyện, câu trả lời đúng của mọi lượt của HV, mỗi câu kèm câu của nhân vật kia đứng ngay trước nó trong chặng (nếu có) với tên vai, trong đó mọi câu đều có chữ Hán, pinyin và nghĩa tiếng Việt không phụ thuộc công tắc của REQ-7.
- AC-20.3: THE SYSTEM SHALL hiển thị trong "Tổng kết" của S31 mục "Từ mới" chia theo chặng như AC-20.2, mỗi chặng gồm từ mới của chặng đó theo thứ tự của §7 — chặng 1 là 10 từ của kịch bản tham chiếu —, mỗi từ có chữ Hán, pinyin và nghĩa tiếng Việt, và khi thiết bị có giọng đọc tiếng Trung Phổ thông thì có nút "Nghe" ở mỗi câu của "Câu mẫu" và mỗi từ của "Từ mới" như AC-9.4.
- AC-20.4: THE SYSTEM SHALL hiển thị trong "Tổng kết" của S31 nút "Học lại" (một lần đi mới theo AC-14.3, thứ tự phương án được xáo lại) và nút "Về bản đồ" (mở S26 theo AC-2.5).

### REQ-21: Fallbacks and accessibility of the 3D restaurant — Bản 2D, bàn phím, trình đọc màn hình và giảm chuyển động (S31)

<!-- Story: US-11 · Priority: P2 (AC-21.1: P1) · Screens: S31 -->

- AC-21.1: IF thiết bị không hiển thị được hình 3D, hoặc phòng 3D không tải được hay gặp lỗi khi đang hiển thị THEN THE SYSTEM SHALL hiển thị S31 ở bản 2D — hình minh họa phòng ăn của chủ đề Nhà hàng (§7) với hình 2D tĩnh của nhân vật HV (như 019 AC-11.4), bạn đi cùng, phục vụ, đầu bếp và thu ngân ở chỗ của họ, bong bóng phía trên người nói và dòng "Thiết bị của bạn không hiển thị được nhà hàng 3D. Bạn vẫn học được đầy đủ." —, không có đi bộ hay chạm sàn, mỗi chặng bắt đầu bằng nút "Nói chuyện với {vai}" hoặc chạm nhân vật có dấu chỉ, mọi chức năng khác của S31 giữ nguyên, và khi chuyển sang bản 2D giữa chừng thì giữ nguyên chặng, lượt và các câu đã trả lời.
- AC-21.2: THE SYSTEM SHALL cho đi trọn câu chuyện Nhà hàng chỉ bằng bàn phím — Tab đi qua các nút theo thứ tự hiển thị, Enter hoặc Space chọn nút có tiêu điểm, phím 1, 2, 3 chọn phương án như AC-13.1, Esc đóng "Lịch sử hội thoại", menu "Tùy chọn" và các hộp (như "Ở lại" hay "Hủy") —, với tiêu điểm vào phương án đầu tiên còn chọn được khi tới một lượt hoặc sau một lần chọn sai, vào nút "Nói chuyện với {vai}" khi một chặng xong, vào tiêu đề "Tổng kết" khi "Tổng kết" mở, được giữ trong hộp đang mở, và về nút đã mở hộp, menu hay bảng khi chúng đóng.
- AC-21.3: THE SYSTEM SHALL thông báo cho trình đọc màn hình "Đang đi tới {vai}…", "Đã tới {điểm gặp}.", mỗi câu mới và câu nối kèm tên vai, kết quả "Đúng" hoặc "Chưa đúng" kèm gợi ý, và "Đã xong chặng {s}/5: {tên chặng}" mà không đọc lại câu cũ, cho vùng cảnh tên đọc được "Nhà hàng. Bạn đang ở {điểm}. Tiếp theo: {vai} ở {điểm gặp}." cập nhật theo trạng thái, đánh dấu ngôn ngữ như AC-13.2, và cho nút "Nghe" của mỗi phương án tên đọc được "Nghe phương án {k}".
- AC-21.4: WHILE thiết bị yêu cầu giảm chuyển động THE SYSTEM SHALL hiển thị S31 không có chuyển động liên tục (nhân vật đứng yên không có chuyển động chờ, đầu bếp không có động tác nấu, đèn lồng đứng yên), đặt nhân vật của HV ngay tại điểm đích không có hoạt ảnh bước đi, áp dụng ngay vị trí cuối của mọi chuyển động của kịch bản, cho bong bóng, dấu chỉ, bảng và hộp xuất hiện không có hoạt ảnh, đổi góc nhìn không có hiệu ứng trượt, và giữ mọi chức năng.
- AC-21.5: IF phòng 3D của S31 chạy dưới 20 khung hình/giây liên tục trong 5 giây THEN THE SYSTEM SHALL dừng mọi chuyển động liên tục như AC-21.4 cho tới khi HV rời S31, không hiển thị thông báo lỗi và vẫn cho dùng mọi chức năng.

### REQ-22: Topic buildings that look like the real place — Diện mạo các công trình chủ đề (S26)

<!-- Story: US-12 · Priority: P1 (AC-22.6: P2) · Screens: S26 · Mới 2026-11-18 (V26-57) · Sửa 2026-11-26 (V26-58): AC-22.5 — máy bay không lăn bánh -->

- AC-22.1: WHILE S26 đang mở trên thiết bị hiển thị được hình 3D THE SYSTEM SHALL hiển thị mỗi công trình chủ đề #8 – #14 của Phố giao tiếp với đủ mọi đặc điểm tối thiểu của dòng tương ứng trong bảng "Diện mạo công trình chủ đề" (§7), giống nhau cho mọi HV và mọi workspace.
- AC-22.2: THE SYSTEM SHALL giữ cho 7 công trình chủ đề của Phố giao tiếp đúng thứ tự dọc phố, cửa ra vào quay ra con phố đó, điểm trước cửa trên mặt đi được, tên lơ lửng, nhãn tiến độ và hành động khi chọn của REQ-2 như trước khi thiết kế lại.
- AC-22.3: THE SYSTEM SHALL vẽ mỗi công trình chủ đề #8 – #16 khác mọi công trình chủ đề khác và mọi nhà trang trí của 019 ở ít nhất 2 đặc điểm của mục "Kiểu nhà" (019 §7), trong đó ít nhất 1 là mặt bằng, số tầng hoặc kiểu mái, và không tính công trình chủ đề nào vào số nhà trang trí hay số kiểu nhà tối thiểu của 019 §7.
- AC-22.4: WHEN HV chạm hoặc nhấp một phần ghi ở cột "Phần chọn được" của bảng "Diện mạo công trình chủ đề" (§7) — ví dụ bàn ghế ngoài hiên của "Nhà hàng", sạp chợ của "Siêu thị & chợ", taxi đỗ của "Đi lại & hỏi đường" — mà không kéo quá 10 px THE SYSTEM SHALL làm như khi chạm thân công trình chủ đề chứa phần đó (AC-2.3).
- AC-22.5: WHILE thiết bị yêu cầu giảm chuyển động (019 AC-11.5) hoặc S26 đã dừng chuyển động liên tục (019 AC-11.6) THE SYSTEM SHALL hiển thị đứng yên mọi chi tiết ghi ở cột "Chuyển động trang trí" của bảng "Diện mạo công trình chủ đề" (§7) — ví dụ cửa xoay của "Khách sạn", đèn lồng của "Nhà hàng" — và giữ mọi chức năng của S26.
- AC-22.6: WHILE S26 hiển thị ở bản 2D (019 AC-11.3) THE SYSTEM SHALL dùng làm hình của thẻ mỗi công trình chủ đề #8 – #16 một hình 2D của công trình sau khi thiết kế lại, cho thấy ít nhất 2 đặc điểm tối thiểu của dòng tương ứng trong bảng "Diện mạo công trình chủ đề" (§7).

### REQ-23: Outskirts, airport and train station — Ngoại ô, "Sân bay" và "Ga tàu" (S26)

<!-- Story: US-13 · Priority: P1 · Screens: S26, S30 · Mới 2026-11-18 (V26-57) · Sửa 2026-11-26 (V26-58): AC-23.2, AC-23.8 — 3 máy bay đỗ đứng yên (chủ dự án); AC-23.5 — S30 thay S29 -->

- AC-23.1: WHILE S26 đang mở trên thiết bị hiển thị được hình 3D THE SYSTEM SHALL hiển thị ở một phía của thị trấn, bên kia một dải rừng ngăn, vùng "Ngoại ô" của §7 — nối với lưới phố của thị trấn bằng đúng một con đường xuyên qua dải rừng ngăn ("Đường ra ngoại ô") —, với dải bìa rừng bao quanh toàn bộ bản đồ đã mở rộng ở cả bốn phía, ở cùng vị trí cho mọi HV và mọi workspace.
- AC-23.2: THE SYSTEM SHALL hiển thị ở ngoại ô công trình #15 "Sân bay" với đủ mọi đặc điểm tối thiểu của dòng "Sân bay" trong bảng "Diện mạo công trình chủ đề" (§7) — đường băng có vạch và đèn mép, đường lăn, sân đỗ có đúng 3 máy bay chở khách đỗ đứng yên, đài kiểm soát, nhà ga hành khách có mặt kính và biển 机场, hàng rào thấp quanh khu bay —, trong đó cửa nhà ga hành khách quay ra sân trước nhà ga là cửa của công trình.
- AC-23.3: THE SYSTEM SHALL hiển thị ở ngoại ô công trình #16 "Ga tàu" với đủ mọi đặc điểm tối thiểu của dòng "Ga tàu" trong bảng "Diện mạo công trình chủ đề" (§7) — nhà ga có đồng hồ lớn và biển 火车站, sân ga có mái che dọc ít nhất 2 đường ray đặt trên tà vẹt, một đoàn tàu đỗ ở sân ga, đèn tín hiệu, một chỗ chắn tàu nơi con đường cắt qua đường ray —, trong đó cửa nhà ga quay ra sân trước nhà ga là cửa của công trình, và điểm trước cửa của "Ga tàu" cách điểm trước cửa của "Sân bay" ít nhất 12 mét bản đồ.
- AC-23.4: THE SYSTEM SHALL tính vào mặt đi được của 019 (019 §7) lòng đường và vỉa hè của "Đường ra ngoại ô", bãi cỏ của ngoại ô, sân trước nhà ga hành khách, sân trước nhà ga tàu và mặt đường ở chỗ chắn tàu, và tính là vật cản dải rừng ngăn (trừ con đường), đường băng, đường lăn, sân đỗ, đường ray (trừ chỗ chắn tàu), sân ga, mọi tòa nhà, máy bay, đoàn tàu, đèn tín hiệu và hàng rào, để nhân vật chỉ qua đường ray ở chỗ chắn tàu và không bao giờ đi lên đường băng, đường lăn hay sân đỗ.
- AC-23.5: IF HV chạm hoặc nhấp (không kéo quá 10 px) đường băng, đường lăn, sân đỗ, đường ray hay dải rừng THEN THE SYSTEM SHALL đặt dấu đích tại điểm của mặt đi được gần điểm đã chạm nhất và cho nhân vật đi tới đó theo 019 AC-12.5, không mở S30.
- AC-23.6: THE SYSTEM SHALL cho nhân vật đi ra ngoại ô ở đúng tốc độ đi trong thị trấn (019 AC-12.7, tính với các công trình trong thị trấn), theo lộ trình không dài quá 1,2 lần lộ trình ngắn nhất trên mặt đi được, sao cho quãng đường từ điểm xuất phát giữa quảng trường tới điểm trước cửa của "Sân bay" và tới điểm trước cửa của "Ga tàu" mỗi quãng mất từ 10 đến 15 giây.
- AC-23.7: THE SYSTEM SHALL áp dụng các quy tắc kéo, phóng to và góc nhìn của 019 cho toàn bộ bản đồ đã mở rộng — kéo tới khi bất kỳ điểm nào bên trong mép bìa rừng, kể cả ngoại ô, tới giữa cửa sổ (019 AC-5.1); mức nhỏ nhất (0 %) giữ toàn bộ bản đồ đã mở rộng cùng một dải bìa rừng ở mỗi phía trọn trong cửa sổ và mức lớn nhất (100 %) như 019 AC-5.2; góc nhìn đi theo nhân vật trên cả lộ trình ra ngoại ô (019 AC-13.1) —, và giữ góc nhìn ban đầu của 019 (mức 50 %, nhân vật ở giữa cửa sổ).
- AC-23.8: THE SYSTEM SHALL cho máy bay, đoàn tàu, đèn đường băng, đèn tín hiệu và thanh chắn tàu chỉ là vật trang trí không lên, lái hay điều khiển được, trong đó 3 máy bay luôn đứng yên ở chỗ đỗ trên sân đỗ, không lăn bánh, đoàn tàu đứng yên ở sân ga, thanh chắn tàu luôn mở cho con đường, đèn không nhấp nháy, và không vật trang trí nào chuyển động trên mặt đi được.

### REQ-24: "Chỉ đường" rows "Sân bay" and "Ga tàu" — Hai dòng "Sân bay", "Ga tàu" của menu "Chỉ đường" (S26)

<!-- Story: US-7 · Priority: P2 · Screens: S26 · Mới 2026-11-18 (V26-57) · Sửa 2026-11-26 (V26-58): AC-24.2 — S30 thay S29 -->

- AC-24.1: THE SYSTEM SHALL hiển thị trong menu "Chỉ đường" dòng thứ 8 có tên ngắn "Sân bay" với biểu tượng 3D vẽ từ bản đồ cho thấy nhà ga hành khách cùng một đoạn đường băng hoặc sân đỗ có máy bay, và dòng thứ 9 có tên ngắn "Ga tàu" với biểu tượng 3D cho thấy nhà ga tàu cùng sân ga có đoàn tàu, theo đúng quy tắc của 019 AC-14.7 và AC-14.8.
- AC-24.2: WHEN HV chọn dòng "Sân bay" hoặc "Ga tàu" trong menu "Chỉ đường" THE SYSTEM SHALL đóng menu, đặt dấu đích tại điểm trước cửa của công trình đó, làm nổi bật công trình trong lúc nhân vật đi tới như điểm đến loại công trình "Cửa hàng" của 019 (019 AC-15.1), và khi tới nơi dừng nhân vật, quay nhân vật về phía cửa mà không mở S30 (019 AC-15.3), để lần chạm công trình đó kế tiếp mở S30 ngay (AC-2.3).
- AC-24.3: THE SYSTEM SHALL cho hai dòng "Sân bay" và "Ga tàu" dùng được bằng bàn phím và trình đọc màn hình như mọi dòng của menu (019 AC-14.4), với tên đọc được đúng bằng tên ngắn và vị trí của dòng trong menu 9 dòng.
- AC-24.4: IF cửa sổ cao dưới 640 px (ví dụ điện thoại cầm ngang) THEN THE SYSTEM SHALL cho cuộn 9 dòng bên trong menu theo 019 AC-14.9 mà không hiển thị thanh cuộn, với ít nhất 5 dòng trọn vẹn nhìn thấy cùng lúc ở cửa sổ cao 360 px.

### REQ-25: One continuous conversation per topic — Cuộc hội thoại liên tục rẽ nhánh của chủ đề (S30)

<!-- Story: US-14, US-1, US-4 · Priority: P1 · Screens: S30, S26 · Mới 2026-11-26 (V26-58) -->

- AC-25.1: WHEN một lần ghé của chủ đề 2 – 8 bắt đầu trên S30 THE SYSTEM SHALL hiển thị ngay sau phần đầu của AC-3.2 bối cảnh chung của cuộc hội thoại, rồi lần lượt các câu của phần mở đầu do nhân vật mở đầu của chủ đề nói (§7 bảng "Mở đầu cuộc hội thoại"), và tới lượt chọn việc (REQ-26) ngay sau câu cuối của phần mở đầu.
- AC-25.2: WHEN HV chọn một phương án việc ở lượt chọn việc hay ở lượt hỏi thêm THE SYSTEM SHALL thêm câu đó vào dòng hội thoại là câu của HV, rồi theo đúng thứ tự hiển thị các câu chuyển dẫn vào nhánh đó (khi nhân vật của nhánh khác người vừa hỏi — §7), bối cảnh của nhánh và các câu của kịch bản nhánh từ câu đầu tiên tới câu cuối theo REQ-5 và REQ-6.
- AC-25.3: WHEN câu cuối của một nhánh hiển thị THE SYSTEM SHALL thêm vào dòng hội thoại dòng "Đã xong tình huống {tên tình huống} · {k} lỗi" (k = số lỗi của nhánh trong lần ghé), rồi cho nhân vật của nhánh đó nói câu hỏi thêm của nhánh (§7, ví dụ 还有别的事吗？) và tới lượt hỏi thêm (REQ-26).
- AC-25.4: WHEN HV chọn câu chào ra về ở lượt hỏi thêm THE SYSTEM SHALL thêm câu đó vào dòng hội thoại là câu của HV, rồi hiển thị lần lượt 1 – 2 câu kết của nhân vật đang nói chuyện với HV (§7) và, khi câu kết cuối cùng đã hiển thị, nút "Xem tổng kết" theo AC-5.4.
- AC-25.5: THE SYSTEM SHALL không lưu lần ghé dở dang để học tiếp, trong đó mỗi lần mở S30 của một chủ đề 2 – 8 — từ công trình, mục danh sách, thẻ 2D, đường dẫn, "Học lại" hay sau khi tải lại — bắt đầu một lần ghé mới từ câu đầu tiên của phần mở đầu, và mọi nhánh đã xong của các lần ghé trước chỉ còn ở tiến độ của REQ-10.

### REQ-26: Choosing what to do — Lượt chọn việc và lượt hỏi thêm (S30)

<!-- Story: US-14 · Priority: P1 · Screens: S30 · Mới 2026-11-26 (V26-58) -->

- AC-26.1: WHEN tới lượt chọn việc THE SYSTEM SHALL hiển thị lời nhắc "Chọn việc bạn muốn làm." và đúng 3 phương án — câu chọn việc của 3 nhánh của chủ đề (§7), mỗi phương án là một nút gồm tên việc là tên tình huống của nhánh (ví dụ "Làm thẻ ngân hàng"), chữ Hán và — theo công tắc của REQ-7 — pinyin và nghĩa, kèm dấu của AC-3.5 khi có — với thứ tự 3 phương án được xáo ngẫu nhiên ở mỗi lần ghé.
- AC-26.2: WHEN tới lượt hỏi thêm THE SYSTEM SHALL hiển thị lời nhắc "Làm thêm việc khác hoặc chào ra về." và các phương án — câu chọn việc nối tiếp của mỗi nhánh chưa xong trong lần ghé này, cùng dạng nút của AC-26.1, thứ tự xáo ngẫu nhiên, rồi ở vị trí cuối cùng câu chào ra về với tên việc "Ra về" —, tức 3 phương án sau nhánh thứ nhất, 2 sau nhánh thứ hai và chỉ câu chào ra về sau nhánh thứ ba của lần ghé.
- AC-26.3: WHEN HV chọn một phương án ở lượt chọn việc hay lượt hỏi thêm THE SYSTEM SHALL chấp nhận phương án đó là câu của HV ở lượt này — không đánh dấu "Đúng" hay "Chưa đúng", không hiển thị khung gợi ý, không tính lỗi —, bỏ các phương án của lượt và tiếp tục theo AC-25.2 hoặc AC-25.4.
- AC-26.4: WHILE một phương án của lượt chọn việc hay lượt hỏi thêm đã được chọn THE SYSTEM SHALL bỏ qua mọi lần chạm hay phím tiếp theo vào các phương án của lượt đó, để mỗi lượt có đúng một câu của HV trong dòng hội thoại và nhiều nhất một nhánh được bắt đầu.
- AC-26.5: WHERE thiết bị có giọng đọc tiếng Trung Phổ thông THE SYSTEM SHALL đọc câu HV vừa chọn ở lượt chọn việc hay lượt hỏi thêm như câu HV vừa chọn đúng (AC-8.3), và có ở mỗi câu của phần mở đầu, câu chuyển, câu hỏi thêm, câu HV đã chọn ở hai lượt đó và câu kết các nút "Nghe", "Nghe chậm" và — khi "Nghĩa" tắt — "Xem nghĩa" như mọi câu của dòng hội thoại (REQ-7, REQ-8).

## 6. Non-Functional Requirements

- NFR-1: Performance: (V26-58) S30 bắt đầu hiển thị p95 ≤ 1 giây và hiển thị phần đầu của AC-3.2 cùng câu đầu tiên của phần mở đầu p95 ≤ 2 giây trên mạng 4G (≥ 10 Mbps) ở chiều rộng 360 px, sau khi nhân vật tới cửa công trình chủ đề, sau khi chọn mục / thẻ của chủ đề hoặc sau khi chọn "Học lại"; lần mở S30 đầu tiên tải thêm ≤ 600 KB dữ liệu sau nén ngoài phần S26 đã tải (cả cuộc hội thoại với 3 nhánh), trong đó hình minh họa của mỗi nơi chốn ≤ 150 KB.
- NFR-2: Performance: dấu "Đúng" / "Chưa đúng" và khung gợi ý hiển thị p95 ≤ 100 ms sau khi chạm hoặc nhấn phím chọn phương án trên S30 và S31; đổi công tắc "Pinyin" / "Nghĩa" áp dụng cho mọi câu, bong bóng và phương án p95 ≤ 100 ms; trên thiết bị tham chiếu (iPhone với Safari iOS 17 trở lên và điện thoại Android tầm trung 4 GB RAM với Chrome bản hiện hành, cả hai có giọng đọc tiếng Trung Phổ thông) giọng đọc bắt đầu p95 ≤ 500 ms sau khi chọn "Nghe" hay "Nghe chậm" (kể cả "Nghe" của phương án trên S31), và "Nghe chậm" một câu kéo dài ≥ 1,4 lần "Nghe" của cùng câu đó.
- NFR-3: Reliability: khi câu đầu tiên của S30 đã hiển thị, 100% lần ghé trong kiểm thử 100 lần mất kết nối ở một lượt ngẫu nhiên (kể cả lượt chọn việc và lượt hỏi thêm) vẫn đi được qua cả 3 nhánh tới "Tổng kết"; khi kết nối trở lại trong lúc S30 còn mở, kết quả của mọi nhánh đã xong được lưu ≤ 10 giây sau đó; trong 100 lần lưu có gửi lại yêu cầu, 0 nhánh đã xong bị mất, bị tính hai lần hay làm sai "Lần tốt nhất"; với 100 chuỗi lần ghé có số lỗi ngẫu nhiên, kể cả hai thiết bị của một HV hoàn thành cùng một nhánh gần như cùng lúc, "Lần tốt nhất" của mỗi tình huống luôn bằng số lỗi nhỏ nhất đã lưu và 0 tình huống đã hoàn thành trở về "Chưa học"; 100% tình huống đã "Đã hoàn thành" trước khi V26-58 phát hành vẫn "Đã hoàn thành" với cùng "Lần tốt nhất" sau đó.
- NFR-4: Content quality: 100% trong 21 tình huống của chủ đề 2 – 8 và 5 chặng của câu chuyện Nhà hàng đạt mọi quy tắc nội dung khi kiểm tra tự động — mỗi nhánh (tình huống) của chủ đề 2 – 8 (V26-58): bối cảnh có, câu chọn việc và câu chọn việc nối tiếp có, kịch bản nhánh 5 – 12 câu, 2 – 6 lượt của HV không tính lượt chọn việc, 5 – 10 từ mới; mỗi cuộc hội thoại của chủ đề 2 – 8: nhân vật mở đầu, bối cảnh chung, 1 – 3 câu mở đầu kết thúc bằng câu hỏi, đúng 3 nhánh, 0 – 2 câu chuyển cho mỗi cặp cần có, câu hỏi thêm của mỗi nhánh, câu chào ra về, 1 – 2 câu kết cho mỗi nhân vật cần có, 0 – 3 từ mới của phần mở đầu, mọi từ ngoài HSK 1 – m của phần chung có trong từ mới của phần mở đầu (AC-11.9, AC-11.10); câu chuyện: đúng 5 chặng theo §7, mỗi chặng có bối cảnh, 4 – 12 câu, 2 – 6 lượt, 0 – 10 từ mới, mỗi đoạn nối 0 – 2 câu nối và 0 lượt, cả câu chuyện 15 – 25 lượt và 20 – 40 từ mới, chặng 1 khớp nguyên văn kịch bản tham chiếu (AC-11.6); với mọi tình huống và chặng: mỗi lượt đúng 3 phương án khác nhau với đúng 1 câu đúng, mỗi câu sai có gợi ý, lời nhắc có ở mọi lượt không đứng ngay sau câu của nhân vật kia, mỗi câu, câu nối và phương án có đủ chữ Hán / pinyin / nghĩa, pinyin chỉ dùng chữ Latinh và dấu thanh hợp lệ, số âm tiết pinyin khớp số chữ Hán (trừ 儿 hóa), mọi từ ngoài danh mục HSK 1 – n có trong "Từ mới" (AC-11.4); 100% tình huống, chặng, câu nối, bối cảnh và — từ V26-58 — phần mở đầu, câu chọn việc, câu chuyển, câu hỏi thêm, câu chào ra về và câu kết được một giáo viên tiếng Trung đọc soát (chữ Hán, pinyin, nghĩa, độ tự nhiên, cấp HSK, câu sai rõ ràng, câu chuyện và cuộc hội thoại liền mạch với mọi thứ tự nhánh) và được chủ dự án duyệt trước khi phát hành, với 0 lỗi còn lại sau lượt sửa cuối.
- NFR-5: Accessibility: S30 và S31 (kể cả "Tổng kết", lượt chọn việc và lượt hỏi thêm, các hộp "Rời cuộc hội thoại?", "Rời câu chuyện?", "Bắt đầu lại từ đầu?", menu "Tùy chọn", "Lịch sử hội thoại", bong bóng và bản 2D của S31) đạt WCAG 2.1 AA (tương phản chữ ≥ 4,5:1; các tiêu chí 1.3.1, 1.4.1, 1.4.3, 1.4.11, 2.1.1, 2.4.3, 2.4.7, 3.1.2, 4.1.2, 4.1.3); 100% chữ Hán và pinyin được đánh dấu ngôn ngữ theo AC-13.2; trạng thái "Đúng", "Chưa đúng", "Chưa học", "Đang học", "Đã hoàn thành" nhận ra được không cần màu trong 100% trường hợp; 100% chức năng dùng được bằng bàn phím với tiêu điểm nhìn thấy được, và câu chuyện Nhà hàng đi trọn được chỉ bằng bàn phím và chỉ bằng trình đọc màn hình trong 100% lần thử; quy tắc tiêu điểm của AC-13.4, AC-13.5 và AC-21.2 đúng trong 100% lần thử.
- NFR-6: Usability: S30 dùng được ở chiều rộng 360–430 px cầm dọc và từ 1024 px bằng chuột và bàn phím, không có cuộn ngang ở 360–1920 px; mọi nút và phương án có vùng chạm ≥ 44×44 px; chữ Hán trong dòng hội thoại và phương án cao ≥ 20 px, pinyin và nghĩa ≥ 13 px; 0 chữ bị cắt hay chồng lên nhau ở 360×640 – 430×932 và 1024×768 – 1920×1080; ở 360×640 với "Pinyin" bật và "Nghĩa" tắt, câu mới nhất của nhân vật kia và mọi phương án đang chờ (nhiều nhất 3) nhìn thấy cùng lúc không cần cuộn ở 100% lượt của 21 nhánh và 100% lượt chọn việc và lượt hỏi thêm của 7 cuộc hội thoại của chủ đề 2 – 8, kể cả tên việc trên phương án (V26-58); từ 1024 px cảnh 2D rộng 35 – 50% và cảnh cùng phần hội thoại rộng ≥ 90% chiều rộng cửa sổ.
- NFR-7: Privacy: 0 trường tiến độ Giao tiếp hằng ngày của một HV (kể cả tiến độ câu chuyện Nhà hàng) được gửi tới thiết bị của HV khác hoặc của GV, kiểm chứng bằng kiểm thử tự động bao phủ 100% màn hình S09, S10, S12, S26, S29, S30, S31, T01, T04, T11, T15, T23 – T28 với ít nhất 2 HV có tiến độ ở ít nhất 2 workspace; 100% lần GV mở S29 / S30 / S31 trong kiểm thử nhận A05; 0 dữ liệu cá nhân (họ tên, email, mã HV) có trong văn bản gửi cho giọng đọc của thiết bị.
- NFR-8: Compatibility: 100% chức năng của S29, S30 và S31 hoạt động trên Safari iOS 16.4 trở lên, Chrome Android 10 trở lên và 2 phiên bản chính mới nhất của Chrome, Edge, Firefox, Safari trên máy tính — "Nghe", "Nghe chậm", "Tự động đọc" trên mọi thiết bị trong số đó có giọng đọc tiếng Trung Phổ thông, AC-8.4 trên thiết bị không có; phòng 3D của S31 trên mọi thiết bị trong số đó hiển thị được hình 3D, bản 2D (AC-21.1) trên thiết bị không hiển thị được —, kiểm chứng trên ≥ 2 iPhone và ≥ 2 điện thoại Android thật trước mỗi bản phát hành.
- NFR-9: Usability: với 7 công trình chủ đề của Phố giao tiếp, biển hiệu "Phố giao tiếp", "Sân bay" và "Ga tàu" trên S26, các ngưỡng của 019 vẫn đạt — 0 px chồng lấn giữa các tên lơ lửng (kể cả nhãn "{x}/3" và nhãn trạng thái của Nhà hàng, dài nhất "Đang học 4/5" và "Đã hoàn thành") ở mọi góc nhìn và vùng chạm ≥ 44×44 px (019 NFR-4), tốc độ khung hình trên thiết bị tham chiếu (019 NFR-2), menu "Chỉ đường" 9 dòng, mỗi dòng cao ≥ 44 px, không cần cuộn ở mọi cửa sổ rộng 360 – 1920 px và cao 640 – 1080 px và cao ≤ 70% chiều cao cửa sổ ở 360×640 – 430×932 (019 NFR-10; 9 dòng × 44 px cùng lề trên dưới ≤ 448 px = 70% của 640 px) —, và phần Phố giao tiếp có từ V26-54 làm lần mở S26 đầu tiên tải thêm ≤ 300 KB dữ liệu sau nén so với khi không có 022 (phần thêm của V26-57 tính riêng ở NFR-15).
- NFR-10: Observability: 100% lần bắt đầu nhánh (tình huống), lần hoàn thành nhánh (tình huống, số lỗi, thời lượng), lần rời trước khi nhánh xong (lượt đã tới), cùng — từ V26-58 — lần bắt đầu lần ghé (nguồn: công trình, mục danh sách, thẻ 2D, đường dẫn, đường dẫn cũ tới S29 hay tới tình huống, "Học lại"), lần chọn nhánh (tình huống, ở lượt chọn việc hay lượt hỏi thêm, đã hoàn thành trước đó hay chưa), lần chào ra về (số nhánh đã xong trong lần ghé), lần rời lần ghé (phần đang ở: mở đầu, nhánh và lượt đã tới, lượt hỏi thêm, phần kết), lần mở S31 (lần đi mới hay tiếp tục, bản 3D hay bản 2D), lần bắt đầu và lần xong mỗi chặng (chặng, số lỗi, thời lượng), lần rời giữa chặng (chặng, lượt đã tới), lần "Bắt đầu lại từ đầu", lần hoàn thành câu chuyện (tổng số lỗi, tổng thời lượng), lần chuyển sang bản 2D hay dừng chuyển động vì khung hình thấp, lần mở cuộc hội thoại (S30; trước V26-58 là S29) của "Ga tàu & sân bay" (nguồn: chạm "Sân bay", chạm "Ga tàu", mục danh sách, thẻ 2D hay đường dẫn — V26-57), thiết bị không có giọng đọc tiếng Trung Phổ thông (họ hệ điều hành / trình duyệt), lỗi đọc câu và lỗi lưu kết quả hay tiến độ (kèm số lần thử lại) được ghi nhật ký có cấu trúc gồm thời điểm, mã HV, mã workspace, mã tình huống hoặc mã chặng, loại thao tác và kết quả, không chứa họ tên, email hay lời thoại, truy vết được trong ≥ 90 ngày.
- NFR-11: Performance: phần không phải 3D của S31 (thanh trên, bảng dưới với tiêu đề chặng và dòng "Tiếp theo") hiển thị p95 ≤ 2 giây trên mạng 4G (≥ 10 Mbps) ở chiều rộng 360 px sau khi nhân vật tới cửa công trình "Nhà hàng" hoặc sau khi chọn mục / thẻ của nó, và không chờ phần 3D; phòng 3D hiển thị đầy đủ p95 ≤ 3 giây; lần mở S31 đầu tiên tải thêm ≤ 800 KB dữ liệu sau nén ngoài phần S26 đã tải (kể cả phần 3D và nhân vật chibi S26 đã dùng); phòng và các nhân vật không dùng tệp mô hình 3D tải từ bên ngoài (0 tệp, như 019 NFR-1).
- NFR-12: Performance: trên thiết bị tham chiếu của 017 / 019 (điện thoại Android tầm trung 4 GB RAM, Chrome bản hiện hành) và trên iPhone với Safari iOS 17 trở lên, phòng 3D của S31 đạt trung vị ≥ 30 khung hình/giây và phần trăm thứ 5 ≥ 24 khung hình/giây trong 60 giây có nhân vật của HV đi bộ, các nhân vật khác chuyển động và bong bóng hiển thị; nhân vật của HV bắt đầu đi p95 ≤ 150 ms sau khi chạm sàn, chạm nhân vật có dấu chỉ hoặc chọn "Nói chuyện với {vai}"; bong bóng của một câu hiển thị p95 ≤ 100 ms sau thời điểm câu đó tới lượt (AC-5.3, AC-17.5).
- NFR-13: Usability: S31 dùng được ở chiều rộng 360–430 px cầm dọc và từ 1024 px bằng chuột và bàn phím, không có cuộn ngang ở 360–1920 px; ở 360×640 với "Pinyin" bật và "Nghĩa" tắt, bong bóng của câu mới nhất (trọn vẹn) và cả 3 phương án nhìn thấy cùng lúc không cần cuộn ở 100% lượt của 5 chặng; chữ Hán trong bong bóng và phương án cao ≥ 20 px, pinyin và nghĩa ≥ 13 px; mọi nút, phương án và vùng chạm của mỗi nhân vật kia ≥ 44×44 px ở mọi góc nhìn; 0 bong bóng bị cắt hay chồng lên thanh trên hoặc bảng dưới ở 360×640 – 430×932 và 1024×768 – 1920×1080; nền bong bóng đục ≥ 95% và chữ trong bong bóng tương phản ≥ 4,5:1 với nền đó.
- NFR-14: Reliability: trong 100 lần rời S31 ở một điểm ngẫu nhiên (giữa chặng, giữa hai chặng, trong đoạn nối, lúc đang lưu), lần mở kế tiếp trên cùng thiết bị và trên thiết bị khác tiếp tục đúng từ đầu chặng đầu tiên chưa xong ở 100% lần, với 0 chặng đã xong bị mất hay bị tính hai lần và 0 lần hoàn thành câu chuyện bị mất; khi kết nối trở lại trong lúc S31 còn mở, tiến độ được lưu ≤ 10 giây sau đó; khi hai thiết bị của một HV cùng xong một chặng gần như cùng lúc, chặng đó được ghi nhận đúng 1 lần; với 100 chuỗi lần đi có số lỗi ngẫu nhiên, "Lần tốt nhất" luôn bằng tổng số lỗi nhỏ nhất của các lần đi đã hoàn thành.
- NFR-15: Performance: so với S26 trước V26-57, phần thiết kế lại 7 công trình chủ đề và phần ngoại ô (dải rừng ngăn, "Đường ra ngoại ô", "Sân bay", "Ga tàu") làm lần mở S26 đầu tiên tải thêm ≤ 400 KB dữ liệu sau nén, dùng 0 tệp mô hình 3D tải từ bên ngoài (mọi hình khối dựng bằng chương trình như 019 §7), và các ngưỡng của 019 NFR-1 vẫn đạt — phần không phải 3D của S26 p95 ≤ 2 giây, bản đồ 3D p95 ≤ 3 giây trên mạng 4G (≥ 10 Mbps) ở chiều rộng 360 px.
- NFR-16: Performance: trên thiết bị tham chiếu của 017 / 019 (điện thoại Android tầm trung 4 GB RAM, Chrome bản hiện hành) và trên iPhone với Safari iOS 17 trở lên, bản đồ đã mở rộng đạt trung vị ≥ 30 khung hình/giây và phần trăm thứ 5 ≥ 24 khung hình/giây (019 NFR-2) trong 60 giây kéo, phóng to thu nhỏ và cho nhân vật đi từ quảng trường ra "Sân bay" rồi "Ga tàu", kể cả ở mức nhỏ nhất (toàn bộ bản đồ đã mở rộng trong cửa sổ, với 3 máy bay đỗ trên sân đỗ — V26-58); nhân vật bắt đầu đi p95 ≤ 150 ms sau khi chạm hoặc chọn dòng "Sân bay" / "Ga tàu", kể cả khi đích là điểm trước cửa của công trình ngoại ô xa nhất so với vị trí của nhân vật; biểu tượng 3D của cả 9 dòng menu "Chỉ đường" hiển thị p95 ≤ 2 giây sau khi bản đồ 3D tải xong (019 NFR-10).
- NFR-17: Usability: ở 360×640 – 430×932 và 1280×720 – 1920×1080, mức phóng to 50 %, khi một công trình #8 – #16 ở giữa cửa sổ thì ít nhất 2 đặc điểm tối thiểu của dòng của nó trong bảng "Diện mạo công trình chủ đề" (§7) nhìn thấy được, mỗi đặc điểm có cạnh hiển thị ≥ 12 px; ở mức nhỏ nhất (0 %) và 360×640, đường băng của "Sân bay" và đường ray của "Ga tàu" mỗi cái dài ≥ 40 px trên màn hình; 100% công trình #8 – #16 có trong danh sách tương đương với tên đọc được là tên lơ lửng kèm nhãn tiến độ (019 AC-11.1).
- NFR-18: Performance: (V26-58) trên thiết bị tham chiếu của NFR-2, câu HV chọn ở lượt chọn việc hay lượt hỏi thêm hiển thị trong dòng hội thoại p95 ≤ 100 ms sau khi chạm hoặc nhấn phím; 0 màn hình hay chỉ báo đang tải xuất hiện giữa phần mở đầu, các nhánh, các lượt hỏi thêm và phần kết ở 100% trong 100 lần ghé thử với mọi thứ tự nhánh, kể cả khi mất kết nối sau khi câu đầu tiên của lần ghé đã hiển thị; câu đầu tiên sau mỗi lần chọn xuất hiện theo nhịp 0,8 – 1,5 giây của AC-5.3 (hoặc ngay sau khi câu trước được đọc xong).

## 7. Key Entities

- **Chủ đề giao tiếp** — một nơi chốn đời sống (8 chủ đề, bảng dưới): số thứ tự, tên (tên lơ lửng trên S26, tiêu đề
  S29), tên tiếng Trung + pinyin, mô tả ngắn, hình minh họa nơi chốn (nền của S30; với Nhà hàng: bản 2D của S31), một
  **công trình chủ đề** trên Phố giao tiếp với **điểm trước cửa** (như mọi công trình của 019) — từ V26-57 chủ đề 8 "Ga tàu
  & sân bay" có **hai** công trình chủ đề ở ngoại ô, "Sân bay" và "Ga tàu", và không còn tòa nhà trên phố —, đúng 3 tình huống — trừ
  chủ đề Nhà hàng, từ V26-55 là **một câu chuyện liên tục 5 chặng** trên S31. Từ V26-58, 3 tình huống của mỗi chủ đề 2 – 8
  là 3 **nhánh** của **một cuộc hội thoại** trên S30 (dưới). Cố định, giống nhau cho mọi HV và workspace (AC-11.1, AC-11.7).
- **Tình huống giao tiếp** — một chuỗi hoạt động thật ở nơi chốn đó: chủ đề, thứ tự 1 – 3, tên + tên tiếng Trung, cấp
  HSK 1 – 3, **vai của HV** và **nhân vật kia** (tên vai tiếng Việt + chữ Hán + pinyin), **mục tiêu** (hiển thị trên
  S29), **bối cảnh** (1 – 2 câu tiếng Việt, đầu S30), **trình tự hoạt động** (bảng dưới), **kịch bản**, **từ mới**. Từ
  V26-55, 21 tình huống của chủ đề 2 – 8 được học trên S30; 3 tình huống 1.1 – 1.3 là nguồn nội dung của câu chuyện Nhà
  hàng (chặng 1, 2, 4, 5) và không còn được học riêng (AC-14.2). Từ V26-58 mỗi tình huống của chủ đề 2 – 8 là một **nhánh**
  của cuộc hội thoại của chủ đề, có thêm **câu chọn việc** và **câu chọn việc nối tiếp**; tên tình huống là **tên việc**
  trên phương án của lượt chọn việc và lượt hỏi thêm; mục tiêu và vai không còn hiển thị (S29 thôi hiển thị) nhưng vẫn
  ràng buộc người viết.
- **Kịch bản** — 6 – 12 **câu** theo thứ tự; mỗi câu: người nói (nhân vật kia hoặc HV), chữ Hán giản thể, pinyin, nghĩa
  tiếng Việt. Mỗi câu của HV là một **lượt** (3 – 6 lượt mỗi tình huống) gồm đúng 3 **phương án** (1 đúng là câu của kịch
  bản; 2 sai, mỗi câu sai có chữ Hán, pinyin, nghĩa, loại sai và **gợi ý** tiếng Việt riêng) và **lời nhắc** tiếng Việt
  khi lượt không đứng ngay sau câu của nhân vật kia (AC-11.2, AC-11.3). Một chặng của câu chuyện Nhà hàng có kịch bản cùng
  dạng, 4 – 12 câu với 2 – 6 lượt (AC-11.8).
- **Từ mới** — 5 – 10 từ của tình huống (0 – 10 của một chặng): chữ Hán, pinyin, nghĩa tiếng Việt; gồm mọi từ của câu
  nhân vật kia, câu nối và câu đúng nằm ngoài danh mục HSK 1 – n (AC-11.4).
- **Lần học** — một lần HV đi qua một tình huống trên S30: thứ tự phương án đã xáo của mỗi lượt, các phương án đã chọn,
  số **lỗi** (mỗi lần chọn sai = 1 lỗi, ≤ 2 mỗi lượt). Chỉ tồn tại trong lúc S30 mở; được ghi nhận khi câu cuối hiển thị
  (AC-10.1), không được ghi nhận gì nếu HV rời trước (AC-10.2); không lưu dở để học tiếp. Từ V26-58, trên S30 một lần học là
  một **lần ghé** (dưới); lỗi được đếm theo từng nhánh.
- **Tiến độ tình huống** — với mỗi HV và mỗi tình huống của chủ đề 2 – 8: "Chưa học" / "Đã hoàn thành", **Lần tốt nhất**
  = số lỗi nhỏ nhất của mọi lần hoàn thành. "{x}/3" của một chủ đề = số tình huống "Đã hoàn thành" của chủ đề. Riêng của
  HV, chung cho mọi thiết bị (AC-10.4, REQ-12). Từ V26-58 một tình huống "Đã hoàn thành" khi câu cuối của nhánh của nó hiển
  thị (AC-10.1); vì nhánh k của chủ đề t chính là tình huống t.k, mọi "Đã hoàn thành" và "Lần tốt nhất" ghi trước V26-58
  được giữ nguyên, không chuyển đổi gì, và lần hoàn thành mới so với chúng.
- **Cuộc hội thoại của chủ đề** (V26-58) — với mỗi chủ đề 2 – 8: **nhân vật mở đầu**, **bối cảnh chung**, **phần mở
  đầu**, **lượt chọn việc**, 3 **nhánh** (= 3 tình huống của chủ đề), các **câu chuyển**, **lượt hỏi thêm** sau mỗi nhánh,
  **câu chào ra về** và **phần kết** (bảng "Mở đầu cuộc hội thoại" dưới; AC-11.9). Trình tự của một lần ghé: phần đầu của
  AC-3.2 → bối cảnh chung → phần mở đầu → lượt chọn việc → [câu chuyển] → bối cảnh nhánh → kịch bản nhánh → "Đã xong tình
  huống …" → câu hỏi thêm → lượt hỏi thêm → (việc khác: [câu chuyển] → nhánh … | "Ra về": câu chào ra về → câu kết) →
  "Xem tổng kết" (REQ-25).
- **Nhân vật mở đầu** — nhân vật kia chào HV và hỏi HV cần làm gì ở phần mở đầu (ví dụ lễ tân, nhân viên ngân hàng);
  cùng dạng tên vai "{vai} · {chữ Hán} {pinyin}" như nhân vật của tình huống; có thể trùng nhân vật của một hay cả 3 nhánh.
- **Lượt chọn việc** — lượt của HV ngay sau phần mở đầu: 3 phương án là 3 câu chọn việc của 3 nhánh, **đều đúng**, kèm
  tên việc; không có câu sai, gợi ý hay lỗi; câu HV chọn quyết định nhánh (REQ-26).
- **Lượt hỏi thêm** — lượt của HV ngay sau câu hỏi thêm (ví dụ 还有别的事吗？) ở cuối mỗi nhánh: câu chọn việc nối tiếp của
  các nhánh chưa xong trong lần ghé + câu chào ra về ("Ra về", luôn ở cuối); mọi phương án đều được chấp nhận (REQ-26).
- **Câu chuyển** — 0 – 2 câu của người vừa hỏi (nhân vật mở đầu hoặc nhân vật của nhánh vừa xong) dẫn HV sang nhân vật
  của nhánh được chọn khi đó là người khác (ví dụ nhân viên ngân hàng chỉ sang quầy bưu điện); hiển thị và đọc như câu của
  nhân vật kia, không có lượt của HV; không tính vào 5 – 12 câu của kịch bản nhánh.
- **Phần kết** — câu chào ra về của HV rồi 1 – 2 câu kết của nhân vật đang nói chuyện với HV; câu kết cuối cùng là câu cuối
  của lần ghé (AC-5.4, AC-25.4).
- **Nhánh đang diễn ra** — từ câu đầu tiên sau câu chọn việc của nhánh (câu chuyển, bối cảnh hay câu của kịch bản nhánh)
  tới khi câu cuối của kịch bản nhánh hiển thị; chỉ trong khoảng này thanh trên có "{tên tình huống} · {tên chủ đề}" và
  "Lượt {i}/{n}" (AC-4.1), và chỉ khi đã có lượt được trả lời đúng trong khoảng này "Quay lại" mới hỏi "Rời cuộc hội
  thoại?" (AC-10.3).
- **Lần ghé** — một lần HV đi qua cuộc hội thoại của một chủ đề trên S30, từ câu đầu tiên của phần mở đầu tới "Tổng kết"
  hoặc tới khi rời S30: các nhánh đã xong theo thứ tự, mỗi nhánh với số lỗi của nó, nhánh đang diễn ra (thứ tự phương án
  đã xáo, các phương án đã chọn, số lỗi). Chỉ tồn tại trong lúc S30 mở, không lưu để học tiếp (AC-25.5); mỗi nhánh đã xong
  được ghi nhận ngay vào tiến độ tình huống (AC-10.1). Mỗi nhánh nhiều nhất một lần trong một lần ghé (AC-3.3).
- **Câu chuyện Nhà hàng** (V26-55) — chủ đề Nhà hàng dưới dạng một câu chuyện liên tục trên S31: 5 **chặng** theo thứ tự
  (bảng "Câu chuyện Nhà hàng"), các **đoạn nối** giữa chúng (bảng "Đoạn nối"), một **phòng ăn 3D** với 4 **điểm gặp** và
  các **nhân vật trong nhà hàng**; cấp HSK 2 – 3; cố định, giống nhau cho mọi HV và workspace (AC-11.1, AC-11.8,
  AC-19.1).
- **Chặng** — một đoạn của câu chuyện ở một điểm gặp với một nhân vật kia: số thứ tự 1 – 5, tên + tên tiếng Trung, cấp
  HSK, điểm gặp, nhân vật nói với HV, **bối cảnh** (1 – 2 câu tiếng Việt, hiện trong bảng dưới trước khi chặng bắt đầu),
  kịch bản (cùng quy tắc lượt / phương án / gợi ý / lời nhắc của AC-11.3), **chuyển động của kịch bản** trong chặng (ví
  dụ chặng 1: phục vụ dẫn bạn tới bàn sau câu 3; chặng 2: phục vụ đi tới bàn sau khi được gọi), từ mới. Bắt đầu khi nhân
  vật của HV tới điểm gặp (AC-16.2); xong khi câu cuối hiển thị (AC-19.2).
- **Đoạn nối** — phần chạy tự động ngay sau câu cuối của chặng 1 – 4 (AC-19.1): chuyển động của kịch bản (ví dụ phục vụ
  mang món ra), 0 – 2 **câu nối** của nhân vật kia (không có lượt của HV; hiển thị bằng bong bóng và đọc như câu của nhân
  vật kia — AC-17.5), rồi trạng thái chờ chặng sau (AC-16.1). Không có gì để lưu trong đoạn nối: rời lúc đó thì lần sau mở
  ở trạng thái cuối của đoạn nối (AC-14.4).
- **Điểm gặp** — chỗ nhân vật của HV đứng (hay ngồi) khi nói chuyện trong một chặng: "Cửa vào", "Bàn của bạn", "Quầy bếp",
  "Quầy thu ngân" (bảng "Điểm gặp"). "{điểm}" trong tên đọc được của vùng cảnh (AC-21.3) = tên điểm gặp nơi nhân vật của
  HV đang đứng hay ngồi, hoặc "Trong phòng ăn" khi ở chỗ khác.
- **Nhân vật trong nhà hàng** — nhân vật của HV, bạn đi cùng, phục vụ, đầu bếp, thu ngân, khách khác (bảng "Nhân vật trong
  nhà hàng"); nhân vật chibi cùng phong cách với nhân vật của 011 / 019, hình dáng cố định giống nhau cho mọi HV; chỉ nhân
  vật của HV dùng nhân vật đã lưu của HV (AC-15.3).
- **Lần đi** — một lần HV đi qua câu chuyện từ chặng 1: các chặng đã xong theo thứ tự, mỗi chặng kèm số lỗi của nó, và —
  chỉ trong lúc S31 mở — chặng đang học (thứ tự phương án đã xáo, các phương án đã chọn, số lỗi). Mỗi HV có nhiều nhất một
  lần đi đang dở; lần đi kết thúc khi chặng 5 xong (AC-19.5) hoặc khi HV bắt đầu lại (AC-18.5). Lưu theo chặng (không theo
  lượt), ở phía hệ thống, chung cho mọi thiết bị (AC-19.3, AC-19.4). Số lỗi của lần đi = tổng số lỗi của 5 chặng.
- **Tiến độ câu chuyện** — với mỗi HV: lần đi đang dở (nếu có) và các chặng đã xong của nó, đã từng hoàn thành câu chuyện
  hay chưa, **Lần tốt nhất** = số lỗi nhỏ nhất của mọi lần đi đã hoàn thành; nhãn trên S26: "Chưa học" / "Đang học {k}/5"
  / "Đã hoàn thành" (AC-14.1). Riêng của HV (REQ-12). Tiến độ của tình huống 1.1 – 1.3 ghi trước V26-55 (chỉ có ở môi
  trường phát triển / kiểm thử — module chưa phát hành) không được chuyển sang tiến độ câu chuyện và không hiển thị ở đâu.
- **Sàn đi được** (S31) — phần sàn của phòng ăn không có tường, bàn, ghế, quầy, gian bếp hay nhân vật; nhân vật của HV chỉ
  đi trên đó (AC-16.3, AC-16.4). **Mét** trong S31 = chiều cao nhân vật chibi đứng, như 019 §7.
- **Cài đặt trên thiết bị** — "Pinyin" (bật sẵn), "Nghĩa" (tắt sẵn), "Tự động đọc" (bật sẵn): lưu trên từng thiết bị,
  không theo tài khoản, chung cho S30 và S31 (AC-7.2, AC-8.3).
- **Giọng đọc tiếng Trung Phổ thông của thiết bị** — một giọng đọc có sẵn trên thiết bị / trình duyệt của HV mà ngôn ngữ
  là tiếng Trung Phổ thông (Trung Quốc đại lục được ưu tiên; Đài Loan, Singapore được dùng khi không có); giọng tiếng
  Quảng Đông (Hồng Kông) không tính (AC-8.1, AC-8.4). Văn bản gửi cho giọng đọc chỉ là chữ Hán của câu / từ / phương án.
  Mọi nhân vật trong nhà hàng dùng cùng một giọng đọc của thiết bị.

**Bảng "Chủ đề và tình huống" (nguyên văn — AC-2.1, AC-2.4, AC-3.1, AC-3.2, AC-11.1).** Tên, tên tiếng Trung, mô tả
ngắn, tên tình huống, cấp, vai, mục tiêu là câu chữ hiển thị; trình tự hoạt động là tiêu chí cho người viết kịch bản và
người đọc soát (AC-11.2); cột "Hình" chỉ để định hướng thiết kế. Từ V26-55, các dòng 1.1 – 1.3 là nguồn của câu chuyện Nhà hàng (bảng "Câu chuyện Nhà hàng" bên dưới) — tên, mục tiêu và vai của chúng không còn hiển thị trên S29. Từ V26-57, cột "Công trình trên S26 (gợi ý)" được thay bằng bảng "Diện mạo công trình chủ đề" (tiêu chí kiểm thử, bên dưới); chủ đề 8 có hai công trình ở ngoại ô. Từ V26-58 (S29 thôi hiển thị): tên, tên tiếng Trung và mô tả ngắn của chủ đề hiện ở đầu dòng hội thoại của S30 (AC-3.2); tên tình huống là tên việc ở lượt chọn việc và lượt hỏi thêm, tiêu đề nhánh trên thanh trên và trong "Tổng kết"; tên tiếng Trung, cấp, vai và mục tiêu của tình huống không còn hiển thị mà là ràng buộc cho người viết (cấp: AC-11.4).

| # | Chủ đề (tên lơ lửng, tiêu đề S29) | Tên tiếng Trung | Mô tả ngắn | Hình minh họa nơi chốn (S30; Nhà hàng: bản 2D của S31) | Công trình trên S26 (gợi ý) |
|---|------------------------------------|-----------------|------------|------------------------------|-----------------------------|
| 1 | Nhà hàng | 餐厅 cāntīng | Vào quán, gọi món, đổi món, trò chuyện với đầu bếp, thanh toán và ra về. | Phòng ăn có bàn gỗ, quầy thu ngân, quầy bếp, đèn lồng (cùng bố cục phòng ăn 3D của S31) | Nhà hàng mái ngói đỏ, đèn lồng, biển 餐厅 |
| 2 | Khách sạn | 酒店 jiǔdiàn | Nhận phòng, báo phòng có vấn đề và trả phòng. | Sảnh có quầy lễ tân | Tòa 4 tầng, mái hiên trước cửa, biển 酒店 |
| 3 | Siêu thị & chợ | 超市和市场 chāoshì hé shìchǎng | Tìm hàng, hỏi giá, mặc cả và thanh toán. | Kệ hàng siêu thị và sạp hoa quả | Siêu thị mặt kính, sạp hoa quả trước cửa |
| 4 | Trà sữa & cà phê | 奶茶店和咖啡馆 nǎichádiàn hé kāfēiguǎn | Gọi đồ uống theo ý mình: cỡ, đường, đá, mang đi. | Quầy gọi đồ uống có bảng thực đơn | Quán nhỏ có cốc trà sữa lớn trên mái |
| 5 | Đi lại & hỏi đường | 出行和问路 chūxíng hé wèn lù | Hỏi đường, đi taxi và đi tàu điện ngầm. | Góc phố có taxi và lối xuống tàu điện ngầm | Trạm có mái che, taxi đỗ, biển tàu điện ngầm |
| 6 | Bệnh viện & nhà thuốc | 医院和药店 yīyuàn hé yàodiàn | Đặt lịch khám, tả triệu chứng và mua thuốc. | Phòng khám và quầy thuốc | Tòa trắng có chữ thập đỏ, cửa hiệu thuốc chữ thập xanh (V26-57) |
| 7 | Ngân hàng & bưu điện | 银行和邮局 yínháng hé yóujú | Đổi tiền, làm thẻ ngân hàng và gửi bưu kiện. | Quầy giao dịch có vách kính | Tòa có cột trước cửa, hòm thư xanh |
| 8 | Ga tàu & sân bay | 火车站和机场 huǒchēzhàn hé jīchǎng | Mua vé tàu, làm thủ tục bay và hỏi khi bị trễ. | Sảnh ga có bảng giờ tàu | Hai công trình ở ngoại ô: #15 "Sân bay", #16 "Ga tàu" (V26-57) |

| Tình huống | Tên · tên tiếng Trung | Cấp | Vai của bạn · nhân vật kia | Mục tiêu (S29) | Trình tự hoạt động |
|------------|------------------------|-----|----------------------------|----------------|--------------------|
| 1.1 | Gọi món · 点菜 diǎn cài | HSK 2 | Khách · Phục vụ 服务员 fúwùyuán | Báo số người, gọi món ăn và đồ uống, xác nhận lại món. | Kịch bản tham chiếu (nguyên văn, dưới) — từ V26-55 là chặng 1 của câu chuyện Nhà hàng |
| 1.2 | Gọi thêm và đổi món · 加菜和换菜 jiā cài hé huàn cài | HSK 3 | Khách · Phục vụ 服务员 fúwùyuán | Gọi phục vụ, đổi món quá cay, gọi thêm cơm và xin thêm đũa. | 1) gọi phục vụ tới bàn; 2) nói món vừa mang ra quá cay, hỏi đổi được không; 3) chọn món không cay phục vụ gợi ý; 4) gọi thêm một bát cơm; 5) xin thêm một đôi đũa; 6) phục vụ xác nhận, HV cảm ơn — từ V26-55 là nguồn của chặng 2 |
| 1.3 | Thanh toán · 买单 mǎidān | HSK 2 | Khách · Phục vụ 服务员 fúwùyuán | Gọi tính tiền, trả bằng điện thoại và xin gói đồ ăn mang về. | 1) gọi phục vụ tính tiền; 2) phục vụ báo tổng tiền → hỏi trả bằng điện thoại được không; 3) quét mã, báo đã trả; 4) xin gói đồ ăn còn thừa mang về; 5) chào ra về — từ V26-55 là nguồn của chặng 4 (bước 1 – 4, với thu ngân) và chặng 5 (bước 5) |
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

Phân bố cấp của 21 tình huống học trên S30: HSK 1 — 3 (3.1, 4.2, 5.1); HSK 2 — 11; HSK 3 — 7; 5 chặng của câu chuyện Nhà
hàng: HSK 2 — 4 (chặng 1, 3, 4, 5), HSK 3 — 1 (chặng 2); mỗi chủ đề có ít nhất một tình huống hoặc chặng HSK 1 hoặc HSK 2. Kịch bản đầy đủ của 21 tình huống của chủ đề 2 – 8 và của chặng 2 – 5 cùng các đoạn nối (bối cảnh, câu, câu nối, phương án, gợi ý, lời nhắc, từ mới) **được
viết trong lúc xây module** theo đúng các quy tắc của REQ-11 và mục này, rồi **chủ dự án duyệt** cùng lượt đọc soát của
giáo viên tiếng Trung (NFR-4); mục tiêu, cấp, vai và trình tự hoạt động ở bảng trên là ràng buộc cho người viết.

**Bảng "Mở đầu cuộc hội thoại" (V26-58 — AC-4.2, AC-11.1, AC-11.9, AC-11.10, REQ-25, REQ-26).** Cột "Nhân vật mở đầu ·
vai của HV" và "Nhân vật của nhánh" là tiêu chí kiểm thử (nhãn của AC-4.2); bối cảnh chung, câu mở đầu, câu chọn việc và
câu chuyển là **câu đề xuất** — câu chữ cuối cùng theo REQ-11, được giáo viên tiếng Trung đọc soát và chủ dự án duyệt
(NFR-4); riêng câu mở đầu của Ngân hàng & bưu điện là ví dụ của chủ dự án. 3 nhánh là 3 tình huống của bảng trên, theo
thứ tự 1 – 3 (thứ tự trên màn hình được xáo — AC-26.1). Nhà hàng không có trong bảng (câu chuyện S31).

| # | Chủ đề | Nhân vật mở đầu · vai của HV | Bối cảnh chung (đề xuất) | Phần mở đầu (đề xuất) | Câu chọn việc của nhánh 1 · 2 · 3 (đề xuất) | Nhân vật của nhánh khác nhân vật mở đầu · câu chuyển (đề xuất) |
|---|--------|------------------------------|--------------------------|-----------------------|---------------------------------------------|------------------------------------------------------------------|
| 2 | Khách sạn | Lễ tân 前台 qiántái · Khách | Bạn kéo vali vào sảnh khách sạn. Lễ tân ở quầy mỉm cười chào bạn. | 您好！欢迎光临。请问有什么可以帮您？ Nín hǎo! Huānyíng guānglín. Qǐngwèn yǒu shénme kěyǐ bāng nín? — Xin chào! Chào mừng quý khách. Xin hỏi tôi có thể giúp gì ạ? | 2.1 我要办入住。 Wǒ yào bàn rùzhù. — Tôi muốn làm thủ tục nhận phòng. · 2.2 我的房间有问题。 Wǒ de fángjiān yǒu wèntí. — Phòng của tôi có vấn đề. · 2.3 我想退房。 Wǒ xiǎng tuìfáng. — Tôi muốn trả phòng. | — (cả 3 nhánh với lễ tân) |
| 3 | Siêu thị & chợ | Nhân viên siêu thị 店员 diànyuán · Khách hàng | Bạn vào một siêu thị cạnh chợ. Một nhân viên đang xếp hàng lên kệ quay sang hỏi bạn. | 你好！你要买什么？ Nǐ hǎo! Nǐ yào mǎi shénme? — Chào bạn! Bạn muốn mua gì? | 3.1 请问，牛奶在哪儿？ Qǐngwèn, niúnǎi zài nǎr? — Xin hỏi, sữa ở đâu? · 3.2 我想去市场买水果。 Wǒ xiǎng qù shìchǎng mǎi shuǐguǒ. — Tôi muốn ra chợ mua hoa quả. · 3.3 我买好了，在哪儿付钱？ Wǒ mǎihǎo le, zài nǎr fù qián? — Tôi mua xong rồi, trả tiền ở đâu? | 3.2 Người bán hàng 老板 lǎobǎn · 市场就在旁边。 Shìchǎng jiù zài pángbiān. — Chợ ở ngay bên cạnh. 3.3 Thu ngân 收银员 shōuyínyuán · câu chuyển do người viết đề xuất |
| 4 | Trà sữa & cà phê | Nhân viên quán 店员 diànyuán · Khách | Bạn bước tới quầy gọi đồ uống của một quán trà sữa kiêm cà phê. | 你好！想喝点儿什么？ Nǐ hǎo! Xiǎng hē diǎnr shénme? — Chào bạn! Bạn muốn uống gì? | 4.1 我要一杯奶茶。 Wǒ yào yì bēi nǎichá. — Cho tôi một cốc trà sữa. · 4.2 我要一杯咖啡。 Wǒ yào yì bēi kāfēi. — Cho tôi một cốc cà phê. · 4.3 不好意思，我的饮料做错了。 Bù hǎoyìsi, wǒ de yǐnliào zuòcuò le. — Xin lỗi, đồ uống của tôi bị làm nhầm rồi. | — (cả 3 nhánh với nhân viên quán) |
| 5 | Đi lại & hỏi đường | Người qua đường 路人 lùrén · Người hỏi đường | Bạn đứng ở góc phố có trạm chờ, bãi taxi và lối xuống tàu điện ngầm. Một người qua đường thấy bạn đang nhìn quanh. | 你好！你要去哪儿？ Nǐ hǎo! Nǐ yào qù nǎr? — Chào bạn! Bạn muốn đi đâu? | 5.1 请问，地铁站在哪儿？ Qǐngwèn, dìtiězhàn zài nǎr? — Xin hỏi, ga tàu điện ngầm ở đâu? · 5.2 我想坐出租车。 Wǒ xiǎng zuò chūzūchē. — Tôi muốn đi taxi. · 5.3 我想坐地铁去火车站。 Wǒ xiǎng zuò dìtiě qù huǒchēzhàn. — Tôi muốn đi tàu điện ngầm tới ga tàu hỏa. | 5.2 Tài xế 司机 sījī · 出租车就在那儿。 Chūzūchē jiù zài nàr. — Taxi ở ngay đằng kia. 5.3 Nhân viên ga 工作人员 gōngzuò rényuán · câu chuyển do người viết đề xuất |
| 6 | Bệnh viện & nhà thuốc | Nhân viên bệnh viện 工作人员 gōngzuò rényuán · Người bệnh | Bạn vào sảnh bệnh viện và tới quầy hướng dẫn ở tầng một; nhà thuốc ở ngay cạnh sảnh. | 您好！请问有什么可以帮您？ Nín hǎo! Qǐngwèn yǒu shénme kěyǐ bāng nín? — Xin chào! Xin hỏi tôi có thể giúp gì ạ? | 6.1 我想预约看病。 Wǒ xiǎng yùyuē kàn bìng. — Tôi muốn đặt lịch khám. · 6.2 我不舒服，想看医生。 Wǒ bù shūfu, xiǎng kàn yīshēng. — Tôi thấy không khỏe, muốn gặp bác sĩ. · 6.3 我想买药。 Wǒ xiǎng mǎi yào. — Tôi muốn mua thuốc. | 6.2 Bác sĩ 医生 yīshēng · 医生在里边，请进。 Yīshēng zài lǐbian, qǐng jìn. — Bác sĩ ở bên trong, mời vào. 6.3 Dược sĩ 药师 yàoshī · 药店在一楼。 Yàodiàn zài yī lóu. — Nhà thuốc ở tầng một. |
| 7 | Ngân hàng & bưu điện | Nhân viên ngân hàng 工作人员 gōngzuò rényuán · Khách hàng | Bạn lấy số thứ tự rồi tới quầy giao dịch của ngân hàng; quầy bưu điện ở ngay bên cạnh. | 您好，请问您要办什么业务？ Nín hǎo, qǐngwèn nín yào bàn shénme yèwù? — Xin chào, xin hỏi anh/chị cần làm giao dịch gì ạ? (ví dụ của chủ dự án) | 7.1 我想换钱。 Wǒ xiǎng huàn qián. — Tôi muốn đổi tiền. · 7.2 我想办一张银行卡。 Wǒ xiǎng bàn yì zhāng yínhángkǎ. — Tôi muốn làm một thẻ ngân hàng. · 7.3 我想寄一个包裹。 Wǒ xiǎng jì yí ge bāoguǒ. — Tôi muốn gửi một bưu kiện. | 7.3 Nhân viên bưu điện 工作人员 gōngzuò rényuán · 寄包裹请去旁边的邮局。 Jì bāoguǒ qǐng qù pángbiān de yóujú. — Gửi bưu kiện xin mời sang bưu điện bên cạnh. |
| 8 | Ga tàu & sân bay | Nhân viên hướng dẫn 工作人员 gōngzuò rényuán · Hành khách | Bạn kéo vali vào sảnh và tới quầy hướng dẫn, nơi có bảng giờ tàu và giờ bay. | 您好！请问有什么可以帮您？ Nín hǎo! Qǐngwèn yǒu shénme kěyǐ bāng nín? — Xin chào! Xin hỏi tôi có thể giúp gì ạ? | 8.1 我想买火车票。 Wǒ xiǎng mǎi huǒchēpiào. — Tôi muốn mua vé tàu. · 8.2 我要办登机手续。 Wǒ yào bàn dēngjī shǒuxù. — Tôi muốn làm thủ tục lên máy bay. · 8.3 我的火车怎么还没来？ Wǒ de huǒchē zěnme hái méi lái? — Sao tàu của tôi vẫn chưa tới? | 8.1 Nhân viên bán vé 售票员 shòupiàoyuán, 8.2 Nhân viên sân bay 工作人员 gōngzuò rényuán, 8.3 Nhân viên ga 工作人员 gōngzuò rényuán · câu chuyển do người viết đề xuất |

Câu chung đề xuất cho mọi chủ đề (người viết có thể đổi theo nơi chốn và theo AC-11.10): câu hỏi thêm 还有别的事吗？ Hái
yǒu biéde shì ma? — "Anh/chị còn việc gì nữa không ạ?"; câu chào ra về 没有了，谢谢。再见！ Méiyǒu le, xièxie. Zàijiàn! —
"Không còn gì nữa, cảm ơn. Tạm biệt!"; câu kết 不客气，再见！ Bú kèqi, zàijiàn! — "Không có gì, tạm biệt!"; câu chọn việc nối
tiếp thường thêm 还 vào câu chọn việc (ví dụ 我还想换钱。 Wǒ hái xiǎng huàn qián. — "Tôi còn muốn đổi tiền."). Với chủ đề có
tình huống HSK 1 (3, 4, 5), từ nào của các câu chung nằm ngoài HSK 1 phải vào từ mới của phần mở đầu hoặc được thay.

**Chỉnh kịch bản nhánh cho liền mạch (V26-58 — AC-11.2).** Kịch bản của 21 tình huống được giữ, chỉ chỉnh: (1) lượt đầu
tiên của tình huống mà HV nói việc mình cần (ví dụ 7.2 bước 1 "nói muốn làm một thẻ ngân hàng") do câu chọn việc đảm nhận
— kịch bản nhánh bắt đầu từ câu trả lời của nhân vật kia; (2) 2.2 "gọi điện xuống lễ tân" và 6.1 "gọi điện đặt lịch khám"
thành nói trực tiếp ở quầy (vẫn đủ các bước còn lại: nói số phòng / chọn ngày giờ, đọc tên và số điện thoại); (3) bối
cảnh của nhánh nói rõ thời điểm khi cần (ví dụ 2.3 "Hai ngày sau, bạn xuống quầy để trả phòng.", 4.3 "Bạn đã gọi một cốc
trà sữa ít đường nhưng uống thấy rất ngọt."), để mọi thứ tự nhánh đều hợp lý; (4) câu chào cuối của kịch bản nhánh (ví dụ
"cảm ơn, chào") không được chào tạm biệt hẳn — lời chào ra về thuộc phần kết.

**Kịch bản tham chiếu "Nhà hàng · Gọi món" (nguyên văn — AC-11.6).** Cấp HSK 2. Vai của bạn: "Khách". Nhân vật kia:
"Phục vụ · 服务员 fúwùyuán". Bối cảnh: "Bạn và một người bạn vào một nhà hàng mì vào buổi trưa. Phục vụ ra đón ở cửa."
11 câu, 5 lượt của HV, không lượt nào cần lời nhắc. **Từ V26-55 đây là chặng 1 "Vào quán và gọi món" của câu chuyện Nhà hàng** (AC-11.6): bối cảnh trên là bối cảnh của chặng 1, sau câu 3 phục vụ dẫn bạn và bạn đi cùng tới bàn của bạn (chuyển động của kịch bản), 10 từ mới bên dưới là phần "Chặng 1" của "Từ mới" trong "Tổng kết" (AC-20.3); không câu nào được thêm, bớt hay sửa.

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

**Bảng "Câu chuyện Nhà hàng" (V26-55 — AC-11.1, AC-11.8, AC-19.1).** Tên, tên tiếng Trung, cấp, điểm gặp và nhân vật là
câu chữ hiển thị / tiêu chí kiểm thử; trình tự hoạt động là ràng buộc cho người viết và người đọc soát. Chặng 2, 4, 5 được
viết lại từ kịch bản đã có của tình huống 1.2, 1.3 cho liền mạch — một nhà hàng mì, một bữa trưa, cùng hai người và các
món đã gọi ở chặng 1 (mì bò, sủi cảo, nước ép) —, giữ các điểm học chính (lượng từ 碗 / 双, đổi món, trả bằng điện thoại,
gói mang về); chặng 3 là chặng mới. Cả câu chuyện: 5 chặng, 15 – 25 lượt (dự kiến 21: 5 + 6 + 4 + 4 + 2).

| Chặng | Tên · tên tiếng Trung | Cấp | Điểm gặp | Nhân vật nói với bạn | Nguồn | Trình tự hoạt động |
|-------|------------------------|-----|----------|----------------------|-------|--------------------|
| 1 | Vào quán và gọi món · 进门点菜 jìn mén diǎn cài | HSK 2 | Cửa vào, rồi Bàn của bạn | Phục vụ 服务员 fúwùyuán | Tình huống 1.1, nguyên văn (AC-11.6) | Kịch bản tham chiếu (trên), không thêm bớt câu nào; sau câu 3 phục vụ dẫn bạn và bạn đi cùng tới bàn của bạn, hai người ngồi xuống, rồi tới lượt 2 |
| 2 | Gọi thêm và đổi món · 加菜和换菜 jiā cài hé huàn cài | HSK 3 | Bàn của bạn | Phục vụ 服务员 fúwùyuán | Tình huống 1.2, viết lại cho liền mạch | 1) gọi phục vụ tới bàn (lời nhắc) — phục vụ đi tới bàn; 2) nói bát mì bò vừa mang ra quá cay, hỏi đổi được không; 3) đồng ý món không cay phục vụ gợi ý (mì cà chua trứng); 4) gọi thêm một thứ với đúng lượng từ (ví dụ một bát cơm); 5) xin thêm một đôi đũa (lời nhắc); 6) phục vụ xác nhận, bạn cảm ơn |
| 3 | Trò chuyện với đầu bếp · 和厨师聊天 hé chúshī liáotiān | HSK 2 | Quầy bếp | Đầu bếp 厨师 chúshī | Mới (V26-55) | 1) chào đầu bếp và khen bát mì vừa đổi (lời nhắc); 2) đầu bếp cảm ơn, hỏi có phải lần đầu tới quán → trả lời; 3) đầu bếp hỏi bạn là người nước nào → nói mình là người Việt Nam; 4) đầu bếp hẹn lần sau nấu mì bò không cay → hứa sẽ quay lại; câu cuối: đầu bếp cảm ơn và chỉ chỗ tính tiền ở quầy thu ngân |
| 4 | Thanh toán · 买单 mǎidān | HSK 2 | Quầy thu ngân | Thu ngân 收银员 shōuyínyuán | Tình huống 1.3 bước 1 – 4, viết lại (thu ngân thay phục vụ) | 1) nói với thu ngân là muốn tính tiền (lời nhắc); 2) thu ngân báo tổng tiền → hỏi trả bằng điện thoại được không; 3) quét mã, báo đã trả; 4) xin gói chỗ sủi cảo còn lại trên bàn mang về (lời nhắc khi cần); câu cuối: thu ngân nói sẽ nhờ phục vụ gói |
| 5 | Ra về · 离开餐厅 líkāi cāntīng | HSK 2 | Cửa vào | Phục vụ 服务员 fúwùyuán | Tình huống 1.3 bước 5, viết lại | 1) phục vụ đưa hộp sủi cảo, hỏi ăn có ngon không → khen ngon và cảm ơn; 2) chào ra về; câu cuối: phục vụ hẹn gặp lại lần sau |

**Bảng "Đoạn nối" (V26-55 — AC-19.1, AC-14.4).** Chuyển động là tiêu chí kiểm thử; câu nối và bối cảnh trong bảng là
**câu đề xuất** — câu chữ cuối cùng theo REQ-11, được giáo viên tiếng Trung đọc soát và chủ dự án duyệt (NFR-4); từ của
câu nối nằm ngoài HSK 1 – n của chặng sau được đưa vào "Từ mới" của chặng đó (AC-11.4). Bối cảnh của chặng 1 là nguyên văn.

| Trước / sau | Chuyển động của kịch bản | Câu nối (đề xuất) | Bối cảnh của chặng sau |
|-------------|--------------------------|-------------------|------------------------|
| Trước chặng 1 | — | — | "Bạn và một người bạn vào một nhà hàng mì vào buổi trưa. Phục vụ ra đón ở cửa." (nguyên văn, AC-11.6) |
| Sau chặng 1 | Phục vụ tới quầy bếp, đầu bếp nấu, phục vụ mang mì bò, sủi cảo và nước ép tới bàn của bạn rồi đứng chờ gần quầy bếp | Phục vụ: 您的菜来了，请慢用。 · Nín de cài lái le, qǐng màn yòng. · Món của anh/chị đây, mời anh/chị dùng bữa. | Đề xuất: "Bạn nếm thử bát mì bò — cay quá! Phục vụ đang đứng gần quầy bếp." |
| Sau chặng 2 | Phục vụ mang bát mì bò về quầy bếp, đầu bếp nấu món mới, phục vụ mang mì cà chua trứng, bát cơm và đôi đũa tới bàn rồi đứng chờ gần quầy bếp | Phục vụ: 这是您的西红柿鸡蛋面，请慢用。 · Zhè shì nín de xīhóngshì jīdàn miàn, qǐng màn yòng. · Đây là mì cà chua trứng của anh/chị, mời anh/chị dùng bữa. | Đề xuất: "Hai bạn đã ăn xong. Bát mì cà chua trứng rất ngon — hãy tới quầy bếp cảm ơn đầu bếp." |
| Sau chặng 3 | — | — | Đề xuất: "Đã đến lúc tính tiền. Quầy thu ngân ở ngay cạnh cửa vào." |
| Sau chặng 4 | Phục vụ tới bàn của bạn, gói chỗ sủi cảo vào hộp rồi cầm hộp đứng ở cửa vào | Thu ngân: 服务员在门口等您。 · Fúwùyuán zài ménkǒu děng nín. · Phục vụ đang đợi anh/chị ở cửa. | Đề xuất: "Phục vụ cầm hộp sủi cảo đợi bạn ở cửa." |

**Bảng "Nhân vật trong nhà hàng" (V26-55 — AC-15.3, AC-15.4).** Hình dáng là tiêu chí nhận ra vai; chi tiết vẽ thuộc
thiết kế.

| Nhân vật | Tên lơ lửng | Hình dáng (cố định, cùng phong cách chibi) | Chỗ ở đầu lần đi | Nói |
|----------|-------------|---------------------------------------------|------------------|-----|
| Nhân vật của bạn | "Bạn" (vai: Khách) | nhân vật đã lưu của HV theo 011 hoặc nhân vật mặc định của 011; vòng đánh dấu dưới chân | ngay trong cửa vào | câu HV chọn đúng ở mọi chặng |
| Bạn đi cùng | không có | nhân vật chibi thường phục, khác nhân vật mặc định của 011 | cạnh nhân vật của bạn | không |
| Phục vụ | "Phục vụ · 服务员 fúwùyuán" | nam (câu chữ của chặng 2 gọi "anh"), tạp dề, sổ gọi món | ở cửa vào | chặng 1, 2, 5; câu nối sau chặng 1, 2 |
| Đầu bếp | "Đầu bếp · 厨师 chúshī" | mũ đầu bếp trắng cao, áo đầu bếp trắng | sau quầy bếp, động tác nấu | chặng 3 |
| Thu ngân | "Thu ngân · 收银员 shōuyínyuán" | áo đồng phục của nhà hàng | sau quầy thu ngân | chặng 4; câu nối sau chặng 4 |
| Khách khác (≥ 2) | không có | thường phục | ngồi ăn ở các bàn khác | không |

**Bảng "Điểm gặp" (V26-55 — AC-16.2, AC-21.3).**

| Điểm gặp (tên hiển thị) | Ở đâu | Chặng |
|-------------------------|-------|-------|
| Cửa vào | ngay bên trong cửa ra vào ở tường trước; điểm xuất phát của mỗi lần đi | 1, 5 |
| Bàn của bạn | ghế của bạn ở bàn của bạn; nhân vật của bạn ngồi khi tới | 1 (sau câu 3), 2 |
| Quầy bếp | ngay trước quầy bếp, đối diện đầu bếp; điểm gặp xa Cửa vào nhất (AC-16.4) | 3 |
| Quầy thu ngân | ngay trước quầy thu ngân, đối diện thu ngân | 4 |

**Phòng ăn (V26-55 — AC-15.2, AC-21.1).** Tiêu chí kiểm thử: một phòng ăn hình chữ nhật; cửa vào ở tường trước; quầy thu
ngân ngay cạnh cửa vào, bên trong phòng; ít nhất 6 bàn có ghế, trong đó bàn của bạn (hai ghế đối diện, trống lúc đầu lần
đi) và ít nhất 2 bàn có khách khác; quầy bếp dọc tường sau với gian bếp mở phía sau (bếp, nồi); đèn lồng đỏ và bảng thực
đơn chữ Hán trên tường (chữ trang trí). Gợi ý thiết kế (không phải tiêu chí): cùng kiểu với công trình Nhà hàng trên S26
(mái ngói đỏ, đèn lồng, biển 餐厅), ánh sáng ấm buổi trưa, bàn gỗ; khi tiếp tục từ chặng 2 trở đi trên bàn của bạn có các
món đã được mang ra. Bản 2D (AC-21.1) dùng hình minh họa nơi chốn của Nhà hàng (bảng chủ đề) vẽ cùng bố cục, với các nhân
vật ở đúng điểm của họ.

**Câu chữ giao diện (nguyên văn; {x}, {k}, {b}, {i}, {n}, {s} là số; {vai}, {điểm gặp} theo bảng "Nhân vật trong nhà hàng" và "Điểm gặp"):**

| Chỗ | Câu chữ | AC |
|-----|---------|----|
| S26 (019) | biển hiệu "Phố giao tiếp" · tên lơ lửng / mục / thẻ = tên chủ đề (§7) · nhãn "{x}/3" · nhãn của Nhà hàng "Chưa học" · "Đang học {k}/5" · "Đã hoàn thành" · mô tả ngắn (§7) · dòng menu "Chỉ đường" "Phố giao tiếp" · (V26-57) tên lơ lửng / mục / thẻ "Sân bay", "Ga tàu" · mô tả "Chủ đề Ga tàu & sân bay: mua vé tàu, làm thủ tục bay và hỏi khi bị trễ." · dòng menu "Sân bay", "Ga tàu" · biển 机场, 火车站 và biển chữ Hán của các công trình (trang trí) | AC-2.1, AC-2.2, AC-2.4, AC-2.6, AC-14.1, AC-22.1, AC-23.2, AC-23.3, AC-24.1 |
| S29 | (thôi hiển thị từ V26-58 — chỉ chuyển tiếp sang S30, AC-3.1; câu chữ cũ: "Tình huống {k}", "HSK {n}", "Vai của bạn: {vai}", mục tiêu, "Chưa học", "Bắt đầu", "Học lại" không còn dùng) | AC-3.1 |
| Đầu dòng hội thoại S30 (V26-58) | tên chủ đề · tên tiếng Trung + pinyin · mô tả ngắn · "Đã hoàn thành {x}/3 tình huống" · bối cảnh chung · bối cảnh nhánh | AC-3.2, AC-4.3 |
| Thanh trên S30 | "Quay lại" · "{tên chủ đề}" (ngoài nhánh) · "{tên tình huống} · {tên chủ đề}" (trong nhánh) · "Lượt {i}/{n}" (trong nhánh) · "Pinyin" · "Nghĩa" · "Tự động đọc" | AC-4.1 |
| Lượt chọn việc / lượt hỏi thêm (V26-58) | "Chọn việc bạn muốn làm." · "Làm thêm việc khác hoặc chào ra về." · tên việc = tên tình huống · "Ra về" · "Đã hoàn thành · Lần tốt nhất: {b} lỗi" · "Đã xong tình huống {tên tình huống} · {k} lỗi" | AC-3.5, AC-25.3, AC-26.1, AC-26.2 |
| Cảnh S30 | "Bạn · {vai của HV}" · "{vai} · {chữ Hán} {pinyin}" | AC-4.2 |
| Hội thoại | bối cảnh · lời nhắc · "Nghe" · "Nghe chậm" · "Xem nghĩa" · "Đúng" · "Chưa đúng" (dấu trên phương án và tiêu đề khung gợi ý) · gợi ý (§7) · "Xem tổng kết" · "Phương án {k}" (tên đọc được) | REQ-5 – REQ-8, AC-13.2 |
| Giọng đọc | "Thiết bị của bạn chưa có giọng đọc tiếng Trung, nên chỉ hiển thị chữ." · "Không đọc được câu này. Hãy thử lại." | AC-8.4, AC-8.6 |
| Tổng kết | "Tổng kết" · "Bạn đã hoàn thành {n} tình huống ở {tên chủ đề}!" · "Số lỗi lần này: {k}" · "{tên tình huống}: {k} lỗi · Lần tốt nhất: {b} lỗi" · "Câu mẫu" · "Từ mới" · "Mở đầu" · "Nghe" · "Học lại" · "Về bản đồ" · "Chưa lưu được kết quả lần này. Đang thử lại…" (V26-58; trước đó "Bạn đã hoàn thành tình huống {tên tình huống}!", "Tình huống tiếp theo", "Về chủ đề") | REQ-9, AC-10.5 |
| Rời giữa chừng | "Rời cuộc hội thoại?" · "Phần đang học của tình huống này sẽ không được lưu. Các tình huống đã xong vẫn được giữ." · "Ở lại" · "Rời đi" (V26-58; trước đó "Rời tình huống?" · "Lần học này sẽ không được lưu.") | AC-10.3 |
| Lỗi tải | "Không tải được nội dung. Vui lòng thử lại." · "Thử lại" | AC-1.6 |
| Thanh trên S31 | "Quay lại" · "Nhà hàng · 餐厅 cāntīng" · "Chặng {s}/5" · "Lịch sử hội thoại" · "Tùy chọn" | AC-15.1 |
| Menu "Tùy chọn" (S31) | "Pinyin" · "Nghĩa" · "Tự động đọc" · "Bắt đầu lại từ đầu" | AC-18.3 |
| Cảnh S31 | "Bạn" · "{vai} · {chữ Hán} {pinyin}" · dấu chỉ "Nói chuyện" | AC-15.3, AC-16.1 |
| Bong bóng (S31) | tên vai / "Bạn" · "Nghe" · "Nghe chậm" · "Xem nghĩa" | AC-17.1 |
| Bảng dưới S31 | "Chặng {s}/5 · {tên chặng}" · bối cảnh · "Tiếp theo: nói chuyện với {vai} ở {điểm gặp}." · "Nói chuyện với {vai}" · "Đang đi tới {vai}…" · "Bây giờ hãy nói chuyện với {vai}." · "Lượt {i}/{n}" · lời nhắc · "Nghe" (mỗi phương án) · "Đúng" · "Chưa đúng" · gợi ý · "Đã xong chặng {s}/5: {tên chặng}" · "Tiếp tục từ chặng {s}/5: {tên chặng}" · "Đã hoàn thành · Lần tốt nhất: {b} lỗi" · "Xem tổng kết" · "Chưa lưu được tiến độ. Đang thử lại…" | AC-14.3, AC-14.4, REQ-16, REQ-18, REQ-19 |
| Lịch sử hội thoại (S31) | "Lịch sử hội thoại" · "Đóng" | AC-17.4 |
| Rời câu chuyện (S31) | "Rời câu chuyện?" · "Phần đang học của chặng này sẽ không được lưu. Các chặng đã xong vẫn được giữ." · "Ở lại" · "Rời đi" | AC-14.6 |
| Bắt đầu lại (S31) | "Bắt đầu lại từ đầu?" · "Các chặng đã học trong lần này sẽ không được tính nữa." · "Bắt đầu lại" · "Hủy" | AC-18.4 |
| Tổng kết S31 | "Tổng kết" · "Bạn đã hoàn thành câu chuyện Nhà hàng!" · "Số lỗi lần này: {k}" · "Lần tốt nhất: {b} lỗi" · "Chặng {s} · {tên chặng}: {k} lỗi" · "Câu mẫu" · "Từ mới" · "Nghe" · "Học lại" · "Về bản đồ" | REQ-20 |
| Bản 2D S31 | "Thiết bị của bạn không hiển thị được nhà hàng 3D. Bạn vẫn học được đầy đủ." | AC-21.1 |
| Trình đọc màn hình (S31) | "Đang đi tới {vai}…" · "Đã tới {điểm gặp}." · "Nhà hàng. Bạn đang ở {điểm}. Tiếp theo: {vai} ở {điểm gặp}." · "Trong phòng ăn" · "Nghe phương án {k}" | AC-21.3 |

- **Công trình chủ đề trên S26 (bổ sung bảng "Công trình trên bản đồ" của 019 §7 — AC-2.1 – AC-2.5):** từ V26-57
  **#8 – #14** = chủ đề 1 – 7 theo thứ tự của §7 (#8 Nhà hàng … #14 Ngân hàng & bưu điện) trên Phố giao tiếp, **#15 "Sân
  bay"** và **#16 "Ga tàu"** = chủ đề 8 "Ga tàu & sân bay" ở ngoại ô (mục "Ngoại ô" dưới) — trước V26-57 #15 là tòa nhà "Ga
  tàu & sân bay" trên phố —, đứng sau 6 công trình của 019 và công trình #7 "Cửa
  hàng số may mắn" của 021; loại "Chủ đề giao tiếp (022, S29; #8 Nhà hàng: S31; #15, #16: S29 của chủ đề 8)"; mô tả ngắn như bảng trên — #15 và #16 cùng mô tả
  "Chủ đề Ga tàu & sân bay: mua vé tàu, làm thủ tục bay và hỏi khi bị trễ."; khi chọn: mở S29 của chủ đề
  ngay — từ V26-58 mở thẳng cuộc hội thoại S30 của chủ đề; #8 Nhà hàng mở S31 (V26-55) — (không màn hình đang tải, không sảnh chờ); vị trí của #8 – #14: dọc cùng một con phố, ngoài công viên trung tâm và lô Khu trò
  chơi, cửa quay ra con phố đó — là tiêu chí kiểm thử; gợi ý thiết kế (không phải tiêu chí): một con phố phía nam công
  viên trung tâm, đối diện Khu trò chơi; có **điểm trước cửa** như mọi công trình của 019 (#15: trên sân trước nhà ga hành
  khách, trước cửa; #16: trên sân trước nhà ga tàu, trước cửa). Các nhà trang trí và kiểu nhà
  của 019 vẫn đủ số lượng tối thiểu của 019 §7 (công trình chủ đề không được tính là nhà trang trí — AC-22.3).
- **Biển hiệu "Phố giao tiếp":** cổng hoặc biển đứng ở đầu phố gần công viên trung tâm hơn, ghi nguyên văn "Phố giao
  tiếp"; là vật trang trí và vật cản của bản đồ (không chọn được; chạm vào thì như chạm điểm không đi được — 019 AC-12.5).
  **Điểm đầu phố** = điểm của mặt đi được ngay trước biển hiệu.
- **Dòng "Phố giao tiếp" của menu "Chỉ đường" (bổ sung bảng "Điểm đến chỉ đường" của 019 §7 — AC-2.6, AC-2.7):** #7,
  sau dòng #6 "Số may mắn" của 021; tên ngắn "Phố giao tiếp"; biểu tượng 3D: đầu Phố giao tiếp với biển hiệu và ít nhất
  2 công trình chủ đề phía sau; điểm đích: điểm đầu phố; loại: địa điểm — không làm nổi bật công trình nào, tới nơi
  không mở gì.
- **Dòng "Sân bay" và "Ga tàu" của menu "Chỉ đường" (V26-57 — bổ sung bảng "Điểm đến chỉ đường" của 019 §7; AC-2.6,
  REQ-24):** #8 "Sân bay" — biểu tượng 3D: nhà ga hành khách cùng một đoạn đường băng hoặc sân đỗ có máy bay; điểm đích:
  điểm trước cửa của công trình #15; loại: công trình — làm nổi bật "Sân bay" khi đi tới, tới nơi quay về phía cửa, không
  mở gì. #9 "Ga tàu" — biểu tượng 3D: nhà ga tàu cùng sân ga có đoàn tàu; điểm đích: điểm trước cửa của công trình #16;
  loại: công trình, như #8. Tên đọc được = tên ngắn.
- **Ngoại ô** (V26-57 — AC-23.1, AC-23.4, AC-23.7) — vùng đất mới ở một phía của bản đồ, bên ngoài dải bìa rừng cũ của
  019 ở phía đó. Đoạn bìa rừng cũ ở phía đó còn nguyên, thành **dải rừng ngăn** giữa thị trấn (cùng bãi cỏ quanh thị
  trấn) và ngoại ô — rừng cây rậm rộng ≥ 4 mét bản đồ như bìa rừng, vật cản, chỉ có **"Đường ra ngoại ô"** cắt qua. **Bìa
  rừng** của 019 từ nay bao quanh toàn bộ bản đồ đã mở rộng (thị trấn, bãi cỏ quanh thị trấn, dải rừng ngăn, ngoại ô);
  "**Bản đồ**" trong 019 AC-5.1, AC-5.2 là toàn bộ phần đất bên trong mép bìa rừng ấy. Ngoại ô gồm:
  - **"Đường ra ngoại ô"** — một con đường lát có vỉa hè, nối một con phố ngoài cùng của thị trấn, xuyên qua dải rừng ngăn,
    tới sân trước nhà ga tàu và sân trước nhà ga hành khách (con đường có thể đi qua đường ray ở chỗ chắn tàu); đi được;
  - **bãi cỏ ngoại ô** có cây rải rác (thân cây là vật cản), đi được;
  - **khu "Sân bay"** (#15) và **khu "Ga tàu"** (#16) theo bảng "Diện mạo công trình chủ đề" dưới; hai khu riêng, không
    chồng lên nhau, điểm trước cửa cách nhau ≥ 12 mét bản đồ (AC-23.3).

  Mặt đi được và vật cản ở ngoại ô theo AC-23.4; tốc độ đi giữ như trong thị trấn và 10 – 15 giây từ điểm xuất phát tới mỗi
  cửa (AC-23.6). Gợi ý thiết kế (không phải tiêu chí): ngoại ô ở phía nam, "Đường ra ngoại ô" nối tiếp đầu xa của Phố giao
  tiếp; ga tàu gần rừng hơn, sân bay ở xa nhất, đường ray chạy song song bìa rừng và cắt con đường ở chỗ chắn tàu giữa hai
  khu; đường băng song song bìa rừng phía ngoài.

**Bảng "Diện mạo công trình chủ đề" (V26-57 — AC-22.1 – AC-22.6, AC-23.2, AC-23.3, NFR-17).** Cột "Đặc điểm tối thiểu" là
tiêu chí kiểm thử (mỗi công trình phải có đủ); "Phần chọn được" là các phần mà chạm vào thì như chạm thân công trình (AC-22.4)
— mọi phần đều là vật cản khi đi; "Chuyển động trang trí" đứng yên khi giảm chuyển động hay khung hình thấp (AC-22.5);
"Gợi ý thiết kế" không phải tiêu chí. Mọi công trình dựng bằng hình khối như 019 §7, không tải mô hình 3D từ ngoài (NFR-15);
chữ Hán trên biển chỉ để trang trí (không được đọc riêng, không có pinyin). Mét = mét bản đồ (019 §7).

| # | Công trình (tên lơ lửng) | Đặc điểm tối thiểu (tiêu chí kiểm thử) | Phần chọn được | Chuyển động trang trí | Gợi ý thiết kế |
|---|---------------------------|----------------------------------------|----------------|-----------------------|----------------|
| 8 | Nhà hàng | (1) mái ngói đỏ và mái hiên đỏ chạy dọc mặt trước; (2) biển 餐厅 phía trên cửa; (3) ≥ 2 đèn lồng đỏ ở mặt trước; (4) hiên trước cửa có ≥ 2 bàn, mỗi bàn ≥ 2 ghế, ≥ 1 bàn có ô che; (5) bảng thực đơn đứng cạnh cửa; (6) cửa sổ lớn ở mặt trước thấy được bàn bên trong | hiên với bàn ghế và ô che, bảng thực đơn | đèn lồng đung đưa nhẹ | 1 – 2 tầng, bàn gỗ, cùng phong cách phòng ăn S31 |
| 9 | Khách sạn | (1) ≥ 4 tầng — cao nhất Phố giao tiếp; (2) hàng cửa sổ đều ở mọi tầng trên, ≥ 4 ban công; (3) mái che ở lối vào vươn ra tới mép vỉa hè; (4) cửa xoay dưới mái che; (5) biển 酒店 trên cao mặt tiền; (6) ≥ 2 chậu cây hoặc cột cờ hai bên lối vào | mái che, chậu cây, cột cờ | cửa xoay quay chậm, cờ bay | xe đẩy hành lý cạnh cửa, đèn hắt mặt tiền |
| 10 | Siêu thị & chợ | (1) tòa 1 tầng rộng ngang có mặt tiền kính lớn; (2) biển 超市; (3) ≥ 1 hàng xe đẩy mua hàng trước cửa; (4) cạnh tòa nhà ≥ 2 sạp chợ có mái che sọc; (5) trên sạp có thùng hoa quả / rau với ≥ 3 màu | xe đẩy, sạp chợ | mái che sọc phấp phới nhẹ | biển giá viết tay trên sạp |
| 11 | Trà sữa & cà phê | (1) quán nhỏ 1 tầng — nhỏ nhất Phố giao tiếp; (2) cốc trà sữa lớn có ống hút và hạt trân châu trên mái; (3) ô cửa gọi đồ uống có quầy quay ra vỉa hè; (4) biển 奶茶 và biển hình cốc cà phê có chữ 咖啡; (5) ≥ 2 bàn nhỏ ngoài trời | cốc trà sữa trên mái, bàn ngoài trời, biển cốc cà phê | cốc trà sữa trên mái xoay chậm | màu pastel, mái hiên nhỏ |
| 12 | Đi lại & hỏi đường | (1) trạm chờ có mái che và ghế; (2) ≥ 1 xe taxi đỗ sát lề, màu nổi, có hộp đèn "TAXI" trên nóc; (3) lối xuống tàu điện ngầm có bậc thang đi xuống, lan can và biển 地铁; (4) cột biển chỉ đường có ≥ 3 tấm mũi tên; cửa của công trình là đầu bậc thang lối xuống tàu điện ngầm | trạm chờ, taxi, cột biển chỉ đường | — | vạch kẻ chỗ đỗ taxi, bản đồ tuyến tàu ở trạm |
| 13 | Bệnh viện & nhà thuốc | (1) tòa trắng ≥ 3 tầng; (2) chữ thập đỏ lớn trên mặt tiền và biển 医院; (3) lối vào có mái che và đường dốc; (4) ≥ 1 xe cứu thương đỗ trước lối vào; (5) ở tầng trệt một cửa hiệu thuốc có biển chữ thập xanh lá và chữ 药店 | xe cứu thương, cửa hiệu thuốc | — (không có đèn nhấp nháy) | cửa sổ kính xanh nhạt |
| 14 | Ngân hàng & bưu điện | (1) mặt tiền kiểu đá có ≥ 4 cột và bậc thềm trước cửa; (2) biển 银行; (3) ≥ 1 máy ATM ở tường ngoài cạnh cửa; (4) phần bưu điện liền kề có biển 邮局 màu xanh lá; (5) ≥ 1 hòm thư xanh lá đứng ở vỉa hè | máy ATM, hòm thư | — | mái tam giác trên hàng cột |
| 15 | Sân bay (ngoại ô) | (1) đường băng dài ≥ 24 mét, rộng ≥ 3 mét, vạch tim đứt quãng, vạch ở hai đầu, ≥ 8 đèn mép mỗi bên; (2) ≥ 1 đường lăn nối đường băng với sân đỗ; (3) sân đỗ có đúng 3 máy bay chở khách đỗ đứng yên (V26-58, chủ dự án), mỗi chiếc dài ≥ 6 mét (thân có hàng cửa sổ, hai cánh, đuôi đứng); (4) đài kiểm soát — vật cao nhất khu sân bay — có cabin kính trên đỉnh; (5) nhà ga hành khách có mặt kính, biển 机场 và cửa ra vào quay ra sân trước nhà ga có lối thả khách; (6) hàng rào thấp bao đường băng, đường lăn và sân đỗ | nhà ga hành khách, đài kiểm soát, các máy bay | — (3 máy bay đứng yên, không lăn bánh — AC-23.8, V26-58; trước đó một máy bay có thể lăn bánh chậm); đèn sáng đều, không nhấp nháy | ống lồng lên máy bay, xe kéo hành lý, ống gió sọc đỏ trắng |
| 16 | Ga tàu (ngoại ô) | (1) nhà ga 1 – 2 tầng có tháp đồng hồ hoặc đồng hồ lớn trên mặt tiền, biển 火车站, cửa ra vào quay ra sân trước nhà ga; (2) sân ga dài ≥ 10 mét có mái che trên hàng cột; (3) ≥ 2 đường ray song song, mỗi đường hai thanh ray trên tà vẹt, dài ≥ 20 mét, chạy vào dải rừng ở hai đầu; (4) một đoàn tàu đỗ ở sân ga gồm đầu máy và ≥ 2 toa có cửa sổ; (5) ≥ 2 đèn tín hiệu; (6) chỗ chắn tàu nơi con đường cắt đường ray, có thanh chắn sọc đỏ trắng và biển báo | nhà ga, sân ga và mái che, đoàn tàu | — (đoàn tàu đứng yên; thanh chắn luôn mở) | bảng giờ tàu ở sân ga, ghế chờ, hàng rào thấp dọc đường ray |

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
- **Rời giữa chừng (V26-58):** "Quay lại" sau lượt 3 của một nhánh → hộp "Rời cuộc hội thoại?"; "Ở lại" → tiếp tục đúng
  chỗ cũ; "Rời đi" → S26 trước cửa công trình, nhánh đó không được ghi nhận, các nhánh đã xong trước đó trong lần ghé được
  giữ (AC-10.2, AC-10.3). "Quay lại" khi chưa chọn đúng lượt nào của nhánh đang diễn ra, ở phần mở đầu, lượt chọn việc,
  lượt hỏi thêm hay phần kết → về S26 ngay, không hỏi (AC-3.6). Thao tác quay lại của trình duyệt, tải lại, đóng ứng dụng →
  không hỏi, như "Rời đi". Mở lại → lần ghé mới từ câu đầu tiên của phần mở đầu (AC-25.5).
- **Câu cuối của nhánh đã hiển thị nhưng HV rời trước khi chào ra về:** nhánh đã được ghi nhận (AC-10.1); rời S30 lúc đó
  không mất kết quả, không hỏi "Rời cuộc hội thoại?"; "Tổng kết" của lần ghé đó không xem được (giới hạn đã biết).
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
- **"Tổng kết" (V26-58):** chỉ có "Học lại" và "Về bản đồ"; không còn "Tình huống tiếp theo" hay "Về chủ đề" (AC-9.5).
- **Đường dẫn trực tiếp:** chưa đăng nhập → A01 → màn hình đã yêu cầu (AC-1.3); GV → A05 (AC-1.4); chủ đề / tình huống
  không tồn tại → A05 (AC-1.5). V26-58: S29 của chủ đề 2 – 8 hay S30 của một tình huống (dấu trang cũ) → S30 của chủ đề,
  lần ghé mới từ phần mở đầu, không vào thẳng nhánh (AC-3.1, AC-3.4); "Quay lại" → S26 trước cửa công trình đầu tiên của
  chủ đề ("Sân bay" với chủ đề 8 — AC-2.5).
- **HV mới kích hoạt:** mọi tình huống "Chưa học", mọi nhãn "0/3", "Đã hoàn thành 0/3 tình huống", không phương án nào ở
  lượt chọn việc có dấu "Đã hoàn thành"; Nhà hàng "Chưa học", S31 mở lần đi mới ở cửa vào.
- **HV bị khóa giữa lần học:** yêu cầu kế tiếp bị từ chối theo 001 (về A01), lần học không được ghi nhận; tiến độ cũ giữ
  nguyên (AC-12.3). **HV bị xóa:** tiến độ không truy cập được ngay, xóa trong 24 giờ (AC-12.4).
- **Nội dung đổi ở bản phát hành sau** (sửa câu của một tình huống): trạng thái "Đã hoàn thành" và "Lần tốt nhất" giữ
  nguyên theo tình huống (giả định §12); lần học đang mở trên một thiết bị dùng bản đã tải cho tới khi học xong.
- **Thiết bị không hiển thị được 3D:** bản 2D của S26 có 9 thẻ công trình chủ đề (V26-57: 7 của Phố giao tiếp, "Sân bay",
  "Ga tàu") kèm nhãn tiến độ, mở cuộc hội thoại S30 (V26-58; S31 với Nhà hàng) ngay (AC-2.4); không có "Chỉ đường" (019 AC-11.3); S31 mở ở bản 2D
  (AC-21.1).
- **Giảm chuyển động:** nhân vật trên S26 tới cửa ngay (019 AC-11.5); S30 không hoạt ảnh, kể cả lúc đổi nhân vật kia (AC-13.6); S31 không chuyển động liên tục, nhân vật tới nơi ngay (AC-21.4).
- **Cửa sổ 768 – 1023 px (máy tính bảng):** bố cục như điện thoại — cảnh 2D phía trên, phương án ở cạnh dưới (AC-4.4). Điện thoại cầm ngang: cảnh 2D vẫn 25 – 40 % chiều cao, phần hội thoại cuộn được.
- **Thành phố trực tuyến (020):** mở S30 hay S31 là rời S26 — nhân vật của HV biến khỏi bản đồ của HV khác, trò chuyện riêng kết thúc theo 020 AC-1.4, AC-7.7; quay lại S26 là vào lại thành phố. Trong S31 không có HV nào khác (§9).
- **Đang đi tới một tòa nhà chủ đề thì chọn "Chỉ đường" hay chạm chỗ khác:** hành động mở S30 / S31 đang chờ bị bỏ (019
  AC-12.8, AC-15.1).
- **Tên lơ lửng dày đặc:** 16 công trình (V26-57); tên của công trình chủ đề được nâng theo 019 AC-4.6, nối với tòa nhà bằng
  đường mảnh, không chồng lên nhau (AC-2.2, NFR-9).

**Nơi chốn như thật và ngoại ô (S26, V26-57):**

- **Chạm một phần của công trình:** bàn ghế ngoài hiên Nhà hàng, sạp chợ, taxi, xe cứu thương, máy ATM, máy bay, đoàn tàu
  → như chạm công trình đó: nhân vật đi tới cửa rồi mở S30 / S31 (AC-22.4); chạm đường băng, đường lăn, sân đỗ, đường ray
  hay dải rừng → nhân vật đi tới điểm đi được gần nhất, không mở gì (AC-23.5); chạm biển hiệu "Phố giao tiếp" → như chạm
  điểm không đi được (§7).
- **Chạm một trong 3 máy bay đỗ:** như chạm "Sân bay" — nhân vật đi tới cửa nhà ga hành khách (AC-22.4); máy bay luôn
  đứng yên, không lăn bánh (AC-23.8, V26-58).
- **Đường ray giữa nhân vật và đích:** lộ trình đi qua chỗ chắn tàu, không bao giờ băng qua đường ray ở chỗ khác; lộ trình
  vẫn ≤ 1,2 lần lộ trình ngắn nhất trên mặt đi được (AC-23.4, AC-23.6).
- **Đang đi ra ngoại ô thì chạm chỗ khác, chọn "Chỉ đường" hay "Đi tới" của 023:** bỏ đích cũ và hành động đang chờ, đi
  tới đích mới (019 AC-12.8, AC-15.1).
- **Cùng chủ đề từ hai nơi:** học xong một nhánh trong lần ghé mở từ "Ga tàu" → cả "Sân bay" và "Ga tàu" hiện "{x}/3" mới
  (AC-2.2); không có tiến độ riêng theo nơi; vào từ "Sân bay" vẫn chọn được cả 3 việc (mua vé tàu, làm thủ tục bay, tàu bị
  trễ).
- **"Quay lại" từ cuộc hội thoại của chủ đề 8 (V26-58):** về cửa nơi đã chạm hoặc chọn để mở nó, kể cả sau "Học lại"; mở
  bằng đường dẫn trực tiếp → về cửa "Sân bay" (AC-2.5).
- **Thu nhỏ hết cỡ:** thấy cả thị trấn, dải rừng ngăn, ngoại ô và bìa rừng ở bốn phía; đường băng và đường ray vẫn nhận
  ra được (AC-23.7, NFR-17). Mức 50 % lúc mở S26 vẫn đặt nhân vật ở giữa (019 AC-4.3).
- **Giảm chuyển động hoặc khung hình thấp:** cửa xoay, đèn lồng, cờ, mái che sọc, cốc trà sữa đứng yên (3 máy bay luôn đứng yên);
  nhân vật tới cửa ngay (AC-22.5, 019 AC-11.5, AC-11.6).
- **Bản 2D:** không có ngoại ô để đi; thẻ "Sân bay" và "Ga tàu" mở ngay cuộc hội thoại S30 của chủ đề 8 (AC-2.4, AC-22.6).
- **Thành phố trực tuyến (020):** HV khác cũng đi ra ngoại ô và thấy nhau ở đó như ở thị trấn; mỗi người chỉ thấy nhãn
  tiến độ của chính mình (AC-12.1).
- **Nhiệm vụ hằng ngày (023):** "Đi tới" của nhiệm vụ Phố giao tiếp vẫn đưa nhân vật tới điểm đầu phố (AC-2.7), không ra
  ngoại ô; tình huống của chủ đề 8 vẫn tính cho nhiệm vụ "Học … tình huống ở Phố giao tiếp" như mọi chủ đề 2 – 8 — từ
  V26-58 mỗi nhánh xong là một tình huống (§10).
- **Màn hình rất thấp (điện thoại cầm ngang):** menu "Chỉ đường" 9 dòng cuộn được bên trong, không thanh cuộn, ≥ 5 dòng
  nhìn thấy (AC-24.4).

**Câu chuyện Nhà hàng (S31, V26-55):**

- **Chạm nhân vật không có dấu chỉ:** đang chờ chặng 3 mà chạm phục vụ, thu ngân, bạn đi cùng hay một khách khác →
  nhân vật của HV đứng yên, bảng dưới "Bây giờ hãy nói chuyện với Đầu bếp." (AC-16.5).
- **Chạm sàn hay nhân vật trong lúc một chặng hoặc đoạn nối đang diễn ra:** không có gì xảy ra (AC-16.6); HV vẫn chọn
  phương án, nghe câu, mở "Lịch sử hội thoại" và "Tùy chọn" được.
- **Đang đi tới một điểm trên sàn thì chạm nhân vật có dấu chỉ:** đi tiếp tới điểm gặp của chặng đó rồi bắt đầu chặng
  (AC-16.2); đang đi tới điểm gặp thì chạm một điểm sàn → bỏ việc bắt đầu chặng, đi tới điểm mới, dấu chỉ hiện lại (AC-16.3,
  AC-16.1).
- **Rời giữa chặng 3 sau 2 lượt đúng:** "Quay lại" → "Rời câu chuyện?" → "Ở lại" → tiếp tục đúng chỗ cũ; "Rời đi" → S26
  trước cửa "Nhà hàng", nhãn "Đang học 2/5"; mở lại → chặng 3 từ câu đầu tiên, phương án xáo lại, lỗi của lần dở trước
  không được tính (AC-14.6, AC-19.3). Tải lại, đóng ứng dụng, thao tác quay lại → không hỏi, kết quả như "Rời đi".
- **Rời giữa hai chặng hoặc trong đoạn nối:** không hỏi, không mất gì (AC-14.5); mở lại → trạng thái cuối của đoạn nối,
  câu nối có trong "Lịch sử hội thoại" (AC-14.4).
- **Rời ngay sau câu cuối của chặng 5, chưa chọn "Xem tổng kết":** câu chuyện đã được ghi nhận "Đã hoàn thành" (AC-19.5);
  mở lại S31 → lần đi mới ở cửa vào với "Đã hoàn thành · Lần tốt nhất: {b} lỗi"; "Tổng kết" của lần đó không xem lại được
  (giới hạn đã biết, như S30).
- **Né lỗi bằng cách rời giữa chặng:** HV có thể rời khi vừa chọn sai để học lại chặng từ đầu — chấp nhận được vì không có
  xu, điểm hay xếp hạng và tiến độ là riêng (giả định §12).
- **Học lại sau khi đã hoàn thành:** nhãn vẫn "Đã hoàn thành" kể cả khi lần đi mới đang ở 3/5; mở lại → tiếp tục lần đi mới
  (AC-14.1, AC-14.4); hoàn thành với ít lỗi hơn → "Lần tốt nhất" giảm, nhiều lỗi hơn → giữ nguyên (AC-19.5).
- **"Bắt đầu lại từ đầu":** khi chưa xong chặng nào và chưa trả lời đúng lượt nào → bắt đầu lại ngay, không hỏi; khi có gì
  để mất → hộp "Bắt đầu lại từ đầu?"; "Hủy" hay Esc → không đổi gì (AC-18.4, AC-18.5). Nhãn về "Chưa học" chỉ khi HV chưa
  từng hoàn thành.
- **Hai thiết bị cùng lúc:** chặng đã được thiết bị kia ghi nhận thì lần ghi thứ hai bị bỏ qua và chặng chỉ được tính một
  lần (NFR-14); lần ghi cho một lần đi đã bị "Bắt đầu lại" trên thiết bị kia bị bỏ qua; mỗi thiết bị thấy tiến độ mới nhất
  ở lần mở hoặc tải lại kế tiếp (AC-19.4).
- **Mất kết nối giữa câu chuyện:** học tiếp được trong chặng đang học và qua các chặng sau (nội dung đã tải); lưu thất bại
  → "Chưa lưu được tiến độ. Đang thử lại…" và tự thử lại (AC-19.6); rời S31 trước khi lưu được → các chặng chưa lưu không
  được ghi nhận (giới hạn đã biết; ghi nhật ký — NFR-10). Mất kết nối khi mở S31 → "Không tải được nội dung. Vui lòng thử
  lại.", không bao giờ tự bắt đầu lần đi mới thay cho tiến độ không tải được (AC-1.6).
- **Đường dẫn cũ:** S29 của Nhà hàng hay S30 của tình huống 1.1 – 1.3 (dấu trang cũ, đường dẫn trực tiếp) → mở S31 (AC-14.2);
  GV mở S31 → A05 (AC-1.4); chưa đăng nhập → A01 rồi S31 tiếp tục theo tiến độ (AC-1.3).
- **Tiến độ tình huống 1.1 – 1.3 có từ trước V26-55** (chỉ ở môi trường phát triển / kiểm thử): không được chuyển, không
  hiển thị; câu chuyện bắt đầu "Chưa học" (§7 "Tiến độ câu chuyện").
- **Không có giọng đọc tiếng Trung Phổ thông:** bong bóng, câu nối và phương án chỉ có chữ, không có "Nghe" ở phương án
  (AC-8.4, AC-18.2); câu kế tiếp xuất hiện theo nhịp 0,8 – 1,5 giây (AC-5.3).
- **3D lỗi giữa chừng:** chuyển sang bản 2D, giữ chặng, lượt và các câu đã trả lời (AC-21.1); khung hình thấp → dừng chuyển
  động liên tục, không báo lỗi (AC-21.5).
- **Người nói ra ngoài vùng cảnh (điện thoại) hoặc đứng sát mép:** bong bóng dời vào trong với đuôi chỉ về phía người nói
  (AC-17.3); nhân vật có dấu chỉ ở ngoài vùng cảnh → mũi tên ở mép (AC-16.1).
- **Câu dài ở 360 px:** bong bóng xuống dòng, có thể che phần trên của cảnh nhưng không bao giờ che thanh trên hay bảng dưới
  (AC-17.3, NFR-13); nghĩa đầy đủ luôn có trong "Lịch sử hội thoại".
- **Xoay điện thoại hay đổi kích thước cửa sổ giữa chặng:** góc nhìn và bong bóng được đặt lại theo AC-15.5, AC-17.3; chặng
  không bị gián đoạn.
- **"Lịch sử hội thoại" đang mở khi tới lượt của HV:** bảng không che bảng dưới, HV chọn phương án được; câu mới được thêm
  vào bảng (AC-17.4).
- **HV bị khóa giữa câu chuyện:** yêu cầu kế tiếp bị từ chối theo 001 (về A01); các chặng đã xong được giữ, chặng đang dở
  không được ghi nhận (AC-12.3, AC-19.3). **HV bị xóa:** tiến độ câu chuyện không truy cập được ngay, xóa trong 24 giờ
  (AC-12.4).
- **Nội dung câu chuyện được sửa ở bản phát hành sau:** "Đã hoàn thành", "Lần tốt nhất" và các chặng đã xong được giữ theo
  số thứ tự chặng; lần đi đang dở tiếp tục với nội dung mới từ đầu chặng chưa xong (giả định §12).
- **7 chủ đề còn lại:** S29 / S30 không đổi trong thí điểm; nhãn "{x}/3" của chúng không đổi. (V26-58: 7 chủ đề này nay là
  cuộc hội thoại rẽ nhánh trên S30, S29 thôi hiển thị; câu chuyện Nhà hàng không đổi.)

**Cuộc hội thoại của chủ đề (S30, V26-58):**

- **Chọn lại nhánh đã hoàn thành ở lần ghé trước:** được (học lại) — phương án có "Đã hoàn thành · Lần tốt nhất: {b} lỗi";
  xong với ít lỗi hơn → "Lần tốt nhất" giảm, nhiều hơn → giữ nguyên; nhãn "{x}/3" không đổi (AC-3.3, AC-3.5, AC-10.1).
- **Cùng một nhánh hai lần trong một lần ghé:** không được — lượt hỏi thêm chỉ có các nhánh chưa xong trong lần ghé; muốn
  học lại thì "Học lại" hoặc vào lại (AC-3.3, AC-26.2).
- **Xong cả 3 nhánh trong một lần ghé:** lượt hỏi thêm chỉ còn "Ra về"; chọn nó → câu kết → "Xem tổng kết" với 3 tình huống
  (AC-26.2, AC-9.1).
- **Chạm nhanh nhiều lần ở lượt chọn việc / hỏi thêm:** chỉ lần chạm đầu tiên được tính, đúng một câu của HV, đúng một nhánh
  bắt đầu (AC-26.4); không có lỗi nào ở hai lượt này (AC-26.3).
- **Không có lỗi ở lượt chọn việc:** chọn câu nào cũng đúng — không có dấu "Chưa đúng", không gợi ý; "Số lỗi lần này" chỉ
  đếm lỗi trong các nhánh (AC-26.3, AC-9.1).
- **Nhân vật kia đổi người:** chọn gửi bưu kiện ở ngân hàng → câu chuyển của nhân viên ngân hàng → nhân vật bên phải và nhãn
  đổi thành nhân viên bưu điện khi người này nói câu đầu tiên; sau nhánh, nhân viên bưu điện hỏi câu hỏi thêm; chọn đổi tiền
  → câu chuyển của nhân viên bưu điện → nhân viên ngân hàng trở lại (AC-4.2, AC-25.2, AC-25.3).
- **Thứ tự nhánh bất kỳ:** mỗi nhánh có bối cảnh riêng nói rõ thời điểm khi cần (ví dụ trả phòng trước nhận phòng vẫn hợp
  lý vì bối cảnh nói "Hai ngày sau…"); nội dung được đọc soát với mọi thứ tự (§7, NFR-4).
- **Rời ở lượt hỏi thêm sau 2 nhánh:** không hỏi, 2 nhánh đã được ghi nhận, nhãn tăng 2 (nếu chưa hoàn thành trước đó);
  "Tổng kết" của lần ghé đó không xem được (AC-3.6, AC-10.1).
- **Mất kết nối giữa lần ghé:** học tiếp được qua mọi nhánh và tới "Tổng kết" (nội dung cả cuộc hội thoại đã tải — NFR-3,
  NFR-18); lưu nhánh thất bại → "Chưa lưu được kết quả lần này. Đang thử lại…" (AC-10.5); rời S30 trước khi lưu được → các
  nhánh chưa lưu không được ghi nhận (giới hạn đã biết; ghi nhật ký — NFR-10).
- **Hai thiết bị cùng lúc:** mỗi thiết bị là một lần ghé riêng; cùng một nhánh xong trên cả hai → "Lần tốt nhất" = số lỗi
  nhỏ hơn, tình huống tính "Đã hoàn thành" một lần cho nhãn "{x}/3" (NFR-3); lượt chọn việc của thiết bị kia thấy dấu "Đã
  hoàn thành" mới ở lần mở hoặc tải lại kế tiếp (AC-10.4).
- **Tiến độ có từ trước V26-58:** tình huống đã "Đã hoàn thành" vẫn vậy, cùng "Lần tốt nhất", và hiện dấu ở lượt chọn việc
  (§7 "Tiến độ tình huống", NFR-3).
- **Đường dẫn cũ tới tình huống 7.3:** mở cuộc hội thoại Ngân hàng & bưu điện từ câu chào, không vào thẳng gửi bưu kiện
  (AC-3.4).
- **Không có giọng đọc tiếng Trung Phổ thông:** phần mở đầu, câu chuyển, câu hỏi thêm và câu kết chỉ có chữ, không có
  "Nghe"; câu kế tiếp xuất hiện theo nhịp 0,8 – 1,5 giây (AC-8.4, AC-5.3).
- **Màn hình hẹp 360 px:** phương án của lượt chọn việc dài hơn (tên việc + chữ Hán + pinyin) vẫn thấy đủ cùng câu mới nhất
  không cần cuộn (NFR-6).

## 9. Out of Scope

- Nhận diện giọng nói, chấm phát âm / thanh điệu, thu âm giọng HV, nói câu trả lời thay cho việc chọn (giai đoạn sau).
- Hội thoại tự do với AI; kịch bản rẽ nhánh ngoài lượt chọn việc và lượt hỏi thêm của chủ đề 2 – 8 (V26-58) — trong một
  nhánh, một chặng hay câu chuyện Nhà hàng không có nhiều câu đúng dẫn tới diễn biến khác nhau; HV tự gõ câu trả lời; nói chuyện
  với nhân vật của nhà hàng ngoài chặng kế tiếp; chọn món tự do theo thực đơn.
- GV thêm / sửa / ẩn chủ đề hay tình huống, nội dung riêng theo workspace (Kho tự học 016), GV xem tiến độ hay thống kê
  của HV, màn hình GV cho Giao tiếp hằng ngày.
- Thưởng xu, huy hiệu, điểm, bảng xếp hạng Giao tiếp hằng ngày; chia sẻ kết quả; hiển thị tiến độ trong thành phố trực
  tuyến hay "Kênh chung" (020). Chủ dự án có thể thêm thưởng xu ở phiên bản sau.
- Âm thanh thu sẵn của người thật hay giọng đọc tải từ máy chủ; tự cài giọng đọc cho thiết bị; chọn giọng hay tốc độ
  khác "Nghe" / "Nghe chậm"; giọng khác nhau theo nhân vật; nghe một phương án trước khi chọn **trên S30** (trên S31 mỗi
  phương án có "Nghe" theo câu trả lời 3 của chủ dự án — AC-18.2, V26-55).
- Cấp HSK 4 trở lên; chữ phồn thể; nghĩa bằng ngôn ngữ khác tiếng Việt.
- Lối vào từ S13 "Tự học", từ thanh tab hay từ màn hình khác ngoài S26 (và đường dẫn trực tiếp); tìm kiếm hay lọc tình
  huống theo cấp; thêm từ mới vào bộ từ cá nhân / ôn tập lặp lại của 012.
- Lưu lần học dở để học tiếp **trên S30**; trên S31 học tiếp giữa một chặng (S31 lưu theo chặng — V26-55); chế độ thi có
  giới hạn thời gian hay chấm điểm; khóa tình huống theo thứ tự hay theo cấp; xem lại "Tổng kết" của lần đi trước.
- Cảnh 3D cho S30; **phòng 3D, câu chuyện liên tục và S31 cho 7 chủ đề 2 – 8** — làm ở một lần đổi spec sau, khi chủ dự
  án đã duyệt thí điểm Nhà hàng (V26-55); hoạt ảnh nhân vật nói / khẩu hình; nhân vật kia tùy chỉnh được; kéo, xoay hay
  phóng to góc nhìn S31 bằng tay; tương tác với đồ vật trong nhà hàng (cầm đũa, gọi món trên thực đơn); nhiều HV cùng ở
  trong một nhà hàng (thành phố trực tuyến 020 không vào S31).
- Thêm chủ đề, tình huống hay chặng ngoài 8 chủ đề (7 × 3 tình huống + câu chuyện Nhà hàng 5 chặng) trong phiên bản này.
- (V26-57) Tách "Ga tàu & sân bay" thành hai chủ đề, thêm tình huống riêng cho sân bay hay ga tàu, tiến độ riêng theo nơi;
  vào bên trong nhà ga hành khách hay nhà ga tàu dạng 3D (như S31) — làm cùng lần đổi spec mở rộng thí điểm 3D; máy bay
  cất / hạ cánh, đoàn tàu chạy qua, âm thanh của sân bay / ga tàu; lên máy bay hay lên tàu để đi tới nơi khác; phương tiện
  HV lái được; ngày / đêm, thời tiết; nội thất của 7 tòa nhà ở Phố giao tiếp nhìn thấy qua cửa sổ ngoài mức "thấy được bàn"
  của Nhà hàng; thêm nhà trang trí ở ngoại ô; GV đổi diện mạo hay vị trí công trình.
- (V26-58) Việc mới ngoài 3 tình huống đã có của mỗi chủ đề (ví dụ "gửi tiền" ở ngân hàng — ví dụ của chủ dự án được hiểu
  là một việc ở quầy ngân hàng; nhánh của nó là "Đổi tiền" đã có), hơn 3 nhánh mỗi chủ đề, nhánh con bên trong một nhánh;
  lưu lần ghé dở để học tiếp, xem lại "Tổng kết" của lần ghé trước; chọn việc ngay trên bản đồ hay trong danh sách / thẻ 2D;
  rẽ nhánh cho câu chuyện Nhà hàng (S31 giữ 5 chặng); cảnh 3D cho 7 cuộc hội thoại; chuyển hai nơi "Sân bay" / "Ga tàu" sang
  phần mở đầu khác nhau; máy bay lăn bánh, cất / hạ cánh.
- Sửa spec 014, 016, 017, 019, 020, 021, 023 (tác động ghi ở §10, làm ở lần đổi spec của từng module).

## 10. Assumptions & Dependencies

Quyết định của stakeholder được dùng: D1 (workspace riêng của mỗi GV), V14-1 / V15 (Tự học chỉ cho HV, không cần lớp,
riêng tư, không vào xếp hạng hay dashboard), V26-44 – V26-50 (019 — S26, công trình, nhân vật đi bộ, menu "Chỉ đường"),
V26-53 (021 — công trình #7, dòng menu #6, tiền lệ thêm công trình và dòng menu vào S26), **V26-54** (2026-11-11: module
022 — bốn quyết định của chủ dự án và các giả định ở §12), **V26-55** (2026-11-12: thí điểm Nhà hàng 3D với câu chuyện
liên tục — bốn câu trả lời của chủ dự án và các giả định ở §12 Session 2026-11-12), **V26-57** (2026-11-18: công trình chủ
đề trông như thật, sân bay và ga tàu ở ngoại ô — bốn câu trả lời của chủ dự án và các giả định ở §12 Session 2026-11-18),
**V26-58** (2026-11-26: mỗi chủ đề 2 – 8 là một cuộc hội thoại liên tục rẽ nhánh, không còn S29; 3 máy bay đỗ đứng yên —
các điểm đã thống nhất với chủ dự án và các giả định ở §12 Session 2026-11-26),
V26-25 / V26-33 (017 — nhân vật chibi 3D của HV với trang bị đang mặc, tiền lệ màn hình 3D có bản 2D), V26-56 (023 — nhiệm
vụ hằng ngày dùng điểm đầu Phố giao tiếp và tình huống của chủ đề 2 – 8).

**Tác động của V26-58 (không sửa trong phiên này — ghi để làm ở lần đổi spec của từng module; trong lúc chờ, 022 là chuẩn
về lối vào chủ đề 2 – 8, cuộc hội thoại rẽ nhánh và cách đếm tình huống):**

- **023 (đang xây dựng)** — nhiệm vụ #7 "Học 1 tình huống ở Phố giao tiếp" và #11 "Học 2 tình huống ở Phố giao tiếp" đếm
  "+1 khi hệ thống ghi nhận một lần hoàn thành một tình huống của chủ đề 2 – 8 (022 AC-10.1)": từ V26-58 **mỗi nhánh xong là
  một lần hoàn thành tình huống** (AC-10.1 đã sửa theo nhánh), kể cả nhánh học lại ở một lần ghé sau; một lần ghé xong 2
  nhánh là +2. Không đổi hành vi hay câu chữ bắt buộc — tên "tình huống" giữ được; câu "Học xong 1 tình huống của một chủ đề"
  có thể thêm "(một việc trong cuộc hội thoại)" ở lần đổi spec 023 kế tiếp. Thông báo hoàn thành của 023 AC-12.1 trên S30
  vẫn đúng (hiện khi một nhánh xong, không dừng cuộc hội thoại). "Đi tới" Phố giao tiếp không đổi. Mọi chỗ 023 nhắc S29 (nếu
  có) đọc là S30.
- **019 (đang xây dựng)** — chỗ ghi "công trình chủ đề mở S29" (bảng "Công trình trên bản đồ" do 022 bổ sung, AC kiểu AC-7.4
  cho #8 – #16, AC-12.2 quay lại từ S29, NFR-3 "S29 bắt đầu hiển thị p95 ≤ 1 giây") → mở thẳng S30, quay lại từ S30; không
  đổi gì trên bản đồ. Bảng diện mạo #15 của 022: 3 máy bay đỗ đứng yên (019 AC-11.5, AC-11.6 bớt một chuyển động trang trí).
- **017** — AC-17.5 (màn hình toàn cửa sổ không có nút giỏ hàng): S29 không còn hiển thị, giữ S30 và S31.
- **020, 021** — không đổi (mở S30 vẫn là rời thành phố như trước).
- **011, 001, 008, 009, 014, 016, 018** — không đổi.
- **`specs/modules.json`**: 022 giữ các mã S29 (chỉ chuyển tiếp, không tái sử dụng), S30, S31; tóm tắt và ghi chú cập nhật.

**Tác động của V26-57 (không sửa trong phiên này — ghi để làm ở lần đổi spec của từng module; trong lúc chờ, 022 là chuẩn
về diện mạo công trình chủ đề, ngoại ô, "Sân bay", "Ga tàu" và dòng menu #8, #9):**

- **019 (đang xây dựng)** — §7 "Bản đồ thành phố" (thành phần tối thiểu thêm dải rừng ngăn, "Đường ra ngoại ô", ngoại ô;
  "rừng cây chỉ có ở dải bìa rừng" → cả dải rừng ngăn), §7 "Thị trấn, bãi cỏ quanh thị trấn và bìa rừng" (bìa rừng bao
  quanh bản đồ đã mở rộng; "Bản đồ" của AC-5.1, AC-5.2 gồm ngoại ô), AC-4.1 (thành phần tối thiểu), AC-5.1, AC-5.2 (giới
  hạn kéo và mức 0 % của bản đồ đã mở rộng), §7 "Mặt đi được", AC-12.4, AC-12.5 (mặt đi được và vật cản của ngoại ô —
  022 AC-23.4, AC-23.5), AC-12.7 ("3 – 8 giây tới công trình xa nhất" chỉ tính công trình trong thị trấn; "Sân bay", "Ga
  tàu" 10 – 15 giây theo 022 AC-23.6, tốc độ không đổi), §7 bảng "Công trình trên bản đồ" (#8 – #14 với diện mạo mới, #15
  "Sân bay", #16 "Ga tàu" thay #15 "Ga tàu & sân bay"; phần chọn được), AC-4.6 / NFR-4 (16 công trình), AC-11.1, AC-11.3
  (9 mục / thẻ chủ đề, hình thẻ mới), AC-11.5, AC-11.6 (chuyển động trang trí của ngoại ô), AC-12.2 (quay lại từ S29 của
  chủ đề 8 → cửa "Sân bay" hay "Ga tàu" đã vào), AC-14.2 ("đúng 5 dòng" → 9 cùng dòng #6 của 021 và #7 – #9 của 022), §7
  "Điểm đến chỉ đường" (#8 "Sân bay", #9 "Ga tàu", loại công trình), AC-15.1, AC-15.3 (hai điểm đến loại công trình mới),
  NFR-1 (dung lượng tải thêm — 022 NFR-15), NFR-2 (khung hình ở mức 0 % của bản đồ đã mở rộng — 022 NFR-16), NFR-10 ("cả 5
  điểm đến", "đủ cả 5 dòng" → 9).
- **020 (đang xây dựng)** — không đổi hành vi: HV khác đi ra ngoại ô và thấy nhau ở đó; vị trí, lộ trình phía hệ thống,
  khoảng cách "gần" (≤ 3 mét) và "Đi tới" trong danh sách người chơi phải dùng mặt đi được đã mở rộng (dải rừng ngăn,
  "Đường ra ngoại ô", chỗ chắn tàu — 022 AC-23.4) và giới hạn bản đồ mới; ngưỡng ≤ 500 ms của 020 cần kiểm lại với quãng
  đường dài hơn. Câu chữ của 020 về "bản đồ" / "bìa rừng" sửa ở lần đổi spec 020 kế tiếp.
- **021 (đang xây dựng)** — AC-2.5 ("6 dòng … chứa đủ 6 dòng"; trước đó 022 đã ghi 7) → 9 dòng; không đổi gì khác.
- **023 (đang xây dựng)** — không đổi hành vi: "Đi tới" của nhiệm vụ Phố giao tiếp (#7, #11) vẫn tới điểm đầu
  phố (022 AC-2.7); bản 2D vẫn đưa tiêu điểm tới thẻ "Khách sạn" (023 AC-13.5); tình huống của chủ đề 8 vẫn được tính như
  mọi chủ đề 2 – 8. Chỉ câu chữ "Học xong 1 tình huống của một chủ đề ở Phố giao tiếp" nên thêm "hoặc ở Sân bay / Ga tàu" ở
  lần đổi spec 023 kế tiếp (không bắt buộc).
- **017** — không đổi (S26 không phải màn hình của 017; AC-17.5 không liên quan).
- **011** — không đổi (không có nhân vật mới; máy bay, tàu, xe là vật trang trí, không thành món trong Cửa hàng).
- **001, 008, 009, 018** — không đổi.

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
  khác trên S26. **Thêm do V26-55 (cũng sửa ở lần đổi spec 019 kế tiếp):** công trình #8 "Nhà hàng" mở S31 thay cho S29
  (§7 bảng "Công trình trên bản đồ", AC như AC-7.4, AC-2.4 — sảnh chờ S27 của #8 → A05); nhãn của #8 là "Chưa học" /
  "Đang học {k}/5" / "Đã hoàn thành" thay cho "{x}/3" (AC-4.4, AC-11.1, NFR-4 — nhãn dài nhất "Đang học 4/5", "Đã hoàn
  thành"); AC-12.2 (quay lại từ S31 → điểm trước cửa #8, quay lưng về cửa); NFR-3 (S31 bắt đầu hiển thị theo 022 NFR-11).
  Phòng ăn của S31 là màn hình của 022: cách đi bộ, dấu đích, lộ trình tránh vật cản, giảm chuyển động và quy tắc khung
  hình thấp được viết lại trong 022 (REQ-16, REQ-21) theo tinh thần 019 AC-11.5, AC-11.6, AC-12.3 – AC-12.8 — không cần
  sửa 019 cho phần này.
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
  hình 2D tĩnh mà 019 AC-11.4 đã dùng; S31 vẽ nhân vật đã lưu của HV ở dạng 3D như trên S26 (019 AC-12.1) và ở dạng 2D tĩnh
  trong bản 2D (AC-21.1). Các nhân vật của nhà hàng là nhân vật chibi cố định do 022 định nghĩa (§7); nếu cần thêm hình
  dáng mới (mũ và áo đầu bếp, tạp dề, đồng phục) thì kế hoạch nêu cách làm theo quy tắc mã nhân vật chỉ thêm của 011 /
  ADR-0011, và các hình dáng đó không thành món bán trong Cửa hàng 017 hay lựa chọn của "Nhân vật của tôi".
- **017** — không phụ thuộc chức năng (không có xu — AC-12.5). Ở lần đổi spec 017 kế tiếp, AC-17.5 (các màn hình toàn
  cửa sổ không có nút giỏ hàng) nên thêm S29, S30 và S31 (như S28 của 021); trong lúc chờ, AC-1.1 của 022 là chuẩn.
- **020** — không đổi spec: mở S29 hay S31 là rời thành phố theo 020 AC-1.4 ("màn hình khác"); trong S31 không có HV nào
  khác; công trình chủ đề là công trình
  của bản đồ 019 (vật cản, có điểm trước cửa) nên kiểm tra lộ trình của 020 theo mặt đi được của 019 tự bao gồm chúng.
- **001** — tài khoản HV (kích hoạt, khóa, xóa), định tuyến theo vai trò, A01, A05. **Không cần đổi spec 001:** tiến độ
  là dữ liệu tự học của HV — kể cả tiến độ câu chuyện Nhà hàng —, xóa trong 24 giờ theo cơ chế của 001 AC-20.6 (AC-12.4);
  kế hoạch phải nối việc này vào luồng xóa HV của 001.
- **008, 009, 003 – 006, 012, 013, 015** — không phụ thuộc; dữ liệu 022 không vào điểm, tiến độ lớp hay dashboard
  (AC-12.1, AC-12.5).
- **Thứ tự phát hành:** sau 019 (S26) và 021 (dòng menu #6). Không phụ thuộc 016, 017.
- **`specs/modules.json`**: đăng ký 022 với màn hình S29, S30 (đã làm cùng spec này) và S31 (thêm ở V26-55).
  **Prototype** `specs/screen-flow-design.html` chưa có S26 – S31 — khi lệch, spec này là chuẩn.
- Mã màn hình S29, S30 là hai mã S kế tiếp còn trống (S28 thuộc 021; S21 đã bị bỏ theo V26-23 và không dùng lại); S31
  (V26-55) là mã S kế tiếp còn trống sau đó. V26-57 không thêm màn hình nào. V26-58 không thêm màn hình; S29 thôi hiển thị
  (mã giữ lại cho việc chuyển tiếp đường dẫn cũ, không dùng lại cho màn hình khác).

Giả định và lưu ý cho kế hoạch:

- **Viết nội dung là một phần lớn của module:** 21 kịch bản của chủ đề 2 – 8 cùng chặng 2 – 5 và các đoạn nối của câu
  chuyện Nhà hàng được viết trong lúc xây theo §7 và REQ-11; một giáo
  viên tiếng Trung đọc soát và chủ dự án duyệt trước khi phát hành (NFR-4). Kế hoạch phải có bước kiểm tra tự động các
  quy tắc nội dung (NFR-4) và bước duyệt của chủ dự án; danh mục từ vựng HSK 1 – 3 của chuẩn HSK 9 cấp cần có sẵn ở dạng
  kiểm tra được. Cấp HSK của từng từ trong kịch bản tham chiếu (§7) **phải được đối chiếu với danh mục chính thức khi
  viết**: nếu một từ của câu nhân vật kia hay câu đúng nằm ngoài HSK 1 – 2 mà không có trong "Từ mới", kịch bản tham
  chiếu được sửa qua một lần đổi spec (AC-11.6 là nguyên văn).
- **Giọng đọc của thiết bị:** chất lượng, tên và tốc độ thật của giọng đọc khác nhau theo thiết bị; một số giọng đọc là
  giọng trực tuyến gửi văn bản của câu cho nhà cung cấp giọng đọc — văn bản chỉ là nội dung cố định của 022, không có dữ
  liệu cá nhân (NFR-7). QA cần cách giả lập "có / không có giọng đọc tiếng Trung Phổ thông" và quan sát lệnh đọc (câu,
  tốc độ) trên trình duyệt kiểm thử; kế hoạch phải nêu cách làm.
- **Kiểm thử ngẫu nhiên:** thứ tự phương án xáo ngẫu nhiên (AC-5.2, AC-26.1, AC-26.2); QA cần chọn phương án theo nội dung
  chữ Hán hay tên việc, không theo vị trí.
- **Hình minh họa:** 8 hình nơi chốn 2D và hình nhân vật kia cho mỗi vai (§7) cần được vẽ / chọn — với Nhà hàng: hình
  phòng ăn cùng bố cục với phòng 3D và hình 2D của bạn đi cùng, phục vụ, đầu bếp, thu ngân cho bản 2D của S31 (AC-21.1);
  không dùng hình có bản quyền của bên thứ ba khi chưa có giấy phép (kế hoạch nêu nguồn).
- **Thí điểm 3D (V26-55):** phòng ăn 3D là phần 3D mới, tải lười như S26, không dùng tệp mô hình ngoài (NFR-11); thư viện
  3D hiện chỉ được duyệt cho các màn hình liệt kê trong `docs/steering/tech.md` — kế hoạch nêu việc dùng nó cho S31 (và
  ADR nếu là quyết định đáng kể). 022 đã được xây cho V26-54: kế hoạch / nhiệm vụ phải nêu việc chuyển S29 / S30 của Nhà
  hàng sang S31 (AC-14.2), giữ nguyên S29 / S30 cho chủ đề 2 – 8, bỏ tiến độ cũ của tình huống 1.1 – 1.3 trong môi trường
  phát triển / kiểm thử, và cập nhật `test-cases.md` theo các AC đã sửa (AC-1.x, AC-2.2 – AC-2.5, AC-7.2, AC-8.3 – AC-8.5,
  AC-11.x, AC-12.1, AC-12.5) và AC mới (AC-11.8, REQ-14 – REQ-21).
- **Kiểm thử phòng 3D:** QA cần cách lặp lại được để bắt đầu chặng (nút "Nói chuyện với {vai}" — AC-16.1), để chạm sàn /
  nhân vật trong cảnh, để giả lập thiết bị không hiển thị được 3D và giảm chuyển động, và để đọc nội dung bong bóng; kế
  hoạch phải nêu cách làm. Thứ tự phương án vẫn xáo ngẫu nhiên — chọn theo chữ Hán.
- **Nội dung câu chuyện:** chặng 2 – 5 và đoạn nối được viết lại từ kịch bản đã có của 1.2, 1.3 và viết mới cho chặng 3,
  rồi đi qua cùng bước kiểm tra tự động, đọc soát và duyệt (NFR-4); kịch bản riêng của 1.2, 1.3 không còn được học ở đâu.
- **Nơi chốn như thật và ngoại ô (V26-57):** phần lớn là hình khối mới trên S26 (019 đang xây, 022 đang ở bước xây cho
  V26-55): kế hoạch / nhiệm vụ / `test-cases.md` của 022 phải thêm việc thiết kế lại #8 – #14, dải rừng ngăn, "Đường ra
  ngoại ô", "Sân bay", "Ga tàu", mặt đi được và giới hạn bản đồ mở rộng, 2 dòng menu, hình thẻ 2D mới, và cập nhật theo
  các AC đã sửa (AC-2.1 – AC-2.6, AC-2.8) và AC mới (REQ-22 – REQ-24). Phần mặt đi được và tìm đường của bản đồ dùng chung
  với 019 / 020 (lộ trình phía hệ thống của thành phố trực tuyến) — kế hoạch nêu ai sửa phần dùng chung và theo thứ tự nào
  để 019, 020 không lệch nhau. Không thêm thư viện mới; không tải mô hình 3D từ ngoài (NFR-15). Kiểm thử cần một cách lặp
  lại được để đưa nhân vật ra ngoại ô (dòng "Sân bay" / "Ga tàu" của menu, AC-24.2) và để đo thời gian đi (AC-23.6) và
  khung hình ở mức 0 % (NFR-16); kế hoạch nêu cách làm. Đặc điểm của bảng "Diện mạo công trình chủ đề" được QA kiểm bằng
  ảnh chụp theo danh sách (một ảnh mỗi công trình ở mức 50 %).
- **Cuộc hội thoại rẽ nhánh (V26-58):** 022 đã được xây S29 / S30 theo tình huống — kế hoạch / nhiệm vụ / `test-cases.md`
  phải nêu việc bỏ hiển thị S29 (chuyển tiếp đường dẫn cũ sang S30 — AC-3.1, AC-3.4), dựng cuộc hội thoại của 7 chủ đề từ 21
  kịch bản đã có (phần mở đầu, câu chọn việc, câu chuyển, lượt hỏi thêm, phần kết — bảng "Mở đầu cuộc hội thoại", chỉnh
  kịch bản nhánh theo §7), ghi tiến độ theo nhánh vào đúng tiến độ tình huống đã có để không mất "Đã hoàn thành" / "Lần tốt
  nhất" cũ (AC-10.1, NFR-3), "Tổng kết" của lần ghé, hộp "Rời cuộc hội thoại?", và cập nhật theo các AC đã sửa (AC-1.x,
  AC-2.2 – AC-2.5, AC-2.7, REQ-3, AC-4.1 – AC-4.3, AC-5.1, AC-5.2, AC-5.4, REQ-9, REQ-10, AC-11.1 – AC-11.4, AC-13.x,
  AC-22.5, AC-23.2, AC-23.5, AC-23.8, AC-24.2) và AC mới (AC-11.9, AC-11.10, REQ-25, REQ-26). Bước kiểm tra nội dung tự động
  (NFR-4) thêm quy tắc của phần chung; lượt đọc soát kiểm cả 6 thứ tự nhánh của mỗi chủ đề. QA cần chọn nhánh theo tên việc
  và kiểm tiến độ cũ được giữ bằng dữ liệu có sẵn trước V26-58. 3 máy bay đứng yên đã được xây (bàn giao V26-57) — chỉ cần
  sửa ca kiểm thử theo AC-23.2, AC-23.8.

## 11. Open Questions

Không có câu hỏi mở chặn việc lập kế hoạch (2026-11-26). Chủ dự án đã đồng ý hướng của V26-58 («ok làm theo ý bạn»); các
điểm chi tiết là giả định ở §12 Session 2026-11-26, chủ dự án nên xem trước khi duyệt lại. Quan trọng nhất (V26-58):

- **Đường dẫn cũ:** S29 của chủ đề 2 – 8 và S30 của một tình huống (dấu trang cũ) mở cuộc hội thoại của chủ đề **từ câu
  chào**, không vào thẳng nhánh của tình huống đó.
- **Lượt chọn việc:** 3 phương án luôn đủ 3 việc, thứ tự xáo, mỗi phương án kèm **tên việc** tiếng Việt (tên tình huống) để
  người mới hiểu — kể cả khi "Nghĩa" tắt; nhánh đã hoàn thành có dấu "Đã hoàn thành · Lần tốt nhất: {b} lỗi" và vẫn chọn
  được (học lại); không có câu sai, gợi ý hay lỗi ở lượt này và ở lượt hỏi thêm.
- **Lượt hỏi thêm:** chỉ các việc **chưa làm trong lần ghé này** + "Ra về" (luôn ở cuối); sau việc thứ 3 chỉ còn "Ra về";
  mỗi việc nhiều nhất một lần trong một lần ghé.
- **Tiến độ:** ghi theo nhánh ngay khi câu cuối của nhánh hiển thị; tiến độ cũ theo tình huống giữ nguyên (nhánh k = tình
  huống k); rời giữa nhánh chỉ mất nhánh đó; không lưu lần ghé dở — vào lại là bắt đầu từ câu chào.
- **"Tổng kết"** một lần cho cả lần ghé: số tình huống đã xong, lỗi và "Lần tốt nhất" từng tình huống, "Câu mẫu" và "Từ mới"
  chia theo tình huống (+ "Mở đầu"); chỉ "Học lại" và "Về bản đồ". Hộp "Rời cuộc hội thoại?" chỉ khi đã trả lời đúng ≥ 1 lượt
  của nhánh đang dở.
- **Nhân vật đổi người** khi việc được chọn thuộc người khác (ngân hàng → bưu điện, quầy hướng dẫn → bác sĩ / dược sĩ, người
  qua đường → tài xế…), có câu chuyển; chủ đề 8 có **nhân vật mở đầu mới "Nhân viên hướng dẫn"**.
- **Nội dung:** 21 kịch bản giữ nguyên, chỉ bỏ lượt "nói việc mình cần" (do câu chọn việc đảm nhận), 2.2 và 6.1 nói trực tiếp
  ở quầy thay vì gọi điện, bối cảnh nhánh nói rõ thời điểm; mỗi nhánh 2 – 6 lượt (trước: 3 – 6); câu chung (mở đầu, hỏi thêm,
  ra về, kết) chỉ dùng từ HSK của tình huống dễ nhất của chủ đề; ví dụ "gửi tiền" của chủ dự án ứng với nhánh "Đổi tiền" đã
  có — không viết kịch bản gửi tiền mới.
- **023:** mỗi nhánh xong tính là một tình huống cho nhiệm vụ "Học 1 / 2 tình huống ở Phố giao tiếp" (một lần ghé xong 2
  nhánh hoàn thành luôn nhiệm vụ "Học 2 tình huống").
- **Sân bay:** đúng 3 máy bay đỗ đứng yên (đã xây).

Các điểm của lần duyệt 2026-11-18 (V26-57) vẫn giữ — chi tiết dưới. Chủ dự án đã trả lời 4 câu hỏi của V26-57 (sân bay và ga tàu
là hai nơi cùng một chủ đề, thiết kế lại cả 7 tòa nhà, bản đồ mở rộng ra ngoại ô, 2 dòng menu mới); các điểm chi tiết là
giả định ở §12 Session 2026-11-18, chủ dự án nên xem trước khi duyệt lại. Quan trọng nhất (V26-57):

- **Nhãn tiến độ:** "Sân bay" và "Ga tàu" cùng hiện "{x}/3" của chủ đề 8 (học ở nơi nào cũng tăng cả hai), không có tiến
  độ riêng theo nơi.
- **"Quay lại" từ S29 của chủ đề 8** (V26-58: từ cuộc hội thoại S30) về cửa nơi đã vào; mở bằng đường dẫn trực tiếp → về cửa "Sân bay".
- **Ngoại ô ở một phía**, nối với thị trấn bằng đúng một con đường xuyên qua dải rừng ngăn; bìa rừng bao quanh cả bản đồ
  mở rộng; gợi ý phía nam, nối tiếp Phố giao tiếp.
- **Đi bộ:** tốc độ không đổi; mỗi cửa ngoại ô 10 – 15 giây từ quảng trường; không lên đường băng, đường lăn, sân đỗ, sân
  ga; qua đường ray chỉ ở chỗ chắn tàu; chạm máy bay / đoàn tàu / nhà ga = vào chủ đề, chạm đường băng / đường ray = đi
  tới điểm gần nhất.
- **Vật trang trí:** máy bay đỗ hoặc lăn bánh chậm trên đường lăn / sân đỗ (V26-58: 3 máy bay đỗ đứng yên, không lăn bánh), tàu đứng yên, thanh chắn luôn mở, không đèn
  nhấp nháy; mọi thứ đứng yên khi giảm chuyển động.
- **Diện mạo:** danh sách "Đặc điểm tối thiểu" của 9 công trình (§7) là tiêu chí nghiệm thu — bệnh viện chữ thập **đỏ**,
  nhà thuốc chữ thập **xanh lá** như ở Trung Quốc; "Đi lại & hỏi đường" là trạm chờ + taxi + lối xuống tàu điện ngầm.
- **Menu 9 dòng** không cần cuộn ở mọi cửa sổ cao ≥ 640 px (9 × 44 px ≤ 70 % của 640 px); dưới 640 px cuộn bên trong, ≥ 5
  dòng nhìn thấy.
- **Hiệu năng:** ≤ 400 KB tải thêm, 0 tệp mô hình ngoài, ngưỡng tải và khung hình của 019 giữ nguyên trên bản đồ mở rộng.

Các điểm của lần duyệt 2026-11-12 (V26-55) vẫn giữ — chi tiết dưới. Chủ dự án đã trả lời 4 câu hỏi của V26-55 (phạm vi thí điểm,
cách di chuyển, cách trả lời, câu chuyện liên tục); các điểm chi tiết là giả định của orchestrator ở §12 Session
2026-11-12, chủ dự án có thể sửa khi duyệt lại. Quan trọng nhất (V26-55):

- **Lối vào:** chạm tòa nhà "Nhà hàng" mở thẳng S31; S29 của Nhà hàng và S30 của 1.1 – 1.3 chuyển sang S31; 3 thẻ tình
  huống của Nhà hàng không còn.
- **Câu chuyện 5 chặng:** vào quán và gọi món (nguyên văn) → gọi thêm và đổi món → trò chuyện với đầu bếp (mới) → thanh
  toán ở quầy thu ngân → ra về với phục vụ ở cửa; các đoạn nối và câu nối đề xuất (§7); có **bạn đi cùng** vì kịch bản
  tham chiếu trả lời 两位 "hai người".
- **Lưu theo chặng, không theo lượt:** rời giữa chặng thì học lại chặng đó từ đầu, lỗi của lần dở không tính; hộp "Rời câu
  chuyện?" chỉ khi đã trả lời đúng ≥ 1 lượt của chặng đang học.
- **Nhãn bản đồ:** "Chưa học" / "Đang học {k}/5" / "Đã hoàn thành" — "Đã hoàn thành" giữ nguyên cả khi đang học lại.
- **Bong bóng:** mỗi lúc chỉ một bong bóng (câu mới nhất), không tự biến mất theo thời gian; lịch sử đầy đủ trong "Lịch sử
  hội thoại"; mọi nhân vật dùng cùng một giọng đọc của thiết bị.
- **Điều khiển:** góc nhìn tự động, không kéo / phóng to bằng tay; đi tự do trên sàn chỉ giữa hai chặng; công tắc
  "Pinyin" / "Nghĩa" / "Tự động đọc" và "Bắt đầu lại từ đầu" nằm trong menu "Tùy chọn"; mỗi phương án có "Nghe".
- **"Tổng kết"** một lần ở cuối câu chuyện, chia theo chặng, với số lỗi từng chặng; "Học lại" / "Về bản đồ".
- **Hiệu năng / bản thay thế:** S31 ≤ 800 KB thêm, 3D ≥ 30 khung hình/giây trung vị trên điện thoại tham chiếu; bản 2D,
  bàn phím, trình đọc màn hình, giảm chuyển động như 017 / 019.
- **Tiến độ cũ** của 1.1 – 1.3 (chỉ có ở môi trường phát triển / kiểm thử) không được chuyển.

Các điểm của lần duyệt 2026-11-11 (V26-54) vẫn giữ: danh sách 8 chủ đề, kịch bản tham chiếu, mặc định công tắc, ghi nhận
khi câu cuối hiển thị trên S30, vị trí Phố giao tiếp, tác động lên 014 / 016 / 019 / 021 / 017 (§10).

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

### Session 2026-11-12 (V26-55)

Yêu cầu của chủ dự án (canh, 2026-11-12, qua orchestrator, nguyên văn): «hiện tại khi vào nhà hàng thì mô phỏng map 3D như
đang trong nhà hàng thực thục tương tác với nhân viên, đầu bếp chibi như kịch bản đời thật và các câu giao tiếp sẽ hiện
bong bóng chat trên đầu nhân vật , và sẽ là một kịch bản liên tục chứ không chia session như một bài học». Quyết định V26-55
trong `docs/steering/decisions.md`; spec về `draft` rồi `clarified`, chờ duyệt lại.

Câu trả lời của chủ dự án (canh, 2026-11-12, qua orchestrator — đã trả lời, không hỏi lại):

- Q: Phạm vi? → A: Nhà hàng là thí điểm. Chỉ chủ đề "Nhà hàng" có trải nghiệm 3D mới; khi chủ dự án đã duyệt thí điểm, 7 chủ đề còn lại làm theo ở một lần đổi spec sau; trong lúc đó 7 chủ đề kia giữ nguyên S29 / S30 như spec (REQ-14 – REQ-21, §9) (source: stakeholder — câu trả lời 1)
- Q: Di chuyển thế nào? → A: HV đi tới từng nhân vật: trong phòng 3D, HV chạm / nhấp một nhân viên (phục vụ ở cửa, đầu bếp ở quầy bếp, thu ngân); nhân vật chibi của HV đi tới đó và phần hội thoại đó bắt đầu, như đi bộ trên bản đồ S26 (019); một dấu hay mũi tên chỉ người cần nói chuyện tiếp theo (REQ-16) (source: stakeholder — câu trả lời 2)
- Q: Trả lời thế nào? → A: Bảng phương án ở cạnh dưới: câu của các nhân vật hiện thành bong bóng trên đầu họ; 3 phương án (chữ Hán, pinyin, "Nghe") nằm trong một bảng ở cạnh dưới màn hình; câu chọn đúng hiện thành bong bóng trên đầu nhân vật của HV; chọn sai hiện gợi ý như hiện nay — quy tắc REQ-6 giữ nguyên, tối đa 2 lỗi mỗi lượt, không bao giờ "thua" (REQ-17, REQ-18) (source: stakeholder — câu trả lời 3)
- Q: Câu chuyện liên tục? → A: Nối 3 tình huống đã có thành một câu chuyện liên tục (vào quán → gọi món → nói chuyện với đầu bếp → thanh toán → ra về), thêm câu nối và các vai mới câu chuyện cần (chủ dự án muốn rõ một nhân vật **đầu bếp** chibi); kịch bản tham chiếu "Nhà hàng · Gọi món" ở §7 giữ nguyên văn trong câu chuyện (AC-11.6); HV rời giữa chừng thì lần sau học tiếp từ chỗ đã dừng; nhãn trên bản đồ cho biết trạng thái câu chuyện (ví dụ "Chưa học" / "Đang học" / "Đã hoàn thành") thay cho "{x}/3"; có cách bắt đầu lại từ đầu (REQ-14, REQ-18, REQ-19, §7) (source: stakeholder — câu trả lời 4)

Giả định của orchestrator (chủ dự án có thể sửa khi duyệt lại):

- Q: Chạm tòa nhà "Nhà hàng" mở gì? Ba thẻ tình huống của Nhà hàng ra sao? → A: Nhân vật đi tới cửa rồi mở thẳng màn hình mới **S31** (toàn cửa sổ, như S29 / S30), không qua S29; mục / thẻ "Nhà hàng" của danh sách tương đương / bản 2D cũng mở S31; S29 của Nhà hàng và S30 của 1.1 – 1.3 mở bằng đường dẫn thì chuyển sang S31; 3 thẻ tình huống của Nhà hàng không còn (AC-2.3, AC-2.4, AC-14.2) (source: assumption — orchestrator, V26-55 — câu chuyện liên tục không có tình huống để chọn; giữ cho dấu trang / đường dẫn cũ vẫn dùng được thay vì A05)
- Q: Mã màn hình? → A: S31, mã S kế tiếp còn trống (S28 thuộc 021, S29 / S30 thuộc 022, S21 đã bỏ); đăng ký trong `specs/modules.json` (source: assumption — orchestrator, V26-55)
- Q: Phòng ăn gồm gì? → A: Một phòng ăn hình chữ nhật cùng kiểu với tòa nhà trên S26: cửa vào ở tường trước, quầy thu ngân cạnh cửa, ≥ 6 bàn có ghế (bàn của bạn và ≥ 2 bàn có khách khác), quầy bếp dọc tường sau với gian bếp mở, đèn lồng, bảng thực đơn chữ Hán; cùng bố cục cho mọi HV (AC-15.2, §7 "Phòng ăn") (source: assumption — orchestrator, V26-55 — đủ chỗ cho 4 điểm gặp của câu chuyện, nhỏ để chạy mượt trên điện thoại)
- Q: Nhân vật tối thiểu? → A: Nhân vật của HV (011, vòng dưới chân, nhãn "Bạn"), **bạn đi cùng** (không nói, đi theo ≤ 1,5 mét, ngồi cùng bàn), phục vụ (nam — câu chữ của chặng 2 gọi "anh"), đầu bếp (mũ và áo trắng), thu ngân, ≥ 2 khách khác không chọn được; phục vụ / đầu bếp / thu ngân có tên lơ lửng "{vai} · {chữ Hán} {pinyin}" (AC-15.3, AC-15.4, §7) (source: assumption — orchestrator, V26-55 — kịch bản tham chiếu nguyên văn có "Bạn và một người bạn" và câu trả lời 两位, nên thiếu người bạn thì cảnh mâu thuẫn với câu thoại; khách khác làm nhà hàng "như thật")
- Q: Câu chuyện gồm những chặng nào? → A: 5 chặng: (1) Vào quán và gọi món = 1.1 nguyên văn, phục vụ dẫn tới bàn sau câu 3; (2) Gọi thêm và đổi món = 1.2 viết lại cho liền mạch (bát mì bò quá cay → mì cà chua trứng, thêm một bát cơm, thêm đôi đũa); (3) Trò chuyện với đầu bếp — mới, HSK 2: khen món, lần đầu tới quán, người nước nào, hẹn lần sau; (4) Thanh toán ở quầy thu ngân = 1.3 bước 1 – 4 với thu ngân thay phục vụ (tính tiền, trả bằng điện thoại, quét mã, xin gói sủi cảo); (5) Ra về = 1.3 bước 5 với phục vụ ở cửa, đưa hộp sủi cảo, chào (§7 "Câu chuyện Nhà hàng") (source: assumption — orchestrator, V26-55 — theo đúng trình tự chủ dự án nêu; tách "ra về" thành chặng riêng để mỗi chặng chỉ có một điểm gặp và một nhân vật; trả tiền ở quầy thu ngân vì chủ dự án nêu ví dụ "thu ngân")
- Q: Đoạn nối và câu nối? → A: Sau mỗi chặng 1 – 4 có một đoạn nối tự động: chuyển động của kịch bản (phục vụ mang món ra, đổi món, gói sủi cảo ra cửa), 0 – 2 câu nối của nhân vật kia không có lượt của HV, rồi bối cảnh của chặng sau; câu nối và bối cảnh trong §7 là câu đề xuất, câu chữ cuối cùng qua đọc soát và duyệt (§7 "Đoạn nối", AC-19.1) (source: assumption — orchestrator, V26-55 — chủ dự án muốn câu chuyện liên tục có câu nối; giữ AC-11.6 bằng cách để câu nối ngoài chặng 1)
- Q: Quy tắc nội dung của câu chuyện? → A: Mỗi chặng 1 – 2 câu bối cảnh, 4 – 12 câu, 2 – 6 lượt, 0 – 10 từ mới; cả câu chuyện 15 – 25 lượt (dự kiến 21), 20 – 40 từ mới; cấp HSK theo từng chặng (chặng 2 HSK 3, còn lại HSK 2) và AC-11.4 theo cấp của chặng; cùng quy tắc phương án / gợi ý / lời nhắc / pinyin; kiểm tra tự động + giáo viên đọc soát + chủ dự án duyệt (AC-11.4, AC-11.8, NFR-4) (source: assumption — orchestrator, V26-55 — chặng "Ra về" chỉ có 2 lượt nên khoảng 3 – 6 lượt của tình huống không dùng được cho chặng)
- Q: Đi lại trong phòng? → A: Chạm nhân vật có dấu chỉ "Nói chuyện" (hay nút "Nói chuyện với {vai}") → nhân vật của HV đi tới điểm gặp của chặng rồi chặng bắt đầu; giữa hai chặng chạm sàn để đi tự do (dấu đích, lộ trình ≤ 1,2 lần ngắn nhất, không xuyên tường / bàn / ghế / quầy / nhân vật, từ Cửa vào tới Quầy bếp 2 – 5 giây); trong chặng và đoạn nối không đi tự do; chạm nhân vật không có dấu chỉ → "Bây giờ hãy nói chuyện với {vai}."; mỗi chuyển động của kịch bản ≤ 8 giây (REQ-16) (source: assumption — orchestrator, V26-55 — nhất quán với 019 AC-12.3 – AC-12.8; câu chuyện thẳng một mạch nên chỉ người kế tiếp nói chuyện được)
- Q: Góc nhìn? → A: Tự động, không kéo / xoay / phóng to bằng tay; từ 1024 px thấy cả phòng; hẹp hơn đi theo nhân vật của HV và giữ cả người đang nói và bong bóng trong khung; nhân vật có dấu chỉ ở ngoài khung thì có mũi tên ở mép (AC-15.5, AC-16.1) (source: assumption — orchestrator, V26-55 — phòng nhỏ, bớt thao tác trên điện thoại; khác S26 vốn cần kéo khắp thị trấn)
- Q: Bong bóng chat? → A: Bong bóng ngay trên đầu người nói, đuôi chỉ về người nói, gồm tên vai ("Bạn" với HV), chữ Hán, pinyin / nghĩa theo công tắc, "Nghe", "Nghe chậm", "Xem nghĩa"; **mỗi lúc chỉ một bong bóng** — của câu mới nhất —, ở lại tới khi câu kế tiếp xuất hiện, nhân vật của HV bắt đầu đi hoặc "Tổng kết" mở, không bao giờ tự biến mất theo thời gian; rộng ≤ 90 % vùng cảnh dưới 1024 px, ≤ 420 px từ 1024 px, không che thanh trên / bảng dưới, dời vào trong khi người nói ở sát mép; nền đục ≥ 95 %, chữ ≥ 4,5:1, chữ Hán ≥ 20 px (AC-17.1 – AC-17.3, NFR-13) (source: assumption — orchestrator, V26-55 — đọc được ở 360 px; không giới hạn thời gian như AC-5.5)
- Q: Xem lại câu đã qua, trình đọc màn hình? → A: Nút "Lịch sử hội thoại" mở bảng phủ vùng cảnh (không che bảng dưới) với mọi tiêu đề chặng, bối cảnh, câu, câu nối của lần đi, có "Nghe" / "Nghe chậm" / "Xem nghĩa", đóng bằng "Đóng" / Esc; trình đọc màn hình được thông báo mỗi câu kèm tên vai, kết quả, "Đang đi tới {vai}…", "Đã tới {điểm gặp}.", "Đã xong chặng …" (AC-17.4, AC-21.3) (source: assumption — orchestrator, V26-55 — một bong bóng mỗi lúc thì cần nơi đọc lại; cũng là bản tương đương cho trình đọc màn hình)
- Q: Bảng phương án và thanh trên? → A: Bảng dưới trải hết chiều rộng: "Lượt {i}/{n}" của chặng, lời nhắc, khung gợi ý, 3 phương án (một hàng từ 1024 px, một cột khi hẹp hơn), mỗi phương án có nút "Nghe" riêng (không chọn, không tính lỗi); thanh trên: "Quay lại", "Nhà hàng · 餐厅 cāntīng", "Chặng {s}/5", "Lịch sử hội thoại", "Tùy chọn" — công tắc "Pinyin" / "Nghĩa" / "Tự động đọc" và "Bắt đầu lại từ đầu" nằm trong menu "Tùy chọn"; công tắc dùng chung với S30 theo thiết bị (AC-7.2, AC-8.3, AC-15.1, REQ-18) (source: assumption — orchestrator, V26-55 — "Nghe" ở phương án là câu trả lời 3 của chủ dự án, đảo mục ngoài phạm vi cũ chỉ cho S31; ở 360 px thanh trên không đủ chỗ cho 3 công tắc và 2 nút)
- Q: Lưu chỗ đã dừng ở mức nào? → A: **Theo chặng**, không theo lượt: một chặng được ghi nhận (kèm số lỗi) khi câu cuối của nó hiển thị; rời giữa chặng thì các chặng đã xong được giữ, chặng dở không ghi gì (kể cả lỗi) và lần sau học lại chặng đó từ câu đầu, phương án xáo lại; lưu ở phía hệ thống như tiến độ hiện nay, riêng tư, chung cho mọi thiết bị; lưu thất bại → "Chưa lưu được tiến độ. Đang thử lại…" (REQ-19, NFR-14) (source: assumption — orchestrator, V26-55 — chặng ngắn (2 – 6 lượt), học lại cả chặng giúp nhớ; lưu theo lượt cần lưu thứ tự phương án và lựa chọn sai, phức tạp hơn mà ít lợi)
- Q: Khi mở lại thì thấy gì? → A: Lần đi mới: nhân vật của HV và bạn đi cùng ở cửa vào, dấu chỉ trên phục vụ, kèm "Đã hoàn thành · Lần tốt nhất: {b} lỗi" nếu đã từng xong; lần đi đang dở: nhân vật ở điểm gặp của chặng vừa xong, phòng như lúc đoạn nối kết thúc, "Tiếp tục từ chặng {s}/5: {tên chặng}", "Lịch sử hội thoại" có mọi câu của các chặng đã xong (AC-14.3, AC-14.4) (source: assumption — orchestrator, V26-55 — HV thấy ngay mình đang ở đâu trong câu chuyện)
- Q: Rời giữa chừng có hỏi không? → A: Hộp "Rời câu chuyện?" ("Phần đang học của chặng này sẽ không được lưu. Các chặng đã xong vẫn được giữ.", "Ở lại" / "Rời đi") chỉ khi đã trả lời đúng ≥ 1 lượt của chặng đang học; giữa hai chặng, trong đoạn nối hay khi chưa trả lời đúng lượt nào thì về S26 ngay (AC-14.5, AC-14.6) (source: assumption — orchestrator, V26-55 — như AC-10.3: chỉ hỏi khi có gì để mất)
- Q: Nhãn trạng thái? → A: "Đã hoàn thành" nếu HV đã từng hoàn thành câu chuyện — giữ nguyên cả khi đang học lại; nếu chưa: "Đang học {k}/5" khi lần đi có k ≥ 1 chặng đã xong; còn lại "Chưa học" (AC-14.1) (source: assumption — orchestrator, V26-55 — theo ví dụ của chủ dự án, thêm "{k}/5" để HV biết còn bao nhiêu; trạng thái hoàn thành không bao giờ lùi như AC-10.1)
- Q: "Lần tốt nhất" và "Tổng kết"? → A: Số lỗi của lần đi = tổng lỗi 5 chặng; "Lần tốt nhất" = nhỏ nhất của mọi lần đi đã hoàn thành; "Tổng kết" chỉ một lần ở cuối câu chuyện: "Bạn đã hoàn thành câu chuyện Nhà hàng!", số lỗi lần này, "Lần tốt nhất", số lỗi từng chặng, "Câu mẫu" và "Từ mới" chia theo chặng (chặng 1 = 10 từ của kịch bản tham chiếu), "Học lại", "Về bản đồ"; giữa các chặng chỉ có dòng "Đã xong chặng {s}/5: {tên chặng}" (REQ-20, AC-19.5) (source: assumption — orchestrator, V26-55 — chủ dự án không muốn chia như bài học; tổng kết cuối vẫn giữ giá trị ôn tập của REQ-9)
- Q: Bắt đầu lại? → A: Mục "Bắt đầu lại từ đầu" trong "Tùy chọn"; hỏi "Bắt đầu lại từ đầu?" ("Các chặng đã học trong lần này sẽ không được tính nữa.", "Bắt đầu lại" / "Hủy") khi có chặng đã xong hoặc lượt đã trả lời đúng; bắt đầu lại không đổi "Đã hoàn thành" và "Lần tốt nhất"; sau "Tổng kết" có "Học lại" (AC-18.4, AC-18.5, AC-20.4) (source: assumption — orchestrator, V26-55 — câu trả lời 4 yêu cầu có cách bắt đầu lại; hỏi lại để không mất tiến độ vì chạm nhầm)
- Q: Tiến độ cũ của 1.1 – 1.3? → A: Không chuyển sang câu chuyện và không hiển thị ở đâu; câu chuyện bắt đầu "Chưa học" cho mọi HV (§7, §8) (source: assumption — orchestrator, V26-55 — module chưa phát hành, tiến độ đó chỉ có ở môi trường phát triển / kiểm thử)
- Q: Rời giữa chặng để né lỗi? → A: Chấp nhận: lỗi của chặng dở không tính, HV có thể học lại chặng để có "Lần tốt nhất" thấp hơn (§8) (source: assumption — orchestrator, V26-55 — không có xu, điểm hay xếp hạng; tiến độ riêng tư)
- Q: Giọng đọc? → A: REQ-8 áp dụng cho bong bóng, câu nối, "Lịch sử hội thoại" và "Nghe" của phương án; mọi nhân vật dùng cùng một giọng đọc của thiết bị; không có giọng tiếng Trung Phổ thông → chỉ chữ, dòng thông báo của AC-8.4 (AC-8.4, AC-17.5, AC-18.2) (source: assumption — orchestrator, V26-55 — giữ quyết định 4 của V26-54; giọng theo nhân vật cần âm thanh khác, ngoài phạm vi)
- Q: Bản thay thế? → A: Bản 2D (hình phòng ăn với nhân vật 2D ở đúng chỗ, bong bóng trên đầu, không đi bộ, chặng bắt đầu bằng "Nói chuyện với {vai}", chuyển giữa chừng không mất lượt); bàn phím (Tab, Enter / Space, phím 1 – 3, Esc, quy tắc tiêu điểm); trình đọc màn hình (tên đọc được của vùng cảnh, thông báo); giảm chuyển động (không chuyển động liên tục, tới nơi ngay); dưới 20 khung hình/giây trong 5 giây → đứng yên (REQ-21) (source: assumption — orchestrator, V26-55 — tiền lệ 017 AC-21.x, 019 AC-11.3 – AC-11.6)
- Q: Ngân sách hiệu năng? → A: Phần không phải 3D p95 ≤ 2 giây, phòng 3D p95 ≤ 3 giây trên 4G ở 360 px; ≤ 800 KB thêm sau nén ngoài S26, 0 tệp mô hình ngoài; trung vị ≥ 30 / phần trăm thứ 5 ≥ 24 khung hình/giây trên Android tầm trung 4 GB và iPhone iOS 17; bắt đầu đi ≤ 150 ms; bong bóng ≤ 100 ms (NFR-11, NFR-12) (source: assumption — orchestrator, V26-55 — theo 019 NFR-1 – NFR-3 và 022 NFR-1; phòng nhỏ hơn thị trấn nên ngân sách tải nhỏ hơn 019)
- Q: Cái gì không đổi? → A: Riêng tư và cô lập (REQ-12, tiến độ câu chuyện thêm vào AC-12.1), không xu (AC-12.5), GV không thấy gì (AC-1.4, AC-11.7), nội dung cố định giống nhau cho mọi workspace, quy tắc HSK 1 – 3 (AC-11.4, NFR-4), giáo viên đọc soát và chủ dự án duyệt nội dung; S29 / S30 của 7 chủ đề còn lại (source: assumption — orchestrator, V26-55)
- Q: Mô tả ngắn và chỉ số? → A: Mô tả ngắn của Nhà hàng (danh sách tương đương / thẻ 2D) đổi thành "Vào quán, gọi món, đổi món, trò chuyện với đầu bếp, thanh toán và ra về."; thêm chỉ số thí điểm (học hết câu chuyện ≥ 50 % trong 14 ngày, học tiếp sau khi dừng ≥ 50 % trong 7 ngày, ≥ 7/10 HV chọn cách học của S31, ≥ 85 % lần mở S31 trên điện thoại hiển thị 3D) (§2, §7) (source: assumption — orchestrator, V26-55 — số liệu giúp chủ dự án quyết định có mở rộng thí điểm)
- Q: Tác động lên module khác? → A: 019 (công trình #8 mở S31, nhãn trạng thái, quay lại từ S31, NFR-3), 017 (AC-17.5 thêm S31), 020 (mở S31 là rời thành phố — không đổi spec), 011 (nhân vật cố định của nhà hàng không thành món / lựa chọn — không đổi spec), 001 (xóa HV gồm cả tiến độ câu chuyện — không đổi spec); ghi ở §10, sửa ở lần đổi spec của từng module (source: assumption — orchestrator, V26-55 — 019 / 017 / 020 đang được xây hoặc đã duyệt; như cách V26-53 / V26-54 ghi tác động)

### Session 2026-11-18 (V26-57)

Yêu cầu của chủ dự án (canh, 2026-11-18, qua orchestrator, nguyên văn): «hiện tại các mô hình 3D chỉ là các tòa nhà , giờ
tôi muốn thiết kế lại cho giống một nhà hàng . và sân bay thì sẽ là đem ra ngoại ô có đường băng và nhà ga cho hành khách
, còn nhà ga tàu lửa cũng vậy , đem ra ngài ô và làm cho giống một nhà gà có đường ray này kia ,». Quyết định V26-57 trong
`docs/steering/decisions.md`; spec về `draft` rồi `clarified`, chờ duyệt lại.

Câu trả lời của chủ dự án (canh, 2026-11-18, hỏi trong chat qua orchestrator — đã trả lời, không hỏi lại):

- Q: Sân bay và ga tàu là một hay hai nơi, một hay hai chủ đề? → A: Hai nơi riêng ở ngoại ô, cùng một chủ đề: cả hai mở chủ đề "Ga tàu & sân bay" hiện có (S29 của nó, cùng 3 tình huống); không viết kịch bản mới (AC-2.1 – AC-2.4, REQ-23) (source: stakeholder — câu trả lời 1)
- Q: Thiết kế lại những tòa nhà nào? → A: Cả 8 nơi chốn trên bản đồ S26 để mỗi nơi trông như nơi thật: nhà hàng (bàn ngoài hiên, mái hiên, bảng thực đơn), khách sạn (nhiều tầng, cửa xoay / mái che), siêu thị & chợ, trà sữa / cà phê, bệnh viện & nhà thuốc có chữ thập đỏ, ngân hàng & bưu điện, cùng sân bay và ga tàu ở ngoại ô (REQ-22, REQ-23, §7 bảng "Diện mạo công trình chủ đề") (source: stakeholder — câu trả lời 2)
- Q: Ngoại ô nằm trong bản đồ hiện có hay mở rộng bản đồ? → A: Mở rộng bản đồ: một con đường xuyên qua dải rừng ra ngoại ô, nhân vật của HV đi bộ tới đó như mọi nơi khác (chủ dự án được báo khoảng 10 – 15 giây đi bộ) (AC-23.1, AC-23.4, AC-23.6, AC-23.7) (source: stakeholder — câu trả lời 3)
- Q: "Chỉ đường" có thêm dòng không? → A: Thêm 2 dòng "Sân bay" và "Ga tàu"; menu từ 7 thành 9 dòng (AC-2.6, REQ-24) (source: stakeholder — câu trả lời 4)

Giả định của orchestrator (chủ dự án có thể sửa khi duyệt lại):

- Q: Ngoại ô ở đâu, nối với thị trấn thế nào? → A: Bên ngoài dải bìa rừng hiện nay, tới bằng một con đường xuyên rừng từ lưới phố của thị trấn; sau đó bìa rừng bao quanh toàn bộ bản đồ đã mở rộng (AC-23.1, §7 "Ngoại ô") (source: assumption — orchestrator, V26-57)
- Q: Sân bay gồm gì? → A: Đường băng (vạch, đèn) có ít nhất một máy bay đỗ (trang trí, có thể lăn bánh chậm, đứng yên khi giảm chuyển động), sân đỗ, đài kiểm soát, nhà ga hành khách mà cửa là cửa của công trình (AC-23.2, AC-23.8) (source: assumption — orchestrator, V26-57)
- Q: Ga tàu gồm gì? → A: Nhà ga có sân ga, mái che, ít nhất 2 đường ray có tà vẹt, một đoàn tàu đỗ (trang trí), đèn tín hiệu / chỗ chắn tàu (AC-23.3) (source: assumption — orchestrator, V26-57)
- Q: Dựng hình thế nào? → A: Bằng chương trình như phần còn lại của S26, không tệp mô hình ngoài, sắc nét, có thẻ 2D thay thế (AC-22.6, NFR-15) (source: assumption — orchestrator, V26-57)
- Q: 7 tòa nhà trong thị trấn có đổi chỗ không? → A: Không: Phố giao tiếp giữ 7 chủ đề (Nhà hàng … Ngân hàng & bưu điện), thiết kế lại tại chỗ, cùng cửa, thứ tự, tên lơ lửng và nhãn "{x}/3" hoặc nhãn câu chuyện của Nhà hàng; chủ đề 8 không còn tòa nhà trên phố mà thành hai nơi ở ngoại ô, mỗi nơi có tên lơ lửng riêng "Sân bay", "Ga tàu" (AC-2.1, AC-2.2, AC-22.2) (source: assumption — orchestrator, V26-57)
- Q: Vào và ra? → A: Chạm một trong hai nơi → đi tới cửa → S29 của "Ga tàu & sân bay"; danh sách tương đương / thẻ 2D có cả hai mục; "Quay lại" từ S29 về cửa nơi đã vào (AC-2.3 – AC-2.5) (source: assumption — orchestrator, V26-57)
- Q: Đi bộ ra ngoại ô? → A: Mặt đi được và tìm đường mở rộng ra ngoại ô theo quy tắc của 019 (không xuyên tòa nhà); qua đường ray chỉ ở chỗ chắn tàu, đường băng không đi được; cửa xa nhất ≤ 15 giây từ quảng trường ở tốc độ bình thường; giới hạn kéo / phóng to mở rộng (0 % = toàn bộ bản đồ đã mở rộng) (AC-23.4 – AC-23.7) (source: assumption — orchestrator, V26-57)
- Q: Menu 9 dòng có vừa không? → A: Hai dòng #8 "Sân bay", #9 "Ga tàu" có biểu tượng 3D vẽ từ bản đồ như các dòng khác; cả 9 dòng theo quy tắc menu của 019 (không thanh cuộn nhìn thấy, chỉ cuộn bằng vuốt / bánh xe / phím khi cửa sổ thấp); nêu ngưỡng vừa khít theo cỡ cửa sổ một cách thực tế (AC-2.6, REQ-24) (source: assumption — orchestrator, V26-57)
- Q: Cái gì không đổi? → A: Nội dung, riêng tư, không xu trong 022, thí điểm nhà hàng S31, nhiệm vụ 023 ("Đi tới" Phố giao tiếp vẫn tới đầu phố); thành phố trực tuyến 020: HV khác cũng đi trên bản đồ mở rộng (chỉ là tác động) (§8, §10) (source: assumption — orchestrator, V26-57)
- Q: Hiệu năng? → A: Nêu ngân sách cho phần hình khối thêm: thời gian mở S26 p95, khung hình trên điện thoại Android tham chiếu của 017, dung lượng thêm sau nén, 0 tệp mô hình ngoài (NFR-15, NFR-16) (source: assumption — orchestrator, V26-57)
- Q: Tác động lên module khác? → A: 019 (giới hạn bản đồ, bìa rừng, mặt đi được, giới hạn góc nhìn, menu 7 → 9 dòng, bảng công trình, thời gian đi), 020 (hiện diện trên bản đồ lớn hơn, tìm đường phía hệ thống dùng chung), 021 (số dòng menu), 023 (không đổi — xác nhận), 017 (không); ghi ở §10, không sửa các spec đó (source: assumption — orchestrator, V26-57)

Giả định thêm của product-analyst (chủ dự án có thể sửa khi duyệt lại):

- Q: Số hiệu công trình? → A: #8 – #14 = chủ đề 1 – 7 trên Phố giao tiếp, #15 "Sân bay", #16 "Ga tàu" (thay #15 "Ga tàu & sân bay"); thứ tự này dùng cho nâng tên lơ lửng, danh sách tương đương và thẻ 2D; "Sân bay" trước "Ga tàu" theo thứ tự chủ dự án nêu (AC-2.2, AC-2.4, §7) (source: assumption — product-analyst, V26-57 — giữ số của công trình cũ, chỉ thêm một số ở cuối)
- Q: "Sân bay" / "Ga tàu" có hiện "{x}/3" không? → A: Có, cả hai hiện cùng nhãn "{x}/3" của chủ đề 8; mô tả ngắn của cả hai: "Chủ đề Ga tàu & sân bay: mua vé tàu, làm thủ tục bay và hỏi khi bị trễ." (AC-2.2, AC-2.4) (source: assumption — product-analyst, V26-57 — nhãn cho HV biết đây là nơi học như các tòa nhà khác; tiến độ riêng theo nơi sẽ mâu thuẫn với một chủ đề chung)
- Q: "Quay lại" khi không biết đã vào từ đâu? → A: Cửa nơi HV đã chạm / chọn, kể cả sau khi qua S30; S29 mở bằng đường dẫn trực tiếp → cửa "Sân bay" (công trình đầu tiên của chủ đề) (AC-2.5) (source: assumption — product-analyst, V26-57 — cần một quy tắc kiểm thử được; chọn công trình đứng trước theo thứ tự)
- Q: Ranh giới thị trấn – ngoại ô? → A: Đoạn bìa rừng cũ ở phía ngoại ô giữ lại thành "dải rừng ngăn" (≥ 4 mét, vật cản), chỉ "Đường ra ngoại ô" cắt qua; đường đi tới sân trước nhà ga tàu và nhà ga hành khách; gợi ý: ngoại ô phía nam, nối tiếp đầu xa của Phố giao tiếp (§7 "Ngoại ô") (source: assumption — product-analyst, V26-57 — "đem ra ngoại ô" nghĩa là cảm giác rời thị trấn; một con đường duy nhất làm lộ trình dễ đoán và dễ đo 10 – 15 giây)
- Q: Đi được và chạm được ở ngoại ô? → A: Đi được: con đường, vỉa hè, bãi cỏ ngoại ô, hai sân trước nhà ga, mặt đường ở chỗ chắn tàu. Vật cản: dải rừng, đường băng, đường lăn, sân đỗ, đường ray (trừ chỗ chắn), sân ga, tòa nhà, máy bay, tàu, đèn tín hiệu, hàng rào. Chạm nhà ga hành khách / đài kiểm soát / máy bay = chạm "Sân bay"; chạm nhà ga tàu / sân ga / đoàn tàu = chạm "Ga tàu"; chạm đường băng, đường lăn, sân đỗ, đường ray, rừng = đi tới điểm đi được gần nhất (AC-22.4, AC-23.4, AC-23.5) (source: assumption — product-analyst, V26-57 — người ta không đi bộ trên đường băng hay đường ray; chạm vật dễ nhận ra như máy bay nên đưa vào chủ đề)
- Q: Thời gian đi tới ngoại ô? → A: Mỗi cửa 10 – 15 giây từ quảng trường ở tốc độ đi hiện có (không tăng tốc); AC-2.8 "≤ 8 giây" chỉ còn tính Phố giao tiếp; 019 AC-12.7 tính tốc độ theo công trình trong thị trấn (AC-2.8, AC-23.6) (source: assumption — product-analyst, V26-57 — khớp con số chủ dự án đã được báo; cận dưới 10 giây để ngoại ô thật sự ở xa)
- Q: Hai nơi cách nhau bao xa? → A: Điểm trước cửa cách nhau ≥ 12 mét bản đồ, hai khu không chồng lên nhau (AC-23.3) (source: assumption — product-analyst, V26-57 — "hai nơi riêng" thành tiêu chí đo được)
- Q: Đặc điểm của từng công trình? → A: Bảng "Diện mạo công trình chủ đề" (§7) là tiêu chí nghiệm thu: 4 – 6 đặc điểm tối thiểu cho mỗi công trình, có số đo cho sân bay (đường băng ≥ 24 mét, máy bay ≥ 6 mét, ≥ 8 đèn mép mỗi bên) và ga tàu (≥ 2 đường ray dài ≥ 20 mét, sân ga ≥ 10 mét, đầu máy + ≥ 2 toa); mỗi công trình khác các công trình khác và nhà trang trí theo định nghĩa "kiểu nhà" của 019 (AC-22.1, AC-22.3, AC-23.2, AC-23.3) (source: assumption — product-analyst, V26-57 — "giống nơi thật" phải kiểm thử được bằng ảnh chụp)
- Q: Chữ thập của bệnh viện và nhà thuốc? → A: Bệnh viện chữ thập đỏ (như chủ dự án nêu), cửa hiệu thuốc ở tầng trệt chữ thập xanh lá với chữ 药店 như nhà thuốc ở Trung Quốc; thay "chữ thập xanh" cũ của bảng chủ đề (§7) (source: assumption — product-analyst, V26-57 — đúng thực tế Trung Quốc, giúp phân biệt hai nơi trong cùng chủ đề)
- Q: "Đi lại & hỏi đường" trông thế nào? → A: Trạm chờ có mái che, taxi đỗ có hộp đèn "TAXI", lối xuống tàu điện ngầm có biển 地铁 (cửa của công trình là đầu bậc thang), cột biển chỉ đường ≥ 3 mũi tên (§7) (source: assumption — product-analyst, V26-57 — chủ đề này là "đi lại", không phải một tòa nhà; giữ gợi ý cũ "trạm có mái che, taxi đỗ, biển tàu điện ngầm")
- Q: Chạm một phần của công trình (bàn ngoài hiên, sạp chợ, taxi…)? → A: Như chạm công trình đó; mọi phần đều là vật cản khi đi (AC-22.4) (source: assumption — product-analyst, V26-57 — các phần mới làm công trình to ra; chạm vào chúng mà không có gì xảy ra sẽ khó hiểu)
- Q: Vật trang trí chuyển động? → A: Đèn lồng, cờ, cửa xoay, mái che sọc, cốc trà sữa trên mái và máy bay lăn bánh (chỉ trên đường lăn / sân đỗ) có thể chuyển động nhẹ; đoàn tàu đứng yên, thanh chắn luôn mở, không đèn nhấp nháy (an toàn cho người nhạy cảm ánh sáng); mọi thứ đứng yên khi giảm chuyển động hay khung hình thấp (AC-22.5, AC-23.8) (source: assumption — product-analyst, V26-57 — đoàn tàu chạy qua chỗ chắn sẽ cắt mặt đi được và chặn nhân vật)
- Q: Bản 2D? → A: 9 thẻ công trình chủ đề với hình 2D mới cho thấy ≥ 2 đặc điểm tối thiểu; không có ngoại ô để đi (AC-2.4, AC-22.6) (source: assumption — product-analyst, V26-57 — như 019 AC-11.3)
- Q: Menu 9 dòng vừa thế nào? → A: Không cuộn ở mọi cửa sổ 360 – 1920 × 640 – 1080 px (9 × 44 px cùng lề ≈ 412 px ≤ 448 px = 70 % của 640 px, giữ các ngưỡng của 019 NFR-10); dưới 640 px (cầm ngang) cuộn bên trong menu không thanh cuộn, ≥ 5 dòng nhìn thấy ở cửa sổ cao 360 px; hai dòng mới là điểm đến loại công trình như "Cửa hàng" — làm nổi bật khi đi, quay về phía cửa, không mở S29 (AC-2.6, REQ-24, NFR-9) (source: assumption — product-analyst, V26-57 — phép tính cho thấy 9 dòng vẫn vừa ở cửa sổ thấp nhất của 019; giữ quy tắc "không mở gì" của "Chỉ đường")
- Q: Ngân sách hiệu năng? → A: ≤ 400 KB tải thêm sau nén so với S26 trước V26-57, 0 tệp mô hình ngoài, 019 NFR-1 (p95 ≤ 2 giây phần không 3D, ≤ 3 giây bản đồ 3D) và 019 NFR-2 (trung vị ≥ 30, phần trăm thứ 5 ≥ 24 khung hình/giây) giữ nguyên trên bản đồ mở rộng kể cả mức 0 % và iPhone iOS 17, bắt đầu đi ≤ 150 ms tới cửa ngoại ô xa nhất, biểu tượng 9 dòng ≤ 2 giây; ở mức 50 % mỗi công trình có ≥ 2 đặc điểm nhìn thấy (≥ 12 px), ở mức 0 % đường băng và đường ray ≥ 40 px (NFR-15 – NFR-17) (source: assumption — product-analyst, V26-57 — hình khối thêm nhỏ hơn phòng ăn S31 (≤ 800 KB); con số nhìn thấy được để QA đo bằng ảnh chụp)
- Q: Chỉ số? → A: Thêm "Nhận ra nơi chốn" (≥ 8/10 HV nhận đúng mỗi nơi từ ảnh không có tên), "Tìm được ngoại ô" (≥ 8/10 HV tới cả hai cửa ≤ 90 giây không cần giúp), "Ngoại ô được dùng" (≥ 50 % lần mở S29 chủ đề 8 bắt đầu bằng chạm "Sân bay" / "Ga tàu"); ghi nhật ký nguồn mở S29 của chủ đề 8 (§2, NFR-10) (source: assumption — product-analyst, V26-57 — đo được việc thiết kế lại có đạt mục đích của chủ dự án)
- Q: 023 có đổi không? → A: Không đổi hành vi: "Đi tới" Phố giao tiếp vẫn tới đầu phố, thẻ 2D "Khách sạn", tình huống chủ đề 8 vẫn tính; chỉ câu chữ "ở Phố giao tiếp" của nhiệm vụ #7, #11 nên nhắc Sân bay / Ga tàu ở lần đổi spec 023 sau (§8, §10) (source: assumption — product-analyst, V26-57 — đã kiểm 023 §7 bảng "Kho nhiệm vụ" và AC-13.5)
- Q: Ngoài phạm vi? → A: Tách chủ đề 8, kịch bản riêng cho sân bay / ga tàu, nội thất 3D của nhà ga, máy bay cất hạ cánh / tàu chạy, âm thanh, lên máy bay / tàu, phương tiện HV lái được, ngày / đêm, GV đổi diện mạo (§9) (source: assumption — product-analyst, V26-57 — giữ phạm vi ở "nhìn như thật và đi tới được" như chủ dự án yêu cầu)

### Session 2026-11-26 (V26-58)

Yêu cầu của chủ dự án (canh, 2026-11-26, qua orchestrator, nguyên văn): «hiện tại tôi thấy là nó đang chia ra nhiều tình
huống riêng lẻ giống như từng part , có cách nào gôm chung 1 câu chuyện, một cuộc hội thoại liên tục những sẽ xoay hoanh
nhiều tính huống được không», rồi nói rõ: «ý tôi là vẫn giữ riêng từng chủ đề như nhà hàng , bệnh viện ... nhưng mà từng
chủ đề ví dụ như là ngân hàng đang chi ra 3 phần với 3 tình huống khác nhau và user sẽ chọn 1 tình huống option trước khi
vào ngân hàng , tôi bấm 1 phát là vào ngân hàng luôn và là một câu truyện thống nhất và sẽ tạo ra nhiều tính huống trong
đó , ví dụ vừa lại nhân viên hỏi bạn đến làm gì , user trả lời đi làm thẻ thì sẽ theo kịch bản làm thẻ , user trả lời gửi
tiền thì theo kịch bản gửi tiền». Quyết định V26-58 trong `docs/steering/decisions.md`; spec về `draft` rồi `clarified`,
chờ duyệt lại.

Đã thống nhất với chủ dự án (canh, 2026-11-26, trong chat qua orchestrator; chủ dự án trả lời bản tóm tắt dưới đây «ok
làm theo ý bạn» — không hỏi lại):

- Q: Chủ đề còn tách riêng không, vào chủ đề thế nào? → A: Các chủ đề vẫn là các công trình riêng. Với chủ đề 2 – 8 (Khách sạn … Ga tàu & sân bay), chạm công trình (hay "Sân bay" / "Ga tàu") là mở thẳng cuộc hội thoại — không còn màn hình chọn tình huống S29 (AC-2.3, AC-2.4, REQ-3) (source: stakeholder — điểm 1)
- Q: Một cuộc hội thoại liên tục rẽ nhánh thế nào? → A: Nhân vật kia mở lời bằng câu chào thông thường và hỏi HV cần gì (ví dụ ngân hàng: 您好，请问您要办什么业务？); ở lượt rẽ nhánh 3 câu trả lời đều đúng, mỗi câu là một việc (ngân hàng: làm thẻ / gửi tiền / gửi bưu kiện) và câu được chọn quyết định nhánh hội thoại đi theo; trong một nhánh các lượt giữ như hiện nay (1 đúng + 2 sai, gợi ý, ≤ 2 lỗi mỗi lượt, không bao giờ "thua") (REQ-25, REQ-26, REQ-6) (source: stakeholder — điểm 2)
- Q: Nội dung lấy từ đâu? → A: 3 tình huống hiện có của mỗi chủ đề thành 3 nhánh của nó (không viết lại toàn bộ): thêm phần mở đầu chung, câu chuyển và chỉnh câu cho liền mạch (AC-11.1, AC-11.2, AC-11.9, §7) (source: stakeholder — điểm 3)
- Q: Hết một nhánh thì sao? → A: Nhân vật hỏi 还有别的事吗？ (Còn việc gì nữa không?): HV chọn một nhánh khác trong cùng lần ghé, hoặc chào ra về → rồi "Tổng kết" (AC-25.3, AC-25.4, AC-26.2) (source: stakeholder — điểm 4)
- Q: Hiển thị? → A: Vẫn là cảnh 2D S30, chỉ bỏ màn hình chọn tình huống; làm cho cả 7 chủ đề (REQ-3, REQ-4) (source: stakeholder — điểm 5)
- Q: Nhãn "{x}/3" trên bản đồ nghĩa là gì? → A: Số nhánh đã hoàn thành (ví dụ Ngân hàng "2/3" = làm thẻ + đổi tiền xong, gửi bưu kiện chưa) (AC-2.2, REQ-10) (source: stakeholder — điểm 6)
- Q: Nhà hàng có đổi không? → A: Không: Nhà hàng giữ câu chuyện 3D 5 chặng (S31), không rẽ nhánh (REQ-14 – REQ-21 không đổi) (source: stakeholder — điểm 7)
- Q: Sân bay sau V26-57? → A: (yêu cầu tiếp của chủ dự án ngày 2026-11-18 về V26-57) sân bay có 3 máy bay chở khách đỗ trên sân đỗ, đứng yên — không lăn bánh; đã được xây như vậy (AC-23.2, AC-23.8, AC-22.5, §7 bảng "Diện mạo công trình chủ đề" #15, NFR-16) (source: stakeholder — điểm 8, 2026-11-18)

Giả định của product-analyst (chủ dự án có thể sửa khi duyệt lại):

- Q: S29 ra sao, có mã màn hình mới không? → A: Không có màn hình mới. S29 thôi hiển thị: mọi lần mở S29 của chủ đề 2 – 8 (đường dẫn cũ, dấu trang, đường dẫn trực tiếp, cả sau khi đăng nhập) mở S30 của chủ đề với một lần ghé mới; S29 của Nhà hàng vẫn mở S31 (AC-14.2); mã S29 giữ lại cho việc chuyển tiếp, không dùng lại; S30 là màn hình của cuộc hội thoại; thông tin đầu của S29 (tên chủ đề, tên tiếng Trung, mô tả ngắn, "Đã hoàn thành {x}/3 tình huống") chuyển lên đầu dòng hội thoại của S30 (AC-1.1, AC-1.3, AC-3.1, AC-3.2) (source: assumption — product-analyst, V26-58 — như cách V26-55 chuyển đường dẫn cũ của Nhà hàng sang S31 thay vì A05; giữ thông tin tiến độ của chủ đề mà HV đã quen thấy)
- Q: Đường dẫn cũ tới S30 của một tình huống mở ở đâu? → A: Cuộc hội thoại của chủ đề từ câu chào (phần mở đầu), không vào thẳng nhánh đó (AC-3.4) (source: assumption — product-analyst, V26-58 — giữ đúng ý chủ dự án "một câu chuyện thống nhất"; chỉ có dấu trang cũ dẫn tới đó, không lối vào nào của sản phẩm cần vào thẳng nhánh)
- Q: Phương án ở lượt chọn việc trình bày thế nào? → A: Đúng 3 phương án, thứ tự xáo mỗi lần ghé, mỗi phương án là nút có **tên việc** = tên tình huống (ví dụ "Làm thẻ ngân hàng") + chữ Hán + pinyin / nghĩa theo công tắc; lời nhắc cố định "Chọn việc bạn muốn làm."; không có dấu "Đúng" / "Chưa đúng", gợi ý hay lỗi (AC-26.1, AC-26.3) (source: assumption — product-analyst, V26-58 — mọi câu đều đúng nên đây là lựa chọn chứ không phải câu hỏi kiểm tra; tên việc giúp HV HSK 1 – 2 chọn đúng việc mình muốn ngay cả khi "Nghĩa" tắt)
- Q: Nhánh đã hoàn thành ở lần trước có chọn lại được không? → A: Được (học lại), phương án có dấu "Đã hoàn thành · Lần tốt nhất: {b} lỗi", không khóa nhánh nào, mọi thứ tự (AC-3.3, AC-3.5) (source: assumption — product-analyst, V26-58 — giữ quyền "Học lại" của S29 cũ; dấu thay cho trạng thái trên thẻ tình huống)
- Q: Lượt hỏi thêm có những phương án nào? → A: Câu chọn việc nối tiếp của các nhánh chưa xong trong lần ghé (thứ tự xáo), rồi câu chào ra về với tên việc "Ra về" luôn ở cuối; sau nhánh thứ 3 chỉ còn "Ra về"; mỗi nhánh nhiều nhất một lần trong một lần ghé; lời nhắc "Làm thêm việc khác hoặc chào ra về."; mọi phương án đều được chấp nhận, không tính lỗi (AC-26.2, AC-26.3, AC-3.3) (source: assumption — product-analyst, V26-58 — nhiều nhất 3 phương án như mọi lượt nên phím 1 – 3 và ngưỡng hiển thị ở 360 px vẫn dùng được; học lại cùng nhánh trong một lần ghé làm cuộc hội thoại mất tự nhiên)
- Q: Ai hỏi "còn việc gì nữa không", khi nào nhân vật kia đổi người? → A: Nhân vật của nhánh vừa xong hỏi câu hỏi thêm; khi việc được chọn thuộc một nhân vật khác (ngân hàng → bưu điện, quầy hướng dẫn bệnh viện → bác sĩ / dược sĩ, người qua đường → tài xế / nhân viên ga, nhân viên siêu thị → người bán ở chợ / thu ngân), người vừa hỏi nói 0 – 2 câu chuyển rồi nhân vật bên phải của cảnh đổi sang người mới cùng nhãn mới; mỗi chủ đề có một **nhân vật mở đầu** (bảng "Mở đầu cuộc hội thoại"), chủ đề 8 thêm vai "Nhân viên hướng dẫn 工作人员" ở quầy hướng dẫn (AC-4.2, AC-11.9, AC-25.2, AC-25.3, §7) (source: assumption — product-analyst, V26-58 — 4 trong 7 chủ đề có các tình huống với nhân vật khác nhau; câu chuyển giữ cuộc hội thoại liền mạch như người thật chỉ đường sang quầy bên cạnh)
- Q: Tiến độ ghi thế nào, tiến độ cũ có giữ không? → A: Mỗi nhánh là một tình huống: ghi "Đã hoàn thành" + số lỗi của nhánh ngay khi câu cuối của nhánh hiển thị, "Lần tốt nhất" theo tình huống như trước; mọi tiến độ ghi trước V26-58 (theo tình huống) giữ nguyên, không chuyển đổi; "{x}/3" = số tình huống đã hoàn thành (AC-10.1, AC-10.4, §7 "Tiến độ tình huống", NFR-3) (source: assumption — product-analyst, V26-58 — nhánh k của chủ đề t chính là tình huống t.k nên tiến độ cũ và nhãn trên bản đồ không đổi nghĩa; không mất công học của HV)
- Q: Rời giữa chừng thì sao? → A: Rời trong một nhánh chưa xong: nhánh đó không được ghi gì (kể cả lỗi), các nhánh đã xong trước đó trong lần ghé được giữ; hộp "Rời cuộc hội thoại?" ("Phần đang học của tình huống này sẽ không được lưu. Các tình huống đã xong vẫn được giữ.", "Ở lại" / "Rời đi") chỉ khi đã trả lời đúng ≥ 1 lượt của nhánh đang dở; ở phần mở đầu, lượt chọn việc, lượt hỏi thêm, phần kết hay khi chưa trả lời đúng lượt nào → về S26 ngay, không hỏi; không lưu lần ghé dở — vào lại luôn bắt đầu từ câu chào (AC-3.6, AC-10.2, AC-10.3, AC-25.5) (source: assumption — product-analyst, V26-58 — như hộp "Rời câu chuyện?" của S31: chỉ hỏi khi có gì để mất; mỗi nhánh ngắn (2 – 6 lượt) nên không cần lưu chỗ dở)
- Q: "Tổng kết" gồm gì? → A: Một "Tổng kết" sau khi HV chào ra về, cho cả lần ghé: "Bạn đã hoàn thành {n} tình huống ở {tên chủ đề}!", "Số lỗi lần này: {k}" (tổng), mỗi nhánh đã xong một dòng "{tên tình huống}: {k} lỗi · Lần tốt nhất: {b} lỗi"; "Câu mẫu" chia theo nhánh (cặp câu hỏi – câu chọn việc, rồi các cặp của nhánh); "Từ mới" theo nhánh + "Mở đầu" khi phần mở đầu có từ mới; nút "Học lại" (lần ghé mới) và "Về bản đồ"; bỏ "Tình huống tiếp theo" và "Về chủ đề" (REQ-9) (source: assumption — product-analyst, V26-58 — giữ giá trị ôn tập của REQ-9 cho mọi việc đã làm; "Về chủ đề" không còn chỗ để về; giống "Tổng kết" chia theo chặng của S31)
- Q: Rời sau khi đã xong nhánh nhưng chưa chào ra về? → A: Các nhánh đã xong được giữ, không hỏi; "Tổng kết" của lần ghé đó không xem được (giới hạn đã biết, như S31) (§8) (source: assumption — product-analyst, V26-58 — tiến độ đã ghi theo nhánh; "Tổng kết" chỉ là phần ôn)
- Q: Thanh trên và "Lượt {i}/{n}"? → A: Ngoài nhánh: "{tên chủ đề}" và không có "Lượt"; trong nhánh: "{tên tình huống} · {tên chủ đề}" và "Lượt {i}/{n}" của nhánh (không tính lượt chọn việc / hỏi thêm); dòng "Đã xong tình huống {tên tình huống} · {k} lỗi" sau mỗi nhánh (AC-4.1, AC-25.3) (source: assumption — product-analyst, V26-58 — giữ câu chữ cũ của thanh trên trong nhánh; HV biết mình đang ở việc nào và đã xong việc nào)
- Q: Quy tắc nội dung? → A: Mỗi nhánh: bối cảnh 1 – 2 câu, câu chọn việc + câu chọn việc nối tiếp (có thể trùng, thường thêm 还), kịch bản nhánh 5 – 12 câu với 2 – 6 lượt (trước: 6 – 12 câu, 3 – 6 lượt — lượt "nói việc mình cần" do câu chọn việc đảm nhận), 5 – 10 từ mới, cấp HSK của tình huống áp dụng cho cả câu chọn việc và câu chuyển; phần chung (mở đầu 1 – 3 câu kết thúc bằng câu hỏi, câu hỏi thêm, câu chào ra về, 1 – 2 câu kết) chỉ dùng từ HSK 1 – m (m = cấp thấp nhất của chủ đề) hoặc 0 – 3 từ mới của phần mở đầu; 2.2 và 6.1 nói trực tiếp ở quầy thay vì gọi điện; bối cảnh nhánh nói rõ thời điểm để mọi thứ tự nhánh hợp lý; kiểm tra tự động + giáo viên tiếng Trung đọc soát (cả 6 thứ tự nhánh) + chủ dự án duyệt (AC-11.2 – AC-11.4, AC-11.9, AC-11.10, NFR-4, §7) (source: assumption — product-analyst, V26-58 — giữ 21 kịch bản đã viết; HV vào chủ đề nào cũng hiểu được câu chào dù chọn việc dễ nhất)
- Q: Ví dụ "gửi tiền" của chủ dự án? → A: Ứng với nhánh "Đổi tiền" (7.1) đã có; không viết thêm kịch bản gửi tiền; 3 nhánh của Ngân hàng & bưu điện là đổi tiền / làm thẻ / gửi bưu kiện; một việc mới là lần đổi spec sau (§7, §9) (source: assumption — product-analyst, V26-58 — điểm 3 đã thống nhất "3 tình huống hiện có thành 3 nhánh, không viết lại")
- Q: Câu đề xuất cho phần mở đầu? → A: Bảng "Mở đầu cuộc hội thoại" (§7) có nhân vật mở đầu, vai của HV, bối cảnh chung, câu mở đầu, câu chọn việc của 3 nhánh và câu chuyển đề xuất cho 7 chủ đề (Ngân hàng dùng nguyên câu ví dụ của chủ dự án), cùng câu chung 还有别的事吗？ / 没有了，谢谢。再见！ / 不客气，再见！; câu chữ cuối cùng qua đọc soát và duyệt (§7) (source: assumption — product-analyst, V26-58 — cho người viết và người duyệt một điểm xuất phát cụ thể như bảng "Đoạn nối" của V26-55)
- Q: Giọng đọc, trợ năng, giảm chuyển động? → A: REQ-8 áp dụng cho mọi câu của cuộc hội thoại (mở đầu, câu chuyển, câu hỏi thêm, câu chọn việc đã chọn, câu kết); phím 1 – 3 dùng cho cả lượt chọn việc / hỏi thêm; tên đọc được của phương án có tên việc và "Đã hoàn thành"; trình đọc màn hình đọc câu của nhân vật mới kèm tên vai và dòng "Đã xong tình huống …"; đổi nhân vật không có hoạt ảnh khi giảm chuyển động (AC-13.1 – AC-13.3, AC-13.6, AC-26.5) (source: assumption — product-analyst, V26-58 — giữ mức trợ năng của S30 cho các phần mới)
- Q: Hiệu năng? → A: S30 tải cả cuộc hội thoại (3 nhánh) một lần, vẫn ≤ 600 KB và câu đầu tiên p95 ≤ 2 giây; câu HV chọn hiện ≤ 100 ms; không có màn hình / chỉ báo đang tải giữa các phần, kể cả khi mất kết nối (NFR-1, NFR-3, NFR-18) (source: assumption — product-analyst, V26-58 — cuộc hội thoại liền mạch không được đứt giữa chừng vì tải nhánh)
- Q: Chỉ số? → A: Thêm "Nhiều việc trong một lần ghé" (trung bình ≥ 1,5 nhánh mỗi lần ghé tới "Tổng kết") và "Hiểu lượt chọn việc" (≥ 8/10 HV chọn đúng việc được giao và chào ra về không cần giúp); "Học trọn tình huống" tính theo nhánh; ghi nhật ký lần ghé, lần chọn nhánh, lần chào ra về và nguồn mở (§2, NFR-10) (source: assumption — product-analyst, V26-58 — đo được mục đích "nhiều tình huống trong một câu chuyện" của chủ dự án)
- Q: Tác động lên module khác? → A: 023 — mỗi nhánh xong là một lần hoàn thành tình huống cho nhiệm vụ #7, #11 (tên "tình huống" giữ được), thông báo trên S30 vẫn đúng; 019 — "mở S29" → "mở S30", quay lại từ S30, NFR-3; 017 — AC-17.5 bỏ S29; 020, 021 — không đổi; ghi ở §10, không sửa các spec đó (source: assumption — product-analyst, V26-58 — đã kiểm 023 §7 bảng "Kho nhiệm vụ" (#7, #11 đếm theo 022 AC-10.1) và AC-12.1; 019 / 017 / 020 / 021 không có chữ S29 trong spec hiện hành)
- Q: Cái gì không đổi? → A: Riêng tư và cô lập (REQ-12), không xu trong 022 (AC-12.5), nội dung cố định giống nhau cho mọi workspace, GV không thấy gì (AC-1.4, AC-11.7), Nhà hàng S31, diện mạo và ngoại ô của V26-57 (trừ máy bay), "Chỉ đường", công tắc theo thiết bị (§9) (source: assumption — product-analyst, V26-58)
