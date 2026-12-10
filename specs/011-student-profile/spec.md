---
id: 011
slug: student-profile
title: Student Profile
status: verified
branch: feat/011-student-profile
created: 2026-10-20
updated: 2026-12-10
approved_by: canhnl
approved_at: 2026-12-10
reopened_reason: V26-106: ảnh hồ sơ và dòng lớp đang học hiện cho HV cùng ở trong thành phố S26 (020 REQ-16) — AC-8.3, AC-14.2, AC-18.1
---

# Student Profile (Hồ sơ học viên)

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

> **Thay đổi 2026-12-09 (V26-106, yêu cầu của chủ dự án — tác động từ 020 REQ-16):** trong thành phố trực tuyến S26, khi
> nhân vật của hai HV ở gần, chạm nhân vật kia mở hộp **"Hồ sơ"** (020 REQ-16) với **ảnh bìa, ảnh đại diện, Họ tên và dòng
> lớp "Đang học: …"** của HV đó (theo quy tắc của AC-7.2, AC-7.3, AC-15.3). Quyền xem ảnh hồ sơ vì vậy **mở rộng** cho HV
> khác của cùng workspace **trong lúc cả hai cùng ở trong thành phố** (không cần lớp học chung; hết khi một trong hai rời
> thành phố). **Sửa (giữ mã):** AC-8.3 (dẫn chiếu: S12 không đổi, dòng lớp Đang học hiện trong hộp "Hồ sơ" của 020),
> AC-14.2 (nhóm được xem ảnh), AC-18.1 (nhân vật như đang mặc trên S26 cho HV cùng workspace — ghi nhận 020 / V26-46 còn
> thiếu). Không thêm, không bỏ AC; không đánh số lại. §10 – §12 cập nhật; §12 Session 2026-12-09 (V26-106).

> **Thay đổi 2026-12-09 (V26-105, yêu cầu của chủ sản phẩm):** **"Đến Cửa hàng" không mở S24 nữa** — mọi nút "Đến Cửa
> hàng" của hộp "Nhân vật của tôi" (hàng nút của hộp — AC-16.11; lời mời khi chưa có trang bị — AC-16.15, AC-16.28), sau
> khi xử lý thay đổi chưa lưu theo AC-17.6, đóng hộp, mở bản đồ S26 "Giải trí" (019) và cho nhân vật của HV đi tới cửa
> công trình "Cửa hàng" như dòng "Cửa hàng" của "Chỉ đường" (019 REQ-17); tới cửa thì dừng, không tự mở S24 (giả định).
> "Quay lại" của S26 đưa HV về S10 với hộp "Nhân vật của tôi" đang mở (019 REQ-17). Biểu tượng giỏ hàng trên thanh đầu
> trang của HV bị bỏ (017 AC-17.1). **Sửa (giữ mã):** AC-16.18. Không thêm, không bỏ AC; không đánh số lại. §8, §10 – §12
> cập nhật; §12 Session 2026-12-09 (V26-105).

> **Thay đổi 2026-11-03 (V26-33, yêu cầu thay đổi của người dùng):** (1) **Chỉ màu da và màu tóc chọn được** — hộp "Nhân
> vật của tôi" không còn bảng "Màu áo", "Màu quần / váy", "Màu bộ trang phục"; mọi món (kể cả trang phục cơ bản) được vẽ
> bằng **màu nguyên bản cố định** như món được bán ở Cửa hàng (017), ở mọi nơi nhân vật xuất hiện (AC-16.22, AC-16.23);
> màu trang phục có trong nhân vật đã lưu trước đó bị bỏ qua — trường dữ liệu vẫn giữ để tương thích (ADR-0011) nhưng không
> hiển thị, không vẽ (AC-19.3). (2) **"Trang bị của tôi" là lưới ô vuông nhỏ** xếp liền nhau, mỗi ô một món, chỉ có hình;
> tên món đọc được bằng trình đọc màn hình và hiện khi ô có tiêu điểm (AC-16.24, AC-16.27). (3) **Lọc theo nhân vật gốc:**
> Nam → món "Nam" + "Chung", Nữ → món "Nữ" + "Chung" (giới tính của món thuộc 017 §7) (AC-16.25); đổi Nam ↔ Nữ **tự bỏ**
> món của giới tính cũ (vẫn sở hữu, hiện lại khi đổi về nhưng không tự mặc lại), nhóm về trang phục cơ bản (AC-16.26);
> lưu món khác giới tính bị từ chối (AC-17.4); nhân vật đã lưu trước đó đang mặc món khác giới tính được hiển thị như đã
> bỏ món đó (AC-19.4). (4) Danh mục có thêm 6 món "Nam" của 017 (Mũ phớt, Áo vest, Áo đấu bóng đá, Cà vạt, Giày đá bóng,
> Áo dài khăn đóng — Cao cấp): 34 món phải mua (§7). **Thay (bỏ, mã không dùng lại):** AC-16.5 → AC-16.22; AC-16.12 →
> AC-16.24, AC-16.25, AC-16.27. **Sửa (giữ mã):** US-10, AC-16.4, AC-16.7, AC-16.11, AC-16.20, AC-17.1, AC-17.4, NFR-9,
> NFR-10, tên REQ-19. **Thêm:** AC-16.22 – AC-16.29, AC-19.3, AC-19.4. §1, §7 – §11 cập nhật. Không đánh số lại. §12
> Session 2026-11-03.

> **Sửa 2026-11-02 (V26-31, sau `/sdd-analyze`, theo người dùng):** NFR-9 đo "Trang bị của tôi" **tới 28 ô** (không còn
> 22); các chỗ "22 món" lịch sử của V26-25 được đánh dấu "[thay thế V26-28: 28 món]"; §8 bỏ "chờ Q-3 / Q-5" (đã đóng ở
> V26-28); AC-16.11 liệt kê **bảng màu trang phục** ("Màu áo", "Màu quần / váy" hoặc "Màu bộ trang phục") trong phần "Cơ
> bản" như AC-16.5; AC-16.7: **màu bị che** (màu áo, màu quần / váy dưới bộ trang phục đang mặc; màu bộ trang phục khi
> không mặc bộ nào) **không tính là thay đổi** cho "Có thay đổi chưa lưu" / "Lưu"; NFR-10 dẫn chiếu AC-16.16 thay vì nhắc
> lại. Sửa AC-16.7, AC-16.11, NFR-9, NFR-10; §8, §11, §12 cập nhật. Không đánh số lại; không AC nào bị bỏ hay thêm. §12
> Session 2026-11-02 (V26-31).

> **Làm rõ 2026-11-02 (V26-28, theo người dùng):** Q-3 – Q-5 đóng theo đề xuất — món đang mặc trên nhân vật đã lưu được tặng ("Quà chuyển đổi", AC-19.1), trang phục cơ bản miễn phí như §7, mua áo / quần / váy / bộ trang phục mở khóa cả 8 màu (AC-16.5). Danh mục (§7) có thêm **nhóm "Bộ trang phục"** (Áo dài Việt Nam, Đầm búp bê xòe — thay cả áo và quần / váy, AC-16.20, AC-16.21) và **hạng "Cao cấp"** (Vương miện, Nón lá, Cờ Việt Nam, Thanh kiếm, Tấm bằng "HSK9", Áo dài Việt Nam, Đầm búp bê xòe — món đắt nhất của Cửa hàng 017; giá do 017 và GV quản lý). Sửa AC-16.5, AC-16.12, AC-16.14, AC-17.4, AC-19.1, NFR-10; thêm AC-16.20, AC-16.21; §7, §8, §10, §11 cập nhật. Không đánh số lại; không AC nào bị bỏ. §12 Session 2026-11-02.

> **Cập nhật 2026-11-02 (V26-25 — trang bị phải mua bằng xu của trò chơi 017, khu nhân vật trên S10 chỉ hiển thị, hộp "Nhân vật của tôi", theo người dùng):** module mới **017** (trò chơi chạy 3D trong Tự học, ví xu, Cửa hàng, trang bị sở hữu) làm thay đổi cách tùy chỉnh nhân vật: (1) **khu "Nhân vật của tôi" của S10 chỉ hiển thị** — hình 3D của nhân vật đã lưu (hoặc nhân vật mặc định) **lặp một chuyển động chờ**, dòng "Bạn cùng lớp sẽ thấy nhân vật này trên bảng xếp hạng." và **nút "Nhân vật của tôi"**; không còn nhóm lựa chọn, bảng màu, nút xoay hay nút lưu trên trang. (2) Nút mở **hộp "Nhân vật của tôi"** (toàn màn hình dưới 1024 px, hộp thoại giữa màn hình từ 1024 px): trên cùng là hình xem trước 3D có chuyển động; bên dưới phần **"Cơ bản"** (miễn phí: nhân vật gốc Nam / Nữ, **màu da — mới, 6 màu**, tóc + màu tóc) và phần **"Trang bị của tôi"** — lưới ô các trang bị HV đã mua ở Cửa hàng (017), chạm một ô để mặc, chạm ô đang mặc để bỏ ra (nhóm trở về **trang phục cơ bản**); "Lưu", "Hủy thay đổi", "Đặt lại mặc định", "Đóng", "Đến Cửa hàng". (3) **Danh mục nhân vật (§7) tách làm hai**: miễn phí (nhân vật gốc, màu da, tóc, màu tóc, trang phục cơ bản Áo phông · Quần short · Giày thể thao, Nón "Không", Phụ kiện "Không") và **22 món phải mua** [thay thế V26-28: 28 món] (mọi nón, áo, quần / váy, phụ kiện, giày dép khác — giá ở 017 §7); bộ khởi đầu Nữ không còn Nơ cài tóc và Váy ngắn. (4) Lưu một nhân vật mặc món HV không sở hữu bị từ chối. Nhân vật đã lưu trước V26-25 được giữ nguyên nhờ **"Quà chuyển đổi"** (Q-3) và màu da "Sáng" (REQ-19). **Viết lại (giữ mã):** AC-16.1 – AC-16.8, AC-17.1, AC-17.2, AC-17.4, AC-17.6, AC-17.8, AC-17.9, AC-18.1, NFR-9 – NFR-11, US-10, §1 – §3, §7 – §11. **Thêm:** AC-16.11 – AC-16.19 (AC-16.9, AC-16.10 vẫn không dùng lại), AC-17.10, AC-18.5, REQ-19 (AC-19.1, AC-19.2). Không đánh số lại; không AC nào bị bỏ. Ba câu hỏi mở mới (Q-3 – Q-5) nên spec trở lại `draft`. S09 của 008 cần vẽ thêm màu da (008 AC-7.8 — báo cho chủ module 008). §12 Session 2026-11-02 (V26-25 trang bị phải mua, hộp "Nhân vật của tôi").

> **Cập nhật 2026-11-02 (V26-23 của 008 — trở lại giao diện đang chạy, bỏ "Động tác", theo người dùng; thay V26-21 và V26-20 ở 011):** theo yêu cầu "Bỏ phần spec chibi trên card và setting action lúc trước · Giữ spec UI như hiện tại", **nhóm "Động tác" bị bỏ** khỏi khu "Nhân vật của tôi" (chưa từng được xây dựng): danh mục nhân vật trở lại các nhóm của V26-19 (Nhân vật gốc, Tóc, Nón, Áo, Quần / Váy, Phụ kiện, Giày dép), hình xem trước không chạy động tác do HV chọn. Ở 008, S09 trở lại hành vi V26-19 đang chạy: mọi HV được đếm vào N là nhân vật của chính họ trên sân khấu — 3 dòng đầu trên bục, mọi HV khác quanh và phía sau bục; thẻ không có nhân vật nhỏ; "Điểm của tôi" vẫn là phân đoạn của S09 (không có S21); "Vị trí của tôi" không còn ghim (008 AC-7.2). **Khôi phục câu chữ V26-19 (giữ mã):** AC-2.5, AC-16.1, AC-17.1, AC-17.4, NFR-10, US-10, §1, §7 – §10. **Bỏ (mã không dùng lại):** AC-16.9, AC-16.10. Không đánh số lại. §12 Session 2026-11-02 (V26-23 của 008).

> **[Thay thế bởi V26-23: không có nhóm "Động tác"; AC-16.9, AC-16.10 bỏ; AC-16.1, AC-17.1, AC-17.4, NFR-10, US-10 trở lại câu chữ V26-19] Cập nhật 2026-11-02 (V26-21 — nhóm "Động tác" cho nhân vật chibi, theo người dùng; cùng thay đổi S09 của 008):** danh mục nhân vật (§7) có thêm nhóm **"Động tác"** — chọn đúng một, không có màu: **Nhảy · Vỗ tay · Vẫy tay · Ngồi · Nằm · Xoay vòng · Múa**; nhân vật mặc định, bộ khởi đầu Nam và bộ khởi đầu Nữ đều dùng **"Nhảy"**, và mọi nhân vật đã lưu trước V26-21 (chưa có động tác) được coi là có động tác "Nhảy". Hình xem trước của khu "Nhân vật của tôi" lặp lại động tác đang chọn (đứng tĩnh khi thiết bị yêu cầu giảm chuyển động). HV đổi động tác như mọi nhóm khác (AC-16.4, "Lưu", "Hủy thay đổi", "Đặt lại mặc định"); yêu cầu lưu thiếu động tác hoặc có động tác ngoài danh mục bị từ chối (AC-17.4); văn bản thay thế của hình xem trước có động tác (NFR-10). Ở 008, S09 chỉ còn nhân vật của 3 dòng đầu trên bục (tư thế theo hạng); các dòng thứ 4 – 10 là thẻ có nhân vật nhỏ lặp lại động tác HV đã chọn, và "Vị trí của tôi" có nhân vật nhỏ của chính HV — nên bạn cùng lớp chỉ thấy nhân vật của HV khi HV thuộc 10 dòng đầu. Sửa AC-16.1, AC-17.1, AC-17.4, NFR-10, US-10; thêm AC-16.9, AC-16.10; §1, §7 – §12 cập nhật. Không đánh số lại; không AC nào bị bỏ. §12 Session 2026-11-02 (V26-21 top 3 chibi, thẻ có chibi nhỏ, động tác).

> **[Thay thế bởi V26-23: không có S21; AC-2.5 trở lại câu chữ V26-19] Cập nhật 2026-11-02 (V26-20 của 008 — "Điểm của tôi" thành màn hình S21):** module 008 tách "Điểm của tôi" khỏi S09 thành màn hình HV riêng **S21** (mục riêng trên thanh tab) và S09 chỉ còn 3 dòng đầu, nhân vật của cả lớp và "Vị trí của tôi" (không còn danh sách hạng 4–10). Sửa AC-2.5 (thêm S21, giữ mã) và hai câu dẫn chiếu ở §9, §10; AC-3.2, AC-9.1, AC-9.3, AC-12.1 giữ nguyên vì vẫn đúng qua 3 dòng đầu và "Vị trí của tôi" của S09. Không đánh số lại; không AC nào bị bỏ. §12 Session 2026-11-02 (V26-20 của 008).

> **Cập nhật 2026-11-01 (V26-19 — trang cá nhân dạng tường và nhân vật chibi tùy chỉnh, theo người dùng):** S10 "Hồ sơ của tôi" thành **trang cá nhân toàn chiều rộng kiểu mạng xã hội** (ảnh bìa, ảnh đại diện, Họ tên và dòng lớp ở phần đầu trang) với **khu "Nhân vật của tôi"** ở cột phải từ 1024 px (xếp ngay dưới phần đầu trang khi hẹp hơn): HV chọn nhân vật gốc **Nam / Nữ** rồi tùy chỉnh **tóc + màu tóc, nón, áo + màu, quần / váy + màu, phụ kiện, giày dép** từ một danh mục cố định (§7), xem trước 3D ngay, "Lưu", "Hủy thay đổi", "Đặt lại mặc định". Nhân vật đã lưu (hoặc nhân vật mặc định) xuất hiện trên S09 "Xếp hạng" của mọi lớp có HV (module 008); không hiển thị ở S12 hay màn hình GV nào. Sửa AC-1.1; thêm US-9, US-10, REQ-15 – REQ-18, NFR-9 – NFR-11; AC-5.3 và AC-8.2 bỏ dấu cần làm rõ (Q-1, Q-2 đóng bằng giả định); §1, §2, §3, §7 – §12 cập nhật. Không đánh số lại; không AC nào bị bỏ. Thay quyết định V26-13 (Giới tính do GV đặt ở 001). §12 Session 2026-11-01 (V26-19 nhân vật chibi tùy chỉnh).

## 1. Summary

Học viên (HV) hiện chỉ có màn hình tài khoản chỉ xem, không có cách thể hiện bản thân và không biết
gì về bạn cùng lớp ngoài 10 hạng đầu trên Bảng xếp hạng. Stakeholder yêu cầu (2026-10-20): "về phần
setting profile học viên có thể change password, upload avt…, upload ảnh bìa, và show thông tin cá
nhân như đang học lớp nào, tiến độ làm bài tập, và rank điểm … trong lớp học đó, và các học viên có thể
xem profile qua lại của nhau", với điều kiện chỉ **bạn cùng lớp** được xem và hồ sơ người khác chỉ hiện
**các lớp học chung**, không email/số điện thoại. Module này định nghĩa **S10 "Hồ sơ của tôi"** (thông
tin cá nhân chỉ xem, đổi mật khẩu theo quy tắc của 001, ảnh đại diện và ảnh bìa với cắt ảnh/xem trước/gỡ,
các lớp đang học kèm tiến độ bài tập theo 009 và Điểm xếp hạng + hạng theo 008 — từ 2026-10-22 Điểm xếp hạng là
30% × TB bài tập + 70% × TB bài thi trên thang 0–100, một chữ số thập phân, và tiến độ chỉ đếm các bộ bài tập GV
đã đặt Hạn nộp trong lớp), **S12 "Hồ sơ học viên"**
(xem hồ sơ bạn cùng lớp, chỉ các lớp học chung), quyền xem hồ sơ, cách hồ sơ phản ánh việc gỡ khỏi lớp,
khóa/xóa tài khoản, lớp kết thúc và nội dung bị ẩn, cùng thao tác **"Gỡ ảnh"** của Giáo viên (GV) với
ảnh không phù hợp. Kết quả mong muốn: HV có hồ sơ cá nhân hóa và có động lực học khi thấy tiến độ của
bạn cùng lớp, trong khi không một dữ liệu liên lạc hay dữ liệu lớp không chung nào bị lộ.

Từ 2026-11-01 (V26-19) stakeholder yêu cầu thêm: "phần setting cá nhân của học viên cũng sẽ là thiết kế full trang và
theo dạng tường cá nhân như các ứng dụng mạng xã hội … đặc biệt có section chibi 3D bên phải cho các học viên setting
và chọn nhân vật chibi của mình". S10 vì vậy là một **trang cá nhân dạng tường** (REQ-15) có khu **"Nhân vật của
tôi"** (REQ-16 – REQ-18): HV tự chọn nhân vật gốc Nam hoặc Nữ và tùy chỉnh trang phục từ một danh mục nhỏ, cố định
(§7); nhân vật đã lưu là hình của HV trên sân khấu 3D của S09 "Xếp hạng" (module 008), nơi mọi HV của lớp đứng quanh
bục trao giải. Nhân vật không chứa dữ liệu cá nhân nào ngoài lựa chọn của chính HV và chỉ bạn cùng lớp thấy, trên S09.

Từ 2026-11-02 (V26-25) stakeholder thêm trò chơi chạy 3D trong Tự học (module **017**): HV chơi để luyện tiếng Trung và
nhận **xu**, rồi dùng xu mua **trang bị** ở Cửa hàng. Vì vậy chỉ **nhân vật gốc Nam / Nữ, màu da và tóc** còn miễn phí;
mọi nón, áo, quần / váy, phụ kiện, giày dép khác phải mua (§7). Khu "Nhân vật của tôi" trên S10 **chỉ hiển thị** nhân vật
3D có chuyển động; việc chọn và mặc trang bị diễn ra trong **hộp "Nhân vật của tôi"** mở từ nút cùng tên (REQ-16, REQ-17).
011 vẫn sở hữu nhân vật, danh mục nhân vật và hộp "Nhân vật của tôi"; 017 sở hữu giá, việc mua và quyền sở hữu trang bị.

Từ 2026-11-03 (V26-33) HV chỉ chọn **màu da và màu tóc**; mọi trang bị mang màu nguyên bản như khi mua ở Cửa hàng. "Trang
bị của tôi" là lưới ô vuông nhỏ, chỉ gồm các món hợp với nhân vật gốc (Nam: món "Nam" + "Chung"; Nữ: món "Nữ" + "Chung");
đổi Nam ↔ Nữ thì món của giới tính kia tự được bỏ ra.

## 2. Goals & Success Metrics

| Goal | Metric | Target |
|------|--------|--------|
| HV cá nhân hóa hồ sơ | Tỷ lệ HV đã đăng nhập có ảnh đại diện riêng sau 30 ngày | ≥ 40% |
| Tăng gắn kết trong lớp | Tỷ lệ HV của lớp Đang học mở ít nhất 1 hồ sơ bạn cùng lớp (S12) mỗi tháng | ≥ 30% |
| HV tự quản lý mật khẩu | Tỷ lệ HV đổi mật khẩu được gửi qua email trong 14 ngày kể từ khi được kích hoạt | ≥ 50% |
| Không lộ dữ liệu cá nhân | Số trường Email, Số điện thoại hoặc dữ liệu lớp không chung của HV khác gửi tới thiết bị của HV | 0 (NFR-4) |
| GV xử lý ảnh không phù hợp nhanh | Thời gian từ khi GV xác nhận "Gỡ ảnh" đến khi ảnh không còn hiển thị với bất kỳ ai | ≤ 60 giây (AC-14.4) |
| Đổi ảnh dễ dàng trên điện thoại | Tỷ lệ HV hoàn tất đổi ảnh đại diện (chọn ảnh → cắt → lưu) không cần trợ giúp | ≥ 9/10 HV trong kiểm thử khả dụng |
| HV tạo nhân vật của riêng mình (V26-19) | Tỷ lệ HV đã đăng nhập có nhân vật đã lưu sau 30 ngày | ≥ 50% |
| Tùy chỉnh nhân vật dễ dàng (V26-25) | Tỷ lệ HV tự mở hộp "Nhân vật của tôi", chọn nhân vật gốc, đổi màu da hoặc tóc, mặc 1 trang bị đã sở hữu và "Lưu" thành công không cần trợ giúp, ở 390 px | ≥ 9/10 HV trong kiểm thử khả dụng |

## 3. Actors & Context

- **Học viên (HV)** — tài khoản do GV tạo và kích hoạt (001, V4-6); dùng điện thoại là chính (360–430 px),
  có thể thuộc nhiều lớp của cùng GV (A3). Mở S10 từ tab "Tài khoản" của thanh tab dưới để xem thông tin
  của mình, đổi mật khẩu được gửi qua email, đặt ảnh đại diện/ảnh bìa và xem nhanh tiến độ, điểm, hạng ở
  từng lớp. Mở S12 khi chạm một bạn trên Bảng xếp hạng (S09) hoặc trong danh sách "Thành viên" của Trang
  lớp (S02) để xem bạn đó học thế nào ở các lớp học chung. Từ V26-19 có nhân vật chibi 3D của mình ở khu "Nhân vật của
  tôi" của S10; bạn cùng lớp thấy nhân vật này trên S09. Từ V26-25 khu này chỉ hiển thị; HV tùy chỉnh nhân vật gốc, màu
  da, tóc và mặc trang bị đã mua bằng xu của trò chơi (017) trong hộp "Nhân vật của tôi".
- **Giáo viên (GV)** — chủ và quản trị viên duy nhất của workspace (D1), dùng máy tính. Thấy ảnh đại diện của
  HV trên T11, T04 (tab Học viên, tab Xếp hạng) và T15; T15 vẫn là màn hình chi tiết của GV về một HV (009).
  GV gỡ ảnh đại diện hoặc ảnh bìa không phù hợp; GV không dùng S10/S12 và không tải ảnh hộ HV. GV không xem, không
  sửa và không đặt lại nhân vật chibi của HV (nhân vật chỉ gồm lựa chọn từ danh mục cố định nên không cần kiểm duyệt).
- **Hệ thống** — nhận các sự kiện nghiệp vụ "HV được thêm vào / gỡ khỏi lớp", "Lớp kết thúc / mở lại / bị
  xóa" (003), "Tài khoản HV được kích hoạt / bị khóa / bị xóa", "Thông tin HV được GV sửa" (001), và dùng
  tiến độ (009) cùng Điểm xếp hạng, hạng (008) để hiển thị trên hồ sơ.
- **Hiện nay** S10 chỉ hiển thị Họ tên, Email, Số điện thoại và đổi mật khẩu (001); HV không có ảnh, không
  xem được hồ sơ của nhau, và chỉ biết họ tên + điểm của 10 bạn đứng đầu trên S09.

## 4. User Stories

