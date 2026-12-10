---
id: 020
slug: online-city-chat
title: Thành phố trực tuyến — người chơi online và trò chuyện
status: implementing
branch: feat/020-online-city-chat
created: 2026-11-05
updated: 2026-12-10
approved_by: canhnl
approved_at: 2026-12-10
reopened_reason: V26-106: REQ-16 mới — hộp Hồ sơ người chơi khi ở gần trong thành phố (ảnh, Họ tên, lớp đang học, Trò chuyện, Chặn)
---

# Online City: Live Players and Chat (Thành phố trực tuyến — người chơi online và trò chuyện)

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

> **Cập nhật 2026-12-09 (V26-106 — hồ sơ người chơi trong thành phố, yêu cầu của chủ dự án, nguyên văn ở §12 Session
> 2026-12-09 (V26-106); mã đi trước, spec ghi lại, chủ dự án duyệt sau):** khi nhân vật của HV **ở gần** (≤ 3 mét bản
> đồ, §7) nhân vật của một HV khác, chạm / nhấp nhân vật hay tên lơ lửng của HV đó mở **hộp "Hồ sơ"** của HV đó thay cho
> thẻ người chơi (AC-3.1): ảnh bìa, ảnh đại diện (hoặc ảnh mặc định của 011), Họ tên và dòng **"Đang học: {lớp} · {lớp} ·
> {lớp}"** dựng như dòng lớp ở phần đầu trang cá nhân S10 của 011 (011 AC-15.3) — không gì khác: không email, số điện
> thoại, ghi chú, điểm, tiến độ, xu, trang bị sở hữu hay nhiệm vụ —, nút **"Trò chuyện"** (gửi lời mời đúng như nút
> "Trò chuyện" hiện có — vẫn mời và chờ "Đồng ý", giả định giữ quy tắc an toàn —, hoặc mở ngay thẻ "Trò chuyện với
> {Tên}" khi đang trò chuyện riêng với chính người đó), "Chặn" / "Bỏ chặn" và "Đóng"; hộp mang **kiểu bảng "Nhiệm vụ
> hằng ngày" của 023** (khung tối ≈ 70 % pha sẵn, chữ trắng). Chạm một HV còn ở xa vẫn mở thẻ người chơi như cũ (AC-3.1,
> nhân vật không đi). Hệ thống chỉ trả hồ sơ của một HV cùng workspace đang ở trong thành phố của người hỏi. **Riêng
> tư — ngoại lệ do chủ dự án yêu cầu:** mọi HV cùng workspace đang ở trong thành phố (giao diện: khi ở gần) thấy ảnh và
> tên các lớp đang học của HV kia, kể cả khi hai người không học chung lớp nào (011 AC-8.3, AC-14.2 sửa cùng lần này).
> **Thêm:** US-8, REQ-16 (AC-16.1 – AC-16.9; số REQ-14, REQ-15 để trống — REQ-16 là số đã giao cho phần mã chạy trước
> spec), NFR-11. **Sửa (giữ số):** AC-3.1, AC-10.1, NFR-6, NFR-8. Không bỏ AC, không đánh số lại. §3, §4, §7 – §12 cập
> nhật; §12 Session 2026-12-09 (V26-106).

> **Cập nhật 2026-12-09 (V26-104 — viền của phần tử giọt nước, QA TC-094):** AC-12.5 đòi "viền sáng mảnh" nhưng cũng
> đòi "cùng kiểu với bốn nút bản đồ của 019", mà nút bản đồ 019 (đã được QA 019 chấp nhận) có **viền tối mảnh** cùng một
> vệt sáng mảnh phía trong mép trên — và viền tối là cách đạt viền ≥ 3:1 trên nền thử toàn trắng của AC-12.2. AC-12.5 sửa
> tại chỗ theo mã và 019: nút tròn chat (cùng huy hiệu) và nút "Trò chuyện" nổi có viền tối mảnh cùng màu viền nút bản
> đồ 019 và một vệt sáng mảnh phía trong mép trên; bong bóng lời nói giữ viền sáng mảnh (đúng mã hiện tại). Nền, độ đục
> tổng ≤ 70 %, không nhòe, tương phản (AC-12.2) và chế độ đục ≥ 95 % (AC-12.3) không đổi. Sửa §1, AC-12.5, §7, §11, §12.

> **Cập nhật 2026-12-05 (V26-99 — hiệu năng khu Giải trí, theo chủ dự án, cùng lần sửa 017 – 024; mã đi trước, spec ghi
> lại):** (1) **Không nhòe trên canvas 3D đang chạy:** bảng chat, menu "Tùy chọn", danh sách "Người chơi online", thẻ
> người chơi, hộp lời mời và dòng đang chờ giữ **khoảng 70 % (65 – 75 %)** nhưng là **nền tối pha sẵn, không làm nhòe**
> bản đồ phía sau (thay "nhòe nhẹ 2 – 6 px" của V26-52); nút tròn chat, nút "Trò chuyện" nổi và bong bóng lời nói là giọt
> nước sáng **pha sẵn, không nhòe**, vẫn độ đục tổng ≤ 70 %; quy tắc tương phản (AC-12.2) và chế độ đục ≥ 95 % khi giảm
> độ trong suốt (AC-12.3) giữ nguyên (sửa AC-12.1, AC-12.5). (2) **Mất hình 3D tự phục hồi:** ngữ cảnh 3D bị mất được chờ
> tối đa 3 giây ("Đang tải lại hình…" sau 1 giây, của 019) — trong lúc đó **HV vẫn ở trong thành phố**, khôi phục được
> thì cảnh tiếp tục với nguyên trạng thái của thành phố; phần 3D tải lỗi được thử lại; màn hình lỗi "Không tải được hình
> 3D" chỉ hiện khi phục hồi thất bại (sửa AC-1.10, thêm AC-1.12). (3) **Thiết bị chậm không mất tính năng:** chế độ
> "đứng yên" khi chậm của 019 được thay bằng chất lượng hình thích ứng — nhân vật của HV khác luôn đi từ từ (sửa AC-2.5).
> (4) **Kết nối lại bền hơn:** thử lại giãn dần có ngẫu nhiên 1 → 2 → 3 giây, không quá 4 giây giữa hai lần (AC-9.2 giữ);
> trình duyệt báo mất mạng → dải thông báo ngay, không thử cho tới khi có mạng; trang bị ẩn / đóng băng hiện lại → kết
> nối lại ngay; mỗi trang một kết nối; trang ẩn vẫn ở trong thành phố khi kết nối còn (thêm AC-9.7 – AC-9.10). (5) **Hệ
> thống gộp lệnh đi** của mỗi HV (≤ 5 lần / giây, đích sau cùng thắng, không báo gì) (thêm AC-2.6); cập nhật người chơi
> khác theo từng người — không đổi gì nhìn thấy được. (6) **Hiệu năng:** NFR-3 viết lại theo ngân sách V26-99 (điện thoại
> tầm trung ≥ 55 / p5 ≥ 45 khung hình/giây, yếu ≥ 30 / ≥ 25; không khung > 100 ms, tác vụ dài ≤ 200 ms), NFR-10 mới (mở
> S26, quay lại S26, phục hồi 3D) — đo bằng `node .sdd/scripts/sdd.mjs run perf`; phần chưa đạt ghi ở §12 là khoảng cách
> đã biết, không hạ ngân sách. Không đánh số lại; không AC nào bị bỏ. §12 Session 2026-12-05 (V26-99).
>
> **Cập nhật 2026-12-04 (V26-96 + V26-97 — theo chủ dự án, cùng lần sửa 017 – 024):** (1) **V26-96 — không còn bản 2D:**
> thành phố trực tuyến **chỉ có trên bản đồ 3D của S26**. Khi 3D của S26 không chạy được (không có WebGL, phần 3D không
> tải được, cảnh 3D gặp lỗi), S26 hiện màn hình lỗi của 019 ("Không tải được hình 3D" + "Về trang chủ") và **HV không ở
> trong thành phố** — không ai thấy HV đó, HV không thấy ai, không có "Đang online", nút tròn chat hay lời mời (AC-1.10 mới);
> bỏ mọi yêu cầu về bản 2D của thành phố: HV bản 2D vẫn ở trong thành phố và mời không cần ở gần (AC-11.4 bỏ), bảng chat
> đục trên bản 2D (AC-12.6 bỏ); sửa AC-1.1, AC-4.1, AC-4.2, AC-6.8, AC-13.8, REQ-11 (tên), US-2, US-7. (2) **V26-97 Q3:**
> chặn một HV đang có lời mời gửi tới mình thì lời mời **đóng im lặng** với người bị chặn (AC-8.5 thắng) — AC-6.6, AC-8.6
> ghi rõ ngoại lệ. (3) **Hành vi đã sửa trong mã sau lượt QA 2026-12-03, nay ghi vào spec:** rời S26 ngay trong lúc thiết bị
> đang kết nối không để lại "bóng ma" (AC-1.4); phiên đăng nhập kết thúc (đăng xuất, khóa, đặt lại mật khẩu) đưa HV ra khỏi
> thành phố ngay, ≤ 2 giây (AC-1.9 mới, AC-10.5); rời thành phố hủy lời mời với "Lời mời đã bị hủy." trong ≤ 2 giây
> (AC-6.6); hộp lời mời không chặn bản đồ phía dưới (AC-6.9 mới); không có nút "Trò chuyện" — kể cả nút tắt — cho người
> đã chặn (AC-8.4); tên lơ lửng được nâng lên để không che nhau (AC-1.11 mới); bảng chat trên điện thoại bám phần nhìn
> thấy của cửa sổ khi bàn phím ảo mở và cao ít nhất 320 px khi đủ chỗ; giới hạn chiều cao trên cửa sổ cao được viết lại
> cho rõ (NFR-9). Không đánh số lại; AC bỏ giữ số, ghi "(bỏ 2026-12-04, V26-96)". §12 Session 2026-12-04 (V26-96, V26-97).
>
> **Cập nhật 2026-11-06 (V26-52 — theo chủ dự án: "background trong suốt hơn , giảm độ mờ để thấy được UI map phía sau";
> chỉ 020, 019 không đổi):** *(lớp nhòe 2 – 6 px được bỏ ở V26-99 ở trên — nền pha sẵn, cùng độ đục)* các khung chat tối của V26-51 — bảng chat (thanh thẻ, menu "Tùy chọn"), danh sách "Người
> chơi online", thẻ người chơi, hộp lời mời, dòng đang chờ — **trong hơn và nhòe nhẹ**: độ đục **65 – 75 %** (chủ dự án
> chọn khoảng 70 %) thay 80 – 90 %, bán kính nhòe **2 – 6 px** (khoảng 4 px), để nhà, đường phố, tên lơ lửng và nhân vật
> chibi phía sau **vẫn nhận ra được** qua khung (thay "bản đồ chỉ còn thấy mờ qua khung"); menu "Tùy chọn" dùng cùng nền
> với bảng chat. Quy tắc tương phản của AC-12.2 (chữ ≥ 4,5:1, biểu tượng / viền ô nhập và viền nút ≥ 3:1 trên nền thử toàn
> đen / toàn trắng) **giữ nguyên** theo chủ dự án — chữ phụ và viền sẽ sáng hơn một chút (thiết kế). Bố cục và màu của
> REQ-13, bán kính bo, bản 2D (AC-12.6), chế độ đục ≥ 95 % (AC-12.3), giọt nước trên bản đồ (AC-12.5) không đổi. Sửa §1,
> §4 (US-2), AC-12.1; §7, §8, §10 – §12 cập nhật. Không đánh số lại, không AC nào bị bỏ. §12 Session 2026-11-06 (V26-52).
>
> **Cập nhật 2026-11-06 (V26-51 — theo chủ dự án, kèm một ảnh chụp khung chat của ứng dụng khác: "style cho layout chat
> giống như hình"; chỉ 020, 019 không đổi):** *(độ đục 80 – 90 % và lớp nhòe làm bản đồ chỉ còn thấy mờ của khung tối
> được thay bởi V26-52 ở trên)* (1) **Một bảng chat có thanh thẻ:** đầu bảng là thanh thẻ dạng viên thuốc
> "Kênh chung" | "Trò chuyện với {Tên}" (thẻ riêng chỉ có khi đang có cuộc trò chuyện riêng; thẻ đang chọn là viên thuốc
> tối hơn; tên dài cắt kèm "…"); chọn thẻ thì nội dung bảng đổi ngay — hai bảng của V26-49 thành hai thẻ của một bảng,
> vẫn chỉ một bảng mở; bên phải thanh thẻ là nút tròn **"Tùy chọn"** (ba chấm) và nút tròn **"Thu gọn"** (mũi tên xuống);
> "Danh sách chặn", "Chặn", "Kết thúc" vào menu "Tùy chọn", giữ nguyên câu chữ và hộp xác nhận; khi bảng mở không có nút
> tròn chat nào, thẻ không được chọn mang huy hiệu tin mới; khi thu gọn các nút tròn như V26-49 (sửa AC-4.1, AC-4.6,
> AC-4.11, AC-4.12, AC-7.1, AC-7.5, AC-7.6, AC-7.9 – AC-7.12, AC-11.1; REQ-13 mới: AC-13.1 – AC-13.3, AC-13.8).
> (2) **Tin nhắn như hình:** tin của người khác bên trái — ảnh đại diện tròn màu nhạt có chữ cái đầu của tên gọi, phía
> trên bong bóng "{Họ tên} · HH:mm" chữ nhỏ xám nhạt, bong bóng xám đậm chữ trắng; tin của mình bên phải — bong bóng
> **xanh lá tươi chữ tối**, giờ nhỏ phía trên, **không còn chữ "Bạn"** nhìn thấy được (trình đọc màn hình vẫn đọc "Bạn");
> hàng nhập là ô viên thuốc tối "Nhập tin nhắn…" **không có nút biểu tượng cảm xúc** và nút tròn "Gửi" hình máy bay giấy;
> "{n}/200" nhỏ dưới ô (sửa AC-4.3, AC-7.2; thêm AC-13.4 – AC-13.7). (3) **Bảng tối như khói, gần đục:** bảng chat và các
> khung chat (danh sách "Người chơi online", thẻ người chơi, hộp lời mời, dòng đang chờ, menu "Tùy chọn") có nền tối độ
> đục 80 – 90 % làm nhòe bản đồ phía sau — quy tắc độ đục tổng ≤ 70 % bỏ cho các khung này; tương phản chữ ≥ 4,5:1 và
> biểu tượng / viền ≥ 3:1 trên nền thử toàn đen / toàn trắng giữ nguyên; **chỉ các phần tử nằm thẳng trên bản đồ** — hai
> nút tròn chat và huy hiệu, nút "Trò chuyện" nổi cạnh tên, bong bóng lời nói — vẫn là giọt nước sáng trong suốt cùng
> kiểu với nút bản đồ và menu "Chỉ đường" của 019 (REQ-16); bản 2D: cùng bảng tối, đục (sửa AC-12.1, AC-12.2, AC-12.5;
> thêm AC-12.6). Sửa §1, §4 (US-2, US-3, US-7), REQ-12 (tên), NFR-8, NFR-9; §7 – §12 cập nhật. Không đánh số lại, không AC
> nào bị bỏ. §12 Session 2026-11-06 (V26-51).
>
> **Cập nhật 2026-11-06 (V26-49 — theo người dùng, cùng lần sửa 019 V26-49):** *(kiểu giọt nước của bảng chat, các khung
> và mọi thứ bên trong chúng, chữ "Bạn", tiêu điểm vào tiêu đề và việc chuyển giữa hai bảng bằng nút tròn được thay bởi
> V26-51 ở trên)* (1) **Khung chat chỉ mở từ nút biểu
> tượng:** khi S26 mở không có bảng chat nào mở, ở mọi chiều rộng cửa sổ (bản 3D và bản 2D); "Kênh chung" là một **nút
> tròn biểu tượng bong bóng chat** ở góc dưới bên trái, có huy hiệu số tin mới; chọn nút thì bảng mở, nút "Thu gọn" hoặc
> Esc thu bảng về nút; bỏ quy tắc "mở rộng sẵn từ 1024 px" và việc nhớ lựa chọn trên thiết bị (sửa AC-4.1, AC-4.2,
> AC-4.6; thêm AC-4.11, AC-4.12). (2) **Trò chuyện riêng** vẫn tự mở cho cả hai bên khi bắt đầu, nay thu gọn được về nút
> tròn riêng "Trò chuyện với {Tên}" (huy hiệu tin mới) cạnh nút "Kênh chung" và mở lại từ đó; **ở mọi chiều rộng chỉ một
> bảng chat mở tại một thời điểm** — mở bảng này thì bảng kia thu về nút tròn (thêm AC-7.9 – AC-7.12; AC-7.5 làm rõ).
> (3) **Bảng chat cao hơn:** cửa sổ rộng hơn 430 px — từ ngay dưới thanh trên tới cách cạnh dưới 16 px, cao tối đa
> 720 px, rộng ≤ 400 px; cửa sổ ≤ 430 px — cao 70 % cửa sổ, rộng hết cửa sổ (NFR-9). (4) **Mọi thứ trong chat là giọt
> nước trong suốt** (bản 3D): bong bóng tin nhắn, ô nhập, mọi nút, thanh tiêu đề, hai nút tròn, dòng lời mời / đang chờ,
> dòng và thẻ người chơi, bong bóng lời nói trên đầu nhân vật — thấy bản đồ (nhòe) qua đó, viền sáng, vệt sáng, độ đục
> tổng ≤ 70 %; thay "nền riêng ≥ 85 %" của AC-12.2 bằng quy tắc kết quả: chữ ≥ 4,5:1, biểu tượng / viền ≥ 3:1 so với màu
> thực tế phía sau trong trường hợp xấu nhất (bản đồ toàn đen hay toàn trắng phía sau) (sửa AC-12.1 – AC-12.3, thêm
> AC-12.5). Sửa §1, §4 (US-2, US-3, US-7), AC-4.1, AC-4.2, AC-4.6, AC-7.5, AC-11.1, AC-11.3, AC-12.1, AC-12.2, AC-12.3,
> NFR-1, NFR-3, NFR-8, NFR-9; thêm AC-4.11, AC-4.12, AC-7.9 – AC-7.12, AC-12.5; §7 – §12 cập nhật. Không đánh số lại,
> không AC nào bị bỏ. §12 Session 2026-11-06 (V26-49).
>
> **Cập nhật 2026-11-05 (V26-48 — theo người dùng, cùng lần sửa 019 V26-48):** *(nền riêng ≥ 85 % của chữ / nút, trạng
> thái thu gọn / mở rộng sẵn và việc giữ đục bong bóng lời nói được thay bởi V26-49 ở trên)* (1) **Khung chat trong suốt kiểu "bong
> bóng nước" chibi** để không che cảnh quan của bản đồ: bảng "Kênh chung" (cả nút khi thu gọn), bảng trò chuyện riêng,
> danh sách "Người chơi online", thẻ người chơi, hộp lời mời và dòng "Đang chờ {Tên} đồng ý…" trên bản 3D của S26 có nền
> bán trong suốt làm nhòe bản đồ phía sau, góc bo tròn lớn, viền sáng; chữ nằm trên bong bóng / ô mờ đục riêng để vẫn đạt
> tương phản ≥ 4,5:1; giảm độ trong suốt hay tương phản cao → nền đục; chạm vào phần trong suốt không chạm xuống bản đồ
> (REQ-12 mới: AC-12.1 – AC-12.4). (2) 019 V26-48 mở rộng mặt đi được ra **mọi chỗ trên mặt đất tới bìa rừng** và thêm
> mức thu nhỏ nhất **thấy toàn bộ bản đồ** (019 §7): HV khác cũng đi trên bãi cỏ, sân sau, bãi cỏ quanh thị trấn; phần
> kiểm tra vị trí / lộ trình ở hệ thống (NFR-5) dùng mặt đi được mới; NFR-3 nay đo cả ở góc nhìn ban đầu của 019 (mức
> 50 %, tới 50 nhân vật) lẫn ở mức nhỏ nhất (cả 100 nhân vật trong khung nhìn) và khi bảng trong suốt đang mở. Sửa §1,
> NFR-3, NFR-8; thêm REQ-12, §7 – §12 cập nhật. Không AC cũ nào đổi hay bị bỏ. §12 Session 2026-11-05 (V26-48).

Từ V26-45 (module 019), mục "Giải trí" của Học viên (HV) mở **S26** — một thị trấn 3D theo phong cách đường phố, trong
đó nhân vật chibi của chính HV đi bộ trên phố tới chỗ được nhấp / chạm và đi vào các tòa nhà trò chơi. Nhưng mỗi HV vẫn
ở một mình trong thành phố. Stakeholder (canh, 2026-11-05) muốn thành phố **sống như một trò chơi trực tuyến thật**: thấy
nhân vật của các bạn học khác đang online đi lại theo thời gian thực, lại gần nhau thì trò chuyện, và có một kênh chat
chung cho cả thành phố.

Module 020 biến S26 thành **thành phố trực tuyến của workspace**: mọi HV của cùng một workspace đang mở S26 thấy nhau —
nhân vật chibi (011, đúng trang bị đang mặc) với **Họ tên lơ lửng phía trên**, thấy nhau **đi lại theo thời gian thực**
trên cùng lộ trình, và nút **"Đang online: {n}"** mở danh sách người chơi. Khi hai nhân vật **ở gần nhau** (≤ 3 mét bản
đồ), nút **"Trò chuyện"** xuất hiện; chọn nút đó gửi **lời mời**, bên kia **"Đồng ý"** thì cả hai mở **trò chuyện riêng**
— tin nhắn hiện trong bảng và thành bong bóng lời nói trên đầu người gửi, chỉ hai người thấy, **không lưu lại** sau khi
kết thúc. Bảng **"Kênh chung"** là kênh chat của cả thành phố, giữ tin nhắn **24 giờ** (vào thành phố thấy tối đa 50 tin
gần nhất). Từ V26-49 chat chỉ mở khi HV chọn **nút tròn chat** ở góc dưới bên trái bản đồ; từ V26-51 chat là **một
bảng tối như khói** theo hình mẫu của chủ dự án (từ V26-52 trong hơn — khoảng 70 % — để vẫn thấy bản đồ phía sau; từ
V26-99 nền pha sẵn, không nhòe) — thanh thẻ "Kênh chung" | "Trò chuyện với {Tên}", tin của người khác
bên trái có ảnh đại diện chữ cái và tên, tin của mình bên phải trong bong bóng xanh lá —, còn các nút tròn chat, nút
"Trò chuyện" nổi và bong bóng lời nói trên bản đồ là **giọt nước trong suốt**. An toàn tối thiểu cho học viên: **bộ lọc từ cấm** ("***"), **giới hạn tốc độ gửi**, tin 1 – 200 ký tự,
**"Quy tắc trò chuyện"** ở lần vào đầu tiên, **"Chặn"** / **"Bỏ chặn"**; HV bị khóa hoặc xóa bị ngắt ngay. "Máy chủ" là
thành phố của **một workspace**: HV của workspace khác không bao giờ thấy nhau; **Giáo viên (GV) không vào thành phố và
không xem được bất kỳ tin nhắn hay dữ liệu nào của nó**.

## 2. Goals & Success Metrics

| Goal | Metric | Target |
|------|--------|--------|
| Thành phố có người | Tỷ lệ lần mở S26 (workspace có ≥ 20 HV đã kích hoạt, 18:00 – 22:00 giờ Việt Nam) thấy ít nhất một HV khác online | ≥ 30% |
| HV kết nối với nhau | Số lời mời được "Đồng ý" / tổng số lời mời đã gửi, trong 30 ngày sau phát hành | ≥ 40% |
| Kênh chung được dùng | Tỷ lệ HV đã vào thành phố gửi ít nhất một tin "Kênh chung" trong 30 ngày sau phát hành | ≥ 20% |
| Cảm giác thời gian thực | Độ trễ p95 từ lúc một HV chạm đích tới lúc người khác thấy nhân vật đó bắt đầu đi | ≤ 500 ms (NFR-1) |
| An toàn | Số tin nhắn chứa từ thuộc danh sách từ cấm được hiển thị mà không bị thay bằng "***" (kiểm thử) | 0 (AC-5.3) |
| Riêng tư | Số trường dữ liệu thành phố gửi tới HV workspace khác hay GV; số byte nội dung trò chuyện riêng còn lưu ở hệ thống | 0 (NFR-6) |

## 3. Actors & Context

- **Học viên (HV)** — mọi HV đã kích hoạt, không bị khóa của workspace (001), không cần thuộc lớp nào (V15). Vào thành
  phố bằng cách mở S26 (mục "Giải trí" — 019); điện thoại 360–430 px là chính, máy tính dùng chuột / bàn phím. Hiện nay
  HV chỉ thấy bạn học qua S09 (xếp hạng lớp — 008) và S12 (hồ sơ bạn cùng lớp — 011), không có cách nhắn tin nào trong
  ứng dụng.
- **HV khác của cùng workspace** — những người đang mở S26 cùng lúc; là người được thấy, được mời và cùng trò chuyện.
  Không cần học chung lớp.
- **Giáo viên (GV)** — chủ workspace (D1). **Không vào thành phố, không thấy ai online, không đọc tin nhắn "Kênh chung"
  hay trò chuyện riêng, không thấy danh sách chặn** (quyết định cuối của người dùng, §12); không có màn hình GV nào trong
  module này. GV vẫn khóa / xóa / sửa Họ tên HV theo 001 — những thao tác đó có hiệu lực trong thành phố (REQ-10).
- **Hệ thống** — giữ ai đang ở trong thành phố của mỗi workspace, vị trí và lộ trình của họ, chuyển chuyển động, lời mời
  và tin nhắn theo thời gian thực, lọc từ cấm, giới hạn tốc độ, giữ "Kênh chung" 24 giờ, giữ việc chặn và ghi nhận quy tắc.
- **Module 019** — sở hữu S26: bản đồ thành phố, mặt đi được, điểm xuất phát, điểm trước cửa, tốc độ đi, nhân vật của
  chính HV, góc nhìn, danh sách công trình, màn hình lỗi khi 3D không chạy được (V26-96 — không còn bản 2D), giảm chuyển
  động. 020 thêm một lớp lên bản đồ 3D của S26, không đổi hành vi nào của 019.
- **Module 011** — nhân vật chibi của HV (đã lưu, hoặc nhân vật mặc định) và cách vẽ nó; từ V26-106 cả ảnh bìa, ảnh đại
  diện (cùng ảnh mặc định) và dòng lớp "Đang học" (011 AC-15.3) hiện trong hộp "Hồ sơ" của REQ-16.
- **Module 001** — tài khoản HV, Họ tên, phiên đăng nhập, khóa, xóa, A01, A05.

## 4. User Stories

- US-1 (P1): Là HV, tôi muốn thấy nhân vật của các bạn học khác đang online trong thành phố, có tên trên đầu, và thấy họ
  đi lại theo thời gian thực, để thành phố có cảm giác như một trò chơi trực tuyến thật.
  - Why this priority: lõi của yêu cầu; mọi tính năng trò chuyện riêng dựa trên việc thấy nhau và ở gần nhau.
  - Independent test: Minh Anh và Bảo Long (cùng workspace) mở S26 trên hai thiết bị → mỗi người thấy nhân vật của người
    kia ở quảng trường với Họ tên phía trên, "Đang online: 2"; Bảo Long chạm vỉa hè trước "Cửa hàng" → trên máy Minh Anh
    nhân vật Bảo Long bắt đầu đi trong ≤ 500 ms, cùng lộ trình, dừng ở đúng chỗ; Bảo Long chạm "Quay lại" → nhân vật biến
    mất khỏi máy Minh Anh trong ≤ 2 giây, "Đang online: 1". HV Thu Hà của workspace khác mở S26 cùng lúc → không ai thấy Thu Hà.
- US-2 (P1): Là HV, tôi muốn đọc và gửi tin nhắn trong "Kênh chung" của thành phố, để nói chuyện với mọi người đang online.
  - Why this priority: cách trò chuyện đơn giản nhất, không cần lại gần ai.
  - Independent test: Minh Anh mở S26 → không có bảng chat nào mở, chỉ có nút tròn "Kênh chung" ở góc dưới bên trái
    (V26-49); chọn nút → bảng "Kênh chung" mở, cao gần hết cửa sổ, thấy tối đa 50 tin của 24 giờ qua kèm tên và giờ; gõ
    "Chào mọi người!", Enter → tin hiện ở cuối kênh của mọi người đang online trong ≤ 1 giây; "Thu gọn" → về nút tròn;
    Bảo Long gửi 2 tin → huy hiệu "2" trên nút; tin gửi lúc 08:00 hôm qua không còn sau 08:00 hôm nay. (V26-51) Bảng là
    một khung tối (V26-52: trong khoảng 70 % — vẫn nhận ra nhà, phố và nhân vật phía sau; V26-99: nền pha sẵn, không nhòe), đầu bảng là
    thanh thẻ chỉ có thẻ "Kênh chung" (đang chọn), nút "Tùy chọn" và "Thu gọn"; tin
    của Bảo Long ở bên trái với ảnh đại diện "L", dòng nhỏ "Bảo Long · 20:15" và bong bóng xám đậm chữ trắng; tin "Chào
    mọi người!" của Minh Anh ở bên phải trong bong bóng xanh lá chữ tối, chỉ có giờ phía trên, không có chữ "Bạn"; ô nhập
    không có nút biểu tượng cảm xúc; "Tùy chọn" → "Danh sách chặn".
- US-3 (P1): Là HV, tôi muốn khi nhân vật của tôi lại gần một bạn thì mời bạn đó trò chuyện riêng, bạn đồng ý thì hai
  người nhắn tin riêng với nhau, để làm quen và học cùng nhau.
  - Why this priority: yêu cầu trực tiếp của người dùng ("lại gần nhau sẽ hiện tính năng trò chuyện").
  - Independent test: Minh Anh đi tới cạnh Bảo Long → nút "Trò chuyện" nổi cạnh tên Bảo Long → chọn → Minh Anh thấy "Đang
    chờ Bảo Long đồng ý…", Bảo Long thấy "Minh Anh muốn trò chuyện với bạn." → "Đồng ý" → cả hai mở "Trò chuyện với …";
    Minh Anh gửi "你好!" → hiện ở hai bảng và thành bong bóng trên đầu Minh Anh, chỉ hai người thấy; HV thứ ba thấy cả hai
    "Đang bận"; (V26-51) bảng chat của Minh Anh có hai thẻ "Kênh chung" | "Trò chuyện với Bảo Long" (thẻ riêng đang chọn);
    Minh Anh chọn thẻ "Kênh chung" → nội dung đổi ngay, vẫn một bảng; Bảo Long gửi "再见" → huy hiệu "1" trên thẻ riêng,
    bong bóng trên đầu Bảo Long; Minh Anh "Thu gọn" → nút tròn "Kênh chung" và "Trò chuyện với Bảo Long" (huy hiệu "1");
    chọn nút riêng → bảng mở lại ở thẻ riêng; Bảo Long "Tùy chọn" → "Kết thúc" → xác nhận → thẻ riêng của Bảo Long biến
    mất, bảng của Bảo Long ở thẻ "Kênh chung"; Minh Anh thấy "Bảo Long đã rời cuộc trò chuyện." và nút "Đóng"; tải lại
    trang → không còn nội dung.
- US-4 (P1): Là HV, tôi muốn trò chuyện an toàn — biết quy tắc, không thấy từ ngữ thô tục, không bị nhắn dồn dập và chặn
  được người làm phiền.
  - Why this priority: HV là học sinh; GV không kiểm duyệt nên các biện pháp tự động và quyền chặn là bắt buộc.
  - Independent test: lần đầu vào thành phố → hộp "Quy tắc trò chuyện" → "Tôi đã hiểu" (không hiện lại trên thiết bị
    khác); gửi một tin có từ cấm → mọi người thấy "***"; gửi 2 tin trong 1 giây → "Bạn gửi tin nhắn quá nhanh. Vui lòng chờ
    1 giây."; chặn Bảo Long → tin "Kênh chung" của Bảo Long ẩn với Minh Anh, Bảo Long mời Minh Anh → lời mời hết hạn sau 30
    giây mà Minh Anh không thấy gì; "Danh sách chặn" → "Bỏ chặn".
- US-5 (P1): Là HV, tôi muốn thành phố chỉ gồm học viên của giáo viên mình, và GV không đọc được tin nhắn của chúng tôi.
  - Why this priority: cô lập workspace (D1) và quyết định của người dùng về GV (§12).
  - Independent test: HV của hai workspace khác nhau không bao giờ thấy nhau hay tin nhắn của nhau; GV mở S26 → A05;
    không màn hình GV nào có tin nhắn, danh sách online hay danh sách chặn; GV khóa Bảo Long khi đang trong thành phố →
    nhân vật Bảo Long biến mất khỏi máy Minh Anh trong ≤ 2 giây (V26-97; trước đó ≤ 10 giây).
- US-6 (P2): Là HV có mạng chập chờn, tôi muốn thành phố tự kết nối lại và vẫn cho tôi đi lại, vào trò chơi khi mất mạng.
  - Why this priority: mạng di động hay chập chờn; mất kết nối không được làm hỏng bản đồ của 019.
  - Independent test: tắt mạng → "Mất kết nối. Đang kết nối lại…", nhân vật người khác ẩn, "Gửi" tắt, vẫn đi lại được;
    bật mạng → dải thông báo biến mất, người khác hiện lại, tin "Kênh chung" bị lỡ được bổ sung không trùng. (V26-99)
    Chuyển sang ứng dụng khác 20 giây rồi quay lại → nếu kết nối còn, HV vẫn ở trong thành phố suốt lúc đó; nếu đã mất,
    thiết bị kết nối lại ngay khi trang hiện lại, không chờ.
- US-7 (P2): Là HV dùng bàn phím hoặc trình đọc màn hình, tôi muốn dùng đủ "Kênh chung", danh sách người chơi và trò
  chuyện riêng.
  - Why this priority: không loại HV nào (019 REQ-11). Từ V26-96 không còn bản 2D: thiết bị không chạy được 3D thấy màn
    hình lỗi của 019 và không vào thành phố (AC-1.10).
  - Independent test: chỉ dùng bàn phím: "Đang online: 3" → danh sách → "Đi tới" Bảo Long → khi đã ở gần, "Trò chuyện" →
    Bảo Long "Đồng ý" → trò chuyện riêng; Tab tới nút tròn "Kênh chung", Enter mở bảng, Tab tới ô nhập, Enter
    gửi, Esc thu bảng về nút tròn (tiêu điểm về nút); tin mới được trình đọc màn hình đọc lên; (V26-51) mũi tên trái /
    phải chuyển giữa hai thẻ, trình đọc màn hình đọc tin của chính HV kèm "Bạn" và đọc tên đầy đủ của thẻ bị cắt.
