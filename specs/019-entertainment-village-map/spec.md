---
id: 019
slug: entertainment-village-map
title: Giải trí — bản đồ thành phố 3D và sảnh chờ
status: implementing
branch: feat/019-entertainment-village-map
created: 2026-11-04
updated: 2026-12-10
approved_by: canhnl
approved_at: 2026-12-10
reopened_reason: V26-107 bố cục cuối: ngoại ô phía bắc, núi góc tây bắc, sông xuống trang trại, bản làng hai bờ (REQ-19 viết lại)
---

# Entertainment City Map and Game Lobbies (Giải trí — bản đồ thành phố 3D và sảnh chờ)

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

> **Thay đổi 2026-12-10 lần 10 (V26-115, chủ dự án: «Hồ nước to hơn nữa x2 nó lên»; mã đi trước, spec ghi lại, chủ dự án
> duyệt sau):** **biển hồ của trang trại to gấp đôi về diện tích** (khoảng 30 × 44 mét bản đồ, khoảng 980 m², kéo dài về
> phía nam; bãi cỏ quanh hồ rộng thêm về phía tây và phía nam), thêm 2 bến thuyền (6 bến) và vài cụm lá súng (AC-19.2).
> **Sửa (giữ số):** AC-19.2; §1, §7, §12. Không thêm, không bỏ AC.
>
> **Thay đổi 2026-12-10 lần 9 (V26-114, chủ dự án nhắn 2 lần, có ảnh khoanh đỏ, nguyên văn ở §12 Session 2026-12-10 (V26-114,
> nhà gỗ Tây Nguyên, bỏ sân đất và bọt trắng); mã đi trước, spec ghi lại, chủ dự án duyệt sau):** **bỏ sân đất nâu trước mỗi
> nhà** (cỏ trước cửa để trống); **nhà vẽ lại thành nhà gỗ kiểu Tây Nguyên, đồng quê** — nhà dài trên sàn, nhà sàn mái tranh
> lưỡi rìu như nhà rông, nhà gỗ ba gian có hiên, nhà gỗ mái tranh, kho lúa trên cột có đĩa chắn chuột — vị trí, cỡ, nền đá
> và cây cối quanh nhà (cây cau, bụi cây, tre) giữ nguyên (AC-19.4); **bỏ các vệt bọt trắng dọc bờ biển hồ** (AC-19.2).
> **Sửa (giữ số):** AC-19.2, AC-19.4; §1, §7, §12. Không thêm, không bỏ AC.
>
> **Thay đổi 2026-12-10 lần 8 (V26-113, chủ dự án gửi 2 ảnh chụp màn hình, nguyên văn ở §12 Session 2026-12-10 (V26-113, bỏ
> 3 khu ruộng); mã đi trước, spec ghi lại, chủ dự án duyệt sau):** bỏ **hai khu ruộng ở chân núi** (đầu sông phía tây) và **khu
> ruộng nhỏ ở thung lũng cạnh trang trại bò sữa** — còn 6 khu, 68 thửa; cầu ở thung lũng không còn ruộng gần (AC-19.4). **Sửa
> (giữ số):** AC-19.4; §1, §7, §12. Không thêm, không bỏ AC.
>
> **Thay đổi 2026-12-10 lần 7 (V26-112, chủ dự án gửi 2 ảnh chụp màn hình có khoanh đỏ, nguyên văn ở §12 Session 2026-12-10
> (V26-112, bỏ đá hồ, bỏ lối đất, khu ruộng nền nâu); mã đi trước, spec ghi lại, chủ dự án duyệt sau):** **bỏ mọi tảng đá**
> ở biển hồ (trên bờ và giữa nước — AC-19.2); **bỏ lối đất màu nâu dọc hai bờ sông**, lối nhỏ ra nhà và sân đất ở đầu cầu —
> sân trước nhà và đường làng vẫn giữ (AC-19.4); **ruộng lúa nước hai bên bờ quy hoạch lại**: 9 khu ruộng chữ nhật gọn dọc
> bờ sông, mỗi khu một nền đất trồng màu nâu như ruộng cạnh cối xay gió, chia lưới thửa đều (99 thửa — AC-19.4). **Sửa (giữ
> số):** AC-19.2, AC-19.4; §1, §7, §12. Không thêm, không bỏ AC.
>
> **Thay đổi 2026-12-10 lần 6 (V26-111, chủ dự án gửi một ảnh mẫu hồ nước, nguyên văn ở §12 Session 2026-12-10 (V26-111,
> biển hồ và lối đất nâu); mã đi trước, spec ghi lại, chủ dự án duyệt sau):** biển hồ của trang trại làm lại theo ảnh mẫu —
> nước **xanh ngọc theo độ sâu** (giữa hồ sẫm, nhạt dần ra bờ), **bọt trắng** đứt quãng dọc bờ, **bãi cát** ở bờ tây nam,
> **bờ đá** ở phía đông nam (tảng đá chồng trên bờ, tảng đá nhô giữa nước có bọt quanh — vật cản), bờ đất nâu, bụi cây dọc
> bờ cỏ; đoạn sông cuối chuyển dần sang màu nước hồ (AC-19.2); **lối đất, sân đất và mép bờ sông màu nâu đất thật** thay màu
> gạch lát của phố — cả đường làng và lối đi của trang trại (AC-19.4). **Sửa (giữ số):** AC-19.2, AC-19.4; §1, §7, §12.
> Không thêm, không bỏ AC.
>
> **Thay đổi 2026-12-10 lần 5 (V26-110, chủ dự án gửi một ảnh mẫu, nguyên văn ở §12 Session 2026-12-10 (V26-110, bản
> làng theo ảnh mẫu); mã đi trước, spec ghi lại, chủ dự án duyệt sau):** bản làng làm lại theo bố cục của ảnh mẫu — mỗi nhà
> đứng trên một **nền đá vuông nâng cao** có bậc lên và chậu hoa, trước bậc là một **sân đất cát**; lối đất **rộng hơn**;
> **chòi gỗ sát mép nước** có sàn gỗ vươn ra sông và thuyền buộc; **nhiều bụi cây, bụi hoa** ôm quanh nền nhà, dọc lối đất và
> dọc hai bờ, **cây cau**; **đá tảng** dọc bờ sông; **cầu đá lan can trắng** thay cầu gỗ (AC-19.3); ruộng gom thành **khu
> bậc thang liền bờ** (mỗi thửa chung bờ với thửa bên), bờ ruộng xanh cỏ (AC-19.4). **Sửa (giữ số):** AC-19.3, AC-19.4;
> §1, §7, §12. Không thêm, không bỏ AC.
>
> **Thay đổi 2026-12-10 lần 4 (V26-109, yêu cầu của chủ dự án, nguyên văn ở §12 Session 2026-12-10 (V26-109, bản làng,
> ruộng lúa, biển hồ); mã đi trước, spec ghi lại, chủ dự án duyệt sau):** nhà của bản làng **không còn giống nhau** — 5 kiểu
> (nhà gỗ, nhà sàn, nhà tranh vách đất, nhà ngói có hiên, kho thóc), nhiều cỡ, quay theo nhiều hướng, xếp lộn xộn như bản
> làng thật chứ không thẳng hàng như phố; lối đất uốn lượn; **ruộng lúa nước hai bên bờ sông** (AC-19.4); **biển hồ to hơn
> khoảng 1/5, hình không cân đối** và có **nhiều bến thuyền nhỏ** (AC-19.2). **Sửa (giữ số):** AC-19.2, AC-19.4; §1, §7,
> §12. Không thêm, không bỏ AC.
>
> **Thay đổi 2026-12-10 lần 3 (V26-107, yêu cầu của chủ dự án, nguyên văn ở §12 Session 2026-12-10 (V26-107, núi nhỏ lại,
> biển hồ); mã đi trước, spec ghi lại, chủ dự án duyệt sau):** dãy núi ở góc tây bắc **chi tiết hơn và chỉ còn khoảng 1/3
> diện tích** (thu về góc theo tỷ lệ 1/√3, ít nhất 24 đỉnh, khe rãnh, mỏm đá, sườn thoải lên từ đồng cỏ — AC-19.1); con
> sông **kết thúc ở một biển hồ của trang trại** — phía nam ruộng lúa, trên bãi cỏ mở ra trong rừng phía nam trang trại,
> bờ cát, lau sậy, lá súng, cầu gỗ có thuyền — thay vì chảy ra khỏi bản đồ (AC-19.2, AC-19.5). **Sửa (giữ số):** AC-19.1,
> AC-19.2, AC-19.5; §1, §7, §12. Không thêm, không bỏ AC.

> **Thay đổi 2026-12-09 / 2026-12-10 (V26-107, yêu cầu của chủ dự án, nguyên văn ở §12 Session 2026-12-09 (V26-107) và
> Session 2026-12-10 (V26-107, bố cục cuối); mã đi trước, spec ghi lại, chủ dự án duyệt sau):** bản đồ có thêm **vùng
> ngoại ô thứ tư "Ngoại ô phía bắc"** — sau một dải rừng ngăn phía bắc chỉ có **đường làng** (nối tiếp con phố bắc – nam
> giữa thị trấn) xuyên qua, một bãi cỏ đi được trải hết chiều ngang bản đồ, sâu như ngoại ô phía nam; bản đồ rộng thêm về
> phía bắc (mức nhỏ nhất thấy trọn bản đồ mới, nhỏ hơn trên màn hình khoảng 9,5 %; góc nhìn ban đầu vẫn mức 50 %; mọi công
> trình, cửa, điểm xuất phát không đổi). Trong vùng: (1) **dãy núi** chi tiết ở góc tây bắc (phía chùa) — khoảng 15 đỉnh ba
> lớp, vách đá, sườn có rừng, đỉnh xa có tuyết, không đi được (AC-19.1); (2) **một con sông** từ hồ nhỏ trên núi, qua thác,
> uốn lượn từ tây sang đông qua vùng, rẽ xuống **thung lũng phía bắc trang trại** (trước là rừng, nay là bãi cỏ nối vùng
> phía bắc với ngoại ô phía đông) rồi chảy xuống phía nam sát trang trại — nước không đi được (AC-19.2); **4 cây cầu** đi
> được (đường làng, xóm tây, xóm đông, thung lũng — AC-19.3); (3) **bản làng** 12 – 20 nhà gỗ nhỏ kiểu nhà trang trại ở hai
> bờ (hiện 19 nhà, 4 xóm) với vườn rào, đống rơm, tre, bánh xe nước, bến có thuyền — chỉ là cảnh, không tên, không "Chỉ
> đường" (AC-19.4). Ngoại ô phía nam, phía tây và trang trại không đổi; kéo tới mép bìa rừng ở mọi phía của bản đồ mới
> (AC-19.5); hình khối, không nhấp nháy, giảm chuyển động, ngân sách V26-99 (AC-19.6). **Thêm:** US-11, REQ-19 (AC-19.1 –
> AC-19.6). **Sửa (giữ số):** AC-4.1, AC-12.4. Bố cục đầu ngày 2026-12-09 (đồi núi phông nền, sông và bản làng ở ngoại ô
> phía đông) bị thay. Không bỏ AC, không đánh số lại. §1, §4, §7 – §12 cập nhật.

> **Thay đổi 2026-12-09 (V26-105, yêu cầu của chủ sản phẩm, nguyên văn ở §12 Session 2026-12-09):** biểu tượng giỏ hàng
> trên thanh đầu trang của HV bị bỏ (017 AC-17.1), và **"Đến Cửa hàng" trong hộp "Nhân vật của tôi" của 011** (011
> AC-16.18) không mở S24 nữa mà **mở S26 và cho nhân vật của HV tự đi tới cửa công trình "Cửa hàng"** — đúng như khi HV
> chọn dòng "Cửa hàng" của "Chỉ đường" (REQ-15): màn hình đang tải, góc nhìn ban đầu, nhân vật ở giữa quảng trường, rồi
> dấu đích trước cửa, "Cửa hàng" được làm nổi bật, nhân vật đi bộ, góc nhìn đi theo; tới cửa thì dừng, quay về phía cửa,
> **không tự mở S24** (giả định — chạm công trình lần nữa thì S24 mở ngay). Việc đi chỉ bắt đầu khi không còn hộp nào
> che bản đồ (hộp "Quy tắc trò chuyện" của 020, hộp "Nhiệm vụ hôm nay" của 023); giảm chuyển động → nhân vật được đặt
> ngay trước cửa; 3D không chạy → màn hình lỗi 3D như mọi lần (V26-96); "Quay lại" của S26 về S10 với hộp "Nhân vật của
> tôi" đang mở; mọi lối mở S26 khác (và tải lại trang) không tự đi. Cùng lần đổi spec này: AC-16.1 sửa theo việc cần làm
> V26-104 của 020 — bốn nút tròn có **viền tối mảnh** + vệt sáng mảnh phía trong mép trên (như code và QA 019 đã chấp
> nhận), không phải "viền sáng mảnh". **Thêm:** US-10, REQ-17 (AC-17.1 – AC-17.5), REQ-18 (AC-18.1 – AC-18.4). **Sửa (giữ
> mã):** AC-16.1. Không bỏ AC, không đánh số lại. §1, §4, §7 – §12 cập nhật; §12 Session 2026-12-09 (V26-105).

> **Cập nhật 2026-12-08 (V26-100 và phần 019 của V26-102; chủ dự án, nguyên văn: «Phần menu bảng đồ — 2 item có sub
> menu thì revert lại vị trí cho nó giống với các item khác trong list — Hình ảnh nằm sát gốc phải — Sau đó đến text, và
> icon arrow nằm sát ở bên trái — Và chỉnh prototype giống với khung nhiệm vụ hằng ngày luôn», «Remove padding right của
> popup bản đồ», «Remove code hiệu ứng tre đông đưa đi»):** (1) **Bố cục dòng của menu "Chỉ đường"** (V26-94 bị thu
> hồi): hai dòng nhóm "Công viên" và "Giao tiếp" xếp giống các dòng điểm đến — biểu tượng 3D sát mép phải, tên đứng
> trước nó — và có thêm mũi tên **‹** sát mép trái, chỉ sang trái (về phía menu con mở bên cạnh menu); dòng nhóm đang mở
> menu con được tô sáng và mũi tên của nó chuyển màu xanh lá (AC-14.2, AC-14.10, §7 "Điểm đến chỉ đường"). (2) **Menu và
> menu con mang kiểu bảng "Nhiệm vụ hằng ngày" của 023** (tức kiểu bảng chat của 020) thay kiểu giọt nước: một khung tối
> mờ ≈ 70 % (nền pha sẵn màu, không làm nhòe bản đồ phía sau; 97 % khi thiết bị yêu cầu giảm độ trong suốt, tăng tương
> phản hay bật tương phản cao), chữ trắng, đường phân cách mảnh màu sáng giữa các dòng, vòng tiêu điểm xanh lá, bo góc
> 24 px, **không có lề phải** — biểu tượng 3D chạm mép phải của khung, chỉ còn viền 1 px. Viền ngoài xám nhạt của V26-50
> bị thay (AC-16.5 viết lại); bốn nút tròn của bản đồ vẫn là giọt nước (AC-16.1 chỉ còn cho bốn nút). Chiều cao dòng
> (44 px), thứ tự dòng, kích thước, vị trí, bàn phím, trình đọc màn hình và hành vi của menu không đổi. (3) **Rặng tre của
> "Chùa" (#17) đứng yên** (V26-102): bốn rặng tre hai bên sân trước của Chùa trên bản đồ không còn đung đưa (§7
> "Ngoại ô"); các chuyển động trang trí khác của bản đồ không đổi. Sửa AC-14.2, AC-14.10, AC-16.1, AC-16.5, NFR-6, tên
> REQ-16; §4 US-9, §7, §8, §10, §12 cập nhật. Không đánh số lại, không AC nào bị bỏ. §12 Session 2026-12-08 (V26-100,
> V26-102).
>
> **Cập nhật 2026-12-05 (V26-99 — hiệu năng khu Giải trí; chủ dự án: «mượt, không giựt lag và lỗi giữa chừng… học viên
> dùng điện thoại không bị hạn chế bất kỳ tính năng nào»):** (1) **Không cắt tính năng trên máy chậm:** bản đồ 3D (và
> nhân vật 3D của sảnh chờ) chạy chậm kéo dài thì chỉ hạ **chất lượng hình** từng bậc — độ phân giải vẽ, độ chi tiết bóng
> đổ, tần số khung hình của chuyển động trang trí (30 → 20 khung hình/giây) — rồi nâng lại khi mượt trở lại; chuyển động
> trang trí, chuyển động chờ và việc đi bộ không bao giờ dừng (AC-11.6 viết lại, thay "bản đồ đứng yên"); giảm chuyển
> động của thiết bị vẫn là lựa chọn của người dùng (AC-11.5 không đổi). (2) **Màn hình lỗi 3D chỉ khi khôi phục thất
> bại:** mất ngữ cảnh 3D được chờ tối đa 3 giây — từ giây thứ 1 S26 hiện "Đang tải lại hình…" — và cảnh tiếp tục với
> nguyên trạng thái khi ngữ cảnh trở lại; phần 3D không tải được được thử lại sau 0,5 giây và 1,5 giây, rồi trang tự tải
> lại một lần (tệp cũ sau một bản phát hành); "Không tải được hình 3D" chỉ hiện khi các cách đó không thành, và mỗi lần
> hiện được ghi nhận kèm lý do, không có dữ liệu cá nhân (AC-11.7, AC-11.8 viết lại; thêm AC-11.10 – AC-11.12).
> (3) **Bản đồ được giữ suốt lần dạo Giải trí:** quay lại S26 từ một màn hình con (sảnh chờ, trò chơi, Cửa hàng, số may
> mắn, giao tiếp, Chùa) hiện bản đồ ngay (≤ 0,5 giây trên điện thoại tầm trung), nhân vật vẫn đứng trước cửa và góc nhìn
> 50 % như trước (thêm AC-4.12, §7 "Lần dạo Giải trí"); bản đồ được giải phóng khi HV rời khu Giải trí hoặc trang chạy
> nền quá 60 giây trong lúc một màn hình con đang mở. (4) Màn hình đang tải "Đang tải Giải trí…" vẫn đóng ở khung hình
> đầu tiên (AC-4.7), lần mở sau trên cùng trình duyệt không chậm hơn lần đầu (NFR-1); biểu tượng 3D của "Chỉ đường" chỉ
> được vẽ sau khi bản đồ đã hiện (AC-14.8). (5) **Không làm nhòe bản đồ phía sau:** bốn nút tròn và menu "Chỉ đường"
> dùng nền bán trong suốt pha sẵn màu, không còn hiệu ứng làm nhòe, cùng quy tắc tương phản và chế độ nền đục (AC-16.1,
> §7). (6) **Ngân sách hiệu năng** của kế hoạch V26-99 §1 (đo bằng `node .sdd/scripts/sdd.mjs run perf`, mô phỏng) thay
> NFR-1 – NFR-3, NFR-8, NFR-9; thêm NFR-11 (quay lại S26, bộ nhớ). Bản dựng hiện chưa đạt vài ngân sách (mở S26 lần
> đầu, vài tác vụ dài 0,2 – 0,5 giây, vài khung hình > 100 ms, bộ nhớ sau 3 vòng) — ngân sách giữ nguyên, số đo ghi ở §12
> là khoảng cách đã biết. Sửa §1, §2, AC-4.7, AC-11.1, AC-11.6, AC-11.7, AC-11.8, AC-14.8, AC-15.5, AC-16.1, NFR-1 –
> NFR-3, NFR-6, NFR-8, NFR-9; thêm AC-4.12, AC-11.10, AC-11.11, AC-11.12, NFR-11; §7, §8, §10, §12 cập nhật. Không đánh
> số lại. §12 Session 2026-12-05 (V26-99).
>
> **Cập nhật 2026-12-04 (V26-96 — bỏ bản 2D; V26-97 — trả lời xung đột QA, theo chủ dự án; cùng các sửa lỗi QA đã đổi
> hành vi):** (1) **Không còn bản 2D:** khi thiết bị không hiển thị được hình 3D, phần 3D không tải được hay cảnh 3D gặp
> lỗi (kể cả mất ngữ cảnh 3D giữa chừng), S26 và S27 hiển thị **màn hình lỗi 3D** — khung xương (skeleton), "Không tải
> được hình 3D", "Thiết bị hoặc kết nối mạng của bạn chưa hiển thị được phần này. Hãy kiểm tra kết nối rồi mở lại sau." và
> nút **"Về trang chủ"** (S01); không lưới thẻ 2D, không hình 2D của nhân vật, không nút "Thử lại" (AC-11.7 – AC-11.9 mới;
> bỏ AC-11.3, AC-11.4). Thiết bị chậm vẫn giữ bản 3D đứng yên (AC-11.6); danh sách tương đương và giảm chuyển động giữ
> nguyên. (2) **Trò chạy bỏ "Chế độ đơn giản":** sảnh chờ không còn "Chế độ chơi", "Vào chơi" luôn bắt đầu lượt 3D (bỏ
> AC-9.2, AC-9.4; sửa AC-3.3, AC-9.1, AC-9.3). (3) **V26-97:** biển hiệu "Khu trò chơi" song song với cổng, bỏ yêu cầu chữ
> "hiển thị nằm ngang" (AC-4.9); "Chùa" (#17) là mục cuối có hành động của danh sách tương đương — #18, #19 chỉ cho nhân
> vật đi tới cửa (§7). (4) **Sửa lỗi QA đổi hành vi:** tên lơ lửng nằm trong dải thanh trên, đè nút tròn hay bị mép cửa sổ
> cắt thì bị ẩn (AC-4.11 mới; vùng chạm 46 px — §7); màn hình đang tải "Đang tải Giải trí…" đóng ở khung hình đầu tiên
> của bản đồ (AC-4.7); dòng "Không tải được nhân vật của bạn…" tính thời gian từ lúc màn hình đang tải đóng (AC-12.10);
> "giữa cửa sổ" = giữa phần bản đồ (cửa sổ trừ thanh trên — §7); trình đọc màn hình đọc vị trí "k / n" của mỗi dòng menu
> (§7). Sửa §1, §2, §4 (US-2, US-7), AC-3.3, AC-4.7, AC-4.9, AC-9.1, AC-9.3, AC-11.1, AC-12.10, AC-14.1, NFR-1, NFR-6,
> NFR-8; bỏ AC-9.2, AC-9.4, AC-11.3, AC-11.4 (giữ số, không dùng lại); thêm AC-4.11, AC-11.7, AC-11.8, AC-11.9; §7 – §12
> cập nhật. Không đánh số lại. §12 Session 2026-12-04 (V26-96, V26-97).
>
> **Cập nhật 2026-12-03 (V26-95 — đồng bộ spec với các quyết định của chủ dự án đã được code trước, V26-69 – V26-94, và
> câu chữ còn treo của 021 – 024):** (1) **Bản đồ lớn hơn và đa dạng hơn:** các tòa nhà chủ đề giao tiếp của 022 không
> còn đứng chung "Phố giao tiếp" mà mỗi tòa là một **công trình điểm nhấn** trên khu đất riêng 2 × 2 ô phố quanh công
> viên (V26-69 – V26-71; "Bệnh viện & nhà thuốc" phía tây, lớn nhất); "Cửa hàng số may mắn" (021) có ô phố riêng phía đông
> nam công viên (V26-74); thêm **"Nhà sinh hoạt cộng đồng"** (#18, phía đông công viên, mái cao nhất thị trấn) và
> **"Trang trại bò sữa"** (#19, ở vùng **ngoại ô phía đông** mới) — hai công trình cảnh quan: chạm vào chỉ cho nhân vật đi
> tới cửa, không mở gì (V26-69, V26-70); 11 ô nhà được thay bằng **tiện ích công cộng** (quảng trường tháp đồng hồ — tháp
> lớn kiểu Victoria từ V26-83 —, hai vườn hoa, sân chơi, sân bóng rổ, bến xe buýt, bãi đỗ xe, thư viện, trường học, đội
> cứu hỏa, công an, 4 nhà chờ xe buýt). Bản đồ nay có **ba vùng ngoại ô** (từ V26-107 bốn — thêm "Ngoại ô phía bắc" có núi, sông, bản làng) (nam: "Sân bay", "Ga tàu" — 022 V26-57; tây:
> "Chùa" — 024 V26-67; đông: trang trại) mỗi vùng sau một dải rừng chỉ có một con đường xuyên qua. Mọi công trình điểm
> nhấn quay mặt về phía người xem (nam), trừ **"Nhà hàng" quay về phía công viên (đông)** (V26-76 → V26-81, V26-87).
> **Đồ vật trên phố:** đèn giao thông chỉ ở ngã tư bốn nhánh của trung tâm, biển báo theo cặp ở các ngã ba, ít đèn trong
> công viên, không đèn đường cạnh rặng tre của Nhà hàng, không cây ven đường, không hành lang có mái quanh công viên
> (V26-76 – V26-80, V26-82, V26-88). **Biển hiệu "Khu trò chơi"** lớn, song song với cổng, ngả về phía người xem cho chữ
> nét (V26-72, V26-75). (2) **Menu "Chỉ đường" có 8 dòng chính** — "Khu trò chơi", "Cửa hàng", **"Công viên"**, "Số may
> mắn", **"Giao tiếp"**, "Chùa", "Nhà sinh hoạt cộng đồng", "Trang trại bò sữa"; hai **dòng nhóm** "Công viên" (Quảng
> trường, Hồ và cầu gỗ, Chòi nghỉ mát) và "Giao tiếp" (7 tòa nhà chủ đề, "Ga tàu", "Sân bay") mở một **menu con bên cạnh
> menu** (trên điện thoại menu con phủ lên menu, dòng đầu "Quay lại · {nhóm}"), phím → / ← / Escape (V26-90, V26-91);
> dòng điểm đến: tên bên trái, biểu tượng 3D bên phải; dòng nhóm: biểu tượng bên trái, tên, mũi tên chỉ sang phải (V26-92, V26-94).
> (3) **Nhân vật luôn đi bộ**, kể cả khi thiết bị chậm đã dừng chuyển động trang trí (AC-11.6); chỉ khi giảm chuyển động
> nhân vật mới tới đích ngay (V26-86). (4) **Màn hình đang tải "Đang tải Giải trí…"** che S26 tới khi bản đồ 3D vẽ xong
> (V26-93). Sửa §1, §4 (US-1, US-9), AC-4.1, AC-4.2, AC-11.1, AC-11.3, AC-11.5, AC-11.6, AC-12.4, AC-12.7, AC-14.2 –
> AC-14.5, AC-14.7, AC-14.9, AC-15.1, AC-15.3, AC-15.5, NFR-1, NFR-6, NFR-10; thêm AC-4.7 (màn hình đang tải), AC-4.8
> (công trình cảnh quan), AC-4.9 (biển hiệu Khu trò chơi), AC-4.10 (đồ vật trên phố), AC-14.10 – AC-14.12 (menu con);
> §7 – §12 cập nhật. Không đánh số lại, không AC nào bị bỏ. §12 Session 2026-12-03 (V26-95).
>
> **Cập nhật 2026-11-06 (V26-50 — góp ý về menu "Chỉ đường" đã dựng theo V26-49, theo chủ dự án):** (1) **Các trò chơi
> gộp thành một điểm đến "Khu trò chơi":** menu "Chỉ đường" còn **5 dòng** theo thứ tự "Khu trò chơi", "Cửa hàng",
> "Quảng trường", "Hồ và cầu gỗ", "Chòi nghỉ mát" (§7). "Khu trò chơi" thay 5 dòng tòa nhà trò chơi / "Sắp ra mắt" và
> dòng "Cổng Khu trò chơi": điểm đích là giữa cổng vòm của lô, trên đường đi không tòa nhà nào được làm nổi bật, tới nơi
> không mở gì; biểu tượng 3D cho thấy cổng vòm có biển hiệu và các tòa nhà trò chơi phía sau. "Cửa hàng" là điểm đến
> công trình duy nhất (như cũ). Menu **không còn ổ khóa hay nhãn "Đang chơi dở"** (hai thứ này vẫn ở tên lơ lửng và danh
> sách tương đương); tên đọc được của mỗi dòng = tên ngắn. (2) **Viền ngoài của menu là đường mảnh màu xám nhạt**, không
> còn viền đen: chỉ bốn nút tròn giữ quy tắc biểu tượng / viền ≥ 3:1 trên nền xấu nhất; chữ trong menu vẫn ≥ 4,5:1; viền
> ngoài của menu không phải đạt 3:1 (menu được nhận ra nhờ các dòng có chữ, bóng đổ mềm và viền sáng). (3) **Không có thanh
> cuộn:** 5 dòng vừa trọn menu ở mọi cửa sổ rộng 360 – 1920 px, cao 640 – 1080 px; cửa sổ quá thấp (ví dụ điện thoại cầm
> ngang) vẫn cuộn được bằng vuốt, bánh xe và bàn phím nhưng không hiện thanh cuộn. (4) **Biểu tượng 3D nét hơn:** hiển thị
> cạnh ≥ 44 px (trước ≥ 32 px), ảnh có cạnh ≥ 2 lần cạnh hiển thị tính bằng điểm ảnh thiết bị, khung hình bám sát địa
> điểm. Sửa §1, §4 (US-9), AC-14.2, AC-14.3, AC-14.4, AC-14.7, AC-15.1, AC-15.3, AC-15.5, AC-16.2, NFR-6, NFR-10; thêm
> AC-14.9 (cuộn không thanh cuộn), AC-16.5 (viền xám nhạt); §7 – §12 cập nhật. Không đánh số lại, không AC nào bị bỏ.
> §12 Session 2026-11-06 (V26-50).
>
> **Cập nhật 2026-11-06 (V26-49 — theo người dùng, cùng lần sửa 020 V26-49):** *(10 dòng, ổ khóa, "Đang chơi dở" trong
> menu, cuộn bên trong và biểu tượng ≥ 32 px được thay bởi V26-50 ở trên)* (1) **"Chỉ đường" là một menu dọc,
> không còn là bảng:** nút "Chỉ đường" thành **nút tròn 48 px biểu tượng bản đồ** (tên đọc được và chú thích "Chỉ
> đường") cùng cột với "Phóng to", "Thu nhỏ", "Về nhân vật" ở góc dưới bên phải bản đồ; chọn nút mở một **menu dọc gắn
> liền với nút, như menu trên iPhone** — trong suốt kiểu giọt nước, bo tròn, **không tiêu đề, không nút "Đóng", không mô
> tả**; mỗi dòng là **biểu tượng 3D của địa điểm** (một hình vuông nhỏ vẽ từ chính bản đồ 3D, không có nhân vật) và
> **tên ngắn** (§7 — "Quảng trường" thay "Quảng trường đài phun nước"); dòng "Sắp ra mắt" có ổ khóa, dòng "AI là triệu
> phú" có "Đang chơi dở" khi có lượt đang diễn ra; cùng một menu ở mọi chiều rộng (bỏ bảng trượt từ cạnh dưới trên điện
> thoại), cuộn bên trong khi không đủ chỗ; bàn phím theo kiểu menu (mũi tên quay vòng, Home / End, Escape, Tab đóng
> menu). (2) **Bốn nút tròn của bản đồ và menu "Chỉ đường"** theo kiểu giọt nước trong suốt cùng kiểu với chat của 020
> (độ đục tổng ≤ 70 %, chữ ≥ 4,5:1 và biểu tượng / viền ≥ 3:1 trên nền xấu nhất, đục ≥ 95 % khi thiết bị yêu cầu giảm độ
> trong suốt / tăng tương phản). (3) Bảng chat của 020 nay chỉ mở từ nút tròn ở góc dưới bên trái và nổi trong suốt trên
> bản đồ — mức phóng to không còn trừ phần cửa sổ bị bảng 020 che (§7). Sửa §1, §2, §4 (US-9), AC-13.2, AC-14.1 –
> AC-14.6, AC-15.1 – AC-15.5 (ở AC-13.2, AC-14.6, AC-15.x chỉ đổi "bảng" thành "menu"), NFR-2, NFR-6, NFR-10; thêm
> AC-14.7, AC-14.8, REQ-16 (AC-16.1 – AC-16.4); §7 – §12 cập nhật. Không đánh số lại, không AC nào bị bỏ. §12 Session
> 2026-11-06 (V26-49).
>
> **Cập nhật 2026-11-05 (V26-48 — góp ý về góc nhìn và đường đi trên bản đồ đã dựng theo V26-47, theo người dùng):**
> *(bảng "Chỉ đường" có tiêu đề, nút "Đóng", mô tả và bảng trượt từ cạnh dưới trên điện thoại được thay bởi menu của
> V26-49 ở trên)* (1) **Góc nhìn đi theo nhân vật ngay từ khi S26 mở và tới được mọi nơi của bản đồ:** S26 mở với nhân vật của HV ở
> giữa cửa sổ, ở **mức phóng to 50 %** — giữa mức nhỏ nhất (0 %, thấy toàn bộ bản đồ tới bìa rừng) và mức lớn nhất (100 %,
> cạnh ngắn của cửa sổ trải 9 mét bản đồ); **góc nhìn ban đầu không còn là mức thu nhỏ nhất**; kéo bản đồ tới được mọi
> chỗ tới bìa rừng; góc nhìn đi theo nhân vật ở mọi mức phóng to (thay "mọi công trình nằm trọn trong cửa sổ ở góc nhìn
> ban đầu" và "1× – 3×" của V26-44 / V26-45 — chính hai quy tắc này khóa góc nhìn ở phần lõi). (2) **Nhân vật đi được
> mọi chỗ trên mặt đất** — phố, vỉa hè, lối đi, bãi cỏ trong công viên, sân sau các dãy nhà, bãi cỏ quanh thị trấn — tới
> **bìa rừng bao quanh toàn bộ bản đồ**, giới hạn ngoài duy nhất; tòa nhà, nước (trừ cầu gỗ), cây, bồn hoa, hàng rào và
> đồ vật trên phố vẫn không đi được (trước đây chỉ các con phố quanh công viên và Khu trò chơi, không đi lên cỏ). (3) **Nút
> "Chỉ đường"** cạnh "Phóng to" / "Thu nhỏ" / "Về nhân vật" mở bảng "Chỉ đường" liệt kê các địa điểm của bản đồ — 6 công
> trình của §7 rồi quảng trường, hồ và cầu gỗ, chòi nghỉ mát và cổng Khu trò chơi; chọn một địa điểm thì nhân vật tự đi
> tới đó, góc nhìn đi theo; tới công trình thì dừng trước cửa, **không** tự mở công trình (REQ-14, REQ-15 mới). (4) Các
> khung chat của thành phố trực tuyến trong suốt kiểu bong bóng nước để không che bản đồ — thuộc module 020 (020 REQ-12).
> Sửa §1, §2, §4 (US-1, US-5, US-8; thêm US-9), AC-4.1, AC-4.3, AC-5.1, AC-5.2, AC-6.2, AC-11.3, AC-12.4, AC-12.5,
> AC-12.9, AC-13.1, AC-13.2, NFR-2, NFR-4, NFR-6; thêm REQ-14 (AC-14.1 – AC-14.6), REQ-15 (AC-15.1 – AC-15.5), NFR-10;
> §7 – §12 cập nhật. Không đánh số lại, không AC nào bị bỏ. §12 Session 2026-11-05 (V26-48), gồm yêu cầu bổ sung cùng
> ngày (mức phóng to 50 %, đi mọi chỗ tới bìa rừng, khung chat trong suốt).
>
> **Cập nhật 2026-11-05 (V26-47 — góp ý về bản đồ đã dựng theo V26-45, theo người dùng):** (1) giữa thị trấn là **một
> công viên trung tâm** rộng bằng 4 ô phố (2 × 2), không có con phố nào cắt qua, lớn hơn rõ rệt mọi ô phố hay lô đất khác:
> hàng rào thấp có lối vào giữa mỗi cạnh, quảng trường có đài phun nước nhiều tầng ở chính giữa (vẫn là điểm xuất phát),
> lối đi lát đá, bãi cỏ, nhiều cây ba loại, bồn hoa, hồ viền đá có hoa súng và cầu gỗ, chòi nghỉ mát, ghế băng, đèn — thay
> "quảng trường có đài phun nước" và "công viên nhỏ có hồ" của V26-45. (2) **Nhà trang trí có ít nhất 8 kiểu khác nhau**
> (mặt bằng, số tầng, kiểu mái, tường, cửa sổ, ban công), trải khắp thị trấn, hai nhà liền nhau không cùng kiểu; mái
> ngói hoặc mái bằng có lan can. (3) Năm công trình trò chơi và "Sắp ra mắt" **đứng chung một lô đất "Khu trò chơi"**
> phía bắc công viên, bên kia đường, có sân lát gạch, hàng rào thấp nhiều màu và **cổng vòm mang biển hiệu "Khu trò chơi"**
> quay về công viên; Cửa hàng không phải trò chơi nên là cửa hiệu trên cùng con phố, ngay phía tây lô. (4) Khi tên lơ
> lửng của các công trình gần nhau sẽ chồng lên nhau, tên được nâng cao dần, vẫn ở thẳng phía trên công trình của mình
> (AC-4.6 mới). Sửa §1, §4 (US-1, US-8), AC-4.1, AC-4.2, AC-11.5, AC-12.2, AC-12.4; thêm AC-4.6; §7, §8, §10 – §12 cập
> nhật. Không đánh số lại, không AC nào bị bỏ. §12 Session 2026-11-05 (V26-47).
>
> **Cập nhật 2026-11-05 (V26-45 — bản đồ phố phường và nhân vật đi bộ, theo người dùng):** bản đồ S26 đổi từ ngôi làng
> (sông suối, rừng cây, đảo cỏ) sang **một thị trấn 3D theo phong cách đường phố**, đẹp, sắc nét và chi tiết: lưới phố
> lát đá có vỉa hè, quảng trường có đài phun nước ở giữa, các dãy nhà và cửa hiệu mái ngói, đèn đường, ghế băng, cây, bồn
> hoa, hàng rào cây, một công viên nhỏ có hồ *(quảng trường, công viên và vị trí công trình được thay bởi V26-47 ở trên)*.
> 6 công trình của §7 là **các tòa nhà đứng dọc các con phố**, cửa quay ra
> phố. **Nhân vật chibi của chính HV** (011) đứng trong thành phố; HV nhấp / chạm một điểm trên phố để **nhân vật đi bộ
> tới đó** theo các con đường, nhấp / chạm một tòa nhà để nhân vật đi tới cửa rồi mới thực hiện hành động của tòa nhà; góc
> nhìn đi theo nhân vật. Sửa §1 – §4, AC-2.5, AC-4.1 – AC-4.3, AC-5.4, AC-5.5, AC-11.1, AC-11.3, AC-11.5, NFR-2, NFR-7;
> thêm US-8, REQ-12 (AC-12.1 – AC-12.10), REQ-13 (AC-13.1 – AC-13.4), NFR-9; §7 – §12 cập nhật. Không đánh số lại, không
> AC nào bị bỏ. Người chơi khác, trò chuyện riêng và Kênh chung trong thành phố thuộc module mới **020 "Thành phố trực
> tuyến"** (V26-46). §12 Session 2026-11-05 (V26-45).

Từ V26-25 / V26-34 Học viên (HV) có hai trò chơi trong khu Tự học — trò chạy 3D (017, S23) và "AI là triệu phú" (018,
S25) — cùng Cửa hàng 3D (017, S24), nhưng lối vào là trang danh sách nút **S22 "Trò chơi"** nằm sâu trong thẻ "Trò chơi"
của S13. Stakeholder (canh, 2026-11-04) muốn một khu **"Giải trí"** có lối vào riêng và sinh động hơn, chỗ để thêm trò
chơi sau này.

Module 019 thêm mục **"Giải trí"** vào thanh tab (thanh điều hướng) của HV. Chọn mục này mở **S26 "Giải trí"** toàn cửa
sổ (không thanh tab / thanh bên, nút "Quay lại"): một **bản đồ 3D hình thị trấn theo phong cách đường phố**, nhìn chéo
từ trên xuống, sắc nét và chi tiết — đường phố lát đá có vỉa hè và vạch qua đường bao quanh **một công viên trung tâm
rộng** (quảng trường có đài phun nước ở giữa, lối đi, bãi cỏ, nhiều cây, bồn hoa, hồ có cầu gỗ, chòi nghỉ mát), nhà và
cửa hiệu **nhiều kiểu khác nhau** trải khắp thị trấn với cửa sổ, cửa ra vào, mái hiên, ống khói, biển hiệu, ban công,
đèn đường, ghế băng, cây, bồn hoa. Các **công trình** là tòa nhà mang **tên lơ lửng phía trên**: trò chạy (017), "AI là
triệu phú" (018) và vài tòa nhà khóa **"Sắp ra mắt"** đứng chung trong lô đất **Khu trò chơi** có cổng mang biển hiệu,
đối diện công viên; **Cửa hàng** (017 — mở thẳng S24) là cửa hiệu ngay cạnh lô. **Nhân vật chibi của HV** (011)
đứng ở quảng trường giữa công viên; S26 mở với nhân vật ở giữa cửa sổ ở mức phóng to 50 % (V26-48). HV nhấp / chạm một
điểm trên mặt đất — phố, bãi cỏ, sân sau, bãi cỏ quanh thị trấn, tới **bìa rừng** bao quanh bản đồ — để nhân vật **đi bộ
tới đó** vòng qua nhà, nước, cây và hàng rào, nhấp / chạm một
tòa nhà để nhân vật đi tới cửa rồi vào, hoặc chọn **"Chỉ đường"** rồi chọn một địa điểm để nhân vật tự đi tới (V26-48);
góc nhìn đi theo nhân vật, HV vẫn kéo để nhìn khắp bản đồ và chụm / cuộn để phóng to thu nhỏ; danh sách tương đương
dùng được bằng bàn phím và trình đọc màn hình (mở tòa nhà ngay, không cần đi). Góc bản đồ
có **số dư xu** và **"Lịch sử xu"** (017). Chọn một trò chơi hiển thị **màn hình đang tải** kèm tên trò chơi rồi mở
**sảnh chờ S27**: bên trái nhân vật chibi của HV (011) đứng chờ, bên phải bảng gồm tên, mô tả ngắn, số dư, cài đặt và
nút **"Vào chơi"**. Bản đồ **thay S22** làm lối vào các trò chơi. Người chơi khác và trò chuyện trong thành phố thuộc
module 020. Như mọi phần Tự học: chỉ HV dùng, Giáo viên (GV) không thấy, không vào xếp hạng lớp hay dashboard.

## 2. Goals & Success Metrics

| Goal | Metric | Target |
|------|--------|--------|
| Lối vào trò chơi dễ thấy hơn | Tỷ lệ HV đã kích hoạt mở S26 ít nhất một lần trong 30 ngày sau phát hành | ≥ 50% |
| Bản đồ dẫn tới chơi thật | Tỷ lệ lần mở S26 có ít nhất một lần chọn "Vào chơi" hoặc mở Cửa hàng trong cùng lần mở | ≥ 60% |
| Không đánh mất người dùng cũ của S22 | Số lượt bắt đầu trò chạy + lượt 018 mỗi tuần trong 4 tuần sau phát hành so với 4 tuần trước | ≥ 100% |
| Thành phố có cảm giác trò chơi | Tỷ lệ lần mở S26 bản 3D có ít nhất một lần HV cho nhân vật đi bộ (chạm đường hoặc tòa nhà) | ≥ 50% |
| Tới được mọi nơi của bản đồ (V26-48) | Tỷ lệ điểm kiểm thử trên mặt đi được (phố, bãi cỏ công viên, sân sau, bãi cỏ quanh thị trấn, sát bìa rừng ở bốn phía) mà nhân vật đi tới được và góc nhìn đưa được vào giữa cửa sổ | 100% (AC-5.1, AC-12.4) |
| "Chỉ đường" có ích (V26-48) | Tỷ lệ lần mở S26 bản 3D có ít nhất một lần chọn điểm đến trong menu "Chỉ đường", trong 30 ngày sau phát hành | ≥ 20% |
| Chạy mượt trên điện thoại tầm trung (V26-99) | Khung hình/giây trung bình / phần trăm thứ 5 của bản đồ 3D khi tương tác, hồ sơ điện thoại tầm trung của `sdd run perf` | ≥ 55 / ≥ 45 (NFR-2) |
| Không lỗi giữa chừng (V26-99) | Tỷ lệ lần mất ngữ cảnh 3D trở lại trong 3 giây mà cảnh tiếp tục với nguyên trạng thái, không màn hình lỗi 3D | 100% (AC-11.10, NFR-8) |
| Quay lại bản đồ tức thì (V26-99) | Thời gian quay lại S26 từ một màn hình của lần dạo Giải trí, hồ sơ điện thoại tầm trung | ≤ 0,5 giây (AC-4.12, NFR-11) |
| Sắc nét | Tỷ lệ lần thử trên màn hình có tỷ lệ điểm ảnh ≥ 2 mà bản đồ được vẽ ở độ phân giải 2 × kích thước cửa sổ khi chất lượng hình chưa bị hạ (AC-11.6) | 100% (NFR-9) |
| Không ai bị loại | Tỷ lệ chức năng của S26 / S27 dùng được bằng bàn phím và trình đọc màn hình | 100% (NFR-6, AC-11.1, AC-11.2) |
| Không bị kẹt khi 3D không chạy (V26-96) | Tỷ lệ lần thử 3D không chạy được (tắt WebGL, phần 3D không tải được, mất ngữ cảnh 3D) mà S26 / S27 hiển thị màn hình lỗi 3D có nút "Về trang chủ" thay vì trang trắng, treo hay bản 2D | 100% (AC-11.7 – AC-11.9, NFR-8) |
| Riêng tư | Số trường số dư, giao dịch hay lượt chơi của một HV gửi tới thiết bị của HV khác hoặc GV | 0 (NFR-7) |

## 3. Actors & Context

- **Học viên (HV)** — mọi HV đã kích hoạt, không bị khóa của workspace (001), không cần thuộc lớp nào (V15). Dùng điện
  thoại là chính (360–430 px, cầm dọc), trên máy tính dùng chuột / bàn phím. Hiện vào trò chơi qua S13 → thẻ "Trò chơi"
  → S22 (017); có ví xu và "Lịch sử xu" (017), nhân vật chibi (011).
- **Giáo viên (GV)** — chủ workspace (D1). **Không dùng và không thấy** khu Giải trí (như mọi phần Tự học); không cấu
  hình bản đồ hay công trình. GV vẫn đặt giá Cửa hàng ở T28 (017) và quản lý từ vựng Kho tự học (016) mà các trò chơi dùng.
- **Hệ thống** — hiển thị bản đồ, công trình, số dư; mở sảnh chờ và trò chơi theo luật của module sở hữu trò chơi.
- **Module 017** — sở hữu trò chạy (S23), Cửa hàng (S24), ví xu, "Lịch sử xu", giới hạn xu ngày và trang S22 (bị thay).
- **Module 018** — sở hữu "AI là triệu phú" (S25): thể lệ, chọn cấp HSK, đặt cược, lượt chơi, nhãn "Đang chơi dở".
- **Module 011** — nhân vật chibi của HV (đã lưu với trang bị đang mặc, hoặc mặc định) vẽ trên S27 và đi bộ trên S26
  (V26-45).
- **Module 020** — "Thành phố trực tuyến" (V26-46): HV khác đang online, trò chuyện riêng và Kênh chung trên S26. 019
  không phụ thuộc 020 và dùng được đầy đủ khi chưa có 020.

## 4. User Stories

- US-1 (P1): Là HV, tôi muốn chạm mục "Giải trí" trên thanh tab để mở một bản đồ thành phố 3D toàn màn hình có các trò
  chơi, để tìm và chọn trò chơi một cách vui hơn.
  - Why this priority: là lối vào mới của mọi trò chơi; thiếu nó các trò chơi không còn lối vào (S22 bị thay).
  - Independent test: HV Trần Minh Anh (500 xu) chạm "Giải trí" → (V26-93) màn hình đang tải "Đang tải Giải trí…" tới
    khi bản đồ vẽ xong → S26 toàn cửa sổ, không có thanh tab; nhân vật của Minh
    Anh ở giữa màn hình, đứng ở quảng trường có đài phun nước giữa công viên trung tâm, ở mức phóng to 50 %; "Phóng to" và
    "Thu nhỏ" đều bật; góc trên bên phải "500 xu" và "Lịch sử xu"; thu nhỏ hết cỡ → thấy toàn bộ bản đồ: thị trấn đường
    phố lát đá, công viên rộng nhất bản đồ (hồ có cầu gỗ, chòi nghỉ mát, nhiều cây, bồn hoa), nhà nhiều kiểu khác nhau
    khắp các dãy phố, đèn đường, bãi cỏ quanh thị trấn và bìa rừng bao quanh ở cả bốn phía; phía bắc công viên là lô
    "Khu trò chơi" có cổng biển hiệu, trong đó các tòa nhà
    "Chạy cùng chibi", "AI là triệu phú" và 3 tòa nhà "Sắp ra mắt"; "Cửa hàng" là cửa hiệu ngay phía tây lô; tên lơ lửng
    trên từng tòa, không tên nào đè lên tên khác; "Quay lại" → về màn hình trước. (V26-95) Thu nhỏ hết cỡ còn thấy: các
    tòa nhà chủ đề giao tiếp, mỗi tòa một khu đất lớn quanh công viên, "Cửa hàng số may mắn" trên ô phố riêng, "Nhà sinh
    hoạt cộng đồng" phía đông công viên, các tiện ích công cộng (tháp đồng hồ, sân chơi, trường học…), và ba vùng ngoại ô
    sau dải rừng — sân bay và ga tàu ở phía nam, chùa ở phía tây, trang trại bò sữa ở phía đông (từ V26-107 thêm ngoại ô phía bắc với núi, sông và bản làng — US-11); chạm "Nhà sinh hoạt cộng
    đồng" → nhân vật đi tới cửa, không mở gì.
- US-2 (P1): Là HV, tôi muốn chọn một trò chơi trên bản đồ, thấy màn hình đang tải rồi vào sảnh chờ có nhân vật của tôi,
  chỉnh cài đặt và bấm "Vào chơi", để bắt đầu chơi đúng cách tôi muốn.
  - Why this priority: lõi của yêu cầu; nối bản đồ với trò chơi.
  - Independent test: S26 → chạm "Chạy cùng chibi" → "Đang tải Chạy cùng chibi…" → S27: bên trái nhân vật của Minh Anh
    đứng đung đưa, bên phải "Chạy cùng chibi", mô tả, "500 xu", "Cấp HSK", "Âm thanh", "Vào chơi" (không có "Chế độ
    chơi" — V26-96) → chọn "HSK 2" → "Vào chơi" → S23 lượt 3D HSK 2. Làm lại với "AI là triệu phú" → "Vào chơi" →
    S25 bảng "Thể lệ" bước 1/8.
- US-3 (P1): Là HV, tôi muốn mở Cửa hàng ngay từ công trình "Cửa hàng" trên bản đồ, để mua trang bị không qua sảnh chờ.
  - Why this priority: Cửa hàng là nơi tiêu xu; S22 từng có nút "Cửa hàng".
  - Independent test: S26 → chạm "Cửa hàng" → S24 toàn cửa sổ (không có màn hình đang tải hay sảnh chờ) → "Quay lại" →
    S26.
- US-4 (P1): Là HV, tôi muốn khu Giải trí của tôi riêng tư và GV không thấy, như mọi phần Tự học.
  - Why this priority: quy tắc Tự học (V15) và cô lập workspace (D1).
  - Independent test: GV đăng nhập → thanh bên không có "Giải trí"; GV mở đường dẫn S26 hoặc S27 → A05.
- US-5 (P2): Là HV, tôi muốn kéo để nhìn khắp thành phố, phóng to và thu nhỏ bản đồ và quay góc nhìn về nhân vật của
  tôi, để ngắm thành phố và chạm đúng chỗ trên điện thoại.
  - Why this priority: tạo cảm giác "bản đồ"; từ V26-48 góc nhìn đầu không thấy hết bản đồ, nhưng "Chỉ đường" (US-9),
    danh sách tương đương và góc nhìn đi theo nhân vật vẫn đưa HV tới mọi công trình, nên kéo / phóng to không chặn việc
    chơi.
  - Independent test: S26 mở → kéo bản đồ về phía nam → bản đồ dịch qua con phố ngoài cùng, bãi cỏ quanh thị trấn tới
    bìa rừng rồi dừng, giữa màn hình không vượt mép bìa rừng; thu nhỏ hết cỡ → thấy toàn bộ bản đồ và bìa rừng ở cả bốn
    phía, "Thu nhỏ" tắt, kéo không dịch; phóng to hết cỡ → cạnh ngắn của màn hình trải khoảng 9 mét bản đồ (nhân vật đứng
    cao khoảng 1/9 cạnh ngắn), "Phóng to" tắt; kéo bắt đầu trên công trình "Cửa hàng" → không mở Cửa hàng, nhân
    vật không đi; "Về nhân vật" → nhân vật ở giữa màn hình; ở góc nhìn ban đầu chạm một góc phố xa → góc nhìn đi theo
    nhân vật ngay, không cần phóng to; kéo đi chỗ khác → góc nhìn thôi đi theo.
- US-6 (P2): Là HV, tôi muốn thấy ngay trên bản đồ tôi có bao nhiêu xu, xem "Lịch sử xu" và biết tôi còn lượt "AI là
  triệu phú" đang chơi dở.
  - Why this priority: thông tin S22 cũ; giúp quay lại lượt cược đang chạy.
  - Independent test: Minh Anh có lượt 018 đang diễn ra → công trình "AI là triệu phú" có nhãn "Đang chơi dở"; "Lịch sử
    xu" → danh sách giao dịch của 017.
- US-7 (P2): Là HV dùng điện thoại yếu, bật giảm chuyển động, dùng bàn phím hoặc trình đọc màn hình, tôi muốn dùng đủ
  mọi chức năng của bản đồ và sảnh chờ, và khi thiết bị của tôi không hiển thị được hình 3D thì được báo rõ và có lối về
  trang chủ (V26-96: không còn bản 2D).
  - Why this priority: không loại HV nào và không để HV kẹt trước một trang trắng; bàn phím và trình đọc màn hình dùng
    danh sách tương đương của bản đồ 3D.
  - Independent test: bản 3D với bàn phím: Tab tới "Cửa hàng" trong danh sách tương đương, Enter → S24 mở ngay, nhân vật
    không đi. Bật giảm chuyển động → bản đồ đứng yên, chạm đích → nhân vật ở ngay đích. Trình duyệt tắt 3D → S26: thanh
    trên ("Quay lại", "Giải trí", số dư, "Lịch sử xu"), khung xương ở chỗ bản đồ, "Không tải được hình 3D", "Thiết bị hoặc
    kết nối mạng của bạn chưa hiển thị được phần này. Hãy kiểm tra kết nối rồi mở lại sau." và "Về trang chủ" — không lưới
    thẻ, không nút "Thử lại"; chọn "Về trang chủ" → S01. Mở thẳng sảnh chờ "Chạy cùng chibi" → cùng màn hình lỗi.
- US-8 (P1): Là HV, tôi muốn nhấp / chạm một chỗ trên đường để nhân vật chibi của tôi đi bộ tới đó, và nhấp / chạm một tòa
  nhà để nhân vật đi tới cửa rồi vào, để thành phố có cảm giác như một trò chơi thật (V26-45).
  - Why this priority: lõi của V26-45; chọn tòa nhà nay đi qua bước đi tới cửa; nền cho thành phố trực tuyến (020).
  - Independent test: S26 → nhân vật của Minh Anh đứng ở quảng trường giữa công viên; chạm vỉa hè trước "Cửa hàng" →
    dấu đích hiện, nhân vật vòng qua đài phun nước, ra khỏi công viên qua lối vào phía bắc (không xuyên hàng rào cây),
    sang đường, dừng ở dấu; chạm mặt hồ → nhân vật đi tới điểm đi được gần nhất bên bờ hồ (bãi cỏ, lối đi ven hồ) hoặc trên
    cầu gỗ; chạm chòi nghỉ mát → đi tới điểm đi được gần nhất cạnh chòi; đang đi
    chạm chỗ khác → đổi hướng ngay; chạm "AI là triệu phú" → nhân vật đi tới cửa của tòa nhà đó trong Khu trò chơi rồi
    "Đang tải AI là triệu phú…"; "Quay lại bản đồ" → nhân vật đứng trước cửa "AI là triệu phú". (V26-48) Chạm bãi cỏ
    trong công viên → nhân vật đi tới đó, vòng qua cây và bồn hoa; chạm con phố ngoài cùng ở góc thị trấn → đi tới đó,
    góc nhìn đi theo; chạm bãi cỏ quanh thị trấn → đi tới đó; chạm bìa rừng → đi tới điểm gần nhất ở mép bìa rừng rồi
    dừng, không vào rừng.
- US-9 (P1): Là HV, tôi muốn bấm "Chỉ đường" để thấy danh sách các địa điểm trong thành phố và chọn một địa điểm để nhân
  vật của tôi tự đi tới đó, để không phải tự tìm đường trên bản đồ (V26-48; menu có biểu tượng 3D — V26-49; các trò
  chơi gộp thành "Khu trò chơi" — V26-50; dòng nhóm "Công viên" / "Giao tiếp" mở menu con bên cạnh — V26-90, V26-91).
  - Why this priority: yêu cầu trực tiếp của người dùng; từ V26-48 góc nhìn đầu không còn thấy mọi công trình, "Chỉ đường"
    là lối nhanh nhất tới chúng (từ V26-50 tới các trò chơi qua điểm đến "Khu trò chơi"; từ V26-69 tới các tòa nhà chủ đề
    trải khắp thị trấn qua nhóm "Giao tiếp").
  - Independent test: S26 → nút tròn biểu tượng bản đồ "Chỉ đường" trong cột nút ở góc dưới bên phải → một menu dọc
    khung tối mờ (kiểu bảng "Nhiệm vụ hằng ngày" của 023 — V26-100) mở ngay cạnh nút, chữ trắng, không tiêu đề, không
    nút "Đóng", không mô tả, không thanh cuộn: 8 dòng chính "Khu trò chơi", "Cửa hàng", "Công viên", "Số may mắn", "Giao
    tiếp", "Chùa", "Nhà sinh hoạt cộng đồng", "Trang trại bò sữa", không ổ khóa hay nhãn nào; mỗi dòng có biểu tượng 3D
    nét của địa điểm sát mép phải và tên đứng trước nó; hai dòng nhóm "Công viên" và "Giao tiếp" có thêm mũi tên ‹ sát mép
    trái (V26-100); biểu tượng "Khu
    trò chơi" cho thấy cổng vòm có biển hiệu và các tòa nhà trò chơi phía sau, không có nhân vật nào → chọn "Khu trò chơi"
    → menu đóng, dấu đích ở giữa cổng vòm, không tòa nhà nào được làm nổi bật, nhân vật đi tới, góc nhìn đi theo; tới nơi
    không mở gì → chạm "AI là triệu phú" trong lô → nhân vật đi tới cửa rồi "Đang tải AI là triệu phú…". Mở lại menu,
    chọn "Cửa hàng" → dấu đích trước cửa, Cửa hàng được làm nổi bật, tới nơi nhân vật quay mặt về cửa, S24 không mở →
    chạm Cửa hàng → S24 ngay. Mở lại menu ở 1280×720, chọn "Giao tiếp" → menu con mở ngay bên trái menu, ngang dòng
    "Giao tiếp" (dòng này vẫn được tô sáng, mũi tên ‹ của nó màu xanh lá, menu chính không cao thêm): "Nhà hàng", "Khách sạn", "Siêu thị & chợ", "Trà
    sữa & cà phê", "Đi lại & hỏi đường", "Bệnh viện & nhà thuốc", "Ngân hàng & bưu điện", "Ga tàu", "Sân bay" → chọn
    "Khách sạn" → cả hai đóng, Khách sạn được làm nổi bật, nhân vật đi tới cửa, tới nơi không mở gì. Ở 390 px chọn
    "Công viên" → menu con phủ lên menu, dòng đầu "Quay lại · Công viên", rồi "Quảng trường", "Hồ và cầu gỗ", "Chòi nghỉ
    mát"; "Quay lại · Công viên" → về menu chính, tiêu điểm ở "Công viên". Bàn phím: Tab tới "Chỉ đường", Enter → tiêu
    điểm ở "Khu trò chơi", mũi tên lên → "Trang trại bò sữa" (quay vòng), Home → "Khu trò chơi", mũi tên xuống tới "Công
    viên", mũi tên phải → menu con mở, tiêu điểm ở "Quảng trường", mũi tên xuống → "Hồ và cầu gỗ", Enter → cả hai đóng,
    nhân vật đi tới giữa cầu gỗ; mở lại, Escape → menu đóng, tiêu điểm về "Chỉ đường"; mở lại, Tab → menu đóng, tiêu điểm
    sang phần tử kế tiếp. Ngay khi S26 mở chọn "Công viên" → "Quảng trường" → menu đóng, nhân vật không đi.
- US-10 (P2): Là HV đang mặc trang bị trong hộp "Nhân vật của tôi", tôi muốn bấm "Đến Cửa hàng" để được đưa vào bản đồ
  "Giải trí" và thấy nhân vật của tôi tự đi tới cửa Cửa hàng, để mua thêm trang bị mà không phải tự tìm đường (V26-105).
  - Why this priority: yêu cầu trực tiếp của chủ sản phẩm (V26-105) khi bỏ biểu tượng giỏ hàng; lối mua trang bị chính
    vẫn là công trình "Cửa hàng" trên bản đồ (US-3), nên đây là lối tắt thuận tiện, không phải lối duy nhất.
  - Independent test: Minh Anh ở S10 → "Nhân vật của tôi" → "Đến Cửa hàng" → S26 toàn cửa sổ, "Đang tải Giải trí…" rồi
    bản đồ, nhân vật ở giữa quảng trường → (lần đầu trong ngày: hộp "Nhiệm vụ hôm nay" — nhân vật đứng yên tới khi hộp
    đóng) → dấu đích trước cửa "Cửa hàng", công trình được làm nổi bật, nhân vật đi bộ tới, góc nhìn đi theo → tới cửa
    nhân vật quay về phía cửa, S24 không mở → chạm "Cửa hàng" → S24 ngay → "Quay lại" → S26, nhân vật trước cửa →
    "Quay lại" → S10 với hộp "Nhân vật của tôi" đang mở. Với giảm chuyển động: nhân vật hiện ngay trước cửa. Chạm một
    điểm khác lúc nhân vật đang đi → nhân vật đi tới điểm đó, không quay lại "Cửa hàng". Mở S26 bằng mục "Giải trí" →
    nhân vật đứng giữa quảng trường, không tự đi.
- US-11 (P3): Là HV, tôi muốn phần ngoại ô còn trống ở phía bắc có dãy núi ở góc phía chùa, một con sông uốn lượn từ núi
  chảy xuống tận trang trại và một bản làng nhỏ hai bên bờ, để thành phố rộng và sống động như một vùng quê thật khi tôi
  dạo tới đó (V26-107; viết lại 2026-12-10 theo bố cục cuối).
  - Why this priority: yêu cầu trực tiếp của chủ dự án (V26-107) nhưng chỉ là cảnh quan — không có hành động, không đổi
    cách dùng bản đồ.
  - Independent test: thu nhỏ hết cỡ → thấy trọn bản đồ đã rộng thêm về phía bắc với bìa rừng bốn phía, góc tây bắc là
    dãy núi nhiều đỉnh (đỉnh xa có tuyết); một con sông từ hồ trên núi đổ thác, uốn lượn qua ngoại ô phía bắc, rẽ xuống
    thung lũng phía bắc trang trại rồi chảy xuống sát trang trại; 12 – 20 nhà gỗ nhỏ thành xóm ở hai bờ. Từ quảng trường
    chạm bãi cỏ ngoại ô phía bắc → nhân vật đi theo đường làng xuyên dải rừng phía bắc, qua cầu; chạm nước, núi hay một
    nhà → đi tới điểm đi được gần nhất, không tên, không mở gì; "Chỉ đường" → "Trang trại bò sữa" → tới cửa kho như trước
    (≤ 20 giây); kéo được tới mép bìa rừng ở mọi phía; danh sách tương đương và "Chỉ đường" không có mục mới; góc nhìn ban
    đầu vẫn mức 50 % quanh quảng trường; giảm chuyển động → nước đứng yên.

## 5. Functional Requirements

### REQ-1: Navigation tab and full-window map — Mục "Giải trí" và bản đồ toàn cửa sổ (S26)

<!-- Story: US-1 · Priority: P1 · Screens: thanh tab HV, S26, S01 -->

- AC-1.1: THE SYSTEM SHALL hiển thị mục "Giải trí" ngay sau mục "Tự học" trên thanh tab (và thanh bên, nếu có) của HV ở mọi màn hình HV có thanh tab hoặc thanh bên của HV.
- AC-1.2: WHEN HV chọn "Giải trí" THE SYSTEM SHALL mở S26 "Giải trí" ở chế độ toàn cửa sổ — không có thanh tab, thanh bên, thanh đầu trang của HV hay nút giỏ hàng "Cửa hàng" — với tiêu đề "Giải trí" và nút "Quay lại" ở góc trên bên trái.
- AC-1.3: WHEN HV chọn "Quay lại" trên S26 THE SYSTEM SHALL đưa HV về màn hình HV đã mở S26, hoặc về S01 khi S26 được mở trực tiếp mà không qua màn hình nào khác của ứng dụng.
- AC-1.4: THE SYSTEM SHALL không hiển thị mục "Giải trí" trên thanh bên của GV, trên bất kỳ màn hình GV nào hay trên A01 – A05.

### REQ-2: Access and privacy — Quyền truy cập và riêng tư

<!-- Story: US-4 · Priority: P1 · Screens: S26, S27, A01, A05, T01, T23–T28 -->

- AC-2.1: THE SYSTEM SHALL cho mọi tài khoản HV đã kích hoạt và không bị khóa dùng S26 và S27 với cùng chức năng, không đòi hỏi thuộc lớp nào và không phụ thuộc lớp, giáo trình hay trạng thái lớp.
- AC-2.2: IF người chưa đăng nhập mở S26 hoặc S27 (kể cả qua đường dẫn trực tiếp) THEN THE SYSTEM SHALL chuyển đến A01 và, sau khi đăng nhập thành công bằng tài khoản HV, mở lại đúng màn hình đã yêu cầu.
- AC-2.3: IF tài khoản GV mở S26 hoặc S27 (kể cả qua đường dẫn trực tiếp) THEN THE SYSTEM SHALL hiển thị A05 "Không tìm thấy nội dung bạn yêu cầu." và không hiển thị số dư, công trình hay sảnh chờ nào.
- AC-2.4: IF HV mở sảnh chờ S27 của một trò chơi không có trong bảng "Công trình trên bản đồ" (§7), của một công trình "Sắp ra mắt" hay của Cửa hàng THEN THE SYSTEM SHALL hiển thị A05 "Không tìm thấy nội dung bạn yêu cầu."
- AC-2.5: THE SYSTEM SHALL chỉ hiển thị trên S26 và S27 số dư, "Lịch sử xu" và nhãn "Đang chơi dở" của chính HV đang đăng nhập, chỉ hiển thị trên S27 nhân vật của chính HV, chỉ hiển thị trên S26 nhân vật của HV khác theo module 020, và không hiển thị việc dùng S26 / S27 của HV trên bất kỳ màn hình GV nào, trên S09, S12, trong Điểm xếp hạng (008) hay dashboard (009).

### REQ-3: Replacing S22 as the entrance — Bản đồ thay trang "Trò chơi" S22

<!-- Story: US-1, US-6 · Priority: P1 · Screens: S13 (012), S22 (017), S26, S27 · Sửa 2026-12-04 (V26-96): AC-3.3 bỏ "Chế độ đơn giản" -->

- AC-3.1: WHEN HV chọn thẻ "Trò chơi" trên S13 "Tự học" THE SYSTEM SHALL mở S26 "Giải trí" theo AC-1.2.
- AC-3.2: WHEN bất kỳ lối nào khác mở S22 "Trò chơi" — "Về Trò chơi" trên bảng "Kết thúc lượt" (017), "Thoát" hoặc "Về Trò chơi" trên S25 (018), "Quay lại" của S24 khi S24 được mở trực tiếp (017), đường dẫn trực tiếp hay đã lưu tới S22 — THE SYSTEM SHALL mở S26 thay cho S22.
- AC-3.3: THE SYSTEM SHALL không còn hiển thị trang S22 cho HV và cung cấp mọi chức năng của S22 ở chỗ mới: số dư và "Lịch sử xu" trên S26 (REQ-6), Cửa hàng là công trình trên S26 (AC-7.4), "Cấp HSK", "Hôm nay: {x}/{giới hạn} xu", "Kỷ lục", "Cách chơi" và nút bắt đầu lượt ("Vào chơi" thay "Chơi") trên sảnh chờ của trò chạy (REQ-9) — trừ "Chế độ đơn giản", không còn ở đâu cả (V26-96) —, lối vào và nhãn "Đang chơi dở" của AI là triệu phú trên S26 (AC-4.4) và sảnh chờ của nó (REQ-10).

### REQ-4: City map — Bản đồ thành phố (S26)

<!-- Story: US-1, US-6 · Priority: P1 · Screens: S26 · Sửa 2026-11-05 (V26-45): AC-4.1 – AC-4.3 từ làng sang phố · Sửa 2026-11-05 (V26-47): AC-4.1 công viên trung tâm, nhà nhiều kiểu, Khu trò chơi; AC-4.2 công trình trong Khu trò chơi, Cửa hàng ngoài lô; thêm AC-4.6 tên lơ lửng không chồng nhau · Sửa 2026-11-05 (V26-48): AC-4.1 bãi cỏ quanh thị trấn và bìa rừng bao quanh bản đồ; AC-4.3 góc nhìn ban đầu = nhân vật ở giữa, mức phóng to 50 %, không phải mức nhỏ nhất · Sửa 2026-12-03 (V26-95): AC-4.1 công trình điểm nhấn, tiện ích công cộng, ba vùng ngoại ô, đồ vật trên phố (V26-69 – V26-71, V26-70, V26-76 – V26-83, V26-88); AC-4.2 vị trí #7 – #19 và hướng mặt tiền (V26-81, V26-87); thêm AC-4.7 màn hình đang tải (V26-93), AC-4.8 công trình cảnh quan (V26-69, V26-70), AC-4.9 biển hiệu Khu trò chơi (V26-72, V26-75), AC-4.10 đồ vật trên phố (V26-76 – V26-80, V26-82, V26-88) · Sửa 2026-12-04: AC-4.7 màn hình lỗi 3D thay bản 2D (V26-96), đóng ở khung hình đầu tiên (sửa lỗi QA TC-099); AC-4.9 bỏ "hiển thị nằm ngang" (V26-97 Q2); thêm AC-4.11 tên lơ lửng bị ẩn (sửa lỗi QA TC-058) · Sửa 2026-12-05 (V26-99): AC-4.7 giữ màn hình đang tải trong lúc thử tải lại phần 3D, không còn bản đồ "đứng yên" vì máy chậm; thêm AC-4.12 bản đồ được giữ suốt lần dạo Giải trí · Sửa 2026-12-09 (V26-107): AC-4.1 ngoại trừ đồi núi, sông và bản làng của REQ-19 -->

- AC-4.1: WHILE S26 đang mở trên thiết bị hiển thị được hình 3D THE SYSTEM SHALL hiển thị toàn cửa sổ một bản đồ 3D hình thị trấn theo phong cách đường phố, nhìn chéo từ trên xuống, gồm mọi thành phần tối thiểu của "Bản đồ thành phố" (§7) — lưới đường phố lát đá có vỉa hè và vạch qua đường; ở giữa thị trấn một công viên trung tâm rộng bằng 4 ô phố (2 × 2), không có con phố nào cắt qua, có quảng trường với đài phun nước ở chính giữa, lối đi lát đá, bãi cỏ, cây, bồn hoa, hồ có cầu gỗ và chòi nghỉ mát; lô Khu trò chơi có cổng vòm mang biển hiệu (§7); các công trình điểm nhấn, mỗi công trình trên khu đất riêng của nó (§7); các tiện ích công cộng thay một số ô nhà (§7); nhà trang trí thuộc ít nhất 8 kiểu khác nhau trải khắp thị trấn; đèn đường, biển báo, đèn giao thông, ghế băng và hàng rào cây theo "Đồ vật trên phố" (§7); bãi cỏ có cây quanh thị trấn; ba vùng ngoại ô ở phía nam, phía tây và phía đông, mỗi vùng ở sau một dải rừng chỉ có một con đường xuyên qua (§7 "Ngoại ô"); và một dải bìa rừng bao quanh toàn bộ bản đồ ở cả bốn phía (§7) — cùng các công trình của bảng "Công trình trên bản đồ" (§7), và — ngoài con sông, hồ và thác của REQ-19 ở ngoại ô phía bắc và thung lũng phía bắc trang trại — không có sông, suối hay đảo cỏ nổi, rừng cây chỉ có ở dải bìa rừng, ở các dải rừng ngăn các vùng ngoại ô và rừng nối với chúng, và trên sườn núi của REQ-19 (sửa 2026-12-09 / 2026-12-10, V26-107: trước đó không có con sông nào; bố cục cuối: sông ở ngoại ô phía bắc, bốn dải rừng ngăn).
- AC-4.2: THE SYSTEM SHALL hiển thị mỗi công trình của bảng "Công trình trên bản đồ" (§7) đúng một lần, là một tòa nhà ở cùng một vị trí trên bản đồ cho mọi HV và mọi workspace — các công trình trò chơi và "Sắp ra mắt" (#1, #2, #4 – #6) đứng chung trong lô Khu trò chơi (§7) với cửa ra vào quay ra sân của lô hoặc ra phố, công trình "Cửa hàng" (#3) là một cửa hiệu bên ngoài lô đó với cửa ra vào quay ra phố, các công trình #7 – #19 ở đúng chỗ ghi ở cột "Vị trí" của bảng đó — với tên của công trình lơ lửng ngay phía trên nó, và mọi công trình điểm nhấn (§7) quay mặt tiền và sân trước về phía nam, về phía người xem, trừ "Nhà hàng" (#8) quay mặt tiền và sân trước về phía đông, về phía công viên trung tâm.
- AC-4.3: WHEN S26 mở THE SYSTEM SHALL hiển thị bản đồ ở góc nhìn ban đầu (§7) mà không cần kéo hay phóng to — nhân vật của HV (REQ-12) ở giữa cửa sổ trong giới hạn của AC-5.1, ở mức phóng to 50 % (§7), tức đúng giữa mức nhỏ nhất và mức lớn nhất của AC-5.2.
- AC-4.4: WHILE HV có một lượt AI là triệu phú đang diễn ra (018) THE SYSTEM SHALL hiển thị nhãn "Đang chơi dở" cạnh tên lơ lửng của công trình "AI là triệu phú" trên S26.
- AC-4.5: WHILE HV đang chọn (di chuột qua trên máy tính) hoặc đặt tiêu điểm vào một công trình THE SYSTEM SHALL làm nổi bật công trình đó bằng một viền hoặc vầng sáng nhìn thấy được.
- AC-4.6: IF ở góc nhìn hiện tại tên lơ lửng của một công trình sẽ chồng lên tên lơ lửng của một công trình khác THEN THE SYSTEM SHALL nâng tên của công trình đứng sau theo thứ tự của bảng "Công trình trên bản đồ" (§7) lên cao hơn cho tới khi không còn chồng, giữ tên đó thẳng phía trên công trình của nó và nối với công trình bằng một đường dọc mảnh, để không hai tên lơ lửng nào chồng lên nhau.
- AC-4.7: WHILE S26 đang mở trên thiết bị hiển thị được hình 3D và bản đồ 3D chưa vẽ xong lần đầu THE SYSTEM SHALL hiển thị một màn hình đang tải toàn cửa sổ che cả S26 — nền màu trời của thành phố, một vòng xoay chờ và dòng "Đang tải Giải trí…" được thông báo cho trình đọc màn hình — từ lần vẽ đầu tiên của S26 cho tới khi khung hình đầu tiên của bản đồ (có chuyển động, hoặc đứng yên theo AC-11.5) đã hiện trên màn hình — kể cả khi HV quay lại S26 trong một lần dạo Giải trí (AC-4.12) —, rồi đóng ngay mà không mờ dần kéo dài sau đó, không hiển thị hộp "Nhiệm vụ hôm nay" của module 023 trước khi màn hình này đóng, không hiển thị màn hình này khi thiết bị không hiển thị được hình 3D, giữ nó trong lúc phần 3D của bản đồ đang được thử tải lại (AC-11.11), và thay nó ngay bằng màn hình lỗi 3D (AC-11.7) khi phần 3D của bản đồ vẫn không tải được sau các lần thử lại đó hay bản đồ gặp lỗi khi dựng.
- AC-4.8: WHEN HV chọn công trình cảnh quan "Nhà sinh hoạt cộng đồng" (#18) hoặc "Trang trại bò sữa" (#19) — chạm / nhấp thân hay tên lơ lửng của nó, chọn mục của nó trong danh sách tương đương hoặc chọn dòng của nó trong menu "Chỉ đường" — THE SYSTEM SHALL cho nhân vật của HV đi tới điểm trước cửa của công trình đó theo AC-12.3, làm nổi bật công trình theo AC-4.5 trong lúc đi, dừng tại đó quay về phía cửa, và không mở màn hình, màn hình đang tải hay dòng thông báo nào.
- AC-4.9: THE SYSTEM SHALL vẽ biển hiệu "Khu trò chơi" là một bảng lớn có khung vàng, nền xanh navy và viền bóng đèn, đứng trên đỉnh cổng vòm, song song với cổng — không bao giờ xoay lệch theo hướng nhìn, nên trên màn hình chữ nghiêng theo hướng của cổng — và ngả về phía người xem sao cho chữ "Khu trò chơi" nét, không nhòe và đọc được ở góc nhìn ban đầu (AC-4.3) khi cổng ở trong cửa sổ.
- AC-4.10: THE SYSTEM SHALL đặt đồ vật trên phố theo "Đồ vật trên phố" (§7): đèn giao thông chỉ ở các ngã tư bốn nhánh của trung tâm thị trấn (mỗi ngã tư một đèn, ở góc không thuộc công viên trung tâm, có cột đèn đường ở góc đối diện), cột đèn đường thay đèn giao thông ở các ngã ba quanh công viên, cặp biển báo giao thông tiếng Việt ở các ngã ba còn lại của trung tâm; không có cây ven đường, không có hành lang có mái quanh công viên, không có cột đèn đường trên vỉa hè hay ở các góc của công viên trung tâm và không có cột đèn đường cạnh các chậu tre trước "Nhà hàng" — mọi đồ vật đó là vật cản (AC-12.4) và không chắn đường tới điểm trước cửa của công trình nào.
- AC-4.11: IF ở góc nhìn hiện tại vùng chạm của tên lơ lửng của một công trình (§7 "Tên lơ lửng") sẽ nằm một phần trong dải của thanh trên, đè lên một nút tròn của bản đồ (kể cả nút "Nhiệm vụ" của module 023), một nút tròn chat hay dòng "Đang online" của module 020, hoặc không nằm trọn trong phần bản đồ của cửa sổ (bị mép cửa sổ cắt) THEN THE SYSTEM SHALL ẩn tên đó — không nhìn thấy và không chạm được, một lần chạm vào chỗ đó tác động lên thứ nằm phía sau như khi tên không có ở đó — cho tới khi ở một góc nhìn sau nó lại nằm trọn trong phần bản đồ và không đè thanh trên hay nút nào, không để tên đang bị ẩn đẩy tên khác lên theo AC-4.6, và vẫn hiện tên đó khi mục của nó trong danh sách tương đương có tiêu điểm bàn phím (AC-11.2).
- AC-4.12: WHEN HV quay lại S26 từ một màn hình của lần dạo Giải trí (§7 "Lần dạo Giải trí" — S23, S24, S25, S27, S28, S31, S32) mà từ lúc rời S26 HV không mở màn hình nào ngoài lần dạo đó và trang không bị ẩn (chạy nền) quá 60 giây liên tục THE SYSTEM SHALL hiển thị lại chính bản đồ đã dựng ở lần mở trước mà không dựng lại — màn hình đang tải "Đang tải Giải trí…" (AC-4.7) đóng trong ≤ 0,5 giây trên hồ sơ điện thoại tầm trung (NFR-11) —, với nhân vật của HV đặt theo AC-12.2, góc nhìn ban đầu theo AC-4.3 và mọi chức năng như một lần mở S26, còn khi HV đã rời lần dạo đó hoặc trang đã bị ẩn quá 60 giây liên tục thì dựng lại bản đồ theo AC-4.7 ở lần mở S26 kế tiếp.

### REQ-5: Map navigation — Kéo, phóng to, thu nhỏ và chọn công trình

<!-- Story: US-5 · Priority: P2 (AC-5.4, AC-5.5: P1) · Screens: S26 · Sửa 2026-11-05 (V26-45): AC-5.4, AC-5.5 đi qua bước đi bộ · Sửa 2026-11-05 (V26-48): AC-5.1 kéo tới mọi nơi của bản đồ tới mép bìa rừng, AC-5.2 nhỏ nhất (0 %) = toàn bộ bản đồ, lớn nhất (100 %) = cạnh ngắn của cửa sổ trải 9 mét bản đồ -->

- AC-5.1: WHEN HV kéo bản đồ (một ngón tay hoặc giữ chuột) THE SYSTEM SHALL dịch bản đồ theo hướng kéo, ở mọi mức phóng to lớn hơn mức nhỏ nhất (AC-5.2) cho kéo tới khi bất kỳ điểm nào của bản đồ bên trong mép bìa rừng (§7) — kể cả bãi cỏ sát bìa rừng — tới giữa cửa sổ, dừng tại giới hạn để điểm mặt đất ở giữa cửa sổ không bao giờ vượt ra ngoài mép bìa rừng, và ở mức nhỏ nhất giữ toàn bộ bản đồ nằm trọn trong cửa sổ mà không dịch.
- AC-5.2: WHEN HV chụm / mở hai ngón tay, cuộn bánh xe chuột trên bản đồ, hoặc chọn nút "Phóng to" / "Thu nhỏ" THE SYSTEM SHALL phóng to hoặc thu nhỏ bản đồ trong khoảng từ mức nhỏ nhất (0 %: toàn bộ bản đồ bên trong mép bìa rừng cùng một dải bìa rừng ở mỗi phía nằm trọn trong cửa sổ) tới mức lớn nhất (100 %: cạnh ngắn hơn của cửa sổ trải 9 mét bản đồ) (§7), không vượt quá hai giới hạn này.
- AC-5.3: THE SYSTEM SHALL hiển thị trên S26 nút "Phóng to" và "Thu nhỏ", tắt "Phóng to" ở mức lớn nhất và tắt "Thu nhỏ" ở mức nhỏ nhất.
- AC-5.4: WHEN HV chạm hoặc nhấp một công trình mà không kéo quá 10 px THE SYSTEM SHALL cho nhân vật của HV đi tới trước cửa công trình đó theo AC-12.6 rồi thực hiện hành động của công trình đó theo bảng "Công trình trên bản đồ" (§7).
- AC-5.5: IF HV bắt đầu kéo hoặc chụm trên một công trình hay trên mặt đi được và di chuyển quá 10 px THEN THE SYSTEM SHALL chỉ dịch hoặc phóng to thu nhỏ bản đồ, không đổi đích của nhân vật và không thực hiện hành động của công trình nào.

### REQ-6: Coins on the map — Số dư xu và "Lịch sử xu" trên bản đồ

<!-- Story: US-6 · Priority: P1 (AC-6.3: P2) · Screens: S26, S23, S24, S25 · Sửa 2026-11-05 (V26-48): AC-6.2 góc nhìn khi đóng trong lúc nhân vật đang đi -->

- AC-6.1: WHILE S26 đang mở THE SYSTEM SHALL hiển thị ở góc trên bên phải số dư ví của HV dạng "{n} xu" với dấu chấm phân cách hàng nghìn (017) và nút "Lịch sử xu".
- AC-6.2: WHEN HV chọn "Lịch sử xu" trên S26 THE SYSTEM SHALL hiển thị "Lịch sử xu" với nội dung và quy tắc của 017 (tối đa 100 giao dịch gần nhất, mới nhất trước, hoặc "Chưa có giao dịch nào. Chơi một lượt để nhận xu đầu tiên.") đè lên bản đồ, và khi đóng thì trở lại S26 ở cùng mức phóng to và cùng góc nhìn, trừ khi trong lúc đó góc nhìn đã đi theo nhân vật đang đi (AC-13.1).
- AC-6.3: WHEN HV quay lại S26 từ S23, S24 hoặc S25 sau khi số dư thay đổi THE SYSTEM SHALL hiển thị số dư mới trên S26 ngay khi S26 hiển thị.
- AC-6.4: IF không tải được số dư THEN THE SYSTEM SHALL hiển thị ở góc đó "Không tải được số dư." kèm nút "Thử lại", không hiển thị số 0 thay thế, và vẫn cho kéo, phóng to thu nhỏ và chọn mọi công trình.

### REQ-7: Selecting an item and loading — Chọn công trình và màn hình đang tải

<!-- Story: US-2, US-3 · Priority: P1 (AC-7.5: P2) · Screens: S26, S27, S24 -->

- AC-7.1: WHEN HV chọn công trình "Chạy cùng chibi" hoặc "AI là triệu phú" THE SYSTEM SHALL trong 100 ms hiển thị màn hình đang tải toàn cửa sổ gồm dòng "Đang tải {tên trò chơi}…" và một chỉ báo tiến trình, trong ít nhất 600 ms và cho tới khi sảnh chờ S27 của trò chơi đó sẵn sàng, rồi mở S27 của trò chơi đó.
- AC-7.2: IF sảnh chờ của trò chơi không tải được (mất kết nối, lỗi hệ thống) hoặc chưa sẵn sàng sau 15 giây THEN THE SYSTEM SHALL thay màn hình đang tải bằng dòng "Không tải được {tên trò chơi}. Vui lòng thử lại." kèm nút "Thử lại" (tải lại theo AC-7.1) và "Quay lại bản đồ" (mở S26).
- AC-7.3: WHILE màn hình đang tải hiển thị THE SYSTEM SHALL bỏ qua mọi lần chọn công trình khác cho tới khi sảnh chờ mở hoặc HV chọn "Quay lại bản đồ".
- AC-7.4: WHEN HV chọn công trình "Cửa hàng" THE SYSTEM SHALL mở S24 "Cửa hàng" (017) toàn cửa sổ ngay, không qua màn hình đang tải hay sảnh chờ, và "Quay lại" của S24 đưa HV về S26.
- AC-7.5: WHEN HV chọn một công trình "Sắp ra mắt" THE SYSTEM SHALL không mở màn hình nào, giữ nguyên góc nhìn và hiển thị gần công trình đó (và thông báo cho trình đọc màn hình) dòng "Trò chơi này sắp ra mắt. Hãy quay lại sau." trong ít nhất 3 giây hoặc tới thao tác kế tiếp của HV.

### REQ-8: Game lobby — Sảnh chờ (S27)

<!-- Story: US-2 · Priority: P1 (AC-8.6: P2) · Screens: S27, S26, S10 (011) -->

- AC-8.1: WHEN sảnh chờ S27 của một trò chơi mở THE SYSTEM SHALL hiển thị toàn cửa sổ — không có thanh tab, thanh bên, thanh đầu trang của HV hay nút giỏ hàng — một vùng nhân vật và một bảng gồm tên trò chơi, mô tả ngắn của bảng "Công trình trên bản đồ" (§7), số dư "{n} xu", phần "Cài đặt" của trò chơi (REQ-9, REQ-10), nút "Vào chơi" và nút "Quay lại bản đồ".
- AC-8.2: WHILE S27 đang mở trên thiết bị hiển thị được hình 3D THE SYSTEM SHALL hiển thị trong vùng nhân vật nhân vật chibi 3D của HV (nhân vật đã lưu theo 011 với mọi trang bị đang mặc, hoặc nhân vật mặc định của 011) đang đứng và lặp một chuyển động chờ.
- AC-8.3: WHILE S27 hiển thị trong cửa sổ rộng từ 1024 px THE SYSTEM SHALL đặt vùng nhân vật bên trái và bảng bên phải cạnh nhau, cùng trải hết chiều rộng cửa sổ thay vì gói trong một cột hẹp ở giữa.
- AC-8.4: WHILE S27 hiển thị trong cửa sổ hẹp hơn 1024 px THE SYSTEM SHALL đặt vùng nhân vật phía trên và bảng phía dưới.
- AC-8.5: WHEN HV chọn "Quay lại bản đồ" hoặc dùng thao tác quay lại của trình duyệt / điện thoại trên S27 THE SYSTEM SHALL mở S26 và đặt tiêu điểm vào công trình của trò chơi đó.
- AC-8.6: THE SYSTEM SHALL hiển thị trong phần "Cài đặt" của mọi sảnh chờ công tắc "Âm thanh" mang lựa chọn âm thanh của chính trò chơi đó trên thiết bị (tắt khi HV chưa từng bật trên thiết bị), áp dụng ngay khi đổi và giữ lựa chọn cho các lần mở sảnh chờ và trò chơi sau trên thiết bị đó.
- AC-8.7: IF không tải được thông tin của sảnh chờ (số dư hoặc cài đặt cần tải) sau khi sảnh chờ đã mở THEN THE SYSTEM SHALL hiển thị "Không tải được thông tin trò chơi. Vui lòng thử lại." kèm nút "Thử lại", không hiển thị số 0 thay thế và tắt "Vào chơi" cho tới khi tải được.

### REQ-9: Runner lobby — Sảnh chờ trò chạy (017)

<!-- Story: US-2 · Priority: P1 · Screens: S27, S23 (017) · Sửa 2026-12-04 (V26-96): AC-9.1, AC-9.3 không còn "Chế độ chơi"; bỏ AC-9.2, AC-9.4 (thiết bị không có 3D → màn hình lỗi 3D, AC-11.8) -->

- AC-9.1: WHEN sảnh chờ của "Chạy cùng chibi" mở THE SYSTEM SHALL hiển thị thêm dòng "Hôm nay: {x}/{giới hạn} xu", dòng "Kỷ lục: {d} m" (hoặc "Kỷ lục: chưa có"), nút "Cách chơi" (mở bảng "Cách chơi" của 017) và trong "Cài đặt" ô chọn "Cấp HSK" theo đúng quy tắc liệt kê, chọn sẵn và "Chưa đủ từ" của 017, không có lựa chọn "Chế độ chơi", "3D" hay "Chế độ đơn giản".
- ~~AC-9.2~~ (bỏ 2026-12-04, V26-96): không còn "Chế độ chơi" để chọn sẵn — "Chế độ đơn giản" của trò chạy bị bỏ; lựa chọn đã lưu trên thiết bị từ trước bị bỏ qua.
- AC-9.3: WHEN HV chọn "Vào chơi" trong sảnh chờ của "Chạy cùng chibi" THE SYSTEM SHALL bắt đầu một lượt 3D ở cấp HSK đã chọn đúng như nút "Chơi" của 017, mở S23 theo 017 và áp dụng mọi quy tắc bắt đầu lượt của 017.
- ~~AC-9.4~~ (bỏ 2026-12-04, V26-96): thiết bị không hiển thị được hình 3D không còn được chuyển sang "Chế độ đơn giản" — S27 hiển thị màn hình lỗi 3D (AC-11.8).
- AC-9.5: IF mọi cấp HSK đều có ít hơn số mục từ vựng "Đã xuất bản" tối thiểu của trò chạy (017) THEN THE SYSTEM SHALL tắt "Vào chơi" và hiển thị trong sảnh chờ "Kho tự học chưa có đủ từ vựng để chơi. Hãy quay lại sau."
- AC-9.6: IF hệ thống từ chối bắt đầu lượt theo một quy tắc của 017 (ví dụ quá 120 lượt trong 60 phút) THEN THE SYSTEM SHALL giữ HV ở sảnh chờ với cài đặt đã chọn và hiển thị thông báo từ chối của 017.

### REQ-10: AI là triệu phú lobby — Sảnh chờ AI là triệu phú (018)

<!-- Story: US-2, US-6 · Priority: P1 · Screens: S27, S25 (018) -->

- AC-10.1: THE SYSTEM SHALL hiển thị trong "Cài đặt" của sảnh chờ "AI là triệu phú" chỉ công tắc "Âm thanh" (lựa chọn âm thanh của S25 theo 018) và không hiển thị ô chọn cấp HSK, số xu cược hay thể lệ, vì cấp HSK, thể lệ và đặt cược vẫn ở S25.
- AC-10.2: WHEN HV chọn "Vào chơi" trong sảnh chờ "AI là triệu phú" khi HV không có lượt đang diễn ra THE SYSTEM SHALL mở S25 với bảng "Thể lệ" ở bước 1 như 018 quy định cho lối vào trò chơi.
- AC-10.3: WHILE HV có một lượt AI là triệu phú đang diễn ra THE SYSTEM SHALL hiển thị trong sảnh chờ "AI là triệu phú" dòng "Bạn có một lượt đang chơi dở."
- AC-10.4: WHEN HV chọn "Vào chơi" trong sảnh chờ "AI là triệu phú" khi HV có một lượt đang diễn ra THE SYSTEM SHALL mở S25 ở đúng trạng thái hiện tại của lượt đó theo 018, không qua bảng "Thể lệ" hay "Đặt cược".

### REQ-11: Accessibility and 3D errors — Danh sách tương đương, màn hình lỗi 3D và giảm chuyển động

<!-- Story: US-7 · Priority: P2 (AC-11.7 – AC-11.9: P1) · Screens: S26, S27, S01 · Sửa 2026-11-05 (V26-45): AC-11.1, AC-11.3, AC-11.5 · Sửa 2026-11-05 (V26-47): AC-11.5 thêm cờ, vòng quay ngựa gỗ · Sửa 2026-11-05 (V26-48): AC-11.3 bản 2D không có "Chỉ đường" · Sửa 2026-12-03 (V26-95): AC-11.1, AC-11.3 công trình cảnh quan #18, #19 (V26-69, V26-70); AC-11.5 cối xay gió, vòng xoay của màn hình đang tải; AC-11.6 nhân vật vẫn đi bộ, khung vẽ biểu tượng không tính (V26-86) · Sửa 2026-12-04 (V26-96): AC-11.1 chỉ khi bản đồ 3D hiển thị; bỏ AC-11.3 (bản 2D của S26), AC-11.4 (hình 2D của nhân vật trên S27); thêm AC-11.7 – AC-11.9 màn hình lỗi 3D · Sửa 2026-12-05 (V26-99): AC-11.1, AC-11.6 chất lượng hình thích ứng thay bản đồ đứng yên trên máy chậm; AC-11.7, AC-11.8 màn hình lỗi 3D chỉ khi khôi phục thất bại; thêm AC-11.10 khôi phục ngữ cảnh 3D, AC-11.11 thử tải lại phần 3D, AC-11.12 ghi nhận lỗi 3D (P1) -->

- AC-11.1: WHILE bản đồ 3D của S26 đang hiển thị (có chuyển động hay đứng yên theo AC-11.5, ở bất kỳ bậc chất lượng hình nào của AC-11.6) THE SYSTEM SHALL cung cấp trên S26 một danh sách tương đương với bản đồ, cùng các công trình và thứ tự của bảng "Công trình trên bản đồ" (§7), trong đó mỗi công trình là một mục chọn được bằng bàn phím (Tab, phím mũi tên, Enter, Space) có tên đọc được gồm tên công trình, nhãn tiến độ của module sở hữu nếu có (ví dụ "Hôm nay {k}/{n}" của một tòa nhà chủ đề — 022), mô tả ngắn và nhãn "Sắp ra mắt" hoặc "Đang chơi dở" (nếu có), và chọn một mục thực hiện ngay hành động của công trình đó mà không cần nhân vật của HV đi tới công trình — trừ hai công trình cảnh quan "Nhà sinh hoạt cộng đồng" (#18) và "Trang trại bò sữa" (#19), không có hành động: chọn mục của chúng cho nhân vật đi tới cửa theo AC-4.8.
- AC-11.2: WHILE một mục của danh sách tương đương có tiêu điểm bàn phím THE SYSTEM SHALL làm nổi bật công trình tương ứng theo AC-4.5 và dịch bản đồ (nếu cần) để công trình đó nằm trọn trong cửa sổ.
- ~~AC-11.3~~ (bỏ 2026-12-04, V26-96): S26 không còn bản 2D (lưới thẻ công trình) — thay bằng màn hình lỗi 3D (AC-11.7).
- ~~AC-11.4~~ (bỏ 2026-12-04, V26-96): S27 không còn hình 2D tĩnh của nhân vật — thay bằng màn hình lỗi 3D (AC-11.8).
- AC-11.5: WHILE thiết bị yêu cầu giảm chuyển động THE SYSTEM SHALL hiển thị bản đồ và sảnh chờ không có chuyển động liên tục (nước, cây, cờ, vòng quay ngựa gỗ, cánh cối xay gió và mọi bộ phận quay hay đung đưa của công trình, công trình đứng yên, nhân vật đứng yên không có chuyển động chờ, vòng xoay của màn hình đang tải đứng yên), đặt nhân vật của HV ngay tại điểm đích không có hoạt ảnh bước đi, chuyển góc nhìn không có hiệu ứng trượt, chuyển giữa S26, màn hình đang tải và S27 không có hoạt ảnh, và vẫn cho kéo, phóng to thu nhỏ, chạm đích và chọn công trình.
- AC-11.6: IF bản đồ 3D của S26 hoặc nhân vật 3D của sảnh chờ chạy chậm kéo dài — thời gian khung hình trung bình (đã làm mượt) dài hơn 25 ms, tức dưới khoảng 40 khung hình/giây, liên tục trong 3 giây, không tính các khung hình dùng để vẽ biểu tượng 3D của menu "Chỉ đường" sau khi bản đồ hiển thị (AC-14.8) — THEN THE SYSTEM SHALL hạ chất lượng hình từng bậc một theo §7 "Chất lượng hình" — độ phân giải vẽ từ tỷ lệ điểm ảnh của thiết bị (tối đa 2) xuống 1,5 rồi 1,25 lần kích thước cửa sổ kèm bóng đổ chi tiết bằng một nửa, rồi 1 lần kích thước cửa sổ kèm chuyển động trang trí vẽ ở 20 thay vì 30 khung hình/giây —, nâng lại một bậc sau mỗi 10 giây chạy mượt liên tục (khung hình ngắn hơn 20 ms), và luôn giữ chuyển động trang trí (nước, cây, cờ, vòng quay ngựa gỗ, cánh cối xay gió và mọi bộ phận quay hay đung đưa của công trình), chuyển động chờ của nhân vật, việc đi bộ có hoạt ảnh bước đi ở tốc độ của AC-12.7 của nhân vật của HV và của HV khác (module 020) tới mọi đích, mọi chức năng, chữ và nút ở độ phân giải đầy đủ của thiết bị, không hiển thị thông báo nào và không bao giờ coi máy chậm là lỗi 3D (AC-11.7).
- AC-11.7: IF trên S26 thiết bị không hiển thị được hình 3D, phần 3D của bản đồ vẫn không tải được sau các lần thử lại và lần tải lại trang của AC-11.11, bản đồ 3D gặp lỗi khi đang dựng hay đang hiển thị, hoặc ngữ cảnh 3D đã mất của bản đồ không trở lại trong 3 giây (AC-11.10) THEN THE SYSTEM SHALL thay bản đồ — và màn hình đang tải "Đang tải Giải trí…" nếu nó đang hiện — bằng màn hình lỗi 3D (§7) cho tới khi HV rời S26: giữ thanh trên của S26 (nút "Quay lại", tiêu đề "Giải trí", số dư và "Lịch sử xu" như REQ-6), một khung xương ở chỗ của bản đồ, tiêu đề "Không tải được hình 3D", dòng "Thiết bị hoặc kết nối mạng của bạn chưa hiển thị được phần này. Hãy kiểm tra kết nối rồi mở lại sau." và nút "Về trang chủ" — không hiển thị bản 2D hay lưới thẻ công trình, danh sách tương đương, nhân vật, dấu đích, các nút tròn của bản đồ, menu "Chỉ đường", lớp thành phố và trò chuyện của module 020, nút "Nhiệm vụ" của module 023, nút "Thử lại" hay lần tự thử lại nào sau khi màn hình lỗi đã hiện.
- AC-11.8: IF trên S27 thiết bị không hiển thị được hình 3D, phần 3D của nhân vật sảnh chờ vẫn không tải được sau các lần thử lại và lần tải lại trang của AC-11.11, nhân vật 3D gặp lỗi khi đang dựng hoặc đang hiển thị, hoặc ngữ cảnh 3D đã mất của nó không trở lại trong 3 giây (AC-11.10) THEN THE SYSTEM SHALL thay toàn bộ S27 bằng màn hình lỗi 3D (§7) cho tới khi HV rời S27 — một khung xương, tiêu đề "Không tải được hình 3D", dòng "Thiết bị hoặc kết nối mạng của bạn chưa hiển thị được phần này. Hãy kiểm tra kết nối rồi mở lại sau." và nút "Về trang chủ" — không hiển thị hình 2D của nhân vật, bảng của sảnh chờ, "Vào chơi", nút "Thử lại" hay lần tự thử lại nào sau khi màn hình lỗi đã hiện.
- AC-11.9: WHEN màn hình lỗi 3D của AC-11.7 hoặc AC-11.8 hiển thị THE SYSTEM SHALL đặt tiêu điểm bàn phím vào tiêu đề "Không tải được hình 3D", thông báo dòng lỗi cho trình đọc màn hình, và khi HV chọn "Về trang chủ" thì mở S01 (trang chủ của HV).
- AC-11.10: IF ngữ cảnh 3D của bản đồ S26 hoặc của nhân vật 3D trên S27 bị mất trong lúc đang hiển thị (ví dụ điện thoại chuyển sang ứng dụng khác hay thiếu bộ nhớ đồ họa) THEN THE SYSTEM SHALL chờ ngữ cảnh trở lại tối đa 3 giây mà không hiển thị màn hình lỗi 3D — trên S26 hiển thị dòng "Đang tải lại hình…" (thông báo cho trình đọc màn hình) từ giây thứ 1 cho tới khi ngữ cảnh trở lại —, khi ngữ cảnh trở lại trong 3 giây đó thì bỏ dòng "Đang tải lại hình…" và vẽ lại cảnh với nguyên trạng thái của nó — trên S26 vị trí, đích, dấu đích và hành động công trình đang chờ của nhân vật, việc góc nhìn đi theo, góc nhìn, mức phóng to, menu "Chỉ đường" hay "Lịch sử xu" đang mở, số dư, nhân vật của HV khác và trò chuyện của module 020; trên S27 bảng sảnh chờ, cài đặt đang chọn và nhân vật —, không mở lại màn hình đang tải và không dựng lại bản đồ, còn khi ngữ cảnh không trở lại trong 3 giây thì hiển thị màn hình lỗi 3D theo AC-11.7 hoặc AC-11.8.
- AC-11.11: IF phần 3D của bản đồ S26 hoặc của nhân vật sảnh chờ S27 không tải được (mạng yếu, mất kết nối thoáng qua, hoặc tệp cũ đã bị một bản phát hành mới thay) THEN THE SYSTEM SHALL thử tải lại sau 0,5 giây rồi sau 1,5 giây nữa trong khi vẫn giữ màn hình đang tải "Đang tải Giải trí…" (S26) hoặc sảnh chờ (S27); nếu vẫn không tải được và trang chưa tự tải lại vì lý do này trong phiên của thẻ trình duyệt đó thì tự tải lại trang đúng một lần, mở lại đúng màn hình đó; và chỉ khi lần tải sau đó vẫn không được mới hiển thị màn hình lỗi 3D theo AC-11.7 hoặc AC-11.8, không bao giờ tự tải lại trang lần thứ hai trong cùng phiên của thẻ.
- AC-11.12: WHEN màn hình lỗi 3D của AC-11.7 hoặc AC-11.8 hiển thị THE SYSTEM SHALL ghi nhận đúng một lần cho mỗi lần hiển thị mã màn hình (S26 hoặc S27), lý do (thiết bị không có 3D, phần 3D không tải được, mất ngữ cảnh 3D hay lỗi khi dựng) và loại thiết bị (tên và phiên bản chính của trình duyệt, hệ điều hành, tỷ lệ điểm ảnh, cỡ cửa sổ, có màn hình cảm ứng hay không), không kèm họ tên, email, toàn bộ chuỗi nhận dạng trình duyệt hay chữ do HV nhập, và không hiển thị gì thêm cho HV, kể cả khi việc ghi nhận không thành.

### REQ-12: Walking chibi — Nhân vật của HV đi bộ trên phố (S26)

<!-- Story: US-8 · Priority: P1 (AC-12.9, AC-12.10: P2) · Screens: S26, S27, S24, S10 (011) · Thêm 2026-11-05 (V26-45) · Sửa 2026-11-05 (V26-47): AC-12.2 quảng trường của công viên trung tâm, quay lưng về cửa; AC-12.4 chòi, vòng quay, cầu gỗ · Sửa 2026-11-05 (V26-48): AC-12.4, AC-12.5 mọi chỗ trên mặt đất tới mép bìa rừng, kể cả bãi cỏ; AC-12.9 chỉ khi có hành động công trình đang chờ · Sửa 2026-12-03 (V26-95): AC-12.4 sân trước công trình điểm nhấn, tiện ích công cộng, con đường xuyên rừng và ngoại ô; AC-12.7 3 – 8 giây chỉ cho #1 – #7, giới hạn riêng cho #8 – #19 (§7) · Sửa 2026-12-04: AC-12.10 3 giây tính từ lúc màn hình đang tải đóng (sửa lỗi QA TC-072) -->


- AC-12.1: WHILE S26 đang mở trên thiết bị hiển thị được hình 3D THE SYSTEM SHALL hiển thị trên bản đồ nhân vật chibi 3D của HV (nhân vật đã lưu theo 011 với mọi trang bị đang mặc, hoặc nhân vật mặc định của 011) đứng trên mặt đi được (§7), lặp chuyển động chờ khi không đi, kèm một vòng đánh dấu dưới chân để phân biệt với mọi nhân vật khác.
- AC-12.2: WHEN S26 mở THE SYSTEM SHALL đặt nhân vật của HV ở điểm xuất phát giữa quảng trường của công viên trung tâm (§7), trừ khi S26 mở do HV quay lại từ sảnh chờ S27 hoặc từ S24 đã mở bằng công trình "Cửa hàng", khi đó đặt nhân vật đứng tại điểm trước cửa của công trình đó, quay lưng về phía cửa.
- AC-12.3: WHEN HV chạm hoặc nhấp một điểm của mặt đi được (§7) mà không kéo quá 10 px THE SYSTEM SHALL hiển thị một dấu đích tại điểm đó và cho nhân vật của HV đi bộ tới đó theo AC-12.4 với hoạt ảnh bước đi, quay mặt theo hướng đi, ở tốc độ của AC-12.7, rồi dừng đứng tại điểm đích và bỏ dấu đích.
- AC-12.4: THE SYSTEM SHALL cho nhân vật của HV đi tới được mọi điểm của mặt đi được (§7) — mọi chỗ trên mặt đất tới mép bìa rừng: lòng đường, vỉa hè, vạch qua đường, lối đi, bãi cỏ trong công viên, sân sau của các dãy nhà, sân trước của các công trình điểm nhấn, phần đi được của các tiện ích công cộng, bãi cỏ quanh thị trấn, bốn con đường xuyên rừng, các cầu qua sông và phần đi được của bốn vùng ngoại ô cùng thung lũng phía bắc trang trại (REQ-19) — và chỉ đi trên mặt đi được, theo lộ trình không xuyên qua hay đi lên tòa nhà, chòi nghỉ mát, vòng quay ngựa gỗ, đài phun nước, mặt nước (chỉ qua hồ bằng cầu gỗ, qua sông bằng các cầu của AC-19.3), núi, ruộng lúa ngập nước, cây, bồn hoa, hàng rào cây, hàng rào hay lan can, cột đèn, đèn giao thông, biển báo, ghế băng, bồn cây, xe cộ và đồ vật của các tiện ích công cộng và ngoại ô, dải rừng hay bìa rừng, và không dài quá 1,2 lần lộ trình ngắn nhất trên mặt đi được giữa hai điểm (sửa 2026-12-10, V26-107: thêm đường làng, cầu qua sông, ngoại ô phía bắc, thung lũng và núi).
- AC-12.5: IF HV chạm hoặc nhấp (không kéo quá 10 px) một điểm không thuộc mặt đi được và không thuộc công trình nào của §7 — nhà trang trí, đài phun nước, nước, cây, bồn hoa, hàng rào, đồ vật trên phố, bìa rừng hay phần đất bị vật cản bao kín — THEN THE SYSTEM SHALL đặt dấu đích tại điểm của mặt đi được gần điểm đã chạm nhất và cho nhân vật đi tới đó theo AC-12.3.
- AC-12.6: WHEN HV chạm hoặc nhấp một công trình của §7 mà không kéo quá 10 px THE SYSTEM SHALL đặt dấu đích tại điểm trước cửa của công trình (§7), làm nổi bật công trình theo AC-4.5 trong lúc nhân vật đi tới đó theo AC-12.3, quay nhân vật về phía cửa và thực hiện hành động của công trình theo §7 (REQ-7) ngay khi nhân vật tới nơi, hoặc thực hiện ngay khi nhân vật đã đứng tại điểm trước cửa của công trình đó.
- AC-12.7: THE SYSTEM SHALL cho nhân vật đi với tốc độ không đổi sao cho quãng đường từ điểm xuất phát giữa quảng trường tới điểm trước cửa của công trình xa nhất trong số #1 – #7 của §7 mất từ 3 đến 8 giây, và tới điểm trước cửa của mỗi công trình #8 – #19 trong giới hạn thời gian ghi cho nó ở cột "Vị trí" của bảng "Công trình trên bản đồ" (§7).
- AC-12.8: WHEN HV chạm hoặc nhấp một điểm hay một công trình khác trong khi nhân vật đang đi THE SYSTEM SHALL bỏ đích cũ và hành động công trình đang chờ (nếu có), chuyển dấu đích sang đích mới và cho nhân vật đi tiếp từ vị trí hiện tại tới đích mới mà không quay về đích cũ.
- AC-12.9: IF HV mở "Lịch sử xu", chọn một mục của danh sách tương đương hoặc rời S26 trong khi nhân vật đang đi tới một công trình để thực hiện hành động của nó (AC-12.6) THEN THE SYSTEM SHALL dừng nhân vật tại chỗ, bỏ dấu đích và không thực hiện hành động công trình đang chờ đó về sau.
- AC-12.10: IF không tải được nhân vật đã lưu của HV THEN THE SYSTEM SHALL vẫn hiển thị S26 với nhân vật mặc định của 011 làm nhân vật đi bộ của HV, hiển thị dòng "Không tải được nhân vật của bạn. Đang dùng nhân vật mặc định." trong ít nhất 3 giây tính từ lúc màn hình đang tải "Đang tải Giải trí…" đóng (AC-4.7) và vẫn cho dùng mọi chức năng của S26.

### REQ-13: Camera follows the chibi — Góc nhìn đi theo nhân vật (S26)

<!-- Story: US-5, US-8, US-9 · Priority: P1 (từ V26-48; trước đó P2) · Screens: S26 · Thêm 2026-11-05 (V26-45) · Sửa 2026-11-05 (V26-48): AC-13.1 đi theo ngay từ góc nhìn ban đầu, ở mọi mức phóng to; AC-13.2 chọn điểm đến "Chỉ đường" là một đích mới · Sửa 2026-11-06 (V26-49): AC-13.2 "menu" thay "bảng" -->

- AC-13.1: WHILE nhân vật của HV đang đi THE SYSTEM SHALL dịch góc nhìn liên tục theo nhân vật ở mọi mức phóng to — kể cả ở góc nhìn ban đầu ngay khi S26 vừa mở —, giữ mức phóng to hiện tại, để điểm đứng của nhân vật luôn cách mỗi mép cửa sổ ít nhất 20% chiều rộng hoặc chiều cao cửa sổ, trừ khi HV đã kéo bản đồ sau lần chọn đích gần nhất (AC-13.2) hoặc giới hạn của AC-5.1 không cho dịch thêm.
- AC-13.2: WHEN HV kéo bản đồ quá 10 px THE SYSTEM SHALL thôi đi theo nhân vật — nhân vật vẫn đi tiếp tới đích — cho tới khi HV chọn "Về nhân vật" hoặc chọn một đích mới (chạm một điểm hay một công trình, hoặc chọn một điểm đến trong menu "Chỉ đường").
- AC-13.3: WHEN HV chọn nút "Về nhân vật" THE SYSTEM SHALL dịch góc nhìn, giữ mức phóng to hiện tại, để nhân vật của HV ở giữa cửa sổ trong giới hạn của AC-5.1 và tiếp tục đi theo nhân vật theo AC-13.1.
- AC-13.4: THE SYSTEM SHALL hiển thị trên bản 3D của S26 nút "Về nhân vật" cạnh nút "Phóng to" và "Thu nhỏ".

### REQ-14: Directions button and menu — Nút và menu "Chỉ đường" (S26)

<!-- Story: US-9 · Priority: P1 (AC-14.8: P2) · Screens: S26 · Thêm 2026-11-05 (V26-48) · Sửa 2026-11-06 (V26-49): AC-14.1 nút tròn biểu tượng bản đồ; AC-14.2 – AC-14.5 menu dọc kiểu iPhone thay bảng (không tiêu đề, "Đóng", mô tả; biểu tượng 3D + tên ngắn; cùng một menu ở mọi chiều rộng; bàn phím kiểu menu); AC-14.6 chỉ đổi "bảng" thành "menu"; thêm AC-14.7 biểu tượng 3D, AC-14.8 hình giữ chỗ · Sửa 2026-11-06 (V26-50): AC-14.2 5 dòng, không ổ khóa / nhãn; AC-14.3 không thanh cuộn; AC-14.4 tên đọc được = tên ngắn; AC-14.7 khung hình bám sát địa điểm; thêm AC-14.9 cuộn không thanh cuộn khi cửa sổ quá thấp · Sửa 2026-12-03 (V26-95): AC-14.2 8 dòng chính, dòng nhóm, tên bên trái / biểu tượng bên phải (V26-90, V26-92, V26-94); AC-14.3 chiều cao không đổi, không che nút "Nhiệm vụ" của 023; AC-14.4, AC-14.5, AC-14.7, AC-14.9 menu con (V26-91); thêm AC-14.10 menu con bên cạnh, AC-14.11 menu con phủ lên menu trên điện thoại, AC-14.12 bàn phím của menu con (V26-91) · Sửa 2026-12-04 (V26-96): AC-14.1 màn hình lỗi 3D thay bản 2D · Sửa 2026-12-05 (V26-99): AC-14.8 biểu tượng chỉ được vẽ sau khi bản đồ đã hiện · Sửa 2026-12-08 (V26-100): AC-14.2 menu kiểu khung tối của 023, dòng nhóm xếp như dòng điểm đến (biểu tượng sát mép phải, tên trước nó, mũi tên ‹ sát mép trái — thu hồi V26-94); AC-14.10 menu con cùng kiểu khung tối, dòng nhóm đang mở có mũi tên xanh lá -->

- AC-14.1: THE SYSTEM SHALL hiển thị trên bản 3D của S26 nút "Chỉ đường" — một nút tròn đường kính 48 px có biểu tượng bản đồ, tên đọc được "Chỉ đường" và chú thích "Chỉ đường" khi di chuột qua hoặc khi nút có tiêu điểm bàn phím — trong cùng một cột với các nút tròn "Phóng to", "Thu nhỏ" và "Về nhân vật" ở góc dưới bên phải của bản đồ, và không hiển thị nút này trên màn hình lỗi 3D của S26 (AC-11.7).
- AC-14.2: WHEN HV chọn "Chỉ đường" THE SYSTEM SHALL mở menu "Chỉ đường" — một danh sách dọc gắn liền với nút "Chỉ đường" như menu trên iPhone, bo tròn, theo kiểu khung tối của bảng "Nhiệm vụ hằng ngày" của module 023 (AC-16.5, V26-100), không có tiêu đề, nút "Đóng" hay mô tả — gồm đúng 8 dòng chính theo đúng thứ tự của bảng "Điểm đến chỉ đường" (§7): "Khu trò chơi", "Cửa hàng", "Công viên", "Số may mắn", "Giao tiếp", "Chùa", "Nhà sinh hoạt cộng đồng", "Trang trại bò sữa", trong đó "Công viên" và "Giao tiếp" là dòng nhóm (AC-14.10) còn mọi dòng khác là dòng điểm đến; mỗi dòng điểm đến (ở menu và ở menu con) chỉ có tên ngắn của §7 bên trái và biểu tượng 3D của địa điểm (AC-14.7) sát mép phải, mỗi dòng nhóm xếp giống dòng điểm đến — biểu tượng 3D sát mép phải, tên nhóm đứng trước nó — và có thêm một mũi tên chỉ sang trái (‹, về phía menu con mở bên cạnh menu) sát mép trái, trước tên (V26-100; thu hồi bố cục V26-94: biểu tượng bên trái, tên, mũi tên chỉ sang phải) — không có biểu tượng ổ khóa, nhãn "Đang chơi dở", nhãn tiến độ hay nhãn nào khác, kể cả khi HV có lượt AI là triệu phú đang diễn ra.
- AC-14.3: WHILE menu "Chỉ đường" đang mở THE SYSTEM SHALL hiển thị cùng một menu gắn liền với nút "Chỉ đường" ở mọi chiều rộng cửa sổ (không có bảng trượt lên từ cạnh dưới), nằm trọn trong cửa sổ, có chiều cao không đổi khi một menu con mở hay đóng (AC-14.10), không bao giờ có thanh cuộn nhìn thấy được ở menu hay menu con (kể cả khi phải cuộn — AC-14.9, NFR-10), không bị bảng hay nút nào khác của S26 — kể cả các bảng chat và nút tròn chat của module 020 — che, và không che nút tròn "Nhiệm vụ" của module 023.
- AC-14.4: WHILE menu "Chỉ đường" đang mở và không có menu con nào mở THE SYSTEM SHALL cho dùng menu bằng bàn phím và trình đọc màn hình như một menu — khi menu mở tiêu điểm đặt vào dòng đầu tiên; phím mũi tên xuống / lên chuyển tiêu điểm sang dòng sau / dòng trước, từ dòng cuối sang dòng đầu và ngược lại; Home / End chuyển tiêu điểm tới dòng đầu / dòng cuối; Enter hoặc Space chọn dòng điểm đến đang có tiêu điểm (trên dòng nhóm thì mở menu con của nó — AC-14.12); Escape đóng menu và đưa tiêu điểm về nút "Chỉ đường"; Tab hoặc Shift + Tab đóng menu và chuyển tiêu điểm tới phần tử kế tiếp hoặc phía trước nút "Chỉ đường" — trong đó trình đọc màn hình đọc được vai trò menu, vai trò mục menu và vị trí của dòng trong menu, tên đọc được của mỗi dòng đúng bằng tên ngắn của §7 (biểu tượng 3D không được đọc), và mỗi dòng nhóm được đọc là có menu con cùng trạng thái đang mở hay đang đóng của menu con đó.
- AC-14.5: WHEN menu "Chỉ đường" đóng mà HV không chọn điểm đến — bằng phím Escape khi không có menu con nào mở, phím Tab, chọn lại nút "Chỉ đường" hay chạm / nhấp ra ngoài cả menu lẫn menu con — THE SYSTEM SHALL đóng cả menu con (nếu có), giữ nguyên việc đi bộ đang diễn ra (đích, dấu đích, hành động công trình đang chờ và việc góc nhìn đi theo), đặt tiêu điểm bàn phím về nút "Chỉ đường" (trừ khi đóng bằng phím Tab — AC-14.4), và khi chỗ chạm / nhấp ra ngoài menu là bản đồ thì lần chạm đó không đặt đích và không chọn công trình hay nhân vật nào, còn khi đó là một nút của S26 (kể cả nút tròn chat của module 020) thì nút đó thực hiện như bình thường.
- AC-14.6: WHEN "Lịch sử xu" hoặc một hộp thoại khác mở trên S26 (ví dụ hộp lời mời của module 020) trong khi menu "Chỉ đường" đang mở THE SYSTEM SHALL đóng menu "Chỉ đường" — không bao giờ hiển thị menu "Chỉ đường" cùng lúc với "Lịch sử xu" — và giữ việc đi bộ đang diễn ra trừ trường hợp của AC-12.9.
- AC-14.7: THE SYSTEM SHALL hiển thị biểu tượng 3D của mỗi dòng trong menu "Chỉ đường" và trong menu con (dòng điểm đến hay dòng nhóm) là một hình vuông nhỏ vẽ từ chính bản đồ 3D của S26 — cùng hình dáng, màu sắc và hướng nhìn chéo từ trên xuống như trên bản đồ — cho thấy địa điểm ghi ở cột "Biểu tượng 3D" của bảng "Điểm đến chỉ đường" (§7) với khung hình bám sát địa điểm (phần hình của địa điểm trải ít nhất 80 % cạnh của hình vuông theo chiều ngang hoặc theo chiều dọc), không có nhân vật nào (của HV hay của HV khác — module 020), dấu đích, tên lơ lửng hay vầng sáng làm nổi bật, giống nhau cho mọi HV của mọi workspace.
- AC-14.8: WHILE biểu tượng 3D của một điểm đến chưa sẵn sàng THE SYSTEM SHALL hiển thị ở chỗ của biểu tượng đó trong menu một hình giữ chỗ trung tính cùng kích thước, không đổi vị trí hay chiều cao của dòng nào khi biểu tượng thay vào, và vẫn cho chọn dòng đó như mọi dòng khác — các biểu tượng chỉ được vẽ sau khi bản đồ đã hiện (màn hình đang tải đã đóng), vài cái mỗi lần, để việc vẽ chúng không làm chậm lúc bản đồ hiện và không làm bản đồ bị coi là chậm theo AC-11.6.
- AC-14.9: IF cửa sổ quá thấp để menu "Chỉ đường" hoặc menu con đang mở chứa đủ mọi dòng của nó mà vẫn nằm trọn trong cửa sổ (ví dụ điện thoại cầm ngang) THEN THE SYSTEM SHALL cho cuộn các dòng bên trong menu đó bằng cách vuốt / kéo, bánh xe chuột hay bàn di chuột và bàn phím — dòng nhận tiêu điểm theo AC-14.4 hay AC-14.12 luôn được cuộn vào trong menu — mà không hiển thị thanh cuộn, và một lần kéo quá 10 px bên trong menu chỉ cuộn menu, không kéo bản đồ và không chọn dòng nào.
- AC-14.10: WHEN HV chọn một dòng nhóm ("Công viên" hoặc "Giao tiếp") trong menu "Chỉ đường" THE SYSTEM SHALL không đặt đích hay cho nhân vật đi mà mở menu con của nhóm đó — cùng kiểu khung tối của menu (AC-16.5), cùng chiều rộng với menu, không tiêu đề — ngay bên cạnh menu, phía bên trái, ngang hàng với dòng nhóm (dịch lên khi cần để nằm trọn trong phần bản đồ), gồm đúng các dòng điểm đến của nhóm theo thứ tự của bảng "Điểm đến chỉ đường" (§7) — "Công viên": "Quảng trường", "Hồ và cầu gỗ", "Chòi nghỉ mát"; "Giao tiếp": "Nhà hàng", "Khách sạn", "Siêu thị & chợ", "Trà sữa & cà phê", "Đi lại & hỏi đường", "Bệnh viện & nhà thuốc", "Ngân hàng & bưu điện", "Ga tàu", "Sân bay" —, tô sáng dòng nhóm (nền tối hơn các dòng khác, mũi tên ‹ của nó màu xanh lá — V26-100) trong lúc menu con của nó mở, mỗi lần chỉ mở một menu con (mở nhóm kia thì menu con cũ đóng), đóng menu con khi HV chọn lại dòng nhóm đó, và khi HV chọn một dòng của menu con thì đóng cả menu con lẫn menu rồi đi tới điểm đến theo REQ-15.
- AC-14.11: IF phần bản đồ không đủ chỗ để đặt menu con bên cạnh menu (ví dụ điện thoại cầm dọc 360 – 430 px) THEN THE SYSTEM SHALL hiển thị menu con phủ lên menu, bắt đầu ngang mép trên của menu và ẩn menu tới khi menu con đóng, với dòng đầu tiên "Quay lại · {tên nhóm}" (biểu tượng quay lại bên trái — ví dụ "Quay lại · Công viên", "Quay lại · Giao tiếp") đứng trước các dòng điểm đến của nhóm, và khi HV chọn dòng "Quay lại · {tên nhóm}" thì đóng menu con, hiện lại menu và đặt tiêu điểm vào dòng nhóm đó.
- AC-14.12: WHILE menu con của một dòng nhóm đang mở THE SYSTEM SHALL cho dùng nó bằng bàn phím và trình đọc màn hình như một menu con — phím mũi tên phải, Enter hoặc Space trên dòng nhóm mở menu con và đặt tiêu điểm vào dòng điểm đến đầu tiên của nó (không phải dòng "Quay lại · {tên nhóm}"); trong menu con phím mũi tên xuống / lên chuyển tiêu điểm qua mọi dòng của nó và quay vòng, Home / End tới dòng đầu / dòng cuối, Enter hoặc Space chọn dòng đang có tiêu điểm; phím mũi tên trái hoặc Escape đóng riêng menu con và đưa tiêu điểm về dòng nhóm; Tab hoặc Shift + Tab đóng cả menu con lẫn menu như AC-14.4 — trong đó trình đọc màn hình đọc menu con là một menu mang tên của nhóm, với vai trò mục menu và vị trí của từng dòng.

### REQ-15: Walking to a chosen destination — Đi tới điểm đến đã chọn (S26)

<!-- Story: US-9 · Priority: P1 (AC-15.5: P2) · Screens: S26 · Thêm 2026-11-05 (V26-48) · Sửa 2026-11-06 (V26-49): chỉ đổi "bảng" thành "menu" · Sửa 2026-11-06 (V26-50): điểm đến là công trình chỉ còn "Cửa hàng"; "Khu trò chơi" (giữa cổng vòm) không làm nổi bật tòa nhà nào; AC-15.3 tới bất kỳ điểm đến nào cũng không mở gì · Sửa 2026-12-03 (V26-95): AC-15.1, AC-15.3 mọi điểm đến loại công trình (021, 022, 024, #18, #19) và menu con; AC-15.5 chỉ giảm chuyển động mới đặt nhân vật ngay tại đích (V26-86) · Sửa 2026-12-05 (V26-99): AC-15.5 máy chậm chỉ hạ chất lượng hình -->

- AC-15.1: WHEN HV chọn một dòng điểm đến trong menu "Chỉ đường" hay trong menu con của nó THE SYSTEM SHALL đóng menu và menu con, bỏ hành động công trình đang chờ (nếu có), đặt dấu đích tại điểm đích của điểm đến đó (§7 "Điểm đến chỉ đường") — với một điểm đến loại công trình ("Cửa hàng", "Số may mắn", 7 tòa nhà chủ đề, "Ga tàu", "Sân bay", "Chùa", "Nhà sinh hoạt cộng đồng", "Trang trại bò sữa") là điểm trước cửa của công trình đó và làm nổi bật công trình đó theo AC-4.5 trong lúc nhân vật đi tới, với "Khu trò chơi", "Quảng trường", "Hồ và cầu gỗ" và "Chòi nghỉ mát" không làm nổi bật công trình nào — và cho nhân vật của HV đi bộ từ vị trí hiện tại tới đó theo AC-12.3 và AC-12.4 như mọi lần đi của REQ-12.
- AC-15.2: WHEN HV chọn một điểm đến trong menu "Chỉ đường" THE SYSTEM SHALL đi theo nhân vật theo AC-13.1 ngay từ lúc chọn, kể cả khi HV đã kéo bản đồ trước đó, cho tới khi HV kéo bản đồ lần nữa (AC-13.2).
- AC-15.3: WHEN nhân vật của HV tới điểm đích của một điểm đến đã được chọn trong menu "Chỉ đường" THE SYSTEM SHALL dừng nhân vật tại đó, bỏ dấu đích và không thực hiện hành động của công trình nào — không màn hình đang tải, không mở S24, S27 hay màn hình của module khác (S28 của 021, S29 – S31 của 022, S32 của 024), không dòng "Trò chơi này sắp ra mắt. Hãy quay lại sau." — và khi điểm đến là loại công trình thì quay nhân vật về phía cửa, để lần chạm công trình đó kế tiếp thực hiện hành động của nó ngay theo AC-12.6.
- AC-15.4: IF nhân vật của HV đã đứng tại điểm đích của điểm đến được chọn trong menu "Chỉ đường" THEN THE SYSTEM SHALL đóng menu mà không đặt dấu đích, không cho nhân vật đi và không thực hiện hành động của công trình nào.
- AC-15.5: WHEN HV chọn một điểm đến trong menu "Chỉ đường" trong khi thiết bị yêu cầu giảm chuyển động (AC-11.5) THE SYSTEM SHALL đặt nhân vật ngay tại điểm đích của điểm đến đó không có hoạt ảnh bước đi, quay nhân vật về phía cửa khi điểm đến là loại công trình, dịch góc nhìn tới nhân vật không có hiệu ứng trượt và không thực hiện hành động của công trình nào — còn khi S26 đang hạ chất lượng hình theo AC-11.6 thì nhân vật vẫn đi bộ tới điểm đến theo AC-15.1.

### REQ-16: Glass map buttons and dark menu — Nút bản đồ kiểu giọt nước và menu "Chỉ đường" khung tối (S26)

<!-- Story: US-5, US-9 · Priority: P1 (AC-16.3: P2) · Screens: S26 · Sửa 2026-12-09 (V26-105, theo V26-104 của 020): AC-16.1 viền tối mảnh + vệt sáng phía trong mép trên · Thêm 2026-11-06 (V26-49) · Sửa 2026-11-06 (V26-50): AC-16.2 quy tắc ≥ 3:1 chỉ cho bốn nút tròn; thêm AC-16.5 viền ngoài xám nhạt của menu · Sửa 2026-12-05 (V26-99): AC-16.1 nền pha sẵn màu, không làm nhòe bản đồ phía sau · Sửa 2026-12-08 (V26-100): AC-16.1 kiểu giọt nước chỉ còn cho bốn nút tròn; AC-16.5 viết lại — menu và menu con theo kiểu khung tối của bảng "Nhiệm vụ hằng ngày" (023), thay viền ngoài xám nhạt của V26-50, không lề phải -->

- AC-16.1: WHILE bản 3D của S26 đang mở THE SYSTEM SHALL vẽ bốn nút tròn "Phóng to", "Thu nhỏ", "Về nhân vật", "Chỉ đường" theo kiểu giọt nước trong suốt của §7 — nền bán trong suốt pha sẵn màu, không làm nhòe phần bản đồ phía sau (V26-99), để bản đồ vẫn nhìn thấy rõ qua nó, độ đục tổng ≤ 70 % ở mọi điểm, viền tối mảnh và một vệt sáng mảnh phía trong mép trên — cùng kiểu với các nút tròn chat của module 020 (020 REQ-12, AC-12.5), còn menu "Chỉ đường" và menu con của nó theo kiểu khung tối của AC-16.5 (V26-100; trước đó menu cũng theo kiểu giọt nước; sửa 2026-12-09, V26-105 theo V26-104 của 020: viền tối mảnh như code — trước: viền sáng mảnh).
- AC-16.2: THE SYSTEM SHALL giữ tương phản của chữ trong menu "Chỉ đường" và chú thích "Chỉ đường" ≥ 4,5:1, và của biểu tượng trên bốn nút tròn của AC-16.1 và viền của bốn nút đó ≥ 3:1, so với màu thực tế ngay sau chúng trong trường hợp xấu nhất — khi phần bản đồ phía sau là toàn màu đen hoặc toàn màu trắng —, còn viền ngoài của menu "Chỉ đường" không bắt buộc đạt 3:1 mà theo AC-16.5.
- AC-16.3: WHILE thiết bị yêu cầu giảm độ trong suốt, yêu cầu tăng tương phản hoặc đang bật chế độ tương phản cao (màu do hệ điều hành quy định) THE SYSTEM SHALL vẽ bốn nút tròn của AC-16.1 và menu "Chỉ đường" với nền đục (độ đục ≥ 95 %), giữ nguyên bố cục, kích thước và mọi chức năng.
- AC-16.4: WHEN HV chạm hoặc nhấp vào phần trong suốt của một nút tròn của AC-16.1 hay của menu "Chỉ đường" (kể cả khoảng giữa hai dòng) THE SYSTEM SHALL coi đó là thao tác trên nút hay menu đó — không đặt đích cho nhân vật, không chọn công trình hay nhân vật nào phía sau, không kéo bản đồ và không đóng menu.
- AC-16.5: WHILE menu "Chỉ đường" hoặc một menu con của nó đang mở THE SYSTEM SHALL vẽ menu và menu con theo kiểu khung tối của bảng "Nhiệm vụ hằng ngày" của module 023 (§7 mục Kiểu khung tối của menu, V26-100) — một khung tối mờ bo góc 24 px, nền pha sẵn màu độ đục 65 – 75 % không làm nhòe phần bản đồ phía sau (độ đục 97 % khi thiết bị ở một chế độ của AC-16.3), viền ngoài là một đường sáng mảnh dày 1 px (không có đường viền xám nhạt hay đen nào bao quanh menu), chữ màu trắng đạt tương phản của AC-16.2, một đường phân cách mảnh màu sáng giữa hai dòng liền nhau, vòng tiêu điểm bàn phím màu xanh lá trên dòng có tiêu điểm, và không có lề phải — cạnh phải của biểu tượng 3D của mỗi dòng (ở menu và ở menu con) nằm sát mép trong của viền phải (0 px khoảng trống ngoài viền 1 px).

### REQ-17: Walking to the Store from "Nhân vật của tôi" — Đi tới Cửa hàng từ hộp "Nhân vật của tôi" (S26)

<!-- Story: US-10 · Priority: P2 · Screens: S10 (011), S26, S24 (017) · Thêm 2026-12-09 (V26-105) -->

- AC-17.1: WHEN HV chọn "Đến Cửa hàng" trong hộp "Nhân vật của tôi" của module 011 (011 AC-16.18) THE SYSTEM SHALL mở S26 "Giải trí" toàn cửa sổ như AC-1.2 — với màn hình đang tải của AC-4.7 cho tới khi bản đồ hiện, góc nhìn ban đầu của AC-4.3 và nhân vật của HV ở điểm xuất phát giữa quảng trường (AC-12.2) — và không mở S24.
- AC-17.2: WHEN bản đồ của S26 mở theo AC-17.1 đã hiện (màn hình đang tải đã đóng) và không có hộp nào đang mở trên S26 THE SYSTEM SHALL tự động làm đúng như khi HV chọn dòng "Cửa hàng" trong menu "Chỉ đường" (AC-15.1, AC-15.2) mà không mở menu đó — đặt dấu đích tại điểm trước cửa của công trình "Cửa hàng" (§7), làm nổi bật "Cửa hàng" theo AC-4.5 và cho nhân vật đi bộ từ điểm xuất phát tới đó theo AC-12.3, AC-12.4, góc nhìn đi theo nhân vật theo AC-13.1.
- AC-17.3: WHILE hộp "Quy tắc trò chuyện" của module 020 (020 AC-8.1) hoặc hộp "Nhiệm vụ hôm nay" của module 023 đang mở trên S26 đã mở theo AC-17.1 THE SYSTEM SHALL giữ nhân vật đứng tại điểm xuất phát, không đặt dấu đích và chỉ bắt đầu việc đi tới "Cửa hàng" của AC-17.2 ngay khi hộp cuối cùng trong các hộp đó đóng.
- AC-17.4: WHEN nhân vật của HV tới điểm trước cửa của "Cửa hàng" theo AC-17.2 THE SYSTEM SHALL dừng nhân vật, bỏ dấu đích, quay nhân vật về phía cửa và không mở S24 hay màn hình nào khác (như AC-15.3), để lần chạm công trình "Cửa hàng" kế tiếp mở S24 ngay theo AC-12.6 và AC-7.4.
- AC-17.5: WHILE thiết bị yêu cầu giảm chuyển động (AC-11.5) THE SYSTEM SHALL thay việc đi bộ của AC-17.2 bằng việc đặt nhân vật ngay tại điểm trước cửa của "Cửa hàng" không có hoạt ảnh bước đi, quay nhân vật về phía cửa, dịch góc nhìn tới nhân vật không có hiệu ứng trượt và không mở S24 (như AC-15.5).

### REQ-18: Interruptions, errors and return — Bị ngắt, lỗi 3D và quay lại khi đi tới Cửa hàng (S26)

<!-- Story: US-10 · Priority: P2 · Screens: S26, S10 (011), S01 · Thêm 2026-12-09 (V26-105) -->

- AC-18.1: IF HV chạm hoặc nhấp một điểm hay một công trình, hoặc chọn một điểm đến trong menu "Chỉ đường", trước khi nhân vật tới cửa "Cửa hàng" theo AC-17.2 THEN THE SYSTEM SHALL bỏ việc đi tới "Cửa hàng", cho nhân vật đi tới đích mới theo AC-12.8 hoặc REQ-15 và không tự đi tới "Cửa hàng" lại trong lần mở S26 đó.
- AC-18.2: IF S26 mở theo AC-17.1 mà bản đồ 3D không hiển thị được hay không phục hồi được (AC-11.7) THEN THE SYSTEM SHALL hiển thị màn hình lỗi 3D của AC-11.7 như mọi lần mở S26, không cho nhân vật đi tới đâu và không mở S24.
- AC-18.3: WHEN HV chọn "Quay lại" trên S26 đã mở theo AC-17.1 — trước, trong hay sau khi nhân vật đi tới "Cửa hàng", trên màn hình lỗi 3D, hay sau khi HV đã vào S24 bằng công trình "Cửa hàng" rồi quay lại S26 — THE SYSTEM SHALL đưa HV về S10 với hộp "Nhân vật của tôi" đang mở và nhân vật đã lưu của HV là nhân vật đang chọn (như 011 AC-16.19).
- AC-18.4: IF S26 được mở bằng bất kỳ lối nào khác "Đến Cửa hàng" của 011 (mục "Giải trí", thẻ "Trò chơi" của S13, đường dẫn trực tiếp, quay lại từ S24, S27 hay màn hình khác của lần dạo Giải trí) hoặc trang S26 được tải lại THEN THE SYSTEM SHALL không tự cho nhân vật đi tới "Cửa hàng" và đặt nhân vật theo AC-12.2.

### REQ-19: Mountains, river and village in the north outskirts — Núi, sông và bản làng ở ngoại ô phía bắc (S26)

<!-- Story: US-11 · Priority: P3 · Screens: S26 · Thêm 2026-12-09 (V26-107) — theo chủ dự án: «phía xa xa là có các đồi núi, và có con sông chạy dọc uốn lượn xuống theo cánh rừng và chảy xuống tận nông trại dưới này, và có các ngôi nhà nhỏ như bản làng giống ở nông trại dọc 2 bờ sông» · Viết lại 2026-12-10 (V26-107, bố cục cuối) theo chủ dự án: «Đồi núi làm chi tiết hơn … núi đồi sẽ ở đầu góc hướng chùa đi qua và sông sẽ chạy xuống vùng nông trại ở dưới» — vùng ngoại ô thứ tư phía bắc thay cho cảnh ở ngoại ô phía đông (§12) · Sửa 2026-12-10 lần 4 (V26-109): AC-19.2 biển hồ to hơn, không cân đối, nhiều bến thuyền; AC-19.4 nhà nhiều kiểu xếp như bản làng, ruộng lúa nước hai bờ · Sửa 2026-12-10 lần 5 (V26-110, ảnh mẫu): AC-19.3 cầu đá lan can trắng; AC-19.4 nền đá, sân đất, chòi ven sông, bụi cây, cây cau, ruộng liền bờ -->

- AC-19.1: THE SYSTEM SHALL hiển thị ở phía bắc của thị trấn, bên kia một dải rừng ngăn phía bắc (rừng rậm như các dải rừng ngăn khác, nối dải rừng ngăn phía tây với dải phía đông) mà chỉ đường làng — một đường đất nối tiếp con phố bắc – nam đi qua giữa thị trấn — xuyên qua, vùng "Ngoại ô phía bắc" (§7 "Ngoại ô"): bãi cỏ đi được trải hết chiều ngang bản đồ và sâu khoảng 29,5 mét bản đồ như ngoại ô phía nam; và ở góc tây bắc của vùng (phía chùa, ngoài phần đất đi được) một dãy núi chi tiết, chiếm khoảng 1/3 diện tích của dãy núi bản trước (sai số ±10 %, trong bản đồ cũng như ngoài bìa rừng), gồm ít nhất 24 đỉnh cao thấp khác nhau thành ba lớp — lớp gần thấp có sườn phủ rừng, lớp xa cao nhất có tuyết trên đỉnh —, vách đá nhiều mặt, khe rãnh và mỏm đá trên sườn, sườn thoải dần lên từ bãi cỏ và dải rừng quanh nó (không có vách dựng đứng sát chỗ đất bằng), lớp càng xa càng mờ như sương, vươn ra ngoài bìa rừng ngoài cùng ở góc đó, trong đó dãy núi không thuộc mặt đi được (AC-12.4), không chọn được, không có tên lơ lửng, không được làm nổi bật khi di chuột qua, và một lần chạm / nhấp vào núi làm như AC-12.5 (nhân vật đi tới điểm đi được gần nhất ở chân núi) (sửa 2026-12-10, V26-107: trước đó là đồi núi phông nền ở phía xa của ngoại ô phía đông; sửa lần 3 ngày 2026-12-10: dãy núi khoảng 15 đỉnh trước đó được thu nhỏ còn khoảng 1/3 diện tích và làm chi tiết hơn).
- AC-19.2: THE SYSTEM SHALL vẽ đúng một con sông rộng khoảng 2 – 4 mét bản đồ, nhìn thấy liền một dải trừ chỗ bị cầu, tán cây hay sườn núi che: bắt đầu từ một hồ nhỏ trên dãy núi của AC-19.1, đổ xuống một thác, ra khỏi chân núi, uốn lượn từ tây sang đông qua ngoại ô phía bắc (đổi hướng ít nhất 2 lần), ở phía đông bắc rẽ xuống phía nam vào thung lũng phía bắc trang trại bò sữa (§7 "Ngoại ô" — phần đất trước kia là rừng, nay là bãi cỏ đi được nối ngoại ô phía bắc với ngoại ô phía đông), ra khỏi mép đông của bản đồ, chảy xuống phía nam trong rừng sát phía đông trang trại (#19) ngang sân trại và ruộng lúa, rồi rẽ về phía tây đổ vào biển hồ của trang trại và kết thúc ở đó — một hồ lớn (từ V26-115 rộng ít nhất 28 × 40 mét bản đồ, diện tích ít nhất gấp đôi hồ của V26-109 — ít nhất 960 m²), hình không cân đối như hồ thật (bờ có vịnh và mũi đất, một bên phình rộng, một bên dẹt: ở ít nhất một hướng, khoảng cách từ tâm tới bờ chênh với hướng đối diện ít nhất 25 %), có bờ cát, lau sậy, đá, lá súng và ít nhất 3 bến thuyền nhỏ — mỗi bến một cầu gỗ dài 2 – 4 mét bản đồ từ bờ ra mặt nước có thuyền buộc, các bến cách nhau và cách chỗ sông đổ vào ít nhất 6 mét bản đồ, đầu bến trên bờ tới được từ điểm trước cửa #19 —, nước màu xanh ngọc theo độ sâu (giữa hồ sẫm nhất, nhạt dần ra bờ; đoạn sông cuối khoảng 9 mét bản đồ chuyển dần sang màu nước sát bờ hồ), không có vệt bọt trắng dọc bờ (V26-114), một bãi cát ở bờ tây nam, không có tảng đá nào trên bờ hay giữa nước (cỏ sát bờ đi được suốt dọc bờ đông nam), bờ đất nâu quanh hồ và bụi cây dọc bờ cỏ, ở phía nam ruộng lúa trên một bãi cỏ đi được mở ra trong rừng phía nam trang trại, có cỏ rộng ít nhất 3 mét bản đồ quanh hồ ở phía bắc, phía tây và phía nam, bờ hồ tới được từ điểm trước cửa #19 (§7 "Ngoại ô") —, không đè lên công trình, con đường hay ruộng nào của trang trại; trong đó mặt nước của sông, hồ trên núi và biển hồ không thuộc mặt đi được (AC-12.4), một lần chạm / nhấp vào nước làm như AC-12.5 (nhân vật đi tới điểm đi được gần nhất trên bờ), và không vùng nào khác của bản đồ — kể cả ngoại ô phía tây — có sông (sửa 2026-12-10, V26-107: trước đó sông chảy qua ngoại ô phía đông; sửa lần 3 ngày 2026-12-10: sông không chảy ra khỏi bản đồ nữa mà kết thúc ở biển hồ của trang trại; sửa lần 4 ngày 2026-12-10, V26-109: biển hồ to hơn khoảng 1/5, hình không cân đối, nhiều bến thuyền nhỏ thay một cầu gỗ; sửa lần 6 ngày 2026-12-10, V26-111 theo ảnh mẫu: trước đó nước một màu như hồ công viên, chưa có bọt, bãi cát hay bờ đá; sửa lần 7 ngày 2026-12-10, V26-112: bỏ bờ đá và các tảng đá giữa hồ; sửa lần 9 ngày 2026-12-10, V26-114: bỏ vệt bọt trắng dọc bờ; sửa lần 10 ngày 2026-12-10, V26-115: biển hồ to gấp đôi — trước đó ít nhất 24 × 20 mét bản đồ, diện tích ít nhất 1,15 lần π × 12,4 × 10,2 m²).
- AC-19.3: THE SYSTEM SHALL đặt 4 cây cầu đi được qua con sông của AC-19.2 — một cầu rộng bằng đường làng nơi sông cắt đường làng, và một cầu nhỏ nối hai bờ ở mỗi nơi: xóm phía tây, xóm phía đông và thung lũng phía bắc trang trại (§7 mục Núi, sông và bản làng); từ V26-110 mọi cầu là cầu đá: mặt lát đá, gờ đá hai bên, lan can con tiện trắng, trụ đá đầu cầu có mũ trắng —, để không con đường hay lối đi nào bị sông cắt đứt, nhân vật chỉ qua sông bằng các cây cầu đó (AC-12.4), mọi điểm đi được của ngoại ô phía bắc và thung lũng tới được từ điểm xuất phát, và điểm trước cửa của mọi công trình #1 – #19 vẫn tới được từ điểm xuất phát trong giới hạn thời gian của AC-12.7 (sửa 2026-12-10, V26-107; sửa lần 5 ngày 2026-12-10, V26-110: cầu đá lan can trắng thay cầu gỗ).
- AC-19.4: THE SYSTEM SHALL vẽ dọc hai bờ đoạn sông trong ngoại ô phía bắc và trong thung lũng phía bắc trang trại một bản làng không quy hoạch đều như thành phố: 12 – 20 ngôi nhà nhỏ thuộc ít nhất 4 kiểu nhà khác nhau (§7 "Núi, sông và bản làng" — từ V26-114 mọi nhà là nhà gỗ kiểu Tây Nguyên, đồng quê: nhà dài trên sàn, nhà sàn mái tranh hình lưỡi rìu, nhà gỗ ba gian có hiên, nhà gỗ mái tranh, kho lúa trên cột), mỗi kiểu ít nhất 2 nhà, ít nhất 10 cỡ nhà khác nhau (rộng 1,5 – 4,4 mét bản đồ), thành các xóm nhỏ, mỗi bờ ít nhất 5 nhà; mỗi nhà đứng trên một nền đá nâng cao rộng hơn nhà ít nhất 0,4 mét bản đồ mỗi bên và ít nhất 0,8 mét bản đồ trước cửa, có bậc lên, trước bậc là cỏ, không có sân đất (V26-114) và không cây, bụi hay cây cau nào trong vòng 1,2 mét bản đồ quanh điểm trước cửa; mỗi nhà quay cửa theo một hướng riêng — ít nhất 80 % số nhà xiên so với các trục của bản đồ, và không hai nhà nào cách nhau dưới 16 mét bản đồ nằm thẳng hàng (cùng hoành độ hay cùng tung độ trong 0,4 mét bản đồ) hay quay cùng một hướng (trong 0,1 radian); không có lối đất dọc bờ sông, lối nhỏ ra nhà hay sân đất ở đầu cầu (V26-112) — chỉ cỏ đi được giữa các nhà, ruộng và bờ sông, ngoài đường làng —; mép đất dọc bờ sông màu nâu đất thật (nâu ấm, sẫm hơn mặt đá lát và gạch lát của phố, viền sẫm hơn), không phải màu đá / gạch lát của phố; ít nhất 4 chòi gỗ sát mép nước (mỗi bờ ít nhất 2), cửa quay vào bờ, sàn gỗ phía sau vươn ra mặt nước (không qua giữa dòng) có thuyền buộc, cửa chòi tới được; ít nhất 60 bụi cây (ít nhất 20 mỗi bờ, ít nhất 30 trong vòng 2,2 mét bản đồ của mặt nước, ít nhất 1/3 có hoa) và ít nhất 12 cây cau, không đè lên nước; đá tảng dọc mép nước; ruộng lúa nước hai bên bờ — ít nhất 6 khu ruộng chữ nhật gọn dọc bờ sông, mỗi khu một nền đất trồng màu nâu như ruộng cạnh cối xay gió của trang trại, chia đều thành lưới ít nhất 2 × 2 thửa cùng cỡ (thẳng hàng, cùng hướng với khu), các khu cách nhau hơn 1 mét bản đồ; tổng ít nhất 24 thửa ruộng nhỏ, mỗi thửa chung bờ với ít nhất một thửa khác (cách nhau dưới 0,35 mét bản đồ) (mỗi thửa ngập nước trong bờ đất, lúa non, lúa xanh hay lúa chín vàng, có cò trắng, người cấy đội nón lá, bù nhìn), mỗi bờ ít nhất 8 thửa, ít nhất một nửa số thửa cách mặt nước dưới 8 mét bản đồ, có ruộng trong vòng 20 mét bản đồ quanh mỗi cầu của AC-19.3 trong ngoại ô phía bắc, không có ruộng ở chân núi (phía tây hoành độ −60) hay ở thung lũng phía bắc trang trại, không khu nào đè lên mặt nước —; cùng vườn rau rào gỗ, đống rơm, bụi tre, một bánh xe nước, một bến gỗ có thuyền và cây — nhà cùng nền đá, chòi cùng sàn gỗ, bụi cây, cây cau, khu ruộng (cả nền đất), hàng rào, vườn, đống rơm, tre, bánh xe nước, thuyền và cây là vật cản (AC-12.4), điểm trước bậc nền mỗi nhà đi được, tới được từ điểm xuất phát — và chỉ là cảnh: không có tên lơ lửng, không có mục trong danh sách tương đương (AC-11.1) hay dòng trong menu "Chỉ đường" (REQ-14) cho bản làng, ruộng, cầu, sông hay núi, không được làm nổi bật, và một lần chạm / nhấp vào chúng làm như chạm nhà trang trí (AC-12.5), không mở gì (sửa 2026-12-10, V26-107: trước đó 8 – 14 nhà ở ngoại ô phía đông; sửa lần 4 ngày 2026-12-10, V26-109: trước đó 12 – 20 nhà gỗ cùng một kiểu, xếp gần thẳng hàng theo trục, lối đất thẳng, chưa có ruộng lúa; sửa lần 5 ngày 2026-12-10, V26-110 theo ảnh mẫu: trước đó nhà đứng thẳng trên cỏ, không có sân, chòi ven sông, bụi cây hay cây cau, ruộng thành cụm rời; sửa lần 6 ngày 2026-12-10, V26-111: trước đó lối đất, sân và mép bờ màu đá lát của phố; sửa lần 7 ngày 2026-12-10, V26-112: bỏ lối đất dọc bờ, lối nhỏ và sân đầu cầu, ruộng thành khu chữ nhật trên nền đất nâu thay các khu bậc thang lệch cột; sửa lần 8 ngày 2026-12-10, V26-113: bỏ hai khu ruộng ở chân núi và khu ruộng ở thung lũng cạnh trang trại; sửa lần 9 ngày 2026-12-10, V26-114: bỏ sân đất trước nhà, nhà vẽ lại theo kiểu nhà gỗ Tây Nguyên, đồng quê, cây cối giữ nguyên).
- AC-19.5: THE SYSTEM SHALL giữ nguyên khi có ngoại ô phía bắc, núi, sông và bản làng: mọi công trình #1 – #19 (vị trí, cửa, điểm trước cửa, tên lơ lửng, hành động), mọi con đường và lối đi đã có, ngoại ô phía nam, ngoại ô phía tây (chùa — không sông, không nhà của bản làng, không bị núi che) và trang trại của ngoại ô phía đông (không bị sông, cầu hay nhà đè; rừng phía nam ruộng lúa nay là bãi cỏ quanh biển hồ của AC-19.2 — sửa lần 3 ngày 2026-12-10), điểm xuất phát, góc nhìn ban đầu ở mức 50 % (AC-4.3), danh sách tương đương và menu "Chỉ đường" (không thêm, không bớt mục nào) — trong đó bản đồ của AC-5.1 và AC-5.2 nay gồm cả ngoại ô phía bắc: mức nhỏ nhất thấy trọn bản đồ đã mở rộng cùng bìa rừng ở cả bốn phía, HV kéo được bản đồ tới mép bìa rừng ở mọi phía của bản đồ đó (AC-5.1), và bốn dải rừng ngăn (bắc, tây, đông, nam) cùng bìa rừng ngoài cùng bao quanh toàn bộ bản đồ đều thấy được ở mức nhỏ nhất (sửa 2026-12-10, V26-107: trước đó kích thước bản đồ và mức phóng to không đổi).
- AC-19.6: THE SYSTEM SHALL dựng ngoại ô phía bắc, núi, sông và bản làng bằng hình khối như phần còn lại của bản đồ (không tải tệp mô hình 3D hay ảnh nào từ ngoài — NFR-1), không có ánh sáng hay đèn nhấp nháy, cho mặt nước của sông và hồ lấp lánh chậm như mặt hồ công viên và dừng mọi chuyển động trang trí của chúng khi thiết bị yêu cầu giảm chuyển động như AC-11.5, chỉ hạ chất lượng hình của chúng khi máy chậm như AC-11.6, và giữ nguyên ngân sách hiệu năng của NFR-1, NFR-2, NFR-8, NFR-9 và NFR-11 (V26-99) trên bản đồ đã mở rộng.

## 6. Non-Functional Requirements

- NFR-1: Performance: trên thiết bị hiển thị được hình 3D, màn hình đang tải "Đang tải Giải trí…" (AC-4.7) hiển thị ngay ở lần vẽ đầu tiên của S26 (0 khung hình trống hay nhấp nháy trước nó) và lần mở S26 đầu tiên của một lần dạo Giải trí cho bản đồ 3D sẵn sàng (khung hình đầu tiên đã vẽ, thanh trên và danh sách tương đương đã hiện) ≤ 3 giây trên hồ sơ điện thoại tầm trung (4G nhanh), ≤ 5 giây trên hồ sơ điện thoại yếu (4G chậm) và ≤ 1,5 giây trên máy tính (kế hoạch V26-99 §1), đo bằng `node .sdd/scripts/sdd.mjs run perf`; lần mở S26 sau trên cùng trình duyệt không chậm hơn lần mở đầu tiên; trên thiết bị không hiển thị được hình 3D, thanh trên và màn hình lỗi 3D (AC-11.7) hiển thị đầy đủ p95 ≤ 2 giây, không có màn hình đang tải đó (V26-96); lần mở S26 đầu tiên tải thêm ≤ 2 MB dữ liệu sau nén ngoài phần 3D nhân vật đã dùng ở S10; bản đồ không dùng tệp mô hình 3D tải từ bên ngoài (0 tệp).
- NFR-2: Performance: trong 60 giây kéo, phóng to thu nhỏ và cho nhân vật đi bộ liên tục ở mọi mức phóng to, kể cả mức nhỏ nhất (toàn bộ bản đồ), và trong 60 giây đầu sau khi bản đồ hiện (lúc biểu tượng 3D của menu "Chỉ đường" đang được vẽ), bản đồ 3D đạt trung bình ≥ 55 và phần trăm thứ 5 ≥ 45 khung hình/giây với 0 khung hình dài hơn 100 ms trên hồ sơ điện thoại tầm trung, trung bình ≥ 30 và phần trăm thứ 5 ≥ 25 khung hình/giây với ≤ 1 khung hình dài hơn 100 ms mỗi phút trên hồ sơ điện thoại yếu, 60 và phần trăm thứ 5 ≥ 55 khung hình/giây với 0 khung hình dài hơn 100 ms trên máy tính; trong lúc đó và cả lúc S26 đang mở (màn hình đang tải vẫn chuyển động) không tác vụ nào chiếm luồng chính quá 200 ms (tầm trung), 300 ms (yếu) hay 100 ms (máy tính) (kế hoạch V26-99 §1, đo bằng `node .sdd/scripts/sdd.mjs run perf` — hồ sơ mô phỏng, chưa có thiết bị thật); bản đồ bắt đầu phản hồi thao tác kéo, chụm, cuộn p95 ≤ 100 ms; nhân vật bắt đầu đi (hoặc đổi hướng sang đích mới) p95 ≤ 150 ms sau khi chạm hoặc sau khi chọn một điểm đến trong menu "Chỉ đường", kể cả khi đích là điểm đi được xa nhất của bản đồ so với vị trí của nhân vật.
- NFR-3: Performance: màn hình đang tải hiển thị p95 ≤ 100 ms sau khi chọn công trình; sảnh chờ S27 mở với nhân vật 3D sẵn sàng ≤ 2 giây trên hồ sơ điện thoại tầm trung, ≤ 3,5 giây trên hồ sơ điện thoại yếu và ≤ 1 giây trên máy tính (kể cả 600 ms tối thiểu của AC-7.1 khi mở từ S26), và nhân vật 3D của sảnh chờ đạt các ngưỡng khung hình/giây, khung hình dài và tác vụ dài của NFR-2 cho từng hồ sơ (kế hoạch V26-99 §1, `node .sdd/scripts/sdd.mjs run perf`); S24 bắt đầu hiển thị p95 ≤ 1 giây sau khi chọn "Cửa hàng".
- NFR-4: Usability: S26 và S27 dùng được ở chiều rộng 360–430 px cầm dọc và từ 1024 px bằng chuột và bàn phím, không có cuộn ngang ở 360–1920 px; mọi công trình (thân công trình hoặc tên lơ lửng của nó), nút và mục danh sách có vùng chạm ≥ 44×44 px ở mọi mức phóng to; chữ của tên lơ lửng cao ≥ 14 px với tương phản ≥ 4,5:1 so với nền ngay sau chữ; 0 px chồng lấn giữa các tên lơ lửng với nhau ở mọi góc nhìn và 0 lần tên lơ lửng che số dư, "Lịch sử xu", "Quay lại" hay các nút của S26, ở 360×640 – 430×932 và 1280×720 – 1920×1080.
- NFR-5: Usability: ở 1024–1920 px vùng nhân vật và bảng của S27 mỗi phần chiếm 40–60% chiều rộng cửa sổ và cùng nhau ≥ 90% chiều rộng cửa sổ; dưới 1024 px vùng nhân vật chiếm 30–50% chiều cao cửa sổ; nút "Vào chơi" nhìn thấy được không cần cuộn ở 360×640 và 1280×720.
- NFR-6: Accessibility: S26 (kể cả menu "Chỉ đường" và bốn nút tròn giọt nước), màn hình đang tải, màn hình lỗi 3D (AC-11.7 – AC-11.9, V26-96) và S27 đạt WCAG 2.1 AA (tương phản chữ ≥ 4,5:1; các tiêu chí 1.4.3, 1.4.11, 2.1.1, 2.4.3, 2.4.7, 4.1.2), với tương phản của chữ, biểu tượng và viền của bốn nút tròn và của chữ trong menu khung tối (AC-16.5, V26-100) đo trên màu thực tế ngay sau chúng khi phía sau là ít nhất 3 cảnh của bản đồ (bãi cỏ / trời sáng, mái nhà tối, đài phun nước) và 2 nền thử toàn đen, toàn trắng ở 100% lần đo — viền ngoài của menu không phải thông tin cần để nhận ra menu (các dòng có chữ đã nhận ra nó) nên không đo theo tiêu chí 1.4.11 mà theo AC-16.5 (V26-50; từ V26-100 là đường sáng mảnh của khung tối); 100% chức năng dùng được bằng bàn phím với tiêu điểm nhìn thấy được và tên đọc được; hình 3D (kể cả biểu tượng 3D của menu) được trình đọc màn hình bỏ qua và 100% công trình đọc được qua danh sách tương đương (AC-11.1); khi S26 mở tiêu điểm đặt vào tiêu đề "Giải trí", khi S27 mở tiêu điểm đặt vào tên trò chơi, khi quay lại S26 từ S27 hay S24 tiêu điểm về công trình đã mở, khi menu "Chỉ đường" mở tiêu điểm vào dòng đầu tiên và khi menu đóng bằng Escape, chọn lại nút hay chạm ra ngoài tiêu điểm về nút "Chỉ đường" trong 100% lần thử; menu "Chỉ đường" được trình đọc màn hình đọc là menu với vị trí của từng dòng trong 100% lần thử (V26-49); menu con của "Công viên" / "Giao tiếp" được đọc là menu mang tên nhóm, dòng nhóm được đọc là có menu con cùng trạng thái mở / đóng, khi menu con mở bằng bàn phím tiêu điểm vào dòng điểm đến đầu tiên của nó và khi menu con đóng bằng mũi tên trái, Escape hay "Quay lại · {tên nhóm}" tiêu điểm về dòng nhóm trong 100% lần thử (V26-91); "Đang tải {tên trò chơi}…", "Đang tải Giải trí…" (AC-4.7) và "Đang tải lại hình…" (AC-11.10, V26-99) được thông báo cho trình đọc màn hình.
- NFR-7: Privacy: 0 trường số dư, giao dịch hay lượt chơi của một HV được gửi tới thiết bị của HV khác hoặc của GV qua S26 / S27, và nhân vật của một HV chỉ được gửi tới thiết bị của HV khác theo module 020 (0 lần qua chức năng của 019), kiểm chứng bằng kiểm thử tự động với ít nhất 2 HV ở ít nhất 2 workspace; 100% lần GV mở S26 / S27 trong kiểm thử nhận A05 và 0 màn hình GV hiển thị mục "Giải trí".
- NFR-8: Reliability: khi ngữ cảnh 3D của bản đồ hay của nhân vật sảnh chờ bị mất và trở lại trong 3 giây, cảnh được vẽ lại ≤ 2 giây sau khi ngữ cảnh trở lại và tiếp tục với nguyên trạng thái (AC-11.10) ở 100% lần thử, với 0 màn hình lỗi 3D, 0 màn hình đang tải và 0 lần dựng lại bản đồ; khi phần 3D không tải được ở lần đầu nhưng tải được ở một lần thử lại (AC-11.11), màn hình hiển thị bình thường ở 100% lần thử; khi tắt 3D, cảnh 3D gặp lỗi khi dựng, ngữ cảnh 3D không trở lại sau 3 giây hay phần 3D vẫn không tải được sau các lần thử lại và một lần tải lại trang, màn hình lỗi 3D (AC-11.7, AC-11.8) hiển thị ≤ 1 giây sau khi việc khôi phục thất bại và được ghi nhận đúng một lần (AC-11.12) ở 100% lần thử, với 0 lần trang trắng, treo, bản 2D hay thông báo lỗi kỹ thuật, và S26 giữ nguyên số dư đã tải trên thanh trên (V26-96, V26-99).
- NFR-9: Visual quality: khi chất lượng hình chưa bị hạ theo AC-11.6, bản đồ 3D được vẽ ở độ phân giải bằng tỷ lệ điểm ảnh của thiết bị (tối đa 2) nhân kích thước cửa sổ, có bóng đổ của công trình, nhà, cây, đèn đường và nhân vật lên mặt đất, và có khử răng cưa khi tỷ lệ điểm ảnh của thiết bị dưới 2 (từ 2 trở lên cạnh hình đã mịn — V26-99) ở 100% lần thử; chỉ AC-11.6 mới được hạ độ phân giải (1,5, 1,25 rồi 1 × kích thước cửa sổ, không bao giờ thấp hơn 1 ×) và độ chi tiết bóng đổ (không dưới một nửa); chữ của tên lơ lửng và các nút luôn được vẽ ở độ phân giải đầy đủ của thiết bị (không bị nhòe khi hạ độ phân giải bản đồ).
- NFR-10: Usability: menu "Chỉ đường" hiển thị p95 ≤ 100 ms sau khi chọn nút "Chỉ đường" (kể cả khi biểu tượng 3D còn là hình giữ chỗ — AC-14.8); biểu tượng 3D của mọi dòng (8 dòng chính và 12 dòng của hai menu con) hiển thị p95 ≤ 2 giây sau khi bản đồ 3D tải xong; mỗi biểu tượng hiển thị là hình vuông cạnh ≥ 44 px, và ảnh của nó có cạnh ≥ 2 lần cạnh hiển thị tính bằng điểm ảnh thiết bị (≥ 88 × 88 điểm ảnh ở tỷ lệ điểm ảnh 1, ≥ 176 × 176 ở tỷ lệ 2), đo ở tỷ lệ điểm ảnh lúc S26 mở; nút "Chỉ đường" đường kính 48 px; ở 360×640 – 1920×1080 menu và menu con nằm trọn trong cửa sổ (0 px ra ngoài) và 0 px bị bảng hay nút nào khác của S26 che; ở mọi cửa sổ rộng 360 – 1920 px và cao 640 – 1080 px menu chứa đủ cả 8 dòng chính mà không cần cuộn; mở hay đóng một menu con đổi chiều cao của menu 0 px; ở 360×640 – 430×932 menu cao ≤ 70% chiều cao cửa sổ; từ 1024 px menu và menu con rộng ≤ 280 px; mỗi dòng cao ≥ 44 px; 0 thanh cuộn nhìn thấy được trong menu và menu con ở mọi cỡ cửa sổ, kể cả khi phải cuộn (AC-14.9); 100% dòng của bảng "Điểm đến chỉ đường" (§7) có trong menu (dòng chính) hay trong menu con của nhóm của nó theo đúng thứ tự (V26-48, V26-49, V26-50, V26-90, V26-91).
- NFR-11: Performance: quay lại S26 từ một màn hình của lần dạo Giải trí (AC-4.12) cho bản đồ hiện lại ≤ 0,5 giây trên hồ sơ điện thoại tầm trung, ≤ 1 giây trên hồ sơ điện thoại yếu và ≤ 0,3 giây trên máy tính, không có tác vụ dài nào vượt ngưỡng của NFR-2; sau 3 vòng S26 ↔ S27 / S31 / S32 bộ nhớ của trang tăng ≤ 2 MB (kế hoạch V26-99 §1, `node .sdd/scripts/sdd.mjs run perf`).

## 7. Key Entities

- **Công trình trên bản đồ** — một tòa nhà ở vị trí cố định của bản đồ thành phố (giống nhau cho mọi HV và workspace,
  không ai sửa được trong ứng dụng). Từ V26-47: các công trình trò chơi và "Sắp ra mắt" (#1, #2, #4 – #6) đứng chung
  trong lô **Khu trò chơi**, cửa ra vào quay ra sân của lô hoặc ra phố; **Cửa hàng** (#3) không phải trò chơi nên là một
  cửa hiệu bên ngoài lô, trên con phố giữa công viên trung tâm và Khu trò chơi, ngay phía tây lô, cửa quay ra phố. Từ
  V26-95 bảng cũng ghi các công trình do module khác thêm vào S26 (#7 của 021, #8 – #16 của 022, #17 của 024 — hành
  động, mô tả và hình chi tiết thuộc spec của module đó) và hai **công trình cảnh quan** của 019 (#18, #19 — V26-69,
  V26-70). Thuộc tính: tên lơ lửng (thẳng phía trên tòa nhà, nâng cao hơn khi sẽ chồng tên khác — AC-4.6), mô tả ngắn,
  loại (trò chơi / Cửa hàng / sắp ra mắt / công trình của module khác / cảnh quan), hành động khi chọn, **điểm trước cửa**
  (một điểm của mặt đi được ngay trước cửa — đích của nhân vật theo AC-12.6, AC-4.8 và, với điểm đến loại công trình,
  khi điểm đến đó được chọn trong menu "Chỉ đường" theo AC-15.1; chỗ nhân vật đứng khi quay lại theo AC-12.2). Không lưu
  dữ liệu riêng của HV.
- **Công trình cảnh quan** (V26-69, V26-70) — công trình có tên lơ lửng nhưng không có màn hình hay hành động: "Nhà sinh
  hoạt cộng đồng" (#18) và "Trang trại bò sữa" (#19). Chạm / nhấp thân hay tên, chọn mục của nó trong danh sách tương
  đương hoặc dòng của nó trong "Chỉ đường" chỉ cho nhân vật đi tới cửa (AC-4.8). **Thứ tự (V26-97 Q1):** #18, #19 đứng
  sau "Chùa" (#17) trong danh sách tương đương nhưng không có hành động, nên "Chùa" là công trình cuối cùng mở một màn
  hình; trước V26-96 bản 2D cũng không có thẻ cho #18, #19, nên thẻ "Chùa" là thẻ cuối (024 AC-2.4 sửa theo 019).
- **Bảng "Công trình trên bản đồ" (nguyên văn — AC-4.2, AC-4.6, AC-5.4, AC-8.1, AC-11.1, AC-12.7)** — thứ tự = thứ tự
  của danh sách tương đương và thứ tự nâng tên lơ lửng (AC-4.6) (từ V26-50 không còn là thứ tự của menu "Chỉ
  đường" — xem bảng "Điểm đến chỉ đường"; bản 2D cũng theo thứ tự này tới khi bị bỏ ở V26-96); cột "Vị trí" (trong / ngoài Khu trò chơi, khu đất, thời gian đi từ điểm
  xuất phát ở tốc độ của AC-12.7) là tiêu chí kiểm thử (AC-4.2, AC-12.7), phần còn lại của cột hình gợi ý chỉ để định
  hướng thiết kế:

  | # | Tên lơ lửng | Loại | Mô tả ngắn | Khi chọn | Vị trí | Hình gợi ý |
  |---|-------------|------|------------|----------|--------|------------|
  | 1 | Chạy cùng chibi | Trò chơi (017, S23) | Chạy cùng nhân vật của bạn, trả lời tiếng Trung, nhận xu. | Màn hình đang tải → S27 (REQ-9) | Trong Khu trò chơi; ≤ 8 giây (AC-12.7) | Nhà thi đấu có cổng vòm, cờ và một đoạn đường chạy bên hông |
  | 2 | AI là triệu phú | Trò chơi (018, S25) | Trả lời 20 câu tiếng Trung, đặt cược xu, thắng gấp 3. | Màn hình đang tải → S27 (REQ-10) | Trong Khu trò chơi; ≤ 8 giây | Trường quay mái xanh navy, biển đèn trên mặt tiền |
  | 3 | Cửa hàng | Cửa hàng (017, S24) | Mua trang bị cho nhân vật của bạn bằng xu. | Mở S24 ngay (AC-7.4) | Ngoài lô, ngay phía tây Khu trò chơi; ≤ 8 giây | Cửa hiệu mái hiên sọc, tủ kính bày trang bị, biển giỏ hàng |
  | 4 | Sắp ra mắt | Sắp ra mắt | Trò chơi mới đang được chuẩn bị. | Dòng "Trò chơi này sắp ra mắt. Hãy quay lại sau." (AC-7.5) | Trong Khu trò chơi; ≤ 8 giây | Gian trò chơi mái tím, cửa đóng có ổ khóa |
  | 5 | Sắp ra mắt | Sắp ra mắt | Trò chơi mới đang được chuẩn bị. | Như #4 | Trong Khu trò chơi; ≤ 8 giây | Gian trò chơi đang xây có giàn giáo, có ổ khóa |
  | 6 | Sắp ra mắt | Sắp ra mắt | Trò chơi mới đang được chuẩn bị. | Như #4 | Trong Khu trò chơi; ≤ 8 giây | Gian trò chơi đóng cửa cuốn, có ổ khóa |
  | 7 | Cửa hàng số may mắn | Công trình của 021 (S28) | Theo 021 | Theo 021 (mở S28) | Ô phố riêng phía đông nam công viên, bên kia phố, ngay phía nam "Nhà sinh hoạt cộng đồng"; mặt tiền quay về phía nam ra phố; ≤ 8 giây (V26-74) | Theo 021 §7: hai tầng đỏ vàng, mái hiên sọc, biển đèn 幸运数字, lồng quay số trên mái |
  | 8 | Nhà hàng | Tòa nhà chủ đề của 022 (topic 1) | Theo 022 | Theo 022 (S31) | Khu đất riêng 2 × 2 ô phố phía tây bắc công viên; **mặt tiền và sân trước quay về phía đông, về phía công viên** (V26-87); ≤ 12 giây | Theo 022 §7 (nhà hàng hình chữ L, sân hiên có bàn, rặng tre trong chậu) |
  | 9 | Khách sạn | Tòa nhà chủ đề của 022 (topic 2) | Theo 022 | Theo 022 (S31) | Khu đất riêng 2 × 2 ô phố phía đông bắc công viên; mặt tiền quay về phía nam; ≤ 12 giây | Theo 022 §7 (tháp kính nhiều tầng) |
  | 10 | Siêu thị & chợ | Tòa nhà chủ đề của 022 (topic 3) | Theo 022 | Theo 022 (S31) | Khu đất riêng 2 × 2 ô phố phía tây nam công viên; mặt tiền quay về phía nam; ≤ 12 giây | Theo 022 §7 |
  | 11 | Trà sữa & cà phê | Tòa nhà chủ đề của 022 (topic 4) | Theo 022 | Theo 022 (S31) | Khu đất riêng 2 × 2 ô phố phía bắc, sau dãy phố phía bắc công viên; mặt tiền quay về phía nam; ≤ 12 giây | Theo 022 §7 |
  | 12 | Đi lại & hỏi đường | Tòa nhà chủ đề của 022 (topic 5) | Theo 022 | Theo 022 (S31) | Khu đất riêng 2 × 2 ô phố phía đông nam công viên; mặt tiền quay về phía nam; ≤ 12 giây | Theo 022 §7 |
  | 13 | Bệnh viện & nhà thuốc | Tòa nhà chủ đề của 022 (topic 6) | Theo 022 | Theo 022 (S31) | Khu đất riêng 2 × 2 ô phố phía tây công viên; mặt tiền quay về phía nam; công trình có mặt bằng lớn nhất thị trấn; ≤ 12 giây (V26-70) | Theo 022 §7 (tháp trắng sáu tầng, chữ thập đỏ, sân đỗ trực thăng) |
  | 14 | Ngân hàng & bưu điện | Tòa nhà chủ đề của 022 (topic 7) | Theo 022 | Theo 022 (S31) | Khu đất riêng 2 × 2 ô phố phía nam công viên; mặt tiền quay về phía nam; ≤ 12 giây | Theo 022 §7 |
  | 15 | Sân bay | Nơi chốn ngoại ô của 022 (topic 9) | Theo 022 | Theo 022 (S31) | Ngoại ô phía nam, phía đông "Đường ra ngoại ô"; 10 – 15 giây (022) | Theo 022 §7 |
  | 16 | Ga tàu | Nơi chốn ngoại ô của 022 (topic 8) | Theo 022 | Theo 022 (S31) | Ngoại ô phía nam, phía tây "Đường ra ngoại ô"; 10 – 15 giây (022) | Theo 022 §7 |
  | 17 | Chùa | Công trình của 024 (S32) | Theo 024 | Theo 024 (mở S32) | Ngoại ô phía tây, cuối "Đường lên chùa"; 10 – 18 giây (024) | Theo 024 §7 |
  | 18 | Nhà sinh hoạt cộng đồng | Cảnh quan (019) | Công trình sinh hoạt chung của thành phố, trước sân có đài phun nước. | Không mở gì: nhân vật đi tới cửa (AC-4.8) | Khu đất riêng 2 × 2 ô phố phía đông công viên (không con phố nào cắt qua); mặt tiền và sân trước quay về phía nam ra phố; ≤ 12 giây (V26-69) | Hội trường mái vòm, hiên sáu cột, trán tường, biển "NHÀ SINH HOẠT CỘNG ĐỒNG", hai cánh nhà hai tầng — mái cao nhất thị trấn; sân trước có đài phun nước, hai cột cờ, hàng cây, ghế băng, bồn hoa, đèn |
  | 19 | Trang trại bò sữa | Cảnh quan (019) | Trang trại ở ngoại ô phía đông: chuồng bò, nhà gỗ, rơm, máy cày và đồng cỏ xanh. | Không mở gì: nhân vật đi tới cửa kho (AC-4.8) | Ngoại ô phía đông, cuối "Đường vào trang trại"; ≤ 20 giây (V26-70) | Nhà kho mái đỏ hai mái gãy (cửa lớn giằng chữ X, gác rơm, tháp thông gió, chong chóng gió, biển "TRANG TRẠI BÒ SỮA"); quanh đó cổng trại, nhà gỗ hai tầng và 3 nhà gỗ nhỏ, chuồng bò mở có bò, kho rơm, kiện rơm vuông và tròn, 2 máy cày, 2 tháp silo, can sữa; phía nam con đường là ruộng lúa nước (bờ ruộng lớn đi được) và một cối xay gió lớn có cánh quay chậm |

  Tên "AI là triệu phú" là tên tạm của 018 (018 Q-1): khi 018 đổi tên, tên lơ lửng, mô tả và dòng đang tải đổi theo.
- **Bản đồ thành phố** (V26-45, thay "Bản đồ làng" của V26-44; bố cục sửa bởi V26-47) — cảnh tĩnh dựng bằng hình khối
  (không tải mô hình 3D từ ngoài), phong cách thị trấn châu Âu ấm cúng kiểu chibi / hoạt hình, nhìn chéo từ trên xuống,
  giống nhau cho mọi HV và workspace. **Thành phần tối thiểu (AC-4.1):**
  - lưới đường phố lát đá dạng ô bàn cờ bao quanh công viên trung tâm, có vỉa hè và bó vỉa hai bên và ít nhất 4 vạch qua
    đường;
  - **công viên trung tâm** và **lô Khu trò chơi** với mọi thành phần nêu ở hai mục dưới;
  - (V26-69 – V26-71, V26-74) các **công trình điểm nhấn**, mỗi công trình trên khu đất riêng của nó, và các **tiện ích
    công cộng** thay một số ô nhà (hai mục dưới);
  - ít nhất 16 ngôi nhà / cửa hiệu trang trí ngoài các công trình của §7 và các tiện ích công cộng, thuộc ít nhất 8 **kiểu nhà** khác nhau (mục dưới), mỗi
    ngôi có mái (mái ngói hoặc mái bằng có lan can), cửa sổ và cửa ra vào, trong số đó có mái hiên, ống khói, biển hiệu
    và ban công; nhà trải khắp thị trấn — có nhà ở cả bốn phía bắc, nam, đông, tây của công viên —, mỗi ô phố có nhà
    trang trí có ít nhất 2 kiểu nhà khác nhau và hai nhà liền nhau trong cùng một dãy không bao giờ cùng kiểu;
  - trên toàn bản đồ (kể cả công viên) ít nhất 8 cột đèn đường, 6 ghế băng và hàng rào cây quanh các mảng cỏ, đặt theo
    "Đồ vật trên phố" (mục dưới);
  - (V26-48) bãi cỏ có cây rải rác bao quanh thị trấn và **bìa rừng** bao quanh toàn bộ bản đồ (mục "Thị trấn, bãi cỏ
    quanh thị trấn và bìa rừng" dưới);
  - (022 V26-57, 024 V26-67, V26-70, V26-107) **bốn vùng ngoại ô** sau bốn dải rừng ngăn (mục "Ngoại ô" dưới);
  - (V26-107) **dãy núi, một con sông và một bản làng nhỏ** ở ngoại ô phía bắc và thung lũng phía bắc trang trại (REQ-19;
    mục "Núi, sông và bản làng" dưới).

  Ngoài con sông, hồ và thác của REQ-19 (V26-107) không có sông, suối hay đảo cỏ nổi; rừng cây chỉ có ở dải bìa rừng, ở
  các dải rừng ngăn các vùng ngoại ô và rừng nối với chúng, và trên sườn núi (V26-48; V26-95; V26-107). Ảnh tham khảo của người dùng (2026-11-05: quảng trường thị trấn
  isometric — đường lát đá hình chữ thập, đài phun nước, nhà kiểu châu Âu mái ngói đỏ có ống khói, mái hiên, cửa sổ, đèn
  đường, ghế băng, cây tròn, bồn hoa, hàng rào cây, hồ nhỏ, người đi bộ trên phố) chỉ để định hướng phong cách, không sao
  chép.
- **Ô phố** — phần đất được bao bởi bốn con phố liền nhau của lưới (ô nhỏ nhất của lưới). Diện tích công viên trung tâm
  và Khu trò chơi đo bằng số ô phố mà chúng chiếm.
- **Mét bản đồ** (V26-48) — đơn vị khoảng cách trên mặt đất của S26: nhân vật chibi đứng cao đúng 1 mét bản đồ (cùng
  định nghĩa với 020 §7).
- **Thị trấn, bãi cỏ quanh thị trấn và bìa rừng** (V26-48, theo người dùng: "tới mép thành phố bìa rừng mới không di
  chuyển được nữa"):
  - **thị trấn** — lưới phố cùng các ô phố, công viên và Khu trò chơi, tới mép ngoài của những con phố ngoài cùng (kể cả
    vỉa hè của chúng);
  - **bãi cỏ quanh thị trấn** — dải cỏ có cây rải rác giữa thị trấn và bìa rừng, rộng ít nhất 6 mét bản đồ ở mỗi phía;
    đi được (trừ thân cây);
  - **bìa rừng** — dải rừng cây rậm rộng ít nhất 4 mét bản đồ bao quanh toàn bộ bản đồ ở cả bốn phía; không đi được,
    không chọn được, không có gì bên trong để vào;
  - **mép bìa rừng** — mép trong của dải bìa rừng: giới hạn ngoài duy nhất của việc đi (AC-12.4) và của việc kéo bản đồ
    (AC-5.1). "**Bản đồ**" trong AC-5.1, AC-5.2 là toàn bộ phần đất bên trong mép bìa rừng (thị trấn + bãi cỏ quanh thị
    trấn; từ 022 V26-57, 024 V26-67 và V26-70 cả ba dải rừng ngăn và ba vùng ngoại ô, từ V26-107 cả dải rừng ngăn phía bắc,
    ngoại ô phía bắc và thung lũng phía bắc trang trại — bìa rừng nay bao quanh toàn bộ bản đồ đã mở rộng, mức nhỏ nhất
    thấy toàn bộ bản đồ đó, kéo được tới mép bìa rừng ở mọi phía của nó, góc nhìn ban đầu vẫn là mức 50 %).
- **Ngoại ô** (022 V26-57, 024 V26-67, V26-70; ghi vào 019 ở V26-95; V26-107 thêm vùng thứ tư) — bốn vùng đất ngoài bãi
  cỏ quanh thị trấn, mỗi vùng ở sau một **dải rừng ngăn** (rừng rậm như bìa rừng, không đi được) chỉ có đúng một con đường
  xuyên qua; các vùng không nối với nhau, trừ ngoại ô phía bắc và ngoại ô phía đông nối qua thung lũng phía bắc trang trại
  (V26-107):
  - **ngoại ô phía nam** (022 V26-57) — sau dải rừng phía nam (mép bìa rừng phía nam cũ), con đường "Đường ra ngoại ô"
    chạy thẳng từ thị trấn xuống; có "Sân bay" (#15, phía đông con đường) và "Ga tàu" (#16, phía tây) — chi tiết ở 022 §7;
  - **ngoại ô phía tây** "Ngoại ô phía tây" (024 V26-67) — sau dải rừng phía tây chạy từ dải rừng ngăn phía bắc tới mép
    nam của bản đồ (V26-107; trước đó: suốt chiều cao bản đồ), chỉ có
    "Đường lên chùa" xuyên qua; chỉ có "Chùa" (#17) — chi tiết ở 024 §7; bốn rặng tre hai bên sân trước của Chùa là
    phần tĩnh của công trình, **không đung đưa** (V26-102 — trước đó "đung đưa nhẹ"; không thuộc chuyển động trang trí
    của AC-11.5 / AC-11.6);
  - **ngoại ô phía đông** "Ngoại ô phía đông" (V26-70) — đối xứng với ngoại ô phía tây: dải rừng phía đông chạy từ dải
    rừng ngăn phía bắc tới mép nam của bản đồ (V26-107; trước đó: suốt chiều cao bản đồ), chỉ có "Đường vào trang trại"
    (một đường đất nối tiếp con phố đông – tây đi qua giữa thị trấn) xuyên qua, rừng ở phía nam của vùng; phía bắc của vùng
    từ V26-107 là **thung lũng phía bắc trang trại** (trước đó rừng) — bãi cỏ đi được có con sông chảy xuống và một xóm của
    bản làng, nối với ngoại ô phía bắc, chỉ còn một dải rừng hẹp sát dải rừng ngăn phía đông; chỉ có trang trại bò sữa: nhà kho đỏ là công trình "Trang trại bò sữa" (#19,
    cảnh quan), quanh đó — đều là vật cản — cổng trại mang biển "TRANG TRẠI BÒ SỮA" trên con đường, nhà gỗ hai tầng có hiên
    và 3 nhà gỗ nhỏ, chuồng bò mở có bò ăn ở máng, kho rơm có kiện rơm vuông, đống rơm, kiện rơm tròn trên ruộng đã gặt,
    2 máy cày (một đỗ trong sân, một kéo xe rơm), 2 tháp silo, can sữa; phía nam con đường là ruộng lúa nước (các thửa
    ruộng ngập nước giữa bờ đất, không đi được; hai bờ ruộng lớn cắt ngang đi được từ con đường; lúa non, lúa xanh tốt và
    lúa chín, cò, hai người nông dân đội nón lá, một bù nhìn) và một cối xay gió lớn màu trắng trên gò đất ở góc ruộng
    cạnh con đường, cánh quay chậm (đứng yên khi giảm chuyển động — AC-11.5); không có đồng cỏ chăn bò (bò ở trong chuồng).
    Mọi thứ dựng bằng hình khối, không tải mô hình 3D từ ngoài (NFR-1). **Từ V26-107** con sông từ thung lũng chảy xuống
    phía nam trong rừng sát phía đông trang trại, không đè lên gì của trang trại, rồi (2026-12-10) đổ vào biển hồ phía
    nam ruộng lúa — mục "Núi, sông và bản làng" dưới;
  - **ngoại ô phía bắc** "Ngoại ô phía bắc" (V26-107, REQ-19) — sau **dải rừng ngăn phía bắc** (sâu khoảng 6,7 mét bản
    đồ, nối dải phía tây với dải phía đông) chỉ có **"đường làng"** xuyên qua: một đường đất rộng khoảng 2,4 mét bản đồ
    nối tiếp con phố bắc – nam đi qua giữa thị trấn, từ mép bắc thị trấn qua bãi cỏ và dải rừng tới cầu của nó trên sông;
    vùng là một bãi cỏ đi được trải hết chiều ngang bản đồ (từ mép tây tới mép đông của bản đồ đã mở rộng), sâu khoảng 29,5
    mét bản đồ như ngoại ô phía nam; phía nam của vùng, ở hai bên các dải rừng ngăn, là rừng (phía tây) và thung lũng phía
    bắc trang trại (phía đông). Trong vùng: dãy núi ở góc tây bắc, con sông, 4 cây cầu và bản làng (mục dưới). Không có
    công trình, điểm đến hay mục chọn được nào. Bản đồ rộng thêm về phía bắc bằng dải rừng và vùng này; điểm xuất phát,
    mọi công trình và cửa không đổi.
- **Núi, sông và bản làng** (V26-107, REQ-19; bố cục cuối 2026-12-10 theo chủ dự án: «núi sẽ nằm từ phía cùng với chùa
  nhưng ở vị trí ngoài rìa phần đất đồng, và con sông sẽ uốn lượn theo phần đất trống đó. Và 2 bên dòng sông có nhà» —
  «núi đồi sẽ ở đầu góc hướng chùa đi qua và sông sẽ chạy xuống vùng nông trại ở dưới») — cảnh quan của ngoại ô phía bắc
  và thung lũng phía bắc trang trại, giống nhau cho mọi HV và workspace, không có hành động:
  - **dãy núi** — ở góc tây bắc của ngoại ô phía bắc (đầu dải đất phía chùa), ngoài phần đất đi được, vươn ra ngoài bìa
    rừng ngoài cùng quanh góc đó; ít nhất 24 đỉnh thành ba lớp (gợi ý: gần cao 6 – 16, giữa 17 – 24, xa 30 – 46 mét bản
    đồ, lớp xa có tuyết) — từ 2026-12-10 chỉ còn khoảng 1/3 diện tích bản trước (thu về góc tây bắc theo tỷ lệ 1/√3) và
    chi tiết hơn —, vách đá nhiều mặt, khe rãnh, mỏm đá, sườn thấp phủ rừng thoải dần lên từ bãi cỏ và dải rừng (không
    vách dựng đứng sát đất bằng), càng xa càng mờ như sương; không có dãy núi dài nào khác
    ở phía bắc; không đi được, không chọn được, không tên lơ lửng; chạm vào → đi tới điểm đi được gần nhất ở chân núi;
  - **con sông** — rộng khoảng 2 – 4 mét bản đồ, bờ cát có đá và cỏ lau, nước xanh: một hồ nhỏ trên vai núi → thác có đá
    và bọt trắng → ra khỏi chân núi ở khoảng phía tây của vùng → uốn lượn từ tây sang đông qua ngoại ô phía bắc (đổi
    hướng ít nhất 2 lần) → ở phía đông bắc rẽ xuống phía nam vào thung lũng phía bắc trang trại (một khúc quanh quanh xóm
    thung lũng) → ra khỏi mép đông của bản đồ → chảy xuống phía nam trong rừng sát phía đông trang trại, ngang sân
    trại và ruộng lúa → rẽ về phía tây đổ vào **biển hồ của trang trại** và kết thúc ở đó (2026-12-10); mặt nước (sông,
    hồ, thác, biển hồ) là vật cản như hồ của công viên, chỉ qua sông bằng cầu; chỉ có một con sông;
  - **biển hồ của trang trại** (2026-12-10, chủ dự án «cuối con sông sẽ là chảy vào một cái biển hồ vị trí ở nông trại»)
    — phía nam ruộng lúa của trang trại, trên một bãi cỏ đi được mở ra trong rừng phía nam trang trại (từ V26-115 sâu khoảng 54 mét
    bản đồ, một dải rừng hẹp khoảng 1 mét còn lại sát dải rừng ngăn phía đông, rừng tiếp tục ở phía nam bãi cỏ); hồ — từ V26-109 to hơn
    khoảng 1/5 (khoảng 27 × 23 mét bản đồ), từ V26-115 («Hồ nước to hơn nữa x2 nó lên») to gấp đôi về diện tích —
    khoảng 30 × 44 mét bản đồ, khoảng 980 m², kéo dài về phía nam, ít nhất 28 × 40 — và không cân đối: phình rộng về phía tây nam, dẹt ở bờ đông bắc
    nơi sông đổ vào, có vịnh và mũi đất — bờ cát, đá, lau sậy, lá súng có hoa, 6 bến thuyền nhỏ (cầu gỗ 2,4 – 3,4 mét từ bờ
    ra nước, cột buộc, thuyền buộc cạnh bến) ở bờ tây bắc, tây, tây nam, nam và — từ V26-115 — bắc và đông, vài cây quanh bãi cỏ (bãi cỏ nay sâu
    khoảng 54 mét bản đồ); từ V26-111 (ảnh mẫu của chủ dự án) nước vẽ thành các vòng theo bờ, màu theo độ sâu — xanh
    lam ngọc sẫm ở giữa, xanh ngọc, xanh nhạt sát bờ —, lấp lánh nhẹ (đứng yên khi giảm chuyển động); đoạn sông cuối khoảng 9
    mét chuyển dần sang màu nước sát bờ hồ; không có bọt trắng dọc bờ (V26-111 có, bỏ từ V26-114); bờ đất nâu
    ướt quanh hồ; bãi cát ở bờ tây nam (giữa các bến); không có tảng đá nào (bờ đá và đá giữa nước của V26-111 bỏ từ
    V26-112); bụi cây dọc bờ cỏ (trừ bãi cát, bến và cửa sông); cỏ rộng ít nhất 3 mét bản đồ quanh hồ ở phía bắc, tây và nam, đi được, tới được từ điểm
    trước cửa #19; sông đổ vào từ phía đông bắc; mặt nước là vật cản, chạm vào → đi tới điểm gần nhất trên bờ; chỉ là
    cảnh (không tên, không "Chỉ đường");
  - **cầu** — đúng 4 cây cầu đi được, kiểu nông thôn: cầu của đường làng (rộng bằng đường làng) và 3 cầu gỗ nhỏ ở xóm
    phía tây, xóm phía đông và thung lũng; không phải "Hồ và cầu gỗ" của menu "Chỉ đường" (cầu của công viên), không có
    tên, không có trong "Chỉ đường";
  - **bản làng** (V26-109: «như một bản làng, không được quy hoạch đồng đều như trong thành phố»; V26-110: theo bố cục
    ảnh mẫu của chủ dự án) — 12 – 20 nhà nhỏ thành các xóm lỏng ở hai bờ (hiện 16 nhà, 6 xóm: tây 4, tây xa 2, đường làng
    2, đông 4, đông xa 2, thung lũng 2; mỗi bờ 8), **mỗi nhà trên một nền đá nâng cao 0,2 mét bản đồ** (rộng hơn nhà 0,5
    mét mỗi bên, 0,4 mét phía sau, 1 mét trước cửa; viền đá, mặt lát đá, bậc lên ở giữa phía trước, hai chậu hoa ở góc
    trước) — nền là vật cản, cửa tới được ngay trước bậc —, trước bậc là cỏ (sân đất nâu của V26-110 / V26-111 bỏ từ V26-114; cỏ trước cửa để trống, không cây hay bụi);
    từ V26-114 («kiến trúc nhà sửa lại theo hướng tây nguyên, đồng quê, nhà gỗ») 5 kiểu nhà gỗ Tây Nguyên, đồng quê: **nhà
    dài trên sàn** (kiểu "nhà dài" Tây Nguyên: sàn cao 1,1 mét trên nhiều hàng cột tròn, vách nứa đan có nẹp, hiên dọc mặt
    trước có lan can, hai cầu thang gỗ một thân khắc bậc, mái tranh dài bốn mái xuống thấp, củi và khung dệt dưới sàn, bầu
    nước treo cạnh cửa), **nhà sàn mái lưỡi rìu** (sàn cao 0,85 mét, vách ván, cầu thang khắc bậc, mái tranh rất dốc hai mái
    có nóc dài hơn chân mái nên hai đầu hồi ngả ra ngoài như lưỡi rìu — như mái nhà rông —, đầu hồi ốp ván, hai sừng bắt chéo
    ở mỗi đầu nóc, cối giã gạo cạnh thang), **nhà gỗ ba gian** (sàn thấp trên chân đá, vách ván, hiên bốn cột gỗ tròn, ba
    cửa gỗ, mái ván gỗ hai mái), **nhà gỗ mái tranh** (như nhà gỗ nhỏ của trang trại — tường gỗ ghép khúc — nhưng mái tranh,
    không ống khói), **kho lúa** (nhỏ, trên bốn cột tròn cao 1 mét có đĩa gỗ chắn chuột, cầu thang khắc bậc, mái tranh lưỡi
    rìu); không còn tường đất, tường vôi, gạch hay ngói đỏ; cây cau, bụi cây, bụi hoa, tre giữ nguyên; cỡ từ 1,6 × 1,6 tới 4,4 × 3 mét bản đồ; mỗi nhà quay cửa theo một hướng riêng (xiên so
    với trục bản đồ), khoảng cách giữa các nhà không đều, không hai nhà trong một xóm thẳng hàng hay cùng hướng; **không có lối đất**
    dọc hai bờ, lối nhỏ ra nhà hay sân đất ở đầu cầu (V26-110 / V26-111 có, bỏ từ V26-112 theo chủ dự án) — giữa nhà,
    ruộng và bờ sông là cỏ đi được; mép bờ sông và đường làng màu nâu đất thật có viền nâu sẫm (V26-111); **6 chòi gỗ ven sông** (3 mỗi bờ) trên cột thấp, vách ván, mái tranh, cửa quay vào
    bờ, sàn gỗ phía sau vươn ra mặt nước 1,1 – 2 mét có thuyền buộc ở đầu sàn; **khoảng 290 bụi cây** (ba bốn khối tròn
    nhiều sắc xanh, một phần có hoa hồng, vàng, cam, tím) ôm quanh nền nhà, dọc hai bờ và rải quanh các
    xóm; **22 cây cau** (thân mảnh có đốt, hơi nghiêng, tàu lá rủ); **đá tảng** xám to nhỏ dọc mép nước, nửa chìm nửa nổi,
    xen bụi dương xỉ; **ruộng lúa nước** hai bên bờ (V26-112: «quy hoạch lại cho đẹp hơn và nằm trong phần đất trồng màu nâu
    như ở cối xây gió») — từ V26-113 6 khu ruộng chữ nhật gọn dọc bờ sông (3 mỗi bờ; mỗi khu xoay theo hướng sông chỗ đó,
    cách mép nước 1,6 – 4,6 mét), mỗi khu một nền đất trồng màu nâu như ruộng cạnh cối xay gió của trang trại, chia lưới
    3 – 5 thửa dọc sông × 2 – 3 thửa ngang (68 thửa, mỗi thửa 2,8 × 2,3 mét bản đồ, bờ đất 0,3 mét, viền 0,35 mét), có
    một khu trong vòng 20 mét quanh mỗi cầu của ngoại ô phía bắc, không khu nào ở chân núi hay ở thung lũng (V26-113 bỏ 3 khu ở đó); mỗi thửa có bờ đất thấp, ngập
    nước, lúa non (thấy nước), lúa xanh hay lúa chín vàng, có cò trắng, người cấy đội nón lá, bù nhìn; vườn rau rào gỗ,
    đống rơm, bụi tre, một bánh xe nước, một bến gỗ có thuyền, cây; nhà, khu ruộng (cả nền đất), hàng rào, vườn, đống rơm, tre, bánh xe
    nước, thuyền và cây là vật cản, sân và phần cỏ giữa các nhà đi được; vị trí do một bộ sinh có hạt giống cố định
    tạo một lần rồi ghi thành số liệu (giống nhau cho mọi HV); không tên lơ lửng, không mục trong danh sách tương đương hay
    "Chỉ đường", không làm nổi bật khi di chuột qua; chạm vào = chạm nhà trang trí (AC-12.5);
  - **chuyển động** — mặt nước sông và hồ lấp lánh chậm như mặt hồ công viên (đứng yên khi giảm chuyển động — AC-11.5;
    có thể vẽ thưa hơn khi máy chậm — AC-11.6); không có đèn hay ánh sáng nhấp nháy;
  - **không đổi** — vị trí, cửa, điểm trước cửa và tên của mọi công trình (kể cả #17 "Chùa" và #19), mọi con đường đã có,
    ngoại ô phía nam, ngoại ô phía tây (núi không che chùa), trang trại, điểm xuất phát, góc nhìn ban đầu (mức 50 % — tỷ lệ
    của nó chỉ khác khoảng 0,6 % vì mức nhỏ nhất nay chứa cả vùng phía bắc), thời gian đi của AC-12.7, danh sách tương
    đương và các dòng "Chỉ đường" (biểu tượng 3D của "Trang trại bò sữa" vẽ từ trang trại như trước — giả định);
  - **đổi** — kích thước bản đồ (rộng thêm về phía bắc khoảng 36 mét bản đồ: dải rừng ngăn phía bắc + ngoại ô phía bắc),
    mức nhỏ nhất (thấy trọn bản đồ mới, nhỏ hơn trên màn hình khoảng 9,5 %), giới hạn kéo (tới mép bìa rừng của bản đồ
    mới ở mọi phía — AC-5.1, AC-19.5), dải rừng ngăn phía tây và phía đông chạy từ dải rừng ngăn phía bắc (không còn
    suốt chiều cao bản đồ), rừng phía bắc trang trại thành thung lũng. Các đường ray của "Ga tàu" (022) có thể kéo dài
    thêm (chỉ là cảnh) để vẫn đạt 022 NFR-17 ở mức nhỏ nhất mới.
- **Mức phóng to và góc nhìn ban đầu** (V26-48, thay "góc nhìn ban đầu thấy mọi công trình" và "1× – 3×" của V26-44 /
  V26-45). **Tỷ lệ** = số điểm ảnh trên màn hình của 1 mét bản đồ đo theo phương ngang của màn hình.
  - **mức nhỏ nhất (0 %)** — tỷ lệ lớn nhất mà toàn bộ bản đồ cùng 2 mét bản đồ của bìa rừng ở mỗi phía nằm trọn trong
    cửa sổ (nên ở mức này bìa rừng luôn thấy được ở cả bốn phía);
  - **mức lớn nhất (100 %)** — tỷ lệ mà cạnh ngắn hơn của cửa sổ trải đúng 9 mét bản đồ; luôn lớn hơn mức nhỏ nhất vì
    bản đồ rộng hơn 9 mét bản đồ nhiều lần;
  - **mức p %** — tỷ lệ = tỷ lệ nhỏ nhất + p % × (tỷ lệ lớn nhất − tỷ lệ nhỏ nhất), tuyến tính; phần trăm không hiển
    thị cho HV, chỉ dùng để định nghĩa và kiểm thử;
  - **góc nhìn ban đầu** — mức 50 % với nhân vật của HV ở giữa cửa sổ (trong giới hạn của AC-5.1), cả khi S26 mở bình
    thường (nhân vật ở điểm xuất phát) lẫn khi quay lại từ sảnh chờ hay Cửa hàng (AC-12.2, nhân vật trước cửa công trình).

  Mọi mức phóng to tính theo phần cửa sổ dành cho bản đồ — cửa sổ trừ thanh trên (V26-49: không còn trừ bảng của module
  020, vì bảng chat chỉ mở khi HV chọn nút tròn chat và nổi trong suốt trên bản đồ; mở hay thu gọn bảng chat không đổi
  mức phóng to hay góc nhìn) — và được tính lại khi cửa sổ đổi cỡ (mức % hiện tại giữ nguyên). **"Giữa cửa sổ"** ở góc
  nhìn ban đầu (AC-4.3), ở "Về nhân vật" (AC-13.3) và ở AC-5.1 là **giữa phần bản đồ đó**, và "cạnh ngắn hơn của cửa sổ"
  ở mức lớn nhất (AC-5.2) là cạnh ngắn hơn của phần bản đồ đó; không trừ thêm dải nào ở cạnh dưới (cột nút tròn, nút tròn
  chat của 020) (xác nhận 2026-12-04 khi sửa lỗi QA TC-015, TC-019). Ở góc nhìn
  ban đầu không bắt buộc thấy mọi công trình hay cả công viên: HV tìm chúng bằng "Chỉ đường" (REQ-14), danh sách tương
  đương (AC-11.1, AC-11.2), kéo, thu nhỏ hoặc cho nhân vật đi.
- **Công viên trung tâm** (V26-47, thay "quảng trường lát đá ở giữa" và "công viên nhỏ có hồ" của V26-45) — chiếm 4 ô
  phố (2 × 2) ở chính giữa thị trấn, không con phố nào cắt qua, diện tích ít nhất gấp 2 lần bất kỳ ô phố hay lô đất nào
  khác của bản đồ. Viền bằng hàng rào cây thấp hoặc lan can thấp, có một lối vào ở giữa mỗi cạnh (4 lối vào). Bên trong
  có: quảng trường lát đá ở chính giữa với đài phun nước nhiều tầng; lối đi lát đá nối quảng trường với bốn lối vào và
  một lối đi tới góc công viên phía Khu trò chơi; bãi cỏ; ít nhất 24 cây thuộc ít nhất 3 loại (tán tròn, lá kim, hoa anh
  đào); ít nhất 6 bồn hoa; một hồ viền đá có hoa súng và một cây cầu gỗ nhỏ bắc qua hồ, là một đoạn của lối đi; một chòi
  nghỉ mát; ghế băng và đèn dọc các lối đi.
- **Khu trò chơi** (V26-47) — một lô đất ở phía bắc công viên trung tâm, bên kia con phố, chiếm 2 ô phố (nhỏ hơn công
  viên), không con phố nào cắt qua. Có sân lát gạch, hàng rào thấp nhiều màu, **cổng vòm quay về phía công viên mang biển
  hiệu ghi nguyên văn "Khu trò chơi"**, dây cờ / cờ trang trí và một vòng quay ngựa gỗ nhỏ chỉ để trang trí (không chọn
  được, không đi lên được). Trong lô là 5 công trình #1, #2, #4, #5, #6 của §7, cửa mỗi công trình quay ra sân hoặc ra
  phố. Cửa hàng (#3) ở ngoài lô (mục "Công trình trên bản đồ"). **Biển hiệu** (V26-72, V26-75; AC-4.9): một bảng lớn
  khung vàng, nền xanh navy, viền bóng đèn, đứng trên đỉnh cổng vòm, song song với cổng (không xoay theo hướng nhìn —
  V26-72 từng xoay nó theo máy quay, V26-75 bỏ), ngả về phía người xem để chữ "Khu trò chơi" to và nét trên màn hình
  (không bóng mờ quanh chữ). Vì bảng song song với cổng và máy quay nhìn chéo, trên màn hình chữ nghiêng theo hướng của
  cổng; yêu cầu "chữ hiển thị nằm ngang" bị bỏ (V26-97 Q2, chủ dự án: "Song song với cổng").
- **Công trình điểm nhấn** (V26-69 – V26-71, V26-74, V26-76, V26-81, V26-87) — công trình lớn, thiết kế riêng, mỗi công
  trình trên khu đất riêng không có con phố nào cắt qua: 7 tòa nhà chủ đề #8 – #14 của 022 và "Nhà sinh hoạt cộng đồng"
  (#18), mỗi tòa trên 2 × 2 ô phố — tòa nhà ở phía sau, **sân trước** (đi được, có lối vào, bồn hoa, ghế, đèn, xe… là vật
  cản) ở phía trước —; "Cửa hàng số may mắn" (#7) trên 1 ô phố riêng (V26-74). Vị trí ở cột "Vị trí" của bảng "Công trình
  trên bản đồ"; trước V26-69 các tòa nhà chủ đề đứng chung trên "Phố giao tiếp" — cổng và biển hiệu "Phố giao tiếp" đã
  bỏ. **Hướng (V26-81, V26-87):** mọi công trình điểm nhấn quay mặt tiền, cửa và sân trước về phía nam, về phía người
  xem, để thấy rõ kiến trúc — trừ "Nhà hàng" (#8) quay về phía đông, về phía công viên (khu đất của nó ở phía tây bắc
  công viên); V26-76 từng xoay mọi công trình về phía trung tâm, V26-81 bỏ. Nhân vật tới nơi quay về phía cửa và khi quay
  lại từ màn hình của công trình thì quay lưng về cửa (AC-12.2, AC-12.6) theo đúng hướng đó. "Bệnh viện & nhà thuốc" có
  mặt bằng lớn nhất, "Nhà sinh hoạt cộng đồng" có mái cao nhất thị trấn. Hình của #7 – #14 thuộc 021 / 022 §7.
- **Tiện ích công cộng** (V26-69, V26-71, V26-83) — cảnh trang trí thay 11 ô nhà, không có tên lơ lửng, không chọn được,
  không có trong danh sách tương đương, phần cứng (nhà, xe, thiết bị sân chơi…) là vật cản, phần sân / lối đi là mặt đi
  được: **quảng trường tháp đồng hồ** phía tây công viên (từ V26-83 tháp lớn kiểu Victoria cao gấp đôi tháp cũ: bệ đá
  bậc, tầng trệt màu kem có cửa vòm mỗi mặt, thân gạch có trụ góc bằng đá và cửa sổ vòm cao, ban công lan can với bốn
  chóp vàng, mặt đồng hồ viền vàng trên nền navy, tầng chuông mở có chuông, mái chóp lợp đá đen, chóp vàng và chong chóng
  gió; vòng hoa quanh tháp, ghế và đèn ở vòng ngoài); **hai vườn hoa** ở góc tây bắc và góc đông nam thị trấn (đài phun
  nước, lối đi chéo, hàng rào cây, bồn hoa); **sân chơi** và **sân bóng rổ** phía nam công viên; **bến xe buýt** (3 xe
  buýt, mái che "BẾN XE BUÝT") và **bãi đỗ xe** phía nam, cạnh đường ra ngoại ô; **thư viện** "THƯ VIỆN" và **trường học**
  "TRƯỜNG HỌC" (sân trường, cột cờ) ở phía bắc; **đội cứu hỏa** "CỨU HỎA 114" (tháp tập, xe cứu hỏa) ở phía đông; **công
  an** "CÔNG AN" (xe công an, cột cờ) ở phía tây; và **4 nhà chờ xe buýt** ở mép sau vỉa hè. Cột cờ của trường học, công
  an và Nhà sinh hoạt cộng đồng mang quốc kỳ Việt Nam (giả định của V26-69).
- **Đồ vật trên phố** (V26-76 – V26-80, V26-82, V26-88; AC-4.10) — ở trung tâm thị trấn: mỗi ngã tư bốn nhánh (có vạch
  qua đường ở cả bốn nhánh) có **một đèn giao thông** ở góc không thuộc công viên, cần đèn vươn ra trên lòng đường, và một
  cột đèn đường ở góc đối diện (tối đa 8 đèn giao thông); các ngã ba quanh công viên có cột đèn đường thay đèn giao
  thông; các ngã ba còn lại của trung tâm có **một cặp biển báo** tiếng Việt ở hai góc đối nhau (dừng lại / người đi bộ
  qua đường, giới hạn tốc độ 30 / cấm đỗ xe, đường một chiều / người đi bộ qua đường). Cột đèn đường và bồn cây xen
  nhau dọc vỉa hè của trung tâm, nhưng **không có cột đèn đường** trên vỉa hè của công viên, ở các góc của công viên hay
  cạnh các chậu tre trước "Nhà hàng" (sân trước của Nhà hàng chỉ có đèn đá — V26-88); trong công viên đèn dọc lối đi
  vòng chỉ còn một nửa (cách một cây một) và ba đèn sau ghế băng của quảng trường (V26-80). **Đã bỏ:** cây ven đường
  (V26-76 → V26-77) và hành lang có mái quanh công viên (V26-76 → V26-78 → V26-82); hàng rào cây có lối vào và trụ đèn ở
  bốn lối vào của công viên giữ nguyên. Mọi đồ vật trên phố là vật cản và không chắn đường tới cửa của công trình nào.
- **Kiểu nhà** (V26-47) — hai nhà trang trí thuộc hai kiểu khác nhau khi khác nhau ở ít nhất 2 trong các đặc điểm: hình
  và kích thước mặt bằng, số tầng, kiểu mái, màu hoặc chất liệu tường, kiểu cửa sổ, ban công / hiên — trong đó ít nhất 1
  là mặt bằng, số tầng hoặc kiểu mái (chỉ đổi màu không tạo ra kiểu mới). Gợi ý thiết kế, không phải tiêu chí kiểm thử:
  nhà hai tầng mái dốc; nhà một tầng mái bốn dốc; nhà phố hẹp ba tầng có ban công; nhà mái bằng có lan can và cây trên
  sân thượng; nhà có tháp góc mái chóp; nhà gạch có cửa hiệu mái hiên; nhà khung gỗ lộ; biệt thự nhỏ có hiên cột; nhà
  mái mansard có cửa sổ mái. Vẫn dựng bằng hình khối, không tải mô hình 3D từ ngoài (NFR-1).
- **Mặt đi được** (V26-48: **mọi chỗ trên mặt đất tới mép bìa rừng**, theo người dùng; trước đó chỉ các con phố quanh
  công viên và Khu trò chơi và không có cỏ) — gồm: lòng đường, vỉa hè, vạch qua đường của mọi con phố; trong công viên
  trung tâm: quảng trường (trừ đài phun nước), các lối đi lát đá, cầu gỗ, bốn lối vào và **bãi cỏ**; trong Khu trò chơi:
  sân lát gạch và cổng vòm; **sân sau, vườn và mảng cỏ** trong các ô phố có nhà; **bãi cỏ quanh thị trấn** tới mép bìa
  rừng; (V26-95) **sân trước** của các công trình điểm nhấn, phần sân / lối đi của các tiện ích công cộng, bốn con đường
  xuyên rừng ("Đường ra ngoại ô", "Đường lên chùa", "Đường vào trang trại", từ V26-107 "đường làng") và phần đi được của
  bốn vùng ngoại ô (022, 024 §7; ở trang trại: con đường, sân trại và hai bờ ruộng lớn; V26-107: bãi cỏ của ngoại ô phía
  bắc và của thung lũng phía bắc trang trại, lối đất của bản làng, 4 cây cầu qua sông). Không gồm (vật cản): tòa nhà và nhà trang trí, chòi nghỉ mát, vòng quay ngựa gỗ, đài phun nước, nước (trừ cầu gỗ
  bắc qua; V26-107: sông, hồ và thác, trừ 4 cây cầu), núi (V26-107), cây (thân và tán sát đất), bồn hoa, hàng rào cây, hàng rào và lan can (kể cả của công viên và Khu trò chơi —
  vào công viên qua bốn lối vào, vào lô qua cổng vòm hoặc phía mở ra phố), cột đèn, đèn giao thông, biển báo, ghế băng,
  bồn cây, nhà chờ xe buýt, phần cứng của tiện ích công cộng và ngoại ô (nhà, xe, thiết bị, ruộng lúa ngập nước…), các
  dải rừng ngăn, bìa rừng. Phần
  đất bị vật cản bao kín hoàn toàn (ví dụ một sân sau mà nhà bao kín bốn phía) không thuộc mặt đi được. Mọi điểm của mặt
  đi được nối liền với nhau (không có chỗ bị cô lập) và điểm trước cửa của mỗi công trình nằm trên mặt đi được. **Điểm
  xuất phát** là một điểm cố định của quảng trường giữa công viên trung tâm, cạnh đài phun nước (không đổi ở V26-48;
  AC-12.7: 3 – 8 giây tới cửa xa nhất trong số #1 – #7; từ V26-95 các công trình #8 – #19 có giới hạn riêng ở cột "Vị
  trí" của bảng "Công trình trên bản đồ"; đi tới bìa rừng có thể lâu hơn, không giới hạn thời gian).
- **Điểm đến chỉ đường** (V26-48; V26-49; V26-50; V26-69, V26-70, V26-90 – V26-93, V26-100; 021 AC-2.5, 022 REQ-24, 024
  AC-3.1) — một dòng của menu "Chỉ đường" (REQ-14) hay của một menu con (AC-14.10). Có hai loại dòng:
  - **dòng điểm đến** — **tên ngắn** (bên trái), **biểu tượng 3D** (sát mép phải của menu — V26-92; không lề phải từ
    V26-100), **điểm đích** (một điểm của mặt đi được — đích của nhân vật theo AC-15.1) và **loại** (công trình hay địa
    điểm — quyết định việc làm nổi bật khi đi tới và việc quay về phía cửa khi tới nơi, AC-15.1, AC-15.3, AC-15.5);
  - **dòng nhóm** (V26-90, V26-91; bố cục V26-100) — xếp giống dòng điểm đến: một **mũi tên chỉ sang trái ‹** sát mép
    trái (về phía menu con mở bên cạnh menu), **tên nhóm**, rồi **biểu tượng 3D** sát mép phải; khi menu con của nó đang
    mở, dòng được tô sáng (nền tối hơn các dòng khác) và mũi tên chuyển màu xanh lá; không có điểm đích, chọn nó chỉ mở /
    đóng **menu con** của nó (AC-14.10 – AC-14.12). Có hai nhóm: "Công viên" và "Giao tiếp". Bố cục V26-94 (biểu tượng
    bên trái, tên, mũi tên chỉ sang phải) bị V26-100 thu hồi.

  Cố định, giống nhau cho mọi HV và workspace. Từ V26-50 menu **không có nhãn hay ổ khóa** nào. **Bảng "Điểm đến chỉ
  đường" (nguyên văn — AC-14.2, AC-14.7, AC-14.10, AC-15.1, NFR-10; thứ tự = thứ tự trong menu; dòng "n.m" là dòng thứ m
  của menu con của dòng nhóm n):**

  | # | Tên ngắn (nguyên văn) | Loại dòng | Biểu tượng 3D (địa điểm trong hình) | Điểm đích của nhân vật | Loại — làm nổi bật khi đi tới |
  |---|-----------------------|-----------|-------------------------------------|------------------------|-------------------------------|
  | 1 | Khu trò chơi | Điểm đến | Lô Khu trò chơi: cổng vòm mang biển hiệu "Khu trò chơi" cùng các tòa nhà trò chơi của lô phía sau cổng (ít nhất 2 tòa), như trên bản đồ | Điểm giữa cổng vòm của Khu trò chơi | Địa điểm — không làm nổi bật công trình nào |
  | 2 | Cửa hàng | Điểm đến | Cửa hiệu #3 "Cửa hàng" cạnh Khu trò chơi | Điểm trước cửa của công trình #3 | Công trình — làm nổi bật "Cửa hàng" (AC-4.5); tới nơi quay về phía cửa |
  | 3 | Công viên | Nhóm | Toàn bộ công viên trung tâm với đài phun nước | — (mở menu con 3.1 – 3.3) | — |
  | 3.1 | Quảng trường | Điểm đến | Quảng trường lát đá với đài phun nước nhiều tầng | Điểm xuất phát (mục "Mặt đi được") | Địa điểm — không |
  | 3.2 | Hồ và cầu gỗ | Điểm đến | Hồ hoa súng và cầu gỗ bắc qua | Điểm giữa mặt cầu gỗ | Địa điểm — không |
  | 3.3 | Chòi nghỉ mát | Điểm đến | Chòi nghỉ mát | Điểm của mặt đi được gần tâm chòi nghỉ mát nhất | Địa điểm — không |
  | 4 | Số may mắn | Điểm đến | Công trình #7 "Cửa hàng số may mắn" (021) | Điểm trước cửa của #7 | Công trình — làm nổi bật #7; tới nơi quay về phía cửa |
  | 5 | Giao tiếp | Nhóm | Công trình #8 "Nhà hàng" | — (mở menu con 5.1 – 5.9) | — |
  | 5.1 – 5.7 | Nhà hàng, Khách sạn, Siêu thị & chợ, Trà sữa & cà phê, Đi lại & hỏi đường, Bệnh viện & nhà thuốc, Ngân hàng & bưu điện (tên chủ đề 1 – 7 của 022, theo thứ tự đó) | Điểm đến | Chính tòa nhà chủ đề đó (#8 – #14) | Điểm trước cửa của tòa nhà đó | Công trình — làm nổi bật tòa nhà đó; tới nơi quay về phía cửa |
  | 5.8 | Ga tàu | Điểm đến | Công trình #16 "Ga tàu" với sân ga và đoàn tàu | Điểm trước cửa của #16 | Công trình — như 5.1 |
  | 5.9 | Sân bay | Điểm đến | Công trình #15 "Sân bay" với sân đỗ và máy bay | Điểm trước cửa của #15 | Công trình — như 5.1 |
  | 6 | Chùa | Điểm đến | Công trình #17 "Chùa" (cổng và chánh điện — 024) | Điểm trước cửa của #17 | Công trình — như 5.1 |
  | 7 | Nhà sinh hoạt cộng đồng | Điểm đến | Công trình #18 | Điểm trước cửa của #18 | Công trình — như 5.1 (AC-4.8) |
  | 8 | Trang trại bò sữa | Điểm đến | Nhà kho đỏ của trang trại (#19) | Điểm trước cửa kho của #19 | Công trình — như 5.1 (AC-4.8) |

  V26-50 gộp 5 dòng tòa nhà trò chơi / "Sắp ra mắt" và dòng "Cổng Khu trò chơi" thành dòng #1 **"Khu trò chơi"** (cùng
  chữ với biển hiệu của lô), với điểm đích của dòng "Cổng Khu trò chơi" cũ. Để vào một trò chơi, HV chạm tòa nhà của nó
  trong lô (đi tới cửa rồi vào — AC-12.6) hoặc dùng danh sách tương đương (AC-11.1). **V26-90** gộp "Quảng trường", "Hồ
  và cầu gỗ", "Chòi nghỉ mát" vào nhóm "Công viên" và đưa "Ga tàu", "Sân bay" (trước là dòng chính) vào nhóm "Giao tiếp"
  — các dòng con đi đúng như trước; **V26-69** thay dòng "Phố giao tiếp" (021 / 022: dòng #7) bằng nhóm "Giao tiếp" và
  thêm "Nhà sinh hoạt cộng đồng"; **V26-70** thêm "Trang trại bò sữa". Các số thứ tự dòng mà 021 ("Số may mắn" #6), 022
  ("Sân bay" #8, "Ga tàu" #9) và 024 ("Chùa" #10) ghi trước V26-90 được thay bằng thứ tự của bảng này. Nhóm "Công viên"
  khi được yêu cầu trực tiếp (không qua menu, ví dụ một đường dẫn) cho nhân vật đi tới điểm xuất phát như "Quảng
  trường"; nhóm "Giao tiếp" khi được yêu cầu trực tiếp (một "Đi tới" "Phố giao tiếp" đã lưu của 023) đi tới cửa "Khách
  sạn" — hai trường hợp này không có trong menu. **Tên đọc được** của mỗi dòng = tên ngắn; biểu tượng 3D không được đọc
  riêng. **Vị trí đọc được** (AC-14.4, AC-14.12; 2026-12-04, sửa lỗi QA 024 TC-019): mỗi dòng mang vị trí "k / n" trong
  chính menu hay menu con của nó (n = số dòng của menu đó, ví dụ "Chùa" là 6 / 8 của menu chính; trên điện thoại dòng
  "Quay lại · {tên nhóm}" là dòng 1 của menu con). **Mô tả ngắn không hiển thị trong menu** (V26-49): danh sách tương
  đương (AC-11.1) vẫn dùng mô tả ngắn của bảng "Công trình trên bản đồ" và vẫn có nhãn "Sắp ra mắt" / "Đang chơi dở"; tên lơ lửng vẫn có nhãn
  "Đang chơi dở" (AC-4.4). Nhà trang trí, tiện ích công cộng, ô phố, con phố, từng tòa nhà trò chơi hay HV khác không
  phải điểm đến.
- **Biểu tượng 3D địa điểm** (V26-49, theo người dùng: "từng item là icon 3D địa điểm"; V26-50: "hình các item địa điểm
  phải nét hơn") — một hình vuông nhỏ vẽ từ chính bản đồ 3D của S26: cùng hình khối, màu, ánh sáng và hướng nhìn chéo từ
  trên xuống như bản đồ, khung hình lấy đúng địa điểm ở cột "Biểu tượng 3D" của bảng trên và bám sát nó — phần hình của
  địa điểm trải ≥ 80 % cạnh của hình vuông theo chiều ngang hoặc chiều dọc (AC-14.7); hiển thị cạnh ≥ 44 px (V26-49:
  ≥ 32 px), ảnh có cạnh ≥ 2 lần cạnh hiển thị tính bằng điểm ảnh thiết bị (≥ 88 px ở tỷ lệ điểm ảnh 1, ≥ 176 px ở tỷ lệ 2
  — NFR-10) nên nét trên màn hình mật độ cao; không có nhân vật (của HV hay của HV khác), dấu đích, tên lơ lửng hay vầng
  sáng làm nổi bật; là hình tĩnh (không xoay, không chuyển động); giống nhau cho mọi HV và workspace; tới khi sẵn sàng là
  một hình giữ chỗ trung tính cùng cỡ (AC-14.8). Không có trên màn hình lỗi 3D (AC-11.7). Từ V26-90 mọi dòng
  của menu và menu con đều có biểu tượng, kể cả hai dòng nhóm ("Công viên": toàn bộ công viên; "Giao tiếp": "Nhà hàng").
- **Kiểu giọt nước trong suốt** (V26-49, theo người dùng: "trong suốt theo style chibi giọt nước"; từ V26-100 chỉ còn
  cho bốn nút) — kiểu của bốn nút tròn "Phóng to", "Thu nhỏ", "Về nhân vật", "Chỉ đường" (REQ-16), cùng kiểu với các nút
  tròn chat của 020 (020 §7): nền bán trong suốt pha sẵn màu — từ V26-99 không làm nhòe phần bản đồ phía sau (hiệu ứng
  làm nhòe đè lên hình 3D đang chạy rất tốn trên điện thoại) —, viền tối mảnh (V26-105 theo V26-104 của 020; trước: "viền
  sáng mảnh") và một vệt sáng mảnh phía trong mép trên, nút hình tròn. **Độ đục** =
  mức che phủ của một nền (0 % trong suốt hoàn toàn, 100 % che hết phía sau); **độ đục tổng** ở một điểm = mức che phủ
  của mọi lớp nằm giữa bản đồ và người xem ở điểm đó: ≤ 70 % ở mọi điểm của nút. Tương phản đo trên màu thực tế ngay sau
  chữ / biểu tượng / viền trong trường hợp xấu nhất (bản đồ toàn đen hoặc toàn trắng phía sau): chữ ≥ 4,5:1 (kể cả chữ
  của menu "Chỉ đường"); biểu tượng và viền của bốn nút tròn ≥ 3:1 (AC-16.2). Thiết bị yêu cầu giảm độ trong suốt, tăng
  tương phản hoặc tương phản cao → nền đục ≥ 95 % (AC-16.3). **Không thuộc** kiểu này (giữ như trước): thanh trên, góc
  số dư và "Lịch sử xu", tên lơ lửng, dấu đích, màn hình đang tải, màn hình lỗi 3D và S27; menu "Chỉ đường" theo kiểu
  khung tối (mục sau). Màu, vệt sáng cụ thể thuộc thiết kế (`docs/design/DESIGN.md`), không phải tiêu chí kiểm thử ngoài
  các con số trên.
- **Kiểu khung tối của menu** (V26-100, theo chủ dự án: "chỉnh prototype giống với khung nhiệm vụ hằng ngày luôn",
  "Remove padding right của popup bản đồ") — kiểu của menu "Chỉ đường" và hai menu con của nó (AC-16.5), giống bảng
  "Nhiệm vụ hằng ngày" của 023 (023 AC-7.1), tức kiểu bảng chat của 020: một khung tối mờ bo góc 24 px, nền pha sẵn màu
  độ đục 65 – 75 % (chủ dự án: ≈ 70 %), không làm nhòe bản đồ phía sau, để bản đồ vẫn nhận ra được qua nó; viền ngoài là
  đường sáng mảnh 1 px; chữ trắng (tương phản ≥ 4,5:1 cả khi phía sau là nền thử toàn trắng — AC-16.2); một đường phân
  cách mảnh màu sáng giữa hai dòng liền nhau (chạm vào đường đó là chạm vào dòng — AC-16.4); vòng tiêu điểm bàn phím xanh
  lá; dòng nhóm đang mở menu con có nền tối hơn và mũi tên xanh lá; **không có lề phải** — biểu tượng 3D chạm mép trong
  của viền phải. Thiết bị yêu cầu giảm độ trong suốt, tăng tương phản hoặc tương phản cao → khung đục 97 % (AC-16.3),
  viền sáng rõ hơn khi tăng tương phản; bố cục, kích thước và chức năng không đổi. Chiều cao dòng (44 px), chiều rộng
  (≤ 280 px), vị trí gắn với nút, thứ tự dòng, cuộn không thanh cuộn và bàn phím như trước (REQ-14, NFR-10). **Viền
  ngoài xám nhạt của V26-50** ("bỏ border màu đen bên ngoài, thay bằng màu xám nhạt": 1 – 2 px, 1,1:1 – 2:1 trên nền
  trắng) **bị V26-100 thay**; viền vẫn không phải đạt 3:1 — menu được nhận ra nhờ khung tối và các dòng có chữ.
- **Nhân vật trên bản đồ** — nhân vật của HV (011) đứng hoặc đi trên mặt đi được; vị trí, đích, dấu đích và hành động
  công trình đang chờ (chỉ khi đích đặt bằng cách chạm công trình — AC-12.6; chọn trong "Chỉ đường" không có hành động
  chờ — AC-15.3) chỉ tồn tại trong lần mở S26 đó, không lưu ở đâu (AC-12.2); tốc độ đi cố định (AC-12.7).
- **Sảnh chờ** — trạng thái trước khi vào một trò chơi: trò chơi, cài đặt đang chọn (cấp HSK, âm thanh tùy trò chơi).
  Cài đặt "Âm thanh" lưu trên từng thiết bị; "Cấp HSK" theo quy tắc của 017. "Chế độ chơi" ("3D" / "Chế độ đơn giản") bị
  bỏ ở V26-96: lựa chọn cũ còn lưu trên thiết bị không được đọc, mọi lượt chạy bắt đầu từ sảnh chờ là lượt 3D.
- **Màn hình lỗi 3D** (V26-96, AC-11.7 – AC-11.9; sửa V26-99, AC-11.10 – AC-11.12) — thay phần 3D của S26 (bản đồ) hay
  toàn bộ S27 khi hình 3D không chạy được và việc khôi phục không thành: thiết bị không hiển thị được hình 3D, phần 3D vẫn
  không tải được sau 2 lần thử lại (0,5 giây, 1,5 giây) và một lần trang tự tải lại, cảnh 3D gặp lỗi khi dựng hay ngữ cảnh
  3D đã mất không trở lại trong 3 giây (trong lúc chờ S26 hiện "Đang tải lại hình…" từ giây thứ 1). Gồm một khung xương (skeleton) của phần bị thay, tiêu đề "Không tải được hình 3D", dòng
  "Thiết bị hoặc kết nối mạng của bạn chưa hiển thị được phần này. Hãy kiểm tra kết nối rồi mở lại sau." và nút "Về trang
  chủ" (mở S01). Trên S26 thanh trên vẫn còn (tiêu đề, "Quay lại", số dư, "Lịch sử xu"); trên S27 không có bảng sảnh chờ.
  Không có bản 2D, không "Thử lại", không tự thử lại sau khi màn hình đã hiện; HV mở lại màn hình (hay tải lại trang) thì
  hình 3D được thử lại từ đầu. Mỗi lần hiện được ghi nhận một lần kèm lý do và loại thiết bị, không có dữ liệu cá nhân
  (AC-11.12). Bản 3D chạy chậm **không** phải lỗi: chỉ chất lượng hình được hạ theo AC-11.6. Nền đục, không theo
  kiểu giọt nước (mục "Kiểu giọt nước trong suốt").
- **Chất lượng hình** (V26-99, AC-11.6, NFR-9) — các bậc của bản đồ S26 (và của nhân vật 3D của sảnh chờ), hạ một bậc
  sau 3 giây chậm liên tục, nâng một bậc sau 10 giây mượt liên tục; bậc trùng nhau trên một thiết bị được gộp (ví dụ
  tỷ lệ điểm ảnh 1 chỉ có 3 bậc):

  | Bậc | Độ phân giải vẽ (× kích thước cửa sổ) | Bóng đổ | Chuyển động trang trí |
  |-----|----------------------------------------|---------|------------------------|
  | 1 | tỷ lệ điểm ảnh của thiết bị, tối đa 2 | đầy đủ | 30 khung hình/giây |
  | 2 | tối đa 1,5 | đầy đủ | 30 khung hình/giây |
  | 3 | tối đa 1,25 | một nửa độ chi tiết | 30 khung hình/giây |
  | 4 | 1 | một nửa độ chi tiết | 20 khung hình/giây |

  Ở mọi bậc: chuyển động trang trí, chuyển động chờ, việc đi bộ (cả nhân vật của HV khác — 020), chữ và nút ở độ phân
  giải đầy đủ, mọi chức năng; không thông báo. Giảm chuyển động (AC-11.5) là lựa chọn của người dùng, không phải một bậc.
- **Lần dạo Giải trí** (V26-99, AC-4.12, ADR-0014) — từ lúc HV mở S26 tới lúc HV mở một màn hình không thuộc khu Giải trí.
  Thuộc khu Giải trí: S26 và các màn hình mở từ nó — S27, S23, S24, S25 (017, 018), S28 (021), S31 (022, kể cả đường dẫn cũ
  S29 / S30), S32 (024) — và đường dẫn cũ S22. Rời lần dạo: mở S01, S13 hay bất kỳ màn hình HV / GV nào khác, đăng xuất,
  hoặc trang bị ẩn (chạy nền) quá 60 giây liên tục trong lúc một màn hình con đang mở. Trong lần dạo bản đồ đã dựng được
  giữ lại, nên quay lại S26 không phải dựng lại; nhân vật, đích, góc nhìn vẫn đặt lại như một lần mở S26 (AC-12.2, AC-4.3),
  HV vẫn rời và vào lại thành phố của 020 như trước, và việc giữ bản đồ không thay đổi gì HV thấy ngoài thời gian.
- **Tên lơ lửng** (V26-47; sửa 2026-12-04 khi sửa lỗi QA TC-058, TC-078) — viên chữ tối nhỏ (chữ ≥ 14 px) thẳng phía
  trên công trình, nằm trong một **vùng chạm vô hình cao 46 px** (≥ 44 px của NFR-4); tên được nâng theo AC-4.6 bằng cả
  vùng chạm đó. Tên có vùng chạm lọt vào dải thanh trên, đè một nút tròn (bốn nút bản đồ, "Nhiệm vụ" của 023, nút tròn chat
  và dòng "Đang online" của 020) hay bị mép cửa sổ cắt thì bị ẩn (AC-4.11) và không đẩy tên khác lên; tiêu điểm bàn phím
  trên mục của nó làm nó hiện lại (AC-11.2).
- **Câu chữ mới của V26-45 (nguyên văn):** nút "Về nhân vật" (AC-13.3, AC-13.4); dòng "Không tải được nhân vật của bạn.
  Đang dùng nhân vật mặc định." (AC-12.10).
- **Câu chữ mới của V26-48 (nguyên văn):** nút "Chỉ đường" (AC-14.1); tiêu đề bảng "Chỉ đường" và nút "Đóng" (AC-14.2);
  tên và mô tả ngắn của điểm đến #7 – #10 (bảng "Điểm đến chỉ đường" ở trên). *Tiêu đề, nút "Đóng" và mô tả của #7 –
  #10 bỏ ở V26-49; tên "Cổng Khu trò chơi" bỏ ở V26-50.*
- **Câu chữ của V26-49 (nguyên văn):** tên đọc được và chú thích "Chỉ đường" của nút tròn (AC-14.1); tên ngắn của 10
  dòng menu (bảng "Điểm đến chỉ đường" ở trên — #7 "Quảng trường"); nhãn "Đang chơi dở" ở dòng #2 (AC-14.2). *Từ V26-50
  menu có 5 dòng, không nhãn.*
- **Câu chữ của V26-50 (nguyên văn):** tên ngắn của 5 dòng menu "Khu trò chơi", "Cửa hàng", "Quảng trường", "Hồ và cầu
  gỗ", "Chòi nghỉ mát" (bảng "Điểm đến chỉ đường" ở trên; "Khu trò chơi" cùng chữ với biển hiệu của lô). *Từ V26-90
  ba dòng sau ở menu con "Công viên"; menu có 8 dòng chính.*
- **Câu chữ của V26-95 (nguyên văn):** dòng màn hình đang tải "Đang tải Giải trí…" (AC-4.7); tên lơ lửng và mô tả ngắn
  của #18 "Nhà sinh hoạt cộng đồng" và #19 "Trang trại bò sữa" (bảng "Công trình trên bản đồ"); tên ngắn các dòng mới
  của menu "Chỉ đường": "Công viên", "Giao tiếp", "Nhà sinh hoạt cộng đồng", "Trang trại bò sữa" (cùng "Số may mắn" của
  021, "Chùa" của 024, tên các chủ đề và "Ga tàu", "Sân bay" của 022); dòng đầu của menu con trên điện thoại "Quay lại ·
  {tên nhóm}" (AC-14.11); biển hiệu trên bản đồ "NHÀ SINH HOẠT CỘNG ĐỒNG", "TRANG TRẠI BÒ SỮA", "BẾN XE BUÝT", "THƯ
  VIỆN", "TRƯỜNG HỌC", "CỨU HỎA 114", "CÔNG AN" (§7 — chỉ là hình, không đọc cho trình đọc màn hình).
- **Màn hình đang tải "Giải trí"** (V26-93; AC-4.7) — chỉ khi thiết bị hiển thị được hình 3D, lúc S26 vừa mở: nền màu
  trời của thành phố, vòng xoay chờ (đứng yên khi giảm chuyển động), dòng "Đang tải Giải trí…" (vai trò trạng thái, đọc
  cho trình đọc màn hình), che cả S26 kể cả thanh trên tới khi khung hình đầu tiên của bản đồ hiện trên màn hình, rồi
  đóng ngay, không mờ dần kéo dài (2026-12-04, sửa lỗi QA TC-099); không có nút nào. Khác màn hình đang tải của trò chơi
  (AC-7.1, có "Quay lại bản đồ" khi lỗi). Nếu phần 3D của bản đồ không tải được hay gặp lỗi thì màn hình lỗi 3D thay ngay
  (AC-11.7; V26-96 — trước đó là bản 2D).
- **Câu chữ của V26-96 (nguyên văn):** "Không tải được hình 3D", "Thiết bị hoặc kết nối mạng của bạn chưa hiển thị được
  phần này. Hãy kiểm tra kết nối rồi mở lại sau.", "Về trang chủ" (AC-11.7 – AC-11.9; cùng câu chữ trên mọi màn hình
  Giải trí của 017, 018, 020 – 024). Bỏ: "Thiết bị của bạn không hiển thị được bản đồ 3D. Bạn vẫn dùng được đầy đủ."
  (AC-11.3 cũ), "Thiết bị của bạn không chạy được trò chơi 3D. Hãy dùng Chế độ đơn giản." (AC-9.4 cũ), "Chế độ chơi",
  "3D", "Chế độ đơn giản" (AC-9.1 cũ).
- Tham chiếu (không thuộc module này): ví xu, "Lịch sử xu", giới hạn ngày, trò chạy, Cửa hàng (017); lượt AI là triệu phú
  và nhãn "Đang chơi dở" (018); nhân vật chibi (011); tài khoản, khóa, xóa (001); HV khác, trò chuyện riêng, Kênh chung
  trên S26 (020); nút tròn "Nhiệm vụ" và hộp "Nhiệm vụ hôm nay" trên S26 (023); hình, tên, mô tả và màn hình của #7
  (021), #8 – #16 (022), #17 (024).

## 8. Edge Cases & Error Handling

- HV mở S26 bằng đường dẫn đã lưu tới S22: mở S26 (AC-3.2). Bấm "Về Trò chơi" sau một lượt chạy hay lượt 018: S26
  (AC-3.2), tiêu điểm theo NFR-6.
- Chạm nhanh hai công trình liên tiếp: khi nhân vật còn đang đi, công trình chạm sau thay đích (AC-12.8); khi màn hình
  đang tải đã hiện, lần chạm sau bị bỏ qua (AC-7.3).
- Mạng chậm: màn hình đang tải hiển thị tới khi sảnh chờ sẵn sàng; quá 15 giây → "Không tải được …" + "Thử lại" /
  "Quay lại bản đồ" (AC-7.2). Mạng nhanh: màn hình đang tải vẫn hiện ít nhất 600 ms (AC-7.1).
- Số dư không tải được: góc số dư báo lỗi, bản đồ vẫn dùng được (AC-6.4); sảnh chờ không tải được số dư: "Vào chơi" tắt
  tới khi tải được (AC-8.7).
- Kéo bắt đầu trên công trình: chỉ dịch bản đồ (AC-5.5). Rung tay khi chạm (≤ 10 px): vẫn là chạm (AC-5.4).
- Phóng to tối đa rồi chụm tiếp / thu nhỏ tối thiểu rồi cuộn tiếp: không đổi, nút tương ứng bị tắt (AC-5.2, AC-5.3).
  Xoay điện thoại hay đổi cỡ cửa sổ: giữ trong giới hạn của AC-5.1, AC-5.2.
- **Không có 3D (V26-96; sửa V26-99):** thiết bị không có 3D, phần 3D vẫn không tải được sau 2 lần thử lại và một lần
  trang tự tải lại (mạng yếu, chặn tải — AC-11.11) hay cảnh 3D lỗi khi dựng →
  S26: thanh trên + màn hình lỗi 3D, không màn hình đang tải "Đang tải Giải trí…" khi thiết bị không có 3D, màn hình đang
  tải được thay ngay khi phần 3D lỗi lúc đang tải (AC-4.7, AC-11.7); S27 (kể cả mở thẳng bằng đường dẫn hay từ "Vào chơi"
  của S26): màn hình lỗi 3D thay cả sảnh chờ (AC-11.8). Mất ngữ cảnh 3D khi HV đang dùng bản đồ (nhân vật đang đi, menu
  "Chỉ đường" hay "Lịch sử xu" đang mở) → từ giây thứ 1 dòng "Đang tải lại hình…"; ngữ cảnh trở lại trong 3 giây → dòng
  biến mất, cảnh vẽ lại, menu vẫn mở, nhân vật vẫn đi tới đích và hành động đang chờ vẫn còn (AC-11.10); không trở lại
  trong 3 giây → bản đồ, nhân vật, menu, lớp thành phố 020 và nút "Nhiệm vụ" 023 biến mất cùng lúc, màn hình lỗi 3D thay
  vào (AC-11.7, NFR-8); "Lịch sử xu" (nằm trên thanh trên) vẫn mở / đóng được; không có
  hành động công trình nào được thực hiện về sau. Trên màn hình lỗi 3D: không "Thử lại"; "Về trang chủ" → S01 (AC-11.9);
  "Quay lại" của S26 vẫn theo AC-1.3; thao tác quay lại của trình duyệt / điện thoại trên S27 lỗi vẫn theo AC-8.5. Mở lại S26 / S27 sau đó
  (hay tải lại trang) → hình 3D được thử lại từ đầu; thành công thì mọi thứ bình thường. Số dư không tải được cùng lúc
  với lỗi 3D → thanh trên báo "Không tải được số dư." + "Thử lại" như AC-6.4, màn hình lỗi 3D vẫn hiện. Bản 3D chậm
  (AC-11.6) hay giảm chuyển động (AC-11.5) không bao giờ dẫn tới màn hình lỗi 3D. "Chế độ đơn giản" của trò chạy không còn:
  lựa chọn cũ đã lưu trên thiết bị bị bỏ qua, "Vào chơi" luôn bắt đầu lượt 3D (AC-9.1, AC-9.3).
- HV có lượt 018 đang diễn ra mở S26 từ thiết bị khác: nhãn "Đang chơi dở" (AC-4.4); "Vào chơi" mở đúng lượt (AC-10.4).
  Lượt kết thúc trong lúc HV đang ở S26: nhãn biến mất ở lần mở S26 kế tiếp; S25 hiển thị kết quả theo 018.
- Số dư dưới 10 xu: sảnh chờ "AI là triệu phú" vẫn cho "Vào chơi"; S25 xử lý theo 018 (AC-3.6 của 018).
- Mọi cấp HSK thiếu từ: sảnh chờ trò chạy tắt "Vào chơi" (AC-9.5); "AI là triệu phú" theo 018 (AC-3.7 của 018).
- HV vào sảnh chờ, đổi "Âm thanh" rồi "Quay lại bản đồ" không chơi: lựa chọn vẫn được lưu (AC-8.6).
- GV mở S26 / S27 bằng đường dẫn: A05 (AC-2.3). HV mở đường dẫn sảnh chờ của trò chơi không tồn tại, của công trình
  "Sắp ra mắt" hay của Cửa hàng: A05 (AC-2.4). Người chưa đăng nhập: A01 rồi về đúng màn hình (AC-2.2).
- HV bị khóa: không đăng nhập được (001); 019 không có dữ liệu riêng nào để giữ hay xóa (cài đặt chỉ trên thiết bị).
- **Đi bộ (V26-45; sửa V26-48):** chạm vỉa hè xa → nhân vật đi vòng, không xuyên nhà hay đài phun nước (AC-12.4); chạm
  mặt hồ, cây, bồn hoa, mái một ngôi nhà trang trí → đi tới điểm đi được gần nhất (AC-12.5) — từ V26-48 chạm bãi cỏ thì
  nhân vật đi tới đúng chỗ đó; chạm đúng chỗ nhân vật đang đứng → dấu
  đích hiện rồi biến mất, nhân vật không đi. Chạm công trình khi nhân vật đã đứng trước cửa của nó → hành động ngay
  (AC-12.6).
- **Công viên và Khu trò chơi (V26-47):** chạm cầu gỗ → nhân vật đi lên cầu (mặt đi được); chạm hoa súng, chòi nghỉ mát,
  bồn hoa hay hàng rào của công viên, vòng quay ngựa gỗ, hàng rào hay biển hiệu của Khu trò chơi → đi tới điểm đi được gần
  nhất, không mở gì (AC-12.5); từ quảng trường tới phía bên kia hồ → đi vòng quanh hồ (qua lối đi hoặc, từ V26-48, qua
  bãi cỏ) hoặc qua cầu, không lội qua nước (AC-12.4). Chạm vỉa hè trước Cửa hàng → nhân vật ra khỏi công viên qua một lối vào, không trèo qua hàng
  rào. Chạm sân Khu trò chơi → đi qua cổng vòm hoặc theo phố tới sân, không trèo qua hàng rào của lô.
- **Tên lơ lửng (V26-47; sửa V26-48):** trên điện thoại, khi Khu trò chơi ở trong cửa sổ (nhất là ở mức nhỏ nhất) năm
  tên trong lô đứng sát nhau → các tên đứng sau theo thứ tự §7 được nâng cao dần, mỗi tên nối với tòa nhà của nó bằng
  đường dọc mảnh, không tên nào đè lên tên khác hay che số dư / nút (AC-4.6, NFR-4); phóng to tới khi các tên tách nhau →
  tên về ngay trên tòa nhà (AC-4.2); thu nhỏ, kéo hay xoay điện thoại → tính lại theo AC-4.6. Nhãn "Đang chơi dở" đi cùng
  tên của "AI là triệu phú" khi tên đó được nâng (AC-4.4). Từ V26-48 góc nhìn ban đầu không bắt buộc chứa tên của mọi
  công trình (AC-4.3). (2026-12-04) Tên trượt lên dải thanh trên khi góc nhìn đi theo nhân vật, tên tới chỗ cột nút tròn
  hay nút tròn chat, tên bị mép cửa sổ cắt → tên đó ẩn, chạm vào chỗ đó là chạm bản đồ phía sau (đặt đích), các tên khác
  không bị nó đẩy lên; kéo bản đồ cho tên vào hẳn trong phần bản đồ → tên hiện lại; Tab tới mục của nó → tên hiện, bản đồ
  dịch cho công trình nằm trọn (AC-4.11, AC-11.2).
- Đang đi tới "Cửa hàng" thì chạm "AI là triệu phú": chỉ "AI là triệu phú" được thực hiện khi tới nơi (AC-12.8). Đang đi
  tới một công trình thì mở "Lịch sử xu" hoặc chọn một mục của danh sách tương đương: nhân vật dừng, hành động đang chờ bị
  bỏ (AC-12.9); mục được chọn thực hiện ngay (AC-11.1).
- Kéo bản đồ khi nhân vật đang đi: nhân vật đi tiếp, góc nhìn thôi đi theo tới khi "Về nhân vật" hoặc đích mới
  (AC-13.2, AC-13.3). Phóng to / thu nhỏ khi đang đi: nhân vật đi tiếp, góc nhìn vẫn đi theo ở mức mới (AC-13.1). Xoay
  điện thoại hay đổi cỡ cửa sổ khi đang đi: nhân vật đi tiếp, giới hạn của AC-5.1, AC-5.2 tính lại.
- Giảm chuyển động (AC-11.5): chạm đích → nhân vật ở ngay đích; chạm công trình → nhân vật ở ngay trước cửa rồi hành
  động thực hiện. Thiết bị chậm (AC-11.6, V26-99): chỉ chất lượng hình giảm (độ phân giải, bóng đổ, chuyển động
  trang trí 20 khung hình/giây) — chuyển động trang trí vẫn chạy, nhân vật vẫn đi bộ có hoạt ảnh bước đi tới đích, tới
  công trình rồi mới hành động; các khung hình vẽ biểu tượng 3D của "Chỉ đường" ngay sau khi bản
  đồ hiện không làm bản đồ bị coi là chậm. Danh sách tương đương: không có đi bộ, hành động ngay (AC-11.1).
- Không tải được nhân vật đã lưu: S26 dùng nhân vật mặc định cho việc đi bộ và báo một lần, dòng báo hiện ít nhất 3 giây
  tính từ lúc màn hình đang tải "Đang tải Giải trí…" đóng — không bị màn hình đó che mất (AC-12.10); sảnh chờ dùng nhân
  vật mặc định của 011 (AC-8.2) — chỉ khi chính hình 3D của nhân vật không dựng được thì mới là màn hình lỗi 3D (AC-11.8).
  HV đổi nhân vật (011) trên thiết bị khác khi đang ở S26: nhân vật mới xuất hiện ở lần mở S26 kế tiếp.
- Mở lại S26 (từ thanh tab, S13, "Về Trò chơi" sau S23 / S25): nhân vật ở điểm xuất phát giữa quảng trường của công
  viên trung tâm; quay lại từ sảnh chờ hay Cửa hàng mở bằng công trình: trước cửa công trình đó, quay lưng về cửa — với
  trò chơi là trong Khu trò chơi hoặc trên phố cạnh lô (AC-12.2). Vị trí không được lưu giữa các lần mở.
- **Góc nhìn và mức phóng to (V26-48):** S26 mở → nhân vật ở giữa, mức 50 %, "Phóng to" và "Thu nhỏ" đều bật (AC-4.3,
  AC-5.3); công viên và Khu trò chơi có thể chỉ thấy một phần → HV thu nhỏ, kéo, chạm đất, dùng "Chỉ đường" hoặc Tab tới
  công trình trong danh sách tương đương (bản đồ tự dịch tới công trình đó — AC-11.2). Quay lại từ sảnh chờ hay Cửa hàng:
  góc nhìn ở giữa nhân vật đứng trước cửa, cùng mức 50 %. Kéo về một phía: bản đồ dịch qua phố ngoài cùng, bãi cỏ quanh
  thị trấn, dừng khi điểm giữa cửa sổ chạm mép bìa rừng (AC-5.1); thu nhỏ hết cỡ (0 %): thấy toàn bộ bản đồ và bìa rừng ở
  cả bốn phía, kéo không dịch; phóng to hết cỡ (100 %): cạnh ngắn của cửa sổ trải 9 mét bản đồ. Đổi cỡ cửa sổ hay xoay
  điện thoại: các mức của §7 tính lại theo cửa sổ mới, mức % hiện tại giữ nguyên. Ở mức nhỏ nhất góc nhìn không dịch được
  nên không đi theo nhân vật — nhân vật luôn nằm trong cửa sổ (AC-13.1).
- **Đi khắp bản đồ (V26-48):** chạm bãi cỏ trong công viên, sân sau một dãy nhà hay bãi cỏ quanh thị trấn → nhân vật đi
  tới đúng chỗ đó, vòng qua cây, bồn hoa, ghế, đèn (AC-12.3, AC-12.4); vào / ra công viên chỉ qua bốn lối vào, vào sân
  Khu trò chơi qua cổng vòm hoặc phía mở ra phố, không xuyên hàng rào cây hay hàng rào; chạm bìa rừng → đi tới điểm gần
  nhất ở mép bìa rừng, không vào rừng (AC-12.5); chạm một sân sau bị nhà bao kín → đi tới điểm đi được gần nhất ngoài sân
  đó (AC-12.5); đi từ góc này sang góc kia của bản đồ không có giới hạn thời gian — nhân vật đi hết quãng ở tốc độ của
  AC-12.7, góc nhìn đi theo suốt quãng, HV đổi đích, kéo hay chọn "Về nhân vật" bất cứ lúc nào.
- **"Chỉ đường" (V26-48; sửa V26-49, V26-50):** chọn đúng điểm đến nhân vật đang đi tới (ví dụ HV đã chạm công trình
  "Cửa hàng" rồi chọn "Cửa hàng" trong menu) → menu đóng, nhân vật đi tiếp tới cùng đích không dừng lại, hành động công
  trình đang chờ bị bỏ, góc nhìn đi theo lại (AC-15.1, AC-15.2); chọn một điểm đến khác khi đang đi → đổi đích từ vị trí
  hiện tại (AC-15.1) — ví dụ đang đi tới cửa "AI là triệu phú" (đã chạm tòa nhà) rồi chọn "Khu trò chơi" → đích mới là
  giữa cổng vòm, hành động "AI là triệu phú" đang chờ bị bỏ, không tòa nhà nào còn được làm nổi bật. Nhân vật đã đứng tại
  điểm đến (ví dụ chọn "Quảng trường" ngay khi S26 mở, hay chọn lại "Khu trò chơi" vừa tới) → menu đóng, không đi
  (AC-15.4). Tới "Cửa hàng" bằng "Chỉ đường" → đứng trước cửa, quay về cửa, không mở S24; chạm "Cửa hàng" → S24 ngay
  (AC-15.3, AC-12.6). Tới "Khu trò chơi" → đứng giữa cổng vòm, không mở màn hình đang tải, sảnh chờ hay dòng "Trò chơi này
  sắp ra mắt. Hãy quay lại sau."; HV chạm tòa nhà trò chơi muốn chơi → đi tới cửa rồi vào (AC-12.6), chạm một tòa "Sắp
  ra mắt" → đi tới cửa rồi hiện dòng thông báo (AC-7.5). Đang đi bằng "Chỉ đường" mà chạm một công trình → đích mới là
  công trình đó, hành động thực hiện khi tới nơi (AC-12.8).
- **Menu "Chỉ đường" và các lớp khác (V26-48; sửa V26-49):** mở menu không dừng việc đi, đóng menu không chọn điểm đến
  (Escape, Tab, chọn lại nút, chạm ra ngoài) giữ nguyên việc đi (AC-14.5); chạm bản đồ ngoài menu → menu đóng, nhân vật
  không đổi đích (AC-14.5); chạm khoảng trong suốt giữa hai dòng của menu → không có gì xảy ra, menu vẫn mở (AC-16.4); kéo
  bản đồ khi menu đang mở → menu đóng như chạm ra ngoài, bản đồ dịch theo AC-5.1 và góc nhìn thôi đi theo (AC-13.2).
  "Lịch sử xu" không bao giờ mở cùng lúc với menu (AC-14.6); mở "Lịch sử xu" khi nhân vật đang đi tới một điểm đến "Chỉ
  đường" → nhân vật đi tiếp vì không có hành động chờ (AC-12.9 chỉ áp dụng khi có), đóng "Lịch sử xu" → góc nhìn là góc
  nhìn đi theo hiện tại (AC-6.2). **Với module 020 (V26-49):** nút tròn chat của 020 ở góc dưới bên trái, cột nút bản đồ
  ở góc dưới bên phải; menu "Chỉ đường" nổi trên mọi bảng chat và nút tròn chat, không bị chúng che (AC-14.3); trên máy
  tính bảng chat (bên trái, rộng ≤ 400 px) không chồng lên cột nút bản đồ; trên điện thoại (≤ 430 px) bảng chat đang mở
  cao 70 % cửa sổ đè lên cột nút bản đồ (020 NFR-9) — HV thu gọn bảng chat để chọn "Chỉ đường"; chọn nút tròn chat khi
  menu đang mở → menu đóng, bảng chat mở (AC-14.5); bảng trò chuyện riêng tự mở (bên kia "Đồng ý") khi menu đang mở →
  menu vẫn mở, nằm trên bảng; hộp lời mời của 020 tới khi menu đang mở → menu đóng, hộp lời mời hiển thị theo 020
  (AC-14.6); mở hay thu gọn bảng chat không đổi mức phóng to hay góc nhìn (§7). Chọn "Đi tới" của 020 rồi chọn điểm đến
  "Chỉ đường" (hay ngược lại) → lần chọn sau thay đích (AC-15.1, AC-12.8). Chọn một mục của danh sách tương đương khi
  đang đi bằng "Chỉ đường" → hành động thực hiện ngay (AC-11.1); hành động mở màn hình khác thì S26 đóng, còn với "Sắp ra
  mắt" (chỉ hiện dòng thông báo) nhân vật đi tiếp tới điểm đến.
- **Menu "Chỉ đường" trên mọi chiều rộng và bằng bàn phím (V26-49; sửa V26-50, V26-90, V26-91):** ở 360×640, 390×844 và
  1920×1080 menu gắn cạnh nút (không trượt từ cạnh dưới), đủ 8 dòng chính, không cuộn, không thanh cuộn; ở 1920×1080
  menu rộng ≤ 280 px (NFR-10). Điện thoại cầm ngang (ví dụ 640×360) hay cửa sổ máy tính rất thấp không chứa đủ 8 dòng → menu vẫn nằm trọn
  trong cửa sổ, cuộn bằng vuốt, bánh xe chuột / bàn di chuột hay phím mũi tên (dòng có tiêu điểm luôn hiện trong menu),
  không hiện thanh cuộn; vuốt trong menu không kéo bản đồ và không chọn dòng (AC-14.9); xoay điện thoại khi menu đang
  mở → menu vẫn nằm trọn trong cửa sổ, cuộn hay không theo cỡ mới. Bàn phím: mũi tên lên ở "Khu trò chơi" → "Trang trại
  bò sữa", mũi tên xuống ở "Trang trại bò sữa" → "Khu trò chơi", Home / End; Tab → menu đóng, tiêu điểm sang phần tử kế tiếp
  sau nút "Chỉ đường", nhân vật không đi (AC-14.4, AC-14.5). HV có lượt 018 đang diễn ra → menu không có nhãn "Đang
  chơi dở" (nhãn vẫn ở tên lơ lửng — AC-4.4 — và danh sách tương đương — AC-11.1); trình đọc màn hình đọc "Khu trò chơi"
  (AC-14.2, AC-14.4).
- **Biểu tượng 3D (V26-49; sửa V26-50):** mở menu ngay khi S26 vừa mở, biểu tượng chưa sẵn sàng → hình giữ chỗ cùng cỡ,
  chọn dòng vẫn đi; biểu tượng thay vào sau đó không làm dòng nào nhảy (AC-14.8); trong ≤ 2 giây sau khi bản đồ tải xong
  mọi biểu tượng đã hiện (NFR-10). Nhân vật của HV đang đứng trước cửa "Cửa hàng" hay HV khác (020) đứng ở quảng trường
  hoặc dưới cổng vòm → biểu tượng "Cửa hàng" / "Quảng trường" / "Khu trò chơi" không có nhân vật nào (AC-14.7). Giảm
  chuyển động → biểu tượng vốn là hình tĩnh, không đổi. Hai HV của hai workspace khác nhau → cùng một bộ biểu tượng
  (AC-14.7). Mất 3D giữa chừng → màn hình lỗi 3D, nút và menu "Chỉ đường" biến mất cùng bản đồ (AC-11.7). Màn hình tỷ lệ điểm ảnh 2 (điện
  thoại, máy Retina) → ảnh mỗi biểu tượng ≥ 176 × 176 điểm ảnh, không nhòe (NFR-10); đổi tỷ lệ điểm ảnh khi S26 đang mở
  (phóng to trình duyệt, kéo cửa sổ sang màn hình khác) → không bắt buộc tạo lại biểu tượng, NFR-10 đo theo tỷ lệ lúc S26
  mở.
- **Nút tròn giọt nước và menu khung tối (V26-49; sửa V26-50, V26-100):** phía sau nút / menu là bãi cỏ sáng, mái nhà
  tối, đài phun nước hay (khi kiểm thử) nền toàn đen / toàn trắng → chữ ≥ 4,5:1 (chữ trắng của menu vẫn đạt trên nền
  toàn trắng nhờ khung tối ≈ 70 %), biểu tượng và viền của bốn nút ≥ 3:1 (AC-16.2); menu và menu con là khung tối với
  viền sáng mảnh 1 px, không còn viền xám nhạt của V26-50 — trên nền toàn đen khung gần như hòa vào nền nhưng vẫn nhận ra
  được nhờ các dòng có chữ trắng và đường phân cách (AC-16.5); biểu tượng 3D chạm mép phải của khung ở mọi dòng, kể cả
  dòng nhóm và dòng của menu con; thiết bị yêu cầu giảm độ trong suốt hay tăng tương phản → nút đục ≥ 95 %, menu đục 97 %
  (AC-16.3, AC-16.5); "Phóng to" tắt ở mức lớn nhất vẫn theo kiểu giọt nước (AC-5.3, AC-16.1);
  chạm vào phần trong suốt của một nút → nút thực hiện như chạm vào nút, nhân vật không đi (AC-16.4). Thanh trên, góc số
  dư, "Lịch sử xu", tên lơ lửng không đổi kiểu (§7).
- **Hiệu năng, lần dạo Giải trí, khôi phục 3D (V26-99):** quay lại S26 từ S27, S24, S23, S25, S28, S31 hay S32 → bản đồ
  hiện ngay (≤ 0,5 giây tầm trung), nhân vật trước cửa công trình vừa mở, góc nhìn 50 % (AC-4.12); vào S01 rồi mở lại
  "Giải trí" → màn hình đang tải và bản đồ được dựng lại (AC-4.7); để điện thoại chạy nền quá 60 giây trong lúc S27 đang
  mở rồi quay lại S26 → bản đồ dựng lại; để chạy nền khi chính S26 đang mở → bản đồ vẫn còn, mất ngữ cảnh 3D thì theo
  AC-11.10. Phần 3D lỗi một lần (mạng chập chờn) → được thử lại, HV chỉ thấy màn hình đang tải lâu hơn (AC-11.11); tệp
  cũ sau một bản phát hành → trang tự tải lại một lần rồi chạy bình thường; vẫn lỗi sau lần tải lại đó → màn hình lỗi 3D,
  không tải lại lần thứ hai. Máy chậm → độ phân giải giảm, cảnh vẫn chuyển động (AC-11.6); máy nhanh trở lại → độ nét
  tăng lại sau 10 giây mượt. Biểu tượng "Chỉ đường" chưa vẽ xong khi HV mở menu ngay lúc bản đồ vừa hiện → hình giữ chỗ
  (AC-14.8).
- **"Chỉ đường" khi giảm chuyển động, thiết bị chậm, lỗi 3D (V26-48; sửa V26-86, V26-96, V26-99):** giảm chuyển động → nhân vật ở ngay
  điểm đến, góc nhìn không trượt, không mở công trình (AC-15.5); thiết bị chậm (AC-11.6, chỉ hạ chất lượng hình) → nhân vật vẫn đi bộ tới điểm
  đến, góc nhìn đi theo (AC-15.5); màn hình lỗi 3D không có nút "Chỉ đường" (AC-11.7, AC-14.1); số
  dư không tải được không ảnh hưởng "Chỉ đường" (AC-6.4).
- **Menu con "Công viên" / "Giao tiếp" (V26-90, V26-91):** chọn "Công viên" → menu con mở bên trái menu ngang dòng đó,
  menu chính không cao thêm, nhân vật không đi; chọn "Giao tiếp" khi menu con "Công viên" đang mở → menu con "Công viên"
  đóng, menu con "Giao tiếp" mở (AC-14.10); chọn lại "Giao tiếp" → menu con đóng, menu vẫn mở; menu con dài hơn chỗ còn
  lại phía dưới dòng nhóm → menu con dịch lên để nằm trọn trong bản đồ, cửa sổ quá thấp → cuộn không thanh cuộn
  (AC-14.9). Trên điện thoại menu con phủ lên menu với "Quay lại · Giao tiếp" ở đầu; chọn dòng đó hay nhấn ← / Escape →
  menu chính hiện lại, tiêu điểm ở "Giao tiếp" (AC-14.11, AC-14.12). Chạm bản đồ khi menu con đang mở → cả hai đóng, lần
  chạm không đặt đích (AC-14.5); chạm vào menu con không đóng gì (AC-16.4); Tab trong menu con → cả hai đóng (AC-14.12).
  Chọn "Ga tàu" hay "Sân bay" trong "Giao tiếp" → nhân vật đi xuyên dải rừng phía nam theo "Đường ra ngoại ô" tới cửa,
  không mở S31; chọn "Chùa" / "Trang trại bò sữa" → đi theo con đường xuyên rừng phía tây / phía đông (AC-15.1, AC-15.3).
- **Công trình cảnh quan (V26-69, V26-70):** chạm "Nhà sinh hoạt cộng đồng" hay "Trang trại bò sữa", hay Enter trên mục
  của chúng trong danh sách tương đương → nhân vật đi tới cửa (kể cả từ bàn phím — khác các công trình khác vốn hành
  động ngay), tới nơi không có gì mở (AC-4.8); nhân vật đã đứng trước cửa → không có gì xảy ra; giảm chuyển động → nhân
  vật ở ngay trước cửa (AC-11.5). Trong danh sách tương đương hai mục này đứng sau "Chùa", nên "Chùa" là mục cuối cùng mở
  một nơi (V26-97 Q1, §7).
- **Màn hình đang tải "Giải trí" (V26-93):** mở S26 trên thiết bị có 3D → "Đang tải Giải trí…" che cả trang tới khi khung
  hình đầu tiên của bản đồ hiện, rồi đóng ngay (AC-4.7), tiêu điểm theo NFR-6; trong lúc đó "Quay lại", số dư và danh sách
  tương đương nằm dưới màn hình này; hộp "Nhiệm vụ hôm nay" (023) chỉ hiện sau đó; bản đồ không tải được hay mất 3D lúc
  đang tải → màn hình lỗi 3D ngay, không còn màn hình đang tải (AC-11.7, V26-96); thiết bị không có 3D → không có màn
  hình này. Giảm chuyển động → vòng xoay đứng yên, dòng
  chữ vẫn hiện (AC-11.5). Hệ thống không đặt thời hạn cho màn hình này (bản đồ chậm vẫn được chờ — giả định V26-95).
- **Bản đồ mở rộng (V26-95):** thu nhỏ hết cỡ → thấy toàn bộ bản đồ gồm ba vùng ngoại ô (từ V26-107 bốn) và bìa rừng quanh tất cả (§7);
  chạm dải rừng ngăn → đi tới điểm gần nhất ở mép rừng, không xuyên rừng (AC-12.5); chạm ruộng lúa ngập nước → đi tới bờ
  ruộng hay con đường gần nhất; chạm tiện ích công cộng (tháp đồng hồ, xe buýt, sân bóng…) → đi tới điểm đi được gần
  nhất, không mở gì (AC-12.5); chạm đèn giao thông hay biển báo → như mọi đồ vật trên phố (AC-12.5).
- **Đi tới Cửa hàng từ hộp "Nhân vật của tôi" (V26-105):** "Đến Cửa hàng" (011 AC-16.18; có thay đổi chưa lưu → 011
  AC-17.6 hỏi trước) → S26 mở như mọi lần (màn hình đang tải, góc nhìn ban đầu, nhân vật giữa quảng trường) → khi bản đồ
  đã hiện và không còn hộp nào mở (020 "Quy tắc trò chuyện" lần đầu vào thành phố, rồi 023 "Nhiệm vụ hôm nay" lần đầu
  trong ngày — AC-17.3) nhân vật tự đi tới cửa "Cửa hàng" như dòng "Cửa hàng" của "Chỉ đường" (AC-17.2), tới nơi không mở
  gì (AC-17.4); chạm công trình lần nữa → S24. Trong lúc đi: chạm điểm / công trình khác hay chọn điểm đến "Chỉ đường" →
  đi tới đích mới, không quay lại "Cửa hàng" (AC-18.1); mở "Lịch sử xu" hay menu "Chỉ đường" rồi đóng mà không chọn →
  vẫn đi tiếp (AC-14.5, AC-14.6); kéo bản đồ → góc nhìn thôi đi theo, nhân vật vẫn đi (AC-13.2); mất ngữ cảnh 3D rồi
  trở lại trong 3 giây → tiếp tục với nguyên trạng thái (AC-11.10); rời S26 → không đi tiếp. Giảm chuyển động → nhân vật
  được đặt ngay trước cửa (AC-17.5). Máy chậm → chỉ hạ chất lượng hình, nhân vật vẫn đi bộ (AC-11.6). Không có 3D →
  màn hình lỗi 3D, "Quay lại" về S10 với hộp đang mở (AC-18.2, AC-18.3). Tải lại trang S26 hay mở S26 bằng lối khác →
  không tự đi (AC-18.4). Không tải được nhân vật đã lưu → nhân vật mặc định vẫn đi tới cửa (AC-12.10).
- **Ngoại ô phía bắc, núi, sông và bản làng (V26-107, bố cục cuối 2026-12-10):** chạm bãi cỏ ngoại ô phía bắc từ thị trấn →
  nhân vật đi theo đường làng xuyên dải rừng ngăn phía bắc (chạm dải rừng ngăn → điểm đi được gần nhất ở mép rừng, không
  xuyên rừng — AC-12.5); chạm nước sông, hồ hay thác, sườn núi, một nhà, hàng rào, vườn hay cây của bản làng → dấu đích ở
  điểm đi được gần nhất, nhân vật đi tới đó (AC-12.5) — điểm gần nhất ở bờ bên kia sông thì nhân vật đi vòng qua cầu gần
  nhất; chạm đỉnh núi ngoài bìa rừng → như chạm bìa rừng (điểm đi được gần nhất). Từ ngoại ô phía bắc đi được sang trang
  trại qua thung lũng (không cần quay về thị trấn); chọn "Trang trại bò sữa" trong "Chỉ đường" hay chạm nhà kho → đi tới
  cửa kho như trước, ≤ 20 giây (AC-4.8, AC-12.7); HV khác của 020 cũng đi qua cầu, không qua nước hay núi (lộ trình kiểm tra
  ở hệ thống dùng chung mặt đi được). Mức nhỏ nhất → toàn bộ bản đồ mới (rộng thêm về phía bắc), bìa rừng bốn phía; kéo tới
  mép bìa rừng ở mọi phía, kể cả phía bắc mới (AC-5.1); "Về nhân vật" và góc nhìn đi theo hoạt động như mọi nơi khác trên
  bản đồ. Giảm chuyển động → nước đứng yên; máy chậm → chỉ hạ chất lượng hình (AC-11.6). Danh sách tương đương, menu "Chỉ
  đường", tên lơ lửng: không có gì mới; nhà của bản làng không làm tên lơ lửng nào bị nâng (AC-4.6). "Đi tới" một HV khác
  (020) đang đứng bên kia sông → điểm đi được gần người đó nhất, qua cầu. Mất ngữ cảnh 3D → bản đồ (kể cả núi, sông, bản
  làng) dựng lại như mọi phần khác (AC-11.10). Ở mức nhỏ nhất mới, đường băng của "Sân bay" và đường ray của "Ga tàu" vẫn
  dài ≥ 40 px ở 360×640 (022 NFR-17).

## 9. Out of Scope

- HV khác trên bản đồ, trò chuyện riêng, Kênh chung — thuộc module 020 "Thành phố trực tuyến" (V26-46); bạn bè, nhóm,
  trao đổi trang bị.
- Lưu vị trí nhân vật giữa các lần mở S26; điều khiển nhân vật bằng phím mũi tên hay cần điều khiển ảo; chạy, nhảy, ngồi
  ghế hay đi vào bên trong tòa nhà; người đi đường, xe cộ hay vật nuôi do hệ thống điều khiển.
- GV hay HV sửa bản đồ, thêm / bớt / di chuyển công trình; mở khóa công trình bằng xu; công trình theo mùa, ngày / đêm,
  thời tiết.
- (V26-47) Công viên trung tâm, chòi nghỉ mát, hồ, cầu gỗ, vòng quay ngựa gỗ, cổng hay biển hiệu Khu trò chơi là chỗ
  chọn được hay có hành động riêng (chúng chỉ là cảnh trang trí, cổng và cầu chỉ là mặt đi được); cưỡi vòng quay, đi
  thuyền, vào chòi; nhà trang trí chọn được hay vào được; HV chọn kiểu nhà hay màu nhà.
- (V26-49) Tiêu đề, nút "Đóng", mô tả hay bảng trượt từ cạnh dưới cho "Chỉ đường"; biểu tượng 3D động (xoay, chuyển
  động), có nhân vật hay riêng theo HV; biểu tượng 3D ở danh sách tương đương; kiểu giọt nước cho thanh trên,
  góc số dư, "Lịch sử xu", tên lơ lửng, dấu đích, màn hình đang tải hay S27; HV tự chỉnh độ trong suốt; chú thích cho các
  nút khác ngoài "Chỉ đường"; đổi chỗ hay kéo cột nút bản đồ.
- (V26-50) Dòng riêng cho từng tòa nhà trò chơi hay "Sắp ra mắt" trong menu "Chỉ đường" (gộp vào "Khu trò chơi"); menu
  phụ hay danh sách trò chơi mở ra sau khi tới "Khu trò chơi"; tự mở một trò chơi khi tới "Khu trò chơi"; ổ khóa, nhãn
  "Đang chơi dở" hay nhãn nào khác trong menu; thanh cuộn nhìn thấy được trong menu; viền ngoài tối / đen cho menu; tạo
  lại biểu tượng 3D khi tỷ lệ điểm ảnh đổi trong lúc S26 đang mở.
- (V26-48) Đường chỉ dẫn vẽ trên mặt đất hay mũi tên chỉ hướng; ô tìm kiếm, nhóm hay lọc trong menu "Chỉ đường"; điểm
  đến do HV tự thêm, đánh dấu yêu thích; nhà trang trí, con phố hay HV khác làm điểm đến (020 có "Đi tới"); thời gian đi
  ước tính; bản đồ thu nhỏ (minimap); tự thực hiện hành động công trình khi tới nơi bằng "Chỉ
  đường"; mở rộng thị trấn hay thêm con phố mới; đi vào trong bìa rừng hay có đường xuyên rừng; vật cản tự di chuyển.
  *(Từ 022 V26-57, 024 V26-67 và V26-70 bản đồ có ba vùng ngoại ô — từ V26-107 bốn, thêm "đường làng" phía bắc —, mỗi vùng một con đường xuyên rừng; nhóm "Công viên" /
  "Giao tiếp" có trong menu từ V26-90 — vẫn không có ô tìm kiếm hay lọc.)*
- Nhạc nền hay âm thanh trên bản đồ S26 (âm thanh chỉ là cài đặt của từng trò chơi trong sảnh chờ).
- Trò chơi mới sau công trình "Sắp ra mắt" (mỗi trò chơi mới là một module riêng); tên hay ngày ra mắt của chúng.
- Thể lệ, chọn cấp HSK và đặt cược của "AI là triệu phú" trong sảnh chờ (vẫn ở S25 — 018).
- Thay đổi luật, giới hạn xu hay giá của trò chơi và Cửa hàng (017, 018); nút giỏ hàng trên S26 / S27.
- Tệp mô hình 3D, ảnh hay âm thanh lấy từ bên ngoài cho bản đồ; sao chép ảnh tham khảo.
- Ghi nhận, thống kê hay hiển thị cho GV việc HV mở bản đồ hay sảnh chờ.
- (V26-95) Màn hình hay hoạt động ở "Nhà sinh hoạt cộng đồng", trang trại bò sữa hay các tiện ích công cộng (vào
  trong, cho bò ăn, lái máy cày, đi xe buýt…); tên lơ lửng hay điểm đến "Chỉ đường" cho tiện ích công cộng; HV chọn hướng
  của công trình; nút "Quay lại" hay thời hạn trên màn hình đang tải "Giải trí"; menu con lồng nhiều cấp (chỉ một cấp).
- (V26-96) Bản 2D của S26 / S27 dưới mọi hình thức (lưới thẻ công trình, hình 2D của nhân vật, bản đồ 2D); "Chế độ đơn
  giản" hay bất kỳ lựa chọn chế độ chơi nào của trò chạy; nút "Thử lại", tự tải lại hay tự chuyển sang chế độ khác trên
  màn hình lỗi 3D; tự chuyển sang màn hình lỗi khi bản 3D chỉ chạy chậm; chẩn đoán nguyên nhân lỗi cho HV (WebGL, mạng hay
  lỗi cảnh đều cùng một câu).
- (V26-105) Tự mở S24 khi nhân vật tới cửa "Cửa hàng" sau "Đến Cửa hàng" (giả định — chủ sản phẩm có thể đổi khi duyệt
  lại); lối tắt từ ngoài S26 tới các địa điểm khác của bản đồ (chỉ "Cửa hàng", chỉ từ hộp "Nhân vật của tôi"); biểu
  tượng giỏ hàng hay nút "Cửa hàng" ở bất kỳ đâu ngoài công trình "Cửa hàng" của bản đồ, bảng "Kết thúc lượt" của 017 và
  lối "Đến Cửa hàng" của 011.
- (V26-107) Đi lên núi hay ra ngoài bìa rừng; bơi, đi thuyền, câu cá hay bất kỳ hoạt động nào ở sông, hồ hay bến; vào nhà
  của bản làng, tên hay màn hình cho bản làng, núi hay sông, dòng "Chỉ đường" hay mục danh sách tương đương mới (kể cả cho
  ngoại ô phía bắc); nhiệm vụ hằng ngày (023) ở ngoại ô phía bắc; sông, núi hay bản làng ở ngoại ô phía nam, phía tây hay
  trong thị trấn; người dân, động vật đi lại trong bản làng; thay đổi trang trại bò sữa (#19), "Đường vào trang trại" hay
  ngoại ô phía tây; đường từ ngoại ô phía bắc sang ngoại ô phía tây (chỉ có rừng giữa hai vùng).

## 10. Assumptions & Dependencies

Quyết định của stakeholder được dùng: D1, V14-1 / V15 (Tự học chỉ cho HV, riêng tư), V26-25 / V26-28 / V26-33 (017: ví
xu, Cửa hàng 3D, S22), V26-34 (018), V26-19 / V26-33 (nhân vật 011), **V26-44** (2026-11-04: module 019 — §12),
**V26-45** (2026-11-05: bản đồ phố phường và nhân vật đi bộ — §12), V26-46 (2026-11-05: module 020 dựa trên S26),
**V26-47** (2026-11-05: công viên trung tâm, nhà nhiều kiểu, lô Khu trò chơi — §12), **V26-48** (2026-11-05: góc nhìn
đi theo từ góc nhìn ban đầu ở mức 50 %, đi được mọi chỗ trên mặt đất tới bìa rừng, "Chỉ đường", khung chat trong suốt
của 020 — §12), **V26-49** (2026-11-06: menu "Chỉ đường" dọc có biểu tượng 3D và tên ngắn, nút bản đồ tròn kiểu giọt
nước; chat của 020 chỉ mở từ nút tròn — §12), **V26-50** (2026-11-06: menu "Chỉ đường" 5 dòng với điểm đến "Khu trò
chơi" thay các tòa nhà trò chơi, viền ngoài xám nhạt, không thanh cuộn, biểu tượng 3D nét hơn — §12), **V26-69 –
V26-94** (2026-12-01 / 12-02: các quyết định của chủ dự án được code trước rồi ghi vào spec ở **V26-95** — §12 Session
2026-12-03: V26-69, V26-70, V26-71, V26-72, V26-74, V26-75, V26-76, V26-77, V26-78, V26-79, V26-80, V26-81, V26-82,
V26-83, V26-86, V26-87 (phần 019), V26-88 (phần 019), V26-90, V26-91, V26-92, V26-93, V26-94), cùng câu chữ của 021
(V26-53), 022 (V26-54, V26-57), 023 (V26-56) và 024 (V26-66, V26-67) được hoãn tới "lần đổi spec 019 kế tiếp";
**V26-96** (2026-12-04: bỏ bản 2D và "Chế độ đơn giản" trên mọi màn hình Giải trí, màn hình lỗi 3D — §12 Session
2026-12-04) và **V26-97** (2026-12-04: Q1 "Chùa" là mục cuối mở một nơi, Q2 biển hiệu song song với cổng — §12);
**V26-105** (2026-12-09: bỏ biểu tượng giỏ hàng; "Đến Cửa hàng" của 011 mở S26 và đưa nhân vật tới cửa "Cửa hàng";
AC-16.1 viền tối theo V26-104 — §12 Session 2026-12-09 (V26-105)).

Phụ thuộc module:

- **001** — tài khoản HV, định tuyến theo vai trò, A01, A05, thanh tab của HV. Thanh tab thêm mục "Giải trí" (AC-1.1);
  001 AC-20.1 ("Tự học" trên thanh tab) vẫn đúng. **Không cần đổi spec 001** (cùng cách của 017, V26-29): 019 tự sở hữu
  định tuyến của S26, S27 (AC-2.2, AC-2.3) và mục "Giải trí".
- **011** — nhân vật chibi của HV (đã lưu hoặc mặc định), vẽ 3D trên S27 đúng như 011 vẽ (V26-96: không còn hình 2D), và đi bộ trên S26
  (V26-45; chỉ chính HV thấy nhân vật của mình qua 019 — người khác thấy theo 020). Không cần đổi spec 011 vì 019.
  **V26-105:** "Đến Cửa hàng" của hộp "Nhân vật của tôi" (011 AC-16.18, sửa cùng lần) mở S26 và đưa nhân vật tới cửa
  "Cửa hàng" (REQ-17, REQ-18); "Quay lại" của S26 khi đó về S10 với hộp đang mở (AC-18.3, như 011 AC-16.19).
  **017 (V26-105):** biểu tượng giỏ hàng bị bỏ (017 AC-17.1); S24 chỉ còn mở từ công trình "Cửa hàng" (AC-7.4), bảng
  "Kết thúc lượt" và đường dẫn trực tiếp (017 AC-17.3, sửa cùng lần). **020 / 023 (V26-105):** hộp "Quy tắc trò
  chuyện" (020 AC-8.1) và hộp "Nhiệm vụ hôm nay" (023) không đổi; 019 chỉ chờ chúng đóng (AC-17.3) — không cần đổi spec
  020 / 023. **V26-104 (020):** AC-16.1 / §7 nay ghi viền tối mảnh cho bốn nút tròn — việc cần làm mà 020 §11 ghi cho
  lần đổi spec 019 này đã xong.
- **016** — gián tiếp qua 017 / 018 (từ vựng "Đã xuất bản" cho cấp HSK của trò chạy). Không cần đổi spec.
- **017** — ví xu, "Lịch sử xu", trò chạy (S23), Cửa hàng (S24), các quy tắc bắt đầu lượt. **Tác động — S22 bị thay
  (V26-44); KHÔNG sửa trong phiên này, sửa ở lần đổi spec 017 kế tiếp:** AC-1.1 (thẻ "Trò chơi" của S13 mở S26 — 019
  AC-3.1), REQ-2 AC-2.1 – AC-2.6 (nội dung S22 chuyển sang S26 / sảnh chờ — 019 AC-3.3, REQ-6, REQ-9), AC-2.3 ("Cửa hàng"
  là công trình trên S26), AC-4.1 / AC-12.1 ("Chơi" / "Chế độ đơn giản" thành "Vào chơi" + "Chế độ chơi" trong sảnh chờ),
  AC-6.5 ("Về Trò chơi" mở S26), AC-7.4 (dòng giới hạn ngày hiển thị ở sảnh chờ), AC-8.4 ("Lịch sử xu" mở từ S26),
  AC-10.4 ("Chơi ngay" của Cửa hàng mở S26 hoặc sảnh chờ trò chạy), AC-12.5 / AC-12.6 (thông báo 3D / giảm chuyển động ở
  sảnh chờ), AC-17.4 ("Quay lại" của S24 mở trực tiếp → S26), AC-17.5 (thêm S26, S27 vào màn hình toàn cửa sổ không có
  nút giỏ hàng), NFR-1, NFR-6 – NFR-8 (thay S22 bằng S26 / S27). Trong lúc chờ, khi lệch về lối vào trò chơi, 019 là chuẩn.
- **018** — lượt "AI là triệu phú", nhãn "Đang chơi dở", lựa chọn âm thanh của S25. **Tác động (ghi ở 018 §10, sửa câu
  chữ ở lần đổi spec 018 kế tiếp):** AC-1.1, AC-1.6 (nút và nhãn trên S22 → công trình và nhãn trên S26 — 019 AC-4.4),
  AC-1.2 (lối vào: S26 → S27 → "Vào chơi" — 019 AC-10.2, AC-10.4), AC-1.7, AC-3.6, AC-10.6 ("Thoát" / "Về Trò chơi" → S26 — 019
  AC-3.2).
- **012** — thẻ "Trò chơi" của S13 (012 AC-2.4 "… hoặc S22") nay mở S26 (019 AC-3.1); câu chữ 012 sửa ở lần đổi spec 012
  kế tiếp.
- **V26-45 không thêm tác động nào lên 017 / 018 / 012** ngoài những gì đã ghi cho V26-44 ở trên: chỉ hình bản đồ, việc
  đi bộ và góc nhìn của S26 đổi; lối vào trò chơi (S26 → đang tải → S27 → "Vào chơi"; Cửa hàng mở thẳng) và câu chữ lối
  vào của 017 / 018 giữ nguyên.
- **V26-47 cũng không thêm tác động nào lên 017 / 018 / 012 / 020:** chỉ bố cục và hình của S26 đổi (công viên trung
  tâm, kiểu nhà, Khu trò chơi, cách đặt tên lơ lửng); tên, mô tả, hành động, thứ tự công trình, điểm xuất phát (vẫn giữa
  quảng trường), tốc độ đi và bản 2D giữ nguyên. Câu chữ của 020 ("ở quảng trường", "vỉa hè trước Cửa hàng", "các tòa
  nhà trò chơi") vẫn đúng nên không sửa spec 020.
- **V26-48 không thêm tác động nào lên 017 / 018 / 012:** chỉ góc nhìn, các mức phóng to, giới hạn kéo, mặt đi được,
  bìa rừng và bảng "Chỉ đường" của S26 đổi; lối vào trò chơi, tên, mô tả, hành động và thứ tự công trình, điểm xuất
  phát, tốc độ đi và bản 2D giữ nguyên.
- **V26-48 và 020 — spec 020 được sửa cùng V26-48** (020 §1, REQ-12 mới, NFR-3, NFR-8, §7 – §12): (a) khung chat của 020
  trong suốt kiểu bong bóng nước để không che bản đồ (020 REQ-12) — yêu cầu của người dùng, thuộc 020; (b) 020 dùng mặt
  đi được của 019 (020 §7, AC-3.4, NFR-5) — mặt đi được nay là mọi chỗ trên mặt đất tới mép bìa rừng, nên HV khác cũng
  đi trên bãi cỏ, sân sau, bãi cỏ quanh thị trấn và phần kiểm tra vị trí / lộ trình ở hệ thống của 020 (NFR-5) phải dùng
  đúng mặt đi được mới này; (c) một lần đi bằng "Chỉ đường" là một lần đi theo AC-12.3 / AC-12.4 (AC-15.1) nên HV khác
  thấy nó như mọi lần đi theo 020 AC-2.1 ("đi tới một đích (019 REQ-12)"); (d) ở mức nhỏ nhất mới (toàn bộ bản đồ) có
  thể thấy tới 100 HV cùng lúc — 020 NFR-3 nay đo cả ở góc nhìn ban đầu (tới 50 nhân vật) lẫn ở mức nhỏ nhất (cả 100);
  (e) "Đi tới" (020 AC-3.4) và "Chỉ đường" cùng đặt đích của nhân vật — lần chọn sau thay đích (AC-12.8, AC-15.1); (f)
  bảng "Chỉ đường" không bị bảng của 020 che (AC-14.3), hộp lời mời của 020 đóng bảng "Chỉ đường" (AC-14.6) — hai hành vi
  này thuộc 019; (g) mức phóng to tính theo phần cửa sổ không bị bảng 020 ghim che (§7), như phần đã xây — *(g) thay bởi V26-49 (a) ở trên;
  "bảng "Chỉ đường"" nay là menu.*
- **V26-49 không thêm tác động nào lên 017 / 018 / 012:** chỉ nút "Chỉ đường" (tròn), menu "Chỉ đường" (thay bảng), biểu
  tượng 3D, tên ngắn #7, kiểu giọt nước của bốn nút bản đồ và cách tính mức phóng to theo bảng 020 đổi.
- **V26-49 và 020 — spec 020 được sửa cùng V26-49** (020 §1, REQ-4, REQ-7, REQ-11, REQ-12, NFR-1, NFR-3, NFR-8, NFR-9,
  §7 – §12): (a) bảng chat của 020 không mở sẵn, chỉ mở từ nút tròn chat ở góc dưới bên trái, mỗi lần một bảng, và nổi
  trong suốt trên bản đồ — 019 §7 nay tính mức phóng to theo cửa sổ trừ thanh trên, không trừ bảng chat; (b) cột nút bản
  đồ của 019 ("Phóng to", "Thu nhỏ", "Về nhân vật", "Chỉ đường") ở góc dưới bên phải: bảng chat trên cửa sổ rộng hơn
  430 px không chồng lên cột đó, trên cửa sổ ≤ 430 px bảng chat đang mở (cao 70 %) được đè lên cột đó tới khi thu gọn (020
  NFR-9); (c) menu "Chỉ đường" nổi trên mọi bảng chat và nút tròn chat (AC-14.3); chọn một nút tròn chat khi menu đang
  mở là "chạm ra ngoài" — menu đóng, nút chat làm việc của nó (AC-14.5); hộp lời mời của 020 đóng menu (AC-14.6, không
  đổi); (d) kiểu giọt nước của nút và menu (§7, REQ-16) là cùng kiểu với phần tử chat của 020 (020 AC-12.5): cùng độ đục
  tổng ≤ 70 %, cùng quy tắc tương phản trên nền xấu nhất, cùng chế độ đục ≥ 95 %; (e) biểu tượng 3D không có nhân vật của
  HV khác (AC-14.7). Mọi hành vi của (a), (b) thuộc 020; (c) – (e) thuộc 019.
- **V26-50 không thêm tác động nào lên 017 / 018 / 012:** chỉ menu "Chỉ đường" đổi (5 điểm đến, "Khu trò chơi" thay các
  tòa nhà trò chơi, không nhãn, viền xám nhạt, không thanh cuộn, biểu tượng nét hơn); tên lơ lửng, nhãn "Đang chơi dở"
  trên công trình (AC-4.4), danh sách tương đương, bản 2D và lối vào trò chơi giữ nguyên.
- **V26-50 và 020 — spec 020 không đổi:** 020 chỉ tham chiếu 019 bằng mã (AC-12.8, AC-14.1, AC-14.3, AC-14.5, AC-14.6,
  AC-14.7, AC-15.1, REQ-15, REQ-16), không nêu tên điểm đến nào ("Cổng Khu trò chơi" hay các dòng trò chơi), nên câu chữ
  của 020 vẫn đúng. (a) Mục V26-49 (d) ở trên / 020 §10 (i) "cùng quy tắc tương phản": 020 AC-12.2 chỉ đòi ≥ 3:1 cho biểu
  tượng, viền ô nhập và viền nút, không đòi cho viền ngoài của khung chat — bỏ quy tắc 3:1 cho viền ngoài của menu (AC-16.2,
  AC-16.5) làm menu khớp với khung chat của 020, bốn nút tròn vẫn cùng quy tắc với nút của 020; (b) biểu tượng "Khu trò
  chơi" không có nhân vật của HV khác đứng dưới cổng (AC-14.7); (c) HV khác thấy lần đi tới "Khu trò chơi" như mọi lần đi
  (020 AC-2.1). Không có hành vi mới nào cho 020.
- **V26-95 — các module thêm công trình vào S26 (021, 022, 024) và 023:** 019 nay ghi các công trình #7 – #17, vị trí
  của chúng, các dòng "Chỉ đường" của chúng (thứ tự mới của V26-90: "Số may mắn" dòng chính #4, "Ga tàu" / "Sân bay" ở
  menu con "Giao tiếp", "Chùa" dòng chính #6) và ba vùng ngoại ô (§7). Hình, mô tả, hành động, nhãn tiến độ và màn hình
  của #7 – #17 vẫn thuộc 021 / 022 / 024; khi lệch về **vị trí, hướng, thứ tự dòng menu hay cách đi tới**, 019 là chuẩn.
  Câu chữ các spec đó (021 AC-2.1 "ngay cạnh Cửa hàng" → ô phố riêng — V26-74; 021 AC-2.5, 022 REQ-24, 024 AC-3.1 số
  thứ tự dòng menu; 022 "Phố giao tiếp", AC-2.8 ≤ 12 giây; 023 "Đi tới" Phố giao tiếp → Khách sạn) do chính các module
  đó sửa (đang được sửa song song trong V26-95). 023: nút tròn "Nhiệm vụ" và hộp "Nhiệm vụ hôm nay" là của 023; 019 chỉ
  hứa menu "Chỉ đường" không che nút đó (AC-14.3) và hộp đó chờ màn hình đang tải "Giải trí" (AC-4.7).
- **V26-95 và 020:** V26-86 cũng áp dụng cho nhân vật của HV khác — khi S26 dừng chuyển động trang trí theo AC-11.6 (từ V26-99: hạ chất
  lượng hình) họ vẫn đi bộ có hoạt ảnh (020 AC-2.4 sửa câu chữ ở lần đổi spec 020 kế tiếp); 020 dùng mặt đi được mới (ngoại ô, sân
  trước, tiện ích công cộng — §7). Không có hành vi mới nào cho 020.
- **V26-95 không thêm tác động nào lên 017 / 018 / 012:** lối vào trò chơi, Khu trò chơi, Cửa hàng và sảnh chờ giữ
  nguyên (chỉ biển hiệu của Khu trò chơi được vẽ lại — AC-4.9).
- **020** "Thành phố trực tuyến" (V26-46) — dựa trên S26 của 019: hiển thị HV khác đang online, trò chuyện riêng, Kênh
  chung; dùng mặt đi được, điểm xuất phát và tốc độ đi của 019; khi S26 hiển thị màn hình lỗi 3D (AC-11.7) lớp thành phố
  và trò chuyện của 020 không hiển thị (V26-96 — trước đó 020 dùng bản 2D của 019). 019 không phụ thuộc 020; khi 020 chưa có, S26 chỉ
  có nhân vật của chính HV.
- **V26-96 / V26-97 và các module khác (2026-12-04):** V26-96 bỏ bản 2D và "Chế độ đơn giản" trên mọi màn hình Giải trí
  (S23 – S27, S31, S32 với phần của 020 – 024 trên S26) và dùng chung màn hình lỗi 3D cùng câu chữ (§7); 019 chỉ sở hữu
  phần của S26 / S27 (AC-11.7 – AC-11.9). Câu chữ của 017 ("Chế độ đơn giản", hộp thoại thiết bị chậm, S23 / S24 không có
  3D), 018 (S25), 020 (lớp thành phố khi không có 3D), 021 – 024 (thẻ 2D, S28 / S31 / S32 không có 3D) do chính các module
  đó sửa song song trong cùng lần đổi spec. Mục §10 017 ở trên ("AC-4.1 / AC-12.1 'Chơi' / 'Chế độ đơn giản' thành 'Vào
  chơi' + 'Chế độ chơi' trong sảnh chờ"; "AC-12.5 / AC-12.6 thông báo 3D / giảm chuyển động ở sảnh chờ") nay đọc là:
  "Chơi" thành "Vào chơi", không có "Chế độ chơi" hay thông báo thiết bị không có 3D trong sảnh chờ. V26-97 Q1 (024 AC-2.4)
  khớp với §7 của 019 — "Chùa" là mục cuối cùng mở một nơi, #18 / #19 đứng sau và không mở gì; Q2 chỉ đổi AC-4.9. V26-97
  Q3 – Q6 không thuộc 019.
- **V26-99 và các module khác (2026-12-05):** chất lượng hình thích ứng thay chế độ "đứng yên" của máy chậm, màn hình lỗi
  3D chỉ sau khi khôi phục thất bại (chờ ngữ cảnh 3 giây, thử tải lại 0,5 / 1,5 giây, tải lại trang một lần), ghi nhận
  lỗi 3D (`POST /api/client-events`, không dữ liệu cá nhân) và ngân sách hiệu năng áp dụng cho mọi màn hình Giải trí; 019
  chỉ sở hữu phần của S26 / S27 — câu chữ "đứng yên" / thời hạn lỗi 3D của 017, 018, 022, 024, kiểu nền không nhòe của
  020 (bảng chat, nút tròn chat) và 023 (nút "Nhiệm vụ") do chính các module đó sửa song song. Lần dạo Giải trí (§7) cũng
  bao các màn hình của 017, 018, 021, 022, 024: rời S26 vẫn là rời thành phố của 020 (020 AC-1.4 không đổi). Trạng thái
  QA (`[data-village]` …) chỉ được tính khi trình duyệt chạy tự động hoặc có `?qa=1`, và không còn trạng thái "still"
  cho máy chậm (chỉ cho giảm chuyển động) — thuộc kiểm thử, không phải hành vi HV thấy. Thiết bị thật: chưa có, các ngân
  sách đo bằng hồ sơ mô phỏng của `node .sdd/scripts/sdd.mjs run perf` (ADR-0014).
- **V26-100, V26-102 và các module khác (2026-12-08):** kiểu khung tối của menu "Chỉ đường" lấy theo bảng "Nhiệm vụ hằng
  ngày" của 023 (023 AC-7.1) — tức kiểu bảng chat của 020 —; nếu 023 / 020 đổi kiểu đó sau này, menu của 019 chỉ đổi theo
  ở một lần đổi spec 019. Các dòng kiểu "Chỉ đường" của bảng 023 (023 AC-7.5) không đổi bố cục theo V26-100. V26-102
  thuộc chủ yếu về 024 (rặng tre của S32 — 024 §7 sửa ở lần đổi spec 024 riêng); 019 chỉ sở hữu bốn rặng tre của Chùa
  #17 trên bản đồ S26. Code của V26-100 / V26-102 có trước spec (2026-12-05); spec theo code.
- **008, 009, 003 – 006** — không phụ thuộc; khu Giải trí không vào điểm, tiến độ hay dashboard.
- **Thứ tự phát hành:** sau 017 và 018 (cả hai đang xây dựng); 019 cần 017 S23 / S24 và 018 S25 để mọi công trình có
  hành động thật. 019 không tạo thao tác mới nào ở hệ thống (mọi thao tác chơi, mua, cược được ghi nhật ký bởi 017 /
  018 — Hiến chương VI); dữ liệu riêng duy nhất của 019 là cài đặt trên thiết bị (vị trí nhân vật không được lưu).
- **Trạng thái xây dựng:** 019 đã được xây theo V26-44 (14/14 nhiệm vụ — `progress.md`) rồi được mở lại ngày 2026-11-05
  cho V26-45. Phần không đổi (thanh tab, chuyển hướng S22, thanh trên của S26, số dư, "Lịch sử xu", màn hình đang tải,
  S27, danh sách tương đương, bản 2D, giảm chuyển động) được giữ; cảnh làng được thay bằng cảnh thành phố và thêm nhân
  vật đi bộ, dấu đích, góc nhìn đi theo, "Về nhân vật". Bản V26-45 đã được xây (21/21 nhiệm vụ — `progress.md`) rồi
  được mở lại cùng ngày cho V26-47: chỉ bố cục cảnh S26 (công viên trung tâm, kiểu nhà, lô Khu trò chơi, vị trí công
  trình và điểm trước cửa, mặt đi được) và cách đặt tên lơ lửng (AC-4.6) đổi; nhân vật đi bộ, góc nhìn đi theo và mọi
  phần khác được giữ. Bản V26-47 đã được xây (26/26 nhiệm vụ — `progress.md`) rồi được mở lại cùng ngày cho V26-48:
  chỉ góc nhìn ban đầu, các mức phóng to, giới hạn kéo, việc góc nhìn đi theo (AC-4.3, AC-5.1, AC-5.2, AC-13.1,
  AC-13.2), mặt đi được = mọi chỗ trên mặt đất tới mép bìa rừng (AC-12.4, AC-12.5), bãi cỏ quanh thị trấn và bìa rừng
  mới (AC-4.1), AC-12.9 (chỉ khi có hành động chờ) và nút / bảng "Chỉ đường" mới (REQ-14, REQ-15) đổi; công trình, sảnh
  chờ, bản 2D và mọi phần khác được giữ. Bản V26-48 đã được xây (31/31 nhiệm vụ — `progress.md`) rồi được mở lại ngày
  2026-11-06 cho V26-49: chỉ nút "Chỉ đường" (tròn, cùng cột), bảng "Chỉ đường" thành menu dọc có biểu tượng 3D và tên
  ngắn (AC-14.1 – AC-14.8), kiểu giọt nước của bốn nút bản đồ và menu (REQ-16) và cách tính mức phóng to theo bảng 020
  (§7) đổi; việc đi tới điểm đến (REQ-15), góc nhìn, mặt đi được và mọi phần khác được giữ. Bản V26-49 đã được xây
  (35/35 nhiệm vụ — `progress.md`) rồi được mở lại cùng ngày cho V26-50: chỉ danh sách điểm đến của menu (5 dòng, "Khu
  trò chơi" — §7, AC-14.2, AC-15.1, AC-15.3, AC-15.5), không nhãn / ổ khóa trong menu (AC-14.2, AC-14.4), viền ngoài xám
  nhạt (AC-16.2, AC-16.5), không thanh cuộn (AC-14.3, AC-14.9) và cỡ / độ nét / khung hình của biểu tượng 3D (AC-14.7,
  NFR-10) đổi; nút tròn, kiểu giọt nước, bàn phím kiểu menu, việc đi và mọi phần khác được giữ. Kế hoạch, nhiệm vụ và
  `test-cases.md` cần cập nhật sau khi duyệt lại. Từ 2026-12-01 các thay đổi V26-69 – V26-94 được **code trước** theo
  lệnh của chủ dự án (`progress.md`, các Handoff V26-70 – V26-94) và spec được mở lại (`draft`, V26-95) chỉ để ghi
  chúng vào; `test-cases.md` được cập nhật cùng lúc (V26-95), cần duyệt lại spec rồi chạy QA (`/test-module 019`).
  Spec V26-95 được duyệt lại; QA ngày 2026-12-03 (85 / 105 Pass) rồi ngày 2026-12-04 V26-96 (bỏ bản 2D) và các sửa lỗi QA
  được **code trước** (`progress.md`, Handoff 2026-12-04); spec được mở lại (`draft`, V26-96 + V26-97) để ghi chúng vào,
  cần duyệt lại rồi QA chạy lại.
- Mã màn hình S26 "Giải trí" và S27 "Sảnh chờ" là hai mã S kế tiếp còn trống (S21 không dùng lại; S22 – S24 thuộc 017,
  S25 thuộc 018). S27 là một màn hình dùng cho mọi trò chơi, nội dung theo trò chơi. Prototype
  `specs/screen-flow-design.html` chưa có S26, S27 — khi lệch, spec này là chuẩn; nút và menu "Chỉ đường" (V26-48,
  V26-49, V26-50) cũng chỉ được mô tả ở spec này (§7, REQ-14, REQ-16).
- (V26-95) Cách QA đọc được: công trình #7 – #19 và vị trí / hướng của chúng, các vùng ngoại ô, tiện ích công cộng
  (theo loại), đèn giao thông / biển báo / cột đèn (theo loại và vị trí), màn hình đang tải "Giải trí" và lúc nó đóng,
  menu con đang mở (nhóm, bên cạnh hay phủ lên menu) — qua trạng thái kiểm thử của S26 như các mục trước.
- Bản đồ 3D khó quan sát bằng công cụ kiểm thử: kế hoạch (plan) phải nêu cách QA đọc được công trình, nhãn và góc nhìn
  qua danh sách tương đương (AC-11.1) và cách ép màn hình lỗi 3D (từ V26-96; trước đó bản 2D) / giảm chuyển động / thiết
  bị chậm khi kiểm thử; từ V26-45 thêm
  cách đọc vị trí nhân vật, dấu đích, lộ trình, mặt đi được, điểm trước cửa, độ phân giải vẽ và số thành phần tối thiểu
  của §7 (AC-4.1, REQ-12, REQ-13, NFR-9), và cách chạm một điểm bản đồ đã biết trước khi kiểm thử; từ V26-47 thêm cách
  đọc ô phố và diện tích của công viên trung tâm và Khu trò chơi, kiểu nhà và vị trí trong dãy của từng nhà trang trí,
  công trình nào nằm trong lô Khu trò chơi, chữ trên biển hiệu và vị trí trên màn hình của từng tên lơ lửng (AC-4.1,
  AC-4.2, AC-4.6); từ V26-48 thêm cách đọc tỷ lệ (px / mét bản đồ) và mức phóng to hiện tại (%, so với tỷ lệ nhỏ nhất
  và lớn nhất), điểm mặt đất ở giữa cửa sổ và mép bìa rừng, góc nhìn đang đi theo nhân vật hay không, mặt đi được (bãi
  cỏ, sân sau, bãi cỏ quanh thị trấn, phần đất bị bao kín) và điểm đích của từng điểm đến "Chỉ đường" (AC-4.3, AC-5.1,
  AC-5.2, AC-12.4, AC-13.1, REQ-14, REQ-15); từ V26-49 thêm cách biết biểu tượng 3D của một dòng đã sẵn sàng hay còn là
  hình giữ chỗ và nó cho thấy địa điểm nào, cách đặt nền thử toàn đen / toàn trắng phía sau nút và menu để đo tương phản,
  cách đọc độ đục tổng của nút và menu (AC-14.7, AC-14.8, REQ-16, NFR-10); từ V26-50 thêm cách đọc kích thước ảnh của
  từng biểu tượng (điểm ảnh thiết bị) so với cỡ hiển thị và phần biểu tượng mà địa điểm chiếm, màu thực tế của viền ngoài
  menu trên nền thử toàn trắng / toàn đen, menu có thanh cuộn hay không và cuộn được bằng vuốt / bánh xe / bàn phím ở
  cửa sổ thấp, và công trình nào đang được làm nổi bật khi đi tới "Khu trò chơi" (AC-14.3, AC-14.7, AC-14.9, AC-15.1,
  AC-16.5, NFR-10).
- **V26-107 (ngoại ô phía bắc, núi, sông, bản làng — REQ-19, bố cục cuối 2026-12-10):** chỉ là cảnh quan của 019, mã đi
  trước spec (chủ dự án: «Code trước luôn k cần duyệt spec»). **020:** mặt đi được dùng chung với việc kiểm tra vị trí / lộ
  trình ở hệ thống của 020 (NFR-5 của 020) — nước, núi, nhà, hàng rào, cây mới là vật cản, cầu và đường làng đi được, cho
  mọi HV như nhau; 020 không cần đổi spec. **022:** bản đồ rộng thêm làm mức nhỏ nhất nhỏ đi khoảng 9,5 %; 022 NFR-17
  (đường băng và đường ray ≥ 40 px ở mức nhỏ nhất, 360×640) vẫn phải đạt — đường ray của "Ga tàu" có thể kéo dài thêm (022
  §7 chỉ đòi "dài ≥ 20 mét"), 022 không cần đổi spec. **024:** dải rừng ngăn phía tây nay chạy từ dải rừng ngăn phía bắc
  tới mép nam (không còn suốt chiều cao bản đồ); 024 AC-2.1 không ghi chiều dài dải rừng nên đúng nguyên văn; 024 AC-2.7,
  §7 "Ngoại ô phía tây" và §8 "Mức phóng to 0 %" còn ghi "hai vùng ngoại ô" (cũ từ trước V26-70) nhưng đều tính "toàn bộ
  bản đồ đã mở rộng" — sửa câu chữ thành "các vùng ngoại ô" ở lần đổi spec 024 kế tiếp; về vị trí và giới hạn bản đồ, 019
  là chuẩn (V26-95). **023:** không đổi (không công trình, nhiệm vụ hay điểm đến mới; "Hồ và cầu gỗ" vẫn là cầu của công
  viên). **Hiệu năng:** ngân sách V26-99 (NFR-1, NFR-2, NFR-8, NFR-9, NFR-11) đo lại bằng `node .sdd/scripts/sdd.mjs run
  perf` trên bản đồ đã mở rộng. **Kiểm thử (cho QA):** đọc kích thước bản đồ, vị trí núi, sông, cầu, nhà và các điểm mẫu
  qua móc kiểm thử `?qa=1` của bản đồ; các ca TC-126 – TC-131 trích AC-19.1 – AC-19.6. Prototype
  `specs/screen-flow-design.html` chưa có S26 — không thêm vào prototype (như V26-47 / V26-105).

## 11. Open Questions

Không có câu hỏi mở chặn việc duyệt lại V26-107 (2026-12-10, bố cục cuối — giả định ở §12 Session 2026-12-10 (V26-107)).
**Điểm chủ dự án cần xác nhận khi duyệt lại:** (1) vùng ngoại ô thứ tư **phía bắc** là phần "đất trống còn lại" của lời
chủ dự án, bản đồ rộng thêm về phía bắc (mức nhỏ nhất nhỏ hơn khoảng 9,5 %); (2) dãy núi ở **góc tây bắc** (phía chùa),
không đi lên được; (3) sông chảy từ hồ trên núi qua ngoại ô phía bắc, xuống thung lũng phía bắc trang trại (trước là rừng)
rồi chảy tiếp xuống phía nam trong rừng sát trang trại — không chảy vào sân trại hay ruộng lúa; (4) bản làng 12 – 20 nhà
(hiện 19), **chỉ là cảnh** — không tên, không "Chỉ đường", không vào được; (5) ngoại ô phía bắc và phía đông nối với nhau
qua thung lũng; không có đường sang ngoại ô phía tây. Lựa chọn "Dời hết sang tây" mà chủ dự án chọn giữa hai tin nhắn bị
thay bởi tin nhắn thứ hai (§12).

Không có câu hỏi mở chặn việc duyệt lại (2026-12-09, sau V26-105). **Điểm chủ sản phẩm cần xác nhận khi duyệt lại:** (1)
tới cửa "Cửa hàng" sau "Đến Cửa hàng", nhân vật dừng và **không tự mở S24** — HV chạm công trình lần nữa (AC-17.4, giả định
theo «đi lại vị trí cửa hàng»); nếu muốn S24 tự mở khi tới nơi thì chỉ AC-17.4 / AC-17.5 đổi; (2) việc đi chờ hộp "Quy tắc
trò chuyện" / "Nhiệm vụ hôm nay" đóng (AC-17.3); (3) "Quay lại" của S26 khi đó về S10 với hộp "Nhân vật của tôi" đang mở
(AC-18.3). Các điểm khác ghi làm giả định ở §12 Session 2026-12-09 (V26-105).

Không có câu hỏi mở chặn việc duyệt lại (2026-12-08, sau V26-100 / V26-102): chủ dự án đã quyết bố cục dòng, kiểu khung
tối, bỏ lề phải và rặng tre đứng yên; các con số lấy theo code đã duyệt bằng mắt (độ đục 70 % / 97 %, bo góc 24 px, viền
1 px) được ghi làm giả định ở §12 Session 2026-12-08 (V26-100, V26-102).

Không có câu hỏi mở chặn việc duyệt lại (2026-12-05, sau V26-99): chủ dự án duyệt kế hoạch V26-99 («Ok bắt đầu làm đi»)
mà không trả lời từng câu ở §8 của kế hoạch — các khuyến nghị của nó được áp dụng làm giả định có ghi lý do ở §12 Session
2026-12-05 (V26-99): ngưỡng và các bậc của chất lượng hình, 3 giây chờ ngữ cảnh và 1 giây của "Đang tải lại hình…", 0,5 /
1,5 giây thử lại và một lần tải lại trang, 60 giây chạy nền, ngân sách theo hồ sơ mô phỏng (chưa có thiết bị thật), bỏ
khử răng cưa từ tỷ lệ điểm ảnh 2. Chủ dự án có thể muốn xác nhận các khoảng cách đã biết (§12) trước khi phát hành.

Không có câu hỏi mở chặn việc duyệt lại (2026-12-04, sau V26-96 / V26-97): bỏ bản 2D và "Chế độ đơn giản", câu chữ và
nút "Về trang chủ" của màn hình lỗi 3D, Q1 và Q2 là lời chủ dự án; các điểm suy ra từ code (phạm vi của màn hình lỗi 3D
trên S26 / S27, tiêu điểm, không tự thử lại, ẩn tên lơ lửng, đóng màn hình đang tải ở khung hình đầu tiên, 3 giây của
AC-12.10 tính từ lúc nó đóng) là giả định có ghi lý do ở §12 Session 2026-12-04.

Không có câu hỏi mở chặn việc duyệt lại (2026-12-03, sau V26-95): mọi điểm của V26-69 – V26-94 đã được chủ dự án quyết
và đã có trong code; các điểm suy ra từ code hay giả định của người code được ghi ở §12 Session 2026-12-03 (V26-95).
Không có câu hỏi mở chặn việc lập kế hoạch (2026-11-06, sau V26-50). Các điểm người duyệt có thể muốn đổi đều là giả định có ghi lý
do ở §12 (tên "Chạy cùng chibi", số công trình "Sắp ra mắt", vị trí mục trên thanh tab, thời gian tối thiểu của màn hình
đang tải, bản 2D dạng lưới thẻ (bỏ ở V26-96); từ V26-45: góc nhìn ban đầu thấy toàn bộ, điểm xuất phát, tốc độ đi 3 – 8 giây, quy tắc
"điểm đi được gần nhất", góc nhìn đi theo, số thành phần tối thiểu của bản đồ, độ phân giải tối đa 2; từ V26-47: kích
thước 2 × 2 ô phố của công viên và 2 ô phố của Khu trò chơi, vị trí lô phía bắc công viên, Cửa hàng ngoài lô, số kiểu
nhà và số nhà tối thiểu, định nghĩa "kiểu nhà khác nhau", số cây / bồn hoa của công viên, cách nâng tên lơ lửng theo thứ
tự §7; từ V26-48: mức lớn nhất = cạnh ngắn của cửa sổ trải 9 mét bản đồ, 50 % tuyến tính theo tỷ lệ px / mét, mức
nhỏ nhất thấy thêm 2 mét bìa rừng mỗi phía, độ rộng tối thiểu của bãi cỏ quanh thị trấn (6 m) và bìa rừng (4 m), phần
đất bị bao kín không đi được, giới hạn kéo theo điểm giữa cửa sổ thay quy tắc 10%, danh sách 10 điểm đến và tên / điểm đích của 4 địa điểm, "Chỉ
đường" không tự mở công trình, quy tắc đóng và với "Lịch sử xu" / hộp của 020, AC-12.9 chỉ khi có hành động chờ; từ
V26-49: tên ngắn "Quảng trường", bỏ mô tả của #7 – #10, nội dung từng biểu tượng 3D, biểu tượng không có nhân vật / tên
lơ lửng / vầng sáng và là hình tĩnh, hình giữ chỗ không làm dòng nhảy, tên đọc được của dòng (ổ khóa không đọc riêng),
Shift + Tab cũng đóng menu, cột nút ở góc dưới bên phải, chú thích chỉ cho "Chỉ đường", độ đục tổng ≤ 70 %, nền thử toàn
đen / toàn trắng, chạm khoảng trống trong menu không đóng menu, mức phóng to không trừ bảng chat của 020, trên điện
thoại bảng chat của 020 đè cột nút bản đồ, các con số của NFR-10 (≤ 70 % chiều cao, ≤ 280 px, biểu tượng ≥ 32 px,
≤ 2 giây) và NFR-2 đo cả lúc tạo biểu tượng; từ V26-50: 5 điểm đến và thứ tự của chúng, "Khu trò chơi" ở giữa cổng vòm
không làm nổi bật tòa nhà nào và không mở gì, menu không có nhãn / ổ khóa, nội dung biểu tượng "Khu trò chơi" (ít nhất 2
tòa nhà sau cổng), cách đo viền xám nhạt (1,1:1 – 2:1 trên nền trắng, không tối hơn nền menu trên nền đen, 1 – 2 px,
không áp dụng ở các chế độ của AC-16.3), menu vừa 5 dòng ở cửa sổ cao 640 – 1080 px, biểu tượng ≥ 44 px với ảnh ≥ 2 lần
theo điểm ảnh thiết bị đo theo tỷ lệ lúc S26 mở, địa điểm trải ≥ 80 % cạnh biểu tượng, AC-14.9 mới (cuộn không thanh
cuộn) và AC-16.5 mới (viền xám nhạt)).

## 12. Clarifications Log

### Session 2026-11-04

Yêu cầu của stakeholder (canh, 2026-11-04, qua orchestrator): thêm tab "Giải trí" cho HV mở một màn hình độc lập toàn
cửa sổ không có thanh điều hướng; màn hình là bản đồ 3D hình ngôi làng có sông suối, đường đi, cây, nhà gỗ nhỏ (ảnh tham
khảo: bản đồ làng hoạt hình nhìn từ trên xuống với đường kem uốn lượn, sông xanh bờ đá, cây thông, cây tròn, cây lá cam,
chòi gỗ mái đỏ; các ô "đảo nổi" isometric kiểu chibi — phiến cỏ bo tròn thành đất nâu, núi pastel, lâu đài, tháp mái
vảy tím, nhà nhỏ, thang); các công trình rải trên bản đồ có tên trò chơi lơ lửng; chọn trò chơi → đang tải → sảnh chờ.
Quyết định V26-44 trong `docs/steering/decisions.md`.

Quyết định của người dùng (canh, 2026-11-04):

- Q: Lối vào? → A: Mục mới "Giải trí" trên thanh tab / thanh bên của HV (chỉ HV; GV không thấy); chọn mục mở màn hình độc lập toàn cửa sổ không có thanh điều hướng, có nút "Quay lại" (như S25) (REQ-1, REQ-2) (source: stakeholder)
- Q: Màn hình bản đồ trông thế nào? → A: Bản đồ 3D hình ngôi làng có sông / suối, đường đi, cây, nhà gỗ nhỏ, phong cách chibi / low-poly pastel, dựng bằng hình khối đơn giản (không dùng tài nguyên 3D ngoài), tải khi cần, có bản 2D khi không có 3D / giảm chuyển động / thiết bị chậm như 017 / 018 (REQ-4, REQ-11, NFR-1) (source: stakeholder) — *hình ngôi làng được thay ngày 2026-11-05 bởi phong cách đường phố (V26-45)*
- Q: Trên bản đồ có gì? → A: Các công trình có tên trò chơi lơ lửng phía trên: (1) trò chạy 017 (S23), (2) "AI là triệu phú" 018 (S25), (3) Cửa hàng 3D 017 (S24 — mở thẳng, không có sảnh chờ), (4) vài công trình khóa "Sắp ra mắt" (§7, AC-7.4, AC-7.5) (source: stakeholder)
- Q: Quan hệ với S22? → A: Bản đồ **thay S22** làm lối vào các trò chơi: lối vào trò chơi từ Tự học dẫn tới bản đồ; số dư xu và "Lịch sử xu" chuyển ra một góc bản đồ; nhãn "Đang chơi dở" (lượt 018 đang mở) hiện trên công trình đó. Tác động lên 017 (và 018, 012) ghi ở §10, không sửa 017 trong phiên này (REQ-3, REQ-6, AC-4.4) (source: stakeholder)
- Q: Chọn trò chơi thì sao? → A: Màn hình đang tải (chỉ báo tiến trình + tên trò chơi) rồi sảnh chờ S27: trái = nhân vật chibi của HV đứng (3D, chuyển động chờ; 2D khi cần), phải = bảng tên, mô tả ngắn, số xu, cài đặt (âm thanh bật / tắt; "3D" / "Chế độ đơn giản" cho trò chạy; cấp HSK ở trò chơi có cấp) và "Vào chơi", cùng "Quay lại bản đồ". Thể lệ và đặt cược của 018 vẫn ở S25 (sảnh chờ = thông tin + cài đặt + "Vào chơi"). Máy tính: bố cục toàn cửa sổ cân đối, không cột hẹp ở giữa; điện thoại: nhân vật trên, bảng dưới (REQ-7 – REQ-10, NFR-5) (source: stakeholder)
- Q: Tương tác bản đồ? → A: Kéo để di chuyển và phóng to / thu nhỏ (chụm / bánh xe) trong giới hạn, chạm / nhấp để chọn; danh sách cho bàn phím và trình đọc màn hình tương đương (như Cửa hàng 017, V26-33) (REQ-5, AC-11.1, AC-11.2) (source: stakeholder)
- Q: Riêng tư? → A: Giữ quy tắc Tự học: chỉ HV, GV không thấy gì (REQ-2, NFR-7) (source: stakeholder)

Giả định (người duyệt có thể sửa khi duyệt):

- Q: Mục "Giải trí" nằm đâu trên thanh tab? → A: Ngay sau "Tự học" (thanh tab thành 6 mục: Lớp của tôi, Bài thi, Tự học, Giải trí, Xếp hạng, Tài khoản) (AC-1.1) (source: assumption — gần khu Tự học mà nó thuộc về; 6 mục vẫn đủ vùng chạm 44 px ở 360 px)
- Q: "Quay lại" khi S26 mở trực tiếp? → A: Về S01 (trang chủ của HV) (AC-1.3) (source: assumption — luôn có nơi để quay về; S26 có mục riêng trên thanh tab nên không gắn với S13)
- Q: S22 còn không? → A: Không còn hiển thị; mọi lối mở S22 (kể cả đường dẫn cũ, "Về Trò chơi", "Thoát") mở S26 (AC-3.2, AC-3.3) (source: assumption — "bản đồ thay S22"; không để đường dẫn cũ hỏng)
- Q: "Hôm nay", "Kỷ lục", "Cấp HSK", "Cách chơi", "Chế độ đơn giản" của S22 đi đâu? → A: Vào sảnh chờ của trò chạy; góc bản đồ chỉ có số dư và "Lịch sử xu" (AC-3.3, AC-9.1, AC-6.1) (source: assumption — đó là thông tin riêng của trò chạy; người dùng chỉ nêu số dư và lịch sử cho góc bản đồ)
- Q: Tên công trình trò chạy? → A: "Chạy cùng chibi", mô tả lấy từ thẻ "Trò chơi" của 017 AC-1.5; Cửa hàng: "Mua trang bị cho nhân vật của bạn bằng xu."; "AI là triệu phú": mô tả của 018 AC-1.1 (§7) (source: assumption — trò chạy chưa có tên riêng ở 017; tên ngắn, mô tả đúng trò chơi)
- Q: Bao nhiêu công trình "Sắp ra mắt", chọn thì sao? → A: 3 công trình, cùng tên "Sắp ra mắt" (không hứa tên trò chơi), chọn được nhưng chỉ hiện "Trò chơi này sắp ra mắt. Hãy quay lại sau." và không mở gì (§7, AC-7.5); mở S27 của chúng bằng đường dẫn → A05 (AC-2.4) (source: assumption — người dùng cho phép "không bấm được hoặc bấm hiện Sắp ra mắt"; bấm được thì HV hiểu vì sao không vào được, trình đọc màn hình cũng đọc được)
- Q: Màn hình đang tải bao lâu? → A: Hiện trong 100 ms, ít nhất 600 ms và tới khi sảnh chờ sẵn sàng; quá 15 giây hoặc lỗi → thông báo + "Thử lại" / "Quay lại bản đồ"; trong lúc tải bỏ qua lần chọn khác (AC-7.1 – AC-7.3) (source: assumption — người dùng muốn thấy màn hình tải; 600 ms để HV nhìn thấy và QA quan sát được, không làm chậm đáng kể)
- Q: Giới hạn kéo / phóng to? → A: Phần ngoài mép bản đồ ≤ 10% cửa sổ; phóng to từ "thấy toàn bộ bản đồ" tới 3 lần; nút "Phóng to" / "Thu nhỏ" cho người không chụm được; kéo quá 10 px không phải là chạm; góc nhìn đầu thấy mọi công trình (REQ-5, AC-4.3) (source: assumption — "trong giới hạn" của người dùng cần con số để kiểm thử; nút cho chuột không bánh xe và trợ năng) — *giới hạn kéo, khoảng phóng to và góc nhìn đầu được thay ngày 2026-11-05 bởi V26-48 (điểm giữa cửa sổ không vượt mép bìa rừng; 0 % = toàn bộ bản đồ, 100 % = cạnh ngắn trải 9 mét bản đồ; góc nhìn đầu ở 50 %)*
- Q: Cấp HSK của "AI là triệu phú" ở đâu? → A: Vẫn trong bảng "Đặt cược" của S25 (018 AC-3.2); sảnh chờ 018 chỉ có "Âm thanh" (AC-10.1) (source: assumption — người dùng cho phép giữ trong S25; 018 đang được xây dựng, tránh đổi luồng đặt cược và kiểm tra "Chưa đủ từ" lúc xác nhận)
- Q: Âm thanh trong sảnh chờ? → A: Công tắc "Âm thanh" dùng chính lựa chọn âm thanh của trò chơi đó trên thiết bị (018 REQ-13; trò chạy 017), tắt khi chưa từng bật, đổi là lưu (AC-8.6) (source: assumption — một lựa chọn duy nhất cho mỗi trò chơi, không có hai công tắc mâu thuẫn; mặc định tắt như 018)
- Q: "Chế độ chơi" mặc định? → A: Lựa chọn lần trước trên thiết bị, hoặc "3D" khi có thể (AC-9.2) (source: assumption — "Chơi" là nút chính của S22 cũ)
- Q: Lượt 018 đang dở? → A: Nhãn "Đang chơi dở" trên công trình và dòng "Bạn có một lượt đang chơi dở." trong sảnh chờ; "Vào chơi" mở đúng lượt (AC-4.4, AC-10.3, AC-10.4) (source: assumption — giữ nghĩa nhãn của 018 AC-1.6)
- Q: Bản 2D của bản đồ? → A: Lưới thẻ công trình theo thứ tự §7 với cùng hành động, như bản 2D của Cửa hàng 017 (AC-11.3) (source: assumption — Hiến chương IV: đơn giản nhất mà đủ chức năng; một bản đồ 2D vẽ tay không thêm chức năng)
- Q: Bản đồ có cá nhân hóa không? → A: Không — cùng bản đồ, cùng vị trí cho mọi HV và workspace; không có nhân vật đi lại, không nhạc nền trên bản đồ (AC-4.2, §9) (source: assumption — người dùng không nêu; giữ phạm vi nhỏ) — *phần "không có nhân vật đi lại" được thay ngày 2026-11-05 bởi V26-45 (REQ-12)*
- Q: Màn hình mới? → A: S26 "Giải trí" (bản đồ) và S27 "Sảnh chờ" (một màn hình cho mọi trò chơi) (§10) (source: assumption — hai mã S kế tiếp còn trống)

### Session 2026-11-05 (V26-45)

Yêu cầu của stakeholder (canh, 2026-11-05, qua orchestrator — nguyên ý): "Đổi phong cách của map: không còn theo style
ngôi làng, rừng cây và suối nữa mà theo phong cách đường phố. Có các con đường, các tòa nhà item nằm trên các con đường.
Nhân vật chibi có thể click chuột để di chuyển trên các con đường đó. Hiện luôn các nhân vật chibi của học viên khác nếu
họ online và truy cập, tất cả có thể tương tác và thấy di chuyển với nhau real time như một game online thực thụ. Khi các
nhân vật lại gần nhau sẽ hiện tính năng trò chuyện và 2 bên sẽ chat với nhau. Đồng thời có 1 kênh chat tổng cho cả server
đang ở trong thành phố. Lưu ý làm map 3D đẹp, nét, chi tiết." Ảnh tham khảo: quảng trường thị trấn isometric ấm cúng —
đường lát đá hình chữ thập / ô bàn cờ, quảng trường giữa có đài phun nước, nhà kiểu châu Âu mái ngói đỏ có ống khói, mái
hiên, cửa sổ, đèn đường, ghế băng, cây tròn, bồn hoa, hàng rào cây, hồ nhỏ, người nhỏ đi trên phố. Quyết định V26-45 (019)
và V26-46 (020) trong `docs/steering/decisions.md`.

Quyết định của người dùng (canh, 2026-11-05):

- Q: Tách yêu cầu thế nào? → A: Sửa 019 (bản đồ phố phường + nhân vật của chính HV đi bộ bằng cách nhấp / chạm) là V26-45; phần người chơi khác online theo thời gian thực, trò chuyện riêng khi lại gần và Kênh chung là module mới **020 "Thành phố trực tuyến"** (V26-46) (§9, §10) (source: stakeholder)
- Q: Phong cách bản đồ? → A: Không còn làng, rừng cây, suối; theo phong cách đường phố — các con đường, các tòa nhà công trình nằm dọc các con đường; 3D đẹp, nét, chi tiết, theo tinh thần ảnh tham khảo (AC-4.1, AC-4.2, §7, NFR-9) (source: stakeholder) — *"nằm dọc các con đường" thay bởi V26-47: các trò chơi đứng chung trong lô Khu trò chơi, Cửa hàng ngoài lô; quảng trường và công viên nhỏ thay bởi công viên trung tâm*
- Q: Nhân vật? → A: Nhân vật chibi của HV đứng trong thành phố; nhấp chuột / chạm để nhân vật di chuyển trên các con đường (REQ-12) (source: stakeholder)

Giả định (người duyệt có thể sửa khi duyệt):

- Q: Góc nhìn khi mở S26? → A: Giữ góc nhìn ban đầu thấy mọi công trình, tên và nhân vật của HV (AC-4.3); khi HV phóng to, góc nhìn đi theo nhân vật lúc đi (REQ-13); giới hạn phóng to 1× – 3× giữ nguyên (AC-5.2) (source: assumption — giữ AC đã xây và đã kiểm, mọi tòa nhà thấy được ngay; thay đổi tối thiểu) — *thay bởi V26-48: chính quy tắc này khiến góc nhìn không đi theo được ở góc nhìn ban đầu*
- Q: Nhân vật xuất hiện ở đâu? → A: Ở điểm xuất phát giữa quảng trường cạnh đài phun nước; khi quay lại từ sảnh chờ S27 hoặc từ Cửa hàng mở bằng công trình thì đứng trước cửa công trình đó; vị trí không lưu giữa các lần mở (AC-12.2, §7, §9) (source: assumption — theo mô tả của orchestrator; không thêm dữ liệu lưu cho 019) — *từ V26-47 quảng trường ở giữa công viên trung tâm và nhân vật quay lại thì quay lưng về cửa thay vì "quay mặt ra phố"*
- Q: Đi trên đâu? → A: Mặt đi được = lòng đường, vỉa hè, vạch qua đường, quảng trường (trừ đài phun nước), lối đi lát đá trong công viên; không đi qua nhà, nước, bãi cỏ, bồn hoa, hàng rào cây, cây, cột đèn, ghế; lộ trình ≤ 1,2 lần lộ trình ngắn nhất (AC-12.4, §7) (source: assumption — như ảnh tham khảo, người đi trên đường lát đá; con số để kiểm thử được "đi theo đường") — *V26-47 thêm cầu gỗ, lối vào công viên, sân và cổng Khu trò chơi; bỏ ra chòi nghỉ mát, vòng quay ngựa gỗ, hàng rào; V26-48 mở rộng ra mọi chỗ trên mặt đất tới bìa rừng, kể cả bãi cỏ — "không đi qua bãi cỏ" bị bỏ*
- Q: Chạm chỗ không đi được? → A: Nhân vật đi tới điểm đi được gần nhất (AC-12.5) (source: assumption — mọi lần chạm đều có phản hồi, không có thông báo lỗi)
- Q: Chạm tòa nhà? → A: Nhân vật đi tới điểm trước cửa, tòa nhà được làm nổi bật trong lúc đi, tới nơi thì hành động của §7 thực hiện (đang tải → S27, S24, dòng "Sắp ra mắt"); đã đứng trước cửa thì thực hiện ngay (AC-5.4, AC-12.6) (source: assumption — theo mô tả của orchestrator)
- Q: Chạm khi đang đi? → A: Đổi đích ngay từ vị trí hiện tại, bỏ hành động đang chờ; mở "Lịch sử xu", chọn mục danh sách tương đương hay rời S26 cũng bỏ hành động đang chờ (AC-12.8, AC-12.9) (source: assumption — không để tòa nhà tự mở bất ngờ sau khi HV đã làm việc khác)
- Q: Tốc độ đi? → A: Không đổi; từ điểm xuất phát tới tòa nhà xa nhất mất 3 – 8 giây (AC-12.7) (source: assumption — đủ để thấy nhân vật đi bộ, không làm chậm việc vào trò chơi quá 8 giây; QA đo được)
- Q: Góc nhìn đi theo? → A: Đi theo khi nhân vật đi, giữ nhân vật cách mép ≥ 20% cửa sổ; kéo bản đồ thì thôi đi theo tới khi chọn "Về nhân vật" hoặc chạm đích mới (REQ-13) (source: assumption — theo mô tả "camera follows… drag to look around… re-centres" của orchestrator; con số để kiểm thử)
- Q: Bàn phím, trình đọc màn hình, bản 2D? → A: Danh sách tương đương và thẻ 2D thực hiện hành động ngay, không cần đi; bản 2D không có nhân vật đi bộ (AC-11.1, AC-11.3) (source: assumption — không bắt người dùng bàn phím đi bộ; giữ AC đã xây)
- Q: Giảm chuyển động, thiết bị chậm? → A: Nhân vật tới ngay đích (hoặc trước cửa rồi hành động), góc nhìn không trượt (AC-11.5, AC-11.6) (source: assumption — như cách 017 / 018 xử lý giảm chuyển động)
- Q: "Đẹp, nét, chi tiết" đo thế nào? → A: Số thành phần tối thiểu của bản đồ ở §7 (AC-4.1) và NFR-9: vẽ ở tỷ lệ điểm ảnh của thiết bị tối đa 2, khử răng cưa, bóng đổ mềm, chỉ hạ độ phân giải khi không đạt NFR-2; vẫn dựng bằng hình khối, không tải mô hình ngoài, ≤ 2 MB (NFR-1) (source: assumption — biến yêu cầu thẩm mỹ thành tiêu chí kiểm được; tỷ lệ 2 cân bằng độ nét và khung hình trên điện thoại tầm trung) — *thành phần tối thiểu của §7 thay bởi V26-47 (công viên trung tâm, Khu trò chơi, ≥ 16 nhà thuộc ≥ 8 kiểu); NFR-9 giữ nguyên*
- Q: Hình gợi ý cho 6 tòa nhà? → A: Đổi sang kiểu nhà phố (nhà thi đấu, trường quay, cửa hiệu, nhà góc phố, nhà đang xây, cửa hiệu cửa cuốn); tên, mô tả, hành động giữ nguyên (§7) (source: assumption — chỉ định hướng thiết kế, không phải tiêu chí kiểm thử) — *làm mới bởi V26-47 (vị trí trong / ngoài Khu trò chơi)*
- Q: Không tải được nhân vật? → A: S26 dùng nhân vật mặc định để đi bộ và báo "Không tải được nhân vật của bạn. Đang dùng nhân vật mặc định." (AC-12.10) (source: assumption — bản đồ cần một nhân vật để đi; báo rõ để không nhầm là nhân vật của HV)
- Q: Người đi đường, xe cộ do hệ thống điều khiển? → A: Không có (§9); người trên phố là HV thật theo 020 (source: assumption — giữ phạm vi nhỏ; tránh nhầm với người chơi thật)

### Session 2026-11-05 (V26-47)

Yêu cầu của stakeholder (canh, 2026-11-05, góp ý về bản đồ S26 đã dựng theo V26-45, qua orchestrator — nguyên văn):
"feedback UI map trước, 1. làm một khu công viên có cây xanh, cảnh vật ... ở trung tâm map nhìn vào sẽ thấy đặc biệt và
diện tích lớn hơn những khu khác 2 các item nhà đang giống giống nhau không gây được sự đa dạng — hãy vẽ nhiều kiểu
thiết kế nhà hơn và trải đều map các trò chơi sẽ nằm chung 1 lô đất và có bảng hiệu là khu trò chơi". Quyết định V26-47
trong `docs/steering/decisions.md`.

Quyết định của người dùng (canh, 2026-11-05):

- Q: Trung tâm bản đồ? → A: Một khu công viên có cây xanh, cảnh vật ở trung tâm bản đồ, nhìn vào thấy đặc biệt và có diện tích lớn hơn những khu khác (AC-4.1, §7 "Công viên trung tâm") (source: stakeholder)
- Q: Nhà? → A: Các nhà đang giống nhau, không đa dạng — vẽ nhiều kiểu thiết kế nhà hơn và trải đều bản đồ (AC-4.1, §7 "Kiểu nhà", "Bản đồ thành phố") (source: stakeholder)
- Q: Các trò chơi đặt ở đâu? → A: Các trò chơi nằm chung một lô đất có biển hiệu "Khu trò chơi" (AC-4.1, AC-4.2, §7 "Khu trò chơi") (source: stakeholder)

Giả định (người duyệt có thể sửa khi duyệt):

- Q: Công viên lớn cỡ nào, có gì? → A: Chiếm 4 ô phố (2 × 2) ở chính giữa thị trấn, không con phố nào cắt qua, diện tích ≥ 2 lần mọi ô phố / lô đất khác; hàng rào cây hoặc lan can thấp, lối vào giữa mỗi cạnh; quảng trường có đài phun nước nhiều tầng ở chính giữa, lối đi lát đá tới bốn lối vào và tới góc phía Khu trò chơi, bãi cỏ, ≥ 24 cây thuộc ≥ 3 loại (tán tròn, lá kim, hoa anh đào), ≥ 6 bồn hoa, hồ viền đá có hoa súng và cầu gỗ (một đoạn lối đi), chòi nghỉ mát, ghế băng và đèn dọc lối đi; thay quảng trường và công viên nhỏ có hồ của V26-45 (AC-4.1, §7) (source: assumption — orchestrator: "đặc biệt, diện tích lớn hơn" cần con số để kiểm thử; 2 × 2 ô phố rõ ràng lớn nhất mà vẫn để đủ ô phố cho nhà và Khu trò chơi; gộp quảng trường vào công viên để trung tâm là một khu duy nhất)
- Q: Điểm xuất phát còn ở quảng trường không? → A: Có — giữa quảng trường, nay ở chính giữa công viên trung tâm; AC-12.7 (3 – 8 giây tới cửa xa nhất) giữ nguyên, bố cục mới vẫn khoảng 5 – 6 giây (AC-12.2, AC-12.7) (source: assumption — orchestrator: giữ điểm xuất phát và tốc độ mà 020 cũng dùng; không đổi hành vi đã kiểm)
- Q: Bao nhiêu kiểu nhà, "khác kiểu" là gì? → A: ≥ 8 kiểu; hai kiểu khác nhau khi khác ở ≥ 2 trong các đặc điểm mặt bằng, số tầng, kiểu mái, màu / chất liệu tường, cửa sổ, ban công / hiên, trong đó ≥ 1 là mặt bằng, số tầng hoặc kiểu mái (chỉ đổi màu không tính); mái ngói hoặc mái bằng có lan can; danh sách 9 kiểu gợi ý chỉ để định hướng thiết kế (§7 "Kiểu nhà") (source: assumption — orchestrator chọn ≥ 8 kiểu và các đặc điểm; product-analyst thêm quy tắc "≥ 2 đặc điểm, ≥ 1 về hình khối" để kiểm được và để không thể thỏa mãn chỉ bằng cách đổi màu — chính điều người dùng phàn nàn)
- Q: "Trải đều bản đồ" đo thế nào? → A: ≥ 16 nhà trang trí ngoài 6 công trình; có nhà ở cả bốn phía của công viên; mỗi ô phố có nhà có ≥ 2 kiểu; hai nhà liền nhau trong một dãy không cùng kiểu (§7 "Bản đồ thành phố") (source: assumption — orchestrator chọn hai quy tắc ô phố / dãy; product-analyst nâng số nhà tối thiểu từ 8 lên 16 để mỗi kiểu xuất hiện trung bình 2 lần và mọi phía đều có nhà)
- Q: Khu trò chơi ở đâu, lớn cỡ nào, có gì? → A: Lô đất phía bắc công viên, bên kia con phố, chiếm 2 ô phố (nhỏ hơn công viên), không con phố nào cắt qua; sân lát gạch, hàng rào thấp nhiều màu, cổng vòm quay về công viên mang biển hiệu ghi nguyên văn "Khu trò chơi", dây cờ / cờ và một vòng quay ngựa gỗ nhỏ chỉ để trang trí; 5 công trình #1, #2, #4 – #6 trong lô, cửa quay ra sân hoặc ra phố, điểm trước cửa trên mặt đi được (AC-4.1, AC-4.2, §7) (source: assumption — orchestrator: đối diện công viên để thấy ngay từ điểm xuất phát; 2 ô phố đủ chỗ cho 5 tòa nhà mà vẫn nhỏ hơn công viên)
- Q: Cửa hàng có vào Khu trò chơi không? → A: Không — Cửa hàng không phải trò chơi; là cửa hiệu trên cùng con phố, ngay phía tây lô, bên ngoài lô; thứ tự, tên, mô tả, hành động của bảng §7 giữ nguyên, chỉ cột hình gợi ý được làm mới (AC-4.2, §7) (source: assumption — orchestrator: người dùng nói "các trò chơi"; giữ Cửa hàng gần lô để vẫn dễ tìm)
- Q: Năm tên lơ lửng trong lô đứng sát nhau, trên điện thoại sẽ chồng nhau? → A: Khi sẽ chồng, tên của công trình đứng sau theo thứ tự §7 được nâng cao hơn, vẫn thẳng phía trên tòa nhà của nó và nối với tòa nhà bằng một đường dọc mảnh, không hai tên nào chồng nhau; góc nhìn ban đầu vẫn chứa trọn mọi tên (kể cả tên đã nâng) dưới thanh trên; NFR-4 (0 px chồng lấn, vùng chạm ≥ 44 px, chữ ≥ 14 px) và AC-4.3 không đổi (AC-4.6 mới, AC-4.2, AC-4.3, NFR-4) (source: assumption — orchestrator: mô phỏng góc nhìn ban đầu cho thấy năm tên chồng nhau ở 360 – 430 px; giữ "tên ngay phía trên công trình" của người dùng mà không hạ NFR-4; thứ tự §7 để QA đoán trước được tên nào được nâng) — *từ V26-48 góc nhìn ban đầu không còn phải chứa mọi tên; AC-4.6 áp dụng ở mọi góc nhìn, NFR-4 sửa theo*
- Q: Đi được ở đâu trong công viên và Khu trò chơi? → A: Thêm lối đi và cầu gỗ của công viên, quảng trường (trừ đài phun nước), bốn lối vào, sân và cổng của Khu trò chơi; không gồm bãi cỏ, bồn hoa, hàng rào, hồ, chòi nghỉ mát, vòng quay ngựa gỗ, tòa nhà; mọi điểm vẫn nối liền (AC-12.4, §7 "Mặt đi được") (source: assumption — orchestrator: như V26-45, nhân vật chỉ đi trên mặt lát; cầu cho phép băng qua hồ) — *V26-48 (người dùng): bãi cỏ đi được; hàng rào, bồn hoa, cây, hồ, chòi, vòng quay vẫn là vật cản*
- Q: Quay lại từ sảnh chờ thì nhân vật quay mặt hướng nào? → A: Quay lưng về phía cửa (thay "quay mặt ra phố", vì cửa trong Khu trò chơi có thể quay ra sân) (AC-12.2) (source: assumption — product-analyst: câu cũ sai với cửa quay ra sân; ý nghĩa giữ nguyên — nhân vật vừa bước ra khỏi tòa nhà)
- Q: Cờ, vòng quay ngựa gỗ khi giảm chuyển động? → A: Đứng yên như nước và cây (AC-11.5) (source: assumption — product-analyst: chuyển động trang trí mới phải theo cùng quy tắc giảm chuyển động)
- Q: Bản 2D, danh sách tương đương, 020? → A: Không đổi — bản 2D vẫn là lưới thẻ theo thứ tự §7 (REQ-11); 020 dùng điểm xuất phát / mặt đi được của 019 theo tham chiếu, câu chữ của 020 vẫn đúng nên không sửa (§10) (source: assumption — orchestrator: V26-47 chỉ là góp ý về hình bản đồ)
- Q: Biển hiệu "Khu trò chơi" có cần thêm vào prototype không? → A: Không — prototype `specs/screen-flow-design.html` chưa có S26 (§10); chữ trên biển hiệu ghi nguyên văn ở §7 "Khu trò chơi", AC-4.1 tham chiếu tới đó (source: assumption — product-analyst: spec là chuẩn khi prototype chưa có màn hình)

### Session 2026-11-05 (V26-48)

Yêu cầu của stakeholder (canh, 2026-11-05, góp ý về bản đồ S26 đã dựng theo V26-47, qua orchestrator — nguyên văn):
"hiện tại khi di chuyển nhân vật thì camera không di chuyển theo nhân vật dẫn đến không di chuyển hết toàn map được. và
phải có button chỉ đường khi click vào show ra các địa điểm có trong map và khi chọn thì nhân vật sẽ di chuyển đến vị
trí đó". Nguyên nhân trong spec (orchestrator): góc nhìn ban đầu (AC-4.3, thấy mọi công trình) cũng là mức nhỏ nhất
(AC-5.2), và AC-13.1 chỉ đi theo "trừ khi giới hạn của AC-5.1 không cho dịch thêm" → ở góc nhìn ban đầu góc nhìn không
bao giờ dịch được; mặt đi được (§7) chỉ gồm các con phố quanh công viên và Khu trò chơi nên nhân vật cũng không tới được
các con phố ngoài. Quyết định V26-48 trong `docs/steering/decisions.md`.

Yêu cầu bổ sung của stakeholder cùng ngày, trước khi V26-48 được duyệt (canh, 2026-11-05, qua orchestrator — nguyên văn):
"sữa phần khung chat là background transparent , dạng trong suốt bóng nước chibi để không che cảnh quan của map , và phải
mở rông giới hạn cho nhân vật đi được các chỗ trong map khi nào tới mép thành phố bìa rung mới không di chuyển được nữa ,
và khi vào init thì để ở gốc zoom 50%". Gộp vào V26-48 (sửa tại chỗ các mục bên dưới); phần khung chat thuộc 020 (020
§12 Session 2026-11-05 (V26-48)).

Quyết định của người dùng (canh, 2026-11-05):

- Q: Góc nhìn khi nhân vật di chuyển? → A: Góc nhìn phải di chuyển theo nhân vật để HV di chuyển được hết toàn bộ bản đồ (AC-4.3, AC-5.1, AC-5.2, AC-12.4, AC-13.1) (source: stakeholder)
- Q: Tìm các địa điểm thế nào? → A: Có nút "Chỉ đường"; bấm vào hiện ra các địa điểm có trong bản đồ; chọn một địa điểm thì nhân vật di chuyển đến vị trí đó (REQ-14, REQ-15) (source: stakeholder)
- Q: Nhân vật đi được ở đâu (yêu cầu bổ sung)? → A: **Mọi chỗ trên mặt đất**: phố, vỉa hè, lối đi công viên **và bãi cỏ công viên, sân sau các dãy nhà, bãi cỏ quanh thị trấn**; vẫn không đi được: tòa nhà (kể cả chòi nghỉ mát, vòng quay ngựa gỗ), nước (trừ cầu gỗ), cây, bồn hoa, hàng rào cây / hàng rào / lan can, đồ vật trên phố (đèn, ghế, bồn cây); **một dải bìa rừng bao quanh toàn bộ bản đồ**, nhân vật dừng ở bìa rừng — giới hạn ngoài duy nhất. Thay "chỉ phố tới mép thị trấn" của bản V26-48 trước và phần "không đi qua bãi cỏ" của AC-12.4 / AC-12.5 / §7; giữ quy tắc lộ trình ≤ 1,2 lần ngắn nhất (AC-4.1, AC-12.4, AC-12.5, §7 "Mặt đi được", "Thị trấn, bãi cỏ quanh thị trấn và bìa rừng") (source: stakeholder)
- Q: "Zoom 50 % lúc mở" nghĩa là gì (yêu cầu bổ sung)? → A: **Giữa nhỏ nhất và lớn nhất**: 0 % = nhỏ nhất (toàn bộ bản đồ), 100 % = lớn nhất; góc nhìn ban đầu ở 50 %, nhân vật ở giữa (AC-4.3, AC-5.2, §7 "Mức phóng to và góc nhìn ban đầu") (source: stakeholder)

Giả định (người duyệt có thể sửa khi duyệt):

- Q: Góc nhìn ban đầu và các mức phóng to? → A: (cập nhật theo yêu cầu bổ sung) Tỷ lệ = px của 1 mét bản đồ theo phương ngang màn hình; mức nhỏ nhất (0 %) = toàn bộ bản đồ bên trong mép bìa rừng cùng 2 mét bìa rừng mỗi phía trọn trong cửa sổ (bìa rừng luôn thấy được ở bốn phía khi thu nhỏ hết cỡ); mức lớn nhất (100 %) = cạnh ngắn hơn của cửa sổ trải 9 mét bản đồ (thay "2 lần mức ban đầu", vì mức ban đầu nay được định nghĩa bằng phần trăm); p % tuyến tính theo tỷ lệ; góc nhìn ban đầu = 50 %, nhân vật ở giữa, cả khi quay lại từ sảnh chờ / Cửa hàng; bỏ "cả công viên trọn trong cửa sổ" và "mọi công trình, tên và nhân vật nằm trọn ở góc nhìn ban đầu"; phần trăm không hiển thị cho HV (AC-4.3, AC-5.2, §7) (source: assumption — orchestrator đề xuất 9 mét bản đồ và 50 % tuyến tính theo tỷ lệ: 9 mét đủ gần để thấy rõ nhân vật và cửa tòa nhà trên điện thoại; tuyến tính theo tỷ lệ dễ đo; người dùng không yêu cầu hiển thị phần trăm, các nút "Phóng to" / "Thu nhỏ" đủ dùng; product-analyst chọn thêm 2 mét bìa rừng ở mức nhỏ nhất để HV thấy rõ "bản đồ kết thúc ở bìa rừng")
- Q: Bãi cỏ quanh thị trấn và bìa rừng rộng bao nhiêu, sân sau bị nhà bao kín? → A: Bãi cỏ quanh thị trấn ≥ 6 mét bản đồ mỗi phía, đi được trừ thân cây; bìa rừng ≥ 4 mét bản đồ, cây rậm, ở cả bốn phía, không đi được, không chọn được; AC-4.1 nay cho phép rừng cây chỉ ở dải bìa rừng (trước đó cấm "rừng cây" từ V26-45); phần đất bị vật cản bao kín hoàn toàn (ví dụ sân sau bị nhà bao kín) không thuộc mặt đi được để mặt đi được vẫn liền một khối — chạm vào đó → điểm đi được gần nhất; vào công viên chỉ qua bốn lối vào, vào sân Khu trò chơi qua cổng hoặc phía mở ra phố (hàng rào là vật cản) (AC-4.1, AC-12.4, AC-12.5, §7, §8) (source: assumption — product-analyst: con số để kiểm thử; giữ quy tắc "mặt đi được liền một khối" của V26-45; lối vào và cổng giữ ý nghĩa vì hàng rào vẫn là vật cản)
- Q: Giới hạn kéo? → A: Ở mọi mức lớn hơn mức nhỏ nhất, kéo được tới khi bất kỳ điểm nào của bản đồ (kể cả bãi cỏ sát bìa rừng) tới giữa cửa sổ; dừng khi điểm mặt đất ở giữa cửa sổ chạm mép bìa rừng (§7); ở mức nhỏ nhất toàn bộ bản đồ nằm trọn trong cửa sổ, không dịch. Quy tắc "phần ngoài mép bản đồ ≤ 10% cửa sổ" được thay bằng quy tắc theo điểm giữa cửa sổ (AC-5.1) (source: assumption — orchestrator muốn giới hạn áp dụng trên toàn bản đồ; product-analyst đổi cách đo: trong góc nhìn chéo bản đồ hiện ra như hình thoi, nên "≤ 10% ngoài mép" không bảo đảm đưa được phần rìa vào giữa cửa sổ và trên thực tế đã được hiểu thành "giữ góc nhìn trên phần lõi" — đúng lỗi người dùng gặp; quy tắc điểm giữa cửa sổ đo được, bảo đảm tới mọi chỗ, và phía ngoài mép bìa rừng thấy được là rừng)
- Q: Góc nhìn đi theo khi nào? → A: Từ lúc S26 mở, ở mọi mức phóng to, mỗi khi nhân vật đi (cách mép ≥ 20%); kéo thì thôi đi theo; "Về nhân vật" hoặc một đích mới (chạm điểm / công trình, chọn điểm đến "Chỉ đường") bật lại; REQ-13 lên P1 (AC-13.1, AC-13.2, AC-15.2) (source: assumption — orchestrator; đây là phần lõi của lời phàn nàn; AC-13.2, AC-13.3 giữ nghĩa cũ)
- Q: Đi được tới đâu? → A: *Thay bởi quyết định của người dùng ở trên (mọi chỗ trên mặt đất tới bìa rừng).* Giữ: điểm xuất phát và AC-12.7 (3 – 8 giây tới cửa xa nhất) không đổi; đi tới bìa rừng lâu hơn, không giới hạn thời gian (AC-12.7, §8) (source: assumption — orchestrator; 020 dùng chung mặt đi được, §10)
- Q: Nút "Chỉ đường" ở đâu, có trên bản 2D không? → A: Cạnh "Phóng to" / "Thu nhỏ" / "Về nhân vật", chỉ trên bản 3D; bản 2D không có (không có nhân vật để đi, thẻ vẫn mở ngay) (AC-14.1, AC-11.3) (source: assumption — orchestrator)
- Q: Bảng "Chỉ đường" trông thế nào, có những gì? → A: Tiêu đề "Chỉ đường", nút "Đóng"; bảng nổi ngay cạnh nút khi cửa sổ rộng hơn 430 px, bảng trượt lên từ cạnh dưới khi từ 430 px trở xuống; 10 điểm đến: 6 công trình theo thứ tự §7 (tên, mô tả ngắn, nhãn "Sắp ra mắt" / "Đang chơi dở" như AC-11.1) rồi "Quảng trường đài phun nước", "Hồ và cầu gỗ", "Chòi nghỉ mát", "Cổng Khu trò chơi" với mô tả ngắn ở §7; nhà trang trí, con phố, HV khác không phải điểm đến (AC-14.2, AC-14.3, §7 "Điểm đến chỉ đường", §9) (source: assumption — orchestrator chọn danh sách và cách trình bày; product-analyst đặt tên ngắn, mô tả và điểm đích cụ thể: điểm trước cửa, điểm xuất phát, giữa mặt cầu, điểm đi được gần tâm chòi nhất, giữa cổng vòm — để QA kiểm được) — *tiêu đề, "Đóng", mô tả, bảng trượt từ cạnh dưới và tên "Quảng trường đài phun nước" được thay ngày 2026-11-06 bởi V26-49: menu dọc có biểu tượng 3D và tên ngắn ("Quảng trường"); danh sách 10 điểm đến được thay cùng ngày bởi V26-50: 5 điểm đến, "Khu trò chơi" thay 5 tòa nhà trò chơi / "Sắp ra mắt" và "Cổng Khu trò chơi"*
- Q: Tới công trình bằng "Chỉ đường" có mở công trình không? → A: Không — nhân vật dừng trước cửa, quay mặt về cửa, không có màn hình đang tải, S24 hay dòng "Sắp ra mắt"; chạm công trình đó sau đó thì mở ngay (AC-12.6); danh sách tương đương vẫn mở ngay (AC-11.1) (AC-15.3) (source: assumption — orchestrator: "Chỉ đường" là dẫn đường, không phải chọn; tránh mở màn hình bất ngờ sau một quãng đi dài)
- Q: Chọn điểm đến khi đang đi, chọn đúng đích đang đi tới, đã đứng tại điểm đến? → A: Đổi đích từ vị trí hiện tại và bỏ hành động công trình đang chờ (như AC-12.8); đúng đích đang đi tới → đi tiếp không dừng, hành động chờ (nếu có) bị bỏ, góc nhìn đi theo lại; đã đứng tại điểm đến → bảng đóng, không đi (AC-15.1, AC-15.2, AC-15.4, §8) (source: assumption — orchestrator; product-analyst: "chọn trong Chỉ đường luôn bỏ hành động chờ" là một quy tắc duy nhất, dễ đoán)
- Q: Mở / đóng bảng có ảnh hưởng việc đi không? → A: Mở bảng không dừng việc đi; đóng bảng mà không chọn (nút "Đóng", Escape, chọn lại "Chỉ đường", chạm ra ngoài) giữ nguyên đích, dấu đích, hành động chờ và việc đi theo; một lần chạm bản đồ ra ngoài bảng chỉ đóng bảng (không đặt đích, không chọn công trình hay nhân vật), chạm một nút của S26 thì nút đó vẫn làm việc của nó; kéo bản đồ khi bảng nổi đang mở → bảng đóng, bản đồ dịch (AC-14.5, §8) (source: assumption — orchestrator cho phần mở / đóng; product-analyst cho chạm ra ngoài — tránh nhân vật đi bất ngờ khi HV chỉ muốn đóng bảng)
- Q: Bàn phím? → A: Tab tới "Chỉ đường", Enter / Space mở, tiêu điểm vào điểm đến đầu tiên, mũi tên lên / xuống và Tab giữa các điểm đến và "Đóng", Enter / Space chọn, Escape đóng; đóng bảng (mọi cách trừ khi hộp thoại khác mở) đưa tiêu điểm về "Chỉ đường"; tên đọc được = tên, mô tả, nhãn (AC-14.4, AC-14.5, NFR-6) (source: assumption — orchestrator) — *thay bởi V26-49: bàn phím kiểu menu (mũi tên quay vòng, Home / End, Tab đóng menu, không có "Đóng")*
- Q: Bảng "Chỉ đường" cùng "Lịch sử xu" hay các bảng / hộp của 020? → A: Không bao giờ mở cùng lúc với "Lịch sử xu"; "Lịch sử xu" hay một hộp thoại khác (ví dụ hộp lời mời của 020) mở thì bảng "Chỉ đường" đóng; bảng "Chỉ đường" không bị bảng 020 che — trên máy tính nổi ở phía nút, xa bảng 020 ghim ở cạnh trái; trên điện thoại trượt lên che bảng 020 ghim ở cạnh dưới, đóng thì bảng 020 như cũ (AC-14.3, AC-14.6, §8) (source: assumption — product-analyst: một lớp phủ tại một thời điểm, không đổi trạng thái thu gọn / mở rộng của 020; lời mời của 020 chỉ có 30 giây nên được ưu tiên) — *từ V26-49 bảng của 020 không ghim sẵn mà mở từ nút tròn chat; menu "Chỉ đường" nổi trên mọi bảng chat; trên điện thoại bảng chat đang mở che cột nút bản đồ*
- Q: "Lịch sử xu" mở khi nhân vật đang đi tới một điểm đến "Chỉ đường"? → A: Nhân vật đi tiếp (không có hành động chờ để hủy); AC-12.9 chỉ áp dụng khi nhân vật đi tới công trình để thực hiện hành động của nó; đóng "Lịch sử xu" → góc nhìn là góc nhìn đi theo hiện tại (AC-12.9, AC-6.2) (source: assumption — product-analyst: trước V26-48 mọi lần đi tới công trình đều có hành động chờ nên nghĩa cũ của AC-12.9 không đổi; AC-6.2 "cùng góc nhìn" không thể đúng khi góc nhìn đang đi theo)
- Q: Giảm chuyển động, thiết bị chậm? → A: Chọn điểm đến → nhân vật ở ngay điểm đích, quay về cửa nếu là công trình, góc nhìn không trượt, không mở công trình (AC-15.5) (source: assumption — orchestrator; như AC-11.5)
- Q: HV khác thấy việc đi bằng "Chỉ đường"? → A: Có, như mọi lần đi — một lần đi bằng "Chỉ đường" là một lần đi của REQ-12, 020 AC-2.1 áp dụng; tác động lên 020 ghi ở §10 và trong spec 020 (sửa cùng V26-48: khung chat trong suốt, mặt đi được mới, NFR-3 ở mức nhỏ nhất) (source: assumption — orchestrator)
- Q: Các con số đo được? → A: NFR-2 thêm "ở mọi mức phóng to, kể cả toàn bộ bản đồ" và "nhân vật bắt đầu đi ≤ 150 ms kể cả đích là điểm đi được xa nhất / sau khi chọn điểm đến"; NFR-4: vùng chạm ≥ 44 px ở mọi mức phóng to, tên lơ lửng không chồng nhau ở mọi góc nhìn và không bao giờ che số dư / nút (thay "ở góc nhìn ban đầu", vì góc nhìn ban đầu không còn thấy hết); NFR-6 thêm bảng "Chỉ đường"; NFR-10 mới: bảng mở ≤ 100 ms, ≤ 60% chiều cao trên điện thoại (cuộn bên trong), ≤ 360 px rộng từ 1024 px, mục cao ≥ 44 px; mục tiêu §2: 100% con phố tới được, ≥ 20% lần mở S26 bản 3D dùng "Chỉ đường" (source: assumption — product-analyst: biến yêu cầu thành con số kiểm được; ≤ 60% để vẫn thấy nhân vật phía trên bảng trên điện thoại) — *NFR-10 thay ngày 2026-11-06 bởi V26-49: menu ≤ 70 % chiều cao trên điện thoại, ≤ 280 px từ 1024 px, biểu tượng ≥ 32 px trong ≤ 2 giây*
- Q: Đường chỉ dẫn trên mặt đất, tìm kiếm, minimap? → A: Ngoài phạm vi (§9) — người dùng chỉ yêu cầu danh sách và đi tới (source: assumption — product-analyst: giữ phạm vi nhỏ)
- Q: Nút / bảng "Chỉ đường" có cần thêm vào prototype không? → A: Không — prototype `specs/screen-flow-design.html` chưa có S26 (như V26-47); câu chữ ghi nguyên văn ở §7 (source: assumption — product-analyst: spec là chuẩn khi prototype chưa có màn hình; `check-spec-prototype` chỉ báo thêm tên bảng §7 "Điểm đến chỉ đường" — không phải câu chữ giao diện, như "Công trình trên bản đồ" đã báo từ trước)

### Session 2026-11-06 (V26-49)

Yêu cầu của stakeholder (canh — chủ dự án, 2026-11-06, qua orchestrator — nguyên văn): "sessiton chat tăng chiều dài lên ,
và các button , input typing, rồi bóng message đều thiết kế theo trang suốt theo style chibi giọt nước , button icon chat
click vào mới mở session chat , phần bản đồ cũng vậy click vào mở ra list item theo chiều dọc như các menu trên iphone chứ
không cần modal từng item là icon 3D địa điểm và có dòng chữ ngắn gọn tên địa điểm ,". Phần chat thuộc 020 (020 §12
Session 2026-11-06 (V26-49)). Bối cảnh: V26-48 cho "Chỉ đường" một nút dạng viên thuốc mở một bảng có tiêu đề, nút
"Đóng", tên và mô tả của từng điểm đến, trượt từ cạnh dưới trên điện thoại (REQ-14, NFR-10). Quyết định V26-49 trong
`docs/steering/decisions.md`.

Quyết định đã chọn (chế độ tự động, người duyệt có thể đổi khi duyệt lại):

- Q: Nút "Chỉ đường" trông thế nào? → A: Nút tròn 48 px (biểu tượng bản đồ, tên đọc được "Chỉ đường", chú thích) trong cột với "Phóng to" / "Thu nhỏ" / "Về nhân vật"; bốn nút tròn này theo kiểu giọt nước trong suốt của 020 (cùng quy tắc tương phản; đục khi giảm độ trong suốt / tăng tương phản); vẫn chỉ trên bản 3D (AC-14.1, REQ-16) (source: assumption — orchestrator, V26-49)
- Q: "Click vào mở ra list item theo chiều dọc như các menu trên iphone chứ không cần modal"? → A: Chọn nút mở một menu dọc gắn liền với nút, như menu ngữ cảnh / kéo xuống của iPhone — bề mặt giọt nước trong suốt, bo tròn, **không tiêu đề, không nút "Đóng", không mô tả**; mỗi điểm đến một dòng theo thứ tự §7: **biểu tượng 3D của địa điểm** + **tên ngắn**; dòng "Sắp ra mắt" có ổ khóa, dòng #2 có "Đang chơi dở" khi có (giữ thông tin đó, ngắn gọn); cùng một menu ở mọi chiều rộng (không bảng trượt từ dưới), nằm trọn trong cửa sổ, cuộn bên trong khi không vừa (≤ 70 % chiều cao ở 360×640 – 430×932), dòng ≥ 44 px, rộng ≤ 280 px từ 1024 px; không bị bảng của 020 che (AC-14.3 viết lại); đóng khi: chọn một dòng (AC-15.1 không đổi), chạm ra ngoài (không đặt đích — giữ nghĩa AC-14.5), Escape, chọn lại "Chỉ đường"; AC-14.6 không đổi (AC-14.2 – AC-14.6, NFR-10) (source: assumption — orchestrator, V26-49) — *ổ khóa, "Đang chơi dở" trong menu và việc cuộn có thanh cuộn được thay ngày 2026-11-06 bởi V26-50 (không nhãn, 5 dòng vừa trọn menu, cuộn không thanh cuộn khi cửa sổ quá thấp)*
- Q: Bàn phím / trình đọc màn hình? → A: Theo kiểu menu: mở → tiêu điểm vào dòng đầu; mũi tên lên / xuống (quay vòng), Home / End; Enter / Space chọn; Escape đóng và đưa tiêu điểm về "Chỉ đường"; Tab đóng menu và đi tiếp; tên đọc được của dòng = tên ngắn + nhãn (nếu có) (AC-14.4) (source: assumption — orchestrator, V26-49)
- Q: Tên ngắn ("dòng chữ ngắn gọn tên địa điểm")? → A: Cột "Tên ngắn" ở §7 "Điểm đến chỉ đường" (câu chữ nguyên văn): #1 – #6 = tên lơ lửng của công trình (không đổi: "Chạy cùng chibi", "AI là triệu phú", "Cửa hàng", "Sắp ra mắt" × 3), #7 "Quảng trường", #8 "Hồ và cầu gỗ", #9 "Chòi nghỉ mát", #10 "Cổng Khu trò chơi"; mô tả không còn hiển thị trong menu (danh sách tương đương và bản 2D giữ mô tả của chúng) (§7) (source: assumption — orchestrator, V26-49) — *thay ngày 2026-11-06 bởi V26-50: 5 dòng "Khu trò chơi", "Cửa hàng", "Quảng trường", "Hồ và cầu gỗ", "Chòi nghỉ mát"*
- Q: "Icon 3D địa điểm" là gì? → A: Một hình vuông nhỏ của địa điểm vẽ từ chính bản đồ 3D (cùng hình dáng và hướng nhìn như bản đồ), không có nhân vật của HV hay HV khác; giống nhau cho mọi HV của workspace; hình giữ chỗ trung tính tới khi sẵn sàng; đo được: biểu tượng hiện p95 ≤ 2 giây sau khi bản đồ 3D tải xong, menu vẫn hiện p95 ≤ 100 ms sau khi chọn nút (AC-14.7, AC-14.8, NFR-10) (source: assumption — orchestrator, V26-49)

Giả định thêm của product-analyst (người duyệt có thể sửa khi duyệt):

- Q: Mô tả của #7 – #10 (V26-48) còn dùng ở đâu không? → A: Không — bỏ khỏi §7 (chỉ bảng "Chỉ đường" cũ dùng chúng); mô tả của #1 – #6 vẫn ở bảng "Công trình trên bản đồ" cho danh sách tương đương và bản 2D (§7) (source: assumption — product-analyst, V26-49 — không giữ câu chữ giao diện không còn hiển thị ở đâu)
- Q: Biểu tượng 3D cho thấy gì, có gì không? → A: Mỗi dòng một địa điểm cụ thể (cột "Biểu tượng 3D" của §7: tòa nhà #1 – #6, quảng trường với đài phun nước, hồ và cầu gỗ, chòi nghỉ mát, cổng vòm có biển hiệu); không nhân vật, dấu đích, tên lơ lửng hay vầng sáng làm nổi bật; hình tĩnh; giống nhau cho mọi HV và workspace; cạnh ≥ 32 px; hình giữ chỗ không làm dòng nhảy khi biểu tượng thay vào (AC-14.7, AC-14.8, NFR-10) (source: assumption — product-analyst, V26-49 — để QA kiểm được; tên lơ lửng trong hình nhỏ không đọc được và trùng tên ngắn; hình tĩnh tránh chuyển động ngoài ý muốn và nhẹ cho điện thoại) — *V26-50: tòa nhà #1, #2, #4 – #6 và cổng vòm gộp thành biểu tượng "Khu trò chơi"; cạnh ≥ 44 px, ảnh ≥ 2 lần cạnh hiển thị theo điểm ảnh thiết bị, địa điểm trải ≥ 80 % cạnh*
- Q: Tên đọc được của dòng "Sắp ra mắt"? → A: Chỉ "Sắp ra mắt" — ổ khóa và biểu tượng 3D không được đọc riêng (§7, AC-14.4) (source: assumption — product-analyst, V26-49 — tên đã nói điều ổ khóa nói; trình đọc màn hình còn đọc vị trí của dòng) — *từ V26-50 menu không còn dòng "Sắp ra mắt"; tên đọc được = tên ngắn*
- Q: Tab và Shift + Tab? → A: Cả hai đóng menu, tiêu điểm đi tới phần tử kế tiếp / phía trước nút "Chỉ đường", không đưa về nút (AC-14.4, AC-14.5) (source: assumption — product-analyst, V26-49 — hành vi menu chuẩn; orchestrator chỉ nêu Tab)
- Q: Cột nút nằm đâu, có chú thích cho nút khác không? → A: Góc dưới bên phải của bản đồ (như đã xây; nút tròn chat của 020 ở góc dưới bên trái); chỉ "Chỉ đường" có chú thích (nút mới, biểu tượng bản đồ chưa quen) (AC-14.1, §9) (source: assumption — product-analyst, V26-49)
- Q: "Cùng quy tắc tương phản" với 020 đo thế nào? → A: Độ đục tổng ≤ 70 % ở mọi điểm của nút và menu; chữ ≥ 4,5:1, biểu tượng / viền ≥ 3:1 trên màu thực tế phía sau trong trường hợp xấu nhất (nền thử toàn đen / toàn trắng); NFR-6 đo thêm trên 3 cảnh bản đồ và 2 nền thử, thêm tiêu chí 1.4.11 (REQ-16, §7, NFR-6) (source: assumption — product-analyst, V26-49 — cùng con số với 020 AC-12.2, AC-12.5) — *V26-50: viền ngoài của menu không còn phải ≥ 3:1 (AC-16.2, AC-16.5); bốn nút tròn giữ quy tắc*
- Q: Chạm vào chỗ trong suốt của menu / nút? → A: Là thao tác trên menu / nút — không đặt đích, không chọn phía sau, không kéo bản đồ, không đóng menu (AC-16.4) (source: assumption — product-analyst, V26-49 — như 020 AC-12.4; tránh nhân vật đi bất ngờ)
- Q: Bảng chat của 020 nay chỉ mở khi HV muốn — mức phóng to có còn trừ bảng đó? → A: Không — tính theo cửa sổ trừ thanh trên; mở / thu gọn chat không làm bản đồ đổi mức hay nhảy (§7) (source: assumption — product-analyst, V26-49 — trước đây bảng mở sẵn trên máy tính nên trừ ra không gây nhảy; nay trừ ra sẽ làm bản đồ nhảy mỗi lần mở chat; bảng đã trong suốt)
- Q: Trên điện thoại bảng chat của 020 (cao 70 %) che cột nút bản đồ? → A: Được che tới khi HV thu gọn bảng chat (020 NFR-9); menu "Chỉ đường" khi đang mở vẫn nằm trên bảng chat (AC-14.3) (source: assumption — product-analyst, V26-49 — 30 % phía trên ở 360×640 không đủ chỗ cho bốn nút 48 px; cần người duyệt xác nhận)
- Q: Tạo biểu tượng có làm bản đồ giật không? → A: NFR-2 (trung vị ≥ 30, phần trăm thứ 5 ≥ 24 khung hình/giây) đo cả trong 60 giây đầu sau khi bản đồ tải xong, lúc biểu tượng đang được tạo (NFR-2) (source: assumption — product-analyst, V26-49 — biểu tượng được tạo trên chính thiết bị yếu nhất)

### Session 2026-11-06 (V26-50)

Yêu cầu của stakeholder (canh — chủ dự án, 2026-11-06, góp ý về menu "Chỉ đường" đã dựng theo V26-49, qua orchestrator
— nguyên văn): "thứ 2 là về bản đồ chỉ đường bỏ border màu đen bên ngoài , thay bằng màu xám nhạt và bỏ thanh scroll đi
và gộp các game thành 1 địa điểm là khu trò chơi , hình các item địa điểm phải nét hơn". Bối cảnh: menu đã dựng có viền
ngoài tối 1 px (để đạt "viền menu ≥ 3:1" của AC-16.2 cũ), hiện thanh cuộn khi các dòng không vừa (10 dòng, AC-14.3,
NFR-10 cũ) và biểu tượng 40 px. Quyết định V26-50 trong `docs/steering/decisions.md`.

Quyết định đã chọn (orchestrator, người duyệt có thể đổi khi duyệt lại):

- Q: "Gộp các game thành 1 địa điểm là khu trò chơi" nghĩa là gì? → A: Menu có **5 điểm đến** theo thứ tự "Khu trò chơi", "Cửa hàng", "Quảng trường", "Hồ và cầu gỗ", "Chòi nghỉ mát". "Khu trò chơi" thay 5 tòa nhà trò chơi / "Sắp ra mắt" (#1, #2, #4 – #6 cũ) và "Cổng Khu trò chơi" (#10 cũ): điểm đích là giữa cổng vòm của lô (điểm của #10 cũ); trên đường đi không tòa nhà nào được làm nổi bật; tới nơi không mở gì (như AC-15.3 cho mọi điểm đến); biểu tượng 3D cho thấy lô: cổng vòm có biển hiệu và các tòa nhà trò chơi phía sau. "Cửa hàng" không đổi (điểm trước cửa, được làm nổi bật khi đi tới, quay về cửa, không mở gì). Menu **không còn ổ khóa hay "Đang chơi dở"** (hai thứ này vẫn ở tên lơ lửng và danh sách tương đương của AC-11.1); tên đọc được của mỗi dòng = tên ngắn (AC-14.2, AC-14.4, AC-15.1, AC-15.3, AC-15.5, §7 "Điểm đến chỉ đường") (source: assumption — orchestrator, V26-50)
- Q: "Bỏ border màu đen bên ngoài, thay bằng màu xám nhạt"? → A: Viền ngoài của menu là một đường mảnh màu xám nhạt (không tối). AC-16.2 sửa: chỉ bốn nút tròn giữ quy tắc biểu tượng / viền ≥ 3:1 trên nền xấu nhất; chữ trong menu vẫn ≥ 4,5:1; viền ngoài của menu không còn phải đạt 3:1 — menu được nhận ra nhờ các dòng, bóng đổ mềm và viền sáng; giữ tiêu chí kiểm được (AC-16.2, AC-16.5 mới, NFR-6, §7 "Kiểu giọt nước trong suốt") (source: assumption — orchestrator, V26-50)
- Q: "Bỏ thanh scroll"? → A: Menu không bao giờ hiện thanh cuộn. Với 5 dòng menu vừa trọn ở mọi cửa sổ 360×640 – 1920×1080 (dòng ≥ 44 px, menu ≤ 70 % chiều cao cửa sổ trên điện thoại); ở cửa sổ quá thấp cho mọi dòng (ví dụ điện thoại cầm ngang) vẫn cuộn được bằng vuốt, bánh xe và bàn phím, không hiện thanh cuộn (AC-14.3, AC-14.9 mới, NFR-10) (source: assumption — orchestrator, V26-50)
- Q: "Hình các item địa điểm phải nét hơn"? → A: Mỗi biểu tượng 3D hiển thị cạnh ≥ 44 px và ảnh có cạnh ≥ 2 lần cạnh hiển thị tính bằng điểm ảnh thiết bị (≥ 88 × 88 ở tỷ lệ điểm ảnh 1, ≥ 176 × 176 ở tỷ lệ 2) để nét trên màn hình mật độ cao; địa điểm lấp gần hết hình vuông (khung hình bám sát); biểu tượng vẫn hiện p95 ≤ 2 giây sau khi bản đồ tải xong; NFR-2 vẫn giữ (AC-14.7, NFR-10, §7 "Biểu tượng 3D địa điểm") (source: assumption — orchestrator, V26-50)

Giả định thêm của product-analyst (người duyệt có thể sửa khi duyệt):

- Q: "Xám nhạt" đo thế nào khi viền nằm trên nền trong suốt? → A: Đo trên màu thực tế như AC-16.2: trên nền thử toàn trắng tương phản giữa viền và nền trắng từ 1,1:1 đến 2:1 (thấy được nhưng nhạt — viền đen / tối cũ có ≥ 3:1 nên không đạt), trên nền thử toàn đen viền không tối hơn nền menu ngay bên trong (là một đường sáng, không phải đường tối); dày 1 – 2 px; không áp dụng khi thiết bị ở một chế độ của AC-16.3 (giảm độ trong suốt, tăng tương phản, tương phản cao — màu do chế độ đó quyết định) (AC-16.5) (source: assumption — product-analyst, V26-50 — viền bán trong suốt đổi màu theo nền nên không thể nêu một màu cố định; hai phép đo trên hai nền thử đã dùng cho AC-16.2 phân biệt được "xám nhạt" với "đen" mà vẫn cho phép độ đục tổng ≤ 70 % của AC-16.1)
- Q: Viền ngoài của menu không đạt 3:1 có vi phạm WCAG 1.4.11 (NFR-6)? → A: Không — 1.4.11 chỉ đòi tương phản cho phần hình cần để nhận ra thành phần; menu được nhận ra nhờ các dòng có chữ (≥ 4,5:1), nên viền ngoài là trang trí và đo theo AC-16.5; biểu tượng và viền của bốn nút tròn vẫn đo theo 1.4.11 (NFR-6) (source: assumption — product-analyst, V26-50 — giữ NFR-6 ở mức WCAG 2.1 AA mà vẫn làm theo yêu cầu của chủ dự án)
- Q: Tách việc cuộn không thanh cuộn thành AC riêng? → A: Có — AC-14.3 nói menu không bao giờ có thanh cuộn; AC-14.9 mới nói cách cuộn khi cửa sổ quá thấp: vuốt / kéo, bánh xe chuột hay bàn di chuột, bàn phím (dòng có tiêu điểm luôn được cuộn vào trong menu), và một lần kéo quá 10 px trong menu chỉ cuộn menu — không kéo bản đồ, không chọn dòng (cùng ngưỡng 10 px của AC-5.5) (AC-14.3, AC-14.9) (source: assumption — product-analyst, V26-50 — mỗi AC một hành vi để QA kiểm riêng; khi không có thanh cuộn, vuốt trong menu dễ bị hiểu thành kéo bản đồ hay chọn dòng)
- Q: "Vừa trọn ở mọi cửa sổ 360×640 – 1920×1080" áp dụng cho cửa sổ nằm ngang thấp hơn 640 px? → A: Không — NFR-10 đo "menu chứa đủ 5 dòng không cần cuộn" ở mọi cửa sổ rộng 360 – 1920 px và cao 640 – 1080 px; cửa sổ thấp hơn (điện thoại cầm ngang 640×360…) theo AC-14.9 (NFR-10, §8) (source: assumption — product-analyst, V26-50 — đúng ví dụ "điện thoại cầm ngang" của orchestrator; 5 dòng ≥ 44 px cùng cột nút bản đồ không chắc vừa 360 px chiều cao)
- Q: "Lấp gần hết hình vuông" đo thế nào? → A: Phần hình của địa điểm trải ≥ 80 % cạnh của hình vuông theo chiều ngang hoặc theo chiều dọc (AC-14.7, §7) (source: assumption — product-analyst, V26-50 — con số để QA đo trên ảnh chụp; một chiều là đủ vì địa điểm nhìn chéo có thể dẹt hoặc cao)
- Q: Biểu tượng "Khu trò chơi" phải thấy những tòa nào? → A: Cổng vòm có biển hiệu cùng ít nhất 2 tòa nhà trò chơi của lô phía sau cổng, như trên bản đồ; không bắt buộc đủ 5 tòa (khung hình bám sát làm các tòa xa có thể bị cắt) (§7) (source: assumption — product-analyst, V26-50 — vẫn nhận ra đây là khu trò chơi, không mâu thuẫn với quy tắc 80 %)
- Q: Tỷ lệ điểm ảnh đổi khi S26 đang mở (phóng to trình duyệt, kéo sang màn hình khác)? → A: Không bắt buộc tạo lại biểu tượng; NFR-10 đo theo tỷ lệ điểm ảnh lúc S26 mở (biểu tượng tạo ở 2 lần nên phóng to trình duyệt 200 % vẫn không nhòe) (NFR-10, §8, §9) (source: assumption — product-analyst, V26-50 — giữ phạm vi nhỏ; trường hợp hiếm)
- Q: Cỡ biểu tượng ≥ 44 px có làm menu không vừa? → A: Không — 5 dòng (mỗi dòng ≥ 44 px, biểu tượng ≥ 44 px) vừa trong 70 % của 640 px; từ 1024 px menu vẫn rộng ≤ 280 px (NFR-10) (source: assumption — product-analyst, V26-50 — kiểm tra nhẩm: 5 × ~56 px + lề < 448 px)
- Q: Có ảnh hưởng tới 020 hay 017 / 018 / 012 không? → A: Không sửa spec nào khác: 020 chỉ tham chiếu 019 bằng mã AC / REQ, không nêu tên điểm đến; viền ngoài khung chat của 020 cũng không phải đạt 3:1 (020 AC-12.2) nên menu nay khớp với 020; lối vào trò chơi, tên lơ lửng, nhãn "Đang chơi dở" trên công trình và danh sách tương đương giữ nguyên (§10) (source: assumption — product-analyst, V26-50)

### Session 2026-12-03 (V26-95)

Bối cảnh: từ 2026-12-01 chủ dự án (canh) ra nhiều quyết định cho S26 và yêu cầu **code trước, ghi `decisions.md`, sửa
spec sau** (V26-69 – V26-94, trạng thái "Applied in code — spec change pending"). Spec 019 được mở lại (`draft`, lý do
V26-95) để ghi các quyết định đó vào; **code là chuẩn** cho con số, câu chữ và thứ tự, nội dung từng dòng quyết định cho
ý định. Cùng lúc ghi vào 019 các công trình / dòng menu mà 021, 022, 023, 024 đã hoãn "tới lần đổi spec 019 kế tiếp".

Các quyết định đã ghi vào spec:

- Q: V26-69 — các tòa nhà chủ đề phân bố khắp bản đồ, thay ô nhà trống bằng tiện ích? → A: Phố giao tiếp bỏ; 7 tòa nhà chủ đề #8 – #14 mỗi tòa một khu đất quanh công viên; thêm #18 "Nhà sinh hoạt cộng đồng" (cảnh quan, chạm chỉ đi tới cửa — AC-4.8); 11 ô nhà thành tiện ích công cộng (§7); "Chỉ đường" có nhóm "Giao tiếp" và dòng "Nhà sinh hoạt cộng đồng" (AC-14.2, AC-14.10, §7) (source: owner decision V26-69, 2026-12-01)
- Q: V26-70 — bệnh viện lớn, trang trại bò sữa ở ngoại ô? → A: "Bệnh viện & nhà thuốc" trên 2 × 2 ô phố phía tây công viên, mặt bằng lớn nhất; "Ngoại ô phía đông" sau dải rừng, chỉ có "Đường vào trang trại"; #19 "Trang trại bò sữa" (cảnh quan); yêu cầu thứ hai cùng ngày: ruộng lúa nước và một cối xay gió lớn thay đồng cỏ (§7 "Ngoại ô", AC-4.1, AC-4.8, AC-12.4, AC-12.7 ≤ 20 giây) (source: owner decision V26-70, 2026-12-01)
- Q: V26-71 / V26-74 — mọi tòa nhà chủ đề là công trình điểm nhấn; "Cửa hàng số may mắn" ô phố riêng? → A: §7 "Công trình điểm nhấn", cột "Vị trí" của bảng "Công trình trên bản đồ"; hình chi tiết thuộc 021 / 022 §7 (source: owner decisions V26-71, V26-74, 2026-12-01)
- Q: V26-72 / V26-75 — biển hiệu "Khu trò chơi"? → A: Bảng lớn trên đỉnh cổng, song song với cổng (V26-75 bỏ việc xoay theo máy quay của V26-72), ngả về phía người xem, chữ to và nét (AC-4.9, §7 "Khu trò chơi") (source: owner decisions V26-72, V26-75, 2026-12-01)
- Q: V26-76 – V26-82 — hướng công trình và đồ vật trên phố? → A: Kết quả cuối cùng: công trình điểm nhấn quay về phía nam (V26-76 xoay về trung tâm → V26-81 bỏ); biển báo ở các ngã ba và đèn giao thông chỉ ở ngã tư bốn nhánh (V26-76, V26-79); ít đèn trong công viên (V26-80); không cây ven đường (V26-77), không hành lang có mái quanh công viên (V26-78, V26-82) (AC-4.2, AC-4.10, §7 "Đồ vật trên phố") (source: owner decisions V26-76 – V26-82, 2026-12-01)
- Q: V26-83 — tháp đồng hồ? → A: Tháp lớn kiểu Victoria cao gấp đôi ở quảng trường tháp đồng hồ (§7 "Tiện ích công cộng") (source: owner decision V26-83, 2026-12-01)
- Q: V26-86 — nhân vật nhảy tới điểm nhấp? → A: AC-11.6 chỉ dừng chuyển động trang trí, nhân vật của HV và của HV khác vẫn đi bộ; khung vẽ biểu tượng "Chỉ đường" không tính vào ngưỡng 20 khung hình/giây; AC-15.5 chỉ đặt ngay tại đích khi giảm chuyển động (source: owner decision V26-86, 2026-12-02)
- Q: V26-87 / V26-88 (phần 019) — hướng Nhà hàng, đèn đường cạnh tre? → A: "Nhà hàng" là ngoại lệ duy nhất, quay về phía đông, về công viên (AC-4.2, §7); không cột đèn đường cạnh chậu tre của Nhà hàng, sân trước Nhà hàng chỉ có đèn đá (AC-4.10, §7) (source: owner decisions V26-87, V26-88, 2026-12-02)
- Q: V26-90 / V26-91 — menu "Chỉ đường" gọn lại, menu con bên cạnh? → A: 8 dòng chính (AC-14.2, §7); "Công viên" gồm Quảng trường / Hồ và cầu gỗ / Chòi nghỉ mát, "Giao tiếp" gồm 7 tòa nhà chủ đề rồi "Ga tàu", "Sân bay"; dòng nhóm mở menu con bên cạnh, ngang dòng nhóm, menu không cao thêm; trên điện thoại menu con phủ lên menu với "Quay lại · {tên nhóm}"; phím → / Enter mở, ← / Escape đóng về dòng nhóm, Tab đóng hết (AC-14.10 – AC-14.12) (source: owner decisions V26-90, V26-91, 2026-12-02)
- Q: V26-92 / V26-94 — bố cục dòng menu? → A: Dòng điểm đến: tên bên trái, biểu tượng bên phải; dòng nhóm: biểu tượng bên trái, tên, mũi tên chỉ sang phải; "Quay lại · {nhóm}" có biểu tượng quay lại bên trái (AC-14.2, AC-14.11) (source: owner decisions V26-92, V26-94, 2026-12-02)
- Q: V26-93 — loading khi vào Giải trí? → A: Màn hình đang tải toàn cửa sổ "Đang tải Giải trí…" tới khi bản đồ 3D vẽ xong; không có ở bản 2D; lỗi → bản 2D ngay; hộp "Nhiệm vụ hôm nay" chờ nó (AC-4.7, NFR-1) (source: owner decision V26-93, 2026-12-02)

Điểm suy ra từ code hay giả định (người duyệt có thể sửa khi duyệt lại):

- Q: Vị trí từng công trình #7 – #19, giới hạn thời gian đi (≤ 12 giây cho #8 – #14 và #18, ≤ 20 giây cho #19), hướng "phía nam / phía đông"? → A: Theo bố cục đã code và kiểm thử tự động của bản đồ (giả định của người code trong V26-69 – V26-71, V26-74); 10 – 15 giây (#15, #16) và 10 – 18 giây (#17) là của 022 / 024 (source: assumption — product-analyst, V26-95 — đo từ code, không phải lời chủ dự án)
- Q: AC-12.7 (3 – 8 giây tới công trình xa nhất) còn đúng khi bản đồ có ngoại ô? → A: Giữ 3 – 8 giây cho #1 – #7 (019 và 021 trong thị trấn); #8 – #19 theo cột "Vị trí" (source: assumption — product-analyst, V26-95 — đúng như kiểm thử tự động hiện có)
- Q: Tiện ích công cộng có tên lơ lửng / có trong danh sách tương đương? → A: Không — chỉ là cảnh, phần cứng là vật cản (source: assumption — product-analyst, V26-95 — theo code: không phải công trình của §7)
- Q: Công trình cảnh quan chọn bằng bàn phím trong danh sách tương đương thì sao (AC-11.1 nói "thực hiện ngay")? → A: Không có hành động nên nhân vật đi tới cửa như khi chạm (AC-4.8, AC-11.1) (source: assumption — product-analyst, V26-95 — theo code)
- Q: Màn hình đang tải "Giải trí" che cả thanh trên — NFR-1 cũ ("phần không phải 3D ≤ 2 giây, không chờ bản đồ") còn đúng? → A: Không với bản 3D: NFR-1 nay đo màn hình đang tải ngay ở lần vẽ đầu và cả S26 (bản đồ + thanh trên) ≤ 3 giây; bản 2D vẫn ≤ 2 giây; không có thời hạn hay nút trên màn hình đó (lỗi tải → bản 2D) (source: assumption — product-analyst, V26-95 — theo code V26-93)
- Q: Biểu tượng 3D của 20 dòng (8 chính + 12 trong menu con) vẫn ≤ 2 giây sau khi bản đồ tải xong? → A: Giữ ≤ 2 giây (NFR-10); các khung vẽ biểu tượng không tính vào ngưỡng thiết bị chậm (AC-11.6) (source: assumption — product-analyst, V26-95 — chưa đo lại; QA đo ở TC-090)
- Q: Menu con nằm phía nào? → A: Bên trái menu (menu nằm sát cột nút ở mép phải), ngang dòng nhóm, dịch lên khi cần; không đủ chỗ (điện thoại) → phủ lên menu (AC-14.10, AC-14.11) (source: assumption — product-analyst, V26-95 — theo code V26-91)
- Q: "Công viên" hay "Giao tiếp" được gọi trực tiếp (không qua menu)? → A: "Công viên" đi tới điểm xuất phát; "Giao tiếp" (một "Đi tới" Phố giao tiếp đã lưu của 023) đi tới cửa "Khách sạn" (§7) (source: assumption — product-analyst, V26-95 — theo code)
- Q: Quốc kỳ trên các cột cờ, chữ trên biển hiệu tiện ích bằng tiếng Việt? → A: Có (source: assumption — người code V26-69, ghi lại bởi product-analyst, V26-95)
- Q: Mô tả ngắn của "Trang trại bò sữa" vẫn nói "đồng cỏ xanh" dù đồng cỏ đã thay bằng ruộng lúa (V26-70 yêu cầu thứ hai)? → A: Ghi nguyên văn câu chữ trong code; đề nghị chủ dự án duyệt lại câu này (source: assumption — product-analyst, V26-95 — báo lại cho orchestrator)

### Session 2026-12-04 (V26-96, V26-97)

Bối cảnh: ngày 2026-12-04 chủ dự án (canh) quyết định bỏ hẳn bản 2D trên các màn hình Giải trí (V26-96, đã **code
trước**) và trả lời các xung đột spec mà lượt QA 2026-12-03 tìm ra (V26-97 Q1 – Q6, kế hoạch
`docs/bugs/2026-12-04-qa-017-024-fix-plan.md` §1); cùng ngày các lỗi QA của 019 được sửa trong code, vài sửa đổi làm
đổi hành vi so với spec. Spec 019 được mở lại (`draft`, lý do "V26-96 bỏ 2D + V26-97 quyết định QA") để ghi chúng vào;
**code là chuẩn** cho câu chữ và con số. Làm theo chế độ không hỏi (orchestrator): điểm chủ dự án chưa nói rõ được ghi là
giả định.

Các quyết định đã ghi vào spec:

- Q: V26-96 — khi mạng yếu / FPS thấp / không có 3D thì còn hiện bản 2D không? → A: Không. Bỏ hẳn bản 2D: S26 và S27 hiển thị khung xương, "Không tải được hình 3D", "Thiết bị hoặc kết nối mạng của bạn chưa hiển thị được phần này. Hãy kiểm tra kết nối rồi mở lại sau." và "Về trang chủ" (S01), không thử lại (AC-11.7 – AC-11.9 mới; bỏ AC-11.3, AC-11.4; sửa AC-4.7, AC-14.1, NFR-1, NFR-8) (source: owner decision V26-96, 2026-12-04 — «bỏ hẳn luôn chức năng show 2D, và chỉ hiển thị skeleton và thông báo lỗi … có button cho user quay lại trang chính bên ngoài»)
- Q: V26-96 — "Chế độ đơn giản" của trò chạy? → A: Bỏ hẳn; sảnh chờ không còn "Chế độ chơi", "Vào chơi" luôn bắt đầu lượt 3D (bỏ AC-9.2, AC-9.4; sửa AC-3.3, AC-9.1, AC-9.3) (source: owner decision V26-96, 2026-12-04 — «bỏ hẳn "Chế độ đơn giản"»)
- Q: V26-96 — FPS thấp thì sao? → A: Giữ bản 3D và dừng chuyển động (AC-11.6 không đổi); FPS thấp không bao giờ dẫn tới màn hình lỗi 3D (§7, §8) (source: owner decision V26-96, 2026-12-04 — «FPS thấp giữ 3D và dừng chuyển động»)
- Q: V26-96 — nút quay lại đi đâu? → A: "Về trang chủ" mở S01, trang chủ của HV (AC-11.9) (source: owner decision V26-96, 2026-12-04 — «nút về trang chủ HV (S01)»)
- Q: V26-97 Q1 — "Chùa" đứng trước hay sau #18 / #19? → A: "Chùa" là mục cuối cùng mở một nơi; #18, #19 đứng sau nó trong danh sách tương đương và không mở gì (019 chưa bao giờ có thẻ 2D cho chúng; nay không còn thẻ 2D nào) — 024 AC-2.4 sửa theo 019 (§7, §8) (source: owner decision V26-97 Q1, 2026-12-04 — «Chùa là mục cuối»)
- Q: V26-97 Q2 — chữ "Khu trò chơi" song song với cổng hay nằm ngang trên màn hình? → A: Song song với cổng; bỏ "hiển thị nằm ngang" — với máy quay nhìn chéo chữ nghiêng theo hướng cổng (AC-4.9, §7) (source: owner decision V26-97 Q2, 2026-12-04 — «Song song với cổng»)

Điểm suy ra từ code hay giả định (người duyệt có thể sửa khi duyệt lại):

- Q: Màn hình lỗi 3D của S26 giữ những gì? → A: Thanh trên (tiêu đề, "Quay lại", số dư, "Lịch sử xu"); không danh sách tương đương, nút bản đồ, menu "Chỉ đường", lớp 020 hay nút "Nhiệm vụ" 023 — không có bản đồ thì không chọn công trình (AC-11.1 nay chỉ áp dụng khi bản đồ 3D hiển thị; AC-11.7) (source: assumption — product-analyst, V26-96 — theo code `VillagePage.tsx` / `Scene3DError.tsx`; phương án thận trọng, đúng lời chủ dự án "chỉ hiển thị skeleton và thông báo lỗi")
- Q: Màn hình lỗi 3D của S27? → A: Thay cả sảnh chờ (không bảng, không "Vào chơi", không "Quay lại bản đồ"); HV dùng "Về trang chủ" hay thao tác quay lại (AC-11.8, AC-8.5) (source: assumption — product-analyst, V26-96 — theo code `LobbyPage.tsx`; không cho bắt đầu một lượt 3D trên thiết bị đã biết không chạy được 3D)
- Q: Nhân vật 3D của sảnh chờ lỗi sau khi sảnh chờ đã hiện (mất ngữ cảnh 3D)? → A: Cũng là màn hình lỗi 3D (AC-11.8) (source: assumption — product-analyst, V26-96 — theo lời quyết định «the scene throws or loses its context» cho mọi màn hình Giải trí; **code hiện chỉ chuyển sang màn hình lỗi khi nhân vật không tải / không dựng được** (`ChibiStage` `onFail`), mất ngữ cảnh lúc đang hiển thị chưa được bắt — việc của `/module 019`, test case TC-052 bước 3)
- Q: Tiêu điểm và trình đọc màn hình trên màn hình lỗi 3D? → A: Tiêu điểm vào tiêu đề "Không tải được hình 3D", dòng lỗi được thông báo (AC-11.9, NFR-6) (source: assumption — product-analyst, V26-96 — theo code; WCAG 2.4.3 / 4.1.3)
- Q: Thời hạn của màn hình lỗi 3D (NFR-8) và khi không có 3D (NFR-1)? → A: Giữ con số cũ của bản 2D: ≤ 3 giây sau khi lỗi xảy ra, p95 ≤ 2 giây khi thiết bị không có 3D (source: assumption — product-analyst, V26-96 — màn hình lỗi nhẹ hơn bản 2D cũ)
- Q: Tên lơ lửng nằm trong dải thanh trên, trên nút tròn hay bị mép cửa sổ cắt? → A: Ẩn (không thấy, không chạm được), không đẩy tên khác, hiện lại khi có tiêu điểm bàn phím; vùng chạm vô hình 46 px (AC-4.11 mới, §7 "Tên lơ lửng") (source: assumption — product-analyst, 2026-12-04 — theo code sửa lỗi QA TC-058 / TC-078 và quan sát QA "chạm tên trong dải thanh trên rơi xuống bản đồ"; spec trước đó chưa nói)
- Q: Màn hình đang tải "Giải trí" đóng lúc nào? → A: Ngay ở khung hình đầu tiên của bản đồ, không mờ dần kéo dài (AC-4.7) (source: assumption — product-analyst, 2026-12-04 — theo code sửa lỗi QA TC-099)
- Q: 3 giây của dòng "Không tải được nhân vật của bạn…" tính từ lúc nào? → A: Từ lúc màn hình đang tải "Đang tải Giải trí…" đóng (code hiện 4 giây) (AC-12.10) (source: assumption — product-analyst, 2026-12-04 — theo code sửa lỗi QA TC-072: dòng nằm dưới màn hình đang tải thì HV không thấy)
- Q: "Giữa cửa sổ" của góc nhìn ban đầu / "Về nhân vật" và cạnh ngắn của mức lớn nhất? → A: Theo phần bản đồ = cửa sổ trừ thanh trên, không trừ dải nút ở cạnh dưới (§7 — xác nhận câu chữ đã có; code sửa theo nó ở QA TC-015, TC-019) (source: assumption — product-analyst, 2026-12-04 — §7 đã nói "cửa sổ trừ thanh trên")
- Q: Vị trí dòng menu đọc thế nào? → A: "k / n" trong chính menu hay menu con của dòng (ví dụ "Chùa" 6 / 8) (§7; câu chữ AC-14.4, AC-14.12 không đổi) (source: assumption — product-analyst, 2026-12-04 — theo code sửa lỗi QA 024 TC-019)
- Q: Tốc độ đi đổi từ 4,6 lên 4,8 m bản đồ / giây có đổi spec không? → A: Không — spec không ghi tốc độ, chỉ ghi giới hạn thời gian đi (AC-12.7, cột "Vị trí" §7), mọi giới hạn giữ nguyên; 4,8 m/s là giá trị của code để "Sân bay" ≤ 15 giây (QA TC-069) (source: assumption — product-analyst, 2026-12-04)
- Q: Test case nào đổi? → A: Viết lại TC-012, 039, 040 (nay AC-9.3), 041, 042 (nay AC-11.8), 043, 044, 051 (nay AC-11.7), 052 (nay AC-11.8), 055, 060, 062, 064, 066, 072, 073, 076, 079, 099, 101; thêm TC-106 – TC-108 (`test-cases.md`); các script QA cũ dùng bản 2D hay chế độ đơn giản phải được QA viết lại khi chạy lại (source: assumption — product-analyst, 2026-12-04)

### Session 2026-12-05 (V26-99)
- Q: Máy chậm thì bản đồ (và nhân vật sảnh chờ) làm gì thay cho "đứng yên"? → A: Hạ chất lượng hình từng bậc (độ phân giải 2 → 1,5 → 1,25 + bóng đổ một nửa → 1 + chuyển động trang trí 20 khung hình/giây), nâng lại khi mượt; không bao giờ dừng chuyển động trang trí, chuyển động chờ hay đi bộ, không thông báo (AC-11.6 viết lại, §7 "Chất lượng hình") (source: owner decision V26-99, 2026-12-04 — «không bị hạn chế bất kỳ tính năng nào»; các bậc theo code `features/chibi/adaptive-quality.ts`)
- Q: Ngưỡng "chậm" và "mượt"? → A: Thời gian khung hình trung bình làm mượt > 25 ms (≈ 40 khung hình/giây) liên tục 3 giây → hạ một bậc; khung hình < 20 ms liên tục 10 giây → nâng một bậc; khung hình vẽ biểu tượng "Chỉ đường" và khoảng nghỉ > 250 ms không tính (AC-11.6) (source: assumption — product-analyst, V26-99 — theo code; ngưỡng cũ "dưới 20 khung hình/giây trong 5 giây" bỏ cùng chế độ đứng yên)
- Q: Bỏ khử răng cưa trên màn hình tỷ lệ điểm ảnh ≥ 2 và "bóng đổ mềm"? → A: Có — từ tỷ lệ 2 cạnh hình đã mịn, khử răng cưa chỉ còn khi tỷ lệ < 2; bóng đổ vẫn có (tĩnh, lọc PCF), không còn yêu cầu "mềm" (NFR-9) (source: assumption — product-analyst, V26-99 — theo code `city-scene.ts` và kế hoạch V26-99 R1: khử răng cưa + bóng mềm ở tỷ lệ 2 là phần tốn nhất trên điện thoại)
- Q: Mất ngữ cảnh 3D thì sao? → A: Chờ tối đa 3 giây; từ giây thứ 1 S26 hiện "Đang tải lại hình…" (vai trò status); trở lại → cảnh tiếp tục với nguyên trạng thái (nhân vật, đích, hành động đang chờ, góc nhìn, menu, 020), không màn hình đang tải, không dựng lại; không trở lại → màn hình lỗi 3D (AC-11.10, AC-11.7, AC-11.8) (source: owner decision V26-99 — «3D losses recover»; 3 giây / 1 giây theo code `city-scene.ts` `RESTORE_LIMIT_MS` / `RESTORE_NOTE_MS` và `chibi/context-guard.ts` — assumption — product-analyst, V26-99)
- Q: S27 có dòng "Đang tải lại hình…" không? → A: Không — chỉ S26; nhân vật sảnh chờ chờ 3 giây im lặng rồi mới là màn hình lỗi 3D (AC-11.10) (source: assumption — product-analyst, V26-99 — theo code `ChibiStage.tsx`; nhân vật sảnh chờ nhỏ, khoảng chờ ngắn; T049 nay đã xong theo cách này)
- Q: Phần 3D không tải được? → A: Thử lại sau 0,5 giây và 1,5 giây, vẫn giữ màn hình đang tải / sảnh chờ; vẫn lỗi → trang tự tải lại một lần mỗi phiên thẻ (tệp cũ sau bản phát hành); lỗi tiếp → màn hình lỗi 3D, không tải lại lần hai (AC-11.11) (source: owner decision V26-99 — «failed 3D chunks are retried (a stale chunk after a deploy reloads the page once)»; thời gian theo code `lib/load-with-retry.ts` — assumption — product-analyst, V26-99)
- Q: Ghi nhận lỗi 3D gồm gì? → A: Mã màn hình, lý do (`noWebGL` / `chunk` / `contextLost` / `init`), tỷ lệ điểm ảnh, cỡ cửa sổ, cảm ứng, tên + phiên bản chính trình duyệt và hệ điều hành; một lần mỗi lần hiển thị; không họ tên, email, chuỗi nhận dạng đầy đủ hay chữ nhập; lỗi khi gửi không hiện gì (AC-11.12) (source: owner decision V26-99 — «its reason is logged»; nội dung theo `@sat/shared` `client-events.ts` — assumption — product-analyst, V26-99)
- Q: Bản đồ được giữ tới khi nào? → A: Suốt lần dạo Giải trí (S26 – S32, S23 – S25, đường dẫn cũ S22); giải phóng khi HV mở màn hình khác hay đăng xuất, hoặc khi trang bị ẩn quá 60 giây liên tục trong lúc một màn hình con đang mở; khi quay lại nhân vật / góc nhìn đặt như một lần mở S26 (AC-4.12, §7 "Lần dạo Giải trí") (source: owner decision V26-99 — «The S26 map stays alive for the whole Giải trí visit»; 60 giây và phạm vi theo ADR-0014 / `lib/scene-keeper.ts` — assumption — product-analyst, V26-99)
- Q: Màn hình đang tải có hiện khi quay lại S26 trong lần dạo? → A: Có, nhưng đóng ở khung hình đầu tiên như mọi lần (AC-4.7) — trong ≤ 0,5 giây trên tầm trung (AC-4.12, NFR-11) (source: assumption — product-analyst, V26-99 — theo code `VillagePage.tsx`: màn hình đang tải chờ `onDrawn` cả khi bản đồ được giữ)
- Q: Bản đồ dựng trong worker và lưu trên thiết bị (IndexedDB) có vào spec không? → A: Chỉ phần HV thấy: lần mở sau trên cùng trình duyệt không chậm hơn lần đầu (NFR-1); cách làm thuộc ADR-0014 (source: assumption — product-analyst, V26-99 — spec ghi WHAT, không ghi HOW)
- Q: Bỏ hiệu ứng làm nhòe của nút tròn / menu "Chỉ đường"? → A: Có — nền bán trong suốt pha sẵn màu, vẫn ≤ 70 % độ đục tổng, cùng quy tắc tương phản trên nền đen / trắng và nền đục khi giảm độ trong suốt (AC-16.1, AC-16.2, AC-16.3, §7) (source: owner decision V26-99 — «Overlays on the live 3D canvas use pre-tinted translucent fills instead of backdrop blur»)
- Q: Ngân sách hiệu năng? → A: Theo kế hoạch V26-99 §1, mỗi hồ sơ (tầm trung / yếu / máy tính): mở S26 lần đầu ≤ 3 / 5 / 1,5 giây; quay lại S26 ≤ 0,5 / 1 / 0,3 giây; S27 sẵn sàng ≤ 2 / 3,5 / 1 giây; khung hình/giây ≥ 55 (p5 ≥ 45) / ≥ 30 (p5 ≥ 25) / 60 (p5 ≥ 55); khung hình > 100 ms 0 / ≤ 1 mỗi phút / 0; tác vụ dài ≤ 200 / 300 / 100 ms; bộ nhớ sau 3 vòng ≤ 2 MB; đo bằng `node .sdd/scripts/sdd.mjs run perf` (NFR-1 – NFR-3, NFR-8, NFR-11) (source: owner decision V26-99 — «budgets of plan §1»; đo bằng hồ sơ mô phỏng vì chưa có thiết bị thật — assumption — product-analyst, V26-99)
- Q: Bản dựng hiện chưa đạt ngân sách nào? → A: Khoảng cách đã biết (đo 2026-12-05, `docs/perf/runs/2026-12-05-1443-mid` / `2026-12-05-1451-low`, máy đo i5-9400 + UHD 630, CPU chậm mô phỏng): S26 mở lần đầu 4,3 giây tầm trung (ngân sách 3), 9,1 giây yếu (5) — lần sau 3,9 / 6,4 giây; tác vụ dài dài nhất S26 249 ms tầm trung (200), 443 ms yếu (300), S27 216 / 373 ms; khung hình > 100 ms S26 3 tầm trung (0), 6 yếu (≤ 1 mỗi phút); bộ nhớ tăng 4,6 MB sau 3 vòng (2). Đạt: khung hình/giây S26 58,5 / p5 59,5 tầm trung, 52,1 / 29,9 yếu, S27 60 / 59,6; quay lại S26 0,26 giây tầm trung, 0,46 giây yếu; S27 sẵn sàng 1,5 / 3,4 giây; khôi phục ngữ cảnh 3D đạt. Ngân sách giữ nguyên làm mục tiêu, không hạ (source: assumption — product-analyst, V26-99 — theo yêu cầu của V26-99 và hai bản tóm tắt đo)
- Q: Test case nào đổi? → A: Viết lại TC-052, TC-054, TC-055, TC-056, TC-062, TC-077, TC-089, TC-093, TC-099, TC-107; thêm TC-109 – TC-116 (khôi phục ngữ cảnh S26 / S27, thử tải lại phần 3D, tải lại trang một lần, ghi nhận lỗi 3D, bản đồ được giữ, quay lại S26 và bộ nhớ); QA viết lại script (source: assumption — product-analyst, V26-99)

### Session 2026-12-08 (V26-100, V26-102)
- Q: Hai dòng nhóm có sub menu xếp thế nào («revert lại vị trí cho nó giống với các item khác trong list — Hình ảnh nằm sát gốc phải — Sau đó đến text, và icon arrow nằm sát ở bên trái»)? → A: Giống dòng điểm đến — biểu tượng 3D sát mép phải, tên đứng trước nó; mũi tên sát mép trái, chỉ sang trái (‹, về phía menu con mở bên cạnh menu); bố cục V26-94 (biểu tượng trái, tên, mũi tên chỉ sang phải) bị thu hồi (AC-14.2, §7 "Điểm đến chỉ đường") (source: owner decision V26-100, 2026-12-05)
- Q: Mũi tên chỉ sang trái hay sang phải? → A: Sang trái (‹) — menu con mở bên trái menu (AC-14.10); trên điện thoại menu con phủ lên menu, mũi tên vẫn ‹ (source: assumption — product-analyst, V26-100 — theo code `DirectionsMenu.tsx`, biểu tượng `back`; chủ dự án đã xem ở 1280 × 800 và 390 × 844)
- Q: Dòng nhóm đang mở trông thế nào? → A: Được tô sáng như thẻ đang chọn của bảng chat 020 (nền tối hơn các dòng khác) và mũi tên chuyển màu xanh lá (AC-14.10) (source: assumption — product-analyst, V26-100 — theo code `village.css`, `--chat-tab-on` / `--chat-mine`)
- Q: «Chỉnh prototype giống với khung nhiệm vụ hằng ngày» nghĩa là gì? → A: Kiểu nhìn của menu "Chỉ đường" và hai menu con (không đổi bố cục, kích thước hay vị trí), như cách đọc chữ «prototype» ở V26-89: khung tối mờ của bảng "Nhiệm vụ hằng ngày" (023 AC-7.1) — độ đục 65 – 75 % (code: 70 %), nền pha sẵn màu không làm nhòe, 97 % khi giảm độ trong suốt / tăng tương phản / tương phản cao, chữ trắng, đường phân cách mảnh màu sáng, vòng tiêu điểm xanh lá, bo góc 24 px, viền sáng mảnh 1 px; viền xám nhạt của V26-50 bị thay; bốn nút tròn vẫn là giọt nước (AC-16.1, AC-16.5, §7 "Kiểu khung tối của menu") (source: owner decision V26-100 — các con số theo code `village.css` / `tokens.css`, ghi làm giả định của product-analyst)
- Q: «Remove padding right của popup bản đồ»? → A: Menu và menu con không có lề phải: cạnh phải của biểu tượng 3D nằm sát mép trong của viền phải (0 px ngoài viền 1 px) ở mọi dòng; lề trên, dưới, trái giữ nguyên (AC-16.5) (source: owner decision V26-100, follow-up 2026-12-05)
- Q: AC-16.4 «khoảng giữa hai dòng» khi các dòng nay sát nhau? → A: Từ V26-95 các dòng 44 px nằm sát nhau, giữa hai dòng chỉ có đường phân cách mảnh thuộc dòng bên dưới — chạm vào đó là chạm dòng đó (§7); câu chữ AC-16.4 không đổi, TC-096 viết lại: lề trong của menu không làm gì, đường phân cách chọn dòng của nó, không gì xuống bản đồ (source: assumption — product-analyst, V26-100 — theo code `village.css` và báo cáo QA 2026-12-05-0935 TC-096)
- Q: V26-102 «Remove code hiệu ứng tre đông đưa» thay đổi gì ở 019? → A: Bốn rặng tre hai bên sân trước của "Chùa" (#17) trên bản đồ S26 đứng yên (cùng hình, cùng chỗ); các chuyển động trang trí khác của bản đồ không đổi; phần S32 thuộc 024 (§7 "Ngoại ô", §10) (source: owner decision V26-102, 2026-12-05)
- Q: Test case nào đổi? → A: Sửa TC-060, TC-080, TC-093, TC-094, TC-095, TC-096, TC-098, TC-103 (ghi "sửa 2026-12-08 (V26-100/V26-102)"); không thêm ca — 019 không có AC về rặng tre; QA viết lại script của TC-080, TC-093, TC-094, TC-096, TC-098 và chạy lại các ca đã sửa (source: assumption — product-analyst, V26-100)

### Session 2026-12-09 (V26-105)

Yêu cầu của chủ sản phẩm (canh, 2026-12-09, nguyên văn — decisions.md V26-105): «hiện tại khi ở bên ngoài trang chính ngoài
tab giải trí thì trên góc phải trên cùng có icon giỏ hàng và bấm vào là sẽ đi tới giỏ hàng, và ở phần setting chibi cá nhân
phần trang bị cũng vậy, giờ tôi muốn là bỏ icon giỏ hàng đi, và ở phần cá nhân khi click vào đến cửa hàng để mua trang bị thì
nó sẽ redirect sang map tab giải trí và đi lại vị trí cửa hàng». Phiên không hỏi lại (headless, orchestrator → product-analyst);
chi tiết là giả định. Thêm US-10, REQ-17 (AC-17.1 – AC-17.5), REQ-18 (AC-18.1 – AC-18.4); sửa (giữ mã) AC-16.1 (việc cần làm
của V26-104); §1, §4, §7 – §11 cập nhật. Không bỏ AC, không đánh số lại.

- Q: "Đến Cửa hàng" của 011 mở gì? → A: S26 "Giải trí" như mọi lần mở (màn hình đang tải, góc nhìn ban đầu 50 %, nhân vật giữa quảng trường), rồi nhân vật tự đi tới cửa công trình "Cửa hàng" đúng như khi chọn dòng "Cửa hàng" của "Chỉ đường" — dấu đích, làm nổi bật, đi bộ, góc nhìn đi theo (AC-17.1, AC-17.2) (source: user canh «redirect sang map tab giải trí và đi lại vị trí cửa hàng»; «như dòng "Cửa hàng" của "Chỉ đường"»: assumption — product-analyst, V26-105 theo chỉ dẫn của orchestrator)
- Q: Tới cửa có tự mở S24 không? → A: Không — dừng, quay về phía cửa, không mở gì (như AC-15.3); chạm công trình "Cửa hàng" lần nữa → S24 ngay (AC-17.4). Chủ sản phẩm có thể đổi khi duyệt lại (chỉ AC-17.4 / AC-17.5 đổi) (source: assumption — product-analyst, V26-105: «đi lại vị trí cửa hàng» chỉ nói tới việc đi tới nơi; giữ đúng hành vi đã duyệt của "Chỉ đường")
- Q: Hộp "Quy tắc trò chuyện" (020, lần đầu vào thành phố) và "Nhiệm vụ hôm nay" (023, lần mở S26 đầu tiên trong ngày) hiện ra thì sao? → A: Hai hộp vẫn hiện như cũ (020 / 023 không đổi); nhân vật đứng ở điểm xuất phát, không có dấu đích, và chỉ bắt đầu đi ngay khi hộp cuối cùng đóng — để HV thấy nhân vật đi chứ không tới nơi sau hộp (AC-17.3) (source: assumption — product-analyst, V26-105)
- Q: Giảm chuyển động? → A: Nhân vật được đặt ngay trước cửa, quay về phía cửa, góc nhìn chuyển không trượt, không mở S24 — như AC-15.5 (AC-17.5); máy chậm chỉ hạ chất lượng hình, nhân vật vẫn đi bộ (AC-11.6) (source: assumption — product-analyst, V26-105: như mọi lối "Chỉ đường" của 019)
- Q: 3D không chạy được? → A: Màn hình lỗi 3D của AC-11.7 (V26-96) như mọi lần mở S26, không đi, không mở S24; "Quay lại" về S10 với hộp đang mở (AC-18.2, AC-18.3) (source: assumption — product-analyst, V26-105)
- Q: HV chạm chỗ khác hay chọn "Chỉ đường" trong lúc nhân vật đang đi? → A: Đích mới thay "Cửa hàng" như mọi lần đi (AC-12.8, REQ-15); không tự quay lại "Cửa hàng" (AC-18.1); kéo bản đồ, mở "Lịch sử xu", mở rồi đóng menu "Chỉ đường" không ngắt việc đi (AC-13.2, AC-14.5, AC-14.6) (source: assumption — product-analyst, V26-105)
- Q: "Quay lại" của S26 khi đó về đâu? → A: S10 với hộp "Nhân vật của tôi" đang mở, nhân vật đã lưu là nhân vật đang chọn — kể cả sau khi HV đã vào S24 rồi quay lại S26 (AC-18.3); như "Quay lại" của S24 trước V26-105 (017 AC-17.4 cũ) (source: assumption — product-analyst, V26-105: giữ lối trở về đã duyệt)
- Q: Lối mở S26 khác hay tải lại trang có tự đi không? → A: Không — chỉ lần mở bằng "Đến Cửa hàng"; mục "Giải trí", thẻ "Trò chơi", đường dẫn trực tiếp, quay lại từ S24 / S27 / màn hình khác của lần dạo Giải trí và tải lại trang đặt nhân vật theo AC-12.2 (AC-18.4) (source: assumption — product-analyst, V26-105: tránh tự đi lặp lại)
- Q: Các lối vào S24 khác? → A: Không đổi — công trình "Cửa hàng" (AC-7.4, kể cả mục của nó trong danh sách tương đương), "Cửa hàng" trên bảng "Kết thúc lượt" (017 AC-6.5), đường dẫn trực tiếp (017 AC-17.3). AC-1.2 và AC-8.1 ("không có … nút giỏ hàng") vẫn đúng, không đổi (source: assumption — product-analyst, V26-105)
- Q: Có sửa luôn "viền sáng mảnh" của bốn nút tròn mà V26-104 (020 §11) ghi cho lần đổi spec 019 kế tiếp? → A: Có — AC-16.1 và §7 "Kiểu giọt nước trong suốt" nay ghi viền tối mảnh + vệt sáng mảnh phía trong mép trên, như code và QA 019 đã chấp nhận; không đổi code (source: assumption — product-analyst, V26-105: theo decisions.md V26-104 «fix at 019's next spec change»)

### Session 2026-12-09 (V26-107)

*(Các câu trả lời về vị trí của phiên này — ngoại ô phía đông, đồi núi phông nền, bản đồ không rộng thêm, 8 – 14 nhà — bị
thay bởi Session 2026-12-10 (V26-107, bố cục cuối) dưới; giữ lại làm lịch sử.)*

Yêu cầu của chủ dự án (canh, 2026-12-09, nguyên văn — decisions.md V26-107): «Vẽ thêm map trên phần còn trống của ngoại ô:
là mô phỏng phía xa xa là có các đồi núi, và có con sông chạy dọc uốn lượn xuống theo cánh rừng và chảy xuống tận nông trại
dưới này, và có các ngôi nhà nhỏ như bản làng giống ở nông trại dọc 2 bờ sông.» và «Code trước luôn k cần duyệt spec». Phiên
không hỏi lại (headless, orchestrator → product-analyst); mã được viết song song theo lời giao của orchestrator, spec ghi
lại; chi tiết là giả định, chủ dự án xác nhận khi duyệt lại. Thêm US-11, REQ-19 (AC-19.1 – AC-19.6); sửa AC-4.1; §1, §4,
§7 – §11 cập nhật. Không bỏ AC, không đánh số lại.

- Q: "Ngoại ô" nào? → A: Ngoại ô phía đông — nơi duy nhất có trang trại («chảy xuống tận nông trại»); phần đất còn trống của vùng (ngoài trang trại) và rừng quanh nó (AC-19.2, AC-19.5) (source: user canh «phần còn trống của ngoại ô … tận nông trại»; chọn vùng: assumption — product-analyst)
- Q: Đồi núi ở đâu, có đi lên được không? → A: Phía sau bìa rừng ngoài cùng, ở phía xa của ngoại ô phía đông (phía bắc hay phía đông của vùng — ít nhất phía sông bắt nguồn), ít nhất 2 lớp, lớp xa nhạt như sương; chỉ là phông nền — không đi được, không chọn được, không tên, không đổi giới hạn kéo hay mức phóng to (AC-19.1) (source: user canh «phía xa xa là có các đồi núi»; vị trí, số lớp: assumption — product-analyst, theo lời giao của orchestrator)
- Q: Sông chảy thế nào? → A: Đúng một con sông, từ chân đồi núi qua bìa rừng và rừng quanh vùng, uốn lượn (đổi hướng ít nhất 2 lần) xuống tới sát trang trại (#19); nước là vật cản như hồ công viên, chạm nước → đi tới điểm đi được gần nhất (AC-19.2) (source: user canh «con sông chạy dọc uốn lượn xuống theo cánh rừng và chảy xuống tận nông trại»; "đúng một", "≥ 2 lần đổi hướng": assumption — product-analyst)
- Q: Sông cắt đường? → A: Cầu đi được ở mỗi chỗ sông cắt một con đường hay lối đi đi được; không đường nào bị cắt đứt; mọi điểm trước cửa vẫn tới được trong giới hạn của AC-12.7 (AC-19.3) (source: assumption — product-analyst, theo lời giao của orchestrator)
- Q: Bản làng? → A: 8 – 14 nhà gỗ nhỏ cùng kiểu nhà gỗ nhỏ của trang trại, mỗi bờ ≥ 3, hàng rào, cây; vật cản; chỉ là cảnh — không tên lơ lửng, không mục danh sách tương đương, không dòng "Chỉ đường", không làm nổi bật, chạm = chạm nhà trang trí (AC-19.4) (source: user canh «các ngôi nhà nhỏ như bản làng giống ở nông trại dọc 2 bờ sông»; số nhà, "chỉ là cảnh": assumption — product-analyst, theo lời giao của orchestrator)
- Q: Bản đồ có rộng thêm, công trình có dời? → A: Không — mọi công trình, cửa, đường, dải rừng, bìa rừng, góc nhìn ban đầu, mức phóng to, giới hạn kéo, danh sách tương đương và "Chỉ đường" giữ nguyên; trang trại không bị lấn (AC-19.5) (source: assumption — product-analyst, theo lời giao của orchestrator: «dùng phần đất trống của ngoại ô»)
- Q: Chuyển động, hiệu năng? → A: Hình khối, không mô hình / ảnh ngoài, không nhấp nháy; nước chảy, khói… dừng khi giảm chuyển động, chỉ hạ chất lượng khi máy chậm; ngân sách V26-99 (NFR-1, NFR-2, NFR-8, NFR-9, NFR-11) không đổi (AC-19.6) (source: assumption — product-analyst, theo lời giao của orchestrator)
- Q: Ưu tiên? → A: P3 (US-11) — chỉ là cảnh quan, không hành động (source: assumption — product-analyst)
- Q: Đánh số? → A: REQ-19 (số kế tiếp); AC-4.1 sửa tại chỗ (ghi "sửa 2026-12-09, V26-107"); không AC nào bỏ (source: assumption — product-analyst, V26-107)

### Session 2026-12-10 (V26-115, biển hồ to gấp đôi)

Chủ dự án (canh, 2026-12-10, nguyên văn — decisions.md V26-115): «Hồ nước to hơn nữa x2 nó lên». Mã làm trước (orchestrator,
2026-12-10), spec ghi theo mã; phiên không hỏi lại. Sửa AC-19.2 (giữ số); §1, §7.

- Q: "x2" là gấp đôi chiều nào? → A: Gấp đôi diện tích (≈ 481 → ≈ 980 m²): bề ngang hồ đã gần chạm mép đông bản đồ, nên hồ kéo dài về phía nam (khoảng 30 × 44 m); bãi cỏ quanh hồ mở rộng tới dải rừng hẹp khoảng 1 m sát dải rừng ngăn phía đông và tới cách mép nam bản đồ khoảng 4,6 m; bản đồ không lớn thêm (AC-19.2) (source: user canh; cách hiểu "diện tích": assumption — orchestrator; gấp đôi bề ngang cần nới bản đồ về phía đông)
- Q: Bến thuyền? → A: Thêm 2 bến ở bờ bắc và bờ đông (6 bến), thêm cụm lá súng; sông đổ vào hồ như cũ từ phía đông bắc (AC-19.2) (source: assumption — orchestrator)

### Session 2026-12-10 (V26-114, nhà gỗ Tây Nguyên, bỏ sân đất và bọt trắng)

Hai tin nhắn của chủ dự án (canh, 2026-12-10, nguyên văn — decisions.md V26-114): «remove các ô đất màu nâu trước nhà của mỗi
ngôi nhà , giữ lại các cây cối sung quanh như hiện tại như cây dừa ... , nhưng kiến trúc nhà sữa lại theo hướng tây nguyên ,
đồng quê , nhà gỗ» và, kèm ảnh khoanh đỏ hai đoạn bờ biển hồ có vệt trắng: «remove các viết màu trắng này ở hồ». Mã làm trước
(orchestrator, 2026-12-10), spec ghi theo mã; phiên không hỏi lại. Sửa AC-19.2, AC-19.4 (giữ số); §1, §7.

- Q: "Ô đất màu nâu trước nhà"? → A: Sân đất hình bầu dục trước bậc nền mỗi nhà (V26-110 / V26-111) — bỏ hết; trước bậc là cỏ, để trống (không cây, bụi, cây cau trong 1,2 m quanh điểm trước cửa) (AC-19.4) (source: user canh)
- Q: "Cây dừa"? → A: Cây cau đã có (thân mảnh, tàu lá rủ) cùng bụi cây, bụi hoa, tre — giữ nguyên vị trí và hình (source: user canh «giữ lại các cây cối sung quanh như hiện tại»; cây cau = "cây dừa" của chủ dự án: assumption — orchestrator)
- Q: Kiến trúc "Tây Nguyên, đồng quê, nhà gỗ" là gì? → A: Giữ 5 kiểu (cùng vị trí, cỡ, hướng), vẽ lại: nhà dài trên sàn, nhà sàn mái tranh lưỡi rìu (như mái nhà rông), nhà gỗ ba gian có hiên mái ván, nhà gỗ ghép khúc mái tranh, kho lúa trên cột có đĩa chắn chuột; không còn tường đất, tường vôi, gạch, ngói đỏ; nền đá giữ (AC-19.4) (source: user canh; các kiểu cụ thể: assumption — orchestrator; không có nhà rông thật vì bản làng chỉ là cảnh)
- Q: "Các vệt màu trắng ở hồ"? → A: Dải bọt trắng đứt quãng dọc bờ biển hồ (V26-111) — bỏ hết, cả màu `--city-foam`; nước xanh ngọc theo độ sâu, bãi cát, bến giữ (AC-19.2) (source: user canh + ảnh)

### Session 2026-12-10 (V26-113, bỏ 3 khu ruộng)

Tin nhắn của chủ dự án (canh, 2026-12-10, nguyên văn — decisions.md V26-113), kèm 2 ảnh chụp màn hình (hai khu ruộng hai bên
sông ngay dưới thác ở chân núi; một khu ruộng nhỏ 3 × 2 thửa cạnh khúc sông uốn gần trang trại bò sữa): «remove các ô ruộng
này». Mã làm trước (orchestrator, 2026-12-10), spec ghi theo mã; phiên không hỏi lại. Sửa AC-19.4 (giữ số); §1, §7.

- Q: Bỏ những khu nào? → A: Ba khu trong ảnh — hai khu ở chân núi phía tây (5 × 3 và 5 × 2 thửa) và khu 3 × 2 ở thung lũng phía bắc trang trại; còn 6 khu, 68 thửa, 3 mỗi bờ (AC-19.4) (source: user canh + ảnh)
- Q: Cầu ở thung lũng không còn ruộng gần — giữ điều "ruộng gần mỗi cầu"? → A: Chỉ cho 3 cầu của ngoại ô phía bắc; chân núi và thung lũng không có ruộng (AC-19.4) (source: assumption — orchestrator)
- Q: Chỗ trống sau khi bỏ ruộng? → A: Để cỏ (đi được); cây rải rác của ngoại ô phía bắc tự lấp theo bộ sinh có hạt giống cố định (source: orchestrator — phần mã)

### Session 2026-12-10 (V26-112, bỏ đá hồ, bỏ lối đất, khu ruộng nền nâu)

Tin nhắn của chủ dự án (canh, 2026-12-10, nguyên văn — decisions.md V26-112), kèm 2 ảnh chụp màn hình có khung đỏ (các tảng
đá trên bờ đông nam biển hồ; lối đất nâu dọc khúc sông uốn): «remove các tản đá ở hồ , và xóa luôn các con đường ven sông màu
nâu , phần ruộng lúa nước 2 bên quy hoạch lại cho đẹp hơn và nằm trong phần đất trồng màu nâu như ở cối xây gió». Mã làm trước
(orchestrator, 2026-12-10), spec ghi theo mã; phiên không hỏi lại. Sửa AC-19.2, AC-19.4 (giữ số); §1, §7.

- Q: Bỏ đá nào? → A: Mọi tảng đá của biển hồ (9 trên bờ, 5 giữa nước của V26-111); đá tảng dọc bờ sông ở bản làng (V26-110) giữ (source: user canh «remove các tản đá ở hồ»; phạm vi: assumption — orchestrator)
- Q: "Các con đường ven sông màu nâu" gồm gì? → A: Lối đất dọc hai bờ, lối nhỏ từ cửa nhà ra lối đất và sân đất ở đầu cầu; giữ sân trước nhà, mép bờ sông (dải hẹp) và đường làng (cả đoạn qua cầu lên phía bắc) (AC-19.4) (source: user canh + ảnh khoanh đỏ; phần giữ: assumption — orchestrator)
- Q: "Quy hoạch lại cho đẹp hơn … như ở cối xây gió" là gì? → A: Như ruộng cạnh cối xay gió của trang trại: mỗi khu ruộng là một nền đất trồng màu nâu hình chữ nhật, chia lưới thửa đều cùng cỡ, thẳng hàng; 9 khu dọc bờ sông (99 thửa), mỗi khu xoay theo hướng sông, có khu gần mỗi cầu; cả khu là vật cản (AC-19.4) (source: user canh; số khu, cỡ thửa: orchestrator — phần mã)

### Session 2026-12-10 (V26-111, biển hồ và lối đất nâu)

Tin nhắn của chủ dự án (canh, 2026-12-10, nguyên văn — decisions.md V26-111), kèm một ảnh mẫu (hồ nước xanh ngọc, giữa hồ
sẫm, sát bờ nhạt, bọt trắng, một bên vách đá, đá nhô giữa nước, lối đất nâu, bờ cây rậm): «thiết kế cái hồ như tương tự vậy ,
các con đường ven sông phải là màu nâu như đất thật, hiện tại giống gạch lót đường trong thành phố => không chân thật». Mã
làm trước (orchestrator, 2026-12-10), spec ghi theo mã; phiên không hỏi lại. Sửa AC-19.2, AC-19.4 (giữ số — TC-127, TC-129
trích chúng); §1, §7.

- Q: "Cái hồ" nào? → A: Biển hồ của trang trại, nơi sông đổ vào (AC-19.2); hồ công viên và hồ nhỏ trên núi không đổi (source: assumption — orchestrator)
- Q: Lấy gì từ ảnh mẫu? → A: Cách tô và cách bày, không chép hình: nước xanh ngọc sẫm ở giữa nhạt dần ra bờ, bọt trắng dọc bờ, một bờ đá (đá chồng trên bờ + đá nhô giữa nước), một bãi cát, bờ cây rậm; hình hồ, vị trí, 4 bến thuyền giữ như V26-109 (AC-19.2) (source: user canh «thiết kế cái hồ như tương tự vậy» + ảnh; phần chọn: assumption — orchestrator)
- Q: Đá trong hồ có chặn đường không? → A: Có, là vật cản như bờ nước; không tảng nào ở cửa sông (cách hơn 6 m) hay chắn lối ra bến (AC-19.2) (source: orchestrator — phần mã)
- Q: Màu sông? → A: Sông giữ màu nước cũ; chỉ khoảng 9 m cuối chuyển dần sang màu nước sát bờ hồ cho khỏi lệch màu ở cửa sông (AC-19.2) (source: assumption — orchestrator)
- Q: "Con đường ven sông" gồm gì? → A: Lối đất của bản làng, lối nhỏ ra nhà, sân đất, mép đất dọc bờ sông; cùng màu đó cho đường làng và lối đi của trang trại (cũng đang màu gạch lát) — đường phố và công viên trong thành phố không đổi (AC-19.4) (source: user canh «các con đường ven sông phải là màu nâu như đất thật»; mở rộng sang đường làng, trang trại: assumption — orchestrator)

### Session 2026-12-10 (V26-110, bản làng theo ảnh mẫu)

Tin nhắn của chủ dự án (canh, 2026-12-10, nguyên văn — decisions.md V26-110), kèm một ảnh mẫu (bản đồ trò chơi vẽ tay: dòng
sông xanh ngọc uốn qua giữa, nhà trên nền đá vuông, sân và lối đất cát rộng, cây bụi dày, đá dọc bờ, chòi gỗ sát nước, cầu
lan can trắng): «phần nhà và ruộng lúa 2 bên bờ sông không được đẹp lắm , làm theo layout này». Mã làm trước (orchestrator,
2026-12-10), spec ghi theo mã; phiên không hỏi lại. Sửa AC-19.3, AC-19.4 (giữ số — TC-128, TC-129 trích chúng); §1, §7.

- Q: Lấy gì từ ảnh mẫu? → A: Bố cục và cách bày, không chép hình: nhà trên nền đá vuông nâng cao có bậc và sân đất cát trước cửa; lối đất rộng; chòi gỗ sát mép nước có sàn ra sông; bụi cây, bụi hoa dày ôm nền nhà, lối đi và bờ sông; cây kiểu nhiệt đới (cây cau — hợp làng Việt); đá tảng dọc bờ; cầu lan can trắng (AC-19.3, AC-19.4) (source: user canh «làm theo layout này» + ảnh; phần chọn: assumption — orchestrator)
- Q: Ảnh mẫu không có ruộng — bỏ ruộng? → A: Không: giữ ruộng lúa nước của V26-109 (chủ dự án chưa bảo bỏ) nhưng gom thành khu bậc thang liền bờ, bờ cỏ xanh, nước trong, đặt xa nền nhà và lối đi hơn; ít thửa hơn (≈ 60 thay ≈ 100) (AC-19.4) (source: assumption — orchestrator; chủ dự án có thể bảo bỏ hẳn ở lần duyệt)
- Q: Nền nhà có đi lên được không? → A: Không — nền (cả bậc) là vật cản như nhà; điểm cửa là ngay trước bậc, nằm trong sân đất (AC-19.4) (source: orchestrator — phần mã)
- Q: Số nhà? → A: 16 (trong khoảng 12 – 20): nền đá chiếm chỗ hơn nên ít nhà hơn 20 của V26-109; vẫn ≥ 4 kiểu, mỗi kiểu ≥ 2, ≥ 10 cỡ, mỗi bờ ≥ 5 (AC-19.4) (source: orchestrator — phần mã)
- Q: Màu nước sông? → A: Không đổi (vẫn màu nước của hồ công viên) — ảnh mẫu chỉ dùng làm bố cục (source: assumption — orchestrator)

### Session 2026-12-10 (V26-109, bản làng, ruộng lúa, biển hồ)

Tin nhắn của chủ dự án (canh, 2026-12-10, nguyên văn — decisions.md V26-109): «1. là các kiến trúc ngôi nhà 2 bên bờ sông
đang bị giống nhau => gây mất tự nhiên , điều chỉnh nhiều layout các ngôi nhà bên cạnh 2 bên sông cho đa dạng và vị trí nó
phải như một bản làng , không được quy hoạch đồng đều như trong thành phố , và có trồng lúa nước 2 bên bờ sông , và cái
biển hồ kích thước cho to hơn xíu , và hình dạng của nó phải kiểu k cân đối cho giống thức tế , và có các bến thuyền nhỏ
nhỏ trong biển hồ». Mã làm trước (orchestrator, 2026-12-10), spec ghi theo mã; phiên không hỏi lại. Sửa AC-19.2, AC-19.4
(giữ số — TC-127, TC-129 trích chúng); §1, §7.

- Q: "Đa dạng" là mấy kiểu nhà? → A: 5 kiểu — nhà gỗ (như trước), nhà sàn, nhà tranh vách đất, nhà ngói có hiên, kho thóc; spec đòi ít nhất 4 kiểu, mỗi kiểu ít nhất 2 nhà, ít nhất 10 cỡ khác nhau (AC-19.4) (source: user canh «các kiến trúc ngôi nhà … đang bị giống nhau»; các kiểu: assumption — orchestrator, nhà nông thôn Việt Nam)
- Q: "Như một bản làng, không quy hoạch đồng đều" đo thế nào? → A: Nhà quay theo hướng riêng ra lối đi của mình (≥ 80 % xiên so với trục bản đồ), khoảng cách không đều, không hai nhà cách nhau dưới 16 m thẳng hàng hay cùng hướng; lối đất uốn lượn thay đường thẳng (AC-19.4) (source: user canh «vị trí nó phải như một bản làng, không được quy hoạch đồng đều như trong thành phố»; ngưỡng: orchestrator — phần mã)
- Q: Ruộng lúa ở đâu, bao nhiêu? → A: Hai bên bờ dọc sông, từng cụm thửa nhỏ xếp bậc thang ngăn bờ đất (≥ 24 thửa, mỗi bờ ≥ 8, nửa số thửa trong 8 m của mặt nước, có ruộng gần mỗi cầu); là vật cản như ruộng trang trại; lối đất và cửa nhà vẫn tới được (AC-19.4) (source: user canh «có trồng lúa nước 2 bên bờ sông»; số lượng, vật cản: orchestrator — phần mã)
- Q: "To hơn xíu" là bao nhiêu? → A: Khoảng 1/5 (diện tích ≥ 1,15 lần hồ trước, hiện khoảng 1,21 lần; rộng ≥ 24 × 20 m); bãi cỏ quanh hồ sâu thêm 4 m về phía nam để vẫn có cỏ ≥ 3 m quanh hồ (AC-19.2) (source: user canh «kích thước cho to hơn xíu»; con số: orchestrator)
- Q: "Không cân đối" đo thế nào? → A: Bờ có vịnh và mũi đất; ở ít nhất một hướng, khoảng cách tâm – bờ chênh với hướng đối diện ≥ 25 % (hiện phình về tây nam, dẹt ở đông bắc) (AC-19.2) (source: user canh «hình dạng của nó phải kiểu k cân đối cho giống thực tế»; ngưỡng: orchestrator)
- Q: Bến thuyền? → A: Ít nhất 3 bến nhỏ (hiện 4) — cầu gỗ 2 – 4 m từ bờ ra nước, thuyền buộc cạnh, cách nhau và cách cửa sông ≥ 6 m, đầu bến trên bờ tới được từ cửa #19; thay cầu gỗ duy nhất trước đó; chỉ là cảnh, không lên thuyền được (AC-19.2) (source: user canh «có các bến thuyền nhỏ nhỏ trong biển hồ»; số lượng, "chỉ là cảnh": assumption — orchestrator)

### Session 2026-12-10 (V26-107, núi nhỏ lại, biển hồ)

Tin nhắn của chủ dự án (canh, 2026-12-10, nguyên văn — decisions.md V26-107): «phần núi chi tiết hơn và diện tích nhỏ lại ,
chỉ 1/3 hiện tại , và cuối con sông sẽ là chảy vào một cái biển hồ vị trí ở nông trại». Mã làm trước (orchestrator,
2026-12-10), spec ghi theo mã; phiên không hỏi lại. Sửa AC-19.1, AC-19.2, AC-19.5 (giữ số); §1, §7.

- Q: "1/3 hiện tại" đo thế nào? → A: Diện tích dãy núi — cả chân núi trong bản đồ lẫn phần ngoài bìa rừng — thu về góc tây bắc theo tỷ lệ 1/√3 nên còn khoảng 1/3 (trong bản đồ 230 / 687 m² ≈ 33 %); đỉnh thấp hơn (× 0,65) để sườn dốc như trước (AC-19.1) (source: user canh «diện tích nhỏ lại, chỉ 1/3 hiện tại»; tỷ lệ chiều cao: orchestrator — phần mã)
- Q: "Chi tiết hơn" là gì? → A: Ít nhất 24 đỉnh (trước 15), lưới địa hình mịn gấp khoảng hai lần, khe rãnh và mỏm đá trên sườn, sườn thoải dần lên từ bãi cỏ và dải rừng (không vách dựng đứng sát đất bằng) (AC-19.1) (source: user canh «phần núi chi tiết hơn»; cách làm: orchestrator — phần mã)
- Q: Biển hồ ở đâu trong trang trại? → A: Phía nam ruộng lúa — rừng phía nam trang trại mở thành một bãi cỏ đi được (một dải rừng hẹp còn lại sát dải rừng ngăn phía đông như ở thung lũng), hồ khoảng 25 × 20 mét bản đồ giữa bãi cỏ; sân trại, nhà, ruộng lúa và cối xay gió không đổi (AC-19.2, AC-19.5) (source: user canh «biển hồ vị trí ở nông trại»; vị trí cụ thể: assumption — orchestrator, vì sân trại và ruộng lúa đã kín chỗ)
- Q: Sông vào hồ thế nào? → A: Như trước tới ngang ruộng lúa trong rừng phía đông trang trại, rồi rẽ về phía tây vào lại bản đồ và đổ vào hồ từ phía đông bắc; không còn đoạn sông chảy tiếp xuống phía nam ra khỏi bản đồ (AC-19.2) (source: user canh «cuối con sông sẽ là chảy vào một cái biển hồ»)
- Q: Hồ có gì? → A: Bờ cát, đá, lau sậy, lá súng có hoa, một cầu gỗ nhỏ có thuyền buộc ở bờ tây nam, vài cây quanh bãi cỏ; mặt nước lấp lánh như hồ công viên; chỉ là cảnh (source: assumption — orchestrator, theo kiểu bến thuyền của bản làng)

### Session 2026-12-10 (V26-107, bố cục cuối)

Hai tin nhắn tiếp theo của chủ dự án (canh, 2026-12-09 / 2026-12-10, nguyên văn — decisions.md V26-107): «Đồi núi làm chi
tiết hơn. Và phần đất ngoại ô còn trống: núi sẽ nằm từ phía cùng với chùa nhưng ở vị trí ngoài rìa phần đất đồng, và con
sông sẽ uốn lượn theo phần đất trống đó. Và 2 bên dòng sông có nhà.» rồi «Hướng núi và hướng sông chảy sẽ là phần đất ngoại
ô trống còn lại. Hiện tại map hình vuông có 4 vùng góc và ngoại ô có 3 ô dành cho (nhà ga, sân bay), chùa, trang trại đúng
k. Hướng tui nói là phần của góc còn lại. Là núi đồi sẽ ở đầu góc hướng chùa đi qua và sông sẽ chạy xuống vùng nông trại ở
dưới.» Giữa hai tin nhắn chủ dự án chọn "Dời hết sang tây" ở một câu hỏi — bị tin nhắn thứ hai thay. Mã được làm lại theo
bố cục cuối (orchestrator, 2026-12-10); spec viết theo phần mã đó. Phiên không hỏi lại (headless). Viết lại US-11, REQ-19
(AC-19.1 – AC-19.6, giữ số — TC-126 – TC-131 trích chúng); sửa lại AC-4.1, sửa AC-12.4; §1, §7 – §11 cập nhật. Không bỏ
AC, không đánh số lại.

- Q: "Phần đất ngoại ô trống còn lại" là đâu? → A: Phía bắc — ba phía kia đã có ngoại ô (nam: "Sân bay" / "Ga tàu", tây: "Chùa", đông: trang trại); thêm vùng thứ tư "Ngoại ô phía bắc" sau một dải rừng ngăn phía bắc, chỉ "đường làng" (nối tiếp con phố bắc – nam giữa thị trấn) xuyên qua, bãi cỏ đi được hết chiều ngang bản đồ, sâu như ngoại ô phía nam (AC-19.1) (source: user canh «phần của góc còn lại»; vị trí, kích thước: orchestrator — phần mã đã xong)
- Q: Núi ở đâu, thế nào? → A: Góc tây bắc của ngoại ô phía bắc — đầu dải đất phía chùa, ngoài phần đất đi được, vươn ra ngoài bìa rừng; khoảng 15 đỉnh ba lớp, vách đá, sườn có rừng, đỉnh xa có tuyết, càng xa càng mờ; không đi được, không tên; các dãy đồi dài phía bắc của bản đầu bị bỏ (AC-19.1) (source: user canh «Đồi núi làm chi tiết hơn», «núi đồi sẽ ở đầu góc hướng chùa đi qua»; số đỉnh, lớp: orchestrator — phần mã)
- Q: Sông chảy thế nào? → A: Hồ nhỏ trên núi → thác → ra khỏi chân núi → uốn lượn tây sang đông qua ngoại ô phía bắc → rẽ xuống thung lũng phía bắc trang trại (trước là rừng, nay là bãi cỏ nối hai vùng) → ra mép đông → chảy xuống phía nam trong rừng sát trang trại; nước là vật cản; chỉ một con sông, ngoại ô phía tây không có sông (AC-19.2) (source: user canh «sông sẽ uốn lượn theo phần đất trống đó», «sông sẽ chạy xuống vùng nông trại ở dưới»; đường đi chi tiết: orchestrator — phần mã)
- Q: Cầu? → A: Đúng 4 cây cầu đi được: cầu của đường làng, cầu gỗ ở xóm tây, xóm đông và thung lũng; không đường nào bị cắt; mọi cửa vẫn tới được như AC-12.7 (AC-19.3) (source: orchestrator — phần mã; "không đường nào bị cắt": assumption — product-analyst)
- Q: Nhà hai bên sông? → A: 12 – 20 nhà gỗ nhỏ kiểu nhà trang trại (hiện 19, 4 xóm: tây 4, đường làng 6, đông 4, thung lũng 5), mỗi bờ ≥ 3 nhà, vườn rào, đống rơm, tre, bánh xe nước, bến có thuyền, lối đất; chỉ là cảnh (AC-19.4) (source: user canh «2 bên dòng sông có nhà»; con số: orchestrator — phần mã, khoảng 12 – 20 theo TC-129)
- Q: Bản đồ có rộng thêm? → A: Có — thêm dải rừng ngăn phía bắc và ngoại ô phía bắc (khoảng 36 mét bản đồ về phía bắc); mức nhỏ nhất thấy trọn bản đồ mới (nhỏ hơn khoảng 9,5 %), kéo tới mép bìa rừng ở mọi phía; góc nhìn ban đầu vẫn mức 50 % (tỷ lệ khác khoảng 0,6 %), điểm xuất phát, công trình, cửa không đổi (AC-19.5) (source: orchestrator — phần mã; thay giả định "bản đồ không rộng thêm" của Session 2026-12-09)
- Q: Dải rừng phía tây / phía đông? → A: Nay chạy từ dải rừng ngăn phía bắc tới mép nam (không còn "suốt chiều cao bản đồ"); rừng phía bắc trang trại thành thung lũng, chỉ còn dải rừng hẹp sát dải phía đông (§7 "Ngoại ô") (source: orchestrator — phần mã)
- Q: 024 có phải đổi spec? → A: Không ngay — 024 AC-2.1 không ghi chiều dài dải rừng; "hai vùng ngoại ô" ở 024 AC-2.7 / §7 / §8 đã cũ từ V26-70 nhưng đều tính "toàn bộ bản đồ đã mở rộng"; sửa câu chữ ở lần đổi spec 024 kế tiếp, 019 là chuẩn về bản đồ (V26-95) (source: assumption — product-analyst: không mở lại spec 024 đã duyệt chỉ vì một câu chữ không mâu thuẫn)
- Q: 022 NFR-17 ở mức nhỏ nhất mới? → A: Vẫn phải đạt (đường băng, đường ray ≥ 40 px ở 360×640); đường ray "Ga tàu" kéo dài thêm là cảnh, 022 §7 chỉ đòi ≥ 20 mét nên 022 không đổi spec (source: orchestrator — việc sửa đang làm; không nới yêu cầu)
- Q: Chuyển động? → A: Chỉ mặt nước sông và hồ lấp lánh chậm như hồ công viên, đứng yên khi giảm chuyển động; không nhấp nháy; ngân sách V26-99 trên bản đồ mở rộng (AC-19.6) (source: orchestrator — phần mã, TC-131)