- US-1 (P1): Là HV, tôi muốn xem hồ sơ của mình gồm thông tin cá nhân và các lớp đang học kèm tiến độ bài
  tập, Điểm xếp hạng và hạng ở từng lớp, để nắm nhanh tình hình học của mình ở một chỗ.
  - Why this priority: là lõi của yêu cầu "show thông tin cá nhân như đang học lớp nào, tiến độ làm bài
    tập, và rank điểm"; mọi phần khác của hồ sơ dựa trên màn hình này.
  - Independent test: HV Trần Minh Anh thuộc lớp HSK1-K12 (Đang học, 10 bộ bài tập đang hiển thị có Hạn nộp,
    đã nộp 8, Điểm xếp hạng 74,2, hạng 3/25) và HSK2-K03 (Sắp bắt đầu ngày 05/11/2026) → S10 hiển thị Họ tên,
    Email, Số điện thoại chỉ xem; HSK1-K12 với "80% · Bộ bài tập 8/10 · 74,2 điểm · Hạng 3/25"; HSK2-K03 với
    "Bắt đầu ngày 05/11/2026".
- US-2 (P1): Là HV, tôi muốn đổi mật khẩu được gửi qua email sang mật khẩu của riêng tôi ngay trên hồ sơ,
  để tài khoản an toàn mà không bị bắt buộc đổi ở lần đăng nhập đầu.
  - Why this priority: V4-6 bỏ bắt buộc đổi mật khẩu lần đầu (A04); S10 là nơi duy nhất HV tự đổi mật khẩu.
  - Independent test: HV đăng nhập bằng mật khẩu nhận qua email → S10 hiển thị gợi ý đổi mật khẩu; HV đổi
    thành công → thấy "Đã đổi mật khẩu thành công.", gợi ý biến mất, phiên trên thiết bị khác bị kết thúc.
- US-3 (P1): Là HV, tôi muốn tải lên, cắt và xem trước ảnh đại diện, hoặc gỡ ảnh để dùng ảnh mặc định, để
  bạn cùng lớp và GV nhận ra tôi.
  - Why this priority: stakeholder nêu rõ "upload avt"; ảnh đại diện xuất hiện ở S09, danh sách thành viên,
    T04, T11, T15.
  - Independent test: HV chọn ảnh JPG 4 MB → khung cắt vuông với xem trước hình tròn → kéo, phóng to 2 lần
    → "Lưu" → S10 hiển thị ảnh mới và "Đã cập nhật ảnh đại diện."; bạn cùng lớp tải lại S09 thấy ảnh mới;
    HV gỡ ảnh → ảnh chữ viết tắt "TA" xuất hiện.
- US-4 (P2): Là HV, tôi muốn đặt ảnh bìa cho hồ sơ, để hồ sơ mang dấu ấn riêng.
  - Why this priority: stakeholder yêu cầu "upload ảnh bìa", nhưng hồ sơ vẫn dùng được khi chỉ có ảnh bìa
    mặc định.
  - Independent test: HV chọn ảnh PNG 2400 × 1200 px → khung cắt tỷ lệ 3:1 → "Lưu" → S10 và S12 (khi bạn
    cùng lớp mở) hiển thị ảnh bìa mới; chọn ảnh 800 × 250 px → "Ảnh bìa cần tối thiểu 900 × 300 px."
- US-5 (P1): Là HV, tôi muốn chạm vào một bạn trên Bảng xếp hạng hoặc trong danh sách thành viên lớp để xem
  hồ sơ của bạn đó ở các lớp chúng tôi học chung, để học hỏi và có động lực thi đua.
  - Why this priority: stakeholder yêu cầu "các học viên có thể xem profile qua lại của nhau".
  - Independent test: Minh Anh và Lê Thu Hà cùng học HSK1-K12; Thu Hà còn học HSK1-K13 → Minh Anh chạm Thu
    Hà trên S09 → S12 hiển thị ảnh bìa, ảnh đại diện, "Lê Thu Hà" và chỉ lớp HSK1-K12 với tiến độ, điểm, hạng
    của Thu Hà; không có HSK1-K13, Email hay Số điện thoại.
- US-6 (P1): Là HV, tôi muốn chỉ bạn cùng lớp mới xem được hồ sơ của tôi và không ai thấy email, số điện
  thoại hay các lớp khác của tôi, để bảo vệ quyền riêng tư.
  - Why this priority: hồ sơ là dữ liệu cá nhân (có thể của trẻ vị thành niên); sai phân quyền là rủi ro
    bảo mật nghiêm trọng.
  - Independent test: HV lớp HSK2-K01 (không học chung với Thu Hà) mở đường dẫn S12 của Thu Hà → A05 "Không
    tìm thấy nội dung bạn yêu cầu.", giống hệt khi mở đường dẫn của một HV không tồn tại.
- US-7 (P1): Là GV, tôi muốn thấy ảnh đại diện của HV trong các danh sách và gỡ ảnh đại diện hoặc ảnh bìa
  không phù hợp, kèm thông báo cho HV, để giữ môi trường lớp học lành mạnh.
  - Why this priority: cho HV tự tải ảnh mà không có cách gỡ thì không thể vận hành an toàn.
  - Independent test: GV mở T15 của Minh Anh → chọn ảnh bìa → "Gỡ ảnh" → xác nhận → T15 hiển thị ảnh bìa
    mặc định và "Đã gỡ ảnh."; Minh Anh mở S10 thấy "Giáo viên đã gỡ ảnh bìa của bạn vì không phù hợp. Bạn
    có thể chọn ảnh khác." kèm "Đã hiểu".
- US-8 (P1): Là HV và GV, tôi muốn hồ sơ phản ánh đúng việc gỡ khỏi lớp, khóa/xóa tài khoản, lớp kết thúc và
  nội dung bị ẩn, để quyền xem hồ sơ và số liệu luôn đúng.
  - Why this priority: không xử lý các thay đổi này thì hồ sơ lộ dữ liệu sau khi HV đã rời lớp.
  - Independent test: GV gỡ Thu Hà khỏi HSK1-K12 (lớp chung duy nhất) → Minh Anh tải lại S12 của Thu Hà → A05;
    S10 của Thu Hà không còn HSK1-K12.
- US-9 (P2): Là HV, tôi muốn trang "Hồ sơ của tôi" là một trang cá nhân toàn chiều rộng như trên mạng xã hội (ảnh bìa
  rộng, ảnh đại diện, tên và các lớp tôi đang học ở phần đầu trang), để hồ sơ mang dấu ấn riêng.
  - Why this priority: yêu cầu của stakeholder ngày 2026-11-01 (V26-19); mọi chức năng P1 của hồ sơ (thông tin, lớp,
    mật khẩu, ảnh) vẫn dùng được với bố cục một cột hiện có.
  - Independent test: HV Trần Minh Anh (lớp Đang học HSK1-K12 và HSK2-K01) mở S10 ở 1280 px → ảnh bìa trải hết chiều
    rộng vùng nội dung, ảnh đại diện tròn trên mép dưới ảnh bìa, "Trần Minh Anh" và dòng "HSK1-K12 · HSK2-K01"; bên
    dưới cột trái có "Thông tin cá nhân", "Lớp đang học", "Bảo mật", cột phải có "Nhân vật của tôi"; ở 390 px mọi
    phần xếp một cột, "Nhân vật của tôi" ngay dưới phần đầu trang.
- US-10 (P2): Là HV, tôi muốn thấy nhân vật chibi 3D của tôi chuyển động trên trang cá nhân và mở "Nhân vật của tôi" để
  chọn Nam hoặc Nữ, màu da, tóc và mặc các trang bị tôi đã mua bằng xu của trò chơi (017), để bạn cùng lớp thấy "tôi"
  đứng quanh bục trao giải trên bảng xếp hạng. (Sửa 2026-11-02, V26-25.)
  - Why this priority: yêu cầu của stakeholder ngày 2026-11-01 (V26-19) và 2026-11-02 (V26-25); bảng xếp hạng và hồ sơ
    (P1) vẫn dùng được khi mọi HV có nhân vật mặc định.
  - Independent test: Minh Anh chưa có nhân vật, đã mua "Vương miện" và "Đôi cánh" ở Cửa hàng (017) → khu "Nhân vật của
    tôi" của S10 hiển thị nhân vật mặc định đang chuyển động, không có lựa chọn nào, cùng nút "Nhân vật của tôi"; chọn nút
    → hộp "Nhân vật của tôi"; chọn "Nữ" → bộ khởi đầu của Nữ; màu da "Bánh mật", "Tóc búi", màu tóc "Nâu" (không có bảng
    màu nào khác — V26-33); chạm ô "Vương miện" và ô "Đôi cánh" → hình xem trước đổi ngay, hai ô có dấu "Đang mặc"; thử
    chọn "Nam" → Vương miện tự được bỏ, "Đã bỏ trang bị chỉ dành cho Nữ: Vương miện.", ô Vương miện biến mất, Đôi cánh vẫn
    mặc; chọn lại "Nữ" → ô Vương miện hiện lại, chưa mặc; chạm lại ô Vương miện; "Lưu" → "Đã lưu nhân vật."; "Đóng" →
    khu của S10 hiển thị nhân vật mới; Thu Hà (cùng lớp HSK1-K12) mở S09 → nhân vật của Minh Anh đúng như đã lưu; Minh
    Anh "Đặt lại mặc định" + xác nhận → Thu Hà chọn "Làm mới" trên S09 → nhân vật mặc định; "Vương miện" vẫn còn trong
    "Trang bị của tôi".

## 5. Functional Requirements

### REQ-1: Thông tin cá nhân trên Hồ sơ của tôi (S10)

<!-- Story: US-1 · Priority: P1 · Screens: S10 -->

- AC-1.1: WHEN HV chọn mục "Tài khoản" (ở thanh tab dưới, hoặc ở thanh bên khi màn hình rộng từ 1024 px) THE SYSTEM SHALL mở S10 "Hồ sơ của tôi" gồm phần đầu trang (ảnh bìa, ảnh đại diện, Họ tên và dòng lớp theo AC-15.3), khu "Nhân vật của tôi" (REQ-16), khối "Thông tin cá nhân", khối "Lớp đang học" và khối "Bảo mật" chứa nút "Đổi mật khẩu" và nút "Đăng xuất" (có hộp thoại xác nhận theo 001 AC-5.1), bố trí theo AC-15.1 và AC-15.2.
- AC-1.2: THE SYSTEM SHALL hiển thị trong khối "Thông tin cá nhân" của S10 Họ tên, Email đăng nhập và Số điện thoại của chính HV ở dạng chỉ xem (hiển thị "Chưa có" khi không có Số điện thoại), kèm dòng "Liên hệ giáo viên nếu cần thay đổi thông tin."
- AC-1.3: THE SYSTEM SHALL không cung cấp cho HV bất kỳ cách nào để tự sửa Họ tên, Email hoặc Số điện thoại của mình.
- AC-1.4: THE SYSTEM SHALL không hiển thị trên S10 Ghi chú mà GV ghi về HV, trạng thái kích hoạt hay trạng thái tài khoản của HV.
- AC-1.5: WHEN GV sửa Họ tên, Email hoặc Số điện thoại của HV theo 001 THE SYSTEM SHALL hiển thị giá trị mới trên S10 (và Họ tên mới trên S12) ở lần mở hoặc tải lại kế tiếp.
- AC-1.6: IF không tải được dữ liệu của S10 THEN THE SYSTEM SHALL hiển thị "Không tải được hồ sơ. Vui lòng thử lại." kèm nút "Thử lại" và không hiển thị giá trị trống hoặc số 0 thay thế.

### REQ-2: Lớp đang học và chỉ số trên S10

<!-- Story: US-1 · Priority: P1 · Screens: S10 -->

- AC-2.1: WHEN HV mở S10 THE SYSTEM SHALL liệt kê trong khối "Lớp đang học" mọi lớp mà HV đang là thành viên, theo cùng thứ tự với S01 (Đang học có ngày bắt đầu mới nhất trước, rồi Sắp bắt đầu, rồi Đã kết thúc), mỗi lớp gồm tên lớp, nhãn trạng thái và tên Giáo trình kèm cấp HSK.
- AC-2.2: THE SYSTEM SHALL hiển thị cho mỗi lớp Đang học hoặc Đã kết thúc trong khối "Lớp đang học" Tiến độ tổng (%) và "Bộ bài tập x/y" của chính HV theo định nghĩa của 009 (y là số bộ bài tập đang hiển thị với HV có Hạn nộp trong lớp, x là số bộ trong đó HV đã nộp), cùng Điểm xếp hạng dạng "{n} điểm" trên thang 0–100 với một chữ số thập phân (ví dụ "74,2 điểm") và hạng dạng "Hạng r/N" hoặc "Chưa có hạng" theo 008.
- AC-2.3: WHILE một lớp của HV ở trạng thái Sắp bắt đầu THE SYSTEM SHALL hiển thị cho lớp đó trên S10 dòng "Bắt đầu ngày {dd/mm/yyyy}" thay cho tiến độ, Điểm xếp hạng và hạng.
- AC-2.4: IF một lớp Đang học hoặc Đã kết thúc không có bộ bài tập nào đang hiển thị với HV có Hạn nộp trong lớp (bộ được tính tiến độ theo 009) THEN THE SYSTEM SHALL hiển thị tiến độ của lớp đó là "—" kèm chú thích "Chưa có bài tập" và vẫn hiển thị Điểm xếp hạng và hạng.
- AC-2.5: THE SYSTEM SHALL bảo đảm Tiến độ tổng, "Bộ bài tập x/y", Điểm xếp hạng và hạng của cùng một cặp HV–Lớp hiển thị trên S10, S12, S01, S02 và S09 là cùng một giá trị tại cùng một thời điểm.

### REQ-3: Điều hướng, trạng thái trống và lỗi của khối Lớp đang học

<!-- Story: US-1 · Priority: P1 · Screens: S10, S02, S09 -->

- AC-3.1: WHEN HV chạm tên một lớp trong khối "Lớp đang học" của S10 THE SYSTEM SHALL mở S02 của lớp đó.
- AC-3.2: WHEN HV chạm "Xem xếp hạng" ở một lớp Đang học hoặc Đã kết thúc trên S10 THE SYSTEM SHALL mở S09 với lớp đó được chọn sẵn.
- AC-3.3: IF HV không thuộc lớp nào THEN THE SYSTEM SHALL hiển thị trong khối "Lớp đang học" thông điệp "Bạn chưa thuộc lớp nào. Khi giáo viên thêm bạn vào lớp, lớp sẽ hiển thị tại đây."
- AC-3.4: IF không tải được Điểm xếp hạng và hạng THEN THE SYSTEM SHALL vẫn hiển thị danh sách lớp và tiến độ, và hiển thị "Chưa tải được xếp hạng" kèm nút "Thử lại" tại vị trí điểm và hạng.

### REQ-4: Đổi mật khẩu trên S10

<!-- Story: US-2 · Priority: P1 · Screens: S10 · Rules owner: 001 -->

- AC-4.1: WHEN HV chọn "Đổi mật khẩu" trên S10 (dòng kèm chú thích "Các phiên khác sẽ bị đăng xuất") THE SYSTEM SHALL hiển thị biểu mẫu "Đổi mật khẩu" gồm "Mật khẩu hiện tại", "Mật khẩu mới" kèm danh sách quy tắc mật khẩu được đánh dấu đạt/chưa đạt khi gõ (theo 001 AC-2.3) và "Xác nhận mật khẩu mới", mỗi ô có nút hiện/ẩn mật khẩu, cùng nút "Lưu mật khẩu" và "Hủy".
- AC-4.2: WHEN HV gửi biểu mẫu đổi mật khẩu THE SYSTEM SHALL kiểm tra và xử lý theo đúng quy tắc mật khẩu tự đặt và quy tắc đổi mật khẩu của 001 (độ dài và thành phần của mật khẩu mới, xác nhận khớp, mật khẩu hiện tại đúng, mật khẩu mới khác mật khẩu hiện tại, giới hạn số lần nhập sai mật khẩu hiện tại), hiển thị đúng thông báo của 001 dưới trường tương ứng.
- AC-4.3: WHEN đổi mật khẩu thành công THE SYSTEM SHALL giữ phiên hiện tại, kết thúc mọi phiên khác của HV theo 001, đóng biểu mẫu, xóa mọi giá trị đã nhập, giữ HV ở S10 và hiển thị "Đã đổi mật khẩu thành công."
- AC-4.4: WHEN HV chọn "Hủy" hoặc rời S10 khi biểu mẫu đổi mật khẩu đang mở THE SYSTEM SHALL bỏ mọi giá trị đã nhập và giữ nguyên mật khẩu.
- AC-4.5: WHILE HV vẫn đang dùng mật khẩu do hệ thống tạo và gửi qua email (khi kích hoạt hoặc khi GV đặt lại mật khẩu theo 001) THE SYSTEM SHALL hiển thị ở đầu S10 gợi ý "Bạn đang dùng mật khẩu được gửi qua email. Hãy đổi sang mật khẩu của riêng bạn." kèm nút "Đổi mật khẩu", và không chặn HV dùng bất kỳ chức năng nào.

### REQ-5: Tải lên và cắt ảnh đại diện, ảnh bìa

<!-- Story: US-3, US-4 · Priority: P1 (ảnh đại diện), P2 (ảnh bìa) · Screens: S10 -->

- AC-5.1: WHEN HV chọn "Đổi ảnh đại diện" hoặc "Đổi ảnh bìa" (nút máy ảnh trên ảnh) trên S10 THE SYSTEM SHALL mở bảng chọn cùng tên với dòng "Chọn ảnh từ thiết bị (JPG, PNG, WebP · tối đa 10 MB) hoặc chụp ảnh mới.", cho HV chọn một tệp ảnh từ thiết bị hoặc chọn "Chụp ảnh" để chụp bằng máy ảnh của điện thoại (bảng chọn có thêm "Gỡ ảnh đại diện" / "Gỡ ảnh bìa" khi HV đang có ảnh riêng — AC-7.1), và kiểm tra tệp theo REQ-6, hiển thị lỗi ngay trong bảng chọn, trước khi mở khung cắt ảnh.
- AC-5.2: WHEN tệp ảnh hợp lệ THE SYSTEM SHALL mở khung cắt ảnh có tỷ lệ cố định 1:1 với xem trước hình tròn cho ảnh đại diện, hoặc 3:1 với xem trước như phần đầu của S10 và S12 cho ảnh bìa, cho HV kéo để chọn vùng, phóng to từ 1 đến 3 lần, chọn "Đặt lại", "Lưu" hoặc "Hủy", với ảnh hiển thị đúng chiều theo hướng chụp ghi trong tệp.
- AC-5.3: WHEN HV chọn "Lưu" trong khung cắt ảnh THE SYSTEM SHALL lưu đúng vùng đã chọn làm ảnh mới, thay thế ảnh cũ cùng loại, hiển thị ảnh mới trên S10 cùng thông báo "Đã cập nhật ảnh đại diện." hoặc "Đã cập nhật ảnh bìa.", và hiển thị ảnh mới cho mọi người có quyền xem ở lần mở hoặc tải lại kế tiếp, không chờ GV duyệt.
- AC-5.4: WHEN HV chọn "Hủy" trong khung cắt ảnh hoặc rời S10 trước khi lưu THE SYSTEM SHALL không lưu gì và giữ nguyên ảnh hiện tại.
- AC-5.5: WHILE ảnh đang được tải lên và xử lý THE SYSTEM SHALL hiển thị tiến trình theo phần trăm cùng nút "Hủy tải lên", và tiếp tục hiển thị ảnh cũ cho tới khi ảnh mới được lưu xong.
- AC-5.6: IF việc tải lên hoặc xử lý ảnh bị gián đoạn hay thất bại THEN THE SYSTEM SHALL giữ nguyên ảnh cũ, hiển thị "Không tải được ảnh lên. Vui lòng thử lại." và giữ khung cắt cùng vùng đã chọn để HV thử lại mà không phải chọn lại tệp.

### REQ-6: Quy tắc tệp ảnh hồ sơ

<!-- Story: US-3, US-4 · Priority: P1 · Screens: S10 -->

- AC-6.1: IF tệp được chọn không phải ảnh JPG, PNG hoặc WebP, xác định theo nội dung tệp chứ không chỉ theo phần mở rộng của tên tệp THEN THE SYSTEM SHALL từ chối tệp và hiển thị "Chỉ hỗ trợ ảnh JPG, PNG hoặc WebP."
- AC-6.2: IF tệp ảnh lớn hơn 10 MB THEN THE SYSTEM SHALL từ chối tệp trước khi tải lên và hiển thị "Ảnh vượt quá 10 MB. Vui lòng chọn ảnh nhỏ hơn."
- AC-6.3: IF ảnh nhỏ hơn 200 × 200 px khi đổi ảnh đại diện, nhỏ hơn 900 × 300 px khi đổi ảnh bìa, hoặc có chiều nào lớn hơn 8.000 px THEN THE SYSTEM SHALL từ chối tệp và hiển thị tương ứng "Ảnh đại diện cần tối thiểu 200 × 200 px.", "Ảnh bìa cần tối thiểu 900 × 300 px." hoặc "Ảnh quá lớn (tối đa 8.000 px mỗi chiều)."
- AC-6.4: IF tệp bị hỏng hoặc không đọc được dưới dạng ảnh THEN THE SYSTEM SHALL từ chối tệp và hiển thị "Không đọc được ảnh này. Vui lòng chọn ảnh khác."
- AC-6.5: WHEN tệp ảnh hợp lệ là ảnh động THE SYSTEM SHALL chỉ dùng khung hình đầu tiên làm ảnh tĩnh để cắt và lưu.
- AC-6.6: IF HV đã lưu 20 ảnh mới (tính chung ảnh đại diện và ảnh bìa) trong 24 giờ gần nhất THEN THE SYSTEM SHALL từ chối lần lưu tiếp theo và hiển thị "Bạn đã đổi ảnh quá nhiều lần. Vui lòng thử lại sau." cho tới khi số lần lưu trong 24 giờ gần nhất dưới 20.

### REQ-7: HV gỡ ảnh và ảnh mặc định

<!-- Story: US-3, US-4 · Priority: P1 · Screens: S10, S12, S09, S02, T04, T11, T15 -->

- AC-7.1: WHEN HV chọn "Gỡ ảnh đại diện" hoặc "Gỡ ảnh bìa" trên S10 và xác nhận "Gỡ ảnh đại diện? Ảnh mặc định sẽ được hiển thị thay thế." hoặc "Gỡ ảnh bìa? Ảnh mặc định sẽ được hiển thị thay thế." THE SYSTEM SHALL gỡ ảnh đó, hiển thị ảnh mặc định tương ứng trên S10 cùng thông báo "Đã gỡ ảnh đại diện." hoặc "Đã gỡ ảnh bìa.", và hiển thị ảnh mặc định cho mọi người có quyền xem ở lần mở hoặc tải lại kế tiếp.
- AC-7.2: WHILE HV chưa có ảnh đại diện THE SYSTEM SHALL hiển thị ảnh đại diện mặc định gồm chữ viết tắt theo Họ tên hiện tại (chữ cái đầu của từ đầu tiên và của từ cuối cùng, viết hoa, giữ dấu tiếng Việt, chỉ một chữ khi Họ tên có một từ) trên một nền màu cố định cho HV đó, giống nhau ở mọi màn hình.
- AC-7.3: WHILE HV chưa có ảnh bìa THE SYSTEM SHALL hiển thị một ảnh bìa mặc định chung cho mọi HV.
- AC-7.4: WHILE HV đang dùng ảnh mặc định của một loại ảnh THE SYSTEM SHALL không hiển thị thao tác "Gỡ" cho loại ảnh đó trên S10.

### REQ-8: Nội dung Hồ sơ học viên (S12)

<!-- Story: US-5 · Priority: P1 · Screens: S12 -->