- US-8 (P2): (V26-106) Là HV, khi nhân vật của tôi lại gần một bạn trong thành phố, tôi muốn chạm vào bạn đó để xem hồ
  sơ của bạn — ảnh, tên, lớp đang học — và mời bạn trò chuyện ngay từ đó, để biết mình đang nói chuyện với ai.
  - Why this priority: yêu cầu trực tiếp của chủ dự án (V26-106); làm việc làm quen dễ hơn nhưng không thay luồng mời và
    trò chuyện đã có (P1).
  - Independent test: Minh Anh (lớp "HSK 2A") và Bảo Long (lớp "HSK 1B", "HSK 3 Tối" — không học chung lớp nào với Minh
    Anh) mở S26; Minh Anh chạm Bảo Long khi còn cách khoảng 10 mét bản đồ → thẻ người chơi như cũ (Họ tên, "Đi tới",
    "Chặn", "Đóng"), nhân vật của Minh Anh không đi; "Đi tới" → khi đã ở gần, chạm Bảo Long → hộp "Hồ sơ" khung tối: ảnh
    bìa, ảnh đại diện, "Trần Bảo Long", "Đang học: HSK 1B · HSK 3 Tối", "Trò chuyện", "Chặn", "Đóng" — không email, số
    điện thoại, điểm hay xu; "Trò chuyện" → hộp đóng, "Đang chờ Bảo Long đồng ý…" → Bảo Long "Đồng ý" → trò chuyện riêng;
    Minh Anh thu gọn bảng chat, chạm Bảo Long lần nữa → "Hồ sơ" → "Trò chuyện" → bảng chat mở ở thẻ "Trò chuyện với Bảo
    Long", không có lời mời mới; Esc đóng hộp, tiêu điểm về chỗ cũ; Bảo Long rời S26 trong lúc hộp mở → hộp đóng, "Bảo
    Long đã rời thành phố."; HV Thu Hà của workspace khác không bao giờ lấy được hồ sơ của Bảo Long.

## 5. Functional Requirements

### REQ-1: Presence in the city — Người chơi online trong thành phố (S26)

<!-- Story: US-1 · Priority: P1 (AC-1.7, AC-1.11: P2) · Screens: S26 · Sửa 2026-12-04 (V26-96): AC-1.1 chỉ bản 3D; thêm AC-1.10 (3D không chạy được → màn hình lỗi của 019, không ở trong thành phố) · Sửa 2026-12-04 (sau QA 2026-12-03): AC-1.4 không hiện lại sau khi rời, kể cả khi rời lúc đang kết nối; thêm AC-1.9 (phiên kết thúc → rời ngay), AC-1.11 (tên lơ lửng không che nhau) · Sửa 2026-12-05 (V26-99): AC-1.10 màn hình lỗi chỉ khi phục hồi 3D thất bại; thêm AC-1.12 (đang chờ khôi phục ngữ cảnh 3D → vẫn ở trong thành phố, cảnh tiếp tục với nguyên trạng thái) -->

- AC-1.1: WHILE HV đang mở S26 "Giải trí", bản đồ 3D của S26 đang hiển thị (019) và thiết bị có kết nối tới thành phố trực tuyến THE SYSTEM SHALL coi HV đó là đang ở trong thành phố của workspace của HV (sửa 2026-12-04, V26-96: chỉ bản đồ 3D; trước đó: bản 3D hoặc bản 2D).
- AC-1.2: WHILE một HV khác của cùng workspace đang ở trong thành phố THE SYSTEM SHALL hiển thị trên bản đồ 3D của S26 nhân vật chibi của HV đó (nhân vật đã lưu theo 011 với mọi trang bị đang mặc, hoặc nhân vật mặc định của 011) tại vị trí hiện tại của họ, với Họ tên của HV đó lơ lửng ngay phía trên nhân vật và không có vòng đánh dấu dưới chân của 019 AC-12.1.
- AC-1.3: WHEN một HV vào thành phố THE SYSTEM SHALL hiển thị nhân vật của HV đó tại điểm xuất phát của họ theo 019 AC-12.2 trên bản đồ của mọi HV khác đang ở trong thành phố của cùng workspace trong thời gian của NFR-1.
- AC-1.4: WHEN một HV rời S26 bằng một thao tác trong ứng dụng (mở màn hình đang tải, sảnh chờ, Cửa hàng hay màn hình khác, chọn "Quay lại", đăng xuất) THE SYSTEM SHALL bỏ nhân vật của HV đó khỏi bản đồ của mọi HV khác trong ≤ 2 giây và không hiển thị lại nhân vật đó cho tới khi HV mở lại S26 — kể cả khi HV rời S26 trong lúc thiết bị còn đang kết nối vào thành phố (sửa 2026-12-04 sau QA TC-004: không hiện lại).
- AC-1.5: IF thiết bị của một HV đang ở trong thành phố mất kết nối, hoặc thẻ hay trình duyệt đang mở S26 bị đóng THEN THE SYSTEM SHALL bỏ nhân vật của HV đó khỏi bản đồ của mọi HV khác trong ≤ 10 giây.
- AC-1.6: WHILE S26 đang mở và có kết nối THE SYSTEM SHALL hiển thị trên thanh trên của S26 nút "Đang online: {n}", trong đó n là số HV của workspace đang ở trong thành phố kể cả chính HV, cập nhật trong ≤ 2 giây sau mỗi lần có HV vào hoặc rời.
- AC-1.7: IF HV mở S26 ở một thẻ hay thiết bị khác trong khi đang ở trong thành phố THEN THE SYSTEM SHALL chỉ tính và hiển thị HV đó một lần, theo nơi mở sau cùng, và hiển thị ở nơi trước dòng "Bạn đang ở thành phố trên một thẻ hoặc thiết bị khác." kèm nút "Dùng ở đây" (chọn nút đó đưa HV về lại nơi này theo cùng quy tắc).
- AC-1.8: THE SYSTEM SHALL cho nhân vật của HV đi xuyên qua nhân vật của HV khác — nhân vật khác không chặn đường, không đẩy và không làm đổi lộ trình theo 019 AC-12.4.
- AC-1.9: WHEN phiên đăng nhập mà HV đang dùng ở S26 kết thúc trong lúc HV ở trong thành phố — HV đăng xuất (ở thẻ này hay ở thẻ khác của cùng phiên), việc đặt lại hay đổi mật khẩu kết thúc phiên đó, hoặc GV khóa hay xóa tài khoản HV (001) — THE SYSTEM SHALL đưa HV ra khỏi thành phố ngay, không chờ thời gian giữ chỗ khi mất kết nối (AC-9.5): bỏ nhân vật của HV khỏi bản đồ của mọi HV khác và cập nhật "Đang online: {n}" của họ trong ≤ 2 giây, và kết thúc lời mời và cuộc trò chuyện riêng của HV như khi rời thành phố (AC-6.6, AC-7.7) (thêm 2026-12-04, sau QA TC-004).
- AC-1.10: IF S26 không hiển thị được bản đồ 3D và việc phục hồi của 019 thất bại — thiết bị không hiển thị được hình 3D, phần 3D vẫn không tải được sau các lần tự thử lại (sau 0,5 giây rồi 1,5 giây; phần 3D cũ sau một lần phát hành mới thì trang được tải lại một lần), ngữ cảnh 3D bị mất không được trả lại trong 3 giây, hoặc cảnh 3D gặp lỗi khác lúc mở hay khi đang hiển thị — và S26 hiện màn hình lỗi "Không tải được hình 3D" với nút "Về trang chủ" của 019 (019 AC-11.7, V26-96; mỗi lần hiện được 019 ghi nhật ký kèm lý do, không có dữ liệu cá nhân) THEN THE SYSTEM SHALL không coi HV là đang ở trong thành phố (lỗi xảy ra khi HV đang ở trong thành phố: HV rời thành phố như AC-1.4): nhân vật của HV không hiện và không được tính trong "Đang online: {n}" trên thiết bị của HV khác, và màn hình lỗi đó không hiển thị "Đang online: {n}", nút tròn chat, bảng chat, nhân vật của HV khác, hộp lời mời hay bất kỳ phần nào khác của thành phố trực tuyến (thêm 2026-12-04, V26-96 — không còn bản 2D của thành phố; sửa 2026-12-05, V26-99: màn hình lỗi — và việc rời thành phố — chỉ khi phục hồi thất bại; trước đó: ngay khi phần 3D không tải được hay mất ngữ cảnh 3D).
- AC-1.11: WHEN tên lơ lửng của một HV khác (cùng nút "Trò chuyện" nổi cạnh nó, nếu có) sẽ che một phần tên lơ lửng của một HV khác đứng gần cạnh dưới màn hình hơn THE SYSTEM SHALL nâng tên đó lên ngay phía trên tên kia, để khi tới 9 HV khác đứng cùng một chỗ (ví dụ cùng ở điểm xuất phát) không tên lơ lửng nào che tên nào và mỗi tên cùng nút "Trò chuyện" nổi của nó nhìn thấy được và chọn được (thêm 2026-12-04, sau QA 2026-12-03; trước đó tên lơ lửng được phép chồng nhau).
- AC-1.12: WHILE S26 đang chờ trình duyệt trả lại ngữ cảnh 3D bị mất (tối đa 3 giây, 019 hiện "Đang tải lại hình…" sau 1 giây — V26-99) THE SYSTEM SHALL giữ HV ở trong thành phố như trước khi mất — nhân vật của HV vẫn hiện và được tính trong "Đang online: {n}" trên thiết bị của HV khác, kết nối, lời mời đang chờ, cuộc trò chuyện riêng, nội dung bảng chat và nội dung đang nhập được giữ — và khi ngữ cảnh được trả lại trong thời gian đó cho cảnh tiếp tục với nguyên trạng thái của thành phố: nhân vật của HV khác ở vị trí hiện tại của họ (kể cả những lần đi và những HV vào / rời trong lúc mất), bảng chat, nút tròn chat và "Đang online: {n}" như trước, không vào lại thành phố và không hiện lại hộp "Quy tắc trò chuyện" (thêm 2026-12-05, V26-99).

### REQ-2: Live movement — Thấy người khác di chuyển theo thời gian thực (S26)

<!-- Story: US-1 · Priority: P1 (AC-2.4, AC-2.5: P2) · Screens: S26 · Sửa 2026-12-03 (V26-95, theo V26-86): AC-2.4 — chỉ giảm chuyển động làm nhân vật HV khác tới thẳng đích; thêm AC-2.5 (thiết bị chậm vẫn cho nhân vật HV khác đi từ từ) · Sửa 2026-12-05 (V26-99): AC-2.5 không còn chế độ đứng yên khi chậm — chất lượng hình thích ứng; thêm AC-2.6 (gộp lệnh đi ≤ 5 lần / giây, đích sau cùng thắng) -->

- AC-2.1: WHEN một HV khác trong thành phố cho nhân vật của họ đi tới một đích (019 REQ-12) THE SYSTEM SHALL hiển thị nhân vật đó trên bản đồ của mọi HV khác đang ở trong thành phố đi theo cùng lộ trình, cùng tốc độ, với hoạt ảnh bước đi và quay mặt theo hướng đi, bắt đầu trong thời gian của NFR-1, rồi dừng đứng đúng tại đích của họ.
- AC-2.2: WHEN HV vào thành phố trong lúc một HV khác đang đi THE SYSTEM SHALL hiển thị nhân vật đó ở vị trí hiện tại trên lộ trình của họ và cho nó đi tiếp tới đích, không bắt đầu lại từ đầu lộ trình.
- AC-2.3: WHILE một HV khác đứng yên THE SYSTEM SHALL hiển thị nhân vật của họ ở cùng một vị trí trên bản đồ của mọi HV đang ở trong thành phố, lệch nhau không quá 0,5 mét bản đồ (§7).
- AC-2.4: WHILE thiết bị của HV yêu cầu giảm chuyển động (019 AC-11.5) THE SYSTEM SHALL hiển thị nhân vật của HV khác tới thẳng đích của họ, không có hoạt ảnh bước đi hay chuyển động chờ — đây là trường hợp duy nhất nhân vật của HV khác tới thẳng đích (Sửa 2026-12-03, V26-95 theo V26-86; trước đó: không nói rõ trường hợp duy nhất).
- AC-2.5: WHILE thiết bị của HV chạy S26 chậm — S26 hạ chất lượng hình theo 019 (độ phân giải vẽ, độ nét bóng, tần số vẽ vật trang trí — V26-99; chế độ dừng chuyển động trang trí khi chậm của 019 AC-11.6 cũ không còn) — và thiết bị không yêu cầu giảm chuyển động THE SYSTEM SHALL vẫn hiển thị nhân vật của HV khác đi từ từ theo lộ trình của họ như AC-2.1 — cùng tốc độ, có hoạt ảnh bước đi, qua các vị trí trung gian của lộ trình —, không bao giờ cho nhân vật đó nhảy thẳng tới đích hay bỏ hoạt ảnh bước đi vì thiết bị chậm (thêm 2026-12-03, V26-95 theo V26-86; sửa 2026-12-05, V26-99: "thiết bị chậm" là chất lượng hình thích ứng thay việc dừng chuyển động trang trí).
- AC-2.6: WHEN một HV trong thành phố đổi đích của nhân vật mình nhiều lần trong thời gian ngắn (chạm liên tiếp, "Đi tới", "Chỉ đường") THE SYSTEM SHALL áp dụng cho HV đó nhiều nhất 5 lần đi mỗi giây, mỗi lần cách lần trước ≥ 200 ms, trong đó yêu cầu đến trong khoảng cách đó thay mọi yêu cầu trước còn chờ và được áp dụng khi hết khoảng — đích sau cùng luôn thắng —, không báo lỗi hay dòng nào cho HV, và trên bản đồ của mọi HV khác nhân vật đó đi tới rồi dừng đúng tại đích sau cùng của HV (thêm 2026-12-05, V26-99).

### REQ-3: Player card and online list — Thẻ người chơi và danh sách "Người chơi online"

<!-- Story: US-3, US-7 · Priority: P1 (AC-3.3, AC-3.5: P2) · Screens: S26 · Sửa 2026-12-09 (V26-106): AC-3.1 thẻ người chơi chỉ mở khi HV kia chưa ở gần — ở gần thì hộp "Hồ sơ" của REQ-16 mở thay -->

- AC-3.1: WHEN HV chạm hoặc nhấp nhân vật hay tên lơ lửng của một HV khác mà không kéo quá 10 px, trong lúc nhân vật đó chưa ở gần nhân vật của HV (§7), THE SYSTEM SHALL không đổi đích của nhân vật mình và mở thẻ người chơi của HV đó gồm Họ tên, nút "Trò chuyện" khi được phép theo AC-6.1, nút "Đi tới" khi hai nhân vật chưa ở gần (§7), nhãn "Đang bận" khi HV đó đang bận (AC-6.7), nút "Chặn" và nút "Đóng" — khi nhân vật đó đã ở gần thì hộp "Hồ sơ" của AC-16.1 mở thay cho thẻ này (sửa 2026-12-09, V26-106; trước đó thẻ người chơi mở ở mọi khoảng cách).
- AC-3.2: WHEN HV chọn "Đang online: {n}" THE SYSTEM SHALL mở danh sách "Người chơi online" gồm mọi HV khác đang ở trong thành phố của workspace, mỗi dòng có Họ tên, nhãn "Ở gần" khi nhân vật của họ ở gần (§7), nhãn "Đang bận" khi họ đang bận, và các nút "Trò chuyện", "Đi tới", "Chặn" theo cùng quy tắc của AC-3.1, xếp người ở gần trước rồi theo Họ tên từ A đến Z.
- AC-3.3: IF không có HV nào khác đang ở trong thành phố THEN THE SYSTEM SHALL hiển thị trong danh sách "Người chơi online" dòng "Chưa có ai khác trong thành phố."
- AC-3.4: WHEN HV chọn "Đi tới" THE SYSTEM SHALL đóng thẻ người chơi hoặc danh sách và cho nhân vật của HV đi tới điểm của mặt đi được (019 §7) gần nhân vật của HV kia nhất tại lúc chọn, theo 019 AC-12.3.
- AC-3.5: WHILE thẻ người chơi hoặc danh sách "Người chơi online" đang mở THE SYSTEM SHALL cập nhật nhãn và nút trong ≤ 1 giây khi khoảng cách, trạng thái bận hay sự có mặt của HV kia thay đổi, và đóng thẻ người chơi kèm dòng "{Tên} đã rời thành phố." khi HV kia rời thành phố.

### REQ-4: Global channel — Kênh chung (S26)

<!-- Story: US-2 · Priority: P1 (AC-4.6, AC-4.7: P2) · Screens: S26 · Sửa 2026-11-06 (V26-49): AC-4.1, AC-4.2 nút tròn, không bảng nào mở sẵn; AC-4.6 huy hiệu; thêm AC-4.11, AC-4.12 mở / thu gọn · Sửa 2026-11-06 (V26-51): AC-4.1 bảng chat có thanh thẻ, "Danh sách chặn" trong menu "Tùy chọn"; AC-4.3 ảnh đại diện + Họ tên cho tin của người khác, không còn chữ "Bạn"; AC-4.6 huy hiệu cả trên thẻ; AC-4.11 mở ở thẻ "Kênh chung", tiêu điểm vào thẻ (bỏ vế "thu gọn bảng riêng" — khi bảng chat mở không có nút tròn nào, AC-13.8); AC-4.12 thu gọn bảng chat về các nút tròn · Sửa 2026-12-04 (V26-96): AC-4.1, AC-4.2 chỉ bản đồ 3D (bỏ bản 2D) -->

- AC-4.1: THE SYSTEM SHALL hiển thị trên bản đồ 3D của S26 nút tròn "Kênh chung" — biểu tượng bong bóng chat, tên đọc được "Kênh chung" và chú thích "Kênh chung" khi di chuột qua hoặc khi nút có tiêu điểm bàn phím — ở góc dưới bên trái của S26 (§7 "Nút tròn chat"), và bảng "Kênh chung" mở từ nút đó — bảng chat (§7 "Bảng chat") với thẻ "Kênh chung" được chọn —, chung cho mọi HV đang ở trong thành phố của workspace, gồm thanh thẻ có nút "Tùy chọn" và nút "Thu gọn" (AC-13.1), dòng "Tin nhắn Kênh chung được giữ 24 giờ.", danh sách tin nhắn, ô nhập có gợi ý "Nhập tin nhắn…", bộ đếm "{n}/200" và nút "Gửi" (AC-13.7), và mục "Danh sách chặn" trong menu "Tùy chọn" (AC-13.3) (sửa 2026-12-04, V26-96: trước đó "bản 3D và bản 2D").
- AC-4.2: WHEN S26 mở THE SYSTEM SHALL không mở bảng chat nào — "Kênh chung" chỉ hiện là nút tròn "Kênh chung" (AC-4.1) — ở mọi chiều rộng cửa sổ, bất kể HV đã để bảng mở hay thu gọn ở những lần mở S26 trước trên thiết bị đó (sửa 2026-12-04, V26-96: bỏ "trên bản 3D và bản 2D").
- AC-4.3: WHEN HV vào thành phố THE SYSTEM SHALL hiển thị trong "Kênh chung" tối đa 50 tin nhắn mới nhất của workspace được gửi trong 24 giờ trước đó, cũ trước mới sau, mỗi tin gồm nội dung và giờ gửi dạng HH:mm theo giờ Việt Nam (kèm ngày dạng dd/MM khi tin được gửi trước ngày hiện tại theo giờ Việt Nam), tin của HV khác kèm ảnh đại diện và Họ tên người gửi (AC-13.4), tin của chính HV không có tên nhìn thấy được (AC-13.5).
- AC-4.4: IF không có tin nhắn nào của workspace trong 24 giờ qua THEN THE SYSTEM SHALL hiển thị trong "Kênh chung" dòng "Chưa có tin nhắn nào trong 24 giờ qua. Hãy chào mọi người!"
- AC-4.5: WHEN HV gửi một tin nhắn hợp lệ (REQ-5) bằng nút "Gửi" hoặc phím Enter THE SYSTEM SHALL xóa ô nhập của người gửi và thêm tin nhắn vào cuối "Kênh chung" của mọi HV đang ở trong thành phố của workspace — trừ HV đã chặn người gửi (AC-8.4) — trong thời gian của NFR-1 và theo cùng một thứ tự cho mọi HV.
- AC-4.6: WHILE bảng "Kênh chung" không mở — bảng chat thu gọn, hoặc mở với thẻ "Trò chuyện với {Tên}" được chọn — THE SYSTEM SHALL hiển thị trên nút tròn "Kênh chung" (khi bảng chat thu gọn) hoặc trên thẻ "Kênh chung" (khi bảng chat mở ở thẻ kia) một huy hiệu với số tin nhắn "Kênh chung" của HV khác nhận được kể từ lúc S26 mở hoặc từ lúc thẻ "Kênh chung" thôi được chọn lần gần nhất (bảng chat được thu gọn hay chuyển sang thẻ kia) — không tính các tin đã có khi vào thành phố (AC-4.3) và tin bị ẩn theo AC-8.4; không hiển thị huy hiệu khi số đó là 0; từ 100 tin trở lên hiển thị "99+" — và đặt số đó về 0 khi bảng chat mở với thẻ "Kênh chung" được chọn.
- AC-4.7: WHILE HV đang xem tin nhắn cũ hơn (đã cuộn lên khỏi cuối danh sách) THE SYSTEM SHALL không tự cuộn khi có tin nhắn mới mà hiển thị nút "Có tin nhắn mới" đưa danh sách về tin mới nhất khi được chọn, và khi HV đang ở cuối danh sách thì tự cuộn tới tin mới.
- AC-4.8: THE SYSTEM SHALL xóa vĩnh viễn mỗi tin nhắn "Kênh chung" khi tin đó tròn 24 giờ kể từ lúc gửi và không hiển thị cho bất kỳ ai tin nhắn cũ hơn 24 giờ, kể cả trong bảng của HV đã mở S26 từ trước.
- AC-4.9: THE SYSTEM SHALL chỉ hiển thị tin nhắn "Kênh chung" trong bảng "Kênh chung" và không hiển thị chúng thành bong bóng lời nói trên đầu nhân vật.
- AC-4.10: IF không tải được "Kênh chung" THEN THE SYSTEM SHALL hiển thị trong bảng dòng "Không tải được Kênh chung." kèm nút "Thử lại" và vẫn cho dùng bản đồ, nhân vật và danh sách "Người chơi online".
- AC-4.11: WHEN HV chọn nút tròn "Kênh chung" THE SYSTEM SHALL mở bảng chat (kích thước theo NFR-9) với thẻ "Kênh chung" được chọn, cuộn tới tin nhắn mới nhất và đặt tiêu điểm vào thẻ "Kênh chung" (không mở bàn phím ảo).
- AC-4.12: WHEN HV chọn nút "Thu gọn" của bảng chat, hoặc nhấn phím Esc khi tiêu điểm ở trong bảng chat và menu "Tùy chọn" không mở, trong lúc thẻ "Kênh chung" đang được chọn THE SYSTEM SHALL đóng bảng chat về các nút tròn chat — nút tròn "Kênh chung" và, khi HV đang có cuộc trò chuyện riêng, nút tròn "Trò chuyện với {Tên}" (AC-7.9) —, giữ nguyên nội dung đang nhập của mỗi thẻ cho lần mở bảng sau trong cùng lần mở S26 và đặt tiêu điểm vào nút tròn "Kênh chung".

### REQ-5: Message rules — Quy tắc tin nhắn (Kênh chung và trò chuyện riêng)

<!-- Story: US-2, US-4 · Priority: P1 · Screens: S26 -->

- AC-5.1: THE SYSTEM SHALL cho ô nhập của "Kênh chung" và của trò chuyện riêng nhận tối đa 200 ký tự (§7; phần dán dài hơn bị cắt ở ký tự thứ 200), cập nhật bộ đếm "{n}/200" theo từng ký tự và tắt nút "Gửi" khi nội dung sau khi bỏ khoảng trắng đầu và cuối là rỗng.
- AC-5.2: IF hệ thống nhận một tin nhắn rỗng sau khi bỏ khoảng trắng đầu và cuối hoặc dài hơn 200 ký tự THEN THE SYSTEM SHALL từ chối tin nhắn, không chuyển tới ai và hiển thị cho người gửi "Tin nhắn phải có từ 1 đến 200 ký tự."
- AC-5.3: WHEN một tin nhắn chứa từ hoặc cụm từ thuộc danh sách từ cấm (§7) THE SYSTEM SHALL thay mỗi từ hoặc cụm từ đó bằng "***" — không phân biệt chữ hoa thường, có dấu hay không dấu — trước khi chuyển tin tới bất kỳ ai (kể cả người gửi) và trước khi lưu, và hiển thị cho người gửi "Một số từ không phù hợp đã được thay bằng ***."
- AC-5.4: IF một HV gửi tin nhắn khi chưa qua 1 giây kể từ tin được nhận trước đó của HV, hoặc khi HV đã có 20 tin được nhận trong 60 giây gần nhất (tính chung "Kênh chung" và trò chuyện riêng) THEN THE SYSTEM SHALL từ chối tin nhắn, giữ nội dung trong ô nhập và hiển thị "Bạn gửi tin nhắn quá nhanh. Vui lòng chờ {s} giây." với s là số giây, làm tròn lên, tới khi gửi lại được.
- AC-5.5: THE SYSTEM SHALL hiển thị nội dung tin nhắn đúng như văn bản thuần sau khi lọc — không định dạng, không biến địa chỉ web thành liên kết bấm được, không hiển thị hình ảnh hay mã nhúng — và giữ nguyên chữ Hán, pinyin có dấu, tiếng Việt có dấu, biểu tượng cảm xúc và khoảng trắng bên trong tin.
- AC-5.6: IF một tin nhắn không gửi được vì mất kết nối hay lỗi hệ thống THEN THE SYSTEM SHALL giữ nội dung trong ô nhập, không hiển thị tin nhắn như đã gửi và hiển thị "Không gửi được tin nhắn. Vui lòng thử lại."

### REQ-6: Private chat invitation — Lời mời trò chuyện riêng khi ở gần

<!-- Story: US-3 · Priority: P1 · Screens: S26 · Sửa 2026-12-04: AC-6.6 "Lời mời đã bị hủy." trong ≤ 2 giây (sau QA TC-039) và ngoại lệ khi người được mời chặn người mời (V26-97 Q3); AC-6.8 bỏ ngoại lệ bản 2D (V26-96); thêm AC-6.9 hộp lời mời không chặn bản đồ (sau QA TC-039) -->

- AC-6.1: WHILE nhân vật của một HV khác ở gần nhân vật của HV (§7), cả hai không bận (AC-6.7) và HV chưa chặn HV đó THE SYSTEM SHALL hiển thị nút "Trò chuyện" nổi cạnh tên lơ lửng của HV đó (cho tối đa 3 HV ở gần nhất), trên thẻ người chơi và trong danh sách "Người chơi online", và bỏ nút nổi đó trong ≤ 1 giây khi một trong các điều kiện này không còn đúng.
- AC-6.2: WHEN HV chọn "Trò chuyện" cho một HV khác THE SYSTEM SHALL gửi lời mời, hiển thị cho người mời dòng "Đang chờ {Tên} đồng ý…" kèm nút "Hủy lời mời", và hiển thị cho người được mời trong thời gian của NFR-1 hộp "{Tên} muốn trò chuyện với bạn." kèm nút "Đồng ý" và "Từ chối".
- AC-6.3: WHEN người được mời chọn "Đồng ý" trong vòng 30 giây kể từ lúc lời mời được gửi THE SYSTEM SHALL mở cuộc trò chuyện riêng giữa hai HV cho cả hai bên theo REQ-7, kể cả khi hai nhân vật đã đi xa nhau từ lúc mời.
- AC-6.4: WHEN người được mời chọn "Từ chối" THE SYSTEM SHALL đóng lời mời ở cả hai bên và hiển thị cho người mời "{Tên} đã từ chối lời mời."
- AC-6.5: IF người được mời không trả lời trong 30 giây kể từ lúc lời mời được gửi THEN THE SYSTEM SHALL đóng lời mời ở cả hai bên, hiển thị cho người mời "Lời mời đã hết hạn." và coi mọi lần "Đồng ý" đến sau đó là không còn hiệu lực.
- AC-6.6: IF người mời chọn "Hủy lời mời", hoặc người mời hay người được mời rời thành phố (AC-1.4, AC-1.5, AC-1.9, AC-1.10, AC-10.5) trước khi lời mời được trả lời THEN THE SYSTEM SHALL đóng lời mời ở cả hai bên và hiển thị cho bên còn lại (nếu còn ở trong thành phố) "Lời mời đã bị hủy." trong ≤ 2 giây kể từ lúc hủy hay lúc HV đó rời thành phố — trừ khi lời mời đóng vì người được mời chặn người mời (AC-8.6): khi đó lời mời đóng im lặng với người mời, không có dòng "Lời mời đã bị hủy." hay dòng nào khác, theo AC-8.5 (sửa 2026-12-04: ≤ 2 giây sau QA TC-039; ngoại lệ chặn theo V26-97 Q3).
- AC-6.7: WHILE một HV đang trong một cuộc trò chuyện riêng hoặc có một lời mời đang chờ (đã gửi hay đã nhận) THE SYSTEM SHALL coi HV đó là đang bận: hiển thị nhãn "Đang bận" thay cho nút "Trò chuyện" của HV đó với mọi HV khác và tắt mọi nút "Trò chuyện" trên thiết bị của chính HV đó.
- AC-6.8: IF hệ thống nhận một lời mời tới HV đang bận, tới HV đã rời thành phố, hoặc khi hai nhân vật không ở gần (§7) THEN THE SYSTEM SHALL không gửi lời mời và hiển thị cho người mời tương ứng "{Tên} đang bận. Hãy thử lại sau.", "{Tên} đã rời thành phố." hoặc "Hãy đến gần {Tên} hơn để trò chuyện." (sửa 2026-12-04, V26-96: bỏ ngoại lệ "người mời dùng bản 2D")
- AC-6.9: WHILE hộp "{Tên} muốn trò chuyện với bạn." đang hiện cho người được mời THE SYSTEM SHALL vẫn cho người đó dùng phần S26 nằm ngoài hộp như khi không có hộp — chạm bản đồ để đi, chọn công trình, kéo, phóng to thu nhỏ, chọn "Quay lại" — mà không phải trả lời trước và không làm tối phần bản đồ phía sau hộp, trong đó rời thành phố như vậy hủy lời mời theo AC-6.6 (thêm 2026-12-04, sau QA TC-039).

### REQ-7: Private chat — Trò chuyện riêng

<!-- Story: US-3 · Priority: P1 (AC-7.11: P2) · Screens: S26 · Sửa 2026-11-06 (V26-49): AC-7.5 đọc Kênh chung bằng cách chuyển bảng; thêm AC-7.9 – AC-7.12 thu gọn về nút tròn, mở lại, huy hiệu, một bảng chat một lúc · Sửa 2026-11-06 (V26-51): AC-7.1 thẻ "Trò chuyện với {Tên}" trong bảng chat, "Chặn" / "Kết thúc" trong menu "Tùy chọn"; AC-7.2 không còn chữ "Bạn", ảnh đại diện + Họ tên cho tin của bên kia; AC-7.5 chuyển sang thẻ "Kênh chung"; AC-7.6 bỏ thẻ, bảng ở lại thẻ "Kênh chung", nút "Đóng" dưới dòng "đã rời"; AC-7.9 – AC-7.11 thẻ thay bảng thứ hai, huy hiệu cả trên thẻ; AC-7.12 một bảng chat, thẻ mới được chọn khi cuộc trò chuyện bắt đầu -->

- AC-7.1: WHEN cuộc trò chuyện riêng mở THE SYSTEM SHALL hiển thị cho mỗi bên bảng "Trò chuyện với {Tên}" (Tên của bên kia) — thêm thẻ "Trò chuyện với {Tên}" vào thanh thẻ của bảng chat và mở bảng chat với thẻ đó được chọn (AC-7.12) — gồm dòng "Cuộc trò chuyện này không được lưu lại.", danh sách tin nhắn, ô nhập, bộ đếm "{n}/200", nút "Gửi", các mục "Chặn" và "Kết thúc" trong menu "Tùy chọn" (AC-13.3), và đặt tiêu điểm vào ô nhập.
- AC-7.2: WHEN một bên gửi một tin nhắn hợp lệ (REQ-5) trong cuộc trò chuyện riêng THE SYSTEM SHALL thêm tin nhắn vào bảng của cả hai bên kèm giờ dạng HH:mm theo giờ Việt Nam — ở bảng của người gửi là tin của chính HV, không có tên nhìn thấy được (AC-13.5), ở bảng của bên kia kèm ảnh đại diện và Họ tên người gửi (AC-13.4) — trong thời gian của NFR-1.
- AC-7.3: WHEN một bên gửi một tin nhắn hợp lệ trong cuộc trò chuyện riêng THE SYSTEM SHALL hiển thị tin đó trong bong bóng lời nói phía trên nhân vật của người gửi, chỉ trên bản đồ của hai người trong cuộc, trong 5 giây hoặc tới tin nhắn kế tiếp của người đó, cắt ở 60 ký tự đầu kèm "…" khi tin dài hơn.
- AC-7.4: THE SYSTEM SHALL không chuyển nội dung, bong bóng hay danh tính người cùng trò chuyện của một cuộc trò chuyện riêng tới thiết bị của bất kỳ ai ngoài hai HV trong cuộc; người khác chỉ thấy nhãn "Đang bận" của hai HV đó.
- AC-7.5: WHILE cuộc trò chuyện riêng đang diễn ra (bảng của nó mở hay thu gọn) THE SYSTEM SHALL giữ cuộc trò chuyện khi hai nhân vật đi xa nhau ở bất kỳ khoảng cách nào trong thành phố, và vẫn cho mỗi bên đi lại, kéo, phóng to thu nhỏ, đọc và gửi tin nhắn "Kênh chung" — bằng cách chọn thẻ "Kênh chung" của bảng chat (AC-13.2) hoặc, khi bảng chat đang thu gọn, nút tròn "Kênh chung" (AC-4.11).
- AC-7.6: WHEN một bên chọn "Kết thúc" (menu "Tùy chọn") và xác nhận "Kết thúc trò chuyện với {Tên}? Tin nhắn sẽ không được lưu lại." (nút "Kết thúc" và "Ở lại") THE SYSTEM SHALL trên thiết bị của bên đó bỏ thẻ "Trò chuyện với {Tên}" và nút tròn của nó — bảng chat đang mở thì vẫn mở với thẻ "Kênh chung" được chọn và tiêu điểm vào thẻ đó — và xóa nội dung cuộc trò chuyện, và trên thiết bị của bên kia hiển thị trong thẻ của cuộc trò chuyện dòng "{Tên} đã rời cuộc trò chuyện.", tắt ô nhập và nút "Gửi", bỏ mục "Kết thúc" khỏi menu "Tùy chọn" và hiển thị nút "Đóng" ngay dưới dòng đó (chọn "Đóng" bỏ thẻ và nút tròn của cuộc trò chuyện như ở bên đã kết thúc).
- AC-7.7: WHEN một bên của cuộc trò chuyện riêng rời thành phố (AC-1.4, AC-1.5) hoặc bị ngắt (AC-10.5, AC-10.6) THE SYSTEM SHALL kết thúc cuộc trò chuyện cho bên còn lại như phần bên kia của AC-7.6.
- AC-7.8: THE SYSTEM SHALL không lưu nội dung tin nhắn trò chuyện riêng ở hệ thống sau khi đã chuyển tới hai bên, và không hiển thị lại nội dung đó sau khi bảng đã đóng, sau khi tải lại trang hay trên thiết bị khác.
- AC-7.9: WHEN HV chọn nút "Thu gọn" của bảng chat, hoặc nhấn phím Esc khi tiêu điểm ở trong bảng chat và menu "Tùy chọn" không mở, trong lúc thẻ "Trò chuyện với {Tên}" đang được chọn THE SYSTEM SHALL đóng bảng chat về các nút tròn chat — nút tròn "Kênh chung" và ngay bên phải nó một nút tròn có biểu tượng bong bóng chat và tên đọc được "Trò chuyện với {Tên}" (§7 "Nút tròn chat") —, ở mọi chiều rộng cửa sổ, giữ cuộc trò chuyện, các tin đã hiển thị và nội dung đang nhập của mỗi thẻ, đặt tiêu điểm vào nút tròn "Trò chuyện với {Tên}", và giữ nút tròn đó (khi bảng chat thu gọn) cùng thẻ đó (khi bảng chat mở) cho tới khi cuộc trò chuyện kết thúc với HV (AC-7.6, AC-8.6) hoặc HV chọn "Đóng" sau khi bên kia đã rời (AC-7.6, AC-7.7).
- AC-7.10: WHEN HV chọn nút tròn "Trò chuyện với {Tên}" THE SYSTEM SHALL mở bảng chat với thẻ "Trò chuyện với {Tên}" được chọn, với mọi tin của cuộc trò chuyện đã nhận trên thiết bị (kể cả tin tới trong lúc thẻ đó không được chọn), cuộn tới tin mới nhất và đặt tiêu điểm vào thẻ đó (không mở bàn phím ảo).
- AC-7.11: WHILE bảng "Trò chuyện với {Tên}" không mở — bảng chat thu gọn, hoặc mở với thẻ "Kênh chung" được chọn — THE SYSTEM SHALL hiển thị trên nút tròn "Trò chuyện với {Tên}" (khi bảng chat thu gọn) hoặc trên thẻ "Trò chuyện với {Tên}" (khi bảng chat mở ở thẻ kia) một huy hiệu với số tin nhắn của bên kia nhận được kể từ lúc thẻ đó thôi được chọn, trong đó dòng "{Tên} đã rời cuộc trò chuyện." (AC-7.6, AC-7.7) tính là 1 — không hiển thị huy hiệu khi số đó là 0; từ 100 trở lên hiển thị "99+" — và đặt số đó về 0 khi bảng chat mở với thẻ đó được chọn.
- AC-7.12: WHEN cuộc trò chuyện riêng bắt đầu (AC-7.1) trong lúc bảng chat đang mở với thẻ "Kênh chung" được chọn hoặc đang thu gọn THE SYSTEM SHALL mở bảng chat với thẻ "Trò chuyện với {Tên}" mới được chọn — không mở bảng thứ hai — và thôi chọn thẻ "Kênh chung" (giữ nội dung đang nhập và bắt đầu đếm huy hiệu của nó — AC-4.6), để ở mọi chiều rộng cửa sổ chỉ có một bảng chat với nhiều nhất một thẻ được chọn.

