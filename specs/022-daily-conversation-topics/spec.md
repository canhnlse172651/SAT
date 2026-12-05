---
id: 022
slug: daily-conversation-topics
title: Giao tiếp hằng ngày theo chủ đề
status: implementing
branch: feat/022-daily-conversation-topics
created: 2026-11-11
updated: 2026-12-05
approved_by: canh
approved_at: 2026-12-05
reopened_reason: V26-99 performance: adaptive quality instead of still, no blur over the live canvas, 3D error after failed recovery, perf NFRs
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

> **Cập nhật 2026-12-05 (V26-99 — hiệu năng khu Giải trí; theo chủ dự án):** chủ dự án yêu cầu, nguyên văn: «tất cả các
> hoạt động user tương tác trong map phải thật tối ưu và mượt => không xảy ra giựt lag và lỗi giữa chừng, bao gồm trên web
> và thiết bị di động; đặc biệt tôi muốn học viên truy cập bằng điện thoại phải thật mượt mà và không bị hạn chế bất kỳ
> tính năng nào của hệ thống trong phần trò chơi» (kế hoạch `docs/perf/2026-12-04-giai-tri-performance-plan.md`, «Ok bắt
> đầu làm đi»). Với 022: S31 **không còn chế độ dừng chuyển động khi khung hình thấp** (AC-21.5 bỏ) — máy chậm chỉ hạ chất
> lượng hình (độ phân giải vẽ, độ nét bóng, tần số vẽ chuyển động chờ), nhân vật luôn đi bộ, chuyển động chờ luôn chạy
> (AC-21.7); chỉ tùy chọn giảm chuyển động của thiết bị mới dừng chuyển động (AC-21.4). S31 giữ khung chờ cho tới khi nơi
> chốn 3D đã vẽ xong rồi mới hiện vùng cảnh và bảng dưới (AC-14.8). Màn hình "Không tải được hình 3D" chỉ hiện khi khôi phục
> thất bại: hình 3D bị mất được chờ tối đa 3 giây và câu chuyện tiếp tục nguyên trạng khi hình trở lại (AC-21.8); phần 3D
> tải lỗi được thử lại sau 0,5 giây và 1,5 giây, phần 3D cũ sau một bản phát hành làm trang tự tải lại một lần (AC-21.9);
> mỗi lần màn hình lỗi hiện được ghi kèm lý do, không có dữ liệu cá nhân (AC-21.6, NFR-10). Trên S26 các chi tiết trang trí
> của công trình chủ đề chỉ đứng yên khi giảm chuyển động (AC-22.5). Ngân sách hiệu năng mới đo bằng
> `node .sdd/scripts/sdd.mjs run perf` (NFR-11, NFR-12, NFR-15, NFR-16, mới NFR-20, NFR-21); các chỉ số chưa đạt được ghi
> là khoảng cách đã biết ở §12 Session 2026-12-05 (V26-99).

> **Cập nhật 2026-12-04 (V26-96 — bỏ bản 2D; V26-97 — trả lời các câu hỏi QA của 2026-12-03; theo chủ dự án):**
> **V26-96**, nguyên văn: «trường hợp mạng yếu hay tuột FPS gì đó thì hiện tại đang show bản 2D đúng không, tôi muốn bỏ
> hẳn luôn chức năng show 2D, và chỉ hiển thị skeleton và thông báo lỗi cho người dùng biết sau đó có button cho user quay
> lại trang chính bên ngoài, xóa luôn các code liên quan đến chức năng backup cho 3D bằng 2D để k có dead code»; trả lời
> thêm: FPS thấp giữ 3D và dừng chuyển động, nút về trang chủ HV (S01), chỉ các màn Giải trí. S31 không còn bản 2D và S26
> không còn thẻ 2D của công trình chủ đề; khi hình 3D không chạy được S31 hiển thị trong khung của nó khung chờ, "Không tải
> được hình 3D", "Thiết bị hoặc kết nối mạng của bạn chưa hiển thị được phần này. Hãy kiểm tra kết nối rồi mở lại sau." và
> "Về trang chủ" (AC-21.6); trang S29 / S30 cũ bị gỡ khỏi sản phẩm — đường dẫn S29 hiển thị S31 tại chính địa chỉ đó, đường
> dẫn S30 chuyển sang S31 của chủ đề với đúng một dòng nhật ký chuyển hướng (AC-14.2); nhật ký sự kiện không còn trường
> "bản 3D hay bản 2D", sự kiện chuyển sang bản 2D hay nguồn "thẻ 2D" (NFR-10). **V26-97**: Q4 — ngân sách tải thêm 800 KB
> của S31 trên 4G chỉ tính dữ liệu riêng của S31, không tính phông chữ Hán dùng chung (NFR-11); Q5 — một chặng "bắt đầu"
> khi câu đầu tiên của nó hiển thị (AC-5.3). Kèm theo các sửa lỗi QA đã đổi hành vi mà spec chưa nói rõ: chặng đã xong vẫn
> được lưu khi HV rời trang đúng lúc đang lưu và được gửi lại ở lần mở S31 kế tiếp trong ngày (AC-19.10); "Bắt đầu lại"
> hiển thị chặng 1 ngay (AC-18.5); chạm nhân vật không nói chuyện dừng chuyến đi trên sàn (AC-16.5); dấu chỉ bỏ ngay khi
> bắt đầu đi (AC-16.2); nhóm "Giao tiếp" của "Chỉ đường" vừa cửa sổ 360×640 không cuộn và ≤ 70 % chiều cao ở 640×360
> (AC-24.4). Bỏ AC-21.1, AC-22.6 (viết lại thành điều kiện "không còn" để kiểm thử hồi quy); sửa AC-1.1, AC-2.4, AC-2.5,
> AC-5.3, AC-14.1, AC-14.2, AC-16.2, AC-16.5, AC-18.5, AC-24.4, AC-27.2, AC-27.3; mới AC-19.10, AC-21.6; sửa NFR-5, NFR-8,
> NFR-10, NFR-11; §2, §7 – §12 cập nhật. Không đánh số lại; không có màn hình mới. Giả định ở §12 Session 2026-12-04
> (V26-96, V26-97).

> **Cập nhật 2026-12-03 (V26-95 — công trình chủ đề rải khắp thị trấn thành công trình điểm nhấn, Nhà hàng Tân Trung Hoa, menu "Chỉ đường" gọn lại; theo chủ dự án):** các quyết định V26-69 – V26-90 của chủ dự án (canh, 2026-12-01 / 12-02) đã được xây trước và chỉ ghi ở `docs/steering/decisions.md` ("Applied in code — spec change pending"); spec được mở lại (V26-95) để đưa vào, lấy mã nguồn làm chuẩn. **V26-69:** **Phố giao tiếp giải thể** — 7 công trình chủ đề #8 – #14 mỗi công trình đứng trên khu đất riêng rải quanh công viên trung tâm; cổng và biển hiệu "Phố giao tiếp" bị bỏ; quãng đi quảng trường → cửa công trình chủ đề xa nhất ≤ 12 giây (trước đó ≤ 8); dòng "Phố giao tiếp" của "Chỉ đường" thành dòng nhóm **"Giao tiếp"** chỉ mở / đóng các dòng chủ đề; điểm đến "Phố giao tiếp" cũ (nhiệm vụ 023 đã lưu) đưa tới cửa "Khách sạn". **V26-70 / V26-71:** mọi công trình chủ đề trong thị trấn là **công trình điểm nhấn trên 2 × 2 ô phố riêng** — tòa nhà ở phía sau, **sân trước** ra phố với những vật đặt trước nơi chốn (bàn ngoài trời, sạp chợ, taxi, xe cứu thương, ATM…), vật trên sân trước là vật cản và không chọn được; bệnh viện là tòa tháp 6 tầng có hai cánh. **V26-72 → V26-73 → V26-84:** Nhà hàng qua ba lần sửa, bản hiện hành là **chữ L hai tòa theo phong cách Tân Trung Hoa 新中式** như quán lẩu Trung Quốc; **V26-87:** Nhà hàng **quay mặt về phía đông, về công viên**; **V26-88:** không đèn đường cạnh tre của Nhà hàng. **V26-76 → V26-81:** các công trình điểm nhấn từng quay về trung tâm rồi **quay lại cùng hướng nam, về phía người xem** (Nhà hàng là ngoại lệ của V26-87). **V26-90:** "Ga tàu" và "Sân bay" thành hai dòng cuối trong nhóm "Giao tiếp", không còn là dòng #8 / #9 trên cùng. Sửa tiêu đề REQ-2, REQ-24; sửa AC-2.1 – AC-2.4, AC-2.6 – AC-2.8, AC-22.1 – AC-22.5, AC-23.1, AC-24.1, AC-24.3, AC-24.4, NFR-9, NFR-16; mới AC-2.9, AC-2.10, AC-22.7; §7 (bảng mới "Khu đất của công trình chủ đề", dòng nhóm "Giao tiếp", bảng "Diện mạo công trình chủ đề" dòng 8 – 14 viết lại), §8, §11, §12 cập nhật. Không đánh số lại, không AC nào bị bỏ, không có màn hình mới; kịch bản, câu chuyện S31, tiến độ, riêng tư và nhiệm vụ 023 không đổi. Giả định ở §12 Session 2026-12-03 (V26-95).

> **Cập nhật 2026-11-30 (V26-62 – V26-64 — Khách sạn 5 chặng, mọi chủ đề là câu chuyện 3D, Sân bay thành chủ đề 9, theo
> chủ dự án):** ba quyết định của chủ dự án (canh) đã được xây và chỉ mới ghi ở `docs/steering/decisions.md`; chủ dự án
> yêu cầu đưa vào spec, nguyên văn: «hiện tại các chủ đề trò chuyện đã ổn, update các test case, spec còn dang dỡ».
> **V26-62 (2026-11-29)**, nguyên văn: «Phần khách sạn tôi muốn thêm tình huống là lên nhận phòng rồi có nói chuyện với
> buồng phòng và gọi điện như gọi món hay hỗ trợ gì đó từ nhân viên, và có render UI trong phòng khi nhận phòng» — câu
> chuyện Khách sạn thành **5 chặng** ở hai khu vực của một nơi chốn (sảnh; phòng 816 cùng hành lang tông be): Nhận phòng
> (2.1) → thang máy lên → **Gặp nhân viên buồng phòng** (mới) → Báo phòng có vấn đề (2.2 nguyên văn, gọi điện từ máy cạnh
> giường) → **Gọi đồ ăn lên phòng** (mới, gọi điện, khay đồ ăn được mang tới) → qua đêm, thang máy xuống → Trả phòng
> (2.3); người nói qua điện thoại không được vẽ, tên chỉ hiện khi họ nói; nhãn "Hôm nay {k}/5". **V26-63 (2026-11-30)**,
> nguyên văn: «Ok giờ bạn hãy làm hết tất cả các chủ đề còn lại, làm liên tục không được dừng lại … không cần phải hỏi ý
> kiến tôi, cứ làm theo format 2 chủ đề nhà hàng và khách sạn và những thứ bạn recommend là được» — chủ đề 3 – 8 được
> chuyển sang câu chuyện 3D cùng lúc: **mọi chủ đề đã chuyển**, S29 / S30 chỉ còn chuyển tiếp sang S31; thêm một chỉnh sửa
> khi nối (6 · chặng 3: 治咳嗽的 → 治感冒的). **V26-64 (2026-11-30)**, nguyên văn: «Hiện tại nhà ga và máy bay đang giống
> nhau. Tôi muốn tách máy bay ra riêng. Và sảnh checkin sân bay thường sẽ thủ chủ để checkin, passport, xuất cảnh, đổi tiền
> tệ, hướng dẫn mua sim này kia» — **"Sân bay" thành chủ đề 9** (机场 jīchǎng, chỉ có câu chuyện như Nhà hàng): sảnh khởi
> hành 3D, 4 chặng "Làm thủ tục bay" (8.2) + 3 chặng mới HSK 3 "Đổi tiền", "Mua thẻ SIM", "Qua cửa xuất cảnh"; chủ đề 8 đổi
> tên thành **"Ga tàu"** (火车站 huǒchēzhàn): 8.1, 8.3 + chặng mới HSK 2 "Lên tàu tìm chỗ"; công trình #15 "Sân bay" mở chủ
> đề 9 ("Hôm nay {k}/4"), #16 "Ga tàu" mở chủ đề 8 ("Hôm nay {k}/3"); nhà ga liên vận chung của V26-61 bị rút lại; kèm theo
> một sửa lỗi: đoạn nối chỉ đổi đồ vật không đưa nhân vật của HV về cửa vào. Sửa §1 – §4 (mới US-17, US-18); sửa AC-2.1 –
> AC-2.5, AC-11.1, AC-11.11, AC-11.12, AC-14.1, AC-19.1, AC-20.3, AC-27.1; mới AC-11.13, AC-11.14, AC-15.8, AC-15.9,
> AC-19.9, AC-27.6; sửa NFR-4, NFR-10, NFR-19; §7 – §12 cập nhật. Không đánh số lại, không AC nào bị bỏ; không có màn hình
> mới. Mọi chặng mới, bối cảnh viết lại và câu được chỉnh sửa chờ giáo viên tiếng Trung đọc soát trước khi phát hành
> (AC-11.12). Giả định ở §12 Session 2026-11-30 (V26-62 – V26-64).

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

> **Cập nhật 2026-11-30 — trạng thái hiện hành (V26-59, V26-60, quyết định hình ảnh S31 2026-11-27 – 11-29, V26-61,
> V26-62 – V26-64).**
> Các đoạn tổng quan bên dưới giữ lịch sử của module; khi lệch nhau, đoạn này và các REQ hiện hành là chuẩn.
>
> - **V26-59 (2026-11-27):** V26-58 (một cuộc hội thoại rẽ nhánh cho mỗi chủ đề 2 – 8) bị rút lại. Mỗi lần học lại là
>   **một tình huống**; trước khi học, **S29** là màn hình chủ đề: nhân vật chibi của HV bên trái, danh sách 3 tình huống
>   bên phải với trạng thái **"Hôm nay: Đã hoàn thành" / "Hôm nay: Chưa học"** (về 0 lúc 00:00 giờ Việt Nam) và "Lần tốt
>   nhất" giữ mãi; nhãn công trình "Hôm nay {x}/3".
> - **V26-60 (2026-11-27):** Nhà hàng trở lại **câu chuyện 3D liên tục 5 chặng** trên S31 (V26-55). Một **lần đi chỉ sống
>   trong một ngày** theo giờ Việt Nam: lần đi dở của ngày trước không được tiếp tục, câu chuyện bắt đầu lại từ chặng 1
>   ("Đã hoàn thành" và "Lần tốt nhất" được giữ). Nhãn công trình **"Hôm nay {k}/5"** = số chặng khác nhau đã học trong ngày.
> - **Hình ảnh S31 (2026-11-27 – 11-29):** vùng cảnh lấp đầy cửa sổ và thấy cả phòng; phòng ăn 18 × 10 mét; quanh phòng là
>   vỉa hè trang trí (bên trái cây, ghế dài, biển hiệu, đèn đường; bên phải trạm xe buýt với một người đang chờ); bảng dưới
>   cao cố định, khung gợi ý đúng / sai nổi trên vùng cảnh ngay trên bảng dưới; số điểm ảnh được vẽ có giới hạn để chạy mượt.
> - **V26-61 (2026-11-29, chủ dự án: «chủ đề nhà hàng đang ok, giờ làm các chủ đề còn lại hoàn chỉnh như nhà hàng»):**
>   mỗi chủ đề 2 – 8 cũng thành **một câu chuyện 3D liên tục trên S31** như Nhà hàng — nơi chốn 3D riêng (sảnh khách sạn,
>   siêu thị và góc chợ, quán trà sữa, góc phố giao thông, sảnh bệnh viện và nhà thuốc, sảnh ngân hàng và bưu điện, nhà ga
>   liên vận chung cho "Sân bay" và "Ga tàu"), nhân viên chibi riêng, đi bộ tới người cần nói chuyện, bong bóng chat, bảng
>   phương án. Câu chuyện của mỗi chủ đề 2 – 8 = **3 tình huống đã có nối thành 3 chặng** (giữ nguyên câu chữ, chỉ thêm đoạn
>   nối ngắn). Tiến độ như Nhà hàng: lưu theo chặng, lần đi sống một ngày, nhãn **"Hôm nay {k}/3"**. Các chủ đề được
>   **chuyển từng chủ đề một** (REQ-27): **Khách sạn trước** để chủ dự án duyệt, rồi 6 chủ đề còn lại; chủ đề chưa chuyển
>   giữ cách học của V26-59 (S29 + S30). Nhiệm vụ hằng ngày (023) có **"Hoàn thành chủ đề {X}"** cho chủ đề đã chuyển.
> - **V26-62 (2026-11-29):** câu chuyện **Khách sạn có 5 chặng** ở hai khu vực của một nơi chốn — sảnh (quầy lễ tân, thang
>   máy) và phòng 816 cùng hành lang tông be (giường, cửa sổ, điện thoại cạnh giường, bàn làm việc và TV, tủ quần áo, giá để
>   vali): Nhận phòng → **Gặp nhân viên buồng phòng** (mới, ở cửa phòng) → Báo phòng có vấn đề (gọi điện xuống lễ tân) →
>   **Gọi đồ ăn lên phòng** (mới, gọi điện) → Trả phòng. Góc nhìn chỉ thấy khu vực HV đang ở; HV đổi khu vực bằng thang máy
>   khi cảnh tối đi; người nói qua điện thoại không được vẽ. Nhãn "Hôm nay {k}/5".
> - **V26-63 (2026-11-30):** chủ đề 3 – 8 được chuyển cùng lúc — **mọi chủ đề là câu chuyện 3D trên S31**; S29 và S30 không
>   còn hiển thị cho chủ đề nào, chỉ chuyển tiếp sang S31 (AC-14.2, AC-27.2). Các REQ của S29 / S30 được giữ làm quy tắc cho
>   chủ đề chưa chuyển (hiện không có) và kiểm thử hồi quy.
> - **V26-64 (2026-11-30):** **"Sân bay" là chủ đề 9** (机场 jīchǎng) — chỉ có câu chuyện, như Nhà hàng: sảnh khởi hành
>   (quầy làm thủ tục bay 值机, quầy đổi tiền 货币兑换, quầy thẻ SIM 电话卡, quầy kiểm tra xuất cảnh 边防检查, bảng giờ bay,
>   ghế chờ, hai máy bay đỗ ở cửa ra máy bay sau vách kính), 4 chặng: Làm thủ tục bay (8.2) → Đổi tiền → Mua thẻ SIM → Qua
>   cửa xuất cảnh. Chủ đề 8 giữ chỗ nhưng tên là **"Ga tàu"** (火车站 huǒchēzhàn): Mua vé tàu (8.1) → Tàu bị trễ (8.3) → **Lên
>   tàu tìm chỗ** (mới, với nhân viên tàu 列车员 ở cửa toa); đoàn tàu vào ga sau chặng 2. "Sân bay" (#15) mở chủ đề 9, "Ga
>   tàu" (#16) mở chủ đề 8, mỗi nơi một nhãn tiến độ riêng. Nhiệm vụ "Vừa" Phố giao tiếp của 023 chọn đều trong 8 chủ đề 2 – 9
>   và luôn là "Hoàn thành chủ đề {X}".
> - **V26-69 – V26-90 (2026-12-01 / 12-02, đưa vào spec 2026-12-03 — V26-95):** không còn "Phố giao tiếp": 7 công trình chủ đề mỗi công trình là một **công trình điểm nhấn trên khu đất 2 × 2 ô phố riêng** rải quanh công viên (Nhà hàng tây bắc, Trà sữa & cà phê bắc, Khách sạn đông bắc, Bệnh viện & nhà thuốc tây, Siêu thị & chợ tây nam, Ngân hàng & bưu điện nam, Đi lại & hỏi đường đông nam), tòa nhà ở phía sau, sân trước ra phố, mặt trước quay về phía nam — riêng Nhà hàng (chữ L, Tân Trung Hoa) quay về phía đông, về công viên; ≤ 12 giây đi bộ. "Chỉ đường": dòng nhóm **"Giao tiếp"** mở 7 dòng chủ đề rồi "Ga tàu", "Sân bay".
> - **V26-96 (2026-12-04):** **không còn bản 2D** — S31 không có bản 2D, S26 không có thẻ 2D của công trình chủ đề. Khi
>   hình 3D không chạy được (thiết bị không hiển thị được 3D, phần 3D không tải được, cảnh gặp lỗi hay mất hình giữa chừng),
>   S31 giữ thanh trên và hiển thị khung chờ, "Không tải được hình 3D", lời hướng dẫn và nút **"Về trang chủ"** (S01) —
>   không có bản thay thế, không có nút thử lại. Khung hình thấp vẫn chỉ dừng chuyển động (AC-21.5). Trang S29 / S30 cũ đã
>   bị gỡ: đường dẫn S29 hiển thị S31 ngay tại địa chỉ đó, đường dẫn S30 chuyển sang S31 của chủ đề.
> - **V26-97 (2026-12-04, trả lời câu hỏi của QA):** ngân sách tải thêm của S31 trên 4G chỉ tính phần riêng của S31, không
>   tính phông chữ Hán dùng chung của cả ứng dụng (NFR-11); một chặng "bắt đầu" khi câu đầu tiên của nó hiển thị (AC-5.3).
> - **V26-99 (2026-12-05, hiệu năng khu Giải trí):** máy chậm không còn bị cắt tính năng — S31 thôi dừng chuyển động khi
>   khung hình thấp (AC-21.5 bỏ), thay bằng chất lượng hình thích ứng (AC-21.7); S31 hiện khung chờ tới khi phòng 3D vẽ xong
>   (AC-14.8); hình 3D mất được chờ 3 giây rồi tiếp tục nguyên trạng (AC-21.8), phần 3D lỗi tải được thử lại (AC-21.9), màn
>   hình "Không tải được hình 3D" chỉ khi khôi phục thất bại và được ghi kèm lý do (AC-21.6); bản đồ S26 được giữ sống khi
>   S31 mở bên trên nên quay lại tức thì (NFR-20); ngân sách khung hình / thời gian tải mới (NFR-11, NFR-12, NFR-15, NFR-16).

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
| Chạy được 3D (V26-55) | Tỷ lệ lần mở S31 hiển thị phòng 3D (không phải màn hình "Không tải được hình 3D" của AC-21.6; trước V26-96: bản 2D), báo cáo hằng tuần 8 tuần đầu | báo cáo 8/8 tuần; ≥ 85% trên điện thoại |
| Nghe được trên thiết bị thật | Tỷ lệ lần mở S30 hoặc S31 trên thiết bị có giọng đọc tiếng Trung Phổ thông, báo cáo hằng tuần 8 tuần đầu | báo cáo 8/8 tuần; dưới 70% trên điện thoại thì người duyệt cân nhắc âm thanh thu sẵn (§9) |
| Nội dung đúng | Số lỗi chữ Hán, pinyin, nghĩa hay cấp HSK còn lại trong 21 tình huống của chủ đề 2 – 8, 5 chặng (kể cả đoạn nối) của câu chuyện Nhà hàng và — từ V26-62 – V26-64 — 6 chặng mới (Khách sạn 2, 4; Ga tàu 3; Sân bay 2 – 4), mọi bối cảnh chặng viết lại và câu được chỉnh sửa khi nối của câu chuyện chủ đề 2 – 9, sau lượt sửa cuối trước phát hành | 0 (NFR-4) |
| Riêng tư | Số trường tiến độ của một HV gửi tới thiết bị của HV khác hoặc GV | 0 (NFR-7) |
| Nhận ra nơi chốn (V26-57) | Kiểm thử khả dụng 10 HV: xem ảnh chụp S26 ở mức phóng to 50 % của từng nơi trong 9 nơi (7 công trình của Phố giao tiếp, "Sân bay", "Ga tàu") với tên lơ lửng đã ẩn, rồi nói đó là nơi nào | ≥ 8/10 HV nói đúng ở mỗi nơi |
| Tìm được ngoại ô (V26-57) | Kiểm thử khả dụng 10 HV trên điện thoại: từ quảng trường đưa nhân vật tới cửa "Sân bay" rồi tới cửa "Ga tàu" không cần giúp | ≥ 8/10 HV, mỗi người ≤ 90 giây cho cả hai |
| Ngoại ô được dùng (V26-57) | Tỷ lệ lần mở cuộc hội thoại (S30, V26-58; trước đó S29) của "Ga tàu & sân bay" bắt đầu bằng việc chạm "Sân bay" hay "Ga tàu" trên bản đồ 3D (không phải mục danh sách, thẻ 2D — không còn từ V26-96 — hay đường dẫn), báo cáo hằng tuần 8 tuần đầu (NFR-10) | báo cáo 8/8 tuần; ≥ 50% |
| Nhiều việc trong một lần ghé (V26-58 — thôi áp dụng từ V26-59) | Trung bình số nhánh hoàn thành trong một lần ghé S30 đã tới "Tổng kết" của chủ đề 2 – 8, 30 ngày đầu (NFR-10) | ≥ 1,5 |
| Hiểu lượt chọn việc (V26-58 — thôi áp dụng từ V26-59) | Kiểm thử khả dụng 10 HV HSK 1 – 2 trên điện thoại: chạm "Ngân hàng & bưu điện", được yêu cầu "hãy đi làm thẻ ngân hàng", rồi chọn đúng việc ở lượt chọn việc và — sau nhánh đó — chào ra về ở lượt hỏi thêm, không cần giúp | ≥ 8/10 HV |
| Học hết câu chuyện của chủ đề (V26-61; sửa 2026-11-30, V26-62 – V26-64) | Với mỗi chủ đề 2 – 9 đã chuyển sang câu chuyện 3D: tỷ lệ HV đã bắt đầu câu chuyện (câu đầu tiên của chặng 1 đã hiển thị) học xong mọi chặng của nó (Khách sạn 5, Sân bay 4, chủ đề khác 3) trong cùng ngày, 30 ngày sau khi chủ đề được chuyển | ≥ 50% |
| Phân biệt sân bay và ga tàu (V26-64) | Kiểm thử khả dụng 10 HV: xem ảnh chụp vùng cảnh S31 ở đầu lần đi của "Sân bay" và của "Ga tàu" (đã ẩn thanh trên và tên lơ lửng), rồi nói ảnh nào là sân bay, ảnh nào là ga tàu | ≥ 9/10 HV nói đúng cả hai |
| Câu chuyện Khách sạn được duyệt (V26-61) | Chủ dự án xem câu chuyện 3D Khách sạn trên điện thoại và máy tính và duyệt nơi chốn, nhân vật, đoạn nối trước khi chuyển 6 chủ đề còn lại | duyệt trước đợt 2 (REQ-27) |
| Hiểu số đếm "Hôm nay" (V26-59, V26-60) | Kiểm thử khả dụng 10 HV: xem nhãn "Hôm nay {k}/{n}" trên S26 và trạng thái "Hôm nay" trên S29, rồi trả lời đúng "Số này nghĩa là gì và khi nào về 0?" | ≥ 8/10 HV |

## 3. Actors & Context

> V26-62 – V26-64: hệ thống nay có **9 chủ đề** (chủ đề 9 "Sân bay"), mọi chủ đề là câu chuyện 3D trên S31; nhóm sản phẩm
> viết thêm 6 chặng mới (Khách sạn 2, 4; Ga tàu 3; Sân bay 2 – 4) cùng bối cảnh chặng, đoạn nối; giáo viên tiếng Trung đọc
> soát trước khi phát hành (AC-11.12). 019: hai công trình ở ngoại ô thuộc hai chủ đề khác nhau (#15 "Sân bay" → chủ đề 9,
> #16 "Ga tàu" → chủ đề 8).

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
- **Module 019** — sở hữu S26 (bản đồ, công trình, tên lơ lửng, nhân vật đi bộ, danh sách tương đương, màn hình lỗi 3D — trước V26-96: bản 2D —, menu
  "Chỉ đường"); 022 thêm Phố giao tiếp, 8 công trình chủ đề và một dòng menu theo REQ-2 (tác động lên câu chữ của 019 ở
  §10). Trong phòng ăn của S31, 022 dùng lại cách đi bộ của 019 (dấu đích, lộ trình tránh vật cản, giảm chuyển động) theo
  REQ-16 và REQ-21. Từ V26-57, 022 còn đổi diện mạo 7 công trình chủ đề, mở rộng bản đồ ra **ngoại ô** (con đường xuyên
  rừng, "Sân bay", "Ga tàu") và thêm 2 dòng menu theo REQ-22 – REQ-24 (tác động lên câu chữ của 019 ở §10). **Module 021** sở hữu dòng menu thứ 6 "Số may mắn". **Module 011** sở hữu nhân vật chibi của HV; các
  nhân vật của nhà hàng (phục vụ, đầu bếp, thu ngân, bạn đi cùng, khách khác) là nhân vật chibi cố định cùng phong cách,
  do 022 định nghĩa (REQ-15).

## 4. User Stories

> V26-59 – V26-61: các câu chuyện dưới nhắc tới "cuộc hội thoại", "lần ghé", "lượt chọn việc" (V26-58) được đọc theo các REQ
> hiện hành — chủ đề chưa chuyển sang câu chuyện 3D: S29 rồi một tình huống trên S30; chủ đề đã chuyển: câu chuyện 3D trên
> S31; nhãn "{x}/3" là "Hôm nay {x}/3" (hay "Hôm nay {k}/{n}"). US-14 thôi áp dụng; US-15, US-16 mới.
> V26-62 – V26-64: mọi chủ đề đã chuyển, nên phép thử dùng S29 / S30 của US-1, US-4 – US-8, US-13, US-16 chỉ còn kiểm tra
> việc chuyển tiếp sang S31 (AC-14.2, AC-27.2); trong US-15 câu chuyện Khách sạn có 5 chặng ("Chặng 1/5", "Hôm nay 5/5" —
> US-17) và "Ngân hàng & bưu điện" cũng mở S31; trong US-6, US-7, US-13 "Sân bay" mở chủ đề 9 và "Ga tàu" mở chủ đề 8 (mỗi
> nơi một nhãn — US-18). US-17, US-18 mới.

- US-1 (P1): Là HV, tôi muốn vào một tòa nhà chủ đề trên Phố giao tiếp và học một tình huống bằng cách chọn câu trả lời
  đúng theo từng lượt, để luyện những câu sẽ dùng thật hằng ngày.
  - Why this priority: là lõi của yêu cầu; thiếu nó không có module.
  - Independent test (V26-59 / V26-61: một chủ đề chưa chuyển sang câu chuyện 3D, ví dụ "Ngân hàng & bưu điện"): HV Trần
    Minh Anh mở S26 → chạm tòa nhà "Ngân hàng & bưu điện" (nhãn "Hôm nay 0/3") → nhân vật đi tới cửa → S29: nhân vật của
    Minh Anh bên trái kèm "银行和邮局 yínháng hé yóujú" và mô tả ngắn; bên phải "Các tình huống", "Hôm nay đã hoàn thành 0/3
    tình huống", 3 tình huống "Đổi tiền", "Làm thẻ ngân hàng", "Gửi bưu kiện", mỗi tình huống có "HSK {n}", "Vai của bạn:
    Khách hàng", mục tiêu, "Hôm nay: Chưa học" và nút "Bắt đầu" → "Bắt đầu" ở "Đổi tiền" → S30 "Đổi tiền · Ngân hàng & bưu
    điện", "Lượt 1/{n}", bối cảnh, nhân viên ngân hàng nói, 3 phương án (1 đúng, 2 sai, thứ tự ngẫu nhiên) → chọn câu đúng
    → câu thành bong bóng của HV, nhân viên nói tiếp … → câu cuối → "Xem tổng kết".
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
    nhà ga hành khách, quay về phía cửa, không mở gì; dòng 9 "Ga tàu" tương tự với cửa nhà ga tàu; danh sách tương đương
    (V26-96: không còn bản 2D) có 9 mục chủ đề — 6 mục kèm "{x}/3", mục "Nhà hàng" kèm "Chưa học", "Đang học {k}/5" hoặc "Đã hoàn thành", hai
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
- US-11 (P2): Là HV dùng bàn phím / trình đọc màn hình hay cần giảm chuyển động, tôi muốn vẫn học trọn câu chuyện Nhà
  hàng (V26-55); khi máy hay mạng của tôi không hiển thị được 3D, tôi muốn biết rõ lý do và quay về trang chủ (V26-96).
  - Why this priority: không loại HV nào khỏi câu chuyện; từ V26-96 (chủ dự án) không còn bản 2D thay thế — máy không
    hiển thị được 3D nhận một màn hình lỗi rõ ràng thay vì một bản học kém hơn.
  - Independent test: trình duyệt tắt 3D → S31 giữ thanh trên, khung chờ, "Không tải được hình 3D", "Thiết bị hoặc kết
    nối mạng của bạn chưa hiển thị được phần này. Hãy kiểm tra kết nối rồi mở lại sau.", "Về trang chủ" → S01; không có
    hình 2D hay phương án (V26-96; trước đó: bản 2D học trọn 5 chặng); chỉ bàn phím + trình đọc màn hình: Tab tới "Nói chuyện với Phục vụ", Enter → "Đang đi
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
- US-14 (P1 — thôi áp dụng từ V26-59, thay bằng US-15 và US-16): Là HV, tôi muốn bấm một lần là vào thẳng chủ đề, nói với nhân vật mình đến để làm gì rồi cuộc hội thoại đi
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

- US-15 (P1): Là HV, tôi muốn mỗi chủ đề — không chỉ Nhà hàng — là một câu chuyện 3D liên tục như Nhà hàng: ở trong nơi
  chốn như thật, tự đi tới nhân viên, thấy câu thoại hiện thành bong bóng trên đầu họ và đi hết các chặng từ lúc vào tới
  lúc xong việc (V26-61).
  - Why this priority: quyết định V26-61 của chủ dự án («chủ đề nhà hàng đang ok, giờ làm các chủ đề còn lại hoàn chỉnh như
    nhà hàng»); Khách sạn làm trước để chủ dự án duyệt.
  - Independent test (Khách sạn đã chuyển): Minh Anh mở S26 → "Khách sạn" có nhãn "Hôm nay 0/3" → chạm → nhân vật đi tới
    cửa → S31 "Khách sạn · 酒店 jiǔdiàn", "Chặng 1/3": sảnh khách sạn 3D (cửa vào, quầy lễ tân có biển 前台, thang máy, ghế
    chờ), nhân vật của Minh Anh ở cửa vào, lễ tân sau quầy với tên "Lễ tân · 前台 qiántái" và dấu chỉ "Nói chuyện"; bảng
    dưới "Chặng 1/3 · Nhận phòng", bối cảnh, "Tiếp theo: nói chuyện với Lễ tân ở Quầy lễ tân.", nút "Nói chuyện với Lễ tân"
    → chạm lễ tân → nhân vật đi tới quầy → bong bóng 您好！欢迎光临。请问有什么可以帮您？ trên đầu lễ tân → 3 phương án ở bảng
    dưới, mỗi phương án có "Nghe" → chọn sai → khung "Chưa đúng" kèm gợi ý nổi trên vùng cảnh ngay trên bảng dưới, bảng dưới
    không đổi chiều cao → chọn đúng → bong bóng "Bạn" … → "Đã xong chặng 1/3: Nhận phòng" → đoạn nối (nhân vật vào thang máy,
    bối cảnh buổi tối) → "Chặng 2/3 · Báo phòng có vấn đề" … → chặng 3 "Trả phòng" → "Xem tổng kết": "Bạn đã hoàn thành câu
    chuyện Khách sạn!", số lỗi từng chặng → "Về bản đồ" → S26 trước cửa "Khách sạn", nhãn "Hôm nay 3/3"; chạm "Ngân hàng &
    bưu điện" (chưa chuyển) → vẫn mở S29.
- US-16 (P1): Là HV, tôi muốn thấy hôm nay mình đã học được bao nhiêu ở mỗi chủ đề, đếm lại từ 0 mỗi ngày, để biết còn gì
  phải học hôm nay và theo kịp nhiệm vụ hằng ngày (V26-59, V26-60).
  - Why this priority: chủ dự án: «show các status các tình huống mà nhân vật đã hoàn thành trong ngày đó, qua ngày hôm
    sau reset lại về 0»; «mô hình nhà cũng sẽ show số chặng học trên ngày và sẽ reset sau ngày mới».
  - Independent test: 21:00 Minh Anh học xong chặng 1 – 2 của Nhà hàng → nhãn "Hôm nay 2/5" → giữa chặng 3 chọn "Quay lại"
    → "Rời đi" → 00:05 hôm sau mở S31 → "Chặng 1/5" (lần đi của hôm trước không được tiếp tục), nhãn "Hôm nay 0/5",
    "Đã hoàn thành · Lần tốt nhất: {b} lỗi" vẫn còn nếu đã từng hoàn thành; "Ngân hàng & bưu điện" (chưa chuyển): học xong
    "Đổi tiền" với 1 lỗi → S29 "Hôm nay: Đã hoàn thành · Lần tốt nhất: 1 lỗi", "Hôm nay đã hoàn thành 1/3 tình huống", nhãn
    "Hôm nay 1/3" → hôm sau "Hôm nay: Chưa học", "Lần tốt nhất: 1 lỗi" vẫn giữ, nhãn "Hôm nay 0/3".
- US-17 (P1): Là HV, ở khách sạn tôi muốn sau khi nhận phòng được lên phòng của mình, nói chuyện với nhân viên buồng phòng
  và gọi điện cho lễ tân hay bộ phận phục vụ phòng như ngoài đời, để luyện cả những câu dùng trong phòng khách sạn (V26-62).
  - Why this priority: quyết định V26-62 của chủ dự án («nói chuyện với buồng phòng và gọi điện như gọi món … có render UI
    trong phòng khi nhận phòng»).
  - Independent test: Minh Anh chạm "Khách sạn" (nhãn "Hôm nay 0/5") → S31 "Khách sạn · 酒店 jiǔdiàn", "Chặng 1/5", sảnh →
    học xong "Nhận phòng" ở quầy lễ tân → đoạn nối: nhân vật đi tới thang máy, cảnh tối đi rồi sáng lại ở phòng 816 (giường,
    cửa sổ, điện thoại cạnh giường, bàn và TV, tủ, vali trên giá), sảnh không còn thấy → dấu chỉ trên "Nhân viên buồng phòng
    · 客房服务员 kèfáng fúwùyuán" ở cửa phòng → chặng 2 "Gặp nhân viên buồng phòng" (hai chai nước, giờ dọn phòng, xin thêm
    gối) → buổi tối, nhân viên buồng phòng đã đi → "Nói chuyện với Lễ tân (qua điện thoại)" → nhân vật tới chỗ điện thoại
    cạnh giường; không có nhân vật lễ tân nào được vẽ trong phòng, bong bóng nổi trên điện thoại, tên "Lễ tân (qua điện
    thoại) · 前台 qiántái" chỉ hiện khi có dấu chỉ và khi đang nói → chặng 3 "Báo phòng có vấn đề" → chặng 4 "Gọi đồ ăn lên
    phòng" (một bát mì bò và một cốc trà, phòng 816, ghi vào tiền phòng) → khay đồ ăn xuất hiện trên bàn, qua đêm, nhân vật
    ra cửa phòng, thang máy xuống, cảnh tối đi rồi sáng lại ở sảnh, vali trong tay → chặng 5 "Trả phòng" → "Xem tổng kết":
    "Bạn đã hoàn thành câu chuyện Khách sạn!", 5 dòng "Chặng {s} · …: {k} lỗi" → "Về bản đồ" → nhãn "Hôm nay 5/5".
- US-18 (P1): Là HV, tôi muốn sân bay là một chủ đề riêng với sảnh làm thủ tục như thật — làm thủ tục bay, đổi tiền, mua thẻ
  SIM, qua cửa xuất cảnh — còn ga tàu là nơi mua vé, chờ tàu và lên tàu, để mỗi nơi dạy đúng những câu của nơi đó (V26-64).
  - Why this priority: quyết định V26-64 của chủ dự án («tôi muốn tách máy bay ra riêng … checkin, passport, xuất cảnh, đổi
    tiền tệ, hướng dẫn mua sim»).
  - Independent test: S26 → "Sân bay · Hôm nay 0/4" và "Ga tàu · Hôm nay 0/3" ở ngoại ô → chạm "Sân bay" → nhân vật đi tới cửa
    nhà ga hành khách → S31 "Sân bay · 机场 jīchǎng", "Chặng 1/4": sảnh khởi hành có biển 值机, 货币兑换, 电话卡, 边防检查,
    bảng giờ bay, ghế chờ, sau vách kính hai máy bay đỗ đứng yên → chặng 1 "Làm thủ tục bay" ở quầy làm thủ tục → vali lên
    băng chuyền, thẻ lên máy bay trong tay; nhân vật vẫn đứng ở quầy làm thủ tục (không về cửa vào) → chặng 2 "Đổi tiền" ở
    quầy đổi tiền → chặng 3 "Mua thẻ SIM" → chặng 4 "Qua cửa xuất cảnh" → "Tổng kết" → "Về bản đồ" → S26 trước cửa "Sân bay",
    nhãn "Hôm nay 4/4", nhãn "Ga tàu" vẫn "Hôm nay 0/3" → chạm "Ga tàu" → S31 "Ga tàu · 火车站 huǒchēzhàn", "Chặng 1/3": sảnh
    ga có quầy bán vé 售票处, cửa soát vé 检票口, sân ga 站台 sau lan can, không có quầy làm thủ tục bay hay máy bay → "Mua
    vé tàu" → sáng hôm sau, "Tàu bị trễ" ở cửa soát vé → đoàn tàu vào ga → "Lên tàu tìm chỗ" với "Nhân viên tàu · 列车员
    lièchēyuán" ở cửa toa → "Về bản đồ" → S26 trước cửa "Ga tàu".

## 5. Functional Requirements

### REQ-1: Access and full-window screens — Quyền truy cập và màn hình toàn cửa sổ (S29, S30, S31)

<!-- Story: US-1, US-5, US-9, US-15 · Priority: P1 · Screens: S29, S30, S31, S26, A01, A05 · Sửa 2026-11-26 (V26-58): AC-1.1, AC-1.3, AC-1.6 · Sửa 2026-11-29 (V26-59, V26-61): AC-1.1, AC-1.3, AC-1.5, AC-1.6 — S29 / S30 cho chủ đề chưa chuyển sang câu chuyện 3D, S31 cho mọi chủ đề đã chuyển (REQ-27) · Sửa 2026-12-04 (V26-96): AC-1.1 — trang S29 / S30 không còn trong sản phẩm -->

- AC-1.1: WHEN HV mở S29, S30 hoặc S31 THE SYSTEM SHALL hiển thị màn hình đó ở chế độ toàn cửa sổ — không có thanh tab, thanh bên, thanh đầu trang của HV hay nút giỏ hàng "Cửa hàng" — với nút "Quay lại" ở góc trên bên trái, trong đó S29 và S30 chỉ được hiển thị cho chủ đề chưa chuyển sang câu chuyện 3D và S31 chỉ cho chủ đề đã chuyển (REQ-27) — từ V26-96 trang S29 / S30 không còn trong sản phẩm, nên mọi lần mở S29 hay S30 hiển thị S31 theo AC-14.2 (Sửa 2026-12-04, V26-96).
- AC-1.2: THE SYSTEM SHALL cho mọi tài khoản HV đã kích hoạt và không bị khóa dùng S29, S30 và S31 với cùng nội dung và chức năng, không đòi hỏi thuộc lớp nào và không phụ thuộc lớp, giáo trình, trạng thái lớp hay Kho tự học (016) của workspace.
- AC-1.3: IF người chưa đăng nhập mở S29, S30 hoặc S31 (kể cả qua đường dẫn trực tiếp) THEN THE SYSTEM SHALL chuyển đến A01 và, sau khi đăng nhập thành công bằng tài khoản HV, mở lại màn hình đã yêu cầu theo REQ-27 — với chủ đề chưa chuyển sang câu chuyện 3D: S29 của chủ đề, hoặc S30 bắt đầu một lần học mới từ câu đầu tiên của tình huống; với chủ đề đã chuyển: S31 của chủ đề theo AC-14.3, AC-14.4 hoặc AC-14.7.
- AC-1.4: IF tài khoản GV mở S29, S30 hoặc S31 (kể cả qua đường dẫn trực tiếp) THEN THE SYSTEM SHALL hiển thị A05 "Không tìm thấy nội dung bạn yêu cầu." và không hiển thị chủ đề, tình huống, câu chuyện, lời thoại hay tiến độ nào.
- AC-1.5: IF HV mở S29 hoặc S31 của một chủ đề, hoặc S30 của một tình huống, không có trong bảng "Chủ đề và tình huống" (§7) THEN THE SYSTEM SHALL hiển thị A05 "Không tìm thấy nội dung bạn yêu cầu."
- AC-1.6: IF không tải được nội dung hoặc tiến độ của S29, lời thoại của S30, hay nội dung hoặc tiến độ câu chuyện của S31 THEN THE SYSTEM SHALL hiển thị "Không tải được nội dung. Vui lòng thử lại." kèm nút "Thử lại", và không hiển thị trạng thái "Hôm nay: Chưa học", dòng "Hôm nay đã hoàn thành 0/3 tình huống", danh sách tình huống trống, lời thoại thay thế hay một lần đi mới từ chặng 1 thay cho phần không tải được.

### REQ-2: Topic buildings on the city map — Các công trình chủ đề trên S26 (trước V26-69: Phố giao tiếp)

<!-- Story: US-1, US-5, US-7, US-9, US-13, US-15, US-16 · Priority: P1 (AC-2.6, AC-2.7: P2) · Screens: S26, S29, S30, S31 · Sửa 2026-11-18 (V26-57): AC-2.1 – AC-2.6, AC-2.8 — Phố giao tiếp còn 7 công trình, chủ đề 8 là "Sân bay" và "Ga tàu" ở ngoại ô, menu 9 dòng · Sửa 2026-11-26 (V26-58): AC-2.2 – AC-2.5, AC-2.7 · Sửa 2026-11-29 (V26-59 – V26-61): AC-2.2 – AC-2.5, AC-2.7 — chủ đề chưa chuyển mở S29, chủ đề đã chuyển mở S31; nhãn "Hôm nay {x}/3" / "Hôm nay {k}/{n}" · Sửa 2026-11-30 (V26-64): AC-2.1 – AC-2.5 — "Sân bay" (#15) là công trình của chủ đề 9 "Sân bay", "Ga tàu" (#16) của chủ đề 8 "Ga tàu", mỗi nơi một nhãn và một màn hình · Sửa 2026-12-03 (V26-95: V26-69 – V26-71, V26-81, V26-87, V26-90): AC-2.1 – AC-2.4, AC-2.6 – AC-2.8 — Phố giao tiếp giải thể, mỗi công trình chủ đề trên khu đất riêng quanh công viên, dòng nhóm "Giao tiếp" trong "Chỉ đường", ≤ 12 giây; mới AC-2.9 (điểm đến "Phố giao tiếp" cũ), AC-2.10 (hướng mặt trước) · Sửa 2026-12-04 (V26-96): AC-2.4, AC-2.5 — không còn thẻ 2D của công trình chủ đề -->

- AC-2.1: WHILE S26 (019) đang mở trên thiết bị hiển thị được hình 3D THE SYSTEM SHALL hiển thị 7 công trình chủ đề của chủ đề 1 – 7 trong bảng "Chủ đề và tình huống" (§7), mỗi chủ đề đúng một tòa nhà, mỗi tòa nhà đứng trên khu đất riêng của nó trong thị trấn — một khu 2 × 2 ô phố không có con phố nào cắt qua, bên ngoài công viên trung tâm, lô Khu trò chơi và khu đất của "Nhà sinh hoạt cộng đồng" (019 §7) —, rải quanh công viên trung tâm theo bảng "Khu đất của công trình chủ đề" (§7) (Nhà hàng tây bắc, Trà sữa & cà phê bắc, Khách sạn đông bắc, Bệnh viện & nhà thuốc tây, Siêu thị & chợ tây nam, Ngân hàng & bưu điện nam, Đi lại & hỏi đường đông nam), tòa nhà ở phía sau khu đất và sân trước nằm giữa tòa nhà và con phố mà mặt trước quay ra, ở cùng vị trí cho mọi HV và mọi workspace, không có cổng hay biển hiệu "Phố giao tiếp" nào trên bản đồ, trong đó chủ đề 8 "Ga tàu" và chủ đề 9 "Sân bay" không có tòa nhà trong thị trấn mà mỗi chủ đề có đúng một công trình ở ngoại ô theo REQ-23 — "Ga tàu" (#16) của chủ đề 8, "Sân bay" (#15) của chủ đề 9 (Sửa 2026-12-03, V26-69 – V26-71; trước đó: 7 công trình đứng dọc cùng một con phố "Phố giao tiếp", cửa quay ra phố, biển hiệu "Phố giao tiếp" ở đầu phố gần công viên hơn).
- AC-2.2: THE SYSTEM SHALL hiển thị ngay phía trên mỗi công trình chủ đề #8 – #16 (§7) tên lơ lửng của công trình — tên chủ đề với 7 công trình chủ đề trong thị trấn (Sửa 2026-12-03, V26-69; trước đó: 7 công trình của Phố giao tiếp), "Sân bay" và "Ga tàu" với hai công trình ở ngoại ô — kèm nhãn tiến độ trong ngày của HV: với chủ đề chưa chuyển sang câu chuyện 3D nhãn "Hôm nay {x}/3", x là số tình huống khác nhau của chủ đề HV đã hoàn thành trong ngày theo giờ Việt Nam (AC-10.6); với chủ đề đã chuyển nhãn "Hôm nay {k}/{n}" của AC-14.1 — kể cả "Hôm nay 0/3", "Hôm nay 0/4" hay "Hôm nay 0/5"; "Sân bay" mang nhãn của chủ đề 9, "Ga tàu" nhãn của chủ đề 8, hai nhãn độc lập với nhau (Sửa 2026-11-30, V26-64) —, không chồng lên tên lơ lửng nào khác theo quy tắc của 019 AC-4.6, trong đó các công trình chủ đề đứng sau 6 công trình #1 – #6 của 019 và công trình #7 của 021 trong thứ tự nâng tên, theo thứ tự #8 – #16 của §7.
- AC-2.3: WHEN HV chạm hoặc nhấp một công trình chủ đề trên S26 — kể cả "Sân bay", "Ga tàu" và mọi phần chọn được của công trình (§7 bảng "Diện mạo công trình chủ đề"), không gồm vật trên sân trước (AC-22.4; Sửa 2026-12-03, V26-71) — mà không kéo quá 10 px THE SYSTEM SHALL cho nhân vật của HV đi tới điểm trước cửa của công trình đó và làm nổi bật công trình trong lúc đi theo 019 AC-12.6, rồi — khi nhân vật tới nơi, hoặc ngay khi nhân vật đã đứng tại đó — mở ngay S31 của chủ đề khi chủ đề đã chuyển sang câu chuyện 3D, hoặc S29 của chủ đề khi chưa chuyển (REQ-27) — "Sân bay" mở màn hình của chủ đề 9 "Sân bay", "Ga tàu" mở màn hình của chủ đề 8 "Ga tàu" (Sửa 2026-11-30, V26-64) —, không qua màn hình đang tải hay sảnh chờ.
- AC-2.4: THE SYSTEM SHALL có mỗi công trình chủ đề #8 – #16 (§7) là một mục của danh sách tương đương (019 AC-11.1) của S26 — không có thẻ 2D nào (Sửa 2026-12-04, V26-96; trước đó: và một thẻ của bản 2D, 019 AC-11.3) —, đứng sau 6 công trình #1 – #6 của 019 và công trình #7 của 021 và trước các công trình #17 – #19 (024, 019 V26-69, V26-70) theo thứ tự của §7 (Sửa 2026-12-03), gồm tên lơ lửng của công trình, mô tả ngắn của §7 và nhãn tiến độ của AC-2.2, trong đó chọn mục đó mở ngay màn hình của AC-2.3 — S31 với chủ đề đã chuyển sang câu chuyện 3D, S29 với chủ đề chưa chuyển, mục "Sân bay" với chủ đề 9 và "Ga tàu" với chủ đề 8 (Sửa 2026-11-30, V26-64) — mà không cần nhân vật đi tới.
- AC-2.5: WHEN S26 mở do HV quay lại từ S29 (AC-3.6) hoặc từ S31 (AC-14.5, AC-14.6, AC-20.4) THE SYSTEM SHALL đặt nhân vật của HV đứng tại điểm trước cửa của công trình của chủ đề của màn hình đó — "Ga tàu" (#16) với chủ đề 8, "Sân bay" (#15) với chủ đề 9, kể cả khi màn hình đó được mở qua đường dẫn trực tiếp (Sửa 2026-11-30, V26-64; trước đó: với chủ đề "Ga tàu & sân bay" là công trình HV đã chạm, "Sân bay" khi mở qua đường dẫn) —, quay lưng về phía cửa, ở góc nhìn ban đầu của 019 (mức phóng to 50 %, nhân vật ở giữa cửa sổ), hiển thị nhãn tiến độ mới nhất (AC-2.2) của mọi công trình chủ đề và đặt tiêu điểm vào công trình đó — hoặc vào mục của danh sách tương đương khi S29 hay S31 được mở từ đó (Sửa 2026-12-04, V26-96: không còn thẻ của bản 2D).
- AC-2.6: WHEN HV mở menu "Chỉ đường" (019 REQ-14) THE SYSTEM SHALL hiển thị dòng nhóm "Giao tiếp" — dòng thứ 5 trong 8 dòng trên cùng của menu theo 019 §7 "Điểm đến chỉ đường" (Khu trò chơi, Cửa hàng, Công viên, Số may mắn, Giao tiếp, Chùa, Nhà sinh hoạt cộng đồng, Trang trại bò sữa), với biểu tượng 3D là công trình "Nhà hàng" và tên ngắn "Giao tiếp" —, và khi HV mở nhóm đó theo cách mở dòng nhóm của 019 (019 AC-14.3, AC-14.4) hiển thị đúng 9 dòng con theo thứ tự: 7 dòng chủ đề 1 – 7 theo thứ tự của §7, mỗi dòng có biểu tượng 3D vẽ từ chính công trình chủ đề đó và tên ngắn là tên chủ đề ("Nhà hàng" … "Ngân hàng & bưu điện"), rồi "Ga tàu" và "Sân bay" của REQ-24, mọi biểu tượng theo đúng quy tắc của 019 AC-14.7, AC-14.8, và chứa đủ 9 dòng con không cần cuộn ở mọi cửa sổ rộng 360 – 1920 px và cao 640 – 1080 px (Sửa 2026-12-03, V26-69, V26-90; trước đó: 9 dòng trên cùng của menu — 5 của 019, "Số may mắn", #7 "Phố giao tiếp", #8 "Sân bay", #9 "Ga tàu").
- AC-2.7: WHEN HV chọn một dòng chủ đề 1 – 7 trong nhóm "Giao tiếp" của menu "Chỉ đường" THE SYSTEM SHALL đóng menu, đặt dấu đích tại điểm trước cửa của công trình chủ đề đó, làm nổi bật công trình trong lúc nhân vật đi tới như điểm đến loại công trình "Cửa hàng" của 019 (019 AC-15.1), và khi tới nơi dừng nhân vật, quay nhân vật về phía cửa mà không mở S29, S30 hay S31 (019 AC-15.3), để lần chạm công trình đó kế tiếp mở ngay màn hình của AC-2.3, trong đó chính dòng nhóm "Giao tiếp" chỉ mở hoặc đóng các dòng con của nó, không cho nhân vật đi, không đặt dấu đích và không làm nổi bật công trình nào (Sửa 2026-12-03, V26-69, V26-90; trước đó: dòng "Phố giao tiếp" đưa nhân vật tới điểm đầu phố trước biển hiệu "Phố giao tiếp" như một điểm đến loại địa điểm).
- AC-2.8: THE SYSTEM SHALL đặt mỗi công trình chủ đề trong thị trấn sao cho, ở tốc độ đi của nhân vật theo 019 AC-12.7, quãng đường từ điểm xuất phát giữa quảng trường tới điểm trước cửa của công trình chủ đề xa nhất trong thị trấn mất không quá 12 giây — "Sân bay" và "Ga tàu" ở ngoại ô theo AC-23.6 (Sửa 2026-12-03, V26-69; trước đó: không quá 8 giây tới công trình xa nhất trên Phố giao tiếp).
- AC-2.9: IF nhân vật của HV được đưa tới điểm đến "Phố giao tiếp" cũ — "Đi tới" của một nhiệm vụ Phố giao tiếp đã lưu của 023 hay một yêu cầu cũ khác tới điểm đến đó — THEN THE SYSTEM SHALL cho nhân vật đi tới điểm trước cửa của công trình "Khách sạn" (#9) và tới nơi thì dừng mà không mở S29, S30 hay S31 nào (Mới 2026-12-03, V26-69 — Phố giao tiếp và điểm đầu phố không còn).
- AC-2.10: THE SYSTEM SHALL quay mặt trước của mỗi công trình chủ đề trong thị trấn — cùng cửa ra vào, điểm trước cửa, sân trước và mọi vật trên sân trước — về phía nam, tức về phía người xem ở góc nhìn của 019, trừ "Nhà hàng" (#8) quay mặt trước về phía đông, về phía công viên trung tâm, với sân trước chạy về phía đông tới con phố, giống nhau cho mọi HV và mọi workspace (Mới 2026-12-03, V26-76, V26-81, V26-87 — V26-76 quay các công trình về trung tâm, V26-81 rút lại, V26-87 chỉ quay Nhà hàng).

### REQ-3: Topic index of a topic not yet in 3D — Màn hình chủ đề S29 (chủ đề chưa chuyển sang câu chuyện 3D)

<!-- Story: US-1, US-5, US-6, US-16 · Priority: P1 · Screens: S29, S30, S26 · Sửa 2026-11-26 (V26-58): S29 thôi hiển thị · Sửa 2026-11-29 (V26-59, V26-61): AC-3.1 – AC-3.6 — S29 lại là màn hình chủ đề (nhân vật bên trái, danh sách tình huống bên phải, trạng thái "Hôm nay"), chỉ cho chủ đề chưa chuyển sang câu chuyện 3D -->

> V26-55 / V26-60: S29 của chủ đề Nhà hàng mở S31 (AC-14.2).
> V26-59: V26-58 (S29 thôi hiển thị, cuộc hội thoại rẽ nhánh) bị rút lại — S29 là màn hình chủ đề, mỗi lần học một tình
> huống trên S30, trạng thái "Hôm nay" của từng tình huống về 0 lúc 00:00 giờ Việt Nam.
> V26-61: REQ-3 chỉ áp dụng cho chủ đề chưa chuyển sang câu chuyện 3D (REQ-27); S29 của chủ đề đã chuyển mở S31 (AC-14.2).
> V26-63 / V26-64 (2026-11-30): mọi chủ đề đã chuyển (bảng "Lộ trình chuyển sang câu chuyện 3D", §7) — S29 hiện không hiển thị
> cho chủ đề nào; REQ-3 được giữ làm quy tắc cho chủ đề chưa chuyển (AC-27.3) và mọi lần mở S29 được kiểm thử theo AC-14.2.
> V26-96 (2026-12-04): trang S29 đã bị gỡ khỏi sản phẩm — đường dẫn S29 hiển thị S31 tại chính địa chỉ đó (AC-14.2); REQ-3 chỉ còn
> là lịch sử và quy tắc cho một lần đổi spec sau này đưa S29 trở lại (AC-27.3).

- AC-3.1: WHEN S29 của một chủ đề chưa chuyển sang câu chuyện 3D mở THE SYSTEM SHALL hiển thị ở thanh trên nút "Quay lại" và tên chủ đề (§7), hình minh họa nơi chốn của chủ đề làm nền, nhân vật chibi của HV (nhân vật đã lưu theo 011 với mọi trang bị đang mặc, hoặc nhân vật mặc định của 011) kèm tên tiếng Trung của chủ đề bằng chữ Hán giản thể với pinyin có dấu thanh và mô tả ngắn của chủ đề, và danh sách "Các tình huống" gồm dòng "Hôm nay đã hoàn thành {x}/3 tình huống" (AC-10.6), đúng 3 tình huống của chủ đề theo thứ tự của §7 và dòng "Trạng thái "Hôm nay" được làm mới lúc 00:00 mỗi ngày."
- AC-3.2: THE SYSTEM SHALL hiển thị ở mỗi tình huống của danh sách số thứ tự k (1 – 3) — một dấu đã xong thay cho số khi tình huống đã hoàn thành hôm nay —, tên tình huống, tên tiếng Trung kèm pinyin, nhãn cấp "HSK {n}", dòng "Vai của bạn: {vai của HV}", mục tiêu của tình huống (§7), trạng thái "Hôm nay: Đã hoàn thành" hoặc "Hôm nay: Chưa học" (AC-10.6) và — khi HV đã từng hoàn thành tình huống — "Lần tốt nhất: {b} lỗi" (REQ-10), nhận ra được không chỉ dựa vào màu.
- AC-3.3: THE SYSTEM SHALL hiển thị ở mỗi tình huống nút "Bắt đầu" khi tình huống "Hôm nay: Chưa học" hoặc nút "Học lại" khi "Hôm nay: Đã hoàn thành", và cho HV bắt đầu mọi tình huống theo bất kỳ thứ tự nào, bao nhiêu lần cũng được, không khóa tình huống nào.
- AC-3.4: WHEN HV chọn "Bắt đầu" hoặc "Học lại" ở một tình huống THE SYSTEM SHALL mở S30 của tình huống đó với một lần học mới từ câu đầu tiên (REQ-5).
- AC-3.5: THE SYSTEM SHALL đặt nhân vật của HV cùng tên tiếng Trung và mô tả của chủ đề bên trái và danh sách "Các tình huống" bên phải, cùng trải hết chiều rộng cửa sổ, khi cửa sổ rộng từ 1024 px, và đặt nhân vật cùng tên tiếng Trung và mô tả phía trên, danh sách theo thứ tự 1 – 3 phía dưới khi cửa sổ hẹp hơn 1024 px.
- AC-3.6: WHEN HV chọn "Quay lại" trên S29 (kể cả khi S29 được mở qua đường dẫn trực tiếp), hoặc dùng thao tác quay lại của trình duyệt / điện thoại khi S29 được mở từ S26 THE SYSTEM SHALL mở S26 "Giải trí" (019) theo AC-2.5.

### REQ-4: Scene player layout — Bố cục màn hình tình huống (S30)

<!-- Story: US-1 · Priority: P1 · Screens: S30, S10 (011) · Sửa 2026-11-26 (V26-58): AC-4.1 – AC-4.3 · Sửa 2026-11-29 (V26-59): AC-4.1 – AC-4.3 trở lại nội dung trước V26-58 — S30 là một tình huống -->

> V26-55: S30 chỉ còn dùng cho 21 tình huống của chủ đề 2 – 8 (AC-14.2); bố cục của câu chuyện Nhà hàng là S31 (REQ-15 – REQ-18).
> V26-59 / V26-61: S30 lại là màn hình của một tình huống (một lần học = một tình huống), chỉ dùng cho tình huống của chủ đề chưa chuyển sang câu chuyện 3D (REQ-27); S30 của tình huống thuộc chủ đề đã chuyển mở S31 (AC-14.2).
> V26-63 / V26-64: mọi chủ đề đã chuyển — S30 hiện không hiển thị cho tình huống nào; REQ-4, REQ-9, REQ-10, REQ-13 được giữ làm quy tắc cho chủ đề chưa chuyển (AC-27.3) và mọi lần mở S30 được kiểm thử theo AC-14.2 (S30 của tình huống 8.2 mở S31 của chủ đề 8 "Ga tàu" — AC-27.6).
> V26-96 (2026-12-04): trang S30 đã bị gỡ khỏi sản phẩm — đường dẫn S30 chuyển sang S31 của chủ đề (AC-14.2); REQ-4 chỉ còn là
> lịch sử và quy tắc cho một lần đổi spec sau này đưa S30 trở lại (AC-27.3).

- AC-4.1: WHEN S30 của một tình huống mở THE SYSTEM SHALL hiển thị ở thanh trên nút "Quay lại", dòng "{tên tình huống} · {tên chủ đề}", tiến độ "Lượt {i}/{n}" — n là số lượt của HV trong tình huống, i là số thứ tự của lượt HV đầu tiên chưa được trả lời đúng, hoặc n khi mọi lượt đã được trả lời đúng — và các công tắc "Pinyin", "Nghĩa" (REQ-7) và "Tự động đọc" (REQ-8).
- AC-4.2: THE SYSTEM SHALL hiển thị trên S30 một cảnh 2D gồm hình minh họa nơi chốn của chủ đề (§7) làm nền, nhân vật chibi của HV (nhân vật đã lưu theo 011 với mọi trang bị đang mặc, hoặc nhân vật mặc định của 011) đứng bên trái kèm nhãn "Bạn · {vai của HV}", và nhân vật kia của tình huống đứng bên phải kèm nhãn "{vai} · {tên vai bằng chữ Hán} {pinyin}" (ví dụ "Phục vụ · 服务员 fúwùyuán").
- AC-4.3: THE SYSTEM SHALL hiển thị bối cảnh của tình huống (§7) ở đầu dòng hội thoại, rồi mỗi câu đã tới trong một bong bóng theo thứ tự kịch bản — câu của nhân vật kia ở bên trái, câu của HV ở bên phải — tự cuộn để câu mới nhất và các phương án đang chờ luôn nhìn thấy được, và cho HV cuộn lên xem lại mọi câu đã qua của lần học đó.
- AC-4.4: THE SYSTEM SHALL đặt cảnh 2D bên trái và dòng hội thoại cùng các phương án bên phải, cùng trải hết chiều rộng cửa sổ, khi cửa sổ rộng từ 1024 px, và đặt cảnh 2D phía trên (cao 25 – 40 % chiều cao cửa sổ), dòng hội thoại ở giữa và các phương án ở cạnh dưới cửa sổ khi cửa sổ hẹp hơn 1024 px.
- AC-4.5: IF không tải được nhân vật đã lưu của HV hoặc hình minh họa nơi chốn THEN THE SYSTEM SHALL vẫn mở tình huống — với nhân vật mặc định của 011, hoặc một nền trơn thay cho hình minh họa — và giữ mọi chức năng của S30.

### REQ-5: Turn-by-turn dialogue — Hội thoại theo lượt

<!-- Story: US-1, US-15 · Priority: P1 · Screens: S30, S31 · Sửa 2026-11-26 (V26-58): AC-5.1, AC-5.2, AC-5.4 · Sửa 2026-11-29 (V26-59): AC-5.1, AC-5.2, AC-5.4 trở lại nội dung trước V26-58 · Sửa 2026-12-04 (V26-97 Q5): AC-5.3 — chặng bắt đầu khi câu đầu tiên hiển thị -->

> V26-55 / V26-61: REQ-5 áp dụng cho S30 và — theo AC-17.5, trừ AC-5.4 — cho mỗi chặng của câu chuyện 3D của mọi chủ đề đã chuyển trên S31.

- AC-5.1: WHEN một lần học bắt đầu THE SYSTEM SHALL hiển thị lần lượt các câu của kịch bản tình huống (§7) theo đúng thứ tự, mỗi câu gồm chữ Hán giản thể và — theo các công tắc của REQ-7 — pinyin có dấu thanh và nghĩa tiếng Việt, và dừng ở mỗi lượt của HV cho tới khi HV chọn đúng câu trả lời của lượt đó.
- AC-5.2: WHEN tới một lượt của HV trên S30 hay trong một chặng của S31 THE SYSTEM SHALL hiển thị lời nhắc tiếng Việt của lượt đó (khi kịch bản có — §7) và đúng 3 phương án trả lời của lượt (1 câu đúng, 2 câu sai), mỗi phương án là một nút gồm chữ Hán và — theo công tắc — pinyin và nghĩa, với thứ tự 3 phương án được xáo ngẫu nhiên ở mỗi lần học.
- AC-5.3: WHEN câu kế tiếp của kịch bản là câu của nhân vật kia THE SYSTEM SHALL hiển thị câu đó 0,8 – 1,5 giây sau khi câu trước xuất hiện — câu đầu tiên của kịch bản thì ngay khi lần học bắt đầu — hoặc, khi "Tự động đọc" đang bật và thiết bị có giọng đọc tiếng Trung Phổ thông, ngay sau khi câu trước được đọc xong, trong đó trên S31 một chặng được coi là bắt đầu khi câu đầu tiên của chặng hiển thị, nên khoảng chờ ngắn giữa lúc nhân vật của HV tới điểm gặp (AC-16.2) và câu đầu tiên không tính vào khoảng 0,8 – 1,5 giây (Sửa 2026-12-04, V26-97 Q5).
- AC-5.4: WHEN câu cuối của kịch bản (§7) đã hiển thị THE SYSTEM SHALL hiển thị nút "Xem tổng kết" ở chỗ của các phương án.
- AC-5.5: THE SYSTEM SHALL không kết thúc lần học là "thất bại", không giới hạn thời gian của lượt hay của lần học, và không giới hạn số lần HV chọn trong một lượt ngoài việc phương án đã chọn sai không chọn lại được (AC-6.2).

### REQ-6: Choosing a reply, hints and mistakes — Chọn câu trả lời, gợi ý và lỗi

<!-- Story: US-1, US-2 · Priority: P1 · Screens: S30 -->

> V26-55 / V26-61: REQ-6 áp dụng cho S30 và — theo AC-17.5 — cho mỗi lượt của câu chuyện 3D của mọi chủ đề đã chuyển trên S31.
> V26-59: lượt chọn việc và lượt hỏi thêm của V26-58 không còn (REQ-26); REQ-6 áp dụng cho mọi lượt của HV.

- AC-6.1: WHEN HV chọn phương án đúng của một lượt THE SYSTEM SHALL đánh dấu phương án đó "Đúng" bằng một dấu hiệu nhìn thấy được không chỉ dựa vào màu trong 0,5 – 1 giây và bỏ khung gợi ý (nếu có), rồi thêm câu đó vào dòng hội thoại là câu của HV, bỏ các phương án của lượt và tiếp tục kịch bản theo AC-5.3.
- AC-6.2: WHEN HV chọn một phương án sai THE SYSTEM SHALL đánh dấu phương án đó "Chưa đúng" bằng một dấu hiệu nhìn thấy được không chỉ dựa vào màu, không cho chọn lại phương án đó trong lượt này, hiển thị khung gợi ý gồm tiêu đề "Chưa đúng" và gợi ý tiếng Việt riêng của phương án đó (§7), và giữ các phương án còn lại để HV chọn tiếp.
- AC-6.3: WHEN HV chọn phương án sai thứ hai trong cùng một lượt THE SYSTEM SHALL thay nội dung khung gợi ý bằng gợi ý của phương án vừa chọn, để lại đúng một phương án còn chọn được.
- AC-6.4: THE SYSTEM SHALL tính mỗi lần HV chọn một phương án sai là một lỗi của lần học — nhiều nhất 2 lỗi mỗi lượt — và cho HV đi tiếp như nhau dù có bao nhiêu lỗi.
- AC-6.5: WHILE phương án đúng của một lượt đã được chọn THE SYSTEM SHALL bỏ qua mọi lần chạm hay phím tiếp theo vào các phương án của lượt đó, để mỗi lượt có đúng một câu trả lời của HV trong dòng hội thoại và không có lỗi nào được tính thêm.

### REQ-7: Pinyin and meaning — Hiện / ẩn pinyin và nghĩa tiếng Việt

<!-- Story: US-3 · Priority: P1 (AC-7.3: P2) · Screens: S30 -->

> V26-55 / V26-61: REQ-7 áp dụng cho S30 và — theo AC-17.5 — cho bong bóng, "Lịch sử hội thoại" và phương án của S31 ở mọi chủ đề đã chuyển.

- AC-7.1: THE SYSTEM SHALL hiển thị pinyin ngay dưới chữ Hán của mọi câu trong dòng hội thoại và mọi phương án chỉ khi công tắc "Pinyin" bật, và nghĩa tiếng Việt dưới câu hay phương án đó chỉ khi công tắc "Nghĩa" bật, áp dụng ngay khi HV đổi công tắc cho mọi câu đã hiển thị và mọi phương án đang chờ.
- AC-7.2: WHEN HV mở S30 hoặc S31 lần đầu trên một thiết bị THE SYSTEM SHALL bật sẵn "Pinyin" và tắt sẵn "Nghĩa", và ở các lần mở S30 hay S31 sau trên thiết bị đó dùng lựa chọn gần nhất của HV — chung cho mọi tình huống và mọi câu chuyện 3D.
- AC-7.3: WHILE công tắc "Nghĩa" tắt THE SYSTEM SHALL hiển thị ở mỗi câu của dòng hội thoại nút "Xem nghĩa" để hiện nghĩa tiếng Việt của riêng câu đó mà không đổi công tắc.

### REQ-8: Listening with the device voice — Nghe bằng giọng đọc của thiết bị

<!-- Story: US-3 · Priority: P1 (AC-8.6: P2) · Screens: S30 -->

> V26-55: REQ-8 áp dụng cho S30 và — theo AC-17.5 — cho bong bóng, câu nối và "Lịch sử hội thoại" của S31; "Nghe" của phương án trên S31 theo AC-18.2.
> V26-59: không còn phần mở đầu, câu chuyển, lượt chọn việc, lượt hỏi thêm hay phần kết chung (REQ-25, REQ-26); REQ-8 áp dụng cho mọi câu của tình huống trên S30 và mọi câu, câu nối của câu chuyện trên S31.

- AC-8.1: WHERE thiết bị có giọng đọc tiếng Trung Phổ thông THE SYSTEM SHALL hiển thị ở mỗi câu của dòng hội thoại nút "Nghe" (đọc chữ Hán của câu ở tốc độ bình thường) và nút "Nghe chậm" (đọc ở tốc độ bằng 0,6 lần tốc độ bình thường), dùng giọng đọc tiếng Trung Phổ thông của chính thiết bị — ưu tiên giọng của Trung Quốc đại lục, không bao giờ dùng giọng tiếng Quảng Đông.
- AC-8.2: WHEN HV chọn "Nghe" hoặc "Nghe chậm" khi một câu khác đang được đọc THE SYSTEM SHALL dừng câu đang đọc rồi đọc câu vừa chọn, để mỗi lúc chỉ có một câu được đọc.
- AC-8.3: WHILE công tắc "Tự động đọc" bật và thiết bị có giọng đọc tiếng Trung Phổ thông THE SYSTEM SHALL tự đọc ở tốc độ bình thường mỗi câu mới của nhân vật kia ngay khi câu đó xuất hiện và câu HV vừa chọn đúng ngay khi câu đó được thêm vào dòng hội thoại, với công tắc này bật sẵn ở lần mở S30 hay S31 đầu tiên trên thiết bị và giữ lựa chọn gần nhất của HV trên thiết bị đó, chung cho S30 và S31.
- AC-8.4: IF thiết bị không có giọng đọc tiếng Trung Phổ thông THEN THE SYSTEM SHALL không hiển thị "Nghe", "Nghe chậm" và "Tự động đọc", hiển thị trên S30 hoặc S31 dòng "Thiết bị của bạn chưa có giọng đọc tiếng Trung, nên chỉ hiển thị chữ." và vẫn cho HV học trọn tình huống hay câu chuyện bằng chữ.
- AC-8.5: WHEN HV chọn một phương án, chọn "Xem tổng kết" hoặc rời S30 hay S31 THE SYSTEM SHALL dừng ngay câu đang được đọc (nếu có) và chỉ đọc tiếp theo AC-8.2 hoặc AC-8.3.
- AC-8.6: IF việc đọc một câu thất bại THEN THE SYSTEM SHALL hiển thị cạnh câu đó "Không đọc được câu này. Hãy thử lại." và vẫn cho HV học tiếp.

### REQ-9: End-of-situation review — Tổng kết tình huống (S30)

<!-- Story: US-4 · Priority: P1 · Screens: S30, S29 · Sửa 2026-11-26 (V26-58): AC-9.1 – AC-9.3, AC-9.5 · Sửa 2026-11-29 (V26-59): AC-9.1 – AC-9.3, AC-9.5 trở lại "Tổng kết" của một tình huống (trước V26-58) -->

> V26-55 / V26-61: REQ-9 chỉ áp dụng cho tình huống của chủ đề chưa chuyển sang câu chuyện 3D; tổng kết câu chuyện theo REQ-20.
> V26-63 / V26-64: hiện không có chủ đề chưa chuyển (xem ghi chú ở REQ-4).
> V26-59: "Tổng kết" của lần ghé (V26-58) không còn; mỗi tình huống có "Tổng kết" riêng.

- AC-9.1: WHEN HV chọn "Xem tổng kết" THE SYSTEM SHALL hiển thị trên S30 phần "Tổng kết" gồm dòng "Bạn đã hoàn thành tình huống {tên tình huống}!", dòng "Số lỗi lần này: {k}" và dòng "Lần tốt nhất: {b} lỗi" tính cả lần học này (REQ-10).
- AC-9.2: THE SYSTEM SHALL hiển thị trong "Tổng kết" mục "Câu mẫu" gồm, theo thứ tự kịch bản, câu trả lời đúng của mọi lượt của HV, mỗi câu kèm câu của nhân vật kia đứng ngay trước nó trong kịch bản (nếu có) với tên vai, trong đó mọi câu đều có chữ Hán, pinyin và nghĩa tiếng Việt không phụ thuộc công tắc của REQ-7.
- AC-9.3: THE SYSTEM SHALL hiển thị trong "Tổng kết" mục "Từ mới" gồm 5 – 10 từ của tình huống theo thứ tự của §7, mỗi từ có chữ Hán, pinyin và nghĩa tiếng Việt.
- AC-9.4: WHERE thiết bị có giọng đọc tiếng Trung Phổ thông THE SYSTEM SHALL hiển thị nút "Nghe" ở mỗi câu của "Câu mẫu" và mỗi từ của "Từ mới", đọc theo AC-8.1 và AC-8.2.
- AC-9.5: THE SYSTEM SHALL hiển thị trong "Tổng kết" nút "Học lại" (một lần học mới của cùng tình huống từ câu đầu tiên, thứ tự phương án được xáo lại), nút "Tình huống tiếp theo" (mở S30 của tình huống kế tiếp của chủ đề — chỉ khi đây là tình huống 1 hoặc 2) và nút "Về chủ đề" (mở S29 của chủ đề).

### REQ-10: Progress — Tiến độ của HV

<!-- Story: US-5, US-16 · Priority: P1 (AC-10.3: P2) · Screens: S29, S30, S26 · Sửa 2026-11-26 (V26-58): AC-10.1 – AC-10.5 · Sửa 2026-11-29 (V26-59): AC-10.1 – AC-10.5 trở lại tiến độ theo lần học một tình huống, thêm trạng thái "Hôm nay"; mới AC-10.6 -->

> V26-55 / V26-61: REQ-10 chỉ áp dụng cho tình huống của chủ đề chưa chuyển sang câu chuyện 3D; tiến độ câu chuyện theo REQ-19 (tiến độ tình huống đã ghi của chủ đề vừa chuyển: AC-27.4).
> V26-63 / V26-64: hiện không có chủ đề chưa chuyển (xem ghi chú ở REQ-4); tiến độ tình huống đã ghi được giữ theo AC-27.4.
> V26-59: tiến độ ghi theo lần học một tình huống như trước V26-58, thêm trạng thái "Hôm nay" theo ngày giờ Việt Nam; mọi lần hoàn thành và "Lần tốt nhất" đã ghi (kể cả trong thời gian V26-58) được giữ nguyên.

- AC-10.1: WHEN câu cuối của kịch bản hiển thị trong một lần học THE SYSTEM SHALL ghi nhận cho HV một lần hoàn thành tình huống đó cùng số lỗi của lần học và ngày theo giờ Việt Nam của lần ghi nhận, đánh dấu tình huống "Hôm nay: Đã hoàn thành" cho ngày đó, đặt "Lần tốt nhất" bằng số lỗi nhỏ nhất của mọi lần hoàn thành tình huống đó — kể cả các lần đã ghi trước V26-59 —, và không bao giờ xóa "Lần tốt nhất" của một tình huống đã hoàn thành.
- AC-10.2: IF HV rời S30 — bằng "Quay lại", thao tác quay lại, "Rời đi", tải lại, đóng ứng dụng hay đăng xuất — trước khi câu cuối của kịch bản hiển thị THEN THE SYSTEM SHALL không ghi nhận gì về lần học đó, giữ nguyên trạng thái "Hôm nay" và "Lần tốt nhất" trước đó, và bắt đầu lần mở S30 kế tiếp bằng một lần học mới từ câu đầu tiên.
- AC-10.3: WHEN HV chọn "Quay lại" trên S30 sau khi đã chọn đúng ít nhất một lượt và trước khi câu cuối của kịch bản hiển thị THE SYSTEM SHALL hiển thị hộp "Rời tình huống?" với dòng "Lần học này sẽ không được lưu." và hai nút "Ở lại", "Rời đi", và chỉ mở S29 khi HV chọn "Rời đi".
- AC-10.4: THE SYSTEM SHALL hiển thị cùng một tiến độ của HV — trạng thái "Hôm nay" và "Lần tốt nhất" của từng tình huống, dòng "Hôm nay đã hoàn thành {x}/3 tình huống" và nhãn "Hôm nay {x}/3" — trên mọi thiết bị của HV từ lần mở hoặc tải lại kế tiếp của S26, S29 hay S30.
- AC-10.5: IF không lưu được kết quả của một lần hoàn thành THEN THE SYSTEM SHALL vẫn cho xem "Tổng kết", hiển thị "Chưa lưu được kết quả lần này. Đang thử lại…", tự thử lại trong lúc S30 còn mở và bỏ dòng đó ngay khi lưu được.
- AC-10.6: WHEN tới 00:00:00 giờ Việt Nam theo thời gian của hệ thống THE SYSTEM SHALL tính mọi tình huống của HV là "Hôm nay: Chưa học" và x của dòng "Hôm nay đã hoàn thành {x}/3 tình huống" và của nhãn "Hôm nay {x}/3" là 0 cho ngày mới — hiển thị từ lần mở hoặc tải lại kế tiếp của S26, S29 hay S30 —, chỉ tính vào ngày mới các lần hoàn thành được ghi nhận từ 00:00:00 của ngày đó, và giữ nguyên "Lần tốt nhất" của mọi tình huống.

### REQ-11: Built-in content — Nội dung cố định 9 chủ đề (tình huống của chủ đề 2 – 8; câu chuyện 3D: Nhà hàng 5 chặng, Khách sạn 5 chặng, Sân bay 4 chặng, chủ đề 3 – 8 mỗi chủ đề 3 chặng)

<!-- Story: US-6, US-15 · Priority: P1 · Screens: S30, S31, T23–T28 · Sửa 2026-11-26 (V26-58): AC-11.1 – AC-11.4; mới AC-11.9, AC-11.10 · Sửa 2026-11-29 (V26-59, V26-61): AC-11.1 – AC-11.4 trở lại nội dung trước V26-58 (AC-11.1 thêm câu chuyện của chủ đề 2 – 8); AC-11.9, AC-11.10 thôi áp dụng; mới AC-11.11, AC-11.12 (theo trả lời của chủ dự án 2026-11-29: thứ tự chặng chủ đề 8 là 8.1 → 8.3 → 8.2, cho phép chỉnh sửa tối thiểu câu tiếng Trung khi nối) · Sửa 2026-11-30 (V26-62 – V26-64): AC-11.1, AC-11.11, AC-11.12 — 9 chủ đề, Khách sạn 5 chặng, Ga tàu và Sân bay tách riêng, đọc soát là điều kiện phát hành; mới AC-11.13, AC-11.14 -->

> V26-55: chủ đề Nhà hàng là một câu chuyện 5 chặng thay cho 3 tình huống (AC-11.1, AC-11.6, AC-11.8).
> V26-59: cuộc hội thoại rẽ nhánh của V26-58 không còn — 21 tình huống trở lại kịch bản riêng, có lời chào và lời chào
> tạm biệt của chính chúng (AC-11.2); không có phần mở đầu, câu chuyển hay phần kết chung (AC-11.9, AC-11.10).
> V26-61: câu chuyện 3D của mỗi chủ đề 2 – 8 = 3 tình huống của chủ đề nối thành 3 chặng, giữ nguyên câu chữ, chỉ thêm
> đoạn nối (AC-11.11, AC-11.12).
> V26-62 – V26-64: Khách sạn 5 chặng (thêm 2 chặng mới), chủ đề 8 "Ga tàu" 3 chặng (8.1, 8.3 và 1 chặng mới), chủ đề 9
> "Sân bay" 4 chặng (8.2 và 3 chặng mới) — bảng "Câu chuyện Khách sạn", "Câu chuyện Ga tàu", "Câu chuyện Sân bay" và
> "Kịch bản các chặng mới" (§7); chủ đề 3 – 7 giữ AC-11.11 (AC-11.13, AC-11.14).

- AC-11.1: THE SYSTEM SHALL cung cấp đúng 9 chủ đề với tên, tên tiếng Trung và mô tả ngắn của bảng "Chủ đề và tình huống" (§7) — mỗi chủ đề 2 – 8 đúng 3 tình huống với tên, tên tiếng Trung, cấp HSK, vai, mục tiêu và trình tự hoạt động của bảng đó; mỗi chủ đề đúng một câu chuyện 3D: Nhà hàng 5 chặng của bảng "Câu chuyện Nhà hàng", Khách sạn 5 chặng của bảng "Câu chuyện Khách sạn", chủ đề 3 – 7 mỗi chủ đề 3 chặng là 3 tình huống của nó (AC-11.11), chủ đề 8 "Ga tàu" 3 chặng của bảng "Câu chuyện Ga tàu", chủ đề 9 "Sân bay" (không có tình huống riêng) 4 chặng của bảng "Câu chuyện Sân bay" (§7) —, giống nhau cho mọi workspace và mọi HV (Sửa 2026-11-30, V26-62 – V26-64; trước đó: 8 chủ đề, chủ đề 2 – 8 mỗi chủ đề 3 chặng).
- AC-11.2: THE SYSTEM SHALL có cho mỗi tình huống của chủ đề 2 – 8 một bối cảnh 1 – 2 câu tiếng Việt và một kịch bản 6 – 12 câu, trong đó 3 – 6 lượt của HV, theo đúng trình tự hoạt động của tình huống (§7), mỗi câu và mỗi phương án có chữ Hán giản thể, pinyin có dấu thanh và nghĩa tiếng Việt.
- AC-11.3: THE SYSTEM SHALL có ở mỗi lượt của HV đúng 3 phương án khác nhau — 1 câu đúng và 2 câu sai rõ ràng trong tình huống, mỗi câu sai thuộc một trong các loại sai nghĩa, không lịch sự, không hợp tình huống hoặc sai ngữ pháp thường gặp —, mỗi câu sai có gợi ý tiếng Việt riêng nói vì sao chưa đúng mà không chép nguyên câu đúng, và có lời nhắc tiếng Việt ở mọi lượt của HV không đứng ngay sau một câu của nhân vật kia.
- AC-11.4: THE SYSTEM SHALL chỉ dùng trong câu của nhân vật kia và câu trả lời đúng của một tình huống hay một chặng cấp HSK n — kể cả câu nối của đoạn nối ngay trước chặng đó — những từ thuộc danh mục từ vựng HSK 1 – n của chuẩn HSK 9 cấp hoặc có trong "Từ mới" của tình huống hay chặng đó, chỉ dùng điểm ngữ pháp thuộc HSK 1 – n, và chỉ dùng trong câu sai những từ thuộc HSK 1 – n hoặc đã có trong tình huống hay câu chuyện.
- AC-11.5: THE SYSTEM SHALL viết pinyin của mọi câu, phương án và từ theo "Quy tắc pinyin" của §7 — viết liền theo từ, viết hoa chữ cái đầu câu và tên riêng, dấu câu Latinh tương ứng, ghi biến điệu của 一 và 不, không ghi biến điệu thanh 3, thanh nhẹ không dấu.
- AC-11.6: THE SYSTEM SHALL dùng cho chặng 1 "Vào quán và gọi món" của câu chuyện Nhà hàng (trước V26-55 là tình huống "Gọi món") đúng nguyên văn kịch bản tham chiếu của §7 — cấp, vai, bối cảnh, mọi câu, phương án, gợi ý và từ mới.
- AC-11.7: THE SYSTEM SHALL không cung cấp cho GV hay HV cách thêm, sửa, ẩn, xóa hay sắp xếp lại chủ đề, tình huống, câu, phương án, gợi ý hay từ mới, và không hiển thị nội dung Giao tiếp hằng ngày trên bất kỳ màn hình GV nào, kể cả Kho tự học T23 – T28.
- AC-11.8: THE SYSTEM SHALL có cho câu chuyện Nhà hàng đúng 5 chặng với tên, tên tiếng Trung, cấp, điểm gặp, nhân vật và trình tự hoạt động của bảng "Câu chuyện Nhà hàng" (§7), trong đó mỗi chặng có bối cảnh 1 – 2 câu tiếng Việt, 4 – 12 câu với 2 – 6 lượt của HV và 0 – 10 từ mới, mỗi đoạn nối có 0 – 2 câu nối của nhân vật kia và không có lượt của HV, cả câu chuyện có 15 – 25 lượt của HV và 20 – 40 từ mới, và mọi câu, câu nối và phương án có chữ Hán giản thể, pinyin có dấu thanh và nghĩa tiếng Việt.
- AC-11.9: THE SYSTEM SHALL không hiển thị trên S29, S30 hay S31 phần mở đầu chung, lượt chọn việc, câu chọn việc, câu chuyển, lượt hỏi thêm, câu chào ra về chung hay câu kết chung của bảng "Mở đầu cuộc hội thoại" (V26-58) cho bất kỳ chủ đề nào (thôi áp dụng từ V26-59 — trước đó: nội dung cuộc hội thoại của mỗi chủ đề 2 – 8).
- AC-11.10: THE SYSTEM SHALL không áp dụng giới hạn từ HSK 1 – m của phần chung V26-58 cho câu nào, vì phần chung đó không còn; giới hạn từ của tình huống, chặng và câu nối theo AC-11.4 và AC-11.12 (thôi áp dụng từ V26-59).
- AC-11.11: THE SYSTEM SHALL có cho câu chuyện 3D của mỗi chủ đề 3 – 7 đúng 3 chặng theo bảng "Câu chuyện của chủ đề 2 – 8" (§7) — chặng 1, 2, 3 là tình huống 1, 2, 3 của chủ đề theo bảng "Chủ đề và tình huống" (Sửa 2026-11-30, V26-62 – V26-64: Khách sạn, Ga tàu và Sân bay theo AC-11.13; trước đó: chủ đề 2 – 8, chủ đề 8 là 8.1, 8.3, 8.2) —, mỗi chặng với tên, tên tiếng Trung và cấp của tình huống đó và đúng nguyên văn mọi câu, phương án, gợi ý, lời nhắc và từ mới của kịch bản tình huống (AC-11.2), trừ các chỉnh sửa tối thiểu được liệt kê trong bảng "Chỉnh sửa khi nối tình huống" (§7) — mỗi chỉnh sửa chỉ đổi vài từ của một câu để các chặng khớp nhau, chỉ dùng từ HSK 1 – n của chặng đó hoặc từ mới của nó, và giữ nguyên ý của lượt, câu đúng / câu sai và loại sai —, trong đó bối cảnh tiếng Việt của chặng được viết lại cho hợp nơi chốn 3D và thời điểm trong câu chuyện, cùng đúng 2 đoạn nối (sau chặng 1 và sau chặng 2), mỗi đoạn nối gồm chuyển động của kịch bản và 0 – 2 câu nối của nhân vật kia, không có lượt của HV.
- AC-11.12: THE SYSTEM SHALL chỉ dùng trong câu nối của câu chuyện 3D của chủ đề 2 – 9 những từ thuộc danh mục HSK 1 – n của chặng ngay sau đoạn nối đó hoặc có trong "Từ mới" của chặng đó, không thêm từ mới nào vào câu chuyện ngoài từ mới của các tình huống nguồn và của các chặng mới (AC-11.14), và chỉ phát hành tới HV thật câu chuyện của một chủ đề khi mọi bối cảnh chặng, chuyển động, câu nối, mọi câu được chỉnh sửa khi nối (bảng "Chỉnh sửa khi nối tình huống", §7) và mọi câu của các chặng mới (bảng "Kịch bản các chặng mới", §7) của câu chuyện đó đã được giáo viên tiếng Trung đọc soát và chủ dự án duyệt (NFR-4) (Sửa 2026-11-30, V26-62 – V26-64: chủ dự án cho chuyển mọi chủ đề trong bản đang xây không chờ đọc soát — V26-63 —, đọc soát trở thành điều kiện phát hành; trước đó: điều kiện để chuyển chủ đề, chủ đề 2 – 8).
- AC-11.13: THE SYSTEM SHALL có cho câu chuyện Khách sạn đúng 5 chặng, câu chuyện Ga tàu đúng 3 chặng và câu chuyện Sân bay đúng 4 chặng theo thứ tự, tên, tên tiếng Trung, cấp, nhân vật, điểm gặp và đoạn nối của các bảng "Câu chuyện Khách sạn", "Câu chuyện Ga tàu" và "Câu chuyện Sân bay" (§7) — chặng có nguồn là một tình huống (Khách sạn 1, 3, 5 = 2.1, 2.2, 2.3; Ga tàu 1, 2 = 8.1, 8.3; Sân bay 1 = 8.2) dùng đúng nguyên văn mọi câu, phương án, gợi ý, lời nhắc và từ mới của tình huống đó với bối cảnh chặng của bảng, chặng mới (Khách sạn 2, 4; Ga tàu 3; Sân bay 2, 3, 4) dùng nội dung của bảng "Kịch bản các chặng mới" (§7) — và mỗi đoạn nối gồm chuyển động của bảng và không có lượt của HV.
- AC-11.14: THE SYSTEM SHALL có ở mỗi chặng mới của AC-11.13 bối cảnh 1 – 2 câu tiếng Việt, 4 – 12 câu với 2 – 6 lượt của HV và 0 – 10 từ mới, theo các quy tắc của AC-11.3 – AC-11.5 với cấp HSK của chặng, và ở mỗi câu chuyện tổng số lượt và từ mới trong giới hạn của §7 bảng "Giới hạn của câu chuyện" — Khách sạn 15 – 28 lượt và 20 – 45 từ mới, Ga tàu 9 – 20 lượt và 15 – 35 từ mới, Sân bay 12 – 26 lượt và 20 – 45 từ mới, mỗi chủ đề 3 – 7 là 9 – 18 lượt và 15 – 30 từ mới.

### REQ-12: Privacy, isolation and account changes — Riêng tư, cô lập workspace, khóa và xóa tài khoản

<!-- Story: US-5 · Priority: P1 · Screens: S29, S30, S31, S26, S09, S10, S12, T01, T04, T11, T15, T23–T28, A05 -->

- AC-12.1: THE SYSTEM SHALL chỉ hiển thị tiến độ Giao tiếp hằng ngày của một HV (trạng thái "Hôm nay", số lỗi, "Lần tốt nhất", dòng "Hôm nay đã hoàn thành {x}/3 tình huống", nhãn "Hôm nay {x}/3" hay "Hôm nay {k}/{n}", và với câu chuyện 3D lần đi đang dở, các chặng đã xong và trạng thái "Đã hoàn thành") cho chính HV đó, và không hiển thị nó trên bất kỳ màn hình GV nào, trên S09, S10, S12, trong thành phố trực tuyến hay "Kênh chung" (020), trong Điểm xếp hạng (008), tiến độ hay dashboard (009).
- AC-12.2: IF một yêu cầu xem hoặc ghi tiến độ chỉ tới HV khác, tới workspace khác hoặc tới tình huống không tồn tại THEN THE SYSTEM SHALL không thực hiện và trả lời giống hệt nhau cho mọi trường hợp đó như A05 "Không tìm thấy nội dung bạn yêu cầu."
- AC-12.3: WHILE tài khoản HV bị khóa theo 001 THE SYSTEM SHALL giữ nguyên tiến độ Giao tiếp hằng ngày của HV, để HV thấy lại đúng tiến độ đó khi tài khoản được mở khóa.
- AC-12.4: WHEN tài khoản HV bị xóa theo 001 THE SYSTEM SHALL làm tiến độ Giao tiếp hằng ngày của HV không còn truy cập được ngay và xóa vĩnh viễn nó trong vòng 24 giờ.
- AC-12.5: THE SYSTEM SHALL không cộng hay trừ xu (017), không thay đổi điểm, xếp hạng hay tiến độ lớp nào khi HV học hay hoàn thành một tình huống, một chặng hay một câu chuyện 3D — xu từ Nhiệm vụ hằng ngày là phần thưởng của 023, không phải của 022.

### REQ-13: Accessibility — Bàn phím, trình đọc màn hình và giảm chuyển động

<!-- Story: US-8 · Priority: P2 · Screens: S29, S30 · Sửa 2026-11-26 (V26-58): AC-13.1 – AC-13.3, AC-13.5, AC-13.6 · Sửa 2026-11-29 (V26-59): AC-13.1 – AC-13.3, AC-13.5, AC-13.6 trở lại nội dung trước V26-58 (S29 và S30) -->

> V26-55 / V26-61: trợ năng của S31 (câu chuyện 3D của mọi chủ đề đã chuyển) theo REQ-21.
> V26-63 / V26-64: hiện không có chủ đề chưa chuyển (xem ghi chú ở REQ-4).

- AC-13.1: THE SYSTEM SHALL cho dùng toàn bộ S29 và S30 bằng bàn phím: Tab đi qua các nút theo thứ tự hiển thị, Enter hoặc Space chọn nút có tiêu điểm, và trên S30 phím 1, 2, 3 chọn phương án thứ nhất, thứ hai, thứ ba đang hiển thị khi phương án đó còn chọn được.
- AC-13.2: THE SYSTEM SHALL đánh dấu mọi chữ Hán là tiếng Trung giản thể và mọi pinyin là phiên âm tiếng Trung để trình đọc màn hình đọc đúng ngôn ngữ, và cho mỗi phương án tên đọc được gồm "Phương án {k}", chữ Hán, pinyin và nghĩa của phương án (khi đang hiển thị), cùng "Đúng" hoặc "Chưa đúng" khi phương án đã được chọn.
- AC-13.3: THE SYSTEM SHALL thông báo cho trình đọc màn hình mỗi câu mới của nhân vật kia kèm tên vai, kết quả "Đúng" hoặc "Chưa đúng" kèm gợi ý, và việc câu cuối của tình huống đã hiển thị, mà không đọc lại các câu cũ.
- AC-13.4: WHEN tới một lượt của HV, HV chọn một phương án sai hoặc phần "Tổng kết" mở THE SYSTEM SHALL đặt tiêu điểm bàn phím vào phương án đầu tiên còn chọn được của lượt, hoặc vào tiêu đề "Tổng kết" khi "Tổng kết" mở.
- AC-13.5: WHEN hộp "Rời tình huống?" mở THE SYSTEM SHALL đặt tiêu điểm vào tiêu đề hộp, giữ tiêu điểm trong hộp cho tới khi hộp đóng, cho phím Esc làm như nút "Ở lại", và khi hộp đóng bằng "Ở lại" hay Esc đưa tiêu điểm về nút "Quay lại".
- AC-13.6: WHILE thiết bị yêu cầu giảm chuyển động THE SYSTEM SHALL hiển thị S29 và S30 không có hoạt ảnh (bong bóng xuất hiện, nhân vật, dấu "Đúng" / "Chưa đúng", cuộn có hiệu ứng trượt), với mọi chức năng vẫn dùng được.

### REQ-14: Story entrance and leaving — Vào và rời câu chuyện 3D của chủ đề (S31)

<!-- Story: US-9, US-10, US-15, US-16 · Priority: P1 · Screens: S31, S26, S29, S30 · Sửa 2026-11-29 (V26-60, V26-61): AC-14.1 – AC-14.4 cho mọi chủ đề đã chuyển, nhãn "Hôm nay {k}/{n}"; mới AC-14.7 — lần đi chỉ sống trong một ngày · Sửa 2026-11-30 (V26-62 – V26-64): AC-14.1 — n theo chủ đề, "Sân bay" / "Ga tàu" mỗi nơi một chủ đề · Sửa 2026-12-04 (V26-96): AC-14.1 — không còn thẻ 2D; AC-14.2 — đường dẫn S29 hiển thị S31 tại chỗ, đường dẫn S30 chuyển địa chỉ, trang cũ không còn · Mới 2026-12-05 (V26-99): AC-14.8 — khung chờ cho tới khi nơi chốn 3D vẽ xong -->

> V26-61: REQ-14 – REQ-21 áp dụng cho câu chuyện 3D của mọi chủ đề đã chuyển (REQ-27) — Nhà hàng (5 chặng) và mỗi chủ đề
> 2 – 8 khi được chuyển (3 chặng; từ V26-62 – V26-64: Khách sạn 5, Ga tàu 3, Sân bay — chủ đề 9 — 4); {n} là số chặng của câu chuyện; nơi chốn, nhân vật, điểm gặp, chặng và đoạn nối theo các
> bảng của §7. Câu chữ có tên riêng của Nhà hàng trong các AC dưới là ví dụ của chủ đề 1.

- AC-14.1: THE SYSTEM SHALL hiển thị cho mỗi chủ đề đã chuyển sang câu chuyện 3D — ở tên lơ lửng của công trình trên S26 ("Ga tàu" với chủ đề 8, "Sân bay" với chủ đề 9) và mục của danh sách tương đương (Sửa 2026-12-04, V26-96: không còn thẻ của bản 2D) — nhãn "Hôm nay {k}/{n}", n là số chặng của câu chuyện (Nhà hàng 5, Khách sạn 5, Sân bay 4, chủ đề 3 – 8 là 3 — Sửa 2026-11-30, V26-62 – V26-64; trước đó: chủ đề 2 – 8 là 3, cả "Sân bay" và "Ga tàu" với chủ đề 8) và k là số chặng khác nhau HV đã học xong trong ngày theo giờ Việt Nam (AC-19.7), kể cả "Hôm nay 0/{n}".
- AC-14.2: IF HV mở S29 của một chủ đề đã chuyển sang câu chuyện 3D hoặc S30 của một tình huống của chủ đề đó (ví dụ tình huống 1.1 – 1.3 của Nhà hàng, hay 2.1 – 2.3 khi Khách sạn đã chuyển), kể cả qua đường dẫn cũ, dấu trang hay đường dẫn trực tiếp THEN THE SYSTEM SHALL mở S31 của chủ đề đó thay cho màn hình đó theo AC-14.3, AC-14.4 hoặc AC-14.7, không bắt đầu thẳng vào chặng của tình huống đó — đường dẫn S29 hiển thị S31 ngay tại địa chỉ đó (Nhà hàng: chuyển sang địa chỉ S31 riêng của nó), đường dẫn S30 chuyển sang địa chỉ S31 của chủ đề, mỗi lần chuyển địa chỉ ghi đúng một dòng nhật ký chuyển hướng (NFR-10) —, và không tải hay hiển thị phần nào của trang S29 / S30 cũ, vì từ V26-96 các trang đó không còn trong sản phẩm (Sửa 2026-12-04, V26-96).
- AC-14.3: WHEN S31 của một chủ đề mở khi HV không có lần đi nào đang dở của câu chuyện đó bắt đầu trong ngày hôm nay theo giờ Việt Nam THE SYSTEM SHALL bắt đầu một lần đi mới từ chặng 1 — nhân vật của HV (và bạn đi cùng, khi chủ đề có — §7) đứng ở điểm xuất phát của nơi chốn, mỗi nhân vật kia ở chỗ đầu lần đi của nó (§7) —, hiển thị dấu chỉ và bảng dưới của chặng 1 (AC-16.1), kèm dòng "Đã hoàn thành · Lần tốt nhất: {b} lỗi" khi HV đã từng hoàn thành câu chuyện đó.
- AC-14.4: WHEN S31 của một chủ đề mở khi HV có một lần đi đang dở của câu chuyện đó bắt đầu trong ngày hôm nay theo giờ Việt Nam THE SYSTEM SHALL tiếp tục lần đi đó ở đầu chặng đầu tiên chưa xong — nhân vật của HV ở điểm gặp của chặng đã xong gần nhất, mọi nhân vật và đồ vật như lúc đoạn nối sau chặng đó kết thúc (§7) —, hiển thị dòng "Tiếp tục từ chặng {s}/{n}: {tên chặng}" cùng dấu chỉ và bảng dưới của chặng đó (AC-16.1), và đưa mọi bối cảnh, câu và câu nối của các chặng đã xong vào "Lịch sử hội thoại" (AC-17.4).
- AC-14.5: WHEN HV chọn "Quay lại" trên S31 (kể cả khi S31 được mở qua đường dẫn trực tiếp), hoặc dùng thao tác quay lại của trình duyệt / điện thoại khi S31 được mở từ S26, mà chưa trả lời đúng lượt nào của một chặng đang học THE SYSTEM SHALL mở S26 theo AC-2.5 ngay, không hỏi.
- AC-14.6: WHEN HV chọn "Quay lại" trên S31 khi đã trả lời đúng ít nhất một lượt của chặng đang học và câu cuối của chặng đó chưa hiển thị THE SYSTEM SHALL hiển thị hộp "Rời câu chuyện?" với dòng "Phần đang học của chặng này sẽ không được lưu. Các chặng đã xong vẫn được giữ." và hai nút "Ở lại", "Rời đi", và chỉ mở S26 (AC-2.5) khi HV chọn "Rời đi".
- AC-14.7: IF S31 của một chủ đề mở khi lần đi đang dở của HV với câu chuyện đó bắt đầu ở một ngày trước theo giờ Việt Nam THEN THE SYSTEM SHALL không tiếp tục lần đi đó mà bắt đầu một lần đi mới từ chặng 1 theo AC-14.3, không tính các chặng của lần đi cũ vào "Hôm nay {k}/{n}" của ngày mới, và giữ nguyên trạng thái "Đã hoàn thành" và "Lần tốt nhất" (nếu có) của HV với câu chuyện đó.
- AC-14.8: WHEN S31 của một chủ đề mở THE SYSTEM SHALL hiển thị thanh trên (AC-15.1) và một khung chờ (skeleton) thay cho vùng cảnh và bảng dưới cho tới khi nơi chốn 3D đã được vẽ đầy đủ với mọi nhân vật ở chỗ của họ — trong lúc đó không hiển thị bảng dưới, dấu chỉ, bong bóng, phương án hay nút "Nói chuyện với {vai}", không nhận lần chạm nào vào vùng cảnh hay bảng dưới, không đọc câu nào và không đặt tiêu điểm vào phần nào của chặng —, rồi hiển thị vùng cảnh và bảng dưới cùng lúc theo AC-14.3, AC-14.4 hoặc AC-14.7 và đặt tiêu điểm theo AC-21.2; khi phần 3D không chạy được, khung chờ nhường chỗ cho màn hình của AC-21.6 (Mới 2026-12-05, V26-99; trước đó: thanh trên và bảng dưới hiển thị không chờ phần 3D — NFR-11 cũ).

### REQ-15: 3D place and characters — Nơi chốn 3D và các nhân vật của câu chuyện (S31)

<!-- Story: US-9, US-15 · Priority: P1 · Screens: S31, S10 (011) · Sửa 2026-11-29 (V26-61 và quyết định hình ảnh S31 2026-11-27 – 11-29): AC-15.1 – AC-15.5 cho mọi chủ đề, vùng cảnh lấp đầy cửa sổ, phòng ăn 18 × 10 mét; mới AC-15.7 — khung cảnh trang trí quanh nơi chốn · Mới 2026-11-30 (V26-62): AC-15.8 — nơi chốn nhiều khu vực (Khách sạn), AC-15.9 — nhân vật nói qua điện thoại -->

- AC-15.1: THE SYSTEM SHALL hiển thị trên thanh trên của S31 nút "Quay lại", tên "{tên chủ đề} · {tên tiếng Trung} {pinyin}" (ví dụ "Nhà hàng · 餐厅 cāntīng", "Khách sạn · 酒店 jiǔdiàn"), tiến độ "Chặng {s}/{n}" — s là số thứ tự của chặng đang học hoặc của chặng kế tiếp chưa xong, n khi mọi chặng của lần đi đã xong — cùng hai nút "Lịch sử hội thoại" (AC-17.4) và "Tùy chọn" (AC-18.3), với vùng cảnh lấp đầy toàn bộ phần cửa sổ giữa thanh trên và bảng dưới (REQ-18), cả hai trải hết chiều rộng cửa sổ.
- AC-15.2: WHILE S31 đang mở trên thiết bị hiển thị được hình 3D THE SYSTEM SHALL hiển thị trong vùng cảnh nơi chốn 3D của chủ đề với đủ mọi đặc điểm tối thiểu của dòng của chủ đề đó trong bảng "Nơi chốn 3D của chủ đề" (§7) — với Nhà hàng là phòng ăn 18 × 10 mét: cửa vào ở tường trước, quầy thu ngân cạnh cửa vào, ít nhất 6 bàn có ghế trong đó có bàn của bạn, quầy bếp dọc tường sau với gian bếp mở phía sau, đèn lồng và bảng thực đơn chữ Hán —, cùng bố cục cho mọi HV và mọi workspace.
- AC-15.3: WHILE S31 đang mở trên thiết bị hiển thị được hình 3D THE SYSTEM SHALL hiển thị trong nơi chốn nhân vật chibi 3D của HV (nhân vật đã lưu theo 011 với mọi trang bị đang mặc, hoặc nhân vật mặc định của 011) có vòng đánh dấu dưới chân và nhãn "Bạn", cùng mọi nhân vật của chủ đề trong bảng "Nhân vật của câu chuyện" (§7) — mọi nhân vật nói với HV, bạn đi cùng khi chủ đề có, và ít nhất 2 người khác không nói —, trong đó mỗi nhân vật nói với HV có hình dáng cố định nhận ra được theo vai và tên lơ lửng "{vai} · {chữ Hán} {pinyin}" (ví dụ "Lễ tân · 前台 qiántái").
- AC-15.4: THE SYSTEM SHALL cho bạn đi cùng — chỉ ở chủ đề có bạn đi cùng theo §7 (Nhà hàng), không nói, không chọn được — luôn đi theo nhân vật của HV ở khoảng cách không quá 1,5 mét và ngồi cùng bàn của bạn, và cho những người khác không nói ở yên chỗ của họ (ngồi ăn, ngồi chờ, xếp hàng…), không chọn được.
- AC-15.5: THE SYSTEM SHALL tự điều khiển góc nhìn của vùng cảnh và không cho kéo, xoay hay phóng to thu nhỏ bằng tay: từ 1024 px giữ toàn bộ nơi chốn — mọi điểm gặp và mọi nhân vật nói với HV — trong vùng cảnh; hẹp hơn 1024 px hiển thị nơi chốn với ít nhất 40 px cho mỗi mét, đi theo nhân vật của HV và, trong một chặng, giữ trọn trong vùng cảnh cả nhân vật của HV, người đang nói và bong bóng của câu mới nhất; và ở mọi chiều rộng luôn lấp kín vùng cảnh bằng nơi chốn và khung cảnh xung quanh nó (AC-15.7), không để lộ khoảng trống hay nền trơn ở mép vùng cảnh.
- AC-15.6: IF không tải được nhân vật đã lưu của HV THEN THE SYSTEM SHALL vẫn mở S31 với nhân vật mặc định của 011 làm nhân vật của HV và giữ mọi chức năng của S31.
- AC-15.7: THE SYSTEM SHALL vẽ quanh nơi chốn 3D khung cảnh trang trí của dòng của chủ đề trong bảng "Nơi chốn 3D của chủ đề" (§7) — với Nhà hàng: vỉa hè bên trái có cây trồng trong bồn, ghế dài, biển hiệu và đèn đường; bên phải một trạm xe buýt có làn dừng xe, mái chờ có ghế, biển dừng xe và đúng một người đang đứng chờ cạnh mái chờ —, trong đó khung cảnh đó không đi được, không chọn được và đứng yên khi thiết bị yêu cầu giảm chuyển động (AC-21.4).
- AC-15.8: WHERE nơi chốn của chủ đề có nhiều khu vực theo bảng "Nơi chốn 3D của chủ đề" (§7) — Khách sạn: sảnh khách sạn và phòng 816 cùng hành lang — THE SYSTEM SHALL chỉ đưa vào vùng cảnh khu vực nhân vật của HV đang ở (áp dụng AC-15.5 với khu vực đó thay cho toàn bộ nơi chốn, AC-16.4 với điểm vào và các điểm gặp của khu vực đó), chỉ cho nhân vật đi bộ và chạm sàn trong khu vực đó, và chỉ đổi khu vực bằng chuyển động của đoạn nối (thang máy lên, thang máy xuống) trong lúc vùng cảnh tối đi rồi sáng lại, không có lúc nào hai khu vực cùng hiện hay nhân vật được thấy di chuyển giữa chúng.
- AC-15.9: WHERE một nhân vật nói với HV qua điện thoại theo bảng "Nhân vật của câu chuyện" (§7) — Khách sạn: "Lễ tân (qua điện thoại)" ở chặng 3, "Phục vụ phòng (qua điện thoại)" ở chặng 4 — THE SYSTEM SHALL không vẽ hình nhân vật đó, đặt điểm gặp của chặng tại điện thoại (ví dụ "Điện thoại cạnh giường"), hiển thị bong bóng câu của nhân vật đó phía trên điện thoại, và chỉ hiển thị tên lơ lửng "{vai} · {chữ Hán} {pinyin}" của nhân vật đó khi nó mang dấu chỉ "Nói chuyện" hoặc câu mới nhất là câu của nó, trong đó mọi quy tắc khác của chặng (lượt, gợi ý, "Lịch sử hội thoại", trình đọc màn hình) giữ như với nhân vật được vẽ.

### REQ-16: Walking to the characters — Đi tới nhân vật (S31)

<!-- Story: US-9, US-15 · Priority: P1 · Screens: S31 · Sửa 2026-11-29 (V26-61): AC-16.1, AC-16.4, AC-16.6 cho mọi chủ đề · Sửa 2026-12-04 (sửa lỗi QA): AC-16.2 — dấu chỉ bỏ ngay khi bắt đầu đi; AC-16.5 — chạm nhân vật không nói chuyện dừng chuyến đi trên sàn -->

- AC-16.1: WHILE lần đi đang chờ HV bắt đầu một chặng THE SYSTEM SHALL hiển thị phía trên nhân vật của chặng đó (§7) một dấu chỉ có chữ "Nói chuyện" — khi nhân vật đó ở ngoài vùng cảnh, thêm một mũi tên ở mép vùng cảnh chỉ về phía nhân vật kèm tên vai —, và trong bảng dưới tiêu đề "Chặng {s}/{n} · {tên chặng}" kèm tên tiếng Trung và pinyin của chặng, bối cảnh của chặng, dòng "Tiếp theo: nói chuyện với {vai} ở {điểm gặp}." và nút "Nói chuyện với {vai}".
- AC-16.2: WHEN HV chạm hoặc nhấp nhân vật có dấu chỉ mà không kéo quá 10 px, hoặc chọn "Nói chuyện với {vai}" THE SYSTEM SHALL bỏ dấu chỉ ngay khi nhân vật của HV bắt đầu đi — không chờ tới nơi (Sửa 2026-12-04, sửa lỗi QA TC-099) —, hiển thị "Đang đi tới {vai}…" trong bảng dưới, cho nhân vật của HV đi tới điểm gặp của chặng (§7) theo AC-16.4 — hoặc không đi khi đã ở đó —, quay mặt về phía nhân vật đó và bắt đầu chặng ngay khi tới nơi.
- AC-16.3: WHEN HV chạm hoặc nhấp một điểm của sàn đi được (§7) mà không kéo quá 10 px trong lúc không có chặng hay đoạn nối nào đang diễn ra THE SYSTEM SHALL hiển thị dấu đích tại đó, cho nhân vật của HV đi tới theo AC-16.4 rồi bỏ dấu đích — chạm một điểm không đi được thì đích là điểm đi được gần nhất như 019 AC-12.5, chạm đích mới trong lúc đang đi thì đi tiếp tới đích mới như 019 AC-12.8.
- AC-16.4: THE SYSTEM SHALL cho nhân vật của HV đi bộ có hoạt ảnh bước đi và quay mặt theo hướng đi, chỉ trên sàn đi được, không xuyên qua tường, bàn, ghế, quầy, kệ, xe hay nhân vật khác, theo lộ trình không dài quá 1,2 lần lộ trình ngắn nhất trên sàn đi được, với tốc độ không đổi sao cho đi từ điểm xuất phát của nơi chốn tới điểm gặp xa nó nhất (§7 — với Nhà hàng: từ điểm gặp Cửa vào tới điểm gặp Quầy bếp) mất 2 – 5 giây.
- AC-16.5: IF HV chạm hoặc nhấp một nhân vật không có dấu chỉ trong lúc lần đi đang chờ HV bắt đầu một chặng THEN THE SYSTEM SHALL không cho nhân vật của HV đi tới nhân vật đó hay tới điểm đã chạm — nếu nhân vật của HV đang đi tới một điểm của sàn (AC-16.3) thì dừng ngay tại chỗ và bỏ dấu đích —, kể cả khi đó là bạn đi cùng (AC-15.4), và hiển thị trong bảng dưới dòng "Bây giờ hãy nói chuyện với {vai}." với vai của nhân vật có dấu chỉ (Sửa 2026-12-04, sửa lỗi QA TC-095: chuyến đi trên sàn đang diễn ra dừng lại).
- AC-16.6: WHILE một chặng hay một đoạn nối đang diễn ra THE SYSTEM SHALL bỏ qua mọi lần chạm vào sàn và vào nhân vật, và chỉ di chuyển nhân vật của HV, bạn đi cùng (khi có) và các nhân vật kia theo chuyển động của kịch bản (§7), mỗi chuyển động không quá 8 giây.

### REQ-17: Speech bubbles and dialogue history — Bong bóng chat và "Lịch sử hội thoại" (S31)

<!-- Story: US-9, US-15 · Priority: P1 · Screens: S31 · V26-61: áp dụng cho mọi chủ đề đã chuyển, không đổi câu chữ -->

- AC-17.1: WHEN một câu của câu chuyện hay một câu nối xuất hiện THE SYSTEM SHALL hiển thị câu đó trong một bong bóng ngay phía trên đầu người nói — nhân vật kia, hoặc nhân vật của HV với câu HV vừa chọn đúng — có đuôi chỉ về người nói, gồm tên vai của người nói ("Bạn" với HV), chữ Hán, pinyin và nghĩa tiếng Việt theo công tắc của REQ-7, các nút "Nghe" và "Nghe chậm" (AC-8.1) và, khi "Nghĩa" tắt, nút "Xem nghĩa" (AC-7.3).
- AC-17.2: THE SYSTEM SHALL chỉ hiển thị mỗi lúc một bong bóng — của câu mới nhất — và giữ nó cho tới khi câu kế tiếp xuất hiện, nhân vật của HV bắt đầu đi hoặc "Tổng kết" mở, không bao giờ tự bỏ nó theo thời gian.
- AC-17.3: THE SYSTEM SHALL hiển thị bong bóng trọn trong vùng cảnh, không che thanh trên hay bảng dưới, rộng không quá 90 % chiều rộng vùng cảnh khi cửa sổ hẹp hơn 1024 px và không quá 420 px từ 1024 px, tự xuống dòng mà không cắt chữ, và khi đầu người nói ở sát mép hay ngoài vùng cảnh thì dời bong bóng vào trong vùng cảnh với đuôi vẫn chỉ về phía người nói.
- AC-17.4: WHEN HV chọn "Lịch sử hội thoại" THE SYSTEM SHALL mở một bảng phủ vùng cảnh — không che thanh trên và bảng dưới — liệt kê theo thứ tự xuất hiện mọi tiêu đề chặng, bối cảnh, câu và câu nối đã xuất hiện trong lần đi hiện tại (câu của HV là câu trả lời đúng, nhãn "Bạn"), mỗi câu có tên vai, chữ Hán, pinyin và nghĩa theo công tắc, "Nghe", "Nghe chậm" và "Xem nghĩa" như AC-17.1, cuộn tới mục mới nhất, thêm câu mới ngay khi chúng xuất hiện và đóng bằng nút "Đóng" hoặc phím Esc.
- AC-17.5: THE SYSTEM SHALL áp dụng cho mỗi chặng của câu chuyện trên S31 các quy tắc của AC-5.1 – AC-5.3, AC-5.5, REQ-6, REQ-7 và REQ-8 như trên S30, trong đó câu đã tới hiển thị bằng bong bóng (AC-17.1) và trong "Lịch sử hội thoại" (AC-17.4) thay cho dòng hội thoại của S30, phương án nằm trong bảng dưới (REQ-18), câu nối được hiển thị và đọc như câu của nhân vật kia, câu đứng sau một chuyển động của kịch bản xuất hiện khi chuyển động đó kết thúc, và câu cuối là câu cuối của chặng (§7).

### REQ-18: Bottom panel, options and "Tùy chọn" — Bảng dưới, phương án và "Tùy chọn" (S31)

<!-- Story: US-9, US-10, US-15 · Priority: P1 · Screens: S31 · Sửa 2026-11-29 (quyết định hình ảnh S31 của chủ dự án): AC-18.1 — bảng dưới cao cố định; mới AC-18.6 — khung gợi ý nổi trên vùng cảnh · Sửa 2026-12-04 (sửa lỗi QA): AC-18.5 — chặng 1 hiển thị ngay sau "Bắt đầu lại" -->

- AC-18.1: WHEN tới một lượt của HV trên S31 THE SYSTEM SHALL hiển thị trong bảng dưới "Lượt {i}/{n}" (n là số lượt của chặng, i như AC-4.1 trong chặng), lời nhắc của lượt (khi có) và 3 phương án của lượt (AC-5.2) — trên một hàng khi cửa sổ rộng từ 1024 px, thành một cột khi hẹp hơn 1024 px —, trong đó bảng dưới có chiều cao cố định — 212 px khi cửa sổ rộng từ 1024 px, 292 px khi hẹp hơn, và không quá 60 % chiều cao cửa sổ —, nội dung dài hơn cuộn bên trong bảng, và chiều cao đó không đổi khi HV chọn phương án hay khi khung gợi ý hiện.
- AC-18.2: WHERE thiết bị có giọng đọc tiếng Trung Phổ thông THE SYSTEM SHALL có cạnh mỗi phương án của S31 một nút "Nghe" riêng, đọc chữ Hán của phương án ở tốc độ bình thường theo AC-8.1 và AC-8.2 mà không chọn phương án, không tính lỗi và không đổi trạng thái của lượt.
- AC-18.3: WHEN HV chọn "Tùy chọn" trên S31 THE SYSTEM SHALL mở một menu gồm các công tắc "Pinyin", "Nghĩa" (REQ-7) và "Tự động đọc" (AC-8.3, chỉ khi thiết bị có giọng đọc tiếng Trung Phổ thông) cùng mục "Bắt đầu lại từ đầu", và đóng menu khi HV chọn bên ngoài menu hoặc nhấn Esc.
- AC-18.4: WHEN HV chọn "Bắt đầu lại từ đầu" khi lần đi hiện tại có ít nhất một chặng đã xong hoặc đã có lượt được trả lời đúng trong chặng đang học THE SYSTEM SHALL hiển thị hộp "Bắt đầu lại từ đầu?" với dòng "Các chặng đã học trong lần này sẽ không được tính nữa." và hai nút "Bắt đầu lại", "Hủy", và chỉ bắt đầu lại khi HV chọn "Bắt đầu lại".
- AC-18.5: WHEN HV chọn "Bắt đầu lại" trong hộp "Bắt đầu lại từ đầu?", hoặc chọn "Bắt đầu lại từ đầu" khi lần đi chưa có chặng nào xong và chưa có lượt nào được trả lời đúng THE SYSTEM SHALL bỏ lần đi hiện tại cùng các chặng đã xong của nó, bắt đầu một lần đi mới theo AC-14.3 — hiển thị ngay dấu chỉ và bảng dưới của chặng 1, không chờ hệ thống xác nhận việc bỏ lần đi cũ, và vẫn bỏ lần đi cũ khi HV rời S31 ngay sau đó (Sửa 2026-12-04, sửa lỗi QA) — và giữ nguyên trạng thái "Đã hoàn thành" và "Lần tốt nhất" (nếu có) của HV.
- AC-18.6: WHEN khung gợi ý (AC-6.2, AC-6.3) hiện trên S31 THE SYSTEM SHALL hiển thị nó nổi trên vùng cảnh, ngay phía trên bảng dưới, không che thanh trên hay các phương án trong bảng dưới, và không làm vùng cảnh hay bảng dưới đổi kích thước.

### REQ-19: Continuous story, checkpoint and today's count — Câu chuyện liên tục, lưu chỗ đã dừng và số chặng hôm nay (S31)

<!-- Story: US-10, US-15, US-16 · Priority: P1 · Screens: S31, S26 · Sửa 2026-11-29 (V26-60, V26-61): AC-19.1 – AC-19.5 cho mọi chủ đề đã chuyển; mới AC-19.7, AC-19.8 — đếm chặng theo ngày, chặng của lần đi ngày trước · Sửa 2026-11-30 (V26-62 – V26-64): AC-19.1 — bảng câu chuyện của từng chủ đề; mới AC-19.9 — đoạn nối không đưa nhân vật về chỗ cũ · Mới 2026-12-04 (sửa lỗi QA TC-144): AC-19.10 — chặng đang lưu khi rời trang không bị mất, được gửi lại ở lần mở kế tiếp -->

- AC-19.1: THE SYSTEM SHALL trình bày mỗi chủ đề đã chuyển trên S31 là một câu chuyện liên tục gồm đúng n chặng theo thứ tự của bảng câu chuyện của chủ đề đó — "Câu chuyện Nhà hàng" (5 chặng), "Câu chuyện Khách sạn" (5 chặng), "Câu chuyện của chủ đề 2 – 8" (3 chặng, chủ đề 3 – 7), "Câu chuyện Ga tàu" (3 chặng) hoặc "Câu chuyện Sân bay" (4 chặng) (§7; Sửa 2026-11-30, V26-62 – V26-64) —, có đoạn nối của bảng tương ứng (§7) chạy ngay sau câu cuối của mỗi chặng trừ chặng cuối, và chỉ cho bắt đầu một chặng khi mọi chặng trước nó của lần đi đã xong.
- AC-19.2: WHEN câu cuối của một chặng hiển thị THE SYSTEM SHALL ghi nhận cho HV chặng đó đã xong trong lần đi hiện tại cùng số lỗi của chặng, hiển thị trong bảng dưới "Đã xong chặng {s}/{n}: {tên chặng}", rồi — với mọi chặng trừ chặng cuối — chạy đoạn nối kế tiếp và chờ HV bắt đầu chặng sau (AC-16.1).
- AC-19.3: IF HV rời S31 — bằng "Quay lại", "Rời đi", thao tác quay lại, tải lại, đóng ứng dụng hay đăng xuất — khi một chặng đã bắt đầu mà câu cuối của nó chưa hiển thị THEN THE SYSTEM SHALL giữ mọi chặng đã xong của lần đi, không ghi nhận gì về chặng đang dở kể cả lỗi của nó, và cho lần mở S31 kế tiếp trong cùng ngày theo giờ Việt Nam tiếp tục theo AC-14.4 từ câu đầu tiên của chặng đó (từ ngày sau: AC-14.7).
- AC-19.4: THE SYSTEM SHALL hiển thị cùng một tiến độ câu chuyện của HV — lần đi đang dở và các chặng đã xong của nó, trạng thái "Đã hoàn thành", "Lần tốt nhất" và nhãn "Hôm nay {k}/{n}" của AC-14.1 — trên mọi thiết bị của HV từ lần mở hoặc tải lại kế tiếp của S26 hay S31.
- AC-19.5: WHEN câu cuối của chặng cuối của câu chuyện (chặng n) hiển thị THE SYSTEM SHALL ghi nhận câu chuyện "Đã hoàn thành" cùng số lỗi của lần đi (tổng số lỗi của n chặng), đặt "Lần tốt nhất" bằng số lỗi nhỏ nhất của mọi lần đi đã hoàn thành của câu chuyện đó, kết thúc lần đi, hiển thị nút "Xem tổng kết" trong bảng dưới, và không bao giờ bỏ trạng thái "Đã hoàn thành" hay "Lần tốt nhất" của một câu chuyện đã hoàn thành.
- AC-19.6: IF không lưu được một chặng đã xong hay một lần hoàn thành câu chuyện THEN THE SYSTEM SHALL vẫn cho HV học tiếp và xem "Tổng kết", hiển thị "Chưa lưu được tiến độ. Đang thử lại…", tự thử lại trong lúc S31 còn mở và bỏ dòng đó ngay khi lưu được.
- AC-19.7: WHEN một chặng được ghi nhận đã xong (AC-19.2) THE SYSTEM SHALL tính chặng đó vào k của "Hôm nay {k}/{n}" (AC-14.1) cho ngày theo giờ Việt Nam của lần ghi nhận — mỗi chặng nhiều nhất một lần mỗi ngày, dù được học lại trong một lần đi mới sau "Bắt đầu lại từ đầu" hay "Học lại" hoặc trên thiết bị khác —, và đặt k về 0 lúc 00:00:00 giờ Việt Nam theo thời gian của hệ thống mà không đổi trạng thái "Đã hoàn thành" hay "Lần tốt nhất".
- AC-19.8: IF hệ thống nhận việc xong một chặng của một lần đi bắt đầu ở một ngày trước theo giờ Việt Nam (ví dụ S31 để mở qua 00:00) THEN THE SYSTEM SHALL không ghi nhận chặng đó, không tính nó vào "Hôm nay {k}/{n}" hay vào nhiệm vụ hằng ngày (023), và hiển thị S31 với một lần đi mới từ chặng 1 theo AC-14.3.
- AC-19.9: WHEN một đoạn nối không có chuyển động nào đưa nhân vật của HV tới chỗ khác (ví dụ chỉ đổi đồ vật: vali lên băng chuyền, cầm tiền, cầm điện thoại ở câu chuyện Sân bay) kết thúc THE SYSTEM SHALL giữ nhân vật của HV tại điểm gặp của chặng vừa xong — không đưa về cửa vào, điểm xuất phát hay một điểm gặp cũ — và cho chặng kế tiếp bắt đầu từ đó theo AC-16.2, cả khi lần đi được tiếp tục trên thiết bị khác (AC-14.4).
- AC-19.10: IF HV rời S31 — đóng trang hay ứng dụng, tải lại, "Quay lại" hoặc mất kết nối — trong lúc một chặng vừa xong (AC-19.2) đang được lưu THEN THE SYSTEM SHALL vẫn ghi nhận chặng đó khi yêu cầu lưu đã rời thiết bị, và — khi thiết bị chưa nhận được xác nhận đã lưu — gửi lại chặng đó trước khi hiển thị tiến độ ở lần mở S31 kế tiếp của cùng chủ đề bằng cùng tài khoản trên cùng thiết bị trong cùng ngày theo giờ Việt Nam, rồi tiếp tục lần đi theo AC-14.4 từ chặng sau chặng đó, trong đó mỗi chặng được ghi nhận đúng một lần dù được gửi bao nhiêu lần, chặng của một ngày trước không được gửi lại (AC-19.8) và chặng đã bị hệ thống từ chối không được gửi lại (Mới 2026-12-04, sửa lỗi QA TC-144).

### REQ-20: Story summary — Tổng kết câu chuyện (S31)

<!-- Story: US-10, US-15 · Priority: P1 · Screens: S31, S26 · Sửa 2026-11-29 (V26-61): AC-20.1, AC-20.3 cho mọi chủ đề · Sửa 2026-11-30 (V26-62 – V26-64): AC-20.3 — từ mới của chặng mới -->

- AC-20.1: WHEN HV chọn "Xem tổng kết" trên S31 THE SYSTEM SHALL hiển thị phần "Tổng kết" phủ vùng cảnh và bảng dưới, gồm dòng "Bạn đã hoàn thành câu chuyện {tên chủ đề}!" (ví dụ "Bạn đã hoàn thành câu chuyện Nhà hàng!"), "Số lỗi lần này: {k}", "Lần tốt nhất: {b} lỗi" tính cả lần đi này, và cho mỗi chặng một dòng "Chặng {s} · {tên chặng}: {k} lỗi".
- AC-20.2: THE SYSTEM SHALL hiển thị trong "Tổng kết" của S31 mục "Câu mẫu" chia theo chặng — mỗi phần có tiêu đề "Chặng {s} · {tên chặng}" — gồm, theo thứ tự câu chuyện, câu trả lời đúng của mọi lượt của HV, mỗi câu kèm câu của nhân vật kia đứng ngay trước nó trong chặng (nếu có) với tên vai, trong đó mọi câu đều có chữ Hán, pinyin và nghĩa tiếng Việt không phụ thuộc công tắc của REQ-7.
- AC-20.3: THE SYSTEM SHALL hiển thị trong "Tổng kết" của S31 mục "Từ mới" chia theo chặng như AC-20.2, mỗi chặng gồm từ mới của chặng đó theo thứ tự của §7 — chặng 1 của Nhà hàng là 10 từ của kịch bản tham chiếu, mỗi chặng có nguồn là một tình huống là 5 – 10 từ của tình huống đó (AC-11.11, AC-11.13), mỗi chặng mới là từ mới của nó trong bảng "Kịch bản các chặng mới" (AC-11.14; Sửa 2026-11-30, V26-62 – V26-64) —, mỗi từ có chữ Hán, pinyin và nghĩa tiếng Việt, và khi thiết bị có giọng đọc tiếng Trung Phổ thông thì có nút "Nghe" ở mỗi câu của "Câu mẫu" và mỗi từ của "Từ mới" như AC-9.4.
- AC-20.4: THE SYSTEM SHALL hiển thị trong "Tổng kết" của S31 nút "Học lại" (một lần đi mới theo AC-14.3, thứ tự phương án được xáo lại) và nút "Về bản đồ" (mở S26 theo AC-2.5).

### REQ-21: 3D error screen and accessibility of the 3D stories — Màn hình lỗi 3D, bàn phím, trình đọc màn hình và giảm chuyển động (S31)

<!-- Story: US-11, US-15 · Priority: P2 (AC-21.1, AC-21.6, AC-21.7 – AC-21.9: P1) · Screens: S31, S01 · Sửa 2026-11-29 (V26-61): AC-21.1 – AC-21.5 cho mọi chủ đề · Sửa 2026-12-04 (V26-96): bỏ AC-21.1 (bản 2D) — viết lại thành điều kiện "không còn"; mới AC-21.6 — màn hình "Không tải được hình 3D" · Sửa 2026-12-05 (V26-99): bỏ AC-21.5 (dừng chuyển động khi khung hình thấp) — viết lại thành điều kiện "không còn"; AC-21.6 — màn hình lỗi chỉ khi khôi phục thất bại, ghi lý do; mới AC-21.7 (chất lượng hình thích ứng), AC-21.8 (hình 3D mất rồi trở lại), AC-21.9 (thử lại phần 3D) -->

- AC-21.1: THE SYSTEM SHALL không hiển thị S31 ở bản 2D nào — không có hình minh họa nơi chốn thay cho nơi chốn 3D, hình 2D tĩnh của nhân vật HV hay của các nhân vật kia, chặng học được không có hình 3D hay dòng "Thiết bị của bạn không hiển thị được {nơi chốn} 3D. Bạn vẫn học được đầy đủ." —, kể cả khi thiết bị không hiển thị được hình 3D hay nơi chốn 3D không tải được hoặc gặp lỗi khi đang hiển thị, khi đó S31 theo AC-21.6 (bỏ 2026-12-04, V26-96 — viết lại thành điều kiện "không còn" để kiểm thử hồi quy; trước đó: S31 ở bản 2D — hình minh họa nơi chốn với hình 2D tĩnh của các nhân vật, bong bóng phía trên người nói, dòng "Thiết bị của bạn không hiển thị được {nơi chốn} 3D. Bạn vẫn học được đầy đủ.", không đi bộ, chặng bắt đầu bằng "Nói chuyện với {vai}", chuyển sang bản 2D giữa chừng giữ chặng, lượt và câu đã trả lời).
- AC-21.2: THE SYSTEM SHALL cho đi trọn câu chuyện của mọi chủ đề đã chuyển chỉ bằng bàn phím — Tab đi qua các nút theo thứ tự hiển thị, Enter hoặc Space chọn nút có tiêu điểm, phím 1, 2, 3 chọn phương án như AC-13.1, Esc đóng "Lịch sử hội thoại", menu "Tùy chọn" và các hộp (như "Ở lại" hay "Hủy") —, với tiêu điểm vào phương án đầu tiên còn chọn được khi tới một lượt hoặc sau một lần chọn sai, vào nút "Nói chuyện với {vai}" khi một chặng xong, vào tiêu đề "Tổng kết" khi "Tổng kết" mở, được giữ trong hộp đang mở, và về nút đã mở hộp, menu hay bảng khi chúng đóng.
- AC-21.3: THE SYSTEM SHALL thông báo cho trình đọc màn hình "Đang đi tới {vai}…", "Đã tới {điểm gặp}.", mỗi câu mới và câu nối kèm tên vai, kết quả "Đúng" hoặc "Chưa đúng" kèm gợi ý, và "Đã xong chặng {s}/{n}: {tên chặng}" mà không đọc lại câu cũ, cho vùng cảnh tên đọc được "{tên chủ đề}. Bạn đang ở {điểm}. Tiếp theo: {vai} ở {điểm gặp}." cập nhật theo trạng thái, đánh dấu ngôn ngữ như AC-13.2, và cho nút "Nghe" của mỗi phương án tên đọc được "Nghe phương án {k}".
- AC-21.4: WHILE thiết bị yêu cầu giảm chuyển động THE SYSTEM SHALL hiển thị S31 không có chuyển động liên tục (nhân vật đứng yên không có chuyển động chờ, nhân viên không có động tác làm việc lặp lại như đầu bếp nấu, đèn lồng và khung cảnh xung quanh đứng yên), đặt nhân vật của HV ngay tại điểm đích không có hoạt ảnh bước đi, áp dụng ngay vị trí cuối của mọi chuyển động của kịch bản, cho bong bóng, dấu chỉ, bảng và hộp xuất hiện không có hoạt ảnh, đổi góc nhìn không có hiệu ứng trượt, và giữ mọi chức năng.
- AC-21.5: IF nơi chốn 3D của S31 chạy chậm, kể cả dưới 20 khung hình/giây liên tục trong 5 giây, THEN THE SYSTEM SHALL không dừng chuyển động nào, không cho nhân vật nào tới nơi ngay thay cho bước đi, không hiển thị thông báo nào và không đổi gì ngoài chất lượng hình theo AC-21.7 (bỏ 2026-12-05, V26-99 — viết lại thành điều kiện "không còn" để kiểm thử hồi quy; trước đó: IF nơi chốn 3D của S31 chạy dưới 20 khung hình/giây liên tục trong 5 giây THEN dừng mọi chuyển động liên tục như AC-21.4 cho tới khi HV rời S31, không hiển thị thông báo lỗi và vẫn cho dùng mọi chức năng).
- AC-21.6: IF thiết bị không hiển thị được hình 3D, phần 3D của S31 vẫn không tải được sau các lần thử lại và lần tự tải lại trang của AC-21.9 (ví dụ mạng yếu hay mất mạng), nơi chốn 3D gặp lỗi khi dựng, hoặc hình 3D bị mất khi đang hiển thị và không trở lại trong 3 giây (AC-21.8) THEN THE SYSTEM SHALL giữ thanh trên của S31 ("Quay lại", "{tên chủ đề} · {tên tiếng Trung} {pinyin}", "Chặng {s}/{n}") và hiển thị thay cho vùng cảnh và bảng dưới một khung chờ (skeleton) của màn hình cùng tiêu đề "Không tải được hình 3D", dòng "Thiết bị hoặc kết nối mạng của bạn chưa hiển thị được phần này. Hãy kiểm tra kết nối rồi mở lại sau." và nút "Về trang chủ" mở S01 (trang chủ của HV), đặt tiêu điểm vào tiêu đề đó, ngừng mọi giọng đọc, không hiển thị bản thay thế, bong bóng, phương án hay nút thử lại, không ghi nhận gì về chặng đang dở (AC-19.3) trong khi giữ mọi chặng đã xong, và ghi nhận đúng một lần cho mỗi lần màn hình này hiển thị: màn hình (S31), lý do — thiết bị không có 3D (`noWebGL`), phần 3D không tải được (`chunk`), hình 3D mất không trở lại (`contextLost`) hay lỗi khi dựng (`init`) — và loại thiết bị (họ trình duyệt và hệ điều hành kèm số phiên bản chính, tỷ lệ điểm ảnh, kích thước cửa sổ, màn hình cảm ứng hay không), không có dữ liệu cá nhân (NFR-10) (Mới 2026-12-04, V26-96; Sửa 2026-12-05, V26-99: chỉ hiển thị khi khôi phục thất bại, ghi lý do; trước đó: hiển thị ngay khi phần 3D không tải được hay hình 3D mất).
- AC-21.7: WHILE nơi chốn 3D của S31 vẽ chậm hơn khả năng của thiết bị THE SYSTEM SHALL chỉ hạ dần chất lượng hình — trước hết độ phân giải vẽ (tỷ lệ điểm ảnh xuống tới 1), rồi độ nét của bóng, rồi tần số vẽ chuyển động chờ và chuyển động trang trí (không dưới 20 lần mỗi giây) — và nâng chất lượng trở lại khi thiết bị chạy mượt, trong khi luôn cho nhân vật của HV và các nhân vật kia đi bộ có hoạt ảnh bước đi theo AC-16.4, giữ chuyển động chờ, động tác làm việc lặp lại (như đầu bếp nấu) và mọi chuyển động của kịch bản, không hiển thị thông báo nào và giữ mọi chức năng; chỉ yêu cầu giảm chuyển động của thiết bị (AC-21.4) mới dừng chuyển động (Mới 2026-12-05, V26-99; thay cho AC-21.5).
- AC-21.8: WHEN hình 3D của S31 bị mất khi đang hiển thị (ví dụ điện thoại chuyển sang ứng dụng khác hay thiếu bộ nhớ đồ họa) và trở lại trong 3 giây THE SYSTEM SHALL tiếp tục câu chuyện mà không hiển thị màn hình của AC-21.6 và không tải lại trang — trong lúc chờ, thanh trên và bảng dưới vẫn hiển thị và dùng được, chuyến đi hay chuyển động của kịch bản đang diễn ra vẫn tiếp tục theo thời gian thực —, giữ nguyên chặng, lượt, các câu đã hiển thị, phương án đã chọn, số lỗi, bong bóng đang hiển thị, vị trí và hướng của mọi nhân vật và góc nhìn, vẽ lại vùng cảnh với mọi nhân vật ở vị trí hiện tại ngay khi hình trở lại, và không ghi nhận chặng nào hai lần hay bỏ mất chặng nào (Mới 2026-12-05, V26-99).
- AC-21.9: IF phần 3D của S31 không tải được khi S31 mở THEN THE SYSTEM SHALL vẫn hiển thị khung chờ của AC-14.8, tự tải lại phần đó sau 0,5 giây rồi sau 1,5 giây, khi vẫn không được và trang chưa tự tải lại vì một phần không tải được trong phiên của thẻ trình duyệt đó thì tải lại trang đúng một lần (trường hợp một bản phát hành mới đã thay phần 3D) — S31 mở lại theo AC-14.3, AC-14.4 hoặc AC-14.7 —, và chỉ hiển thị màn hình của AC-21.6 với lý do `chunk` khi phần đó vẫn không tải được sau lần tải lại trang (Mới 2026-12-05, V26-99).

### REQ-22: Topic buildings that look like the real place — Diện mạo các công trình chủ đề (S26)

<!-- Story: US-12 · Priority: P1 (AC-22.6: P2) · Screens: S26 · Mới 2026-11-18 (V26-57) · Sửa 2026-11-26 (V26-58): AC-22.5 — máy bay không lăn bánh · Sửa 2026-12-03 (V26-95: V26-70 – V26-73, V26-84, V26-87, V26-88): AC-22.1 – AC-22.5 — công trình điểm nhấn trên khu đất riêng, sân trước, vật trên sân trước không chọn được, Nhà hàng Tân Trung Hoa; mới AC-22.7 (không đèn đường cạnh tre của Nhà hàng) · Sửa 2026-12-04 (V26-96): bỏ AC-22.6 (hình thẻ 2D) — viết lại thành điều kiện "không còn" · Sửa 2026-12-05 (V26-99): AC-22.5 — chỉ đứng yên khi giảm chuyển động, không còn vì khung hình thấp -->

- AC-22.1: WHILE S26 đang mở trên thiết bị hiển thị được hình 3D THE SYSTEM SHALL hiển thị mỗi công trình chủ đề #8 – #14 trong thị trấn với đủ mọi đặc điểm tối thiểu của dòng tương ứng trong bảng "Diện mạo công trình chủ đề" (§7), giống nhau cho mọi HV và mọi workspace (Sửa 2026-12-03, V26-70 – V26-88: các dòng #8 – #14 của bảng viết lại cho công trình điểm nhấn; trước đó: 7 công trình của Phố giao tiếp theo bảng V26-57).
- AC-22.2: THE SYSTEM SHALL dựng mỗi công trình chủ đề #8 – #14 thành một công trình điểm nhấn trên khu đất riêng của AC-2.1 — tòa nhà ở phía sau khu đất; sân trước lát giữa tòa nhà và con phố mà mặt trước quay ra (AC-2.10), có điểm trước cửa đi được và một lối đi được từ cửa ra con phố (với "Khách sạn" đi vòng qua đài phun nước); mọi vật ghi "sân trước:" ở cột "Đặc điểm tối thiểu" của bảng "Diện mạo công trình chủ đề" (§7) đứng trên sân trước và là vật cản khi đi — và giữ tên lơ lửng, nhãn tiến độ và hành động khi chọn của REQ-2 (Sửa 2026-12-03, V26-71; trước đó: giữ thứ tự dọc Phố giao tiếp và cửa quay ra con phố đó như trước khi thiết kế lại).
- AC-22.3: THE SYSTEM SHALL vẽ mỗi công trình chủ đề #8 – #16 khác mọi công trình chủ đề khác và mọi nhà trang trí của 019 ở ít nhất 2 đặc điểm của mục "Kiểu nhà" (019 §7), trong đó ít nhất 1 là mặt bằng, số tầng hoặc kiểu mái, vẽ mặt bằng của mỗi công trình chủ đề #8 – #14 lớn hơn hai lần mặt bằng của mọi công trình của 019 và 021 trong thị trấn (Sửa 2026-12-03, V26-71), và không tính công trình chủ đề nào vào số nhà trang trí hay số kiểu nhà tối thiểu của 019 §7.
- AC-22.4: WHEN HV chạm hoặc nhấp một phần ghi ở cột "Phần chọn được" của bảng "Diện mạo công trình chủ đề" (§7) — một phần của chính công trình, ví dụ cửa xoay của "Khách sạn", mái che sọc của "Siêu thị & chợ", cốc trà sữa trên mái của "Trà sữa & cà phê", đài kiểm soát hay máy bay của "Sân bay" — mà không kéo quá 10 px THE SYSTEM SHALL làm như khi chạm thân công trình chủ đề chứa phần đó (AC-2.3), còn khi HV chạm một vật trên sân trước của công trình #8 – #14 (bàn ngoài trời, sạp chợ, taxi, xe buýt, xe cứu thương, máy ATM, hòm thư…) thì làm như chạm một điểm không đi được của 019 AC-12.5 — nhân vật đi tới điểm đi được gần điểm đã chạm nhất, không làm nổi bật công trình và không mở màn hình nào (Sửa 2026-12-03, V26-71; trước đó: bàn ghế ngoài hiên, sạp chợ, taxi, xe cứu thương, máy ATM cũng là phần chọn được).
- AC-22.5: WHILE thiết bị yêu cầu giảm chuyển động (019 AC-11.5) THE SYSTEM SHALL hiển thị đứng yên mọi chi tiết ghi ở cột "Chuyển động trang trí" của bảng "Diện mạo công trình chủ đề" (§7) — ví dụ cửa xoay của "Khách sạn", cốc trà sữa trên mái của "Trà sữa & cà phê" — và giữ mọi chức năng của S26, còn trên thiết bị chậm các chi tiết đó vẫn chuyển động, chỉ chất lượng hình của S26 được hạ theo 019 (Sửa 2026-12-03, V26-84: đèn lồng của "Nhà hàng" không còn chuyển động; Sửa 2026-12-05, V26-99: bỏ điều kiện "hoặc S26 đã dừng chuyển động liên tục (019 AC-11.6)" — S26 không còn dừng chuyển động vì khung hình thấp).
- AC-22.6: THE SYSTEM SHALL không hiển thị thẻ 2D hay hình 2D nào của công trình chủ đề #8 – #16 trên S26 — khi S26 không hiển thị được hình 3D, S26 theo 019 — (bỏ 2026-12-04, V26-96 — viết lại thành điều kiện "không còn" để kiểm thử hồi quy; trước đó: WHILE S26 hiển thị ở bản 2D (019 AC-11.3) thẻ của mỗi công trình chủ đề #8 – #16 dùng một hình 2D của công trình sau khi thiết kế lại, cho thấy ít nhất 2 đặc điểm tối thiểu của dòng tương ứng trong bảng "Diện mạo công trình chủ đề", §7).
- AC-22.7: THE SYSTEM SHALL không đặt đèn đường nào trên sân trước của "Nhà hàng" và không đặt đèn đường nào trên vỉa hè trong vòng 3,8 mét bản đồ quanh các chậu tre của sân trước đó, để các đèn đá trên sân trước là đèn duy nhất chiếu sáng hiên, trong khi đèn ở các ngã tư và trên các con phố khác giữ nguyên theo 019 (Mới 2026-12-03, V26-88).

### REQ-23: Outskirts, airport and train station — Ngoại ô, "Sân bay" và "Ga tàu" (S26)

<!-- Story: US-13 · Priority: P1 · Screens: S26, S29, S31 · Mới 2026-11-18 (V26-57) · Sửa 2026-11-26 (V26-58): AC-23.2, AC-23.8 — 3 máy bay đỗ đứng yên (chủ dự án) · Sửa 2026-11-29 (V26-61): AC-23.5 — không mở S29, S30 hay S31 · Sửa 2026-12-03 (V26-95): AC-23.1 — ngoại ô của 022 là ngoại ô phía nam (bản đồ có thêm ngoại ô phía tây của 024 và phía đông của 019) -->

- AC-23.1: WHILE S26 đang mở trên thiết bị hiển thị được hình 3D THE SYSTEM SHALL hiển thị ở phía nam của thị trấn, bên kia một dải rừng ngăn, vùng "Ngoại ô" của §7 — nối với lưới phố của thị trấn bằng đúng một con đường xuyên qua dải rừng ngăn ("Đường ra ngoại ô") —, với dải bìa rừng bao quanh toàn bộ bản đồ đã mở rộng ở cả bốn phía, ở cùng vị trí cho mọi HV và mọi workspace, trong đó ngoại ô phía tây (024 "Chùa") và ngoại ô phía đông (019 "Trang trại bò sữa"), mỗi vùng sau dải rừng riêng của nó, không thuộc module này và không có công trình chủ đề nào (Sửa 2026-12-03, V26-95: nêu rõ phía nam vì bản đồ đã có thêm hai vùng ngoại ô khác — 024 V26-67, 019 V26-70).
- AC-23.2: THE SYSTEM SHALL hiển thị ở ngoại ô công trình #15 "Sân bay" với đủ mọi đặc điểm tối thiểu của dòng "Sân bay" trong bảng "Diện mạo công trình chủ đề" (§7) — đường băng có vạch và đèn mép, đường lăn, sân đỗ có đúng 3 máy bay chở khách đỗ đứng yên, đài kiểm soát, nhà ga hành khách có mặt kính và biển 机场, hàng rào thấp quanh khu bay —, trong đó cửa nhà ga hành khách quay ra sân trước nhà ga là cửa của công trình.
- AC-23.3: THE SYSTEM SHALL hiển thị ở ngoại ô công trình #16 "Ga tàu" với đủ mọi đặc điểm tối thiểu của dòng "Ga tàu" trong bảng "Diện mạo công trình chủ đề" (§7) — nhà ga có đồng hồ lớn và biển 火车站, sân ga có mái che dọc ít nhất 2 đường ray đặt trên tà vẹt, một đoàn tàu đỗ ở sân ga, đèn tín hiệu, một chỗ chắn tàu nơi con đường cắt qua đường ray —, trong đó cửa nhà ga quay ra sân trước nhà ga là cửa của công trình, và điểm trước cửa của "Ga tàu" cách điểm trước cửa của "Sân bay" ít nhất 12 mét bản đồ.
- AC-23.4: THE SYSTEM SHALL tính vào mặt đi được của 019 (019 §7) lòng đường và vỉa hè của "Đường ra ngoại ô", bãi cỏ của ngoại ô, sân trước nhà ga hành khách, sân trước nhà ga tàu và mặt đường ở chỗ chắn tàu, và tính là vật cản dải rừng ngăn (trừ con đường), đường băng, đường lăn, sân đỗ, đường ray (trừ chỗ chắn tàu), sân ga, mọi tòa nhà, máy bay, đoàn tàu, đèn tín hiệu và hàng rào, để nhân vật chỉ qua đường ray ở chỗ chắn tàu và không bao giờ đi lên đường băng, đường lăn hay sân đỗ.
- AC-23.5: IF HV chạm hoặc nhấp (không kéo quá 10 px) đường băng, đường lăn, sân đỗ, đường ray hay dải rừng THEN THE SYSTEM SHALL đặt dấu đích tại điểm của mặt đi được gần điểm đã chạm nhất và cho nhân vật đi tới đó theo 019 AC-12.5, không mở S29, S30 hay S31.
- AC-23.6: THE SYSTEM SHALL cho nhân vật đi ra ngoại ô ở đúng tốc độ đi trong thị trấn (019 AC-12.7, tính với các công trình trong thị trấn), theo lộ trình không dài quá 1,2 lần lộ trình ngắn nhất trên mặt đi được, sao cho quãng đường từ điểm xuất phát giữa quảng trường tới điểm trước cửa của "Sân bay" và tới điểm trước cửa của "Ga tàu" mỗi quãng mất từ 10 đến 15 giây.
- AC-23.7: THE SYSTEM SHALL áp dụng các quy tắc kéo, phóng to và góc nhìn của 019 cho toàn bộ bản đồ đã mở rộng — kéo tới khi bất kỳ điểm nào bên trong mép bìa rừng, kể cả ngoại ô, tới giữa cửa sổ (019 AC-5.1); mức nhỏ nhất (0 %) giữ toàn bộ bản đồ đã mở rộng cùng một dải bìa rừng ở mỗi phía trọn trong cửa sổ và mức lớn nhất (100 %) như 019 AC-5.2; góc nhìn đi theo nhân vật trên cả lộ trình ra ngoại ô (019 AC-13.1) —, và giữ góc nhìn ban đầu của 019 (mức 50 %, nhân vật ở giữa cửa sổ).
- AC-23.8: THE SYSTEM SHALL cho máy bay, đoàn tàu, đèn đường băng, đèn tín hiệu và thanh chắn tàu chỉ là vật trang trí không lên, lái hay điều khiển được, trong đó 3 máy bay luôn đứng yên ở chỗ đỗ trên sân đỗ, không lăn bánh, đoàn tàu đứng yên ở sân ga, thanh chắn tàu luôn mở cho con đường, đèn không nhấp nháy, và không vật trang trí nào chuyển động trên mặt đi được.

### REQ-24: "Chỉ đường" rows "Ga tàu" and "Sân bay" in the "Giao tiếp" group — Hai dòng "Ga tàu", "Sân bay" trong nhóm "Giao tiếp" của menu "Chỉ đường" (S26)

<!-- Story: US-7 · Priority: P2 · Screens: S26 · Mới 2026-11-18 (V26-57) · Sửa 2026-11-26 (V26-58), 2026-11-29 (V26-61): AC-24.2 — tới nơi không mở gì; lần chạm kế tiếp mở màn hình của AC-2.3 · Sửa 2026-12-03 (V26-95: V26-90): AC-24.1, AC-24.3, AC-24.4 — "Ga tàu" và "Sân bay" là dòng con 8 và 9 của nhóm "Giao tiếp", không còn là dòng #8 / #9 trên cùng · Sửa 2026-12-04 (sửa lỗi QA TC-167): AC-24.4 — nhóm "Giao tiếp" cao ≤ 70 % cửa sổ -->

- AC-24.1: THE SYSTEM SHALL hiển thị trong nhóm "Giao tiếp" của menu "Chỉ đường" (AC-2.6), ngay sau 7 dòng chủ đề 1 – 7, dòng con thứ 8 có tên ngắn "Ga tàu" với biểu tượng 3D cho thấy nhà ga tàu cùng sân ga có đoàn tàu và dòng con thứ 9 có tên ngắn "Sân bay" với biểu tượng 3D vẽ từ bản đồ cho thấy nhà ga hành khách cùng một đoạn đường băng hoặc sân đỗ có máy bay, theo đúng quy tắc của 019 AC-14.7 và AC-14.8, và không hiển thị "Ga tàu" hay "Sân bay" là dòng trên cùng của menu (Sửa 2026-12-03, V26-90; trước đó: dòng thứ 8 "Sân bay" và dòng thứ 9 "Ga tàu" trên cùng của menu).
- AC-24.2: WHEN HV chọn dòng "Sân bay" hoặc "Ga tàu" trong menu "Chỉ đường" THE SYSTEM SHALL đóng menu, đặt dấu đích tại điểm trước cửa của công trình đó, làm nổi bật công trình trong lúc nhân vật đi tới như điểm đến loại công trình "Cửa hàng" của 019 (019 AC-15.1), và khi tới nơi dừng nhân vật, quay nhân vật về phía cửa mà không mở S29 hay S31 (019 AC-15.3), để lần chạm công trình đó kế tiếp mở ngay màn hình của AC-2.3.
- AC-24.3: THE SYSTEM SHALL cho hai dòng "Ga tàu" và "Sân bay" dùng được bằng bàn phím và trình đọc màn hình như mọi dòng của menu và của một nhóm (019 AC-14.3, AC-14.4), với tên đọc được đúng bằng tên ngắn và vị trí của dòng trong 9 dòng con của nhóm "Giao tiếp" (Sửa 2026-12-03, V26-90; trước đó: vị trí trong menu 9 dòng).
- AC-24.4: IF cửa sổ cao dưới 640 px (ví dụ điện thoại cầm ngang) THEN THE SYSTEM SHALL cho cuộn các dòng của menu "Chỉ đường" và 9 dòng con của nhóm "Giao tiếp" bên trong theo 019 AC-14.9 mà không hiển thị thanh cuộn, với ít nhất 5 dòng trọn vẹn nhìn thấy cùng lúc ở cửa sổ cao 360 px, trong đó menu và nhóm "Giao tiếp" khi mở mỗi cái cao không quá 70 % chiều cao cửa sổ (ví dụ ≤ 252 px ở 640×360) (Sửa 2026-12-03, V26-90; trước đó: 9 dòng của menu · Sửa 2026-12-04, sửa lỗi QA TC-167: giới hạn 70 % cho cả nhóm "Giao tiếp").

### REQ-25: One continuous conversation per topic — Cuộc hội thoại liên tục rẽ nhánh của chủ đề (S30) — thôi áp dụng từ V26-59

<!-- Story: US-14 (thôi áp dụng) · Priority: — · Screens: S30 · Mới 2026-11-26 (V26-58); thôi áp dụng 2026-11-27 (V26-59 rút lại V26-58). Các AC dưới được viết lại thành điều kiện "không còn" để kiểm thử hồi quy; mã AC giữ nguyên, không dùng lại cho nội dung khác. -->

- AC-25.1: WHEN HV mở S30 của một tình huống của chủ đề chưa chuyển sang câu chuyện 3D THE SYSTEM SHALL hiển thị ngay bối cảnh và câu đầu tiên của kịch bản tình huống đó (AC-4.3, AC-5.1), không có bối cảnh chung hay phần mở đầu của một cuộc hội thoại chủ đề (thôi áp dụng từ V26-59 — trước đó: lần ghé bắt đầu bằng bối cảnh chung và phần mở đầu).
- AC-25.2: THE SYSTEM SHALL không đổi nhân vật kia trên S30 sang một nhân vật khác bằng câu chuyển trong một lần học (thôi áp dụng từ V26-59 — trước đó: câu chuyển khi nhánh thuộc nhân vật khác).
- AC-25.3: WHEN câu cuối của kịch bản một tình huống hiển thị trên S30 THE SYSTEM SHALL hiển thị nút "Xem tổng kết" theo AC-5.4, không có dòng "Đã xong tình huống {tên tình huống} · {k} lỗi" hay câu hỏi thêm (thôi áp dụng từ V26-59).
- AC-25.4: THE SYSTEM SHALL không có câu chào ra về do HV chọn ở lượt hỏi thêm hay phần kết chung trên S30 — lời chào tạm biệt nằm trong kịch bản của từng tình huống (thôi áp dụng từ V26-59).
- AC-25.5: THE SYSTEM SHALL không lưu lần học dở trên S30, trong đó mỗi lần mở S30 bắt đầu một lần học mới từ câu đầu tiên của tình huống (AC-10.2) (thôi áp dụng từ V26-59 — trước đó: lần ghé mới từ phần mở đầu).

### REQ-26: Choosing what to do — Lượt chọn việc và lượt hỏi thêm (S30) — thôi áp dụng từ V26-59

<!-- Story: US-14 (thôi áp dụng) · Priority: — · Screens: S30, S31 · Mới 2026-11-26 (V26-58); thôi áp dụng 2026-11-27 (V26-59). Các AC dưới là điều kiện "không còn" để kiểm thử hồi quy. -->

- AC-26.1: THE SYSTEM SHALL không hiển thị lượt chọn việc — lời nhắc "Chọn việc bạn muốn làm." với 3 câu chọn việc đều đúng — trên S29, S30 hay S31 (thôi áp dụng từ V26-59).
- AC-26.2: THE SYSTEM SHALL không hiển thị lượt hỏi thêm — lời nhắc "Làm thêm việc khác hoặc chào ra về." và phương án "Ra về" — trên S29, S30 hay S31 (thôi áp dụng từ V26-59).
- AC-26.3: THE SYSTEM SHALL chấm mọi lượt của HV trên S30 và S31 theo REQ-6 — đúng 1 phương án đúng, mỗi phương án sai tính một lỗi và có gợi ý — và không có lượt nào mà mọi phương án đều được chấp nhận (thôi áp dụng từ V26-59 — trước đó: lượt chọn việc và lượt hỏi thêm không chấm).
- AC-26.4: THE SYSTEM SHALL cho mỗi lần học trên S30 đúng một tình huống, không cho HV chọn tình huống khác hay học thêm tình huống thứ hai trong cùng lần học (thôi áp dụng từ V26-59 — trước đó: nhiều nhánh trong một lần ghé).
- AC-26.5: THE SYSTEM SHALL không có phím 1 – 3 hay tên đọc được dành riêng cho lượt chọn việc và lượt hỏi thêm, vì các lượt đó không còn; bàn phím theo AC-13.1, giọng đọc theo REQ-8 (thôi áp dụng từ V26-59).

### REQ-27: Topic-by-topic rollout of the 3D stories — Chuyển từng chủ đề sang câu chuyện 3D

<!-- Story: US-15, US-16, US-18 · Priority: P1 · Screens: S26, S29, S30, S31 · Mới 2026-11-29 (V26-61) · Sửa 2026-11-30 (V26-63, V26-64): AC-27.1 — mọi chủ đề đã chuyển; mới AC-27.6 — Sân bay chỉ có câu chuyện · Sửa 2026-12-04 (V26-96): AC-27.2 — không còn thẻ 2D; AC-27.3 — trang S29 / S30 không còn trong sản phẩm -->

> V26-61: chủ dự án chọn làm một khung câu chuyện 3D dùng chung và chuyển từng chủ đề một — Khách sạn trước để chủ dự án
> duyệt, rồi 6 chủ đề còn lại. Trong thời gian chuyển, mỗi chủ đề ở đúng một trong hai trạng thái: **đã chuyển** (câu
> chuyện 3D trên S31, REQ-14 – REQ-21) hoặc **chưa chuyển** (cách học của V26-59: S29 + S30, REQ-3 – REQ-10).
> V26-63 / V26-64 (2026-11-30): mọi chủ đề 1 – 9 đã chuyển; AC-27.3 hiện không áp dụng cho chủ đề nào nhưng được giữ (một chủ đề
> thêm sau này có thể bắt đầu ở trạng thái chưa chuyển).
> V26-96 (2026-12-04): trang S29 / S30 bị gỡ khỏi sản phẩm — trạng thái "chưa chuyển" không còn màn hình nào để hiển thị;
> AC-27.3 chỉ áp dụng lại khi một lần đổi spec đưa S29 / S30 trở lại.

- AC-27.1: THE SYSTEM SHALL coi một chủ đề là "đã chuyển sang câu chuyện 3D" khi và chỉ khi chủ đề đó có trạng thái "Đã chuyển" của bản phát hành đang chạy theo bảng "Lộ trình chuyển sang câu chuyện 3D" (§7) — từ 2026-11-30 cả 9 chủ đề: Nhà hàng (V26-55), Khách sạn (V26-61), chủ đề 3 – 8 (V26-63, theo chủ dự án không chờ duyệt Khách sạn riêng) và Sân bay (chủ đề 9, có câu chuyện ngay từ khi có — V26-64) (Sửa 2026-11-30; trước đó: Khách sạn trước, 6 chủ đề còn lại sau khi chủ dự án duyệt Khách sạn) —, giống nhau cho mọi HV và mọi workspace, và không bao giờ chuyển một chủ đề cho chỉ một phần HV.
- AC-27.2: WHERE một chủ đề đã chuyển sang câu chuyện 3D THE SYSTEM SHALL mở S31 của chủ đề đó từ mọi lối vào — công trình chủ đề ("Ga tàu" với chủ đề 8, "Sân bay" với chủ đề 9 — Sửa 2026-11-30, V26-64; trước đó: với chủ đề 8 cả "Sân bay" và "Ga tàu"), mục của danh sách tương đương, đường dẫn tới S29 của chủ đề hay tới S30 của một tình huống của nó, dấu trang và đường dẫn trực tiếp (Sửa 2026-12-04, V26-96: không còn thẻ của bản 2D) —, hiển thị nhãn "Hôm nay {k}/{n}" của AC-14.1, và không bao giờ hiển thị S29 hay S30 của chủ đề đó.
- AC-27.3: WHERE một chủ đề chưa chuyển sang câu chuyện 3D THE SYSTEM SHALL giữ cho chủ đề đó cách học của V26-59 — mọi lối vào mở S29 (REQ-3), mỗi lần học một tình huống trên S30 (REQ-4 – REQ-10), nhãn "Hôm nay {x}/3" —, và khi HV mở S31 kèm chủ đề đó (ví dụ một đường dẫn tự tạo) thì mở S29 của chủ đề thay cho S31 — từ V26-96 trang S29 / S30 không còn trong sản phẩm và cả 9 chủ đề đã chuyển, nên AC này không áp dụng cho chủ đề nào; một chủ đề thêm sau này chỉ được phát hành ở trạng thái đã chuyển, trừ khi một lần đổi spec đưa S29 / S30 trở lại (Sửa 2026-12-04, V26-96).
- AC-27.4: WHEN một chủ đề 2 – 8 được chuyển sang câu chuyện 3D THE SYSTEM SHALL giữ nguyên, không xóa và không chuyển đổi, mọi lần hoàn thành và "Lần tốt nhất" đã ghi của 3 tình huống của chủ đề đó, không tính chúng vào trạng thái "Đã hoàn thành", "Lần tốt nhất" hay "Hôm nay {k}/{n}" của câu chuyện — câu chuyện của mọi HV bắt đầu ở trạng thái chưa hoàn thành, lần mở đầu tiên là lần đi mới từ chặng 1 —, và không hiển thị chúng trên S31.
- AC-27.5: THE SYSTEM SHALL áp dụng cho câu chuyện 3D của mỗi chủ đề vừa chuyển mọi quy tắc của REQ-14 – REQ-21 như với Nhà hàng — với nơi chốn, nhân vật, điểm gặp, chặng và đoạn nối của chủ đề đó trong §7 —, và không đổi diện mạo công trình (REQ-22, REQ-23), vị trí, tên lơ lửng hay dòng "Chỉ đường" (REQ-24) của chủ đề khi chuyển.
- AC-27.6: THE SYSTEM SHALL coi chủ đề 9 "Sân bay" là chủ đề chỉ có câu chuyện như Nhà hàng — không có tình huống riêng, S29 hay S30 riêng, mọi đường dẫn tới S29 của chủ đề 9 mở S31 của chủ đề 9 theo AC-14.2 — và vẫn coi tình huống 8.2 "Làm thủ tục bay" là tình huống của chủ đề 8 "Ga tàu" theo bảng "Chủ đề và tình huống", để đường dẫn S30 cũ của 8.2 mở S31 của chủ đề 8 và tiến độ tình huống đã ghi của 8.2 được giữ theo AC-27.4 mà không tính vào câu chuyện Sân bay hay câu chuyện Ga tàu.

## 6. Non-Functional Requirements

- NFR-1: Performance: S29 hiển thị đầy đủ (tên, nhân vật của HV, mô tả, 3 tình huống kèm trạng thái "Hôm nay") p95 ≤ 2 giây trên mạng 4G (≥ 10 Mbps) ở chiều rộng 360 px và bắt đầu hiển thị p95 ≤ 1 giây sau khi nhân vật tới cửa công trình chủ đề hoặc sau khi chọn mục / thẻ của chủ đề; câu đầu tiên của S30 hiển thị p95 ≤ 2 giây sau khi chọn "Bắt đầu", "Học lại" hoặc "Tình huống tiếp theo" trên 4G; lần mở S29 và S30 đầu tiên tải thêm ≤ 600 KB dữ liệu sau nén ngoài phần S26 đã tải, trong đó hình minh họa của mỗi nơi chốn ≤ 150 KB.
- NFR-2: Performance: dấu "Đúng" / "Chưa đúng" và khung gợi ý hiển thị p95 ≤ 100 ms sau khi chạm hoặc nhấn phím chọn phương án trên S30 và S31; đổi công tắc "Pinyin" / "Nghĩa" áp dụng cho mọi câu, bong bóng và phương án p95 ≤ 100 ms; trên thiết bị tham chiếu (iPhone với Safari iOS 17 trở lên và điện thoại Android tầm trung 4 GB RAM với Chrome bản hiện hành, cả hai có giọng đọc tiếng Trung Phổ thông) giọng đọc bắt đầu p95 ≤ 500 ms sau khi chọn "Nghe" hay "Nghe chậm" (kể cả "Nghe" của phương án trên S31), và "Nghe chậm" một câu kéo dài ≥ 1,4 lần "Nghe" của cùng câu đó.
- NFR-3: Reliability: khi câu đầu tiên của S30 đã hiển thị, 100% lần học trong kiểm thử 100 lần mất kết nối ở một lượt ngẫu nhiên vẫn đi được tới "Tổng kết"; khi kết nối trở lại trong lúc S30 còn mở, kết quả được lưu ≤ 10 giây sau đó; trong 100 lần lưu có gửi lại yêu cầu, 0 lần hoàn thành bị mất hay làm sai "Lần tốt nhất"; với 100 chuỗi lần học có số lỗi ngẫu nhiên, kể cả hai thiết bị của một HV hoàn thành gần như cùng lúc, "Lần tốt nhất" luôn bằng số lỗi nhỏ nhất đã lưu; với đồng hồ kiểm thử, 100% lần hoàn thành được tính vào trạng thái "Hôm nay" của đúng ngày theo giờ Việt Nam của lần ghi nhận, kể cả trong khoảng 23:59:58 – 00:00:02.
- NFR-4: Content quality: 100% trong 21 tình huống của chủ đề 2 – 8, 5 chặng của câu chuyện Nhà hàng và câu chuyện 3D của mỗi chủ đề 2 – 9 đã chuyển đạt mọi quy tắc nội dung khi kiểm tra tự động — mỗi tình huống: bối cảnh có, 6 – 12 câu, 3 – 6 lượt của HV, 5 – 10 từ mới; câu chuyện Nhà hàng: đúng 5 chặng theo §7, mỗi chặng có bối cảnh, 4 – 12 câu, 2 – 6 lượt, 0 – 10 từ mới, mỗi đoạn nối 0 – 2 câu nối và 0 lượt, cả câu chuyện 15 – 25 lượt và 20 – 40 từ mới, chặng 1 khớp nguyên văn kịch bản tham chiếu (AC-11.6); câu chuyện của chủ đề 2 – 8 (V26-61): đúng 3 chặng theo thứ tự của §7 (chủ đề 8: 8.1, 8.3, 8.2), mỗi chặng khớp nguyên văn mọi câu, phương án, gợi ý, lời nhắc và từ mới của tình huống của nó trừ đúng các chỉnh sửa của bảng "Chỉnh sửa khi nối tình huống" (0 khác biệt nào khác), đúng 2 đoạn nối với 0 – 2 câu nối và 0 lượt, 0 từ của câu nối nằm ngoài HSK 1 – n của chặng sau mà không có trong "Từ mới" của chặng đó (AC-11.11, AC-11.12); (V26-62 – V26-64) câu chuyện Khách sạn đúng 5 chặng, Ga tàu đúng 3, Sân bay đúng 4 theo các bảng của §7, chặng có nguồn là tình huống khớp nguyên văn tình huống đó (0 khác biệt ngoài bảng "Chỉnh sửa khi nối tình huống"), mỗi chặng mới có bối cảnh, 4 – 12 câu, 2 – 6 lượt, 0 – 10 từ mới, mỗi câu chuyện trong giới hạn lượt và từ mới của AC-11.14, đoạn nối 0 lượt (AC-11.13, AC-11.14); với mọi tình huống và chặng: mỗi lượt đúng 3 phương án khác nhau với đúng 1 câu đúng, mỗi câu sai có gợi ý, lời nhắc có ở mọi lượt không đứng ngay sau câu của nhân vật kia, mỗi câu, câu nối và phương án có đủ chữ Hán / pinyin / nghĩa, pinyin chỉ dùng chữ Latinh và dấu thanh hợp lệ, số âm tiết pinyin khớp số chữ Hán (trừ 儿 hóa), mọi từ ngoài danh mục HSK 1 – n có trong "Từ mới" (AC-11.4); 100% tình huống, chặng, câu nối và bối cảnh — từ V26-61 cả bối cảnh chặng, chuyển động, câu nối và câu được chỉnh sửa khi nối của câu chuyện của mỗi chủ đề 2 – 9, từ V26-62 – V26-64 cả mọi câu của 6 chặng mới — được một giáo viên tiếng Trung đọc soát (chữ Hán, pinyin, nghĩa, độ tự nhiên, cấp HSK, câu sai rõ ràng, câu chuyện liền mạch) và được chủ dự án duyệt trước khi phát hành tới HV thật (AC-11.12), với 0 lỗi còn lại sau lượt sửa cuối.
- NFR-5: Accessibility: S29, S30 và S31 (kể cả "Tổng kết", các hộp "Rời tình huống?", "Rời câu chuyện?", "Bắt đầu lại từ đầu?", menu "Tùy chọn", "Lịch sử hội thoại", bong bóng, khung gợi ý nổi và màn hình "Không tải được hình 3D" của S31 (AC-21.6) ở mọi chủ đề đã chuyển — Sửa 2026-12-04, V26-96; trước đó: bản 2D của S31) đạt WCAG 2.1 AA (tương phản chữ ≥ 4,5:1; các tiêu chí 1.3.1, 1.4.1, 1.4.3, 1.4.11, 2.1.1, 2.4.3, 2.4.7, 3.1.2, 4.1.2, 4.1.3); 100% chữ Hán và pinyin được đánh dấu ngôn ngữ theo AC-13.2; trạng thái "Đúng", "Chưa đúng", "Hôm nay: Chưa học", "Hôm nay: Đã hoàn thành", "Đã hoàn thành" nhận ra được không cần màu trong 100% trường hợp; 100% chức năng dùng được bằng bàn phím với tiêu điểm nhìn thấy được, và câu chuyện 3D của mọi chủ đề đã chuyển đi trọn được chỉ bằng bàn phím và chỉ bằng trình đọc màn hình trong 100% lần thử; quy tắc tiêu điểm của AC-13.4, AC-13.5 và AC-21.2 đúng trong 100% lần thử.
- NFR-6: Usability: S29 và S30 dùng được ở chiều rộng 360–430 px cầm dọc và từ 1024 px bằng chuột và bàn phím, không có cuộn ngang ở 360–1920 px; mọi nút và phương án có vùng chạm ≥ 44×44 px; chữ Hán trong dòng hội thoại và phương án cao ≥ 20 px, pinyin và nghĩa ≥ 13 px; 0 chữ bị cắt hay chồng lên nhau ở 360×640 – 430×932 và 1024×768 – 1920×1080; ở 360×640 với "Pinyin" bật và "Nghĩa" tắt, câu mới nhất của nhân vật kia và cả 3 phương án nhìn thấy cùng lúc không cần cuộn ở 100% lượt của 21 tình huống của chủ đề 2 – 8; từ 1024 px cảnh 2D rộng 35 – 50% và cảnh cùng phần hội thoại rộng ≥ 90% chiều rộng cửa sổ.
- NFR-7: Privacy: 0 trường tiến độ Giao tiếp hằng ngày của một HV (kể cả tiến độ câu chuyện 3D và số chặng hôm nay) được gửi tới thiết bị của HV khác hoặc của GV, kiểm chứng bằng kiểm thử tự động bao phủ 100% màn hình S09, S10, S12, S26, S29, S30, S31, T01, T04, T11, T15, T23 – T28 với ít nhất 2 HV có tiến độ ở ít nhất 2 workspace; 100% lần GV mở S29 / S30 / S31 trong kiểm thử nhận A05; 0 dữ liệu cá nhân (họ tên, email, mã HV) có trong văn bản gửi cho giọng đọc của thiết bị.
- NFR-8: Compatibility: 100% chức năng của S29, S30 và S31 hoạt động trên Safari iOS 16.4 trở lên, Chrome Android 10 trở lên và 2 phiên bản chính mới nhất của Chrome, Edge, Firefox, Safari trên máy tính — "Nghe", "Nghe chậm", "Tự động đọc" trên mọi thiết bị trong số đó có giọng đọc tiếng Trung Phổ thông, AC-8.4 trên thiết bị không có; nơi chốn 3D của S31 (mọi chủ đề đã chuyển) trên mọi thiết bị trong số đó hiển thị được hình 3D, màn hình "Không tải được hình 3D" (AC-21.6) trên thiết bị không hiển thị được (Sửa 2026-12-04, V26-96; trước đó: bản 2D, AC-21.1) —, kiểm chứng trên ≥ 2 iPhone và ≥ 2 điện thoại Android thật trước mỗi bản phát hành.
- NFR-9: Usability: với 7 công trình chủ đề trong thị trấn (từ V26-69 – V26-71 mỗi công trình trên khu đất riêng; không còn biển hiệu "Phố giao tiếp"), "Sân bay" và "Ga tàu" trên S26, các ngưỡng của 019 vẫn đạt — 0 px chồng lấn giữa các tên lơ lửng (kể cả nhãn "Hôm nay {x}/3" và "Hôm nay {k}/{n}", dài nhất "Hôm nay 5/5") ở mọi góc nhìn và vùng chạm ≥ 44×44 px (019 NFR-4), tốc độ khung hình trên thiết bị tham chiếu (019 NFR-2), nhóm "Giao tiếp" của menu "Chỉ đường" với 9 dòng con (V26-90; 8 dòng trên cùng của menu theo 019), mỗi dòng cao ≥ 44 px, không cần cuộn ở mọi cửa sổ rộng 360 – 1920 px và cao 640 – 1080 px và cao ≤ 70% chiều cao cửa sổ ở 360×640 – 430×932 (019 NFR-10; 9 dòng × 44 px cùng lề trên dưới ≤ 448 px = 70% của 640 px) —, và phần Phố giao tiếp có từ V26-54 làm lần mở S26 đầu tiên tải thêm ≤ 300 KB dữ liệu sau nén so với khi không có 022 (phần thêm của V26-57 tính riêng ở NFR-15).
- NFR-10: Observability: 100% lần mở S29 (chủ đề, nguồn: công trình, mục danh sách, đường dẫn — từ V26-96 không còn trang S29: đường dẫn S29 được ghi là lần mở S31 với nguồn đường dẫn), lần bắt đầu tình huống, lần hoàn thành (tình huống, số lỗi, thời lượng), lần rời trước khi xong (lượt đã tới), lần mở S31 (chủ đề, nguồn: công trình, mục danh sách hay đường dẫn; lần đi mới hay tiếp tục, bỏ lần đi của ngày trước — AC-14.7; đúng một dòng cho mỗi lần mở, dù S31 được mở bằng cách nào), lần bắt đầu và lần xong mỗi chặng (chủ đề, chặng, số lỗi, thời lượng, có được tính vào "Hôm nay" không), lần từ chối một chặng của lần đi ngày trước (AC-19.8), lần rời giữa chặng (chặng, lượt đã tới), lần "Bắt đầu lại từ đầu", lần hoàn thành câu chuyện (chủ đề, tổng số lỗi, tổng thời lượng), lần nơi chốn 3D của S31 xuống mức chất lượng hình thấp nhất (AC-21.7; từ V26-99 thay cho lần dừng chuyển động vì khung hình thấp), lần mở màn hình của chủ đề 8 "Ga tàu" và chủ đề 9 "Sân bay" (nguồn: chạm "Sân bay", chạm "Ga tàu", mục danh sách hay đường dẫn — V26-57, V26-64), lần chuyển hướng từ S29 / S30 của chủ đề đã chuyển sang S31 (AC-14.2; đúng một dòng mỗi lần chuyển địa chỉ), thiết bị không có giọng đọc tiếng Trung Phổ thông (họ hệ điều hành / trình duyệt), lỗi đọc câu và lỗi lưu kết quả hay tiến độ (kèm số lần thử lại) được ghi nhật ký có cấu trúc gồm thời điểm, mã HV, mã workspace, mã chủ đề, mã tình huống hoặc mã chặng, loại thao tác và kết quả, không chứa họ tên, email hay lời thoại, truy vết được trong ≥ 90 ngày; từ V26-96 nhật ký không còn trường "bản 3D hay bản 2D", sự kiện chuyển sang bản 2D hay nguồn "thẻ 2D" (Sửa 2026-12-04, V26-96); từ V26-99, 100% lần màn hình "Không tải được hình 3D" hiển thị trên S31 được ghi đúng một sự kiện phía trình duyệt gồm thời điểm, màn hình, lý do (`noWebGL`, `chunk`, `contextLost`, `init`) và loại thiết bị (họ trình duyệt và hệ điều hành kèm số phiên bản chính, tỷ lệ điểm ảnh, kích thước cửa sổ, cảm ứng hay không), không có họ tên, email hay chuỗi nhận dạng trình duyệt đầy đủ (AC-21.6) (Sửa 2026-12-05, V26-99).
- NFR-11: Performance: thanh trên và khung chờ của S31 (AC-14.8) hiển thị p95 ≤ 2 giây trên mạng 4G (≥ 10 Mbps) ở chiều rộng 360 px sau khi nhân vật tới cửa công trình của một chủ đề đã chuyển hoặc sau khi chọn mục của nó; S31 sẵn sàng — nơi chốn 3D vẽ đầy đủ và bảng dưới hiển thị (AC-14.8) — ≤ 2 giây trên điện thoại tầm trung (iPhone XR / 11, Android 4 GB RAM, 4G nhanh), ≤ 3,5 giây trên điện thoại yếu (Android 3 GB RAM, 4G chậm) và ≤ 1 giây trên máy tính, đo bằng `node .sdd/scripts/sdd.mjs run perf` (Sửa 2026-12-05, V26-99 — kế hoạch hiệu năng Giải trí §1; trước đó: phần không phải 3D p95 ≤ 2 giây, không chờ phần 3D, nơi chốn 3D p95 ≤ 3 giây); lần mở S31 đầu tiên tải thêm ≤ 800 KB dữ liệu sau nén ngoài phần S26 đã tải (kể cả phần 3D và nhân vật chibi S26 đã dùng) — chỉ tính mã, kiểu trình bày và dữ liệu riêng của S31, không tính phông chữ Hán dùng chung của cả ứng dụng, kể cả các phần phông chữ được tải thêm khi S31 hiển thị chữ Hán mới (Sửa 2026-12-04, V26-97 Q4) —, và lần mở S31 đầu tiên của mỗi chủ đề khác sau đó tải thêm ≤ 300 KB; nơi chốn và các nhân vật không dùng tệp mô hình 3D tải từ bên ngoài (0 tệp, như 019 NFR-1).
- NFR-12: Performance: đo bằng `node .sdd/scripts/sdd.mjs run perf` trong lúc HV tương tác (nhân vật của HV đi bộ, các nhân vật khác chuyển động, bong bóng hiển thị), nơi chốn 3D của S31 ở mọi chủ đề đã chuyển đạt — trên điện thoại tầm trung (iPhone XR / 11, Android 4 GB RAM): trung bình ≥ 55 và phần trăm thứ 5 ≥ 45 khung hình/giây, 0 khung hình dài hơn 100 ms, mọi tác vụ dài trên luồng chính ≤ 200 ms; trên điện thoại yếu (Android 3 GB RAM): trung bình ≥ 30 và phần trăm thứ 5 ≥ 25 khung hình/giây, ≤ 1 khung hình dài hơn 100 ms mỗi phút, tác vụ dài ≤ 300 ms; trên máy tính (chip đồ họa tích hợp, 1280 – 1920 px): 60 và ≥ 55 khung hình/giây, 0 khung hình dài hơn 100 ms, tác vụ dài ≤ 100 ms — với 0 chuyển động hay tính năng bị bỏ (AC-21.7), được xác nhận thêm trên ≥ 1 iPhone và ≥ 1 điện thoại Android thật trước mỗi bản phát hành (Sửa 2026-12-05, V26-99; trước đó: trung vị ≥ 30 và phần trăm thứ 5 ≥ 24 khung hình/giây trên Android tầm trung 4 GB và iPhone iOS 17 trong 60 giây); kể cả ở cửa sổ 1920 × 1080 với tỷ lệ điểm ảnh của thiết bị 2, không quá 2,4 triệu điểm ảnh được vẽ mỗi khung hình; nhân vật của HV bắt đầu đi p95 ≤ 150 ms sau khi chạm sàn, chạm nhân vật có dấu chỉ hoặc chọn "Nói chuyện với {vai}"; bong bóng của một câu hiển thị p95 ≤ 100 ms sau thời điểm câu đó tới lượt (AC-5.3, AC-17.5).
- NFR-13: Usability: S31 dùng được ở chiều rộng 360–430 px cầm dọc và từ 1024 px bằng chuột và bàn phím, không có cuộn ngang ở 360–1920 px; ở 360×640 với "Pinyin" bật và "Nghĩa" tắt, bong bóng của câu mới nhất (trọn vẹn) và cả 3 phương án nhìn thấy cùng lúc — phương án trong bảng dưới, cuộn bên trong bảng nếu cần — ở 100% lượt của mọi chặng của mọi câu chuyện đã chuyển; bảng dưới giữ đúng chiều cao của AC-18.1 (± 1 px) qua 100% lần chọn phương án và lần hiện khung gợi ý; chữ Hán trong bong bóng và phương án cao ≥ 20 px, pinyin và nghĩa ≥ 13 px; mọi nút, phương án và vùng chạm của mỗi nhân vật kia ≥ 44×44 px ở mọi góc nhìn; 0 bong bóng bị cắt hay chồng lên thanh trên hoặc bảng dưới ở 360×640 – 430×932 và 1024×768 – 1920×1080; nền bong bóng đục ≥ 95% và chữ trong bong bóng tương phản ≥ 4,5:1 với nền đó.
- NFR-14: Reliability: trong 100 lần rời S31 ở một điểm ngẫu nhiên (giữa chặng, giữa hai chặng, trong đoạn nối, lúc đang lưu), lần mở kế tiếp trong cùng ngày trên cùng thiết bị và trên thiết bị khác tiếp tục đúng từ đầu chặng đầu tiên chưa xong ở 100% lần, với 0 chặng đã xong bị mất hay bị tính hai lần và 0 lần hoàn thành câu chuyện bị mất; khi kết nối trở lại trong lúc S31 còn mở, tiến độ được lưu ≤ 10 giây sau đó; khi hai thiết bị của một HV cùng xong một chặng gần như cùng lúc, chặng đó được ghi nhận đúng 1 lần; với 100 chuỗi lần đi có số lỗi ngẫu nhiên, "Lần tốt nhất" luôn bằng tổng số lỗi nhỏ nhất của các lần đi đã hoàn thành; với đồng hồ kiểm thử qua 00:00, 100% lần mở S31 sau đó bắt đầu từ chặng 1 và 0 chặng của lần đi cũ được tính vào "Hôm nay {k}/{n}" của ngày mới.
- NFR-15: Performance: so với S26 trước V26-57, phần thiết kế lại 7 công trình chủ đề và phần ngoại ô (dải rừng ngăn, "Đường ra ngoại ô", "Sân bay", "Ga tàu") làm lần mở S26 đầu tiên tải thêm ≤ 400 KB dữ liệu sau nén, dùng 0 tệp mô hình 3D tải từ bên ngoài (mọi hình khối dựng bằng chương trình như 019 §7), và các ngưỡng tải của 019 vẫn đạt — từ V26-99: mở S26 lần đầu tới khi bản đồ 3D sẵn sàng ≤ 3 giây trên điện thoại tầm trung, ≤ 5 giây trên điện thoại yếu, ≤ 1,5 giây trên máy tính, đo bằng `node .sdd/scripts/sdd.mjs run perf` (Sửa 2026-12-05, V26-99; trước đó: 019 NFR-1 — phần không phải 3D của S26 p95 ≤ 2 giây, bản đồ 3D p95 ≤ 3 giây trên mạng 4G (≥ 10 Mbps) ở chiều rộng 360 px).
- NFR-16: Performance: đo bằng `node .sdd/scripts/sdd.mjs run perf`, bản đồ đã mở rộng đạt các ngưỡng khung hình của 019 từ V26-99 — điện thoại tầm trung trung bình ≥ 55 và phần trăm thứ 5 ≥ 45 khung hình/giây với 0 khung hình dài hơn 100 ms, điện thoại yếu ≥ 30 và ≥ 25 khung hình/giây, máy tính 60 và ≥ 55 khung hình/giây (Sửa 2026-12-05, V26-99; trước đó: trung vị ≥ 30, phần trăm thứ 5 ≥ 24 khung hình/giây trên Android tầm trung 4 GB và iPhone iOS 17 — 019 NFR-2) — trong 60 giây kéo, phóng to thu nhỏ và cho nhân vật đi từ quảng trường ra "Sân bay" rồi "Ga tàu", kể cả ở mức nhỏ nhất (toàn bộ bản đồ đã mở rộng trong cửa sổ, với 3 máy bay đỗ trên sân đỗ — V26-58); nhân vật bắt đầu đi p95 ≤ 150 ms sau khi chạm hoặc chọn dòng "Sân bay" / "Ga tàu", kể cả khi đích là điểm trước cửa của công trình ngoại ô xa nhất so với vị trí của nhân vật; biểu tượng 3D của mọi dòng menu "Chỉ đường" — kể cả 9 dòng con của nhóm "Giao tiếp" (V26-90) — hiển thị p95 ≤ 2 giây sau khi bản đồ 3D tải xong (019 NFR-10).
- NFR-17: Usability: ở 360×640 – 430×932 và 1280×720 – 1920×1080, mức phóng to 50 %, khi một công trình #8 – #16 ở giữa cửa sổ thì ít nhất 2 đặc điểm tối thiểu của dòng của nó trong bảng "Diện mạo công trình chủ đề" (§7) nhìn thấy được, mỗi đặc điểm có cạnh hiển thị ≥ 12 px; ở mức nhỏ nhất (0 %) và 360×640, đường băng của "Sân bay" và đường ray của "Ga tàu" mỗi cái dài ≥ 40 px trên màn hình; 100% công trình #8 – #16 có trong danh sách tương đương với tên đọc được là tên lơ lửng kèm nhãn tiến độ (019 AC-11.1).
- NFR-18: Performance: (thôi áp dụng từ V26-59 — lượt chọn việc và lượt hỏi thêm không còn) 0 lượt chọn việc hay lượt hỏi thêm xuất hiện trong 100% của 100 lần học thử trên S30 và 100 lần đi thử trên S31.
- NFR-19: Usability: (V26-61; V26-62 – V26-64) với mỗi chủ đề 2 – 9 đã chuyển, ở 360×640 – 430×932 và 1280×720 – 1920×1080, ít nhất 3 đặc điểm tối thiểu của dòng của chủ đề trong bảng "Nơi chốn 3D của chủ đề" (§7) nhìn thấy được trong vùng cảnh ở đầu lần đi (Khách sạn: cả ở sảnh và ở phòng 816 khi HV vừa tới), mỗi đặc điểm có cạnh hiển thị ≥ 12 px; trong kiểm thử khả dụng 10 HV xem ảnh chụp vùng cảnh (đã ẩn thanh trên và tên lơ lửng) của mỗi nơi chốn, ≥ 8/10 HV nói đúng đó là nơi nào.
- NFR-20: Performance: (V26-99) quay lại S26 từ S31 — bản đồ được giữ sống trong cả lượt ghé khu Giải trí, không dựng lại — tới khi bản đồ vẽ lại với nhân vật ở cửa công trình của chủ đề (AC-2.5) ≤ 0,5 giây trên điện thoại tầm trung, ≤ 1 giây trên điện thoại yếu, ≤ 0,3 giây trên máy tính; sau 3 vòng S26 ↔ S31 bộ nhớ heap của trang tăng ≤ 2 MB và 0 ngữ cảnh 3D của S31 còn sống sau khi rời S31; đo bằng `node .sdd/scripts/sdd.mjs run perf`.
- NFR-21: Reliability: (V26-99) trong 20 lần làm mất hình 3D của S31 rồi cho trở lại sau 0,5 – 2,5 giây ở một điểm ngẫu nhiên (đang chờ chặng, giữa chặng, khi đang đi, trong đoạn nối), 100% lần câu chuyện tiếp tục với cùng chặng, lượt, số lỗi, câu đã hiển thị và vị trí nhân vật, không hiển thị "Không tải được hình 3D" và không tải lại trang (AC-21.8); trong 20 lần phần 3D của S31 lỗi tải một hoặc hai lần rồi tải được, 100% lần S31 mở bình thường không có màn hình lỗi (AC-21.9); 100% lần màn hình "Không tải được hình 3D" hiển thị được ghi nhận đúng một lần kèm lý do (AC-21.6, NFR-10).

## 7. Key Entities

> **Cập nhật 2026-11-29 (V26-59 – V26-61).** Các mục và bảng ngay dưới đây là hiện hành và thắng các mục cũ hơn của §7 khi
> lệch nhau. Các mục V26-58 — "Cuộc hội thoại của chủ đề", "Nhân vật mở đầu", "Lượt chọn việc", "Lượt hỏi thêm", "Câu
> chuyển", "Phần kết", "Nhánh đang diễn ra", "Lần ghé", bảng "Mở đầu cuộc hội thoại" và đoạn "Chỉnh kịch bản nhánh cho liền
> mạch" — **thôi áp dụng từ V26-59**, chỉ giữ để tham khảo. Bảng "Câu chữ giao diện" bên dưới đã được viết lại cho V26-61.
>
> **Cập nhật 2026-11-30 (V26-62 – V26-64).** Có **9 chủ đề** — chủ đề 8 tên "Ga tàu", chủ đề 9 "Sân bay" (chỉ có câu chuyện);
> **mọi chủ đề đã chuyển** sang câu chuyện 3D. Bảng mới: "Câu chuyện Khách sạn", "Câu chuyện Ga tàu", "Câu chuyện Sân bay",
> "Giới hạn của câu chuyện", "Kịch bản các chặng mới"; các dòng Khách sạn và chủ đề 8 của bảng "Câu chuyện của chủ đề 2 – 8"
> thôi áp dụng (bảng đó nay dùng cho chủ đề 3 – 7); "Nơi chốn 3D của chủ đề" và "Nhân vật của câu chuyện" sửa dòng 2, 8 và
> thêm dòng 9; nhà ga liên vận chung của V26-61 bị rút lại.
>
> **Cập nhật 2026-12-03 (V26-69 – V26-90, V26-95).** "Phố giao tiếp", biển hiệu "Phố giao tiếp", điểm đầu phố và dòng "Phố giao tiếp" của "Chỉ đường" **thôi áp dụng từ V26-69**; bảng mới "Khu đất của công trình chủ đề", mục mới "Dòng nhóm "Giao tiếp""; các dòng 8 – 14 của bảng "Diện mạo công trình chủ đề" được viết lại cho công trình điểm nhấn (V26-70 – V26-88); dòng "Sân bay" / "Ga tàu" của "Chỉ đường" thành dòng con 8 / 9 của nhóm "Giao tiếp" (V26-90).

- **Câu chuyện 3D của chủ đề** (V26-55, tổng quát hóa ở V26-61) — một chủ đề đã chuyển, học trên **S31** (một màn hình
  cho mọi chủ đề, mở kèm chủ đề): **n chặng** theo thứ tự (Nhà hàng: 5, bảng "Câu chuyện Nhà hàng"; chủ đề 2 – 8: 3, bảng
  "Câu chuyện của chủ đề 2 – 8" — từ V26-62 – V26-64: Khách sạn 5, bảng "Câu chuyện Khách sạn"; chủ đề 3 – 7: 3; Ga tàu 3,
  bảng "Câu chuyện Ga tàu"; Sân bay 4, bảng "Câu chuyện Sân bay"), **đoạn nối** sau mỗi chặng trừ chặng cuối, một **nơi chốn 3D** có **điểm xuất phát** và
  các **điểm gặp**, các **nhân vật của câu chuyện** (bảng "Nhân vật của câu chuyện"; Nhà hàng: bảng "Nhân vật trong nhà
  hàng"), khung cảnh trang trí xung quanh. Các mục "Câu chuyện Nhà hàng", "Chặng", "Đoạn nối", "Điểm gặp", "Lần đi", "Tiến
  độ câu chuyện", "Sàn đi được" bên dưới áp dụng cho câu chuyện của mọi chủ đề (với "phòng ăn" đọc là nơi chốn của chủ đề).
- **Chủ đề đã chuyển / chưa chuyển sang câu chuyện 3D** (V26-61) — trạng thái của mỗi chủ đề trong bản phát hành đang chạy
  (bảng "Lộ trình chuyển sang câu chuyện 3D"): đã chuyển → S31 (REQ-14 – REQ-21, AC-27.2); chưa chuyển → S29 + S30 của
  V26-59 (REQ-3 – REQ-10, AC-27.3). Một chủ đề chỉ đổi từ chưa chuyển sang đã chuyển, không bao giờ ngược lại. Từ
  2026-11-30 (V26-63, V26-64) cả 9 chủ đề đã chuyển.
- **Chủ đề chỉ có câu chuyện** (V26-55, V26-64) — Nhà hàng và Sân bay: không có tình huống riêng trên S29 / S30; tình huống
  nguồn của chúng (1.1 – 1.3; 8.2) vẫn thuộc chủ đề ghi trong bảng "Chủ đề và tình huống" (AC-27.6).
- **Khu vực của nơi chốn** (V26-62) — một phần của nơi chốn 3D mà vùng cảnh hiện riêng (Khách sạn: "sảnh khách sạn"; "phòng
  816" cùng hành lang); HV đổi khu vực chỉ bằng chuyển động thang máy của đoạn nối, lúc vùng cảnh tối đi (AC-15.8).
- **Nhân vật qua điện thoại** (V26-62) — nhân vật nói với HV mà không được vẽ; điểm gặp là điện thoại; bong bóng nổi trên điện
  thoại; tên lơ lửng chỉ hiện khi nó mang dấu chỉ hoặc vừa nói (AC-15.9).
- **Màn hình chủ đề S29** (V26-59) — chỉ cho chủ đề chưa chuyển: hình nơi chốn làm nền, nhân vật của HV bên trái (trên điện
  thoại: phía trên), danh sách "Các tình huống" bên phải với trạng thái "Hôm nay" của từng tình huống (REQ-3).
- **Trạng thái "Hôm nay" của tình huống** (V26-59) — với mỗi HV, mỗi tình huống của chủ đề chưa chuyển và mỗi ngày theo giờ
  Việt Nam: "Hôm nay: Đã hoàn thành" khi có ít nhất một lần hoàn thành được ghi nhận trong ngày đó (AC-10.1), nếu không
  "Hôm nay: Chưa học"; về "Chưa học" lúc 00:00:00 (AC-10.6). "Hôm nay {x}/3" của chủ đề = số tình huống "Hôm nay: Đã hoàn
  thành". "Lần tốt nhất" của tình huống không theo ngày.
- **Số chặng hôm nay** (V26-60) — với mỗi HV, mỗi câu chuyện và mỗi ngày theo giờ Việt Nam: tập các chặng khác nhau đã được
  ghi nhận xong trong ngày đó, ở bất kỳ lần đi nào (AC-19.7); k của nhãn "Hôm nay {k}/{n}" là số phần tử của tập; về 0 lúc
  00:00:00. Là căn cứ của nhiệm vụ "Hoàn thành chủ đề {X}" (023).
- **Lần đi** (bổ sung V26-60) — mỗi lần đi gắn với **ngày theo giờ Việt Nam lúc nó bắt đầu**; chỉ lần đi đang dở bắt đầu
  trong ngày hôm nay mới được tiếp tục (AC-14.4); lần đi đang dở của ngày trước bị bỏ khi S31 mở (AC-14.7) và chặng của nó
  tới hệ thống sau 00:00 bị từ chối (AC-19.8). Mỗi HV có nhiều nhất một lần đi đang dở cho mỗi câu chuyện.
- **Tiến độ câu chuyện** (bổ sung V26-60, V26-61) — với mỗi HV và mỗi câu chuyện: lần đi đang dở của hôm nay (nếu có) và
  các chặng đã xong của nó, số chặng hôm nay, đã từng hoàn thành hay chưa, **Lần tốt nhất** = tổng số lỗi nhỏ nhất của các
  lần đi đã hoàn thành. Nhãn trên S26: "Hôm nay {k}/{n}" (AC-14.1) — "Chưa học" / "Đang học {k}/5" / "Đã hoàn thành" của
  V26-55 không còn là nhãn bản đồ; "Đã hoàn thành · Lần tốt nhất: {b} lỗi" vẫn hiện trong bảng dưới khi S31 mở (AC-14.3).
  Tiến độ tình huống đã ghi của một chủ đề trước khi nó chuyển được giữ nguyên nhưng không được chuyển sang tiến độ câu
  chuyện (AC-27.4).
- **Khung cảnh xung quanh** (quyết định hình ảnh 2026-11-27 – 11-29) — phần trang trí vẽ quanh nơi chốn 3D để vùng cảnh
  luôn kín (AC-15.5, AC-15.7): không đi được, không chọn được, không có nhân vật nói.

**Bảng "Lộ trình chuyển sang câu chuyện 3D" (V26-61 — AC-27.1).** Trạng thái hiện hành của từng chủ đề trong mỗi bản phát
hành được ghi trong `docs/steering/decisions.md` (một dòng mỗi lần chuyển) và trong `progress.md` của module; QA kiểm thử
REQ-27 theo trạng thái của bản đang chạy. Việc chuyển một chủ đề không cần đổi spec khi đúng các điều kiện dưới.

Trạng thái hiện hành (2026-11-30): **cả 9 chủ đề "Đã chuyển"** — chủ dự án cho chuyển chủ đề 3 – 8 cùng lúc, không chờ
duyệt riêng câu chuyện Khách sạn (V26-63), và chủ đề 9 "Sân bay" có câu chuyện ngay từ khi có (V26-64); đọc soát của giáo
viên và duyệt nội dung của chủ dự án là điều kiện phát hành tới HV thật (AC-11.12). Cột "Điều kiện để chuyển" dưới là lịch
sử của V26-61.

| Đợt | Chủ đề | Trạng thái ở V26-61 → hiện hành | Điều kiện để chuyển |
|-----|--------|---------------------|---------------------|
| — | 1 Nhà hàng | Đã chuyển (V26-55, V26-60) | — |
| 1 | 2 Khách sạn | Chủ đề được chuyển đầu tiên → Đã chuyển (V26-61; 5 chặng từ V26-62) | Câu chuyện xây xong theo §7; bối cảnh chặng, chuyển động và câu nối được giáo viên tiếng Trung đọc soát và chủ dự án duyệt (AC-11.12); chủ dự án xem câu chuyện trên điện thoại và máy tính |
| 2 | 3 Siêu thị & chợ · 4 Trà sữa & cà phê · 5 Đi lại & hỏi đường · 6 Bệnh viện & nhà thuốc · 7 Ngân hàng & bưu điện · 8 Ga tàu & sân bay (từ V26-64: Ga tàu) | Chưa chuyển → Đã chuyển (V26-63, 2026-11-30) | Chỉ sau khi chủ dự án duyệt câu chuyện Khách sạn; mỗi chủ đề được chuyển riêng khi câu chuyện của nó đạt điều kiện của đợt 1; thứ tự đề xuất 3 → 8 |
| — | 9 Sân bay (V26-64) | Đã chuyển (có câu chuyện ngay từ khi có) | — |

**Bảng "Câu chuyện của chủ đề 2 – 8" (V26-61 — AC-11.11, AC-19.1, AC-16.1).** Chặng 1, 2, 3 = tình huống 1, 2, 3 của bảng "Chủ
đề và tình huống", riêng chủ đề 8 = 8.1, 8.3, 8.2 (chủ dự án, 2026-11-29) — tên, tên tiếng Trung, cấp, mọi câu, phương án,
gợi ý, lời nhắc, từ mới nguyên văn, trừ các chỉnh sửa của bảng "Chỉnh sửa khi nối tình huống" dưới. Nhân vật và điểm gặp là
câu chữ hiển thị / tiêu chí kiểm thử; chuyển động của đoạn nối là tiêu chí kiểm thử; **bối cảnh chặng 2, 3 là câu đề xuất**
(câu chữ cuối cùng được giáo viên đọc soát và chủ dự án duyệt — AC-11.12); bối cảnh chặng 1 là bối cảnh của tình huống 1,
chỉnh nhẹ cho hợp nơi chốn khi cần. Đề xuất không có câu nối (0 câu) — người viết có thể thêm 0 – 2 câu nối theo AC-11.12.
Câu chuyện có thể nhảy thời gian giữa hai chặng; bối cảnh của chặng sau nói rõ thời điểm.

| Chủ đề | Chặng 1 · 2 · 3 — nhân vật nói với bạn · điểm gặp | Đoạn nối sau chặng 1 — chuyển động · bối cảnh chặng 2 (đề xuất) | Đoạn nối sau chặng 2 — chuyển động · bối cảnh chặng 3 (đề xuất) |
|--------|---------------------------------------------------|-------------------------------------------------------------------|-------------------------------------------------------------------|
| 2 Khách sạn (V26-61 — thôi áp dụng từ V26-62, xem bảng "Câu chuyện Khách sạn") | 1 Nhận phòng — Lễ tân · Quầy lễ tân · 2 Báo phòng có vấn đề — Lễ tân · Quầy lễ tân · 3 Trả phòng — Lễ tân · Quầy lễ tân | Nhân vật của bạn kéo vali tới thang máy và vào thang máy, cửa đóng; cảnh tối dần rồi sáng lại; nhân vật bước ra khỏi thang máy không có vali · "Buổi tối, điều hòa trong phòng không chạy. Bạn xuống sảnh để báo với lễ tân." (thay "gọi điện xuống lễ tân" của 2.2) | Nhân vật vào thang máy; cảnh tối dần rồi sáng lại; nhân vật bước ra cùng vali · "Hai ngày sau, bạn kéo vali xuống sảnh để trả phòng." |
| 3 Siêu thị & chợ | 1 Tìm hàng trong siêu thị — Nhân viên siêu thị · Kệ hàng · 2 Hỏi giá và mặc cả — Người bán hàng · Sạp hoa quả · 3 Thanh toán ở quầy — Thu ngân · Quầy thu ngân | Nhân vật lấy một hộp sữa trong tủ mát bỏ vào giỏ rồi đi về phía góc chợ · "Táo ở sạp hoa quả cạnh siêu thị trông rất tươi. Bạn ghé hỏi giá." | Người bán đưa túi táo; nhân vật cầm túi đi về phía quầy thu ngân · "Bạn đã mua đủ đồ. Hãy ra quầy thu ngân để trả tiền." |
| 4 Trà sữa & cà phê | 1 Gọi trà sữa — Nhân viên quán · Quầy gọi đồ uống · 2 Gọi cà phê — Nhân viên quán · Quầy gọi đồ uống · 3 Đồ uống bị làm nhầm — Nhân viên quán · Quầy nhận đồ | Nhân viên pha trà sữa và đặt cốc lên quầy nhận đồ; nhân vật cầm cốc đặt lên bàn của bạn rồi quay lại quầy · "Bạn của bạn nhắn nhờ mua thêm một cốc cà phê." | Nhân vật mang cà phê về bàn của bạn, ngồi xuống và uống thử trà sữa · "Bạn uống thử trà sữa — ngọt quá, dù bạn đã gọi 50% đường." |
| 5 Đi lại & hỏi đường | 1 Hỏi đường — Người qua đường · Góc phố · 2 Đi taxi — Tài xế · Bãi taxi · 3 Đi tàu điện ngầm — Nhân viên ga · Lối xuống tàu điện ngầm | Người qua đường đi tiếp; nhân vật đi tới bãi taxi, tài xế đứng cạnh xe mở cửa · "Ga còn khá xa và trời sắp mưa. Bạn quyết định đi taxi." | Taxi chở nhân vật chạy một vòng quanh góc phố rồi đỗ cạnh lối xuống tàu điện ngầm; nhân vật xuống xe · "Hôm sau, bạn muốn tự đi tàu điện ngầm. Bạn hỏi nhân viên ga ở lối xuống." |
| 6 Bệnh viện & nhà thuốc | 1 Đặt lịch khám — Nhân viên bệnh viện · Quầy đăng ký · 2 Khám bệnh — Bác sĩ · Phòng khám · 3 Mua thuốc — Dược sĩ · Quầy thuốc | Nhân vật ngồi xuống hàng ghế chờ; đèn trên cửa phòng khám sáng · "Đến giờ hẹn, bác sĩ mời bạn vào phòng khám." (6.1 nói trực tiếp ở quầy đăng ký thay vì gọi điện) | Nhân vật ra khỏi phòng khám, đi về phía quầy thuốc · "Bác sĩ dặn bạn uống thuốc. Bạn tới quầy thuốc ngay trong sảnh bệnh viện để mua." |
| 7 Ngân hàng & bưu điện | 1 Đổi tiền — Nhân viên ngân hàng · Quầy ngân hàng · 2 Làm thẻ ngân hàng — Nhân viên ngân hàng · Quầy ngân hàng · 3 Gửi bưu kiện — Nhân viên bưu điện · Quầy bưu điện | Nhân vật đếm tiền, lấy một số thứ tự mới ở máy lấy số, ngồi chờ rồi quay lại quầy · "Bạn muốn làm thêm một thẻ ngân hàng để tiện tiêu tiền." | Nhân vật cầm hộp quà đi sang quầy bưu điện bên cạnh · "Bạn mang hộp quà sang quầy bưu điện bên cạnh để gửi về Việt Nam." |
| 8 Ga tàu & sân bay (V26-61 — thôi áp dụng từ V26-64, xem bảng "Câu chuyện Ga tàu" và "Câu chuyện Sân bay") | 1 Mua vé tàu (8.1) — Nhân viên bán vé · Quầy bán vé tàu · 2 Tàu bị trễ (8.3) — Nhân viên ga · Cửa ra sân ga · 3 Làm thủ tục bay (8.2) — Nhân viên sân bay · Quầy làm thủ tục bay | Nhân vật cất vé; cảnh tối dần rồi sáng lại; nhân vật kéo vali tới hàng ghế chờ trước cửa ra sân ga · "Sáng hôm sau, bạn tới ga để đi Thượng Hải — nhưng đã quá giờ mà tàu vẫn chưa tới." | Nhân vật kéo vali qua sảnh sang khu làm thủ tục bay · "Một tuần sau, đi Thượng Hải về, bạn quay lại nhà ga để bay về Hà Nội." |

**Bảng "Chỉnh sửa khi nối tình huống" (chủ dự án, 2026-11-29 — AC-11.11, AC-11.12, NFR-4).** Chỉ những câu trong bảng này
được khác nguyên văn kịch bản tình huống khi nằm trong câu chuyện 3D; câu của tình huống đó trên S30 (khi chủ đề chưa chuyển)
không đổi. Mỗi chỉnh sửa đổi vài từ, trong HSK 1 – n của chặng (hoặc từ mới của nó), giữ ý của lượt và vai trò câu đúng /
câu sai; pinyin và nghĩa đổi theo. Đây là các chỉnh sửa đề xuất cho những chỗ không khớp đã biết; chỗ không khớp khác được
giáo viên tiếng Trung tìm thấy khi đọc soát một chủ đề được thêm vào bảng này (cùng dạng, cùng quy tắc) và được chủ dự án
duyệt trước khi chủ đề đó được chuyển (AC-11.12).

| Chủ đề · chặng (tình huống) | Không khớp với | Câu gốc → câu trong câu chuyện (đề xuất) |
|-----------------------------|----------------|-------------------------------------------|
| 4 · chặng 3 (4.3 Đồ uống bị làm nhầm) | chặng 1 (4.1): HV đã gọi 五分糖 (50% đường), 4.3 nói 少糖 (ít đường) | câu đúng của HV: 我点的是少糖，可是这杯太甜了。 → 我点的是五分糖，可是这杯太甜了。; 2 câu sai cùng lượt: 少糖 → 五分糖 (giữ phần sai còn lại); nhân viên: 您的奶茶，少糖。真不好意思！ → 您的奶茶，五分糖。真不好意思！ |
| 6 · chặng 3 (6.3 Mua thuốc) | chặng 2 (6.2): HV đau đầu, hơi sốt, không ho, bác sĩ nói bị cảm; 6.3 nói cảm, hơi ho, không sốt | câu đúng của HV: 我感冒了，有点儿咳嗽。 → 我感冒了，有点儿头疼。 (Wǒ gǎnmào le, yǒudiǎnr tóuténg. · Tôi bị cảm, hơi đau đầu.); trả lời 发烧吗？: 不发烧。 → 有点儿发烧。 (Yǒudiǎnr fāshāo. · Hơi sốt.) (câu sai và gợi ý của hai lượt chỉ đổi khi chúng nhắc 咳嗽 / 不发烧) |
| 6 · chặng 3 (6.3 Mua thuốc) — thêm 2026-11-30 (V26-63, tìm thấy khi nối) | chặng 2 (6.2): HV không ho; dược sĩ của 6.3 giới thiệu thuốc trị ho | câu của dược sĩ: 这个药不错，治咳嗽的。 → 这个药不错，治感冒的。 (Zhège yào búcuò, zhì gǎnmào de. · Thuốc này tốt, trị cảm.) |
| 4 · chặng 3 — pinyin và nghĩa của các câu đã sửa (V26-63) | — | 我点的是五分糖，可是这杯太甜了。 Wǒ diǎn de shì wǔ fēn táng, kěshì zhè bēi tài tián le. · Tôi gọi 50% đường, nhưng cốc này ngọt quá.; câu sai 我点的是五分糖，所以这杯太甜了。 / 我点的是五分糖，这杯不太甜。; nhân viên 您的奶茶，五分糖。真不好意思！ Nín de nǎichá, wǔ fēn táng. Zhēn bù hǎoyìsi! · Trà sữa 50% đường của anh/chị đây. Thật ngại quá! |
| 8 · chặng 2, 3 (8.3, 8.2) | thứ tự 8.1 → 8.3 → 8.2 | không cần chỉnh câu tiếng Trung — bối cảnh chặng nói rõ thời điểm (bảng trên) (thôi áp dụng từ V26-64: 8.2 là chặng 1 của câu chuyện Sân bay) |
| Khách sạn · chặng 1, 3, 5 (2.1 – 2.3), Ga tàu · chặng 1 – 2 (8.1, 8.3), Sân bay · chặng 1 (8.2) — V26-62, V26-64 | — | không chỉnh câu tiếng Trung nào; chỉ bối cảnh chặng được viết lại (bảng "Câu chuyện Khách sạn", "Câu chuyện Ga tàu", "Câu chuyện Sân bay") |

**Bảng "Câu chuyện Khách sạn" (V26-62 — AC-11.1, AC-11.13, AC-19.1, AC-15.8, AC-15.9).** Tên, tên tiếng Trung, cấp, nhân vật
và điểm gặp là câu chữ hiển thị / tiêu chí kiểm thử; chuyển động của đoạn nối là tiêu chí kiểm thử; bối cảnh chặng là bản hiện
hành, chờ giáo viên đọc soát (AC-11.12). Không có câu nối (0 câu) ở mọi đoạn nối. Khu vực: chặng 1, 5 ở sảnh; chặng 2 – 4 ở
phòng 816.

| Chặng | Tên · tên tiếng Trung | Cấp | Nhân vật nói với bạn · điểm gặp | Nguồn | Bối cảnh chặng | Đoạn nối sau chặng (chuyển động) |
|-------|------------------------|-----|---------------------------------|-------|----------------|-----------------------------------|
| 1 | Nhận phòng · 入住 rùzhù | HSK 2 | Lễ tân · 前台 qiántái · Quầy lễ tân | Tình huống 2.1, nguyên văn | "Bạn vừa tới một khách sạn ở Bắc Kinh vào buổi chiều và kéo vali vào sảnh. Bạn đã đặt phòng trên mạng với tên Lý Minh." | Nhân vật của bạn kéo vali tới thang máy; cảnh tối đi, nhân vật được đưa lên phòng 816 (ngay trong cửa phòng), vali nằm trên giá để vali; cảnh sáng lại ở phòng 816 |
| 2 | Gặp nhân viên buồng phòng · 客房服务 kèfáng fúwù | HSK 3 | Nhân viên buồng phòng · 客房服务员 kèfáng fúwùyuán · Cửa phòng 816 | Mới (V26-62) | "Bạn vừa vào phòng 816 thì có tiếng gõ cửa. Nhân viên buồng phòng đến chào bạn." | Cảnh tối đi rồi sáng lại (buổi tối); nhân viên buồng phòng không còn trong phòng |
| 3 | Báo phòng có vấn đề · 房间有问题 fángjiān yǒu wèntí | HSK 3 | Lễ tân (qua điện thoại) · 前台 qiántái · Điện thoại cạnh giường | Tình huống 2.2, nguyên văn (một cuộc gọi xuống lễ tân) | "Buổi tối trong phòng khách sạn rất nóng. Bạn gọi điện xuống quầy lễ tân." | Gác máy |
| 4 | Gọi đồ ăn lên phòng · 叫送餐 jiào sòngcān | HSK 3 | Phục vụ phòng (qua điện thoại) · 客房送餐 kèfáng sòngcān · Điện thoại cạnh giường | Mới (V26-62) | "Điều hòa đã được sửa xong. Bạn thấy đói, nên gọi điện cho bộ phận phục vụ phòng để đặt đồ ăn." | Khay đồ ăn xuất hiện trên bàn làm việc; cảnh tối đi rồi sáng lại (qua đêm); nhân vật đi ra cửa phòng; thang máy xuống — cảnh tối đi, nhân vật cầm vali đứng trước thang máy ở sảnh, cảnh sáng lại |
| 5 | Trả phòng · 退房 tuìfáng | HSK 3 | Lễ tân · 前台 qiántái · Quầy lễ tân | Tình huống 2.3, nguyên văn | "Hai ngày sau, bạn kéo vali xuống sảnh để trả phòng. Chuyến bay của bạn lúc 6 giờ tối." | — |

**Bảng "Câu chuyện Ga tàu" (V26-64 — chủ đề 8; AC-11.1, AC-11.13, AC-19.1, AC-19.9).** Cùng quy ước như bảng trên.

| Chặng | Tên · tên tiếng Trung | Cấp | Nhân vật nói với bạn · điểm gặp | Nguồn | Bối cảnh chặng | Đoạn nối sau chặng (chuyển động) |
|-------|------------------------|-----|---------------------------------|-------|----------------|-----------------------------------|
| 1 | Mua vé tàu · 买火车票 mǎi huǒchēpiào | HSK 2 | Nhân viên bán vé · 售票员 shòupiàoyuán · Quầy bán vé tàu | Tình huống 8.1, nguyên văn | "Bạn đang ở ga Bắc Kinh và muốn mua vé tàu đi Thượng Hải vào ngày mai." | Cảnh tối đi rồi sáng lại (sáng hôm sau); nhân vật đứng giữa sảnh ga, cầm vali |
| 2 | Tàu bị trễ · 火车晚点了 huǒchē wǎndiǎn le | HSK 3 | Nhân viên ga · 工作人员 gōngzuò rényuán · Cửa ra sân ga | Tình huống 8.3, nguyên văn | "Sáng hôm sau, bạn tới ga để đi Thượng Hải — nhưng đã quá giờ mà tàu vẫn chưa tới. Bạn hỏi nhân viên ở cửa soát vé." | Đoàn tàu vào ga và dừng ở sân ga (rồi đứng yên); nhân vật đứng lại ở cửa ra sân ga (AC-19.9) |
| 3 | Lên tàu tìm chỗ · 上车找座位 shàng chē zhǎo zuòwèi | HSK 2 | Nhân viên tàu · 列车员 lièchēyuán · Cửa toa tàu | Mới (V26-64) | "Một tiếng sau, tàu đi Thượng Hải đã vào ga. Nhân viên tàu đứng ở cửa toa kiểm tra vé." | — |

**Bảng "Câu chuyện Sân bay" (V26-64 — chủ đề 9; AC-11.1, AC-11.13, AC-19.1, AC-19.9).** Cùng quy ước như bảng trên. Mọi đoạn
nối chỉ đổi đồ vật nhân vật cầm; nhân vật đứng lại ở điểm gặp của chặng vừa xong (AC-19.9).

| Chặng | Tên · tên tiếng Trung | Cấp | Nhân vật nói với bạn · điểm gặp | Nguồn | Bối cảnh chặng | Đoạn nối sau chặng (chuyển động) |
|-------|------------------------|-----|---------------------------------|-------|----------------|-----------------------------------|
| 1 | Làm thủ tục bay · 办登机手续 bàn dēngjī shǒuxù | HSK 3 | Nhân viên sân bay · 工作人员 gōngzuò rényuán · Quầy làm thủ tục bay | Tình huống 8.2, nguyên văn | "Bạn tới sân bay Bắc Kinh để bay về Hà Nội. Bạn kéo vali tới quầy làm thủ tục bay." (viết lại: chuyến bay Bắc Kinh → Hà Nội) | Vali lên băng chuyền, nhân vật cầm thẻ lên máy bay |
| 2 | Đổi tiền · 换钱 huàn qián | HSK 3 | Nhân viên đổi tiền · 工作人员 gōngzuò rényuán · Quầy đổi tiền | Mới (V26-64) | "Làm thủ tục xong, bạn còn một ít nhân dân tệ. Bạn tới quầy đổi tiền trong sảnh để đổi lại." | Nhân vật cầm tiền đô la vừa đổi |
| 3 | Mua thẻ SIM · 买电话卡 mǎi diànhuàkǎ | HSK 3 | Nhân viên bán thẻ SIM · 工作人员 gōngzuò rényuán · Quầy bán thẻ SIM | Mới (V26-64) | "Bạn muốn có một thẻ điện thoại vào được mạng, dùng được cả khi về Việt Nam. Bạn tới quầy bán thẻ SIM trong sảnh." | Nhân vật cầm điện thoại đã lắp thẻ |
| 4 | Qua cửa xuất cảnh · 出境检查 chūjìng jiǎnchá | HSK 3 | Nhân viên xuất cảnh · 边检人员 biānjiǎn rényuán · Quầy kiểm tra xuất cảnh | Mới (V26-64) | "Đến giờ lên máy bay, bạn tới quầy kiểm tra xuất cảnh." | — |

**Bảng "Giới hạn của câu chuyện" (V26-61 – V26-64 — AC-11.8, AC-11.14, NFR-4).** Giới hạn là tiêu chí kiểm thử; số "hiện
hành" là của bản đang xây, để đối chiếu.

| Câu chuyện | Số chặng | Lượt của HV (giới hạn · hiện hành) | Từ mới (giới hạn · hiện hành) |
|------------|----------|-------------------------------------|-------------------------------|
| Nhà hàng | 5 | 15 – 25 · 21 | 20 – 40 · 34 |
| Khách sạn | 5 | 15 – 28 · 25 (5 + 4 + 6 + 4 + 6) | 20 – 45 · 41 |
| Siêu thị & chợ · Trà sữa & cà phê · Đi lại & hỏi đường · Bệnh viện & nhà thuốc · Ngân hàng & bưu điện | 3 | 9 – 18 · 14 · 15 · 14 · 15 · 15 | 15 – 30 · 22 · 24 · 22 · 26 · 24 |
| Ga tàu | 3 | 9 – 20 · 14 (5 + 5 + 4) | 15 – 35 · 28 |
| Sân bay | 4 | 12 – 26 · 17 (5 + 4 + 4 + 4) | 20 – 45 · 27 |

**Kịch bản các chặng mới (V26-62, V26-64 — AC-11.13, AC-11.14, AC-20.3).** Bản hiện hành của 6 chặng mới, chép từ nội dung
đã xây; **mọi câu, phương án, gợi ý và từ mới dưới đây chờ giáo viên tiếng Trung đọc soát và chủ dự án duyệt trước khi phát
hành** (AC-11.12, NFR-4) — câu chữ cuối cùng sau đọc soát thay cho bản dưới (cập nhật bảng này cùng lúc). Thứ tự 3 phương án
được xáo ở mỗi lần đi (AC-5.2).

**Khách sạn · chặng 2 "Gặp nhân viên buồng phòng" · 客房服务 kèfáng fúwù** — HSK 3; vai của bạn: "Khách"; nhân vật kia: "Nhân viên buồng phòng · 客房服务员 kèfáng fúwùyuán"; điểm gặp: "Cửa phòng 816". Bối cảnh: "Bạn vừa vào phòng 816 thì có tiếng gõ cửa. Nhân viên buồng phòng đến chào bạn." 9 câu, 4 lượt của HV, 7 từ mới.

| Câu | Người nói | Chữ Hán | Pinyin | Nghĩa tiếng Việt |
|-----|-----------|---------|--------|------------------|
| 1 | Nhân viên buồng phòng | 您好！我是客房服务员。这是您的两瓶水。 | Nín hǎo! Wǒ shì kèfáng fúwùyuán. Zhè shì nín de liǎng píng shuǐ. | Xin chào! Tôi là nhân viên buồng phòng. Đây là hai chai nước của anh/chị. |
| 2 | Bạn (lượt 1) | 谢谢你！ | Xièxie nǐ! | Cảm ơn chị! |
| 3 | Nhân viên buồng phòng | 不客气。请问您明天几点需要打扫房间？ | Bú kèqi. Qǐngwèn nín míngtiān jǐ diǎn xūyào dǎsǎo fángjiān? | Không có gì. Xin hỏi ngày mai mấy giờ anh/chị cần dọn phòng? |
| 4 | Bạn (lượt 2) | 上午十点以后吧。 | Shàngwǔ shí diǎn yǐhòu ba. | Sau 10 giờ sáng nhé. |
| 5 | Nhân viên buồng phòng | 好的。您还需要别的吗？ | Hǎo de. Nín hái xūyào bié de ma? | Vâng. Anh/chị còn cần gì khác không? |
| 6 | Bạn (lượt 3) | 能再给我一个枕头吗？ | Néng zài gěi wǒ yí ge zhěntou ma? | Cho tôi thêm một cái gối được không? |
| 7 | Nhân viên buồng phòng | 没问题，我马上拿来。 | Méi wèntí, wǒ mǎshàng ná lái. | Không vấn đề gì, tôi mang tới ngay. |
| 8 | Bạn (lượt 4) | 太好了，谢谢！ | Tài hǎo le, xièxie! | Tuyệt quá, cảm ơn chị! |
| 9 | Nhân viên buồng phòng | 不客气，祝您住得愉快！ | Bú kèqi, zhù nín zhù de yúkuài! | Không có gì, chúc anh/chị ở vui vẻ! |

Câu sai của từng lượt:

| Lượt | Chữ Hán | Pinyin | Nghĩa tiếng Việt | Loại sai | Gợi ý |
|------|---------|--------|------------------|----------|-------|
| 1 | 我不要水，你走吧。 | Wǒ bú yào shuǐ, nǐ zǒu ba. | Tôi không cần nước, chị đi đi. | Không lịch sự | Nhân viên mang nước tới tặng bạn. Đuổi đi như vậy là thiếu lịch sự — hãy cảm ơn. |
| 1 | 我不是服务员。 | Wǒ bú shì fúwùyuán. | Tôi không phải nhân viên phục vụ. | Không hợp tình huống | Nhân viên đang giới thiệu chính mình, không hỏi bạn có phải nhân viên không. Hãy cảm ơn vì chai nước. |
| 2 | 昨天上午十点。 | Zuótiān shàngwǔ shí diǎn. | 10 giờ sáng hôm qua. | Sai nghĩa | Nhân viên hỏi về ngày mai, không phải hôm qua. Hãy nói giờ dọn phòng ngày mai. |
| 2 | 我不知道房间在哪儿。 | Wǒ bù zhīdào fángjiān zài nǎr. | Tôi không biết phòng ở đâu. | Không hợp tình huống | Bạn đang ở trong phòng rồi. Nhân viên hỏi mấy giờ dọn phòng — hãy nói một giờ. |
| 3 | 给我枕头！ | Gěi wǒ zhěntou! | Đưa gối cho tôi! | Không lịch sự | Ra lệnh cộc lốc như vậy là thiếu lịch sự. Hãy hỏi nhẹ nhàng: 能……吗？ |
| 3 | 我想买一个枕头。 | Wǒ xiǎng mǎi yí ge zhěntou. | Tôi muốn mua một cái gối. | Sai nghĩa | Gối trong khách sạn không phải để mua. Hãy xin thêm một cái gối. |
| 4 | 没问题。 | Méi wèntí. | Không vấn đề gì. | Không hợp tình huống | Câu này là lời của nhân viên. Nhân viên sẽ mang gối tới — hãy cảm ơn. |
| 4 | 不用了，再见！ | Bú yòng le, zàijiàn! | Thôi khỏi, tạm biệt! | Không hợp tình huống | Bạn vừa xin thêm gối. Nói "không cần" lúc này là trái ý mình — hãy cảm ơn. |

Từ mới: (1) 客房服务员 kèfáng fúwùyuán — nhân viên buồng phòng; (2) 瓶 píng — chai, bình; (3) 需要 xūyào — cần; (4) 打扫 dǎsǎo — dọn dẹp; (5) 枕头 zhěntou — cái gối; (6) 马上 mǎshàng — ngay lập tức; (7) 愉快 yúkuài — vui vẻ.

**Khách sạn · chặng 4 "Gọi đồ ăn lên phòng" · 叫送餐 jiào sòngcān** — HSK 3; vai của bạn: "Khách"; nhân vật kia: "Phục vụ phòng (qua điện thoại) · 客房送餐 kèfáng sòngcān"; điểm gặp: "Điện thoại cạnh giường". Bối cảnh: "Điều hòa đã được sửa xong. Bạn thấy đói, nên gọi điện cho bộ phận phục vụ phòng để đặt đồ ăn." 9 câu, 4 lượt của HV, 8 từ mới.

| Câu | Người nói | Chữ Hán | Pinyin | Nghĩa tiếng Việt |
|-----|-----------|---------|--------|------------------|
| 1 | Phục vụ phòng (qua điện thoại) | 您好，客房送餐服务。请问您要点什么？ | Nín hǎo, kèfáng sòngcān fúwù. Qǐngwèn nín yào diǎn shénme? | Xin chào, bộ phận mang đồ ăn lên phòng đây ạ. Anh/chị muốn gọi món gì? |
| 2 | Bạn (lượt 1) | 我要一碗牛肉面和一杯茶。 | Wǒ yào yì wǎn niúròumiàn hé yì bēi chá. | Tôi muốn một bát mì bò và một cốc trà. |
| 3 | Phục vụ phòng (qua điện thoại) | 好的。请问您的房间号是多少？ | Hǎo de. Qǐngwèn nín de fángjiānhào shì duōshao? | Vâng. Xin hỏi số phòng của anh/chị là bao nhiêu? |
| 4 | Bạn (lượt 2) | 八一六。 | Bā yāo liù. | Phòng 816. |
| 5 | Phục vụ phòng (qua điện thoại) | 一共五十八块，记在房费里，可以吗？ | Yígòng wǔshíbā kuài, jì zài fángfèi lǐ, kěyǐ ma? | Tổng cộng 58 đồng, ghi vào tiền phòng, được không ạ? |
| 6 | Bạn (lượt 3) | 可以。多长时间能送到？ | Kěyǐ. Duō cháng shíjiān néng sòngdào? | Được. Bao lâu thì mang tới? |
| 7 | Phục vụ phòng (qua điện thoại) | 大概二十分钟。 | Dàgài èrshí fēnzhōng. | Khoảng hai mươi phút. |
| 8 | Bạn (lượt 4) | 好的，谢谢！ | Hǎo de, xièxie! | Vâng, cảm ơn! |
| 9 | Phục vụ phòng (qua điện thoại) | 不客气，请稍等。 | Bú kèqi, qǐng shāo děng. | Không có gì, xin chờ một chút. |

Câu sai của từng lượt:

| Lượt | Chữ Hán | Pinyin | Nghĩa tiếng Việt | Loại sai | Gợi ý |
|------|---------|--------|------------------|----------|-------|
| 1 | 我要一个房间。 | Wǒ yào yí ge fángjiān. | Tôi muốn một phòng. | Không hợp tình huống | Bạn đã có phòng rồi. Bộ phận này hỏi bạn muốn ăn uống gì — hãy gọi món. |
| 1 | 我不饿。 | Wǒ bú è. | Tôi không đói. | Không hợp tình huống | Bạn gọi điện vì đang đói. Hãy nói món bạn muốn ăn. |
| 2 | 我叫李明。 | Wǒ jiào Lǐ Míng. | Tôi tên là Lý Minh. | Sai nghĩa | Nhân viên hỏi số phòng, không hỏi tên. Hãy nói số phòng của bạn. |
| 2 | 十六块。 | Shíliù kuài. | Mười sáu đồng. | Sai nghĩa | Đây là giá tiền, không phải số phòng. Phòng của bạn là 816. |
| 3 | 太贵了，我不给钱！ | Tài guì le, wǒ bù gěi qián! | Đắt quá, tôi không trả tiền! | Không lịch sự | Từ chối trả tiền như vậy là thiếu lịch sự. Hãy đồng ý và hỏi bao lâu thì mang tới. |
| 3 | 可以，我现在去餐厅。 | Kěyǐ, wǒ xiànzài qù cāntīng. | Được, bây giờ tôi đi nhà hàng. | Không hợp tình huống | Bạn gọi đồ ăn để mang lên phòng, không cần tự đi nhà hàng. Hãy hỏi bao lâu thì mang tới. |
| 4 | 二十个人。 | Èrshí ge rén. | Hai mươi người. | Sai nghĩa | Nhân viên nói thời gian (二十分钟), không nói số người. Hãy cảm ơn. |
| 4 | 不要了，再见！ | Bú yào le, zàijiàn! | Không cần nữa, tạm biệt! | Không hợp tình huống | Bạn vừa gọi món xong. Hủy ngay lúc này là trái ý mình — hãy cảm ơn. |

Từ mới: (1) 送餐 sòngcān — mang đồ ăn tới; (2) 服务 fúwù — phục vụ, dịch vụ; (3) 碗 wǎn — bát; (4) 房间号 fángjiānhào — số phòng; (5) 记 jì — ghi; (6) 房费 fángfèi — tiền phòng; (7) 大概 dàgài — khoảng; (8) 稍等 shāo děng — chờ một chút.

**Ga tàu · chặng 3 "Lên tàu tìm chỗ" · 上车找座位 shàng chē zhǎo zuòwèi** — HSK 2; vai của bạn: "Hành khách"; nhân vật kia: "Nhân viên tàu · 列车员 lièchēyuán"; điểm gặp: "Cửa toa tàu". Bối cảnh: "Một tiếng sau, tàu đi Thượng Hải đã vào ga. Nhân viên tàu đứng ở cửa toa kiểm tra vé." 9 câu, 4 lượt của HV, 8 từ mới.

| Câu | Người nói | Chữ Hán | Pinyin | Nghĩa tiếng Việt |
|-----|-----------|---------|--------|------------------|
| 1 | Nhân viên tàu | 您好，请出示车票。 | Nín hǎo, qǐng chūshì chēpiào. | Xin chào, xin cho xem vé tàu. |
| 2 | Bạn (lượt 1) | 好的，这是我的车票。 | Hǎo de, zhè shì wǒ de chēpiào. | Vâng, đây là vé tàu của tôi. |
| 3 | Nhân viên tàu | 您是五号车厢，十二号座位。 | Nín shì wǔ hào chēxiāng, shí'èr hào zuòwèi. | Anh/chị ở toa số 5, ghế số 12. |
| 4 | Bạn (lượt 2) | 请问五号车厢在哪儿？ | Qǐngwèn wǔ hào chēxiāng zài nǎr? | Xin hỏi toa số 5 ở đâu? |
| 5 | Nhân viên tàu | 往前走，第二个门就是。 | Wǎng qián zǒu, dì-èr ge mén jiù shì. | Đi thẳng lên, cửa thứ hai là đến. |
| 6 | Bạn (lượt 3) | 好的。我的箱子放在哪儿？ | Hǎo de. Wǒ de xiāngzi fàng zài nǎr? | Vâng. Vali của tôi để ở đâu? |
| 7 | Nhân viên tàu | 可以放在座位上面。 | Kěyǐ fàng zài zuòwèi shàngmiàn. | Có thể để ở phía trên ghế. |
| 8 | Bạn (lượt 4) | 谢谢您！ | Xièxie nín! | Cảm ơn anh! |
| 9 | Nhân viên tàu | 不客气，祝您旅途愉快！ | Bú kèqi, zhù nín lǚtú yúkuài! | Không có gì, chúc anh/chị có chuyến đi vui vẻ! |

Câu sai của từng lượt:

| Lượt | Chữ Hán | Pinyin | Nghĩa tiếng Việt | Loại sai | Gợi ý |
|------|---------|--------|------------------|----------|-------|
| 1 | 我没有钱。 | Wǒ méiyǒu qián. | Tôi không có tiền. | Sai nghĩa | Nhân viên hỏi vé tàu, không hỏi tiền. Hãy đưa vé. |
| 1 | 我不给你看。 | Wǒ bù gěi nǐ kàn. | Tôi không cho anh xem. | Không lịch sự | Lên tàu phải đưa vé cho nhân viên kiểm tra; từ chối như vậy là thiếu lịch sự. |
| 2 | 我想坐飞机。 | Wǒ xiǎng zuò fēijī. | Tôi muốn đi máy bay. | Không hợp tình huống | Bạn đang lên tàu hỏa. Hãy hỏi toa số 5 ở đâu. |
| 2 | 十二号是几点？ | Shí'èr hào shì jǐ diǎn? | Số 12 là mấy giờ? | Sai nghĩa | 十二号 ở đây là số ghế, không phải giờ. Hãy hỏi toa của bạn ở đâu. |
| 3 | 第二个人是谁？ | Dì-èr ge rén shì shéi? | Người thứ hai là ai? | Sai nghĩa | Nhân viên nói cửa thứ hai, không nói người. Hãy hỏi chỗ để vali. |
| 3 | 我不走。 | Wǒ bù zǒu. | Tôi không đi. | Không hợp tình huống | Bạn sắp lên tàu đi Thượng Hải. Hãy hỏi chỗ để vali. |
| 4 | 不客气。 | Bú kèqi. | Không có gì. | Không hợp tình huống | Câu này dùng để đáp lời cảm ơn. Nhân viên vừa giúp bạn — hãy cảm ơn. |
| 4 | 我放在你上面。 | Wǒ fàng zài nǐ shàngmiàn. | Tôi để ở trên anh. | Sai nghĩa | Vali để phía trên ghế, không phải trên người nhân viên. Hãy cảm ơn. |

Từ mới: (1) 出示 chūshì — xuất trình; (2) 车票 chēpiào — vé tàu xe; (3) 车厢 chēxiāng — toa tàu; (4) 座位 zuòwèi — chỗ ngồi; (5) 箱子 xiāngzi — vali, hòm; (6) 放 fàng — để, đặt; (7) 旅途 lǚtú — chuyến đi; (8) 愉快 yúkuài — vui vẻ.

**Sân bay · chặng 2 "Đổi tiền" · 换钱 huàn qián** — HSK 3; vai của bạn: "Hành khách"; nhân vật kia: "Nhân viên đổi tiền · 工作人员 gōngzuò rényuán"; điểm gặp: "Quầy đổi tiền". Bối cảnh: "Làm thủ tục xong, bạn còn một ít nhân dân tệ. Bạn tới quầy đổi tiền trong sảnh để đổi lại." 9 câu, 4 lượt của HV, 6 từ mới.

| Câu | Người nói | Chữ Hán | Pinyin | Nghĩa tiếng Việt |
|-----|-----------|---------|--------|------------------|
| 1 | Nhân viên đổi tiền | 您好，您要换什么钱？ | Nín hǎo, nín yào huàn shénme qián? | Xin chào, anh/chị muốn đổi tiền gì? |
| 2 | Bạn (lượt 1) | 我想把人民币换成越南盾。 | Wǒ xiǎng bǎ rénmínbì huàn chéng Yuènán dùn. | Tôi muốn đổi nhân dân tệ sang đồng Việt Nam. |
| 3 | Nhân viên đổi tiền | 对不起，我们没有越南盾，可以换美元。 | Duìbuqǐ, wǒmen méiyǒu Yuènán dùn, kěyǐ huàn Měiyuán. | Xin lỗi, chúng tôi không có đồng Việt Nam, có thể đổi đô la Mỹ. |
| 4 | Bạn (lượt 2) | 那换美元吧。 | Nà huàn Měiyuán ba. | Vậy đổi đô la Mỹ nhé. |
| 5 | Nhân viên đổi tiền | 您要换多少？ | Nín yào huàn duōshao? | Anh/chị muốn đổi bao nhiêu? |
| 6 | Bạn (lượt 3) | 七百块人民币。 | Qībǎi kuài rénmínbì. | Bảy trăm nhân dân tệ. |
| 7 | Nhân viên đổi tiền | 好的，请给我您的护照。 | Hǎo de, qǐng gěi wǒ nín de hùzhào. | Vâng, xin cho tôi hộ chiếu của anh/chị. |
| 8 | Bạn (lượt 4) | 给您。 | Gěi nín. | Gửi chị. |
| 9 | Nhân viên đổi tiền | 这是一百美元，请拿好。 | Zhè shì yìbǎi Měiyuán, qǐng ná hǎo. | Đây là một trăm đô la Mỹ, xin cầm cẩn thận. |

Câu sai của từng lượt:

| Lượt | Chữ Hán | Pinyin | Nghĩa tiếng Việt | Loại sai | Gợi ý |
|------|---------|--------|------------------|----------|-------|
| 1 | 我想买一张机票。 | Wǒ xiǎng mǎi yì zhāng jīpiào. | Tôi muốn mua một vé máy bay. | Không hợp tình huống | Đây là quầy đổi tiền, không bán vé. Hãy nói bạn muốn đổi tiền gì. |
| 1 | 我没有钱，给我钱。 | Wǒ méiyǒu qián, gěi wǒ qián. | Tôi không có tiền, đưa tiền cho tôi. | Không lịch sự | Đòi tiền như vậy vừa sai ý vừa thiếu lịch sự. Hãy nói bạn muốn đổi tiền gì sang tiền gì. |
| 2 | 那我不回越南了。 | Nà wǒ bù huí Yuènán le. | Vậy tôi không về Việt Nam nữa. | Không hợp tình huống | Không có đồng Việt Nam thì đổi đô la Mỹ, không cần bỏ chuyến bay. Hãy đồng ý đổi đô la Mỹ. |
| 2 | 美元是什么颜色？ | Měiyuán shì shénme yánsè? | Đô la Mỹ màu gì? | Sai nghĩa | Câu hỏi này không liên quan. Nhân viên đề nghị đổi đô la Mỹ — hãy đồng ý. |
| 3 | 七点。 | Qī diǎn. | 7 giờ. | Sai nghĩa | Nhân viên hỏi số tiền, không hỏi giờ. Hãy nói số tiền muốn đổi. |
| 3 | 七百个人。 | Qībǎi ge rén. | Bảy trăm người. | Sai nghĩa | Hãy nói số tiền (块人民币), không phải số người. |
| 4 | 我的护照很漂亮。 | Wǒ de hùzhào hěn piàoliang. | Hộ chiếu của tôi rất đẹp. | Không hợp tình huống | Nhân viên cần hộ chiếu để đổi tiền, không hỏi hộ chiếu đẹp không. Hãy đưa hộ chiếu. |
| 4 | 我不给你护照。 | Wǒ bù gěi nǐ hùzhào. | Tôi không đưa chị hộ chiếu. | Không lịch sự | Đổi tiền ở sân bay cần hộ chiếu; từ chối như vậy là thiếu lịch sự. |

Từ mới: (1) 换 huàn — đổi; (2) 人民币 rénmínbì — nhân dân tệ; (3) 越南盾 Yuènán dùn — đồng Việt Nam; (4) 美元 Měiyuán — đô la Mỹ; (5) 护照 hùzhào — hộ chiếu; (6) 拿 ná — cầm, lấy.

**Sân bay · chặng 3 "Mua thẻ SIM" · 买电话卡 mǎi diànhuàkǎ** — HSK 3; vai của bạn: "Hành khách"; nhân vật kia: "Nhân viên bán thẻ SIM · 工作人员 gōngzuò rényuán"; điểm gặp: "Quầy bán thẻ SIM". Bối cảnh: "Bạn muốn có một thẻ điện thoại vào được mạng, dùng được cả khi về Việt Nam. Bạn tới quầy bán thẻ SIM trong sảnh." 9 câu, 4 lượt của HV, 6 từ mới.

| Câu | Người nói | Chữ Hán | Pinyin | Nghĩa tiếng Việt |
|-----|-----------|---------|--------|------------------|
| 1 | Nhân viên bán thẻ SIM | 您好，需要什么？ | Nín hǎo, xūyào shénme? | Xin chào, anh/chị cần gì? |
| 2 | Bạn (lượt 1) | 我想买一张电话卡，在越南也能上网。 | Wǒ xiǎng mǎi yì zhāng diànhuàkǎ, zài Yuènán yě néng shàngwǎng. | Tôi muốn mua một thẻ điện thoại, ở Việt Nam cũng lên mạng được. |
| 3 | Nhân viên bán thẻ SIM | 有。这张卡七天，一百块。 | Yǒu. Zhè zhāng kǎ qī tiān, yìbǎi kuài. | Có. Thẻ này dùng bảy ngày, một trăm đồng. |
| 4 | Bạn (lượt 2) | 七天可以。有多少流量？ | Qī tiān kěyǐ. Yǒu duōshao liúliàng? | Bảy ngày được. Có bao nhiêu dung lượng mạng? |
| 5 | Nhân viên bán thẻ SIM | 流量没有限制。 | Liúliàng méiyǒu xiànzhì. | Dung lượng không giới hạn. |
| 6 | Bạn (lượt 3) | 太好了，我买一张。 | Tài hǎo le, wǒ mǎi yì zhāng. | Tuyệt quá, tôi mua một thẻ. |
| 7 | Nhân viên bán thẻ SIM | 请给我看一下护照。 | Qǐng gěi wǒ kàn yíxià hùzhào. | Xin cho tôi xem hộ chiếu. |
| 8 | Bạn (lượt 4) | 好的，这是我的护照。 | Hǎo de, zhè shì wǒ de hùzhào. | Vâng, đây là hộ chiếu của tôi. |
| 9 | Nhân viên bán thẻ SIM | 好了，卡已经放进您的手机了。 | Hǎo le, kǎ yǐjīng fàng jìn nín de shǒujī le. | Xong rồi, thẻ đã lắp vào điện thoại của anh/chị. |

Câu sai của từng lượt:

| Lượt | Chữ Hán | Pinyin | Nghĩa tiếng Việt | Loại sai | Gợi ý |
|------|---------|--------|------------------|----------|-------|
| 1 | 我想买一张火车票。 | Wǒ xiǎng mǎi yì zhāng huǒchēpiào. | Tôi muốn mua một vé tàu. | Không hợp tình huống | Đây là quầy bán thẻ điện thoại, không bán vé tàu. Hãy nói bạn cần thẻ điện thoại. |
| 1 | 我想卖我的手机。 | Wǒ xiǎng mài wǒ de shǒujī. | Tôi muốn bán điện thoại của tôi. | Sai nghĩa | 卖 là bán, 买 là mua. Bạn muốn mua thẻ điện thoại. |
| 2 | 七天以前是星期几？ | Qī tiān yǐqián shì xīngqī jǐ? | Bảy ngày trước là thứ mấy? | Sai nghĩa | Nhân viên nói thẻ dùng được bảy ngày. Hãy hỏi thẻ có bao nhiêu dung lượng. |
| 2 | 一百块太便宜了，我不买。 | Yìbǎi kuài tài piányi le, wǒ bù mǎi. | Một trăm đồng rẻ quá, tôi không mua. | Không hợp tình huống | Rẻ thì không phải lý do để không mua. Hãy hỏi thêm về dung lượng mạng. |
| 3 | 你买一张吧。 | Nǐ mǎi yì zhāng ba. | Chị mua một thẻ đi. | Sai nghĩa | Người mua là bạn, không phải nhân viên. Hãy nói bạn mua một thẻ. |
| 3 | 我没有手机。 | Wǒ méiyǒu shǒujī. | Tôi không có điện thoại. | Không hợp tình huống | Bạn mua thẻ để lắp vào điện thoại của mình. Hãy nói bạn mua một thẻ. |
| 4 | 这是我的电话。 | Zhè shì wǒ de diànhuà. | Đây là điện thoại của tôi. | Sai nghĩa | Nhân viên cần xem hộ chiếu để bán thẻ, không phải điện thoại. |
| 4 | 为什么？我不给。 | Wèishénme? Wǒ bù gěi. | Tại sao? Tôi không đưa. | Không lịch sự | Ở Trung Quốc mua thẻ SIM phải xuất trình hộ chiếu; từ chối như vậy là thiếu lịch sự. |

Từ mới: (1) 电话卡 diànhuàkǎ — thẻ điện thoại, thẻ SIM; (2) 上网 shàngwǎng — lên mạng; (3) 张 zhāng — tấm, chiếc (lượng từ); (4) 流量 liúliàng — dung lượng mạng; (5) 限制 xiànzhì — giới hạn; (6) 已经 yǐjīng — đã.

**Sân bay · chặng 4 "Qua cửa xuất cảnh" · 出境检查 chūjìng jiǎnchá** — HSK 3; vai của bạn: "Hành khách"; nhân vật kia: "Nhân viên xuất cảnh · 边检人员 biānjiǎn rényuán"; điểm gặp: "Quầy kiểm tra xuất cảnh". Bối cảnh: "Đến giờ lên máy bay, bạn tới quầy kiểm tra xuất cảnh." 9 câu, 4 lượt của HV, 5 từ mới.

| Câu | Người nói | Chữ Hán | Pinyin | Nghĩa tiếng Việt |
|-----|-----------|---------|--------|------------------|
| 1 | Nhân viên xuất cảnh | 您好，请出示您的护照和登机牌。 | Nín hǎo, qǐng chūshì nín de hùzhào hé dēngjīpái. | Xin chào, xin xuất trình hộ chiếu và thẻ lên máy bay. |
| 2 | Bạn (lượt 1) | 好的，这是我的护照和登机牌。 | Hǎo de, zhè shì wǒ de hùzhào hé dēngjīpái. | Vâng, đây là hộ chiếu và thẻ lên máy bay của tôi. |
| 3 | Nhân viên xuất cảnh | 您去哪儿？ | Nín qù nǎr? | Anh/chị đi đâu? |
| 4 | Bạn (lượt 2) | 我回河内。 | Wǒ huí Hénèi. | Tôi về Hà Nội. |
| 5 | Nhân viên xuất cảnh | 您在中国做什么？ | Nín zài Zhōngguó zuò shénme? | Anh/chị ở Trung Quốc làm gì? |
| 6 | Bạn (lượt 3) | 我在北京学习汉语。 | Wǒ zài Běijīng xuéxí Hànyǔ. | Tôi học tiếng Trung ở Bắc Kinh. |
| 7 | Nhân viên xuất cảnh | 好的，请看这里。 | Hǎo de, qǐng kàn zhèlǐ. | Vâng, xin nhìn vào đây. |
| 8 | Bạn (lượt 4) | 好的。 | Hǎo de. | Vâng. |
| 9 | Nhân viên xuất cảnh | 可以了。祝您一路平安！ | Kěyǐ le. Zhù nín yílù píng'ān! | Được rồi. Chúc anh/chị thượng lộ bình an! |

Câu sai của từng lượt:

| Lượt | Chữ Hán | Pinyin | Nghĩa tiếng Việt | Loại sai | Gợi ý |
|------|---------|--------|------------------|----------|-------|
| 1 | 这是我的电话卡。 | Zhè shì wǒ de diànhuàkǎ. | Đây là thẻ điện thoại của tôi. | Sai nghĩa | Nhân viên cần hộ chiếu và thẻ lên máy bay, không phải thẻ điện thoại. |
| 1 | 我没有，你找吧。 | Wǒ méiyǒu, nǐ zhǎo ba. | Tôi không có, anh tự tìm đi. | Không lịch sự | Trả lời như vậy là thiếu lịch sự. Hãy đưa hộ chiếu và thẻ lên máy bay. |
| 2 | 我去火车站。 | Wǒ qù huǒchēzhàn. | Tôi đi ga tàu. | Không hợp tình huống | Bạn đang ở sân bay, sắp bay về Hà Nội. Hãy nói nơi bạn bay tới. |
| 2 | 我从河内来。 | Wǒ cóng Hénèi lái. | Tôi từ Hà Nội đến. | Sai nghĩa | 从……来 là từ đâu đến. Nhân viên hỏi bạn đi đâu: 回河内. |
| 3 | 我在飞机上。 | Wǒ zài fēijī shang. | Tôi ở trên máy bay. | Không hợp tình huống | Nhân viên hỏi bạn làm gì ở Trung Quốc. Hãy nói bạn học tiếng Trung. |
| 3 | 我不告诉你。 | Wǒ bú gàosu nǐ. | Tôi không nói cho anh biết. | Không lịch sự | Ở quầy xuất cảnh phải trả lời câu hỏi của nhân viên; từ chối như vậy là thiếu lịch sự. |
| 4 | 这里没有人。 | Zhèlǐ méiyǒu rén. | Ở đây không có ai. | Không hợp tình huống | Nhân viên mời bạn nhìn vào máy chụp ảnh. Hãy đồng ý và nhìn vào đó. |
| 4 | 我不想看。 | Wǒ bù xiǎng kàn. | Tôi không muốn nhìn. | Không lịch sự | Đây là bước kiểm tra bắt buộc; từ chối như vậy là thiếu lịch sự. |

Từ mới: (1) 出示 chūshì — xuất trình; (2) 登机牌 dēngjīpái — thẻ lên máy bay; (3) 河内 Hénèi — Hà Nội; (4) 学习 xuéxí — học; (5) 一路平安 yílù píng'ān — thượng lộ bình an.


**Bảng "Nơi chốn 3D của chủ đề" (V26-61 — AC-15.2, AC-15.5, AC-15.7, AC-16.4, AC-21.1, AC-21.3, NFR-19).** Cột "Đặc điểm
tối thiểu" là tiêu chí kiểm thử; kích thước tính bằng mét của S31 (§7 "Sàn đi được"); chữ Hán trên biển là chữ trang trí.
"{nơi chốn}" dùng trong dòng của bản 2D (AC-21.1; không còn từ V26-96), "{khu vực}" trong tên đọc được "Trong {khu vực}" khi nhân vật không ở
điểm gặp nào (AC-21.3). Điểm xuất phát là nơi nhân vật của HV đứng ở đầu lần đi (AC-14.3); điểm gặp xa điểm xuất phát nhất
là mốc của AC-16.4.

| # | Chủ đề | {nơi chốn} · {khu vực} | Đặc điểm tối thiểu | Điểm xuất phát · điểm gặp | Khung cảnh xung quanh |
|---|--------|------------------------|--------------------|---------------------------|-----------------------|
| 1 | Nhà hàng | nhà hàng · phòng ăn | phòng ăn hình chữ nhật 18 × 10 mét theo mục "Phòng ăn" bên dưới | Cửa vào · Cửa vào, Bàn của bạn, Quầy bếp, Quầy thu ngân (bảng "Điểm gặp") | trái: vỉa hè có cây trồng trong bồn, ghế dài, biển hiệu, đèn đường; phải: trạm xe buýt (làn dừng xe, mái chờ kính có ghế, bản đồ tuyến, biển quảng cáo sáng, biển dừng xe) với đúng một người đứng chờ cạnh mái chờ |
| 2 | Khách sạn | khách sạn · sảnh khách sạn (phòng 816: "phòng 816") | (V26-62: hai khu vực, vùng cảnh hiện một khu vực mỗi lúc — AC-15.8) **sảnh** hình chữ nhật 14 – 20 × 8 – 12 mét; cửa xoay hoặc cửa kính ở tường trước; quầy lễ tân dài có biển 前台; ít nhất 2 cửa thang máy ở tường sau; khu ghế chờ có ít nhất 1 ghế sofa và bàn thấp; xe đẩy hành lý; đèn chùm · **phòng 816** 10 – 14 × 8 – 12 mét, tường và hành lang quanh phòng tông be: cửa phòng ở tường trước, giường lớn dưới cửa sổ, 2 bàn đầu giường trong đó một bàn có điện thoại, bàn làm việc có TV, tủ quần áo, giá để vali | Cửa vào · Quầy lễ tân, Thang máy, Cửa phòng 816, Điện thoại cạnh giường | vỉa hè có mái che lối vào, chậu cây, đèn đường; quanh phòng 816: hành lang khách sạn tông be |
| 3 | Siêu thị & chợ | siêu thị · siêu thị | gian hàng 14 – 20 × 8 – 12 mét; cửa kính; ít nhất 3 dãy kệ có hàng; tủ mát có sữa; góc chợ với ít nhất 1 sạp mái sọc có thùng hoa quả (táo); quầy thu ngân có máy tính tiền cạnh cửa; xe đẩy hoặc giỏ hàng | Cửa vào · Kệ hàng, Sạp hoa quả, Quầy thu ngân | vỉa hè, hàng xe đẩy, đèn đường |
| 4 | Trà sữa & cà phê | quán · quán | quán 10 – 16 × 8 – 10 mét; cửa vào; quầy gọi đồ uống có bảng thực đơn chữ Hán (奶茶, 咖啡); quầy pha chế có máy pha cà phê; quầy nhận đồ; ít nhất 3 bàn nhỏ có ghế, trong đó bàn của bạn | Cửa vào · Quầy gọi đồ uống, Quầy nhận đồ, Bàn của bạn | vỉa hè có ô che và bàn ngoài trời |
| 5 | Đi lại & hỏi đường | góc phố · góc phố | góc phố ngoài trời 18 – 24 × 10 – 14 mét; vỉa hè và một con phố có vạch qua đường; trạm chờ xe buýt có mái che; bãi taxi với ít nhất 1 taxi đỗ; lối xuống tàu điện ngầm có biển 地铁 và cầu thang đi xuống; cột biển chỉ đường | Đầu vỉa hè · Góc phố, Bãi taxi, Lối xuống tàu điện ngầm | nhà phố hai bên, đèn đường, cây |
| 6 | Bệnh viện & nhà thuốc | bệnh viện · sảnh bệnh viện | sảnh 14 – 20 × 8 – 12 mét; cửa vào; quầy đăng ký có biển 挂号; hàng ghế chờ; phòng khám mở một phía có bàn bác sĩ và giường khám; quầy thuốc có chữ thập xanh lá, biển 药店 và kệ thuốc | Cửa vào · Quầy đăng ký, Phòng khám, Quầy thuốc | vỉa hè, xe cứu thương đỗ, đèn đường |
| 7 | Ngân hàng & bưu điện | ngân hàng · ngân hàng | sảnh 14 – 20 × 8 – 12 mét; cửa vào; máy lấy số thứ tự; hàng ghế chờ; ít nhất 2 quầy giao dịch có vách kính và biển 银行; quầy bưu điện màu xanh lá có biển 邮局, cân và hòm thư | Cửa vào · Quầy ngân hàng, Quầy bưu điện | bậc thềm và hàng cột trước cửa, máy ATM, hòm thư xanh |
| 8 | Ga tàu (V26-64; V26-61: "Ga tàu & sân bay", một nhà ga liên vận chung — thôi áp dụng) | nhà ga · nhà ga | sảnh ga 18 – 24 × 10 – 14 mét; cửa vào; quầy bán vé tàu có biển 售票处; cửa soát vé có biển 检票口, bảng giờ tàu và hàng ghế chờ; một bên là sân ga có biển 站台 sau lan can (có lối qua), mái che, nhân viên tàu đứng ở cửa toa; **không có** quầy làm thủ tục bay hay máy bay | Cửa vào · Quầy bán vé tàu, Cửa ra sân ga, Cửa toa tàu | qua vách kính thấp ở tường sau: đường ray trên tà vẹt chạy dọc nhà ga, đèn tín hiệu; đoàn tàu vào ga sau chặng 2 rồi đứng yên |
| 9 | Sân bay (V26-64) | sân bay · sảnh sân bay | sảnh khởi hành 18 – 24 × 10 – 14 mét; cửa kính ở tường trước; quầy làm thủ tục bay dài có biển 值机, cân hành lý và băng chuyền phía sau; quầy đổi tiền có biển 货币兑换 và bảng tỷ giá; quầy đảo bán thẻ SIM có biển 电话卡; quầy kiểm tra xuất cảnh có biển 边防检查 (một dãy buồng); bảng giờ bay; một hàng ghế chờ | Cửa vào · Quầy làm thủ tục bay, Quầy đổi tiền, Quầy bán thẻ SIM, Quầy kiểm tra xuất cảnh | qua vách kính cao ở tường sau: sân đỗ với đúng 2 máy bay đỗ ở cửa ra máy bay (ống lồng), đứng yên, và đài kiểm soát |

**Bảng "Nhân vật của câu chuyện" (V26-61 — AC-15.3, AC-15.4; Nhà hàng: bảng "Nhân vật trong nhà hàng").** Tên lơ lửng là
câu chữ hiển thị (trùng nhãn nhân vật của tình huống); hình dáng là tiêu chí nhận ra vai, chi tiết vẽ thuộc thiết kế. Chỉ
Nhà hàng có bạn đi cùng. Mỗi nơi chốn có ít nhất 2 người khác không nói, không chọn được.

| Chủ đề | Nhân vật nói với bạn — tên lơ lửng · hình dáng · chỗ đầu lần đi · chặng | Người khác không nói |
|--------|---------------------------------------------------------------------------|----------------------|
| 2 Khách sạn | "Lễ tân · 前台 qiántái" · đồng phục khách sạn, khăn quàng cổ · sau quầy lễ tân · 1, 5 (V26-62; trước đó 1 – 3); "Nhân viên buồng phòng · 客房服务员 kèfáng fúwùyuán" · đồng phục buồng phòng · ở cửa phòng 816, phía hành lang — không còn ở đó từ đoạn nối sau chặng 2 · 2; **qua điện thoại, không được vẽ (AC-15.9):** "Lễ tân (qua điện thoại) · 前台 qiántái" · 3; "Phục vụ phòng (qua điện thoại) · 客房送餐 kèfáng sòngcān" · 4 | khách ngồi sofa; nhân viên hành lý cạnh xe đẩy |
| 3 Siêu thị & chợ | "Nhân viên siêu thị · 店员 diànyuán" · áo đồng phục, tạp dề · cạnh dãy kệ · 1; "Người bán hàng · 老板 lǎobǎn" · tạp dề, mũ · sau sạp hoa quả · 2; "Thu ngân · 收银员 shōuyínyuán" · áo đồng phục siêu thị · sau quầy thu ngân · 3 | khách đẩy xe hàng; khách chọn hoa quả |
| 4 Trà sữa & cà phê | "Nhân viên quán · 店员 diànyuán" · tạp dề, mũ lưỡi trai · sau quầy gọi đồ uống · 1 – 3 | khách ngồi uống ở các bàn khác |
| 5 Đi lại & hỏi đường | "Người qua đường · 路人 lùrén" · thường phục, túi xách · ở góc phố · 1; "Tài xế · 司机 sījī" · áo sơ mi, mũ tài xế · cạnh taxi · 2; "Nhân viên ga · 工作人员 gōngzuò rényuán" · đồng phục tàu điện ngầm · ở lối xuống tàu điện ngầm · 3 | người chờ xe buýt; người đi bộ |
| 6 Bệnh viện & nhà thuốc | "Nhân viên bệnh viện · 工作人员 gōngzuò rényuán" · áo blouse màu · sau quầy đăng ký · 1; "Bác sĩ · 医生 yīshēng" · áo blouse trắng, ống nghe · trong phòng khám · 2; "Dược sĩ · 药师 yàoshī" · áo blouse trắng có chữ thập xanh · sau quầy thuốc · 3 | bệnh nhân ngồi ghế chờ |
| 7 Ngân hàng & bưu điện | "Nhân viên ngân hàng · 工作人员 gōngzuò rényuán" · vest, cà vạt · sau quầy ngân hàng · 1 – 2; "Nhân viên bưu điện · 工作人员 gōngzuò rényuán" · đồng phục xanh lá · sau quầy bưu điện · 3 | khách ngồi chờ; khách ở quầy khác |
| 8 Ga tàu (V26-64) | "Nhân viên bán vé · 售票员 shòupiàoyuán" · đồng phục đường sắt · sau quầy bán vé · 1; "Nhân viên ga · 工作人员 gōngzuò rényuán" · đồng phục đường sắt, mũ · ở cửa soát vé · 2; "Nhân viên tàu · 列车员 lièchēyuán" · đồng phục đường sắt · ở cửa toa trên sân ga · 3 (V26-61: nhân viên sân bay ở chặng 3 — thôi áp dụng) | hành khách kéo vali; người ngồi chờ |
| 9 Sân bay (V26-64) | "Nhân viên sân bay · 工作人员 gōngzuò rényuán" · đồng phục hàng không · sau quầy làm thủ tục · 1; "Nhân viên đổi tiền · 工作人员 gōngzuò rényuán" · áo gi-lê đồng phục · sau quầy đổi tiền · 2; "Nhân viên bán thẻ SIM · 工作人员 gōngzuò rényuán" · áo sơ mi · sau quầy thẻ SIM · 3; "Nhân viên xuất cảnh · 边检人员 biānjiǎn rényuán" · áo khoác đồng phục · trong buồng kiểm tra xuất cảnh · 4 | hành khách kéo vali; người ngồi chờ ở hàng ghế |


- **Chủ đề giao tiếp** — một nơi chốn đời sống (8 chủ đề, bảng dưới): số thứ tự, tên (tên lơ lửng trên S26, tiêu đề
  S29), tên tiếng Trung + pinyin, mô tả ngắn, hình minh họa nơi chốn (nền của S30; với Nhà hàng: bản 2D của S31 — không còn dùng từ V26-96), một
  **công trình chủ đề** trên Phố giao tiếp (từ V26-69: trên khu đất riêng trong thị trấn — bảng "Khu đất của công trình chủ đề") với **điểm trước cửa** (như mọi công trình của 019) — từ V26-57 chủ đề 8 "Ga tàu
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

| # | Chủ đề (tên lơ lửng, tiêu đề S29) | Tên tiếng Trung | Mô tả ngắn | Hình minh họa nơi chốn (S30; Nhà hàng: bản 2D của S31 — không còn dùng từ V26-96) | Công trình trên S26 (gợi ý) |
|---|------------------------------------|-----------------|------------|------------------------------|-----------------------------|
| 1 | Nhà hàng | 餐厅 cāntīng | Vào quán, gọi món, đổi món, trò chuyện với đầu bếp, thanh toán và ra về. | Phòng ăn có bàn gỗ, quầy thu ngân, quầy bếp, đèn lồng (cùng bố cục phòng ăn 3D của S31) | Nhà hàng mái ngói đỏ, đèn lồng, biển 餐厅 |
| 2 | Khách sạn | 酒店 jiǔdiàn | Nhận phòng, báo phòng có vấn đề và trả phòng. | Sảnh có quầy lễ tân | Tòa 4 tầng, mái hiên trước cửa, biển 酒店 |
| 3 | Siêu thị & chợ | 超市和市场 chāoshì hé shìchǎng | Tìm hàng, hỏi giá, mặc cả và thanh toán. | Kệ hàng siêu thị và sạp hoa quả | Siêu thị mặt kính, sạp hoa quả trước cửa |
| 4 | Trà sữa & cà phê | 奶茶店和咖啡馆 nǎichádiàn hé kāfēiguǎn | Gọi đồ uống theo ý mình: cỡ, đường, đá, mang đi. | Quầy gọi đồ uống có bảng thực đơn | Quán nhỏ có cốc trà sữa lớn trên mái |
| 5 | Đi lại & hỏi đường | 出行和问路 chūxíng hé wèn lù | Hỏi đường, đi taxi và đi tàu điện ngầm. | Góc phố có taxi và lối xuống tàu điện ngầm | Trạm có mái che, taxi đỗ, biển tàu điện ngầm |
| 6 | Bệnh viện & nhà thuốc | 医院和药店 yīyuàn hé yàodiàn | Đặt lịch khám, tả triệu chứng và mua thuốc. | Phòng khám và quầy thuốc | Tòa trắng có chữ thập đỏ, cửa hiệu thuốc chữ thập xanh (V26-57) |
| 7 | Ngân hàng & bưu điện | 银行和邮局 yínháng hé yóujú | Đổi tiền, làm thẻ ngân hàng và gửi bưu kiện. | Quầy giao dịch có vách kính | Tòa có cột trước cửa, hòm thư xanh |
| 8 | Ga tàu (V26-64; trước đó "Ga tàu & sân bay" · 火车站和机场 huǒchēzhàn hé jīchǎng · "Mua vé tàu, làm thủ tục bay và hỏi khi bị trễ.") | 火车站 huǒchēzhàn | Mua vé tàu, hỏi khi tàu bị trễ và lên tàu tìm chỗ. | Sảnh ga có bảng giờ tàu | Công trình #16 "Ga tàu" ở ngoại ô (V26-57, V26-64) |
| 9 | Sân bay (V26-64, chỉ có câu chuyện) | 机场 jīchǎng | Làm thủ tục bay, đổi tiền, mua thẻ SIM và qua cửa xuất cảnh. | Sảnh khởi hành có vách kính, máy bay bên ngoài, quầy làm thủ tục, bảng giờ bay | Công trình #15 "Sân bay" ở ngoại ô (V26-57, V26-64) |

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
| 8.2 | Làm thủ tục bay · 办登机手续 bàn dēngjī shǒuxù | HSK 3 | Hành khách · Nhân viên sân bay 工作人员 gōngzuò rényuán | Đưa hộ chiếu, chọn ghế cạnh cửa sổ, gửi hành lý, hỏi cửa lên máy bay. | 1) đưa hộ chiếu và vé; 2) nhân viên hỏi ngồi cạnh cửa sổ hay lối đi → chọn cửa sổ; 3) nhân viên hỏi có hành lý ký gửi không → đặt vali lên cân; 4) hỏi cửa lên máy bay số mấy, mấy giờ lên máy bay; 5) cảm ơn — từ V26-64 là chặng 1 của câu chuyện Sân bay (chủ đề 9); vẫn là tình huống của chủ đề 8 trong bảng này (AC-27.6) |
| 8.3 | Tàu bị trễ · 火车晚点了 huǒchē wǎndiǎn le | HSK 3 | Hành khách · Nhân viên ga 工作人员 gōngzuò rényuán | Hỏi vì sao tàu chưa tới, giờ đi mới và chỗ ngồi chờ. | 1) hỏi nhân viên vì sao tàu chưa tới; 2) nhân viên báo tàu trễ một tiếng → hỏi giờ đi mới; 3) hỏi chỗ ngồi chờ, chỗ mua đồ ăn; 4) hỏi có cần đổi vé không; 5) cảm ơn |

Phân bố cấp của 21 tình huống học trên S30: HSK 1 — 3 (3.1, 4.2, 5.1); HSK 2 — 11; HSK 3 — 7; 5 chặng của câu chuyện Nhà
hàng: HSK 2 — 4 (chặng 1, 3, 4, 5), HSK 3 — 1 (chặng 2); mỗi chủ đề có ít nhất một tình huống hoặc chặng HSK 1 hoặc HSK 2 — trừ chủ đề 9 "Sân bay" (V26-64), cả 4 chặng HSK 3 theo ý
chủ dự án (sảnh làm thủ tục quốc tế); 6 chặng mới của V26-62 – V26-64: HSK 2 — 1 (Ga tàu 3), HSK 3 — 5. Kịch bản đầy đủ của 21 tình huống của chủ đề 2 – 8 và của chặng 2 – 5 cùng các đoạn nối (bối cảnh, câu, câu nối, phương án, gợi ý, lời nhắc, từ mới) **được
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
món đã được mang ra. (Bản 2D của AC-21.1 dùng hình minh họa nơi chốn của Nhà hàng vẽ cùng bố cục — không còn từ V26-96;
khi hình 3D không chạy được S31 theo AC-21.6.)

**Câu chữ giao diện (nguyên văn; {x}, {k}, {b}, {i}, {n}, {s} là số; {vai}, {điểm gặp}, {nơi chốn}, {khu vực} theo các bảng "Nhân vật trong nhà hàng", "Nhân vật của câu chuyện", "Điểm gặp", "Nơi chốn 3D của chủ đề" — viết lại 2026-11-29 cho V26-59 – V26-61):**

| Chỗ | Câu chữ | AC |
|-----|---------|----|
| S26 (019) | (thôi từ V26-69) biển hiệu "Phố giao tiếp" · tên lơ lửng / mục / thẻ = tên chủ đề (§7) · nhãn "Hôm nay {x}/3" (chủ đề chưa chuyển) · "Hôm nay {k}/{n}" (chủ đề đã chuyển, ví dụ "Hôm nay 2/5", "Hôm nay 0/3") · mô tả ngắn (§7) · dòng nhóm "Giao tiếp" của menu "Chỉ đường" và 7 dòng con mang tên chủ đề (V26-69; trước đó dòng "Phố giao tiếp") · (V26-57) tên lơ lửng / mục / thẻ "Sân bay", "Ga tàu" · (V26-64) mô tả "Chủ đề Sân bay: làm thủ tục bay, đổi tiền, mua thẻ SIM và qua cửa xuất cảnh." (#15) và "Chủ đề Ga tàu: mua vé tàu, hỏi khi tàu bị trễ và lên tàu tìm chỗ." (#16) (trước đó cả hai: "Chủ đề Ga tàu & sân bay: mua vé tàu, làm thủ tục bay và hỏi khi bị trễ.") · nhãn "Hôm nay {k}/4" ("Sân bay"), "Hôm nay {k}/5" (Nhà hàng, Khách sạn) · dòng con "Ga tàu", "Sân bay" của nhóm "Giao tiếp" (V26-90) · biển 机场, 火车站 và biển chữ Hán của các công trình (trang trí) | AC-2.1, AC-2.2, AC-2.4, AC-2.6, AC-14.1, AC-22.1, AC-23.2, AC-23.3, AC-24.1 |
| S29 (V26-59, chủ đề chưa chuyển) | "Quay lại" · tên chủ đề · tên tiếng Trung + pinyin · mô tả ngắn · "Nhân vật của bạn" (tên đọc được) · "Các tình huống" · "Hôm nay đã hoàn thành {x}/3 tình huống" · "Tình huống {k}" (tên đọc được) · "HSK {n}" · "Vai của bạn: {vai}" · mục tiêu · "Hôm nay: Đã hoàn thành" · "Hôm nay: Chưa học" · "Lần tốt nhất: {b} lỗi" · "Bắt đầu" · "Học lại" · "Trạng thái "Hôm nay" được làm mới lúc 00:00 mỗi ngày." | REQ-3 |
| Thanh trên S30 | "Quay lại" · "{tên tình huống} · {tên chủ đề}" · "Lượt {i}/{n}" · "Pinyin" · "Nghĩa" · "Tự động đọc" | AC-4.1 |
| Cảnh S30 | "Bạn · {vai của HV}" · "{vai} · {chữ Hán} {pinyin}" | AC-4.2 |
| Hội thoại | bối cảnh · lời nhắc · "Nghe" · "Nghe chậm" · "Xem nghĩa" · "Đúng" · "Chưa đúng" (dấu trên phương án và tiêu đề khung gợi ý) · gợi ý (§7) · "Xem tổng kết" · "Phương án {k}" (tên đọc được) | REQ-5 – REQ-8, AC-13.2 |
| Giọng đọc | "Thiết bị của bạn chưa có giọng đọc tiếng Trung, nên chỉ hiển thị chữ." · "Không đọc được câu này. Hãy thử lại." | AC-8.4, AC-8.6 |
| Tổng kết S30 | "Tổng kết" · "Bạn đã hoàn thành tình huống {tên tình huống}!" · "Số lỗi lần này: {k}" · "Lần tốt nhất: {b} lỗi" · "Câu mẫu" · "Từ mới" · "Nghe" · "Học lại" · "Tình huống tiếp theo" · "Về chủ đề" · "Chưa lưu được kết quả lần này. Đang thử lại…" | REQ-9, AC-10.5 |
| Rời giữa chừng S30 | "Rời tình huống?" · "Lần học này sẽ không được lưu." · "Ở lại" · "Rời đi" | AC-10.3 |
| Lỗi tải | "Không tải được nội dung. Vui lòng thử lại." · "Thử lại" | AC-1.6 |
| Thanh trên S31 | "Quay lại" · "{tên chủ đề} · {chữ Hán} {pinyin}" (ví dụ "Nhà hàng · 餐厅 cāntīng") · "Chặng {s}/{n}" · "Lịch sử hội thoại" · "Tùy chọn" | AC-15.1 |
| Menu "Tùy chọn" (S31) | "Pinyin" · "Nghĩa" · "Tự động đọc" · "Bắt đầu lại từ đầu" | AC-18.3 |
| Cảnh S31 | "Bạn" · "{vai} · {chữ Hán} {pinyin}" · dấu chỉ "Nói chuyện" · (V26-62) "Lễ tân (qua điện thoại) · 前台 qiántái", "Phục vụ phòng (qua điện thoại) · 客房送餐 kèfáng sòngcān" (chỉ khi mang dấu chỉ hoặc vừa nói) · (V26-64) "Nhân viên tàu · 列车员 lièchēyuán", "Nhân viên đổi tiền · 工作人员 gōngzuò rényuán", "Nhân viên bán thẻ SIM · 工作人员 gōngzuò rényuán", "Nhân viên xuất cảnh · 边检人员 biānjiǎn rényuán" | AC-15.3, AC-15.9, AC-16.1 |
| Bong bóng (S31) | tên vai / "Bạn" · "Nghe" · "Nghe chậm" · "Xem nghĩa" | AC-17.1 |
| Bảng dưới S31 | "Chặng {s}/{n} · {tên chặng}" · bối cảnh · "Tiếp theo: nói chuyện với {vai} ở {điểm gặp}." · "Nói chuyện với {vai}" · "Đang đi tới {vai}…" · "Bây giờ hãy nói chuyện với {vai}." · "Lượt {i}/{n}" · lời nhắc · "Nghe" (mỗi phương án) · "Đúng" · "Chưa đúng" · gợi ý (khung nổi trên vùng cảnh — AC-18.6) · "Đã xong chặng {s}/{n}: {tên chặng}" · "Tiếp tục từ chặng {s}/{n}: {tên chặng}" · "Đã hoàn thành · Lần tốt nhất: {b} lỗi" · "Xem tổng kết" · "Chưa lưu được tiến độ. Đang thử lại…" | AC-14.3, AC-14.4, REQ-16, REQ-18, REQ-19 |
| Lịch sử hội thoại (S31) | "Lịch sử hội thoại" · "Đóng" | AC-17.4 |
| Rời câu chuyện (S31) | "Rời câu chuyện?" · "Phần đang học của chặng này sẽ không được lưu. Các chặng đã xong vẫn được giữ." · "Ở lại" · "Rời đi" | AC-14.6 |
| Bắt đầu lại (S31) | "Bắt đầu lại từ đầu?" · "Các chặng đã học trong lần này sẽ không được tính nữa." · "Bắt đầu lại" · "Hủy" | AC-18.4 |
| Tổng kết S31 | "Tổng kết" · "Bạn đã hoàn thành câu chuyện {tên chủ đề}!" · "Số lỗi lần này: {k}" · "Lần tốt nhất: {b} lỗi" · "Chặng {s} · {tên chặng}: {k} lỗi" · "Chặng {s} · {tên chặng}" (tiêu đề phần) · "Câu mẫu" · "Từ mới" · "Nghe" · "Học lại" · "Về bản đồ" | REQ-20 |
| Lỗi 3D S31 (V26-96) | "Không tải được hình 3D" · "Thiết bị hoặc kết nối mạng của bạn chưa hiển thị được phần này. Hãy kiểm tra kết nối rồi mở lại sau." · "Về trang chủ" | AC-21.6 |
| Không còn hiển thị (bản 2D S31, bỏ từ V26-96) | "Thiết bị của bạn không hiển thị được {nơi chốn} 3D. Bạn vẫn học được đầy đủ." (Nhà hàng: "Thiết bị của bạn không hiển thị được nhà hàng 3D. Bạn vẫn học được đầy đủ."; Sân bay: "… sân bay 3D …"; Ga tàu: "… nhà ga 3D …") | AC-21.1 |
| Trình đọc màn hình (S31) | "Đang đi tới {vai}…" · "Đã tới {điểm gặp}." · "{tên chủ đề}. Bạn đang ở {điểm}. Tiếp theo: {vai} ở {điểm gặp}." · "Trong {khu vực}" (Nhà hàng: "Trong phòng ăn") · "Nghe phương án {k}" | AC-21.3 |
| Không còn hiển thị (V26-58, thôi áp dụng từ V26-59) | "Chọn việc bạn muốn làm." · "Làm thêm việc khác hoặc chào ra về." · "Ra về" · "Đã xong tình huống {tên tình huống} · {k} lỗi" · "Rời cuộc hội thoại?" · "Bạn đã hoàn thành {n} tình huống ở {tên chủ đề}!" · "Đã hoàn thành {x}/3 tình huống" · nhãn "{x}/3" không có "Hôm nay" · (V26-55, thôi là nhãn bản đồ từ V26-60) "Chưa học" · "Đang học {k}/5" · "Đã hoàn thành" | REQ-25, REQ-26, AC-14.1 |

- **Công trình chủ đề trên S26 (bổ sung bảng "Công trình trên bản đồ" của 019 §7 — AC-2.1 – AC-2.5):** từ V26-57
  **#8 – #14** = chủ đề 1 – 7 theo thứ tự của §7 (#8 Nhà hàng … #14 Ngân hàng & bưu điện) trên Phố giao tiếp, **#15 "Sân
  bay"** và **#16 "Ga tàu"** = chủ đề 8 "Ga tàu & sân bay" ở ngoại ô (mục "Ngoại ô" dưới) — trước V26-57 #15 là tòa nhà "Ga
  tàu & sân bay" trên phố; **từ V26-64 #15 "Sân bay" = chủ đề 9 "Sân bay", #16 "Ga tàu" = chủ đề 8 "Ga tàu"**, mỗi công trình
  mở S31 của chủ đề của nó và mang nhãn tiến độ của chủ đề đó, mô tả theo bảng "Câu chữ giao diện" —, đứng sau 6 công trình của 019 và công trình #7 "Cửa
  hàng số may mắn" của 021; loại "Chủ đề giao tiếp (022 — V26-61: S31 khi chủ đề đã chuyển sang câu chuyện 3D, S29 khi chưa; #8 Nhà hàng: S31; #15: màn hình của chủ đề 9, #16: màn hình của chủ đề 8 — V26-64; trước đó cả hai của chủ đề 8)"; mô tả ngắn như bảng trên — từ V26-64 #15 "Chủ đề Sân bay: làm thủ tục bay, đổi tiền, mua thẻ SIM và qua cửa xuất cảnh.", #16 "Chủ đề Ga tàu: mua vé tàu, hỏi khi tàu bị trễ và lên tàu tìm chỗ." (trước đó #15 và #16 cùng mô tả
  "Chủ đề Ga tàu & sân bay: mua vé tàu, làm thủ tục bay và hỏi khi bị trễ."); khi chọn: mở ngay màn hình của AC-2.3 — từ V26-63 / V26-64 S31 của chủ đề với mọi công trình (lịch sử: S29 của chủ đề; từ V26-58 cuộc hội thoại S30; #8 Nhà hàng mở S31 từ V26-55) — (không màn hình đang tải, không sảnh chờ); vị trí của #8 – #14 (từ V26-69 – V26-71; trước đó dọc cùng một con phố "Phố giao tiếp" phía nam công viên): mỗi công trình trên khu đất riêng theo bảng "Khu đất của công trình chủ đề" dưới, mặt trước theo AC-2.10 — là tiêu chí kiểm thử; thứ tự trong danh sách tương đương: sau 6 công trình của 019 và #7 của 021, trước #17 "Chùa" (024), #18 "Nhà sinh hoạt cộng đồng" và #19 "Trang trại bò sữa" (019 — V26-69, V26-70; không phải thẻ 2D); có **điểm trước cửa** như mọi công trình của 019 (#15: trên sân trước nhà ga hành
  khách, trước cửa; #16: trên sân trước nhà ga tàu, trước cửa). Các nhà trang trí và kiểu nhà
  của 019 vẫn đủ số lượng tối thiểu của 019 §7 (công trình chủ đề không được tính là nhà trang trí — AC-22.3).
- **Biển hiệu "Phố giao tiếp":** (Thôi áp dụng từ V26-69 — Phố giao tiếp giải thể; giữ để tham khảo.) cổng hoặc biển đứng ở đầu phố gần công viên trung tâm hơn, ghi nguyên văn "Phố giao
  tiếp"; là vật trang trí và vật cản của bản đồ (không chọn được; chạm vào thì như chạm điểm không đi được — 019 AC-12.5).
  **Điểm đầu phố** = điểm của mặt đi được ngay trước biển hiệu.
- **Dòng "Phố giao tiếp" của menu "Chỉ đường" (bổ sung bảng "Điểm đến chỉ đường" của 019 §7 — AC-2.6, AC-2.7):** (Thôi áp dụng từ V26-69 — Phố giao tiếp giải thể; giữ để tham khảo.) #7,
  sau dòng #6 "Số may mắn" của 021; tên ngắn "Phố giao tiếp"; biểu tượng 3D: đầu Phố giao tiếp với biển hiệu và ít nhất
  2 công trình chủ đề phía sau; điểm đích: điểm đầu phố; loại: địa điểm — không làm nổi bật công trình nào, tới nơi
  không mở gì.
- **Dòng nhóm "Giao tiếp" của menu "Chỉ đường" (V26-69, V26-90 — bổ sung bảng "Điểm đến chỉ đường" của 019 §7; AC-2.6, AC-2.7, AC-2.9):** dòng thứ 5 trong 8 dòng trên cùng (Khu trò chơi, Cửa hàng, Công viên, Số may mắn, **Giao tiếp**, Chùa, Nhà sinh hoạt cộng đồng, Trang trại bò sữa — thứ tự của 019); tên ngắn "Giao tiếp"; biểu tượng 3D: công trình "Nhà hàng"; loại: dòng nhóm — chọn nó chỉ mở / đóng các dòng con theo cách của 019 (019 AC-14.3, AC-14.4), không cho nhân vật đi. **Dòng con** (theo thứ tự): 1 – 7 = chủ đề 1 – 7 ("Nhà hàng", "Khách sạn", "Siêu thị & chợ", "Trà sữa & cà phê", "Đi lại & hỏi đường", "Bệnh viện & nhà thuốc", "Ngân hàng & bưu điện"), biểu tượng 3D: chính công trình đó, điểm đích: điểm trước cửa của công trình, loại: công trình — làm nổi bật công trình khi đi tới, tới nơi quay về phía cửa, không mở gì; 8 = "Ga tàu", 9 = "Sân bay" (mục dưới). Tên đọc được = tên ngắn. **Điểm đến "Phố giao tiếp" cũ** (chỉ còn cho "Đi tới" của nhiệm vụ 023 đã lưu): điểm trước cửa của "Khách sạn" (AC-2.9).
- **Dòng "Ga tàu" và "Sân bay" của menu "Chỉ đường" (V26-57, V26-90 — bổ sung bảng "Điểm đến chỉ đường" của 019 §7; AC-2.6, REQ-24):** từ V26-90 là **dòng con 8 "Ga tàu" và 9 "Sân bay" của nhóm "Giao tiếp"** (trước đó dòng #8 "Sân bay", #9 "Ga tàu" trên cùng của menu). "Sân bay" — biểu tượng 3D: nhà ga hành khách cùng một đoạn đường băng hoặc sân đỗ có máy bay; điểm đích: điểm trước cửa của công trình #15; loại: công trình — làm nổi bật "Sân bay" khi đi tới, tới nơi quay về phía cửa, không mở gì. "Ga tàu" — biểu tượng 3D: nhà ga tàu cùng sân ga có đoàn tàu; điểm đích: điểm trước cửa của công trình #16; loại: công trình, như "Sân bay". Tên đọc được = tên ngắn.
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
  cửa (AC-23.6). Gợi ý thiết kế (không phải tiêu chí): ngoại ô ở phía nam, "Đường ra ngoại ô" nối tiếp con phố giữa thị trấn chạy về phía nam (trước V26-69: đầu xa của Phố giao tiếp); từ V26-67 / V26-70 bản đồ còn có ngoại ô phía tây (024) và phía đông (019), không thuộc 022; ga tàu gần rừng hơn, sân bay ở xa nhất, đường ray chạy song song bìa rừng và cắt con đường ở chỗ chắn tàu giữa hai
  khu; đường băng song song bìa rừng phía ngoài.

**Bảng "Khu đất của công trình chủ đề" (V26-69 – V26-71, V26-81, V26-87 — AC-2.1, AC-2.8, AC-2.10, AC-22.2).** Mỗi khu đất là 2 × 2 ô phố của thị trấn, không con phố nào cắt qua, không chồng lên công viên trung tâm, lô Khu trò chơi hay khu đất của "Nhà sinh hoạt cộng đồng"; tòa nhà ở phía sau khu đất, sân trước giữa tòa nhà và con phố mà mặt trước quay ra, điểm trước cửa trên sân trước; điểm trước cửa của hai công trình chủ đề bất kỳ cách nhau ≥ 8 mét bản đồ; mỗi cửa ≤ 12 giây đi bộ từ điểm xuất phát giữa quảng trường. Vị trí và hướng là tiêu chí kiểm thử, giống nhau cho mọi HV và mọi workspace.

| # | Công trình (tên lơ lửng) | Vị trí so với công viên trung tâm | Mặt trước (cửa, sân trước) quay về | Ghi chú |
|---|---|---|---|---|
| 8 | Nhà hàng | tây bắc | đông — về phía công viên (V26-87) | chữ L: tòa chính dọc phía tây khu đất, cánh ở phía bắc sân trước; sân trước trong góc chữ L |
| 9 | Khách sạn | đông bắc | nam | đài phun nước tròn giữa lối xe trên sân trước |
| 10 | Siêu thị & chợ | tây nam | nam | — |
| 11 | Trà sữa & cà phê | bắc (rìa bắc thị trấn) | nam | — |
| 12 | Đi lại & hỏi đường | đông nam | nam | — |
| 13 | Bệnh viện & nhà thuốc | tây | nam | công trình điểm nhấn đầu tiên (V26-70) |
| 14 | Ngân hàng & bưu điện | nam | nam | — |

**Bảng "Diện mạo công trình chủ đề" (V26-57; dòng 8 – 14 viết lại 2026-12-03 theo V26-70 – V26-88 — AC-22.1 – AC-22.7, AC-23.2, AC-23.3, NFR-17).** Từ V26-71 các mục bắt đầu bằng "sân trước:" đứng trên sân trước của khu đất (AC-22.2): là vật cản khi đi, không phải phần chọn được — chạm vào thì như chạm điểm không đi được (AC-22.4). Cột "Đặc điểm tối thiểu" là
tiêu chí kiểm thử (mỗi công trình phải có đủ); "Phần chọn được" là các phần mà chạm vào thì như chạm thân công trình (AC-22.4)
— mọi phần đều là vật cản khi đi; "Chuyển động trang trí" đứng yên khi giảm chuyển động (AC-22.5; từ V26-99 không còn vì khung hình thấp);
"Gợi ý thiết kế" không phải tiêu chí. Mọi công trình dựng bằng hình khối như 019 §7, không tải mô hình 3D từ ngoài (NFR-15);
chữ Hán trên biển chỉ để trang trí (không được đọc riêng, không có pinyin). Mét = mét bản đồ (019 §7).

| # | Công trình (tên lơ lửng) | Đặc điểm tối thiểu (tiêu chí kiểm thử) | Phần chọn được | Chuyển động trang trí | Gợi ý thiết kế |
|---|---------------------------|----------------------------------------|----------------|-----------------------|----------------|
| 8 | Nhà hàng | (1) kiến trúc chữ L gồm hai tòa nối nhau — tòa chính và một cánh vươn ra phía sân trước (V26-73) —, mặt trước quay về phía đông (AC-2.10); (2) phong cách Tân Trung Hoa 新中式 như quán lẩu Trung Quốc (V26-84): nền đá xám, tầng trệt mặt kính giữa các đố gỗ sẫm với ô song cửa vàng phía trên, hàng cột sơn mài đỏ trước mặt kính; (3) mái hiên ngói viền vàng chạy dọc mặt trước tầng trệt, ≥ 2 đèn lồng đỏ treo dưới mái hiên; (4) biển 餐厅 đen viền vàng phía trên cửa, hai sư tử đá hai bên cửa; (5) tầng trên gỗ sẫm với ô tường trắng, cửa sổ song khung đỏ và một cửa sổ tròn; (6) mái chồng diêm ngói sẫm, đầu mái cong viền vàng, đầu hồi đỏ; (7) cánh tường trắng có tường đầu hồi bậc thang 马头墙 mang biển đỏ 火锅; (8) một bụi tre ở đầu tòa chính phía xa cánh; (9) qua mặt kính thấy được bàn bên trong; (10) sân trước (trong góc chữ L, hai bên lối đi từ cửa ra phố): 6 bàn tròn dưới ô giấy dầu đỏ, 6 đèn đá, 2 chậu tre, bảng MENU đỏ cạnh cửa; (11) không đèn đường trên sân trước (AC-22.7) | thân tòa chính và cánh | — (đèn lồng đứng yên) | ánh đèn ấm trong tầng trệt; trước V26-84: hiện đại (V26-72) rồi chữ L hiện đại (V26-73); trước V26-71: mái ngói đỏ, mái hiên đỏ, hiên ≥ 2 bàn |
| 9 | Khách sạn | (1) tháp kính 8 tầng trên khối đế 2 tầng, hàng cửa sổ đều ở mọi tầng của tháp, ≥ 4 ban công; (2) vương miện xanh navy trên đỉnh tháp mang biển 酒店 và một chóp vàng; (3) mái che xanh navy viền vàng trên cột trước lối vào, cửa xoay dưới mái che; (4) 2 chậu cây hai bên lối vào; (5) sân trước: đài phun nước tròn giữa lối xe, 3 cột cờ, 1 xe đỗ chờ, 1 hồ bơi, bãi cỏ, bồn hoa | thân tòa nhà (cả mái che), cửa xoay | cửa xoay quay chậm | trước V26-71: ≥ 4 tầng, cao nhất Phố giao tiếp |
| 10 | Siêu thị & chợ | (1) nhà chợ 1 tầng rộng ngang dưới mái vòm kính hình bán trụ có sườn trắng, mặt kính lớn; (2) cổng đỏ mang biển 超市 và cửa kính; (3) hai cánh chợ hai bên có mái che sọc và biển 市场; (4) sân trước: 8 sạp chợ có thùng hoa quả / rau với ≥ 3 màu, 1 hàng xe đẩy mua hàng | thân nhà chợ, mái che sọc của hai cánh | mái che sọc phấp phới nhẹ | biển giá viết tay trên sạp |
| 11 | Trà sữa & cà phê | (1) quán tròn 1 tầng tường kính; (2) cốc trà sữa khổng lồ có ống hút, nắp vòm và hạt trân châu trên mái; (3) hai ki-ốt: 奶茶 (hồng, mái che sọc) và 咖啡 (gỗ, mái che), có ô cửa gọi đồ uống; (4) sân trước: 8 bàn có ô che, chậu cây hai bên lối đi, giá để xe đạp | thân quán, cốc trà sữa trên mái, mái che của hai ki-ốt | cốc trà sữa xoay chậm, mái che ki-ốt phấp phới nhẹ | màu pastel; trước V26-71: nhỏ nhất Phố giao tiếp |
| 12 | Đi lại & hỏi đường | (1) trung tâm giao thông dưới mái hình cánh chim (hai tấm mái dốc lên về hai đầu) có giếng trời, đỡ bằng các cột hình cây ở mặt trước; (2) phần mái giữa mặt trước mang một đồng hồ lớn và biển 交通中心; (3) sân trước: 2 xe buýt đỗ, trạm chờ có mái và ghế, hàng 3 taxi màu nổi có hộp đèn "TAXI" trên nóc, lối xuống tàu điện ngầm có bậc thang đi xuống, lan can và biển 地铁, cột biển chỉ đường có ≥ 3 tấm mũi tên; cửa của công trình là cửa của trung tâm giao thông (trước V26-71: đầu bậc thang lối xuống tàu điện ngầm) | thân trung tâm giao thông | — | bản đồ tuyến ở trạm chờ |
| 13 | Bệnh viện & nhà thuốc | (1) tháp trắng 6 tầng có các dải kính xanh và lõi cầu thang kính; (2) chữ thập đỏ trên tấm trắng phía trên mái và một sân đỗ trực thăng; (3) hai cánh 3 tầng: ở tầng trệt cánh tây một hiệu thuốc có biển chữ thập xanh lá và chữ 药店, cánh đông có lối "CẤP CỨU"; (4) sảnh kính mang chữ "BỆNH VIỆN" và 医院; (5) mái che rộng trên chỗ đón trả khách, có đường dốc; (6) sân trước: lối xe, vườn tròn có biểu tượng chữ thập đỏ, 2 xe cứu thương, bãi đỗ xe, bia đá "BỆNH VIỆN ĐA KHOA", cây và đèn | thân bệnh viện (cả hai cánh và hiệu thuốc) | — (không có đèn nhấp nháy) | cửa sổ kính xanh nhạt |
| 14 | Ngân hàng & bưu điện | (1) ngân hàng mặt đá trên bệ có bậc thềm, 6 cột, dầm ngang mang biển 银行 và trán tường tam giác có đồng xu vàng; (2) bưu điện liền kề 2 tầng màu vàng đất, cửa sổ vòm, biển 邮局 xanh lá và tháp đồng hồ trên cửa; (3) sân trước: 1 máy ATM đứng, 2 hòm thư xanh lá, 1 xe bưu chính, 1 cột đồng hồ, 2 cột cờ, bồn hoa, bãi cỏ | thân ngân hàng và bưu điện | — | trước V26-71: máy ATM ở tường ngoài cạnh cửa |
| 15 | Sân bay (ngoại ô) | (1) đường băng dài ≥ 24 mét, rộng ≥ 3 mét, vạch tim đứt quãng, vạch ở hai đầu, ≥ 8 đèn mép mỗi bên; (2) ≥ 1 đường lăn nối đường băng với sân đỗ; (3) sân đỗ có đúng 3 máy bay chở khách đỗ đứng yên (V26-58, chủ dự án), mỗi chiếc dài ≥ 6 mét (thân có hàng cửa sổ, hai cánh, đuôi đứng); (4) đài kiểm soát — vật cao nhất khu sân bay — có cabin kính trên đỉnh; (5) nhà ga hành khách có mặt kính, biển 机场 và cửa ra vào quay ra sân trước nhà ga có lối thả khách; (6) hàng rào thấp bao đường băng, đường lăn và sân đỗ | nhà ga hành khách, đài kiểm soát, các máy bay | — (3 máy bay đứng yên, không lăn bánh — AC-23.8, V26-58; trước đó một máy bay có thể lăn bánh chậm); đèn sáng đều, không nhấp nháy | ống lồng lên máy bay, xe kéo hành lý, ống gió sọc đỏ trắng |
| 16 | Ga tàu (ngoại ô) | (1) nhà ga 1 – 2 tầng có tháp đồng hồ hoặc đồng hồ lớn trên mặt tiền, biển 火车站, cửa ra vào quay ra sân trước nhà ga; (2) sân ga dài ≥ 10 mét có mái che trên hàng cột; (3) ≥ 2 đường ray song song, mỗi đường hai thanh ray trên tà vẹt, dài ≥ 20 mét, chạy vào dải rừng ở hai đầu; (4) một đoàn tàu đỗ ở sân ga gồm đầu máy và ≥ 2 toa có cửa sổ; (5) ≥ 2 đèn tín hiệu; (6) chỗ chắn tàu nơi con đường cắt đường ray, có thanh chắn sọc đỏ trắng và biển báo | nhà ga, sân ga và mái che, đoàn tàu | — (đoàn tàu đứng yên; thanh chắn luôn mở) | bảng giờ tàu ở sân ga, ghế chờ, hàng rào thấp dọc đường ray |

- Tham chiếu (không thuộc module này): S26, công trình, nhân vật đi bộ, danh sách tương đương, màn hình lỗi 3D của S26, menu "Chỉ đường"
  (019); dòng "Số may mắn" (021); nhân vật chibi (011); tài khoản HV, khóa, xóa, A01, A05 (001); thành phố trực tuyến
  (020).

## 8. Edge Cases & Error Handling

**V26-69 – V26-90 (2026-12-03, V26-95) — công trình chủ đề trên S26:**

- **Không còn Phố giao tiếp (V26-69):** không có biển hiệu, cổng hay điểm đầu phố; dòng nhóm "Giao tiếp" của "Chỉ đường" chỉ mở / đóng các dòng con, không đưa nhân vật đi đâu (AC-2.7); "Đi tới" của một nhiệm vụ Phố giao tiếp đã lưu của 023 đưa nhân vật tới cửa "Khách sạn", tới nơi không mở gì (AC-2.9).
- **Chạm vật trên sân trước (V26-71):** bàn ngoài trời của Nhà hàng hay Trà sữa & cà phê, sạp chợ, xe buýt, taxi, lối xuống tàu điện ngầm, xe cứu thương, máy ATM, hòm thư, đài phun nước của Khách sạn → như chạm điểm không đi được: nhân vật đi tới điểm đi được gần nhất, không làm nổi bật, không mở S31 (AC-22.4); chạm thân tòa nhà hay một phần của chính nó (cửa xoay, cốc trà sữa, mái che sọc) → đi tới cửa rồi mở S31 (AC-2.3). Mục "Chạm một phần của công trình" bên dưới (V26-57) thôi áp dụng cho các vật trên sân trước.
- **Nhà hàng quay về phía đông (V26-87):** tới cửa Nhà hàng nhân vật quay mặt về phía tây (về phía cửa); quay lại từ S31 nhân vật đứng trước cửa, quay lưng về cửa — mặt về phía đông (AC-2.5, AC-2.10).
- **Công trình xa nhất:** quãng đi từ quảng trường tới cửa công trình chủ đề xa nhất trong thị trấn ≤ 12 giây (AC-2.8); "Sân bay" / "Ga tàu" 10 – 15 giây (AC-23.6).
- **Menu "Chỉ đường" (V26-90):** 8 dòng trên cùng; "Ga tàu" và "Sân bay" chỉ còn là dòng con 8 / 9 của nhóm "Giao tiếp" (AC-24.1); trên màn hình rất thấp các dòng của menu và của nhóm cuộn bên trong, không thanh cuộn, ≥ 5 dòng nhìn thấy (AC-24.4). Các mục "Nhiệm vụ hằng ngày (023)" và "Màn hình rất thấp" bên dưới (V26-57) được thay bằng mục này và mục đầu tiên.
- **Bản 2D:** không còn từ V26-96 — S26 không có thẻ 2D nào của công trình chủ đề (AC-22.6); trước đó 9 thẻ giữ hình 2D của V26-57.

**V26-62 – V26-64 (2026-11-30):**

- **Mọi chủ đề đã chuyển:** mọi đường dẫn, dấu trang tới S29 của bất kỳ chủ đề nào và tới S30 của bất kỳ tình huống nào mở S31
  của chủ đề đó (AC-14.2, AC-27.2) — không còn màn hình S29 / S30 nào hiển thị; đường dẫn S31 kèm chủ đề không tồn tại → A05
  (AC-1.5).
- **Tình huống 8.2 "Làm thủ tục bay":** đường dẫn S30 cũ của 8.2 mở S31 của chủ đề 8 "Ga tàu" (không phải "Sân bay") vì 8.2 vẫn
  là tình huống của chủ đề 8 (AC-27.6); đường dẫn S29 hay S31 của chủ đề 9 mở S31 "Sân bay".
- **"Sân bay" và "Ga tàu" là hai chủ đề:** học xong câu chuyện Sân bay → "Sân bay · Hôm nay 4/4", "Ga tàu" giữ nhãn của nó;
  "Quay lại" / "Về bản đồ" từ S31 của chủ đề 9 luôn về cửa "Sân bay", của chủ đề 8 luôn về cửa "Ga tàu", kể cả khi mở qua
  đường dẫn trực tiếp (AC-2.5).
- **Khách sạn — đổi khu vực:** rời S31 sau chặng 1 ("Quay lại", không hỏi) rồi mở lại trong ngày → "Tiếp tục từ chặng 2/5: Gặp
  nhân viên buồng phòng", vùng cảnh ở phòng 816 với vali trên giá (AC-14.4, AC-15.8); sau chặng 4 → tiếp tục ở sảnh với vali
  trong tay. (Bản 2D — hình 2D của khu vực của chặng — không còn từ V26-96.) Giảm chuyển động: đổi khu vực ngay, không có hiệu
  ứng tối dần (AC-21.4).
- **Khách sạn — nhân vật qua điện thoại:** không có hình người nào cạnh điện thoại; chạm điện thoại không bắt đầu chặng — chỉ
  nút "Nói chuyện với Lễ tân (qua điện thoại)" / "Nói chuyện với Phục vụ phòng (qua điện thoại)" hoặc dấu chỉ trên điện
  thoại (AC-15.9, AC-16.1); "Lịch sử hội thoại" và trình đọc màn hình đọc tên vai đầy đủ.
- **Đoạn nối chỉ đổi đồ vật (Sân bay; Ga tàu sau chặng 2):** nhân vật đứng lại ở quầy vừa nói chuyện; chặng sau bắt đầu bằng
  việc đi từ đó tới điểm gặp mới (AC-19.9); tiếp tục trên máy khác → nhân vật ở điểm gặp của chặng đã xong gần nhất (AC-14.4).
- **Tiến độ ghi theo danh sách chặng cũ:** trạng thái "Đã hoàn thành" và "Lần tốt nhất" của câu chuyện Khách sạn (3 chặng,
  trước V26-62) và Ga tàu & sân bay (8.1, 8.3, 8.2, trước V26-64) được giữ nguyên (không xóa, không chuyển đổi); một lần đi
  đang dở bắt đầu trước khi bản mới chạy chỉ sống tới 00:00 (AC-14.7) — giới hạn đã biết của một lần đổi, không phải tình
  huống kiểm thử (assumption V26-65, §12).
- **Nhiệm vụ 023 đã giao theo kho cũ:** "Học tình huống «…» ở Ga tàu & sân bay" nay hiện tên chủ đề "Ga tàu" và "Đi tới" về
  "Ga tàu"; nhiệm vụ một tình huống 8.2 vẫn tính khi HV học xong chặng 1 của câu chuyện Sân bay (023 AC-3.7).

- **(V26-61) Chủ đề vừa được chuyển trong ngày:** 08:00 HV học xong "Nhận phòng" trên S30 (nhãn "Hôm nay 1/3"); 10:00 bản
  phát hành chuyển Khách sạn → nhãn "Hôm nay 0/3" (số chặng của câu chuyện — AC-27.4), S29 / S30 của Khách sạn mở S31, lần
  đi mới từ chặng 1; "Lần tốt nhất" của 2.1 – 2.3 được giữ nhưng không hiện; nhiệm vụ 023 "Học tình huống «Nhận phòng» ở
  Khách sạn" đã giao trong ngày vẫn tính khi HV học xong chặng 1 của câu chuyện (023 §7).
- **(V26-61) Đang ở S29 / S30 đúng lúc chủ đề được chuyển:** lần học S30 đang dở có thể không được ghi nhận nếu bản mới đã
  chạy khi HV tới câu cuối (giới hạn đã biết — một lần chuyển cho mỗi chủ đề); tiến độ đã ghi không mất; lần mở kế tiếp
  của mọi lối vào → S31 (AC-27.2). Dấu trang cũ tới S29 / S30 của chủ đề đã chuyển → S31 (AC-14.2).
- **(V26-61) Đường dẫn S31 kèm chủ đề chưa chuyển** → S29 của chủ đề (AC-27.3); kèm chủ đề không tồn tại → A05 (AC-1.5).
- **(V26-60) S31 để mở qua 00:00:** HV đang ở chặng 2 lúc 23:58, xong chặng 2 lúc 00:01 → chặng không được ghi nhận, không
  tính "Hôm nay" hay nhiệm vụ, S31 hiện lần đi mới từ "Chặng 1/{n}" (AC-19.8); "Đã hoàn thành" / "Lần tốt nhất" giữ nguyên.
  Rời S31 lúc 23:50 sau chặng 2, mở lại 00:10 → lần đi mới từ chặng 1 (AC-14.7), không có "Tiếp tục từ chặng 3/{n}".
- **(V26-60) Học lại chặng đã học trong ngày:** xong chặng 1 – 2 ("Hôm nay 2/5"), "Bắt đầu lại từ đầu", học lại chặng 1 →
  vẫn "Hôm nay 2/5"; học tiếp tới chặng 5 → "Hôm nay 5/5" (AC-19.7). Học hết 5 chặng rồi "Học lại" và học lại cả 5 → vẫn
  "Hôm nay 5/5".
- **(V26-59) Trạng thái "Hôm nay" của tình huống:** hoàn thành lúc 23:59:59,9 → tính cho ngày cũ; lúc 00:00:00,0 → cho ngày
  mới (AC-10.6); S29 mở qua 00:00 → trạng thái ngày mới hiện ở lần mở / tải lại kế tiếp. Kết quả hoàn thành lưu thất bại
  rồi lưu được sau 00:00 → tính cho ngày lưu được (theo thời điểm hệ thống ghi nhận).
- **(V26-61 — thôi áp dụng từ V26-64) Chủ đề 8:** chạm "Ga tàu" hay "Sân bay" → cùng một nhà ga liên vận 3D và cùng lần đi;
  "Quay lại" về cửa nơi đã chạm (AC-2.5); hai nhãn luôn giống nhau. Từ V26-64: xem mục "'Sân bay' và 'Ga tàu' là hai chủ đề" ở
  đầu §8.
- **(V26-61) Nội dung không khớp khi nối các tình huống:** được sửa bằng chỉnh sửa tối thiểu của bảng "Chỉnh sửa khi nối tình
  huống" (§7) — ví dụ chặng 3 của Trà sữa & cà phê nói 五分糖 như chặng 1, chặng 3 của Bệnh viện & nhà thuốc nói đau đầu và
  hơi sốt như chặng 2; trên S30 (chủ đề chưa chuyển) các câu đó giữ nguyên văn; chỗ không khớp khác chỉ được sửa khi đã thêm
  vào bảng đó và được duyệt (AC-11.11, AC-11.12).
- **(Hình ảnh S31) Bảng dưới và khung gợi ý:** chọn sai → khung "Chưa đúng" nổi trên vùng cảnh ngay trên bảng dưới, bảng dưới
  và vùng cảnh không đổi kích thước (AC-18.1, AC-18.6); cửa sổ thấp (điện thoại cầm ngang 640 × 360) → bảng dưới không quá
  60 % chiều cao, phương án cuộn bên trong bảng.

- **Chọn sai cả hai câu sai của một lượt:** 2 lỗi, chỉ còn câu đúng chọn được; khung gợi ý là gợi ý của câu sai vừa chọn
  (AC-6.3, AC-6.4). Lần học có 5 lượt sai hết → 10 lỗi, vẫn hoàn thành, không "thua" (AC-5.5).
- **Chạm nhanh nhiều lần:** chạm câu đúng hai lần hay chạm câu sai ngay sau câu đúng → chỉ lần chạm câu đúng đầu tiên
  được tính, không thêm lỗi, không thêm bong bóng (AC-6.5). Chạm câu sai đã đánh dấu "Chưa đúng" → không có gì xảy ra,
  không thêm lỗi (AC-6.2).
- **Lần tốt nhất:** lần đầu 4 lỗi → "Lần tốt nhất: 4 lỗi"; lần sau 6 lỗi → vẫn 4; lần sau 0 lỗi → "Lần tốt nhất: 0 lỗi"
  (AC-10.1). Hai thiết bị cùng hoàn thành một tình huống gần như cùng lúc (2 lỗi và 1 lỗi) → "Lần tốt nhất: 1 lỗi"
  (NFR-3).
- **Rời giữa chừng (V26-58 — thôi áp dụng; từ V26-59 theo AC-10.2, AC-10.3: hộp "Rời tình huống?", "Rời đi" về S29, lần học dở không lưu):** "Quay lại" sau lượt 3 của một nhánh → hộp "Rời cuộc hội thoại?"; "Ở lại" → tiếp tục đúng
  chỗ cũ; "Rời đi" → S26 trước cửa công trình, nhánh đó không được ghi nhận, các nhánh đã xong trước đó trong lần ghé được
  giữ (AC-10.2, AC-10.3). "Quay lại" khi chưa chọn đúng lượt nào của nhánh đang diễn ra, ở phần mở đầu, lượt chọn việc,
  lượt hỏi thêm hay phần kết → về S26 ngay, không hỏi (AC-3.6). Thao tác quay lại của trình duyệt, tải lại, đóng ứng dụng →
  không hỏi, như "Rời đi". Mở lại → lần ghé mới từ câu đầu tiên của phần mở đầu (AC-25.5).
- **(V26-58 — thôi áp dụng) Câu cuối của nhánh đã hiển thị nhưng HV rời trước khi chào ra về:** nhánh đã được ghi nhận (AC-10.1); rời S30 lúc đó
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
- **"Tổng kết" (V26-59, thay V26-58):** "Học lại", "Tình huống tiếp theo" (chỉ sau tình huống 1, 2) và "Về chủ đề" (AC-9.5).
- **Đường dẫn trực tiếp:** chưa đăng nhập → A01 → màn hình đã yêu cầu (AC-1.3); GV → A05 (AC-1.4); chủ đề / tình huống
  không tồn tại → A05 (AC-1.5). V26-58: S29 của chủ đề 2 – 8 hay S30 của một tình huống (dấu trang cũ) → S30 của chủ đề,
  lần ghé mới từ phần mở đầu, không vào thẳng nhánh (AC-3.1, AC-3.4); "Quay lại" → S26 trước cửa công trình đầu tiên của
  chủ đề ("Sân bay" với chủ đề 8 — AC-2.5).
- **HV mới kích hoạt:** mọi tình huống "Hôm nay: Chưa học", không có "Lần tốt nhất", mọi nhãn "Hôm nay 0/3" / "Hôm nay
  0/5", "Hôm nay đã hoàn thành 0/3 tình huống"; S31 của mọi chủ đề đã chuyển mở lần đi mới ở điểm xuất phát.
- **HV bị khóa giữa lần học:** yêu cầu kế tiếp bị từ chối theo 001 (về A01), lần học không được ghi nhận; tiến độ cũ giữ
  nguyên (AC-12.3). **HV bị xóa:** tiến độ không truy cập được ngay, xóa trong 24 giờ (AC-12.4).
- **Nội dung đổi ở bản phát hành sau** (sửa câu của một tình huống): trạng thái "Đã hoàn thành" và "Lần tốt nhất" giữ
  nguyên theo tình huống (giả định §12); lần học đang mở trên một thiết bị dùng bản đã tải cho tới khi học xong.
- **Thiết bị không hiển thị được 3D (V26-96):** không có bản 2D nào — S26 theo 019 (màn hình lỗi 3D, không thẻ 2D của công
  trình chủ đề — AC-22.6); S31 mở bằng đường dẫn hay danh sách tương đương giữ thanh trên và hiển thị khung chờ, "Không tải
  được hình 3D", lời hướng dẫn và "Về trang chủ" (AC-21.6); "Quay lại" vẫn về S26 (AC-14.5). Trước V26-96: bản 2D của S26 có
  9 thẻ công trình chủ đề và S31 mở ở bản 2D (AC-21.1).
- **Mạng yếu khi mở S31 (V26-96, V26-99):** phần 3D không tải được → khung chờ vẫn hiện, tự thử lại sau 0,5 giây và 1,5 giây, rồi tải lại trang một lần; chỉ khi vẫn không được → màn hình của AC-21.6 (lý do `chunk`) (AC-21.9; trước V26-99: màn hình lỗi ngay, không thử lại); phần nội dung /
  tiến độ không tải được → "Không tải được nội dung. Vui lòng thử lại." + "Thử lại" (AC-1.6).
- **Giảm chuyển động:** nhân vật trên S26 tới cửa ngay (019 AC-11.5); S30 không hoạt ảnh, kể cả lúc đổi nhân vật kia (AC-13.6); S31 không chuyển động liên tục, nhân vật tới nơi ngay (AC-21.4).
- **Mở S31 trên máy chậm (V26-99):** khung chờ hiện tới khi phòng 3D vẽ xong; bảng dưới, dấu chỉ và bong bóng chỉ hiện sau đó, không chạm được trước (AC-14.8). Khi đang học, máy chậm chỉ hạ chất lượng hình — nhân vật vẫn đi bộ, chuyển động chờ vẫn chạy (AC-21.7).
- **Cửa sổ 768 – 1023 px (máy tính bảng):** bố cục như điện thoại — cảnh 2D phía trên, phương án ở cạnh dưới (AC-4.4; S30 không còn từ V26-96 — S31 theo AC-15.5, AC-18.1). Điện thoại cầm ngang: cảnh 2D vẫn 25 – 40 % chiều cao, phần hội thoại cuộn được.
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
- **Giảm chuyển động:** cửa xoay, đèn lồng, cờ, mái che sọc, cốc trà sữa đứng yên (3 máy bay luôn đứng yên); thiết bị chậm: vẫn chuyển động, chỉ chất lượng hình hạ (V26-99 — trước đó cũng đứng yên khi khung hình thấp);
  nhân vật tới cửa ngay (AC-22.5, 019 AC-11.5).
- **Bản 2D:** không còn từ V26-96 (AC-22.6) — "Sân bay" và "Ga tàu" vẫn có mục trong danh sách tương đương, mở ngay S31 của chủ đề 9 / chủ đề 8 (AC-2.4).
- **Thành phố trực tuyến (020):** HV khác cũng đi ra ngoại ô và thấy nhau ở đó như ở thị trấn; mỗi người chỉ thấy nhãn
  tiến độ của chính mình (AC-12.1).
- **Nhiệm vụ hằng ngày (023):** "Đi tới" của nhiệm vụ Phố giao tiếp vẫn đưa nhân vật tới điểm đầu phố (AC-2.7), không ra
  ngoại ô; tình huống của chủ đề 8 vẫn tính cho nhiệm vụ "Học … tình huống ở Phố giao tiếp" như mọi chủ đề 2 – 8 — từ
  V26-58 mỗi nhánh xong là một tình huống (§10).
- **Màn hình rất thấp (điện thoại cầm ngang):** menu "Chỉ đường" 9 dòng cuộn được bên trong, không thanh cuộn, ≥ 5 dòng
  nhìn thấy (AC-24.4).

**Câu chuyện Nhà hàng (S31, V26-55) — từ V26-60 / V26-61 áp dụng cho câu chuyện 3D của mọi chủ đề đã chuyển; nhãn bản đồ là "Hôm nay {k}/{n}" (không còn "Chưa học" / "Đang học {k}/5" / "Đã hoàn thành"), lần đi dở chỉ được tiếp tục trong cùng ngày (AC-14.7):**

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
- **3D lỗi giữa chừng (V26-96, V26-99):** hình 3D mất → chờ tối đa 3 giây, thanh trên và bảng dưới vẫn dùng được; hình trở lại → vẽ lại, câu chuyện tiếp tục nguyên trạng (AC-21.8); không trở lại hay cảnh gặp lỗi → màn hình "Không tải được hình 3D" (AC-21.6); các chặng đã xong
  được giữ, chặng đang dở không được ghi nhận và học lại từ câu đầu ở lần mở sau trong ngày (AC-19.3, AC-14.4); không chuyển
  sang bản 2D (AC-21.1). Khung hình thấp → giữ 3D và mọi chuyển động, chỉ hạ chất lượng hình, không báo lỗi (AC-21.7; trước V26-99: dừng chuyển động liên tục — AC-21.5).
- **Rời trang đúng lúc đang lưu chặng:** chặng vẫn được ghi nhận; nếu thiết bị chưa nhận xác nhận, lần mở S31 kế tiếp trong
  ngày trên cùng thiết bị gửi lại trước khi hiển thị tiến độ, không tính hai lần (AC-19.10). Thiết bị khác chỉ thấy chặng đó
  sau khi nó đã tới hệ thống (AC-19.4). Qua 00:00 chặng chưa gửi được bị bỏ (AC-19.8).
- **"Bắt đầu lại" rồi rời ngay:** chặng 1 hiện ngay; lần đi cũ vẫn bị bỏ dù HV rời S31 trước khi hệ thống xác nhận (AC-18.5).
- **Chạm bạn đi cùng hay người không nói lúc nhân vật đang đi trên sàn:** nhân vật dừng tại chỗ, dòng "Bây giờ hãy nói
  chuyện với {vai}." (AC-16.5).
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
- **(V26-55 — từ V26-61 xem REQ-27) 7 chủ đề còn lại:** S29 / S30 không đổi trong thí điểm; nhãn "{x}/3" của chúng không đổi. (V26-58: 7 chủ đề này nay là
  cuộc hội thoại rẽ nhánh trên S30, S29 thôi hiển thị; câu chuyện Nhà hàng không đổi.)

**Cuộc hội thoại của chủ đề (S30, V26-58) — thôi áp dụng từ V26-59, chỉ giữ để tham khảo, không dùng để kiểm thử:**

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
- Cảnh 3D cho S30 (chủ đề chưa chuyển vẫn học bằng cảnh 2D cho tới khi được chuyển — V26-61; từ V26-96 không còn S30); bản 2D thay thế cho S31 hay cho các công trình chủ đề trên S26, nút thử lại tải hình 3D (V26-96); hoạt ảnh nhân vật nói /
  khẩu hình; nhân vật kia tùy chỉnh được; kéo, xoay hay phóng to góc nhìn S31 bằng tay; tương tác với đồ vật trong nơi chốn
  3D (cầm đũa, gọi món trên thực đơn, lấy hàng trên kệ); nhiều HV cùng ở trong một nơi chốn 3D (thành phố trực tuyến 020
  không vào S31).
- Thêm chủ đề, tình huống hay chặng ngoài 8 chủ đề (7 × 3 tình huống + câu chuyện Nhà hàng 5 chặng) trong phiên bản này —
  từ V26-62 – V26-64: ngoài 9 chủ đề và các chặng của §7 (Nhà hàng 5, Khách sạn 5, chủ đề 3 – 7 mỗi chủ đề 3, Ga tàu 3, Sân bay
  4).
- (V26-62 – V26-64) Vào bên trong máy bay hay toa tàu, cửa ra máy bay, sảnh đến, khu hành lý đến, mua vé máy bay, hải quan
  hay kiểm tra an ninh như một chặng; nhân vật qua điện thoại được vẽ hay gọi video; đi bộ tự do giữa sảnh và phòng 816 (chỉ
  bằng đoạn nối); thêm khu vực thứ ba cho Khách sạn (nhà hàng, bể bơi); tiến độ tình huống 8.2 được tính vào câu chuyện Sân
  bay; chuyển tiến độ câu chuyện đã ghi theo danh sách chặng cũ sang danh sách chặng mới.
- (V26-57 — phần "tách thành hai chủ đề, chặng riêng, tiến độ riêng, nơi chốn 3D riêng" thôi là ngoài phạm vi từ V26-64)
  Tách "Ga tàu & sân bay" thành hai chủ đề, thêm tình huống riêng cho sân bay hay ga tàu, tiến độ riêng theo nơi;
  vào bên trong nhà ga hành khách hay nhà ga tàu dạng 3D riêng cho từng nơi (V26-61: chủ đề 8 có một nhà ga liên vận 3D chung trên S31); máy bay
  cất / hạ cánh, đoàn tàu chạy qua, âm thanh của sân bay / ga tàu; lên máy bay hay lên tàu để đi tới nơi khác; phương tiện
  HV lái được; ngày / đêm, thời tiết; nội thất của 7 tòa nhà ở Phố giao tiếp nhìn thấy qua cửa sổ ngoài mức "thấy được bàn"
  của Nhà hàng; thêm nhà trang trí ở ngoại ô; GV đổi diện mạo hay vị trí công trình.
- (V26-58 — thôi áp dụng cùng V26-58 từ V26-59) Việc mới ngoài 3 tình huống đã có của mỗi chủ đề (ví dụ "gửi tiền" ở ngân hàng — ví dụ của chủ dự án được hiểu
  là một việc ở quầy ngân hàng; nhánh của nó là "Đổi tiền" đã có), hơn 3 nhánh mỗi chủ đề, nhánh con bên trong một nhánh;
  lưu lần ghé dở để học tiếp, xem lại "Tổng kết" của lần ghé trước; chọn việc ngay trên bản đồ hay trong danh sách / thẻ 2D;
  rẽ nhánh cho câu chuyện Nhà hàng (S31 giữ 5 chặng); cảnh 3D cho 7 cuộc hội thoại; chuyển hai nơi "Sân bay" / "Ga tàu" sang
  phần mở đầu khác nhau; máy bay lăn bánh, cất / hạ cánh.
- (V26-61) Viết thêm chặng hay lời thoại mới ngoài câu nối và bối cảnh chặng (mỗi chủ đề 2 – 8 đúng 3 chặng từ 3 tình huống
  đã có); rẽ nhánh trong câu chuyện; đổi thứ tự chặng ngoài thứ tự của §7; sửa câu tiếng Trung ngoài bảng "Chỉnh sửa khi nối tình
  huống"; hai nơi chốn 3D hay tiến độ riêng theo nơi cho "Sân bay" /
  "Ga tàu"; chuyển một chủ đề cho chỉ một phần HV, để HV tự chọn giữa S29 / S30 và S31, hay chuyển ngược một chủ đề đã
  chuyển; giữ cả hai cách học cho một chủ đề; nhiệm vụ hay xu do 022 trả (xu từ nhiệm vụ thuộc 023).
- Sửa spec 014, 016, 017, 019, 020, 021 (tác động ghi ở §10, làm ở lần đổi spec của từng module); 023 được sửa cùng lần đổi
  spec V26-61.

## 10. Assumptions & Dependencies

**Cập nhật 2026-11-30 (V26-62 – V26-64).** Quyết định thêm: **V26-62** (2026-11-29, Khách sạn 5 chặng, chủ dự án cho xây
ngay, không đổi spec), **V26-63** và **V26-64** (2026-11-30, mọi chủ đề 3D; Sân bay thành chủ đề 9 — áp dụng không hỏi, như
V26-63 cho phép), đưa vào spec ở lần đổi này theo yêu cầu của chủ dự án; giả định của lần đổi ghi ở §12 Session 2026-11-30
(V26-65). Phụ thuộc và lưu ý:

- **Đọc soát nội dung** — 6 chặng mới (§7 "Kịch bản các chặng mới"), các bối cảnh chặng viết lại và câu được chỉnh sửa khi nối
  (§7) phải được giáo viên tiếng Trung đọc soát và chủ dự án duyệt trước khi phát hành tới HV thật (AC-11.12, NFR-4); sau đọc
  soát, bảng "Kịch bản các chặng mới" được cập nhật bằng câu chữ cuối cùng (một lần đổi spec nhỏ).
- **023** — nhiệm vụ "Vừa" Phố giao tiếp chọn đều trong 8 chủ đề 2 – 9, luôn là "Hoàn thành chủ đề {X}" với mục tiêu bằng số
  chặng (Khách sạn 5, Sân bay 4, khác 3); nhiệm vụ "Khó" một tình huống (#11) không còn được giao. Spec 023 được sửa cùng lần
  đổi này.
- **019** — công trình #15 "Sân bay" mở chủ đề 9, #16 "Ga tàu" mở chủ đề 8, mỗi nơi một nhãn ("Hôm nay {k}/4" / "Hôm nay
  {k}/3") và một mô tả mới (§7 "Câu chữ giao diện"); dòng "Chỉ đường" "Sân bay", "Ga tàu" không đổi; sửa câu chữ ở lần đổi spec
  019 kế tiếp.
- **017** — danh sách màn hình toàn cửa sổ (017 AC-17.5) gồm S31 của 9 chủ đề; sửa ở lần đổi spec 017 kế tiếp.
- **product.md** — hàng 022 / 023 của bảng phạm vi, mục "Daily conversation by topic", "Daily missions" và bảng thuật ngữ được
  cập nhật cùng lần này.
- Không đổi: riêng tư (REQ-12), không xu (AC-12.5), quy tắc lượt / gợi ý / lỗi / nghe / pinyin (REQ-5 – REQ-8), lần đi một
  ngày và số chặng hôm nay (REQ-19), diện mạo công trình, ngoại ô và "Chỉ đường" (REQ-22 – REQ-24), ngân sách hiệu năng của
  S31 (NFR-11, NFR-12).

**Cập nhật 2026-11-29 (V26-59 – V26-61).** Quyết định thêm: **V26-59** và **V26-60** (2026-11-27, chủ dự án quyết định và
cho xây ngay, không đổi spec — được đưa vào spec ở lần đổi này), các quyết định hình ảnh S31 của chủ dự án 2026-11-27 –
11-29 (đã xây), **V26-61** (2026-11-29: câu chuyện 3D cho mọi chủ đề, chuyển từng chủ đề, Khách sạn trước — §12 Session
2026-11-29). Phụ thuộc và lưu ý cho kế hoạch:

- **023** — nhiệm vụ "Hoàn thành chủ đề Nhà hàng" (V26-60) và "Hoàn thành chủ đề {X}" cho chủ đề 2 – 8 đã chuyển (V26-61)
  đếm số chặng hôm nay của 022 (AC-19.7); nhiệm vụ một tình huống (V26-59) chỉ còn cho chủ đề chưa chuyển. Spec 023 được sửa
  cùng lần đổi này.
- **019** — nhãn công trình chủ đề "Hôm nay {x}/3" / "Hôm nay {k}/{n}", công trình mở S29 hoặc S31 theo REQ-27, quay lại từ
  S29 / S31; sửa câu chữ ở lần đổi spec 019 kế tiếp. Không đổi bản đồ, công trình hay "Chỉ đường".
- **017** — danh sách màn hình toàn cửa sổ (017 AC-17.5) gồm S29, S30, S31 của mọi chủ đề; sửa ở lần đổi spec 017 kế tiếp.
- **Khung câu chuyện dùng chung** (lựa chọn 1 của chủ dự án): kế hoạch tách phần chung của S31 (trình chạy chặng, đi bộ,
  bong bóng, bảng dưới, lịch sử, lưu theo chặng, đếm theo ngày) khỏi dữ liệu của từng chủ đề (nơi chốn, nhân vật, điểm gặp,
  chặng, đoạn nối), để chuyển một chủ đề chỉ là thêm dữ liệu và nội dung; kế hoạch nêu cách bật trạng thái "Đã chuyển" của
  một chủ đề trong bản phát hành (AC-27.1) và chứng minh không có trạng thái nửa vời.
- **Đường dẫn của S31:** một mã màn hình S31 cho mọi chủ đề; đường dẫn mang mã chủ đề; đường dẫn cũ của S31 Nhà hàng tiếp
  tục mở S31 của Nhà hàng; đường dẫn cũ của S29 / S30 chuyển theo AC-14.2 / AC-27.3 (đường dẫn cụ thể thuộc kế hoạch).
- **Tiến độ:** tiến độ câu chuyện mỗi chủ đề lưu theo chặng ở phía hệ thống như Nhà hàng (V26-55, V26-60); tiến độ tình
  huống của chủ đề vừa chuyển giữ nguyên, không chuyển đổi (AC-27.4).
- **Kiểm thử:** QA cần công cụ dev / test (không có ở production) để dời đồng hồ qua 00:00 (AC-10.6, AC-14.7, AC-19.7,
  AC-19.8) và để chạy với một tập chủ đề "Đã chuyển" khác nhau (ví dụ chỉ Nhà hàng; Nhà hàng + Khách sạn) cho REQ-27.
- **Prototype** `specs/screen-flow-design.html` chưa có S26 – S31 (spec này là chuẩn).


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
  hình 2D tĩnh mà 019 AC-11.4 đã dùng; S31 vẽ nhân vật đã lưu của HV ở dạng 3D như trên S26 (019 AC-12.1) (V26-96: không còn
  dạng 2D tĩnh trong bản 2D, AC-21.1). Các nhân vật của nhà hàng là nhân vật chibi cố định do 022 định nghĩa (§7); nếu cần thêm hình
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
  không dùng hình có bản quyền của bên thứ ba khi chưa có giấy phép (kế hoạch nêu nguồn). Từ V26-96 không còn bản 2D, S29
  hay S30 nên các hình này không còn được dùng.
- **Màn hình lỗi 3D dùng chung (V26-96):** S31 dùng cùng màn hình "Không tải được hình 3D" như các màn hình Giải trí khác
  (017 – 024); "Về trang chủ" mở S01.
- **Hiệu năng khu Giải trí (V26-99):** kế hoạch `docs/perf/2026-12-04-giai-tri-performance-plan.md` (ngân sách §1), ADR-0014 (bản đồ S26 được giữ sống trong cả lượt ghé, S31 mở bên trên); bộ chất lượng hình thích ứng, phần chờ ngữ cảnh 3D (3 giây) và phần thử lại phần 3D (0,5 giây / 1,5 giây, tải lại trang một lần mỗi phiên thẻ) dùng chung cho mọi màn hình Giải trí; màn hình lỗi 3D ghi sự kiện qua `POST /api/client-events` (không PII); đo bằng `node .sdd/scripts/sdd.mjs run perf` (hồ sơ giả lập điện thoại tầm trung / yếu — chưa có thiết bị thật).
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

**V26-99 (2026-12-05):** không có câu hỏi chặn — quyết định V26-99 đã được xây; các khuyến nghị của kế hoạch hiệu năng được áp dụng làm giả định (§12 Session 2026-12-05). Chủ dự án nên xem khi duyệt lại: (1) S31 chưa đạt ngân sách sẵn sàng ≤ 2 giây (tầm trung) / ≤ 3,5 giây (yếu) — đo 4,4 / 9,5 giây — và vài tác vụ dài 0,2 – 0,5 giây: giữ ngân sách làm mục tiêu hay chấp nhận tạm; (2) chưa đo trên điện thoại thật (chỉ giả lập CPU / mạng, GPU máy tính); (3) trong 3 giây chờ hình 3D trở lại, S31 không hiển thị dòng "Đang tải lại hình…" như S26 — vùng cảnh có thể trống.

**V26-96 / V26-97 (2026-12-04):** không còn câu hỏi mở — V26-96 và Q4 / Q5 của V26-97 là quyết định của chủ dự án đã được xây; các sửa lỗi QA đổi hành vi được ghi theo mã nguồn. Các điểm chi tiết là giả định ở §12 Session 2026-12-04 (V26-96, V26-97); chủ dự án nên xem trước khi duyệt lại, nhất là: (1) màn hình lỗi 3D không có nút thử lại và không có cách học nào khác cho máy không hiển thị được 3D (AC-21.6); (2) AC-27.3 không còn áp dụng — một chủ đề thêm sau này phải phát hành ở trạng thái đã chuyển (S29 / S30 đã bị gỡ); (3) chặng chưa xác nhận chỉ được gửi lại từ đúng thiết bị đã học nó (AC-19.10).

**V26-95 (2026-12-03):** không còn câu hỏi mở — các quyết định V26-69 – V26-90 đã được xây và chủ dự án yêu cầu đưa vào spec; mã nguồn là chuẩn. Các điểm chi tiết là giả định ở §12 Session 2026-12-03 (V26-95); chủ dự án nên xem trước khi duyệt lại, nhất là: (1) **vật trên sân trước không còn chọn được** — chạm bàn ngoài trời, sạp chợ, taxi, xe cứu thương, ATM… chỉ đưa nhân vật tới điểm đi được gần nhất, không mở chủ đề (AC-22.4; trước V26-71 chúng mở công trình); (2) hình thẻ 2D giữ bản V26-57 (AC-22.6); (3) điểm đến "Phố giao tiếp" cũ đưa tới cửa "Khách sạn" (AC-2.9); (4) 9 dòng con của nhóm "Giao tiếp" không cần cuộn ở mọi cửa sổ cao ≥ 640 px (AC-2.6, NFR-9).

**V26-62 – V26-64 (2026-11-30):** không còn câu hỏi mở — chủ dự án cho quyết định không cần hỏi (V26-63). Các điểm chi tiết
là giả định ở §12 Session 2026-11-30 (V26-65); chủ dự án nên xem trước khi duyệt lại, nhất là: (1) đọc soát của giáo viên là
điều kiện phát hành, không còn là điều kiện chuyển chủ đề; (2) cả 4 chặng Sân bay ở HSK 3; (3) đường dẫn S30 cũ của 8.2 mở
"Ga tàu"; (4) tiến độ câu chuyện ghi theo danh sách chặng cũ được giữ, không chuyển đổi.

**V26-61 (2026-11-29):** không còn câu hỏi mở. Bốn câu hỏi của lần đổi này (thứ tự chặng chủ đề 8, chỗ không khớp khi nối
tình huống, phần thưởng "Hoàn thành chủ đề {X}", một hay hai nơi chốn cho chủ đề 8) đã được chủ dự án trả lời ngày
2026-11-29 — xem §12 Session 2026-11-29.

(Lịch sử — thôi áp dụng từ V26-59.) Lần duyệt 2026-11-26: chủ dự án đã đồng ý hướng của V26-58 («ok làm theo ý bạn»); các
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
  bàn phím, trình đọc màn hình, giảm chuyển động như 017 / 019. (V26-96: bản 2D bỏ, thay bằng màn hình lỗi 3D — AC-21.6;
  V26-97: 800 KB không tính phông chữ Hán dùng chung — NFR-11.)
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

### Session 2026-11-29 (V26-61)

Bối cảnh: sau V26-58 (2026-11-26), chủ dự án (canh) ra ba quyết định và cho xây ngay **không đổi spec** —
`docs/steering/decisions.md` V26-59, V26-60 và các yêu cầu hình ảnh S31 ngày 2026-11-27 – 11-29 (ghi trong commit và
`progress.md`). Ngày 2026-11-29 chủ dự án quyết định V26-61, nguyên văn: «chủ đề nhà hàng đang ok, giờ làm các chủ đề
còn lại hoàn chỉnh như nhà hàng», và chọn: (1) một khung câu chuyện 3D dùng chung, chuyển từng chủ đề, **Khách sạn trước**
để chủ dự án duyệt, rồi 6 chủ đề còn lại; (2) câu chuyện của mỗi chủ đề 2 – 8 = **3 tình huống đã có nối thành 3 chặng
liên tục** (chỉ thêm câu chuyển / đoạn nối ngắn, không thêm lời thoại mới), Nhà hàng giữ 5 chặng; (3) nhiệm vụ hằng ngày
như Nhà hàng: **"Hoàn thành chủ đề {X}"** (học hết các chặng của chủ đề trong ngày), công trình hiện **"Hôm nay {k}/{n}"**
về 0 khi sang ngày mới, bỏ nhiệm vụ một tình huống; (4) cập nhật spec (lần đổi này). Phiên này đưa V26-59, V26-60, các
quyết định hình ảnh và V26-61 vào spec.

Quyết định của chủ dự án đã được xây (đưa vào spec — không hỏi lại):

- Q: Chủ đề 2 – 8 học thế nào sau V26-58? → A: V26-58 bị rút lại; mỗi lần học là một tình huống; trước khi học có màn hình chủ đề S29 — nhân vật chibi bên trái, danh sách tình huống bên phải, trạng thái các tình huống đã hoàn thành **trong ngày**, qua ngày hôm sau về 0 (REQ-3, REQ-4, REQ-9, REQ-10, AC-10.6; REQ-25, REQ-26 thôi áp dụng) (source: stakeholder — V26-59, 2026-11-27)
- Q: Nhà hàng sau V26-59? → A: Trở lại câu chuyện 5 chặng liên tục trên S31 (V26-55); nhãn công trình là số chặng học trong ngày, về 0 khi sang ngày mới — "Hôm nay {k}/5" (AC-14.1, AC-19.7) (source: stakeholder — V26-60, 2026-11-27)
- Q: S31 trông thế nào? → A: Vùng cảnh lấp đầy cửa sổ và thấy cả phòng; phòng ăn 18 × 10 mét; quanh phòng là vỉa hè trang trí — bên trái cây, ghế, biển hiệu, đèn đường; bên phải trạm xe buýt chỉ còn một người đứng cạnh mái chờ; bảng dưới cao cố định (212 px máy tính, 292 px hẹp hơn, ≤ 60 % chiều cao), khung gợi ý đúng / sai nổi trên vùng cảnh ngay trên bảng; số điểm ảnh được vẽ có giới hạn để mượt (AC-15.1, AC-15.2, AC-15.5, AC-15.7, AC-18.1, AC-18.6, NFR-12, NFR-13) (source: stakeholder — yêu cầu hình ảnh 2026-11-27 – 11-29)
- Q: Các chủ đề còn lại? → A: Hoàn chỉnh như Nhà hàng: khung câu chuyện 3D dùng chung, chuyển từng chủ đề, Khách sạn trước để duyệt (REQ-14 – REQ-21 tổng quát hóa, REQ-27) (source: stakeholder — V26-61 lựa chọn 1)
- Q: Câu chuyện của chủ đề 2 – 8 gồm gì? → A: 3 tình huống đã có thành 3 chặng liên tục, chỉ thêm câu nối / đoạn nối ngắn; Nhà hàng giữ 5 chặng (AC-11.11, AC-11.12, AC-19.1) (source: stakeholder — V26-61 lựa chọn 2)
- Q: Nhiệm vụ và nhãn bản đồ? → A: "Hoàn thành chủ đề {X}" = học hết các chặng của chủ đề trong ngày; công trình hiện "Hôm nay {k}/{n}", về 0 khi sang ngày mới; bỏ nhiệm vụ một tình huống (AC-14.1, AC-19.7; 023) (source: stakeholder — V26-61 lựa chọn 3)

Giả định của product-analyst (headless — chủ dự án có thể sửa khi duyệt lại):

- Q: Mã màn hình? → A: Không có mã mới: S31 thành màn hình câu chuyện 3D của mọi chủ đề đã chuyển (mở kèm chủ đề); S29 / S30 chỉ cho chủ đề chưa chuyển; S29 của chủ đề đã chuyển và S30 của tình huống thuộc chủ đề đó chuyển sang S31 của chủ đề, không vào thẳng chặng (AC-1.1, AC-14.2, AC-27.2, AC-27.3) (source: assumption — product-analyst, V26-61 — mã màn hình là toàn cục; một màn hình có tham số giữ đúng "khung dùng chung")
- Q: Quy tắc chuyển từng chủ đề? → A: Mỗi chủ đề ở đúng một trạng thái — đã chuyển (S31) hoặc chưa (S29 + S30 của V26-59) — giống nhau cho mọi HV và workspace; Nhà hàng đã chuyển; Khách sạn đợt 1; 6 chủ đề còn lại chỉ sau khi chủ dự án duyệt Khách sạn, mỗi chủ đề khi nội dung của nó được duyệt; trạng thái hiện hành ghi trong decisions.md / progress.md, không cần đổi spec mỗi lần chuyển; không chuyển ngược, không chia nhóm HV (REQ-27, bảng "Lộ trình…") (source: assumption — product-analyst, V26-61 — quy tắc kiểm thử được; tránh hai cách học cùng lúc cho một chủ đề)
- Q: Tiến độ tình huống đã có của chủ đề vừa chuyển? → A: Giữ nguyên, không xóa, không chuyển đổi, không hiện trên S31; không tính vào "Đã hoàn thành", "Lần tốt nhất" hay "Hôm nay {k}/3" của câu chuyện — câu chuyện bắt đầu chưa hoàn thành (AC-27.4) (source: assumption — product-analyst, V26-61 — "Lần tốt nhất" của câu chuyện là tổng lỗi của một lần đi liên tục, cộng 3 lần học rời không phải là một lần đi; giữ dữ liệu để không mất gì nếu sau này cần)
- Q: Chủ đề 8 dùng một hay hai nơi chốn? → A: Một **nhà ga liên vận** chung (sân bay có ga tàu nối liền): quầy bán vé tàu, quầy làm thủ tục bay, cửa ra sân ga trong cùng một sảnh; "Sân bay" và "Ga tàu" mở cùng câu chuyện và cùng lần đi; "Quay lại" về cửa nơi đã chạm (bảng "Nơi chốn 3D…", AC-2.5) (source: assumption — product-analyst, V26-61; chủ dự án xác nhận 2026-11-29, dưới)
- Q: Thứ tự chặng và câu chữ? → A: Chặng k = tình huống k theo thứ tự hiện có (chủ đề 8: 8.1, 8.3, 8.2 — chủ dự án, dưới), mọi câu, phương án, gợi ý, lời nhắc, từ mới nguyên văn trừ các chỉnh sửa tối thiểu đã liệt kê (chủ dự án, dưới); bối cảnh tiếng Việt của chặng được viết lại cho hợp nơi chốn và thời điểm (2.2 và 6.1 nói trực tiếp ở quầy thay vì gọi điện), câu chuyện được nhảy thời gian giữa hai chặng; đoạn nối đề xuất không có câu nối (0 câu) (AC-11.11, bảng "Câu chuyện của chủ đề 2 – 8") (source: assumption — product-analyst, V26-61 — đúng "chỉ thêm câu chuyển ngắn" của chủ dự án)
- Q: Câu nối mới phải theo luật gì? → A: Chỉ từ HSK 1 – n của chặng ngay sau, hoặc từ đã có trong "Từ mới" của chặng đó, không thêm từ mới; giáo viên đọc soát + chủ dự án duyệt trước khi chủ đề được chuyển (AC-11.4, AC-11.12, NFR-4) (source: assumption — product-analyst, V26-61 — cùng luật của đoạn nối Nhà hàng)
- Q: Nơi chốn và nhân vật của từng chủ đề? → A: Bảng "Nơi chốn 3D của chủ đề" (đặc điểm tối thiểu, kích thước, điểm xuất phát, điểm gặp, khung cảnh) và "Nhân vật của câu chuyện" (tên lơ lửng = nhãn nhân vật của tình huống, hình dáng, chỗ, chặng); chỉ Nhà hàng có bạn đi cùng; ≥ 2 người không nói mỗi nơi (AC-15.2 – AC-15.4, AC-15.7) (source: assumption — product-analyst, V26-61 — nơi chốn theo hình minh họa và tòa nhà V26-57 của từng chủ đề; vai lấy từ 21 tình huống)
- Q: Lần đi qua 00:00 và số chặng hôm nay? → A: Như Nhà hàng V26-60 cho mọi câu chuyện: lần đi gắn với ngày bắt đầu; lần đi dở của ngày trước không tiếp tục (AC-14.7); chặng của nó tới sau 00:00 bị từ chối và S31 về chặng 1 (AC-19.8); "Hôm nay {k}/{n}" đếm chặng khác nhau trong ngày ở mọi lần đi (AC-19.7) (source: assumption — product-analyst, V26-60 / V26-61 — đã xây cho Nhà hàng; để nhãn và nhiệm vụ "Hoàn thành chủ đề" luôn khớp nhau)
- Q: Câu chữ của S31 cho chủ đề khác Nhà hàng? → A: Đổi "Nhà hàng" thành tên chủ đề và "5" thành số chặng: "{tên chủ đề} · {chữ Hán} {pinyin}", "Chặng {s}/{n}", "Đã xong chặng {s}/{n}: …", "Bạn đã hoàn thành câu chuyện {tên chủ đề}!", "Thiết bị của bạn không hiển thị được {nơi chốn} 3D. …", "{tên chủ đề}. Bạn đang ở {điểm}. …", "Trong {khu vực}" (§7 "Câu chữ giao diện") (source: assumption — product-analyst, V26-61 — giữ nguyên câu chữ đã xây và đã kiểm thử của Nhà hàng)
- Q: Hiệu năng của các nơi chốn mới? → A: Như S31 Nhà hàng: ≤ 800 KB cho lần mở S31 đầu tiên, ≤ 300 KB cho mỗi chủ đề mở sau, 0 tệp mô hình ngoài, ≥ 30 khung hình/giây trung vị, ≤ 2,4 triệu điểm ảnh vẽ mỗi khung hình; nhận ra nơi chốn ≥ 8/10 HV (NFR-11, NFR-12, NFR-19) (source: assumption — product-analyst, V26-61 — cùng ngưỡng đã đạt với Nhà hàng)
- Q: Cái gì không đổi? → A: Riêng tư và cô lập (REQ-12), 022 không trả xu (AC-12.5), nội dung cố định giống nhau cho mọi workspace, GV không thấy gì (AC-1.4, AC-11.7), diện mạo công trình, ngoại ô và "Chỉ đường" của V26-57 / V26-58 (REQ-22 – REQ-24), quy tắc lượt / gợi ý / lỗi / nghe / pinyin (REQ-5 – REQ-8) (source: assumption — product-analyst, V26-61)
- Q: Tác động lên module khác? → A: 023 — kho nhiệm vụ đổi cùng lần này (spec 023 Session 2026-11-29); 019 — nhãn "Hôm nay", công trình mở S29 / S31; 017 — AC-17.5 gồm S29, S30, S31 của mọi chủ đề; 001, 008, 009, 011, 014, 016, 018, 020, 021 — không đổi (§10) (source: assumption — product-analyst, V26-61)

Trả lời của chủ dự án cho các câu hỏi mở của lần đổi này (canh, 2026-11-29, qua orchestrator — không hỏi lại):

- Q: Chủ đề 8 — một nơi chốn chung hay hai nơi riêng? → A: Một nơi chốn chung (sân bay + ga tàu), mở bằng cả "Sân bay" và "Ga tàu" (bảng "Nơi chốn 3D của chủ đề", AC-2.3, AC-27.2) (source: stakeholder — trả lời 1, 2026-11-29)
- Q: Thứ tự chặng của chủ đề 8? → A: 8.1 Mua vé tàu → 8.3 Tàu bị trễ → 8.2 Làm thủ tục bay (AC-11.11, bảng "Câu chuyện của chủ đề 2 – 8") (source: stakeholder — trả lời 2, 2026-11-29)
- Q: Chỗ không khớp khi nối các tình huống (4.1 / 4.3 độ ngọt, 6.2 / 6.3 triệu chứng, chỗ tương tự)? → A: Được chỉnh sửa tối thiểu câu tiếng Trung để các chặng khớp nhau — chỉ vài từ, trong cấp HSK của chủ đề, mọi câu được sửa được liệt kê và được giáo viên tiếng Trung đọc soát như câu nối mới (AC-11.11, AC-11.12, NFR-4, bảng "Chỉnh sửa khi nối tình huống") (source: stakeholder — trả lời 3, 2026-11-29)
- Q: Phần thưởng nhiệm vụ "Hoàn thành chủ đề {X}" của chủ đề 3 chặng? → A: "Vừa", +40 xu; chấp nhận rằng khi mọi chủ đề đã chuyển, ngoài Nhà hàng không còn nhiệm vụ "Khó" nào của Phố giao tiếp (023 §7) (source: stakeholder — trả lời 4, 2026-11-29)

### Session 2026-11-30 (V26-62 – V26-64)

Bối cảnh: sau V26-61, chủ dự án (canh) ra ba quyết định và cho xây ngay, chỉ ghi ở `docs/steering/decisions.md` — V26-62
(2026-11-29, Khách sạn 5 chặng), V26-63 và V26-64 (2026-11-30, mọi chủ đề 3D; Sân bay tách thành chủ đề 9). Ngày 2026-11-30
chủ dự án yêu cầu, nguyên văn: «hiện tại các chủ đề trò chuyện đã ổn, update các test case, spec còn dang dỡ»; V26-63 cho phép
quyết định không cần hỏi. Phiên chạy headless: không hỏi, giả định được ghi là `assumption — product-analyst, V26-65`.

Quyết định của chủ dự án đã được xây (đưa vào spec — không hỏi lại):

- Q: Khách sạn có thêm gì? → A: 5 chặng ở hai khu vực của một nơi chốn: Nhận phòng (2.1, quầy lễ tân) → thang máy lên phòng 816 → Gặp nhân viên buồng phòng (mới, ở cửa phòng: nước, giờ dọn phòng, xin thêm gối) → Báo phòng có vấn đề (2.2 nguyên văn, gọi điện từ máy cạnh giường) → Gọi đồ ăn lên phòng (mới, gọi điện, khay đồ ăn được mang tới) → thang máy xuống → Trả phòng (2.3); người gọi qua điện thoại không được vẽ, tên chỉ hiện khi họ nói; góc nhìn chỉ thấy khu vực HV đang ở, HV đổi khu vực khi cảnh tối đi; nhãn "Hôm nay {k}/5"; nhiệm vụ "Hoàn thành chủ đề Khách sạn" mục tiêu 5 (AC-11.13, AC-14.1, AC-15.8, AC-15.9, bảng "Câu chuyện Khách sạn"; 023) (source: stakeholder — V26-62, 2026-11-29)
- Q: Các chủ đề còn lại? → A: Chủ đề 3 – 8 chuyển sang câu chuyện 3D cùng lúc theo khung của Nhà hàng và Khách sạn, không chờ duyệt riêng câu chuyện Khách sạn; thêm chỉnh sửa khi nối 6 · chặng 3: 治咳嗽的 → 治感冒的 (AC-27.1, bảng "Lộ trình…", bảng "Chỉnh sửa khi nối tình huống") (source: stakeholder — V26-63, 2026-11-30)
- Q: Sân bay và ga tàu? → A: Sân bay thành chủ đề 9 "Sân bay" (机场 jīchǎng) với sảnh khởi hành riêng và 4 chặng (8.2 + Đổi tiền, Mua thẻ SIM, Qua cửa xuất cảnh, HSK 3); chủ đề 8 giữ chỗ, đổi tên "Ga tàu" (火车站 huǒchēzhàn) với 8.1, 8.3 + Lên tàu tìm chỗ (HSK 2, nhân viên tàu 列车员); #15 → chủ đề 9, #16 → chủ đề 8; nhà ga liên vận chung bị rút lại (AC-2.1 – AC-2.5, AC-11.1, AC-11.13, AC-27.6, bảng "Câu chuyện Ga tàu", "Câu chuyện Sân bay", "Nơi chốn 3D…" #8, #9) (source: stakeholder — V26-64, 2026-11-30)
- Q: Sửa lỗi khi chơi thử? → A: Đoạn nối chỉ đổi đồ vật không đưa nhân vật của HV về cửa vào; nhân vật đứng lại ở điểm gặp của chặng vừa xong (AC-19.9) (source: stakeholder — V26-64, 2026-11-30)

Giả định của product-analyst (headless — chủ dự án có thể sửa khi duyệt lại):

- Q: Đọc soát của giáo viên còn là điều kiện để chuyển chủ đề không? → A: Không — chủ dự án đã cho chuyển mọi chủ đề trong bản đang xây (V26-63); đọc soát của giáo viên và duyệt nội dung của chủ dự án là **điều kiện phát hành tới HV thật** cho mọi chặng mới, bối cảnh viết lại và câu được chỉnh sửa (AC-11.12, NFR-4) (source: assumption — product-analyst, V26-65 — giữ lời hứa chất lượng nội dung của NFR-4 mà không mâu thuẫn với quyết định V26-63)
- Q: Lời thoại của 6 chặng mới đưa vào spec thế nào? → A: Chép nguyên bản đang xây vào §7 "Kịch bản các chặng mới" (câu, phương án, gợi ý, từ mới) làm bản kiểm thử; bản cuối sau đọc soát thay thế bảng đó bằng một lần đổi spec nhỏ (AC-11.13, AC-11.14) (source: assumption — product-analyst, V26-65 — QA cần câu chữ cụ thể; tình huống cũ có kịch bản tham chiếu nguyên văn theo cùng cách)
- Q: Giới hạn số lượt và từ mới của các câu chuyện mới? → A: Theo bản đang xây: Khách sạn 15 – 28 lượt / 20 – 45 từ, Ga tàu 9 – 20 / 15 – 35, Sân bay 12 – 26 / 20 – 45, chủ đề 3 – 7: 9 – 18 / 15 – 30; mỗi chặng mới như chặng Nhà hàng (4 – 12 câu, 2 – 6 lượt, 0 – 10 từ) (AC-11.14, bảng "Giới hạn của câu chuyện") (source: assumption — product-analyst, V26-65 — giới hạn tự kiểm của nội dung đã xây; Nhà hàng giữ 15 – 25 / 20 – 40 của AC-11.8)
- Q: Sân bay không có chặng HSK 1 – 2 — có vi phạm "mỗi chủ đề có ít nhất một tình huống hoặc chặng HSK 1 hoặc HSK 2"? → A: Chấp nhận ngoại lệ cho chủ đề 9: cả 4 chặng HSK 3 (sảnh làm thủ tục quốc tế theo ý chủ dự án); quy tắc vẫn đúng cho chủ đề 1 – 8 (§7 "Phân bố cấp") (source: assumption — product-analyst, V26-65 — nội dung đã xây theo V26-64; hạ cấp đòi viết lại lời thoại)
- Q: Tình huống 8.2 thuộc chủ đề nào sau V26-64? → A: Vẫn thuộc chủ đề 8 trong bảng "Chủ đề và tình huống" (tiến độ đã ghi và nhiệm vụ cũ giữ nguyên nghĩa); đường dẫn S30 cũ của 8.2 mở S31 của chủ đề 8 "Ga tàu"; nó là nguồn của chặng 1 câu chuyện Sân bay; tiến độ tình huống của 8.2 không tính vào câu chuyện nào (AC-27.6) (source: assumption — product-analyst, V26-65 — đúng hành vi đã xây; không có dữ liệu tình huống nào phải đổi chủ)
- Q: "Quay lại" về cửa nào? → A: Theo chủ đề: chủ đề 8 → cửa "Ga tàu", chủ đề 9 → cửa "Sân bay", kể cả qua đường dẫn trực tiếp; quy tắc "về nơi đã chạm" của V26-57 / V26-61 không còn cần (AC-2.5) (source: assumption — product-analyst, V26-65 — mỗi công trình nay chỉ mở một chủ đề)
- Q: Tiến độ câu chuyện đã ghi theo danh sách chặng cũ (Khách sạn 3 chặng; Ga tàu & sân bay 8.1, 8.3, 8.2)? → A: "Đã hoàn thành" và "Lần tốt nhất" được giữ, không xóa, không chuyển đổi; lần đi dở bắt đầu trước khi bản mới chạy chỉ sống tới 00:00 (AC-14.7); không thành tiêu chí kiểm thử vì module chưa phát hành (§8) (source: assumption — product-analyst, V26-65 — module đang xây, chưa có dữ liệu HV thật; không thêm AC cho trường hợp chỉ xảy ra một lần)
- Q: Nhân vật qua điện thoại hiển thị thế nào? → A: Không vẽ hình; điểm gặp "Điện thoại cạnh giường"; bong bóng trên điện thoại; tên lơ lửng đầy đủ "Lễ tân (qua điện thoại) · 前台 qiántái" / "Phục vụ phòng (qua điện thoại) · 客房送餐 kèfáng sòngcān" chỉ khi mang dấu chỉ hoặc câu mới nhất là câu của họ (AC-15.9) (source: assumption — product-analyst, V26-65 — đúng hành vi đã xây; chủ dự án: "tên chỉ hiện khi họ nói")
- Q: Nơi chốn nhiều khu vực đo góc nhìn và đi bộ thế nào? → A: AC-15.5 và AC-16.4 áp dụng trong từng khu vực; đổi khu vực chỉ bằng đoạn nối thang máy khi cảnh tối đi (AC-15.8) (source: assumption — product-analyst, V26-65 — "góc nhìn chỉ thấy khu vực HV đang ở" của V26-62)
- Q: Những gì không đổi? → A: Mã màn hình (không có màn hình mới; S31 dùng cho 9 chủ đề), riêng tư, không xu, quy tắc lượt / gợi ý / nghe / pinyin, lần đi một ngày, số chặng hôm nay, công trình, ngoại ô và "Chỉ đường"; REQ-3 – REQ-10, REQ-13 giữ làm quy tắc cho chủ đề chưa chuyển và kiểm thử chuyển tiếp (source: assumption — product-analyst, V26-65)

### Session 2026-12-03 (V26-95)

Bối cảnh: từ 2026-12-01 tới 2026-12-02 chủ dự án (canh) ra các quyết định V26-69 – V26-90 về bản đồ S26 và cho xây trước, chỉ ghi ở `docs/steering/decisions.md` ("Applied in code — spec change pending"). Ngày 2026-12-03 spec 022 được mở lại (V26-95) để đưa các quyết định chạm tới 022 vào spec và test case; mã nguồn là chuẩn, hàng quyết định cho biết ý định. Phiên chạy headless: không hỏi, giả định được ghi là `assumption — product-analyst, V26-95`. Kịch bản, câu chuyện S31, tiến độ, riêng tư và nhiệm vụ 023 không thuộc lần đổi này.

Quyết định của chủ dự án đã được xây (đưa vào spec — không hỏi lại):

- Q: Các công trình chủ đề đứng ở đâu? → A: Phố giao tiếp giải thể; 7 công trình chủ đề #8 – #14 (cùng diện mạo, cửa, tên lơ lửng, nhãn và hành động) mỗi công trình trên khu đất riêng rải quanh công viên trung tâm; cổng và biển hiệu "Phố giao tiếp" bị bỏ; quảng trường → cửa xa nhất ≤ 12 giây (AC-2.1, AC-2.8, §7 "Khu đất của công trình chủ đề") (source: stakeholder — V26-69, 2026-12-01)
- Q: "Chỉ đường" có những dòng nào cho các chủ đề? → A: Dòng "Phố giao tiếp" thành dòng nhóm "Giao tiếp" (biểu tượng: nhà hàng) chỉ mở / đóng 7 dòng chủ đề, mỗi dòng đi tới cửa công trình đó mà không mở gì (V26-69); "Ga tàu" và "Sân bay" vào nhóm sau 7 dòng chủ đề, menu còn 8 dòng trên cùng (V26-90) (AC-2.6, AC-2.7, AC-24.1, AC-24.3, AC-24.4) (source: stakeholder — V26-69, 2026-12-01; V26-90, 2026-12-02)
- Q: Các công trình chủ đề có lớn hơn không? → A: Có — mỗi công trình chủ đề trong thị trấn là công trình điểm nhấn trên 2 × 2 ô phố riêng: tòa nhà phía sau, sân trước ra phố với những vật đặt trước nơi chốn; bệnh viện trước (tháp 6 tầng, hai cánh, hiệu thuốc ở cánh tây, lối cấp cứu, sân đỗ trực thăng — V26-70), rồi 6 công trình còn lại (V26-71); các đặc điểm của danh sách V26-57 được giữ khi có thể (AC-22.1 – AC-22.3, bảng "Diện mạo công trình chủ đề") (source: stakeholder — V26-70, V26-71, 2026-12-01)
- Q: Nhà hàng trông thế nào? → A: Qua ba lần sửa: hiện đại (V26-72), chữ L hai tòa, sân thượng không mái che (V26-73), và bản hiện hành — chữ L theo phong cách Tân Trung Hoa 新中式 như quán lẩu Trung Quốc: cột sơn mài đỏ, ô song cửa, mái ngói đầu đao vàng, đèn lồng đỏ, biển 餐厅, sư tử đá, tường đầu hồi 马头墙 với biển 火锅, bụi tre; hiên có bàn tròn dưới ô giấy dầu đỏ, đèn đá, chậu tre, bảng MENU (bảng "Diện mạo công trình chủ đề" dòng 8) (source: stakeholder — V26-72, V26-73, V26-84, 2026-12-01 / 12-02)
- Q: Các công trình quay mặt về đâu? → A: V26-76 quay các công trình điểm nhấn về trung tâm; V26-81 rút lại — mọi công trình quay mặt về phía nam, về phía người xem, để thấy rõ kiến trúc; ngoại lệ V26-87: Nhà hàng quay về phía đông, về công viên (AC-2.10) (source: stakeholder — V26-76, V26-81, 2026-12-01; V26-87, 2026-12-02)
- Q: Đèn đường quanh nhà hàng? → A: Bỏ 4 đèn của sân trước nhà hàng; không đèn vỉa hè trong vòng 3,8 mét quanh chậu tre; 6 đèn đá chiếu sáng hiên (AC-22.7) (source: stakeholder — V26-88, 2026-12-02)

Giả định của product-analyst (headless — chủ dự án có thể sửa khi duyệt lại):

- Q: Vị trí từng khu đất, giới hạn 12 giây, tên dòng "Giao tiếp" và biểu tượng của nó? → A: Theo bản đang xây (giả định của implementer ở V26-69 – V26-71 trở thành tiêu chí): Nhà hàng tây bắc, Trà sữa & cà phê bắc, Khách sạn đông bắc, Bệnh viện & nhà thuốc tây, Siêu thị & chợ tây nam, Ngân hàng & bưu điện nam, Đi lại & hỏi đường đông nam; cửa cách nhau ≥ 8 mét; ≤ 12 giây; "Giao tiếp" với biểu tượng nhà hàng (AC-2.1, AC-2.6, AC-2.8) (source: assumption — product-analyst, V26-95 — mã nguồn là chuẩn)
- Q: Chạm một vật trên sân trước làm gì? → A: Như chạm điểm không đi được (019 AC-12.5): nhân vật đi tới điểm đi được gần nhất, không mở chủ đề — sân trước được vẽ như một phần của thị trấn, chỉ thân công trình và các phần gắn với nó (cửa xoay, cốc trà sữa, mái che sọc, đài kiểm soát, máy bay) là phần chọn được (AC-22.4) (source: assumption — product-analyst, V26-95 — hành vi của bản đang xây; khác AC-22.4 của V26-57 — chủ dự án có thể yêu cầu cho vật trên sân trước mở công trình)
- Q: Danh sách đặc điểm tối thiểu của 7 công trình viết lại thế nào? → A: Theo hàng quyết định V26-70 – V26-88 và bản đang xây; mỗi mục có thể kiểm bằng ảnh chụp; vật trên sân trước ghi "sân trước:"; số lượng (6 bàn, 8 sạp, 8 bàn, 3 taxi, 2 xe buýt, 2 xe cứu thương…) là số đang xây (bảng "Diện mạo công trình chủ đề") (source: assumption — product-analyst, V26-95)
- Q: Nhà hàng còn chuyển động trang trí không? → A: Không — đèn lồng của bản Tân Trung Hoa treo cố định (AC-22.5) (source: assumption — product-analyst, V26-95 — bản đang xây)
- Q: Hình thẻ 2D có vẽ lại không? → A: Không bắt buộc — hình V26-57 của mỗi công trình vẫn cho thấy ≥ 2 đặc điểm của bảng hiện hành (biển 餐厅, đèn lồng, mái hiên với Nhà hàng…), AC-22.6 giữ nguyên câu chữ (source: assumption — product-analyst, V26-95 — bản đang xây không đổi hình 2D)
- Q: Điểm đến "Phố giao tiếp" cũ? → A: Chỉ còn cho "Đi tới" của nhiệm vụ 023 đã lưu: đưa tới cửa "Khách sạn" (chủ đề đầu tiên được tính của nhiệm vụ), không mở gì (AC-2.9) (source: assumption — product-analyst, V26-95 — hành vi của bản đang xây, hàng V26-69)
- Q: Menu có cần cuộn không? → A: 9 dòng con của nhóm "Giao tiếp" mỗi dòng ≥ 44 px không cần cuộn ở mọi cửa sổ cao 640 – 1080 px; trên điện thoại nhóm che menu và có thêm dòng "Quay lại" của 019 (V26-91) — QA đo; dưới 640 px cuộn bên trong như trước (AC-2.6, AC-24.4, NFR-9) (source: assumption — product-analyst, V26-95 — giữ ngưỡng của V26-57; cách mở nhóm thuộc 019)
- Q: Ngoại ô của 022? → A: Ngoại ô phía nam ("Sân bay", "Ga tàu") như V26-57; ngoại ô phía tây (024) và phía đông (019, trang trại) không thuộc 022 (AC-23.1) (source: assumption — product-analyst, V26-95)
- Q: Những gì không đổi? → A: Mã màn hình, nội dung, câu chuyện S31, tiến độ, nhãn "Hôm nay {k}/{n}", "Sân bay" / "Ga tàu" và ngoại ô phía nam, riêng tư, không xu, nhiệm vụ 023; V26-74 – V26-80, V26-82, V26-83, V26-85, V26-86, V26-89, V26-91 – V26-94 thuộc 019 / 021 / 023 / 024 (source: assumption — product-analyst, V26-95)

### Session 2026-12-04 (V26-96, V26-97)

Bối cảnh: ngày 2026-12-04 chủ dự án (canh) ra V26-96 (bỏ bản 2D ở mọi màn hình Giải trí) và trả lời các câu hỏi QA của lượt
2026-12-03 (V26-97, `docs/bugs/2026-12-04-qa-017-024-fix-plan.md` §1); cả hai và các sửa lỗi NG của 022 đã được xây trước
(progress.md, Handoff 2026-12-04), spec chưa được cập nhật. product-analyst chạy headless: không hỏi lại, mã nguồn là chuẩn,
mọi điểm chi tiết ghi là giả định.

Quyết định của chủ dự án (đưa vào spec — không hỏi lại):

- Q: Khi mạng yếu hay máy không hiển thị được 3D thì S31 hiện gì? → A: Không còn bản 2D; chỉ khung chờ (skeleton), thông báo lỗi và nút về trang chủ — "Không tải được hình 3D", "Thiết bị hoặc kết nối mạng của bạn chưa hiển thị được phần này. Hãy kiểm tra kết nối rồi mở lại sau.", "Về trang chủ" (S01); không có bản 2D, không thử lại (AC-21.1, AC-21.6) (source: stakeholder — V26-96, 2026-12-04)
- Q: Khung hình thấp thì sao? → A: Giữ 3D và dừng chuyển động liên tục như trước (AC-21.5 không đổi) (source: stakeholder — V26-96, câu trả lời thêm)
- Q: Thẻ 2D của công trình chủ đề trên S26? → A: Bỏ cùng bản 2D của S26 (019); danh sách tương đương giữ nguyên (AC-2.4, AC-22.6) (source: stakeholder — V26-96)
- Q: Ngân sách tải thêm 800 KB của S31 có tính phông chữ Hán (~800 KB, tải theo chữ) không? → A: Không — chỉ tính phần riêng của S31 (mã, kiểu trình bày, dữ liệu), không tính phông chữ dùng chung của cả ứng dụng (NFR-11) (source: stakeholder — V26-97 Q4 «Không tính font»)
- Q: Một chặng "bắt đầu" lúc nào (TC-028: câu đầu hiện ~0,8 s sau khi tới điểm gặp)? → A: Khi câu đầu tiên của chặng hiển thị (AC-5.3) (source: assumption — V26-97 Q5, đề xuất của kế hoạch sửa lỗi được áp dụng, chủ dự án không được hỏi)

Giả định của product-analyst (headless — chủ dự án có thể sửa khi duyệt lại):

- Q: Màn hình lỗi 3D nằm ở đâu trên S31? → A: Dưới thanh trên của S31 (giữ "Quay lại", tên chủ đề, "Chặng {s}/{n}"), thay cho vùng cảnh và bảng dưới; tiêu điểm vào tiêu đề lỗi; "Quay lại" về S26 như AC-14.5, "Về trang chủ" về S01 (AC-21.6) (source: assumption — product-analyst, theo mã nguồn `Scene3DError`, V26-96)
- Q: 3D mất giữa một chặng thì tiến độ ra sao? → A: Như rời giữa chặng — chặng đã xong được giữ, chặng đang dở không được ghi nhận (AC-19.3, AC-21.6) (source: assumption — product-analyst, theo mã nguồn)
- Q: AC đã bỏ viết thế nào? → A: Như REQ-25 / REQ-26: giữ mã, viết lại thành điều kiện "không còn" (không hiển thị bản 2D / thẻ 2D) để kiểm thử hồi quy, ghi "(bỏ 2026-12-04, V26-96)" và câu chữ cũ (AC-21.1, AC-22.6) (source: assumption — product-analyst)
- Q: S29 / S30 cũ? → A: Trang đã bị gỡ: đường dẫn S29 hiển thị S31 tại chính địa chỉ đó (Nhà hàng chuyển sang địa chỉ riêng), đường dẫn S30 chuyển sang S31 của chủ đề với đúng một dòng nhật ký chuyển hướng (AC-14.2); REQ-3, REQ-4 và AC-27.3 chỉ còn là lịch sử — một chủ đề thêm sau này phải phát hành ở trạng thái đã chuyển trừ khi một lần đổi spec đưa S29 / S30 trở lại (source: assumption — product-analyst, theo mã nguồn `TopicRoutes.tsx`, V26-96)
- Q: Nhật ký sự kiện? → A: Không còn trường "bản 3D hay bản 2D", sự kiện chuyển sang bản 2D hay nguồn "thẻ 2D"; mỗi lần mở S31 đúng một dòng (sửa lỗi TC-173); không thêm sự kiện riêng cho màn hình lỗi 3D vì mã nguồn không ghi (NFR-10) (source: assumption — product-analyst, theo mã nguồn)
- Q: Rời trang đúng lúc đang lưu chặng (TC-144)? → A: Yêu cầu lưu vẫn tới hệ thống khi trang đã đóng; thiết bị giữ chặng chưa được xác nhận và gửi lại trước khi tải tiến độ ở lần mở S31 kế tiếp của cùng chủ đề trong cùng ngày theo giờ Việt Nam, cùng tài khoản; hệ thống ghi mỗi chặng đúng một lần; chặng của ngày trước hay đã bị từ chối không được gửi lại (AC-19.10) (source: assumption — product-analyst, theo mã nguồn `story-store.ts`)
- Q: "Bắt đầu lại" chờ hệ thống không? → A: Không — chặng 1 hiện ngay; việc bỏ lần đi cũ vẫn tới hệ thống khi HV rời S31 ngay sau đó (AC-18.5) (source: assumption — product-analyst, theo mã nguồn)
- Q: Chạm bạn đi cùng hay người không nói khi nhân vật đang đi trên sàn (TC-095)? → A: Nhân vật dừng tại chỗ, bỏ dấu đích, hiện "Bây giờ hãy nói chuyện với {vai}." (AC-16.5) (source: assumption — product-analyst, theo mã nguồn)
- Q: Dấu chỉ "Nói chuyện" biến mất khi nào (TC-099)? → A: Ngay khi nhân vật bắt đầu đi tới nhân vật đó (AC-16.2) (source: assumption — product-analyst, theo mã nguồn)
- Q: Nhóm "Giao tiếp" của "Chỉ đường" ở màn hình nhỏ? → A: 360×640: 9 dòng con ≥ 44 px, không cuộn (AC-2.6, NFR-9 không đổi câu chữ); 640×360: menu và nhóm mỗi cái ≤ 70 % chiều cao cửa sổ, cuộn bên trong (AC-24.4); trên điện thoại nhóm che menu chính theo cách của 019 (source: assumption — product-analyst, theo mã nguồn `DirectionsMenu`)
- Q: Đèn ở góc khu đất Nhà hàng (−21,55; −11,55), cách chậu tre 3,05 m (TC-231)? → A: Là đèn của ngã tư, được AC-22.7 giữ — test case chỉ xét đèn vỉa hè không ở ngã tư (source: assumption — product-analyst, kế hoạch sửa lỗi §3)
- Q: Máy bay, đoàn tàu, sân ga khi chạm (TC-158)? → A: Là phần chọn được của công trình (cột "Phần chọn được" của §7, AC-22.4, AC-2.3) — chạm chúng như chạm công trình (đi tới cửa rồi mở S31); chúng vẫn là vật cản khi đi bộ (AC-23.4), nên test case chỉ kiểm vật cản bằng chạm sàn quanh chúng (source: assumption — product-analyst, kế hoạch sửa lỗi §3)


### Session 2026-12-05 (V26-99)

Bối cảnh: ngày 2026-12-04 chủ dự án (canh) yêu cầu tối ưu hiệu năng khu Giải trí, không giật lag, không lỗi giữa chừng và
không cắt tính năng trên điện thoại (V26-99, kế hoạch `docs/perf/2026-12-04-giai-tri-performance-plan.md`, «Ok bắt đầu làm
đi» — các câu hỏi §8 của kế hoạch không được trả lời từng câu, khuyến nghị được áp dụng). Mã nguồn đã được xây ngày
2026-12-04 / 12-05 (ADR-0014; số đo cuối `docs/perf/runs/2026-12-05-1443-mid/summary.md`,
`docs/perf/runs/2026-12-05-1451-low/summary.md`). product-analyst chạy headless: mã nguồn là chuẩn, mọi điểm chi tiết ghi là
giả định.

- Q: Máy chậm (dưới 20 khung hình/giây) thì S31 làm gì? → A: Không dừng chuyển động nữa; chỉ hạ chất lượng hình theo bậc — tỷ lệ điểm ảnh (tối đa → 1,5 → 1,25 → 1), độ nét bóng (bản đồ bóng còn một nửa), tần số vẽ chuyển động chờ / trang trí (30 → 20 lần/giây) — sau khoảng 3 giây chậm liên tục, nâng lại sau khoảng 10 giây mượt; nhân vật luôn đi bộ, chuyển động chờ và động tác của nhân viên luôn chạy; AC-21.5 bỏ, mới AC-21.7 (source: assumption — product-analyst, V26-99)
- Q: Giảm chuyển động của thiết bị? → A: Vẫn là lựa chọn của người dùng, không đổi (AC-21.4) (source: assumption — product-analyst, V26-99)
- Q: Nhật ký khi chất lượng xuống thấp nhất? → A: Sự kiện cũ "dừng chuyển động vì khung hình thấp" giữ tên kỹ thuật nhưng nay nghĩa là nơi chốn 3D xuống bậc chất lượng thấp nhất, ghi một lần mỗi lần mở S31; không có gì dừng (NFR-10) (source: assumption — product-analyst, V26-99)
- Q: S31 hiện gì khi đang dựng phòng 3D? → A: Thanh trên + khung chờ; bảng dưới, dấu chỉ, bong bóng chỉ hiện khi phòng 3D đã vẽ xong với mọi nhân vật đúng chỗ, không chạm / không đọc / không đặt tiêu điểm trước đó; phần chữ Hán của câu chuyện được tải trong lúc chờ; "Tổng kết" không chờ phòng 3D (AC-14.8) (source: assumption — product-analyst, V26-99)
- Q: Hình 3D bị mất (chuyển ứng dụng, thiếu bộ nhớ đồ họa)? → A: Chờ tối đa 3 giây; trong lúc chờ thanh trên và bảng dưới vẫn hiện và dùng được, chuyến đi / chuyển động kịch bản tiếp tục theo thời gian thực, S31 không hiện dòng "Đang tải lại hình…" (chỉ S26 có, sau 1 giây — thuộc 019); hình trở lại → vẽ lại mọi thứ ở vị trí hiện tại, chặng / lượt / số lỗi / bong bóng giữ nguyên; không trở lại → màn hình lỗi lý do `contextLost` (AC-21.8, AC-21.6) (source: assumption — product-analyst, V26-99)
- Q: Phần 3D tải lỗi? → A: Thử lại sau 0,5 giây và 1,5 giây; vẫn lỗi và thẻ trình duyệt chưa tự tải lại trong phiên → tải lại trang một lần (bản phát hành mới đã thay tệp); vẫn lỗi → màn hình lỗi lý do `chunk`; lỗi trong chính mã của phần 3D không được thử lại (màn hình lỗi lý do `init`) (AC-21.9) (source: assumption — product-analyst, V26-99)
- Q: Ghi gì khi màn hình lỗi 3D hiện? → A: Một sự kiện phía trình duyệt mỗi lần hiện: màn hình, lý do (`noWebGL`, `chunk`, `contextLost`, `init`), họ trình duyệt + hệ điều hành + số phiên bản chính, tỷ lệ điểm ảnh, kích thước cửa sổ, cảm ứng — không họ tên, email, chuỗi nhận dạng đầy đủ (AC-21.6, NFR-10); thay giả định "không thêm sự kiện riêng cho màn hình lỗi 3D" của Session 2026-12-04 (source: assumption — product-analyst, V26-99)
- Q: Công trình chủ đề trên S26 khi máy chậm? → A: Chi tiết trang trí vẫn chuyển động (tần số có thể giảm), chỉ đứng yên khi giảm chuyển động; quy tắc chất lượng của bản đồ thuộc 019 (AC-22.5) (source: assumption — product-analyst, V26-99)
- Q: Làm mờ nền (backdrop blur) trên S31? → A: S31 không có lớp làm mờ nào trên vùng cảnh 3D (bong bóng đục ≥ 95 % — NFR-13), nên không có AC nào đổi; các nút giọt nước / bảng chat của S26 thuộc 019 / 020 / 023 (source: assumption — product-analyst, V26-99)
- Q: Ngân sách hiệu năng? → A: Theo kế hoạch §1 — S31 sẵn sàng ≤ 2 / 3,5 / 1 giây (tầm trung / yếu / máy tính), khung hình ≥ 55 (p5 ≥ 45) / ≥ 30 (p5 ≥ 25) / 60 (p5 ≥ 55), khung hình > 100 ms 0 / ≤ 1 mỗi phút / 0, tác vụ dài ≤ 200 / 300 / 100 ms, quay lại S26 ≤ 0,5 / 1 / 0,3 giây, bộ nhớ sau 3 vòng ≤ 2 MB; S26 lần đầu ≤ 3 / 5 / 1,5 giây; đo bằng `node .sdd/scripts/sdd.mjs run perf`; 2,4 triệu điểm ảnh, 150 ms, 100 ms, 800 / 300 KB giữ nguyên (NFR-11, NFR-12, NFR-15, NFR-16, NFR-20, NFR-21) (source: assumption — product-analyst, V26-99)
- Q: Chỉ số chưa đạt hôm nay? → A: Giữ ngân sách làm mục tiêu, không hạ; khoảng cách đã biết theo số đo 2026-12-05 (giả lập, GPU Intel UHD 630): S31 sẵn sàng 4,4 giây (tầm trung, ngân sách 2) và 9,5 giây (yếu, ngân sách 3,5); S31 tầm trung 1 khung hình > 100 ms và tác vụ dài nhất 208 ms; S31 yếu 2 khung hình > 100 ms (ngân sách ≤ 1 / phút trong lần đo); S26 lần đầu 4,3 giây (tầm trung, ngân sách 3) và 9,1 giây (yếu, ngân sách 5); S26 tầm trung 3 khung hình > 100 ms, tác vụ dài 249 ms, bộ nhớ +4,6 MB sau 3 vòng (ngân sách 2 MB); S26 yếu 6 khung hình > 100 ms, tác vụ dài 443 ms. Đạt: khung hình S31 58,6 / 59,9 (tầm trung), 52,9 / 30 (yếu); S26 58,5 / 59,5 và 52,1 / 29,9; quay lại S26 0,22 – 0,26 giây (tầm trung), 0,33 – 0,46 giây (yếu); khôi phục hình 3D đạt ở S26 và S31 (source: assumption — product-analyst, V26-99)
- Q: Thiết bị thật? → A: Chưa có — chỉ giả lập (CPU 4× / 6×, mạng); số khung hình trên điện thoại thật có thể thấp hơn; NFR-12 đòi xác nhận trên ≥ 1 iPhone và ≥ 1 Android thật trước mỗi bản phát hành (source: assumption — product-analyst, V26-99)
- Q: AC đã bỏ viết thế nào? → A: Như V26-96: giữ mã AC-21.5, viết lại thành điều kiện "không còn" (không dừng chuyển động, không nhảy chỗ), ghi "(bỏ 2026-12-05, V26-99)" và câu chữ cũ; AC mới thêm cuối REQ (AC-14.8, AC-21.7 – AC-21.9), NFR mới cuối mục 6 (NFR-20, NFR-21) (source: assumption — product-analyst, V26-99)