- AC-8.1: WHEN HV mở S12 của một bạn có lớp học chung THE SYSTEM SHALL hiển thị màn hình "Hồ sơ học viên" gồm ảnh bìa, ảnh đại diện và Họ tên của bạn đó, khối "Lớp học chung (n)" với n là số lớp học chung, và nút "Quay lại".
- AC-8.2: THE SYSTEM SHALL liệt kê trong khối "Lớp học chung" của S12 chỉ các lớp học chung giữa người xem và người được xem, theo thứ tự như S01, mỗi lớp gồm tên lớp, nhãn trạng thái, tên Giáo trình kèm cấp HSK, Tiến độ tổng (%) và "Bộ bài tập x/y" của người được xem theo 009 (cùng định nghĩa x/y như AC-2.2), Điểm xếp hạng "{n} điểm" (0–100, một chữ số thập phân) và "Hạng r/N" hoặc "Chưa có hạng" của người được xem theo 008, cho mọi người xem có lớp học chung (HV không có cách ẩn các giá trị này).
- AC-8.3: THE SYSTEM SHALL không hiển thị trên S12 và không gửi tới thiết bị của người xem Email, Số điện thoại, Ghi chú của GV, trạng thái tài khoản của người được xem, tên hay số lượng các lớp không chung, TB bài tập, TB bài thi, chi tiết điểm theo Bài, theo bộ bài tập hay theo bài thi, lịch sử điểm, hoặc bất kỳ thông tin nào về nội dung đang ẩn, đã lưu trữ hay bài thi đã gỡ khỏi lớp — tên các lớp Đang học của một HV chỉ hiện cho HV không có lớp học chung trong hộp "Hồ sơ" của thành phố trực tuyến S26, theo 020 AC-16.3 và AC-16.4 (sửa 2026-12-09, V26-106: thêm dẫn chiếu, S12 không đổi).
- AC-8.4: IF một lớp học chung không có bộ bài tập nào đang hiển thị có Hạn nộp trong lớp (bộ được tính tiến độ theo 009) THEN THE SYSTEM SHALL hiển thị tiến độ của người được xem ở lớp đó là "—" kèm chú thích "Chưa có bài tập".
- AC-8.5: WHEN HV chọn "Quay lại" trên S12 THE SYSTEM SHALL đưa HV về màn hình đã mở S12 (S09 hoặc danh sách "Thành viên" của S02) với lớp đang chọn được giữ nguyên.
- AC-8.6: IF không tải được dữ liệu của S12 THEN THE SYSTEM SHALL hiển thị "Không tải được hồ sơ. Vui lòng thử lại." kèm nút "Thử lại" và không hiển thị dữ liệu thiếu như thể là dữ liệu đầy đủ.

### REQ-9: Lối vào S12 từ Bảng xếp hạng và danh sách thành viên lớp

<!-- Story: US-5 · Priority: P1 · Screens: S09 (008), S02 (003), S12, S10 -->

- AC-9.1: WHEN HV chạm ảnh đại diện hoặc Họ tên của một HV khác trên S09 THE SYSTEM SHALL mở S12 của HV đó.
- AC-9.2: WHEN HV chạm một HV khác trong danh sách "Thành viên" của S02 THE SYSTEM SHALL mở S12 của HV đó.
- AC-9.3: WHEN HV chạm dòng của chính mình trên S09 hoặc trong danh sách "Thành viên" của S02 THE SYSTEM SHALL mở S10 thay cho S12.
- AC-9.4: THE SYSTEM SHALL hiển thị cho HV về mỗi bạn cùng lớp trong danh sách "Thành viên" của S02 chỉ ảnh đại diện (hoặc ảnh đại diện mặc định) và Họ tên.
- AC-9.5: THE SYSTEM SHALL không đưa vào danh sách "Thành viên" của S02 những HV chưa được kích hoạt tài khoản theo 001 (trạng thái "Chưa kích hoạt" hoặc "Gửi email thất bại").

### REQ-10: Quyền xem hồ sơ bạn cùng lớp

<!-- Story: US-6 · Priority: P1 · Screens: S12, S10, A05, A01, T01 -->

- AC-10.1: THE SYSTEM SHALL coi hai HV là có "lớp học chung" khi tài khoản của cả hai đã được kích hoạt theo 001 và cả hai hiện đang là thành viên của cùng một lớp ở trạng thái Đang học hoặc Đã kết thúc.
- AC-10.2: THE SYSTEM SHALL chỉ cho một HV xem S12 của HV khác khi hai HV có ít nhất một lớp học chung tại thời điểm mở hoặc tải lại S12.
- AC-10.3: IF HV mở S12 (kể cả qua đường dẫn trực tiếp) của một người không có lớp học chung với mình, thuộc workspace khác, đã bị xóa, chưa được kích hoạt hoặc không tồn tại THEN THE SYSTEM SHALL hiển thị A05 "Không tìm thấy nội dung bạn yêu cầu." giống hệt nhau cho mọi trường hợp đó và không hiển thị dữ liệu nào của người đó.
- AC-10.4: IF HV mở S12 của chính mình THEN THE SYSTEM SHALL chuyển HV đến S10.
- AC-10.5: IF người dùng đăng nhập bằng tài khoản GV mở S10 hoặc S12 THEN THE SYSTEM SHALL không hiển thị màn hình đó và chuyển GV về T01.
- AC-10.6: IF người chưa đăng nhập mở S10 hoặc S12 THEN THE SYSTEM SHALL chuyển đến A01 và, sau khi HV đăng nhập thành công, mở lại đúng màn hình đã yêu cầu nếu HV còn quyền xem theo AC-10.2, nếu không thì hiển thị A05.

### REQ-11: Thay đổi thành viên, tài khoản, trạng thái lớp và nội dung ẩn

<!-- Story: US-8 · Priority: P1 · Screens: S10, S12, S02 -->

- AC-11.1: WHEN một trong hai HV bị gỡ khỏi một lớp học chung theo 003 THE SYSTEM SHALL bỏ lớp đó khỏi khối "Lớp học chung" trên S12 ở cả hai phía ở lần mở hoặc tải lại kế tiếp, và hiển thị A05 nếu không còn lớp học chung nào.
- AC-11.2: WHEN HV bị gỡ khỏi một lớp hoặc lớp bị xóa theo 003 THE SYSTEM SHALL bỏ lớp đó khỏi khối "Lớp đang học" trên S10 của HV ở lần mở hoặc tải lại kế tiếp.
- AC-11.3: WHILE tài khoản của một HV bị khóa theo 001 THE SYSTEM SHALL vẫn cho bạn cùng lớp xem S12 của HV đó như bình thường, không hiển thị nhãn hay dấu hiệu nào cho biết tài khoản bị khóa.
- AC-11.4: WHEN tài khoản HV bị xóa theo 001 THE SYSTEM SHALL hiển thị A05 cho mọi lần mở S12 của HV đó, bỏ HV khỏi danh sách "Thành viên" của mọi lớp và xóa vĩnh viễn ảnh đại diện, ảnh bìa của HV trong vòng 24 giờ.
- AC-11.5: WHILE một lớp ở trạng thái Đã kết thúc THE SYSTEM SHALL tiếp tục coi lớp đó là lớp học chung giữa các thành viên của lớp và hiển thị lớp đó trên S10 và S12 với nhãn "Đã kết thúc" cùng tiến độ, Điểm xếp hạng và hạng hiện hành.
- AC-11.6: WHILE section Bài tập của một Bài bị ẩn trong một lớp, một bộ bài tập đang Lưu trữ hoặc một bài thi đã bị gỡ khỏi lớp THE SYSTEM SHALL hiển thị trên S10 và S12 tiến độ của lớp theo 009 (không tính các bộ bài tập đó) và Điểm xếp hạng theo 008 (bài đã nộp vẫn được tính, mục chưa nộp không được tính), không kèm bất kỳ tên, số lượng hay chi tiết nào của nội dung bị ẩn, lưu trữ hoặc đã gỡ.

### REQ-12: Hiển thị ảnh hồ sơ cho HV và GV

<!-- Story: US-3, US-7 · Priority: P1 · Screens: S09, S02, S10, S12, T11, T04, T15 -->

- AC-12.1: THE SYSTEM SHALL hiển thị ảnh đại diện (hoặc ảnh đại diện mặc định) cạnh Họ tên HV trên S09, danh sách "Thành viên" của S02, S10 và S12.
- AC-12.2: THE SYSTEM SHALL hiển thị cho GV ảnh đại diện (hoặc ảnh đại diện mặc định) cạnh Họ tên HV trên T11, T04 tab Học viên, T04 tab Xếp hạng và ở phần đầu T15, cùng ảnh bìa (hoặc ảnh bìa mặc định) ở phần đầu T15.
- AC-12.3: WHEN GV chọn ảnh đại diện của một HV trên T11 hoặc T15, hoặc ảnh bìa trên T15 THE SYSTEM SHALL mở khung xem ảnh phóng to có tiêu đề "Ảnh đại diện · {Họ tên}" hoặc "Ảnh bìa · {Họ tên}", dòng "Học viên cập nhật lúc {dd/mm/yyyy HH:mm}" theo giờ Việt Nam (hoặc "Học viên đang dùng {ảnh đại diện | ảnh bìa} mặc định." khi HV chưa có ảnh riêng), nút "Gỡ ảnh" (chỉ khi HV đang có ảnh riêng) và nút "Đóng".

### REQ-13: GV gỡ ảnh không phù hợp

<!-- Story: US-7 · Priority: P1 · Screens: T11, T15, S10 -->

- AC-13.1: WHEN GV chọn "Gỡ ảnh" trong khung xem ảnh và xác nhận "Gỡ ảnh đại diện của {Họ tên}? Ảnh sẽ bị xóa vĩnh viễn và học viên sẽ nhận được thông báo." hoặc "Gỡ ảnh bìa của {Họ tên}? Ảnh sẽ bị xóa vĩnh viễn và học viên sẽ nhận được thông báo." THE SYSTEM SHALL gỡ ảnh đó, hiển thị ảnh mặc định tương ứng ở mọi màn hình ở lần mở hoặc tải lại kế tiếp và hiển thị cho GV "Đã gỡ ảnh."
- AC-13.2: WHEN GV đã gỡ ảnh của một HV THE SYSTEM SHALL hiển thị ở đầu S10 của HV đó thông báo "Giáo viên đã gỡ {ảnh đại diện | ảnh bìa | ảnh đại diện và ảnh bìa} của bạn vì không phù hợp. Bạn có thể chọn ảnh khác." kèm nút "Đã hiểu", và một chấm báo trên tab "Tài khoản", cho tới khi HV chọn "Đã hiểu".
- AC-13.3: IF ảnh mà GV định gỡ đã được HV thay hoặc gỡ trong lúc hộp xác nhận đang mở THEN THE SYSTEM SHALL không gỡ ảnh hiện tại, hiển thị "Ảnh đã được học viên thay đổi. Vui lòng xem lại ảnh mới." và hiển thị ảnh hiện tại trong khung xem ảnh.
- AC-13.4: IF GV yêu cầu xem phóng to hoặc gỡ ảnh của một HV không thuộc workspace của mình THEN THE SYSTEM SHALL không thực hiện và hiển thị A05 "Không tìm thấy nội dung bạn yêu cầu."

### REQ-14: Riêng tư và bảo vệ ảnh hồ sơ

<!-- Story: US-6 · Priority: P1 · Screens: mọi màn hình HV, S12 -->

- AC-14.1: THE SYSTEM SHALL không hiển thị và không gửi tới thiết bị của một HV Email hay Số điện thoại của bất kỳ HV nào khác, trên mọi màn hình dành cho HV.
- AC-14.2: THE SYSTEM SHALL chỉ cung cấp ảnh đại diện và ảnh bìa của một HV cho chính HV đó, cho HV có lớp học chung với HV đó, cho HV khác của cùng workspace trong lúc cả hai cùng đang ở trong thành phố trực tuyến S26 (hộp "Hồ sơ" — 020 REQ-16; quyền này hết khi một trong hai rời thành phố) và cho GV chủ workspace của HV đó (sửa 2026-12-09, V26-106: thêm HV cùng ở trong thành phố).
- AC-14.3: IF một người không thuộc nhóm được phép ở AC-14.2 mở trực tiếp địa chỉ của một ảnh hồ sơ, kể cả địa chỉ đã sao chép từ trước THEN THE SYSTEM SHALL không cung cấp ảnh đó.
- AC-14.4: WHEN một ảnh hồ sơ bị thay thế hoặc bị gỡ THE SYSTEM SHALL ngừng cung cấp ảnh cũ cho mọi người trong vòng 60 giây và xóa vĩnh viễn ảnh cũ trong vòng 24 giờ.
- AC-14.5: THE SYSTEM SHALL chỉ lưu phần ảnh đã cắt và không giữ lại tệp gốc mà HV tải lên.
- AC-14.6: THE SYSTEM SHALL loại bỏ khỏi mọi ảnh hồ sơ được lưu thông tin vị trí và thông tin thiết bị chụp có trong tệp gốc.

### REQ-15: Trang cá nhân dạng tường (S10)

<!-- Story: US-9 · Priority: P2 · Screens: S10 · Thêm 2026-11-01 (V26-19) -->

- AC-15.1: WHILE màn hình rộng từ 1024 px THE SYSTEM SHALL hiển thị S10 trên 100% chiều rộng vùng nội dung cạnh thanh bên của HV, gồm phần đầu trang trải hết chiều rộng (ảnh bìa, ảnh đại diện tròn đặt trên mép dưới của ảnh bìa, Họ tên và dòng lớp cạnh ảnh đại diện) và bên dưới là hai cột: cột trái gồm khối "Thông tin cá nhân", "Lớp đang học", "Bảo mật" theo thứ tự đó, cột phải là khu "Nhân vật của tôi".
- AC-15.2: WHILE màn hình hẹp hơn 1024 px THE SYSTEM SHALL hiển thị S10 thành một cột theo thứ tự phần đầu trang, khu "Nhân vật của tôi", khối "Thông tin cá nhân", khối "Lớp đang học", khối "Bảo mật".
- AC-15.3: THE SYSTEM SHALL hiển thị dưới Họ tên ở phần đầu trang S10 một dòng lớp gồm tên các lớp Đang học của HV theo thứ tự của khối "Lớp đang học", ngăn cách bằng " · ", tối đa 3 tên rồi "+{k} lớp" khi HV có hơn 3 lớp Đang học, hoặc "Chưa có lớp đang học" khi HV không có lớp Đang học nào.
- AC-15.4: THE SYSTEM SHALL hiển thị nút máy ảnh "Đổi ảnh bìa" trên ảnh bìa và nút máy ảnh "Đổi ảnh đại diện" trên ảnh đại diện ở phần đầu trang S10, mỗi nút mở bảng chọn tương ứng của AC-5.1, ở mọi chiều rộng màn hình.

### REQ-16: Nhân vật chibi trên S10 và hộp "Nhân vật của tôi"

<!-- Story: US-10 · Priority: P2 · Screens: S10, S24 (017), S26 (019) · Thêm 2026-11-01 (V26-19) · Sửa 2026-11-02 (V26-25): khu trên S10 chỉ hiển thị, tùy chỉnh trong hộp "Nhân vật của tôi", trang bị phải mua ở 017 · Sửa 2026-12-09 (V26-105): AC-16.18 "Đến Cửa hàng" mở S26 và đi tới cửa Cửa hàng (019 REQ-17) -->

- AC-16.1: THE SYSTEM SHALL hiển thị trong khu "Nhân vật của tôi" của S10 hình 3D của nhân vật đã lưu của HV (hoặc nhân vật mặc định khi HV chưa lưu nhân vật nào) đang lặp một chuyển động chờ tại chỗ, dòng "Bạn cùng lớp sẽ thấy nhân vật này trên bảng xếp hạng." và nút "Nhân vật của tôi", và không hiển thị trong khu này nhóm lựa chọn, bảng màu, nút xoay hay nút lưu nào.
- AC-16.2: WHILE nhân vật đang chọn trong hộp "Nhân vật của tôi" là nhân vật mặc định (§7) THE SYSTEM SHALL hiển thị nhân vật mặc định ở hình xem trước, không đánh dấu "Nam" hay "Nữ" ở nhóm "Nhân vật gốc", hiển thị dòng "Chọn Nam hoặc Nữ để bắt đầu tùy chỉnh." và không cho chọn màu da, tóc, màu hay ô trang bị nào.
- AC-16.3: WHEN HV chọn "Nam" hoặc "Nữ" trong khi nhân vật đang chọn là nhân vật mặc định THE SYSTEM SHALL áp dụng bộ khởi đầu của nhân vật gốc đó (§7: màu da, kiểu tóc, màu tóc và trang phục cơ bản, không có trang bị phải mua), hiển thị ngay trên hình xem trước và cho chọn mọi lựa chọn khác.
- AC-16.4: WHEN HV chọn một lựa chọn hoặc một màu trong phần "Cơ bản", hoặc chọn một ô trong phần "Trang bị của tôi" của hộp "Nhân vật của tôi", kể cả đổi giữa "Nam" và "Nữ" khi đã có nhân vật gốc THE SYSTEM SHALL cập nhật ngay hình xem trước theo lựa chọn đó, đánh dấu lựa chọn đang chọn, giữ nguyên mọi lựa chọn khác (trừ món bị bỏ theo AC-16.26 khi đổi giữa "Nam" và "Nữ") và chưa lưu gì.
> AC-16.5 (bảng "Màu da", "Màu tóc" và bảng 8 màu cho áo, quần / váy hoặc bộ trang phục) được thay 2026-11-03 (V26-33) bởi
> AC-16.22 (chỉ "Màu da" và "Màu tóc") và AC-16.23 (món vẽ bằng màu nguyên bản). Mã AC-16.5 không dùng lại — xem §9.

- AC-16.6: WHEN HV kéo ngang trên hình xem trước của hộp "Nhân vật của tôi" hoặc chọn nút "Xoay trái" / "Xoay phải" THE SYSTEM SHALL xoay nhân vật quanh trục đứng theo hướng tương ứng để HV xem được mọi phía của nhân vật.
- AC-16.7: WHILE nhân vật đang chọn trong hộp "Nhân vật của tôi" khác nhân vật đã lưu của HV như được hiển thị theo AC-19.2 – AC-19.4 (hoặc khác nhân vật mặc định khi HV chưa lưu nhân vật nào) ở nhân vật gốc, màu da, kiểu tóc, màu tóc hay món của bất kỳ nhóm nào THE SYSTEM SHALL bật nút "Lưu" và "Hủy thay đổi" và hiển thị dòng "Có thay đổi chưa lưu", còn khi không có khác biệt thì tắt hai nút này và không hiển thị dòng đó.
- AC-16.8: WHEN HV chọn "Hủy thay đổi" trong hộp "Nhân vật của tôi" THE SYSTEM SHALL đưa mọi lựa chọn và hình xem trước về nhân vật đã lưu của HV, hoặc về nhân vật mặc định khi HV chưa lưu nhân vật nào, mà không lưu gì.

> AC-16.9 (hình xem trước lặp lại động tác đang chọn) và AC-16.10 (giảm chuyển động: hình xem trước đứng tĩnh, nhóm "Động tác" vẫn đánh dấu lựa chọn) được thêm 2026-11-02 (V26-21) và bị bỏ cùng ngày (V26-23) cùng nhóm "Động tác". Mã AC-16.9, AC-16.10 không dùng lại — xem §9. AC-16.11 – AC-16.19 được thêm 2026-11-02 (V26-25); AC-16.20, AC-16.21 được thêm 2026-11-02 (V26-28, nhóm "Bộ trang phục").

- AC-16.11: WHEN HV chọn nút "Nhân vật của tôi" trên S10 THE SYSTEM SHALL mở hộp "Nhân vật của tôi" gồm ở trên cùng hình xem trước 3D của nhân vật đang chọn đang lặp chuyển động chờ, bên dưới phần "Cơ bản" (nhóm "Nhân vật gốc" Nam · Nữ, bảng "Màu da", nhóm "Tóc" với 6 kiểu tóc của §7 và bảng "Màu tóc" — AC-16.22) và phần "Trang bị của tôi" (AC-16.24), cùng các nút "Lưu", "Hủy thay đổi", "Đặt lại mặc định", "Đến Cửa hàng" và "Đóng".
> AC-16.12 (mỗi món sở hữu là một ô gồm hình và tên, theo nhóm, nhãn "Cao cấp" và "Đang mặc") được thay 2026-11-03
> (V26-33) bởi AC-16.24 (lưới ô vuông nhỏ, chỉ có hình), AC-16.25 (lọc theo nhân vật gốc) và AC-16.27 (tên đọc được, dấu
> "Cao cấp" / "Đang mặc"). Mã AC-16.12 không dùng lại — xem §9.

- AC-16.13: WHEN HV chọn một ô trang bị chưa mặc THE SYSTEM SHALL mặc món đó cho nhân vật đang chọn thay cho món hoặc trang phục cơ bản đang mặc ở cùng nhóm và chuyển nhãn "Đang mặc" của nhóm đó sang ô vừa chọn.
- AC-16.14: WHEN HV chọn ô của một món đang mặc THE SYSTEM SHALL bỏ món đó khỏi nhân vật đang chọn, trả nhóm đó về trang phục cơ bản của §7 (Nón và Phụ kiện về "Không"; bỏ một bộ trang phục thì cả "Áo" và "Quần / Váy" về trang phục cơ bản) và bỏ nhãn "Đang mặc" khỏi ô đó.
- AC-16.15: IF HV chưa sở hữu trang bị nào THEN THE SYSTEM SHALL hiển thị trong phần "Trang bị của tôi" dòng "Bạn chưa có trang bị nào. Chơi trò chơi để nhận xu và mua trang bị ở Cửa hàng." kèm nút "Đến Cửa hàng".
- AC-16.16: WHILE thiết bị yêu cầu giảm chuyển động THE SYSTEM SHALL hiển thị nhân vật ở khu "Nhân vật của tôi" của S10 và trong hộp "Nhân vật của tôi" đứng yên, không có hoạt ảnh tự chạy.
- AC-16.17: THE SYSTEM SHALL hiển thị hộp "Nhân vật của tôi" toàn màn hình ở chiều rộng dưới 1024 px và là hộp thoại ở giữa màn hình từ 1024 px, với hình xem trước luôn nhìn thấy ở phần trên của hộp khi HV cuộn phần "Cơ bản" và "Trang bị của tôi".
- AC-16.18: WHEN HV chọn "Đến Cửa hàng" trong hộp "Nhân vật của tôi" (ở hàng nút của hộp — AC-16.11 — hay trong dòng của AC-16.15, AC-16.28) THE SYSTEM SHALL, sau khi xử lý thay đổi chưa lưu theo AC-17.6, đóng hộp, mở bản đồ S26 "Giải trí" (module 019) và cho nhân vật của HV đi tới cửa công trình "Cửa hàng" theo 019 REQ-17, không mở S24 "Cửa hàng" (sửa 2026-12-09, V26-105; trước: mở S24 "Cửa hàng" của module 017).
- AC-16.19: WHEN HV đến S10 từ nút "Mặc ngay" hoặc "Mặc trong Nhân vật của tôi" của module 017 THE SYSTEM SHALL mở S10 với hộp "Nhân vật của tôi" đang mở và hiển thị nhân vật đã lưu của HV làm nhân vật đang chọn.
- AC-16.20: WHEN HV chọn ô của một món thuộc nhóm "Bộ trang phục" chưa mặc THE SYSTEM SHALL mặc bộ đó thay cho cả áo và quần / váy đang mặc (món đã mua hoặc trang phục cơ bản) và bỏ nhãn "Đang mặc" khỏi mọi ô của nhóm "Áo" và "Quần / Váy".
- AC-16.21: WHEN HV chọn ô của một món thuộc nhóm "Áo" hoặc "Quần / Váy" trong khi nhân vật đang chọn mặc một bộ trang phục THE SYSTEM SHALL bỏ bộ trang phục, mặc món vừa chọn cho nhóm của nó và trả nhóm còn lại ("Quần / Váy" hoặc "Áo") về trang phục cơ bản của §7.

> AC-16.22 – AC-16.29 được thêm 2026-11-03 (V26-33).

- AC-16.22: THE SYSTEM SHALL hiển thị trong phần "Cơ bản" của hộp "Nhân vật của tôi" đúng hai bảng màu — "Màu da" gồm đúng 6 màu da của §7 và "Màu tóc" gồm đúng 8 màu của §7, mỗi màu có tên đọc được kèm tên bảng (ví dụ "Màu da: Bánh mật", "Màu tóc: Nâu") — và không hiển thị bảng màu hay lựa chọn màu nào cho nón, áo, quần / váy, bộ trang phục, phụ kiện hay giày dép.
- AC-16.23: THE SYSTEM SHALL vẽ mọi món của nhân vật — trang phục cơ bản và mọi món phải mua — bằng màu nguyên bản cố định của món, giống hình món được bày bán ở Cửa hàng (017), ở mọi nơi nhân vật được hiển thị (khu và hộp "Nhân vật của tôi" của S10, S09 của 008, S08 của 006, S22 – S24 của 017).
- AC-16.24: THE SYSTEM SHALL hiển thị phần "Trang bị của tôi" là một lưới ô vuông nhỏ cùng kích thước xếp liền nhau theo hàng (cạnh mỗi ô 64–80 px, ít nhất 4 ô mỗi hàng ở chiều rộng 360 px), mỗi ô là đúng một trang bị HV sở hữu theo module 017 được phép hiển thị theo AC-16.25 và chỉ gồm hình món, xếp theo nhóm "Nón", "Áo", "Quần / Váy", "Bộ trang phục", "Phụ kiện", "Giày dép" rồi theo thứ tự danh mục (§7), và không hiển thị món HV không sở hữu.
- AC-16.25: WHILE nhân vật gốc đang chọn trong hộp "Nhân vật của tôi" là "Nam" hoặc "Nữ" THE SYSTEM SHALL chỉ hiển thị trong "Trang bị của tôi" các món sở hữu có giới tính trùng nhân vật gốc đó hoặc giới tính "Chung" (017 §7) và không hiển thị món của giới tính kia (món "Nữ" khi nhân vật là Nam, món "Nam" khi nhân vật là Nữ).
- AC-16.26: WHEN HV đổi nhân vật gốc giữa "Nam" và "Nữ" trong khi nhân vật đang chọn mặc món của giới tính cũ THE SYSTEM SHALL bỏ các món đó khỏi nhân vật đang chọn, trả mỗi nhóm của chúng về trang phục cơ bản của §7 (bỏ một bộ trang phục thì cả "Áo" và "Quần / Váy" về trang phục cơ bản), giữ các món đó trong trang bị sở hữu, hiển thị dòng "Đã bỏ trang bị chỉ dành cho {Nam | Nữ}: {tên các món}." và, khi HV đổi về giới tính cũ, hiển thị lại ô của các món đó mà không tự mặc lại.
- AC-16.27: THE SYSTEM SHALL cho mỗi ô trong "Trang bị của tôi" một tên đọc được bằng trình đọc màn hình gồm tên món kèm "Cao cấp" và "Đang mặc" khi có (ví dụ "Vương miện, Cao cấp, Đang mặc"), hiển thị tên món thành nhãn nổi cạnh ô khi ô nhận tiêu điểm bàn phím hoặc khi con trỏ chuột ở trên ô, và thể hiện nhìn thấy được hạng "Cao cấp" bằng huy hiệu ngôi sao trên ô và nhãn "Đang mặc" (AC-16.13, AC-16.14) bằng viền nổi bật kèm dấu chọn trên ô.
- AC-16.28: IF HV sở hữu ít nhất một trang bị nhưng không có món nào được phép hiển thị cho nhân vật gốc đang chọn theo AC-16.25 THEN THE SYSTEM SHALL hiển thị trong "Trang bị của tôi" dòng "Bạn chưa có trang bị nào cho nhân vật {Nam | Nữ}. Mua thêm ở Cửa hàng." kèm nút "Đến Cửa hàng".
- AC-16.29: WHILE nhân vật đang chọn trong hộp "Nhân vật của tôi" là nhân vật mặc định THE SYSTEM SHALL hiển thị trong "Trang bị của tôi" ô của mọi món HV sở hữu (mọi giới tính) ở trạng thái không chọn được theo AC-16.2.

