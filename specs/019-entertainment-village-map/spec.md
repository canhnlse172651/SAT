---
id: 019
slug: entertainment-village-map
title: Giải trí — bản đồ thành phố 3D và sảnh chờ
status: implementing
branch: feat/019-entertainment-village-map
created: 2026-11-04
updated: 2026-11-06
approved_by: canh
approved_at: 2026-11-06
reopened_reason: V26-50: Khu trò chơi destination, light menu edge, no scrollbar, sharper icons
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
| Chạy mượt trên điện thoại tầm trung | Trung vị khung hình/giây của bản đồ 3D trên thiết bị tham chiếu của 017 | ≥ 30 (NFR-2) |
| Sắc nét | Tỷ lệ lần thử trên màn hình có tỷ lệ điểm ảnh ≥ 2 mà bản đồ được vẽ ở độ phân giải 2 × kích thước cửa sổ | 100% (NFR-9) |
| Không ai bị loại | Tỷ lệ chức năng của S26 / S27 dùng được bằng bàn phím, trình đọc màn hình và bản 2D | 100% (NFR-6, AC-11.1 – AC-11.4) |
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
  - Independent test: HV Trần Minh Anh (500 xu) chạm "Giải trí" → S26 toàn cửa sổ, không có thanh tab; nhân vật của Minh
    Anh ở giữa màn hình, đứng ở quảng trường có đài phun nước giữa công viên trung tâm, ở mức phóng to 50 %; "Phóng to" và
    "Thu nhỏ" đều bật; góc trên bên phải "500 xu" và "Lịch sử xu"; thu nhỏ hết cỡ → thấy toàn bộ bản đồ: thị trấn đường
    phố lát đá, công viên rộng nhất bản đồ (hồ có cầu gỗ, chòi nghỉ mát, nhiều cây, bồn hoa), nhà nhiều kiểu khác nhau
    khắp các dãy phố, đèn đường, bãi cỏ quanh thị trấn và bìa rừng bao quanh ở cả bốn phía; phía bắc công viên là lô
    "Khu trò chơi" có cổng biển hiệu, trong đó các tòa nhà
    "Chạy cùng chibi", "AI là triệu phú" và 3 tòa nhà "Sắp ra mắt"; "Cửa hàng" là cửa hiệu ngay phía tây lô; tên lơ lửng
    trên từng tòa, không tên nào đè lên tên khác; "Quay lại" → về màn hình trước.
- US-2 (P1): Là HV, tôi muốn chọn một trò chơi trên bản đồ, thấy màn hình đang tải rồi vào sảnh chờ có nhân vật của tôi,
  chỉnh cài đặt và bấm "Vào chơi", để bắt đầu chơi đúng cách tôi muốn.
  - Why this priority: lõi của yêu cầu; nối bản đồ với trò chơi.
  - Independent test: S26 → chạm "Chạy cùng chibi" → "Đang tải Chạy cùng chibi…" → S27: bên trái nhân vật của Minh Anh
    đứng đung đưa, bên phải "Chạy cùng chibi", mô tả, "500 xu", "Cấp HSK", "Chế độ chơi", "Âm thanh", "Vào chơi" → chọn
    "HSK 2", "Chế độ đơn giản" → "Vào chơi" → S23 Chế độ đơn giản HSK 2. Làm lại với "AI là triệu phú" → "Vào chơi" →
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
  mọi chức năng của bản đồ và sảnh chờ mà không cần hình 3D.
  - Why this priority: không loại HV nào; 3D là trang trí.
  - Independent test: trình duyệt tắt 3D → S26 hiển thị "Thiết bị của bạn không hiển thị được bản đồ 3D. Bạn vẫn dùng được
    đầy đủ." và lưới thẻ các công trình; Tab tới "AI là triệu phú", Enter → sảnh chờ với nhân vật 2D → "Vào chơi". Bản 3D
    với bàn phím: Tab tới "Cửa hàng" trong danh sách tương đương, Enter → S24 mở ngay, nhân vật không đi.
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
  chơi gộp thành "Khu trò chơi" — V26-50).
  - Why this priority: yêu cầu trực tiếp của người dùng; từ V26-48 góc nhìn đầu không còn thấy mọi công trình, "Chỉ đường"
    là lối nhanh nhất tới chúng (từ V26-50 tới các trò chơi qua điểm đến "Khu trò chơi").
  - Independent test: S26 → nút tròn biểu tượng bản đồ "Chỉ đường" trong cột nút ở góc dưới bên phải → một menu dọc
    trong suốt mở ngay cạnh nút, viền ngoài xám nhạt, không tiêu đề, không nút "Đóng", không mô tả, không thanh cuộn: 5
    dòng, mỗi dòng một biểu tượng 3D nét của địa điểm và tên ngắn "Khu trò chơi", "Cửa hàng", "Quảng trường", "Hồ và cầu
    gỗ", "Chòi nghỉ mát", không ổ khóa hay nhãn nào; biểu tượng "Khu trò chơi" cho thấy cổng vòm có biển hiệu và các tòa
    nhà trò chơi phía sau, biểu tượng "Hồ và cầu gỗ" cho thấy hồ hoa súng và cầu gỗ như trên bản đồ, không có nhân vật
    nào → chọn "Khu trò chơi" → menu đóng, dấu đích ở giữa cổng vòm, không tòa nhà nào được làm nổi bật, nhân vật đi tới,
    góc nhìn đi theo; tới nơi không mở gì → chạm "AI là triệu phú" trong lô → nhân vật đi tới cửa rồi "Đang tải AI là
    triệu phú…". Mở lại menu, chọn "Cửa hàng" → dấu đích trước cửa, Cửa hàng được làm nổi bật, tới nơi nhân vật quay mặt
    về cửa, S24 không mở → chạm Cửa hàng → S24 ngay. Ở 390 px vẫn là menu cạnh nút (không trượt từ cạnh dưới), đủ 5 dòng,
    không cuộn. Bàn phím: Tab tới "Chỉ đường", Enter → tiêu điểm ở "Khu trò chơi", mũi tên lên → "Chòi nghỉ mát" (quay
    vòng), Home → "Khu trò chơi", mũi tên xuống tới "Hồ và cầu gỗ", Enter → nhân vật đi tới giữa cầu gỗ; mở lại, Escape →
    menu đóng, tiêu điểm về "Chỉ đường"; mở lại, Tab → menu đóng, tiêu điểm sang phần tử kế tiếp. Ngay khi S26 mở chọn
    "Quảng trường" → menu đóng, nhân vật không đi.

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

<!-- Story: US-1, US-6 · Priority: P1 · Screens: S13 (012), S22 (017), S26, S27 -->

- AC-3.1: WHEN HV chọn thẻ "Trò chơi" trên S13 "Tự học" THE SYSTEM SHALL mở S26 "Giải trí" theo AC-1.2.
- AC-3.2: WHEN bất kỳ lối nào khác mở S22 "Trò chơi" — "Về Trò chơi" trên bảng "Kết thúc lượt" (017), "Thoát" hoặc "Về Trò chơi" trên S25 (018), "Quay lại" của S24 khi S24 được mở trực tiếp (017), đường dẫn trực tiếp hay đã lưu tới S22 — THE SYSTEM SHALL mở S26 thay cho S22.
- AC-3.3: THE SYSTEM SHALL không còn hiển thị trang S22 cho HV và cung cấp mọi chức năng của S22 ở chỗ mới: số dư và "Lịch sử xu" trên S26 (REQ-6), Cửa hàng là công trình trên S26 (AC-7.4), "Cấp HSK", "Hôm nay: {x}/{giới hạn} xu", "Kỷ lục", "Cách chơi", "Chơi" và "Chế độ đơn giản" trên sảnh chờ của trò chạy (REQ-9), lối vào và nhãn "Đang chơi dở" của AI là triệu phú trên S26 (AC-4.4) và sảnh chờ của nó (REQ-10).

### REQ-4: City map — Bản đồ thành phố (S26)

<!-- Story: US-1, US-6 · Priority: P1 · Screens: S26 · Sửa 2026-11-05 (V26-45): AC-4.1 – AC-4.3 từ làng sang phố · Sửa 2026-11-05 (V26-47): AC-4.1 công viên trung tâm, nhà nhiều kiểu, Khu trò chơi; AC-4.2 công trình trong Khu trò chơi, Cửa hàng ngoài lô; thêm AC-4.6 tên lơ lửng không chồng nhau · Sửa 2026-11-05 (V26-48): AC-4.1 bãi cỏ quanh thị trấn và bìa rừng bao quanh bản đồ; AC-4.3 góc nhìn ban đầu = nhân vật ở giữa, mức phóng to 50 %, không phải mức nhỏ nhất -->