### REQ-8: Chat rules and blocking — Quy tắc trò chuyện và chặn

<!-- Story: US-4 · Priority: P1 · Screens: S26 · Sửa 2026-12-04: AC-8.4 không có nút "Trò chuyện" nào, kể cả nút tắt, cho người bị chặn (sau QA TC-053); AC-8.6 lời mời của người bị chặn đóng im lặng (V26-97 Q3) -->

- AC-8.1: WHEN HV vào thành phố khi chưa từng chọn "Tôi đã hiểu" với tài khoản đó THE SYSTEM SHALL hiển thị hộp "Quy tắc trò chuyện" với nội dung nguyên văn của §7 và nút "Tôi đã hiểu", và tắt việc gửi tin nhắn và lời mời của HV cho tới khi HV chọn "Tôi đã hiểu".
- AC-8.2: WHEN HV chọn "Tôi đã hiểu" THE SYSTEM SHALL ghi nhận cho tài khoản HV, đóng hộp và không hiển thị lại hộp "Quy tắc trò chuyện" cho HV đó trên bất kỳ thiết bị nào.
- AC-8.3: WHEN HV chọn "Chặn" cho một HV khác (trên thẻ người chơi, trong danh sách "Người chơi online", trong bảng trò chuyện riêng hoặc từ tên người gửi của một tin nhắn "Kênh chung") và xác nhận "Chặn {Tên}? Bạn sẽ không nhận lời mời trò chuyện và không thấy tin nhắn Kênh chung của người này nữa." (nút "Chặn" và "Hủy") THE SYSTEM SHALL ghi nhận việc chặn cho tài khoản HV, giữ nó qua mọi lần đăng nhập và thiết bị, và hiển thị "Đã chặn {Tên}."
- AC-8.4: WHILE HV đã chặn một HV khác THE SYSTEM SHALL ẩn khỏi "Kênh chung" của HV mọi tin nhắn của người bị chặn (cả tin đã hiển thị và tin mới), không hiển thị nút "Trò chuyện" cho người bị chặn ở bất kỳ đâu trên thiết bị của HV — không có nút nổi, không có trên thẻ người chơi hay trong danh sách "Người chơi online", kể cả ở dạng tắt —, và không chuyển tới HV lời mời nào của người bị chặn (sửa 2026-12-04 sau QA TC-053: rõ "kể cả ở dạng tắt").
- AC-8.5: THE SYSTEM SHALL không cho người bị chặn biết mình bị chặn: lời mời của người bị chặn tới người đã chặn được xử lý như không được trả lời (AC-6.5), tin nhắn "Kênh chung" của người bị chặn vẫn hiển thị với mọi HV khác, và nhân vật của hai bên vẫn hiển thị với nhau.
- AC-8.6: WHEN HV chặn người đang trò chuyện riêng với mình hoặc người có lời mời đang chờ với mình THE SYSTEM SHALL kết thúc cuộc trò chuyện như AC-7.6 hoặc đóng lời mời như AC-6.6 — khi người bị chặn là người đã mời HV, lời mời đóng im lặng với người đó (không có "Lời mời đã bị hủy." hay dòng nào khác — AC-8.5); khi người bị chặn là người HV đã mời, người đó thấy "Lời mời đã bị hủy." như khi HV chọn "Hủy lời mời" (sửa 2026-12-04, V26-97 Q3).
- AC-8.7: WHEN HV chọn "Danh sách chặn" THE SYSTEM SHALL hiển thị Họ tên của mọi HV mình đã chặn, người chặn gần nhất trước, mỗi người kèm nút "Bỏ chặn", hoặc dòng "Bạn chưa chặn ai." khi danh sách trống.
- AC-8.8: WHEN HV chọn "Bỏ chặn" cho một người THE SYSTEM SHALL bỏ việc chặn, hiển thị "Đã bỏ chặn {Tên}." và từ đó hiển thị lại các tin nhắn "Kênh chung" còn trong 24 giờ của người đó và cho phép lời mời giữa hai bên.

### REQ-9: Connection — Mất kết nối và kết nối lại

<!-- Story: US-6 · Priority: P2 · Screens: S26 · Sửa 2026-12-05 (V26-99): AC-9.1 – AC-9.6 giữ nguyên; thêm AC-9.7 (thử lại giãn dần có ngẫu nhiên), AC-9.8 (trình duyệt báo mất mạng), AC-9.9 (trang ẩn / đóng băng), AC-9.10 (một kết nối mỗi trang) -->

- AC-9.1: IF thiết bị mất kết nối tới thành phố trực tuyến trong khi S26 đang mở THEN THE SYSTEM SHALL trong ≤ 3 giây hiển thị dải thông báo "Mất kết nối. Đang kết nối lại…", ẩn nhân vật của HV khác và nút "Đang online: {n}", tắt nút "Gửi" và mọi nút "Trò chuyện" (giữ nội dung đang nhập), và vẫn cho HV đi lại, kéo, phóng to thu nhỏ, chọn công trình và xem "Lịch sử xu".
- AC-9.2: WHILE thiết bị mất kết nối tới thành phố trực tuyến THE SYSTEM SHALL tự động thử kết nối lại ít nhất một lần mỗi 5 giây mà HV không phải tải lại trang.
- AC-9.3: WHEN kết nối được khôi phục THE SYSTEM SHALL bỏ dải thông báo, hiển thị lại nhân vật của HV khác ở vị trí hiện tại của họ, cập nhật "Đang online: {n}", bổ sung vào "Kênh chung" các tin nhắn đã gửi trong lúc mất kết nối mà không lặp tin nào, và cho HV khác thấy nhân vật của HV ở vị trí hiện tại của nó.
- AC-9.4: IF không kết nối lại được trong 60 giây THEN THE SYSTEM SHALL thay dải thông báo bằng "Không kết nối được thành phố trực tuyến. Bạn vẫn dùng được bản đồ và trò chơi." kèm nút "Thử lại", và ngừng tự động thử cho tới khi HV chọn "Thử lại" hoặc mở lại S26.
- AC-9.5: IF một bên của cuộc trò chuyện riêng mất kết nối và kết nối lại trong ≤ 10 giây THEN THE SYSTEM SHALL giữ cuộc trò chuyện riêng và nội dung đang hiển thị trên thiết bị của cả hai bên.
- AC-9.6: IF HV gửi tin nhắn riêng trong khi bên kia đang mất kết nối THEN THE SYSTEM SHALL không gửi, giữ nội dung trong ô nhập và hiển thị "{Tên} đang mất kết nối. Tin nhắn chưa được gửi."
- AC-9.7: WHILE thiết bị đang tự động thử kết nối lại (AC-9.2) THE SYSTEM SHALL giãn dần khoảng chờ giữa các lần thử — khoảng 1 giây, rồi 2 giây, rồi 3 giây cho mỗi lần sau, mỗi khoảng lệch ngẫu nhiên tới ± 30 % để các thiết bị cùng mất kết nối không thử lại cùng một lúc — và không bao giờ chờ quá 4 giây sau một lần thử thất bại, và khi kết nối trước đó đã giữ được ≥ 60 giây thì lần mất kết nối kế tiếp lại bắt đầu từ khoảng 1 giây (thêm 2026-12-05, V26-99).
- AC-9.8: IF trình duyệt báo thiết bị không có mạng trong khi S26 đang mở và HV đang ở trong thành phố THEN THE SYSTEM SHALL hiển thị ngay dải thông báo "Mất kết nối. Đang kết nối lại…" với mọi hiệu ứng của AC-9.1 (không chờ 3 giây), không thử kết nối lại trong lúc trình duyệt còn báo không có mạng, thử kết nối lại ngay khi trình duyệt báo có mạng trở lại, và vẫn áp dụng mốc 60 giây của AC-9.4 (thêm 2026-12-05, V26-99).
- AC-9.9: WHEN trang đang mở S26 hiện lại sau khi bị ẩn (chuyển sang ứng dụng hay thẻ khác, khóa màn hình) hoặc sau khi trình duyệt tạm đóng băng trang THE SYSTEM SHALL kiểm tra kết nối ngay — kết nối còn thì giữ nguyên, HV vẫn ở trong thành phố; kết nối đã mất thì kết nối lại ngay, không chờ khoảng của AC-9.7, và đếm lại 60 giây của AC-9.4 từ lúc đó —, trong đó trong lúc trang bị ẩn thiết bị giữ HV ở trong thành phố chừng nào kết nối còn (trang ẩn không phải là rời S26; trình duyệt cắt kết nối → AC-1.5) và không tự thử kết nối lại (thêm 2026-12-05, V26-99; trước đó chỉ ở §8 "Thẻ S26 chạy nền").
- AC-9.10: THE SYSTEM SHALL giữ nhiều nhất một kết nối tới thành phố trực tuyến cho mỗi trang đang mở S26 — mở lại S26 hay kết nối lại trong cùng trang thay kết nối cũ, không bao giờ để hai kết nối của cùng một trang cùng lúc nhận sự kiện hay làm HV được tính hai lần (thêm 2026-12-05, V26-99).

### REQ-10: Access, isolation and account changes — Quyền truy cập, cô lập workspace, khóa và xóa tài khoản

<!-- Story: US-5 · Priority: P1 · Screens: S26, A01, A05, T11 (001) · Sửa 2026-12-04 (sau QA TC-004): AC-10.5 ngắt trong ≤ 2 giây (phiên kết thúc — AC-1.9) thay ≤ 10 giây -->

- AC-10.1: THE SYSTEM SHALL chỉ cho HV đã kích hoạt, không bị khóa vào thành phố của chính workspace của HV, và chỉ chuyển tới thiết bị của HV nhân vật, Họ tên, vị trí, trạng thái bận và tin nhắn của HV cùng workspace — cùng, chỉ khi HV mở hộp "Hồ sơ" của một HV cùng workspace đang ở trong thành phố, ảnh bìa, ảnh đại diện và dòng lớp của HV đó (AC-16.3, AC-16.8) (sửa 2026-12-09, V26-106).
- AC-10.2: IF một yêu cầu vào thành phố, gửi tin nhắn, mời, trả lời lời mời, chặn hay bỏ chặn đến từ người chưa đăng nhập hoặc có phiên đã hết hạn THEN THE SYSTEM SHALL từ chối theo quy tắc phiên của 001 (đưa về A01 kèm màn hình đã yêu cầu) và không chuyển dữ liệu nào của thành phố.
- AC-10.3: IF một yêu cầu như vậy đến từ tài khoản GV, hoặc nhắm tới một HV không tồn tại hay thuộc workspace khác THEN THE SYSTEM SHALL từ chối với cùng một câu trả lời "không tìm thấy" như A05 cho mọi trường hợp đó và không chuyển dữ liệu nào của thành phố.
- AC-10.4: THE SYSTEM SHALL không cung cấp cho GV bất kỳ màn hình, thao tác hay báo cáo nào để xem ai đang ở trong thành phố, vị trí, tin nhắn "Kênh chung", lời mời, trò chuyện riêng hay danh sách chặn của HV, và không hiển thị các dữ liệu đó trên S09, S12, trong Điểm xếp hạng (008) hay dashboard (009).
- AC-10.5: WHEN GV khóa tài khoản một HV đang ở trong thành phố (001) THE SYSTEM SHALL ngắt HV đó khỏi thành phố trong ≤ 2 giây (AC-1.9) — nhân vật biến mất với mọi HV khác, lời mời và cuộc trò chuyện riêng của HV đó kết thúc như khi rời thành phố — và giữ các tin nhắn "Kênh chung" HV đó đã gửi tới khi đủ 24 giờ (sửa 2026-12-04: ≤ 2 giây thay ≤ 10 giây).
- AC-10.6: WHEN GV xóa một HV (001) THE SYSTEM SHALL ngắt HV đó như AC-10.5, thôi hiển thị ngay mọi tin nhắn "Kênh chung" của HV đó với mọi người, bỏ HV đó khỏi mọi "Danh sách chặn", và xóa vĩnh viễn tin nhắn, việc chặn (do HV đó chặn hoặc chặn HV đó) và ghi nhận quy tắc của HV đó trong vòng 24 giờ (001 AC-20.6).
- AC-10.7: WHEN GV sửa Họ tên của một HV (001) THE SYSTEM SHALL dùng Họ tên mới trên tên lơ lửng, thẻ người chơi, danh sách, "Danh sách chặn" và mọi tin nhắn "Kênh chung" của HV đó (kể cả tin đã gửi) từ lần người xem vào thành phố kế tiếp.

### REQ-11: Accessibility — Bàn phím và trình đọc màn hình

<!-- Story: US-7 · Priority: P2 · Screens: S26 · Sửa 2026-11-06 (V26-49): AC-11.1 nút tròn chat, "Thu gọn"; AC-11.3 bảng "mở" thay "mở rộng" · Sửa 2026-11-06 (V26-51): AC-11.1 thanh thẻ, menu "Tùy chọn", tên đầy đủ của thẻ bị cắt · Sửa 2026-12-04 (V26-96): tên REQ bỏ "2D"; AC-11.4 (bản 2D trong thành phố) bỏ -->

- AC-11.1: THE SYSTEM SHALL cho dùng mọi chức năng của module này bằng bàn phím — "Đang online: {n}", danh sách "Người chơi online" với "Trò chuyện", "Đi tới", "Chặn"; nút tròn "Kênh chung" và nút tròn "Trò chuyện với {Tên}" (Tab tới nút, Enter hoặc Space để mở bảng chat); bảng chat (phím mũi tên trái / phải để chuyển và chọn thẻ trên thanh thẻ, Tab tới nút "Tùy chọn", "Thu gọn", danh sách tin nhắn, ô nhập và nút "Gửi", Enter trong ô nhập để gửi, Esc hoặc "Thu gọn" để thu bảng về nút tròn); menu "Tùy chọn" (mũi tên lên / xuống giữa các mục, Enter hoặc Space để chọn, Esc để đóng menu và đưa tiêu điểm về nút "Tùy chọn"); hộp lời mời; "Danh sách chặn"; hộp "Quy tắc trò chuyện" — với tiêu điểm nhìn thấy được và tên đọc được cho trình đọc màn hình, trong đó tên đọc được của mỗi nút tròn chat và mỗi thẻ gồm tên đầy đủ của nó (kể cả khi tên thẻ bị cắt) và số trên huy hiệu của nó (nếu có), và thẻ đang được chọn được đọc là đã chọn.
- AC-11.2: WHEN HV nhận một lời mời THE SYSTEM SHALL đặt tiêu điểm vào nút "Đồng ý" của hộp lời mời, thông báo "{Tên} muốn trò chuyện với bạn." cho trình đọc màn hình, và khi hộp đóng đưa tiêu điểm về chỗ có tiêu điểm trước khi hộp mở.
- AC-11.3: WHEN có tin nhắn mới trong cuộc trò chuyện riêng (bảng của nó mở hay thu gọn), hoặc trong "Kênh chung" khi bảng "Kênh chung" đang mở THE SYSTEM SHALL thông báo lịch sự (không ngắt lời đang đọc) cho trình đọc màn hình Họ tên người gửi và nội dung tin.
- AC-11.4: THE SYSTEM SHALL không có bản 2D của thành phố trực tuyến: khi S26 không hiển thị được bản đồ 3D, HV không ở trong thành phố và không dùng được "Đang online: {n}", danh sách "Người chơi online", "Kênh chung", lời mời hay trò chuyện riêng (AC-1.10) (bỏ 2026-12-04, V26-96 — trước đó: HV dùng bản 2D của S26 vẫn ở trong thành phố, "Trò chuyện" với mọi HV khác không bận mà không cần ở gần, nhân vật đứng yên tại điểm xuất phát).

### REQ-12: Chat look — Khung chat tối và phần tử giọt nước (S26)

<!-- Story: US-2, US-3 · Priority: P1 (AC-12.3, AC-12.6: P2) · Screens: S26 · Sửa 2026-12-04 (V26-96): AC-12.6 (bản 2D) bỏ · Thêm 2026-11-05 (V26-48) · Sửa 2026-11-06 (V26-49): AC-12.1 thêm vệt sáng, không còn nút thu gọn trong danh sách khung; AC-12.2 quy tắc tương phản trong trường hợp xấu nhất thay nền riêng ≥ 85 %; AC-12.3 cả phần tử giọt nước và chế độ tăng tương phản; thêm AC-12.5 mọi phần tử của chat là giọt nước trong suốt · Sửa 2026-11-06 (V26-51): tên REQ; AC-12.1 khung tối như khói độ đục 80 – 90 % thay giọt nước 20 – 50 %; AC-12.2 độ đục tổng ≤ 70 % chỉ còn cho phần tử giọt nước; AC-12.5 phần tử giọt nước chỉ còn là các phần tử nằm thẳng trên bản đồ (cùng kiểu với 019 REQ-16); thêm AC-12.6 bản 2D cùng bảng tối, đục · Sửa 2026-11-06 (V26-52): AC-12.1 độ đục 65 – 75 % thay 80 – 90 %, nhòe nhẹ (bán kính 2 – 6 px) để nhà, đường phố, tên lơ lửng, nhân vật phía sau vẫn nhận ra được, menu "Tùy chọn" cùng nền với bảng chat · Sửa 2026-12-05 (V26-99): AC-12.1, AC-12.5 không làm nhòe phần bản đồ phía sau — nền pha sẵn, cùng độ đục và quy tắc tương phản · Sửa 2026-12-09 (V26-104): AC-12.5 viền tối mảnh + vệt sáng trong như nút bản đồ 019 (bong bóng lời nói giữ viền sáng mảnh) -->

- AC-12.1: WHILE bản 3D của S26 đang mở THE SYSTEM SHALL hiển thị các khung chat của §7 "Khung chat tối và phần tử giọt nước" — bảng chat (thẻ "Kênh chung" hay "Trò chuyện với {Tên}") cùng menu "Tùy chọn" của nó, danh sách "Người chơi online", thẻ người chơi, hộp "{Tên} muốn trò chuyện với bạn." và dòng "Đang chờ {Tên} đồng ý…" — theo kiểu khung tối như khói của hình mẫu: nền riêng pha sẵn màu tối gần đen có độ đục 65 – 75 % (menu "Tùy chọn", nằm trên bảng chat, dùng cùng nền đó), không làm nhòe phần bản đồ phía sau (V26-99) để nhà, đường phố, tên lơ lửng và nhân vật chibi phía sau vẫn nhận ra được qua khung, góc bo tròn bán kính ≥ 16 px, còn thanh thẻ, bong bóng tin nhắn, ô nhập và các nút bên trong khung theo REQ-13 chứ không theo kiểu giọt nước (sửa 2026-11-06, V26-52: 65 – 75 %; sửa 2026-12-05, V26-99: bỏ lớp nhòe 2 – 6 px — nền pha sẵn trên canvas 3D đang chạy, cùng độ đục).
- AC-12.2: THE SYSTEM SHALL giữ tương phản của mọi chữ trên các khung chat của AC-12.1 (kể cả chữ trong thanh thẻ, bong bóng tin nhắn, ô nhập, menu "Tùy chọn" và chữ cái của ảnh đại diện) và trên các phần tử giọt nước của AC-12.5 ≥ 4,5:1, và của mọi biểu tượng, viền ô nhập và viền nút ở đó ≥ 3:1, so với màu thực tế ngay sau chúng trong trường hợp xấu nhất — khi phần bản đồ phía sau là toàn màu đen hoặc toàn màu trắng —, trong đó các phần tử giọt nước của AC-12.5 không được đặt trên nền nào làm độ đục tổng vượt 70 % (§7) còn các khung chat của AC-12.1 theo độ đục của AC-12.1.
- AC-12.3: WHILE thiết bị yêu cầu giảm độ trong suốt, yêu cầu tăng tương phản hoặc đang bật chế độ tương phản cao (màu do hệ điều hành quy định) THE SYSTEM SHALL hiển thị các khung chat của AC-12.1 và mọi phần tử giọt nước của AC-12.5 với nền đục (độ đục ≥ 95 %), giữ nguyên bố cục, kích thước và mọi chức năng.
- AC-12.4: WHEN HV chạm hoặc nhấp vào phần trong suốt của một khung chat của AC-12.1 THE SYSTEM SHALL coi đó là thao tác trên khung — không đặt đích cho nhân vật, không chọn công trình hay nhân vật nào ở phía sau và không kéo bản đồ.
- AC-12.5: WHILE bản 3D của S26 đang mở THE SYSTEM SHALL vẽ theo kiểu giọt nước sáng trong suốt — nền sáng bán trong suốt pha sẵn, không làm nhòe phần bản đồ phía sau (V26-99), để bản đồ vẫn nhìn thấy được qua nó, độ đục tổng ≤ 70 % ở mọi điểm (§7), viền tối mảnh (cùng màu viền nút bản đồ của 019) và một vệt sáng mảnh phía trong mép trên, cùng kiểu với bốn nút bản đồ của 019 (019 REQ-16) — đúng các phần tử chat nằm thẳng trên bản đồ, ngoài mọi khung chat của AC-12.1: nút tròn "Kênh chung" và nút tròn "Trò chuyện với {Tên}" cùng huy hiệu của chúng (huy hiệu nằm trong nút), nút "Trò chuyện" nổi cạnh tên lơ lửng (AC-6.1) và bong bóng lời nói trên đầu nhân vật (AC-7.3), riêng bong bóng lời nói có viền sáng mảnh thay cho viền tối (sửa 2026-12-05, V26-99: không làm nhòe — trước đó nền làm nhòe bản đồ phía sau; sửa 2026-12-09, V26-104: viền tối mảnh + vệt sáng trong như nút bản đồ 019 — giải mâu thuẫn với AC-12.2 / 019 AC-16.2, QA TC-094; trước: viền sáng mảnh).
- AC-12.6: THE SYSTEM SHALL chỉ hiển thị bảng chat, các khung chat của AC-12.1 và hai nút tròn chat trên bản đồ 3D của S26 — không có bản 2D đục của chúng; màn hình lỗi khi 3D không chạy được không có phần nào của chat (AC-1.10) (bỏ 2026-12-04, V26-96 — trước đó: trên bản 2D của S26 bảng chat và các khung chat cùng bố cục, cùng màu tối nhưng nền đục ≥ 95 %, không nhòe, nút tròn chat nền đục như các nút khác của bản 2D).

### REQ-13: Chat panel layout — Bố cục bảng chat theo hình mẫu: thẻ, ảnh đại diện, bong bóng xanh (S26)

<!-- Story: US-2, US-3 · Priority: P1 · Screens: S26 · Thêm 2026-11-06 (V26-51) — theo chủ dự án: "style cho layout chat giống như hình" (§12) · Sửa 2026-12-04 (V26-96): AC-13.8 bỏ "trên bản 3D và bản 2D" -->

- AC-13.1: WHILE bảng chat đang mở THE SYSTEM SHALL hiển thị ở đầu bảng một thanh thẻ dạng viên thuốc gồm thẻ "Kênh chung" và — chỉ khi HV đang có cuộc trò chuyện riêng (AC-7.9) — thẻ "Trò chuyện với {Tên}" ngay sau nó, trong đó thẻ đang được chọn là viên thuốc tối hơn và tên thẻ không vừa chỗ được cắt kèm "…" (tên đầy đủ hiện thành chú thích khi di chuột qua hoặc khi thẻ có tiêu điểm bàn phím), bên phải thanh thẻ là nút tròn "Tùy chọn" (biểu tượng ba chấm) rồi nút tròn "Thu gọn" (biểu tượng mũi tên xuống), mỗi nút có chú thích bằng tên của nó, và ngay dưới thanh thẻ là dòng chữ nhỏ của thẻ đang chọn: "Tin nhắn Kênh chung được giữ 24 giờ." với thẻ "Kênh chung", "Cuộc trò chuyện này không được lưu lại." với thẻ riêng.
- AC-13.2: WHEN HV chọn thẻ không được chọn của bảng chat THE SYSTEM SHALL đổi nội dung bảng sang thẻ đó trong thời gian của NFR-9 mà không đóng, dời hay đổi cỡ bảng — dòng chữ nhỏ, các tin nhắn (cuộn tới tin mới nhất), ô nhập và menu "Tùy chọn" của thẻ đó —, giữ nguyên nội dung đang nhập của mỗi thẻ, đặt số trên huy hiệu của thẻ vừa chọn về 0, bắt đầu đếm huy hiệu của thẻ kia (AC-4.6, AC-7.11) và giữ tiêu điểm trên thẻ vừa chọn (không mở bàn phím ảo).
- AC-13.3: WHEN HV chọn nút "Tùy chọn" của bảng chat THE SYSTEM SHALL mở ngay dưới nút đó một menu nhỏ gồm — khi thẻ "Kênh chung" đang được chọn — mục "Danh sách chặn" (AC-8.7), hoặc — khi thẻ "Trò chuyện với {Tên}" đang được chọn — mục "Chặn" (AC-8.3) và mục "Kết thúc" (AC-7.6; không có sau khi bên kia đã rời), mỗi mục làm đúng việc của AC đó kể cả hộp xác nhận, và đóng menu khi HV chọn một mục, nhấn Esc (tiêu điểm về nút "Tùy chọn"), chạm ra ngoài menu (thao tác chạm đó chỉ đóng menu) hoặc chọn lại nút "Tùy chọn".
- AC-13.4: THE SYSTEM SHALL hiển thị mỗi tin nhắn của HV khác trong bảng chat ở bên trái gồm ảnh đại diện (AC-13.6), phía trên bong bóng một dòng chữ nhỏ màu xám nhạt "{Họ tên} · {giờ}" (giờ theo AC-4.3 hay AC-7.2; Họ tên không vừa một dòng được cắt kèm "…", giờ luôn hiện đủ) và bong bóng bo tròn màu xám đậm với chữ trắng — mỗi tin có ảnh đại diện và Họ tên riêng, kể cả khi nhiều tin liền nhau của cùng một người —, trong đó Họ tên đó vẫn là chỗ chọn "Chặn" người gửi của một tin "Kênh chung" (AC-8.3).
- AC-13.5: THE SYSTEM SHALL hiển thị mỗi tin nhắn của chính HV (gửi từ tài khoản của HV, trên thiết bị này hay thiết bị khác) trong bảng chat ở bên phải gồm giờ gửi bằng chữ nhỏ canh phải phía trên bong bóng và bong bóng bo tròn màu xanh lá tươi với chữ tối, không hiển thị chữ "Bạn", Họ tên hay ảnh đại diện, và cho trình đọc màn hình đọc tin đó với "Bạn" là người gửi.
- AC-13.6: THE SYSTEM SHALL vẽ ảnh đại diện của người gửi là một hình tròn màu nhạt chứa chữ cái đầu của tên gọi — từ cuối cùng trong Họ tên của người đó (001) — viết hoa và giữ nguyên dấu tiếng Việt (ví dụ Trần Bảo Long → L, Lê Văn Đức → Đ, Phạm Ánh → Á), với tương phản chữ cái ≥ 4,5:1 so với màu hình tròn, màu hình tròn cố định theo người gửi (cùng một HV luôn cùng một màu ở cả hai thẻ, trên mọi thiết bị và mọi lần mở S26), và cho trình đọc màn hình bỏ qua ảnh đại diện.
- AC-13.7: THE SYSTEM SHALL hiển thị ở cuối bảng chat một hàng nhập gồm ô nhập dạng viên thuốc tối có gợi ý "Nhập tin nhắn…" — không có nút biểu tượng cảm xúc hay nút nào khác bên trong ô — và bên phải ô một nút tròn "Gửi" chỉ có biểu tượng máy bay giấy (tên đọc được và chú thích "Gửi"), với bộ đếm "{n}/200" bằng chữ nhỏ ngay dưới ô nhập, và phím Enter trong ô nhập vẫn gửi tin như khi chọn nút đó (AC-4.5, AC-7.2).
- AC-13.8: WHILE bảng chat đang mở THE SYSTEM SHALL không hiển thị nút tròn chat nào ("Kênh chung" hay "Trò chuyện với {Tên}") — thanh thẻ thay chỗ cho chúng —, ở mọi chiều rộng cửa sổ (sửa 2026-12-04, V26-96: bỏ "trên bản 3D và bản 2D").

### REQ-16: Player profile in the city — Hồ sơ người chơi trong thành phố (S26)

<!-- Story: US-8 · Priority: P2 · Screens: S26 · Thêm 2026-12-09 (V26-106) — theo chủ dự án: «lại gần một người đó click popup thông tin cá nhân … có một button chat» (§12). Số REQ-14, REQ-15 để trống (không dùng): REQ-16 là số đã giao cho phần mã chạy trước spec -->