### REQ-17: Lưu, đặt lại và lỗi của nhân vật chibi

<!-- Story: US-10 · Priority: P2 · Screens: S10, S09 (008), S22–S24 (017) · Thêm 2026-11-01 (V26-19) · Sửa 2026-11-02 (V26-25) -->

- AC-17.1: WHEN HV chọn "Lưu" trong hộp "Nhân vật của tôi" THE SYSTEM SHALL lưu toàn bộ nhân vật đang chọn (nhân vật gốc, màu da, kiểu tóc, màu tóc và món hoặc trang phục cơ bản của mọi nhóm) làm nhân vật của HV, hiển thị "Đã lưu nhân vật.", giữ hộp mở, cập nhật ngay nhân vật ở khu "Nhân vật của tôi" của S10, và hiển thị nhân vật đó trên S10 ở mọi thiết bị của HV, trên S09 (module 008) và trong trò chơi (module 017) ở lần mở hoặc tải lại kế tiếp.
- AC-17.2: WHEN HV chọn "Đặt lại mặc định" và xác nhận "Đặt lại nhân vật về mặc định? Bạn cùng lớp sẽ thấy nhân vật mặc định trên bảng xếp hạng. Trang bị đã mua vẫn còn trong Trang bị của tôi." THE SYSTEM SHALL xóa nhân vật đã lưu của HV, bỏ mọi thay đổi chưa lưu, giữ nguyên mọi trang bị HV sở hữu (017), hiển thị nhân vật mặc định trên S10 và trong hộp cùng thông báo "Đã đặt lại nhân vật mặc định." và dùng nhân vật mặc định trên S09 ở lần mở hoặc tải lại kế tiếp.
- AC-17.3: WHILE HV không có nhân vật đã lưu THE SYSTEM SHALL tắt nút "Đặt lại mặc định".
- AC-17.4: IF một yêu cầu lưu nhân vật thiếu nhân vật gốc, màu da, màu tóc hay lựa chọn của bất kỳ nhóm nào, chứa một nhân vật gốc, màu da, kiểu tóc, màu tóc hay món không có trong danh mục nhân vật (§7) cho nhóm đó, chứa một món phải mua mà HV không sở hữu theo module 017, chứa một món có giới tính khác nhân vật gốc (món "Nữ" cho nhân vật Nam, món "Nam" cho nhân vật Nữ), hoặc mặc một bộ trang phục cùng với một áo hay quần / váy khác trang phục cơ bản THEN THE SYSTEM SHALL từ chối toàn bộ yêu cầu, giữ nguyên nhân vật đã lưu và hiển thị "Không lưu được nhân vật: lựa chọn không hợp lệ. Vui lòng tải lại trang."
- AC-17.5: IF việc lưu hoặc đặt lại nhân vật thất bại vì mất kết nối hay lỗi hệ thống THEN THE SYSTEM SHALL giữ nguyên nhân vật đã lưu, giữ các lựa chọn chưa lưu trên hình xem trước và hiển thị "Không lưu được nhân vật. Vui lòng thử lại."
- AC-17.6: IF HV đóng hộp "Nhân vật của tôi" (nút "Đóng", phím Esc, chạm ra ngoài hộp hoặc thao tác quay lại) hoặc chuyển sang màn hình khác trong ứng dụng khi có thay đổi nhân vật chưa lưu THEN THE SYSTEM SHALL hỏi "Bạn có thay đổi nhân vật chưa lưu. Rời đi mà không lưu?" với nút "Ở lại" (mặc định, giữ hộp mở và giữ thay đổi) và "Rời đi" (bỏ thay đổi, đóng hộp và chuyển màn hình nếu HV đang chuyển màn hình).
- AC-17.7: WHEN HV lưu nhân vật từ hai thiết bị hoặc hai thẻ trình duyệt gần như cùng lúc THE SYSTEM SHALL giữ nhân vật của lần lưu được ghi nhận sau cùng làm nhân vật của HV và hiển thị đúng nhân vật đó trên mọi màn hình ở lần mở hoặc tải lại kế tiếp.
- AC-17.8: IF không tải được nhân vật đã lưu của HV THEN THE SYSTEM SHALL hiển thị trong khu "Nhân vật của tôi" của S10 "Không tải được nhân vật. Vui lòng thử lại." kèm nút "Thử lại", không hiển thị nhân vật mặc định như thể là nhân vật của HV, tắt nút "Nhân vật của tôi", và vẫn cho dùng mọi phần khác của S10.
- AC-17.9: IF thiết bị không hiển thị được hình 3D THEN THE SYSTEM SHALL hiển thị ở khu "Nhân vật của tôi" của S10 và ở vị trí hình xem trước của hộp dòng "Thiết bị của bạn không hiển thị được hình 3D. Bạn vẫn có thể chọn và lưu nhân vật." kèm tên nhân vật gốc, màu da, kiểu tóc, màu tóc và món đang mặc của từng nhóm, và vẫn cho mở hộp, chọn, mặc, bỏ trang bị, lưu, hủy thay đổi và đặt lại như AC-16.2 – AC-17.3.
- AC-17.10: IF không tải được danh sách trang bị HV sở hữu THEN THE SYSTEM SHALL hiển thị trong phần "Trang bị của tôi" "Không tải được trang bị của bạn. Vui lòng thử lại." kèm nút "Thử lại", vẫn cho chọn trong phần "Cơ bản", và tắt nút "Lưu" cho tới khi tải được.

### REQ-18: Ai thấy nhân vật chibi

<!-- Story: US-6, US-10 · Priority: P2 · Screens: S10, S09 (008), S12, T04, T11, T15 · Thêm 2026-11-01 (V26-19) -->

- AC-18.1: THE SYSTEM SHALL chỉ cung cấp nhân vật của một HV (nhân vật đã lưu, hoặc việc HV dùng nhân vật mặc định) cho chính HV đó trên S10, trên S08 khi chính HV đó đang làm bài thi (nhân vật cổ vũ cạnh đồng hồ của module 006, V26-27) và trong trò chơi, Cửa hàng của module 017 (S22 – S24), và cho HV có lớp học chung (AC-10.1) trên S09 của một lớp học chung theo module 008, và cho HV khác của cùng workspace trên bản đồ thành phố trực tuyến S26 theo module 020 (nhân vật như đang mặc, trong lúc cả hai cùng ở trong thành phố — sửa 2026-12-09, V26-106: ghi nhận 020 / V26-46; hộp "Hồ sơ" của 020 REQ-16 không vẽ thêm nhân vật), và không hiển thị nhân vật của HV trên S12, danh sách "Thành viên" của S02 hay bất kỳ màn hình nào của GV.
- AC-18.2: THE SYSTEM SHALL không cung cấp cho GV bất kỳ thao tác nào để xem, sửa hay đặt lại nhân vật của HV.
- AC-18.3: WHEN tài khoản HV bị xóa theo 001 THE SYSTEM SHALL thôi hiển thị nhân vật của HV ở mọi nơi ngay lập tức và xóa vĩnh viễn nhân vật đã lưu của HV trong vòng 24 giờ.
- AC-18.4: WHILE tài khoản HV bị khóa theo 001 THE SYSTEM SHALL giữ nguyên nhân vật đã lưu của HV và tiếp tục dùng nó ở nơi HV vẫn được hiển thị (S09 theo 008 AC-5.4).
- AC-18.5: THE SYSTEM SHALL không cho bất kỳ ai khác ngoài chính HV thấy danh sách trang bị HV sở hữu hay số xu của HV trên S10, S12 hay màn hình GV nào; với bạn cùng lớp, trang bị chỉ thể hiện qua nhân vật HV đang mặc trên S09.

### REQ-19: Chuyển đổi nhân vật đã lưu trước V26-25 và V26-33

<!-- Story: US-10 · Priority: P2 · Screens: S10, S09 (008) · Thêm 2026-11-02 (V26-25) · AC-19.3, AC-19.4 thêm 2026-11-03 (V26-33) -->

- AC-19.1: WHEN quy tắc trang bị phải mua (V26-25) bắt đầu áp dụng THE SYSTEM SHALL ghi mọi món phải mua (§7) có trong nhân vật đã lưu của mỗi HV vào trang bị sở hữu của HV đó theo module 017 với nguồn "Quà chuyển đổi", không trừ xu, để nhân vật đã lưu hiển thị không đổi trên S10 và S09.
- AC-19.2: THE SYSTEM SHALL coi mọi nhân vật đã lưu trước V26-25 (chưa có màu da) là có màu da mặc định "Sáng" (§7) trên S10, S09 và trong trò chơi cho tới lần lưu kế tiếp, không tạo "Có thay đổi chưa lưu" và không buộc HV lưu lại.
- AC-19.3: THE SYSTEM SHALL bỏ qua màu áo, màu quần / váy và màu bộ trang phục có trong nhân vật đã lưu trước V26-33 hoặc trong một yêu cầu lưu nhân vật — không vẽ, không hiển thị, không lưu như một lựa chọn và không từ chối yêu cầu vì chúng — và không tạo "Có thay đổi chưa lưu" hay buộc HV lưu lại vì chúng.
- AC-19.4: THE SYSTEM SHALL hiển thị nhân vật đã lưu trước V26-33 có nhân vật gốc Nam đang mặc món "Nữ" (hoặc nhân vật gốc Nữ đang mặc món "Nam") ở mọi nơi như thể các món đó đã được bỏ ra theo AC-16.26 (nhóm của chúng về trang phục cơ bản), giữ các món đó trong trang bị sở hữu, không tạo "Có thay đổi chưa lưu" và không buộc HV lưu lại.

## 6. Non-Functional Requirements

- NFR-1: Performance: S10 và S12 hiển thị đầy đủ (ảnh, thông tin, mọi lớp kèm tiến độ, điểm, hạng) p95 ≤ 2 giây trên mạng di động 4G (≥ 10 Mbps) ở màn hình 360 px với HV thuộc 10 lớp; danh sách "Thành viên" 100 HV hiển thị đủ ảnh đại diện p95 ≤ 2 giây trong cùng điều kiện.
- NFR-2: Performance: từ lúc HV chọn "Lưu" trong khung cắt ảnh đến khi ảnh mới hiển thị trên S10 p95 ≤ 5 giây với tệp 5 MB và ≤ 12 giây với tệp 10 MB trên kết nối ≥ 10 Mbps; phần xử lý sau khi tải lên xong p95 ≤ 3 giây.
- NFR-3: Efficiency: mỗi ảnh đại diện hiển thị trong danh sách có dung lượng tải về ≤ 30 KB và mỗi ảnh bìa hiển thị trên S10/S12/T15 ≤ 300 KB, không nhòe ở màn hình mật độ điểm ảnh 3x.
- NFR-4: Privacy: 0 trường Email, Số điện thoại, Ghi chú, trạng thái tài khoản của HV khác và 0 dữ liệu (tên, số lượng, chỉ số) của lớp không chung được gửi đến thiết bị của HV, kiểm chứng bằng kiểm thử tự động bao phủ 100% dữ liệu của S12, danh sách "Thành viên" và S09; 100% ảnh hồ sơ được lưu chứa 0 thông tin vị trí và thông tin thiết bị chụp.
- NFR-5: Security: 100% lần mở trực tiếp S12 hoặc địa chỉ ảnh hồ sơ bởi người không có quyền trong bộ kiểm thử phân quyền (HV không có lớp chung, HV đã bị gỡ khỏi lớp, HV và GV workspace khác, người chưa đăng nhập) bị từ chối; ảnh cũ bị xóa vĩnh viễn trong ≤ 24 giờ sau khi bị thay, bị gỡ hoặc khi tài khoản bị xóa; tối đa 20 lần lưu ảnh mỗi HV mỗi 24 giờ.
- NFR-6: Usability: S10 và S12 dùng được ở chiều rộng 360–430 px không có cuộn ngang, vùng chạm ≥ 44×44 px; khung cắt ảnh thao tác được bằng cảm ứng (kéo, chụm để phóng to) và bằng bàn phím (phím mũi tên để di chuyển, phím + và − để phóng to/thu nhỏ); họ tên dài tới 100 ký tự hiển thị đầy đủ trên S12 và được rút gọn bằng "…" trong danh sách mà không vỡ bố cục.
- NFR-7: Accessibility: S10, S12 và khung cắt ảnh đạt WCAG 2.1 AA về tương phản (≥ 4,5:1 cho chữ thường, kể cả chữ viết tắt trên ảnh đại diện mặc định); 100% ảnh đại diện và ảnh bìa có văn bản thay thế dạng "Ảnh đại diện của {Họ tên}" / "Ảnh bìa của {Họ tên}"; 100% trường nhập có nhãn đọc được bằng trình đọc màn hình.
- NFR-8: Observability: 100% lần lưu ảnh, gỡ ảnh (do HV hoặc do GV), đổi mật khẩu (thành công hoặc thất bại) và lần mở S12 bị từ chối được ghi nhật ký có cấu trúc gồm thời điểm, mã người thực hiện, mã HV liên quan, loại thao tác và kết quả, không chứa họ tên, email, số điện thoại, mật khẩu hay nội dung ảnh, truy vết được trong ≥ 90 ngày.
- NFR-9: Performance: trên thiết bị tham chiếu (điện thoại Android tầm trung có 4 GB RAM, Chrome bản hiện hành, mạng 4G ≥ 10 Mbps), hình 3D của khu "Nhân vật của tôi" hiển thị p95 ≤ 3 giây sau khi phần còn lại của S10 hiển thị đầy đủ, phần còn lại của S10 vẫn đạt NFR-1 mà không chờ phần 3D, hộp "Nhân vật của tôi" mở với hình xem trước và "Trang bị của tôi" (tới 34 ô) đầy đủ p95 ≤ 1 giây sau khi chọn nút, mỗi lựa chọn được phản ánh trên hình xem trước p95 ≤ 200 ms, và chuyển động chờ cũng như việc xoay nhân vật đạt trung vị ≥ 30 khung hình/giây.
- NFR-10: Accessibility: 100% lựa chọn, màu, ô trang bị và nút của khu và hộp "Nhân vật của tôi" có tên đọc được bằng trình đọc màn hình (ô trang bị theo AC-16.27: tên món, "Cao cấp", "Đang mặc"), dùng được bằng bàn phím (Tab, phím mũi tên, Enter, Space) và có vùng chạm ≥ 44×44 px; khi mở hộp, tiêu điểm vào hộp và ở lại trong hộp, khi đóng tiêu điểm trở về nút "Nhân vật của tôi"; hình nhân vật ở S10 và hình xem trước trong hộp có văn bản thay thế liệt kê nhân vật gốc, màu da, kiểu tóc và màu tóc, và món đang mặc của mọi nhóm, không có màu món (AC-16.23) (ví dụ "Nhân vật: Nữ, Màu da: Bánh mật, Tóc búi màu Nâu, Nón: Vương miện, Áo: Áo phông, Quần / Váy: Quần short, Phụ kiện: Đôi cánh, Giày dép: Giày thể thao"; khi mặc bộ trang phục: "…, Bộ trang phục: Áo dài Việt Nam, …"); giảm chuyển động theo AC-16.16; S10 và hộp không có cuộn ngang ở mọi chiều rộng 360–1920 px.
- NFR-11: Observability: 100% lần lưu, đặt lại, lần từ chối lưu nhân vật (kể cả vì món chưa sở hữu) và lần ghi "Quà chuyển đổi" (AC-19.1) được ghi nhật ký có cấu trúc gồm thời điểm, mã HV, loại thao tác, kết quả và nhóm bị từ chối hoặc món được tặng (nếu có), không chứa họ tên hay email, truy vết được trong ≥ 90 ngày.

## 7. Key Entities

- **Hồ sơ học viên** — cách nhìn của một tài khoản HV (001) dành cho hồ sơ: Họ tên, Email, Số điện thoại (do GV
  quản lý, HV chỉ xem), ảnh đại diện hiện tại, ảnh bìa hiện tại và (từ V26-19) nhân vật chibi. Thuộc đúng một
  workspace (A3). Không có trường riêng nào khác trong MVP (không có Giới tính — V26-13 đã bị thay).
- **Ảnh hồ sơ** — một ảnh đại diện hoặc ảnh bìa đang dùng của một HV: loại (Ảnh đại diện / Ảnh bìa), phần ảnh đã
  cắt (tỷ lệ 1:1 hoặc 3:1, không lưu tệp gốc), thời điểm cập nhật. Mỗi HV có tối đa 1 ảnh mỗi loại; khi không có
  thì dùng ảnh mặc định (ảnh đại diện mặc định = chữ viết tắt trên nền màu cố định; ảnh bìa mặc định chung).
- **Thông báo gỡ ảnh** — ghi nhận GV đã gỡ ảnh của một HV: loại ảnh bị gỡ (một hoặc cả hai), thời điểm, trạng thái
  đã xem ("Đã hiểu"). Chỉ HV đó thấy.
- **Lớp học chung** — quan hệ suy ra (không nhập tay) giữa hai HV đã được kích hoạt cùng đang là thành viên của một
  lớp Đang học hoặc Đã kết thúc (AC-10.1). Quyết định quyền xem S12 và các lớp hiển thị trên S12.
- **Nhân vật chibi (của một HV)** — (V26-19, sửa V26-25) tối đa một nhân vật đã lưu cho mỗi HV: nhân vật gốc (Nam / Nữ),
  màu da, kiểu tóc + màu tóc, nón, áo, quần / váy, bộ trang phục, phụ kiện, giày dép — mỗi giá trị là một lựa chọn của
  danh mục dưới đây, mỗi món phải mua đang mặc là món HV sở hữu theo 017 và hợp với nhân vật gốc (V26-33); kèm thời điểm
  lưu. Từ V26-33 nhân vật không có màu áo, màu quần / váy hay màu bộ trang phục (giá trị cũ, nếu có, bị bỏ qua — AC-19.3). Không có nhân vật đã lưu
  → HV dùng **nhân vật mặc định**. Không gắn với lớp (cùng một nhân vật ở mọi lớp và trong trò chơi 017). Thuộc đúng một
  HV và một workspace; chỉ HV đó sửa được, trong hộp "Nhân vật của tôi" (REQ-16, REQ-17); ai thấy: REQ-18.