- AC-4.1: WHILE S26 đang mở trên thiết bị hiển thị được hình 3D THE SYSTEM SHALL hiển thị toàn cửa sổ một bản đồ 3D hình thị trấn theo phong cách đường phố, nhìn chéo từ trên xuống, gồm mọi thành phần tối thiểu của "Bản đồ thành phố" (§7) — lưới đường phố lát đá có vỉa hè và vạch qua đường; ở giữa thị trấn một công viên trung tâm rộng bằng 4 ô phố (2 × 2), không có con phố nào cắt qua, có quảng trường với đài phun nước ở chính giữa, lối đi lát đá, bãi cỏ, cây, bồn hoa, hồ có cầu gỗ và chòi nghỉ mát; lô Khu trò chơi có cổng vòm mang biển hiệu (§7); nhà trang trí thuộc ít nhất 8 kiểu khác nhau trải khắp thị trấn; đèn đường, ghế băng và hàng rào cây; bãi cỏ có cây quanh thị trấn và một dải bìa rừng bao quanh toàn bộ bản đồ ở cả bốn phía (§7) — cùng các công trình của bảng "Công trình trên bản đồ" (§7), và không có sông, suối hay đảo cỏ nổi, rừng cây chỉ có ở dải bìa rừng.
- AC-4.2: THE SYSTEM SHALL hiển thị mỗi công trình của bảng "Công trình trên bản đồ" (§7) đúng một lần, là một tòa nhà ở cùng một vị trí trên bản đồ cho mọi HV và mọi workspace — các công trình trò chơi và "Sắp ra mắt" (#1, #2, #4 – #6) đứng chung trong lô Khu trò chơi (§7) với cửa ra vào quay ra sân của lô hoặc ra phố, công trình "Cửa hàng" (#3) là một cửa hiệu bên ngoài lô đó với cửa ra vào quay ra phố — với tên của công trình lơ lửng ngay phía trên nó.
- AC-4.3: WHEN S26 mở THE SYSTEM SHALL hiển thị bản đồ ở góc nhìn ban đầu (§7) mà không cần kéo hay phóng to — nhân vật của HV (REQ-12) ở giữa cửa sổ trong giới hạn của AC-5.1, ở mức phóng to 50 % (§7), tức đúng giữa mức nhỏ nhất và mức lớn nhất của AC-5.2.
- AC-4.4: WHILE HV có một lượt AI là triệu phú đang diễn ra (018) THE SYSTEM SHALL hiển thị nhãn "Đang chơi dở" cạnh tên lơ lửng của công trình "AI là triệu phú" trên S26.
- AC-4.5: WHILE HV đang chọn (di chuột qua trên máy tính) hoặc đặt tiêu điểm vào một công trình THE SYSTEM SHALL làm nổi bật công trình đó bằng một viền hoặc vầng sáng nhìn thấy được.
- AC-4.6: IF ở góc nhìn hiện tại tên lơ lửng của một công trình sẽ chồng lên tên lơ lửng của một công trình khác THEN THE SYSTEM SHALL nâng tên của công trình đứng sau theo thứ tự của bảng "Công trình trên bản đồ" (§7) lên cao hơn cho tới khi không còn chồng, giữ tên đó thẳng phía trên công trình của nó và nối với công trình bằng một đường dọc mảnh, để không hai tên lơ lửng nào chồng lên nhau.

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

<!-- Story: US-2 · Priority: P1 · Screens: S27, S23 (017) -->

- AC-9.1: WHEN sảnh chờ của "Chạy cùng chibi" mở THE SYSTEM SHALL hiển thị thêm dòng "Hôm nay: {x}/{giới hạn} xu", dòng "Kỷ lục: {d} m" (hoặc "Kỷ lục: chưa có"), nút "Cách chơi" (mở bảng "Cách chơi" của 017) và trong "Cài đặt" ô chọn "Cấp HSK" theo đúng quy tắc liệt kê, chọn sẵn và "Chưa đủ từ" của 017 cùng lựa chọn "Chế độ chơi" gồm "3D" và "Chế độ đơn giản".
- AC-9.2: THE SYSTEM SHALL chọn sẵn trong "Chế độ chơi" lựa chọn HV dùng lần trước trên thiết bị đó, hoặc "3D" khi HV chưa chọn lần nào và thiết bị hiển thị được hình 3D.
- AC-9.3: WHEN HV chọn "Vào chơi" trong sảnh chờ của "Chạy cùng chibi" THE SYSTEM SHALL bắt đầu một lượt ở cấp HSK và chế độ đã chọn đúng như nút "Chơi" ("3D") hoặc "Chế độ đơn giản" của 017, mở S23 theo 017 và áp dụng mọi quy tắc bắt đầu lượt của 017.
- AC-9.4: IF thiết bị không hiển thị được hình 3D THEN THE SYSTEM SHALL tắt lựa chọn "3D", chọn sẵn "Chế độ đơn giản" và hiển thị trong sảnh chờ "Thiết bị của bạn không chạy được trò chơi 3D. Hãy dùng Chế độ đơn giản."
- AC-9.5: IF mọi cấp HSK đều có ít hơn số mục từ vựng "Đã xuất bản" tối thiểu của trò chạy (017) THEN THE SYSTEM SHALL tắt "Vào chơi" và hiển thị trong sảnh chờ "Kho tự học chưa có đủ từ vựng để chơi. Hãy quay lại sau."
- AC-9.6: IF hệ thống từ chối bắt đầu lượt theo một quy tắc của 017 (ví dụ quá 120 lượt trong 60 phút) THEN THE SYSTEM SHALL giữ HV ở sảnh chờ với cài đặt đã chọn và hiển thị thông báo từ chối của 017.

### REQ-10: AI là triệu phú lobby — Sảnh chờ AI là triệu phú (018)

<!-- Story: US-2, US-6 · Priority: P1 · Screens: S27, S25 (018) -->

- AC-10.1: THE SYSTEM SHALL hiển thị trong "Cài đặt" của sảnh chờ "AI là triệu phú" chỉ công tắc "Âm thanh" (lựa chọn âm thanh của S25 theo 018) và không hiển thị ô chọn cấp HSK, số xu cược hay thể lệ, vì cấp HSK, thể lệ và đặt cược vẫn ở S25.
- AC-10.2: WHEN HV chọn "Vào chơi" trong sảnh chờ "AI là triệu phú" khi HV không có lượt đang diễn ra THE SYSTEM SHALL mở S25 với bảng "Thể lệ" ở bước 1 như 018 quy định cho lối vào trò chơi.
- AC-10.3: WHILE HV có một lượt AI là triệu phú đang diễn ra THE SYSTEM SHALL hiển thị trong sảnh chờ "AI là triệu phú" dòng "Bạn có một lượt đang chơi dở."
- AC-10.4: WHEN HV chọn "Vào chơi" trong sảnh chờ "AI là triệu phú" khi HV có một lượt đang diễn ra THE SYSTEM SHALL mở S25 ở đúng trạng thái hiện tại của lượt đó theo 018, không qua bảng "Thể lệ" hay "Đặt cược".

### REQ-11: Accessibility and fallbacks — Danh sách tương đương, bản 2D và giảm chuyển động

<!-- Story: US-7 · Priority: P2 · Screens: S26, S27 · Sửa 2026-11-05 (V26-45): AC-11.1, AC-11.3, AC-11.5 · Sửa 2026-11-05 (V26-47): AC-11.5 thêm cờ, vòng quay ngựa gỗ · Sửa 2026-11-05 (V26-48): AC-11.3 bản 2D không có "Chỉ đường" -->

- AC-11.1: THE SYSTEM SHALL cung cấp trên S26 một danh sách tương đương với bản đồ, cùng các công trình và thứ tự của bảng "Công trình trên bản đồ" (§7), trong đó mỗi công trình là một mục chọn được bằng bàn phím (Tab, phím mũi tên, Enter, Space) có tên đọc được gồm tên công trình, mô tả ngắn và nhãn "Sắp ra mắt" hoặc "Đang chơi dở" (nếu có), và chọn một mục thực hiện ngay hành động của công trình đó mà không cần nhân vật của HV đi tới công trình.
- AC-11.2: WHILE một mục của danh sách tương đương có tiêu điểm bàn phím THE SYSTEM SHALL làm nổi bật công trình tương ứng theo AC-4.5 và dịch bản đồ (nếu cần) để công trình đó nằm trọn trong cửa sổ.
- AC-11.3: IF thiết bị không hiển thị được hình 3D, hoặc bản đồ 3D không tải được hay gặp lỗi khi đang hiển thị THEN THE SYSTEM SHALL hiển thị bản 2D của S26 — tiêu đề, nút "Quay lại", số dư và "Lịch sử xu", dòng "Thiết bị của bạn không hiển thị được bản đồ 3D. Bạn vẫn dùng được đầy đủ." và lưới thẻ các công trình (hình công trình, tên, mô tả ngắn, nhãn) theo thứ tự của §7 — trong đó chọn một thẻ thực hiện ngay hành động của công trình theo REQ-7, không có nhân vật đi bộ, nút "Về nhân vật" hay nút "Chỉ đường".
- AC-11.4: IF thiết bị không hiển thị được hình 3D, hoặc nhân vật 3D của sảnh chờ không tải được THEN THE SYSTEM SHALL hiển thị trong vùng nhân vật của S27 hình 2D tĩnh của nhân vật HV và giữ mọi chức năng của sảnh chờ.
- AC-11.5: WHILE thiết bị yêu cầu giảm chuyển động THE SYSTEM SHALL hiển thị bản đồ và sảnh chờ không có chuyển động liên tục (nước, cây, cờ, vòng quay ngựa gỗ, công trình đứng yên, nhân vật đứng yên không có chuyển động chờ), đặt nhân vật của HV ngay tại điểm đích không có hoạt ảnh bước đi, chuyển góc nhìn không có hiệu ứng trượt, chuyển giữa S26, màn hình đang tải và S27 không có hoạt ảnh, và vẫn cho kéo, phóng to thu nhỏ, chạm đích và chọn công trình.
- AC-11.6: IF bản đồ 3D hoặc nhân vật 3D của sảnh chờ chạy dưới 20 khung hình/giây liên tục trong 5 giây THEN THE SYSTEM SHALL dừng mọi chuyển động liên tục như AC-11.5 cho tới khi HV rời màn hình đó, không hiển thị thông báo lỗi và vẫn cho dùng mọi chức năng.

### REQ-12: Walking chibi — Nhân vật của HV đi bộ trên phố (S26)

<!-- Story: US-8 · Priority: P1 (AC-12.9, AC-12.10: P2) · Screens: S26, S27, S24, S10 (011) · Thêm 2026-11-05 (V26-45) · Sửa 2026-11-05 (V26-47): AC-12.2 quảng trường của công viên trung tâm, quay lưng về cửa; AC-12.4 chòi, vòng quay, cầu gỗ · Sửa 2026-11-05 (V26-48): AC-12.4, AC-12.5 mọi chỗ trên mặt đất tới mép bìa rừng, kể cả bãi cỏ; AC-12.9 chỉ khi có hành động công trình đang chờ -->


- AC-12.1: WHILE S26 đang mở trên thiết bị hiển thị được hình 3D THE SYSTEM SHALL hiển thị trên bản đồ nhân vật chibi 3D của HV (nhân vật đã lưu theo 011 với mọi trang bị đang mặc, hoặc nhân vật mặc định của 011) đứng trên mặt đi được (§7), lặp chuyển động chờ khi không đi, kèm một vòng đánh dấu dưới chân để phân biệt với mọi nhân vật khác.
- AC-12.2: WHEN S26 mở THE SYSTEM SHALL đặt nhân vật của HV ở điểm xuất phát giữa quảng trường của công viên trung tâm (§7), trừ khi S26 mở do HV quay lại từ sảnh chờ S27 hoặc từ S24 đã mở bằng công trình "Cửa hàng", khi đó đặt nhân vật đứng tại điểm trước cửa của công trình đó, quay lưng về phía cửa.
- AC-12.3: WHEN HV chạm hoặc nhấp một điểm của mặt đi được (§7) mà không kéo quá 10 px THE SYSTEM SHALL hiển thị một dấu đích tại điểm đó và cho nhân vật của HV đi bộ tới đó theo AC-12.4 với hoạt ảnh bước đi, quay mặt theo hướng đi, ở tốc độ của AC-12.7, rồi dừng đứng tại điểm đích và bỏ dấu đích.
- AC-12.4: THE SYSTEM SHALL cho nhân vật của HV đi tới được mọi điểm của mặt đi được (§7) — mọi chỗ trên mặt đất tới mép bìa rừng: lòng đường, vỉa hè, vạch qua đường, lối đi, bãi cỏ trong công viên, sân sau của các dãy nhà và bãi cỏ quanh thị trấn — và chỉ đi trên mặt đi được, theo lộ trình không xuyên qua hay đi lên tòa nhà, chòi nghỉ mát, vòng quay ngựa gỗ, đài phun nước, mặt nước (chỉ qua hồ bằng cầu gỗ), cây, bồn hoa, hàng rào cây, hàng rào hay lan can, cột đèn, ghế băng, bồn cây hay bìa rừng, và không dài quá 1,2 lần lộ trình ngắn nhất trên mặt đi được giữa hai điểm.
- AC-12.5: IF HV chạm hoặc nhấp (không kéo quá 10 px) một điểm không thuộc mặt đi được và không thuộc công trình nào của §7 — nhà trang trí, đài phun nước, nước, cây, bồn hoa, hàng rào, đồ vật trên phố, bìa rừng hay phần đất bị vật cản bao kín — THEN THE SYSTEM SHALL đặt dấu đích tại điểm của mặt đi được gần điểm đã chạm nhất và cho nhân vật đi tới đó theo AC-12.3.
- AC-12.6: WHEN HV chạm hoặc nhấp một công trình của §7 mà không kéo quá 10 px THE SYSTEM SHALL đặt dấu đích tại điểm trước cửa của công trình (§7), làm nổi bật công trình theo AC-4.5 trong lúc nhân vật đi tới đó theo AC-12.3, quay nhân vật về phía cửa và thực hiện hành động của công trình theo §7 (REQ-7) ngay khi nhân vật tới nơi, hoặc thực hiện ngay khi nhân vật đã đứng tại điểm trước cửa của công trình đó.
- AC-12.7: THE SYSTEM SHALL cho nhân vật đi với tốc độ không đổi sao cho quãng đường từ điểm xuất phát giữa quảng trường tới điểm trước cửa của công trình xa nhất trong §7 mất từ 3 đến 8 giây.
- AC-12.8: WHEN HV chạm hoặc nhấp một điểm hay một công trình khác trong khi nhân vật đang đi THE SYSTEM SHALL bỏ đích cũ và hành động công trình đang chờ (nếu có), chuyển dấu đích sang đích mới và cho nhân vật đi tiếp từ vị trí hiện tại tới đích mới mà không quay về đích cũ.
- AC-12.9: IF HV mở "Lịch sử xu", chọn một mục của danh sách tương đương hoặc rời S26 trong khi nhân vật đang đi tới một công trình để thực hiện hành động của nó (AC-12.6) THEN THE SYSTEM SHALL dừng nhân vật tại chỗ, bỏ dấu đích và không thực hiện hành động công trình đang chờ đó về sau.
- AC-12.10: IF không tải được nhân vật đã lưu của HV THEN THE SYSTEM SHALL vẫn hiển thị S26 với nhân vật mặc định của 011 làm nhân vật đi bộ của HV, hiển thị dòng "Không tải được nhân vật của bạn. Đang dùng nhân vật mặc định." trong ít nhất 3 giây và vẫn cho dùng mọi chức năng của S26.

### REQ-13: Camera follows the chibi — Góc nhìn đi theo nhân vật (S26)

<!-- Story: US-5, US-8, US-9 · Priority: P1 (từ V26-48; trước đó P2) · Screens: S26 · Thêm 2026-11-05 (V26-45) · Sửa 2026-11-05 (V26-48): AC-13.1 đi theo ngay từ góc nhìn ban đầu, ở mọi mức phóng to; AC-13.2 chọn điểm đến "Chỉ đường" là một đích mới · Sửa 2026-11-06 (V26-49): AC-13.2 "menu" thay "bảng" -->

- AC-13.1: WHILE nhân vật của HV đang đi THE SYSTEM SHALL dịch góc nhìn liên tục theo nhân vật ở mọi mức phóng to — kể cả ở góc nhìn ban đầu ngay khi S26 vừa mở —, giữ mức phóng to hiện tại, để điểm đứng của nhân vật luôn cách mỗi mép cửa sổ ít nhất 20% chiều rộng hoặc chiều cao cửa sổ, trừ khi HV đã kéo bản đồ sau lần chọn đích gần nhất (AC-13.2) hoặc giới hạn của AC-5.1 không cho dịch thêm.
- AC-13.2: WHEN HV kéo bản đồ quá 10 px THE SYSTEM SHALL thôi đi theo nhân vật — nhân vật vẫn đi tiếp tới đích — cho tới khi HV chọn "Về nhân vật" hoặc chọn một đích mới (chạm một điểm hay một công trình, hoặc chọn một điểm đến trong menu "Chỉ đường").
- AC-13.3: WHEN HV chọn nút "Về nhân vật" THE SYSTEM SHALL dịch góc nhìn, giữ mức phóng to hiện tại, để nhân vật của HV ở giữa cửa sổ trong giới hạn của AC-5.1 và tiếp tục đi theo nhân vật theo AC-13.1.
- AC-13.4: THE SYSTEM SHALL hiển thị trên bản 3D của S26 nút "Về nhân vật" cạnh nút "Phóng to" và "Thu nhỏ".

### REQ-14: Directions button and menu — Nút và menu "Chỉ đường" (S26)

<!-- Story: US-9 · Priority: P1 (AC-14.8: P2) · Screens: S26 · Thêm 2026-11-05 (V26-48) · Sửa 2026-11-06 (V26-49): AC-14.1 nút tròn biểu tượng bản đồ; AC-14.2 – AC-14.5 menu dọc kiểu iPhone thay bảng (không tiêu đề, "Đóng", mô tả; biểu tượng 3D + tên ngắn; cùng một menu ở mọi chiều rộng; bàn phím kiểu menu); AC-14.6 chỉ đổi "bảng" thành "menu"; thêm AC-14.7 biểu tượng 3D, AC-14.8 hình giữ chỗ · Sửa 2026-11-06 (V26-50): AC-14.2 5 dòng, không ổ khóa / nhãn; AC-14.3 không thanh cuộn; AC-14.4 tên đọc được = tên ngắn; AC-14.7 khung hình bám sát địa điểm; thêm AC-14.9 cuộn không thanh cuộn khi cửa sổ quá thấp -->

- AC-14.1: THE SYSTEM SHALL hiển thị trên bản 3D của S26 nút "Chỉ đường" — một nút tròn đường kính 48 px có biểu tượng bản đồ, tên đọc được "Chỉ đường" và chú thích "Chỉ đường" khi di chuột qua hoặc khi nút có tiêu điểm bàn phím — trong cùng một cột với các nút tròn "Phóng to", "Thu nhỏ" và "Về nhân vật" ở góc dưới bên phải của bản đồ, và không hiển thị nút này trên bản 2D của S26 (AC-11.3).
- AC-14.2: WHEN HV chọn "Chỉ đường" THE SYSTEM SHALL mở menu "Chỉ đường" — một danh sách dọc gắn liền với nút "Chỉ đường" như menu trên iPhone, bo tròn, theo kiểu giọt nước trong suốt (REQ-16), không có tiêu đề, nút "Đóng" hay mô tả — gồm đúng 5 dòng, mỗi điểm đến của bảng "Điểm đến chỉ đường" (§7) một dòng theo đúng thứ tự đó, mỗi dòng chỉ có biểu tượng 3D của địa điểm (AC-14.7) và tên ngắn của §7 — không có biểu tượng ổ khóa, nhãn "Đang chơi dở" hay nhãn nào khác, kể cả khi HV có lượt AI là triệu phú đang diễn ra.
- AC-14.3: WHILE menu "Chỉ đường" đang mở THE SYSTEM SHALL hiển thị cùng một menu gắn liền với nút "Chỉ đường" ở mọi chiều rộng cửa sổ (không có bảng trượt lên từ cạnh dưới), nằm trọn trong cửa sổ, không bao giờ có thanh cuộn nhìn thấy được (kể cả khi phải cuộn — AC-14.9, NFR-10), và không bị bảng hay nút nào khác của S26 — kể cả các bảng chat và nút tròn chat của module 020 — che.
- AC-14.4: WHILE menu "Chỉ đường" đang mở THE SYSTEM SHALL cho dùng menu bằng bàn phím và trình đọc màn hình như một menu — khi menu mở tiêu điểm đặt vào dòng đầu tiên; phím mũi tên xuống / lên chuyển tiêu điểm sang dòng sau / dòng trước, từ dòng cuối sang dòng đầu và ngược lại; Home / End chuyển tiêu điểm tới dòng đầu / dòng cuối; Enter hoặc Space chọn dòng đang có tiêu điểm; Escape đóng menu và đưa tiêu điểm về nút "Chỉ đường"; Tab hoặc Shift + Tab đóng menu và chuyển tiêu điểm tới phần tử kế tiếp hoặc phía trước nút "Chỉ đường" — trong đó trình đọc màn hình đọc được vai trò menu, vai trò mục menu và vị trí của dòng trong menu, và tên đọc được của mỗi dòng đúng bằng tên ngắn của §7.
- AC-14.5: WHEN menu "Chỉ đường" đóng mà HV không chọn điểm đến — bằng phím Escape, phím Tab, chọn lại nút "Chỉ đường" hay chạm / nhấp ra ngoài menu — THE SYSTEM SHALL giữ nguyên việc đi bộ đang diễn ra (đích, dấu đích, hành động công trình đang chờ và việc góc nhìn đi theo), đặt tiêu điểm bàn phím về nút "Chỉ đường" (trừ khi đóng bằng phím Tab — AC-14.4), và khi chỗ chạm / nhấp ra ngoài menu là bản đồ thì lần chạm đó không đặt đích và không chọn công trình hay nhân vật nào, còn khi đó là một nút của S26 (kể cả nút tròn chat của module 020) thì nút đó thực hiện như bình thường.
- AC-14.6: WHEN "Lịch sử xu" hoặc một hộp thoại khác mở trên S26 (ví dụ hộp lời mời của module 020) trong khi menu "Chỉ đường" đang mở THE SYSTEM SHALL đóng menu "Chỉ đường" — không bao giờ hiển thị menu "Chỉ đường" cùng lúc với "Lịch sử xu" — và giữ việc đi bộ đang diễn ra trừ trường hợp của AC-12.9.
- AC-14.7: THE SYSTEM SHALL hiển thị biểu tượng 3D của mỗi điểm đến trong menu "Chỉ đường" là một hình vuông nhỏ vẽ từ chính bản đồ 3D của S26 — cùng hình dáng, màu sắc và hướng nhìn chéo từ trên xuống như trên bản đồ — cho thấy địa điểm ghi ở cột "Biểu tượng 3D" của bảng "Điểm đến chỉ đường" (§7) với khung hình bám sát địa điểm (phần hình của địa điểm trải ít nhất 80 % cạnh của hình vuông theo chiều ngang hoặc theo chiều dọc), không có nhân vật nào (của HV hay của HV khác — module 020), dấu đích, tên lơ lửng hay vầng sáng làm nổi bật, giống nhau cho mọi HV của mọi workspace.
- AC-14.8: WHILE biểu tượng 3D của một điểm đến chưa sẵn sàng THE SYSTEM SHALL hiển thị ở chỗ của biểu tượng đó trong menu một hình giữ chỗ trung tính cùng kích thước, không đổi vị trí hay chiều cao của dòng nào khi biểu tượng thay vào, và vẫn cho chọn dòng đó như mọi dòng khác.
- AC-14.9: IF cửa sổ quá thấp để menu "Chỉ đường" chứa đủ mọi dòng mà vẫn nằm trọn trong cửa sổ (ví dụ điện thoại cầm ngang) THEN THE SYSTEM SHALL cho cuộn các dòng bên trong menu bằng cách vuốt / kéo, bánh xe chuột hay bàn di chuột và bàn phím — dòng nhận tiêu điểm theo AC-14.4 luôn được cuộn vào trong menu — mà không hiển thị thanh cuộn, và một lần kéo quá 10 px bên trong menu chỉ cuộn menu, không kéo bản đồ và không chọn dòng nào.

### REQ-15: Walking to a chosen destination — Đi tới điểm đến đã chọn (S26)

<!-- Story: US-9 · Priority: P1 (AC-15.5: P2) · Screens: S26 · Thêm 2026-11-05 (V26-48) · Sửa 2026-11-06 (V26-49): chỉ đổi "bảng" thành "menu" · Sửa 2026-11-06 (V26-50): điểm đến là công trình chỉ còn "Cửa hàng"; "Khu trò chơi" (giữa cổng vòm) không làm nổi bật tòa nhà nào; AC-15.3 tới bất kỳ điểm đến nào cũng không mở gì -->

- AC-15.1: WHEN HV chọn một điểm đến trong menu "Chỉ đường" THE SYSTEM SHALL đóng menu, bỏ hành động công trình đang chờ (nếu có), đặt dấu đích tại điểm đích của điểm đến đó (§7 "Điểm đến chỉ đường") — với "Cửa hàng" là điểm trước cửa của công trình "Cửa hàng" và làm nổi bật công trình đó theo AC-4.5 trong lúc nhân vật đi tới, với "Khu trò chơi" và mọi điểm đến khác không làm nổi bật công trình nào — và cho nhân vật của HV đi bộ từ vị trí hiện tại tới đó theo AC-12.3 và AC-12.4 như mọi lần đi của REQ-12.
- AC-15.2: WHEN HV chọn một điểm đến trong menu "Chỉ đường" THE SYSTEM SHALL đi theo nhân vật theo AC-13.1 ngay từ lúc chọn, kể cả khi HV đã kéo bản đồ trước đó, cho tới khi HV kéo bản đồ lần nữa (AC-13.2).
- AC-15.3: WHEN nhân vật của HV tới điểm đích của một điểm đến đã được chọn trong menu "Chỉ đường" THE SYSTEM SHALL dừng nhân vật tại đó, bỏ dấu đích và không thực hiện hành động của công trình nào — không màn hình đang tải, không mở S24 hay S27, không dòng "Trò chơi này sắp ra mắt. Hãy quay lại sau." — và khi điểm đến là "Cửa hàng" thì quay nhân vật về phía cửa, để lần chạm công trình "Cửa hàng" kế tiếp mở S24 ngay theo AC-12.6.
- AC-15.4: IF nhân vật của HV đã đứng tại điểm đích của điểm đến được chọn trong menu "Chỉ đường" THEN THE SYSTEM SHALL đóng menu mà không đặt dấu đích, không cho nhân vật đi và không thực hiện hành động của công trình nào.
- AC-15.5: WHEN HV chọn một điểm đến trong menu "Chỉ đường" trong khi thiết bị yêu cầu giảm chuyển động (AC-11.5) hoặc S26 đã dừng chuyển động liên tục theo AC-11.6 THE SYSTEM SHALL đặt nhân vật ngay tại điểm đích của điểm đến đó không có hoạt ảnh bước đi, quay nhân vật về phía cửa khi điểm đến là "Cửa hàng", dịch góc nhìn tới nhân vật không có hiệu ứng trượt và không thực hiện hành động của công trình nào.

### REQ-16: Glass map buttons and menu — Nút bản đồ và menu "Chỉ đường" kiểu giọt nước (S26)

<!-- Story: US-5, US-9 · Priority: P1 (AC-16.3: P2) · Screens: S26 · Thêm 2026-11-06 (V26-49) · Sửa 2026-11-06 (V26-50): AC-16.2 quy tắc ≥ 3:1 chỉ cho bốn nút tròn; thêm AC-16.5 viền ngoài xám nhạt của menu -->

- AC-16.1: WHILE bản 3D của S26 đang mở THE SYSTEM SHALL vẽ bốn nút tròn "Phóng to", "Thu nhỏ", "Về nhân vật", "Chỉ đường" và menu "Chỉ đường" theo kiểu giọt nước trong suốt của §7 — nền bán trong suốt làm nhòe phần bản đồ phía sau để bản đồ vẫn nhìn thấy được qua nó, độ đục tổng ≤ 70 % ở mọi điểm, viền sáng mảnh và một vệt sáng — cùng kiểu với các phần tử chat của module 020 (020 REQ-12).
- AC-16.2: THE SYSTEM SHALL giữ tương phản của chữ trong menu "Chỉ đường" và chú thích "Chỉ đường" ≥ 4,5:1, và của biểu tượng trên bốn nút tròn của AC-16.1 và viền của bốn nút đó ≥ 3:1, so với màu thực tế ngay sau chúng trong trường hợp xấu nhất — khi phần bản đồ phía sau là toàn màu đen hoặc toàn màu trắng —, còn viền ngoài của menu "Chỉ đường" không bắt buộc đạt 3:1 mà theo AC-16.5.
- AC-16.3: WHILE thiết bị yêu cầu giảm độ trong suốt, yêu cầu tăng tương phản hoặc đang bật chế độ tương phản cao (màu do hệ điều hành quy định) THE SYSTEM SHALL vẽ bốn nút tròn của AC-16.1 và menu "Chỉ đường" với nền đục (độ đục ≥ 95 %), giữ nguyên bố cục, kích thước và mọi chức năng.
- AC-16.4: WHEN HV chạm hoặc nhấp vào phần trong suốt của một nút tròn của AC-16.1 hay của menu "Chỉ đường" (kể cả khoảng giữa hai dòng) THE SYSTEM SHALL coi đó là thao tác trên nút hay menu đó — không đặt đích cho nhân vật, không chọn công trình hay nhân vật nào phía sau, không kéo bản đồ và không đóng menu.
- AC-16.5: WHILE menu "Chỉ đường" đang mở và thiết bị không ở chế độ nào của AC-16.3 THE SYSTEM SHALL vẽ viền ngoài của menu là một đường mảnh (dày 1 – 2 px) màu xám nhạt, không có đường viền đen hay tối nào bao quanh menu, sao cho — đo trên màu thực tế như AC-16.2 — khi phía sau menu là nền thử toàn trắng thì tương phản giữa viền và nền trắng đó từ 1,1:1 đến 2:1, và khi phía sau là nền thử toàn đen thì viền không tối hơn nền của menu ngay bên trong viền.

## 6. Non-Functional Requirements

- NFR-1: Performance: S26 hiển thị đầy đủ phần không phải 3D (tiêu đề, "Quay lại", số dư, "Lịch sử xu", danh sách tương đương) p95 ≤ 2 giây trên mạng 4G (≥ 10 Mbps) ở chiều rộng 360 px; bản đồ 3D hiển thị p95 ≤ 3 giây và phần còn lại không chờ bản đồ; lần mở S26 đầu tiên tải thêm ≤ 2 MB dữ liệu sau nén ngoài phần 3D nhân vật đã dùng ở S10; bản đồ không dùng tệp mô hình 3D tải từ bên ngoài (0 tệp).
- NFR-2: Performance: trên thiết bị tham chiếu của 017 (điện thoại Android tầm trung 4 GB RAM, Chrome bản hiện hành), bản đồ 3D đạt trung vị ≥ 30 khung hình/giây và phần trăm thứ 5 ≥ 24 khung hình/giây trong 60 giây kéo, phóng to thu nhỏ và cho nhân vật đi bộ liên tục ở mọi mức phóng to, kể cả mức nhỏ nhất (toàn bộ bản đồ), và cả trong 60 giây đầu tiên sau khi bản đồ tải xong, lúc biểu tượng 3D của menu "Chỉ đường" đang được tạo (V26-49); bản đồ bắt đầu phản hồi thao tác kéo, chụm, cuộn p95 ≤ 100 ms; nhân vật bắt đầu đi (hoặc đổi hướng sang đích mới) p95 ≤ 150 ms sau khi chạm hoặc sau khi chọn một điểm đến trong menu "Chỉ đường", kể cả khi đích là điểm đi được xa nhất của bản đồ so với vị trí của nhân vật.
- NFR-3: Performance: màn hình đang tải hiển thị p95 ≤ 100 ms sau khi chọn công trình; sảnh chờ S27 mở p95 ≤ 2 giây sau khi chọn công trình trên mạng 4G (≥ 10 Mbps) (kể cả 600 ms tối thiểu của AC-7.1), nhân vật 3D của sảnh chờ hiển thị p95 ≤ 3 giây; S24 bắt đầu hiển thị p95 ≤ 1 giây sau khi chọn "Cửa hàng".
- NFR-4: Usability: S26 và S27 dùng được ở chiều rộng 360–430 px cầm dọc và từ 1024 px bằng chuột và bàn phím, không có cuộn ngang ở 360–1920 px; mọi công trình (thân công trình hoặc tên lơ lửng của nó), nút và mục danh sách có vùng chạm ≥ 44×44 px ở mọi mức phóng to; chữ của tên lơ lửng cao ≥ 14 px với tương phản ≥ 4,5:1 so với nền ngay sau chữ; 0 px chồng lấn giữa các tên lơ lửng với nhau ở mọi góc nhìn và 0 lần tên lơ lửng che số dư, "Lịch sử xu", "Quay lại" hay các nút của S26, ở 360×640 – 430×932 và 1280×720 – 1920×1080.
- NFR-5: Usability: ở 1024–1920 px vùng nhân vật và bảng của S27 mỗi phần chiếm 40–60% chiều rộng cửa sổ và cùng nhau ≥ 90% chiều rộng cửa sổ; dưới 1024 px vùng nhân vật chiếm 30–50% chiều cao cửa sổ; nút "Vào chơi" nhìn thấy được không cần cuộn ở 360×640 và 1280×720.
- NFR-6: Accessibility: S26 (kể cả menu "Chỉ đường" và bốn nút tròn giọt nước), màn hình đang tải và S27 đạt WCAG 2.1 AA (tương phản chữ ≥ 4,5:1; các tiêu chí 1.4.3, 1.4.11, 2.1.1, 2.4.3, 2.4.7, 4.1.2), với tương phản của chữ, biểu tượng và viền của bốn nút tròn và của chữ trong menu giọt nước (REQ-16) đo trên màu thực tế ngay sau chúng khi phía sau là ít nhất 3 cảnh của bản đồ (bãi cỏ / trời sáng, mái nhà tối, đài phun nước) và 2 nền thử toàn đen, toàn trắng ở 100% lần đo — viền ngoài của menu không phải thông tin cần để nhận ra menu (các dòng có chữ đã nhận ra nó) nên không đo theo tiêu chí 1.4.11 mà theo AC-16.5 (V26-50); 100% chức năng dùng được bằng bàn phím với tiêu điểm nhìn thấy được và tên đọc được; hình 3D (kể cả biểu tượng 3D của menu) được trình đọc màn hình bỏ qua và 100% công trình đọc được qua danh sách tương đương (AC-11.1); khi S26 mở tiêu điểm đặt vào tiêu đề "Giải trí", khi S27 mở tiêu điểm đặt vào tên trò chơi, khi quay lại S26 từ S27 hay S24 tiêu điểm về công trình đã mở, khi menu "Chỉ đường" mở tiêu điểm vào dòng đầu tiên và khi menu đóng bằng Escape, chọn lại nút hay chạm ra ngoài tiêu điểm về nút "Chỉ đường" trong 100% lần thử; menu "Chỉ đường" được trình đọc màn hình đọc là menu với vị trí của từng dòng trong 100% lần thử (V26-49); "Đang tải {tên trò chơi}…" được thông báo cho trình đọc màn hình.
- NFR-7: Privacy: 0 trường số dư, giao dịch hay lượt chơi của một HV được gửi tới thiết bị của HV khác hoặc của GV qua S26 / S27, và nhân vật của một HV chỉ được gửi tới thiết bị của HV khác theo module 020 (0 lần qua chức năng của 019), kiểm chứng bằng kiểm thử tự động với ít nhất 2 HV ở ít nhất 2 workspace; 100% lần GV mở S26 / S27 trong kiểm thử nhận A05 và 0 màn hình GV hiển thị mục "Giải trí".
- NFR-8: Reliability: khi tắt 3D, mất ngữ cảnh 3D giữa chừng hoặc lỗi tải bản đồ, bản 2D (AC-11.3, AC-11.4) hiển thị trong ≤ 3 giây ở 100% lần thử, giữ nguyên số dư đã tải và cài đặt đang chọn của sảnh chờ.
- NFR-9: Visual quality: trên thiết bị có tỷ lệ điểm ảnh ≥ 2, bản đồ 3D được vẽ ở độ phân giải bằng tỷ lệ điểm ảnh của thiết bị (tối đa 2) nhân kích thước cửa sổ, có khử răng cưa và bóng đổ mềm của công trình, nhà, cây, đèn đường và nhân vật lên mặt đất ở 100% lần thử; chỉ khi không đạt NFR-2 mới được hạ độ phân giải, không thấp hơn 1 × kích thước cửa sổ, trước khi áp dụng AC-11.6; chữ của tên lơ lửng và các nút luôn được vẽ ở độ phân giải đầy đủ của thiết bị (không bị nhòe khi hạ độ phân giải bản đồ).
- NFR-10: Usability: menu "Chỉ đường" hiển thị p95 ≤ 100 ms sau khi chọn nút "Chỉ đường" (kể cả khi biểu tượng 3D còn là hình giữ chỗ — AC-14.8); biểu tượng 3D của cả 5 điểm đến hiển thị p95 ≤ 2 giây sau khi bản đồ 3D tải xong; mỗi biểu tượng hiển thị là hình vuông cạnh ≥ 44 px, và ảnh của nó có cạnh ≥ 2 lần cạnh hiển thị tính bằng điểm ảnh thiết bị (≥ 88 × 88 điểm ảnh ở tỷ lệ điểm ảnh 1, ≥ 176 × 176 ở tỷ lệ 2), đo ở tỷ lệ điểm ảnh lúc S26 mở; nút "Chỉ đường" đường kính 48 px; ở 360×640 – 1920×1080 menu nằm trọn trong cửa sổ (0 px ra ngoài) và 0 px bị bảng hay nút nào khác của S26 che; ở mọi cửa sổ rộng 360 – 1920 px và cao 640 – 1080 px menu chứa đủ cả 5 dòng mà không cần cuộn; ở 360×640 – 430×932 menu cao ≤ 70% chiều cao cửa sổ; từ 1024 px menu rộng ≤ 280 px; mỗi dòng cao ≥ 44 px; 0 thanh cuộn nhìn thấy được trong menu ở mọi cỡ cửa sổ, kể cả khi phải cuộn (AC-14.9); 100% điểm đến của bảng "Điểm đến chỉ đường" (§7) có trong menu theo đúng thứ tự (V26-48, V26-49, V26-50).

## 7. Key Entities

- **Công trình trên bản đồ** — một tòa nhà ở vị trí cố định của bản đồ thành phố (giống nhau cho mọi HV và workspace,
  không ai sửa được trong ứng dụng). Từ V26-47: các công trình trò chơi và "Sắp ra mắt" (#1, #2, #4 – #6) đứng chung
  trong lô **Khu trò chơi**, cửa ra vào quay ra sân của lô hoặc ra phố; **Cửa hàng** (#3) không phải trò chơi nên là một
  cửa hiệu bên ngoài lô, trên con phố giữa công viên trung tâm và Khu trò chơi, ngay phía tây lô, cửa quay ra phố. Thuộc
  tính: tên lơ lửng (thẳng phía trên tòa nhà, nâng cao hơn khi sẽ chồng tên khác — AC-4.6), mô tả ngắn, loại (trò chơi /
  Cửa hàng / sắp ra mắt), hành động khi chọn, **điểm trước cửa** (một điểm của mặt đi được ngay trước cửa — đích của nhân
  vật theo AC-12.6 và, với "Cửa hàng", khi điểm đến "Cửa hàng" được chọn trong menu "Chỉ đường" theo AC-15.1, chỗ nhân
  vật đứng khi quay lại theo AC-12.2). Không lưu dữ liệu riêng của HV.
- **Bảng "Công trình trên bản đồ" (nguyên văn — AC-4.2, AC-4.6, AC-5.4, AC-8.1, AC-11.1)** — thứ tự = thứ tự của danh
  sách tương đương, bản 2D và thứ tự nâng tên lơ lửng (AC-4.6) (từ V26-50 không còn là thứ tự của menu "Chỉ đường": menu
  chỉ có "Cửa hàng" trong số các công trình, các công trình trò chơi và "Sắp ra mắt" gộp vào điểm đến "Khu trò chơi");
  vị trí "trong / ngoài Khu trò chơi" là tiêu chí kiểm thử
  (AC-4.2), phần còn lại của cột hình gợi ý chỉ để định hướng thiết kế:

  | # | Tên lơ lửng | Loại | Mô tả ngắn | Khi chọn | Hình gợi ý |
  |---|-------------|------|------------|----------|------------|
  | 1 | Chạy cùng chibi | Trò chơi (017, S23) | Chạy cùng nhân vật của bạn, trả lời tiếng Trung, nhận xu. | Màn hình đang tải → S27 (REQ-9) | Trong Khu trò chơi: nhà thi đấu có cổng vòm, cờ và một đoạn đường chạy bên hông |
  | 2 | AI là triệu phú | Trò chơi (018, S25) | Trả lời 20 câu tiếng Trung, đặt cược xu, thắng gấp 3. | Màn hình đang tải → S27 (REQ-10) | Trong Khu trò chơi: trường quay mái xanh navy, biển đèn trên mặt tiền |
  | 3 | Cửa hàng | Cửa hàng (017, S24) | Mua trang bị cho nhân vật của bạn bằng xu. | Mở S24 ngay (AC-7.4) | Ngoài lô, ngay phía tây Khu trò chơi: cửa hiệu mái hiên sọc, tủ kính bày trang bị, biển giỏ hàng |
  | 4 | Sắp ra mắt | Sắp ra mắt | Trò chơi mới đang được chuẩn bị. | Dòng "Trò chơi này sắp ra mắt. Hãy quay lại sau." (AC-7.5) | Trong Khu trò chơi: gian trò chơi mái tím, cửa đóng có ổ khóa |
  | 5 | Sắp ra mắt | Sắp ra mắt | Trò chơi mới đang được chuẩn bị. | Như #4 | Trong Khu trò chơi: gian trò chơi đang xây có giàn giáo, có ổ khóa |
  | 6 | Sắp ra mắt | Sắp ra mắt | Trò chơi mới đang được chuẩn bị. | Như #4 | Trong Khu trò chơi: gian trò chơi đóng cửa cuốn, có ổ khóa |

  Tên "AI là triệu phú" là tên tạm của 018 (018 Q-1): khi 018 đổi tên, tên lơ lửng, mô tả và dòng đang tải đổi theo.
- **Bản đồ thành phố** (V26-45, thay "Bản đồ làng" của V26-44; bố cục sửa bởi V26-47) — cảnh tĩnh dựng bằng hình khối
  (không tải mô hình 3D từ ngoài), phong cách thị trấn châu Âu ấm cúng kiểu chibi / hoạt hình, nhìn chéo từ trên xuống,
  giống nhau cho mọi HV và workspace. **Thành phần tối thiểu (AC-4.1):**
  - lưới đường phố lát đá dạng ô bàn cờ bao quanh công viên trung tâm, có vỉa hè và bó vỉa hai bên và ít nhất 4 vạch qua
    đường;
  - **công viên trung tâm** và **lô Khu trò chơi** với mọi thành phần nêu ở hai mục dưới;
  - ít nhất 16 ngôi nhà / cửa hiệu trang trí ngoài 6 công trình, thuộc ít nhất 8 **kiểu nhà** khác nhau (mục dưới), mỗi
    ngôi có mái (mái ngói hoặc mái bằng có lan can), cửa sổ và cửa ra vào, trong số đó có mái hiên, ống khói, biển hiệu
    và ban công; nhà trải khắp thị trấn — có nhà ở cả bốn phía bắc, nam, đông, tây của công viên —, mỗi ô phố có nhà
    trang trí có ít nhất 2 kiểu nhà khác nhau và hai nhà liền nhau trong cùng một dãy không bao giờ cùng kiểu;
  - trên toàn bản đồ (kể cả công viên) ít nhất 8 cột đèn đường, 6 ghế băng và hàng rào cây quanh các mảng cỏ;
  - (V26-48) bãi cỏ có cây rải rác bao quanh thị trấn và **bìa rừng** bao quanh toàn bộ bản đồ (mục "Thị trấn, bãi cỏ
    quanh thị trấn và bìa rừng" dưới).

  Không có sông, suối hay đảo cỏ nổi; rừng cây chỉ có ở dải bìa rừng (V26-48). Ảnh tham khảo của người dùng (2026-11-05: quảng trường thị trấn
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
    trấn).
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
  mức phóng to hay góc nhìn) — và được tính lại khi cửa sổ đổi cỡ (mức % hiện tại giữ nguyên). Ở góc nhìn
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
  phố. Cửa hàng (#3) ở ngoài lô (mục "Công trình trên bản đồ").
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
  rừng. Không gồm (vật cản): tòa nhà và nhà trang trí, chòi nghỉ mát, vòng quay ngựa gỗ, đài phun nước, nước (trừ cầu gỗ
  bắc qua), cây (thân và tán sát đất), bồn hoa, hàng rào cây, hàng rào và lan can (kể cả của công viên và Khu trò chơi —
  vào công viên qua bốn lối vào, vào lô qua cổng vòm hoặc phía mở ra phố), cột đèn, ghế băng, bồn cây, bìa rừng. Phần
  đất bị vật cản bao kín hoàn toàn (ví dụ một sân sau mà nhà bao kín bốn phía) không thuộc mặt đi được. Mọi điểm của mặt
  đi được nối liền với nhau (không có chỗ bị cô lập) và điểm trước cửa của mỗi công trình nằm trên mặt đi được. **Điểm
  xuất phát** là một điểm cố định của quảng trường giữa công viên trung tâm, cạnh đài phun nước (không đổi ở V26-48;
  AC-12.7 cũng không đổi — 3 – 8 giây tới cửa công trình xa nhất; đi tới bìa rừng có thể lâu hơn, không giới hạn thời
  gian).
- **Điểm đến chỉ đường** (V26-48; V26-49; V26-50) — một dòng của menu "Chỉ đường" (REQ-14): **tên ngắn**, **biểu tượng
  3D**, **điểm đích** (một điểm của mặt đi được — đích của nhân vật theo AC-15.1) và **loại** (công trình hay địa điểm —
  quyết định việc làm nổi bật khi đi tới và việc quay về phía cửa khi tới nơi, AC-15.1, AC-15.3, AC-15.5). Cố định, giống
  nhau cho mọi HV và workspace. Từ V26-50 menu **không có nhãn hay ổ khóa** nào. **Bảng "Điểm đến chỉ đường" (nguyên văn
  — AC-14.2, AC-14.7, AC-15.1, NFR-10; thứ tự = thứ tự trong menu "Chỉ đường"):**

  | # | Tên ngắn (nguyên văn trong menu) | Biểu tượng 3D (địa điểm trong hình) | Điểm đích của nhân vật | Loại — làm nổi bật khi đi tới |
  |---|----------------------------------|-------------------------------------|------------------------|-------------------------------|
  | 1 | Khu trò chơi | Lô Khu trò chơi: cổng vòm mang biển hiệu "Khu trò chơi" cùng các tòa nhà trò chơi của lô phía sau cổng (ít nhất 2 tòa), như trên bản đồ | Điểm giữa cổng vòm của Khu trò chơi | Địa điểm — không làm nổi bật công trình nào |
  | 2 | Cửa hàng | Cửa hiệu #3 "Cửa hàng" cạnh Khu trò chơi | Điểm trước cửa của công trình #3 | Công trình — làm nổi bật "Cửa hàng" (AC-4.5); tới nơi quay về phía cửa |
  | 3 | Quảng trường | Quảng trường lát đá với đài phun nước nhiều tầng | Điểm xuất phát (mục "Mặt đi được") | Địa điểm — không |
  | 4 | Hồ và cầu gỗ | Hồ hoa súng và cầu gỗ bắc qua | Điểm giữa mặt cầu gỗ | Địa điểm — không |
  | 5 | Chòi nghỉ mát | Chòi nghỉ mát | Điểm của mặt đi được gần tâm chòi nghỉ mát nhất | Địa điểm — không |

  V26-50 gộp 5 dòng tòa nhà trò chơi / "Sắp ra mắt" ("Chạy cùng chibi", "AI là triệu phú", 3 × "Sắp ra mắt" — #1, #2,
  #4 – #6 của V26-49) và dòng "Cổng Khu trò chơi" (#10) thành dòng #1 **"Khu trò chơi"** (cùng chữ với biển hiệu của lô),
  với điểm đích của dòng "Cổng Khu trò chơi" cũ; "Cửa hàng", "Quảng trường", "Hồ và cầu gỗ", "Chòi nghỉ mát" giữ tên,
  biểu tượng và điểm đích của V26-49. Để vào một trò chơi, HV chạm tòa nhà của nó trong lô (đi tới cửa rồi vào — AC-12.6)
  hoặc dùng danh sách tương đương (AC-11.1). **Tên đọc được** của mỗi dòng = tên ngắn; biểu tượng 3D không được đọc riêng.
  **Mô tả ngắn không hiển thị trong menu** (V26-49): danh sách tương đương (AC-11.1) và bản 2D (AC-11.3) vẫn dùng mô tả
  ngắn của bảng "Công trình trên bản đồ" và vẫn có nhãn "Sắp ra mắt" / "Đang chơi dở"; tên lơ lửng vẫn có nhãn "Đang
  chơi dở" (AC-4.4). Nhà trang trí, ô phố, con phố, từng tòa nhà trò chơi hay HV khác không phải điểm đến.
- **Biểu tượng 3D địa điểm** (V26-49, theo người dùng: "từng item là icon 3D địa điểm"; V26-50: "hình các item địa điểm
  phải nét hơn") — một hình vuông nhỏ vẽ từ chính bản đồ 3D của S26: cùng hình khối, màu, ánh sáng và hướng nhìn chéo từ
  trên xuống như bản đồ, khung hình lấy đúng địa điểm ở cột "Biểu tượng 3D" của bảng trên và bám sát nó — phần hình của
  địa điểm trải ≥ 80 % cạnh của hình vuông theo chiều ngang hoặc chiều dọc (AC-14.7); hiển thị cạnh ≥ 44 px (V26-49:
  ≥ 32 px), ảnh có cạnh ≥ 2 lần cạnh hiển thị tính bằng điểm ảnh thiết bị (≥ 88 px ở tỷ lệ điểm ảnh 1, ≥ 176 px ở tỷ lệ 2
  — NFR-10) nên nét trên màn hình mật độ cao; không có nhân vật (của HV hay của HV khác), dấu đích, tên lơ lửng hay vầng
  sáng làm nổi bật; là hình tĩnh (không xoay, không chuyển động); giống nhau cho mọi HV và workspace; tới khi sẵn sàng là
  một hình giữ chỗ trung tính cùng cỡ (AC-14.8). Chỉ có trên bản 3D (bản 2D không có "Chỉ đường").
- **Kiểu giọt nước trong suốt** (V26-49, theo người dùng: "trong suốt theo style chibi giọt nước") — kiểu của bốn nút
  tròn "Phóng to", "Thu nhỏ", "Về nhân vật", "Chỉ đường" và của menu "Chỉ đường" (REQ-16), cùng kiểu với các phần tử chat
  của 020 (020 §7): nền bán trong suốt làm nhòe phần bản đồ phía sau, viền sáng mảnh, một vệt sáng, bo tròn (nút hình
  tròn, menu bo góc). **Độ đục** = mức che phủ của một nền (0 % trong suốt hoàn toàn, 100 % che hết phía sau); **độ đục
  tổng** ở một điểm = mức che phủ của mọi lớp nằm giữa bản đồ và người xem ở điểm đó: ≤ 70 % ở mọi điểm của nút và menu.
  Tương phản đo trên màu thực tế ngay sau chữ / biểu tượng / viền trong trường hợp xấu nhất (bản đồ toàn đen hoặc toàn
  trắng phía sau): chữ ≥ 4,5:1; biểu tượng và viền của bốn nút tròn ≥ 3:1 (AC-16.2). **Viền ngoài của menu** (V26-50,
  theo chủ dự án: "bỏ border màu đen bên ngoài, thay bằng màu xám nhạt") là đường mảnh 1 – 2 px màu xám nhạt, không phải
  đạt 3:1 — menu được nhận ra nhờ các dòng có chữ, bóng đổ mềm và viền sáng; đo được: trên nền thử toàn trắng tương phản
  giữa viền và nền trắng từ 1,1:1 đến 2:1, trên nền thử toàn đen viền không tối hơn nền menu ngay bên trong (AC-16.5).
  Thiết bị yêu cầu giảm độ trong suốt, tăng tương phản
  hoặc tương phản cao → nền đục ≥ 95 % (AC-16.3). **Không thuộc** kiểu này (giữ như trước): thanh trên, góc số dư và
  "Lịch sử xu", tên lơ lửng, dấu đích, mọi phần của bản 2D, màn hình đang tải và S27. Màu, độ nhòe, vệt sáng cụ thể thuộc
  thiết kế (`docs/design/DESIGN.md`), không phải tiêu chí kiểm thử ngoài các con số trên.
- **Nhân vật trên bản đồ** — nhân vật của HV (011) đứng hoặc đi trên mặt đi được; vị trí, đích, dấu đích và hành động
  công trình đang chờ (chỉ khi đích đặt bằng cách chạm công trình — AC-12.6; chọn trong "Chỉ đường" không có hành động
  chờ — AC-15.3) chỉ tồn tại trong lần mở S26 đó, không lưu ở đâu (AC-12.2); tốc độ đi cố định (AC-12.7).
- **Sảnh chờ** — trạng thái trước khi vào một trò chơi: trò chơi, cài đặt đang chọn (cấp HSK, chế độ chơi, âm thanh tùy
  trò chơi). Cài đặt "Chế độ chơi" và "Âm thanh" lưu trên từng thiết bị; "Cấp HSK" theo quy tắc của 017.
- **Câu chữ mới của V26-45 (nguyên văn):** nút "Về nhân vật" (AC-13.3, AC-13.4); dòng "Không tải được nhân vật của bạn.
  Đang dùng nhân vật mặc định." (AC-12.10).
- **Câu chữ mới của V26-48 (nguyên văn):** nút "Chỉ đường" (AC-14.1); tiêu đề bảng "Chỉ đường" và nút "Đóng" (AC-14.2);
  tên và mô tả ngắn của điểm đến #7 – #10 (bảng "Điểm đến chỉ đường" ở trên). *Tiêu đề, nút "Đóng" và mô tả của #7 –
  #10 bỏ ở V26-49; tên "Cổng Khu trò chơi" bỏ ở V26-50.*
- **Câu chữ của V26-49 (nguyên văn):** tên đọc được và chú thích "Chỉ đường" của nút tròn (AC-14.1); tên ngắn của 10
  dòng menu (bảng "Điểm đến chỉ đường" ở trên — #7 "Quảng trường"); nhãn "Đang chơi dở" ở dòng #2 (AC-14.2). *Từ V26-50
  menu có 5 dòng, không nhãn.*
- **Câu chữ của V26-50 (nguyên văn):** tên ngắn của 5 dòng menu "Khu trò chơi", "Cửa hàng", "Quảng trường", "Hồ và cầu
  gỗ", "Chòi nghỉ mát" (bảng "Điểm đến chỉ đường" ở trên; "Khu trò chơi" cùng chữ với biển hiệu của lô).
- Tham chiếu (không thuộc module này): ví xu, "Lịch sử xu", giới hạn ngày, trò chạy, Cửa hàng (017); lượt AI là triệu phú
  và nhãn "Đang chơi dở" (018); nhân vật chibi (011); tài khoản, khóa, xóa (001); HV khác, trò chuyện riêng, Kênh chung
  trên S26 (020).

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
- Thiết bị không có 3D: bản đồ 2D dạng lưới thẻ; sảnh chờ trò chạy tắt "3D" và chọn sẵn "Chế độ đơn giản" (AC-11.3,
  AC-9.4); nhân vật 2D (AC-11.4). Mất 3D giữa chừng: chuyển 2D, không mất cài đặt (NFR-8).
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
  công trình (AC-4.3).
- Đang đi tới "Cửa hàng" thì chạm "AI là triệu phú": chỉ "AI là triệu phú" được thực hiện khi tới nơi (AC-12.8). Đang đi
  tới một công trình thì mở "Lịch sử xu" hoặc chọn một mục của danh sách tương đương: nhân vật dừng, hành động đang chờ bị
  bỏ (AC-12.9); mục được chọn thực hiện ngay (AC-11.1).
- Kéo bản đồ khi nhân vật đang đi: nhân vật đi tiếp, góc nhìn thôi đi theo tới khi "Về nhân vật" hoặc đích mới
  (AC-13.2, AC-13.3). Phóng to / thu nhỏ khi đang đi: nhân vật đi tiếp, góc nhìn vẫn đi theo ở mức mới (AC-13.1). Xoay
  điện thoại hay đổi cỡ cửa sổ khi đang đi: nhân vật đi tiếp, giới hạn của AC-5.1, AC-5.2 tính lại.
- Giảm chuyển động hoặc thiết bị chậm (AC-11.5, AC-11.6): chạm đích → nhân vật ở ngay đích; chạm công trình → nhân vật ở
  ngay trước cửa rồi hành động thực hiện. Bản 2D và danh sách tương đương: không có đi bộ, hành động ngay (AC-11.1,
  AC-11.3).
- Không tải được nhân vật đã lưu: S26 dùng nhân vật mặc định cho việc đi bộ và báo một lần (AC-12.10); sảnh chờ vẫn theo
  AC-11.4. HV đổi nhân vật (011) trên thiết bị khác khi đang ở S26: nhân vật mới xuất hiện ở lần mở S26 kế tiếp.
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
- **Menu "Chỉ đường" trên mọi chiều rộng và bằng bàn phím (V26-49; sửa V26-50):** ở 360×640, 390×844 và 1920×1080 menu
  gắn cạnh nút (không trượt từ cạnh dưới), đủ 5 dòng, không cuộn, không thanh cuộn; ở 1920×1080 menu rộng ≤ 280 px
  (NFR-10). Điện thoại cầm ngang (ví dụ 640×360) hay cửa sổ máy tính rất thấp không chứa đủ 5 dòng → menu vẫn nằm trọn
  trong cửa sổ, cuộn bằng vuốt, bánh xe chuột / bàn di chuột hay phím mũi tên (dòng có tiêu điểm luôn hiện trong menu),
  không hiện thanh cuộn; vuốt trong menu không kéo bản đồ và không chọn dòng (AC-14.9); xoay điện thoại khi menu đang
  mở → menu vẫn nằm trọn trong cửa sổ, cuộn hay không theo cỡ mới. Bàn phím: mũi tên lên ở "Khu trò chơi" → "Chòi nghỉ
  mát", mũi tên xuống ở "Chòi nghỉ mát" → "Khu trò chơi", Home / End; Tab → menu đóng, tiêu điểm sang phần tử kế tiếp
  sau nút "Chỉ đường", nhân vật không đi (AC-14.4, AC-14.5). HV có lượt 018 đang diễn ra → menu không có nhãn "Đang
  chơi dở" (nhãn vẫn ở tên lơ lửng — AC-4.4 — và danh sách tương đương — AC-11.1); trình đọc màn hình đọc "Khu trò chơi"
  (AC-14.2, AC-14.4).
- **Biểu tượng 3D (V26-49; sửa V26-50):** mở menu ngay khi S26 vừa mở, biểu tượng chưa sẵn sàng → hình giữ chỗ cùng cỡ,
  chọn dòng vẫn đi; biểu tượng thay vào sau đó không làm dòng nào nhảy (AC-14.8); trong ≤ 2 giây sau khi bản đồ tải xong
  mọi biểu tượng đã hiện (NFR-10). Nhân vật của HV đang đứng trước cửa "Cửa hàng" hay HV khác (020) đứng ở quảng trường
  hoặc dưới cổng vòm → biểu tượng "Cửa hàng" / "Quảng trường" / "Khu trò chơi" không có nhân vật nào (AC-14.7). Giảm
  chuyển động → biểu tượng vốn là hình tĩnh, không đổi. Hai HV của hai workspace khác nhau → cùng một bộ biểu tượng
  (AC-14.7). Mất 3D giữa chừng → bản 2D, không có nút hay menu "Chỉ đường" (AC-11.3). Màn hình tỷ lệ điểm ảnh 2 (điện
  thoại, máy Retina) → ảnh mỗi biểu tượng ≥ 176 × 176 điểm ảnh, không nhòe (NFR-10); đổi tỷ lệ điểm ảnh khi S26 đang mở
  (phóng to trình duyệt, kéo cửa sổ sang màn hình khác) → không bắt buộc tạo lại biểu tượng, NFR-10 đo theo tỷ lệ lúc S26
  mở.
- **Nút tròn và menu giọt nước (V26-49; sửa V26-50):** phía sau nút / menu là bãi cỏ sáng, mái nhà tối, đài phun nước
  hay (khi kiểm thử) nền toàn đen / toàn trắng → chữ ≥ 4,5:1, biểu tượng và viền của bốn nút ≥ 3:1 (AC-16.2); viền ngoài
  của menu là đường xám nhạt, không còn đường viền đen hay tối — trên nền toàn trắng viền nhạt (1,1:1 – 2:1) nhưng menu
  vẫn nhận ra được nhờ các dòng, bóng đổ mềm và vệt sáng, trên nền toàn đen viền là một đường sáng (AC-16.5); thiết bị
  yêu cầu giảm độ trong suốt hay tăng tương phản → nút và menu đục, viền menu theo chế độ đó (AC-16.3); "Phóng to" tắt ở mức lớn nhất vẫn theo kiểu giọt nước (AC-5.3, AC-16.1);
  chạm vào phần trong suốt của một nút → nút thực hiện như chạm vào nút, nhân vật không đi (AC-16.4); bản 2D giữ nút như
  trước. Thanh trên, góc số dư, "Lịch sử xu", tên lơ lửng không đổi kiểu (§7).
- **"Chỉ đường" khi giảm chuyển động, thiết bị chậm, bản 2D (V26-48):** giảm chuyển động / AC-11.6 → nhân vật ở ngay
  điểm đến, góc nhìn không trượt, không mở công trình (AC-15.5); bản 2D không có nút "Chỉ đường" (AC-11.3, AC-14.1); số
  dư không tải được không ảnh hưởng "Chỉ đường" (AC-6.4).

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
  động), có nhân vật hay riêng theo HV; biểu tượng 3D ở danh sách tương đương hay bản 2D; kiểu giọt nước cho thanh trên,
  góc số dư, "Lịch sử xu", tên lơ lửng, dấu đích, màn hình đang tải hay S27; HV tự chỉnh độ trong suốt; chú thích cho các
  nút khác ngoài "Chỉ đường"; đổi chỗ hay kéo cột nút bản đồ.
- (V26-50) Dòng riêng cho từng tòa nhà trò chơi hay "Sắp ra mắt" trong menu "Chỉ đường" (gộp vào "Khu trò chơi"); menu
  phụ hay danh sách trò chơi mở ra sau khi tới "Khu trò chơi"; tự mở một trò chơi khi tới "Khu trò chơi"; ổ khóa, nhãn
  "Đang chơi dở" hay nhãn nào khác trong menu; thanh cuộn nhìn thấy được trong menu; viền ngoài tối / đen cho menu; tạo
  lại biểu tượng 3D khi tỷ lệ điểm ảnh đổi trong lúc S26 đang mở.
- (V26-48) Đường chỉ dẫn vẽ trên mặt đất hay mũi tên chỉ hướng; ô tìm kiếm, nhóm hay lọc trong menu "Chỉ đường"; điểm
  đến do HV tự thêm, đánh dấu yêu thích; nhà trang trí, con phố hay HV khác làm điểm đến (020 có "Đi tới"); thời gian đi
  ước tính; bản đồ thu nhỏ (minimap); "Chỉ đường" trên bản 2D; tự thực hiện hành động công trình khi tới nơi bằng "Chỉ
  đường"; mở rộng thị trấn hay thêm con phố mới; đi vào trong bìa rừng hay có đường xuyên rừng; vật cản tự di chuyển.
- Nhạc nền hay âm thanh trên bản đồ S26 (âm thanh chỉ là cài đặt của từng trò chơi trong sảnh chờ).
- Trò chơi mới sau công trình "Sắp ra mắt" (mỗi trò chơi mới là một module riêng); tên hay ngày ra mắt của chúng.
- Thể lệ, chọn cấp HSK và đặt cược của "AI là triệu phú" trong sảnh chờ (vẫn ở S25 — 018).
- Thay đổi luật, giới hạn xu hay giá của trò chơi và Cửa hàng (017, 018); nút giỏ hàng trên S26 / S27.
- Tệp mô hình 3D, ảnh hay âm thanh lấy từ bên ngoài cho bản đồ; sao chép ảnh tham khảo.
- Ghi nhận, thống kê hay hiển thị cho GV việc HV mở bản đồ hay sảnh chờ.

## 10. Assumptions & Dependencies

Quyết định của stakeholder được dùng: D1, V14-1 / V15 (Tự học chỉ cho HV, riêng tư), V26-25 / V26-28 / V26-33 (017: ví
xu, Cửa hàng 3D, S22), V26-34 (018), V26-19 / V26-33 (nhân vật 011), **V26-44** (2026-11-04: module 019 — §12),
**V26-45** (2026-11-05: bản đồ phố phường và nhân vật đi bộ — §12), V26-46 (2026-11-05: module 020 dựa trên S26),
**V26-47** (2026-11-05: công viên trung tâm, nhà nhiều kiểu, lô Khu trò chơi — §12), **V26-48** (2026-11-05: góc nhìn
đi theo từ góc nhìn ban đầu ở mức 50 %, đi được mọi chỗ trên mặt đất tới bìa rừng, "Chỉ đường", khung chat trong suốt
của 020 — §12), **V26-49** (2026-11-06: menu "Chỉ đường" dọc có biểu tượng 3D và tên ngắn, nút bản đồ tròn kiểu giọt
nước; chat của 020 chỉ mở từ nút tròn — §12), **V26-50** (2026-11-06: menu "Chỉ đường" 5 dòng với điểm đến "Khu trò
chơi" thay các tòa nhà trò chơi, viền ngoài xám nhạt, không thanh cuộn, biểu tượng 3D nét hơn — §12).

Phụ thuộc module:

- **001** — tài khoản HV, định tuyến theo vai trò, A01, A05, thanh tab của HV. Thanh tab thêm mục "Giải trí" (AC-1.1);
  001 AC-20.1 ("Tự học" trên thanh tab) vẫn đúng. **Không cần đổi spec 001** (cùng cách của 017, V26-29): 019 tự sở hữu
  định tuyến của S26, S27 (AC-2.2, AC-2.3) và mục "Giải trí".
- **011** — nhân vật chibi của HV (đã lưu hoặc mặc định), vẽ trên S27 đúng như 011 vẽ, kể cả bản 2D, và đi bộ trên S26
  (V26-45; chỉ chính HV thấy nhân vật của mình qua 019 — người khác thấy theo 020). Không cần đổi spec 011 vì 019.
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
- **020** "Thành phố trực tuyến" (V26-46) — dựa trên S26 của 019: hiển thị HV khác đang online, trò chuyện riêng, Kênh
  chung; dùng mặt đi được, điểm xuất phát, tốc độ đi và bản 2D của 019. 019 không phụ thuộc 020; khi 020 chưa có, S26 chỉ
  có nhân vật của chính HV.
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
  `test-cases.md` cần cập nhật sau khi duyệt lại.
- Mã màn hình S26 "Giải trí" và S27 "Sảnh chờ" là hai mã S kế tiếp còn trống (S21 không dùng lại; S22 – S24 thuộc 017,
  S25 thuộc 018). S27 là một màn hình dùng cho mọi trò chơi, nội dung theo trò chơi. Prototype
  `specs/screen-flow-design.html` chưa có S26, S27 — khi lệch, spec này là chuẩn; nút và menu "Chỉ đường" (V26-48,
  V26-49, V26-50) cũng chỉ được mô tả ở spec này (§7, REQ-14, REQ-16).
- Bản đồ 3D khó quan sát bằng công cụ kiểm thử: kế hoạch (plan) phải nêu cách QA đọc được công trình, nhãn và góc nhìn
  qua danh sách tương đương (AC-11.1) và cách ép bản 2D / giảm chuyển động / thiết bị chậm khi kiểm thử; từ V26-45 thêm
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

## 11. Open Questions

Không có câu hỏi mở chặn việc lập kế hoạch (2026-11-06, sau V26-50). Các điểm người duyệt có thể muốn đổi đều là giả định có ghi lý
do ở §12 (tên "Chạy cùng chibi", số công trình "Sắp ra mắt", vị trí mục trên thanh tab, thời gian tối thiểu của màn hình
đang tải, bản 2D dạng lưới thẻ; từ V26-45: góc nhìn ban đầu thấy toàn bộ, điểm xuất phát, tốc độ đi 3 – 8 giây, quy tắc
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