- AC-16.1: WHEN HV chạm hoặc nhấp nhân vật hay tên lơ lửng của một HV khác mà không kéo quá 10 px, trong lúc nhân vật đó ở gần nhân vật của HV (≤ 3 mét bản đồ, §7 mục Mét bản đồ và ở gần), THE SYSTEM SHALL không đổi đích của nhân vật mình, không mở thẻ người chơi của AC-3.1 và mở hộp "Hồ sơ" của HV đó (§7 mục Hộp Hồ sơ) — một hộp thoại mang nhãn "Hồ sơ" có tên đọc được là Họ tên của HV đó.
- AC-16.2: WHEN HV chạm hoặc nhấp nhân vật hay tên lơ lửng của một HV khác mà không kéo quá 10 px, trong lúc nhân vật đó chưa ở gần (§7), THE SYSTEM SHALL giữ đúng hành vi trước V26-106 — mở thẻ người chơi của AC-3.1 (có nút "Đi tới") và không đổi đích của nhân vật mình — và không mở hộp "Hồ sơ".
- AC-16.3: WHEN hộp "Hồ sơ" mở THE SYSTEM SHALL hiển thị trong hộp, từ trên xuống: ảnh bìa của HV đó mang nhãn "Hồ sơ" (hoặc ảnh bìa mặc định — 011 AC-7.3); ảnh đại diện tròn của HV đó đặt chồng lên mép dưới ảnh bìa (hoặc ảnh đại diện mặc định có chữ viết tắt — 011 AC-7.2); Họ tên (001); dòng lớp "Đang học: {dòng lớp}" với dòng lớp gồm tên các lớp ở trạng thái Đang học của HV đó theo đúng thứ tự và quy tắc của 011 AC-15.3 (ngăn cách bằng " · ", tối đa 3 tên rồi "+{k} lớp"), hoặc chỉ "Chưa có lớp đang học" (không có "Đang học: " phía trước) khi HV đó không có lớp Đang học nào; nhãn "Ở gần" trong lúc nhân vật HV đó ở gần (§7) và nhãn "Đang bận" khi HV đó đang bận (AC-6.7) mà không phải đang trò chuyện riêng với chính HV, cả hai cập nhật trong ≤ 1 giây như AC-3.5; các nút "Trò chuyện" (AC-16.5), "Chặn" hoặc "Bỏ chặn" (AC-16.6) và "Đóng" — trong đó Họ tên, các nhãn và các nút hiện ngay khi hộp mở, dòng lớp hiện "Đang tải hồ sơ…" cho tới khi tải xong, chỗ của ảnh hiện kiểu mặc định của 011 cho tới khi ảnh tải xong hoặc khi ảnh không tải được, và hộp không vẽ nhân vật 3D nào (sửa 2026-12-09 theo phần mã đã xong: nhãn "Ở gần", "Chưa có lớp đang học" đứng một mình, ảnh mặc định khi chờ).
- AC-16.4: THE SYSTEM SHALL không hiển thị trong hộp "Hồ sơ" và không gửi tới thiết bị của người xem thông tin nào của HV kia ngoài các mục của AC-16.3 — không Email, Số điện thoại, Ghi chú của GV, trạng thái tài khoản, lớp đã kết thúc, tiến độ, điểm, hạng, bài nộp, số xu, trang bị sở hữu, nhiệm vụ hằng ngày, tiến độ Tự học hay lời cầu nguyện — và không có lối nào từ hộp mở S10, S12 hay màn hình nào khác.
- AC-16.5: WHEN HV chọn "Trò chuyện" trong hộp "Hồ sơ" THE SYSTEM SHALL đóng hộp và — khi HV đang có cuộc trò chuyện riêng với chính HV kia — mở bảng chat với thẻ "Trò chuyện với {Tên}" được chọn như AC-7.10 mà không gửi lời mời nào, còn không thì gửi lời mời đúng như nút "Trò chuyện" của AC-6.2 (dòng "Đang chờ {Tên} đồng ý…" kèm "Hủy lời mời", hộp "{Tên} muốn trò chuyện với bạn." ở bên kia, "Đồng ý" trong 30 giây theo AC-6.3 – AC-6.5, các lỗi của AC-6.8), trong đó nút "Trò chuyện" của hộp hiện, tắt hay vắng mặt theo đúng quy tắc của nút "Trò chuyện" trên thẻ người chơi (AC-6.1, AC-6.7, AC-8.4) và được cập nhật trong ≤ 1 giây khi khoảng cách hay trạng thái bận đổi lúc hộp đang mở (như AC-3.5), trừ khi HV đang trò chuyện riêng với chính HV kia — khi đó nút hiện và dùng được.
- AC-16.6: THE SYSTEM SHALL cho hộp "Hồ sơ" các thao tác sau: nút "Chặn" (khi HV chưa chặn HV kia) làm đúng AC-8.3 kể cả hộp xác nhận — xác nhận "Chặn" thì đóng hộp và hiển thị "Đã chặn {Tên}.", còn nút Hủy của hộp xác nhận giữ hộp mở —; nút "Bỏ chặn" (khi HV đã chặn HV kia) làm đúng AC-8.8, hiển thị "Đã bỏ chặn {Tên}." và giữ hộp mở với nút "Chặn" thay chỗ và nút "Trò chuyện" theo AC-16.5; hộp đóng khi HV chọn "Đóng", nhấn Esc hoặc chạm / nhấp ra ngoài hộp (thao tác chạm đó chỉ đóng hộp, không đặt đích cho nhân vật); chỉ một hộp "Hồ sơ" mở tại một thời điểm — mở hộp của một HV khác thì hộp mới thay hộp cũ — và hộp không mở cùng lúc với thẻ người chơi; khi HV kia rời thành phố (AC-1.4, AC-1.5, AC-1.9, AC-10.5, AC-10.6) hộp đóng trong ≤ 2 giây kèm thông báo ngắn "{Tên} đã rời thành phố." (sửa 2026-12-09 theo phần mã đã xong: "Chặn" đóng hộp; lối bàn phím chuyển sang AC-16.7).
- AC-16.7: THE SYSTEM SHALL vẽ hộp "Hồ sơ" theo kiểu bảng "Nhiệm vụ hằng ngày" của 023 (023 AC-7.1) — khung tối bo góc 24 px, nền pha sẵn màu tối độ đục 65 – 75 % (khoảng 70 %) không làm nhòe phần bản đồ phía sau, chữ trắng, độ đục khoảng 97 % (≥ 95 %) khi thiết bị yêu cầu giảm độ trong suốt, tăng tương phản hay bật tương phản cao —, đặt hộp gần mép phải ngay dưới thanh trên khi cửa sổ rộng hơn 430 px và thành một tấm rộng hết cửa sổ ở mép dưới (bo hai góc trên) khi cửa sổ rộng ≤ 430 px, nằm trọn trong cửa sổ ở mọi chiều rộng 360 – 1920 px, với tương phản chữ ≥ 4,5:1 và biểu tượng / viền nút ≥ 3:1 trên nền thử toàn đen và toàn trắng (như AC-12.2), coi một lần chạm vào hộp là thao tác trên hộp (như AC-12.4), có vai trò hộp thoại với tên đọc được của AC-16.1, đặt và giữ tiêu điểm trong hộp khi hộp mở và đưa tiêu điểm về chỗ có tiêu điểm trước khi hộp mở khi hộp đóng, mọi nút của hộp cao và rộng ít nhất 44 px, và cho mở cùng hộp đó bằng bàn phím (hay bằng chạm) qua nút "Hồ sơ" trên dòng của HV kia trong danh sách "Người chơi online" (AC-3.2) và trên thẻ người chơi của HV kia (AC-3.1) — nút này chỉ hiện, thay chỗ nút "Đi tới", trong lúc nhân vật của HV kia ở gần (§7) và được cập nhật trong ≤ 1 giây như AC-3.5 (sửa 2026-12-09 theo phần mã đã xong: vị trí, góc 24 px, 97 %, lối bàn phím).
- AC-16.8: IF hệ thống nhận một yêu cầu hồ sơ người chơi của REQ-16 từ một người đã đăng nhập (người chưa đăng nhập: AC-10.2) mà người yêu cầu không phải HV đang ở trong thành phố của workspace của mình (chưa vào hay đã rời thành phố, hoặc là tài khoản GV), hoặc người được yêu cầu không phải một HV khác đang ở trong cùng thành phố đó — chính người yêu cầu, mã không hợp lệ, không tồn tại, thuộc workspace khác, đã rời thành phố, bị khóa, bị xóa hay là tài khoản GV — THEN THE SYSTEM SHALL từ chối với cùng một câu trả lời "không tìm thấy" như A05 cho mọi trường hợp đó (AC-10.3) mà không lộ lý do, không gửi trường nào của hồ sơ, không cung cấp ảnh bìa, ảnh đại diện của HV kia ngoài quyền của 011 AC-14.2 (quyền theo thành phố hết khi một trong hai rời thành phố), và không ghi Họ tên hay email của hai người vào nhật ký (sửa 2026-12-09 theo phần mã đã xong: hỏi hồ sơ của chính mình, mã không hợp lệ).
- AC-16.9: IF không tải được hồ sơ của hộp "Hồ sơ" THEN THE SYSTEM SHALL giữ hộp mở với Họ tên, các nhãn và các nút "Trò chuyện", "Chặn" / "Bỏ chặn", "Đóng" vẫn dùng được, hiển thị ở chỗ dòng lớp dòng "Không tải được hồ sơ." kèm nút "Thử lại" (tải lại, trong lúc tải hiện lại "Đang tải hồ sơ…"), để chỗ của ảnh ở kiểu mặc định của 011 như lúc chờ, và không hiển thị "Chưa có lớp đang học" như thể đó là hồ sơ thật của HV kia (sửa 2026-12-09 theo phần mã đã xong: nút "Thử lại").

## 6. Non-Functional Requirements

- NFR-1: Performance: với 100 HV cùng ở trong thành phố của một workspace và mạng 4G (≥ 10 Mbps, độ trễ khứ hồi ≤ 100 ms), nhân vật của HV khác bắt đầu đi trên màn hình người xem p95 ≤ 500 ms sau khi người đó chạm đích; HV vừa vào thành phố hiện trên màn hình người khác p95 ≤ 2 giây; tin nhắn "Kênh chung" và tin nhắn riêng hiện ở người nhận p95 ≤ 1 giây sau khi gửi; lời mời và câu trả lời hiện ở bên kia p95 ≤ 1 giây; "Kênh chung" (50 tin) sẵn sàng p95 ≤ 2 giây sau khi S26 mở, tức khi HV mở bảng "Kênh chung" từ mốc đó trở đi các tin hiện ngay khi bảng hiện (V26-49).
- NFR-2: Capacity: mỗi workspace có tới 100 HV cùng ở trong thành phố và toàn hệ thống tới 1.000 HV cùng ở trong các thành phố mà vẫn đạt NFR-1, kiểm chứng bằng kiểm thử tải 30 phút với 100 HV đi lại liên tục và tổng 20 tin nhắn mỗi giây trong một workspace.
- NFR-3: Performance: (V26-99 — ngân sách của `docs/perf/2026-12-04-giai-tri-performance-plan.md` §1; thay "trung vị ≥ 30, phần trăm thứ 5 ≥ 20" cho mọi trường hợp của V26-48) trên bản đồ 3D của S26 có lớp thành phố — 20 HV khác đi lại liên tục trong thành phố, bảng "Kênh chung" (50 tin) mở với mọi khung tối và phần tử giọt nước của REQ-12 — trong lúc HV tương tác (đi, kéo, phóng to thu nhỏ, chat), đo bằng `node .sdd/scripts/sdd.mjs run perf` (hồ sơ thiết bị `mid`, `low`, `desk1`; bộ đo `steady` và `sse`): điện thoại tầm trung (`mid`) khung hình/giây trung bình ≥ 55, phần trăm thứ 5 ≥ 45, 0 khung hình dài hơn 100 ms, mọi tác vụ dài của luồng chính ≤ 200 ms; điện thoại yếu (`low`) trung bình ≥ 30, phần trăm thứ 5 ≥ 25, ≤ 1 khung hình dài hơn 100 ms mỗi phút, tác vụ dài ≤ 300 ms; máy tính (`desk1`) trung bình ≥ 58, phần trăm thứ 5 ≥ 55, 0 khung hình dài hơn 100 ms, tác vụ dài ≤ 100 ms; đủ mọi tính năng trên mọi hồ sơ (không bỏ chuyển động, nhân vật hay chat để đạt số); với 100 HV trong thành phố trên điện thoại tầm trung vẫn trung vị ≥ 30 và phần trăm thứ 5 ≥ 20 khung hình/giây trong 60 giây ở góc nhìn ban đầu của 019 (mức phóng to 50 %, tới 50 nhân vật trong khung nhìn) và ở mức nhỏ nhất của 019 (cả 100 nhân vật trong khung nhìn) (giữ từ V26-48); dữ liệu của thành phố trực tuyến gửi tới mỗi thiết bị trung bình ≤ 20 KB/giây khi 100 HV liên tục đi lại và chat.
- NFR-4: Reliability: sau khi mạng trở lại, thiết bị kết nối lại p95 ≤ 5 giây; trong kiểm thử 1.000 tin nhắn kèm 50 lần buộc mất và có lại kết nối: 0 tin bị lặp, 0 tin "Kênh chung" đã được hệ thống nhận bị mất, và 100% HV thấy các tin "Kênh chung" theo cùng một thứ tự.
- NFR-5: Security: 100% yêu cầu giả mạo trong bộ kiểm thử bị từ chối mà không thay đổi gì — gửi tin dưới danh nghĩa HV khác; tin rỗng hay dài hơn 200 ký tự; vượt giới hạn tốc độ; tin chưa qua bộ lọc từ cấm; lời mời khi không ở gần, tới HV đang bận hay HV workspace khác; "Đồng ý" một lời mời không gửi cho mình hoặc đã hết hạn; vị trí hay lộ trình không nằm trên mặt đi được của 019 hoặc nhanh hơn tốc độ đi của 019 AC-12.7; kết nối của GV, người chưa đăng nhập hay phiên hết hạn — với mọi kiểm tra nội dung, khoảng cách, bận và giới hạn được thực hiện ở hệ thống, không dựa vào thiết bị.
- NFR-6: Privacy: 0 trường dữ liệu của HV thuộc workspace khác được gửi tới thiết bị của một HV, kiểm chứng bằng kiểm thử tự động với ít nhất 2 workspace, mỗi workspace ít nhất 3 HV online; 0 byte nội dung trò chuyện riêng còn trong mọi nơi lưu dữ liệu và nhật ký của hệ thống sau 100 cuộc trò chuyện kiểm thử; 0 tin "Kênh chung" cũ hơn 24 giờ đọc lại được qua bất kỳ chức năng nào và mỗi tin bị xóa khỏi nơi lưu ≤ 1 giờ sau mốc 24 giờ; 100% yêu cầu của GV tới thành phố trong kiểm thử bị từ chối như AC-10.3; (V26-106) 0 trường ngoài các mục của AC-16.3 trong mọi câu trả lời hồ sơ người chơi, và 100% yêu cầu hồ sơ hay ảnh hồ sơ của một HV không cùng ở trong thành phố với người yêu cầu (khác workspace, đã rời, chưa vào, GV) bị từ chối như AC-16.8 trong kiểm thử tự động với ít nhất 2 workspace.
- NFR-7: Observability: 100% lần vào và rời thành phố, gửi tin (kênh, độ dài, có bị lọc hay không), từ chối tin (lý do), lời mời (gửi, đồng ý, từ chối, hết hạn, hủy), bắt đầu và kết thúc trò chuyện riêng, chặn và bỏ chặn, ngắt do khóa hay xóa được ghi nhật ký có cấu trúc gồm thời điểm, mã HV, mã workspace, loại thao tác và kết quả, truy vết được trong ≥ 90 ngày; 0 nội dung tin nhắn, Họ tên hay email trong nhật ký.
- NFR-8: Accessibility: bảng chat (thanh thẻ, menu "Tùy chọn", tin nhắn và ảnh đại diện, hàng nhập — V26-51), hai nút tròn chat, hộp lời mời, thẻ người chơi, hộp "Hồ sơ" (V26-106), danh sách "Người chơi online", "Danh sách chặn", hộp "Quy tắc trò chuyện" và dải thông báo kết nối đạt WCAG 2.1 AA (tương phản chữ ≥ 4,5:1; các tiêu chí 1.4.1, 1.4.3, 1.4.11, 2.1.1, 2.4.3, 2.4.7, 4.1.2, 4.1.3), với tương phản của các khung tối và phần tử giọt nước (REQ-12) đo trên màu thực tế ngay sau chữ, biểu tượng và viền khi phía sau là ít nhất 3 cảnh của bản đồ (bãi cỏ / trời sáng, mái nhà tối, nhiều nhân vật) và 2 nền thử toàn đen, toàn trắng ở 100% lần đo; 100% chức năng dùng được bằng bàn phím; 100% tin nhắn mới theo AC-11.3 và 100% lời mời theo AC-11.2 được thông báo cho trình đọc màn hình trong kiểm thử.
- NFR-9: Usability: (V26-49; sửa V26-51; sửa 2026-12-04 sau QA TC-083) bảng chat đang mở (thẻ "Kênh chung" hay "Trò chuyện với {Tên}") — khi cửa sổ rộng hơn 430 px: mép dưới cách cạnh dưới cửa sổ 16 px (± 1 px), chiều cao = số nhỏ hơn giữa 720 px và khoảng từ mép dưới thanh trên của S26 tới điểm cách cạnh dưới 16 px (± 1 px) — tức khi khoảng đó ≤ 720 px mép trên cách mép dưới thanh trên ≤ 16 px, còn khi khoảng đó cao hơn 720 px (ví dụ 1920×1080) bảng cao đúng 720 px và mép trên nằm thấp hơn thanh trên quá 16 px —, rộng ≤ 400 px và 0 px chồng lên cột nút bản đồ của 019 (019 AC-14.1); khi cửa sổ rộng từ 430 px trở xuống (đo ở 360×640 – 430×932): rộng bằng cửa sổ, được nằm đè lên cột nút bản đồ của 019 cho tới khi thu gọn, chiều cao = số nhỏ hơn giữa chiều cao phần nhìn thấy của cửa sổ và số lớn hơn giữa 70% (± 2%) chiều cao cửa sổ và 320 px, mép dưới sát cạnh dưới của phần nhìn thấy — khi bàn phím ảo mở thì ngay trên bàn phím —, nên ô nhập và nút "Gửi" luôn nằm trọn trong phần nhìn thấy và bảng cao ≥ 320 px khi phần nhìn thấy cao từ 320 px trở lên; ở mọi chiều rộng chỉ có một bảng chat, bảng mở p95 ≤ 100 ms sau khi chọn một nút tròn chat và nội dung đổi sang thẻ vừa chọn p95 ≤ 100 ms sau khi chọn thẻ; khi bảng chat mở 0 nút tròn chat hiển thị, khi bảng thu gọn nút tròn "Kênh chung" (đường kính 48 px) cách cạnh trái và cạnh dưới cửa sổ 16 px và nút tròn "Trò chuyện với {Tên}" (đường kính 48 px) ngay bên phải nó; ở cửa sổ rộng 360 px với Họ tên bên kia dài 40 ký tự, thanh thẻ cùng nút "Tùy chọn" và "Thu gọn" nằm trọn trên một hàng, thẻ "Kênh chung" hiện đủ tên và tên thẻ riêng được cắt kèm "…"; tên lơ lửng của HV khác cao ≥ 12 px với tương phản ≥ 4,5:1 so với nền ngay sau chữ, dài quá 24 ký tự thì cắt kèm "…"; mọi nút "Gửi", "Thu gọn", "Tùy chọn", "Đóng", "Trò chuyện", "Đồng ý", "Từ chối", "Chặn", mỗi thẻ, mỗi mục của menu "Tùy chọn" và mọi nút tròn chat có vùng chạm ≥ 44×44 px; không có cuộn ngang ở 360–1920 px.
- NFR-10: Performance: (V26-99, plan §1) S26 có lớp thành phố, đo bằng `node .sdd/scripts/sdd.mjs run perf` (bộ đo `load`, `back`, `leak`, `robust`): mở S26 lần đầu tới khi bản đồ 3D sẵn sàng ≤ 3 giây (`mid`), ≤ 5 giây (`low`), ≤ 1,5 giây (`desk1`); quay lại S26 từ S27, S31 hay S32 tới khi bản đồ hiện lại ≤ 0,5 giây (`mid`), ≤ 1 giây (`low`), ≤ 0,3 giây (`desk1`), với "Đang online: {n}" và nút tròn chat hiện cùng bản đồ và HV hiện lại trên máy người khác trong thời gian của NFR-1 (AC-1.3); bộ nhớ sau 3 vòng S26 ↔ S31 / S32 / S27 tăng ≤ 2 MB; ngữ cảnh 3D bị mất được khôi phục ≤ 2 giây ở 100 % lần đo, HV không rời thành phố (AC-1.12); mỗi lần màn hình lỗi "Không tải được hình 3D" hiện (AC-1.10) có đúng 1 dòng nhật ký kèm lý do (không có WebGL / phần 3D không tải được / mất ngữ cảnh / lỗi khi dựng) và 0 dữ liệu cá nhân.
- NFR-11: Performance: (V26-106) hộp "Hồ sơ" hiện Họ tên và các nút p95 ≤ 200 ms sau lần chạm của AC-16.1 trên hồ sơ điện thoại tầm trung, và ảnh bìa, ảnh đại diện cùng dòng lớp hiện đủ p95 ≤ 1 giây trên mạng 4G của NFR-1 (≥ 10 Mbps, độ trễ khứ hồi ≤ 100 ms); mở và đóng hộp không làm khung hình của bản đồ vượt ngân sách của NFR-3.

## 7. Key Entities

- **Thành phố** — S26 của **một workspace** ("máy chủ" trong lời người dùng): tập hợp các HV của workspace đó đang mở
  S26 cùng lúc. Mỗi workspace có đúng một thành phố; HV của workspace khác không bao giờ ở chung. Bản đồ, mặt đi được,
  điểm xuất phát, tốc độ đi, các mức phóng to là của 019 (từ V26-48: mặt đi được = mọi chỗ trên mặt đất tới bìa rừng
  bao quanh bản đồ, kể cả bãi cỏ, sân sau và bãi cỏ quanh thị trấn; mức nhỏ nhất thấy toàn bộ bản đồ — 019 §7).
- **Người chơi trong thành phố** — một HV đang ở trong thành phố (AC-1.1): HV, Họ tên (001), nhân vật (011), vị trí hoặc
  lộ trình đang đi (bắt đầu, đích, thời điểm bắt đầu), trạng thái bận, thời điểm vào. Chỉ tồn tại khi HV đang ở trong
  thành phố; không lưu sau khi HV rời.
- **Hộp "Hồ sơ"** (V26-106, theo chủ dự án: «click popup thông tin cá nhân của họ ở trang setting cá nhân. Như tên, đang
  học lớp nào, avt của họ … như hiện trang profile của họ trên một popup có style giống với daily Mission, và có một
  button chat») — hộp thoại trên S26 cho **một** HV khác đang ở trong thành phố, mở khi nhân vật của HV kia **ở gần**
  (AC-16.1, AC-16.6); không phải màn hình mới, không có mã màn hình. Nội dung là phần đầu trang cá nhân S10 của HV kia
  theo 011, thu gọn: ảnh bìa (tỷ lệ 3 : 1 như 011) — hoặc ảnh bìa mặc định chung (011 AC-7.3); ảnh đại diện tròn chồng lên
  mép dưới ảnh bìa — hoặc ảnh mặc định có chữ viết tắt trên nền màu cố định của HV đó (011 AC-7.2) — với tên đọc được "Ảnh
  đại diện của {Họ tên}" (ảnh bìa: "Ảnh bìa của {Họ tên}"); Họ tên (001); dòng lớp = "Đang học: " + dòng lớp của 011
  AC-15.3 (tên các lớp Đang học theo thứ tự của khối "Lớp đang học", ngăn cách " · ", tối đa 3 tên rồi "+{k} lớp"), hoặc
  "Chưa có lớp đang học" đứng một mình (giả định — không ghép "Đang học: Chưa có lớp đang học"); nhãn "Ở gần" / "Đang
  bận"; dưới cùng hàng nút "Trò chuyện", "Chặn" / "Bỏ chặn", "Đóng". Không vẽ nhân vật 3D. Rộng hơn 430 px: hộp đứng gần
  mép phải ngay dưới thanh trên (như bảng 023); ≤ 430 px: tấm rộng hết cửa sổ ở mép dưới, bo hai góc trên (AC-16.7).
  Không lưu gì mới; dữ liệu đọc lúc mở hộp (ảnh, dòng lớp mới nhất của 011).
  Hệ thống chỉ trả hồ sơ khi cả người hỏi và người được hỏi đang cùng ở trong thành phố của một workspace (AC-16.8) —
  không kiểm tra khoảng cách ở hệ thống (giả định: việc "ở gần" là quy tắc giao diện; dữ liệu giống nhau ở mọi khoảng
  cách nên không thêm riêng tư khi kiểm tra ở hệ thống).
- **Mét bản đồ và "ở gần"** — mét bản đồ là đơn vị khoảng cách trên mặt đất của S26, trong đó nhân vật chibi đứng cao 1
  mét bản đồ (cùng định nghĩa với 019 §7 từ V26-48). Hai nhân vật **ở gần** khi khoảng cách giữa hai điểm đứng trên mặt đất ≤ 3 mét bản đồ (đo ở lúc hiển thị
  nút và lúc hệ thống nhận lời mời); xa hơn là chưa ở gần.
- **Tin nhắn "Kênh chung"** — người gửi (HV), workspace, nội dung đã lọc (1 – 200 ký tự), thời điểm gửi theo hệ thống.
  Tự xóa vĩnh viễn khi tròn 24 giờ (AC-4.8); khi vào thành phố hiển thị tối đa 50 tin mới nhất (AC-4.3). Không sửa, không
  thu hồi.
- **Lời mời trò chuyện** — người mời, người được mời, thời điểm gửi, trạng thái (đang chờ / đồng ý / từ chối / hết hạn /
  hủy). Hết hạn sau 30 giây; mỗi HV có nhiều nhất một lời mời đang chờ (gửi hoặc nhận); không lưu sau khi đóng.
- **Cuộc trò chuyện riêng** — đúng 2 HV cùng workspace; tin nhắn chỉ đi qua hệ thống tới hai bên, không lưu (AC-7.8); mỗi
  HV có nhiều nhất một cuộc tại một thời điểm; kết thúc khi một bên "Kết thúc", rời thành phố, chặn bên kia hoặc bị ngắt.
- **Trạng thái bận** — HV đang trong một cuộc trò chuyện riêng hoặc có một lời mời đang chờ (AC-6.7).
- **Việc chặn** — HV chặn, HV bị chặn (cùng workspace), thời điểm. Lưu lâu dài cho tới khi "Bỏ chặn" hoặc một trong hai
  bị xóa (AC-10.6). Chỉ có tác dụng một chiều với người chặn (AC-8.4) và không lộ cho người bị chặn (AC-8.5).
- **Ghi nhận quy tắc** — HV, thời điểm chọn "Tôi đã hiểu" (AC-8.2).
- **Danh sách từ cấm** — danh sách từ và cụm từ do hệ thống giữ (không ai sửa trong ứng dụng ở MVP): từ thô tục, xúc
  phạm tiếng Việt (có dấu, không dấu và các cách viết lách phổ biến) và tiếng Anh phổ biến. So khớp theo từ hoặc cụm từ
  nguyên vẹn, không phân biệt hoa thường và dấu; mỗi từ khớp thay bằng đúng "***". Nội dung danh sách do chủ sản phẩm cung
  cấp trước khi phát hành (§10); thay đổi danh sách không áp dụng lại cho tin đã gửi.