- **Danh mục nhân vật** — (V26-19, tách miễn phí / phải mua ở V26-25, giới tính của món ở V26-33) danh sách cố định,
  giống nhau cho mọi workspace; không ai sửa được trong ứng dụng. Nhân vật gốc, màu da, kiểu tóc, màu tóc và trang phục
  cơ bản dùng được cho cả Nam và Nữ; từ V26-33 mỗi món phải mua có **giới tính** "Nam", "Nữ" hoặc "Chung" (017 §7, ghi
  trong ngoặc ở bảng dưới, không ghi = "Chung") và chỉ mặc được cho nhân vật gốc cùng giới tính hoặc khi là "Chung"
  (AC-16.25, AC-17.4). **Miễn phí** cho
  mọi HV: nhân vật gốc, màu da, kiểu tóc, màu tóc và **trang phục cơ bản** (món nhân vật mặc ở một nhóm khi không mặc
  món mua nào của nhóm đó). **Phải mua** ở Cửa hàng (017, giá ở 017 §7): mọi món khác. Giả định để stakeholder sửa khi
  duyệt (§12):

  | Nhóm | Miễn phí (theo thứ tự hiển thị) | Phải mua ở Cửa hàng 017 (theo thứ tự danh mục) | Bảng màu |
  |------|----------------------------------|-----------------------------------------------|----------|
  | Nhân vật gốc | Nam · Nữ | — | — |
  | Màu da (mới, V26-25) | Trắng hồng · Sáng · Vàng nhạt · Bánh mật · Nâu · Nâu đậm | — | là chính 6 màu da |
  | Tóc | Tóc ngắn dựng · Tóc ngắn rẽ ngôi · Tóc bob · Tóc dài · Tóc buộc hai bên · Tóc búi | — | Có |
  | Nón | Không (trang phục cơ bản) | Mũ lưỡi trai · Mũ len · Nơ cài tóc (Nữ) · Mũ phù thủy · Mũ phớt (Nam, V26-33) · **Cao cấp:** Vương miện (Nữ) · Nón lá | — |
  | Áo | Áo phông (trang phục cơ bản) | Áo sơ mi · Áo hoodie · Áo len · Áo khoác · Áo vest (Nam, V26-33) · Áo đấu bóng đá (Nam, V26-33) | — (V26-33; trước đó: Có) |
  | Quần / Váy | Quần short (trang phục cơ bản) | Quần dài · Quần yếm · Váy ngắn (Nữ) · Váy xòe (Nữ) | — (V26-33; trước đó: Có) |
  | Bộ trang phục (mới, V26-28; thay cả Áo và Quần / Váy) | Không (trang phục cơ bản) | **Cao cấp:** Đầm búp bê xòe (Nữ) · Áo dài Việt Nam (Nữ) · Áo dài khăn đóng (Nam, V26-33) | — (V26-33; trước đó: Có) |
  | Phụ kiện (một món) | Không (trang phục cơ bản) | Kính tròn · Ba lô · Áo choàng · Gậy phép thuật · Đôi cánh · Cà vạt (Nam, V26-33) · **Cao cấp (cầm tay):** Cờ Việt Nam · Thanh kiếm · Tấm bằng "HSK9" | — |
  | Giày dép | Giày thể thao (trang phục cơ bản) | Dép xăng-đan · Dép lê · Giày da · Bốt · Giày đá bóng (Nam, V26-33) | — |

  34 món phải mua (V26-33; trước đó 28): 26 món thường và 8 món **hạng "Cao cấp"** (đắt nhất Cửa hàng; giá mặc định và
  giá do GV đặt thuộc 017 §7, REQ-14); theo giới tính 6 món "Nữ", 6 món "Nam", 22 món "Chung". **Trang phục cơ bản** (V26-28: được xác nhận) là món nhân vật mặc ở một nhóm khi không mặc món mua nào
  của nhóm đó. **Quy tắc "Bộ trang phục":** mặc một bộ thì không mặc áo hay quần / váy riêng (AC-16.20, AC-16.21); "Không"
  ở nhóm này nghĩa là mặc áo và quần / váy như thường.

  Bảng màu tóc (8 màu theo thứ tự): Đen · Nâu · Vàng · Đỏ · Hồng · Xanh dương · Xanh lá · Trắng. **Từ V26-33 chỉ màu da
  và màu tóc chọn được**: mọi món — trang phục cơ bản và mọi món phải mua, kể cả áo, quần / váy, bộ trang phục — có **màu
  nguyên bản cố định** của món, giống hình món ở Cửa hàng (Cờ Việt Nam: nền đỏ sao vàng; Tấm bằng "HSK9": tấm bằng có chữ
  "HSK9") (AC-16.22, AC-16.23). [thay thế V26-33: "Bảng màu dùng chung cho Tóc, Áo, Quần / Váy, Bộ trang phục …; màu áo,
  quần / váy, bộ trang phục áp dụng cho cả trang phục cơ bản và món đã mua, đổi miễn phí (V26-28)".] **Áo dài khăn đóng**
  gồm khăn đóng trên đầu; khi nhân vật đội một món "Nón", món nón đó được vẽ thay cho khăn đóng. Đồ cầm tay (Gậy phép
  thuật, Cờ Việt Nam, Thanh kiếm, Tấm bằng "HSK9") được vẽ nghiêng ra ngoài thân để đầu nhân vật không che chúng. Màu da
  "Sáng" là màu da của nhân vật đang được vẽ trước V26-25.

  | Bộ | Nhân vật gốc | Màu da | Tóc | Nón | Áo | Quần / Váy | Phụ kiện | Giày dép |
  |----|--------------|--------|-----|-----|----|------------|----------|----------|
  | Nhân vật mặc định (chưa lưu) | thân trung tính, không phải Nam hay Nữ | Sáng | Tóc bob · Đen | Không | Áo phông | Quần short | Không | Giày thể thao |
  | Bộ khởi đầu Nam (AC-16.3) | Nam | Sáng | Tóc ngắn dựng · Đen | Không | Áo phông | Quần short | Không | Giày thể thao |
  | Bộ khởi đầu Nữ (AC-16.3; V26-25 bỏ Nơ cài tóc, Váy ngắn vì phải mua) | Nữ | Sáng | Tóc dài · Đen | Không | Áo phông | Quần short | Không | Giày thể thao |

  Cả ba bộ trên có "Bộ trang phục" là "Không". Từ V26-33 áo phông và quần short có màu nguyên bản (trước đó: mặc định Xanh
  lá / Đen, bộ Nam Xanh dương / Đen, bộ Nữ Hồng / Đỏ). Nhân vật mặc định không chọn được như một nhân vật gốc; HV trở về nó chỉ
  bằng "Đặt lại mặc định" (AC-17.2).
- **Trang bị sở hữu** — (V26-25) thuộc module 017: các món phải mua HV đã mua bằng xu hoặc nhận làm "Quà chuyển đổi"
  (AC-19.1); 011 chỉ đọc để hiển thị "Trang bị của tôi" và kiểm tra khi lưu (AC-16.24, AC-16.25, AC-17.4).
- Tham chiếu (không thuộc module này): tài khoản HV, trạng thái kích hoạt/khóa/xóa, quy tắc mật khẩu và đổi mật
  khẩu (001); lớp, thành viên lớp, trạng thái lớp, danh sách "Thành viên" trên S02 (003); Điểm xếp hạng, hạng (008);
  tiến độ "Bộ bài tập x/y" (009); trạng thái Lưu trữ của bộ bài tập (002/005).

## 8. Edge Cases & Error Handling

- HV mở S10 trên hai thiết bị và lưu ảnh đại diện gần như cùng lúc: lần lưu sau cùng là ảnh hiện tại, ảnh kia bị
  thay thế và ngừng cung cấp (AC-5.3, AC-14.4).
- GV gỡ ảnh đúng lúc HV vừa thay ảnh mới: GV nhận "Ảnh đã được học viên thay đổi. Vui lòng xem lại ảnh mới." và
  ảnh mới không bị gỡ (AC-13.3).
- HV đổi ảnh ngay sau khi bị GV gỡ: được phép như bình thường, trong giới hạn 20 lần/24 giờ; thông báo gỡ ảnh vẫn
  hiển thị cho tới khi HV chọn "Đã hiểu" (AC-6.6, AC-13.2).
- GV gỡ cả ảnh đại diện và ảnh bìa trước khi HV mở S10: HV thấy một thông báo duy nhất "… ảnh đại diện và ảnh
  bìa …" (AC-13.2).
- Ảnh chụp bằng điện thoại bị xoay (ảnh dọc ghi hướng xoay trong tệp): khung cắt và ảnh đã lưu hiển thị đúng chiều
  (AC-5.2).
- Ảnh PNG có nền trong suốt: phần trong suốt hiển thị trên nền trắng trong khung cắt và sau khi lưu (AC-5.2, AC-5.3).
- Ảnh iPhone định dạng HEIC: nếu thiết bị không tự chuyển sang JPG khi chọn tệp, HV nhận "Chỉ hỗ trợ ảnh JPG, PNG
  hoặc WebP." (AC-6.1).
- Tệp đổi phần mở rộng thành .jpg nhưng thực chất là PDF hoặc tệp chạy: bị từ chối theo nội dung (AC-6.1).
- Ảnh GIF động: không thuộc định dạng hỗ trợ (AC-6.1); ảnh WebP động chỉ giữ khung hình đầu (AC-6.5).
- Ảnh đúng 10 MB: được chấp nhận; 10 MB + 1 byte bị từ chối trước khi tải lên (AC-6.2).
- Ảnh đúng kích thước tối thiểu (200 × 200 px cho ảnh đại diện, 900 × 300 px cho ảnh bìa): được chấp nhận; phóng
  to tối đa 3 lần để ảnh không quá nhòe (AC-5.2, AC-6.3).
- Mất mạng giữa lúc tải ảnh: giữ ảnh cũ, giữ vùng cắt, "Không tải được ảnh lên. Vui lòng thử lại." (AC-5.6).
- HV đóng ứng dụng khi khung cắt đang mở: không lưu gì (AC-5.4).
- Ảnh đại diện mặc định với họ tên đặc biệt: một từ ("An") → "A"; chữ Hán ("李明") → "李"; "Đặng Thu Hà" → "ĐH"
  (AC-7.2).
- GV đổi Họ tên HV: chữ viết tắt của ảnh mặc định đổi theo ở lần tải kế tiếp (AC-1.5, AC-7.2).
- HV bị gỡ khỏi lớp trong lúc bạn cùng lớp đang mở S12 của HV đó: lần tải lại kế tiếp bỏ lớp đó hoặc hiển thị A05
  nếu hết lớp chung (AC-11.1).
- Hai HV chỉ chung một lớp Sắp bắt đầu: chưa có lớp học chung, S12 hiển thị A05; khi lớp bắt đầu thì xem được
  (AC-10.1).
- Lớp được mở lại sau khi kết thúc: tiếp tục là lớp học chung, nhãn trở về "Đang học" (AC-10.1, AC-11.5).
- Lớp bị xóa (chỉ khi chưa có bài nộp theo 003): lớp biến mất khỏi S10 và không còn là lớp học chung (AC-11.2,
  AC-10.1).
- HV bị khóa: không đăng nhập được (001) nhưng hồ sơ vẫn hiển thị với bạn cùng lớp, không có nhãn "Đã khóa"
  (AC-11.3).
- HV bị xóa: S12 → A05, biến mất khỏi danh sách "Thành viên", ảnh bị xóa trong 24 giờ (AC-11.4).
- HV được GV thêm vào lớp nhưng chưa được kích hoạt (001): không xuất hiện trong danh sách "Thành viên", S12 → A05
  (AC-9.5, AC-10.3).
- HV bị gỡ rồi được thêm lại vào lớp: lớp xuất hiện lại trên S10/S12 với tiến độ và điểm từ các bài nộp còn lưu
  (003, 008, 009; AC-2.2, AC-8.2).
- Mọi bộ bài tập của lớp nằm trong section Bài tập đang ẩn: tiến độ "—" + "Chưa có bài tập", Điểm xếp hạng vẫn giữ
  (AC-2.4, AC-8.4, AC-11.6).
- Hai HV có cùng Họ tên trong lớp: phân biệt bằng ảnh đại diện; HV không thấy email (AC-9.4, AC-14.1).
- HV mở S12 bằng đường dẫn của bạn ở lớp đã bị gỡ khỏi: A05, giống hệt với người không tồn tại (AC-10.3).
- HV sao chép địa chỉ ảnh của bạn rồi bị gỡ khỏi lớp: địa chỉ không còn trả về ảnh (AC-14.3).
- Bảng xếp hạng chỉ có 10 hạng đầu: bạn cùng lớp ngoài top 10 xem được qua danh sách "Thành viên" (AC-9.2).
- Không tải được xếp hạng nhưng tải được tiến độ: hiển thị phần còn lại kèm "Chưa tải được xếp hạng" (AC-3.4).
- HV có Điểm xếp hạng 0,0 (kể cả khi chưa có bộ bài tập hay bài thi nào được tính): "0,0 điểm · Chưa có hạng" trên
  S10 và S12 (AC-2.2, AC-8.2).
- "Rank điểm đã làm bài thi": từ 2026-10-22 hạng và Điểm xếp hạng trên hồ sơ là giá trị 008 tính theo 30% × TB bài
  tập + 70% × TB bài thi (bài thi của 006); hồ sơ không hiển thị TB bài tập, TB bài thi hay điểm từng bài thi
  (AC-2.2, AC-8.2, AC-8.3).
- Lớp chưa có bài thi nào được tính: Điểm xếp hạng tối đa 30,0 theo 008; hồ sơ chỉ hiển thị đúng giá trị đó (AC-2.5).
- Bộ bài tập chưa có Hạn nộp trong lớp: không làm được và không vào y của "Bộ bài tập x/y" (AC-2.2, AC-2.4).
- Hạn nộp hoặc giờ đóng vừa qua khiến Điểm xếp hạng giảm: hồ sơ hiển thị giá trị mới ở lần mở hoặc tải lại kế tiếp,
  không có lịch sử điểm (AC-2.5, AC-8.3).
- (V26-19) HV mới, chưa từng lưu nhân vật (gồm mọi HV có trước V26-19): S10 và S09 dùng nhân vật mặc định; nhóm "Nhân
  vật gốc" chưa đánh dấu gì, các nhóm khác chưa chọn được (AC-16.2).
- [một phần thay thế V26-33 — món của giới tính kia tự được bỏ] HV chọn "Nam" rồi đổi sang "Nữ" (hoặc ngược lại) sau khi
  đã tùy chỉnh: thân hình đổi; màu da, kiểu tóc (kể cả "Tóc ngắn dựng" với Nữ), màu tóc và món "Chung" giữ nguyên; món của
  giới tính cũ (ví dụ "Váy ngắn" khi đổi sang Nam) được bỏ ra, nhóm về trang phục cơ bản (AC-16.4, AC-16.26, §7). Bộ khởi
  đầu chỉ áp dụng khi rời nhân vật mặc định (AC-16.3).
- HV chọn rồi bỏ lựa chọn để quay về đúng nhân vật đã lưu: không còn khác biệt nên "Lưu" và "Hủy thay đổi" tắt
  (AC-16.7).
- HV "Đặt lại mặc định" khi đang có thay đổi chưa lưu: sau xác nhận, thay đổi bị bỏ và nhân vật mặc định hiển thị;
  chọn hủy trong hộp xác nhận thì giữ nguyên mọi thứ (AC-17.2).
- HV lưu trên điện thoại rồi mở S10 trên máy tính: thấy nhân vật đã lưu (AC-17.1). Hai thẻ cùng mở và cùng lưu: lần lưu
  sau cùng thắng; thẻ kia vẫn hiển thị lựa chọn cũ cho tới khi tải lại (AC-17.7).
- Một yêu cầu lưu bị sửa tay (lựa chọn không có trong danh mục như "Mũ cao bồi", màu tóc "Tím", thiếu nhóm "Giày dép",
  nhân vật gốc "Khác", nhân vật Nam mặc "Váy xòe"): từ chối toàn bộ, nhân vật đã lưu không đổi (AC-17.4). Màu áo, quần /
  váy, bộ trang phục trong yêu cầu (ví dụ từ thiết bị còn chạy phiên bản cũ của ứng dụng): bị bỏ qua, không làm yêu cầu bị
  từ chối (AC-19.3).
- Mất mạng khi bấm "Lưu": lựa chọn chưa lưu được giữ để thử lại (AC-17.5). Tải lại trang khi chưa lưu: thay đổi mất
  (trình duyệt có thể tự hỏi trước khi tải lại; ứng dụng chỉ hỏi khi chuyển màn hình — AC-17.6).
- Thiết bị không có 3D (trình duyệt cũ, tắt tăng tốc đồ họa): vẫn chọn, lưu, đặt lại được, kèm tên các lựa chọn đang
  chọn (AC-17.9). Thiết bị yêu cầu giảm chuyển động: nhân vật ở S10 và trong hộp đứng yên; trong hộp vẫn xoay được bằng
  kéo hoặc nút (AC-16.16, NFR-10, AC-16.6).
- HV chưa thuộc lớp nào: vẫn tùy chỉnh và lưu được; chưa ai khác thấy nhân vật cho tới khi HV có lớp học chung với bạn
  (AC-18.1). HV thuộc nhiều lớp: cùng một nhân vật trên S09 của mọi lớp (§7).
- HV bị khóa: nhân vật giữ nguyên và vẫn hiển thị trên S09 của bạn cùng lớp (AC-18.4). HV bị xóa: nhân vật biến mất
  ngay, bị xóa vĩnh viễn trong 24 giờ (AC-18.3).
- Phụ kiện cầm tay ("Gậy phép thuật") trên S09: cách vẽ khi tư thế cần cả hai tay (cầm cúp, vỗ tay) do 008 quyết định
  (008 §8); trên S10 nhân vật luôn cầm gậy.
- Họ tên dài 100 ký tự hoặc nhiều lớp Đang học: phần đầu trang rút gọn Họ tên bằng "…" và dòng lớp còn tối đa 3 tên +
  "+{k} lớp", không vỡ bố cục (AC-15.3, NFR-6).
- (V26-25, sửa V26-33) HV chưa mua trang bị nào: hộp "Nhân vật của tôi" chỉ cho đổi nhân vật gốc, màu da, tóc, màu tóc
  (AC-16.11, AC-16.22); "Trang bị của tôi" hiển thị lời mời đến Cửa hàng (AC-16.15).
- HV mua món ở Cửa hàng (017) khi hộp "Nhân vật của tôi" đang mở ở thẻ khác: món xuất hiện trong "Trang bị của tôi" ở lần
  mở hộp kế tiếp (AC-16.24).
- HV chạm ô của món đang mặc: món bị bỏ ra, nhóm trở về trang phục cơ bản; chạm lại để mặc lại (AC-16.13, AC-16.14). Chạm
  ô món khác cùng nhóm: món mới thay món cũ (AC-16.13).
- HV đóng hộp bằng Esc hoặc chạm ra ngoài khi có thay đổi chưa lưu: hỏi trước khi đóng (AC-17.6); không có thay đổi: hộp
  đóng ngay.
- "Đặt lại mặc định": nhân vật về mặc định, trang bị đã mua vẫn còn (AC-17.2); lần chọn "Nam" / "Nữ" kế tiếp áp dụng bộ
  khởi đầu không có món mua, HV mặc lại món mình muốn (AC-16.3).
- Yêu cầu lưu sửa tay có món chưa sở hữu (ví dụ "Đôi cánh" khi HV chưa mua) hoặc màu da ngoài 6 màu: từ chối toàn bộ
  (AC-17.4).
- Nhân vật đã lưu trước V26-25 có món nay phải mua (bộ khởi đầu Nữ có Nơ cài tóc + Váy ngắn, hay Vương miện…): được ghi
  là "Quà chuyển đổi" để nhân vật không đổi (AC-19.1); chưa có màu da → "Sáng" (AC-19.2).
- Không tải được danh sách trang bị: phần "Cơ bản" vẫn chọn được, "Lưu" tắt cho tới khi tải được (AC-17.10).
- (V26-28) HV mặc "Áo dài Việt Nam" khi đang mặc "Áo hoodie" và "Váy xòe": cả hai bị bỏ, bộ trang phục được mặc (AC-16.20).
  Sau đó chạm ô "Quần dài": áo dài bị bỏ, mặc Quần dài, nhóm "Áo" về Áo phông (AC-16.21). Chạm lại ô áo dài đang mặc: cả
  "Áo" và "Quần / Váy" về trang phục cơ bản (AC-16.14).
- Yêu cầu lưu sửa tay mặc cùng lúc "Đầm búp bê xòe" và "Áo khoác": từ chối toàn bộ (AC-17.4).
- [thay thế V26-33 — không còn màu trang phục nên không còn "màu bị che"] (V26-31) Màu bị che: nhân vật đã lưu mặc "Áo dài Việt Nam" (áo bên dưới màu Xanh dương); HV bỏ áo dài, đổi "Màu áo" sang
  Hồng rồi mặc lại áo dài → hình xem trước giống hệt nhân vật đã lưu, **không** có "Có thay đổi chưa lưu", "Lưu" và "Hủy
  thay đổi" tắt (AC-16.7); đóng hộp không hỏi. Tương tự, đổi "Màu bộ trang phục" rồi bỏ bộ ra khi nhân vật đã lưu không mặc
  bộ nào: không có thay đổi. Khi HV lưu vì một thay đổi nhìn thấy khác, toàn bộ nhân vật đang chọn được lưu (AC-17.1).
- Nhân vật mặc món Cao cấp: hiển thị trên S09 như mọi món (008); dấu "Cao cấp" chỉ có trên ô trong "Trang bị của tôi" và ở
  Cửa hàng, không hiển thị cho bạn cùng lớp (AC-16.27, AC-18.5).
- (V26-33) HV có nhân vật Nam chỉ sở hữu món "Nữ" (ví dụ đã mua Vương miện): "Trang bị của tôi" hiển thị "Bạn chưa có
  trang bị nào cho nhân vật Nam. Mua thêm ở Cửa hàng." (AC-16.28); chọn "Nữ" thì ô Vương miện hiện ra (AC-16.25).
- (V26-33) Đổi Nữ → Nam → Nữ khi đang mặc Vương miện và Váy xòe: hai món bị bỏ khi sang Nam, "Đã bỏ trang bị chỉ dành cho
  Nữ: Vương miện, Váy xòe.", và không tự mặc lại khi về Nữ (AC-16.26); nhân vật đang chọn khác nhân vật đã lưu nên "Có thay
  đổi chưa lưu" (AC-16.7); "Hủy thay đổi" đưa về nhân vật đã lưu, kể cả hai món đó (AC-16.8). Đổi Nữ → Nam khi đang mặc "Áo
  dài Việt Nam": cả "Áo" và "Quần / Váy" về Áo phông, Quần short.
- (V26-33) Nhân vật đã lưu trước V26-33: màu áo / quần / bộ trang phục đã chọn không còn hiển thị — món mang màu nguyên bản
  ở S10, S09, S08, S22 – S24 (AC-16.23, AC-19.3); nhân vật Nam đang mặc món "Nữ" (ví dụ Nơ cài tóc, Vương miện) được hiển
  thị không có món đó ở mọi nơi, món vẫn sở hữu, không có "Có thay đổi chưa lưu"; lần "Lưu" kế tiếp lưu nhân vật như đang
  hiển thị (AC-19.4, AC-17.1).
- (V26-33) HV dùng nhân vật mặc định và đã sở hữu món: "Trang bị của tôi" hiển thị mọi món (mọi giới tính) nhưng không chọn
  được cho tới khi HV chọn "Nam" hoặc "Nữ" (AC-16.29, AC-16.2); sau đó lưới chỉ còn món hợp giới tính (AC-16.25).
- (V26-33) Ô nhỏ: tên món không in trên ô; trên điện thoại HV nhận ra món qua hình, tên đọc được bằng trình đọc màn hình
  và hiện khi ô có tiêu điểm hoặc khi rê chuột (AC-16.27). Mặc "Áo dài khăn đóng" khi đang đội Mũ phớt: Mũ phớt được vẽ
  thay khăn đóng (§7).
- (V26-105) "Đến Cửa hàng" khi có thay đổi nhân vật chưa lưu: hỏi "Bạn có thay đổi nhân vật chưa lưu. Rời đi mà không
  lưu?" (AC-17.6) — "Ở lại" giữ hộp và thay đổi, không mở S26; "Rời đi" bỏ thay đổi rồi mở S26 và nhân vật đi tới cửa
  "Cửa hàng" (AC-16.18). Tới cửa không có gì tự mở; chạm công trình "Cửa hàng" thì S24 mở (019 AC-12.6, AC-7.4). "Quay lại"
  của S26 về S10 với hộp đang mở, hiển thị nhân vật đã lưu (019 REQ-17). Thiết bị không hiển thị được hình 3D của bản đồ:
  S26 hiển thị màn hình lỗi 3D của 019 (V26-96) — HV không tới được Cửa hàng trên thiết bị đó.

## 9. Out of Scope

- HV tự sửa Họ tên, Email, Số điện thoại (HV liên hệ GV; GV sửa theo 001).
- Các trường hồ sơ khác: giới thiệu bản thân, ngày sinh, mạng xã hội, biệt danh.
- Kết bạn, theo dõi, nhắn tin, bình luận, thả tim, "ai đã xem hồ sơ của tôi".
- Xem hồ sơ của HV không có lớp học chung, hồ sơ công khai, chia sẻ hồ sơ ra ngoài hệ thống.
- HV xem hồ sơ GV; ảnh đại diện của GV (T17).
- HV tự chọn ẩn tiến độ/điểm/hạng khỏi bạn cùng lớp (Q-2 đóng 2026-11-01: không có trong MVP).
- Kiểm duyệt ảnh tự động, nút "Báo cáo ảnh" cho HV, GV duyệt ảnh trước khi hiển thị (Q-1 đóng 2026-11-01: ảnh hiển thị
  ngay, GV gỡ khi cần), GV chặn HV đổi ảnh (nếu HV lạm dụng, GV khóa tài khoản theo 001).
- **Nhân vật chibi (V26-19, 2026-11-01):** GV xem, sửa, đặt lại hay gỡ nhân vật của HV; nhân vật của GV; nhân vật trên
  S12, danh sách "Thành viên" của S02 hay bất kỳ màn hình GV nào (T04, T11, T15); màu tự chọn ngoài bảng 8 màu, màu
  cho bất kỳ món nào (V26-33: chỉ màu da và màu tóc chọn được); nhiều phụ kiện cùng lúc; kiểu tóc, màu da hay màu tóc chỉ
  dành cho Nam hoặc chỉ cho Nữ [thay thế V26-33: "lựa chọn chỉ dành cho Nam hoặc chỉ cho Nữ" — món phải mua nay có giới
  tính "Nam" / "Nữ" / "Chung", 017 §7]; nhân vật gốc
  khác Nam, Nữ; tải lên mô hình hay ảnh riêng làm nhân vật; trang bị mở khóa bằng điểm lớp, bằng tiền thật hay trả phí
  (từ V26-25 trang bị được mua bằng xu của trò chơi — giá, việc mua, xu và quyền sở hữu thuộc module 017, không thuộc
  011); chọn, xoay hay lưu nhân vật ngay trên khu "Nhân vật của tôi" của S10 (V26-25: chỉ trong hộp); nhân vật
  khác nhau theo lớp; biểu cảm, động tác hay tư thế do HV chọn; tên hay biệt danh cho nhân vật; nhân vật do AI tạo;
  lịch sử các lần lưu và hoàn tác sau khi lưu; GV hay người quản trị sửa danh mục nhân vật trong ứng dụng; S12 dạng
  tường cá nhân (S12 giữ bố cục REQ-8); Giới tính trên hồ sơ (V26-13 đã bị thay).
- GV tải ảnh hoặc cắt ảnh hộ HV; GV khôi phục ảnh đã gỡ.
- Chi tiết điểm theo Bài, theo bộ bài tập hoặc lịch sử điểm của bạn cùng lớp (S12 chỉ có tổng của từng lớp chung).
- Ảnh động, video, khung ảnh trang trí, định dạng HEIC/GIF/BMP/TIFF; xoay ảnh thủ công trong khung cắt.
- Thông báo email hoặc đẩy khi ảnh bị gỡ (chỉ thông báo trong ứng dụng).
- Bắt buộc đổi mật khẩu ở lần đăng nhập đầu (A04 đã bỏ, V4-6); HV tự khôi phục mật khẩu qua email (HV liên hệ GV, 001).
- TB bài tập, TB bài thi, điểm từng bài thi hay danh sách bài thi trên hồ sơ (hồ sơ chỉ có Điểm xếp hạng tổng hợp và
  hạng theo 008; chi tiết nằm ở "Điểm của tôi" trên S09 của chính HV).
- **Hoãn:** hồ sơ hiển thị điểm bài nộp chấm tay (007 hoãn).
- **Bỏ (2026-11-03, V26-33):** mã AC-16.5 (bảng màu áo, quần / váy, bộ trang phục) và AC-16.12 (ô trang bị có hình và tên)
  — thay bởi AC-16.22 – AC-16.27; các mã này không dùng lại. Cũng ngoài phạm vi (V26-33): đổi kích thước ô, sắp xếp hay
  tìm kiếm trong "Trang bị của tôi"; mặc món khác giới tính.
- **Động tác (V26-21, bỏ ở V26-23, 2026-11-02):** nhóm "Động tác" trong khu "Nhân vật của tôi"; động tác do HV chọn cho
  nhân vật trên S10 hay trên S09; nhân vật nhỏ trên thẻ của S09 (008). AC-16.9, AC-16.10 bị bỏ; mã không dùng lại.

## 10. Assumptions & Dependencies

Quyết định của stakeholder được dùng: D1 (GV là quản trị viên duy nhất của workspace riêng), D4 (GV tạo tài khoản
HV; Họ tên là Họ tên GV nhập), D5 và X2 (ẩn section theo lớp; điểm đã đạt được giữ), V3-1 (chỉ theo dõi bộ bài tập),
V3-2 (Bài = Bài học · Bài tập), quyết định 2026-10-22 (Điểm xếp hạng = 30% × TB bài tập + 70% × TB bài thi; Bài thi
006 trở lại thành module độc lập; chỉ bộ bài tập có Hạn nộp trong lớp làm được và được tính), V4-6 (kích hoạt bằng email, không bắt buộc đổi mật khẩu lần đầu), V4-7 (hồ sơ
HV; xem hồ sơ = bạn cùng lớp; hồ sơ người khác chỉ hiện các lớp học chung, không email/SĐT).

Giả định được dùng: A3 (HV thuộc một workspace, có thể nhiều lớp), A4 (HV mobile-first 360–430 px; GV desktop), A5
(giao diện tiếng Việt, tên có thể có chữ Hán), A7 (giờ Việt Nam). A6 đã được V4-6 nới cho thư tài khoản; module này
không gửi email nào. Các giả định riêng của module ở §12 Session 2026-10-20 (v4) và Session 2026-11-01 (V26-19
nhân vật chibi tùy chỉnh) — gồm danh mục nhân vật, nhân vật mặc định, bộ khởi đầu và việc đóng Q-1, Q-2.

Phụ thuộc module:

- **001** — tài khoản HV (Họ tên, Email, Số điện thoại, Ghi chú), trạng thái kích hoạt ("Chưa kích hoạt", "Đã kích
  hoạt", "Gửi email thất bại"), khóa/xóa; quy tắc mật khẩu tự đặt và đổi mật khẩu (thông báo, kết thúc phiên khác,
  giới hạn nhập sai); biết HV còn đang dùng mật khẩu do hệ thống gửi hay không (AC-4.5); "Đăng xuất"; định tuyến theo
  vai trò và A01, A05. **Cần 001 cập nhật:** chuyển phần hiển thị thông tin của S10 (AC-14.4 hiện tại) sang 011; đưa
  S12 vào phạm vi màn hình HV trong quy tắc định tuyến (AC-16.4 hiện ghi "S01–S10"); hiển thị ảnh đại diện trên T11.
- **003** — thành viên lớp, trạng thái lớp (Sắp bắt đầu / Đang học / Đã kết thúc), gỡ HV, xóa lớp; S01 (thứ tự lớp),
  S02. **Cần 003 bổ sung:** mục "Thành viên" trên S02 (danh sách thành viên hiện tại, chỉ ảnh đại diện + Họ tên, chạm
  mở S12/S10 — AC-9.2–AC-9.5) cho lớp Đang học hoặc Đã kết thúc; ảnh đại diện trên T04 tab Học viên.
- **008** — Điểm xếp hạng (0–100, một chữ số thập phân, 30% × TB bài tập + 70% × TB bài thi), hạng "Hạng r/N" /
  "Chưa có hạng"; quy tắc mục được tính (bộ có Hạn nộp, bài thi được giao cho lớp; đã nộp hoặc quá hạn = 0). **Cần
  008 bổ sung (đã có từ v4):** ảnh đại diện trên S09 và T04 tab
  Xếp hạng, chạm một dòng trên S09 mở S12 (AC-9.1). **Mâu thuẫn cần 008 sửa (đã sửa ở 008 v4):** AC-9.1 và NFR-7 của 008 chỉ cho HV thấy
  họ tên, hạng, điểm của 10 hạng đầu; V4-7 (ràng buộc) cho HV thấy Điểm xếp hạng và hạng của mọi bạn có lớp học chung
  trên S12. 008 Q-2 (họ tên đầy đủ hay rút gọn) áp dụng cả cho S12.
- **009** — định nghĩa tiến độ (Tiến độ tổng, "Bộ bài tập x/y", bộ bài tập được tính, "—"/"Chưa có bài tập"); T15.
  **Cần 009 xác nhận (2026-10-22):** mẫu số của tiến độ = bộ bài tập đang hiển thị với HV có Hạn nộp trong lớp, tử số
  = số bộ trong đó HV đã nộp (khớp "Bộ bài tập đã nộp x/y" của 008 AC-11.2).
  **Cần 009 bổ sung:** ảnh đại diện và ảnh bìa ở phần đầu T15 cùng khung xem ảnh và "Gỡ ảnh" (AC-12.2, AC-12.3,
  REQ-13); thêm S10, S12 vào quy tắc nhất quán chỉ số (009 AC-4.6).
- **002, 003, 005, 006** — gián tiếp qua 008/009: bộ bài tập Lưu trữ, section ẩn, Hạn nộp theo lớp, bài nộp, bài thi
  được giao cho lớp và điểm bài thi.
- **006 (V26-27, 2026-11-02)** — S08 (Làm bài thi) đọc nhân vật đã lưu của chính HV đang làm bài (hoặc nhân vật mặc định)
  để hiển thị nhân vật cổ vũ cạnh đồng hồ (006 REQ-17, REQ-18); chỉ chính HV thấy, không lộ gì cho bạn cùng lớp hay GV
  (AC-18.1). 011 không thêm dữ liệu hay màn hình nào.
- **007, 010** — không phụ thuộc trong MVP.
- **Nhân vật chibi (V26-19, 2026-11-01)** — 011 sở hữu nhân vật của HV, danh mục nhân vật, nhân vật mặc định và khu
  "Nhân vật của tôi" trên S10 (REQ-15 – REQ-18). **008** vẽ trên sân khấu 3D của S09 nhân vật của mọi HV được đếm vào N
  của "Hạng r/N" — top 3 trên bục, những HV khác đứng quanh bục — theo nhân vật đã lưu hoặc nhân vật mặc định (008
  AC-7.8 – AC-7.15, NFR-7, NFR-9); cả hai module phải vẽ cùng một nhân vật từ cùng một lựa chọn. **001** không có
  trường Giới tính (V26-13 bị thay: 001 REQ-21, AC-16.6 bị bỏ); khi tài khoản HV bị xóa, 011 xóa nhân vật (AC-18.3).
  Hình 3D là phần trang trí khó quan sát bằng công cụ kiểm thử: kế hoạch (plan) của 011 và 008 phải nêu cách QA đọc
  được nhân vật đang vẽ (ví dụ văn bản thay thế của NFR-10). Prototype `specs/screen-flow-design.html` S10 chưa có bố
  cục tường cá nhân và khu "Nhân vật của tôi"; khi lệch, spec này là chuẩn.
- **Trang bị phải mua (V26-25, 2026-11-02)** — **017** sở hữu xu, Cửa hàng (S24), giá, việc mua và trang bị sở hữu; 011
  đọc danh sách trang bị sở hữu để hiển thị "Trang bị của tôi" (AC-16.24, AC-16.25) và kiểm tra khi lưu (AC-17.4); "Quà chuyển
  đổi" của AC-19.1 được ghi vào trang bị sở hữu của 017. 017 vẽ nhân vật đã lưu của HV trong trò chơi (S22, S23) và khi
  mặc thử ở Cửa hàng (S24), và mở S10 với hộp "Nhân vật của tôi" (AC-16.19). **Cần 008 sửa:** sân khấu S09 phải vẽ thêm
  **màu da** của nhân vật (008 AC-7.8 liệt kê các thuộc tính được vẽ — thêm "màu da"; màu da "Sáng" cho nhân vật cũ theo
  AC-19.2); mọi hành vi khác của S09 không đổi (nhân vật vẫn là nhân vật đã lưu hoặc mặc định, có thể mặc món đã mua).
  Prototype chưa có hộp "Nhân vật của tôi", bảng "Màu da" hay Cửa hàng; khi lệch, spec này là chuẩn.
- **Bộ trang phục và hạng Cao cấp (V26-28, 2026-11-02)** — **Cần 008 sửa thêm:** sân khấu S09 phải vẽ nhóm "Bộ trang
  phục" (Áo dài Việt Nam, Đầm búp bê xòe — thay áo và quần / váy, có màu) và các món mới Nón lá, Cờ Việt Nam, Thanh kiếm,
  Tấm bằng "HSK9" (cờ, kiếm, bằng là đồ cầm tay — cách vẽ khi tư thế cần cả hai tay do 008 quyết định, như "Gậy phép
  thuật"). Giá, hạng "Cao cấp" trên Cửa hàng và việc GV đặt giá (T28) thuộc 017; 011 chỉ hiển thị dấu "Cao cấp" trên ô
  trang bị (AC-16.27).
- **Màu nguyên bản, giới tính của món, 6 món Nam (V26-33, 2026-11-03)** — **017** sở hữu giới tính của món và 6 món "Nam"
  mới (017 §7, REQ-20), Cửa hàng toàn cửa sổ (017 REQ-17). [V26-33 – V26-104: mở từ biểu tượng giỏ hàng; "Đến Cửa hàng" của hộp mở S24
  và "Quay lại" trở về S10 với hộp đang mở.] **Từ V26-105 (2026-12-09)** không còn biểu tượng giỏ hàng (017 AC-17.1);
  "Đến Cửa hàng" mở bản đồ S26 và đưa nhân vật tới cửa công trình "Cửa hàng" (AC-16.18, 019 REQ-17); "Quay lại" của S26
  trở về S10 với hộp đang mở (019 REQ-17). **Cần 008 sửa:** AC-7.8 không còn vẽ "màu áo", "màu quần / váy",
  "màu bộ trang phục" — mọi món mang màu nguyên bản (AC-16.23); vẽ thêm Mũ phớt, Áo vest, Áo đấu bóng đá, Cà vạt, Giày đá
  bóng, Áo dài khăn đóng (khăn đóng chỉ khi không đội nón); nhân vật Nam cũ mặc món "Nữ" (và ngược lại) được vẽ không có
  món đó (AC-19.4). **006** (S08) vẽ nhân vật qua cùng quy tắc, không cần đổi spec. Prototype chưa có lưới ô vuông mới hay
  dòng "Đã bỏ trang bị …"; khi lệch, spec này là chuẩn.
- **Hộp "Hồ sơ" trong thành phố (V26-106, 2026-12-09)** — **020** sở hữu hộp "Hồ sơ" (020 REQ-16): khi nhân vật hai HV ở
  gần (≤ 3 mét bản đồ) trên S26, chạm nhân vật kia mở hộp với ảnh bìa, ảnh đại diện, Họ tên và dòng lớp Đang học của HV đó.
  011 cung cấp các mục đó theo đúng quy tắc của mình — ảnh đại diện mặc định có chữ viết tắt (AC-7.2), ảnh bìa mặc định
  (AC-7.3), dòng lớp "Đang học" theo thứ tự và giới hạn của AC-15.3 — và quyền xem ảnh mở rộng theo AC-14.2 (HV cùng ở
  trong thành phố, kể cả không có lớp học chung; hết khi một trong hai rời thành phố — AC-14.3 vẫn áp dụng). Ảnh GV gỡ
  theo REQ-13 không còn hiện ở đâu, kể cả trong hộp. S12, S10 và mọi quy tắc khác của 011 không đổi; hộp không mở S10 hay
  S12 (020 AC-16.4). Mã đi trước spec (chủ dự án: «Code trước luôn k cần duyệt spec»).

## 11. Open Questions

Không còn câu hỏi mở chặn spec (2026-12-09, V26-106; giả định ở §12 Session 2026-12-09 (V26-106)). Cần chủ dự án xác nhận
khi duyệt lại (không chặn): (1) ảnh bìa, ảnh đại diện và **tên các lớp Đang học** của một HV hiện cho **mọi HV khác của
cùng workspace đang ở trong thành phố S26** khi nhân vật hai bên ở gần — kể cả HV không có lớp học chung, và HV không tự
ẩn được (AC-14.2, AC-8.3, 020 AC-16.3); (2) quyền xem ảnh gắn với việc cả hai cùng ở trong thành phố, không gắn với khoảng
cách (khoảng cách chỉ quyết định việc mở hộp).

Trước đó: không còn câu hỏi mở chặn spec (2026-12-09, V26-105; giả định ở §12 Session 2026-12-09 (V26-105)). Cần chủ sản phẩm
xác nhận khi duyệt lại (không chặn): sau "Đến Cửa hàng", nhân vật dừng trước cửa "Cửa hàng" và không tự mở S24 (019 REQ-17).
Trước đó: không còn câu hỏi mở (2026-11-03). V26-33 không mở câu hỏi mới: quyết định của người dùng và các giả định ghi ở §12
Session 2026-11-03. Trước đó (2026-11-02): V26-31 (sửa sau `/sdd-analyze`) không mở câu hỏi mới; quyết định về màu bị che
(AC-16.7) là giả định ở §12 Session 2026-11-02 (V26-31). Ba câu hỏi mở ở V26-25 được người dùng trả lời ("chấp nhận đề
xuất") và đóng ở §12 Session 2026-11-02:

- Q-3 (AC-19.1) đã đóng: món phải mua đang có trên nhân vật đã lưu được tặng làm "Quà chuyển đổi".
- Q-4 (§7) đã đóng: trang phục cơ bản miễn phí như bảng §7 (Áo phông, Quần short, Giày thể thao, Nón / Bộ trang phục / Phụ kiện "Không").
- [thay thế 2026-11-03 V26-33 — không còn bảng màu món; AC-16.5 bỏ] Q-5 (AC-16.5; = 017 Q-5) đã đóng: mua áo, quần / váy hoặc bộ trang phục mở khóa cả 8 màu, đổi màu miễn phí.

Đã đóng trước đó. Q-1 và Q-2 được đóng bằng giả định trong phiên headless V26-19 (xem §12 Session
2026-11-01 (V26-19 nhân vật chibi tùy chỉnh)); stakeholder có thể đổi khi duyệt:

- Q-1 (AC-5.3) đã đóng: ảnh HV vừa lưu hiển thị ngay cho người có quyền xem, không chờ GV duyệt; GV gỡ ảnh không phù hợp theo REQ-13 (đúng đề xuất đã áp dụng tạm từ 2026-10-20).
- Q-2 (AC-8.2) đã đóng: HV không tự ẩn được tiến độ, Điểm xếp hạng và hạng khỏi S12; mọi bạn có lớp học chung đều thấy (đúng đề xuất; §9).
- V26-19 không mở câu hỏi mới; danh mục nhân vật, nhân vật mặc định, bộ khởi đầu, bố cục và quyền xem là giả định ghi ở §12.
- V26-20, V26-21 (2026-11-02) đã bị thay bởi V26-23; V26-23 không mở câu hỏi mới — cách hiểu "Giữ spec UI như hiện tại"
  (= giao diện V26-19 đang chạy, không có "Động tác") là giả định ghi ở §12 Session 2026-11-02 (V26-23 của 008).

## 12. Clarifications Log

### Session 2026-10-18

- Q: Ai quản trị dữ liệu HV? → A: Mỗi GV là quản trị viên duy nhất của workspace riêng; GV không thấy HV của GV khác (source: stakeholder — D1)
- Q: Ai tạo tài khoản HV và Họ tên lấy từ đâu? → A: GV tạo; Họ tên trên hồ sơ là Họ tên GV nhập (source: stakeholder — D4)
- Q: HV có thể thuộc nhiều lớp? → A: Có, trong cùng một workspace (source: assumption — A3, owner 001/003)
- Q: Thiết bị? → A: S10, S12 mobile-first 360–430 px; T11, T04, T15 desktop ≥ 1280 px, dùng được ≥ 1024 px (source: assumption — A4)
- Q: Ngôn ngữ? → A: Giao diện tiếng Việt; Họ tên và tên lớp có thể chứa chữ Hán (source: assumption — A5)
- Q: Múi giờ? → A: Giờ Việt Nam UTC+7 (source: assumption — A7)

### Session 2026-10-19

- Q: Khi GV ẩn section Bài tập trong một lớp, hồ sơ hiển thị gì? → A: HV không thấy nội dung ẩn kể cả kết quả cũ; điểm đã đạt được giữ; tiến độ không tính phần ẩn (source: stakeholder — X2, D5)
- Q: Màn hình khi không có quyền hoặc không tồn tại? → A: A05 "Không tìm thấy nội dung" (source: stakeholder — v2 inventory)

### Session 2026-10-20

- [thay thế 2026-10-22] Q: Tiến độ trên hồ sơ đo gì? → A: Chỉ bộ bài tập đã làm / bộ bài tập được tính (định nghĩa 009); không theo dõi xem bài học hay thời lượng (source: stakeholder — V3-1)
- [thay thế 2026-10-22] Q: Bài thi có trên hồ sơ không? → A: Không; 006 hoãn sau MVP (source: stakeholder — V3-2)

### Session 2026-10-20 (v4)

- Q: Hồ sơ HV gồm gì? → A: "về phần setting profile học viên có thể change password, upload avt…, upload ảnh bìa, và show thông tin cá nhân như đang học lớp nào, tiến độ làm bài tập, và rank điểm đã làm bài thi trong lớp học đó, và các học viên có thể xem profile qua lại của nhau" (source: stakeholder)
- Q: Ai được xem hồ sơ của HV khác? → A: Bạn cùng lớp; hồ sơ người khác chỉ hiện thông tin các lớp học chung, không email/SĐT (source: stakeholder)
- Q: HV có bị bắt buộc đổi mật khẩu lần đầu? → A: Không; HV đổi bất kỳ lúc nào trên hồ sơ (source: stakeholder — V4-6)
- [thay thế 2026-10-22] Q: "Rank điểm đã làm bài thi" khi Bài thi hoãn? → A: Hạng và Điểm xếp hạng từ bộ bài tập theo 008 (source: stakeholder — V4-7 brief)
- Q: HV có được tự sửa Họ tên hoặc Số điện thoại? → A: Không; HV liên hệ GV (AC-1.3) (source: assumption — khuyến nghị của brief V4-7; giữ một nguồn sự thật do GV quản lý, tránh đổi tên hiển thị trên bảng xếp hạng)
- Q: Danh sách thành viên lớp cho HV nằm ở đâu? → A: Mục "Thành viên" trên S02, do 003 sở hữu và bổ sung lối vào S12 (AC-9.2) (source: assumption — khuyến nghị của brief V4-7; S02 là nơi HV xem mọi thứ của một lớp)
- Q: GV có được gỡ ảnh không phù hợp? → A: Có, "Gỡ ảnh" cho ảnh đại diện và ảnh bìa, HV nhận thông báo trong ứng dụng (REQ-13) (source: assumption — khuyến nghị của brief V4-7)
- Q: Lớp Đã kết thúc còn hiển thị và còn tính là lớp học chung? → A: Có cả hai; hiển thị nhãn "Đã kết thúc" với số liệu hiện hành (AC-11.5) (source: assumption — nhất quán với S01 và S09 vẫn cho xem lớp Đã kết thúc kèm bảng xếp hạng cuối cùng)
- Q: Lớp Sắp bắt đầu có tính là lớp học chung? → A: Không (AC-10.1) (source: assumption — trước ngày bắt đầu S02 và S09 chưa hiển thị nội dung hay thành viên; bảo thủ về quyền riêng tư)
- Q: HV chưa được kích hoạt có xuất hiện với bạn cùng lớp? → A: Không, cho tới khi được kích hoạt (AC-9.5, AC-10.1) (source: assumption — chưa có tài khoản đăng nhập, email có thể sai người)
- Q: HV bị khóa có còn hồ sơ với bạn cùng lớp? → A: Có, không có nhãn khóa (AC-11.3) (source: assumption — nhất quán với 008 AC-5.4 giữ HV bị khóa trên bảng xếp hạng; không tiết lộ trạng thái tài khoản)
- Q: Định dạng, dung lượng, kích thước và cắt ảnh? → A: JPG/PNG/WebP, ≤ 10 MB, ảnh đại diện ≥ 200 × 200 px cắt 1:1 (hiển thị tròn), ảnh bìa ≥ 900 × 300 px cắt 3:1, tối đa 8.000 px mỗi chiều, phóng to tối đa 3 lần, không lưu tệp gốc, xóa thông tin vị trí (REQ-5, REQ-6, AC-14.5, AC-14.6) (source: assumption — đủ cho ảnh điện thoại phổ biến 3–8 MB, tối thiểu dữ liệu cá nhân)
- Q: Giới hạn số lần đổi ảnh? → A: 20 lần lưu mỗi 24 giờ mỗi HV (AC-6.6) (source: assumption — hạn chế lạm dụng sau khi GV gỡ ảnh, không ảnh hưởng người dùng bình thường)

### Session 2026-10-22 (đồng bộ prototype)

Quyết định của bên liên quan ngày 2026-10-22: prototype `specs/screen-flow-design.html` là chuẩn cho câu chữ giao diện và cho hành vi nó thể hiện; spec được sửa theo prototype.

- Q: HV đổi ảnh bắt đầu thế nào? → A: Nút máy ảnh trên ảnh mở bảng chọn "Đổi ảnh đại diện" / "Đổi ảnh bìa" gồm tệp từ thiết bị, "Chụp ảnh" và (khi có ảnh riêng) "Gỡ ảnh đại diện" / "Gỡ ảnh bìa"; lỗi tệp hiện ngay trong bảng chọn (AC-5.1). (source: stakeholder "prototype là chuẩn")
- Q: Gỡ ảnh xong HV thấy gì? → A: Thông báo "Đã gỡ ảnh đại diện." hoặc "Đã gỡ ảnh bìa." (AC-7.1). (source: stakeholder "prototype là chuẩn")
- Q: Biểu mẫu đổi mật khẩu có quy tắc hiển thị khi gõ không? → A: Có, danh sách quy tắc của 001 AC-2.3 được đánh dấu đạt/chưa đạt dưới "Mật khẩu mới" (AC-4.1). (source: stakeholder "prototype là chuẩn")
- Q: Chạm vào đâu trên thẻ lớp ở S10 để mở S02? → A: Chạm tên lớp (thẻ còn liên kết "Xem xếp hạng ›" tới S09) (AC-3.1). (source: stakeholder "prototype là chuẩn")
- Q: Khung xem ảnh của GV hiển thị gì khi HV chưa có ảnh riêng? → A: Tiêu đề "Ảnh đại diện · {Họ tên}" / "Ảnh bìa · {Họ tên}" và dòng "Học viên đang dùng … mặc định.", không có "Gỡ ảnh" (AC-12.3). (source: stakeholder "prototype là chuẩn")
- Chỉ đổi câu chữ (không đổi hành vi): tiêu đề "Hồ sơ học viên" và khối "Lớp học chung (n)" của S12 (AC-8.1); chú thích "Các phiên khác sẽ bị đăng xuất" của dòng Đổi mật khẩu (AC-4.1); nút Đăng xuất tham chiếu hộp thoại xác nhận của 001 AC-5.1 (AC-1.1). Giữ nguyên vì prototype không mô phỏng: lỗi tải hồ sơ / xếp hạng / ảnh (AC-1.6, AC-3.4, AC-5.6, AC-8.6), tiến trình và "Hủy tải lên" (AC-5.5), các lỗi tệp ảnh không có tệp mẫu (AC-6.3 ảnh quá lớn, AC-6.4, AC-6.6), xung đột khi GV gỡ ảnh (AC-13.3). (source: stakeholder "prototype là chuẩn")

### Session 2026-10-22 (điểm 30/70)

Áp dụng quyết định của stakeholder ngày 2026-10-22 về Điểm xếp hạng (chi tiết ở 008 §12 cùng tên phiên). Không đánh số lại, không thêm hay bỏ AC; viết lại AC-2.2, AC-2.4, AC-8.2, AC-8.3, AC-8.4, AC-11.6; cập nhật §1, US-1, §8, §9, §10. Chưa có artifact hạ nguồn.

- Q: Quy tắc tính Điểm xếp hạng mới? → A: Nguyên văn: "quy tắc tính điểm xếp hạng: điểm làm những bài tập trên lớp cộng lại chia trung bình chiếm 30%, điểm của những bài thi cộng lại chia trung bình chiếm 70%, tổng 2 điểm này lại ra final xếp hạng." → Điểm xếp hạng trên S10, S12 là giá trị 008 tính: 30% × TB bài tập + 70% × TB bài thi, thang 0–100 (AC-2.2, AC-8.2) (source: stakeholder)
- Q: Bộ bài tập nào làm được và được tính? → A: Nguyên văn: "bài tập thì vẫn hiện full nhưng sẽ chỉ enable bài tập nào GV đã set deadline trước đó thì mới có thể làm được và tính điểm" → "Bộ bài tập x/y" trên hồ sơ: y = số bộ đang hiển thị với HV có Hạn nộp trong lớp, x = số bộ HV đã nộp; "—" + "Chưa có bài tập" khi lớp chưa có bộ nào có Hạn nộp (AC-2.2, AC-2.4, AC-8.4) (source: stakeholder)
- Q: Trung bình gồm những mục nào? → A: Mục được tính khi HV đã nộp, hoặc khi Hạn nộp / giờ đóng qua mà chưa nộp (= 0); chưa có mục nào thì TB = 0 — do 008 sở hữu, 011 chỉ hiển thị (source: stakeholder)
- Q: Hiển thị Điểm xếp hạng trên hồ sơ thế nào? → A: "{n} điểm" với một chữ số thập phân và dấu phẩy thập phân (ví dụ "74,2 điểm", "0,0 điểm"), đúng giá trị 008 (AC-2.2, AC-8.2) (source: assumption — theo quy tắc làm tròn của 008 AC-1.10; một nguồn số liệu, AC-2.5)
- Q: Hồ sơ có hiển thị TB bài tập, TB bài thi hay điểm từng bài thi? → A: Không trên S10 lẫn S12; chỉ Điểm xếp hạng và hạng; S12 không gửi các trường đó tới thiết bị người xem (AC-8.3, §9) (source: assumption — tối thiểu dữ liệu chia sẻ, nhất quán với 008 AC-9.1; HV xem thành phần của chính mình ở S09 "Điểm của tôi")
- Q: Nội dung ẩn, lưu trữ, bài thi đã gỡ ảnh hưởng hồ sơ thế nào? → A: Tiến độ không tính các bộ đó; Điểm xếp hạng theo 008 (bài đã nộp vẫn được tính, mục chưa nộp không tính); không lộ tên, số lượng hay chi tiết (AC-11.6) (source: assumption — theo quy tắc REQ-4 của 008)
- Q: "Rank điểm đã làm bài thi" nay hiểu thế nào? → A: Hạng theo Điểm xếp hạng 30/70 của 008, đã gồm điểm bài thi; thay mục cùng câu hỏi của phiên 2026-10-20 (v4) (source: stakeholder — quyết định 2026-10-22)

### Session 2026-11-01 (V26-19 nhân vật chibi tùy chỉnh)

Yêu cầu thay đổi của stakeholder (canh, 2026-11-01, nguyên văn): "Tab trong tab xếp hạng sẽ show hết tất cả học viên trong lớp đều là nhân vật chibi và đứng xung quanh bục trao giải. Và phần setting cá nhân của học viên cũng sẽ là thiết kế full trang và theo dạng tường cá nhân như các ứng dụng mạng xã hội. Có setting ảnh bìa và avt. Nhưng đặc biệt có section chibi 3D bên phải cho các học viên setting và chọn nhân vật chibi của mình. Như chọn nhân vật base là Nam/Nữ. Sau đó chọn kiểu tóc, nón, áo, quần, phụ kiện (cánh, gậy phép thuật…), giày, dép… Cho học viên tùy chỉnh và custom. Và các nhân vật cá nhân này của học viên sẽ đều xuất hiện bên trang xếp hạng như những gì họ đã config." Yêu cầu này thay V26-13 (Giới tính do GV đặt ở 001 quyết định hình nhân vật). Phiên chạy không tương tác (headless): không hỏi stakeholder; mọi điểm chưa rõ được chọn theo phương án thận trọng nhất và ghi là giả định để stakeholder sửa khi duyệt; hai câu hỏi mở cũ (Q-1, Q-2) cũng được đóng theo cách này. Sửa AC-1.1 (giữ mã); AC-5.3, AC-8.2 bỏ dấu cần làm rõ; thêm US-9, US-10, REQ-15 (AC-15.1 – AC-15.4), REQ-16 (AC-16.1 – AC-16.8), REQ-17 (AC-17.1 – AC-17.9), REQ-18 (AC-18.1 – AC-18.4), NFR-9 – NFR-11; cập nhật §1, §2, §3, §7, §8, §9, §10, §11. Không đánh số lại; không AC nào bị bỏ. Phía S09 ở 008 (AC-7.8 – AC-7.15, NFR-7, NFR-9). Quyết định V26-19 trong `docs/steering/decisions.md`.

- Q: S10 "full trang, dạng tường cá nhân" nghĩa là gì? → A: Từ 1024 px S10 dùng toàn bộ chiều rộng vùng nội dung; phần đầu trang trải hết chiều rộng (ảnh bìa, ảnh đại diện trên mép dưới ảnh bìa, Họ tên, dòng lớp); bên dưới hai cột: trái "Thông tin cá nhân", "Lớp đang học", "Bảo mật", phải "Nhân vật của tôi" (AC-15.1). (source: user canh 2026-11-01 "full trang … tường cá nhân … section chibi 3D bên phải"; mốc 1024 px: assumption — cùng mốc với S09 của 008 (V26-8) và thanh bên HV (V26-1))
- Q: Hẹp hơn 1024 px thì khu "Nhân vật của tôi" ở đâu? → A: Một cột; khu "Nhân vật của tôi" ngay dưới phần đầu trang, trước "Thông tin cá nhân" (AC-15.2). (source: assumption — trên điện thoại (thiết bị chính của HV) khu nhân vật là phần stakeholder nhấn mạnh "đặc biệt", nên không đẩy xuống cuối trang)
- Q: Dòng "thông tin lớp" ở phần đầu trang gồm gì? → A: Tên các lớp Đang học theo thứ tự của khối "Lớp đang học", tối đa 3 tên + "+{k} lớp", hoặc "Chưa có lớp đang học" (AC-15.3); chi tiết tiến độ, điểm, hạng vẫn ở khối "Lớp đang học" (REQ-2). (source: assumption — kiểu dòng giới thiệu của trang mạng xã hội, không lặp số liệu)
- [một phần thay thế 2026-11-03 V26-33 — món có giới tính Nam / Nữ / Chung, chỉ Tóc có bảng màu] Q: Danh mục nhân vật gồm gì? → A: Danh mục cố định ở §7: nhân vật gốc Nam · Nữ; Tóc 6 kiểu; Nón 6 (gồm "Không"); Áo 5; Quần / Váy 5; Phụ kiện 6 (gồm "Không", một món); Giày dép 5; bảng 8 màu cho Tóc, Áo, Quần / Váy. Mọi lựa chọn dùng được cho cả Nam và Nữ. (source: user canh 2026-11-01 cho các nhóm và ví dụ "cánh, gậy phép thuật", "giày, dép"; tên, số lượng lựa chọn và bảng màu: assumption — danh mục nhỏ, dựng được bằng hình khối, kiểm thử được từng lựa chọn; stakeholder sửa danh sách khi duyệt)
- [một phần thay thế 2026-11-03 V26-33 — chỉ Tóc còn bảng màu; áo, quần / váy cũng màu nguyên bản] Q: Màu cho nón, phụ kiện, giày dép? Nhiều phụ kiện cùng lúc? → A: Không; chỉ Tóc, Áo, Quần / Váy có bảng màu; đúng một phụ kiện (hoặc "Không") (AC-16.5, §7, §9). (source: assumption — giữ danh mục nhỏ và dễ kiểm thử; tránh phụ kiện chồng lên nhau (đôi cánh với áo choàng, ba lô))
- Q: HV chưa từng lưu nhân vật thì sao? → A: Dùng **nhân vật mặc định**: thân trung tính (không phải Nam hay Nữ), Tóc bob đen, Áo phông xanh lá, Quần short đen, Giày thể thao, không nón, không phụ kiện — trên S10 và S09; áp cho mọi HV có trước V26-19 (AC-16.2, §7). (source: assumption — giữ hình nhân vật trung tính đang dùng trên S09 (V26-14), không đoán Nam / Nữ thay HV)
- [một phần thay thế 2026-11-03 V26-33 — đổi Nam ↔ Nữ bỏ món của giới tính cũ (AC-16.26)] Q: Chọn "Nam" / "Nữ" lần đầu thì các nhóm khác thế nào? Đổi Nam ↔ Nữ sau đó thì sao? → A: Lần đầu (từ nhân vật mặc định) áp dụng bộ khởi đầu của nhân vật gốc đó (Nam: tóc ngắn dựng, áo phông xanh dương, quần short; Nữ: tóc dài, nơ cài tóc, áo phông hồng, váy ngắn đỏ); sau đó đổi Nam ↔ Nữ chỉ đổi thân hình, giữ mọi lựa chọn khác (AC-16.3, AC-16.4). (source: user canh "chọn nhân vật base là Nam/Nữ. Sau đó chọn kiểu tóc…"; bộ khởi đầu: assumption — giống hai hình nam / nữ đã dựng cho S09, HV không phải chọn đủ 6 nhóm mới có nhân vật hoàn chỉnh)
- Q: Lưu thế nào, có cần nút đặt lại không? → A: Xem trước ngay, chưa lưu cho tới khi bấm "Lưu"; "Hủy thay đổi" về nhân vật đã lưu; "Đặt lại mặc định" (có xác nhận) xóa nhân vật đã lưu; rời S10 khi chưa lưu thì hỏi lại (AC-16.7, AC-16.8, AC-17.1 – AC-17.3, AC-17.6). (source: user canh "cho học viên tùy chỉnh và custom" (orchestrator yêu cầu "Lưu" và cách đặt lại); hộp xác nhận và cảnh báo rời trang: assumption — không mất thay đổi ngoài ý muốn)
- Q: Kiểm tra dữ liệu khi lưu? → A: Từ chối toàn bộ yêu cầu thiếu nhóm hoặc có giá trị ngoài danh mục (kể cả màu cho nhóm không có màu), nhân vật đã lưu không đổi, "Không lưu được nhân vật: lựa chọn không hợp lệ. Vui lòng tải lại trang." (AC-17.4). (source: assumption — Hiến chương V: kiểm tra mọi dữ liệu vào; không lưu một phần)
- Q: Lưu đồng thời từ hai thiết bị? → A: Lần lưu sau cùng thắng, không báo xung đột (AC-17.7). (source: assumption — dữ liệu cá nhân của chính một người, không ai khác sửa; báo xung đột không mang lại giá trị)
- Q: Ai thấy nhân vật? Có hiện trên S12 không? → A: Chính HV trên S10 và bạn có lớp học chung trên S09 của lớp chung (008); **không** hiện trên S12, danh sách "Thành viên" của S02 hay màn hình GV (AC-18.1). (source: user canh "các nhân vật … sẽ đều xuất hiện bên trang xếp hạng"; không mở rộng sang S12 / GV: assumption — phương án tối thiểu đúng yêu cầu, ít dữ liệu chia sẻ nhất; stakeholder có thể thêm S12 khi duyệt)
- Q: GV có xem, sửa, đặt lại hay gỡ nhân vật không? → A: Không (AC-18.2). (source: orchestrator 2026-11-01 "GV không cần sửa"; không cần gỡ: assumption — nhân vật chỉ gồm lựa chọn từ danh mục cố định, không có nội dung do HV tự tạo)
- Q: HV bị khóa / bị xóa? → A: Bị khóa: nhân vật giữ nguyên và vẫn hiện trên S09 (008 AC-5.4) (AC-18.4); bị xóa: thôi hiển thị ngay, xóa vĩnh viễn trong 24 giờ như ảnh hồ sơ (AC-18.3). (source: assumption — nhất quán với AC-11.3, AC-11.4)
- Q: Thiết bị yếu hoặc không hiển thị được 3D trên S10? → A: Phần còn lại của S10 không chờ phần 3D (NFR-9); không có 3D thì vẫn chọn, lưu, đặt lại được, kèm tên các lựa chọn đang chọn (AC-17.9); giảm chuyển động: hình đứng yên (NFR-10). (source: assumption — giống cách S09 xử lý thiếu WebGL và giảm chuyển động (V26-12, V26-14))
- Q: Q-1 (AC-5.3) — ảnh vừa lưu hiển thị ngay hay chờ GV duyệt? → A: Hiển thị ngay, GV gỡ khi cần (REQ-13); Q-1 đóng. (source: assumption — phiên headless chọn đề xuất đã áp dụng tạm từ 2026-10-20: lớp khép kín do GV quản lý, GV không phải duyệt hàng trăm ảnh, đã có thao tác gỡ ảnh kèm thông báo; trang tường cá nhân theo yêu cầu V26-19 cũng giả định ảnh hiển thị ngay)
- Q: Q-2 (AC-8.2) — HV có tự ẩn tiến độ, điểm, hạng khỏi S12? → A: Không trong MVP; mọi bạn có lớp học chung đều thấy; Q-2 đóng (§9). (source: assumption — đúng đề xuất và yêu cầu "các học viên có thể xem profile qua lại của nhau" (stakeholder 2026-10-20); thêm công tắc ẩn là mở rộng phạm vi)

### Session 2026-11-02 (V26-20 của 008) — thay thế bởi V26-23

[thay thế 2026-11-02 V26-23 — không có S21; AC-2.5 trở lại câu chữ V26-19; xem Session 2026-11-02 (V26-23 của 008)]

Yêu cầu thay đổi của stakeholder (canh, 2026-11-02) cho module 008: "Tách xếp hạng và điểm của tôi thành 2 tab chức năng khác trên nav bar. Và tab xếp hạng bỏ đi section list card user xếp hạng bên dưới. …" (nguyên văn đầy đủ ở 008 §12 Session 2026-11-02). Phiên chạy không tương tác (headless): điểm chưa rõ được chọn theo phương án thận trọng nhất và ghi là giả định. Sửa AC-2.5 (giữ mã), §9, §10. Quyết định V26-20 trong `docs/steering/decisions.md`.

- [một phần thay thế 2026-11-02 V26-21 — S09 có lại các dòng thứ 4 – 10 dạng thẻ; AC-2.5 (S21) vẫn đúng] Q: 011 cần đổi gì khi "Điểm của tôi" rời S09 thành S21 và S09 bỏ danh sách hạng 4–10? → A: Chỉ AC-2.5 (thêm S21 vào các màn hình phải hiển thị cùng giá trị — "Bộ bài tập đã nộp x/y", Điểm xếp hạng và hạng của chính HV nay ở S21) và hai câu dẫn chiếu ở §9, §10. AC-9.1 và AC-12.1 (ảnh đại diện, Họ tên của bạn cùng lớp trên S09 mở S12) vẫn đúng qua 3 dòng đầu của S09; AC-9.3 (dòng của chính mình mở S10) vẫn đúng qua tên của mình trong 3 dòng đầu và dòng "Vị trí của tôi" (008 AC-7.6); AC-3.2 ("Xem xếp hạng" mở S09) giữ nguyên; bạn cùng lớp ngoài 3 dòng đầu chỉ xem được hạng, điểm trên S12 (008 AC-9.1, AC-9.6). (source: assumption — sửa tối thiểu để 011 không trỏ "Điểm của tôi" vào S09; hành vi của 011 không đổi)

### Session 2026-11-02 (V26-21 top 3 chibi, thẻ có chibi nhỏ, động tác) — thay thế bởi V26-23

[thay thế 2026-11-02 V26-23 — mọi mục của phiên này: không có nhóm "Động tác"; xem Session 2026-11-02 (V26-23 của 008)]

Yêu cầu thay đổi của stakeholder (canh, 2026-11-02) cho S09 của 008 và nhân vật của 011: "… Chỉ cần show 3 nhân vật top 1,2,3 là chibi. Còn lại show dạng card. Và sẽ có nhân vật chibi nhỏ nhỏ nằm trên thanh card bên phải vị trí điểm, nhảy nhảy nhẹ. Mỗi chibi có các action khác nhau như (nhảy, vỗ tay, nằm …) và action này cũng được học viên setting. …" (nguyên văn đầy đủ ở 008 §12 Session 2026-11-02 (V26-21 …)). Phiên chạy không tương tác (headless): không hỏi stakeholder; mọi điểm chưa rõ được chọn theo phương án thận trọng nhất và ghi là giả định để stakeholder sửa khi duyệt. Sửa AC-16.1, AC-17.1, AC-17.4, NFR-10, US-10 (giữ mã); thêm AC-16.9, AC-16.10; §1, §7 – §11 cập nhật. Không đánh số lại; không AC nào bị bỏ. Quyết định V26-21 trong `docs/steering/decisions.md`.

- Q: "Action" là gì trong danh mục nhân vật? → A: Nhóm mới **"Động tác"** trong khu "Nhân vật của tôi", chọn đúng một, không có bảng màu, đặt sau "Giày dép" (AC-16.1, §7). (source: user canh "Mỗi chibi có các action khác nhau … action này cũng được học viên setting"; tên nhóm, vị trí và "một động tác": assumption — giống cách chọn một phụ kiện; nhân vật nhỏ chỉ làm được một động tác lặp lại)
- Q: Danh sách động tác? → A: 7 động tác: Nhảy · Vỗ tay · Vẫy tay · Ngồi · Nằm · Xoay vòng · Múa, mỗi động tác là một chuyển động ngắn lặp lại tại chỗ (§7). (source: user canh ví dụ "nhảy, vỗ tay, nằm …"; bốn động tác còn lại và mô tả: assumption — danh sách nhỏ (≤ 8), dựng được bằng chuyển động của các khối của nhân vật hiện có, không ra khỏi thẻ trên S09, kiểm thử được từng động tác; stakeholder sửa danh sách khi duyệt)
- Q: Động tác mặc định? → A: "Nhảy" cho nhân vật mặc định, bộ khởi đầu Nam và bộ khởi đầu Nữ (§7). (source: user canh "nhảy nhảy nhẹ" là cách nhân vật nhỏ chuyển động khi chưa nói gì thêm; cùng một mặc định cho cả ba bộ: assumption — đơn giản, dễ đoán)
- Q: Nhân vật đã lưu trước V26-21 (chưa có động tác)? → A: Được coi là có "Nhảy" ở S10 và S09 cho tới lần lưu kế tiếp; không tạo "Có thay đổi chưa lưu"; HV không phải lưu lại (§7, §8). (source: assumption — không mất nhân vật đã lưu, không buộc HV làm gì; giống cách HV chưa lưu dùng nhân vật mặc định)
- Q: HV đang dùng nhân vật mặc định có chọn được động tác không? → A: Không, như mọi nhóm khác: phải chọn "Nam" hoặc "Nữ" trước (bộ khởi đầu có "Nhảy"), sau đó đổi động tác như mọi nhóm (AC-16.2 – AC-16.4). (source: assumption — giữ nguyên quy tắc đã duyệt "nhân vật mặc định không tùy chỉnh được"; tránh một nhân vật mặc định có động tác riêng)
- Q: Hình xem trước trên S10 có chạy động tác không? → A: Có, lặp lại liên tục tại chỗ động tác đang chọn và đổi ngay khi chọn động tác khác (AC-16.9); thiết bị yêu cầu giảm chuyển động → đứng tĩnh, nhóm "Động tác" vẫn đánh dấu lựa chọn (AC-16.10, NFR-10). (source: assumption — HV cần thấy động tác trước khi lưu; tôn trọng cài đặt giảm chuyển động như NFR-10 đã duyệt)
- Q: Kiểm tra khi lưu và văn bản thay thế? → A: Yêu cầu lưu thiếu "Động tác", có động tác ngoài danh mục hay có màu cho "Động tác" bị từ chối toàn bộ (AC-17.4); văn bản thay thế của hình xem trước liệt kê cả 7 nhóm, kết thúc bằng "Động tác: …" (NFR-10); không có 3D thì tên động tác đang chọn nằm trong danh sách lựa chọn (AC-17.9). (source: assumption — cùng quy tắc như mọi nhóm (Hiến chương V, NFR-10 đã duyệt))
- Q: Ai thấy động tác? → A: Chính HV trên S10 và trên nhân vật nhỏ ở "Vị trí của tôi" (S09); bạn có lớp học chung thấy trên thẻ của HV khi HV thuộc các dòng thứ 4 – 10 của S09 (008 AC-7.17, AC-7.19); nhân vật trên bục (3 dòng đầu) dùng tư thế theo hạng, không dùng động tác (008 AC-7.10); GV không thấy (AC-18.1, AC-18.2 không đổi). (source: assumption — theo phạm vi của 008 V26-21; AC-18.1 vẫn đúng vì động tác là một phần của nhân vật)
- Q: "Gậy phép thuật" khi động tác cần cả hai tay? → A: Không được vẽ trong động tác "Vỗ tay", trên S10 lẫn S09; các động tác khác vẫn cầm gậy (§8; 008 §8). (source: assumption — cùng quy tắc với tư thế vỗ tay của hạng 2 – 3 trên bục (V26-19))

### Session 2026-11-02 (V26-23 của 008)

Yêu cầu thay đổi của stakeholder (canh, 2026-11-02, nguyên văn; dấu "/" thay cho xuống dòng): "Bỏ phần spec chibi trên card và setting action lúc trước / Giữ spec UI như hiện tại / 1. Chỉ sữa card hạng của tối nằm yên ở dưới không cần fixied / 2. Các nhân và chibi và bụp trao giải thiết kế sao cho không gian rộng rãi xíu bố chí các nhân vật đứng dưới hợp để tránh bị che lẫn nhau , để có thể show được rõ trang phục của họ" (008 §12 Session 2026-11-02 (V26-23 …)). Phiên chạy không tương tác (headless): cách hiểu của phiên chính và mọi điểm chưa rõ được ghi là giả định để stakeholder sửa khi duyệt. Khôi phục câu chữ V26-19 (giữ mã) của AC-2.5, AC-16.1, AC-17.1, AC-17.4, NFR-10, US-10; bỏ AC-16.9, AC-16.10 (mã không dùng lại); §1, §7 – §11 trở lại V26-19 và cập nhật. Quyết định V26-23 trong `docs/steering/decisions.md`.

- Q: "Bỏ … setting action lúc trước" áp vào 011 thế nào? → A: Bỏ nhóm "Động tác" (V26-21) khỏi khu "Nhân vật của tôi" và khỏi danh mục nhân vật (§7); hình xem trước, lưu, kiểm tra khi lưu và văn bản thay thế trở lại như V26-19 (AC-16.1, AC-17.1, AC-17.4, NFR-10; AC-16.9, AC-16.10 bỏ). (source: user canh "Bỏ phần spec chibi trên card và setting action lúc trước")
- Q: "Giữ spec UI như hiện tại" nghĩa là gì cho 011? → A: Spec mô tả đúng giao diện đang chạy: khu "Nhân vật của tôi" của V26-19 (nhóm "Động tác" chưa từng được xây dựng) và S09 của 008 theo V26-19 — mọi HV trong N là nhân vật quanh bục, "Điểm của tôi" là phân đoạn của S09, không có S21 — nên AC-2.5 trở lại "S10, S12, S01, S02 và S09". (source: assumption — cách hiểu của phiên chính (orchestrator) 2026-11-02, đối chiếu với code đang chạy; stakeholder sửa khi duyệt)
- Q: Nhân vật HV đã lưu có bị ảnh hưởng không? → A: Không; nhân vật đã lưu chỉ gồm các nhóm của V26-19 vì "Động tác" chưa từng được xây dựng, nên không có gì phải chuyển đổi. (source: assumption — theo phiên chính: phần động tác của V26-21 chưa được xây dựng)

### Session 2026-11-02 (V26-25 trang bị phải mua, hộp "Nhân vật của tôi")

Yêu cầu của stakeholder (canh, 2026-11-02, nguyên văn ở 017 §12 Session 2026-11-02 (V26-25 tạo module)); phần về 011: "bên cá nhân khi vào chỉ có nhân vật chibi base nam/nữ, màu da, tóc. Còn các trang bị phải vào store mua bằng xu khi chơi game. Và bên trang cá nhân sẽ có button là nhân vật của tôi. Bấm vào sẽ mở modal xuất hiện gồm các trang bị, phụ kiện của mình mua bên dưới và góc trên là nhân vật chibi 3d, và sẽ click vào từng ô trang bị để mặc cho nhân vật. Và nhân vật có chuyển động. Và bên ngoài giao diện trang cá nhân vẫn giữ nhân vật chibi gốc phải, nhưng chỉ là nhân vật 3d có chuyển động, nhưng k có setting." Phiên không hỏi trực tiếp được stakeholder: ba câu hỏi ảnh hưởng lớn nhất để ở §11 (Q-3 – Q-5), các điểm còn lại là giả định dưới đây. Viết lại (giữ mã) AC-16.1 – AC-16.8, AC-17.1, AC-17.2, AC-17.4, AC-17.6, AC-17.8, AC-17.9, AC-18.1, NFR-9 – NFR-11, US-10; thêm AC-16.11 – AC-16.19, AC-17.10, AC-18.5, REQ-19 (AC-19.1, AC-19.2); §1 – §3, §7 – §11 cập nhật. Không đánh số lại; không AC nào bị bỏ. Spec trở lại `draft` vì có câu hỏi mở. Quyết định V26-25 trong `docs/steering/decisions.md`.

- Q: 011 có bị thay bởi module trò chơi không? → A: Không; 011 được sửa: khu "Nhân vật của tôi" trên S10 chỉ hiển thị, nút "Nhân vật của tôi" mở hộp mặc trang bị; 017 sở hữu xu, Cửa hàng và trang bị sở hữu (source: stakeholder — D1 của V26-25, qua orchestrator)
- Q: Khu nhân vật trên S10 còn gì? → A: Hình 3D của nhân vật đã lưu (hoặc mặc định) lặp một chuyển động chờ, dòng "Bạn cùng lớp sẽ thấy nhân vật này trên bảng xếp hạng." và nút "Nhân vật của tôi"; không có lựa chọn, xoay hay lưu (AC-16.1) (source: user canh "bên ngoài … chỉ là nhân vật 3d có chuyển động, nhưng k có setting"; không xoay trên S10: assumption — xoay là một thao tác, giữ khu này thuần hiển thị)
- Q: Hộp "Nhân vật của tôi" gồm gì? → A: Hình xem trước 3D có chuyển động ở trên; phần "Cơ bản" (Nam / Nữ, Màu da, Tóc + Màu tóc) và phần "Trang bị của tôi" (lưới ô món đã sở hữu, theo nhóm) ở dưới; "Lưu", "Hủy thay đổi", "Đặt lại mặc định", "Đến Cửa hàng", "Đóng" (AC-16.11, AC-16.12) (source: user canh "modal … trang bị, phụ kiện của mình mua bên dưới và góc trên là nhân vật chibi 3d"; phần "Cơ bản" trong cùng hộp: assumption — nhân vật gốc, màu da, tóc cần một chỗ chọn mà khu S10 không còn lựa chọn)
- Q: Chạm ô trang bị là mặc ngay và lưu luôn? → A: Chạm ô chưa mặc → mặc (thay món cùng nhóm); chạm ô đang mặc → bỏ ra; chỉ lưu khi bấm "Lưu" như trước (AC-16.13, AC-16.14, AC-17.1) (source: user canh "click vào từng ô trang bị để mặc"; bỏ ra bằng chạm lại và giữ nút "Lưu": assumption — giữ quy tắc đã duyệt ở V26-19, tránh đổi nhân vật trên S09 ngoài ý muốn)
- Q: Hộp hiển thị thế nào trên điện thoại / máy tính? → A: Toàn màn hình dưới 1024 px, hộp thoại giữa màn hình từ 1024 px; hình xem trước luôn nhìn thấy khi cuộn (AC-16.17) (source: assumption — điện thoại 390 px không đủ chỗ cho hộp thoại nổi; cùng mốc 1024 px của V26-1)
- Q: Màu da gồm những màu nào, nhân vật cũ thì sao? → A: 6 màu: Trắng hồng · Sáng · Vàng nhạt · Bánh mật · Nâu · Nâu đậm; mặc định "Sáng" (màu đang vẽ) cho nhân vật mặc định, hai bộ khởi đầu và mọi nhân vật đã lưu trước V26-25 (§7, AC-19.2) (source: user canh "màu da"; danh sách và mặc định: assumption — dải màu da phổ biến, ≤ 8 lựa chọn như bảng màu khác, không làm đổi nhân vật đang hiển thị)
- Q: Món nào miễn phí, món nào phải mua? → A: Miễn phí: nhân vật gốc, màu da, tóc, màu tóc và trang phục cơ bản (Áo phông, Quần short, Giày thể thao, Nón "Không", Phụ kiện "Không"); phải mua: 22 món còn lại của danh mục [thay thế V26-28: 28 món] (§7; giá ở 017 §7) (source: user canh "chỉ có nhân vật chibi base nam/nữ, màu da, tóc. Còn các trang bị phải vào store mua"; trang phục cơ bản: Q-4 — nhân vật cần mặc gì đó khi chưa mua)
- Q: Bộ khởi đầu Nữ có Nơ cài tóc và Váy ngắn — nay phải mua? → A: Bộ khởi đầu Nữ bỏ hai món đó (không nón, Quần short · Đỏ) (§7) (source: assumption — bộ khởi đầu chỉ gồm phần miễn phí, nếu không chọn "Nữ" là được tặng món)
- Q: "Đặt lại mặc định" có làm mất trang bị đã mua? → A: Không; chỉ xóa nhân vật đã lưu (AC-17.2) (source: assumption — trang bị mua bằng xu là của HV vĩnh viễn (017 AC-11.1))
- Q: Lưu nhân vật có món chưa sở hữu? → A: Từ chối toàn bộ như mọi lựa chọn không hợp lệ (AC-17.4) (source: assumption — Hiến chương V; không có cách mặc món chưa mua)
- Q: Ai thấy trang bị và xu? → A: Chỉ chính HV thấy danh sách trang bị và số xu; bạn cùng lớp chỉ thấy món HV đang mặc trên S09 (AC-18.5) (source: stakeholder — D2 của V26-25 (dữ liệu trò chơi riêng tư))

### Session 2026-11-02

Trả lời của người dùng (canh, 2026-11-02, qua orchestrator): "Về spec thì bạn cứ làm cảm thấy tốt nhất" → chấp nhận đề
xuất cho Q-3, Q-4, Q-5; thêm các món đắt nhất Cửa hàng "Áo dài Việt Nam, Nón lá, phụ kiện cầm cây cờ Việt Nam, tấm bằng có
chữ "HSK9", Thanh kiếm, Đầm búp bê xòe, Vương miện"; GV đặt giá xu các món (thuộc 017, T28). Sửa AC-16.5, AC-16.12,
AC-16.14, AC-17.4, AC-19.1, NFR-10; thêm AC-16.20, AC-16.21; §7, §8, §10, §11 cập nhật. Không đánh số lại; không AC nào bị
bỏ. Quyết định V26-28 trong `docs/steering/decisions.md`.

- Q: Q-3 — món nay phải mua đang có trên nhân vật đã lưu? → A: Tặng làm "Quà chuyển đổi", nhân vật không đổi (AC-19.1) (source: user: chấp nhận đề xuất)
- Q: Q-4 — nhân vật mặc gì khi không mặc món mua? → A: Trang phục cơ bản miễn phí: Áo phông, Quần short, Giày thể thao, Nón / Bộ trang phục / Phụ kiện "Không" (§7) (source: user: chấp nhận đề xuất)
- [thay thế 2026-11-03 V26-33 — chỉ màu da, màu tóc chọn được] Q: Q-5 — màu theo món? → A: Mua áo, quần / váy hoặc bộ trang phục mở khóa cả 8 màu, đổi miễn phí trong hộp (AC-16.5) (source: user: chấp nhận đề xuất)
- Q: Các món Cao cấp nằm ở nhóm nào? → A: Vương miện (chuyển sang hạng Cao cấp), Nón lá → "Nón"; Cờ Việt Nam, Thanh kiếm, Tấm bằng "HSK9" → "Phụ kiện" (đồ cầm tay, vẫn một phụ kiện); Áo dài Việt Nam, Đầm búp bê xòe → nhóm mới "Bộ trang phục" (§7) (source: user — danh sách món; cách xếp nhóm: assumption — áo dài và đầm là trang phục liền thân, nón lá là nón, cờ / kiếm / bằng là đồ cầm tay như Gậy phép thuật)
- Q: Mặc "Bộ trang phục" thế nào? → A: Mặc một bộ thay cả áo và quần / váy; chọn một áo hay quần / váy thì bỏ bộ, nhóm còn lại về trang phục cơ bản; bỏ bộ thì cả hai nhóm về trang phục cơ bản; lưu bộ cùng áo / quần / váy mua bị từ chối (AC-16.14, AC-16.20, AC-16.21, AC-17.4) (source: assumption — giữ quy tắc "một món mỗi nhóm" dễ hiểu và kiểm thử được; không có trạng thái mặc chồng vô lý)
- [thay thế 2026-11-03 V26-33 — mọi món màu nguyên bản] Q: Màu của món Cao cấp? → A: Bộ trang phục có bảng 8 màu (như áo, quần / váy); Nón lá, Vương miện, Cờ Việt Nam (nền đỏ sao vàng), Thanh kiếm, Tấm bằng "HSK9" màu cố định (§7) (source: assumption — quy tắc màu hiện có: chỉ đồ may mặc có bảng màu; cờ phải đúng màu)
- [một phần thay thế 2026-11-03 V26-33 — dấu ngôi sao trên ô, "Cao cấp" trong tên đọc được (AC-16.27)] Q: Nhãn "Cao cấp" hiện ở đâu trong 011? → A: Trên ô của món trong "Trang bị của tôi" (AC-16.12); không hiện cho bạn cùng lớp (source: assumption — HV nhận ra món quý mình đã mua; giữ riêng tư dữ liệu mua sắm (AC-18.5))
- Q: Bộ khởi đầu và nhân vật mặc định có bộ trang phục không? → A: Không ("Bộ trang phục: Không") (§7) (source: assumption — bộ khởi đầu chỉ gồm phần miễn phí)

### Session 2026-11-02 (V26-27 của 006 — nhân vật cổ vũ trên S08)

Yêu cầu người dùng (canh, 2026-11-02, nguyên văn ở 006 §12 Session 2026-11-02 (V26-27)): "Trong phần bài thi thì cũng có 1
nhân vật chibi đứng kế bên thời gian đếm giờ nhảy cỗ vũ". Sửa AC-18.1 (thêm S08 cho chính HV) và §10. Không đánh số lại; không
AC nào bị bỏ. Quyết định V26-27 trong `docs/steering/decisions.md`.

- Q: Nhân vật của HV có được hiện trên S08 (Làm bài thi) của 006? → A: Có, chỉ cho chính HV đó khi đang làm bài thi — nhân vật
  đã lưu hoặc nhân vật mặc định, giống trên S09; bạn cùng lớp và GV không thấy qua S08 (AC-18.1) (source: assumption —
  orchestrator đề xuất cho V26-27; chỉ chính HV thấy nên quy tắc riêng tư của AC-18.1 không nới cho ai khác)

### Session 2026-11-02 (V26-31 sau /sdd-analyze)

Trả lời của người dùng (canh, 2026-11-02, cho các phát hiện của `analysis.md` 2026-11-02, qua orchestrator): sửa F1, F2,
F3, F8, F9, F13 ở phía spec. Sửa AC-16.7, AC-16.11, NFR-9, NFR-10; §8, §11 cập nhật; hai đoạn lịch sử "22 món" được đánh
dấu. Không đánh số lại; không AC nào bị bỏ hay thêm. Quyết định V26-31 trong `docs/steering/decisions.md`.

- Q: F1 — NFR-9 đo "Trang bị của tôi" với bao nhiêu ô? → A: Tới 28 ô — đúng số món phải mua sau V26-28 (§7: 21 món thường + 7 món Cao cấp) (NFR-9) (source: user canh)
- Q: F2 — "22 món phải mua" ở ghi chú V26-25 và §12 V26-25? → A: Giữ làm lịch sử, đánh dấu "[thay thế V26-28: 28 món]"; spec.html (tóm tắt, Key Entities) ghi 28 món (source: user canh)
- Q: F3 — §8 còn "chờ Q-3", "chờ Q-5"? → A: Bỏ; Q-3 – Q-5 đã đóng ở V26-28 (§11) (source: user canh)
- [thay thế 2026-11-03 V26-33 — không còn bảng màu trang phục] Q: F8 — bảng màu áo, quần / váy, bộ trang phục nằm ở đâu trong hộp? → A: Trong phần "Cơ bản", sau "Màu tóc": "Màu áo" và "Màu quần / váy", hoặc "Màu bộ trang phục" khi đang mặc một bộ trang phục — nên đổi được màu của trang phục cơ bản cả khi chưa có trang bị nào (AC-16.11, AC-16.5) (source: user canh — khớp AC-16.5 và cách hiểu 2 của plan §8)
- [thay thế 2026-11-03 V26-33 — không còn màu trang phục] Q: F9 — màu áo, quần / váy bị che dưới bộ trang phục đang mặc có tính là "thay đổi chưa lưu"? → A: Không; màu không nhìn thấy trên nhân vật (màu áo, màu quần / váy khi đang mặc bộ trang phục; màu bộ trang phục khi không mặc bộ nào) không bật "Lưu", "Hủy thay đổi" hay dòng "Có thay đổi chưa lưu" (AC-16.7, §8) (source: assumption — quyết định của người dùng cho F9 theo hướng "so sánh bỏ qua màu bị che"; HV chỉ được hỏi lưu khi thấy khác biệt trên hình xem trước; phần "màu bộ trang phục khi không mặc bộ nào" theo cùng nguyên tắc và khớp cách hiểu 1 của plan §8)
- Q: F13 — giảm chuyển động nhắc lại ở cả AC-16.16 và NFR-10? → A: NFR-10 dẫn chiếu AC-16.16, không nhắc lại câu chữ (source: user canh)

### Session 2026-11-03

Yêu cầu thay đổi của người dùng (canh, 2026-11-03, nguyên văn, qua orchestrator): "phần color setting nhân vật chibi chỉ có
cho màu da + màu tóc; không có change color cho phụ kiện quần áo (mặc định là nguyên bản mua từ cửa hàng)"; về "kho trang
bị của nhân vật, setting mặc trang bị": lưới ô vuông nhỏ đặt cạnh nhau, mỗi ô một món, lọc theo giới tính của nhân vật
(cùng phần của 017 ở 017 §12 Session 2026-11-03). Người dùng đã quyết định các điểm có nguồn "user"; các điểm còn lại là
giả định để người duyệt sửa. Thay (bỏ, mã không dùng lại) AC-16.5, AC-16.12; sửa US-10, AC-16.4, AC-16.7, AC-16.11,
AC-16.20, AC-17.1, AC-17.4, NFR-9, NFR-10, tên REQ-19; thêm AC-16.22 – AC-16.29, AC-19.3, AC-19.4; §1, §7 – §11 cập nhật.
Không đánh số lại. Quyết định V26-33 trong `docs/steering/decisions.md`.

- Q: Màu nào HV còn chọn được? → A: Chỉ màu da và màu tóc; bỏ bảng "Màu áo", "Màu quần / váy", "Màu bộ trang phục" và mọi màu món khác (AC-16.22) (source: user)
- Q: Món được vẽ màu gì? → A: Màu nguyên bản cố định của món như khi bán ở Cửa hàng, kể cả trang phục cơ bản Áo phông, Quần short, Giày thể thao, ở mọi nơi nhân vật xuất hiện (AC-16.23, §7) (source: user)
- Q: Nhân vật đã lưu có màu áo / quần / bộ trang phục? → A: Màu đó bị bỏ qua từ nay — không vẽ, không hiển thị; trường dữ liệu được giữ để tương thích (ADR-0011); không tạo "Có thay đổi chưa lưu", không buộc lưu lại (AC-19.3) (source: user)
- Q: Yêu cầu lưu vẫn gửi màu trang phục (ví dụ thiết bị còn chạy phiên bản cũ) thì sao? → A: Màu bị bỏ qua, yêu cầu không bị từ chối vì nó (AC-19.3, AC-17.4, §8) (source: assumption — sau khi phát hành, trình duyệt có thể còn chạy bản cũ vài phút / giờ; từ chối toàn bộ sẽ làm HV không lưu được nhân vật mà không biết lý do)
- Q: "Trang bị của tôi" trông thế nào? → A: Lưới ô vuông nhỏ cùng kích thước đặt liền nhau, mỗi ô một món, chỉ có hình; tên đọc được bằng trình đọc màn hình và hiện khi ô có tiêu điểm; chạm ô để mặc / bỏ như trước (AC-16.24, AC-16.27, AC-16.13, AC-16.14) (source: user)
- Q: Kích thước ô và dấu trên ô? → A: Cạnh 64–80 px, ít nhất 4 ô mỗi hàng ở 360 px; vẫn xếp theo nhóm rồi thứ tự danh mục (không có tiêu đề nhóm bắt buộc); "Cao cấp" là huy hiệu ngôi sao, "Đang mặc" là viền nổi bật kèm dấu chọn, cả hai có trong tên đọc được; tên hiện thành nhãn nổi khi tiêu điểm hoặc rê chuột (AC-16.24, AC-16.27) (source: assumption — "ô vuông nhỏ" đo được và vẫn ≥ 44×44 px của NFR-10; ô 64 px không đủ chỗ cho chữ "Cao cấp" / "Đang mặc" dễ đọc nên dùng dấu hình + tên đọc được; giữ thứ tự nhóm để HV quen)
- Q: Lọc theo giới tính thế nào? → A: Nhân vật Nam → món "Nam" + "Chung"; Nữ → món "Nữ" + "Chung"; món của giới tính kia không bao giờ xuất hiện (AC-16.25) (source: user)
- Q: Đổi Nữ → Nam (hoặc ngược lại) khi đang mặc món của giới tính kia? → A: Các món đó tự được bỏ ra (vẫn sở hữu), nhóm về món cơ bản miễn phí; đổi về thì chúng hiện lại trong lưới nhưng không tự mặc lại (AC-16.26) (source: user)
- Q: HV có được báo món nào bị bỏ? → A: Có, một dòng "Đã bỏ trang bị chỉ dành cho {Nam | Nữ}: {tên các món}." (AC-16.26) (source: assumption — món biến mất khỏi hình mà không giải thích dễ bị hiểu là lỗi; dòng chữ cũng được trình đọc màn hình đọc)
- Q: Có món nhưng không món nào hợp giới tính đang chọn? → A: "Bạn chưa có trang bị nào cho nhân vật {Nam | Nữ}. Mua thêm ở Cửa hàng." + "Đến Cửa hàng" (AC-16.28) (source: assumption — khác trường hợp chưa có món nào (AC-16.15) để HV không nghĩ món đã mua bị mất)
- Q: Nhân vật mặc định (chưa chọn Nam / Nữ) thấy gì trong lưới? → A: Mọi món sở hữu (mọi giới tính), không chọn được cho tới khi chọn "Nam" / "Nữ" (AC-16.29, AC-16.2) (source: assumption — nhân vật mặc định không có giới tính nên không có gì để lọc; HV vẫn thấy mình đã có gì, như quy tắc "không tùy chỉnh nhân vật mặc định" đã duyệt)
- Q: Nhân vật đã lưu trước V26-33 là Nam nhưng đang mặc món nay là "Nữ" (ví dụ Vương miện)? → A: Hiển thị ở mọi nơi như đã bỏ món đó (nhóm về cơ bản), món vẫn sở hữu, không "Có thay đổi chưa lưu"; lần lưu kế tiếp lưu như đang hiển thị (AC-19.4) (source: assumption — áp dụng nhất quán quyết định "món chỉ dành cho Nữ không bao giờ xuất hiện trên nhân vật Nam"; HV mặc lại được bằng cách chọn "Nữ"; không mất xu hay món)
- Q: Lưu nhân vật Nam mặc món "Nữ" bằng yêu cầu sửa tay? → A: Từ chối toàn bộ như mọi lựa chọn không hợp lệ (AC-17.4) (source: assumption — Hiến chương V; giữ quy tắc lọc ở cả phía hệ thống)
- Q: Danh mục có thêm gì? → A: 6 món "Nam" của 017 — Mũ phớt, Áo vest, Áo đấu bóng đá, Cà vạt, Giày đá bóng, Áo dài khăn đóng (Cao cấp, Bộ trang phục); 34 món phải mua; khăn đóng nhường chỗ cho nón khi nhân vật đội nón (§7) (source: user — danh sách món; tên cuối cùng, nhóm và quy tắc khăn đóng: assumption, xem 017 §12 Session 2026-11-03)
- Q: Đồ cầm tay bị đầu che? → A: Gậy phép thuật, Cờ Việt Nam, Thanh kiếm, Tấm bằng "HSK9" được vẽ nghiêng ra ngoài thân (§7, ghi chú trình bày, không có AC) (source: user — sửa vẽ đang được làm trong code)

### Session 2026-12-09 (V26-105)

Yêu cầu của chủ sản phẩm (canh, 2026-12-09, nguyên văn — decisions.md V26-105): «hiện tại khi ở bên ngoài trang chính ngoài
tab giải trí thì trên góc phải trên cùng có icon giỏ hàng và bấm vào là sẽ đi tới giỏ hàng, và ở phần setting chibi cá nhân
phần trang bị cũng vậy, giờ tôi muốn là bỏ icon giỏ hàng đi, và ở phần cá nhân khi click vào đến cửa hàng để mua trang bị thì
nó sẽ redirect sang map tab giải trí và đi lại vị trí cửa hàng». Phiên không hỏi lại (headless, orchestrator → product-analyst);
chi tiết là giả định. Sửa (giữ mã) AC-16.18; §8, §10, §11 cập nhật. Không thêm, không bỏ AC; không đánh số lại.

- Q: "Đến Cửa hàng" của hộp "Nhân vật của tôi" giờ làm gì? → A: Sau khi xử lý thay đổi chưa lưu (AC-17.6), đóng hộp, mở bản đồ S26 "Giải trí" và cho nhân vật của HV đi tới cửa công trình "Cửa hàng" như dòng "Cửa hàng" của "Chỉ đường" (AC-16.18, 019 REQ-17); không mở S24 (source: user canh «redirect sang map tab giải trí và đi lại vị trí cửa hàng»)
- Q: Áp dụng cho nút "Đến Cửa hàng" nào? → A: Cả ba chỗ có nút này trong hộp — hàng nút của hộp (AC-16.11) và dòng mời khi chưa có trang bị (AC-16.15) hay chưa có trang bị hợp nhân vật gốc (AC-16.28); tên nút và dòng chữ không đổi (source: assumption — product-analyst, V26-105: cùng một hành động; «phần cá nhân khi click vào đến cửa hàng»)
- Q: Tới cửa "Cửa hàng" có tự mở S24? → A: Không — nhân vật dừng trước cửa như khi dùng "Chỉ đường"; HV chạm công trình một lần nữa để mở S24 (019 REQ-17, AC-15.3, AC-12.6). Chủ sản phẩm sửa được khi duyệt lại (source: assumption — product-analyst, V26-105)
- Q: Quay về hộp "Nhân vật của tôi" thế nào? → A: "Quay lại" của S26 (mở từ "Đến Cửa hàng") đưa HV về S10 với hộp "Nhân vật của tôi" đang mở và nhân vật đã lưu là nhân vật đang chọn — như "Quay lại" của S24 trước V26-105 (017 AC-17.4 cũ) (source: assumption — product-analyst, V26-105: giữ lối trở về đã duyệt; HV mua món ở S24 rồi quay về để mặc)
- Q: Câu chữ "mua trang bị ở Cửa hàng" trong AC-16.15, AC-16.28 có phải đổi? → A: Không — Cửa hàng vẫn là nơi mua; chỉ đường tới đó đổi (source: assumption — product-analyst, V26-105)

### Session 2026-12-09 (V26-106)

Yêu cầu của chủ dự án (canh, 2026-12-09, nguyên văn — decisions.md V26-106): «Hiện tại có kênh chat thế giới. Thì tôi muốn
có thêm 1 tính năng nữa: Khi di chuyển trong thành phố lại gần một [người] đó click popup thông tin cá nhân của họ ở trang
setting cá nhân. Như tên, đang học lớp nào, avt của họ ... nói chung là như hiện trang profile của họ trên một popup có style
giống với daily Mission, và có một button chat, khi click vào thì mở đoạn chat cá nhân giữa 2 người.» và «Code trước luôn
k cần duyệt spec». Hộp "Hồ sơ" thuộc 020 (REQ-16); phiên này chỉ ghi tác động lên 011. Phiên không hỏi lại (headless,
orchestrator → product-analyst); chi tiết là giả định. Sửa (giữ mã) AC-8.3, AC-14.2, AC-18.1; §1, §10, §11 cập nhật. Không
thêm, không bỏ AC; không đánh số lại.

- Q: "Thông tin cá nhân … như hiện trang profile" gồm gì? → A: Ảnh bìa, ảnh đại diện, Họ tên và dòng lớp "Đang học: …" — đúng phần đầu trang S10 (AC-15.3, AC-7.2, AC-7.3); không giới thiệu, sở thích, tiến độ, điểm, hạng hay trang bị (020 AC-16.3, AC-16.4) (source: user canh «tên, đang học lớp nào, avt»; phạm vi: assumption — product-analyst, theo lời giao của orchestrator)
- Q: Ai được xem ảnh hồ sơ? → A: Thêm vào AC-14.2: HV khác của cùng workspace trong lúc cả hai cùng ở trong thành phố S26; hết khi một trong hai rời thành phố; AC-14.3 vẫn chặn địa chỉ ảnh với người ngoài nhóm (source: assumption — product-analyst, theo mã đang viết: quyền xem ảnh gắn với việc cùng ở trong thành phố)
- Q: Dòng lớp có lộ tên lớp không chung? → A: Có — tên các lớp Đang học hiện trong hộp "Hồ sơ" cho HV không có lớp học chung; S12 vẫn không hiện lớp không chung (AC-8.3 thêm dẫn chiếu); lớp đã kết thúc không hiện (source: user canh «đang học lớp nào»; giới hạn: assumption — product-analyst)
- Q: HV có tự ẩn hồ sơ khỏi thành phố được không? → A: Không trong lần đổi này — như Q-2 (AC-8.2); "Chặn" của 020 vẫn dùng được (source: assumption — product-analyst)
- Q: AC-18.1 có phải sửa? → A: Có, để ghi nhận điều 020 (V26-46) đã làm: HV khác cùng workspace thấy nhân vật như đang mặc trên S26 trong lúc cả hai ở trong thành phố; hộp "Hồ sơ" không vẽ thêm nhân vật (source: assumption — product-analyst)