- **Ký tự** (giới hạn 200) — một ký tự nhìn thấy: một chữ có dấu, một chữ Hán hay một biểu tượng cảm xúc đều tính là 1.
- **Khung chat tối và phần tử giọt nước** (V26-48, theo người dùng: "trong suốt bóng nước chibi để không che cảnh quan
  của map"; V26-49: "các button, input typing, rồi bóng message đều thiết kế theo trang suốt theo style chibi giọt
  nước"; **V26-51**, theo chủ dự án kèm hình mẫu: "style cho layout chat giống như hình" — khung chat tối như khói, gần
  đục; **V26-52**, theo chủ dự án: "background trong suốt hơn , giảm độ mờ để thấy được UI map phía sau" — khung tối trong
  hơn, khoảng 70 %, nhòe nhẹ; **V26-99** — hiệu năng: không làm nhòe trên canvas 3D đang chạy, nền pha sẵn cùng độ đục)
  — trên bản 3D của S26:
  - **khung tối** (AC-12.1, V26-51; sửa V26-52, V26-99): bảng chat (thẻ "Kênh chung" hay "Trò chuyện với {Tên}") cùng menu "Tùy
    chọn", danh sách "Người chơi online", thẻ người chơi, hộp lời mời, dòng "Đang chờ {Tên} đồng ý…" — nền tối gần đen
    (ngả ô liu như hình mẫu) **pha sẵn**, độ đục **65 – 75 %** (chủ dự án chọn khoảng 70 %; V26-51: 80 – 90 %), **không
    làm nhòe** bản đồ phía sau (V26-99; V26-52: nhòe nhẹ 2 – 6 px trên trình duyệt làm nhòe được) — để nhà, đường phố,
    tên lơ lửng và nhân vật chibi phía sau vẫn **nhận ra được** qua khung (V26-51: "bản đồ chỉ còn thấy mờ"); menu "Tùy chọn" nằm trên bảng chat dùng cùng nền với bảng (chỗ chồng lên bảng
    trông đậm hơn — được); bo ≥ 16 px; thanh thẻ, bong bóng tin nhắn, ô nhập và nút bên trong khung theo bố cục và màu của
    REQ-13 (thẻ viên thuốc, bong bóng xám đậm chữ trắng / xanh lá tươi chữ tối, ô nhập viên thuốc tối), không phải giọt
    nước. Trước V26-51 các khung này là giọt nước 20 – 50 % và mọi thứ bên trong là giọt nước ≤ 70 %;
  - **phần tử giọt nước** (AC-12.5; V26-49, thu hẹp ở V26-51): **chỉ các phần tử chat nằm thẳng trên bản đồ** — hai nút
    tròn chat và huy hiệu của chúng, nút "Trò chuyện" nổi cạnh tên lơ lửng, bong bóng lời nói trên đầu nhân vật — mỗi
    phần tử là một giọt nước sáng riêng: nền sáng bán trong suốt pha sẵn (không làm nhòe bản đồ từ V26-99), viền tối
    mảnh cùng màu viền nút bản đồ của 019 (bong bóng lời nói: viền sáng mảnh), một vệt sáng mảnh phía trong mép trên
    (V26-104; trước: viền sáng mảnh cho mọi phần tử — mâu thuẫn với "cùng kiểu với 019" và với viền ≥ 3:1 của AC-12.2
    trên nền toàn trắng). Đây là **kiểu
    giọt nước dùng chung với 019** (bốn nút bản đồ và menu "Chỉ đường" — 019 REQ-16, 019 §7): cùng độ đục tổng ≤ 70 %,
    cùng quy tắc tương phản, cùng chế độ đục ≥ 95 %. Khung tối của V26-51 là kiểu riêng của chat 020, không thuộc kiểu
    dùng chung đó.

  **Độ đục** của một nền = mức che phủ của nền đó (0 % trong suốt hoàn toàn, 100 % che hết phía sau). **Độ đục tổng** ở
  một điểm = mức che phủ của mọi lớp nằm giữa bản đồ và người xem ở điểm đó; ở mọi điểm của một phần tử giọt nước ≤ 70 %
  (V26-49), để bản đồ luôn nhìn thấy được qua nó; khung tối không theo giới hạn này mà theo 65 – 75 % của AC-12.1
  (V26-52; 80 – 90 % ở V26-51), đo trên **nền riêng** của mỗi khung. **Tương phản** (AC-12.2, thay "chữ / nút / ô nhập
  trên nền riêng ≥ 85 %" của V26-48; giữ ở V26-51 và V26-52): chữ ≥ 4,5:1, biểu tượng / viền ô nhập / viền nút ≥ 3:1 so
  với màu thực tế ngay sau chúng, trong trường hợp xấu nhất phía sau là bản đồ toàn đen hoặc toàn trắng; cách đạt (màu
  chữ, viền hay bóng của chữ…) thuộc thiết kế — ô nhập viên thuốc tối trên khung tối vẫn cần một ranh giới (viền hay màu
  nền) đạt 3:1; từ V26-52 (khung 65 – 75 %) chữ phụ — "{Họ tên} · giờ", dòng chữ nhỏ dưới thanh thẻ, "{n}/200", gợi ý
  "Nhập tin nhắn…", thẻ không được chọn — phải trắng hay gần trắng ("xám nhạt" của AC-13.4 là xám rất nhạt) và viền ô
  nhập / viền nút sáng hơn một chút để vẫn đạt quy tắc này trên nền thử toàn trắng. Chế độ giảm độ trong suốt / tăng tương phản /
  tương phản cao: ≥ 95 % (AC-12.3). **Bản 2D:** không còn từ V26-96 (AC-12.6 bỏ; V26-51 – V26-52: cùng bố cục và màu tối, nền
  đục ≥ 95 %) — khi 3D không chạy được S26 hiện màn hình lỗi của 019, không có phần nào của chat (AC-1.10). **Không thuộc** hai kiểu trên (giữ
  nền đục như trước): hộp "Quy tắc trò chuyện", "Danh sách chặn", các hộp xác nhận ("Kết thúc", "Chặn"), dải thông báo
  kết nối, tên lơ lửng của HV khác. **Không làm nhòe (V26-99):** lớp làm nhòe phần canvas 3D đang chạy phía sau tốn rất
  nhiều trên điện thoại, nên mọi khung tối và phần tử giọt nước dùng nền đã pha sẵn màu với cùng độ đục; nhờ đó bản đồ
  phía sau hiện rõ nét (không nhòe) qua khung — quy tắc tương phản trên nền thử toàn đen / toàn trắng của AC-12.2 vẫn
  đảm bảo chữ đọc được. Màu, viền và vệt sáng cụ thể thuộc thiết kế (`docs/design/DESIGN.md`),
  không phải tiêu chí kiểm thử ngoài các con số trên và tên màu của REQ-13.
- **Bảng chat** (V26-49; **V26-51** theo chủ dự án: thẻ thay hai bảng) — **một** bảng duy nhất trên S26, mở từ nút tròn
  chat, kích thước ở NFR-9. Từ trên xuống: **thanh thẻ** dạng viên thuốc — thẻ **"Kênh chung"** luôn có, thẻ **"Trò
  chuyện với {Tên}"** chỉ có khi HV đang có cuộc trò chuyện riêng (từ AC-7.1 tới khi cuộc trò chuyện kết thúc với HV
  hay HV chọn "Đóng" sau khi bên kia rời — AC-7.6, AC-7.9), đứng sau thẻ "Kênh chung"; thẻ đang chọn là viên thuốc tối
  hơn; thẻ không được chọn mang huy hiệu tin mới — và bên phải thanh thẻ là nút tròn **"Tùy chọn"** (ba chấm) và nút
  tròn **"Thu gọn"** (mũi tên xuống) (AC-13.1); dòng chữ nhỏ của thẻ đang chọn; danh sách tin nhắn (AC-13.4 – AC-13.6);
  hàng nhập (AC-13.7). Đúng một thẻ được chọn khi bảng mở. Trong spec này **"bảng 'Kênh chung' mở"** = bảng chat mở với
  thẻ "Kênh chung" được chọn; **"bảng 'Trò chuyện với {Tên}' mở"** (bảng trò chuyện riêng) = bảng chat mở với thẻ đó
  được chọn; một bảng **"không mở" / "thu gọn"** = bảng chat thu gọn hoặc đang mở ở thẻ kia (AC-4.6, AC-7.5, AC-7.11,
  AC-11.3). Chọn thẻ đổi nội dung ngay (AC-13.2). **Menu "Tùy chọn"** (AC-13.3): thẻ "Kênh chung" — "Danh sách chặn";
  thẻ riêng — "Chặn", "Kết thúc" (sau khi bên kia rời chỉ còn "Chặn"; nút "Đóng" hiện ngay dưới dòng "{Tên} đã rời cuộc
  trò chuyện." — AC-7.6). Kết thúc hay "Đóng" cuộc trò chuyện → thẻ riêng biến mất, bảng đang mở chuyển sang thẻ "Kênh
  chung". "Thu gọn" / Esc → bảng về các nút tròn chat (AC-4.12, AC-7.9); Esc khi menu "Tùy chọn" đang mở chỉ đóng menu.
- **Tin nhắn trong bảng chat và ảnh đại diện** (V26-51, theo hình mẫu): tin của **HV khác** ở bên trái — ảnh đại diện,
  phía trên bong bóng dòng nhỏ xám nhạt "{Họ tên} · {giờ}", bong bóng xám đậm chữ trắng (AC-13.4); tin của **chính HV**
  (theo tài khoản, kể cả tin gửi từ thiết bị khác hay trước khi tải lại trang) ở bên phải — giờ nhỏ phía trên, bong bóng
  xanh lá tươi chữ tối, không có chữ "Bạn" nhìn thấy được, không ảnh đại diện; trình đọc màn hình đọc "Bạn" (AC-13.5).
  Mỗi tin có ảnh đại diện và tên riêng — không gộp các tin liền nhau của cùng một người. {giờ} = "HH:mm", hay "dd/MM
  HH:mm" cho tin "Kênh chung" gửi trước ngày hiện tại (AC-4.3); trò chuyện riêng chỉ "HH:mm" (AC-7.2). **Ảnh đại diện
  chữ cái** (AC-13.6): hình tròn màu nhạt, chữ cái đầu của **tên gọi** (từ cuối cùng của Họ tên — người Việt gọi nhau
  bằng tên, không bằng họ), viết hoa, giữ dấu ("Đ", "Á"); màu cố định theo người gửi (bảng màu và cách gán thuộc thiết
  kế); trình đọc màn hình bỏ qua. Không có ảnh chụp, nhân vật chibi hay màu do HV chọn.
- **Nút tròn chat** (V26-49, theo người dùng: "button icon chat click vào mới mở session chat"; sửa V26-51) — nút tròn
  đường kính 48 px có biểu tượng bong bóng chat ở góc dưới bên trái của bản đồ 3D của S26 (cách cạnh trái và cạnh
  dưới cửa sổ 16 px; không còn bản 2D — V26-96); cột nút bản đồ của 019 ("Phóng to", "Thu nhỏ", "Về nhân vật", "Chỉ đường") ở góc dưới bên phải.
  Hai loại: **"Kênh chung"** (AC-4.1) và **"Trò chuyện với {Tên}"** (chỉ có khi HV đang có cuộc trò chuyện riêng và bảng
  chat thu gọn, ngay bên phải nút "Kênh chung" — AC-7.9). **Từ V26-51 khi bảng chat mở không có nút tròn chat nào** —
  thanh thẻ thay chỗ cho chúng (AC-13.8; thay "nút của bảng kia vẫn nhìn thấy và chọn được" của V26-49). **Huy hiệu** =
  số tin mới chưa xem (AC-4.6, AC-7.11), trên nút tròn khi bảng thu gọn hoặc trên thẻ không được chọn khi bảng mở: không
  hiển thị khi 0, "99+" từ 100. Không còn trạng thái "mở rộng sẵn" theo chiều rộng cửa sổ hay lựa chọn nhớ trên thiết
  bị (V26-49 thay AC-4.2 cũ).
- **Câu chữ giao diện (nguyên văn; {Tên} = Họ tên của HV kia theo 001, {n} / {s} = số):**

  | Chỗ | Câu chữ | AC |
  |-----|---------|----|
  | Thanh trên S26 | "Đang online: {n}" | AC-1.6 |
  | Thẻ / thiết bị trước | "Bạn đang ở thành phố trên một thẻ hoặc thiết bị khác." · nút "Dùng ở đây" | AC-1.7 |
  | Thẻ người chơi, danh sách | nút "Trò chuyện", "Đi tới", "Chặn", "Đóng" · nhãn "Ở gần", "Đang bận" · (V26-106) nút "Hồ sơ" khi HV kia ở gần | AC-3.1, AC-3.2, AC-16.6 |
  | Hộp "Hồ sơ" (V26-106) | nhãn "Hồ sơ" · Họ tên (tên đọc được của hộp) · "Ảnh bìa của {Họ tên}" · "Ảnh đại diện của {Họ tên}" · "Đang học: {lớp} · {lớp} · {lớp}" (+ " +{k} lớp") · "Chưa có lớp đang học" · nhãn "Ở gần", "Đang bận" · nút "Trò chuyện", "Chặn" / "Bỏ chặn", "Đóng" · "Đang tải hồ sơ…" · "Không tải được hồ sơ." + nút "Thử lại" · "Đã chặn {Tên}." / "Đã bỏ chặn {Tên}." · "{Tên} đã rời thành phố." · nút "Hồ sơ" (dòng "Người chơi online", thẻ người chơi — chỉ khi ở gần) | AC-16.1 – AC-16.7, AC-16.9 |
  | Danh sách | tiêu đề "Người chơi online" · trống "Chưa có ai khác trong thành phố." | AC-3.2, AC-3.3 |
  | HV kia đã rời | "{Tên} đã rời thành phố." | AC-3.5, AC-6.8 |
  | Kênh chung | nút tròn (tên đọc được và chú thích) / thẻ "Kênh chung" · nút "Thu gọn" · nút "Tùy chọn" → mục "Danh sách chặn" · "Tin nhắn Kênh chung được giữ 24 giờ." · gợi ý "Nhập tin nhắn…" · "{n}/200" · nút "Gửi" (biểu tượng máy bay giấy; tên đọc được và chú thích) · "Có tin nhắn mới" · "99+" | AC-4.1 – AC-4.7, AC-4.11, AC-4.12, AC-13.1, AC-13.3, AC-13.7 |
  | Tin nhắn trong bảng chat (V26-51) | tin của HV khác: "{Họ tên} · HH:mm" (hay "{Họ tên} · dd/MM HH:mm") phía trên bong bóng · tin của chính HV: chỉ "HH:mm" nhìn thấy được, người gửi "Bạn" chỉ cho trình đọc màn hình · ảnh đại diện: một chữ cái hoa | AC-4.3, AC-7.2, AC-13.4 – AC-13.6 |
  | Kênh chung trống / lỗi | "Chưa có tin nhắn nào trong 24 giờ qua. Hãy chào mọi người!" · "Không tải được Kênh chung." · "Thử lại" | AC-4.4, AC-4.10 |
  | Tin nhắn | "Tin nhắn phải có từ 1 đến 200 ký tự." · "Một số từ không phù hợp đã được thay bằng ***." · "Bạn gửi tin nhắn quá nhanh. Vui lòng chờ {s} giây." · "Không gửi được tin nhắn. Vui lòng thử lại." | REQ-5 |
  | Lời mời — người mời | "Đang chờ {Tên} đồng ý…" · "Hủy lời mời" · "{Tên} đã từ chối lời mời." · "Lời mời đã hết hạn." · "{Tên} đang bận. Hãy thử lại sau." · "Hãy đến gần {Tên} hơn để trò chuyện." | REQ-6 |
  | Lời mời — người được mời | "{Tên} muốn trò chuyện với bạn." · "Đồng ý" · "Từ chối" | AC-6.2 |
  | Lời mời — bên còn lại | "Lời mời đã bị hủy." | AC-6.6 |
  | Trò chuyện riêng | "Trò chuyện với {Tên}" (tên thẻ — cắt kèm "…" khi không vừa — và tên đọc được của nút tròn khi thu gọn) · nút "Thu gọn" · nút "Tùy chọn" → mục "Chặn", "Kết thúc" · "Cuộc trò chuyện này không được lưu lại." · "Kết thúc trò chuyện với {Tên}? Tin nhắn sẽ không được lưu lại." · "Ở lại" · "{Tên} đã rời cuộc trò chuyện." · "Đóng" · "{Tên} đang mất kết nối. Tin nhắn chưa được gửi." | REQ-7, AC-9.6 |
  | Chặn | "Chặn {Tên}? Bạn sẽ không nhận lời mời trò chuyện và không thấy tin nhắn Kênh chung của người này nữa." · "Chặn" · "Hủy" · "Đã chặn {Tên}." · "Danh sách chặn" · "Bỏ chặn" · "Đã bỏ chặn {Tên}." · "Bạn chưa chặn ai." | REQ-8 |
  | Quy tắc | tiêu đề "Quy tắc trò chuyện" · nút "Tôi đã hiểu" · nội dung ở bảng dưới | AC-8.1 |
  | Kết nối | "Mất kết nối. Đang kết nối lại…" · "Không kết nối được thành phố trực tuyến. Bạn vẫn dùng được bản đồ và trò chơi." · "Thử lại" | REQ-9 |
  | 3D không chạy được (câu chữ của 019, V26-96) | "Không tải được hình 3D" · "Về trang chủ" — không có câu chữ nào của 020 trên màn hình này | AC-1.10 |
  | Đang khôi phục hình 3D (câu chữ của 019, V26-99) | "Đang tải lại hình…" — lớp thành phố vẫn ở nguyên, không có câu chữ mới của 020 | AC-1.12 |

- **Quy tắc trò chuyện (nguyên văn — AC-8.1):**

  | # | Nội dung |
  |---|----------|
  | 1 | Hãy lịch sự và tôn trọng mọi người. Không dùng lời lẽ thô tục, xúc phạm hay quấy rối. |
  | 2 | Không chia sẻ thông tin cá nhân như số điện thoại, địa chỉ, mật khẩu hay tài khoản mạng xã hội. |
  | 3 | Tin nhắn Kênh chung được mọi học viên trong thành phố đọc và được giữ 24 giờ. Trò chuyện riêng không được lưu lại. |
  | 4 | Từ ngữ không phù hợp sẽ tự động được thay bằng ***. |
  | 5 | Bạn có thể chặn người làm phiền mình bất cứ lúc nào bằng nút "Chặn". |

- Tham chiếu (không thuộc module này): bản đồ thành phố, mặt đi được, điểm xuất phát, điểm trước cửa, tốc độ đi, nhân
  vật của chính HV, màn hình lỗi khi 3D không chạy được (V26-96), giảm chuyển động (019); nhân vật chibi và nhân vật mặc định (011); tài khoản HV, Họ tên,
  phiên, khóa, xóa (001).

## 8. Edge Cases & Error Handling

- Workspace chỉ có một HV online: "Đang online: 1", danh sách "Chưa có ai khác trong thành phố." (AC-3.3); "Kênh chung"
  vẫn gửi được.
- Hai HV mời nhau gần như cùng lúc: lời mời hệ thống nhận trước được giữ, lời mời sau bị từ chối "{Tên} đang bận. Hãy thử
  lại sau." (AC-6.7, AC-6.8). Người được mời "Đồng ý" ở giây 30,5: lời mời đã hết hạn theo thời gian của hệ thống (AC-6.5).
- Người mời đi xa trong lúc lời mời đang chờ: lời mời vẫn hợp lệ, "Đồng ý" vẫn mở trò chuyện (AC-6.3). Người mời hay
  người được mời vào một tòa nhà (rời thành phố) khi lời mời đang chờ: bên kia thấy "Lời mời đã bị hủy." trong ≤ 2 giây
  (AC-6.6) — không phải "Lời mời đã hết hạn."; người được mời đi, chọn công trình hay "Quay lại" được ngay trong lúc hộp
  lời mời còn hiện, không phải trả lời trước (AC-6.9).
- Đang trò chuyện riêng mà vào tòa nhà, mở "Quay lại" hay đóng thẻ: cuộc trò chuyện kết thúc, bên kia thấy "{Tên} đã rời
  cuộc trò chuyện." (AC-7.7); không có hộp xác nhận (giả định §12). Đang trò chuyện mà mở "Lịch sử xu" (vẫn ở S26):
  cuộc trò chuyện tiếp tục.
- Nhiều HV đứng sát nhau ở quảng trường: nút "Trò chuyện" nổi chỉ cho 3 người gần nhất (AC-6.1); người khác mời qua thẻ
  người chơi hay danh sách; tên lơ lửng của những người đứng cùng một chỗ được nâng thành tầng, không che nhau, mỗi tên và
  nút "Trò chuyện" nổi của nó chọn được (tới 9 người — AC-1.11); đông hơn nữa danh sách "Người chơi online" luôn đọc được.
- HV mở S26 ở thẻ thứ hai: thẻ trước hiện "Bạn đang ở thành phố trên một thẻ hoặc thiết bị khác." (AC-1.7); cuộc trò
  chuyện riêng và lời mời ở thẻ trước kết thúc như khi rời thành phố.
- Thẻ S26 chạy nền (chuyển ứng dụng, khóa màn hình): HV vẫn ở trong thành phố khi kết nối còn (AC-9.9, V26-99); khi trình
  duyệt cắt kết nối → AC-1.5; quay lại thẻ → kết nối lại ngay, không chờ khoảng thử lại (AC-9.9), và xuất hiện lại ở vị trí
  hiện tại; trong lúc ẩn thiết bị không tự thử kết nối lại. Trình duyệt đóng băng trang một lúc (điện thoại tiết kiệm pin)
  rồi chạy lại → như khi trang hiện lại (AC-9.9).
- **Mạng chập chờn (V26-99):** máy báo "không có mạng" → dải "Mất kết nối. Đang kết nối lại…" hiện ngay, không thử cho tới
  khi có mạng (AC-9.8); mạng có nhưng máy chủ không trả lời → thử lại sau khoảng 1, 2, 3, 3… giây có ngẫu nhiên, không quá 4
  giây giữa hai lần (AC-9.7, AC-9.2); hết 60 giây → "Không kết nối được thành phố trực tuyến. …" + "Thử lại" (AC-9.4). Mở S26
  lần hai trong cùng trang (quay lại từ sảnh chờ) → vẫn một kết nối (AC-9.10).
- HV chạm liên tục 10 điểm trong 1 giây (V26-99): hệ thống áp dụng nhiều nhất 5 lần, đích sau cùng thắng, không báo gì;
  người khác thấy nhân vật đi tới và dừng ở điểm chạm sau cùng (AC-2.6).
- Tin chỉ có khoảng trắng: "Gửi" tắt (AC-5.1); tin đúng 200 ký tự: gửi được; 201: không nhập được / bị từ chối (AC-5.2).
  Một từ cấm nằm bên trong một từ khác dài hơn không bị thay (so khớp nguyên từ, §7).
- Gửi 2 tin trong 0,5 giây → tin thứ hai bị từ chối, chờ 1 giây; tin bị từ chối không tính vào giới hạn 20 tin / 60 giây
  (AC-5.4).
- Tin gửi lúc 08:00 ngày 05/11 biến mất lúc 08:00 ngày 06/11 trên mọi bảng đang mở (AC-4.8); tin gửi lúc 23:50 hôm qua
  hiển thị "04/11 23:50" (AC-4.3).
- Chặn một HV đang offline từ tên người gửi trong "Kênh chung": được (AC-8.3). Bỏ chặn: tin còn trong 24 giờ của người đó
  hiện lại (AC-8.8). Người bị chặn mời người chặn: lời mời "hết hạn" sau 30 giây, người chặn không thấy gì (AC-8.5).
- GV khóa HV đang trò chuyện riêng: HV bị ngắt ≤ 2 giây (AC-1.9, AC-10.5), bên kia thấy "{Tên} đã rời cuộc trò chuyện.", tin "Kênh chung"
  cũ của HV vẫn hiện tới đủ 24 giờ (AC-10.5). GV xóa HV: tin của HV biến mất ngay, HV khỏi mọi "Danh sách chặn" (AC-10.6).
- GV sửa Họ tên HV: tên mới ở lần vào thành phố kế tiếp của người xem (AC-10.7). HV lưu nhân vật mới (011) ở S10 rồi vào
  lại S26: người khác thấy nhân vật mới; nhân vật không đổi khi HV đang ở trong thành phố (đổi nhân vật chỉ ở S10).
- Họ tên dài hơn 24 ký tự: tên lơ lửng cắt kèm "…", thẻ người chơi và danh sách hiện đủ (NFR-9).
- Mất kết nối ≤ 10 giây khi đang trò chuyện riêng: cuộc trò chuyện giữ nguyên (AC-9.5); bên kia gửi trong lúc đó →
  "{Tên} đang mất kết nối. Tin nhắn chưa được gửi." (AC-9.6). Hệ thống khởi động lại: mọi thiết bị kết nối lại theo REQ-9,
  "Kênh chung" còn nguyên, mọi cuộc trò chuyện riêng đã kết thúc (không lưu).
- **Mất hình 3D giữa chừng (V26-99):** iPhone chuyển ứng dụng hay thiếu bộ nhớ làm mất ngữ cảnh 3D → 019 chờ tối đa 3
  giây ("Đang tải lại hình…" sau 1 giây); HV vẫn ở trong thành phố, người khác vẫn thấy HV, lời mời và cuộc trò chuyện
  riêng giữ nguyên; ngữ cảnh trở lại → bản đồ tiếp tục, nhân vật người khác ở vị trí hiện tại của họ, bảng chat như cũ
  (AC-1.12); không trở lại trong 3 giây → màn hình lỗi và HV rời thành phố (AC-1.10). Phần 3D tải lỗi lần đầu → tự thử lại
  sau 0,5 giây rồi 1,5 giây; phần 3D cũ sau một lần phát hành mới → trang tải lại một lần (019) — chỉ khi vẫn lỗi mới
  hiện màn hình lỗi.
- **Thiết bị không chạy được 3D (V26-96; sửa V26-99):** không có WebGL, phần 3D không tải được sau các lần thử lại hay cảnh
  3D lỗi khi mở → S26 hiện "Không tải được hình 3D" + "Về trang chủ" của 019; HV không ở trong thành phố, người khác không thấy HV, "Đang online"
  không tính HV, màn hình lỗi không có nút tròn chat, bảng chat hay hộp lời mời (AC-1.10). Cảnh 3D lỗi khi HV đang ở trong
  thành phố mà không phục hồi được → HV rời như AC-1.4: lời mời bị hủy (AC-6.6), cuộc trò chuyện riêng kết thúc (AC-7.7). Không còn bản 2D, nên
  mọi lời mời đều cần ở gần (AC-6.8).
- **Rời S26 ngay khi vừa mở (sau QA TC-004):** HV mở S26 rồi vào màn hình đang tải / sảnh chờ / Cửa hàng ngay trong lúc
  thiết bị còn đang kết nối vào thành phố → nhân vật của HV không hiện (lại) trên máy người khác, "Đang online" không tính
  HV (AC-1.4); không có "bóng ma" chờ hết thời gian giữ chỗ.
- **Phiên kết thúc (sau QA TC-004):** HV xác nhận "Đăng xuất khỏi SAT?" (001) ở S26 hay ở thẻ khác của cùng phiên, đặt lại
  mật khẩu (phiên cũ kết thúc), GV khóa hay xóa HV → HV ra khỏi thành phố ≤ 2 giây, không chờ 9 – 10 giây của việc mất kết
  nối (AC-1.9); thiết bị của HV đó về A01 ở yêu cầu kế tiếp (AC-10.2).
- **Chặn khi đang có lời mời (V26-97 Q3):** Bảo Long mời Minh Anh, Minh Anh chặn Bảo Long → hộp lời mời của Minh Anh đóng,
  ở máy Bảo Long dòng "Đang chờ Minh Anh đồng ý…" biến mất không kèm dòng nào (không "Lời mời đã bị hủy.", không "Lời mời
  đã hết hạn.") (AC-6.6, AC-8.5, AC-8.6). Minh Anh mời Bảo Long rồi chặn Bảo Long → Bảo Long thấy "Lời mời đã bị hủy." như
  khi Minh Anh chọn "Hủy lời mời" (AC-8.6). Sau khi chặn, máy Minh Anh không còn nút "Trò chuyện" nào cho Bảo Long — kể cả
  nút tắt trong danh sách hay trên thẻ (AC-8.4).
- **Bàn phím ảo trên điện thoại (sau QA TC-083):** 360×640, bàn phím che 300 px → phần nhìn thấy cao 340 px: bảng chat
  cao 340 px, nằm ngay trên bàn phím, ô nhập và "Gửi" thấy trọn; cửa sổ thấp (ví dụ 360×420, không bàn phím): bảng cao
  320 px thay 70 % = 294 px (NFR-9).
- HV vào thành phố lần đầu: hộp "Quy tắc trò chuyện" hiện; tới khi chọn "Tôi đã hiểu" HV không gửi được tin hay lời mời
  (AC-8.1); "Quay lại" vẫn rời S26 được.
- Người chưa đăng nhập / phiên hết hạn: A01 rồi về S26 (AC-10.2, 019 AC-2.2). GV mở S26: A05 (019 AC-2.3, AC-10.3).
- **Khung chat tối và phần tử giọt nước (V26-48; sửa V26-49, V26-51, V26-52, V26-99):** phía sau khung là trời sáng, bãi cỏ, mái
  nhà tối hay nhiều nhân vật — hay trong kiểm thử là nền toàn đen / toàn trắng — → mọi chữ trên khung tối và trên giọt
  nước vẫn đạt ≥ 4,5:1, biểu tượng / viền ≥ 3:1 (AC-12.2), kể cả chữ phụ ("{Họ tên} · giờ", "{n}/200", gợi ý) trên bảng
  chat 65 – 75 % đặt trên nền thử toàn trắng; qua bảng chat (65 – 75 %, không nhòe từ V26-99 — AC-12.1) vẫn nhận ra được nhà, đường
  phố, tên lơ lửng và nhân vật chibi phía sau (V26-52), và thấy rõ bản đồ qua nút tròn chat, nút "Trò chuyện" nổi và
  bong bóng lời nói (≤ 70 %, AC-12.5); menu "Tùy chọn" mở trên bảng chat → cùng nền với bảng, chỗ chồng lên bảng đậm hơn
  (AC-12.1); chạm vào khoảng trống giữa
  các tin nhắn → không có gì xảy ra trên bản đồ (AC-12.4); bật "giảm độ trong suốt", "tăng tương phản" hay tương phản cao
  của hệ điều hành → khung và mọi phần tử đục ≥ 95 % (AC-12.3); mọi trình duyệt: khung tối và giọt nước không nhòe,
  cùng độ đục (AC-12.1, AC-12.5, V26-99); hộp "Quy tắc trò chuyện", "Danh sách
  chặn" và các hộp xác nhận vẫn đục như trước. Menu "Chỉ đường" của 019 (giọt nước sáng) nổi trên bảng chat tối và nút
  tròn chat, không bị chúng che (019 AC-14.3); hộp lời mời tới khi menu "Chỉ đường" đang mở thì menu đóng (019 AC-14.6).
- **Nút tròn chat và bảng chat (V26-49; sửa V26-51):** S26 mở trên máy tính 1440 px → không có bảng nào mở, chỉ nút tròn
  "Kênh chung" ở góc dưới bên trái, không có huy hiệu (AC-4.2, AC-4.6); trước V26-49 HV từng để bảng mở rộng trên thiết
  bị đó → vẫn không mở (AC-4.2). 50 tin của 24 giờ qua tải lúc vào thành phố không tính vào huy hiệu; 3 tin mới của người
  khác → huy hiệu "3"; tin của người HV đã chặn → không tính (AC-4.6). Gõ dở "你好" rồi "Thu gọn" → mở lại thấy "你好"
  trong ô nhập (AC-4.12); tải lại trang → mất (không lưu). Lời mời được "Đồng ý" khi bảng chat đang mở ở thẻ "Kênh chung"
  → thẻ "Trò chuyện với {Tên}" xuất hiện và được chọn trong cùng bảng, chữ đang gõ ở thẻ "Kênh chung" được giữ (AC-7.1,
  AC-7.12); khi bảng đang thu gọn → bảng mở ở thẻ riêng. Đang trò chuyện riêng, chọn thẻ "Kênh chung" → nội dung đổi
  ngay, bong bóng lời nói trên đầu hai nhân vật vẫn hiện, tin riêng mới làm tăng huy hiệu trên thẻ riêng và vẫn được
  trình đọc màn hình đọc (AC-7.3, AC-7.11, AC-11.3, AC-13.2). Bên kia "Kết thúc" khi thẻ riêng không được chọn → huy
  hiệu tăng 1; chọn thẻ thấy "{Tên} đã rời cuộc trò chuyện." và nút "Đóng" ngay dưới; "Đóng" → thẻ riêng (hay nút tròn
  riêng) biến mất, bảng ở thẻ "Kênh chung" (AC-7.6, AC-7.9, AC-7.11). HV "Kết thúc" hay "Chặn" người đang trò chuyện →
  thẻ và nút tròn riêng biến mất, bảng đang mở chuyển sang thẻ "Kênh chung" (AC-7.6, AC-8.6). Esc trong bảng → thu về
  nút tròn của thẻ đang chọn, tiêu điểm về nút đó (AC-4.12, AC-7.9); Esc khi menu "Tùy chọn" đang mở → chỉ đóng menu
  (AC-13.3). Điện thoại 390 px: bảng mở cao 70 % cửa sổ, che cột nút bản đồ của 019 — thu gọn bảng để dùng "Phóng to",
  "Chỉ đường"… (NFR-9); máy tính 1280×720: bảng từ ngay dưới thanh trên tới cách cạnh dưới 16 px; 1920×1080: bảng cao
  đúng 720 px, cách cạnh dưới 16 px, mép trên nằm thấp hơn thanh trên — không đòi cùng lúc sát thanh trên (NFR-9). Mất kết nối khi bảng đang thu gọn → nút tròn vẫn chọn được, "Gửi" trong bảng tắt (AC-9.1).
  Mở, thu gọn bảng chat hay chuyển thẻ không đổi mức phóng to hay góc nhìn của bản đồ (019 §7).
- **Bố cục theo hình mẫu (V26-51):** Bảo Long gửi 3 tin liền nhau → cả 3 tin đều có ảnh đại diện "L" và dòng "Bảo Long ·
  HH:mm" (AC-13.4); tin của Minh Anh gửi từ điện thoại vẫn ở bên phải, xanh lá, khi Minh Anh mở S26 trên máy tính hay
  tải lại trang (AC-13.5); hai người tên "Long" và "Linh" có cùng chữ "L" — có thể cùng màu, Họ tên phía trên bong bóng
  phân biệt họ (AC-13.6); Họ tên dài 60 ký tự → dòng tên cắt kèm "…", giờ vẫn đủ, bong bóng vẫn đủ nội dung (AC-13.4);
  Họ tên bên kia dài → tên thẻ riêng cắt kèm "…", di chuột / Tab tới thẻ thấy chú thích tên đầy đủ (AC-13.1, NFR-9); GV
  sửa Họ tên (001) → chữ cái và tên mới ở lần vào thành phố kế tiếp của người xem (AC-10.7); menu "Tùy chọn" đang mở khi
  cuộc trò chuyện riêng bắt đầu hay khi chuyển thẻ → menu đóng, thẻ mới được chọn (AC-7.12, AC-13.2 — menu thuộc thẻ đang
  chọn); gõ biểu tượng cảm xúc từ bàn phím của thiết bị → gửi được, hiện đúng trong bong bóng, không có nút biểu tượng
  cảm xúc nào trong ô nhập (AC-5.5, AC-13.7).
- **Bản đồ rộng hơn (019 V26-48):** HV khác đi trên bãi cỏ công viên, sân sau, bãi cỏ quanh thị trấn và dừng ở bìa rừng
  — vẫn đúng lộ trình của họ (AC-2.1); "Đi tới" đưa nhân vật tới điểm đi được gần người kia nhất, có thể là bãi cỏ
  (AC-3.4); hệ thống từ chối vị trí / lộ trình nằm trên vật cản hay trong bìa rừng (NFR-5). Ở mức nhỏ nhất của 019 cả 100
  HV có thể cùng ở trong khung nhìn — tên lơ lửng của tới 9 người cùng một chỗ được nâng thành tầng (AC-1.11), đông hơn
  có thể chồng nhau, danh sách "Người chơi online" luôn đọc được; hiệu
  năng theo NFR-3. Một HV đi bằng "Chỉ đường" (019 REQ-15) được người khác thấy như mọi lần đi (AC-2.1); "Đi tới" rồi
  "Chỉ đường" (hay ngược lại) → lần chọn sau thay đích (019 AC-12.8, AC-15.1).
- **Thiết bị chậm (V26-86; sửa V26-99):** bản đồ nặng trên điện thoại yếu → 019 hạ chất lượng hình (độ phân giải vẽ, độ nét
  bóng, tần số vẽ vật trang trí) thay việc dừng chuyển động trang trí của 019 AC-11.6 cũ; mọi chuyển động, nhân vật và chat
  vẫn còn, nhân vật của HV khác vẫn đi từ từ theo lộ trình với hoạt ảnh bước đi như nhân vật của chính HV (AC-2.5); chỉ khi
  thiết bị yêu cầu giảm chuyển động thì nhân vật của HV khác mới tới thẳng đích (AC-2.4). Nhân vật ở xa vẽ đơn giản (NFR-3)
  vẫn đổi vị trí theo lộ trình.
- **Hộp "Hồ sơ" (V26-106):**
  - Khoảng cách đúng 3 mét bản đồ khi chạm → "ở gần" (≤ 3, §7) → hộp "Hồ sơ"; HV kia đang đi ngang qua → khoảng cách
    tính ở lúc chạm trên thiết bị người chạm. Hai nhân vật đi xa nhau khi hộp đang mở → hộp vẫn mở (không tự đóng), nhãn
    "Ở gần" mất và nút "Trò chuyện" tắt trong ≤ 1 giây như trên thẻ người chơi, không có "Đi tới" trong hộp; lại gần →
    nhãn hiện lại, nút dùng lại được (AC-16.3, AC-16.5).
  - Chạm nhân vật đang đứng chồng lên nhau → mở hộp của nhân vật trên cùng ở chỗ chạm (như thẻ người chơi); chạm tên lơ
    lửng đã được nâng lên (AC-1.11) → hộp của đúng người mang tên đó.
  - HV kia đang trò chuyện riêng với chính HV → "Trò chuyện" mở thẻ "Trò chuyện với {Tên}" (AC-16.5), không có nhãn
    "Đang bận"; HV kia đang bận với người khác → nhãn "Đang bận", không có "Trò chuyện"; chính HV đang bận với người khác
    (lời mời đang chờ, trò chuyện riêng) → "Trò chuyện" tắt (AC-6.7); HV chưa chọn "Tôi đã hiểu" → hộp "Quy tắc trò
    chuyện" vẫn chặn việc mời (AC-8.1), hộp "Hồ sơ" vẫn xem được.
  - HV đã chặn HV kia → vẫn mở được hộp (nhân vật vẫn hiện — AC-8.5), nút "Bỏ chặn", không có "Trò chuyện" (AC-8.4).
    HV kia đã chặn HV → HV không biết (AC-8.5): hộp hiện bình thường, "Trò chuyện" gửi lời mời và lời mời hết hạn sau 30
    giây như AC-8.5.
  - HV kia đổi ảnh, được thêm / gỡ khỏi lớp, lớp chuyển sang "Đã kết thúc", GV sửa Họ tên trong lúc hộp đang mở → hộp
    giữ nội dung lúc mở; lần mở hộp kế tiếp thấy dữ liệu mới (ảnh cũ ngừng được cung cấp ≤ 60 giây — 011 AC-14.4). GV gỡ
    ảnh không phù hợp → ảnh mặc định ở lần mở kế tiếp.
  - HV kia bị khóa / xóa trong lúc hộp mở → HV kia bị ngắt (AC-10.5, AC-10.6) → hộp đóng kèm "{Tên} đã rời thành phố.";
    địa chỉ ảnh đã chép từ hộp không còn mở được khi hai người không còn cùng ở trong thành phố và không học chung lớp
    (011 AC-14.2, AC-14.3).
  - Mất kết nối thành phố khi hộp đang mở → nhân vật người khác ẩn (AC-9.1) → hộp đóng (giả định: như thẻ người chơi);
    hộp đang tải mà mất mạng → "Không tải được hồ sơ." (AC-16.9), đóng rồi mở lại hộp là cách thử lại.
  - Chạm chính nhân vật của mình → không có hộp "Hồ sơ" (hành vi của 019 không đổi); hồ sơ của chính mình vẫn xem ở S10.
  - Giảm chuyển động → hộp mở / đóng không có hoạt ảnh trượt hay phóng to (giả định); giảm độ trong suốt / tăng tương phản
    → nền ≥ 95 % (AC-16.7).
  - Hộp lời mời "{Tên} muốn trò chuyện với bạn." tới trong lúc hộp "Hồ sơ" đang mở → cả hai cùng hiện, hộp lời mời nhận
    tiêu điểm (AC-11.2) và khi đóng đưa tiêu điểm về hộp "Hồ sơ"; hộp "Hồ sơ" không che nút "Đồng ý" / "Từ chối" (giả định).

## 9. Out of Scope

- GV đọc, kiểm duyệt, xuất hay xóa tin nhắn; GV xem ai đang online hay danh sách chặn; nút "Báo cáo" vi phạm (chỉ có
  "Chặn"); kiểm duyệt bằng AI.
- Lịch sử trò chuyện riêng; nhắn tin cho người không ở trong thành phố; thông báo đẩy hay email về tin nhắn, lời mời.
- Trò chuyện nhóm (từ 3 người), kênh theo lớp, nhiều kênh, bạn bè, theo dõi.
- Gửi ảnh, tệp, nhãn dán, tin nhắn thoại; gọi thoại / video; bộ chọn biểu tượng cảm xúc; sửa, xóa hay thu hồi tin; "đã
  xem", "đang gõ".
- Bong bóng lời nói cho tin "Kênh chung" (AC-4.9).
- Thành phố chung giữa các workspace; nhiều "phòng" hay "máy chủ" trong một workspace; giới hạn cứng số người trong thành
  phố (NFR-2 là mục tiêu năng lực, không phải giới hạn).
- Trao đổi hay tặng xu, trang bị; xem số xu hay trang bị sở hữu của người khác (ngoài nhân vật đang mặc); cử chỉ, biểu
  cảm, đánh nhau; nhân vật va chạm nhau.
- GV hay HV sửa danh sách từ cấm trong ứng dụng.
- Thấy HV khác trong màn hình đang tải, S27, trò chơi (S23, S25) hay Cửa hàng (S24).
- Dịch tin nhắn, kiểm tra chính tả, gợi ý từ tiếng Trung.
- (V26-96) Bản 2D của thành phố: thấy người khác, chat, lời mời hay "Đang online" trên thiết bị không chạy được 3D; thử
  lại 3D ngay trên màn hình lỗi (019 chỉ có "Về trang chủ").
- (V26-48) HV tự chỉnh độ trong suốt, màu hay kiểu của khung chat; kéo / đổi cỡ khung chat; kiểu bong bóng nước cho hộp
  "Quy tắc trò chuyện", "Danh sách chặn", hộp xác nhận hay bản 2D (bong bóng lời nói trên đầu nhân vật thành giọt nước
  từ V26-49).
- (V26-49) Nhớ bảng chat mở hay đóng giữa các lần mở S26; hai bảng chat cùng mở; kéo hay đổi chỗ nút tròn chat; nút tròn
  chat hay huy hiệu tin mới ở màn hình khác ngoài S26 (ví dụ trên mục "Giải trí" của thanh tab); âm thanh hay rung báo
  tin mới; kiểu giọt nước cho tên lơ lửng, thanh trên hay dải thông báo kết nối.
- (V26-51) Nút hay bộ chọn biểu tượng cảm xúc trong ô nhập (HV vẫn gõ biểu tượng cảm xúc từ bàn phím của thiết bị —
  quyết định của chủ dự án); ảnh đại diện bằng ảnh chụp, bằng nhân vật chibi hay màu do HV chọn; gộp các tin liền nhau
  của cùng một người; ẩn / hiện giờ gửi; chủ đề sáng cho bảng chat hay HV tự chọn màu bong bóng; thêm thẻ khác (nhiều
  nhất hai thẻ: "Kênh chung" và một trò chuyện riêng), đóng hay sắp xếp lại thẻ "Kênh chung", vuốt để chuyển thẻ; đổi
  kiểu giọt nước của nút bản đồ và menu "Chỉ đường" của 019.
- (V26-106) Mở trò chuyện riêng **không cần lời mời** từ hộp "Hồ sơ" (giả định: giữ quy tắc mời — đồng ý); hộp "Hồ sơ"
  cho HV ở xa bằng cách chạm (ở xa vẫn là thẻ người chơi); trong hộp: nhân vật chibi 3D, trang bị, số xu, điểm, tiến độ,
  hạng, lớp đã kết thúc, lớp học chung, email, số điện thoại, bạn bè / theo dõi, "Báo cáo"; mở S12 hay S10 từ hộp; GV xem
  hồ sơ trong thành phố; HV tự ẩn ảnh hay lớp khỏi người trong thành phố; hộp "Hồ sơ" ở màn hình ngoài S26.

## 10. Assumptions & Dependencies

Quyết định của stakeholder được dùng: D1 (workspace cô lập), V14-1 / V15 (Tự học chỉ cho HV), V26-19 / V26-33 (nhân vật
011), V26-44 / V26-45 (019: S26, bản đồ phố phường, nhân vật đi bộ), **V26-46** (2026-11-05: module 020 — §12),
**V26-48** (2026-11-05: khung chat trong suốt; 019 mở rộng mặt đi được tới bìa rừng, mức phóng to mới, "Chỉ đường" — §12),
**V26-49** (2026-11-06: chat chỉ mở từ nút tròn, một bảng chat một lúc, bảng cao hơn, mọi phần tử chat là giọt nước trong
suốt; 019: menu "Chỉ đường" có biểu tượng 3D, nút bản đồ giọt nước — §12), **V26-51** (2026-11-06: bảng chat theo hình
mẫu của chủ dự án — một bảng tối như khói ≈ 85 % có thanh thẻ "Kênh chung" | "Trò chuyện với {Tên}", menu "Tùy chọn",
ảnh đại diện chữ cái, tin của mình bong bóng xanh lá không ghi "Bạn", ô nhập không có nút biểu tượng cảm xúc; chỉ phần
tử nằm trên bản đồ còn là giọt nước — §12; chỉ 020), **V26-52** (2026-11-06: khung chat tối trong hơn — độ đục 65 – 75 %
thay 80 – 90 %, nhòe nhẹ 2 – 6 px để nhận ra bản đồ phía sau; quy tắc tương phản giữ nguyên — §12; chỉ 020),
**V26-86** (2026-12-02: thiết bị chậm chỉ dừng chuyển động trang trí — nhân vật của HV khác vẫn đi từ từ, chỉ giảm chuyển
động làm chúng tới thẳng đích; đưa vào spec ở V26-95, 2026-12-03 — AC-2.4, AC-2.5, §12), **V26-96** (2026-12-04: bỏ bản
2D trên các màn hình Giải trí — 3D không chạy được thì hiện màn hình lỗi "Không tải được hình 3D" + "Về trang chủ"; thành
phố chỉ có trên bản đồ 3D — AC-1.10, §12), **V26-97** (2026-12-04, Q3: chặn người đang mời mình thì lời mời đóng im lặng
với người đó — AC-6.6, AC-8.6, §12), **V26-99** (2026-12-04: hiệu năng khu Giải trí — chất lượng hình thích ứng thay chế độ
đứng yên khi chậm, không bỏ tính năng nào trên điện thoại; khôi phục ngữ cảnh 3D và thử lại phần 3D, màn hình lỗi chỉ khi
phục hồi thất bại; bản đồ S26 được giữ suốt lần ghé Giải trí (ADR-0014); không làm nhòe trên canvas 3D đang chạy; kết nối
lại bền hơn; ngân sách hiệu năng — AC-1.10, AC-1.12, AC-2.5, AC-2.6, AC-9.7 – AC-9.10, AC-12.1, AC-12.5, NFR-3, NFR-10, §12).

Phụ thuộc module:

- **019** — S26 và mọi thứ trên đó: bản đồ, mặt đi được, điểm xuất phát, điểm trước cửa, tốc độ đi (AC-12.7), nhân vật
  của chính HV và vòng đánh dấu, góc nhìn, danh sách công trình, màn hình lỗi khi 3D không chạy được (019 AC-11.7 thêm theo
  V26-96 — 020 AC-1.10 dựa vào nó; spec 019 được sửa cùng lúc ở phiên khác; từ V26-99 019 cũng sở hữu việc chờ khôi phục
  ngữ cảnh 3D với "Đang tải lại hình…", việc thử lại phần 3D, việc ghi nhật ký lý do của màn hình lỗi, chất lượng hình thích
  ứng và việc giữ bản đồ S26 suốt lần ghé Giải trí — 020 AC-1.10, AC-1.12, AC-2.5 và NFR-10 dựa vào chúng), giảm chuyển động, thanh trên (nơi đặt "Đang
  online: {n}"). 020 chỉ thêm lớp người chơi và trò chuyện; không đổi AC nào của 019. **019 phải được duyệt lại (V26-45)
  và xây trước 020.** **Tác động của 019 V26-48 lên 020 (ghi vào spec này cùng V26-48):** (a) mặt đi được của 019 nay là
  mọi chỗ trên mặt đất tới mép bìa rừng — phần kiểm tra vị trí / lộ trình ở hệ thống (NFR-5) phải dùng đúng mặt đi được
  mới đó (câu chữ của NFR-5, AC-1.8, AC-3.4 không đổi vì đã tham chiếu 019); (b) mức nhỏ nhất của 019 thấy toàn bộ bản đồ
  nên cả 100 HV có thể ở trong khung nhìn — NFR-3 nay đo cả ở mức đó; (c) một lần đi bằng "Chỉ đường" (019 REQ-15) là một
  lần đi của 019 REQ-12 nên AC-2.1 áp dụng; (d) "Đi tới" và "Chỉ đường" cùng đặt đích — lần chọn sau thay đích; (e) bảng
  "Chỉ đường" không bị khung chat che và đóng khi hộp lời mời tới — hành vi thuộc 019 (019 AC-14.3, AC-14.6); (f) 019 tính
  các mức phóng to theo phần cửa sổ không bị khung 020 ghim ở cạnh che (019 §7) — *thay bởi V26-49, mục (j)*.
  Câu chữ của 020 ("ở quảng trường", "vỉa hè trước Cửa hàng") vẫn đúng. **Tác động qua lại của V26-49 (019 và 020 được
  sửa cùng lúc):** (g) nút tròn chat ở góc dưới bên trái, cột nút bản đồ của 019 ("Phóng to", "Thu nhỏ", "Về nhân vật",
  "Chỉ đường" — nút tròn 48 px kiểu giọt nước, 019 AC-14.1, REQ-16) ở góc dưới bên phải; bảng chat trên cửa sổ rộng hơn
  430 px không chồng lên cột đó, trên cửa sổ ≤ 430 px được đè lên cột đó tới khi thu gọn (NFR-9); (h) "Chỉ đường" nay là
  một menu dọc gắn với nút, nổi trên mọi bảng chat và nút tròn chat (019 AC-14.3); chọn một nút tròn chat khi menu đang
  mở thì menu đóng và nút làm việc của nó (019 AC-14.5); hộp lời mời vẫn đóng menu (019 AC-14.6); bảng trò chuyện riêng
  tự mở (AC-7.1) khi menu đang mở thì menu vẫn mở, nằm trên bảng; (i) kiểu giọt nước của bốn nút bản đồ và menu "Chỉ
  đường" (019 §7) là cùng kiểu với phần tử giọt nước của 020 (AC-12.5) — cùng con số độ đục tổng ≤ 70 %, cùng quy tắc
  tương phản, cùng chế độ đục ≥ 95 %; (j) vì bảng chat chỉ mở khi HV chọn nút tròn và nổi trong suốt trên bản đồ, 019 §7
  nay tính các mức phóng to theo cửa sổ trừ thanh trên, không trừ bảng chat — mở hay thu gọn bảng chat không đổi mức
  phóng to hay góc nhìn; (k) biểu tượng 3D của menu "Chỉ đường" không có nhân vật của HV khác (019 AC-14.7).
  **V26-51 không đổi spec 019 (chỉ 020 được sửa):** (l) mục (i) vẫn đúng — "phần tử giọt nước" của 020 (AC-12.5) nay chỉ
  còn các phần tử chat nằm thẳng trên bản đồ (hai nút tròn chat và huy hiệu, nút "Trò chuyện" nổi, bong bóng lời nói),
  và chúng giữ đúng kiểu giọt nước sáng dùng chung với bốn nút bản đồ và menu "Chỉ đường" (019 AC-16.1, 019 §7, 019 §10
  (d): độ đục tổng ≤ 70 %, quy tắc tương phản trên nền xấu nhất, đục ≥ 95 %); khung chat tối của V26-51 (≈ 85 %; ≈ 70 %
  từ V26-52) là kiểu riêng của bảng chat 020, không phải "phần tử" của kiểu dùng chung — nên câu chữ của 019 không sai; (m) 019 §10 ghi 020
  AC-12.2 không đòi viền ngoài khung chat đạt 3:1 — vẫn đúng; (n) cột nút bản đồ, menu "Chỉ đường" (nổi trên bảng chat,
  019 AC-14.3), việc chọn nút tròn chat khi menu mở (019 AC-14.5) và hộp lời mời đóng menu (019 AC-14.6) không đổi; nút
  tròn chat không hiển thị khi bảng chat mở (AC-13.8) không ảnh hưởng tới 019 vì 019 chỉ nói về chúng khi chúng hiển thị;
  (o) kích thước, vị trí bảng chat (NFR-9) và việc không trừ bảng chat khi tính mức phóng to (mục (j)) giữ nguyên.
  **V26-99 (019 và 020 được sửa cùng lúc):** (p) giọt nước dùng chung của 019 (bốn nút bản đồ, menu "Chỉ đường") và của
  020 (AC-12.5) cùng bỏ lớp nhòe — nền pha sẵn, cùng độ đục tổng ≤ 70 %, cùng quy tắc tương phản và chế độ đục ≥ 95 %, nên
  mục (i), (l) vẫn đúng; (q) bản đồ S26 được giữ khi HV mở sảnh chờ hay màn hình con của Giải trí (ADR-0014) nhưng lớp
  thành phố vẫn rời thành phố khi rời S26 (AC-1.4) và vào lại khi quay lại S26 (AC-1.3, NFR-10); (r) 020 không dùng số
  AC mới nào của 019 cho V26-99 — các AC của 020 nói hành vi của 019 bằng lời, trừ 019 AC-11.7 (màn hình lỗi).
  **V26-52 cũng không đổi spec 019:** chỉ độ đục và độ nhòe của khung tối — kiểu riêng của 020 — đổi; phần tử giọt nước
  (AC-12.5), quy tắc tương phản (AC-12.2) và chế độ đục ≥ 95 % (AC-12.3) mà 019 tham chiếu giữ nguyên, nên (l) – (o) vẫn
  đúng; menu "Chỉ đường" (giọt nước sáng) vẫn nổi trên bảng chat (019 AC-14.3).
- **011** — nhân vật chibi của HV (đã lưu hoặc mặc định) vẽ đúng như 011 vẽ. **Tác động lên 011 (KHÔNG sửa trong phiên
  này — spec 011 đang được sửa ở một phiên khác; sửa ở lần đổi spec 011 kế tiếp):** AC-18.1 (ai thấy nhân vật — thêm: mọi
  HV của workspace đang ở trong thành phố S26 theo 020), dòng "Bạn cùng lớp sẽ thấy nhân vật này trên bảng xếp hạng." của
  AC-16.1 và câu xác nhận của AC-17.2 (chỉ nêu bạn cùng lớp). Trong lúc chờ, về việc ai thấy nhân vật trên S26, 020 là chuẩn.
  **Cập nhật V26-106 (2026-12-09) — spec 011 sửa cùng lần này:** 011 AC-18.1 nay có thành phố S26 (việc tồn đọng ở trên đã
  xong; câu chữ giao diện của 011 AC-16.1 / AC-17.2 vẫn chỉ nêu bạn cùng lớp — không sai, chỉ chưa đủ, đổi chữ cần sửa mã nên
  để chủ dự án quyết); hộp "Hồ sơ" (REQ-16) dùng ảnh bìa, ảnh đại diện (011 REQ-5 – REQ-7, ảnh mặc định AC-7.2, AC-7.3) và
  dòng lớp (011 AC-15.3) của 011 — **011 AC-14.2** (ai được cung cấp ảnh hồ sơ) thêm "HV cùng workspace trong lúc cả hai
  cùng ở trong thành phố S26", **011 AC-8.3** (S12 không gửi tên lớp không chung) ghi rõ chỉ áp dụng cho S12 và dẫn tới
  ngoại lệ của hộp "Hồ sơ". S12 và quyền xem S12 (011 REQ-10) không đổi.
- **023** — chỉ mượn kiểu bảng "Nhiệm vụ hằng ngày" (023 AC-7.1) cho hộp "Hồ sơ" (AC-16.7); không phụ thuộc chức năng,
  không đổi spec 023 (V26-106).
- **001** — tài khoản HV, Họ tên, phiên, khóa, xóa, A01, A05. Tin nhắn "Kênh chung", việc chặn và ghi nhận quy tắc là dữ
  liệu tự học của HV: bị xóa trong 24 giờ khi HV bị xóa theo 001 AC-20.6 (cơ chế xóa dữ liệu tự học hiện có) và không phải
  Bài nộp. Khóa / xóa ngắt HV khỏi thành phố (AC-10.5, AC-10.6). **Không cần đổi spec 001.**
- **017** — không phụ thuộc chức năng. Nhân vật trong thành phố mặc trang bị đã mua nên HV khác cùng workspace thấy trang
  bị đang mặc (không thấy số xu, trang bị sở hữu hay lượt chơi). Câu riêng tư "bạn cùng lớp chỉ thấy nhân vật trên S09"
  trong `docs/steering/product.md` đã được bổ sung (V26-46). Không cần đổi spec 017.
- **008, 009, 003 – 006** — không phụ thuộc; dữ liệu thành phố không vào điểm, tiến độ hay dashboard (AC-10.4).

Giả định và lưu ý cho kế hoạch:

- **Kết nối thời gian thực hai chiều** giữa thiết bị và hệ thống là điều mới với SAT: lựa chọn cách làm và mọi phụ thuộc
  mới thuộc kế hoạch (plan) và một ADR (Hiến chương IV, V); việc lưu trữ / triển khai (ADR-0003 đang chờ) phải cho phép kết
  nối dài; NFR-2 quyết định có cần nhiều tiến trình hay không.
- **Danh sách từ cấm:** chủ sản phẩm cung cấp bản đầu tiên (tiếng Việt có dấu, không dấu, cách viết lách phổ biến; tiếng
  Anh phổ biến) trước khi phát hành; QA dùng một danh sách kiểm thử cố định. Không chặn việc lập kế hoạch.
- **Kiểm thử:** QA cần ít nhất 2 phiên trình duyệt (2 HV) cùng lúc và công cụ dev/test để giả lập nhiều HV, dời đồng hồ
  24 giờ, buộc mất kết nối, khóa / xóa HV trong lúc đang ở thành phố; kế hoạch phải nêu cách QA đọc vị trí, nhãn "Ở gần",
  trạng thái bận qua danh sách tương đương (AC-3.2) thay vì đọc hình 3D. Từ V26-49 thêm: cách QA đặt một nền thử toàn
  đen / toàn trắng phía sau khung chat để đo tương phản trong trường hợp xấu nhất (AC-12.2, NFR-8), cách đọc độ đục tổng
  của một phần tử giọt nước (AC-12.5) và vị trí, kích thước của bảng chat và nút tròn chat (NFR-9). Từ V26-51 thêm: cách
  đọc độ đục của khung tối (80 – 90 %; từ V26-52: 65 – 75 % và bán kính nhòe 2 – 6 px, AC-12.1), màu ảnh đại diện của một người gửi trên hai thiết bị (AC-13.6), tên đọc
  được "Bạn" của tin của mình và tên đầy đủ của thẻ bị cắt (AC-11.1, AC-13.5).
- **Màn hình:** không có mã màn hình mới — bảng chat với hai thẻ "Kênh chung" / "Trò chuyện với {Tên}" và menu "Tùy
  chọn" (V26-51), thẻ người chơi, danh sách, hộp lời mời, "Danh sách chặn", "Quy tắc trò chuyện" và hai nút tròn chat
  (V26-49) đều là bảng / hộp / nút trên S26. Prototype `specs/screen-flow-design.html` chưa có S26
  — khi lệch, spec này là chuẩn. (V26-106) Hộp "Hồ sơ" cũng là một hộp trên S26, không có mã màn hình; câu chữ của nó ghi
  nguyên văn ở §7 (không thêm vào prototype, như V26-47 / V26-105).
- **Kiểm thử V26-106 (cho kế hoạch / QA):** cách QA đọc khoảng cách giữa hai nhân vật và nhãn "Ở gần" (danh sách
  tương đương — AC-3.2), cách đặt hai HV ở đúng 3 mét / hơn 3 mét bản đồ, cách đặt nền thử toàn đen / toàn trắng phía sau
  hộp "Hồ sơ" (AC-16.7), dữ liệu có HV không học chung lớp và HV có hơn 3 lớp Đang học, và cách làm lỗi việc tải hồ sơ
  (AC-16.9). Mã chạy trước spec (chủ dự án: «Code trước luôn k cần duyệt spec»): các AC của REQ-16 ghi đúng những gì
  orchestrator đã giao cho người làm mã; chỗ spec khác lời giao ghi ở §11.
- **Trạng thái xây dựng:** 020 đã được xây theo V26-46 và V26-48 (18/18 nhiệm vụ — `progress.md`) rồi được mở lại ngày
  2026-11-06 cho V26-49: chỉ cách mở / thu gọn bảng chat (nút tròn chat, không bảng nào mở sẵn, một bảng một lúc, huy
  hiệu), kích thước bảng chat và kiểu giọt nước của mọi phần tử chat (thay nền riêng ≥ 85 %) đổi; người chơi online, lời
  mời, quy tắc tin nhắn, chặn, kết nối, quyền truy cập và bản 2D được giữ. V26-49 đã được xây (24/24 nhiệm vụ, kể cả
  T023, T024 chỉnh thiết kế) và được mở lại cùng ngày cho **V26-51**: chỉ hình thức và bố cục của bảng chat đổi — thanh
  thẻ thay việc chuyển giữa hai bảng bằng nút tròn, không nút tròn nào khi bảng mở, menu "Tùy chọn" chứa "Danh sách
  chặn" / "Chặn" / "Kết thúc", nút "Đóng" dưới dòng "đã rời", tiêu điểm vào thẻ thay tiêu đề, tin nhắn có ảnh đại diện
  và "{Họ tên} · giờ", tin của mình xanh lá không ghi "Bạn", ô nhập không biểu tượng cảm xúc với nút "Gửi" hình máy bay
  giấy, khung tối 80 – 90 % (65 – 75 % từ V26-52) thay giọt nước bên trong khung, bản 2D tối đục; nút tròn chat, nút "Trò chuyện" nổi, bong
  bóng lời nói, kích thước bảng (NFR-9), huy hiệu, mọi quy tắc tin nhắn, lời mời, chặn, kết nối, quyền truy cập được
  giữ. Kế hoạch, nhiệm vụ, `test-cases.md` (các ca nói về chữ "Bạn", tiêu điểm vào tiêu đề, nút tròn kia khi một bảng
  đang mở, bong bóng / ô nhập / nút giọt nước bên trong khung) và `docs/design/DESIGN.md` cần cập nhật sau khi duyệt lại.
  V26-51 đã được xây (28/28 nhiệm vụ, T025 – T028) và được mở lại cùng ngày cho **V26-52**: chỉ độ đục (65 – 75 % thay
  80 – 90 %) và độ nhòe (nhẹ, 2 – 6 px) của khung tối đổi, kéo theo chữ phụ và viền ô nhập / viền nút sáng hơn để giữ
  AC-12.2; mọi hành vi, bố cục, màu của REQ-13 và câu chữ giữ nguyên. `docs/design/DESIGN.md`, nhiệm vụ và các ca của
  `test-cases.md` đọc độ đục / độ nhòe của khung tối cần cập nhật sau khi duyệt lại.
  **2026-12-04:** mã đi trước spec — V26-96 đã bỏ bản 2D của thành phố trong web, `@sat/shared` và API, rồi lượt sửa các ca
  Fail của QA 2026-12-03 (`docs/bugs/2026-12-04-qa-017-024-fix-plan.md`) đã đổi các hành vi ghi ở §1 (3); spec này ghi lại
  đúng các hành vi đó (mã là chuẩn) và quyết định Q3 của V26-97. Nhiệm vụ T034 – T035 (`tasks.md`) mô tả phần mã đó;
  `test-cases.md` được sửa cùng lúc; các script QA dùng bản 2D (TC-001, TC-018, TC-019, TC-074, TC-095, TC-103) phải
  được QA viết lại hay bỏ ở lượt `/test-module 020` kế tiếp.
  **2026-12-05 (V26-99):** mã đi trước spec — kết nối lại (`city-client.ts`, `reconnect.ts`), gộp lệnh đi và gửi sự kiện một
  lần cho mọi người nhận (`city-hub.ts`), cập nhật người chơi khác theo từng người (`CityLayer.tsx`, `city-store.ts`), nền
  pha sẵn không nhòe (`city.css`), khôi phục ngữ cảnh 3D / thử lại phần 3D / giữ bản đồ (019: `city-scene.ts`,
  `VillageMap.tsx`, `VillagePage.tsx`, `Scene3DError.tsx`); spec này ghi lại đúng các hành vi đó (mã là chuẩn). Móc QA
  `[data-city]` / `[data-village]` từ V26-99 chỉ có khi trình duyệt được điều khiển tự động (`navigator.webdriver`) hoặc
  với `?qa=1`. Nhiệm vụ T036 (`tasks.md`) mô tả phần mã đó; `test-cases.md` được sửa cùng lúc.
- **Lưu ý cho người duyệt (an toàn trẻ em):** theo quyết định cuối của người dùng, không người lớn nào đọc được tin nhắn;
  an toàn chỉ dựa vào bộ lọc từ cấm, giới hạn tốc độ, quy tắc, "Chặn", việc không lưu trò chuyện riêng và việc GV khóa /
  xóa tài khoản. Các biện pháp này là giả định (§12) người duyệt có thể đổi khi duyệt; một nút "Báo cáo" hay GV xem lại tin
  nhắn sẽ là thay đổi phạm vi cần quyết định mới.

## 11. Open Questions

Không có câu hỏi mở chặn việc duyệt lại V26-106 (2026-12-09 — giả định ở §12 Session 2026-12-09 (V26-106)). **Điểm chủ
dự án cần xác nhận khi duyệt lại:** (1) **riêng tư** — mọi HV cùng workspace đang ở trong thành phố (giao diện: khi ở gần;
hệ thống không kiểm tra khoảng cách) thấy ảnh bìa, ảnh đại diện và tên tới 3 lớp đang học của HV kia, kể cả khi không học
chung lớp — trước V26-106 chỉ bạn cùng lớp thấy ảnh (011 AC-14.2) và S12 không bao giờ lộ tên lớp không chung (011
AC-8.3); (2) "Trò chuyện" trong hộp **vẫn gửi lời mời và chờ "Đồng ý"** (giữ an toàn của REQ-6) thay vì mở ngay đoạn chat
như lời của chủ dự án («khi click vào thì mở đoạn chat cá nhân giữa 2 người») — chỉ mở ngay khi hai người đang trò chuyện
riêng với nhau; (3) chạm một HV **còn ở xa** vẫn mở thẻ người chơi của AC-3.1 (không đi, không hộp "Hồ sơ") — lời giao
cho phần mã ghi "ở xa thì đi như trước", nhưng trước V26-106 chạm một HV ở bất kỳ khoảng cách nào đều mở thẻ người chơi,
không bao giờ cho nhân vật đi (AC-3.1), nên spec giữ thẻ người chơi (AC-16.2); (4) nút "Hồ sơ" trong danh sách "Người
chơi online" và trên thẻ người chơi **chỉ hiện khi HV kia ở gần** (AC-16.7); (5) "Chưa có lớp đang học" đứng một mình,
không ghép sau "Đang học:"; (6) số REQ-14, REQ-15 để trống; (7) **"Chặn" trong hộp đóng hộp**, "Bỏ chặn" giữ hộp mở
(AC-16.6) — theo phần mã đã xong.

Không có câu hỏi mở chặn việc duyệt lại V26-104 (2026-12-09). **Điểm người duyệt cần xác nhận:** (1) bong bóng lời nói
giữ viền sáng mảnh như mã hiện tại (không đổi sang viền tối) — nếu muốn mọi phần tử giọt nước có viền tối thì bong bóng
cần sửa mã; (2) 019 AC-16.1 và 019 §7 "Kiểu giọt nước trong suốt" vẫn ghi "viền sáng mảnh" cho bốn nút bản đồ trong khi
mã vẽ viền tối — cần một thay đổi spec 019 (ngoài phạm vi lần sửa này).

Không có câu hỏi mở chặn việc duyệt lại V26-99 (2026-12-05 — các giả định ở §12 Session 2026-12-05: ngân sách áp dụng
cho S26 có 20 HV khác, khoảng chờ thử lại 1 / 2 / 3 giây ± 30 %, trang ẩn không tự thử lại, giới hạn 5 lần đi / giây; các
khoảng cách ngân sách đã biết ghi ở đó). Không có câu hỏi mở chặn việc duyệt lại (2026-12-04, V26-96 / V26-97 — các giả định ở §12 Session 2026-12-04: giới hạn
9 tên lơ lửng xếp tầng, 320 px tối thiểu của bảng chat trên điện thoại, ≤ 2 giây cho phiên kết thúc / khóa / hủy lời mời
khi rời, người bị chặn mà mình đã mời thấy "Lời mời đã bị hủy."). Không có câu hỏi mở chặn việc lập kế hoạch (2026-11-06). Các điểm người duyệt có thể muốn đổi đều là giả định có ghi lý
do ở §12: bán kính "ở gần" 3 mét bản đồ, lời mời hết hạn sau 30 giây, giới hạn tốc độ 1 tin / giây và 20 tin / 60 giây,
50 tin khi vào thành phố, bong bóng 5 giây / 60 ký tự, không có bong bóng cho "Kênh chung", người bị chặn không được báo,
năng lực 100 HV mỗi workspace; từ V26-48: các khung nào theo kiểu bong bóng nước, độ đục 20 – 50 % / ≥ 95 %, bán kính
bo ≥ 16 px, khung đục trên bản 2D, NFR-3 đo ở mức nhỏ nhất của 019; từ V26-49: không bảng chat nào mở sẵn ở mọi chiều
rộng (thay "thu gọn trên điện thoại, mở rộng từ 1024 px, nhớ lựa chọn"), vị trí nút tròn chat ở góc dưới bên trái
(48 px, cách mép 16 px), cách đếm huy hiệu (từ lúc S26 mở hay lúc thu gọn, không tính 50 tin cũ và tin bị chặn; dòng
"đã rời" tính 1), mở bảng thì tiêu điểm vào tiêu đề (không mở bàn phím ảo), giữ nội dung đang nhập khi thu gọn, một
bảng chat một lúc ở mọi chiều rộng, nút tròn của bảng đang mở không hiển thị, kích thước bảng (720 px / 16 px / ≤ 400 px
/ 70 %), trên điện thoại bảng đang mở đè lên cột nút bản đồ, độ đục tổng ≤ 70 % tính cả nền khung, quy tắc tương phản
trên nền thử toàn đen / toàn trắng, nút "Trò chuyện" nổi cạnh tên cũng là giọt nước, mở / thu gọn bảng chat không đổi
mức phóng to của 019; từ V26-51: danh sách khung tối (cả danh sách người chơi, thẻ người chơi, hộp lời mời, dòng đang
chờ, menu "Tùy chọn") và phần tử còn là giọt nước (chỉ những gì nằm thẳng trên bản đồ), độ đục 80 – 90 % (65 – 75 % từ
V26-52), bản 2D tối đục, khi bảng mở không có nút tròn nào, huy hiệu trên thẻ, tên nút "Tùy chọn" (thay "Thêm"), nút "Đóng" hiện dưới dòng
"đã rời", kết thúc / "Đóng" thì bảng ở lại thẻ "Kênh chung" (không thu gọn), chữ cái của ảnh đại diện lấy từ tên gọi
(từ cuối của Họ tên, không phải chữ cái đầu của Họ tên), mỗi tin có ảnh đại diện và tên riêng, Kênh chung luôn hiện đủ
tên thẻ ở 360 px; từ V26-52: khoảng 65 – 75 % quanh "khoảng 70 %" của chủ dự án, bán kính nhòe 2 – 6 px quanh "4 px",
độ đục của khung tối đo trên nền riêng của mỗi khung (menu "Tùy chọn" cùng nền với bảng, chỗ chồng lên bảng đậm hơn).

**Điểm người duyệt nên xem trước khi duyệt V26-51:** hình mẫu cho ô nhập viên thuốc tối gần như không có viền trên nền
tối; vì chủ dự án giữ quy tắc "biểu tượng / viền ≥ 3:1" (AC-12.2), ô nhập sẽ có một ranh giới sáng hơn hình mẫu một
chút (viền mảnh hoặc nền ô sáng hơn) — nếu muốn giống hình tuyệt đối thì phải nới quy tắc 3:1 cho viền ô nhập.

**Điểm người duyệt nên xem trước khi duyệt V26-52:** (1) giữ quy tắc tương phản ở khung 65 – 75 % nghĩa là chữ phụ
("{Họ tên} · giờ", dòng chữ nhỏ dưới thanh thẻ, "{n}/200", gợi ý, thẻ không được chọn) gần như trắng thay vì xám nhạt như
hình mẫu, và viền ô nhập / viền nút sáng hơn hiện nay một chút — đúng lựa chọn của chủ dự án; (2) trên trình duyệt
không làm nhòe được, bản đồ sau khung ≈ 70 % hiện rõ nét (không nhòe) nên phía sau chữ trông rối hơn, dù tương phản vẫn
đạt trên nền thử; (3) menu "Tùy chọn" mở trên bảng chat trông đậm hơn ở chỗ chồng lên bảng.

## 12. Clarifications Log

### Session 2026-11-05 (V26-46)

Yêu cầu của stakeholder (canh, 2026-11-05, qua orchestrator — nguyên ý): "… Nhân vật chibi có thể click chuột để di
chuyển trên các con đường đó. Hiện luôn các nhân vật chibi của học viên khác nếu họ online và truy cập, tất cả có thể
tương tác và thấy di chuyển với nhau real time như một game online thực thụ. Khi các nhân vật lại gần nhau sẽ hiện tính
năng trò chuyện và 2 bên sẽ chat với nhau. Đồng thời có 1 kênh chat tổng cho cả server đang ở trong thành phố. …" Phần bản
đồ phố phường và nhân vật đi bộ là V26-45 (019). Quyết định V26-46 trong `docs/steering/decisions.md`.

Quyết định của người dùng (canh, 2026-11-05):

- Q: Tách yêu cầu thế nào? → A: 019 sửa (bản đồ phố + nhân vật của chính HV đi bộ, V26-45); người chơi khác online theo thời gian thực, trò chuyện riêng khi ở gần và kênh chat chung là **module mới 020 "Thành phố trực tuyến"** (V26-46), phụ thuộc 019, 011, 001 (§10) (source: stakeholder)
- Q: Bắt đầu trò chuyện riêng thế nào? → A: **Mời và đồng ý** — khi hai nhân vật ở gần, hiện "Trò chuyện"; chọn là gửi lời mời; bên kia phải chọn "Đồng ý" (hoặc "Từ chối"); đồng ý thì bảng trò chuyện riêng mở cho cả hai; tin nhắn còn hiện thành bong bóng trên đầu người gửi, chỉ hai người trong cuộc thấy (REQ-6, REQ-7, AC-7.3, AC-7.4) (source: stakeholder)
- Q: Giữ tin nhắn bao lâu? → A: **Kênh chung giữ 24 giờ** (vào thành phố thấy tối đa 50 tin của 24 giờ qua, quá 24 giờ thì xóa); **trò chuyện riêng không lưu gì** — chỉ tồn tại khi hai bên đang online, đóng là mất (AC-4.3, AC-4.8, AC-7.6, AC-7.8) (source: stakeholder)
- Q: GV có đọc được tin nhắn không? → A: Ban đầu người dùng trả lời "GV đọc được toàn bộ chat", sau đó sửa lại: "GV do not need seen the history chat". **Quyết định cuối: GV không xem được lịch sử hay bất kỳ tin nhắn nào; không có màn hình chat cho GV** (AC-10.4, NFR-6, §9) (source: stakeholder)
- Q: "Server" là gì? → A: Thành phố của **một workspace**: chỉ HV cùng workspace thấy nhau; tài khoản GV không bao giờ vào thành phố (AC-10.1, AC-10.3, §7) (source: stakeholder)

Giả định (người duyệt có thể sửa khi duyệt) — an toàn tối thiểu cho học viên trò chuyện, do orchestrator đề xuất:

- Q: Lọc từ ngữ? → A: Bộ lọc từ cấm thay mỗi từ / cụm từ cấm bằng "***" trước khi chuyển và lưu, không phân biệt hoa thường và dấu, so khớp nguyên từ; người gửi được báo "Một số từ không phù hợp đã được thay bằng ***." (AC-5.3, §7) (source: assumption — biện pháp tối thiểu khi không có người lớn kiểm duyệt; thay thay vì từ chối để không lộ danh sách và không chặn cuộc trò chuyện)
- Q: Chặn? → A: HV "Chặn" được HV khác (thẻ người chơi, danh sách, bảng trò chuyện riêng, tên người gửi "Kênh chung"): không nhận lời mời, ẩn tin "Kênh chung" của người đó với người chặn, lưu lâu dài, "Bỏ chặn" từ "Danh sách chặn"; người bị chặn không được báo, lời mời của họ "hết hạn" sau 30 giây; nhân vật hai bên vẫn thấy nhau (REQ-8) (source: assumption — quyền tự bảo vệ của HV; không lộ việc chặn để tránh xung đột; ẩn nhân vật làm thành phố khó hiểu nên giữ)
- Q: Giới hạn tốc độ? → A: Tối đa 1 tin mỗi giây và 20 tin mỗi 60 giây cho mỗi HV, tính chung hai loại tin; báo "Bạn gửi tin nhắn quá nhanh. Vui lòng chờ {s} giây." (AC-5.4) (source: assumption — chống spam mà không cản nói chuyện bình thường)
- Q: Độ dài tin? → A: 1 – 200 ký tự nhìn thấy sau khi bỏ khoảng trắng đầu / cuối; văn bản thuần, không liên kết bấm được (AC-5.1, AC-5.2, AC-5.5, §7) (source: assumption — tin ngắn kiểu trò chơi; không liên kết để tránh lừa đảo)
- Q: Quy tắc? → A: Hộp "Quy tắc trò chuyện" (5 dòng, §7) ở lần vào thành phố đầu tiên của tài khoản; chưa "Tôi đã hiểu" thì không gửi được tin hay lời mời; ghi nhận theo tài khoản, không hiện lại trên thiết bị khác (AC-8.1, AC-8.2) (source: assumption — thông báo một lần, không làm phiền)
- Q: Khóa / xóa HV? → A: Bị ngắt khỏi thành phố ≤ 10 giây; khóa giữ tin "Kênh chung" tới 24 giờ; xóa ẩn ngay tin của HV, bỏ khỏi danh sách chặn và xóa vĩnh viễn trong 24 giờ theo 001 AC-20.6 (AC-10.5, AC-10.6) (source: assumption — theo cách 001 xử lý dữ liệu tự học)
- Q: "Ở gần" là bao xa? → A: ≤ 3 mét bản đồ, 1 mét bản đồ = chiều cao nhân vật chibi đứng; đo ở hệ thống khi nhận lời mời (§7, AC-6.1, AC-6.8) (source: assumption — vài bước chân, đủ để hai người "đứng cạnh nhau" trên vỉa hè; con số để kiểm thử)
- Q: Lời mời hết hạn? → A: 30 giây; mỗi HV một lời mời đang chờ; đang trò chuyện hoặc có lời mời đang chờ = "Đang bận"; một cuộc trò chuyện riêng một lúc (AC-6.5, AC-6.7) (source: assumption — theo mô tả của orchestrator)
- Q: Đi xa nhau / rời thành phố khi đang trò chuyện? → A: Đi xa vẫn trò chuyện; một bên "Kết thúc" (có xác nhận vì tin sẽ mất) hoặc rời thành phố (kể cả vào tòa nhà, không hỏi lại) thì kết thúc, bên kia thấy "{Tên} đã rời cuộc trò chuyện." (AC-7.5 – AC-7.7, §8) (source: assumption — theo mô tả của orchestrator; xác nhận chỉ cho thao tác "Kết thúc" có chủ đích)
- Q: Bong bóng lời nói? → A: Chỉ cho tin trò chuyện riêng, chỉ hai người trong cuộc thấy, 5 giây hoặc tới tin kế tiếp, cắt ở 60 ký tự; tin "Kênh chung" không có bong bóng (AC-7.3, AC-4.9) (source: assumption — người dùng nêu bong bóng cho trò chuyện riêng; bong bóng cho kênh chung với 100 người sẽ che bản đồ)
- Q: Kênh chung trông thế nào? → A: Bảng thu gọn được trên S26 (bản 3D và 2D); điện thoại mặc định thu gọn, máy tính mặc định mở rộng, nhớ lựa chọn trên thiết bị; số tin mới trên nút khi thu gọn; "Có tin nhắn mới" khi đang đọc tin cũ; giờ "HH:mm" (kèm "dd/MM" nếu trước hôm nay) theo giờ Việt Nam (AC-4.1 – AC-4.7) (source: assumption — không che bản đồ trên điện thoại; quy ước giờ Việt Nam của sản phẩm) — *trạng thái mặc định theo chiều rộng và việc nhớ lựa chọn được thay ngày 2026-11-06 bởi V26-49: không bảng nào mở sẵn ở mọi chiều rộng, mở từ nút tròn*
- Q: Hiện người khác thế nào? → A: Nhân vật đúng như 011 (trang bị đang mặc) + Họ tên (001) phía trên; xuất hiện ở điểm xuất phát (hoặc trước cửa tòa nhà khi quay lại); biến mất ≤ 2 giây khi rời bằng thao tác, ≤ 10 giây khi mất kết nối / đóng thẻ; "Đang online: {n}" trên thanh trên; người khác không chặn đường (REQ-1) (source: assumption — theo mô tả của orchestrator; Họ tên là tên HV đã thấy ở S09 / S02)
- Q: Nhiều thẻ / thiết bị? → A: Một HV chỉ xuất hiện một lần, theo nơi mở S26 sau cùng; nơi trước hiện "Bạn đang ở thành phố trên một thẻ hoặc thiết bị khác." + "Dùng ở đây" (AC-1.7) (source: assumption — tránh hai nhân vật của cùng một người)
- Q: Bàn phím, trình đọc màn hình, bản 2D? → A: Danh sách "Người chơi online" với "Trò chuyện" / "Đi tới" / "Chặn" (bàn phím đi tới người khác bằng "Đi tới"); bản 2D vẫn ở trong thành phố, mời không cần ở gần, nhân vật đứng yên ở điểm xuất phát cho người khác thấy; tin mới được thông báo lịch sự (REQ-3, REQ-11) (source: assumption — 019 REQ-11 không loại ai; bản 2D không có vị trí để đo khoảng cách)
- Q: Mất kết nối? → A: Dải "Mất kết nối. Đang kết nối lại…", ẩn người khác, tắt gửi, bản đồ vẫn dùng được; tự thử lại mỗi ≤ 5 giây; sau 60 giây báo "Không kết nối được thành phố trực tuyến. Bạn vẫn dùng được bản đồ và trò chơi." + "Thử lại"; trò chuyện riêng giữ nếu mất ≤ 10 giây (REQ-9) (source: assumption — theo mô tả của orchestrator; khớp mốc 10 giây của AC-1.5)
- Q: Năng lực và độ trễ? → A: 100 HV một workspace, 1.000 toàn hệ thống; thấy người khác đi ≤ 500 ms, tin nhắn ≤ 1 giây (p95) (NFR-1 – NFR-3) (source: assumption — theo con số gợi ý của orchestrator; lớp lớn nhất trong 018 NFR-2 là 300 HV một workspace nhưng không phải tất cả cùng online)
- Q: Màn hình mới? → A: Không; mọi bảng / hộp nằm trên S26 của 019 (§10) (source: assumption — "Thành phố" chính là S26)

### Session 2026-11-05 (V26-48)

Yêu cầu của stakeholder (canh, 2026-11-05, qua orchestrator — nguyên văn, phần thuộc 020 là câu đầu): "sữa phần khung chat
là background transparent , dạng trong suốt bóng nước chibi để không che cảnh quan của map , và phải mở rông giới hạn cho
nhân vật đi được các chỗ trong map khi nào tới mép thành phố bìa rung mới không di chuyển được nữa , và khi vào init thì
để ở gốc zoom 50%". Phần mặt đi được và mức phóng to thuộc 019 (019 §12 Session 2026-11-05 (V26-48)). Quyết định V26-48
trong `docs/steering/decisions.md`.

Quyết định của người dùng (canh, 2026-11-05):

- Q: Khung chat trông thế nào? → A: Nền trong suốt, dạng trong suốt "bóng nước" chibi, để không che cảnh quan của bản đồ (REQ-12, §7 "Khung chat trong suốt") (source: stakeholder)
- Q: Nhân vật đi được ở đâu? → A: Mọi chỗ trên mặt đất (phố, lối đi, bãi cỏ công viên, sân sau, bãi cỏ quanh thị trấn) tới bìa rừng bao quanh bản đồ; nhà, nước (trừ cầu), cây, bồn hoa, hàng rào, đồ vật trên phố là vật cản — thuộc 019; 020 dùng mặt đi được đó (§7, §10) (source: stakeholder)

Giả định (người duyệt có thể sửa khi duyệt):

- Q: Khung nào trong suốt? → A: Các khung nổi trên bản đồ 3D mà HV để mở khi đi lại: "Kênh chung" (cả nút thu gọn), bảng trò chuyện riêng, danh sách "Người chơi online", thẻ người chơi, hộp lời mời và dòng "Đang chờ … đồng ý…"; giữ đục: hộp "Quy tắc trò chuyện", "Danh sách chặn", hộp xác nhận, dải thông báo kết nối (phải đọc kỹ / quyết định, hiện ngắn), bong bóng lời nói (đã nhỏ, AC-7.3) và mọi khung trên bản 2D (không có cảnh để lộ ra) (AC-12.1, §7) (source: assumption — product-analyst: người dùng nói "khung chat"; orchestrator đề xuất gồm cả danh sách người chơi và lời mời; hộp cần đọc kỹ giữ đục để dễ đọc) — *từ V26-49 bong bóng lời nói cũng là giọt nước trong suốt; "nút khi thu gọn" thành nút tròn chat; từ V26-51 các khung này là khung tối 80 – 90 % (65 – 75 %, nhòe nhẹ từ V26-52), chỉ các phần tử nằm thẳng trên bản đồ còn là giọt nước*
- Q: "Trong suốt" bao nhiêu mà vẫn đọc được? → A: Nền khung độ đục 20 – 50 % làm nhòe bản đồ phía sau (50 – 70 % khi trình duyệt không làm nhòe được); mọi chữ, biểu tượng, ô nhập, nút trên nền riêng ≥ 85 % (mỗi tin nhắn là một bong bóng nhỏ) để tương phản chữ ≥ 4,5:1, biểu tượng / viền ô nhập ≥ 3:1 bất kể phía sau là gì; góc bo ≥ 16 px, viền sáng mảnh; NFR-8 đo tương phản trên ít nhất 3 cảnh phía sau (AC-12.1, AC-12.2, NFR-8) (source: assumption — orchestrator: giữ WCAG 2.1 AA ≥ 4,5:1, nêu cách bằng hành vi kiểm được; product-analyst chọn các con số: khung đủ trong để thấy cảnh, chữ đủ đục để đọc trên mọi nền; màu, độ nhòe, ánh nước cụ thể để implementer ghi vào DESIGN.md) — *"nền riêng ≥ 85 %" được thay ngày 2026-11-06 bởi V26-49: phần tử giọt nước có độ đục tổng ≤ 70 % và tương phản đo trong trường hợp xấu nhất (nền toàn đen / toàn trắng)*
- Q: Người cần nền đục? → A: Khi hệ điều hành / trình duyệt yêu cầu giảm độ trong suốt hoặc bật tương phản cao → khung đục ≥ 95 %, bố cục và chức năng giữ nguyên (AC-12.3) (source: assumption — product-analyst: tôn trọng cài đặt trợ năng của thiết bị)
- Q: Chạm vào chỗ trong suốt của khung? → A: Là thao tác trên khung — không đặt đích, không chọn công trình hay nhân vật phía sau, không kéo bản đồ (AC-12.4) (source: assumption — product-analyst: tránh nhân vật đi bất ngờ khi HV chỉ chạm vào khung)
- Q: 100 HV trong khung nhìn ở mức nhỏ nhất mới của 019? → A: NFR-3 đo ở cả góc nhìn ban đầu của 019 (50 %, tới 50 nhân vật) và mức nhỏ nhất (cả 100 nhân vật), cùng mục tiêu trung vị ≥ 30 / phần trăm thứ 5 ≥ 20 khung hình/giây, khi "Kênh chung" trong suốt đang mở rộng; cách đạt (ví dụ vẽ nhân vật ở xa đơn giản hơn) thuộc kế hoạch (NFR-3) (source: assumption — orchestrator đề nghị một quy tắc; product-analyst giữ một mục tiêu hiệu năng cho mọi mức thay vì đổi hành vi thấy nhau của AC-1.2 / AC-2.1)
- Q: Mặt đi được rộng hơn có đổi câu chữ của 020? → A: Không — NFR-5, AC-1.8, AC-3.4 tham chiếu mặt đi được của 019 nên tự áp dụng phần mới; phần kiểm tra ở hệ thống phải dùng mặt đi được mới (§10) (source: assumption — orchestrator)

### Session 2026-11-06 (V26-49)

Yêu cầu của stakeholder (canh — chủ dự án, 2026-11-06, qua orchestrator — nguyên văn): "sessiton chat tăng chiều dài lên ,
và các button , input typing, rồi bóng message đều thiết kế theo trang suốt theo style chibi giọt nước , button icon chat
click vào mới mở session chat , phần bản đồ cũng vậy click vào mở ra list item theo chiều dọc như các menu trên iphone chứ
không cần modal từng item là icon 3D địa điểm và có dòng chữ ngắn gọn tên địa điểm ,". Phần "bản đồ" (menu "Chỉ đường",
biểu tượng 3D, nút bản đồ giọt nước) thuộc 019 (019 §12 Session 2026-11-06 (V26-49)). Bối cảnh: V26-48 đã làm khung chat
trong suốt nhưng giữ mọi tin nhắn, ô nhập, nút, thanh tiêu đề trên nền ≥ 85 % (AC-12.2 cũ) và mở sẵn "Kênh chung" từ
1024 px, nhớ lựa chọn trên thiết bị (AC-4.2 cũ). Quyết định V26-49 trong `docs/steering/decisions.md`.

Quyết định đã chọn (chế độ tự động, người duyệt có thể đổi khi duyệt lại):

- Q: Chat mở thế nào ("button icon chat click vào mới mở session chat")? → A: Khi S26 mở không có bảng chat nào mở, ở mọi chiều rộng cửa sổ, bản 3D và bản 2D; "Kênh chung" là một nút tròn biểu tượng bong bóng chat (tên đọc được "Kênh chung") ở góc dưới bên trái bản đồ, có huy hiệu số tin chưa đọc của AC-4.6 (đếm từ lúc S26 mở hoặc từ lần thu gọn gần nhất); chọn nút thì bảng "Kênh chung" mở; nút "Thu gọn" của bảng và phím Esc thu bảng về nút; bỏ lựa chọn nhớ trên thiết bị (thay quy tắc chiều rộng của AC-4.2) (AC-4.1, AC-4.2, AC-4.6, AC-4.11, AC-4.12) (source: assumption — orchestrator, V26-49)
- Q: Trò chuyện riêng? → A: Vẫn tự mở cho cả hai bên khi bắt đầu (chấp nhận lời mời là thao tác có chủ đích — AC-6.3, AC-7.1 không đổi); ở mọi chiều rộng thu gọn được về nút tròn riêng (tên đọc được "Trò chuyện với {Tên}", huy hiệu tin chưa đọc) cạnh nút "Kênh chung" và mở lại từ đó; **ở mọi chiều rộng nhiều nhất một bảng chat mở** (mở rộng quy tắc chỉ cho điện thoại của NFR-9 cũ): mở bảng này thì bảng kia thu về nút tròn; AC-7.5 vẫn đúng — đọc / gửi "Kênh chung" bằng cách chuyển bảng (AC-7.5, AC-7.9 – AC-7.12) (source: assumption — orchestrator, V26-49) — *từ V26-51 hai bảng là hai thẻ của một bảng chat; chuyển bằng thẻ, khi bảng mở không có nút tròn nào*
- Q: Bảng chat cao bao nhiêu ("tăng chiều dài")? → A: Bảng chat đang mở ("Kênh chung" hay riêng): cửa sổ rộng hơn 430 px — từ ngay dưới thanh trên tới lề dưới của bản đồ (16 px), cao tối đa 720 px, chiều rộng giữ như cũ (≤ 400 px); cửa sổ ≤ 430 px — cao 70 % chiều cao cửa sổ, rộng hết cửa sổ; ghi bằng con số kiểm được, không bằng cách làm (NFR-9) (source: assumption — orchestrator, V26-49)
- Q: Cái gì là "giọt nước trong suốt" ("các button, input typing, rồi bóng message")? → A: Trên bản 3D: bong bóng tin nhắn, ô nhập, mọi nút của các bảng ("Gửi", "Danh sách chặn", "Thu gọn", "Chặn", "Kết thúc", "Đóng", …), thanh tiêu đề, hai nút tròn chat, dòng lời mời / đang chờ, dòng và thẻ người chơi, bong bóng lời nói trên đầu nhân vật (AC-7.3) — trong suốt, thấy bản đồ (nhòe) qua đó, viền sáng và vệt sáng. Thay "nền ≥ 85 %" của AC-12.2 bằng quy tắc kết quả: mọi chữ ≥ 4,5:1, mọi biểu tượng / viền ô nhập ≥ 3:1 so với màu thực tế phía sau trong trường hợp xấu nhất (bản đồ toàn đen hoặc toàn trắng phía sau), nền của bong bóng / ô / nút đục nhiều nhất 70 %; giữ AC-12.3 (đục ≥ 95 % khi giảm độ trong suốt / tăng tương phản / tương phản cao) và AC-12.4; bản 2D, hộp quy tắc, "Danh sách chặn" và hộp xác nhận vẫn đục (AC-12.1 – AC-12.5, §7) (source: assumption — orchestrator, V26-49) — *thay ngày 2026-11-06 bởi V26-51 (quyết định của chủ dự án): bảng chat và các khung là khung tối 80 – 90 % (65 – 75 %, nhòe nhẹ từ V26-52), bong bóng / ô nhập / nút / thanh thẻ bên trong theo REQ-13; chỉ hai nút tròn chat, nút "Trò chuyện" nổi và bong bóng lời nói còn là giọt nước; bản 2D cùng bảng tối, đục*

Giả định thêm của product-analyst (người duyệt có thể sửa khi duyệt):

- Q: "Đục nhiều nhất 70 %" đo thế nào khi bong bóng nằm trên nền khung 20 – 50 %? → A: Đo **độ đục tổng** (khung cộng phần tử) ở mọi điểm của phần tử: ≤ 70 % — ví dụ khung 30 % + bong bóng 50 % = 65 % (§7, AC-12.2, AC-12.5) (source: assumption — product-analyst, V26-49 — đo riêng từng lớp cho phép khung 50 % + bong bóng 70 % = 85 %, đúng mức nền cũ mà người dùng muốn bỏ; ≤ 70 % tổng vẫn đủ chỗ cho chữ tối trên nền sáng đạt 4,5:1 cả khi phía sau toàn đen) — *từ V26-51 chỉ áp dụng cho phần tử giọt nước nằm thẳng trên bản đồ (AC-12.5)*
- Q: Huy hiệu đếm gì? → A: Tin của HV khác tới sau khi vào thành phố — không tính 50 tin cũ tải lúc vào (AC-4.3) và tin bị ẩn vì chặn (AC-8.4); không hiện khi 0, "99+" từ 100; huy hiệu riêng: tin của bên kia, dòng "{Tên} đã rời cuộc trò chuyện." tính 1 (AC-4.6, AC-7.11) (source: assumption — product-analyst, V26-49 — "chưa đọc" phải là tin HV chưa có dịp thấy; 50 tin cũ không phải tin mới; dòng "đã rời" là thay đổi HV cần biết)
- Q: Mở bảng thì tiêu điểm ở đâu, thu gọn có mất chữ đang gõ không? → A: Mở từ nút tròn → tiêu điểm vào tiêu đề của bảng, không mở bàn phím ảo (trình đọc màn hình đọc tên bảng; trên điện thoại bàn phím không che bản đồ khi HV chỉ muốn đọc); khi cuộc trò chuyện riêng vừa bắt đầu vẫn vào ô nhập (AC-7.1 không đổi); thu gọn → tiêu điểm về nút tròn, nội dung đang nhập giữ tới lần mở sau trong cùng lần mở S26 (AC-4.11, AC-4.12, AC-7.9, AC-7.10) (source: assumption — product-analyst, V26-49 — WCAG 2.4.3; không làm mất chữ HV đang gõ) — *từ V26-51 tiêu điểm vào thẻ vừa chọn thay tiêu đề*
- Q: Nút tròn của bảng đang mở có hiển thị không, nút tròn riêng tồn tại tới khi nào? → A: Bảng thay chỗ cho nút của nó (nút không hiển thị khi bảng mở); nút của bảng kia luôn nhìn thấy và chọn được, không bị bảng đang mở che (vị trí lúc đó thuộc thiết kế); nút tròn riêng có tới khi cuộc trò chuyện kết thúc với HV ("Kết thúc", chặn) hoặc HV chọn "Đóng" sau khi bên kia rời (§7, AC-7.9, NFR-9) (source: assumption — product-analyst, V26-49 — "thu bảng về nút" nghĩa là bảng và nút thay chỗ nhau; phải chuyển bảng được thì nút kia phải luôn chọn được) — *từ V26-51 khi bảng chat mở không có nút tròn nào (thanh thẻ thay chỗ, AC-13.8); vòng đời nút tròn riêng giữ nguyên*
- Q: Nút tròn ở đâu, cỡ nào? → A: Đường kính 48 px như các nút tròn bản đồ của 019, cách cạnh trái và cạnh dưới cửa sổ 16 px khi không có bảng mở; nút riêng ngay bên phải nút "Kênh chung" (§7, NFR-9) (source: assumption — product-analyst, V26-49 — cùng cỡ với nút bản đồ của 019, cùng lề 16 px với bảng)
- Q: Trên điện thoại bảng cao 70 % rộng hết cửa sổ sẽ đè lên cột nút bản đồ của 019 ở góc dưới bên phải? → A: Được đè tới khi HV thu gọn bảng; trên cửa sổ rộng hơn 430 px bảng không bao giờ chồng lên cột nút đó (NFR-9, §8) (source: assumption — product-analyst, V26-49 — 30 % phía trên ở 360×640 không đủ chỗ cho bốn nút 48 px; HV đang đọc / gõ chat không cần phóng to; cần người duyệt xác nhận)
- Q: Nút "Trò chuyện" nổi cạnh tên lơ lửng (AC-6.1) có thành giọt nước không? → A: Có — người dùng nói "các button" của chat; tên lơ lửng thì không (AC-12.5, §7) (source: assumption — product-analyst, V26-49)
- Q: Mở / thu gọn bảng chat có làm bản đồ đổi mức phóng to không? → A: Không — bảng chat nổi trong suốt trên bản đồ; 019 §7 nay tính mức phóng to theo cửa sổ trừ thanh trên (sửa cùng V26-49) (§10 (j)) (source: assumption — product-analyst, V26-49 — trước V26-49 bảng mở sẵn trên máy tính nên trừ ra không gây nhảy; nay bảng mở / đóng theo ý HV, trừ ra sẽ làm bản đồ nhảy mỗi lần mở chat)
- Q: Con số đo được? → A: NFR-1 ("Kênh chung" sẵn sàng ≤ 2 giây, hiện ngay khi mở bảng), NFR-3 (khung hình đo khi bảng "Kênh chung" mở với mọi phần tử giọt nước), NFR-8 (đo thêm trên nền thử toàn đen / toàn trắng, có hai nút tròn), NFR-9 (kích thước bảng, bảng mở ≤ 100 ms sau khi chọn nút tròn, nút tròn 48 px, vùng chạm ≥ 44 px cho "Thu gọn" và nút tròn) (source: assumption — product-analyst, V26-49)

### Session 2026-11-06 (V26-51)

Yêu cầu của chủ dự án (canh, 2026-11-06, qua orchestrator — nguyên văn): "style cho layout chat giống như hình", kèm một
ảnh chụp khung chat của một ứng dụng khác. Hình cho thấy: một bảng tối như khói (ô liu sẫm gần đen, đục khoảng 85 % —
bản đồ phía sau chỉ thấy mờ), góc bo lớn; trên cùng một **thanh thẻ** dạng viên thuốc — thẻ đang chọn là viên thuốc
tối hơn, tên thẻ dài bị cắt kèm "…" — và bên phải một nút tròn **mũi tên xuống**; tin của người khác bên trái: ảnh đại
diện tròn có **chữ cái đầu** của tên (vòng tròn màu nhạt), tên bằng chữ nhỏ xám nhạt **phía trên** bong bóng, bong bóng
viên thuốc xám đậm chữ trắng; tin của mình bên phải: bong bóng **xanh lá tươi chữ tối**, không tên, không ảnh đại diện;
dưới cùng một ô nhập viên thuốc tối "Say something…" (có mặt cười bên trong) và một nút tròn gửi hình máy bay giấy;
không có giờ gửi. Bối cảnh: V26-49 đã làm mọi thứ của chat thành giọt nước trong suốt (độ đục tổng ≤ 70 %), hai bảng
"Kênh chung" và "Trò chuyện với {Tên}" chuyển qua lại bằng nút tròn, tin của mình ghi "Bạn". Quyết định V26-51 trong
`docs/steering/decisions.md`.

Quyết định của chủ dự án (canh, 2026-11-06 — hỏi và trả lời trong chat, qua orchestrator):

- Q: Có nút biểu tượng cảm xúc trong ô nhập như hình không? → A: **Không.** Ô nhập là viên thuốc tối như hình nhưng không có mặt cười; bộ chọn biểu tượng cảm xúc vẫn ngoài phạm vi, HV vẫn gõ biểu tượng cảm xúc từ bàn phím của thiết bị (AC-13.7, §9) (source: stakeholder)
- Q: Thanh thẻ ở đầu bảng làm gì? → A: **Thẻ chuyển nội dung chat.** Đầu bảng là thanh thẻ "Kênh chung" | "Trò chuyện với {Tên}" (thẻ riêng chỉ có khi đang có cuộc trò chuyện riêng); chọn thẻ thì nội dung bảng đổi ngay (vẫn chỉ một bảng mở); nút tròn mũi tên xuống "Thu gọn" thu bảng; các thao tác khác của bảng ("Danh sách chặn" cho Kênh chung; "Chặn", "Kết thúc" cho trò chuyện riêng) vào một menu nhỏ mở bằng một nút tròn ở đầu bảng, giữ nguyên câu chữ và hành vi (hộp xác nhận…) (AC-4.1, AC-4.12, AC-7.1, AC-7.9 – AC-7.12, AC-13.1 – AC-13.3) (source: stakeholder)
- Q: Giữ giờ gửi và chữ "Bạn" không? → A: **Giữ giờ nhỏ, bỏ "Bạn".** Tin của người khác: ảnh đại diện chữ cái + "{Họ tên} · HH:mm" (kèm dd/MM cho ngày cũ như AC-4.3) phía trên bong bóng; tin của mình: bong bóng xanh lá bên phải, giờ nhỏ phía trên bên phải, **không có chữ "Bạn" nhìn thấy được** — trình đọc màn hình vẫn phải biết đó là tin của chính HV (ví dụ tên đọc được "Bạn") (AC-4.3, AC-7.2, AC-13.4, AC-13.5) (source: stakeholder)
- Q: Độ trong suốt? → A: **Như hình: tối, gần đục.** Bảng chat là bề mặt tối như khói đục khoảng 85 % (vẫn làm nhòe bản đồ), bong bóng của người khác xám đậm chữ trắng, của mình xanh lá tươi chữ tối; quy tắc độ đục tổng ≤ 70 % **bỏ cho các bảng chat**; tương phản chữ ≥ 4,5:1 và biểu tượng / viền ≥ 3:1 (đo trên màu thực tế với nền thử toàn đen / toàn trắng) giữ nguyên; **nút tròn của bản đồ và menu "Chỉ đường" của 019 giữ kiểu giọt nước sáng** của V26-49 / V26-50 (AC-12.1, AC-12.2, AC-12.5, §7) (source: stakeholder) — *độ đục ≈ 85 % được thay cùng ngày bởi V26-52 (quyết định của chủ dự án): khoảng 70 % (65 – 75 %) với lớp nhòe nhẹ; quy tắc tương phản vẫn giữ*

Giả định (người duyệt có thể sửa khi duyệt lại) — orchestrator đề xuất, product-analyst nhận hoặc chỉnh:

- Q: "Bảng chat" gồm những gì để có một kiểu chat nhất quán? → A: Kiểu tối áp dụng cho bảng chat (cả hai thẻ) và các hộp chat của AC-12.1 — danh sách "Người chơi online", thẻ người chơi, hộp lời mời, dòng "Đang chờ {Tên} đồng ý…" — cùng menu "Tùy chọn"; các phần tử nằm thẳng trên bản đồ — hai nút tròn chat và huy hiệu, nút "Trò chuyện" nổi cạnh tên (AC-6.1), bong bóng lời nói (AC-7.3) — giữ giọt nước sáng vì đứng cạnh nút bản đồ của 019; "độ đục khoảng 85 %" ghi thành 80 – 90 % để kiểm được; trình duyệt không làm nhòe được → cùng độ đục, không nhòe (AC-12.1, AC-12.5, §7) (source: assumption — orchestrator, V26-51; khoảng 80 – 90 % và trường hợp không nhòe: product-analyst — con số ± 5 % quanh 85 % của hình; ở 85 % bản đồ không nhòe vẫn không làm rối chữ) — *80 – 90 % thay bởi 65 – 75 % ở V26-52; danh sách khung tối và trường hợp không nhòe giữ nguyên*
- Q: Bản 2D và chế độ trợ năng? → A: Bản 2D dùng cùng bảng tối, cùng bố cục, đục ≥ 95 %, không nhòe; nút tròn chat trên bản 2D đục như các nút khác của bản 2D; giảm độ trong suốt / tăng tương phản / tương phản cao → đục ≥ 95 %, cùng bố cục (AC-12.3 giữ, AC-12.6 mới) (source: assumption — orchestrator, V26-51)
- Q: Nút tròn chat khi bảng mở? → A: Khi bảng chat mở không có nút tròn chat nào (thanh thẻ thay chỗ — thay "nút của bảng kia vẫn chọn được" của V26-49); khi thu gọn các nút tròn như V26-49: "Kênh chung" và, khi đang có trò chuyện riêng, "Trò chuyện với {Tên}" ngay bên phải, mỗi nút có huy hiệu; thẻ không được chọn mang huy hiệu số tin mới của nó, đếm từ lúc thẻ thôi được chọn (AC-4.6, AC-7.11, AC-13.8, NFR-9) (source: assumption — orchestrator, V26-51)
- Q: Các dòng và nút bắt buộc còn ở đâu? → A: "Tin nhắn Kênh chung được giữ 24 giờ." / "Cuộc trò chuyện này không được lưu lại." thành dòng chữ nhỏ ngay dưới thanh thẻ; "{n}/200" chữ nhỏ dưới ô nhập; nút "Gửi" chỉ có biểu tượng máy bay giấy, giữ tên đọc được và chú thích "Gửi", Enter vẫn gửi; "Nhập tin nhắn…" vẫn là gợi ý (thay "Say something…" của hình) (AC-13.1, AC-13.7) (source: assumption — orchestrator, V26-51)
- Q: Gộp tin liền nhau của cùng một người? → A: Không — mỗi tin có ảnh đại diện và tên riêng, như hình (AC-13.4) (source: assumption — orchestrator, V26-51)
- Q: Ảnh đại diện lấy chữ cái nào, màu gì? → A: Hình tròn màu nhạt, màu cố định theo người gửi (mọi thiết bị, mọi lần mở), chữ cái hoa giữ dấu tiếng Việt, trình đọc màn hình bỏ qua (đọc Họ tên); chữ cái là chữ đầu của **tên gọi — từ cuối cùng của Họ tên** ("Trần Bảo Long" → "L"), không phải chữ đầu của Họ tên như orchestrator đề xuất; chữ cái ≥ 4,5:1 với màu hình tròn (AC-13.6) (source: assumption — orchestrator, V26-51; chữ cái của tên gọi và tương phản: product-analyst — Họ tên tiếng Việt bắt đầu bằng họ, rất nhiều HV họ Nguyễn / Trần / Lê nên chữ đầu Họ tên gần như ai cũng "N"; hình mẫu lấy chữ đầu của tên người ta được gọi)
- Q: Kích thước, vị trí bảng? → A: Giữ NFR-9 của V26-49 (> 430 px: dưới thanh trên tới cách đáy 16 px, ≤ 720 × 400 px; ≤ 430 px: cao 70 %, rộng hết); thêm: chuyển thẻ ≤ 100 ms, ở 360 px với tên dài 40 ký tự thanh thẻ và hai nút vừa một hàng, thẻ "Kênh chung" luôn đủ tên, vùng chạm ≥ 44 px cho thẻ, "Tùy chọn", mục menu, "Đóng" (NFR-9) (source: assumption — orchestrator, V26-51; các con số thêm: product-analyst)
- Q: Nút mở menu tên gì? → A: **"Tùy chọn"** (biểu tượng ba chấm, tên đọc được và chú thích) thay "Thêm" orchestrator gợi ý — trong SAT "Thêm" là nút tạo mới (ví dụ T07 "Thêm" của 002) (AC-13.1, AC-13.3) (source: assumption — product-analyst, V26-51)
- Q: Thứ tự nút ở đầu bảng, menu đóng khi nào, Esc? → A: Thanh thẻ, rồi "Tùy chọn", rồi "Thu gọn" ở ngoài cùng bên phải như hình; menu mở ngay dưới nút, có mục theo thẻ đang chọn, đóng khi chọn mục, Esc (tiêu điểm về nút), chạm ra ngoài (chỉ đóng menu), chọn lại nút, hay khi chuyển thẻ; Esc khi menu mở chỉ đóng menu, Esc lần nữa mới thu bảng (AC-4.12, AC-7.9, AC-13.3) (source: assumption — product-analyst, V26-51 — giống menu "Chỉ đường" của 019; không thu bảng ngoài ý muốn)
- Q: "Kết thúc" / "Đóng" khi đã thành thẻ? → A: Bên kết thúc: thẻ riêng và nút tròn riêng biến mất; bảng chat đang mở thì ở lại, chuyển sang thẻ "Kênh chung", tiêu điểm vào thẻ đó (không thu gọn bảng); bên kia: dòng "{Tên} đã rời cuộc trò chuyện.", ô nhập và "Gửi" tắt, mục "Kết thúc" bỏ khỏi menu, nút "Đóng" hiện ngay dưới dòng đó (không giấu trong menu) — chọn "Đóng" như bên kết thúc (AC-7.6) (source: assumption — product-analyst, V26-51 — đóng một thẻ thì thẻ còn lại được chọn, như mọi giao diện thẻ; "Đóng" là việc duy nhất còn làm được nên phải thấy ngay)
- Q: Mở bảng thì tiêu điểm ở đâu? → A: Vào thẻ vừa được chọn (thay "tiêu đề của bảng" của V26-49, vì đầu bảng nay là thanh thẻ), không mở bàn phím ảo; khi cuộc trò chuyện riêng vừa bắt đầu vẫn vào ô nhập (AC-4.11, AC-7.1, AC-7.10, AC-13.2) (source: assumption — product-analyst, V26-51)
- Q: Bàn phím và trình đọc màn hình với thẻ / menu? → A: Mũi tên trái / phải chuyển và chọn thẻ; menu "Tùy chọn" đọc là menu, mũi tên lên / xuống, Enter / Space, Esc; tên đọc được của thẻ là tên đầy đủ (cả khi cắt) + số huy hiệu, thẻ đang chọn đọc là đã chọn; NFR-8 thêm tiêu chí 1.4.1 (tin của mình và thẻ đang chọn không chỉ phân biệt bằng màu) (AC-11.1, NFR-8) (source: assumption — product-analyst, V26-51 — mẫu thẻ / menu chuẩn của trình đọc màn hình)
- Q: "Tin của mình" sau khi tải lại hay trên thiết bị khác? → A: Theo tài khoản — tin "Kênh chung" HV gửi từ thiết bị khác hay trước khi tải lại trang vẫn ở bên phải, xanh lá (AC-13.5, §8) (source: assumption — product-analyst, V26-51)
- Q: Có đổi spec 019 không? → A: Không — "phần tử giọt nước" của 020 (AC-12.5) nay chỉ là các phần tử nằm thẳng trên bản đồ và vẫn cùng kiểu với nút bản đồ và menu "Chỉ đường" (019 AC-16.1, §7, §10 (d) vẫn đúng); khung tối là kiểu riêng của bảng chat 020 (§10 (l) – (o)) (source: assumption — product-analyst, V26-51 — 019 vừa được duyệt lại cho V26-50 và đang xây; không mở lại khi câu chữ của nó vẫn đúng)

### Session 2026-11-06 (V26-52)

Yêu cầu của chủ dự án (canh, 2026-11-06, qua orchestrator — nguyên văn): "background trong suốt hơn , giảm độ mờ để thấy
được UI map phía sau" — về khung chat tối đã xây cho V26-51 (nền đục khoảng 86 %, nhòe 12 px: bản đồ phía sau chỉ còn
thấy mờ). Quyết định V26-52 trong `docs/steering/decisions.md`.

Quyết định của chủ dự án (canh, 2026-11-06 — hỏi và trả lời trong chat, qua orchestrator):

- Q: Trong suốt tới mức nào? (khoảng 70 % đục với lớp nhòe nhẹ 4 px, giữ quy tắc tương phản / khoảng 50 % đục với nhòe 2 px, nới quy tắc tương phản trên nền toàn đen / toàn trắng và dùng bóng chữ / khoảng 70 % đục, không nhòe) → A: **Khoảng 70 % đục với lớp nhòe nhẹ (4 px)**; quy tắc tương phản của AC-12.2 — chữ ≥ 4,5:1, biểu tượng / viền ô nhập và viền nút ≥ 3:1 so với màu thực tế phía sau, trường hợp xấu nhất là bản đồ toàn đen hay toàn trắng — **giữ nguyên**. Ở khoảng 70 % chữ phụ (Họ tên, giờ, dòng chữ nhỏ, bộ đếm, gợi ý, thẻ không được chọn) phải trắng / gần trắng và viền ô nhập, viền nút sáng hơn một chút để giữ quy tắc đó — chi tiết thiết kế, không phải câu chữ của spec (AC-12.1, AC-12.2, §7) (source: stakeholder)

Giả định (người duyệt có thể sửa khi duyệt lại):

- Q: "Khoảng 70 %" kiểm thử thế nào? → A: Độ đục 65 – 75 % (± 5 % quanh 70 %, như "≈ 85 %" thành 80 – 90 % ở V26-51) thay 80 – 90 %; trình duyệt không làm nhòe được → cùng độ đục, không nhòe (AC-12.1, §7) (source: assumption — orchestrator, V26-52)
- Q: "Nhòe nhẹ" kiểm thử thế nào? → A: Bán kính nhòe 2 – 6 px quanh 4 px của chủ dự án, kèm kết quả nhìn thấy được: nhà, đường phố, tên lơ lửng và nhân vật chibi phía sau vẫn nhận ra được qua khung (thay "bản đồ chỉ còn thấy mờ qua khung") (AC-12.1, §7, §8) (source: assumption — orchestrator (kết quả nhìn thấy được), V26-52; khoảng 2 – 6 px: product-analyst — một con số để QA đo được, như khoảng độ đục)
- Q: Menu "Tùy chọn" nằm trên bảng chat thì sao? → A: Dùng cùng nền với bảng (cùng màu, 65 – 75 %, cùng độ nhòe); độ đục của khung tối đo trên nền riêng của mỗi khung, không phải độ đục tổng như phần tử giọt nước, nên chỗ menu chồng lên bảng trông đậm hơn — được (AC-12.1, §7) (source: assumption — orchestrator (cùng nền), V26-52; cách đo: product-analyst — menu nhỏ, mở ngắn, cần đọc rõ)
- Q: "{Họ tên} · giờ" màu "xám nhạt" (AC-13.4) khi chữ phụ phải gần trắng? → A: Vẫn đúng AC-13.4 — xám rất nhạt, gần trắng, nhạt hơn hình mẫu; câu chữ AC-13.4 không đổi (§7) (source: assumption — product-analyst, V26-52 — giữ thay đổi nhỏ, tên màu của REQ-13 vẫn mô tả đúng)
- Q: Những gì không đổi? → A: Danh sách khung tối, bán kính bo ≥ 16 px, bố cục và màu của REQ-13, AC-12.2 (quy tắc tương phản), AC-12.3 (đục ≥ 95 % khi giảm độ trong suốt / tăng tương phản / tương phản cao), AC-12.4, AC-12.5 (giọt nước sáng ≤ 70 % trên bản đồ), AC-12.6 (bản 2D đục ≥ 95 %), NFR-3, NFR-8, NFR-9 (source: assumption — orchestrator, V26-52 — "giữ thay đổi nhỏ")
- Q: Có đổi spec 019 không? → A: Không — khung tối là kiểu riêng của 020; 019 chỉ tham chiếu phần tử giọt nước (AC-12.5), quy tắc tương phản (AC-12.2) và chế độ đục ≥ 95 % của 020, đều không đổi (§10) (source: assumption — product-analyst, V26-52)

### Session 2026-12-03 (V26-95)

Đồng bộ spec với mã đã xây theo quyết định V26-95 (chủ dự án canh, 2026-12-03: «update hết lại tất cả các spec và test case
của tất cả feature và module còn thiếu trước»; chạy không hỏi — headless). Quyết định đưa vào 020: **V26-86** (2026-12-02,
chủ dự án: «Fix lỗi hiện tại khi click chuột nhân vật di chuyển thì nó không đi từ từ nữa mà nhảy 1 phát đến điểm click
luôn») — đã làm trong mã trước (ghi "Applied in code — spec change pending" ở `docs/steering/decisions.md`); mã là chuẩn.

- Q: Khi S26 dừng chuyển động vì thiết bị chậm (019 AC-11.6), nhân vật của HV khác đi thế nào? → A: Vẫn đi từ từ theo lộ trình, cùng tốc độ, có hoạt ảnh bước đi như AC-2.1; bộ theo dõi khung hình chậm chỉ dừng chuyển động trang trí, không bao giờ biến một lần đi thành cú nhảy tới đích (AC-2.5 mới) (source: stakeholder V26-86 — yêu cầu nguyên văn ở trên; mã: `city-scene.ts` `walkGlide` / `setWalk`, `VillageMap.tsx` `walk: !reduced`)
- Q: Khi nào nhân vật của HV khác còn tới thẳng đích? → A: Chỉ khi thiết bị yêu cầu giảm chuyển động (019 AC-11.5); AC-2.4 nói rõ đây là trường hợp duy nhất (source: stakeholder V26-86 — «Only reduced motion (AC-11.5) still puts the chibi at its target at once»)
- Q: Kiểm thử AC-2.5 thế nào khi không có công cụ dev ép "thiết bị chậm"? → A: Giả lập CPU chậm bằng CDP (`Emulation.setCPUThrottlingRate`) tới khi chuyển động trang trí của S26 dừng, rồi theo dõi vị trí nhân vật HV khác trong `[data-city]` qua nhiều lần đọc (TC-104) (source: assumption — product-analyst, V26-95 — mã không có công cụ dev cho việc này; giả lập CPU là cách gần với thiết bị thật nhất)
- Q: Nhân vật ở xa vẽ đơn giản (NFR-3) có bước đi không? → A: Vị trí của chúng vẫn đổi theo lộ trình (không nhảy); hoạt ảnh bước chân chỉ vẽ cho nhân vật đầy đủ ở trong hoặc gần khung nhìn — như trước V26-86, không đổi (§8) (source: assumption — product-analyst, V26-95 — đúng mã `updateOthers`; NFR-3 đã cho phép vẽ nhân vật ở xa đơn giản hơn)
- Q: Có AC nào khác của 020 đổi? → A: Không — các quyết định V26-69 – V26-94 khác (công trình, "Chỉ đường", nhiệm vụ) không chạm câu chữ của 020; câu "vỉa hè trước Cửa hàng" của TC-009 vẫn đúng (source: assumption — product-analyst, V26-95)

### Session 2026-12-04 (V26-96, V26-97)

Hai quyết định của chủ dự án (canh, 2026-12-04, `docs/steering/decisions.md`) cùng các hành vi mà lượt sửa các ca Fail của QA
2026-12-03 (`docs/bugs/2026-12-04-qa-017-024-fix-plan.md` §020, báo cáo `testing/runs/2026-12-03-0716/report.md`) đã đổi
trong mã; mã đi trước, spec ghi lại (mã là chuẩn). Chạy không hỏi (orchestrator, headless) — những gì không có trong quyết
định là giả định.

- Q: V26-96 — thành phố khi 3D của S26 không chạy được? → A: Không còn bản 2D: S26 hiện màn hình lỗi của 019 ("Không tải được hình 3D" + "Về trang chủ"), HV không ở trong thành phố, màn hình lỗi không có phần nào của 020; bỏ AC-11.4 (bản 2D trong thành phố, mời không cần ở gần) và AC-12.6 (bảng chat đục trên bản 2D) — giữ số, ghi "(bỏ 2026-12-04, V26-96)"; sửa AC-1.1, AC-4.1, AC-4.2, AC-6.8, AC-13.8, REQ-11, US-2, US-7, §7, §8; thêm AC-1.10 (source: stakeholder V26-96 — «bỏ hẳn luôn chức năng show 2D, và chỉ hiển thị skeleton và thông báo lỗi … có button cho user quay lại trang chính»; mã: `VillagePage.tsx` chỉ gắn `CityLayer` khi có 3D, `Scene3DError.tsx`)
- Q: Cảnh 3D lỗi khi HV đang ở trong thành phố? → A: HV rời thành phố như AC-1.4 (lời mời bị hủy, trò chuyện riêng kết thúc) vì lớp thành phố không còn trên màn hình lỗi (AC-1.10) (source: assumption — product-analyst: đúng mã, `CityLayer` bị gỡ khi `has3d` = false và đóng kết nối như khi rời S26)
- Q: Hai AC bị bỏ viết thế nào để vẫn kiểm được? → A: Mỗi AC bỏ còn một câu EARS phủ định (không có bản 2D của thành phố / của khung chat) kèm dấu "(bỏ 2026-12-04, V26-96 — trước đó: …)"; ca kiểm của chúng là ca của AC-1.10 (TC-105) (source: assumption — product-analyst: "không đánh số lại", mọi AC vẫn có ít nhất một ca E2E / API)
- Q: V26-97 Q3 — chặn một HV đang có lời mời gửi tới mình? → A: Lời mời đóng im lặng với người bị chặn (không "Lời mời đã bị hủy.", không "Lời mời đã hết hạn."); AC-8.5 thắng, AC-6.6 và AC-8.6 ghi rõ ngoại lệ; TC-055 sửa theo (source: stakeholder V26-97 Q3 — «Lời mời đóng im lặng»)
- Q: Còn chiều ngược lại — HV chặn người mà HV đã mời? → A: Người bị chặn thấy "Lời mời đã bị hủy." như khi HV chọn "Hủy lời mời" — không khác gì một lần hủy bình thường nên không lộ việc bị chặn (AC-8.5 vẫn đúng) (source: assumption — product-analyst: Q3 chỉ hỏi về lời mời gửi tới người chặn; mã hiện gửi "đã hủy" cho người được mời trong trường hợp này)
- Q: Rời S26 ngay khi thiết bị còn đang kết nối (QA TC-004: nhân vật hiện lại ~9 giây)? → A: Nhân vật không hiện lại cho tới khi HV mở lại S26; một kết nối đóng trước khi thiết bị dùng nó lần nào thì HV rời ngay, không có thời gian giữ chỗ của AC-9.5 (AC-1.4 sửa) (source: assumption — mã sau QA: `city-hub.ts` bỏ ngay luồng chưa dùng, `CityLayer` chờ điều hướng xong mới kết nối)
- Q: Phiên kết thúc khi đang ở thành phố (đăng xuất, đặt lại / đổi mật khẩu, khóa, xóa)? → A: HV ra khỏi thành phố ngay, người khác thấy trong ≤ 2 giây, lời mời / trò chuyện kết thúc như khi rời (AC-1.9 mới); AC-10.5 (khóa) nay ≤ 2 giây thay ≤ 10 giây, US-5 và §8 theo; TC-004 bước 3 xác nhận "Đăng xuất khỏi SAT?" rồi đo ≤ 2 giây (source: assumption — mã sau QA: `SessionService.onEnded` → `CityHub.sessionEnded`; con số 2 giây theo AC-1.4)
- Q: Rời thành phố khi đang có lời mời — bên kia thấy gì, khi nào? → A: "Lời mời đã bị hủy." trong ≤ 2 giây kể từ lúc rời (không phải "Lời mời đã hết hạn." sau 30 giây như QA TC-039 thấy) (AC-6.6) (source: assumption — mã sau QA; 2 giây theo AC-1.4)
- Q: Hộp lời mời có chặn bản đồ không? → A: Không — người được mời vẫn đi, chọn công trình, kéo, phóng to, "Quay lại" khi hộp còn hiện, không làm tối bản đồ (AC-6.9 mới) (source: assumption — mã sau QA: lớp phủ của hộp lời mời để thao tác đi xuyên qua, `city.css`)
- Q: Nút "Trò chuyện" cho người đã bị chặn? → A: Không có ở đâu, kể cả nút tắt trong danh sách / trên thẻ (AC-8.4 nói rõ; trước đó danh sách vẫn có nút tắt — QA TC-053) (source: assumption — AC-8.4 đã nói "không hiển thị", mã sau QA bỏ nút)
- Q: Họ tên mới sau khi GV sửa (QA TC-070)? → A: AC-10.7 không đổi câu chữ — thành phố đọc Họ tên hiện tại khi có người vào / vào lại, nên người xem vào lại S26 thấy tên mới; TC-070 chạy lại (source: assumption — mã sau QA: `CityHub.rename`)
- Q: Tên lơ lửng chồng nhau khi nhiều HV đứng cùng một chỗ (QA "Ghi nhận khác")? → A: Tên che tên của người gần cạnh dưới màn hình hơn được nâng lên ngay trên tên đó, tới 9 người cùng một chỗ không tên nào che tên nào, mỗi tên và nút "Trò chuyện" nổi chọn được (AC-1.11 mới); đông hơn có thể chồng, danh sách "Người chơi online" luôn đọc được (source: assumption — mã sau QA: `CityLayer.tsx` xếp tầng, tối đa 8 lần nâng mỗi tên, giới hạn chi phí của NFR-3)
- Q: Bảng chat trên điện thoại khi bàn phím ảo mở (QA TC-083: ô nhập bị che)? → A: Bảng bám phần nhìn thấy của cửa sổ — mép dưới ngay trên bàn phím, cao = min(phần nhìn thấy, max(70 % cửa sổ, 320 px)) — nên ô nhập và "Gửi" luôn thấy trọn và bảng cao ≥ 320 px khi phần nhìn thấy cho phép (NFR-9) (source: assumption — mã sau QA: `visualViewport` → `--city-kb`, `--city-vvh`, `city.css`)
- Q: NFR-9 ở 1920×1080 (QA TC-083: "sát thanh trên", "cách đáy 16 px" và "cao ≤ 720 px" không cùng đạt)? → A: Chiều cao = min(720 px, khoảng từ dưới thanh trên tới 16 px trên đáy), luôn cách đáy 16 px; "mép trên ≤ 16 px dưới thanh trên" chỉ khi khoảng đó ≤ 720 px — câu chữ cũ đã có ý này trong ngoặc, nay viết lại cho rõ; TC-083 bỏ ràng buộc không đạt được (source: assumption — product-analyst: đúng ý V26-49 và mã; không đổi con số nào)
- Q: Log thiếu userId / workspaceId (QA TC-081)? → A: NFR-7 không đổi — đã đòi đủ cả hai; mã đã sửa, TC-081 chạy lại (source: assumption — product-analyst)

### Session 2026-12-05 (V26-99)

Quyết định V26-99 của chủ dự án (canh, 2026-12-04, `docs/steering/decisions.md`: «… tất cả các hoạt động user tương tác
trong map phải thật tối ưu và mượt … đặc biệt tôi muốn học viên truy cập bằng điện thoại phải thật mượt mà và không bị hạn
chế bất kỳ tính năng nào …» → kế hoạch `docs/perf/2026-12-04-giai-tri-performance-plan.md` → «Ok bắt đầu làm đi»; các câu
hỏi §8 của kế hoạch không được trả lời từng câu — khuyến nghị của kế hoạch là giả định). Mã đi trước, spec ghi lại (mã là
chuẩn); ADR-0014 (vòng đời cảnh Giải trí). Chạy không hỏi (orchestrator, headless).

- Q: Khung chat tối và giọt nước trên bản đồ có còn làm nhòe? → A: Không — lớp làm nhòe trên canvas 3D đang chạy bị bỏ; bảng chat, menu "Tùy chọn", danh sách "Người chơi online", thẻ người chơi, hộp lời mời, dòng đang chờ dùng nền tối pha sẵn cùng độ đục 65 – 75 %; nút tròn chat, nút "Trò chuyện" nổi và bong bóng lời nói dùng nền sáng pha sẵn, độ đục tổng ≤ 70 %; AC-12.2 (tương phản trên nền thử toàn đen / toàn trắng) và AC-12.3 (đục ≥ 95 % khi giảm độ trong suốt / tăng tương phản / tương phản cao) giữ nguyên (AC-12.1, AC-12.5 sửa) (source: stakeholder V26-99 — «Overlays on the live 3D canvas use pre-tinted translucent fills instead of backdrop blur»; mã: `city.css` `--chat-panel` rgb(28 32 22 / 0.7), `--glass-float` rgb(255 255 255 / 0.6), không còn `backdrop-filter`)
- Q: Bỏ nhòe có làm mất ý "vẫn nhận ra được bản đồ phía sau" của V26-52? → A: Không — bản đồ phía sau còn rõ hơn (không nhòe); kết quả nhìn thấy được của AC-12.1 giữ nguyên, chỉ bỏ con số bán kính nhòe 2 – 6 px (source: assumption — product-analyst, V26-99)
- Q: Mất ngữ cảnh 3D khi đang ở thành phố? → A: Chưa phải lỗi: 019 chờ tối đa 3 giây ("Đang tải lại hình…" sau 1 giây); trong lúc đó HV vẫn ở trong thành phố (kết nối, lời mời, trò chuyện riêng, bảng chat giữ nguyên) và khi ngữ cảnh trở lại cảnh tiếp tục với nguyên trạng thái của thành phố, không vào lại (AC-1.12 mới); không trở lại trong 3 giây → màn hình lỗi và HV rời thành phố (AC-1.10 sửa) (source: assumption — product-analyst, V26-99 — đúng mã: `VillagePage.tsx` chỉ gỡ `CityLayer` khi `failure` khác null, `city-scene.ts` giữ đồ thị cảnh và người chơi khác phía CPU trong lúc mất)
- Q: Phần 3D tải lỗi? → A: Tự thử lại sau 0,5 giây rồi 1,5 giây; phần 3D cũ sau một lần phát hành mới thì trang tải lại một lần; chỉ khi vẫn lỗi mới hiện màn hình lỗi; mỗi lần hiện được ghi nhật ký kèm lý do (noWebGL / chunk / contextLost / init) qua `POST /api/client-events`, không có dữ liệu cá nhân — thuộc 019, 020 AC-1.10 chỉ nêu lại (source: stakeholder V26-99 — «failed 3D chunks are retried (a stale chunk after a deploy reloads the page once); "Không tải được hình 3D" shows only when recovery fails, and its reason is logged»)
- Q: AC-2.5 khi 019 không còn dừng chuyển động trang trí vì thiết bị chậm? → A: AC-2.5 giữ số và ý (nhân vật của HV khác luôn đi từ từ trên thiết bị chậm), "thiết bị chậm" nay là S26 hạ chất lượng hình (độ phân giải vẽ, độ nét bóng, tần số vẽ vật trang trí); không tham chiếu số AC mới của 019 vì spec 019 được sửa song song (source: stakeholder V26-99 — «the low-FPS "still" modes … are replaced by adaptive quality»; mã: `city-scene.ts` `createAdaptiveQuality`, `setMoving` chỉ theo giảm chuyển động)
- Q: Kiểm thử AC-2.5 thế nào khi không còn "chế độ đứng yên" để chờ? → A: Giả lập CPU chậm (CDP `Emulation.setCPUThrottlingRate` 6 ×, như hồ sơ `low` của bộ đo hiệu năng) trong ≥ 10 giây rồi đọc vị trí nhân vật HV khác trong `[data-city]` mỗi 200 ms; không còn điều kiện "nước, cây, cờ đứng yên" (TC-104 sửa) (source: assumption — product-analyst, V26-99)
- Q: Khoảng chờ thử kết nối lại cụ thể? → A: Khoảng 1 giây, 2 giây, rồi 3 giây cho mỗi lần sau, lệch ngẫu nhiên ± 30 %, không quá 4 giây sau một lần thử thất bại (nên AC-9.2 "ít nhất một lần mỗi 5 giây" vẫn đạt kể cả khi một lần thử mất thời gian); kết nối đã giữ ≥ 60 giây thì lần mất sau bắt đầu lại từ 1 giây (AC-9.7 mới) (source: assumption — product-analyst, V26-99 — đúng mã `reconnect.ts` `retryDelay`, `HEALTHY_MS`; kế hoạch P3-5 đề xuất "≤ 10 giây" nhưng AC-9.2 thắng)
- Q: Kế hoạch đề xuất chờ 4 – 5 giây im lặng mới coi là mất kết nối — AC-9.1 (≤ 3 giây) có đổi? → A: Không — AC-9.1 giữ ≤ 3 giây; mã coi là mất sau 2,75 giây không có sự kiện (source: assumption — product-analyst, V26-99 — mã `city-client.ts` `SILENCE_MS` ghi rõ lý do giữ AC-9.1)
- Q: Trình duyệt báo mất mạng? → A: Dải thông báo hiện ngay (không chờ 3 giây), không thử lại tới khi trình duyệt báo có mạng, rồi thử ngay; mốc 60 giây của AC-9.4 vẫn áp dụng (AC-9.8 mới) (source: assumption — product-analyst, V26-99 — đúng mã `onOffline` / `onOnline`)
- Q: Trang S26 bị ẩn hay bị đóng băng? → A: HV vẫn ở trong thành phố chừng nào kết nối còn (ý của §8 "Thẻ S26 chạy nền" nay thành AC-9.9); trong lúc ẩn không tự thử kết nối lại; hiện lại hay chạy lại sau khi đóng băng → kiểm tra ngay, kết nối lại ngay nếu đã mất và đếm lại 60 giây từ lúc đó (source: assumption — product-analyst, V26-99 — đúng mã `onVisibility`, `resume`, `FROZEN_MS`)
- Q: Một trang có thể có hai kết nối? → A: Không — mỗi trang nhiều nhất một kết nối; mở lại S26 trong cùng trang thay kết nối cũ (AC-9.10 mới); nhiều thẻ / thiết bị vẫn theo AC-1.7 (source: assumption — product-analyst, V26-99 — đúng mã `connectCity` `current?.dispose()`)
- Q: Gộp lệnh đi ở hệ thống có câu chữ cho HV? → A: Không — nhiều nhất 5 lần đi mỗi giây cho mỗi HV, cách nhau ≥ 200 ms, yêu cầu đến trong khoảng đó thay yêu cầu còn chờ, đích sau cùng thắng, không báo gì (AC-2.6 mới); cập nhật người chơi khác theo từng người là cách làm, không đổi gì nhìn thấy được nên không có AC (source: assumption — product-analyst, V26-99 — đúng mã `city-hub.ts` `MOVE_GAP_MS` = 200)
- Q: Ngân sách hiệu năng nào áp dụng cho 020? → A: Ngân sách của kế hoạch §1 cho S26, đo với lớp thành phố: khung hình khi tương tác (NFR-3 viết lại: `mid` ≥ 55 / p5 ≥ 45, `low` ≥ 30 / ≥ 25, `desk1` ≥ 58 / ≥ 55; 0 / ≤ 1 mỗi phút / 0 khung > 100 ms; tác vụ dài ≤ 200 / 300 / 100 ms) với 20 HV khác (số bot lớn nhất của bộ đo `sse`) và bảng "Kênh chung" mở; mở S26, quay lại S26, bộ nhớ, khôi phục ngữ cảnh và nhật ký màn hình lỗi (NFR-10 mới); mục tiêu 100 HV (≥ 30 / ≥ 20) của V26-48 và 20 KB/giây giữ nguyên (source: assumption — product-analyst, V26-99 — giữ mọi con số cũ không thấp hơn, thêm ngân sách mới)
- Q: Số đo hiện tại (bộ đo hiệu năng, máy i5-9400 + UHD 630, điện thoại chỉ giả lập CPU / mạng — chưa có máy thật)? → A: Đạt: khung hình S26 `mid` 58,5 / p5 59,5, `low` 52,1 / p5 29,9 (`docs/perf/runs/2026-12-05-1443-mid`, `…-1451-low`); 20 HV khác trên `mid` 59,9 / 59,9 khung hình/giây, 0,62 KB/giây (`docs/perf/runs/2026-12-05-1242-mid`); quay lại S26 0,22 – 0,26 giây (`mid`), 0,33 – 0,46 giây (`low`); khôi phục ngữ cảnh 3D đạt (`contextRecovered`). **Khoảng cách đã biết (giữ ngân sách làm mục tiêu, không hạ):** mở S26 lần đầu 4,3 giây `mid` (ngân sách 3 giây), 9,1 giây `low` (5 giây — tải lần đầu trên 4G chậm); tác vụ dài dài nhất 0,25 giây `mid` (200 ms), 0,44 giây `low` (300 ms); khung > 100 ms: 3 (`mid`, ngân sách 0), 6 (`low`, ngân sách ≤ 1 trong ~25 giây đo); bộ nhớ tăng 4,6 MB sau 3 vòng (`mid`, ngân sách 2 MB); 100 HV và bảng "Kênh chung" mở trong lúc đo khung hình chưa được đo (TC-077 thủ công) (source: assumption — product-analyst, V26-99 — số của `summary.md` các lần đo nêu trên)
- Q: Móc QA `[data-city]` còn dùng được? → A: Có, nhưng từ V26-99 chỉ khi trình duyệt được điều khiển tự động (`navigator.webdriver`, Playwright luôn có) hoặc với `?qa=1`; trên bản thật không tính — QA không đổi cách đọc (source: stakeholder V26-99 — «QA hooks (`data-village`, `data-city` …) are computed only under automation (`navigator.webdriver`) or `?qa=1`»)
- Q: Không đánh số lại? → A: Không AC nào bị bỏ; AC-1.10, AC-2.5, AC-12.1, AC-12.5, NFR-3 sửa tại chỗ (ghi "sửa 2026-12-05, V26-99"); AC-1.12, AC-2.6, AC-9.7 – AC-9.10, NFR-10 thêm ở cuối REQ / §6 (source: assumption — product-analyst, V26-99 — theo quy tắc của orchestrator)

### Session 2026-12-09 (V26-104)

QA 020 (runs 2026-12-08-1227, 2026-12-08-1659-replay): TC-094 Fail ở mọi lần chạy — viền nút tròn chat và nút "Trò chuyện"
nổi là `1px rgb(23, 32, 48)` (tối, giống hệt nút "Phóng to" của 019) kèm một đường sáng bên trong, còn AC-12.5 / TC-094
đòi "viền sáng mảnh"; các điều kiện khác đạt. Chạy không hỏi (orchestrator, headless) — chủ dự án xác nhận khi duyệt lại.

- Q: AC-12.5 đòi "viền sáng mảnh" nhưng cũng đòi "cùng kiểu với bốn nút bản đồ của 019" (019 AC-16.2, AC-12.2) — bên nào đúng? → A: Nút bản đồ 019 và mã là chuẩn (cùng một kiểu trên toàn bản đồ): nút tròn "Kênh chung", nút tròn "Trò chuyện với {Tên}" (huy hiệu nằm trong nút) và nút "Trò chuyện" nổi có **viền tối mảnh cùng màu viền nút bản đồ của 019 và một vệt sáng mảnh phía trong mép trên**; viền tối cũng là cách đạt viền ≥ 3:1 trên nền thử toàn trắng của AC-12.2 (AC-12.5, §7 sửa; TC-094 sửa) (source: assumption — product-analyst, V26-104 — theo orchestrator; mã `city.css` `.city-layer :is(.city-round, .city-tag__chat, .city-bubble)` `border: 1px solid var(--glass-edge)` (#172030) + `inset 0 1px 0 var(--glass-rim)`, như `village.css` `.village-zoom__btn`; chủ dự án phải xác nhận khi duyệt lại)
- Q: Bong bóng lời nói trên đầu nhân vật cũng viền tối? → A: Không — giữ **viền sáng mảnh** như mã hiện tại (`.city-layer .city-bubble { border-color: var(--glass-rim) }`, QA đo `rgba(255, 255, 255, 0.75)` và đã đạt); bong bóng không phải nút nên không thuộc quy tắc viền ≥ 3:1 của AC-12.2; vẫn có vệt sáng, cùng nền, độ đục, không nhòe (source: assumption — product-analyst, V26-104 — giữ mã, tránh mở lại việc cài đặt; chủ dự án phải xác nhận khi duyệt lại)
- Q: Có đổi spec 019? → A: Không trong lần này (chỉ 020) — nhưng 019 AC-16.1 và 019 §7 "Kiểu giọt nước trong suốt" vẫn ghi "viền sáng mảnh" cho bốn nút bản đồ, cùng mâu thuẫn với mã; cần sửa ở lần thay đổi spec 019 tới (§11) (source: assumption — product-analyst, V26-104)
- Q: Không đánh số lại? → A: Không — AC-12.5 sửa tại chỗ (ghi "sửa 2026-12-09, V26-104"); không AC nào thêm hay bỏ (source: assumption — product-analyst, V26-104)

### Session 2026-12-09 (V26-106)

Yêu cầu của chủ dự án (canh, 2026-12-09, nguyên văn — decisions.md V26-106): «Hiện tại có kênh chat thế giới. Thì tôi muốn
có thêm 1 tính năng nữa: Khi di chuyển trong thành phố lại gần một [người] đó click popup thông tin cá nhân của họ ở trang
setting cá nhân. Như tên, đang học lớp nào, avt của họ ... nói chung là như hiện trang profile của họ trên một popup có style
giống với daily Mission, và có một button chat, khi click vào thì mở đoạn chat cá nhân giữa 2 người.» và «Code trước luôn k
cần duyệt spec». Phiên không hỏi lại (headless, orchestrator → product-analyst); mã được viết song song theo lời giao của
orchestrator, spec ghi lại; chi tiết là giả định, chủ dự án xác nhận khi duyệt lại. Thêm US-8, REQ-16 (AC-16.1 – AC-16.9),
NFR-11; sửa AC-3.1, AC-10.1, NFR-6, NFR-8; §1, §3, §7 – §11 cập nhật. Không bỏ AC, không đánh số lại.

- Q: Mở hộp khi nào? → A: Khi HV chạm / nhấp nhân vật hay tên lơ lửng của một HV khác đang **ở gần** (≤ 3 mét bản đồ — cùng định nghĩa "ở gần" của lời mời, §7) → hộp "Hồ sơ" thay cho thẻ người chơi, nhân vật không đi (AC-16.1) (source: user canh 2026-12-09 «lại gần một [người] đó click popup thông tin cá nhân»; ngưỡng 3 mét: assumption — product-analyst, theo lời giao của orchestrator)
- Q: Chạm một HV còn ở xa? → A: Như trước V26-106 — thẻ người chơi của AC-3.1 (Họ tên, "Đi tới", "Chặn", "Đóng"), nhân vật không đổi đích (AC-16.2). Lời giao cho phần mã ghi "ở xa thì chạm làm nhân vật đi như trước", nhưng hành vi đã duyệt là thẻ người chơi ở mọi khoảng cách (AC-3.1; mã hiện tại cũng mở thẻ người chơi), nên spec giữ thẻ người chơi; nếu chủ dự án muốn chạm ở xa thì đi, AC-3.1 và AC-16.2 phải sửa (§11) (source: assumption — product-analyst, V26-106)
- Q: Hộp hiện gì? → A: Phần đầu trang cá nhân S10 của HV kia theo 011, thu gọn: ảnh bìa (hoặc mặc định), ảnh đại diện (hoặc mặc định có chữ viết tắt), Họ tên, "Đang học: {tên lớp}" theo đúng quy tắc của 011 AC-15.3 (lớp Đang học, tối đa 3 tên rồi "+{k} lớp"), hoặc "Chưa có lớp đang học" đứng một mình (AC-16.3) (source: user canh «Như tên, đang học lớp nào, avt của họ … như hiện trang profile của họ»; cách dựng dòng lớp: assumption — product-analyst, theo lời giao của orchestrator)
- Q: Có hiện gì khác (email, điện thoại, điểm, tiến độ, xu, trang bị, nhiệm vụ)? → A: Không — và không gửi tới thiết bị; không có lối sang S10 / S12 (AC-16.4) (source: assumption — product-analyst, V26-106: 011 AC-14.1, AC-8.3, Tự học riêng tư)
- Q: Nút chat làm gì — mở ngay đoạn chat hay mời? → A: **Vẫn mời và chờ "Đồng ý"** như nút "Trò chuyện" hiện có (AC-6.2 – AC-6.8: bận, chặn, 30 giây, một cuộc một lúc); khi hai người đang trò chuyện riêng với nhau thì nút mở ngay thẻ "Trò chuyện với {Tên}" (AC-16.5) (source: user canh «có một button chat, khi click vào thì mở đoạn chat cá nhân giữa 2 người»; giữ lời mời — đồng ý: assumption — product-analyst, theo lời giao của orchestrator: quy tắc an toàn cho học sinh của REQ-6, chủ dự án có thể bỏ khi duyệt lại)
- Q: Chặn trong hộp? → A: "Chặn" như AC-8.3 (có xác nhận; "Hủy" giữ hộp) — chặn xong thì **hộp đóng** kèm "Đã chặn {Tên}."; "Bỏ chặn" như AC-8.8 khi đã chặn — hộp vẫn mở với "Chặn" và "Trò chuyện" (AC-16.6) (source: assumption — product-analyst; sửa cùng ngày theo phần mã đã xong, orchestrator: trước đó "hộp vẫn mở với nút kia" cho cả hai)
- Q: Đóng hộp, nhiều hộp, người kia rời đi, bàn phím? → A: "Đóng", Esc, chạm ra ngoài (chỉ đóng hộp); một hộp một lúc, hộp mới thay hộp cũ, không cùng lúc với thẻ người chơi; người kia rời thành phố → hộp đóng + "{Tên} đã rời thành phố." (như AC-3.5); bàn phím: nút "Hồ sơ" trên dòng của người kia trong "Người chơi online" và trên thẻ người chơi — chỉ khi người kia ở gần, thay chỗ "Đi tới" (AC-16.7; trước khi sửa theo phần mã: AC-16.6) (source: assumption — product-analyst, theo lời giao của orchestrator; "chỉ khi ở gần" cho nút "Hồ sơ": assumption — product-analyst, giữ đúng lời chủ dự án «lại gần … click»)
- Q: Hai người đi xa nhau khi hộp đang mở? → A: Hộp vẫn mở; nhãn "Ở gần" mất, nút "Trò chuyện" tắt trong ≤ 1 giây như trên thẻ người chơi, không có "Đi tới" trong hộp (AC-16.5, §8) (source: assumption — product-analyst, V26-106: không tự đóng thứ HV đang đọc)
- Q: Kiểu hộp? → A: Kiểu bảng "Nhiệm vụ hằng ngày" của 023 (023 AC-7.1): khung tối bo tròn, nền pha sẵn ≈ 70 % (65 – 75 %), không làm nhòe bản đồ, chữ trắng, ≥ 95 % khi giảm độ trong suốt / tăng tương phản / tương phản cao (023 dùng ≈ 97 %); vai trò hộp thoại, tiêu điểm vào hộp và trả về chỗ cũ, nút ≥ 44 px, tương phản như AC-12.2; theo phần mã đã xong: góc 24 px, ≈ 97 % khi giảm độ trong suốt, rộng hơn 430 px đứng gần mép phải dưới thanh trên, ≤ 430 px là tấm ở mép dưới (AC-16.7) (source: user canh «popup có style giống với daily Mission»; con số: assumption — product-analyst, theo 023 và lời giao của orchestrator)
- Q: Hệ thống trả hồ sơ cho ai? → A: Chỉ khi người hỏi là HV đang ở trong thành phố và người được hỏi là HV khác đang ở trong cùng thành phố của workspace đó; mọi trường hợp khác (workspace khác, đã rời, GV, không tồn tại, bị khóa / xóa) → cùng một "không tìm thấy" như A05; hệ thống **không** kiểm tra khoảng cách (AC-16.8, §7) (source: assumption — product-analyst, theo lời giao của orchestrator)
- Q: Riêng tư — trước đây chỉ bạn cùng lớp thấy ảnh hồ sơ (011 AC-14.2) và S12 không lộ tên lớp không chung (011 AC-8.3)? → A: Ngoại lệ do chủ dự án yêu cầu, giống việc thành phố cho mọi HV cùng workspace thấy nhân vật và Họ tên (V26-46): HV cùng workspace đang cùng ở trong thành phố được cung cấp ảnh bìa, ảnh đại diện và dòng lớp Đang học của HV kia. Spec 011 sửa cùng lần này (AC-14.2 thêm nhóm này, AC-8.3 ghi rõ chỉ cho S12, AC-18.1 thêm thành phố — việc tồn đọng từ V26-46); `docs/steering/product.md` (hàng 020, đoạn Tự học riêng tư, đoạn thành phố) cập nhật (source: user canh «như hiện trang profile của họ trên một popup»; phạm vi và câu chữ: assumption — product-analyst, V26-106)
- Q: Tải chậm / lỗi? → A: Họ tên và các nút hiện ngay, ảnh và dòng lớp chờ với "Đang tải hồ sơ…" (AC-16.3, NFR-11: ≤ 200 ms / ≤ 1 giây); lỗi → "Không tải được hồ sơ." ở chỗ dòng lớp kèm nút "Thử lại", ảnh ở kiểu mặc định như lúc chờ, các nút vẫn dùng được (AC-16.9; sửa cùng ngày theo phần mã đã xong — trước đó không có "Thử lại") (source: assumption — product-analyst, V26-106; câu chữ theo hằng số câu chữ của phần mã đang viết)
- Q: Số REQ? → A: REQ-16 — số orchestrator đã giao cho phần mã; REQ-14, REQ-15 để trống (không dùng, không phải bị bỏ). Không đánh số lại; AC-3.1, AC-10.1, NFR-6, NFR-8 sửa tại chỗ (ghi "sửa 2026-12-09, V26-106") (source: assumption — product-analyst, V26-106)
- Q: Phần mã đã xong khác bản spec đầu ở đâu? → A: Spec viết theo phần mã (orchestrator, 2026-12-09): ở xa → thẻ người chơi, không đi (AC-16.2); người hỏi cũng phải đang ở thành phố, hỏi hồ sơ của chính mình hay mã không hợp lệ → cùng "không tìm thấy" (AC-16.8); nhãn "Ở gần" / "Đang bận", "Chưa có lớp đang học" đứng một mình (AC-16.3); "Chặn" đóng hộp, "Bỏ chặn" giữ hộp, người kia rời đi → hộp đóng kèm thông báo (AC-16.6); nút "Hồ sơ" trên dòng / thẻ của người ở gần, vị trí hộp, góc 24 px, 97 % (AC-16.7); ảnh của 011, không nhân vật 3D, quyền xem ảnh theo thành phố (AC-16.3, 011 AC-14.2); "Thử lại" (AC-16.9). Giữ số AC-16.1 – AC-16.8 cho các ca kiểm thử TC-118 – TC-125 đã viết; AC-16.9 chưa có ca kiểm thử (source: orchestrator — phần mã đã xong, 2026-12-09)
- Q: Điểm (2) ở §11 của V26-104 (019 AC-16.1 ghi "viền sáng mảnh")? → A: Đã xong ở V26-105 (019 AC-16.1 / §7 nay ghi viền tối mảnh + vệt sáng) — không còn việc tồn đọng (source: assumption — product-analyst, đọc spec 019 V26-105)
