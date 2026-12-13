---
id: 008
slug: scoring-leaderboard
title: Scoring and Leaderboard
status: implementing
branch: feat/008-scoring-leaderboard
created: 2026-10-18
updated: 2026-12-13
approved_by: canhnl

node .sdd/scripts/sdd.mjs approve 008 --by “canh
approved_at: 2026-12-13
reopened_reason: V26-116: S09 list of every HV in N in pages of 10; stage shows only the podium three below 1024 px (owner decision, code first) — re-approval pending
---

# Scoring and Leaderboard (Điểm & Xếp hạng)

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

> **Cập nhật 2026-12-13 (V26-116 — danh sách xếp hạng gồm mọi HV của Lớp, chia trang 10 dòng; trên màn hình hẹp sân khấu chỉ còn 3 nhân vật trên bục, theo người dùng):** yêu cầu của chủ dự án (canh, 2026-12-13, nguyên văn; dấu "/" thay cho xuống dòng): «tôi muốn sữa lại chỗ ranking này 1 xíu / Trên web / Phần lít item thẻ bên dưới cũng hiện hết thành viên trong lớp / Như sân khấu nhân vật chibi / Và có navigation để chuyển danh sách / 1 page là 10 thành viên / Còn trên mobile thì cũng giống vậy / Nhưng phần sân khấu chibi chỉ hiện 3 nhân vật top 1,2,3 thôi». Mã làm trước, spec ghi theo mã (quy tắc V26-107) — chủ dự án xác nhận khi duyệt lại. **Danh sách bên dưới bục** không còn dừng ở 10 hạng đầu: nó gồm **mọi HV được đếm vào N** trừ 3 dòng đầu đã đứng trên bục (hoặc thành thẻ khi không có 3D), theo thứ tự REQ-6, HV chưa có hạng ở cuối với "—" và "0,0" (AC-7.1), **10 dòng mỗi trang** với thanh chuyển trang bên dưới (AC-7.30) — như nhau trên máy tính và điện thoại. **Sân khấu 3D:** trên màn hình rộng từ 1024 px (máy tính) không đổi — mọi HV của N quanh bục với bóng tên viết gọn; trên màn hình hẹp hơn 1024 px (điện thoại, máy tính bảng dọc) chỉ còn **3 nhân vật trên bục**, không nhân vật quanh bục và không bóng (AC-7.31). "Vị trí của tôi" (AC-7.2), thông báo AC-7.5, lối vào hồ sơ (AC-7.6), S12 / S10 và tab Xếp hạng của GV (T04) không đổi. NFR-7 nới ra: họ tên đầy đủ, ảnh đại diện và hạng của mọi HV của N nay được gửi đến thiết bị HV cho danh sách (trước chỉ 10 hạng đầu). **Viết lại:** AC-7.1, AC-7.2, AC-7.9, AC-7.10, AC-7.12, AC-7.13, AC-7.22, AC-7.26, AC-9.1, NFR-2, NFR-7, NFR-9. **Thêm:** AC-7.30, AC-7.31 cuối REQ-7. Không đánh số lại; không AC nào bị bỏ. §12 Session 2026-12-13 (V26-116). Spec trở lại `clarified`, chờ duyệt lại.

> **Cập nhật 2026-11-02 (V26-29 — nhân vật trên S09 vẽ thêm màu da, nhóm "Bộ trang phục" và các món Cao cấp, theo V26-25 / V26-28 của 011 và 017):** nhân vật của 011 nay có **màu da** (6 màu; nhân vật đã lưu trước V26-25 chưa có màu da được vẽ với màu da **"Sáng"** — 011 AC-19.2), nhóm mới **"Bộ trang phục"** (Áo dài Việt Nam, Đầm búp bê xòe — mặc thay cả áo và quần / váy, có màu) và **các món Cao cấp** mua ở Cửa hàng của 017 (Vương miện, Nón lá, Cờ Việt Nam, Thanh kiếm, Tấm bằng "HSK9", Áo dài Việt Nam, Đầm búp bê xòe). Sân khấu 3D của S09 vẽ đúng các lựa chọn đó như mọi lựa chọn khác (AC-7.8). Cờ Việt Nam, Thanh kiếm và Tấm bằng "HSK9" là đồ cầm tay: theo cùng quy tắc với "Gậy phép thuật", không được vẽ trong tư thế cần cả hai tay trên bục (§8, giả định). **Chỉ là trình bày**: không có nhãn "Cao cấp", giá, xu hay trang bị sở hữu nào trên S09 (011 AC-18.5, 017 AC-13.2); cách tính, xếp hạng, vị trí nhân vật, bóng, danh sách, "Vị trí của tôi", "Điểm của tôi", tab Xếp hạng của GV và dữ liệu gửi đến thiết bị (NFR-7 — màu da và bộ trang phục là lựa chọn của nhân vật đã có trong "nhân vật gốc và lựa chọn, màu của từng nhóm") không đổi. **Viết lại (giữ mã):** AC-7.8; §8, §10, §11 cập nhật. Không thêm, không bỏ, không đánh số lại AC nào. Spec giữ `clarified`, chờ duyệt. §12 Session 2026-11-02 (V26-29 màu da, Bộ trang phục, món Cao cấp).

> **Cập nhật 2026-11-02 (V26-26 — bóng trên nhân vật quanh bục ghi tên viết gọn thay cho họ tên, theo người dùng; thay một phần V26-24):** bóng trên đầu mỗi nhân vật đứng quanh và phía sau bục (AC-7.12) **không còn ghi họ tên đầy đủ** mà ghi **tên viết gọn**: tên (từ cuối của họ tên) bỏ dấu tiếng Việt (đ / Đ thành d / D), chữ cái đầu viết hoa, nối liền với chữ cái đầu đã bỏ dấu, viết hoa của mọi từ còn lại, lấy từ từ đứng ngay trước tên ngược về từ đầu tiên — ví dụ "Nguyễn Linh Cảnh" → "CanhLN", "Nguyễn Văn An" → "AnVN", "Trần Thị Bình" → "BinhTT", "Nguyễn Thị Minh Khai" → "KhaiMTN", "An" → "An" (AC-7.28). Bóng của chính HV ghi tên viết gọn kèm " (bạn)" và điểm (ví dụ "CanhLN (bạn)"); "0,0 điểm", không chạm được, không chồng lấn và rút gọn bằng "…" (nay là quy tắc an toàn cho tên rất dài) giữ nguyên. **Nhãn của 3 dòng đầu trên bục, danh sách 10 hạng đầu và "Vị trí của tôi" vẫn dùng họ tên đầy đủ** (AC-7.29); S10, S12 (011) và tab Xếp hạng của GV không đổi. Hai bạn có thể có cùng tên viết gọn — chấp nhận, không thêm ký tự phân biệt (bóng là trang trí; họ tên đầy đủ vẫn ở danh sách và S12). NFR-7 chặt hơn V26-24: với HV ngoài 10 hạng đầu, thiết bị HV chỉ nhận tên viết gọn (không còn họ tên đầy đủ) cùng nhân vật và Điểm xếp hạng. Mã quyết định: V26-25 đã được dùng cùng ngày cho trò chơi của module 017, nên thay đổi này mang mã **V26-26**. **Viết lại:** AC-7.12, AC-7.22, AC-7.23, AC-7.25, AC-9.1, NFR-7, NFR-9, US-11. **Thêm:** AC-7.28, AC-7.29 cuối REQ-7. Không đánh số lại; không AC nào bị bỏ. §7 – §11 cập nhật. §12 Session 2026-11-02 (V26-26 tên viết gọn trong bóng).

> **[Phần "họ tên" trong bóng: thay bởi V26-26 — bóng ghi tên viết gọn; phần còn lại vẫn có hiệu lực] Cập nhật 2026-11-02 (V26-24 — bóng tên và điểm trên đầu mỗi nhân vật quanh bục, theo người dùng; thay quy tắc "không nhãn" của V26-19 / V26-23):** trên sân khấu 3D của S09, **mỗi nhân vật đứng quanh và phía sau bục** (mọi HV được đếm vào N, trừ 3 dòng đầu trên bục — giữ nhãn như hiện có) có **một bóng nhỏ trên đầu ghi họ tên và Điểm xếp hạng** của HV đó dạng "x,x điểm" (một chữ số thập phân như mọi nơi khác), **kể cả HV ngoài 10 hạng đầu** và HV chưa có hạng ("0,0 điểm"). Bóng của chính HV đang xem ghi họ tên kèm "(bạn)" và điểm, **thay cho nhãn "Bạn" riêng**. Bóng không chạm được (như nhân vật), tên dài rút gọn bằng "…", bóng không che bóng khác, nhân vật, bục hay nhãn của 3 dòng đầu; hoạt ảnh dừng / giảm chuyển động: bóng vẫn hiện, đứng yên. Không có 3D: không sân khấu, không bóng, danh sách vẫn tối đa 10 dòng. Danh sách xếp hạng bên dưới sân khấu **vẫn tối đa 10 dòng**; trên sân khấu mọi bạn cùng lớp thấy tên và Điểm xếp hạng của mọi người. NFR-7: họ tên và Điểm xếp hạng của mọi HV trong N được gửi đến thiết bị HV cùng nhân vật (với HV ngoài 10 hạng đầu vẫn không kèm mã, ảnh đại diện hay hạng). Sân khấu vẫn bị trình đọc màn hình bỏ qua — đánh đổi về trợ năng ghi ở §12 (không chặn). **Viết lại:** AC-7.12, AC-7.13, AC-9.1, NFR-6, NFR-7, NFR-9, US-11. **Thêm:** AC-7.22 – AC-7.27 cuối REQ-7 (AC-7.16 – AC-7.21 đã bỏ, không dùng lại). Không đánh số lại; không AC nào bị bỏ; AC-7.11 (thứ tự quanh bục) không đổi. §7 – §11 cập nhật. §12 Session 2026-11-02 (V26-24 bóng tên và điểm trên mỗi nhân vật).

> **Cập nhật 2026-11-02 (V26-23 — trở lại S09 đang chạy, "Vị trí của tôi" không ghim, theo người dùng; thay V26-20 và V26-21):** theo yêu cầu "Giữ spec UI như hiện tại", spec mô tả lại đúng S09 đã được xây dựng và đang chạy — hành vi V26-19 (code của V26-20 đã được hoàn lại; nhân vật nhỏ trên thẻ và "Động tác" của V26-21 chưa từng được xây dựng): S09 "Bảng xếp hạng lớp" **giữ hai phân đoạn "Xếp hạng" và "Điểm của tôi"** với một bộ chọn lớp — **không có màn hình S21**, không có mục "Điểm của tôi" riêng trên thanh tab; sân khấu 3D có nhân vật của 3 dòng đầu trên bục (tư thế, cúp, huy chương, nhãn theo hạng) và **mọi HV khác được đếm vào N đứng quanh và phía sau bục** như nhân vật của chính họ, không nhãn (trừ "Bạn"), không chạm được; bên dưới sân khấu là danh sách 10 hạng đầu (hạng 4 – 10 dạng thẻ) rồi "Vị trí của tôi"; **thẻ không có nhân vật nhỏ, 011 không có nhóm "Động tác"**. **Thay đổi hành vi mới:** dòng "Vị trí của tôi" **không còn ghim** — hiển thị đúng một lần bên dưới danh sách (sau thẻ hạng 10, hoặc sau sân khấu / thông báo của AC-7.5 khi bên dưới sân khấu không có dòng nào), trong luồng trang và cuộn cùng trang; nội dung ("Hạng r/N", Điểm xếp hạng, "(bạn)", thông báo của AC-7.3) không đổi. Trình bày, không có AC: sân khấu rộng rãi hơn — bục và các nhân vật giãn ra để nhân vật quanh / phía sau bục không che nhau và thấy rõ trang phục; vẫn không pháo hoa, không băng rôn hay chữ, nền là tông giấy của trang (V26-21, V26-22). **Khôi phục câu chữ V26-19 (giữ mã):** AC-7.1, AC-7.5 – AC-7.7, AC-7.9 – AC-7.15 (AC-7.11, AC-7.12 có lại), AC-8.1, AC-8.2, AC-8.4 – AC-8.6, AC-9.1, AC-9.2, AC-9.5, AC-9.6, AC-11.1, AC-11.5, AC-11.8, AC-11.14, AC-11.16, AC-13.1 – AC-13.4, NFR-1, NFR-2, NFR-5, NFR-6, NFR-7, NFR-9, US-1, US-2, US-4, US-11, §1 – §3, §7 – §10. **Viết lại:** AC-7.2. **Bỏ (mã không dùng lại):** AC-7.16 (đã bỏ ở V26-21), AC-7.17 – AC-7.21, AC-8.7, AC-11.19, AC-11.20, US-12. Không đánh số lại. `specs/modules.json` bỏ S21. §12 Session 2026-11-02 (V26-23 trở lại S09 đang chạy, "Vị trí của tôi" không ghim).

> **[Thay thế bởi V26-23: S09 trở lại hành vi V26-19 đang chạy — nhân vật quanh bục có lại (AC-7.11, AC-7.12 khôi phục), không có nhân vật nhỏ trên thẻ hay "Động tác", không có S21; AC-7.17 – AC-7.21 bỏ; phần trình bày "không pháo hoa" vẫn áp dụng] Cập nhật 2026-11-02 (V26-21 — chỉ top 3 là nhân vật chibi trên bục, hạng 4–10 trở lại dạng thẻ có nhân vật nhỏ làm động tác HV chọn, theo người dùng; thay một phần V26-20 và V26-19):** trên sân khấu 3D của S09 **chỉ còn nhân vật của 3 dòng đầu** đứng trên bục với tư thế theo hạng như hiện có (hạng 1 cầm cúp và nhảy, hạng 2 – 3 đeo huy chương và vỗ tay); **không còn nhân vật nào khác** trên sân khấu (bỏ cộng đồng nhân vật quanh bục của V26-19 và nhãn "Bạn"). **10 dòng đầu trở lại** (AC-7.1 như trước V26-20): 3 dòng đầu là nhãn trên nhân vật ở bục, **các dòng thứ 4 – 10 là danh sách thẻ** bên dưới sân khấu. Mỗi thẻ hạng 4 – 10 và thẻ ghim "Vị trí của tôi" có **một nhân vật chibi nhỏ** của HV đó ở bên phải, ngay cạnh Điểm xếp hạng, **lặp lại tại chỗ "động tác" HV đã chọn** ở S10 (module 011 thêm nhóm "Động tác": Nhảy · Vỗ tay · Vẫy tay · Ngồi · Nằm · Xoay vòng · Múa; mặc định "Nhảy"). Không có 3D: không có nhân vật nào (kể cả nhân vật nhỏ), 10 dòng đầu dạng thẻ; thiết bị yêu cầu giảm chuyển động hoặc HV chọn "Dừng hoạt ảnh": mọi nhân vật đứng tĩnh. NFR-7: chỉ gửi nhân vật của 10 dòng đầu và của chính HV xem. Giữ từ V26-20: S21 "Điểm của tôi" là mục riêng trên thanh tab, S09 không phân đoạn, một Lớp ghi nhớ chung. Bỏ từ V26-20: danh sách hạng 4–10 bị bỏ (AC-7.16) và sân khấu "toàn trang" (NFR-5 trở lại một câu đo được, không còn phủ toàn vùng nội dung). Pháo hoa bị bỏ; từ V26-22 (2026-11-02) không còn băng rôn hay chữ nào trên sân khấu, nền của sân khấu là tông giấy của trang (không ảnh nền) — trình bày, không có AC. Viết lại AC-7.1, AC-7.2, AC-7.5, AC-7.6, AC-7.9, AC-7.10, AC-7.13 – AC-7.15, AC-8.5, AC-8.6, AC-9.1, AC-9.6, NFR-2, NFR-5, NFR-6, NFR-7, NFR-9; **bỏ AC-7.11, AC-7.12, AC-7.16** (mã không dùng lại); thêm AC-7.17 – AC-7.21; sửa US-2, US-11, US-12, §1, §3, §7 – §11. Không đánh số lại. §12 Session 2026-11-02 (V26-21 top 3 chibi, thẻ có chibi nhỏ, động tác).

> **[Thay thế bởi V26-23: không có S21 hay mục "Điểm của tôi" riêng trên thanh tab (code của V26-20 đã được hoàn lại); S09 giữ hai phân đoạn "Xếp hạng" và "Điểm của tôi"; AC-8.7, AC-11.19, AC-11.20, US-12 bỏ] Cập nhật 2026-11-02 (V26-20 — "Xếp hạng" và "Điểm của tôi" thành hai mục riêng trên thanh tab, theo người dùng):** "Điểm của tôi" rời S09 thành **màn hình HV riêng S21 "Điểm của tôi"** (đường dẫn `/hv/diem-cua-toi`) với **mục riêng trên thanh tab của HV ngay sau "Xếp hạng"** (thứ tự: Lớp của tôi · Bài thi · Tự học · Xếp hạng · Điểm của tôi · Tài khoản). Nội dung và hành vi của "Điểm của tôi" giữ nguyên (tóm tắt, nhóm "Bài tập" với ô chọn "Bài", nhóm "Bài thi", lối vào S06 / S08); S21 có bộ chọn lớp theo REQ-8 với **một Lớp ghi nhớ chung cho S09 và S21**, cùng "Cách tính điểm", "Cập nhật lúc …" và "Làm mới". S09 "Bảng xếp hạng lớp" **không còn phân đoạn** và **bỏ danh sách hạng 4–10**: về bạn cùng lớp, S09 chỉ còn **3 dòng đầu** (nhãn trên sân khấu, hoặc thẻ khi không có sân khấu) và nhân vật của mọi HV trong N; "Vị trí của tôi" vẫn ghim. Sân khấu dùng **toàn bộ vùng nội dung** (NFR-5); cách dựng không gian "4 chiều, đa góc" (máy quay quanh bục, cộng đồng nhân vật đứng quanh hướng về bục và chung vui) là trình bày, không có AC. Viết lại AC-7.1, AC-7.2, AC-7.5, AC-7.6, AC-7.7, AC-7.10, AC-7.13, AC-8.1, AC-8.2, AC-8.4 – AC-8.6, AC-9.1, AC-9.2, AC-9.5, AC-9.6, AC-11.1, AC-11.5, AC-11.8, AC-11.14, AC-11.16, AC-13.1 – AC-13.4, NFR-1, NFR-2, NFR-5, NFR-6, NFR-7, NFR-9; thêm AC-7.16, AC-8.7, AC-11.19, AC-11.20 và US-12; sửa US-1, US-2, US-4, US-11; §1 – §11 cập nhật. Không đánh số lại; không AC nào bị bỏ. §12 Session 2026-11-02 (V26-20 tách Xếp hạng / Điểm của tôi).

> **[Có hiệu lực lại từ V26-23 (2026-11-02), sau V26-20 và V26-21; phần "không có nhãn (trừ "Bạn")" và "không tên, điểm" cho nhân vật quanh bục: thay bởi V26-24 — bóng tên và điểm] Cập nhật 2026-11-01 (V26-19 — mọi HV của lớp là nhân vật chibi tùy chỉnh quanh bục, theo người dùng; thay V26-13):** trên sân khấu 3D trang trí của S09 (V26-12, V26-14 … V26-18) **mọi HV được đếm vào N của "Hạng r/N"** (HV đã kích hoạt hiện là thành viên, kể cả HV chưa có hạng và HV bị khóa) xuất hiện như **nhân vật chibi của chính họ** — nhân vật HV đã lưu ở S10 (module 011: nhân vật gốc Nam / Nữ, tóc + màu, nón, áo + màu, quần / váy + màu, phụ kiện, giày dép) hoặc nhân vật mặc định của 011. HV thuộc 3 dòng đầu đứng trên bục với tư thế, cúp, huy chương và nhãn như hiện có; mọi HV khác **đứng quanh và phía sau bục**, theo thứ tự được thêm vào Lớp, **không có nhãn** (trừ nhãn "Bạn" trên nhân vật của chính HV đang xem), không chạm được. NFR-7 cho phép gửi nhân vật của mọi HV đó (với HV ngoài 3 dòng đầu: chỉ nhân vật, không mã, tên, ảnh, hạng hay điểm). Thêm NFR-9 (100 nhân vật trên điện thoại tầm trung) và cách xử lý thiết bị yếu / không có 3D. Tab Xếp hạng của GV (T04) không đổi. Viết lại AC-7.8; thêm AC-7.9 – AC-7.15 cuối REQ-7 và US-11; sửa AC-9.1, NFR-7; §7 – §12 cập nhật. Không đánh số lại; không AC nào bị bỏ. §12 Session 2026-11-01 (V26-19 nhân vật chibi tùy chỉnh).

> **[Thay thế bởi V26-19] Cập nhật 2026-11-01 (V26-13 — hình nhân vật trên bục theo Giới tính, theo người dùng):** trên sân khấu 3D trang trí của S09 (V26-12), nhân vật trên cột của mỗi HV thuộc 3 dòng đầu danh sách xếp hạng dùng **hình nhân vật nam** khi Giới tính của HV là Nam, **hình nhân vật nữ** khi là Nữ và **hình nhân vật mặc định** khi HV chưa đặt Giới tính. Giới tính là trường tùy chọn mới của tài khoản HV do GV đặt (module 001 REQ-21). NFR-7 cho phép gửi Giới tính (chỉ Nam / Nữ / chưa đặt) của đúng 3 dòng đầu đến thiết bị HV. Sân khấu vẫn là trang trí (trình đọc màn hình bỏ qua; mọi thông tin vẫn ở các thẻ bục bên dưới), tư thế, cúp và huy chương theo hạng không đổi (V26-12). Thêm AC-7.8 cuối REQ-7; sửa NFR-7; §8, §9, §10, §11 cập nhật. Không đánh số lại; không AC nào bị bỏ. §12 Session 2026-11-01 (V26-13 hình nhân vật theo Giới tính).

> **Cập nhật 2026-11-01 (V26-10 — tóm tắt "Điểm của tôi" không có phép tính, theo người dùng):** phần tóm tắt "Điểm của tôi" trên S09 **không còn hiển thị phép tính hay công thức nào** (bỏ dòng "30% × {TB bài tập} + 70% × {TB bài thi} = {Điểm xếp hạng}", không có trọng số "30%" / "70%"); tóm tắt chỉ gồm đúng các giá trị của AC-11.2 (Điểm xếp hạng, hạng, TB bài tập + số bộ, TB bài thi + số bài, "Bộ bài tập đã nộp x/y"). Công thức và ví dụ tính chỉ còn trong mục "Cách tính điểm" (AC-13.1, không đổi). Thay AC-13.5 tại chỗ (giữ mã); sửa US-1, §8, §9, §10. Cách tính, xếp hạng và tab Xếp hạng của GV không đổi. Phần nhìn (ô số liệu nền trắng có viền, không nền xanh đen) là trình bày, không phải AC. §12 Session 2026-11-01 (V26-10 tóm tắt không phép tính).

> **Cập nhật 2026-11-01 ("Điểm của tôi" hai cột, theo người dùng — V26-8):** phân đoạn "Điểm của tôi" của S09 giữ nguyên phần tóm tắt ở trên cùng (AC-11.2, AC-13.5 — nội dung tóm tắt được sửa sau đó ở V26-10); bên dưới, khi màn hình rộng từ 1024 px là **hai cột cạnh nhau: trái nhóm "Bài tập", phải nhóm "Bài thi"**; hẹp hơn 1024 px hai nhóm xếp chồng, "Bài tập" trước. Nhóm "Bài tập" **không còn liệt kê mọi Bài cùng lúc**: ô chọn **"Bài"** liệt kê theo thứ tự Giáo trình các Bài có bộ bài tập được liệt kê, và nhóm chỉ hiển thị các bộ bài tập của Bài đang chọn (mỗi dòng như trước). Bài chọn sẵn là Bài đầu tiên còn bộ "Chưa làm", nếu không có thì Bài cuối cùng của ô chọn; đổi Bài thì danh sách hiển thị lại ngay, không tải lại trang, tóm tắt và nhóm "Bài thi" giữ nguyên; Bài đã chọn được giữ khi HV chuyển qua lại "Xếp hạng" / "Điểm của tôi" hoặc bấm "Làm mới". Nhóm "Bài thi" vẫn gồm mọi bài thi của khóa học, không theo Bài. Dòng "Nội dung đã ẩn" vẫn tính cho cả Lớp, ở cuối nhóm "Bài tập" dưới danh sách, không đổi theo Bài được chọn. Từ 1024 px S09 dùng toàn bộ chiều rộng vùng nội dung (NFR-5). Sửa AC-10.2, AC-11.1, AC-11.3, AC-11.6, NFR-2, NFR-5; thêm AC-11.13 – AC-11.18 và US-10. Không đánh số lại; không AC nào bị bỏ; AC-7.7, AC-11.2, AC-11.4, AC-11.7 – AC-11.12, AC-13.5 giữ nguyên câu chữ. §12 Session 2026-11-01 (V26-8 Điểm của tôi hai cột).

## 1. Summary

Học viên (HV) cần thấy kết quả làm bài tập và bài thi trong lớp được quy thành một **Điểm xếp hạng** rõ ràng
để có động lực "leo rank"; Giáo viên (GV) cần xem "rank điểm của các học viên" trong từng Lớp của mình. Từ
quyết định của stakeholder ngày 2026-10-22, Điểm xếp hạng của một HV trong một Lớp là **trung bình có trọng số
trên thang 0–100: 30% × TB bài tập + 70% × TB bài thi**. TB bài tập là trung bình điểm (0–100) của các **bộ bài
tập được tính** — chỉ những bộ bài tập GV đã đặt **Hạn nộp** trong Lớp (bộ không có Hạn nộp vẫn hiển thị nhưng
không làm được và không tính điểm, 003/005); một bộ được tính khi HV đã nộp (điểm của Bài nộp duy nhất, nộp muộn
vẫn tính đủ) hoặc khi Hạn nộp đã qua mà HV chưa nộp (0 điểm). TB bài thi là trung bình điểm (0–100) của các **bài
thi được tính** — bài thi (module 006) được giao cho Lớp mà HV đã nộp (bài nộp duy nhất của HV được tính ở mọi
Lớp được giao mà HV là thành viên), hoặc đã qua giờ đóng mà HV chưa nộp (0 điểm). Điểm 0 chỉ áp cho HV đã kích hoạt
là thành viên của Lớp lúc Hạn nộp / giờ đóng qua. Chưa có mục nào được tính thì TB tương ứng bằng 0; nhờ vậy mọi HV
trong Lớp được so trên cùng một tập mục.
Việc xem bài học không được theo dõi và không tạo điểm. Module này định nghĩa công thức, quy tắc mục được tính,
làm tròn (một chữ số thập phân), các sự kiện làm điểm thay đổi (nộp bài, đến Hạn nộp / giờ đóng, chấm lại khi GV
sửa đáp án, ẩn section, lưu trữ, đổi/gỡ Hạn nộp, gỡ bài thi, thay đổi thành viên), quy tắc xếp hạng và phá hòa,
**Bảng xếp hạng** cho HV (S09, gồm đúng hai phân đoạn "Xếp hạng" và "Điểm của tôi"; từ "Điểm của tôi" HV mở S06
"Xem lại bài làm" của 005) và cho GV (T04 tab Xếp hạng, có cột TB bài tập, TB bài thi), mục "Cách tính điểm" và
quy tắc riêng tư. Điểm của từng Bài nộp do 005 sở hữu, điểm từng bài nộp bài thi do 006 sở hữu, Hạn nộp theo lớp
do 003 sở hữu; 008 chỉ quy đổi, lấy trung bình, xếp hạng và hiển thị. Mỗi dòng trên S09 và tab Xếp hạng có ảnh
đại diện; trên S09, chạm vào một bạn cùng lớp mở hồ sơ S12 (module 011) và chạm dòng của mình mở S10, nơi hạng
và Điểm xếp hạng hiển thị đúng giá trị do 008 tính.

## 2. Goals & Success Metrics

| Goal | Metric | Target |
|------|--------|--------|
| Tạo động lực "leo rank" cho HV | Tỷ lệ HV của các Lớp Đang học mở S09 ít nhất 1 lần mỗi tuần | ≥ 50% sau 4 tuần sử dụng |
| Khuyến khích nộp bài đúng hạn | Tỷ lệ cặp HV–bộ bài tập có Hạn nộp đã qua mà HV nộp trước Hạn nộp, trung bình các Lớp Đang học | ≥ 70% sau 4 tuần sử dụng |
| Khuyến khích hoàn thành bộ bài tập | Tỷ lệ trung bình "Bộ bài tập đã nộp x/y" của HV trong các Lớp Đang học | ≥ 60% sau 4 tuần sử dụng |
| Điểm minh bạch, tự kiểm tra được | Sai lệch giữa Điểm xếp hạng hiển thị và kết quả tính tay từ TB bài tập, TB bài thi và các dòng chi tiết đang hiển thị (AC-1.5) | 0 sai lệch (NFR-3) |
| Điểm cập nhật kịp thời | Thời gian từ khi bài nộp có điểm / Hạn nộp hoặc giờ đóng qua đến khi điểm mới hiển thị trên S09/T04 | p95 ≤ 10 giây / ≤ 60 giây (NFR-1) |
| Không mất kết quả đã nộp | Số bài nộp (bộ bài tập hoặc bài thi) thôi được tính chỉ vì GV ẩn section, lưu trữ, đổi/gỡ Hạn nộp hoặc gỡ bài thi | 0 (AC-4.1, AC-4.6, AC-4.7, AC-4.9) |
| GV nắm thứ hạng nhanh | Thời gian GV tìm được hạng, TB bài tập, TB bài thi và chi tiết điểm của một HV trong tab Xếp hạng | ≤ 30 giây với 5/5 GV trong kiểm thử khả dụng |

## 3. Actors & Context

- **Học viên (HV)** — dùng điện thoại là chính (360–430 px). Mở tab "Xếp hạng" ở thanh tab dưới để xem
  mình đứng thứ mấy trong lớp, Điểm xếp hạng và hai thành phần TB bài tập, TB bài thi, bộ bài tập nào đã nộp,
  chưa làm hay đã quá hạn, bài thi nào đã thi hay vắng; mở lại bài làm đã nộp (S06 "Xem lại bài làm", 005) để
  xem đáp án và giải thích; chạm vào một bạn cùng lớp để xem hồ sơ của bạn đó (S12, module 011). Có thể thuộc
  nhiều Lớp của cùng một GV (A3).
- **Giáo viên (GV)** — dùng máy tính. Mở T04 › tab Xếp hạng để xem toàn bộ thứ hạng của lớp, TB bài tập,
  TB bài thi và chi tiết điểm từng HV (kể cả mục đã ẩn, đã lưu trữ, đã gỡ khỏi lớp) và động viên HV. GV
  không dùng S09. GV quyết định bộ bài tập nào được tính bằng cách đặt Hạn nộp (003) và bài thi nào được tính
  bằng cách giao bài thi cho lớp (006).
- **Hệ thống** — nhận các sự kiện nghiệp vụ "Bài nộp bộ bài tập có điểm" và "Bài nộp được chấm lại do GV sửa
  đáp án" (005), "Bài nộp bài thi có điểm", "Bài thi được giao / gỡ khỏi lớp / lưu trữ", "Giờ đóng bài thi
  trong lớp" (006), "Hạn nộp được đặt / đổi / gỡ trong lớp" (003), "Bộ bài tập được lưu trữ / khôi phục"
  (002/005), "Section được ẩn / hiện trong lớp", "HV được thêm vào / gỡ khỏi lớp", "Lớp kết thúc" (003), "Tài
  khoản HV bị khóa / xóa" (001); đồng hồ hệ thống báo thời điểm Hạn nộp qua; rồi cập nhật TB bài tập, TB bài
  thi, Điểm xếp hạng và thứ hạng.
- **Hiện nay** GV ghi điểm thủ công bằng Excel hoặc nhóm chat, tự tính trung bình và thứ hạng; HV không biết
  vị trí của mình cho đến khi GV công bố, và không biết bài nào kéo điểm lên hay xuống.

## 4. User Stories

- US-1 (P1): Là HV, tôi muốn điểm mỗi bộ bài tập và mỗi bài thi tôi nộp được tự động quy về thang 0–100 và
  tổng hợp thành Điểm xếp hạng theo công thức 30% × TB bài tập + 70% × TB bài thi, đồng thời xem được chi tiết
  điểm, TB bài tập, TB bài thi và mục "Cách tính điểm", để công sức của tôi được ghi nhận công bằng.
  - Why this priority: là lõi của yêu cầu "tracking điểm để leo rank"; stakeholder chốt quy tắc 30/70 ngày
    2026-10-22 và "chỉ được làm bài tập 1 lần và tính điểm 1 lần" (V11-1).
  - Independent test: lớp chưa có mục nào được tính; HV nộp bộ bài tập "Luyện từ mới" của Bài 1 (có Hạn nộp,
    tối đa 20 điểm) đạt 18/20 → "Điểm của tôi" trên S09 hiển thị "18/20 · 90%" và "90/100" trong nhóm "Bài tập"
    khi "Bài 1 – 你好" được chọn ở ô chọn "Bài", tóm tắt "TB bài tập 90,0 (1 bộ bài tập) · TB bài thi 0,0 (0 bài thi)" và Điểm xếp hạng 27,0, không có
    phép tính nào (V26-10); dòng đó không có "Làm lại" hay gợi ý cải thiện điểm.
- US-2 (P1): Là HV, tôi muốn xem Bảng xếp hạng của lớp với 10 hạng đầu và vị trí của tôi, để biết mình
  đứng đâu và cần cố gắng bao nhiêu.
  - Why this priority: là bề mặt "leo rank" mà HV nhìn thấy; tạo động lực luyện tập.
  - Independent test: lớp có 12 HV với điểm khác nhau → HV hạng 11 mở S09 thấy 10 dòng đầu đúng thứ tự,
    mỗi dòng có ảnh đại diện và Điểm xếp hạng một chữ số thập phân, dòng "Vị trí của tôi" ghi "Hạng 11/12" và
    đúng số điểm; chạm dòng hạng 1 → mở S12 hồ sơ của HV hạng 1.
- US-3 (P1): Là GV, tôi muốn xem xếp hạng đầy đủ của lớp kèm TB bài tập, TB bài thi và chi tiết điểm từng HV,
  để theo dõi và động viên học viên.
  - Why this priority: stakeholder yêu cầu dashboard có "rank điểm của các học viên".
  - Independent test: GV mở T04 › tab Xếp hạng của lớp 25 HV → thấy đủ 25 dòng đúng thứ tự với cột TB bài
    tập, TB bài thi, Điểm xếp hạng; mở rộng một dòng thấy điểm từng bộ bài tập nhóm theo Bài và từng bài thi,
    trung bình các mục được tính khớp TB hiển thị và 30% × TB bài tập + 70% × TB bài thi khớp Điểm xếp hạng.
- US-4 (P2): Là HV, tôi muốn từ "Điểm của tôi" mở lại bài làm đã nộp của một bộ bài tập, để xem kết quả,
  đáp án và giải thích mà không phải tìm lại bộ bài tập trong Bài.
  - Why this priority: stakeholder muốn "làm xong thì xem lại được phần kết quả làm + đáp án và giải
    thích" (V11-1); HV vẫn mở được S06 từ S11 (003) nên bảng xếp hạng và chi tiết điểm (P1) dùng được khi
    chưa có lối vào này.
  - Independent test: HV đã nộp bộ "Luyện từ mới" của Bài 2 được 16/20 → S09 chỉ có hai phân đoạn "Xếp
    hạng" và "Điểm của tôi"; chạm dòng "Luyện từ mới · 16/20 · 80%" → mở S06 "Xem lại bài làm" của đúng Bài
    nộp đó.
- US-5 (P1): Là HV, tôi muốn thông tin của mình chỉ được chia sẻ ở mức tối thiểu với bạn cùng lớp và
  không ai ngoài lớp/GV của tôi xem được, để bảo vệ quyền riêng tư.
  - Why this priority: bảng xếp hạng công khai trong lớp là dữ liệu cá nhân; sai phân quyền là rủi ro bảo mật.
  - Independent test: HV của lớp A mở đường dẫn bảng xếp hạng lớp B → "Không tìm thấy lớp."; trên S09 không
    có email, TB bài tập, TB bài thi hay điểm từng bài của bạn khác.
- US-6 (P1): Là GV, tôi muốn khi tôi ẩn section Bài tập của một Bài trong lớp, kết quả HV đã nộp vẫn được
  tính nhưng HV không còn thấy nội dung và kết quả từng bộ của section đó, và các bộ HV chưa nộp không còn bị
  tính 0, để tôi điều chỉnh chương trình cho lớp mà không làm mất kết quả của ai.
  - Why this priority: quyết định của stakeholder (D5, X2) và nguyên tắc "không mất dữ liệu học tập"; làm sai
    thì lộ nội dung đã ẩn hoặc HV bị phạt 0 điểm cho nội dung GV đã rút.
  - Independent test: lớp HSK1-K12; An đã nộp cả hai bộ của Bài 3 (100 và 75), Dũng đã nộp "Luyện từ mới" (80)
    nhưng "Luyện mẫu câu" đã Quá hạn (0); GV ẩn section Bài tập của Bài 3 → Điểm xếp hạng của An giữ 75,9,
    "Điểm của tôi" của An không còn bộ nào của Bài 3 (Bài 3 không còn trong ô chọn "Bài") và có dòng "Nội dung đã ẩn: 2 bộ bài tập · 175 điểm"; TB
    bài tập của Dũng 61,4 → 71,7, Điểm xếp hạng 67,4 → 70,5; lớp HSK1-K13 dùng cùng giáo trình không thay đổi;
    hiện lại section → mọi giá trị trở lại như trước khi ẩn.
- US-7 (P1): Là HV và GV, tôi muốn khi GV sửa đáp án của một bộ bài tập, điểm bộ đó, TB bài tập và Điểm xếp
  hạng được tính lại theo điểm đã chấm lại (tăng hoặc giảm), để thứ hạng luôn đúng.
  - Why this priority: quyết định của stakeholder (X5, giữ ở V11-2); nếu không, thứ hạng dựa trên đáp án sai.
  - Independent test: Bài nộp duy nhất của An ở bộ "Luyện từ mới" của Bài 2 là 17/20 (85); GV sửa đáp án câu 7
    và xác nhận chấm lại → Bài nộp còn 16/20 → điểm bộ 80, TB bài tập của An 83,8 → 83,0, Điểm xếp hạng 79,7 →
    79,5; cột "Cập nhật lần cuối" của An trên tab Xếp hạng là thời điểm chấm lại hoàn tất.
- US-8 (P1): Là GV, tôi muốn bảng xếp hạng phản ánh đúng việc thêm/gỡ HV, HV vào lớp muộn, khóa/xóa tài khoản
  và kết thúc lớp, để thứ hạng luôn đáng tin.
  - Why this priority: không xử lý các thay đổi này thì bảng xếp hạng sai ngay trong tuần đầu vận hành.
  - Independent test: gỡ HV hạng 1 khỏi lớp → HV hạng 2 trở thành hạng 1 trên S09 và T04; thêm lại HV đó →
    HV quay lại hạng 1 với số điểm cũ; HV mới vào lớp sau Hạn nộp của 3 bộ bài tập không bị tính 0 cho 3 bộ đó.
- US-9 (P1): Là GV, tôi muốn bộ bài tập đã qua Hạn nộp và bài thi đã qua giờ đóng mà HV chưa nộp được tính 0
  điểm cho HV đó, để mọi HV trong lớp được so trên cùng một tập bài và việc bỏ bài không làm điểm trung bình
  cao hơn.
  - Why this priority: là nửa còn lại của quyết định 2026-10-22 ("tính khi HV đã nộp, hoặc khi hạn đã qua mà
    không nộp = 0"); thiếu nó thì HV làm ít bài có thể đứng trên HV làm đủ bài.
  - Independent test: bộ "Đọc hiểu" của Bài 2 có Hạn nộp 23:59 15/11/2026; An chưa nộp → sau Hạn nộp, "Điểm
    của tôi" hiển thị "Quá hạn" và "0/100", TB bài tập của An 83,0 → 71,1, Điểm xếp hạng 79,5 → 75,9; bộ "Luyện
    ngữ pháp" của Bài 4 chưa có Hạn nộp không xuất hiện trong "Điểm của tôi" và không được tính; bài thi
    "Kiểm tra cuối kỳ" chưa đến giờ đóng không được tính.
- US-10 (P2): Là HV, tôi muốn "Điểm của tôi" hiển thị các bộ bài tập của một Bài tôi chọn bên cạnh danh sách bài
  thi của cả khóa học, để xem nhanh kết quả của Bài đang học mà không phải cuộn qua mọi Bài.
  - Why this priority: yêu cầu của stakeholder ngày 2026-11-01 (V26-8); điểm và chi tiết điểm (P1) vẫn dùng được
    khi mọi Bài nằm trong một danh sách, nhưng với giáo trình nhiều Bài danh sách đó quá dài.
  - Independent test: Lớp có Bài 1 (2 bộ đã nộp), Bài 2 (1 bộ đã nộp, 1 bộ Chưa làm), Bài 3 (1 bộ Chưa làm) và 2
    bài thi; HV mở "Điểm của tôi" ở 1280 px → tóm tắt ở trên cùng, cột trái "Bài tập" có ô chọn "Bài" chọn sẵn
    "Bài 2 – 谢谢" và chỉ hiển thị 2 bộ của Bài 2, cột phải "Bài thi" hiển thị 2 bài thi; chọn "Bài 1 – 你好" →
    cột trái chỉ còn 2 bộ của Bài 1, tóm tắt và cột phải không đổi; ở 390 px hai nhóm xếp chồng, "Bài tập" trước.
- US-11 (P2): Là HV, tôi muốn thấy mọi bạn trong lớp — kể cả tôi — là nhân vật chibi do chính mỗi người tùy chỉnh,
  đứng quanh bục trao giải trên S09, mỗi nhân vật có một bóng nhỏ trên đầu ghi tên viết gọn (ví dụ "CanhLN") và
  Điểm xếp hạng, để bảng xếp hạng sinh động, tôi biết nhân vật nào là của ai và thấy mình là một phần của lớp.
  - Why this priority: yêu cầu của stakeholder ngày 2026-11-01 (V26-19), 2026-11-02 (V26-24, bóng tên và điểm) và
    2026-11-02 (V26-26, tên viết gọn trong bóng); sân khấu là trang trí, mọi thông tin xếp hạng (P1) vẫn có trong danh sách.
  - Independent test: lớp 12 HV đã kích hoạt (9 có hạng, 3 chưa có điểm, 1 bị khóa), "Trần Thị An" (hạng 5, 71,4 điểm)
    đã lưu nhân vật Nữ "Tóc búi · Nâu, Vương miện, Đôi cánh", "Nguyễn Linh Cảnh" chưa có điểm, các HV khác chưa lưu
    nhân vật → An mở S09 ở 390 px: đúng 12 nhân vật; 3 nhân vật trên bục với nhãn họ tên đầy đủ và điểm như hiện có;
    9 nhân vật quanh bục, mỗi nhân vật có đúng một bóng ghi tên viết gọn và Điểm xếp hạng (3 HV chưa có điểm:
    "0,0 điểm"; bóng của Cảnh ghi "CanhLN" · "0,0 điểm"), trong đó nhân vật của An đúng như đã lưu với bóng
    "AnTT (bạn)" · "71,4 điểm" và không có nhãn "Bạn" riêng, 8 nhân vật kia là nhân vật mặc định; không bóng nào che
    bóng khác hay một nhân vật; chạm một nhân vật hoặc bóng quanh bục không mở màn hình nào; danh sách bên dưới vẫn
    chỉ 10 dòng và dòng hạng 5 ghi "Trần Thị An (bạn)"; tab Xếp hạng của GV không có nhân vật hay bóng nào.

## 5. Functional Requirements

### REQ-1: Công thức Điểm xếp hạng theo lớp

<!-- Story: US-1, US-9 · Priority: P1 -->

- AC-1.1: THE SYSTEM SHALL tính Điểm xếp hạng của một HV trong một Lớp bằng 30% × TB bài tập + 70% × TB bài thi của HV trong Lớp đó, trên thang 0–100, chỉ dựa trên các Bài nộp bộ bài tập HV đã thực hiện trong chính Lớp đó và các bài nộp bài thi được tính cho Lớp đó theo AC-1.9 và AC-1.12.
- AC-1.2: THE SYSTEM SHALL tính điểm của một bộ bài tập hoặc một bài thi cho một HV trong một Lớp bằng tỷ lệ (điểm đạt ÷ điểm tối đa) × 100 của bài nộp duy nhất của HV cho mục đó (với bộ bài tập: Bài nộp trong Lớp đó; với bài thi: bài nộp duy nhất của HV cho bài thi theo 006), làm tròn đến số nguyên gần nhất (phần lẻ từ 0,5 làm tròn lên), trong khoảng 0–100.
- AC-1.3: THE SYSTEM SHALL không tính bất kỳ hoạt động nào trong section Bài học, gồm xem bước học và học Bộ thẻ từ vựng, vào Điểm xếp hạng.
- AC-1.4: IF điểm tối đa của một bộ bài tập hoặc một bài thi bằng 0 THEN THE SYSTEM SHALL loại mục đó khỏi Điểm xếp hạng và khỏi chi tiết điểm của HV.
- AC-1.5: THE SYSTEM SHALL bảo đảm Điểm xếp hạng hiển thị luôn tính lại được đúng từ TB bài tập và TB bài thi hiển thị cùng lúc theo AC-1.10, và mỗi TB tính lại được đúng từ các dòng chi tiết điểm mà người xem thấy (với HV, kể cả dòng "Nội dung đã ẩn" và dòng "Bài thi đã gỡ"; với GV, kể cả các mục đã ẩn, đã lưu trữ hoặc đã gỡ khỏi Lớp).
- AC-1.6: THE SYSTEM SHALL tính TB bài tập của một HV trong một Lớp bằng trung bình cộng điểm của mọi bộ bài tập được tính của HV trong Lớp đó theo AC-1.8, và bằng 0 khi HV chưa có bộ bài tập nào được tính.
- AC-1.7: THE SYSTEM SHALL tính TB bài thi của một HV trong một Lớp bằng trung bình cộng điểm của mọi bài thi được tính của HV trong Lớp đó theo AC-1.9, và bằng 0 khi HV chưa có bài thi nào được tính.
- AC-1.8: THE SYSTEM SHALL coi một bộ bài tập là được tính cho một HV trong một Lớp khi và chỉ khi bộ bài tập đó có Hạn nộp trong Lớp và hoặc HV đã nộp nó trong Lớp (tính điểm của Bài nộp), hoặc Hạn nộp đã qua trong lúc HV là thành viên đã kích hoạt (§7) của Lớp mà HV chưa nộp (tính 0 điểm), trừ các trường hợp REQ-4 quy định khác.
- AC-1.9: THE SYSTEM SHALL coi một bài thi là được tính cho một HV trong một Lớp khi và chỉ khi bài thi đó được giao cho Lớp theo 006, HV là thành viên của Lớp và hoặc HV đã có bài nộp cho bài thi đó theo AC-1.12 (tính điểm bài thi), hoặc giờ đóng của bài thi đã qua trong lúc HV là thành viên đã kích hoạt (§7) của Lớp mà HV chưa nộp (tính 0 điểm), trừ các trường hợp REQ-4 quy định khác.
- AC-1.10: THE SYSTEM SHALL làm tròn TB bài tập và TB bài thi đến một chữ số thập phân (phần lẻ từ 0,05 làm tròn lên), tính Điểm xếp hạng từ hai giá trị đã làm tròn đó rồi làm tròn kết quả đến một chữ số thập phân theo cùng quy tắc, và hiển thị cả ba giá trị với đúng một chữ số thập phân và dấu phẩy thập phân (ví dụ "75,9", "80,0").
- AC-1.11: IF một bộ bài tập không có Hạn nộp trong Lớp và HV chưa có Bài nộp cho bộ đó trong Lớp THEN THE SYSTEM SHALL không tính bộ bài tập đó vào Điểm xếp hạng của HV và không liệt kê nó trong chi tiết điểm của HV.
- AC-1.12: WHILE HV có bài nộp duy nhất của một bài thi được giao cho nhiều Lớp THE SYSTEM SHALL tính cùng điểm bài thi đó cho HV ở mọi Lớp được giao mà HV đang là thành viên, kể cả Lớp HV được thêm vào sau khi nộp.

### REQ-2: Cập nhật điểm khi nộp bài và khi đến hạn

<!-- Story: US-1, US-9 · Priority: P1 -->

- AC-2.1: WHEN HV nộp một bộ bài tập trong một Lớp và Bài nộp đó được chấm tự động THE SYSTEM SHALL cập nhật điểm bộ bài tập, TB bài tập, Điểm xếp hạng và hạng của HV trong Lớp đó theo REQ-1 mà không chờ Hạn nộp hay bất kỳ thao tác nào của GV.
- AC-2.2: THE SYSTEM SHALL tính điểm của mỗi bộ bài tập và mỗi bài thi cho một HV trong một Lớp đúng một lần, khi bài nộp duy nhất của HV cho mục đó có điểm, và sau đó chỉ thay đổi điểm này khi bài nộp đó được chấm lại theo REQ-3.
- AC-2.3: IF hệ thống nhận thêm một bài nộp có điểm cho một bộ bài tập mà HV đã có Bài nộp trong cùng Lớp, hoặc cho một bài thi mà HV đã có bài nộp THEN THE SYSTEM SHALL giữ điểm tính từ bài nộp đã có và không thay đổi Điểm xếp hạng, hạng hay thời điểm đạt Điểm xếp hạng hiện tại của HV.
- AC-2.4: WHEN nhiều thay đổi điểm của cùng một HV trong cùng một Lớp được ghi nhận gần như đồng thời (bài nộp của các mục khác nhau, kết quả chấm lại, Hạn nộp hoặc giờ đóng qua) THE SYSTEM SHALL phản ánh tất cả các thay đổi đó vào TB bài tập, TB bài thi và Điểm xếp hạng, không bỏ sót và không tính trùng mục nào.
- AC-2.5: WHEN Hạn nộp của một bộ bài tập trong một Lớp qua THE SYSTEM SHALL tính 0 điểm cho bộ bài tập đó với mọi HV đã kích hoạt (§7) đang là thành viên của Lớp mà chưa nộp, và cập nhật TB bài tập, Điểm xếp hạng và hạng của các HV đó.
- AC-2.6: WHEN HV nộp muộn (sau Hạn nộp, theo 005) một bộ bài tập đang được tính 0 điểm THE SYSTEM SHALL thay 0 điểm đó bằng điểm của Bài nộp, tính đầy đủ như Bài nộp đúng hạn, và cập nhật TB bài tập, Điểm xếp hạng và hạng của HV.
- AC-2.7: WHEN HV nộp một bài thi (kể cả bài được nộp tự động khi hết thời lượng theo 006) và bài nộp đó có điểm THE SYSTEM SHALL cập nhật điểm bài thi, TB bài thi, Điểm xếp hạng và hạng của HV ở mọi Lớp được giao mà HV là thành viên, mà không chờ giờ đóng hay bất kỳ thao tác nào của GV.
- AC-2.8: WHEN giờ đóng của một bài thi được giao cho một Lớp qua THE SYSTEM SHALL tính 0 điểm cho bài thi đó với mọi HV đã kích hoạt (§7) đang là thành viên của Lớp mà chưa có bài nộp, và cập nhật TB bài thi, Điểm xếp hạng và hạng của các HV đó.
- AC-2.9: WHEN 006 ghi nhận sau giờ đóng bài nộp của một lượt làm bài thi HV đã bắt đầu trước giờ đóng THE SYSTEM SHALL thay 0 điểm của bài thi đó bằng điểm của bài nộp và cập nhật TB bài thi, Điểm xếp hạng và hạng của HV.

### REQ-3: Điều chỉnh điểm khi chấm lại

<!-- Story: US-7 · Priority: P1 -->

- AC-3.1: WHEN điểm của một hoặc nhiều bài nộp thay đổi do hệ thống chấm lại (bộ bài tập sau khi GV sửa đáp án và xác nhận theo 005, hoặc bài thi theo quy định chấm lại của 006) THE SYSTEM SHALL tính lại điểm của mục đó cho từng HV bị ảnh hưởng từ điểm hiện hành của bài nộp duy nhất của HV, rồi tính lại TB tương ứng và Điểm xếp hạng, kể cả khi kết quả làm giảm Điểm xếp hạng.
- AC-3.2: WHEN một lần chấm lại ảnh hưởng tới bài nộp ở nhiều Lớp THE SYSTEM SHALL cập nhật TB, Điểm xếp hạng và hạng của từng Lớp riêng biệt, mỗi Lớp chỉ từ các Bài nộp bộ bài tập làm trong Lớp đó và các bài nộp bài thi được tính cho Lớp đó theo AC-1.12.
- AC-3.3: WHEN chấm lại làm Điểm xếp hạng hiển thị của HV thay đổi THE SYSTEM SHALL lấy thời điểm chấm lại hoàn tất làm thời điểm đạt Điểm xếp hạng hiện tại của HV, hiển thị ở cột "Cập nhật lần cuối" của tab Xếp hạng.

### REQ-4: Ẩn, lưu trữ, đổi Hạn nộp và gỡ bài thi giữ nguyên kết quả đã nộp

<!-- Story: US-6 · Priority: P1 -->

- AC-4.1: WHEN GV ẩn section Bài tập của một Bài trong một Lớp THE SYSTEM SHALL tiếp tục tính mọi bộ bài tập của section đó mà HV đã nộp trong Lớp, với điểm của Bài nộp, vào TB bài tập của HV.
- AC-4.2: WHEN GV ẩn section Bài tập của một Bài trong một Lớp THE SYSTEM SHALL thôi tính các bộ bài tập của section đó mà HV chưa nộp, kể cả các bộ đang được tính 0 điểm vì Hạn nộp đã qua, cho tới khi section được hiện lại.
- AC-4.3: WHILE section Bài tập của một Bài bị ẩn trong một Lớp THE SYSTEM SHALL tính và cập nhật điểm của một bộ bài tập trong section đó khi Bài nộp của một bài làm HV đã bắt đầu trước lúc ẩn được ghi nhận theo 005 hoặc khi Bài nộp đã có được chấm lại theo REQ-3.
- AC-4.4: WHEN GV ẩn hoặc hiện lại một section trong một Lớp THE SYSTEM SHALL giữ nguyên điểm và cách hiển thị chi tiết điểm của HV ở mọi Lớp khác dùng cùng Giáo trình.
- AC-4.5: WHEN GV hiện lại section Bài tập đã ẩn trong một Lớp THE SYSTEM SHALL hiển thị lại cho HV của Lớp đó từng bộ bài tập của section với tên, trạng thái và điểm hiện hành, tính lại 0 điểm cho các bộ có Hạn nộp đã qua mà HV chưa nộp theo AC-1.8, và bỏ các bộ đó khỏi dòng "Nội dung đã ẩn".
- AC-4.6: WHEN GV lưu trữ một bộ bài tập theo quy định của 002 THE SYSTEM SHALL xử lý bộ bài tập đó ở mọi Lớp như bộ thuộc section đang bị ẩn (AC-4.1, AC-4.2, AC-4.3, AC-11.3) cho tới khi GV khôi phục.
- AC-4.7: WHEN GV gỡ Hạn nộp của một bộ bài tập trong một Lớp THE SYSTEM SHALL tiếp tục tính bộ bài tập đó cho các HV đã nộp và thôi tính nó cho các HV chưa nộp trong Lớp đó.
- AC-4.8: WHEN GV đặt hoặc đổi Hạn nộp của một bộ bài tập trong một Lớp THE SYSTEM SHALL xác định lại theo Hạn nộp mới các HV chưa nộp bị tính 0 điểm theo AC-1.8: thôi tính 0 điểm khi Hạn nộp mới chưa qua, và tính 0 điểm khi Hạn nộp mới đã qua.
- AC-4.9: WHEN một bài thi bị gỡ khỏi một Lớp hoặc bị lưu trữ theo 006 THE SYSTEM SHALL tiếp tục tính bài thi đó cho các HV đã nộp và thôi tính nó cho các HV chưa nộp trong Lớp đó.

### REQ-5: Thành viên lớp, tài khoản và lớp đã kết thúc

<!-- Story: US-8 · Priority: P1 -->

- AC-5.1: WHEN HV bị gỡ khỏi một Lớp THE SYSTEM SHALL loại HV khỏi Bảng xếp hạng của Lớp đó và tính lại hạng của các HV còn lại.
- AC-5.2: WHEN một HV đã bị gỡ được thêm lại vào cùng Lớp THE SYSTEM SHALL đưa HV trở lại Bảng xếp hạng với Điểm xếp hạng tính lại theo REQ-1 từ các bài nộp của HV được tính cho Lớp đó vẫn còn được lưu giữ và các Hạn nộp, giờ đóng đã qua trong lúc HV là thành viên đã kích hoạt (§7) của Lớp.
- AC-5.3: WHEN tài khoản HV bị xóa THE SYSTEM SHALL loại HV khỏi Bảng xếp hạng của mọi Lớp và tính lại hạng của các HV còn lại.
- AC-5.4: WHILE tài khoản HV bị khóa THE SYSTEM SHALL giữ HV cùng Điểm xếp hạng và hạng trên Bảng xếp hạng của các Lớp HV thuộc về.
- AC-5.5: WHILE Lớp ở trạng thái Đã kết thúc THE SYSTEM SHALL tiếp tục tính và cập nhật Điểm xếp hạng khi một bài nộp của Lớp có điểm hoặc được chấm lại, hoặc khi một Hạn nộp hay giờ đóng của Lớp qua.
- AC-5.6: WHEN HV được thêm vào một Lớp sau khi Hạn nộp của một bộ bài tập hoặc giờ đóng của một bài thi trong Lớp đã qua THE SYSTEM SHALL không tính 0 điểm cho HV với mục đó, và chỉ tính mục đó khi HV có bài nộp cho nó (bộ bài tập: Bài nộp muộn trong Lớp; bài thi: bài nộp duy nhất theo AC-1.12).
- AC-5.7: WHEN tài khoản của một HV là thành viên của một Lớp trở thành đã kích hoạt (§7) THE SYSTEM SHALL không tính 0 điểm cho HV với các bộ bài tập có Hạn nộp và các bài thi có giờ đóng trong Lớp đã qua trước thời điểm đó, và chỉ tính các mục đó khi HV có bài nộp cho chúng như AC-5.6.

### REQ-6: Xếp hạng và phá hòa

<!-- Story: US-2 · Priority: P1 -->

- AC-6.1: THE SYSTEM SHALL xếp hạng các HV có Điểm xếp hạng (giá trị đã làm tròn theo AC-1.10) lớn hơn 0 trong một Lớp theo Điểm xếp hạng giảm dần; các HV bằng điểm có cùng hạng và hạng kế tiếp bỏ qua số tương ứng (ví dụ 1, 2, 2, 4).
- AC-6.2: THE SYSTEM SHALL sắp thứ tự hiển thị các HV cùng hạng theo thời điểm đạt Điểm xếp hạng hiện tại (sớm hơn đứng trước), tiếp theo theo tên (từ cuối của họ tên) rồi họ tên đầy đủ theo thứ tự chữ cái tiếng Việt, cuối cùng theo email.
- AC-6.3: WHILE HV có Điểm xếp hạng bằng 0,0, kể cả khi HV chưa có bộ bài tập hay bài thi nào được tính, THE SYSTEM SHALL coi HV là chưa có hạng, hiển thị "—" ở vị trí hạng và xếp HV sau mọi HV có hạng, theo thứ tự tên như AC-6.2.
- AC-6.4: THE SYSTEM SHALL xếp hạng trên Điểm xếp hạng hiện hành tính từ mọi mục được tính của Lớp kể từ khi Lớp bắt đầu, không chia theo tuần hay tháng.
- AC-6.5: WHEN Điểm xếp hạng của bất kỳ HV nào trong Lớp thay đổi THE SYSTEM SHALL tính lại hạng của mọi HV trong Lớp đó.
- AC-6.6: THE SYSTEM SHALL lấy làm thời điểm đạt Điểm xếp hạng hiện tại của một HV thời điểm gần nhất mà Điểm xếp hạng hiển thị của HV thay đổi (bài nộp có điểm, chấm lại hoàn tất, thời điểm Hạn nộp hoặc giờ đóng, hoặc thao tác của GV theo REQ-4), và giữ nguyên thời điểm đó khi một sự kiện không làm Điểm xếp hạng hiển thị thay đổi.

### REQ-7: Bảng xếp hạng lớp cho học viên (S09)

<!-- Story: US-2, US-4, US-11 · Priority: P1 (AC-7.8 – AC-7.15: P2, V26-19; AC-7.22 – AC-7.27: P2, V26-24; AC-7.28 – AC-7.29: P2, V26-26; AC-7.30: P1, AC-7.31: P2, V26-116) -->

- AC-7.1: WHEN HV mở S09 cho một Lớp Đang học hoặc Đã kết thúc và có ít nhất một HV có Điểm xếp hạng lớn hơn 0 THE SYSTEM SHALL hiển thị bên dưới bục (hoặc bên dưới 3 thẻ đầu khi không có sân khấu, AC-7.13) danh sách xếp hạng gồm mọi HV được đếm vào N của "Hạng r/N" (AC-7.2) trừ các HV thuộc 3 dòng đầu đã đứng trên bục, theo thứ tự REQ-6 (HV có hạng trước, HV chưa có hạng sau cùng), mỗi dòng gồm hạng (hoặc "—" khi HV chưa có hạng), ảnh đại diện (hoặc ảnh đại diện mặc định theo module 011 khi HV chưa có ảnh), tên và Điểm xếp hạng với một chữ số thập phân ("0,0" khi HV chưa có hạng), chia trang theo AC-7.30.
- AC-7.2: THE SYSTEM SHALL hiển thị trong phân đoạn "Xếp hạng" của S09 đúng một dòng "Vị trí của tôi", đặt bên dưới danh sách xếp hạng (sau dòng cuối cùng của trang đang xem và sau thanh chuyển trang của AC-7.30 nếu có, hoặc sau sân khấu hay sau thông báo của AC-7.5 khi không có dòng nào bên dưới sân khấu) trong luồng trang bình thường, không ghim ở cạnh màn hình và cuộn cùng trang, gồm hạng dạng "Hạng r/N" (N là số HV hiện có trong Lớp, không tính HV có tài khoản chưa được kích hoạt — trạng thái "Chưa kích hoạt" hoặc "Gửi email thất bại" theo module 001) và Điểm xếp hạng của HV, ở mọi trang của danh sách, và làm nổi bật dòng của HV kèm "Bạn" sau tên trên trang có dòng đó.
- AC-7.3: WHILE HV đang xem có 0 Điểm xếp hạng THE SYSTEM SHALL hiển thị ở dòng "Vị trí của tôi" thông báo "Bạn chưa có hạng. Hoàn thành bài tập để nhận điểm xếp hạng."
- AC-7.4: THE SYSTEM SHALL hiển thị huy hiệu Vàng, Bạc, Đồng kèm số hạng cho các HV hạng 1, 2 và 3; các HV đồng hạng nhận cùng huy hiệu.
- AC-7.5: IF chưa HV nào trong Lớp có Điểm xếp hạng lớn hơn 0 THEN THE SYSTEM SHALL hiển thị "Chưa có học viên nào có điểm. Hãy làm bài tập để ghi điểm đầu tiên!" thay cho danh sách.
- AC-7.6: WHEN HV chạm ảnh đại diện hoặc tên trên dòng của một bạn cùng lớp trong danh sách xếp hạng trên S09 THE SYSTEM SHALL mở S12 "Hồ sơ học viên" (module 011) của bạn đó, còn khi HV chạm dòng của chính mình hoặc dòng "Vị trí của tôi" thì mở S10 "Hồ sơ của tôi".
- AC-7.7: THE SYSTEM SHALL hiển thị trên S09 đúng hai phân đoạn "Xếp hạng" và "Điểm của tôi", không có phân đoạn, danh sách hay chỉ số nào về lịch sử thay đổi điểm (kể cả "Lịch sử điểm" và "7 ngày qua").
- AC-7.8: WHERE S09 hiển thị sân khấu 3D trang trí của bục xếp hạng (quyết định V26-12) THE SYSTEM SHALL vẽ nhân vật của mỗi HV trên sân khấu đúng theo nhân vật HV đó đã lưu ở S10 (module 011 REQ-16, REQ-17) — nhân vật gốc Nam hoặc Nữ cùng màu da (màu da "Sáng" cho nhân vật đã lưu trước V26-25 chưa có màu da, theo 011 AC-19.2), kiểu tóc, màu tóc, nón, áo, màu áo, quần / váy, màu quần / váy hoặc bộ trang phục và màu bộ trang phục thay cho áo và quần / váy, phụ kiện và giày dép, kể cả các món Cao cấp — hoặc theo nhân vật mặc định của module 011 khi HV chưa lưu nhân vật nào.
- AC-7.9: WHERE S09 hiển thị sân khấu 3D trên màn hình rộng từ 1024 px THE SYSTEM SHALL hiển thị trên sân khấu đúng một nhân vật cho mỗi HV được đếm vào N của "Hạng r/N" (AC-7.2) — gồm HV đang xem, HV chưa có hạng và HV có tài khoản bị khóa, kể cả khi chưa HV nào có Điểm xếp hạng lớn hơn 0 (AC-7.5) — và không hiển thị nhân vật nào cho HV khác.
- AC-7.10: WHERE S09 hiển thị sân khấu 3D THE SYSTEM SHALL đặt nhân vật của các HV thuộc 3 dòng đầu theo thứ tự REQ-6 lên các cột hạng tương ứng của bục với tư thế, cúp, huy chương và nhãn trên đầu theo hạng như hiện có (V26-12, V26-14), để trống cột không có HV, và — chỉ trên màn hình rộng từ 1024 px (AC-7.31) — đặt nhân vật của mọi HV còn lại đứng quanh và phía sau bục, không cầm cúp và không đeo huy chương.
- AC-7.11: WHERE S09 hiển thị sân khấu 3D THE SYSTEM SHALL sắp nhân vật của các HV đứng quanh bục theo thứ tự HV được thêm vào Lớp (sớm trước) và không dùng hạng, Điểm xếp hạng hay họ tên để chọn vị trí của các nhân vật đó.
- AC-7.12: WHERE S09 hiển thị sân khấu 3D trên màn hình rộng từ 1024 px THE SYSTEM SHALL hiển thị phía trên đầu mỗi nhân vật đứng quanh bục đúng một bóng nhỏ gồm tên viết gọn của HV đó theo AC-7.28 (ví dụ "CanhLN" cho "Nguyễn Linh Cảnh") và Điểm xếp hạng của HV trong Lớp với một chữ số thập phân kèm chữ "điểm" (ví dụ "71,4 điểm"), không kèm họ tên đầy đủ, ảnh đại diện, hạng, huy hiệu hay nhãn nào khác.
- AC-7.13: IF thiết bị không hiển thị được sân khấu 3D THEN THE SYSTEM SHALL hiển thị S09 không có sân khấu, không có nhân vật và không có bóng nào, với 3 dòng đầu thành thẻ thay cho bục, danh sách xếp hạng đủ thông tin chia trang theo AC-7.30 và lối vào hồ sơ của AC-7.1 – AC-7.6.
- AC-7.14: IF sân khấu 3D chạy dưới 20 khung hình/giây trong 3 giây liên tiếp THEN THE SYSTEM SHALL dừng hoạt ảnh, giữ hình tĩnh của mọi nhân vật và hiển thị nút "Phát hoạt ảnh" để HV phát lại.
- AC-7.15: WHEN một HV lưu hoặc đặt lại nhân vật ở S10 (module 011) THE SYSTEM SHALL hiển thị nhân vật mới của HV đó trên S09 của mọi Lớp có HV đó ở lần mở S09, đổi Lớp hoặc bấm "Làm mới" kế tiếp (AC-13.3), và không thay đổi nhân vật trên một S09 đang mở.

> AC-7.16 (thêm 2026-11-02 ở V26-20, bỏ cùng ngày ở V26-21) và AC-7.17 – AC-7.21 (nhân vật nhỏ trên thẻ hạng 4 – 10 và trên "Vị trí của tôi", động tác do HV chọn, chạm nhân vật nhỏ — thêm 2026-11-02 ở V26-21) bị bỏ 2026-11-02 (V26-23): S09 trở lại hành vi V26-19 đang chạy (nhân vật quanh bục, AC-7.9 – AC-7.12), thẻ không có nhân vật. Mã AC-7.16 – AC-7.21 không dùng lại — xem §9.

- AC-7.22: WHERE S09 hiển thị sân khấu 3D trên màn hình rộng từ 1024 px và HV đang xem không thuộc 3 dòng đầu THE SYSTEM SHALL hiển thị trong bóng trên nhân vật của chính HV đó tên viết gọn của HV kèm "(bạn)" ngay sau (ví dụ "CanhLN (bạn)") cùng Điểm xếp hạng của HV, và không hiển thị nhãn "Bạn" riêng nào trên sân khấu.
- AC-7.23: IF một HV đứng quanh bục có Điểm xếp hạng bằng 0 (chưa có hạng, kể cả khi chưa HV nào có điểm theo AC-7.5) THEN THE SYSTEM SHALL vẫn hiển thị bóng của HV đó với tên viết gọn và "0,0 điểm", không có "Chưa có hạng" trong bóng.
- AC-7.24: WHEN HV chạm vào một nhân vật hoặc một bóng đứng quanh bục THE SYSTEM SHALL không mở màn hình nào và không thay đổi nội dung của S09.
- AC-7.25: IF tên viết gọn trong một bóng không vừa chiều rộng của bóng THEN THE SYSTEM SHALL rút gọn tên viết gọn trên một dòng bằng dấu "…" ở cuối, trong khi vẫn hiển thị đầy đủ "(bạn)" (với bóng của HV đang xem) và Điểm xếp hạng.
- AC-7.26: WHERE S09 hiển thị sân khấu 3D trên màn hình rộng từ 1024 px THE SYSTEM SHALL đặt các bóng sao cho mỗi bóng chồng lấn 0 px với mọi bóng khác, mọi nhân vật, bục và nhãn của 3 dòng đầu, ở mọi chiều rộng màn hình 1024–1920 px và với Lớp đến 100 HV (NFR-4), kể cả trong khi hoạt ảnh chạy.
- AC-7.27: WHILE hoạt ảnh của sân khấu đang dừng (thiết bị yêu cầu giảm chuyển động, HV bấm "Dừng hoạt ảnh", hoặc theo AC-7.14) THE SYSTEM SHALL vẫn hiển thị mọi bóng của AC-7.12, đứng yên cùng nhân vật của chúng.
- AC-7.28: THE SYSTEM SHALL tạo tên viết gọn của một HV từ họ tên GV đã nhập (001), bỏ qua khoảng trắng ở đầu, ở cuối và khoảng trắng thừa giữa các từ, bằng tên (từ cuối cùng) đã bỏ dấu tiếng Việt (đ, Đ thành d, D) với chữ cái đầu viết hoa và các chữ còn lại giữ như đã nhập, nối liền không khoảng trắng với chữ cái đầu đã bỏ dấu và viết hoa của từng từ còn lại theo thứ tự từ từ đứng ngay trước tên ngược về từ đầu tiên (ví dụ "Nguyễn Linh Cảnh" → "CanhLN", "Nguyễn Văn An" → "AnVN", "Trần Thị Bình" → "BinhTT", "Đỗ Đức Đạt" → "DatDD", "Nguyễn Thị Minh Khai" → "KhaiMTN", "An" → "An").
- AC-7.29: THE SYSTEM SHALL chỉ dùng tên viết gọn (AC-7.28) trong các bóng của AC-7.12 và hiển thị họ tên đầy đủ như GV đã nhập ở mọi chỗ khác có tên HV trên S09, gồm nhãn của 3 dòng đầu trên bục và các dòng của danh sách xếp hạng.
- AC-7.30: WHILE danh sách xếp hạng của AC-7.1 có hơn 10 dòng THE SYSTEM SHALL hiển thị đúng 10 dòng mỗi trang (trang cuối có thể ít hơn) và một thanh chuyển trang bên dưới danh sách để HV chuyển trang trước, trang sau hoặc một số trang, cuộn trang về đầu danh sách khi đổi trang, mở trang 1 khi HV mở S09 hoặc đổi Lớp, giữ trang đang xem khi HV bấm "Làm mới" (về trang cuối nếu danh sách mới có ít trang hơn), và không hiển thị thanh chuyển trang khi danh sách có từ 10 dòng trở xuống.
- AC-7.31: WHERE S09 hiển thị sân khấu 3D trên màn hình hẹp hơn 1024 px THE SYSTEM SHALL chỉ hiển thị trên sân khấu nhân vật của các HV thuộc 3 dòng đầu trên bục (AC-7.10), không có nhân vật nào đứng quanh bục và không có bóng nào của AC-7.12, AC-7.22 – AC-7.27.

### REQ-8: Chọn lớp và trạng thái lớp trên S09

<!-- Story: US-2 · Priority: P1 -->

- AC-8.1: WHILE HV là thành viên của từ 2 Lớp trở lên THE SYSTEM SHALL hiển thị bộ chọn lớp trên S09 gồm các Lớp HV thấy trong S01, theo thứ tự Đang học (ngày bắt đầu mới nhất trước), Sắp bắt đầu, Đã kết thúc.
- AC-8.2: WHEN HV mở S09 từ thanh tab "Xếp hạng" THE SYSTEM SHALL chọn sẵn Lớp HV đã xem gần nhất trên S09 nếu HV vẫn là thành viên, nếu không thì Lớp đầu tiên trong bộ chọn.
- AC-8.3: WHEN HV mở S09 từ Trang lớp (S02) của một Lớp THE SYSTEM SHALL chọn sẵn Lớp đó.
- AC-8.4: IF HV không thuộc Lớp nào THEN THE SYSTEM SHALL hiển thị "Bạn chưa thuộc lớp nào. Khi giáo viên thêm bạn vào lớp, bảng xếp hạng sẽ hiển thị tại đây."
- AC-8.5: WHILE Lớp được chọn ở trạng thái Sắp bắt đầu THE SYSTEM SHALL hiển thị "Lớp bắt đầu ngày {dd/mm/yyyy}. Bảng xếp hạng sẽ có khi lớp bắt đầu." thay cho danh sách xếp hạng.
- AC-8.6: WHILE Lớp được chọn ở trạng thái Đã kết thúc THE SYSTEM SHALL hiển thị nhãn "Lớp đã kết thúc · Xếp hạng cuối cùng" phía trên danh sách xếp hạng.

> AC-8.7 (quay lại S21 từ S06 / S08 giữ Lớp đang chọn) được thêm 2026-11-02 (V26-20) và bị bỏ cùng ngày (V26-23): không có S21. Mã AC-8.7 không dùng lại — xem §9.

### REQ-9: Quyền riêng tư và phân quyền

<!-- Story: US-5 · Priority: P1 -->

- AC-9.1: THE SYSTEM SHALL chỉ cho HV thấy trên S09 về bạn cùng lớp ảnh đại diện, họ tên đầy đủ như GV đã nhập (001, giống S10 và S12 của 011), hạng và Điểm xếp hạng của mọi bạn được đếm vào N trong danh sách xếp hạng chia trang (AC-7.1, AC-7.30; V26-116), cùng nhân vật (module 011) của mọi bạn được đếm vào N kèm bóng tên viết gọn (AC-7.28) và Điểm xếp hạng trên sân khấu theo AC-7.8 – AC-7.12, AC-7.22 – AC-7.29 và AC-7.31, không hiển thị email, TB bài tập, TB bài thi, chi tiết điểm, điểm từng bài hay trạng thái tài khoản của họ.
- AC-9.2: IF HV mở Bảng xếp hạng của một Lớp mà HV không phải thành viên THEN THE SYSTEM SHALL từ chối, hiển thị "Không tìm thấy lớp." và không tiết lộ Lớp đó có tồn tại hay không.
- AC-9.3: IF HV yêu cầu xem chi tiết điểm của một HV khác THEN THE SYSTEM SHALL từ chối và không cung cấp bất kỳ dữ liệu nào của HV đó.
- AC-9.4: IF GV mở xếp hạng của một Lớp không thuộc workspace của mình THEN THE SYSTEM SHALL từ chối và hiển thị "Không tìm thấy lớp."
- AC-9.5: IF người chưa đăng nhập mở S09 hoặc tab Xếp hạng của T04 THEN THE SYSTEM SHALL chuyển đến A01 và sau khi đăng nhập đúng vai trò thì đưa người dùng trở lại màn hình đã yêu cầu.
- AC-9.6: THE SYSTEM SHALL bảo đảm hạng ("Hạng r/N" hoặc "Chưa có hạng") và Điểm xếp hạng của một HV trong một Lớp hiển thị trên S10 và S12 (module 011) trùng với giá trị 008 tính theo REQ-1 và REQ-6 và với tab Xếp hạng của T04, kể cả khi HV nằm ngoài 10 hạng đầu, trong khi chi tiết điểm của HV đó vẫn không được cung cấp cho HV khác (AC-9.3).

### REQ-10: Xếp hạng lớp cho giáo viên (T04 tab Xếp hạng)

<!-- Story: US-3 · Priority: P1 -->

- AC-10.1: WHEN GV mở tab Xếp hạng của T04 THE SYSTEM SHALL liệt kê mọi HV đã được kích hoạt hiện có trong Lớp (kể cả tài khoản bị khóa, không gồm HV "Chưa kích hoạt" hoặc "Gửi email thất bại" theo module 001) theo thứ tự REQ-6, mỗi dòng gồm Hạng, ảnh đại diện (hoặc ảnh đại diện mặc định theo module 011), Họ tên (kèm nhãn "Đã khóa" khi tài khoản bị khóa), Email, TB bài tập, TB bài thi, Điểm xếp hạng và Cập nhật lần cuối (thời điểm đạt Điểm xếp hạng hiện tại).
- AC-10.2: WHEN GV mở rộng dòng của một HV THE SYSTEM SHALL hiển thị chi tiết điểm của HV đó gồm nhóm "Bài tập" chia theo mọi Bài theo thứ tự Bài trong Giáo trình (tiêu đề là tên Bài, ví dụ "Bài 1 – 你好"; không có ô chọn "Bài"), mỗi bộ bài tập có các thông tin như AC-11.1, và nhóm "Bài thi" như AC-11.8, kể cả các bộ bài tập thuộc section Bài tập đang bị ẩn trong Lớp với nhãn "Đã ẩn trong lớp", các bộ bài tập đã lưu trữ với nhãn "Đã lưu trữ" và các bài thi đã gỡ khỏi Lớp hoặc đã lưu trữ với nhãn "Đã gỡ khỏi lớp", ghi "Không tính" cạnh mọi mục không được tính, kèm liên kết "Xem hồ sơ học tập" đến T15.
- AC-10.3: WHEN GV nhập từ khóa (tối đa 100 ký tự, bỏ khoảng trắng đầu cuối) vào ô tìm kiếm THE SYSTEM SHALL chỉ hiển thị các HV có họ tên hoặc email chứa từ khóa, không phân biệt hoa thường và dấu tiếng Việt, giữ nguyên số hạng gốc của từng HV; từ khóa rỗng hiển thị toàn bộ danh sách.
- AC-10.4: IF không HV nào khớp từ khóa tìm kiếm THEN THE SYSTEM SHALL hiển thị "Không có học viên nào khớp với “{từ khóa}”."
- AC-10.5: IF Lớp chưa có HV nào THEN THE SYSTEM SHALL hiển thị "Lớp chưa có học viên. Thêm học viên ở tab Học viên."

### REQ-11: Điểm của tôi (S09)

<!-- Story: US-1, US-4, US-6, US-9, US-10 · Priority: P1 -->

- AC-11.1: WHEN HV mở mục "Điểm của tôi" trên S09 THE SYSTEM SHALL liệt kê trong nhóm "Bài tập" các bộ bài tập của Bài đang chọn ở ô chọn "Bài" (AC-11.13, AC-11.14) mà đang hiển thị với HV trong Lớp và có Hạn nộp trong Lớp hoặc HV đã nộp, theo thứ tự bộ bài tập trong section Bài tập của Bài đó, mỗi bộ bài tập gồm tên, trạng thái (Chưa làm kèm Hạn nộp, Đã có điểm kèm nhãn "Nộp muộn" khi nộp sau Hạn nộp, hoặc Quá hạn), điểm của Bài nộp (ví dụ "18/20 · 90%") và điểm bộ bài tập trên thang 100 (ví dụ "90/100", hoặc "0/100" khi Quá hạn).
- AC-11.2: THE SYSTEM SHALL hiển thị phần tóm tắt "Điểm của tôi" gồm Điểm xếp hạng, hạng ("Hạng r/N" hoặc "Chưa có hạng"), TB bài tập kèm số bộ bài tập được tính, TB bài thi kèm số bài thi được tính, và "Bộ bài tập đã nộp x/y", trong đó y là số bộ bài tập đang hiển thị với HV có Hạn nộp trong Lớp và x là số bộ trong đó HV đã nộp.
- AC-11.3: WHILE HV có ít nhất một bộ bài tập được tính thuộc section Bài tập đang bị ẩn trong Lớp hoặc đã lưu trữ THE SYSTEM SHALL hiển thị ở cuối nhóm "Bài tập", dưới danh sách của Bài đang chọn, đúng một dòng "Nội dung đã ẩn: k bộ bài tập · S điểm" (k là số bộ đó trong cả Lớp, S là tổng điểm của chúng — cùng giá trị với mọi Bài được chọn ở ô chọn "Bài"), không kèm tên Bài, tên bộ bài tập, trạng thái hay điểm từng bộ, và dòng này không mở được màn hình nào.
- AC-11.4: WHEN HV chọn một bộ bài tập ở trạng thái Đã có điểm trong "Điểm của tôi" THE SYSTEM SHALL mở S06 "Xem lại bài làm" (005) của Bài nộp duy nhất của HV cho bộ bài tập đó trong Lớp.
- AC-11.5: THE SYSTEM SHALL hiển thị đúng chữ Hán giản thể, pinyin có dấu thanh và tiếng Việt có dấu trong tên Bài, tên bộ bài tập, tên bài thi và họ tên HV trên S09 và tab Xếp hạng.
- AC-11.6: IF Lớp chưa có bộ bài tập nào đang hiển thị với HV mà có Hạn nộp trong Lớp hoặc HV đã nộp THEN THE SYSTEM SHALL hiển thị "Lớp chưa có bài tập nào để tính điểm." thay cho ô chọn "Bài" và danh sách của nhóm "Bài tập".
- AC-11.7: THE SYSTEM SHALL không hiển thị trong "Điểm của tôi" bất kỳ nút, liên kết hay gợi ý làm lại hoặc cải thiện điểm nào (ví dụ "Làm lại", "Cải thiện điểm"), kể cả với bộ bài tập hoặc bài thi có điểm dưới 100.
- AC-11.8: WHEN HV mở mục "Điểm của tôi" trên S09 THE SYSTEM SHALL liệt kê trong nhóm "Bài thi" mọi bài thi được giao cho Lớp đang hiển thị với HV theo 006, trừ bài thi đã qua giờ đóng mà không được tính cho HV theo AC-1.9 (ví dụ giờ đóng qua trước khi HV vào Lớp và HV không có bài nộp), theo thứ tự giờ mở (sớm trước), mỗi bài thi gồm tên, giờ đóng, trạng thái (Chưa thi, Đã có điểm hoặc Không làm bài), điểm của bài nộp (ví dụ "42/50 · 84%") và điểm bài thi trên thang 100 (ví dụ "84/100", hoặc "0/100" khi Không làm bài).
- AC-11.9: IF nhóm "Bài thi" không có bài thi nào để liệt kê theo AC-11.8 THEN THE SYSTEM SHALL hiển thị "Lớp chưa có bài thi nào." thay cho danh sách của nhóm "Bài thi".
- AC-11.10: WHILE HV có ít nhất một bài thi được tính đã bị gỡ khỏi Lớp hoặc đã lưu trữ THE SYSTEM SHALL hiển thị ở cuối nhóm "Bài thi" đúng một dòng "Bài thi đã gỡ: k bài thi · S điểm" (k là số bài thi đó, S là tổng điểm của chúng), không kèm tên hay điểm từng bài thi, và dòng này không mở được màn hình nào.
- AC-11.11: WHEN HV chọn một bài thi ở trạng thái Đã có điểm trong "Điểm của tôi" THE SYSTEM SHALL mở kết quả bài nộp của HV cho bài thi đó trên S08 (006).
- AC-11.12: THE SYSTEM SHALL hiển thị các dòng bài thi ở trạng thái Chưa thi hoặc Không làm bài trong "Điểm của tôi" ở dạng không chọn được và không mở màn hình nào từ các dòng đó.
- AC-11.13: WHILE Lớp có ít nhất một bộ bài tập đang hiển thị với HV mà có Hạn nộp trong Lớp hoặc HV đã nộp THE SYSTEM SHALL hiển thị ở đầu nhóm "Bài tập" một ô chọn có nhãn "Bài" liệt kê, theo thứ tự Bài trong Giáo trình của Lớp, đúng các Bài có ít nhất một bộ bài tập như vậy, mỗi lựa chọn là tên Bài (ví dụ "Bài 1 – 你好").
- AC-11.14: WHEN HV mở "Điểm của tôi" lần đầu sau khi mở S09 hoặc sau khi đổi Lớp THE SYSTEM SHALL chọn sẵn trong ô chọn "Bài" Bài đầu tiên của ô chọn có ít nhất một bộ bài tập ở trạng thái Chưa làm, hoặc Bài cuối cùng của ô chọn khi không Bài nào có bộ bài tập Chưa làm.
- AC-11.15: WHEN HV chọn một Bài khác trong ô chọn "Bài" THE SYSTEM SHALL thay danh sách của nhóm "Bài tập" bằng các bộ bài tập của Bài vừa chọn theo AC-11.1 mà không tải lại trang, và giữ nguyên phần tóm tắt "Điểm của tôi" cùng nhóm "Bài thi".
- AC-11.16: WHEN HV quay lại "Điểm của tôi" từ "Xếp hạng" của cùng Lớp, hoặc bấm "Làm mới", mà chưa rời S09 THE SYSTEM SHALL giữ Bài HV đã chọn trong ô chọn "Bài" nếu Bài đó vẫn có trong ô chọn, và nếu không thì chọn Bài theo quy tắc của AC-11.14.
- AC-11.17: WHILE màn hình rộng từ 1024 px THE SYSTEM SHALL hiển thị dưới phần tóm tắt "Điểm của tôi" hai cột cạnh nhau: nhóm "Bài tập" ở cột trái và nhóm "Bài thi" ở cột phải.
- AC-11.18: WHILE màn hình hẹp hơn 1024 px THE SYSTEM SHALL hiển thị dưới phần tóm tắt "Điểm của tôi" nhóm "Bài tập" rồi đến nhóm "Bài thi", xếp chồng theo chiều dọc.

> AC-11.19 (mục "Điểm của tôi" trên thanh tab ngay sau "Xếp hạng") và AC-11.20 (chạm mục đó mở S21) được thêm 2026-11-02 (V26-20) và bị bỏ cùng ngày (V26-23): "Điểm của tôi" là phân đoạn của S09 (AC-7.7). Mã AC-11.19, AC-11.20 không dùng lại — xem §9.

> REQ-12 "Lịch sử điểm của tôi" (AC-12.1 … AC-12.6) bị bỏ ở v11 (2026-10-22) cùng phân đoạn "Lịch sử điểm" của S09; số REQ-12 không được dùng lại.

### REQ-13: Minh bạch cách tính, độ mới dữ liệu và lỗi tải

<!-- Story: US-1, US-2, US-3 · Priority: P1 -->

- AC-13.1: THE SYSTEM SHALL cung cấp mục "Cách tính điểm" trên S09 và tab Xếp hạng, nêu công thức Điểm xếp hạng = 30% × TB bài tập + 70% × TB bài thi, thang 0–100 của mỗi bộ bài tập và bài thi, quy tắc mục được tính (chỉ bộ bài tập có Hạn nộp; mục đã nộp, hoặc đã qua Hạn nộp hay giờ đóng mà chưa nộp thì tính 0; TB bằng 0 khi chưa có mục nào được tính), quy tắc làm tròn, quy tắc điều chỉnh điểm khi chấm lại, quy tắc nội dung đã ẩn hoặc đã gỡ, quy tắc đồng hạng và một ví dụ tính.
- AC-13.2: THE SYSTEM SHALL hiển thị trên S09 và tab Xếp hạng thời điểm dữ liệu được tải dạng "Cập nhật lúc HH:mm · dd/mm/yyyy" theo giờ Việt Nam cùng nút "Làm mới".
- AC-13.3: WHEN người dùng bấm "Làm mới", đổi Lớp, hoặc mở lại S09 hay tab Xếp hạng THE SYSTEM SHALL tải dữ liệu xếp hạng mới nhất của Lớp.
- AC-13.4: IF không tải được dữ liệu xếp hạng THEN THE SYSTEM SHALL hiển thị "Không tải được bảng xếp hạng. Vui lòng thử lại." kèm nút "Thử lại" và không hiển thị danh sách cũ hoặc thiếu như thể là dữ liệu hiện tại.
- AC-13.5: THE SYSTEM SHALL không hiển thị trong phần tóm tắt "Điểm của tôi" bất kỳ phép tính hay công thức nào — không có phép tính Điểm xếp hạng bằng số liệu của HV (ví dụ "30% × 71,1 + 70% × 78,0 = 75,9"), không có công thức "30% × TB bài tập + 70% × TB bài thi" và không có trọng số "30%" / "70%" — mà chỉ hiển thị các giá trị của AC-11.2; công thức Điểm xếp hạng chỉ có trong mục "Cách tính điểm" (AC-13.1).

## 6. Non-Functional Requirements

- NFR-1: Freshness: điểm của một bài nộp bộ bài tập hoặc bài thi được phản ánh vào TB bài tập, TB bài thi, Điểm xếp hạng và hạng hiển thị khi tải lại S09/tab Xếp hạng trong ≤ 10 giây ở p95 và ≤ 60 giây trong 100% trường hợp; 0 điểm do Hạn nộp hoặc giờ đóng qua được phản ánh trong ≤ 60 giây sau thời điểm đó ở p95 và ≤ 5 phút trong 100% trường hợp; một lần chấm lại làm thay đổi điểm của tới 2.000 bài nộp, hoặc một thao tác của GV theo REQ-4, được phản ánh vào mọi Lớp liên quan trong ≤ 60 giây ở p95 kể từ khi thay đổi hoàn tất.
- NFR-2: Performance: S09 (trang đầu của danh sách xếp hạng + "Vị trí của tôi" + tóm tắt) hiển thị đầy đủ p95 ≤ 2 giây trên mạng di động 4G (≥ 10 Mbps) ở màn hình 360 px với Lớp 100 HV, và chuyển trang của danh sách (AC-7.30) hiển thị trang mới p95 ≤ 300 ms, không tải lại dữ liệu; tab Xếp hạng hiển thị đầy đủ p95 ≤ 2 giây với Lớp 100 HV, 300 bộ bài tập có Hạn nộp và 50 bài thi; trong "Điểm của tôi", đổi Bài ở ô chọn "Bài" hiển thị đủ danh sách của Bài mới p95 ≤ 300 ms ở màn hình 360 px, không tải lại trang.
- NFR-3: Accuracy: tính lại toàn bộ TB bài tập, TB bài thi và Điểm xếp hạng từ điểm hiện hành của các bài nộp, các Hạn nộp và giờ đóng cho kết quả trùng 100% với giá trị và hạng đang hiển thị (0 sai lệch) trong kiểm thử đối soát với ≥ 1.000 bài nộp ngẫu nhiên, bao gồm các thay đổi ghi nhận đồng thời, chấm lại, Hạn nộp và giờ đóng qua, nộp muộn, ẩn/hiện section, lưu trữ/khôi phục bộ bài tập, đặt/đổi/gỡ Hạn nộp, gỡ bài thi và HV vào lớp muộn.
- NFR-4: Capacity: hỗ trợ ≥ 100 HV mỗi Lớp, ≥ 300 bộ bài tập có Hạn nộp và ≥ 50 bài thi tính điểm mỗi Lớp mà vẫn đạt NFR-1 và NFR-2.
- NFR-5: Usability: S09 dùng được ở chiều rộng 360–430 px, không có cuộn ngang ở mọi chiều rộng 360–1920 px, vùng chạm ≥ 44×44 px (kể cả ô chọn "Bài"), và khi màn hình rộng từ 1024 px dùng 100% chiều rộng vùng nội dung cạnh thanh bên của HV, không có giới hạn chiều rộng cố định hẹp hơn vùng đó; tab Xếp hạng dùng được ở chiều rộng ≥ 1024 px và tối ưu ở ≥ 1280 px.
- NFR-6: Accessibility: S09 và tab Xếp hạng đạt WCAG 2.1 AA về tương phản (≥ 4,5:1 cho chữ thường, kể cả chữ trong nhãn của 3 dòng đầu và trong mọi bóng trên sân khấu S09 so với nền của bóng); huy hiệu hạng 1–3 và nhãn trạng thái luôn có chữ đi kèm, không chỉ dựa vào màu.
- NFR-7: Privacy: 0 trường dữ liệu của HV khác ngoài ảnh đại diện, họ tên, hạng (hoặc dấu hiệu chưa có hạng) và Điểm xếp hạng của mọi HV được đếm vào N của "Hạng r/N" cho danh sách xếp hạng (AC-7.1, V26-116; không có TB bài tập, TB bài thi hay điểm từng mục), cùng nhân vật (module 011: nhân vật gốc và lựa chọn, màu của từng nhóm, hoặc dấu hiệu dùng nhân vật mặc định), tên viết gọn (AC-7.28) và Điểm xếp hạng (cho bóng của AC-7.12, V26-24, V26-26) của mọi HV được đếm vào N — với HV ngoài 3 dòng đầu, phần dữ liệu cho sân khấu chỉ gồm nhân vật, tên viết gọn và Điểm xếp hạng, theo thứ tự HV được thêm vào Lớp, ngoài dấu hiệu nhân vật nào là của chính HV đang xem — được gửi đến thiết bị của HV khi mở S09; 0 dữ liệu điểm của HV khác ngoài hạng và Điểm xếp hạng ở các lớp học chung được gửi khi mở S12 (011); và 0 tên, trạng thái hay điểm từng mục của bộ bài tập thuộc section đang bị ẩn trong Lớp hoặc đã lưu trữ, hay của bài thi đã gỡ khỏi Lớp, được gửi đến thiết bị của HV — kiểm chứng bằng kiểm thử tự động bao phủ 100% các phần của S09 và phần hạng, điểm của S12.
- NFR-8: Observability: 100% thay đổi Điểm xếp hạng được ghi nhật ký có cấu trúc (mã lớp, mã HV, mã bộ bài tập hoặc bài thi, TB bài tập, TB bài thi và Điểm xếp hạng trước/sau, lý do "Điểm mới", "Quá hạn", "Điều chỉnh điểm" hoặc "Thay đổi nội dung", thời điểm) không chứa họ tên hay email, và truy vết được trong ≥ 90 ngày.
- NFR-9: Performance: với Lớp 100 HV (100 nhân vật), trên thiết bị tham chiếu (điện thoại Android tầm trung có 4 GB RAM, Chrome bản hiện hành, mạng 4G ≥ 10 Mbps), danh sách xếp hạng của S09 vẫn đạt NFR-2 mà không chờ sân khấu 3D; trên màn hình rộng từ 1024 px (máy tính tầm trung, Chrome bản hiện hành) sân khấu hiển thị đủ 100 nhân vật cùng 99 bóng tên viết gọn và điểm của chúng (AC-7.12, V26-24, V26-26) p95 ≤ 3 giây sau khi danh sách hiển thị, hoạt ảnh đạt trung vị ≥ 30 khung hình/giây; trên màn hình hẹp hơn 1024 px sân khấu chỉ vẽ 3 nhân vật trên bục (AC-7.31); dữ liệu nhân vật cùng tên viết gọn, Điểm xếp hạng cho bóng làm phản hồi xếp hạng tăng thêm ≤ 15 KB, và các dòng của danh sách đầy đủ (AC-7.1) tăng thêm ≤ 15 KB.

## 7. Key Entities

- **Điểm xếp hạng (của một HV trong một Lớp)** — số 0–100 với một chữ số thập phân = 30% × TB bài tập + 70% ×
  TB bài thi (AC-1.10); kèm thời điểm đạt Điểm xếp hạng hiện tại (AC-6.6) và hạng (hoặc "chưa có hạng"). Tồn tại
  cho mỗi cặp HV–Lớp khi HV là thành viên của Lớp.
- **TB bài tập / TB bài thi (của một HV trong một Lớp)** — trung bình cộng điểm của các bộ bài tập được tính /
  bài thi được tính, làm tròn một chữ số thập phân; kèm số mục được tính; bằng 0 khi chưa có mục nào được tính.
- **HV đã kích hoạt** — HV có tài khoản ở trạng thái khác "Chưa kích hoạt" và "Gửi email thất bại" theo module 001
  (gồm "Đang gửi email", "Đã kích hoạt", "Đã khóa"); cùng tập HV được đếm vào N của "Hạng r/N" (AC-7.2) và liệt kê
  ở tab Xếp hạng (AC-10.1). Điểm 0 của mục chưa nộp chỉ áp cho HV đã kích hoạt là thành viên của Lớp tại thời điểm
  Hạn nộp hoặc giờ đóng qua (AC-1.8, AC-1.9, AC-2.5, AC-2.8, AC-5.7).
- **Điểm mục (của một HV cho một bộ bài tập hoặc một bài thi trong một Lớp)** — mục (bộ bài tập thuộc một Bài,
  hoặc bài thi), bài nộp duy nhất của HV nếu có (005: một Bài nộp cho mỗi HV, bộ bài tập và Lớp; 006: một bài nộp
  cho mỗi HV và bài thi, dùng chung ở mọi Lớp được giao mà HV là thành viên — AC-1.12), điểm đạt / điểm tối đa, tỷ lệ %, điểm 0–100,
  trạng thái (bộ bài tập: Chưa làm / Đã có điểm / Quá hạn; bài thi: Chưa thi / Đã có điểm / Không làm bài), nhãn
  "Nộp muộn", được tính hay không (AC-1.8, AC-1.9, REQ-4), cờ "Đã ẩn trong lớp", "Đã lưu trữ", "Đã gỡ khỏi
  lớp". Điểm 0 của mục Quá hạn / Không làm bài là giá trị suy ra từ Hạn nộp, giờ đóng và thành viên lớp, không phải
  bài nộp.
- **Dòng "Nội dung đã ẩn" / "Bài thi đã gỡ"** — dòng suy ra (không lưu riêng) trong chi tiết điểm của HV: số
  mục được tính đang bị ẩn, đã lưu trữ hoặc đã gỡ (k) và tổng điểm của chúng (S); chỉ hiện khi k > 0.
- **Bảng xếp hạng lớp** — danh sách suy ra (không nhập tay) các HV hiện có trong một Lớp, có thứ tự và hạng
  theo REQ-6. Hai cách nhìn: HV (10 hạng đầu + vị trí của mình; N không tính HV "Chưa kích hoạt") và GV
  (toàn bộ, kèm TB và chi tiết). Hạng và Điểm xếp hạng của từng HV còn được 011 hiển thị trên S10, S12 (AC-9.6).
- **Nhân vật trên sân khấu S09** (V26-19) — cách nhìn suy ra (không lưu riêng) của Bảng xếp hạng lớp cho sân khấu 3D:
  với mỗi HV được đếm vào N, nhân vật của HV theo 011 (đã lưu hoặc mặc định) và vị trí: cột 1 / 2 / 3 của bục cho 3
  dòng đầu, hoặc một chỗ quanh bục theo thứ tự HV được thêm vào Lớp (AC-7.8 – AC-7.12); với nhân vật quanh bục, từ
  V26-24 còn có **bóng tên và điểm** — tên viết gọn của HV (từ V26-26; V26-24: họ tên) kèm "(bạn)" với chính HV đang
  xem, và Điểm xếp hạng hiện tại của HV trong Lớp, suy ra từ Bảng xếp hạng lớp, không lưu riêng (AC-7.12,
  AC-7.22 – AC-7.29). Nhân vật do 011 sở hữu.
- **Tên viết gọn (của một HV)** (V26-26) — chuỗi suy ra từ họ tên GV đã nhập (001), không lưu riêng và không ai sửa
  được: tên (từ cuối) bỏ dấu, chữ cái đầu viết hoa, nối liền với chữ cái đầu bỏ dấu, viết hoa của các từ còn lại từ
  phải sang trái ("Nguyễn Linh Cảnh" → "CanhLN") (AC-7.28). Chỉ dùng trong bóng trên sân khấu S09 (AC-7.29); "tên" là
  cùng từ cuối mà AC-6.2 dùng để sắp thứ tự. Không duy nhất trong Lớp.
- Thực thể "Mục lịch sử điểm" bị bỏ ở v11: không HV hay GV nào xem danh sách thay đổi điểm; mỗi thay đổi
  chỉ còn trong nhật ký vận hành (NFR-8).
- Tham chiếu (không thuộc module này): Bài nộp bộ bài tập (một Bài nộp cho mỗi HV, bộ bài tập và Lớp — V11-1),
  điểm, nộp muộn, chấm lại khi sửa đáp án và S06 "Xem lại bài làm" (005); Hạn nộp của từng bộ bài tập theo lớp,
  Lớp, thành viên và trạng thái ẩn section theo lớp (003); bài thi, việc giao bài thi cho lớp, giờ mở, thời
  lượng, giờ đóng, bài nộp bài thi (một lượt) và điểm của nó (006); Bài, 2 section, thứ tự Bài, trạng thái xuất
  bản và lưu trữ (002); tài khoản HV và trạng thái kích hoạt (001); ảnh đại diện và hồ sơ HV (011).

## 8. Edge Cases & Error Handling

- HV thuộc 2 Lớp dùng cùng một Giáo trình: mỗi Lớp có Hạn nộp riêng và Điểm xếp hạng riêng; Bài nộp bộ bài tập
  chỉ tính cho Lớp mà HV đã làm bài trong đó (AC-1.1, AC-1.8); ẩn section ở Lớp này không ảnh hưởng Lớp kia (AC-4.4).
- HV thuộc 2 Lớp cùng được giao một bài thi: một lượt, một bài nộp, cùng điểm bài thi ở cả hai Lớp (AC-1.12; 006
  AC-13.4). HV đã nộp bài thi qua Lớp A rồi được thêm vào Lớp B cũng được giao bài thi đó (kể cả sau giờ đóng): bài
  nộp được tính cả ở Lớp B và bài thi hiện "Đã có điểm" trong "Điểm của tôi" của Lớp B (AC-1.12, AC-11.8).
- HV vào Lớp sau giờ đóng của một bài thi và không có bài nộp: bài thi không được tính và không có trong nhóm
  "Bài thi" của "Điểm của tôi" (AC-5.6, AC-11.8).
- Dòng bài thi "Đã có điểm" mở kết quả trên S08 (006); dòng "Chưa thi" và "Không làm bài" không chọn được
  (AC-11.11, AC-11.12).
- Bộ bài tập chưa có Hạn nộp trong lớp: HV vẫn thấy trong Bài nhưng không làm được (003/005); không được tính,
  không có trong "Điểm của tôi" và không vào y của "x/y" (AC-1.11, AC-11.2).
- Bộ bài tập có Hạn nộp chưa qua mà HV chưa nộp: "Chưa làm" kèm Hạn nộp, chưa được tính (AC-1.8, AC-11.1).
- Đầu kỳ, trước Hạn nộp đầu tiên: HV nộp sớm 1 bộ đạt 100 có TB bài tập 100,0 còn HV chưa nộp có 0,0; khi Hạn
  nộp qua, bộ đó được tính cho mọi HV (0 với người chưa nộp) và mẫu số trở nên như nhau (AC-1.6, AC-2.5).
- Lớp chưa có bài thi nào được tính: TB bài thi = 0 nên Điểm xếp hạng tối đa 30,0 cho tới khi có bài thi được
  tính; "Cách tính điểm" giải thích điều này, còn tóm tắt "Điểm của tôi" chỉ hiển thị "TB bài thi 0,0 (0 bài thi)"
  và Điểm xếp hạng, không có phép tính (AC-1.7, AC-11.2, AC-13.1, AC-13.5).
- Chưa có mục nào được tính: TB bài tập 0,0, TB bài thi 0,0, Điểm xếp hạng 0,0 → chưa có hạng (AC-6.3).
- Điểm nhỏ bị làm tròn về 0,0 (ví dụ TB bài tập 0,1 và TB bài thi 0,0 → 0,03 → 0,0): HV chưa có hạng vì xếp hạng
  dùng giá trị đã làm tròn (AC-1.10, AC-6.1, AC-6.3).
- Hai HV có Điểm xếp hạng chính xác khác nhau nhưng cùng giá trị làm tròn (ví dụ 75,94 và 75,86): cùng hạng,
  thứ tự theo thời điểm đạt rồi tên (AC-1.10, AC-6.1, AC-6.2).
- Hệ thống nhận một bài nộp thứ hai cho mục HV đã nộp trong cùng Lớp (005/006 không cho nộp lần hai; ví dụ bấm
  "Nộp" hai lần khi mạng chậm): chỉ bài nộp đã có được tính (AC-2.3).
- Bài nộp đạt 0%: mục ở trạng thái Đã có điểm với 0/100, được tính như mọi mục khác và kéo TB xuống; không có
  cách nào để HV nâng điểm mục đó (AC-1.2, AC-2.2, AC-11.7).
- Hạn nộp qua khi HV đang làm dở một bộ bài tập: HV bị tính 0 ngay khi Hạn nộp qua; nếu sau đó HV nộp (nộp muộn
  theo 005), điểm Bài nộp thay cho 0 và mục có nhãn "Nộp muộn" (AC-2.5, AC-2.6, AC-11.1).
- Nộp muộn: tính đầy đủ như đúng hạn, không trừ điểm (AC-2.6).
- Giờ đóng bài thi qua mà HV chưa thi: "Không làm bài", 0/100 (AC-2.8, AC-11.8). HV đang thi lúc giờ đóng: bị tính 0
  cho tới khi 006 ghi nhận bài nộp của lượt đó, khi đó điểm bài nộp thay cho 0 (AC-2.8, AC-2.9; việc lượt làm
  có tiếp tục sau giờ đóng hay không do 006 quyết định).
- Bài thi chưa đến giờ đóng mà HV chưa thi: "Chưa thi", chưa được tính (AC-1.9, AC-11.8).
- GV dời Hạn nộp sang ngày sau khi Hạn nộp cũ đã qua: các 0 điểm của bộ đó thôi được tính cho tới Hạn nộp mới
  (AC-4.8). GV đặt Hạn nộp ở thời điểm đã qua (nếu 003 cho phép): HV đang là thành viên mà chưa nộp bị tính 0
  ngay (AC-4.8, AC-1.8).
- GV gỡ Hạn nộp của bộ đã có bài nộp: bài nộp vẫn được tính, HV chưa nộp thôi bị tính 0; bộ đó vẫn hiện trong
  "Điểm của tôi" của HV đã nộp (AC-4.7, AC-11.1).
- GV ẩn section Bài tập: HV đã nộp không đổi điểm; HV có bộ Quá hạn (0) trong section đó tăng TB bài tập; hiện
  lại thì các 0 điểm trở lại (AC-4.1, AC-4.2, AC-4.5).
- GV ẩn section Bài học: không ảnh hưởng điểm (AC-1.3).
- GV lưu trữ một bộ bài tập (kể cả khi "Duyệt" AI thay section — V4-3): bộ đã nộp vẫn được tính ở mọi Lớp, gộp
  vào dòng "Nội dung đã ẩn"; bộ chưa nộp thôi được tính; khôi phục thì trở lại như cũ (AC-4.6, AC-11.3). Bộ bài
  tập mới do AI tạo chỉ được tính khi GV đặt Hạn nộp trong lớp (AC-1.8).
- Bài thi bị gỡ khỏi lớp hoặc lưu trữ: bài đã nộp vẫn được tính và gộp vào dòng "Bài thi đã gỡ: k bài thi · S
  điểm"; HV chưa nộp thôi bị tính 0 (AC-4.9, AC-11.10).
- HV không có bộ được tính nào trong section bị ẩn (chưa nộp bộ nào): không có dòng "Nội dung đã ẩn" (AC-11.3).
- Mọi bộ đã nộp của HV đều thuộc section bị ẩn: nhóm "Bài tập" hiển thị thông báo rỗng, không có ô chọn "Bài" (nếu
  không còn bộ nào có Hạn nộp đang hiển thị), và dòng "Nội dung đã ẩn"; TB bài tập vẫn tính từ các bộ đó (AC-4.1,
  AC-11.3, AC-11.6).
- Mọi bộ được liệt kê của một Bài thuộc section bị ẩn hoặc đã lưu trữ, hoặc Bài chỉ có bộ chưa có Hạn nộp: Bài đó
  không có trong ô chọn "Bài"; các bộ đã nộp của nó vẫn nằm trong dòng "Nội dung đã ẩn" (AC-11.13, AC-11.3, AC-1.11).
- Không Bài nào còn bộ "Chưa làm" (mọi bộ đã có điểm hoặc Quá hạn): ô chọn "Bài" chọn sẵn Bài cuối cùng của ô
  chọn (AC-11.14).
- Bài đang chọn biến khỏi ô chọn sau "Làm mới" (ví dụ GV vừa ẩn section Bài tập hoặc gỡ Hạn nộp của Bài đó): chọn
  lại theo quy tắc chọn sẵn (AC-11.16, AC-11.14).
- HV mở S06 hoặc S08 từ "Điểm của tôi" rồi quay lại S09, hoặc đổi Lớp ở bộ chọn lớp: S09 được mở lại / Lớp mới được
  tải (AC-13.3) và Bài được chọn sẵn lại theo AC-11.14; Bài đã chọn trước đó không được ghi nhớ (§12, V26-8).
- Giáo trình nhiều Bài (tới 60): ô chọn "Bài" liệt kê đủ các Bài có bộ được liệt kê; tên Bài dài được rút gọn bằng
  dấu "…" ở 360 px, không vỡ bố cục (AC-11.13, NFR-5).
- Nhóm "Bài thi" không đổi khi đổi Bài, kể cả khi Bài đang chọn không có bộ nào có điểm (AC-11.15, AC-11.8).
- HV đang làm dở một bộ bài tập thì section bị ẩn: nhận hay từ chối bài nộp do 005/003 quyết định; nếu được ghi
  nhận và có điểm, bộ đó được tính và gộp vào dòng "Nội dung đã ẩn" (AC-4.3, AC-11.3).
- Chấm lại làm tăng hoặc giảm điểm: TB và Điểm xếp hạng tính lại, có thể giảm; S06 và T14 có ghi chú chấm lại
  do 005 hiển thị (AC-3.1, AC-3.3). Chấm lại không làm đổi Điểm xếp hạng hiển thị: thời điểm đạt giữ nguyên
  (AC-6.6). Chấm lại cùng lúc cho nhiều HV: cùng thời điểm đạt, trong nhóm đồng hạng xếp theo tên (AC-6.2).
- Chấm lại làm Điểm xếp hạng về 0,0: HV trở thành "Chưa có hạng" (AC-3.1, AC-6.3).
- Chấm lại trên bộ bài tập thuộc section đang ẩn hoặc đã lưu trữ: điểm vẫn cập nhật; HV thấy S của dòng "Nội
  dung đã ẩn" thay đổi (AC-4.3, AC-11.3).
- Lớp Đã kết thúc: Điểm xếp hạng vẫn cập nhật khi có bài nộp, chấm lại hoặc Hạn nộp/giờ đóng qua; nhãn "Xếp hạng
  cuối cùng" giữ nguyên; HV vẫn mở được S06 từ "Điểm của tôi" (AC-5.5, AC-8.6, AC-11.4; làm bài mới do 003/005/006
  quyết định).
- HV vào lớp muộn: các mục đã qua Hạn nộp/giờ đóng trước khi HV vào lớp không bị tính 0; HV vẫn có thể nộp muộn
  các bộ bài tập đó và khi đó chúng được tính; bộ đó hiển thị "Chưa làm" (AC-5.6, AC-2.6, AC-11.1).
- HV bị gỡ khỏi lớp rồi được thêm lại: Điểm xếp hạng tính lại từ các bài nộp còn lưu giữ và các Hạn nộp, giờ đóng
  đã qua trong lúc HV là thành viên; Hạn nộp qua trong lúc HV không ở trong lớp không bị tính 0 (AC-5.1, AC-5.2).
- HV giảm điểm vì Hạn nộp qua mà không thấy lịch sử trên S09: lý do hiện ngay trong "Điểm của tôi" (mục "Quá
  hạn · 0/100", số mục được tính tăng) (AC-11.1, AC-11.2, AC-7.7).
- Mọi HV bằng điểm (> 0): tất cả cùng hạng 1, cùng huy hiệu Vàng (AC-6.1, AC-7.4).
- Lớp chỉ có 1 HV: "Hạng 1/1" khi có điểm, "Chưa có hạng" khi 0,0 (AC-7.2, AC-7.3).
- HV đang mở S09 thì bị gỡ khỏi lớp: lần tải tiếp theo hiển thị "Không tìm thấy lớp." (AC-9.2, AC-13.3).
- Họ tên trùng nhau trong lớp: HV phân biệt bằng ảnh đại diện hoặc mở S12; GV phân biệt bằng email (AC-7.1,
  AC-7.6, AC-10.1).
- HV chưa có ảnh đại diện hoặc ảnh đã bị GV gỡ (011): S09 hiển thị ảnh đại diện mặc định của 011 (AC-7.1).
- [Thay thế bởi V26-19] Hình nhân vật trên bục theo Giới tính (V26-13): không còn — xem mục kế tiếp.
- Nhân vật trên sân khấu (V26-19): HV chưa lưu nhân vật (gồm mọi HV có trước V26-19) → nhân vật mặc định của 011
  (AC-7.8). HV lưu / đặt lại nhân vật khi bạn cùng lớp đang mở S09 → bạn thấy nhân vật mới ở lần mở, đổi Lớp hoặc
  "Làm mới" kế tiếp (AC-7.15, AC-13.3). Thứ hạng đổi đưa HV vào / ra 3 dòng đầu → nhân vật lên bục / xuống nhóm quanh
  bục ở lần tải kế tiếp (AC-7.10). Đồng hạng (ví dụ 4 HV cùng hạng 1): chỉ 3 dòng đầu theo thứ tự AC-6.2 đứng trên bục,
  HV thứ 4 đứng quanh bục với bóng tên và điểm (từ V26-24; trước đó không nhãn) (AC-7.10, AC-7.12). Lớp có ít hơn 3 HV có hạng: cột trống không có nhân vật; HV
  chưa có hạng đứng quanh bục. Chưa HV nào có điểm (AC-7.5): bục trống, mọi HV đứng quanh bục (AC-7.9). Lớp 1 HV: chỉ
  nhân vật của HV đó. HV bị khóa: vẫn có nhân vật (AC-5.4, AC-7.9). HV chưa kích hoạt: không trong N, không có nhân
  vật. HV bị gỡ khỏi lớp hoặc bị xóa: không còn nhân vật ở lần tải kế tiếp (AC-5.1, AC-5.3). HV đang xem thuộc 3 dòng
  đầu: nhãn trên đầu đã có "(bạn)" (V26-14), không có thêm nhãn "Bạn" hay bóng nào (AC-7.22). Hai bạn có nhân vật giống
  hệt nhau: được phép; từ V26-24 HV phân biệt bằng tên trong bóng (từ V26-26 là tên viết gọn; trùng nhau: bằng danh sách
  hoặc S12). Lớp
  Sắp bắt đầu: không có sân khấu (AC-8.5); lớp Đã kết thúc: sân khấu như thường, bóng ghi Điểm xếp hạng cuối cùng.
- Bóng tên và điểm (V26-24): HV hạng 11 trở xuống và HV chưa có hạng đều có bóng (AC-7.12; "0,0 điểm" — AC-7.23); danh
  sách bên dưới sân khấu vẫn tối đa 10 dòng (AC-7.1), nên với HV ngoài 10 hạng đầu bóng là nơi duy nhất trên S09 có tên
  và điểm của họ, không có hạng (hạng chỉ trên S12, AC-9.6). Đồng điểm: mỗi bóng ghi đúng điểm của HV, không ghi hạng.
  HV bị khóa: vẫn có bóng như mọi HV trong N, không có nhãn "Đã khóa" (AC-9.1). Tên viết gọn rất dài (tên một từ rất dài):
  rút gọn bằng "…" trên một dòng, "(bạn)" và điểm luôn đủ (AC-7.25). Lớp đông (đến 100 HV) trên màn hình 360 px: các bóng vẫn không chồng lấn bóng
  khác, nhân vật, bục hay nhãn của 3 dòng đầu (AC-7.26) — sân khấu có thể cao hơn và trang cuộn dọc, không cuộn ngang
  (NFR-5). Điểm thay đổi khi S09 đang mở: bóng giữ điểm đã tải, đổi ở lần mở, đổi Lớp hoặc "Làm mới" kế tiếp (AC-13.3).
  Chạm nhân vật hoặc bóng: không có gì xảy ra (AC-7.24); lối vào hồ sơ vẫn chỉ từ danh sách (AC-7.6). Hoạt ảnh dừng (giảm
  chuyển động, "Dừng hoạt ảnh", dưới 20 khung hình/giây): bóng vẫn hiện, đứng yên (AC-7.27). Không có 3D: không sân
  khấu, không bóng; HV ngoài 10 hạng đầu chỉ thấy điểm của chính mình ở "Vị trí của tôi" (AC-7.13). Trình đọc màn hình:
  sân khấu và bóng bị bỏ qua (§10), người dùng trình đọc màn hình chỉ nghe tên và điểm của 10 dòng đầu và vị trí của
  chính mình — đánh đổi ghi ở §12.
- Tên viết gọn trong bóng (V26-26): "Nguyễn Linh Cảnh" → "CanhLN"; họ tên một từ ("An") → chính từ đó, không có chữ
  cái nào nối sau; họ tên bốn từ trở lên lấy chữ cái đầu của mọi từ còn lại ("Nguyễn Thị Minh Khai" → "KhaiMTN", ba chữ
  cái); khoảng trắng ở đầu, cuối hoặc nhiều khoảng trắng liền nhau bị bỏ qua ("  Nguyễn   Văn An " → "AnVN"); đ / Đ
  thành d / D ("Đỗ Đức Đạt" → "DatDD"); họ tên GV nhập chữ thường ("nguyễn linh cảnh") vẫn có chữ cái đầu viết hoa
  ("CanhLN"). Ký tự không có dấu tiếng Việt (chữ Latin khác, chữ Hán) giữ nguyên; ký tự đầu của một từ không phải chữ
  cái (chữ số, dấu) được giữ nguyên làm "chữ cái đầu"; từ có gạch nối được coi là một từ (AC-7.28). Hai HV có cùng tên
  viết gọn ("Nguyễn Văn An" và "Nông Việt An" đều → "AnVN"): cả hai bóng ghi "AnVN", không thêm số hay ký tự phân biệt;
  HV phân biệt bằng danh sách hoặc S12. GV sửa họ tên HV (001): bóng đổi theo ở lần mở S09, đổi Lớp hoặc "Làm mới" kế
  tiếp (AC-13.3). Nhãn của 3 dòng đầu, danh sách xếp hạng và "Vị trí của tôi" vẫn ghi họ tên đầy đủ (AC-7.29).
- Phụ kiện và tư thế (V26-19): khi tư thế cần cả hai tay (hạng 1 giơ cúp, hạng 2 – 3 vỗ tay) phụ kiện cầm tay "Gậy phép
  thuật" không được vẽ trong tư thế đó; mọi lựa chọn khác (đôi cánh, áo choàng, ba lô, kính, nón…) luôn được vẽ, huy
  chương đeo phía trước áo và áo choàng (AC-7.8, AC-7.10). (V26-29) Các đồ cầm tay mới Cờ Việt Nam, Thanh kiếm và Tấm bằng
  "HSK9" theo cùng quy tắc: không được vẽ trong tư thế cần cả hai tay, luôn được vẽ ở mọi tư thế khác (giả định); huy
  chương đeo phía trước bộ trang phục như phía trước áo.
- Màu da, Bộ trang phục và món Cao cấp (V26-29): nhân vật đã lưu trước V26-25 (chưa có màu da) → màu da "Sáng" cho tới
  khi HV lưu lại (011 AC-19.2); nhân vật mặc "Áo dài Việt Nam" hay "Đầm búp bê xòe" → vẽ bộ trang phục với màu đã chọn,
  không vẽ áo hay quần / váy riêng (011 AC-16.20); món Cao cấp (ví dụ "Vương miện", "Nón lá") được vẽ như mọi món, không
  kèm nhãn "Cao cấp" hay dấu hiệu nào cho biết món đã mua (011 AC-18.5). HV lưu nhân vật mới (đổi màu da, mặc món vừa mua)
  khi bạn cùng lớp đang mở S09 → bạn thấy ở lần mở, đổi Lớp hoặc "Làm mới" kế tiếp (AC-7.15).
- Thiết bị yếu hoặc không có 3D (V26-19): không hiển thị được sân khấu (không có WebGL) → không có nhân vật, danh sách
  đủ thông tin (AC-7.13); hoạt ảnh dưới 20 khung hình/giây trong 3 giây → hình tĩnh + "Phát hoạt ảnh" (AC-7.14); thiết
  bị yêu cầu giảm chuyển động → hình tĩnh từ đầu (V26-14). Lớp hơn 100 HV: vẫn hiển thị mọi nhân vật; NFR-9 chỉ cam
  kết tới 100 (NFR-4).
- (V26-23) Vị trí của dòng "Vị trí của tôi": không ghim; hiển thị đúng một lần trong phân đoạn "Xếp hạng", bên dưới thẻ
  hạng 10 (hoặc thẻ cuối cùng khi ít hơn 10). Lớp có 1 – 3 HV có hạng (không có thẻ nào dưới sân khấu): bên dưới sân
  khấu. Chưa ai có điểm: bên dưới thông báo "Chưa có học viên nào có điểm…" (AC-7.5). Không có 3D: bên dưới thẻ cuối
  cùng (AC-7.13). HV thuộc 10 hạng đầu: dòng của HV vẫn được làm nổi bật kèm "(bạn)" và "Vị trí của tôi" vẫn hiển thị
  bên dưới danh sách. HV cuộn trang: dòng cuộn đi cùng nội dung, không bám ở đáy hay đầu màn hình; HV ngoài 10 hạng
  đầu cuộn qua tối đa 7 thẻ để thấy dòng của mình (AC-7.2, AC-7.3, §9).
- Bạn cùng lớp bị gỡ khỏi lớp sau khi S09 được tải rồi HV chạm dòng của bạn đó: S12 áp dụng quy tắc truy cập của
  011 (chỉ mở khi hai HV còn ít nhất một lớp chung); lần tải S09 kế tiếp không còn dòng đó (AC-7.6, AC-5.1).
- HV chưa được kích hoạt trong lớp ("Chưa kích hoạt" hoặc "Gửi email thất bại", V4-6): không làm được bài và
  không bị tính 0 cho Hạn nộp hay giờ đóng qua trong thời gian đó, nên có 0,0 điểm, chưa có hạng, không xuất hiện
  với HV khác; không tính vào N của "Hạng r/N"; không có trong tab Xếp hạng của GV (GV xem họ ở tab Học viên, 003).
  Sau khi kích hoạt thì được tính vào N và xuất hiện ở tab Xếp hạng; các mục đã qua Hạn nộp / giờ đóng trước khi
  kích hoạt được xử lý như HV vào lớp muộn: không tính 0, nộp muộn bộ bài tập thì được tính (AC-1.8, AC-1.9, AC-5.7,
  AC-7.2, AC-10.1).
- Hạng của một HV ngoài 10 hạng đầu: không hiện trên S09 của bạn cùng lớp nhưng hiện trên S12 của HV đó (011) với
  đúng giá trị như tab Xếp hạng của GV (AC-9.1, AC-9.6); từ V26-24 Điểm xếp hạng (không có hạng) của HV đó hiện trong
  bóng trên sân khấu S09 (AC-7.12), cùng tên viết gọn (V26-26), không có họ tên đầy đủ.
- Kết quả tạo bằng AI (010) chưa được GV "Duyệt": chưa thuộc Bài nên HV không thấy và không có điểm (AC-1.8).
- Họ tên hoặc tên bài thi rất dài: rút gọn bằng dấu "…" trên màn hình 360 px, không vỡ bố cục (NFR-5).
- Dữ liệu đang hiển thị cũ hơn thực tế (kể cả khi một Hạn nộp vừa qua): luôn có "Cập nhật lúc …" và nút "Làm mới";
  không tự cập nhật trực tiếp khi đang mở (AC-13.2, AC-13.3).
- Mất kết nối khi tải: thông báo lỗi và "Thử lại", không hiển thị danh sách cũ như dữ liệu hiện tại (AC-13.4).
- Tìm kiếm không dấu: "nguyen van an" khớp "Nguyễn Văn An" (AC-10.3).
- Tên Bài có chữ Hán và pinyin (Bài 1 – 你好 Nǐ hǎo): hiển thị đúng trên S09 và T04 (AC-11.5).

## 9. Out of Scope

- Bảng xếp hạng theo tuần/tháng, theo từng Bài, chỉ báo tăng/giảm hạng so với tuần trước, biểu đồ xu hướng
  điểm.
- **Bỏ ở v11 (2026-10-22):** làm lại bộ bài tập, "lượt cao nhất", "lượt được tính", số lượt và lịch sử lượt làm
  (V11-1, thay X1); phân đoạn "Lịch sử điểm" trên S09, "7 ngày qua", lý do "Cải thiện điểm"; nút, liên kết hay
  gợi ý "Làm lại" trong "Điểm của tôi"; nội dung S06 "Xem lại bài làm" (đáp án, giải thích — 005).
- **Removed (2026-10-22):** mô hình "Điểm xếp hạng = tổng điểm đóng góp của các bộ bài tập" (mỗi bộ cộng thêm
  0–100, Bài có 3 bộ tối đa 300, giáo trình HSK1 tối đa 3.800), tổng điểm theo nhóm Bài trong "Điểm của tôi",
  dòng "Nội dung đã ẩn: +N điểm" và mọi cách nói "cộng điểm"; tính điểm cho bộ bài tập không có Hạn nộp trong
  lớp. Không mã AC nào bị bỏ ở phiên này: mọi AC bị ảnh hưởng được viết lại tại chỗ (xem §12).
- Điểm cho section Bài học (xem bước học, Bộ thẻ từ vựng), thời lượng học hay việc xem nội dung; chuỗi ngày học
  (streak), huy hiệu/thành tích ngoài huy hiệu hạng 1–3, phần thưởng.
- Bảng xếp hạng liên lớp, toàn workspace hoặc toàn hệ thống.
- Trọng số khác 30% / 70%, trọng số khác nhau giữa các bộ bài tập, các Bài hoặc các bài thi; GV tự cấu hình
  trọng số hay thang điểm theo lớp; trừ điểm nộp muộn; GV cộng/trừ điểm thủ công; điểm thưởng.
- Xuất bảng xếp hạng ra Excel/PDF (việc xuất dữ liệu dashboard do 009 quyết định).
- Thông báo email/đẩy khi thay đổi điểm hoặc hạng, kể cả khi điểm giảm do chấm lại hoặc do Hạn nộp qua (A6);
  cập nhật trực tiếp khi màn hình đang mở.
- HV tự ẩn mình khỏi Bảng xếp hạng hoặc đặt biệt danh.
- Danh sách lịch sử thay đổi điểm cho GV hoặc HV (GV chỉ xem chi tiết điểm hiện tại, ghi chú chấm lại trên T14 của
  005 và hồ sơ học tập ở T15 thuộc 009).
- HV xem tên, trạng thái hay kết quả từng bộ bài tập của section đang bị ẩn trong lớp (X2) hoặc từng bài thi đã gỡ.
- Thuộc module khác: đặt Hạn nộp và việc bộ bài tập làm được hay không (003/005); soạn, giao, lên lịch (giờ mở,
  thời lượng, giờ đóng), làm, chấm và xem kết quả bài thi (006); chấm điểm Bài nộp (005); tính Tiến độ (009); tạo và
  duyệt nội dung bằng AI (010); hồ sơ HV (S10, S12), ảnh đại diện và ảnh bìa (011); lối vào S12 từ tab Xếp hạng của
  GV (011 không cho GV mở S12 — GV xem HV ở T15 qua "Xem hồ sơ học tập").
- **"Điểm của tôi" hai cột (V26-8, 2026-11-01):** lựa chọn "Tất cả các Bài" hoặc chọn nhiều Bài cùng lúc trong ô
  chọn "Bài"; lọc nhóm "Bài thi" theo Bài; tổng điểm hay TB theo Bài; ghi nhớ Bài đã chọn sau khi rời S09, giữa các
  lần đăng nhập hay giữa các thiết bị; ô chọn "Bài" trong dòng mở rộng của tab Xếp hạng (GV vẫn thấy mọi Bài, AC-10.2).
- **Tóm tắt không phép tính (V26-10, 2026-11-01):** phép tính bằng số liệu của HV, công thức hay trọng số "30%" /
  "70%" trong phần tóm tắt "Điểm của tôi" (AC-13.5); biểu đồ hay chỉ số thống kê mới ngoài các giá trị của AC-11.2
  (yêu cầu "kiểu Dashboard thống kê" chỉ là cách trình bày các giá trị đó).
- **[Thay thế bởi V26-19] Hình nhân vật theo Giới tính (V26-13, 2026-11-01):** không còn trường Giới tính (001 REQ-21
  bị bỏ); nhân vật cho mọi HV và việc HV tự tùy biến nay thuộc phạm vi (V26-19).
- **Nhân vật chibi quanh bục (V26-19, 2026-11-01):** tùy chỉnh nhân vật trên S09 (→ 011 S10); ảnh, hạng, nhãn hay lối
  vào hồ sơ trên nhân vật đứng quanh bục (họ tên và điểm: nay trong phạm vi qua bóng của V26-24); chạm nhân vật quanh bục để mở S12; xếp vị trí quanh bục theo
  hạng hay điểm; tư thế, động tác hay biểu cảm riêng do HV chọn; nhân vật trên tab Xếp hạng của GV (T04 không đổi),
  T01, S02 hay S12; cập nhật nhân vật trực tiếp khi S09 đang mở; cam kết hiệu năng cho lớp hơn 100 HV.
- **Trở lại S09 đang chạy (V26-23, 2026-11-02):** màn hình S21 hay mục "Điểm của tôi" riêng trên thanh tab, S09 không
  phân đoạn, Lớp ghi nhớ chung cho hai màn hình, bỏ danh sách hạng 4 – 10, sân khấu "toàn trang" và máy quay quay
  quanh bục (V26-20); nhân vật nhỏ trên thẻ hay trên "Vị trí của tôi" và động tác do HV chọn (V26-21); ghim "Vị trí của
  tôi" ở cạnh màn hình, hiển thị dòng đó hai lần hay nút cuộn nhanh tới nó. Không có pháo hoa (V26-21), không có băng rôn
  hay chữ nào trên sân khấu, nền của sân khấu là tông giấy của trang, không ảnh nền (V26-22); sân khấu rộng rãi, bục và
  nhân vật giãn ra để nhân vật quanh / phía sau bục không che nhau và thấy rõ trang phục (V26-23) — trình bày, không có AC.
- **Removed (2026-11-02, V26-23):** mã AC-7.16 (thêm ở V26-20, bỏ ở V26-21), AC-7.17 – AC-7.21 (thêm ở V26-21), AC-8.7,
  AC-11.19, AC-11.20 và US-12 (thêm ở V26-20). Các mã này không dùng lại. AC-7.11, AC-7.12 (thêm ở V26-19, bị V26-21 bỏ)
  được khôi phục với câu chữ V26-19 vì đó là hành vi đang chạy.
- **Bóng tên và điểm (V26-24, 2026-11-02):** ảnh đại diện, hạng, huy hiệu, nhãn "Đã khóa" hay bất kỳ số liệu nào khác
  ngoài tên (từ V26-26: tên viết gọn) và Điểm xếp hạng trong bóng; chạm bóng để mở S12 hay xem chi tiết; HV tự ẩn bóng, ẩn điểm của mình hay
  đặt biệt danh; bóng khi không có 3D (không có hình 2D thay thế) và trên tab Xếp hạng của GV, T01, S02, S10 hay S12;
  trình đọc màn hình đọc bóng hay danh sách thay thế cho mọi HV trong N (đánh đổi ghi ở §12); danh sách xếp hạng dài hơn
  10 dòng; hình dáng, màu, cỡ chữ và cách bóng tránh nhau (trình bày, ràng buộc bởi AC-7.25, AC-7.26, NFR-5, NFR-6).
- **Tên viết gọn trong bóng (V26-26, 2026-11-02):** họ tên đầy đủ trong bóng; tên viết gọn ở bất kỳ chỗ nào khác (nhãn của
  3 dòng đầu trên bục, danh sách xếp hạng, "Vị trí của tôi", "Điểm của tôi", tab Xếp hạng của GV, S10, S12, T01); thêm số
  hay ký tự phân biệt khi hai HV có cùng tên viết gọn; HV hay GV tự đặt hoặc sửa tên viết gọn, biệt danh; quy tắc riêng cho
  tên nước ngoài hay họ tên viết theo thứ tự tên trước họ (mọi họ tên dùng cùng quy tắc AC-7.28).
- **Hoãn (D3 v2, 007 hoãn):** điểm cho câu Nói, Nghe, Viết đoạn tự do; trạng thái "Chờ chấm"; chấm tay và chấm lại
  tay; số bài chờ chấm và liên kết hàng chờ chấm trên tab Xếp hạng.

## 10. Assumptions & Dependencies

Quyết định của stakeholder được dùng: D1 (GV chỉ thấy dữ liệu workspace của mình), V3-2 (Giáo trình → Bài → 2
section Bài học · Bài tập), V3-1 (không theo dõi xem bài học hay thời lượng), D3 v2 (MVP chỉ có câu chấm tự động;
007 hoãn), D4 (GV tạo tài khoản HV; họ tên hiển thị là họ tên GV đã nhập), D5 (ẩn section theo từng lớp), V8-1
(Hạn nộp theo từng bộ bài tập theo từng lớp, 23:59 giờ Việt Nam; nộp muộn được phép, nhãn "Nộp muộn"), V11-1 (mỗi HV
nộp mỗi bộ bài tập đúng một lần trong lớp, điểm tính một lần — thay X1), V11-2 (S09 bỏ "Lịch sử điểm", "Điểm của
tôi" không có làm lại), X2 (section ẩn: HV không thấy kể cả kết quả cũ, điểm đã đạt được giữ), X5 (sửa đáp án bộ
bài tập → chấm lại), V3-4 (nội dung AI chỉ vào Bài khi GV duyệt), và quyết định 2026-10-22: Điểm xếp hạng = 30% ×
TB bài tập + 70% × TB bài thi; chỉ bộ bài tập có Hạn nộp trong lớp làm được và được tính; một mục được tính khi HV
đã nộp hoặc khi Hạn nộp / giờ đóng qua mà không nộp (= 0); chưa có mục nào thì TB bằng 0; Bài thi (006) được đưa
trở lại thành module độc lập, giao cho lớp, lịch = giờ mở + thời lượng + giờ đóng, một lượt, có điểm ngay khi nộp.

Giả định chung được dùng: A2, A3, A4, A5, A6, A7, A9, A11. Giả định riêng của phiên 2026-10-22 (làm tròn, quy tắc
ẩn/lưu trữ/đổi hạn/gỡ bài thi, HV vào lớp muộn, dòng "Nội dung đã ẩn" có số bộ) và của phiên 2026-11-01 (V26-8: mốc 1024 px và cách xếp chồng,
Bài chọn sẵn, giữ Bài đã chọn trong một lần xem S09, vị trí dòng "Nội dung đã ẩn", 300 ms) ghi ở §12. Kết quả đã nộp không bao
giờ thôi được tính âm thầm; chỉ chấm lại (REQ-3) làm giảm điểm của một bài nộp, còn 0 điểm của mục chưa nộp chỉ xuất
hiện khi Hạn nộp hoặc giờ đóng qua và luôn hiển thị là "Quá hạn" / "Không làm bài" trong "Điểm của tôi".

Phụ thuộc module:

- **001** — họ tên, email HV; "Tài khoản HV bị khóa / xóa"; trạng thái tài khoản HV và thời điểm HV trở thành đã
  kích hoạt (§7, AC-5.7; "Chưa kích hoạt", "Gửi email thất bại" — V4-6); đăng nhập và
  định tuyến theo vai trò (A01); quy tắc tách biệt workspace. (V26-13 dùng Giới tính của 001 cho hình nhân vật; bị
  thay bởi V26-19 — 001 REQ-21, AC-16.6 bị bỏ, 008 không dùng dữ liệu nào của 001 cho nhân vật.)
- **002** — danh sách và thứ tự Bài trong Giáo trình; 2 section cố định của mỗi Bài; trạng thái Nháp / Đã xuất
  bản / Lưu trữ của Bài và của từng bộ bài tập (lưu trữ / khôi phục, AC-4.6); "Xem trước như học viên" (T21) không
  tạo Bài nộp.
- **003** — Hạn nộp của từng bộ bài tập theo lớp (đặt / đổi / gỡ, thời điểm Hạn nộp 23:59 giờ Việt Nam) và quy tắc
  chỉ bộ có Hạn nộp mới làm được; thành viên lớp kèm thời điểm được thêm vào / gỡ khỏi lớp (AC-1.8, AC-5.2, AC-5.6);
  trạng thái lớp; "Section được ẩn / hiện trong lớp"; Giáo trình của lớp; T04 chứa tab Xếp hạng; S01 quyết định
  lớp nào HV nhìn thấy; S02 có lối vào S09.
- **005** — "Bài nộp có điểm" cho bộ bài tập (điểm đạt, điểm tối đa, Lớp, thời điểm, có phải nộp muộn) ngay khi
  nộp, một Bài nộp cho mỗi HV, bộ bài tập và Lớp (V11-1); chặn làm bộ bài tập không có Hạn nộp; thứ tự bộ bài tập
  trong section; chấm lại sau khi GV sửa đáp án (điểm trước/sau từng Bài nộp, theo lớp) và ghi chú chấm lại trên
  S06, T14; nhận hay từ chối bài nộp khi section bị ẩn; S06 "Xem lại bài làm".
- **006** — bài thi được giao cho lớp (giao / gỡ / lưu trữ), giờ mở, thời lượng, giờ đóng theo lớp; một lượt làm;
  bài nộp bài thi có điểm ngay khi nộp, kể cả nộp tự động khi hết thời lượng (điểm đạt, điểm tối đa, thời điểm),
  dùng làm kết quả ở mọi lớp được giao mà HV là thành viên (006 AC-13.4 — 008 AC-1.12); "Không làm bài" chỉ cho HV
  đã kích hoạt theo cùng định nghĩa §7 (006 AC-13.3 cần hiểu "Gửi email thất bại" là chưa kích hoạt); bài nộp của lượt bắt đầu trước giờ đóng nhưng ghi nhận sau giờ đóng (AC-2.9); quy định chấm lại bài thi
  (nếu có); bài thi nào HV đang thấy trong lớp (AC-11.8); màn hình kết quả bài thi của HV.
- **009** — dùng Điểm xếp hạng, TB bài tập, TB bài thi, hạng và quy tắc xếp hạng của 008 cho "top ranks" trên T01
  và cho T15; định nghĩa tiến độ phải dùng cùng mẫu số "bộ bài tập đang hiển thị có Hạn nộp" như "x/y" của AC-11.2.
- **011** — ảnh đại diện và ảnh mặc định (AC-7.1, AC-10.1); S10, S12 nhận lối vào từ S09 (AC-7.6) và tự áp dụng
  quy tắc chỉ bạn cùng lớp xem, chỉ các lớp chung; S10, S12 hiển thị hạng và Điểm xếp hạng do 008 tính (AC-9.6); từ
  2026-11-01 (V26-19) nhân vật chibi đã lưu của mỗi HV, nhân vật mặc định và danh mục nhân vật (011 REQ-16 – REQ-18,
  §7) mà S09 vẽ (AC-7.8); 011 và 008 phải vẽ cùng một nhân vật từ cùng một lựa chọn.
- **010** — không phụ thuộc trực tiếp: kết quả AI chưa duyệt không thuộc Bài nên không tính; sau khi GV duyệt, bộ
  bài tập được tính khi có Hạn nộp như mọi bộ khác.
- **004** — không phụ thuộc: section Bài học không tạo Điểm xếp hạng (AC-1.3).
- **007** — hoãn; 008 không phụ thuộc trong MVP.
- **"Điểm của tôi" hai cột (V26-8, 2026-11-01)** — chỉ ảnh hưởng phân đoạn "Điểm của tôi" của S09; cách tính, xếp
  hạng, tab Xếp hạng của GV (AC-10.2 chỉ viết lại câu chữ, hành vi không đổi) và dữ liệu cung cấp cho 009, 011 không
  đổi. Thứ tự Bài (002) và thứ tự bộ bài tập trong section (005) đã là đầu vào sẵn có. Prototype
  `specs/screen-flow-design.html` S09 cần cập nhật theo V26-8 (ô chọn "Bài", hai cột từ 1024 px); khi lệch, spec này
  là chuẩn. Kiểm thử: các ca kiểm thử trong `test-cases.md` và các kịch bản đã lưu của 008 đọc bộ bài tập của nhiều
  Bài trong một danh sách (tiêu đề nhóm theo Bài, ví dụ "Bài 1 – 你好" rồi "Bài 2 – 谢谢") hoặc tìm một bộ bài tập
  không thuộc Bài được chọn sẵn cần được cập nhật (chọn Bài ở ô chọn "Bài" trước khi đọc) — `/module 008` cập nhật
  `test-cases.md`, QA (`/test-module 008`) cập nhật kịch bản.
- **Tóm tắt không phép tính (V26-10, 2026-11-01)** — chỉ ảnh hưởng phần tóm tắt "Điểm của tôi" của S09; cách tính,
  xếp hạng, "Cách tính điểm" (AC-13.1, kể cả ví dụ tính), tab Xếp hạng của GV và dữ liệu cho 009, 011 không đổi.
  Prototype `specs/screen-flow-design.html` S09 cần bỏ dòng phép tính trong tóm tắt; khi lệch, spec này là chuẩn.
  Kiểm thử: các ca kiểm thử trong `test-cases.md` và kịch bản đã lưu của 008 khẳng định dòng phép tính trong tóm tắt
  (TC-001 trích AC-13.5 và chờ "30% × 90,0 + 70% × 0,0 = 27,0"; TC-005 chờ phép tính "30% × 75,7 + 70% × 75,0 =
  75,2") cần được cập nhật để khẳng định tóm tắt **không** có phép tính hay trọng số nào và vẫn có các giá trị của
  AC-11.2; TC-059 (AC-13.1, công thức trong "Cách tính điểm") giữ nguyên — `/module 008` cập nhật `test-cases.md`,
  QA (`/test-module 008`) cập nhật kịch bản.
- **[Thay thế bởi V26-19] Hình nhân vật theo Giới tính (V26-13, 2026-11-01)** — không còn phụ thuộc 001 REQ-21.
- **Nhân vật chibi quanh bục (V26-19, 2026-11-01)** — chỉ ảnh hưởng sân khấu 3D trang trí của S09 (V26-12 … V26-18) và
  dữ liệu gửi đến thiết bị HV khi mở S09 (NFR-7, NFR-9); cách tính, xếp hạng, danh sách 10 hạng đầu, "Vị trí của tôi",
  "Điểm của tôi", tab Xếp hạng của GV (T04) và dữ liệu cho 009 không đổi. Phụ thuộc 011 (nhân vật đã lưu, nhân vật mặc
  định, danh mục — 011 REQ-16 – REQ-18): khi 011 chưa được xây dựng, mọi HV dùng nhân vật mặc định và AC-7.8 chỉ kiểm
  chứng được phần nhân vật mặc định. 008 và 011 cùng chờ duyệt lại. Sân khấu không được trình đọc màn hình đọc
  (`aria-hidden`, NFR-6), nên kế hoạch (plan) phải nêu cách QA quan sát được số nhân vật, vị trí (trên bục / quanh bục),
  nhãn "Bạn" và lựa chọn của từng nhân vật để kiểm chứng AC-7.8 – AC-7.12, và cách đo NFR-9. Các mô hình nam / nữ /
  trung tính đã dựng (V26-14) phải được tổng quát hóa theo danh mục của 011. Khi prototype
  `specs/screen-flow-design.html` S09 lệch, spec này là chuẩn.

- **[Thay thế bởi V26-23] Tách "Xếp hạng" / "Điểm của tôi" (V26-20, 2026-11-02)** — không có S21; `specs/modules.json` không
  còn S21 trong danh sách màn hình của 008; 011 AC-2.5 trở lại câu chữ V26-19.
- **[Thay thế bởi V26-23] Top 3 chibi, thẻ có chibi nhỏ, động tác (V26-21, 2026-11-02)** — 008 không phụ thuộc nhóm
  "Động tác" của 011 (011 AC-16.9, AC-16.10 bị bỏ). Bỏ pháo hoa (V26-21) và bỏ băng rôn, chữ, ảnh nền (V26-22) vẫn áp
  dụng — trình bày, không có AC.
- **Trở lại S09 đang chạy, "Vị trí của tôi" không ghim (V26-23, 2026-11-02)** — thay V26-20 và V26-21: spec trở lại hành
  vi V26-19 đã xây dựng (S09 hai phân đoạn, nhân vật của mọi HV trong N quanh bục, danh sách 10 hạng đầu, không S21,
  không nhân vật nhỏ hay động tác). Thay đổi hành vi duy nhất so với code đang chạy: "Vị trí của tôi" không còn ghim ở
  đáy màn hình mà nằm trong luồng trang bên dưới danh sách (AC-7.2); cách tính, xếp hạng, dữ liệu gửi đến thiết bị HV
  (NFR-7), "Điểm của tôi", tab Xếp hạng của GV và dữ liệu cho 009, 011 không đổi. Sân khấu rộng rãi hơn (nhân vật không
  che nhau, thấy rõ trang phục) là trình bày, ràng buộc bởi AC-7.8 – AC-7.14, NFR-5, NFR-6, NFR-9. Kiểm thử: các ca kiểm
  thử và kịch bản đã lưu của 008 nói "dòng ghim" / "nút ghim" "Vị trí của tôi" (ví dụ TC-031 và phần mô tả S09 của
  `test-cases.md`) cần khẳng định dòng hiển thị một lần bên dưới danh sách và cuộn cùng trang (AC-7.2); ca kiểm thử viết
  cho V26-20 / V26-21 (nếu có) không còn áp dụng — `/module 008` cập nhật `test-cases.md`, QA (`/test-module 008`) cập
  nhật kịch bản. Khi prototype `specs/screen-flow-design.html` S09 lệch, spec này là chuẩn.
- **Bóng tên và điểm trên mỗi nhân vật (V26-24, 2026-11-02)** — chỉ ảnh hưởng sân khấu 3D của S09 và dữ liệu gửi đến thiết
  bị HV khi mở S09 (AC-7.12, AC-7.13, AC-7.22 – AC-7.27, AC-9.1, NFR-6, NFR-7, NFR-9); cách tính, xếp hạng, danh sách 10 hạng
  đầu, "Vị trí của tôi", "Điểm của tôi", tab Xếp hạng của GV và dữ liệu cho 009, 011 không đổi; 011 không cần sửa (011
  không nói gì về nhãn trên S09). Dòng giải thích đang hiển thị dưới danh sách trên S09 ("Tối đa 10 hạng đầu; chỉ tên và
  Điểm xếp hạng (0–100) của bạn cùng lớp") không có trong spec nhưng không còn mô tả đúng: khi sửa code phải nói rằng
  danh sách có tối đa 10 hạng đầu và sân khấu cho thấy tên và Điểm xếp hạng của mọi bạn trong lớp (câu chữ do
  `/module 008` chọn). Sân khấu, nhân vật và bóng vẫn bị trình đọc màn hình bỏ qua (`aria-hidden`), nên kế hoạch (plan)
  phải nêu cách QA đọc được nội dung từng bóng (họ tên, "(bạn)", điểm) và đo được chồng lấn 0 px của AC-7.26 ở 360 px
  với Lớp 100 HV. AC-7.26 ràng buộc bố cục: với Lớp đông trên màn hình hẹp, sân khấu có thể phải cao hơn (trang cuộn
  dọc, NFR-5 vẫn cấm cuộn ngang) — kế hoạch nêu cách đạt và NFR-9 vẫn áp dụng. Kiểm thử: các ca kiểm thử và kịch bản đã
  lưu của 008 khẳng định nhân vật quanh bục "không có nhãn" hay chỉ có nhãn "Bạn" (AC-7.12) cần khẳng định bóng tên và
  điểm, "(bạn)" trong bóng của chính HV và không còn nhãn "Bạn" riêng — `/module 008` cập nhật `test-cases.md`, QA
  (`/test-module 008`) cập nhật kịch bản. Khi prototype `specs/screen-flow-design.html` S09 lệch, spec này là chuẩn.
  (Phần "họ tên" trong bóng: thay bởi V26-26.)
- **Tên viết gọn trong bóng (V26-26, 2026-11-02)** — chỉ ảnh hưởng chữ trong các bóng trên sân khấu S09 và dữ liệu gửi đến
  thiết bị HV khi mở S09 (AC-7.12, AC-7.22, AC-7.23, AC-7.25, AC-7.28, AC-7.29, AC-9.1, NFR-7, NFR-9); cách tính, xếp hạng,
  nhãn của 3 dòng đầu, danh sách 10 hạng đầu, "Vị trí của tôi", "Điểm của tôi", tab Xếp hạng của GV và dữ liệu cho 009,
  011 không đổi; 011 không cần sửa (S10, S12 vẫn họ tên đầy đủ). Phụ thuộc 001: họ tên HV do GV nhập là đầu vào duy nhất
  của tên viết gọn. Code đang chạy (V26-24, commit 93379f8) ghi họ tên đầy đủ trong bóng và gửi họ tên đầy đủ của mọi HV
  trong N đến thiết bị — phải sửa để chỉ gửi tên viết gọn cho HV ngoài 10 hạng đầu (NFR-7); kế hoạch (plan) nêu nơi tạo
  tên viết gọn để quy tắc AC-7.28 được kiểm chứng với mọi ví dụ của AC-7.28 và §8. Kiểm thử: các ca kiểm thử và kịch bản
  đã lưu của 008 khẳng định họ tên đầy đủ trong bóng (AC-7.12, AC-7.22, AC-7.23, AC-7.25) cần khẳng định tên viết gọn
  (ví dụ "AnTT (bạn)") và thêm ca cho AC-7.28, AC-7.29 — `/module 008` cập nhật `test-cases.md`, QA (`/test-module 008`)
  cập nhật kịch bản. Khi prototype `specs/screen-flow-design.html` S09 lệch, spec này là chuẩn.
- **Màu da, Bộ trang phục và món Cao cấp (V26-29, 2026-11-02; theo V26-25 / V26-28 của 011 và 017)** — chỉ ảnh hưởng
  cách vẽ nhân vật trên sân khấu 3D của S09 (AC-7.8, §8). Phụ thuộc 011: danh mục nhân vật mới (6 màu da, nhóm "Bộ trang
  phục" có bảng 8 màu, 7 món Cao cấp — 011 §7, AC-16.20, AC-16.21, AC-19.2); 008 và 011 (cũng như 017 trên S22 – S24)
  phải vẽ cùng một nhân vật từ cùng một lựa chọn. Không phụ thuộc 017 về dữ liệu: S09 không đọc xu, giá, trang bị sở hữu
  hay lượt chơi (017 AC-13.2, 011 AC-18.5); trang bị chỉ thể hiện qua nhân vật đang mặc. Cách tính, xếp hạng, vị trí, bóng,
  danh sách, "Vị trí của tôi", "Điểm của tôi", tab Xếp hạng của GV, NFR-7 và NFR-9 không đổi (màu da và bộ trang phục là
  lựa chọn của nhân vật, nằm trong phần dữ liệu nhân vật NFR-7 đã cho phép và trong ngân sách ≤ 15 KB của NFR-9). Kế hoạch
  (plan) mở rộng cách QA đọc được lựa chọn của từng nhân vật (V26-19) cho màu da và bộ trang phục; các mô hình 3D phải có
  6 màu da, 2 bộ trang phục và các món mới. Kiểm thử: `/module 008` thêm ca cho AC-7.8 với màu da (gồm "Sáng" cho nhân vật
  cũ), một bộ trang phục và một món Cao cấp; QA (`/test-module 008`) cập nhật kịch bản. Khi prototype
  `specs/screen-flow-design.html` S09 lệch, spec này là chuẩn.

## 11. Open Questions

Không còn câu hỏi mở (2026-11-01). Q-1, Q-2 và Q-3 đã đóng — xem §12 (Session 2026-10-22 (điểm 30/70), Session
2026-10-19 và Session 2026-10-29). V26-8 không mở câu hỏi mới; các giả định của phiên đó ghi ở §12 Session
2026-11-01 (V26-8 Điểm của tôi hai cột). V26-10 không mở câu hỏi mới; xem §12 Session 2026-11-01 (V26-10 tóm tắt
không phép tính). V26-13 (hình nhân vật theo Giới tính) đã bị thay bởi V26-19 cùng ngày. V26-19 không mở câu hỏi mới;
các giả định (tập HV có nhân vật, vị trí quanh bục, không nhãn, dữ liệu gửi đi, thiết bị yếu, tab Xếp hạng của GV) ghi
ở §12 Session 2026-11-01 (V26-19 nhân vật chibi tùy chỉnh) để stakeholder sửa khi duyệt. V26-20 và V26-21 (2026-11-02)
đã bị thay bởi V26-23; các giả định của chúng giữ ở §12 làm lịch sử. V26-23 (2026-11-02) không mở câu hỏi mới; cách hiểu
"Giữ spec UI như hiện tại" (= hành vi V26-19 đang chạy) và vị trí của dòng "Vị trí của tôi" là giả định ghi ở §12 Session
2026-11-02 (V26-23 trở lại S09 đang chạy, "Vị trí của tôi" không ghim) để stakeholder sửa khi duyệt. V26-24 (2026-11-02)
không mở câu hỏi chặn; nội dung bóng do người dùng chọn, các giả định (điểm 0, không chạm được, rút gọn tên, không chồng
lấn) và một đánh đổi trợ năng không chặn (người dùng trình đọc màn hình không nghe được tên và điểm của HV ngoài 10 hạng
đầu) ghi ở §12 Session 2026-11-02 (V26-24 bóng tên và điểm trên mỗi nhân vật) để stakeholder xem khi duyệt. V26-26
(2026-11-02) không mở câu hỏi chặn; cách hiểu yêu cầu "Chỉ cần show tên và 2 chữ cái của họ" (chỉ áp cho bóng, quy tắc tên
viết gọn với họ tên bốn từ trở lên, chấp nhận tên viết gọn trùng, NFR-7 chặt hơn) là giả định ghi ở §12 Session
2026-11-02 (V26-26 tên viết gọn trong bóng) để stakeholder sửa khi duyệt. V26-29 (2026-11-02) không mở câu hỏi mới; quy
tắc đồ cầm tay mới trong tư thế hai tay và việc không có nhãn "Cao cấp" trên S09 là giả định ghi ở §12 Session 2026-11-02
(V26-29 màu da, Bộ trang phục, món Cao cấp).

## 12. Clarifications Log

### Session 2026-10-18

- Q: "Admin" xem "rank điểm của các học viên" là ai? → A: GV của workspace; GV chỉ thấy Lớp và HV của mình; GV khác nhận "Không tìm thấy lớp." (source: stakeholder — D1)
- [thay thế 2026-10-19] Q: Giáo trình gồm những phần nào? → A: 3 phần cố định Bài học / Bài tập / Bài thi; chỉ Bài tập và Bài thi tạo Điểm xếp hạng (source: stakeholder — D2)
- [thay thế 2026-10-19] Q: Câu Viết/Nói chấm thế nào? → A: GV chấm tay; trong lúc Chờ chấm, toàn bộ Bài nộp chưa được tính điểm (source: stakeholder — D3)
- Q: Họ tên HV trên Bảng xếp hạng lấy từ đâu? → A: Họ tên GV đã nhập khi tạo tài khoản HV (source: stakeholder — D4)
- [thay thế 2026-10-20] Q: Một Lớp dùng mấy Giáo trình? → A: Đúng một; danh sách Bài tập/Bài thi tính điểm lấy từ Giáo trình đó (source: assumption — A2, owner 003)
- Q: HV có thể thuộc nhiều Lớp? → A: Có, trong cùng workspace; Điểm xếp hạng tính riêng từng Lớp và S09 có bộ chọn lớp (source: assumption — A3, owner 001/003)
- Q: Thiết bị? → A: S09 thiết kế mobile-first 360–430 px; T04 cho desktop ≥ 1280 px, dùng được ≥ 1024 px (source: assumption — A4)
- Q: Ngôn ngữ hiển thị? → A: Giao diện tiếng Việt; tên bài có thể chứa chữ Hán và pinyin, phải hiển thị đúng (source: assumption — A5)
- Q: Có thông báo khi đổi hạng? → A: Không; chỉ hiển thị trong ứng dụng (source: assumption — A6)
- Q: Múi giờ? → A: Mọi thời điểm hiển thị theo giờ Việt Nam UTC+7 (source: assumption — A7)
- [thay thế 2026-10-19] Q: Nội dung đã có bài nộp có bị xóa được không? → A: Không, chỉ ẩn; 008 xử lý trường hợp ẩn ở AC-4.1 (đánh số v1; nay là REQ-4) (source: assumption — A8, owner 002)
- Q: Trước ngày bắt đầu lớp thì sao? → A: HV không mở được nội dung nên chưa có điểm; S09 hiển thị thông báo lớp sắp bắt đầu (source: assumption — A9, owner 003)
- [thay thế 2026-10-19] Q: Lượt làm nào được tính? → A: Bài tập làm lại không giới hạn, tính lượt cao nhất; Bài thi giới hạn lượt, lượt chính thức do 006 quy định (source: assumption — A10, owner 005/006)
- Q: Điểm xếp hạng tính theo phạm vi nào? → A: Theo từng Lớp; công thức do 008 sở hữu (source: assumption — A11)
- Q: Bài học/Flashcard có cộng điểm không? → A: Không (0 điểm); xếp hạng phản ánh kết quả làm bài, còn mức độ học bài thể hiện ở Tiến độ (009) (source: assumption — bám sát câu "làm bài tập sẽ có thống kê tracking điểm để leo rank")
- [thay thế 2026-10-20] Q: Quy đổi điểm từng bài thế nào? → A: Chuẩn hóa về 0–100 theo tỷ lệ điểm đạt/điểm tối đa rồi nhân hệ số, làm tròn một lần cho mỗi mục (0,5 làm tròn lên) (source: assumption — mỗi bài có trọng số như nhau dù số câu khác nhau; tổng luôn khớp chi tiết)
- Q: Đồng điểm hiển thị thế nào? → A: Cùng hạng, hạng kế tiếp nhảy số (1, 2, 2, 4); thứ tự trong nhóm đồng hạng: đạt tổng điểm sớm hơn, rồi tên, họ tên, email (source: assumption — công bằng, dễ giải thích, vẫn thưởng người đạt trước)
- Q: HV 0 điểm có hạng không? → A: Không; hiển thị "—", xếp cuối và không xuất hiện trong 10 hạng đầu của HV (source: assumption — tránh "hạng 1" khi cả lớp 0 điểm, bảo vệ HV chưa làm bài)
- [thay thế 2026-10-20 v4] Q: HV thấy bao nhiêu bạn cùng lớp? → A: 10 hạng đầu + vị trí của mình (source: assumption — đủ động lực cạnh tranh, không công khai nhóm điểm thấp)
- [thay thế 2026-10-22 v11] Q: Có bảng xếp hạng tuần, chỉ báo tăng/giảm hạng, xuất Excel không? → A: Không trong MVP; chỉ xếp hạng tích lũy theo lớp, có "7 ngày qua" trong lịch sử của HV (source: assumption — đơn giản theo Hiến chương IV; có thể bổ sung sau)
- [thay thế 2026-10-19] Q: Lớp đã kết thúc thì bảng xếp hạng đóng băng? → A: Gắn nhãn "Xếp hạng cuối cùng" nhưng vẫn cập nhật khi GV chấm xong/chấm lại bài nộp trước khi lớp kết thúc (source: assumption — không HV nào bị thiệt vì GV chấm muộn)
- Q: Tài khoản HV bị khóa có rời bảng xếp hạng? → A: Không, khóa có thể tạm thời; tài khoản bị xóa thì rời mọi bảng xếp hạng (source: assumption — giữ ổn định thứ hạng)
- Q: S09 có tự cập nhật trực tiếp? → A: Không; tải mới khi mở, đổi lớp hoặc bấm "Làm mới", luôn hiển thị "Cập nhật lúc …" (source: assumption — A6, đơn giản)

### Session 2026-10-19

Áp dụng brief v2 (câu trả lời của stakeholder ngày 2026-10-19). Khi khác với phiên 2026-10-18, phiên này thay thế. REQ/AC đã được đánh số lại (chưa có artifact hạ nguồn). Số REQ/AC trong các mục dưới đây là số của bản v2; bản v3 (Session 2026-10-20) đánh số lại.

- [thay thế 2026-10-20] Q: Điểm xếp hạng lấy từ đâu trong cấu trúc mới Giáo trình → Bài → 3 section? → A: Từ các bộ bài tập trong section Bài tập của mỗi Bài (mỗi bộ tính lượt cao nhất) và Bài thi của mỗi Bài; công thức tỷ lệ × 100 × hệ số giữ nguyên (source: stakeholder — D2 v2, X1: "về điểm để leo rank sẽ lấy lần cao nhất")
- [thay thế 2026-10-20] Q: Còn chấm tay / trạng thái "Chờ chấm" không? → A: Không trong MVP; mọi câu hỏi chấm tự động nên điểm được tính ngay khi nộp, trừ Bài thi chờ công bố kết quả theo 006; mọi điều kiện kích hoạt gắn với chấm tay (007) bị bỏ, chuyển sang "Hoãn" (source: stakeholder — D3 v2, X1; 007 hoãn)
- [thay thế 2026-10-22] Q: GV ẩn một section trong lớp thì điểm HV đã đạt từ section đó ra sao? → A: Giữ nguyên; Q-3 của phiên 2026-10-18 (phần ẩn) đã đóng (source: stakeholder — X2, D5)
- Q: HV có còn thấy section bị ẩn và kết quả cũ trong đó không? → A: Không, kể cả kết quả cũ; ẩn chỉ áp dụng cho lớp đó; hiện lại thì khôi phục mọi thứ (source: stakeholder — D5, X2)
- [thay thế 2026-10-22] Q: Điểm của nội dung bị ẩn hiển thị cho HV thế nào? → A: Gộp thành đúng một dòng "Nội dung đã ẩn: +N điểm" ở cuối "Điểm của tôi", không tên Bài, tên mục, số mục hay điểm từng mục; tóm tắt tách riêng "Nội dung đã ẩn"; số đếm "x/y" chỉ tính mục đang hiển thị (source: assumption — X2 cấm lộ kết quả của section ẩn, nhưng tổng vẫn phải khớp chi tiết để HV không thấy điểm "từ đâu ra")
- [thay thế 2026-10-22 v11] Q: Mục lịch sử của nội dung bị ẩn hiển thị thế nào? → A: Giữ thời điểm, mức thay đổi, tổng mới và lý do nhưng thay tên bằng "Nội dung đã ẩn"; hiện lại section thì tên trở lại (source: assumption — X2; lịch sử vẫn giải thích được mọi thay đổi tổng)
- [thay thế 2026-10-22] Q: Ẩn/hiện section có tạo mục lịch sử hay đổi thứ tự trong nhóm đồng hạng không? → A: Không; điểm không đổi nên lịch sử, hạng và thời điểm đạt tổng điểm không đổi (source: assumption — tránh "nhảy hạng" khó hiểu)
- [thay thế 2026-10-20] Q: Mục thuộc section bị ẩn có còn được cập nhật khi chấm lại hoặc công bố kết quả Bài thi không? → A: Có; thay đổi hiện trong dòng "Nội dung đã ẩn" (source: assumption — "giữ điểm" (X2) nghĩa là điểm vẫn đúng theo điểm hiện hành, không phải đóng băng)
- [thay thế 2026-10-20] Q: GV thấy gì với mục bị ẩn trên tab Xếp hạng? → A: Thấy đầy đủ, nhãn "Đã ẩn trong lớp"; cột Điểm bài tập/Điểm bài thi gồm cả mục bị ẩn (source: assumption — D1 GV là chủ dữ liệu; X2 chỉ giới hạn HV)
- [thay thế 2026-10-22 v11] Q: Sửa đáp án bộ bài tập sau khi đã có bài nộp thì sao? → A: Hệ thống chấm lại bài nộp cũ sau khi GV xác nhận; 008 tính lại lượt cao nhất, điểm có thể tăng hoặc giảm, ghi lịch sử "Điều chỉnh điểm"; mỗi Lớp tính riêng (source: stakeholder — X5)
- [thay thế 2026-10-20] Q: Bài thi có chấm lại không? → A: Không trong MVP; nội dung Bài thi khóa từ lượt làm đầu tiên, GV tạo phiên bản mới để sửa; điểm của phiên bản cũ theo 006 Q-4 (source: stakeholder — X5)
- [thay thế 2026-10-20] Q: Lịch mở/đóng Bài thi ảnh hưởng điểm thế nào? → A: Lịch đặt theo từng lớp (006/T04) chỉ quyết định Bài thi có hiển thị với HV; 008 tính điểm theo lượt chính thức khi kết quả được công bố (source: stakeholder — X4)
- Q: Đổi giáo trình của lớp có làm mất điểm đã đạt không? → A: Không xảy ra trong đề xuất hiện hành: 003 chỉ cho đổi giáo trình khi lớp chưa có bài nộp nào nên chưa có điểm nào bị ảnh hưởng; nhãn "Giáo trình cũ" bị bỏ và phần còn lại của Q-3 đóng. Nếu 003 chọn cho đổi khi đã có bài nộp, 008 phải mở lại câu hỏi này (source: assumption — dựa trên quy tắc hiện hành của 003)
- [thay thế 2026-10-20] Q: Một mục có điểm biến khỏi tầm nhìn của HV vì lý do khác ngoài ẩn section và lưu trữ (nếu 002/003/006 có) thì sao? → A: Xử lý như ẩn section: giữ điểm, gộp vào "Nội dung đã ẩn"; riêng Bài thi được thay thế theo quy định của 006 (source: assumption — điểm đã đạt không bao giờ mất âm thầm; nhất quán với X2)
- [thay thế 2026-10-20] Q: Lớp đã kết thúc có còn đổi điểm không khi không còn chấm tay? → A: Có, khi chấm lại do sửa đáp án hoặc khi kết quả Bài thi được công bố cho bài nộp trước khi lớp kết thúc; nhãn "Xếp hạng cuối cùng" giữ nguyên (source: assumption — tính đúng quan trọng hơn đóng băng)
- [thay thế 2026-10-20] Q: Tab Xếp hạng của GV thay cột "Số bài chờ chấm" và liên kết T13 bằng gì? → A: Bỏ cột và liên kết; thêm thông báo số Bài thi chưa công bố kết quả kèm liên kết "Xem kết quả thi" đến T16 (source: assumption — 007 hoãn; GV vẫn cần biết vì sao xếp hạng chưa gồm điểm thi)
- [thay thế 2026-10-20] Q: Chi tiết điểm sắp xếp thế nào? → A: Nhóm theo Bài theo thứ tự Bài trong Giáo trình, mỗi nhóm có tổng điểm của Bài; trong nhóm, bộ bài tập theo thứ tự của section Bài tập rồi đến Bài thi (source: assumption — khớp cấu trúc Bài mà HV thấy ở S02/S11)
- [thay thế 2026-10-20] Q: Bước học, lộ trình học, nội dung AI tạo có cộng điểm không? → A: Không cho bước học/lộ trình; bộ bài tập do AI tạo (010) chỉ tính sau khi GV xuất bản, như mọi bộ khác (source: assumption — D6: nháp không đến được HV; giữ nguyên quyết định Bài học 0 điểm)
- [thay thế 2026-10-20] Q: Hệ số ×1 / ×2 còn phù hợp với cấu trúc mới không? → A: Vẫn đề xuất ×1 / ×2 nhưng tỷ trọng Bài thi tăng lên ≈ 44% (giáo trình HSK1 15 Bài); Q-1 giữ mở, bổ sung phương án quy section Bài tập của mỗi Bài về 100 điểm (source: assumption — cần stakeholder xác nhận)
- [thay thế 2026-10-20] Q: Sĩ số dùng cho mục tiêu hiệu năng? → A: 100 HV mỗi Lớp theo giới hạn của 003 (thay cho 200 ở phiên trước); giáo trình lớn nhất 60 Bài × (5 bộ bài tập + 1 Bài thi) (source: assumption — nhất quán với giới hạn sĩ số của 003; dư cho HSK1–HSK9)
- [thay thế 2026-10-20] Q: (R1) Lượt Bài thi đang làm khi lớp kết thúc hoặc khi section Bài thi bị ẩn có được tính điểm không? → A: Có; lượt không bị cắt ngang, được nộp khi HV nộp hoặc hết giờ, và điểm được cộng khi kết quả được công bố; nếu section còn ẩn, điểm gộp vào "Nội dung đã ẩn" (source: assumption — cross-module alignment (orchestrator))
- [thay thế 2026-10-22] Q: (R4) Bộ bài tập bị lưu trữ thì điểm đã đạt ra sao? → A: Lưu trữ (002: Nháp → Đã xuất bản ⇄ Lưu trữ, áp dụng cho mọi lớp) được xử lý như nội dung đã ẩn: giữ điểm, HV chỉ thấy dòng "Nội dung đã ẩn", GV thấy nhãn "Đã lưu trữ"; khôi phục thì trở lại như cũ (source: assumption — cross-module alignment (orchestrator))
- [thay thế 2026-10-20] Q: (R7) Điểm của phiên bản Bài thi cũ khi được thay thế? → A: Phụ thuộc 006 Q-4; spec theo phương án đề xuất (a): khi phiên bản mới được xuất bản, điểm của phiên bản cũ bị trừ, lịch sử "Điều chỉnh điểm" kèm ghi chú "Bài thi được thay thế"; nếu 006 chọn (b) hoặc (c), phải sửa theo (source: assumption — cross-module alignment (orchestrator))
- [thay thế 2026-10-20] Q: (R7) Rủi ro của hệ số Q-1? → A: Bổ sung rủi ro 005 nêu (điểm bộ bài tập đo sự kiên trì vì làm lại không giới hạn và có phản hồi Đúng/Sai) vào phân tích Q-1; Q-1 vẫn mở (source: assumption — cross-module alignment (orchestrator))
- Q: (R7) Mục nào của phiên 2026-10-18 đã bị thay thế? → A: Gắn nhãn "[thay thế 2026-10-19]" cho các mục D2, D3 (chấm tay / Chờ chấm), A8 (chỉ ẩn), A10 (nay là X1) và lớp đã kết thúc (chấm muộn); giữ nguyên nội dung làm lịch sử (source: assumption — cross-module alignment (orchestrator))

### Session 2026-10-20

Áp dụng brief v3 (đơn giản hóa). Khi khác với các phiên trước, phiên này thay thế. REQ-3 cũ (Bài thi) bị bỏ; REQ-4…REQ-14 cũ thành REQ-3…REQ-13; AC-1.3 cũ (điểm Bài thi) và AC-11.5 cũ (thông báo bài thi chưa công bố) bị bỏ; các AC còn lại giữ thứ tự trong REQ (AC-1.4…1.6 cũ thành AC-1.3…1.5, AC-11.6 cũ thành AC-10.5). Chưa có artifact hạ nguồn và không module nào dẫn chiếu số AC của 008.

- [thay thế 2026-10-22 v11] Q: Ý kiến stakeholder ngày 2026-10-20? → A: Nguyên văn: "điều chỉnh lại spec — chỉ tracking học viên làm bài tập của buổi học chứ không tracking thời lượng và nội dung học" và "phần giáo trình tinh gọn lại sẽ chỉ có section bài học và bài tập, bỏ lộ trình và bài thi". Với 008: Điểm xếp hạng chỉ đến từ các bộ bài tập (lượt cao nhất của mỗi bộ, quy về 0–100); mọi quy tắc về Bài thi bị bỏ (source: stakeholder — V3-1, V3-2)
- [thay thế 2026-10-22] Q: Còn Bài thi, hệ số ×1 / ×2, chờ công bố kết quả, lượt chính thức, phiên bản Bài thi không? → A: Không; tất cả chuyển sang §9 "Hoãn (v3)" cùng 006; Q-1 đóng vì không còn gì để cân trọng số (source: stakeholder — V3-2; brief v3 §2)
- [thay thế 2026-10-22 v11] Q: Có giữ "hệ số bộ bài tập 1" không? → A: Bỏ khái niệm hệ số; điểm đóng góp = làm tròn(tỷ lệ lượt cao nhất × 100), 0–100 mỗi bộ bài tập (source: assumption — hệ số 1 không mang thông tin; Hiến chương IV)
- [thay thế 2026-10-22 v11] Q: Bài có 3 bộ bài tập nặng hơn Bài có 2 bộ, và làm lại không giới hạn khiến nhiều HV đạt tối đa — có cần cân lại hay mở câu hỏi mới? → A: Không; chấp nhận như hệ quả của quyết định tính theo từng bộ bài tập; đồng điểm được phá hòa theo thời điểm đạt tổng điểm (AC-6.2) (source: assumption — brief v3: bớt phạm vi, không thêm phạm vi mới)
- [thay thế 2026-10-22] Q: Tab Xếp hạng của GV còn những cột nào? → A: Hạng, Họ tên (+ "Đã khóa"), Email, Điểm xếp hạng, Cập nhật lần cuối; bỏ Điểm bài tập/Điểm bài thi (trùng Điểm xếp hạng khi chỉ còn bộ bài tập) và thông báo bài thi chưa công bố kèm liên kết kết quả thi (source: assumption — v3 bỏ Bài thi)
- [thay thế 2026-10-22] Q: Tóm tắt "Điểm của tôi" gồm gì? → A: Điểm xếp hạng, hạng, "Nội dung đã ẩn" (khi > 0) và "Bộ bài tập đã có điểm x/y"; trạng thái mỗi bộ chỉ còn Chưa làm / Đã có điểm (source: assumption — v3 bỏ Bài thi)
- [thay thế 2026-10-22 v11] Q: Lý do trong lịch sử điểm còn những gì? → A: "Điểm mới", "Cải thiện điểm", "Điều chỉnh điểm"; bỏ "Công bố kết quả bài thi" và "Đổi lượt được tính" (source: assumption — v3 bỏ Bài thi)
- Q: Việc xem bài học, thời lượng học có ảnh hưởng điểm không? → A: Không; không được theo dõi và không tạo điểm (AC-1.3) (source: stakeholder — V3-1)
- [thay thế 2026-10-22] Q: Ẩn section nào ảnh hưởng điểm? → A: Chỉ section Bài tập (giữ điểm, REQ-4); ẩn section Bài học không ảnh hưởng điểm và không ghi lịch sử (source: stakeholder — V3-2, D5, X2)
- [thay thế 2026-10-22] Q: Nội dung tạo bằng AI (010) được tính điểm khi nào? → A: Kết quả AI chưa được GV "Duyệt" không thuộc Bài, không đến HV và không tính; sau khi duyệt, bộ bài tập là nội dung thường và được tính khi HV thấy được theo quy tắc xuất bản của 002 (source: stakeholder — V3-4)
- [thay thế 2026-10-22] Q: Lớp đã kết thúc còn đổi điểm khi nào? → A: Khi lượt bắt đầu trước lúc kết thúc có điểm hoặc khi chấm lại do sửa đáp án; phạm vi chấm lại cho lớp đã kết thúc do 005 Q-2 quyết định (source: assumption — tính đúng quan trọng hơn đóng băng)
- [thay thế 2026-10-22] Q: Quy mô dùng cho mục tiêu hiệu năng? → A: 100 HV mỗi Lớp; giáo trình lớn nhất 60 Bài × 5 bộ bài tập = 300 bộ bài tập (source: assumption — bỏ Bài thi khỏi quy mô v2)
- [thay thế 2026-10-22] Q: Ví dụ tính dùng cấu trúc nào? → A: Giáo trình HSK1 gồm 15 Bài, mỗi Bài 2 section; section Bài tập có 2–3 bộ bài tập (8 Bài × 3 bộ + 7 Bài × 2 bộ = 38 bộ, tối đa 3.800 điểm) (source: assumption — brief v3)
- Q: Rà lại câu hỏi mở? → A: Q-1 đóng (moot); Q-2 (họ tên đầy đủ hay rút gọn trên S09) vẫn mở; Q-3 đã đóng từ v2 (source: assumption — brief v3 §4)

### Session 2026-10-20 (v4)

Áp dụng brief v4 (vòng hai, 2026-10-20). Khi khác với các phiên trước, phiên này thay thế. Thêm AC-7.6 vào cuối REQ-7 và AC-9.6 vào cuối REQ-9; cập nhật AC-7.1, AC-7.2, AC-9.1, AC-10.1 và NFR-7; không đánh số lại AC hiện có.

- [thay thế 2026-10-22] Q: Stakeholder bổ sung gì liên quan bảng xếp hạng? → A: Nguyên văn: "về phần setting profile học viên có thể change password, upload avt…, upload ảnh bìa, và show thông tin cá nhân như đang học lớp nào, tiến độ làm bài tập, và rank điểm đã làm bài thi trong lớp học đó, và các học viên có thể xem profile qua lại của nhau"; follow-up: xem hồ sơ = bạn cùng lớp, hồ sơ người khác chỉ hiện các lớp chung (không email/SĐT). V4-7: hồ sơ S10, S12 thuộc 011; S12 mở từ S09; vì Bài thi hoãn, "rank điểm đã làm bài thi" là hạng theo Điểm xếp hạng từ bộ bài tập của 008 (AC-7.6, AC-9.6) (source: stakeholder)
- Q: Chạm vào dòng nào trên S09 mở S12? → A: Dòng của bạn cùng lớp trong danh sách 10 hạng đầu mở S12 của bạn đó (AC-7.6) (source: stakeholder — V4-7 "Opened from the S09 leaderboard")
- Q: Dòng của chính HV và dòng "Vị trí của tôi" có mở gì không? → A: Mở S10 "Hồ sơ của tôi" thay cho S12 (AC-7.6) (source: assumption — theo quyết định của 011 (REQ-9 của 011) để mọi lối vào hồ sơ hành xử như nhau)
- Q: S09 hiển thị ảnh đại diện thế nào? → A: Mỗi dòng của 10 hạng đầu có ảnh đại diện cạnh tên, ảnh mặc định của 011 khi HV chưa có ảnh hoặc ảnh bị GV gỡ; ảnh đại diện là trường được phép gửi tới thiết bị HV (AC-7.1, AC-9.1, NFR-7) (source: stakeholder — V4-7 "upload avt"; vị trí và ảnh mặc định: assumption — đồng bộ với danh sách Thành viên của 003)
- Q: Bạn cùng lớp ngoài 10 hạng đầu có bị lộ hạng qua S12 không? → A: Có, và đó là ý của stakeholder ("rank điểm ... trong lớp học đó", "xem profile qua lại của nhau"), nhưng chỉ với bạn cùng lớp và chỉ các lớp chung (011); S09 vẫn chỉ hiển thị 10 hạng đầu; chi tiết điểm và lịch sử điểm vẫn riêng tư; hạng và điểm trên S10, S12 phải trùng với giá trị của 008 (AC-9.1, AC-9.3, AC-9.6). Thay mục "HV thấy bao nhiêu bạn cùng lớp?" của phiên 2026-10-18 (source: stakeholder — V4-7)
- Q: HV chưa được kích hoạt ("Chưa kích hoạt" hoặc "Gửi email thất bại") trong lớp ảnh hưởng S09 và tab Xếp hạng thế nào? → A: 0 điểm nên chưa có hạng và không hiện với HV khác; không tính vào N của "Hạng r/N"; GV thấy dòng của HV với nhãn trạng thái tương ứng (AC-7.2, AC-10.1) (source: assumption — 003 và 011 ẩn HV chưa được kích hoạt khỏi danh sách Thành viên nên N phải khớp số bạn cùng lớp HV có thể thấy)
- Q: Tab Xếp hạng của GV có ảnh đại diện và lối vào S12 không? → A: Có ảnh đại diện cạnh Họ tên (AC-10.1, theo REQ-12 của 011); không có lối vào S12 vì 011 không cho GV mở S10, S12 (REQ-10 của 011) — GV xem HV ở T15 qua "Xem hồ sơ học tập" (AC-10.2) (source: assumption — yêu cầu của orchestrator ngày 2026-10-20 về ảnh đại diện trên tab Xếp hạng; phần chạm mở S12 trên tab của GV được thay bằng T15 để không mâu thuẫn với 011)
- Q: AC-9.1 và NFR-7 ("chỉ 10 hạng đầu") có mâu thuẫn với S12 không? → A: Có nếu giữ nguyên, nên được sửa: S09 vẫn chỉ liệt kê 10 hạng đầu + dòng của mình; hạng và Điểm xếp hạng của mọi bạn có lớp học chung xem được trên S12; NFR-7 tách phạm vi S09 và S12 (AC-9.1, AC-9.6, NFR-7) (source: stakeholder — V4-7 "rank điểm ... trong lớp học đó", "xem profile qua lại của nhau")
- Q: A04 (đổi mật khẩu lần đầu) còn là điều kiện trước của S09 không? → A: Không; A04 bị bỏ, điều kiện trước chỉ còn "HV đã đăng nhập" (source: stakeholder — V4-6 "không bắt buộc đổi mật khẩu lần đầu")
- Q: Q-2 (họ tên đầy đủ hay rút gọn trên S09) đã đóng chưa? → A: Chưa; giữ mở. Hồ sơ S10, S12 của 011 cũng hiển thị họ tên đầy đủ nên đề xuất "họ tên đầy đủ" được củng cố (xem §11) (source: stakeholder — brief v4 §2 "008 Q-2 still open; profiles show the full name too")

### Session 2026-10-22 (v11)

Áp dụng brief v11 (một lần nộp cho mỗi bộ bài tập, xem lại bài làm kèm đáp án). Khi khác với các phiên trước, phiên này thay thế; X1 ("làm lại không giới hạn, tính lần cao nhất") bị thay thế. Không đánh số lại: REQ-12 (AC-12.1 … AC-12.6) bị bỏ và số không dùng lại; AC-2.2, AC-2.3, AC-3.3 viết lại nghĩa; thêm AC-7.7 và AC-11.7; sửa AC-1.2, AC-2.1, AC-2.4, AC-3.1, AC-4.2, AC-4.3, AC-4.6, AC-5.5, AC-9.1, AC-9.3, AC-9.6, AC-11.1, AC-11.4, AC-13.1, NFR-1, NFR-4, NFR-6, NFR-8; US-1, US-4, US-7 viết lại. Chưa có artifact hạ nguồn.

- Q: Ý kiến stakeholder ngày 2026-10-22? → A: Nguyên văn: "chỉ được làm bài tập 1 lần và tính điểm 1 lần, xong rồi sẽ được xem lại bài tập gồm đáp án và giải thích" và "view học viên bỏ phần lịch sử điểm, và phần điểm của tôi thì sẽ không có phần làm lại vì bài tập chỉ được làm 1 lần, và làm xong thì xem lại được phần kết quả làm + đáp án và giải thích". V11-1 (005) thay X1; V11-2 áp dụng cho 008 (source: stakeholder)
- Q: Điểm đóng góp của một bộ bài tập lấy từ đâu? → A: Từ Bài nộp duy nhất của HV cho bộ bài tập đó trong Lớp: làm tròn(điểm đạt ÷ điểm tối đa × 100), tính một lần khi nộp và chỉ đổi khi chấm lại; bỏ "lượt cao nhất", "lượt được tính", "lượt tốt hơn" (AC-1.2, AC-2.2) (source: stakeholder — V11-1, V11-2)
- Q: S09 còn phân đoạn "Lịch sử điểm" không? → A: Không; bỏ cả phân đoạn cùng "7 ngày qua", "Xem thêm", "Chưa có thay đổi điểm nào." và tên thay thế "Nội dung đã ẩn" trong lịch sử; REQ-12 bị bỏ; S09 chỉ còn "Xếp hạng" và "Điểm của tôi" (AC-7.7) (source: stakeholder — V11-2)
- Q: "Điểm của tôi" có làm lại hay gợi ý cải thiện điểm không? → A: Không có nút, liên kết hay gợi ý nào; chạm một bộ bài tập Đã có điểm mở S06 "Xem lại bài làm" (005) của Bài nộp duy nhất (AC-11.4, AC-11.7) (source: stakeholder — V11-2)
- [thay thế 2026-10-22] Q: Lý do "Cải thiện điểm" còn không? → A: Bỏ; mỗi thay đổi Điểm xếp hạng chỉ còn lý do "Điểm mới" hoặc "Điều chỉnh điểm", ghi trong nhật ký vận hành (NFR-8) (source: stakeholder — V11-2)
- Q: Phía GV giữ thông tin "Điều chỉnh điểm" nào? → A: Không thêm danh sách lịch sử hay nhãn mới cho GV. Chấm lại vẫn đổi điểm (REQ-3); GV thấy ghi chú chấm lại trên T14 (005 AC-19.5) và cột "Cập nhật lần cuối" đổi sang thời điểm chấm lại hoàn tất khi Điểm xếp hạng đổi (AC-3.3); mọi điều chỉnh có trong nhật ký "Điều chỉnh điểm" (NFR-8). HV thấy ghi chú chấm lại trên S06 (005) (source: assumption — brief V11-2 để 008 quyết định; chọn phương án ít phạm vi nhất (Hiến chương IV) vì 005 đã giải thích từng Bài nộp bị chấm lại trên S06/T14)
- Q: Nếu hệ thống nhận Bài nộp thứ hai cho cùng bộ bài tập (ví dụ bấm "Nộp" hai lần khi mạng chậm)? → A: Chỉ Bài nộp đã có được tính; không đổi Điểm xếp hạng, hạng hay thời điểm đạt tổng điểm (AC-2.3) (source: assumption — phòng thủ; 005 bảo đảm một lần nộp, 008 không cộng trùng)
- Q: Phá hòa, top 10, riêng tư, nội dung đã ẩn, quy tắc S12 có đổi không? → A: Không đổi; thứ tự đồng hạng vẫn theo "thời điểm đạt tổng điểm sớm hơn" (AC-6.2) (source: stakeholder — V11-2 "Tie-break"; orchestrator "Keep")
- Q: Bài nộp muộn được tính thế nào? → A: Đầy đủ như Bài nộp đúng hạn, theo 005 AC-23.2 (source: assumption — 008 không đổi theo quy tắc hạn nộp v8 của 005)
- Q: Mục tiêu "Khuyến khích làm lại" (≥ 30% HV có "Cải thiện điểm") và US-4 (lịch sử điểm) thay bằng gì? → A: Mục tiêu "Khuyến khích hoàn thành bộ bài tập" (tỷ lệ "x/y" trung bình ≥ 60% sau 4 tuần); US-4 thành "mở lại bài làm đã nộp từ Điểm của tôi" (P2) (source: assumption — làm lại không còn tồn tại; giữ số US để không đổi dẫn chiếu)
- [thay thế 2026-10-22] Q: Ví dụ tính đổi thế nào? → A: Mỗi bộ bài tập có đúng một Bài nộp; số liệu Ví dụ 1 giữ nguyên (An 498 điểm); F-3 dùng Bài nộp duy nhất của An 17/20 → 16/20 (85 → 80) và của Bình 15/20 → 16/20 (75 → 80) (source: assumption — giữ số liệu để các luồng vẫn khớp nhau)

### Session 2026-10-22 (đồng bộ prototype)

- Q: Tab Xếp hạng của GV có liệt kê HV chưa được kích hoạt không? → A: Không — như prototype, chỉ HV đã kích hoạt (kể cả "Đã khóa"); GV xem HV "Chưa kích hoạt" / "Gửi email thất bại" ở tab Học viên (003 AC-8.7, AC-8.9) — AC-10.1, §8. (source: stakeholder "cứ sửa spec theo prototype")

### Session 2026-10-22 (điểm 30/70)

Áp dụng quyết định của stakeholder ngày 2026-10-22 về công thức Điểm xếp hạng. Khi khác với các phiên trước, phiên này thay thế; mô hình "tổng điểm các bộ bài tập" bị bỏ. Không đánh số lại và không bỏ mã AC nào. Thêm AC-1.6 … AC-1.11, AC-2.5 … AC-2.9, AC-4.7 … AC-4.9, AC-5.6, AC-6.6, AC-11.8 … AC-11.10, AC-13.5 (20 AC mới); viết lại AC-1.1, AC-1.2, AC-1.3, AC-1.4, AC-1.5, AC-2.1, AC-2.2, AC-2.3, AC-2.4, AC-3.1, AC-3.2, AC-3.3, AC-4.1, AC-4.2, AC-4.3, AC-4.5, AC-4.6, AC-5.2, AC-5.5, AC-6.1, AC-6.2, AC-6.3, AC-6.4, AC-7.1, AC-9.1, AC-10.1, AC-10.2, AC-11.1, AC-11.2, AC-11.3, AC-11.5, AC-11.6, AC-11.7, AC-13.1; viết lại NFR-1, NFR-2, NFR-3, NFR-4, NFR-7, NFR-8; viết lại §1, §2, §3, US-1, US-3, US-5 … US-8, thêm US-9; §7–§10 viết lại. Chưa có artifact hạ nguồn.

- Q: Quy tắc tính Điểm xếp hạng mới? → A: Nguyên văn: "quy tắc tính điểm xếp hạng: điểm làm những bài tập trên lớp cộng lại chia trung bình chiếm 30%, điểm của những bài thi cộng lại chia trung bình chiếm 70%, tổng 2 điểm này lại ra final xếp hạng." → Điểm xếp hạng = 30% × TB bài tập + 70% × TB bài thi, thang 0–100 (AC-1.1, AC-1.6, AC-1.7) (source: stakeholder)
- Q: Bộ bài tập nào được làm và được tính? → A: Nguyên văn: "bài tập thì vẫn hiện full nhưng sẽ chỉ enable bài tập nào GV đã set deadline trước đó thì mới có thể làm được và tính điểm" → chỉ bộ bài tập có Hạn nộp trong lớp làm được (003/005) và được tính; bộ không có Hạn nộp không có trong "Điểm của tôi" (AC-1.8, AC-1.11) (source: stakeholder)
- Q: Trung bình gồm những mục nào? → A: Một bộ bài tập / bài thi được tính cho HV khi HV đã nộp (điểm của bài nộp), hoặc khi Hạn nộp / giờ đóng đã qua mà HV chưa nộp (= 0); chưa có mục nào được tính thì TB đó bằng 0; nhờ vậy mọi HV trong lớp có cùng mẫu số (AC-1.6 … AC-1.9, AC-2.5, AC-2.8) (source: stakeholder)
- Q: Bài thi trong công thức là gì? → A: Bài thi của module 006 (được đưa trở lại, độc lập với Bài): giao cho lớp, lịch = giờ mở + thời lượng + giờ đóng, một lượt làm, có điểm ngay sau khi nộp; 008 quy điểm về 0–100 như bộ bài tập (AC-1.2, AC-1.9, AC-2.7) (source: stakeholder — brief của orchestrator 2026-10-22)
- Q: Nộp muộn bộ bài tập tính thế nào trong mô hình mới? → A: Như trước, tính đầy đủ; nếu bộ đã bị tính 0 vì Quá hạn, điểm Bài nộp thay cho 0 và mục có nhãn "Nộp muộn" (AC-2.6, AC-11.1) (source: stakeholder — V8-1, brief 2026-10-22 "late submissions count fully")
- Q: Độ chính xác hiển thị và cách làm tròn? → A: Điểm mỗi bộ bài tập / bài thi vẫn là số nguyên 0–100 (0,5 làm tròn lên); TB bài tập và TB bài thi làm tròn một chữ số thập phân (0,05 làm tròn lên); Điểm xếp hạng tính từ hai TB đã làm tròn rồi làm tròn một chữ số thập phân; hiển thị dấu phẩy thập phân ("75,9"); xếp hạng và so bằng điểm trên giá trị đã làm tròn (AC-1.10, AC-6.1) (source: assumption — HV và GV tính tay lại được đúng từ các số hiển thị (REQ-13, AC-1.5); một chữ số thập phân đủ phân biệt HV trong lớp 100 người mà không tạo độ chính xác giả; so trên giá trị hiển thị để không có "đồng điểm mà khác hạng")
- Q: Bộ bài tập đã nộp thuộc section bị ẩn hoặc đã lưu trữ? → A: Vẫn được tính với điểm của Bài nộp (AC-4.1, AC-4.6) (source: assumption — "không bao giờ mất dữ liệu học tập"; X2 giữ điểm đã đạt)
- Q: Bộ bài tập chưa nộp thuộc section bị ẩn hoặc đã lưu trữ, kể cả đã Quá hạn? → A: Không được tính (0 điểm Quá hạn bị bỏ khỏi trung bình) cho tới khi hiện lại / khôi phục; hệ quả: ẩn section có thể làm tăng điểm của HV chưa nộp, không bao giờ làm giảm điểm của ai (AC-4.2, AC-4.5) (source: assumption — HV không còn nộp được nội dung đã ẩn nên phạt 0 là không công bằng; brief của orchestrator)
- Q: GV gỡ hoặc đổi Hạn nộp sau khi đã có bài nộp? → A: Gỡ: bài đã nộp vẫn được tính, HV chưa nộp thôi bị tính 0. Đổi: xác định lại 0 điểm theo Hạn nộp mới (AC-4.7, AC-4.8) (source: assumption — giữ kết quả đã nộp; Hạn nộp hiện hành là căn cứ duy nhất)
- Q: Bài thi bị gỡ khỏi lớp hoặc lưu trữ? → A: Bài đã nộp vẫn được tính, HV chưa nộp thôi bị tính 0; HV thấy một dòng "Bài thi đã gỡ: k bài thi · S điểm" (AC-4.9, AC-11.10) (source: assumption — nhất quán với ẩn section và lưu trữ bộ bài tập)
- Q: HV vào lớp muộn (hoặc bị gỡ rồi thêm lại)? → A: Mục có Hạn nộp / giờ đóng qua khi HV không là thành viên của lớp không bị tính 0 cho HV đó; HV vẫn có thể nộp muộn bộ bài tập và khi đó bộ được tính (AC-1.8, AC-1.9, AC-5.2, AC-5.6) (source: assumption — không phạt HV vì bài giao trước khi họ vào lớp; dùng "là thành viên tại thời điểm hạn qua" thay vì "lần thêm gần nhất" để gỡ rồi thêm lại không xóa được 0 điểm cũ)
- Q: Bài thi đang làm dở lúc giờ đóng? → A: Bị tính 0 khi giờ đóng qua; nếu 006 ghi nhận bài nộp của lượt đã bắt đầu trước giờ đóng thì điểm bài nộp thay cho 0 (AC-2.8, AC-2.9) (source: assumption — nhất quán với nộp muộn bộ bài tập; việc lượt làm có tiếp tục qua giờ đóng do 006 quyết định)
- Q: Ai chưa có hạng và phá hòa thế nào? → A: Giữ REQ-6: HV có Điểm xếp hạng (đã làm tròn) 0,0 — kể cả chưa có mục nào được tính — chưa có hạng; đồng hạng xếp theo thời điểm đạt Điểm xếp hạng hiện tại, rồi tên, họ tên, email; thời điểm đạt = lần gần nhất Điểm xếp hạng hiển thị thay đổi, kể cả thời điểm Hạn nộp / giờ đóng và thao tác của GV ở REQ-4 (AC-6.1, AC-6.3, AC-6.6) (source: assumption — giữ quy tắc đã có, mở rộng cho các sự kiện mới)
- Q: Dòng "Nội dung đã ẩn" có cần số bộ? → A: Có: "Nội dung đã ẩn: k bộ bài tập · S điểm" (và "Bài thi đã gỡ: k bài thi · S điểm"), vẫn không có tên, trạng thái hay điểm từng mục; thay mục "Điểm của nội dung bị ẩn hiển thị cho HV thế nào?" của phiên 2026-10-19 (AC-11.3, AC-11.10) (source: assumption — trung bình cần cả mẫu số để HV tự tính lại (AC-1.5); số lượng không lộ nội dung bị ẩn)
- Q: S09 có cho thấy TB bài tập, TB bài thi của bạn cùng lớp không? → A: Không; chỉ Điểm xếp hạng (AC-9.1, NFR-7) (source: assumption — tối thiểu dữ liệu chia sẻ; thành phần điểm là chi tiết điểm)
- Q: Lớp chưa có bài thi nào? → A: TB bài thi = 0 nên Điểm xếp hạng tối đa 30,0 cho tới khi có bài thi được tính; "Cách tính điểm" và phép tính trong tóm tắt nêu rõ (AC-1.7, AC-13.1, AC-13.5) (source: stakeholder — "If nothing counts yet, that average is 0"; hệ quả ghi lại để GV biết)
- Q: Tab Xếp hạng của GV có những cột nào? → A: Hạng, ảnh đại diện, Họ tên (+ "Đã khóa"), Email, TB bài tập, TB bài thi, Điểm xếp hạng, Cập nhật lần cuối; dòng mở rộng gồm nhóm Bài tập và nhóm Bài thi, mục không được tính ghi "Không tính"; thay mục "Tab Xếp hạng của GV còn những cột nào?" của phiên 2026-10-20 (AC-10.1, AC-10.2) (source: assumption — GV cần thấy thành phần để giải thích điểm cho HV)
- Q: "Điểm của tôi" gồm gì? → A: Tóm tắt (Điểm xếp hạng, hạng, TB bài tập + số bộ, TB bài thi + số bài, phép tính 30/70, "Bộ bài tập đã nộp x/y" với y = bộ đang hiển thị có Hạn nộp); nhóm "Bài tập" theo Bài (Chưa làm / Đã có điểm / Quá hạn, "Nộp muộn"), không còn tổng điểm theo Bài; nhóm "Bài thi" (Chưa thi / Đã có điểm / Không làm bài); thay mục "Tóm tắt Điểm của tôi gồm gì?" của phiên 2026-10-20 (AC-11.1, AC-11.2, AC-11.8, AC-13.5) (source: assumption — minh bạch theo REQ-13)
- Q: Lý do trong nhật ký vận hành? → A: "Điểm mới" (bài nộp có điểm), "Quá hạn" (0 điểm do Hạn nộp / giờ đóng qua), "Điều chỉnh điểm" (chấm lại), "Thay đổi nội dung" (ẩn/hiện, lưu trữ/khôi phục, đặt/đổi/gỡ Hạn nộp, gỡ bài thi, thay đổi thành viên) (NFR-8) (source: assumption — mỗi thay đổi Điểm xếp hạng truy được nguyên nhân)
- Q: Ví dụ tính đổi thế nào? → A: Ví dụ 1 (An, lớp HSK1-K12, 20/11): 7 bộ bài tập được tính tổng 498 → TB bài tập 71,1; 2 bài thi (84, 72) → TB bài thi 78,0; Điểm xếp hạng 30% × 71,1 + 70% × 78,0 = 75,9. Mốc thời gian các luồng: chấm lại 14/11 (F-3: 79,7 → 79,5), Hạn nộp "Đọc hiểu" 15/11 (F-8: 79,5 → 75,9), ẩn Bài 3 ngày 18/11 (F-2: An giữ 75,9, Dũng 67,4 → 70,5) (source: assumption — giữ số liệu cũ (498) để dễ đối chiếu)
- Q: Quy mô hiệu năng? → A: 100 HV, 300 bộ bài tập có Hạn nộp và 50 bài thi mỗi Lớp (NFR-2, NFR-4) (source: assumption — dư cho một khóa HSK; 006 chưa nêu số bài thi tối đa)

### Session 2026-10-29

/sdd-clarify tương tác; người dùng chọn phương án đề xuất cho cả 4 câu. Không đánh số lại, không bỏ mã AC nào. Thêm AC-1.12, AC-5.7, AC-11.11, AC-11.12; viết lại AC-1.1, AC-1.2, AC-1.8, AC-1.9, AC-2.3, AC-2.5, AC-2.7, AC-2.8, AC-3.2, AC-5.2, AC-5.6, AC-9.1, AC-11.8, AC-11.9; cập nhật §1, §7 (thêm "HV đã kích hoạt"), §8, §10; §11 không còn câu hỏi mở. Ghi vào docs/steering/decisions.md (V21-1 … V21-4). Chưa có artifact hạ nguồn.

- Q: Một bài thi giao cho nhiều Lớp mà HV cùng thuộc — bài nộp duy nhất được tính ở Lớp nào? → A: Ở mọi Lớp được giao mà HV đang là thành viên, kể cả Lớp HV được thêm vào sau khi nộp (đúng 006 AC-13.4); Bài nộp bộ bài tập vẫn tính theo từng Lớp. Thay câu chữ "bài nộp … trong chính Lớp đó" cho bài thi (AC-1.1, AC-1.2, AC-1.9, AC-1.12, AC-2.3, AC-2.7, AC-3.2, AC-5.2, AC-5.6) (source: user — /sdd-clarify 2026-10-29, phương án A "Mọi lớp HV đang thuộc")
- Q: Q-2 — Trên S09, bạn cùng lớp thấy họ tên đầy đủ hay tên rút gọn "An N."? → A: Họ tên đầy đủ như GV đã nhập, giống S10/S12 của 011 và prototype S09; Q-2 đóng (AC-9.1) (source: user — /sdd-clarify 2026-10-29, phương án A "Họ tên đầy đủ")
- Q: HV "Chưa kích hoạt" / "Gửi email thất bại" có bị tính 0 cho Hạn nộp, giờ đóng qua trước khi được kích hoạt không? → A: Không; như HV vào lớp muộn: 0 điểm chỉ áp cho Hạn nộp / giờ đóng qua khi HV là thành viên đã kích hoạt (kể cả "Đã khóa"); mục qua trước khi kích hoạt không tính 0, nộp muộn bộ bài tập thì được tính. "Đã kích hoạt" định nghĩa một lần ở §7, cùng tập với AC-7.2 và AC-10.1 (không gồm "Chưa kích hoạt" và "Gửi email thất bại"); nhất quán với 006 AC-13.3 (AC-1.8, AC-1.9, AC-2.5, AC-2.8, AC-5.2, AC-5.7, §8) (source: user — /sdd-clarify 2026-10-29, phương án A "Như HV vào muộn")
- Q: Dòng bài thi trong "Điểm của tôi" mở gì, và bài thi đã đóng trước khi HV vào lớp có được liệt kê không? → A: Theo prototype: dòng "Đã có điểm" mở kết quả trên S08 (006); dòng "Chưa thi" và "Không làm bài" không chọn được; bài thi đã qua giờ đóng mà không được tính cho HV (vào lớp sau giờ đóng, không có bài nộp) không được liệt kê (AC-11.8, AC-11.9, AC-11.11, AC-11.12) (source: user — /sdd-clarify 2026-10-29, phương án A "Theo prototype")

### Session 2026-11-01 (V26-8 Điểm của tôi hai cột)

Yêu cầu người dùng (stakeholder canh, nguyên văn): "Phần xếp hạng thiết kế lại layout của tab điểm của tôi. Trái và phải. Trái là danh sách các mục bài tập, phải là danh sách mục bài thi. Bên trái thì sẽ show tất cả mục bài tập của 1 bài học. Và sẽ có dropdown show list các bài học và chọn => UI render show lại các mục của bài mới. Bài thi thì cố định theo suốt khóa học, không theo bất kỳ bài học nào." và "Về layout của trang xếp hạng, đang không full page => thiết kế lại cho tối ưu và full page". Sửa AC-10.2, AC-11.1, AC-11.3, AC-11.6, NFR-2, NFR-5; thêm AC-11.13 – AC-11.18 và US-10; §8, §9, §10, §11 cập nhật. Không đánh số lại; không AC nào bị bỏ; AC-7.7, AC-11.2, AC-11.4, AC-11.7 – AC-11.12, AC-13.5 giữ nguyên câu chữ. Quyết định V26-8 trong `docs/steering/decisions.md`.

- Q: Phần tóm tắt "Điểm của tôi" có đổi không? → A: Không; giữ ở trên cùng với nguyên câu chữ AC-11.2, AC-13.5; hai nhóm "Bài tập" và "Bài thi" nằm dưới tóm tắt (AC-11.17, AC-11.18). (source: user canh 2026-11-01)
- Q: Hai cột áp dụng từ chiều rộng nào và hẹp hơn thì sao? → A: Từ 1024 px: cột trái "Bài tập", cột phải "Bài thi", cạnh nhau (AC-11.17). Hẹp hơn 1024 px: hai nhóm xếp chồng, "Bài tập" trước (AC-11.18). (source: user canh 2026-11-01 "Trái và phải"; mốc 1024 px và cách xếp dưới 1024 px: assumption — cùng mốc bố cục máy tính của V26-1, V26-7; điện thoại 360–430 px không đủ chỗ cho hai cột; "Bài tập" trước vì là cột trái theo thứ tự đọc)
- Q: Nhóm "Bài tập" hiển thị gì? → A: Ô chọn có nhãn "Bài" liệt kê theo thứ tự Giáo trình các Bài có ít nhất một bộ bài tập thỏa điều kiện liệt kê của AC-11.1 (đang hiển thị với HV, có Hạn nộp trong Lớp hoặc HV đã nộp), mỗi lựa chọn là tên Bài (ví dụ "Bài 1 – 你好"); nhóm chỉ hiển thị các bộ của Bài đang chọn, theo thứ tự trong section Bài tập, mỗi dòng như trước (tên, trạng thái, "18/20 · 90%", "90/100", "Nộp muộn"); không có dòng tổng theo Bài (đã bỏ từ 2026-10-22) (AC-11.1, AC-11.13). (source: user canh 2026-11-01)
- Q: Bài nào được chọn sẵn khi mở "Điểm của tôi"? → A: Bài đầu tiên theo thứ tự Giáo trình có bộ bài tập "Chưa làm"; nếu không có, Bài cuối cùng của ô chọn (AC-11.14). (source: assumption — Bài còn bài phải làm là thứ HV thường cần xem; khi đã làm hết, Bài cuối là Bài mới nhất)
- Q: Đổi Bài thì sao? → A: Danh sách của nhóm "Bài tập" hiển thị lại ngay theo Bài mới, không tải lại trang (p95 ≤ 300 ms, NFR-2); tóm tắt và nhóm "Bài thi" không đổi (AC-11.15). (source: user canh 2026-11-01 "UI render show lại các mục của bài mới"; con số 300 ms: assumption — "ngay" phải đo được)
- Q: Bài đã chọn được giữ trong trường hợp nào? → A: Khi HV chuyển qua lại "Xếp hạng" / "Điểm của tôi" của cùng Lớp hoặc bấm "Làm mới" mà chưa rời S09, nếu Bài đó vẫn có trong ô chọn (AC-11.16). Mở S09 lần mới (kể cả quay lại từ S06 / S08), đổi Lớp, hoặc Bài không còn trong ô chọn → chọn sẵn lại theo AC-11.14; không ghi nhớ lâu dài (§8, §9). (source: assumption — giữ trong một lần xem đủ cho việc xem lần lượt từng phân đoạn; không ghi nhớ sau khi rời S09 để đơn giản (Hiến chương IV) và nhất quán với AC-13.3 "mở lại S09 thì tải mới")
- Q: Nhóm "Bài thi" có lọc theo Bài không? → A: Không; vẫn gồm mọi bài thi của Lớp theo AC-11.8, cố định suốt khóa học, không đổi khi đổi Bài; AC-11.8 – AC-11.12 giữ nguyên câu chữ (AC-11.15). (source: user canh 2026-11-01 "Bài thi thì cố định theo suốt khóa học, không theo bất kỳ bài học nào")
- Q: Dòng "Nội dung đã ẩn" đặt ở đâu? → A: Vẫn ở cuối nhóm "Bài tập" (cột trái), dưới danh sách của Bài đang chọn, với k và S tính cho cả Lớp, không đổi theo Bài được chọn; dòng "Bài thi đã gỡ" vẫn ở cuối nhóm "Bài thi" (AC-11.3, AC-11.10). (source: assumption — dòng nói về bộ bài tập nên ở cùng cột bài tập; không gắn với Bài nào để không lộ Bài bị ẩn (X2) và để AC-1.5 vẫn kiểm được từ các số đang hiển thị)
- Q: Lớp chưa có bộ bài tập nào để liệt kê? → A: Hiển thị "Lớp chưa có bài tập nào để tính điểm." thay cho ô chọn "Bài" và danh sách; dòng "Nội dung đã ẩn" vẫn hiển thị khi k > 0 (AC-11.6, AC-11.3). (source: user canh 2026-11-01)
- Q: "Trang xếp hạng đang không full page" — cần đổi gì trong spec? → A: Không NFR nào trước đây giới hạn chiều rộng S09; bổ sung vào NFR-5 điều kiện đo được: từ 1024 px S09 dùng 100% chiều rộng vùng nội dung cạnh thanh bên của HV, không cuộn ngang ở 360–1920 px. Phần còn lại là trình bày, không cần AC. (source: user canh 2026-11-01)
- Q: Tab Xếp hạng của GV có ô chọn "Bài" không? → A: Không; dòng mở rộng vẫn chia theo mọi Bài; AC-10.2 chỉ viết lại để không còn dẫn chiếu cách nhóm cũ của AC-11.1 (§9). (source: assumption — yêu cầu chỉ nói về "tab điểm của tôi" của HV)

### Session 2026-11-01 (V26-10 tóm tắt không phép tính)

Yêu cầu người dùng (stakeholder canh, nguyên văn): "section sumury điểm của xếp hạng. Thiết kế theo kiểu hiện đại và Dashboard thống kê hơn. Và không show công thức tính điểm. Về màu sắc thì bỏ background xanh đen. Chỉ dùng border theo section là dc." Thay AC-13.5 tại chỗ (giữ mã, không đánh số lại, không AC nào bị bỏ); sửa US-1, §8, §9, §10, §11. AC-11.2 và AC-13.1 giữ nguyên câu chữ. Các câu trả lời trước đó nhắc "phép tính trong tóm tắt" (Session 2026-10-22, Session 2026-11-01 V26-8) là lịch sử, được thay bởi phiên này. Quyết định V26-10 trong `docs/steering/decisions.md`.

- Q: Phần tóm tắt "Điểm của tôi" còn hiển thị phép tính bằng số liệu của HV ("30% × 71,1 + 70% × 78,0 = 75,9") không? → A: Không; AC-13.5 thay bằng: tóm tắt không hiển thị phép tính hay công thức nào, chỉ các giá trị của AC-11.2 (Điểm xếp hạng, hạng, TB bài tập + số bộ, TB bài thi + số bài, "Bộ bài tập đã nộp x/y") (AC-13.5, AC-11.2). (source: user canh 2026-11-01 "không show công thức tính điểm")
- Q: HV còn xem được công thức ở đâu? → A: Chỉ trong mục "Cách tính điểm" (nút ⓘ trên S09 và trên tab Xếp hạng), không đổi, kể cả ví dụ tính chung (AC-13.1). Mục tiêu "Điểm minh bạch, tự kiểm tra được" (§2, AC-1.5) vẫn đạt: HV tính lại được Điểm xếp hạng từ TB bài tập, TB bài thi hiển thị trong tóm tắt và quy tắc trong "Cách tính điểm". (source: user canh 2026-11-01; giữ "Cách tính điểm": assumption — yêu cầu chỉ nói về phần tóm tắt, bỏ luôn công thức chung sẽ làm mất minh bạch của REQ-13)
- Q: Nhãn trọng số như "TB bài tập (30%)" / "TB bài thi (70%)" trong tóm tắt có được không? → A: Không; trọng số là một phần của công thức, nên tóm tắt không có "30%" / "70%" (AC-13.5). (source: assumption — cách hiểu thận trọng của "không show công thức"; tóm tắt giữ đúng nội dung AC-11.2)
- Q: "Thiết kế kiểu hiện đại, Dashboard thống kê, bỏ nền xanh đen, chỉ dùng viền theo section" có đổi AC nào không? → A: Không; đó là cách trình bày (các giá trị của AC-11.2 dạng ô số liệu nền trắng có viền, không nền xanh đen) — áp cho tóm tắt S09 và thẻ lớp S02 (003), ghi ở quyết định V26-10; không thêm biểu đồ hay chỉ số mới (§9). (source: user canh 2026-11-01)
- Q: Tab Xếp hạng của GV có đổi không? → A: Không; GV vẫn có cột TB bài tập, TB bài thi, Điểm xếp hạng và "Cách tính điểm" (AC-10.1, AC-13.1). (source: assumption — yêu cầu chỉ nói về phần tóm tắt điểm của HV)

### Session 2026-11-01 (V26-13 hình nhân vật theo Giới tính) — thay thế bởi V26-19

[thay thế 2026-11-01 V26-19 — mọi mục của phiên này: không còn trường Giới tính; nhân vật do HV tự chọn ở 011 và mọi HV có nhân vật — xem Session 2026-11-01 (V26-19 nhân vật chibi tùy chỉnh)]

Yêu cầu thay đổi của stakeholder (canh, 2026-11-01, nguyên văn): "nhân vật chibi sẽ có 2 hình dạng làm nam và nữ. Dựa vào giới tính của profile user mà xác định render mô hình nhân vật cho đúng". Phiên chạy không tương tác (headless): điểm chưa rõ được chọn theo phương án thận trọng nhất và ghi là giả định để stakeholder sửa khi duyệt. Thêm AC-7.8 cuối REQ-7; sửa NFR-7; §8, §9, §10, §11 cập nhật. Không đánh số lại; không AC nào bị bỏ; sân khấu 3D vẫn là trình bày theo V26-12 (không AC cho sân khấu, tư thế, cúp hay huy chương). Trường Giới tính được thêm ở 001 (REQ-21, AC-16.6). Quyết định V26-13 trong `docs/steering/decisions.md`.

- Q: Nhân vật nào dùng hình nam / nữ? → A: Nhân vật trên cột của mỗi HV thuộc 3 dòng đầu danh sách xếp hạng (các HV đứng trên bục theo V26-12): Nam → hình nam, Nữ → hình nữ (AC-7.8). (source: user canh 2026-11-01)
- Q: HV chưa đặt Giới tính thì sao? → A: Hình nhân vật mặc định, không mang nét nam hay nữ rõ rệt; áp cho mọi HV có trước V26-13 (AC-7.8, §8). (source: assumption — Giới tính là tùy chọn (001 AC-21.5); không đoán Giới tính từ họ tên)
- Q: Giới tính lấy từ đâu? → A: Trường "Giới tính" của tài khoản HV do GV đặt (001 REQ-21), vì 011 chưa được xây dựng (§10). (source: assumption — thay đổi nhỏ nhất dùng được ngay; 001 là chủ dữ liệu HV)
- Q: Gửi Giới tính của bạn cùng lớp đến thiết bị HV có vi phạm NFR-7 không? → A: Có nếu giữ nguyên, nên NFR-7 được sửa: cho phép thêm đúng Giới tính (Nam / Nữ / chưa đặt) của 3 dòng đầu, không của HV từ dòng thứ 4 trở đi; Giới tính không bao giờ hiển thị dưới dạng chữ trên S09 (NFR-7, 001 AC-16.6). (source: assumption — tối thiểu dữ liệu chia sẻ; chỉ HV có nhân vật mới cần Giới tính)
- Q: Đồng hạng làm nhiều hơn 3 HV có hạng 1–3 thì sao? → A: Chỉ 3 dòng đầu theo thứ tự hiển thị (AC-6.2) có nhân vật như V26-12; tư thế, cúp, huy chương theo hạng không đổi (§8). (source: assumption — giữ nguyên bố cục 3 cột của V26-12)
- Q: Tư thế, cúp, huy chương hay chuyển động có khác giữa hình nam và nữ không? → A: Không; chỉ hình nhân vật khác, phần còn lại theo hạng như V26-12 (AC-7.8). (source: assumption — yêu cầu chỉ nói về "2 hình dạng")
- Q: GV có thấy hình nhân vật hay Giới tính trên tab Xếp hạng không? → A: Không có thay đổi cho tab Xếp hạng của GV; GV xem Giới tính ở hộp thoại Sửa của T11 (001) (§9). (source: assumption — yêu cầu chỉ nói về bục của S09)

### Session 2026-11-01 (V26-19 nhân vật chibi tùy chỉnh)

Yêu cầu thay đổi của stakeholder (canh, 2026-11-01, nguyên văn): "Tab trong tab xếp hạng sẽ show hết tất cả học viên trong lớp đều là nhân vật chibi và đứng xung quanh bục trao giải. Và phần setting cá nhân của học viên cũng sẽ là thiết kế full trang và theo dạng tường cá nhân như các ứng dụng mạng xã hội. Có setting ảnh bìa và avt. Nhưng đặc biệt có section chibi 3D bên phải cho các học viên setting và chọn nhân vật chibi của mình. Như chọn nhân vật base là Nam/Nữ. Sau đó chọn kiểu tóc, nón, áo, quần, phụ kiện (cánh, gậy phép thuật…), giày, dép… Cho học viên tùy chỉnh và custom. Và các nhân vật cá nhân này của học viên sẽ đều xuất hiện bên trang xếp hạng như những gì họ đã config." Yêu cầu này thay V26-13 (hình nhân vật theo Giới tính do GV đặt). Phiên chạy không tương tác (headless): điểm chưa rõ được chọn theo phương án thận trọng nhất và ghi là giả định để stakeholder sửa khi duyệt. Viết lại AC-7.8 (giữ mã); thêm AC-7.9 – AC-7.15 cuối REQ-7, US-11, NFR-9; sửa AC-9.1, NFR-7; cập nhật §7, §8, §9, §10, §11. Không đánh số lại; không AC nào bị bỏ. Phía tùy chỉnh nhân vật ở 011 (REQ-15 – REQ-18); 001 bỏ REQ-21 và AC-16.6. Quyết định V26-19 trong `docs/steering/decisions.md`.

- Q: HV nào có nhân vật trên sân khấu? → A: Đúng mọi HV được đếm vào N của "Hạng r/N" (AC-7.2): HV đã kích hoạt hiện là thành viên của Lớp, gồm HV đang xem, HV chưa có hạng và HV bị khóa; không có HV chưa kích hoạt hay đã bị gỡ (AC-7.9). (source: user canh "show hết tất cả học viên trong lớp"; tập HV = N: assumption — cùng một định nghĩa "HV của lớp" như hạng r/N và tab Xếp hạng (§7), HV chưa kích hoạt chưa từng đăng nhập để có nhân vật)
- Q: Nhân vật vẽ theo gì? → A: Nhân vật HV đã lưu ở S10 (011), hoặc nhân vật mặc định của 011 khi chưa lưu (AC-7.8). (source: user canh "xuất hiện bên trang xếp hạng như những gì họ đã config")
- Q: Ai đứng trên bục, ai đứng quanh bục? → A: 3 dòng đầu danh sách xếp hạng trên các cột hạng với tư thế, cúp, huy chương, nhãn như hiện có (V26-12, V26-14); mọi HV khác đứng quanh và phía sau bục, không cúp, không huy chương; cột không có HV để trống (AC-7.10). (source: user canh "đứng xung quanh bục trao giải"; giữ nguyên phần bục: assumption — V26-12 … V26-18 đã được stakeholder duyệt về hình thức)
- [thay thế 2026-11-02 V26-24 — mỗi nhân vật quanh bục có bóng họ tên và Điểm xếp hạng; bóng của chính HV ghi "(bạn)" thay nhãn "Bạn"; vẫn không chạm được] Q: Nhân vật quanh bục có nhãn tên hay chạm được không? → A: Không có họ tên, ảnh, hạng, điểm hay nhãn nào, không chạm được; chỉ nhân vật của chính HV đang xem (khi không ở 3 dòng đầu) có nhãn "Bạn"; mọi chi tiết vẫn ở danh sách (AC-7.12). (source: assumption — đề xuất của orchestrator; giữ quy tắc NFR-7 "chỉ 10 hạng đầu có tên, hạng, điểm trên S09", tránh 100 nhãn chồng nhau trên điện thoại; HV vẫn tìm được mình)
- Q: Nhân vật quanh bục xếp theo thứ tự nào? → A: Theo thứ tự HV được thêm vào Lớp, không theo hạng, điểm hay tên (AC-7.11). (source: assumption — xếp theo hạng sẽ để lộ trên S09 thứ hạng (dù ẩn danh) của HV ngoài 10 hạng đầu mà NFR-7 không cho gửi; thứ tự thêm vào Lớp ổn định giữa các lần tải)
- [thay thế một phần 2026-11-02 V26-24 — thêm họ tên và Điểm xếp hạng của mọi HV trong N (NFR-7)] Q: Dữ liệu nào thêm vào thiết bị HV? → A: Nhân vật (nhân vật gốc và lựa chọn, màu của từng nhóm, hoặc dấu hiệu nhân vật mặc định) của mọi HV trong N; với HV ngoài 3 dòng đầu chỉ có nhân vật, theo thứ tự thêm vào Lớp, không mã, tên, ảnh, hạng hay điểm, ngoài dấu hiệu nhân vật của chính HV xem (NFR-7 sửa, AC-9.1 sửa). (source: assumption — tối thiểu dữ liệu chia sẻ, Hiến chương V; nhân vật là lựa chọn HV tự nguyện công khai cho bạn cùng lớp (011 AC-16.1))
- Q: Hiệu năng với lớp đông? → A: NFR-9: Lớp 100 HV trên điện thoại Android tầm trung 4 GB RAM: danh sách vẫn đạt NFR-2 không chờ sân khấu, sân khấu đủ 100 nhân vật p95 ≤ 3 giây sau danh sách, hoạt ảnh trung vị ≥ 30 khung hình/giây, dữ liệu nhân vật thêm ≤ 15 KB. (source: assumption — NFR-4 cam kết 100 HV mỗi Lớp; thiết bị tham chiếu theo đối tượng HV dùng điện thoại (A4))
- Q: Thiết bị yếu hoặc không có 3D? → A: Không có WebGL: không có sân khấu, không có nhân vật, danh sách đủ thông tin (AC-7.13); dưới 20 khung hình/giây trong 3 giây liên tiếp: dừng hoạt ảnh, hình tĩnh, nút "Phát hoạt ảnh" (AC-7.14); giảm chuyển động: hình tĩnh như V26-14. (source: assumption — sân khấu là trang trí; không để thiết bị yếu làm S09 khó dùng)
- Q: Khi nào bạn cùng lớp thấy nhân vật mới? → A: Ở lần mở S09, đổi Lớp hoặc "Làm mới" kế tiếp; không cập nhật trực tiếp (AC-7.15). (source: assumption — nhất quán với AC-13.2, AC-13.3 và §9 "không cập nhật trực tiếp")
- Q: Phụ kiện cầm tay khi nhân vật đang cầm cúp hay vỗ tay? → A: "Gậy phép thuật" không được vẽ trong tư thế cần cả hai tay; mọi lựa chọn khác luôn được vẽ, huy chương đeo phía trước (§8). (source: assumption — giữ tư thế theo hạng của V26-12, không tạo hình vẽ chồng chéo)
- Q: Tab Xếp hạng của GV (T04) có đổi không? → A: Không; GV không thấy nhân vật ở đâu (§9, 011 AC-18.1). (source: assumption — đề xuất của orchestrator; yêu cầu chỉ nói về trang xếp hạng của HV, GV dùng bảng số liệu)

### Session 2026-11-02 (V26-20 tách Xếp hạng / Điểm của tôi) — thay thế bởi V26-23

[thay thế 2026-11-02 V26-23 — mọi mục của phiên này: không có S21 hay mục "Điểm của tôi" riêng, S09 giữ hai phân đoạn và danh sách 10 hạng đầu, không có sân khấu "toàn trang"; xem Session 2026-11-02 (V26-23 trở lại S09 đang chạy, "Vị trí của tôi" không ghim)]

Yêu cầu thay đổi của stakeholder (canh, 2026-11-02, nguyên văn): "Tách xếp hạng và điểm của tôi thành 2 tab chức năng khác trên nav bar. Và tab xếp hạng bỏ đi section list card user xếp hạng bên dưới. Và dùng tất cả space của màn hình tab xếp hạng này full page. Và tạo mô hình 3D cho trang này như một không gian 4 chiều, một cộng đồng các nhân vật chibi và đang chung vui vinh danh cùng các bạn top 1,2,3. Nên nhớ là tạo không gian 4 chiều, đa góc. Còn hiện tại thì các nhân vật chỉ có 1 góc là hướng ra 1 phía trước màn hình." Phiên chạy không tương tác (headless): không hỏi stakeholder; mọi điểm chưa rõ được chọn theo phương án thận trọng nhất và ghi là giả định để stakeholder sửa khi duyệt. Viết lại AC-7.1, AC-7.2, AC-7.5, AC-7.6, AC-7.7, AC-7.10, AC-7.13, AC-8.1, AC-8.2, AC-8.4 – AC-8.6, AC-9.1, AC-9.2, AC-9.5, AC-9.6, AC-11.1, AC-11.5, AC-11.8, AC-11.14, AC-11.16, AC-13.1 – AC-13.4, NFR-1, NFR-2, NFR-5, NFR-6, NFR-7, NFR-9 (giữ mã); thêm AC-7.16, AC-8.7, AC-11.19, AC-11.20, US-12; sửa US-1, US-2, US-4, US-11, §1, §2, §3, §7 – §11. Không đánh số lại; không AC nào bị bỏ. Quyết định V26-20 trong `docs/steering/decisions.md`.

- Q: "Điểm của tôi" thành màn hình nào? → A: Màn hình HV mới **S21 "Điểm của tôi"**, đường dẫn `/hv/diem-cua-toi`, nội dung và hành vi giữ nguyên REQ-11 (tóm tắt, nhóm "Bài tập" với ô chọn "Bài", nhóm "Bài thi", lối vào S06 / S08, không phép tính); S09 không còn phân đoạn (AC-7.7, AC-11.1, AC-11.8). (source: user canh "Tách xếp hạng và điểm của tôi thành 2 tab chức năng khác trên nav bar"; mã S21 và đường dẫn: assumption — mã S toàn cục còn trống kế tiếp (S01 – S20 đã dùng), đường dẫn tiếng Việt theo mẫu `/hv/xep-hang`)
- Q: Mục "Điểm của tôi" đứng đâu trên thanh tab? → A: Ngay sau "Xếp hạng": "Lớp của tôi", "Bài thi", "Tự học", "Xếp hạng", "Điểm của tôi", "Tài khoản" — trên thanh tab dưới (hẹp hơn 1024 px, 6 mục, không có menu "Thêm") và trên thanh bên từ 1024 px (AC-11.19, AC-11.20). (source: assumption — hai mục cùng chủ đề điểm đứng cạnh nhau, giữ vị trí các mục cũ để HV không phải học lại)
- Q: Lớp được chọn trên S21 theo quy tắc nào; S09 và S21 có nhớ chung một Lớp không? → A: Cùng REQ-8: bộ chọn lớp khi HV thuộc ≥ 2 Lớp (AC-8.1); mở từ thanh tab thì chọn sẵn Lớp đã xem gần nhất trên S09 **hoặc** S21 — một Lớp ghi nhớ chung cho hai màn hình — nếu không thì Lớp đầu tiên (AC-8.2); quay lại S21 từ S06 / S08 giữ Lớp đang chọn (AC-8.7); đường dẫn đến Lớp HV không thuộc → "Không tìm thấy lớp." (AC-9.2). (source: assumption — HV chuyển qua lại hai mục để xem cùng một lớp như trước khi tách (hai phân đoạn của một màn hình dùng chung Lớp); lối S02 → S09 → "Điểm của tôi" vẫn chỉ 2 lần chạm)
- Q: Bài đã chọn ở ô chọn "Bài" có được giữ khi HV sang "Xếp hạng" rồi quay lại không? → A: Không; mỗi lần mở S21 (kể cả từ thanh tab, quay lại từ S06 / S08) chọn sẵn lại theo AC-11.14; chỉ "Làm mới" trên S21 giữ Bài đã chọn (AC-11.14, AC-11.16, §9). (source: assumption — trước đây chuyển phân đoạn giữ Bài vì vẫn ở trong S09; nay chuyển tab là rời màn hình, áp quy tắc "không ghi nhớ sau khi rời" của V26-8 — đơn giản (Hiến chương IV))
- Q: S21 có "Cách tính điểm", "Cập nhật lúc …", "Làm mới" và các thông báo trạng thái không? → A: Có, giống S09 (AC-13.1 – AC-13.4); các thông báo giữ nguyên câu chữ — "Bạn chưa thuộc lớp nào. Khi giáo viên thêm bạn vào lớp, bảng xếp hạng sẽ hiển thị tại đây.", "Lớp bắt đầu ngày {dd/mm/yyyy}. Bảng xếp hạng sẽ có khi lớp bắt đầu." (thay cho tóm tắt và hai nhóm), "Không tải được bảng xếp hạng. Vui lòng thử lại." (AC-8.4, AC-8.5, AC-13.4); nhãn "Lớp đã kết thúc · Xếp hạng cuối cùng" chỉ trên S09 (AC-8.6). (source: assumption — "Điểm của tôi" trước đây là phần của S09 nên đã có các mục này; giữ nguyên câu chữ để hành vi không đổi, stakeholder có thể đổi chữ khi duyệt)
- Q: Liên kết nào trước đây mở "Điểm của tôi" cần đổi? → A: Không màn hình nào ngoài S09 mở thẳng "Điểm của tôi"; S02 (003 AC-13.1) và "Xem xếp hạng" của S10 (011 AC-3.2) tiếp tục mở S09; "Quay lại" từ S06 / S08 đã mở từ "Điểm của tôi" nay về S21 cùng Lớp (AC-8.7); không có liên kết riêng S09 ↔ S21 ngoài thanh tab (§8, §9). (source: assumption — rà spec 001, 003, 005, 006, 009, 011: không có lối vào nào khác; thêm lối vào là mở rộng phạm vi)
- [thay thế 2026-11-02 V26-21 — 10 dòng đầu trở lại: 3 trên bục, 4 – 10 dạng thẻ; không còn nhân vật quanh bục] Q: S09 còn hiển thị gì về bạn cùng lớp sau khi bỏ "list card" bên dưới? → A: Chỉ **3 dòng đầu** — tối đa 3 HV có hạng đứng đầu theo thứ tự hiển thị của REQ-6 — với hạng, ảnh đại diện, tên, Điểm xếp hạng, huy hiệu Vàng / Bạc / Đồng và lối vào S12 (nhãn trên nhân vật ở bục; thẻ khi không có sân khấu), cùng nhân vật không nhãn của mọi HV trong N; "Vị trí của tôi" vẫn ghim; không có danh sách hạng 4–10 hay hạng nào khác (AC-7.1, AC-7.2, AC-7.4, AC-7.6, AC-7.9 – AC-7.12, AC-7.16). (source: user canh "bỏ đi section list card user xếp hạng bên dưới … vinh danh cùng các bạn top 1,2,3"; định nghĩa 3 dòng đầu khi đồng hạng: assumption — giữ bục 3 cột của V26-12, không thêm người lên bục khi đồng hạng)
- [thay thế 2026-11-02 V26-21 — hạng 4 – 10 trở lại dạng thẻ trên S09 (AC-7.1); AC-7.16 bỏ] Q: Hạng 4–10 còn xuất hiện ở đâu cho HV không? → A: Không ở màn hình nào của 008; HV thấy hạng của chính mình ("Vị trí của tôi" trên S09, tóm tắt S21) và hạng, Điểm xếp hạng của bạn có lớp học chung trên S12 (011, AC-9.6) (AC-7.16, §9). (source: assumption — đề xuất của orchestrator; ít dữ liệu chia sẻ hơn (Hiến chương V), NFR-7 thu lại còn 3 dòng đầu)
- [thay thế 2026-11-02 V26-21 — thay cho 10 dòng đầu; bục trống, không nhân vật quanh bục] Q: "Chưa có học viên nào có điểm…" đặt ở đâu? → A: Thay cho 3 dòng đầu trên S09; sân khấu vẫn hiển thị bục trống với mọi nhân vật quanh bục, "Vị trí của tôi" vẫn ghim (AC-7.5, AC-7.9, AC-7.3). (source: assumption — giữ cộng đồng nhân vật theo V26-19 kể cả khi chưa ai có điểm)
- [thay thế 2026-11-02 V26-21 — cả 10 dòng đầu dạng thẻ, không nhân vật nào] Q: Không có 3D thì S09 hiển thị gì? → A: 3 dòng đầu dạng thẻ (đủ hạng, ảnh, tên, điểm, huy hiệu, lối vào hồ sơ) và "Vị trí của tôi"; không có nhân vật, không có danh sách (AC-7.13). (source: orchestrator 2026-11-02 "Without WebGL: the top 3 as plain cards + Vị trí của tôi")
- [thay thế 2026-11-02 V26-21 — không còn sân khấu toàn trang; NFR-5 viết lại] Q: "Dùng tất cả space … full page" đo thế nào? → A: NFR-5: khi sân khấu hiển thị, sân khấu phủ 100% chiều rộng và 100% chiều cao vùng nội dung (giữa thanh trên và thanh tab dưới khi hẹp hơn 1024 px, cạnh thanh bên từ 1024 px), 0 px khoảng trống, không cuộn dọc khi cửa sổ cao ≥ 560 px, không cuộn ngang ở 360–1920 px; bộ chọn lớp, "Cách tính điểm", "Cập nhật lúc …" + "Làm mới", "Vị trí của tôi", "Dừng / Phát hoạt ảnh" nằm đè trên sân khấu và không che nhãn của 3 dòng đầu; tương phản ≥ 4,5:1 cho chữ nằm đè (NFR-6). (source: user canh "dùng tất cả space của màn hình … full page"; mốc 560 px và quy tắc không che nhãn: assumption — điện thoại dọc thấp nhất phổ biến (360 × 640) còn đủ chỗ cho bục và nhãn; điện thoại xoay ngang được cuộn)
- [thay thế 2026-11-02 V26-21 — nay áp cho 10 dòng đầu và mọi nhân vật nhỏ (NFR-2, NFR-9)] Q: Thông tin xếp hạng có phải chờ sân khấu 3D tải xong không? → A: Không; 3 dòng đầu và "Vị trí của tôi" đạt NFR-2 không chờ sân khấu, sân khấu đủ nhân vật p95 ≤ 3 giây sau đó (NFR-9 sửa). (source: assumption — giữ ý của V26-19 "danh sách không bị chậm vì sân khấu", nay áp cho 3 dòng đầu)
- [thay thế 2026-11-02 V26-21 — cộng đồng nhân vật quanh bục bị bỏ; chỉ còn 3 nhân vật trên bục] Q: "Không gian 4 chiều, đa góc" (nhân vật hiện chỉ hướng ra trước màn hình) có thành AC không? → A: Không; máy quay quay quanh bục, nhiều góc nhìn, cộng đồng nhân vật đứng quanh hướng về bục và ăn mừng là trình bày theo quyết định V26-20 (đang được dựng), ràng buộc bởi AC-7.8 – AC-7.14, NFR-5, NFR-6, NFR-9 (§9, §10). (source: orchestrator 2026-11-02 "do not write ACs for camera details")
- Q: 011 có cần sửa không? → A: Có, tối thiểu: 011 AC-2.5 thêm S21 (nơi "Bộ bài tập đã nộp x/y", Điểm xếp hạng và hạng của chính HV hiển thị từ V26-20) và hai câu dẫn chiếu ở §9, §10 của 011; 011 AC-9.1, AC-9.3, AC-12.1 giữ nguyên vì vẫn đúng qua 3 dòng đầu và "Vị trí của tôi" (§10). (source: assumption — sửa ít nhất để 011 không còn trỏ "Điểm của tôi" vào S09)
- Q: Tab Xếp hạng của GV (T04) có đổi không? → A: Không (§9). (source: assumption — yêu cầu chỉ nói về thanh tab và trang xếp hạng của HV)

### Session 2026-11-02 (V26-21 top 3 chibi, thẻ có chibi nhỏ, động tác) — thay thế bởi V26-23

[thay thế 2026-11-02 V26-23 — mọi mục của phiên này, trừ việc bỏ pháo hoa (trình bày): không có nhân vật nhỏ trên thẻ hay "Vị trí của tôi", không có "Động tác", nhân vật quanh bục của V26-19 có lại, không có S21; xem Session 2026-11-02 (V26-23 trở lại S09 đang chạy, "Vị trí của tôi" không ghim)]

Yêu cầu thay đổi của stakeholder (canh, 2026-11-02, nguyên văn): "Revert lại code. Chỉ cần show 3 nhân vật top 1,2,3 là chibi. Còn lại show dạng card. Và sẽ có nhân vật chibi nhỏ nhỏ nằm trên thanh card bên phải vị trí điểm, nhảy nhảy nhẹ. Mỗi chibi có các action khác nhau như (nhảy, vỗ tay, nằm …) và action này cũng được học viên setting. Bỏ hiệu ứng pháo hoa. Và thay bốn chữ chúc mừng vinh danh đó, thay vì bay lơ lửng thì sẽ có một cái băng rôn gồm 2 cột mỏng nhỏ 2 bên dựng thẳng lên và kết nối tấm băng rôn có 4 chữ chúc mừng vinh danh. Và 2 cột băng rôn này phải dài hơn width của 3 bục trao giải." Yêu cầu này thay một phần V26-20 (bỏ danh sách hạng 4–10, sân khấu toàn trang) và V26-19 (nhân vật của mọi HV quanh bục). Phiên chạy không tương tác (headless): không hỏi stakeholder; mọi điểm chưa rõ được chọn theo phương án thận trọng nhất và ghi là giả định để stakeholder sửa khi duyệt. Viết lại AC-7.1, AC-7.2, AC-7.5, AC-7.6, AC-7.9, AC-7.10, AC-7.13 – AC-7.15, AC-8.5, AC-8.6, AC-9.1, AC-9.6, NFR-2, NFR-5, NFR-6, NFR-7, NFR-9 (giữ mã); bỏ AC-7.11, AC-7.12, AC-7.16 (mã không dùng lại); thêm AC-7.17 – AC-7.21; sửa US-2, US-11, US-12, §1, §3, §7 – §11. Phía động tác ở 011 (§7, REQ-16, REQ-17). Quyết định V26-21 trong `docs/steering/decisions.md`.

- Q: Trên sân khấu còn nhân vật nào? → A: Chỉ nhân vật của 3 dòng đầu, trên các cột của bục, với tư thế theo hạng như hiện có (hạng 1 cầm cúp và nhảy, hạng 2 – 3 đeo huy chương và vỗ tay); không còn nhân vật quanh bục, không còn nhãn "Bạn"; chưa ai có điểm → bục trống (AC-7.9, AC-7.10; AC-7.11, AC-7.12 bỏ). (source: user canh "Chỉ cần show 3 nhân vật top 1,2,3 là chibi"; giữ tư thế theo hạng thay cho động tác HV chọn: assumption — tư thế cầm cúp / vỗ tay là ý nghĩa của bục (V26-12, đã duyệt); động tác do HV chọn chỉ được stakeholder nói cho nhân vật nhỏ trên thẻ)
- Q: "Còn lại show dạng card" — những dòng nào? → A: Các dòng thứ 4 – 10 của Bảng xếp hạng lớp, dạng danh sách thẻ bên dưới sân khấu, như trước V26-20 (AC-7.1 trở lại 10 dòng đầu; AC-7.16 bỏ); HV ngoài 10 dòng đầu không có thẻ. (source: user canh "Còn lại show dạng card"; giới hạn 10: assumption — đúng 10 hạng đầu đã được duyệt trước V26-20 (US-2, NFR-7 cũ); hiện mọi HV sẽ mở rộng dữ liệu chia sẻ vượt mức đã duyệt (Hiến chương V))
- Q: Nhân vật nhỏ trên thẻ là gì, đặt ở đâu? → A: Mỗi thẻ hạng 4 – 10 có đúng một nhân vật nhỏ của HV của thẻ (nhân vật đã lưu ở S10 hoặc mặc định), ở bên phải ngay cạnh Điểm xếp hạng, nằm gọn trong thẻ, lặp lại tại chỗ động tác HV đã chọn (AC-7.17, AC-7.19, NFR-5). (source: user canh "nhân vật chibi nhỏ nhỏ nằm trên thanh card bên phải vị trí điểm, nhảy nhảy nhẹ … Mỗi chibi có các action khác nhau … được học viên setting")
- Q: Thẻ ghim "Vị trí của tôi" có nhân vật nhỏ không? → A: Có — nhân vật nhỏ của chính HV đang xem, cùng quy tắc và động tác, kể cả khi HV thuộc 10 dòng đầu (khi đó HV thấy hai nhân vật nhỏ của mình) hoặc chưa có hạng (AC-7.18). (source: assumption — "Vị trí của tôi" cũng là một thẻ; HV luôn thấy nhân vật và động tác mình chọn, kể cả khi ngoài top 10; không lộ dữ liệu của ai khác)
- Q: Chạm vào nhân vật nhỏ thì sao? → A: Không mở gì, không thay đổi gì; ảnh và tên trên thẻ vẫn mở S12 / S10 (AC-7.21, AC-7.6). (source: assumption — nhân vật là trang trí như sân khấu (NFR-6); thêm một vùng chạm khác nghĩa trên thẻ hẹp dễ chạm nhầm)
- Q: Động tác mặc định và nhân vật chưa có động tác? → A: "Nhảy" — đúng mô tả "nhảy nhảy nhẹ"; áp cho nhân vật mặc định, hai bộ khởi đầu và mọi nhân vật đã lưu trước V26-21 (AC-7.19; 011 §7). (source: user canh "nhảy nhảy nhẹ"; áp cho nhân vật đã lưu cũ: assumption — không cần HV lưu lại)
- Q: Không có 3D thì thẻ hiển thị gì? → A: Không có nhân vật nào (kể cả nhân vật nhỏ); cả 10 dòng đầu dạng thẻ và "Vị trí của tôi" đủ thông tin (AC-7.13). (source: assumption — nhân vật được dựng 3D; không thêm một bộ hình 2D thay thế (Hiến chương IV); mọi thông tin xếp hạng vẫn là chữ)
- Q: Thiết bị yêu cầu giảm chuyển động, hoặc HV chọn "Dừng hoạt ảnh"? → A: Mọi nhân vật (bục và nhân vật nhỏ) đứng tĩnh, không chuyển động tự chạy; "Phát hoạt ảnh" cho tất cả chuyển động; một nút "Dừng / Phát hoạt ảnh" chung cho sân khấu và nhân vật nhỏ (AC-7.20); dưới 20 khung hình/giây trong 3 giây cũng dừng tất cả (AC-7.14). (source: assumption — WCAG 2.2.2 và cách xử lý đã duyệt của V26-14; một nút cho cả trang đơn giản hơn nút trên mỗi thẻ)
- Q: Dữ liệu nào đến thiết bị HV khi mở S09? → A: Ảnh, họ tên, hạng, Điểm xếp hạng của 10 dòng đầu (như trước V26-20), nhân vật và động tác của đúng những HV đó và của chính HV đang xem; không có nhân vật của HV nào khác (NFR-7, AC-9.1). (source: assumption — ít hơn V26-19 (mọi HV trong N), đúng phần hiển thị)
- Q: Hiệu năng? → A: Danh sách không chờ nhân vật: 10 dòng đầu và "Vị trí của tôi" đạt NFR-2; tối đa 3 nhân vật trên bục + 8 nhân vật nhỏ hiển thị đủ p95 ≤ 3 giây sau đó; trung vị ≥ 30 khung hình/giây khi tất cả chuyển động và khi cuộn; dữ liệu nhân vật thêm ≤ 3 KB (NFR-9). (source: assumption — giữ ngưỡng của V26-19 cho thời gian và khung hình; dữ liệu nhỏ hơn vì chỉ còn tối đa 11 nhân vật)
- Q: S21 "Điểm của tôi" là mục riêng trên thanh tab — có còn giữ không? → A: Giữ: S21 (`/hv/diem-cua-toi`), thứ tự Lớp của tôi · Bài thi · Tự học · Xếp hạng · Điểm của tôi · Tài khoản, S09 không phân đoạn, một Lớp ghi nhớ chung (AC-7.7, AC-8.2, AC-11.19, AC-11.20). (source: assumption — "Revert lại code" nhắm vào sân khấu cộng đồng của V26-20; stakeholder không rút lại yêu cầu tách hai tab)
- Q: Sân khấu còn phải "toàn trang" không? → A: Không; NFR-5 trở lại câu đo được: không cuộn ngang 360–1920 px, vùng chạm ≥ 44×44 px, từ 1024 px S09 và S21 dùng 100% chiều rộng vùng nội dung, nhân vật nhỏ nằm trọn trong thẻ và không che chữ; S09 cuộn dọc bình thường (sân khấu ở trên, thẻ bên dưới). (source: assumption — có danh sách thẻ bên dưới thì sân khấu không thể phủ toàn trang mà không cuộn; giữ chiều rộng 100% đã duyệt ở V26-8)
- Q: Pháo hoa và bốn chữ chúc mừng / vinh danh có thành AC không? → A: Không; bỏ pháo hoa và đặt 祝贺 · 恭喜 · 光荣 · 荣誉 trên một băng rôn nối hai cột mỏng dựng thẳng, hai cột cách nhau rộng hơn ba bục là trình bày theo quyết định V26-21, như V26-12 – V26-18 (§9, §10). (source: orchestrator 2026-11-02 "presentation, decision V26-21 — no ACs for that")
- Q: Tab Xếp hạng của GV (T04) có đổi không? → A: Không; GV không thấy nhân vật hay động tác (§9). (source: assumption — yêu cầu chỉ nói về trang xếp hạng của HV)

### Session 2026-11-02 (V26-22 bỏ băng rôn, không ảnh nền)

[V26-23: phần "thẻ hạng 4 – 10, nhân vật nhỏ và động tác giữ nguyên như V26-21" không còn — thẻ không có nhân vật, nhân vật quanh bục của V26-19 có lại; phần trình bày (không băng rôn, không chữ, không pháo hoa, không ảnh nền, nền tông giấy của trang) vẫn áp dụng]

Các yêu cầu của stakeholder (canh, 2026-11-02, nguyên văn): "Remove băng rôn. Và dùng hình ảnh này để làm background image" (ảnh: một cổng cung điện màu đỏ trong Tử Cấm Thành nhìn ra một điện mái vàng), rồi cùng ngày: "remove background image". Ảnh nền cổng cung điện đã được thử rồi bỏ; trạng thái cuối: không băng rôn, không chữ, không pháo hoa, không ảnh nền. Chỉ là trình bày, không đổi AC, NFR hay trạng thái của spec.

- Q: Băng rôn bốn chữ và ảnh nền có thành AC không? → A: Không; sân khấu 3D của S09 không còn băng rôn và bốn chữ 祝贺 · 恭喜 · 光荣 · 荣誉 (V26-21), không pháo hoa, không chữ bay, không ảnh nền; sân khấu trong suốt, nền của sân khấu là tông giấy của trang (như trước băng rôn của V26-21), chiều sâu chỉ nhờ bóng đổ — trình bày theo quyết định V26-22, không có AC; bục, nhân vật top 3, nhãn, thẻ hạng 4 – 10, nhân vật nhỏ và động tác giữ nguyên như V26-21 (§9, §10). (source: user canh "Remove băng rôn. Và dùng hình ảnh này để làm background image", rồi "remove background image")

### Session 2026-11-02 (V26-23 trở lại S09 đang chạy, "Vị trí của tôi" không ghim)

Yêu cầu thay đổi của stakeholder (canh, 2026-11-02, nguyên văn; dấu "/" thay cho xuống dòng): "Bỏ phần spec chibi trên card và setting action lúc trước / Giữ spec UI như hiện tại / 1. Chỉ sữa card hạng của tối nằm yên ở dưới không cần fixied / 2. Các nhân và chibi và bụp trao giải thiết kế sao cho không gian rộng rãi xíu bố chí các nhân vật đứng dưới hợp để tránh bị che lẫn nhau , để có thể show được rõ trang phục của họ". Yêu cầu này thay V26-20 và V26-21. Phiên chạy không tương tác (headless): không hỏi stakeholder; cách hiểu của phiên chính và mọi điểm chưa rõ được ghi là giả định để stakeholder sửa khi duyệt. Khôi phục câu chữ V26-19 (giữ mã — đây là khôi phục hành vi đang chạy, không phải yêu cầu mới) của AC-7.1, AC-7.5 – AC-7.7, AC-7.9 – AC-7.15 (AC-7.11, AC-7.12 có lại), AC-8.1, AC-8.2, AC-8.4 – AC-8.6, AC-9.1, AC-9.2, AC-9.5, AC-9.6, AC-11.1, AC-11.5, AC-11.8, AC-11.14, AC-11.16, AC-13.1 – AC-13.4, NFR-1, NFR-2, NFR-5, NFR-6, NFR-7, NFR-9, US-1, US-2, US-4, US-11; viết lại AC-7.2; bỏ AC-7.16 (đã bỏ ở V26-21), AC-7.17 – AC-7.21, AC-8.7, AC-11.19, AC-11.20, US-12 (mã không dùng lại); §1 – §3, §7 – §11 trở lại V26-19 và cập nhật. `specs/modules.json` bỏ S21 khỏi danh sách màn hình của 008. Phía 011: bỏ nhóm "Động tác" (011 AC-16.9, AC-16.10). Quyết định V26-23 trong `docs/steering/decisions.md`; V26-20, V26-21 chuyển sang "Superseded by V26-23".

- Q: "Giữ spec UI như hiện tại" nghĩa là gì? → A: Spec phải mô tả S09 đã được xây dựng và đang chạy hôm nay, tức hành vi V26-19: code của V26-20 đã được hoàn lại (commit b873685, 71f172d), nhân vật nhỏ trên thẻ và "Động tác" của V26-21 chưa từng được xây dựng. Cụ thể: S09 giữ hai phân đoạn "Xếp hạng" và "Điểm của tôi" với một bộ chọn lớp, không có S21 hay mục riêng trên thanh tab (AC-7.7, AC-8.1, AC-8.2, REQ-11); sân khấu 3D có nhân vật của 3 dòng đầu trên bục với nhãn trên đầu (ảnh đại diện, tên, điểm, huy hiệu, lối vào hồ sơ) và mọi HV khác được đếm vào N đứng quanh / phía sau bục như nhân vật của chính họ (đã lưu ở 011 hoặc mặc định), không nhãn trừ "Bạn", không chạm được (AC-7.8 – AC-7.12); bên dưới sân khấu là thẻ của hạng 4 – 10 rồi "Vị trí của tôi" (AC-7.1, AC-7.2); thẻ không có nhân vật nhỏ, 011 không có nhóm "Động tác". (source: assumption — cách hiểu của phiên chính (orchestrator) 2026-11-02, đối chiếu với code đang chạy; stakeholder sửa khi duyệt)
- Q: "Bỏ phần spec chibi trên card và setting action lúc trước" bỏ những gì? → A: Mọi thay đổi hành vi của V26-21: nhân vật nhỏ trên thẻ hạng 4 – 10 và trên "Vị trí của tôi", động tác và hoạt ảnh của chúng (AC-7.17 – AC-7.21 bỏ; AC-7.9, AC-7.10, AC-7.13 – AC-7.15 trở lại câu chữ V26-19), nhóm "Động tác" ở S10 (011 AC-16.9, AC-16.10 bỏ). (source: user canh "Bỏ phần spec chibi trên card và setting action lúc trước")
- Q: AC-7.11, AC-7.12 đã bỏ ở V26-21 có được dùng lại không? → A: Được khôi phục với đúng câu chữ V26-19 — đây là khôi phục hành vi đã duyệt và đang chạy, không phải yêu cầu mới; các mã bỏ ở phiên này (AC-7.16 – AC-7.21, AC-8.7, AC-11.19, AC-11.20, US-12) không dùng lại (§9). (source: orchestrator 2026-11-02)
- Q: "Card hạng của tôi nằm yên ở dưới, không cần fixed" — đổi gì? → A: AC-7.2 viết lại: dòng "Vị trí của tôi" không còn ghim; hiển thị đúng một lần trong phân đoạn "Xếp hạng", bên dưới danh sách (sau thẻ hạng 10 hoặc thẻ cuối cùng; khi không có thẻ nào dưới sân khấu thì bên dưới sân khấu; khi chưa ai có điểm thì bên dưới thông báo của AC-7.5), trong luồng trang và cuộn cùng trang (§8). (source: user canh "Chỉ sữa card hạng của tối nằm yên ở dưới không cần fixied"; vị trí cụ thể: assumption — "ở dưới" = cuối danh sách, đúng chỗ dòng này nằm khi đã cuộn hết danh sách)
- Q: Nội dung của "Vị trí của tôi" có đổi không? → A: Không: "Hạng r/N" (N như cũ), Điểm xếp hạng, làm nổi bật dòng của HV kèm "(bạn)" khi HV thuộc 10 hạng đầu, thông báo "Bạn chưa có hạng…" (AC-7.3), chạm mở S10 (AC-7.6). (source: assumption — yêu cầu chỉ nói về vị trí; "(bạn)" là chữ đang hiển thị trên S09)
- Q: HV thuộc 10 hạng đầu còn thấy dòng "Vị trí của tôi" không? → A: Có — luôn đúng một dòng bên dưới danh sách, kể cả khi HV đã có trong danh sách (AC-7.2). (source: assumption — giữ hành vi đang chạy; không thêm quy tắc ẩn)
- Q: HV ngoài 10 hạng đầu có cần cách tới nhanh "Vị trí của tôi" không? → A: Không; dưới sân khấu có tối đa 7 thẻ nên dòng không nằm xa; không thêm nút cuộn nhanh (§9). (source: assumption — Hiến chương IV, yêu cầu chỉ bỏ việc ghim)
- Q: "Không gian rộng rãi, các nhân vật không che nhau, thấy rõ trang phục" có thành AC không? → A: Không; là trình bày theo quyết định V26-23, như V26-12 – V26-22: sân khấu rộng hơn, bục và nhân vật giãn ra, nhân vật quanh / phía sau bục đứng sao cho không che nhau và thấy rõ trang phục; vẫn ràng buộc bởi AC-7.8 – AC-7.14 (đủ nhân vật của mọi HV trong N, không nhãn), NFR-5 (không cuộn ngang), NFR-6, NFR-9 (100 nhân vật trên điện thoại tầm trung). (source: user canh "không gian rộng rãi xíu … tránh bị che lẫn nhau … show được rõ trang phục của họ"; không thành AC: assumption — với lớp tới 100 HV trên màn hình 360 px, "không che nhau" không cam kết được thành một con số kiểm chứng chắc chắn)
- Q: Pháo hoa, băng rôn, ảnh nền? → A: Không đổi: không pháo hoa (V26-21), không băng rôn hay chữ, nền của sân khấu là tông giấy của trang, không ảnh nền (V26-22) — trình bày, không có AC (§9). (source: orchestrator 2026-11-02)
- Q: Trạng thái spec? → A: Giữ `clarified`, chờ duyệt lại cùng 011 (V26-19 và V26-23). (source: orchestrator 2026-11-02)

### Session 2026-11-02 (V26-24 bóng tên và điểm trên mỗi nhân vật)

Yêu cầu thay đổi của stakeholder (canh, 2026-11-02, nguyên văn): "Mổi nhân vật có 1 bóng nhỏ trên đầu để tên và điểm". Phiên chính hỏi lại một câu (ghi nguyên văn bên dưới); mọi điểm còn lại được chọn theo phương án thận trọng nhất và ghi là giả định để stakeholder sửa khi duyệt. Viết lại AC-7.12, AC-7.13, AC-9.1, NFR-6, NFR-7, NFR-9, US-11 (giữ mã); thêm AC-7.22 – AC-7.27 cuối REQ-7 (AC-7.16 – AC-7.21 đã bỏ, không dùng lại); AC-7.11 không đổi; cập nhật §7 – §11. Không đánh số lại; không AC nào bị bỏ. Quyết định V26-24 trong `docs/steering/decisions.md`. Spec giữ `clarified`, chờ duyệt lại.

- [thay thế một phần 2026-11-02 V26-26 — bóng ghi tên viết gọn thay họ tên] Q: "Bóng nhỏ trên đầu mỗi nhân vật hiện gì? (Hiện tại spec chỉ cho bạn cùng lớp thấy tên và điểm của 10 hạng đầu.)" — phương án: "Tên + điểm cho tất cả" / "Tên cho tất cả, điểm chỉ 10 đầu" / "Chỉ hạng 4–10". → A: "Tên + điểm cho tất cả" — mọi HV trong lớp có bóng với họ tên và Điểm xếp hạng, kể cả hạng 11 trở xuống và HV 0 điểm; giới hạn "chỉ 10 dòng đầu" được bỏ cho sân khấu — mọi bạn cùng lớp thấy điểm của mọi người; danh sách bên dưới vẫn tối đa 10 dòng (AC-7.1, AC-7.12, AC-9.1, NFR-7). (source: user canh, trả lời câu hỏi của phiên chính 2026-11-02)
- Q: Nhân vật nào có bóng? → A: Mọi nhân vật đứng quanh và phía sau bục, tức mọi HV được đếm vào N trừ 3 dòng đầu; 3 nhân vật trên bục giữ nhãn hiện có (ảnh, tên, điểm, huy hiệu, lối vào hồ sơ — AC-7.10), không thêm bóng (AC-7.12). (source: user canh "Mổi nhân vật có 1 bóng nhỏ trên đầu"; không thêm bóng cho 3 dòng đầu: assumption — nhãn trên bục đã có tên và điểm, hai lớp chữ trên một nhân vật là trùng lặp)
- Q: Điểm trong bóng viết thế nào? → A: Điểm xếp hạng với một chữ số thập phân kèm "điểm", cùng cách viết như nhãn của 3 dòng đầu và danh sách (ví dụ "71,4 điểm") (AC-7.12, AC-1.10). (source: assumption — nhất quán với mọi nơi hiển thị Điểm xếp hạng)
- Q: HV chưa có hạng (Điểm xếp hạng 0) hiện gì trong bóng? → A: Họ tên và "0,0 điểm"; không ghi "Chưa có hạng" trong bóng (AC-7.23). (source: assumption — phiên chính đề xuất "0 điểm"; viết "0,0 điểm" để giữ một chữ số thập phân như mọi Điểm xếp hạng khác (AC-1.10); bóng không ghi hạng nên cũng không ghi trạng thái hạng)
- Q: Nhãn "Bạn" trên nhân vật của chính HV đang xem còn không? → A: Không; bóng của chính HV ghi họ tên kèm "(bạn)" và điểm, thay cho nhãn "Bạn" riêng; HV thuộc 3 dòng đầu vẫn dùng nhãn trên bục có "(bạn)" (AC-7.22, V26-14). (source: orchestrator 2026-11-02; "(bạn)" theo cách viết đang dùng trên danh sách và nhãn bục)
- Q: Bóng có chạm được không? → A: Không; chạm nhân vật hay bóng không mở màn hình nào và không thay đổi S09; lối vào hồ sơ vẫn chỉ từ danh sách (AC-7.24, AC-7.6). (source: assumption — giữ quy tắc "nhân vật không chạm được" của V26-19; thêm 100 vùng chạm nhỏ trên sân khấu điện thoại dễ chạm nhầm, và mở S12 cho HV ngoài 10 hạng đầu từ S09 là mở rộng phạm vi)
- [thay thế một phần 2026-11-02 V26-26 — bóng ghi tên viết gọn; rút gọn "…" giữ làm quy tắc an toàn] Q: Họ tên dài? → A: Rút gọn trên một dòng bằng "…" ở cuối; "(bạn)" và điểm luôn hiển thị đủ (AC-7.25). (source: assumption — cùng quy tắc rút gọn đã có cho họ tên dài trên 360 px (§8); bóng phải nhỏ)
- Q: Bóng có được che nhau không? → A: Không; mỗi bóng chồng lấn 0 px với bóng khác, mọi nhân vật, bục và nhãn của 3 dòng đầu ở 360–1920 px với Lớp đến 100 HV, kể cả khi hoạt ảnh chạy (AC-7.26); hình dáng và cách tránh nhau là trình bày (§9). (source: orchestrator 2026-11-02 "bubbles never cover each other, a figure, the podium or the top-3 labels"; ngưỡng 100 HV: assumption — NFR-4; với lớp đông trên màn hình hẹp, sân khấu có thể cao hơn và trang cuộn dọc (§8, §10))
- Q: Không có 3D, giảm chuyển động hoặc "Dừng hoạt ảnh"? → A: Không có 3D: không sân khấu, không bóng, danh sách vẫn tối đa 10 dòng (AC-7.13). Giảm chuyển động, "Dừng hoạt ảnh" hoặc dưới 20 khung hình/giây: bóng vẫn hiện, đứng yên cùng nhân vật (AC-7.27). (source: orchestrator 2026-11-02; không có bản 2D thay thế: assumption — Hiến chương IV, sân khấu là trang trí)
- [thay thế một phần 2026-11-02 V26-26 — tên viết gọn thay họ tên; HV ngoài 10 hạng đầu: 0 họ tên đầy đủ (NFR-7)] Q: Dữ liệu nào đến thiết bị HV? → A: Thêm họ tên và Điểm xếp hạng của mọi HV trong N, gửi cùng nhân vật; vẫn không có mã, email, ảnh đại diện hay hạng của HV ngoài 10 hạng đầu, không TB bài tập, TB bài thi hay điểm từng mục; NFR-9 tính cả bóng trong 15 KB và 3 giây (NFR-7, NFR-9, AC-9.1). Hệ quả được chấp nhận: biết điểm của mọi người thì suy ra được thứ tự của họ — hạng của bạn có lớp học chung vốn đã xem được trên S12 (AC-9.6). (source: user canh "Tên + điểm cho tất cả"; giữ các giới hạn còn lại: assumption — tối thiểu dữ liệu chia sẻ, Hiến chương V)
- Q: Người dùng trình đọc màn hình có nghe được bóng không? → A: Không; sân khấu (nhân vật và bóng) vẫn là trang trí, bị trình đọc màn hình bỏ qua (`aria-hidden`); người dùng trình đọc màn hình nghe tên và điểm của 10 dòng đầu (danh sách) và vị trí của chính mình ("Vị trí của tôi"), không nghe được tên và điểm của HV ngoài 10 hạng đầu — **đánh đổi trợ năng còn mở, không chặn duyệt**: nếu stakeholder muốn ngang bằng, phương án là một danh sách chỉ dành cho trình đọc màn hình hoặc một mô tả đọc được cho sân khấu (§8, §9, §10). (source: assumption — orchestrator 2026-11-02; giữ sân khấu trang trí như V26-12 – V26-23, không mở rộng danh sách quá 10 dòng)
- Q: Dòng giải thích "Tối đa 10 hạng đầu; chỉ tên và Điểm xếp hạng (0–100) của bạn cùng lớp" đang hiển thị trên S09? → A: Không có trong spec; khi sửa code phải nói rằng danh sách có tối đa 10 hạng đầu và sân khấu cho thấy tên và Điểm xếp hạng của mọi bạn trong lớp (§10). (source: orchestrator 2026-11-02)
- Q: Tab Xếp hạng của GV (T04), 011 hay trạng thái spec có đổi không? → A: Không đổi T04 (không nhân vật, không bóng) và 011; spec giữ `clarified`, chờ duyệt lại (§9, §10). (source: orchestrator 2026-11-02)

### Session 2026-11-02 (V26-26 tên viết gọn trong bóng)

Yêu cầu thay đổi của stakeholder (canh, 2026-11-02, nguyên văn; dấu "/" thay cho xuống dòng): "Chỉ cần show tên và 2 chữ cái của họ / Ví dụ Nguyễn Linh Cảnh / CanhLN". Phiên chính không hỏi lại; cách hiểu của phiên chính được áp dụng và mọi điểm bên dưới ghi là giả định để stakeholder sửa khi duyệt. Mã V26-25 đã được dùng cùng ngày cho trò chơi chạy của module 017 (`docs/steering/decisions.md`), nên thay đổi này mang mã V26-26. Viết lại AC-7.12, AC-7.22, AC-7.23, AC-7.25, AC-9.1, NFR-7, NFR-9, US-11 (giữ mã); thêm AC-7.28, AC-7.29 cuối REQ-7; cập nhật §7 – §11. Không đánh số lại; không AC nào bị bỏ. Spec giữ `clarified`, chờ duyệt lại.

- Q: Yêu cầu áp cho chỗ nào? → A: Chỉ chữ trong bóng trên đầu mỗi nhân vật đứng quanh bục (AC-7.12, AC-7.22, AC-7.23, AC-7.25). Nhãn của 3 dòng đầu trên bục, danh sách 10 hạng đầu và "Vị trí của tôi" trên S09, S10 / S12 (011) và tab Xếp hạng của GV vẫn dùng họ tên đầy đủ (AC-7.29, §9). (source: assumption — cách hiểu của phiên chính 2026-11-02; yêu cầu nối tiếp V26-24 về bóng; danh sách và hồ sơ là nơi phân biệt người, họ tên đầy đủ trên S09 đã được chọn ở Q-2, Session 2026-10-29)
- Q: Tên viết gọn được tạo thế nào? → A: Tên (từ cuối của họ tên) bỏ dấu tiếng Việt (đ / Đ thành d / D), chữ cái đầu viết hoa, các chữ còn lại giữ như đã nhập, nối liền không khoảng trắng với chữ cái đầu đã bỏ dấu, viết hoa của từng từ còn lại, lấy từ từ đứng ngay trước tên ngược về từ đầu tiên: "Nguyễn Linh Cảnh" → "CanhLN", "Nguyễn Văn An" → "AnVN", "Trần Thị Bình" → "BinhTT", "Đỗ Đức Đạt" → "DatDD"; khoảng trắng thừa bị bỏ qua (AC-7.28). (source: user canh — ví dụ "Nguyễn Linh Cảnh" → "CanhLN", thứ tự chữ cái L rồi N suy từ ví dụ; các ví dụ khác và quy tắc chữ hoa / khoảng trắng: assumption — cách hiểu của phiên chính 2026-11-02)
- Q: "2 chữ cái của họ" khi họ tên có bốn từ trở lên, hai từ hoặc một từ? → A: Lấy chữ cái đầu của mọi từ còn lại, không cắt còn hai: bốn từ → ba chữ cái ("Nguyễn Thị Minh Khai" → "KhaiMTN"); hai từ → một chữ cái ("Lan Anh" → "AnhL"); một từ → chỉ tên ("An" → "An"). "2 chữ cái" được hiểu là trường hợp của ví dụ (họ tên ba từ) (AC-7.28, §8). (source: assumption — cách hiểu của phiên chính 2026-11-02; không phải chọn tùy ý hai từ nào giữ lại, và tên viết gọn ít trùng hơn)
- Q: Bóng của chính HV đang xem ghi gì? → A: Tên viết gọn kèm " (bạn)" và điểm, ví dụ "CanhLN (bạn)" · "71,4 điểm"; vẫn không có nhãn "Bạn" riêng (AC-7.22). HV chưa có hạng: tên viết gọn và "0,0 điểm" (AC-7.23). (source: assumption — cách hiểu của phiên chính 2026-11-02; giữ quy tắc V26-24)
- Q: Hai bạn cùng lớp có cùng tên viết gọn ("Nguyễn Văn An", "Nông Việt An" → "AnVN")? → A: Chấp nhận; cả hai bóng ghi giống nhau, không thêm số hay ký tự phân biệt; HV phân biệt bằng danh sách hoặc S12 (§8, §9). (source: assumption — cách hiểu của phiên chính 2026-11-02; bóng là trang trí, họ tên đầy đủ vẫn ở danh sách và S12)
- Q: Quy tắc rút gọn bằng "…" (AC-7.25) còn cần không? → A: Còn, làm quy tắc an toàn cho tên viết gọn rất dài (tên một từ rất dài); "(bạn)" và điểm luôn hiển thị đủ. (source: assumption — cách hiểu của phiên chính 2026-11-02)
- Q: Dữ liệu nào đến thiết bị HV? → A: NFR-7 chặt hơn V26-24: cho sân khấu chỉ gửi nhân vật, tên viết gọn và Điểm xếp hạng; với HV ngoài 10 hạng đầu 0 họ tên đầy đủ, 0 ảnh đại diện, 0 hạng (HV trong 10 hạng đầu vẫn có họ tên đầy đủ vì danh sách, AC-7.1); NFR-9 tính tên viết gọn trong ≤ 15 KB; AC-9.1 sửa theo. (source: assumption — cách hiểu của phiên chính 2026-11-02; tối thiểu dữ liệu chia sẻ, Hiến chương V)
- Q: Họ tên chữ thường, chữ không có dấu tiếng Việt, chữ Hán, chữ số hay gạch nối? → A: Chữ cái đầu luôn viết hoa ("nguyễn linh cảnh" → "CanhLN"); chữ không có dấu tiếng Việt (Latin khác, chữ Hán) giữ nguyên; ký tự đầu của từ không phải chữ cái giữ nguyên; từ có gạch nối là một từ (§8). (source: assumption — quy tắc xác định, kiểm thử được, không cần dữ liệu mới)
- Q: Người dùng trình đọc màn hình? → A: Không đổi so với V26-24: sân khấu và bóng vẫn bị trình đọc màn hình bỏ qua; đánh đổi trợ năng của V26-24 vẫn mở, không chặn duyệt. (source: assumption — V26-26 chỉ đổi chữ trong bóng)
- Q: Trạng thái spec và mã quyết định? → A: Giữ `clarified`, chờ duyệt lại; quyết định V26-26 trong `docs/steering/decisions.md`, dòng V26-24 ghi "Partly superseded by V26-26 (bubble shows the short name)". (source: orchestrator 2026-11-02 — yêu cầu mã V26-25; đổi thành V26-26: product-analyst, vì V26-25 đã là quyết định trò chơi 017 cùng ngày, trùng mã sẽ làm hỏng tham chiếu)

### Session 2026-11-02 (V26-29 màu da, Bộ trang phục, món Cao cấp)

Đồng bộ theo V26-25 / V26-28 (module mới 017 đã duyệt, 011 sửa: màu da, nhóm "Bộ trang phục", hạng "Cao cấp") do phiên chính (orchestrator) yêu cầu; không có câu hỏi mới cho stakeholder. Viết lại AC-7.8 (giữ mã); §8, §10, §11 cập nhật. Không thêm, không bỏ, không đánh số lại AC nào; mọi hành vi khác của S09 không đổi. Spec giữ `clarified`, chờ duyệt. Quyết định V26-29 trong `docs/steering/decisions.md`.

- Q: S09 phải vẽ thêm gì? → A: Màu da của nhân vật (6 màu của 011; nhân vật đã lưu trước V26-25 chưa có màu da → "Sáng"), nhóm "Bộ trang phục" với màu của nó thay cho áo và quần / váy, và các món Cao cấp (Vương miện, Nón lá, Cờ Việt Nam, Thanh kiếm, Tấm bằng "HSK9", Áo dài Việt Nam, Đầm búp bê xòe) (AC-7.8, §8). (source: stakeholder — V26-25 / V26-28, "Cần 008 sửa" ở 011 §10 và 017 §10, qua orchestrator)
- Q: Đồ cầm tay mới (Cờ Việt Nam, Thanh kiếm, Tấm bằng "HSK9") khi tư thế trên bục cần cả hai tay? → A: Không được vẽ trong tư thế đó, như "Gậy phép thuật"; luôn được vẽ ở mọi tư thế khác (§8). (source: assumption — 011 §10 giao cho 008 quyết định; dùng lại quy tắc V26-19 đã có, không tạo hình vẽ chồng chéo)
- Q: S09 có hiển thị nhãn "Cao cấp" hay dấu hiệu món đã mua không? → A: Không; món Cao cấp được vẽ như mọi món, không nhãn, giá hay xu; trang bị chỉ thể hiện qua nhân vật đang mặc (§8, §10). (source: stakeholder — 011 AC-18.5 và 017 AC-13.2, AC-13.3 đã duyệt)
- Q: NFR-7 / NFR-9 có phải sửa không? → A: Không; màu da và bộ trang phục là lựa chọn của nhân vật, đã thuộc "nhân vật gốc và lựa chọn, màu của từng nhóm" mà NFR-7 cho phép và nằm trong ngân sách ≤ 15 KB của NFR-9 (§10). (source: assumption — thêm hai lựa chọn mỗi nhân vật không đổi bậc dữ liệu gửi đi; không gửi thêm trường nào khác)

### Session 2026-12-13 (V26-116 danh sách mọi HV chia trang, sân khấu hẹp chỉ top 3)

Yêu cầu của chủ dự án (canh, 2026-12-13, nguyên văn ở khối cập nhật V26-116). Phiên chính không hỏi lại; mã được làm trước và spec ghi theo mã (quy tắc V26-107); mọi điểm bên dưới là giả định để chủ dự án sửa khi duyệt lại. Viết lại AC-7.1, AC-7.2, AC-7.9, AC-7.10, AC-7.12, AC-7.13, AC-7.22, AC-7.26, AC-9.1, NFR-2, NFR-7, NFR-9 (giữ mã); thêm AC-7.30, AC-7.31. Spec trở lại `clarified`, chờ duyệt lại.

- Q: Danh sách bên dưới có gồm 3 HV đầu không? → A: Không; 3 dòng đầu đã đứng trên bục (nhãn hạng) hoặc thành 3 thẻ khi không có 3D, nên danh sách bắt đầu từ dòng thứ 4 theo REQ-6; trang 1 có 10 dòng tiếp theo (AC-7.1, AC-7.30). (source: assumption — tránh lặp 3 HV đầu hai lần)
- Q: HV chưa có hạng có trong danh sách không? → A: Có, vì "hiện hết thành viên trong lớp như sân khấu" — mọi HV của N; họ ở cuối danh sách theo REQ-6 (thứ tự phụ như REQ-6), hạng "—", điểm "0,0"; trình đọc màn hình đọc thêm "Chưa có hạng". (source: assumption — sân khấu cũng gồm HV chưa có hạng, AC-7.9)
- Q: "Mobile" là chiều rộng nào? → A: Màn hình hẹp hơn 1024 px — cùng mốc mà vỏ HV chuyển từ thanh tab sang thanh bên; từ 1024 px trở lên sân khấu như trước (AC-7.31). (source: assumption — dùng mốc có sẵn của giao diện)
- Q: Đổi trang, mở lại S09, đổi Lớp, "Làm mới"? → A: Đổi trang cuộn về đầu danh sách; mở S09 hoặc đổi Lớp về trang 1; "Làm mới" giữ trang (về trang cuối nếu ít trang hơn); không có thanh chuyển trang khi ≤ 10 dòng (AC-7.30). (source: assumption)
- Q: Bóng "(bạn)" trên điện thoại? → A: Không còn, vì sân khấu hẹp không có nhân vật quanh bục; HV vẫn thấy dòng của mình (chip "Bạn") ở trang có dòng đó và "Vị trí của tôi" ở mọi trang (AC-7.2, AC-7.31). (source: assumption)
- Q: Dữ liệu nào thêm đến thiết bị HV? → A: Họ tên đầy đủ, ảnh đại diện, hạng và Điểm xếp hạng của mọi HV của N (trước: chỉ 10 hạng đầu); vẫn 0 email, TB bài tập, TB bài thi, điểm từng mục; dữ liệu cho sân khấu không đổi (NFR-7, AC-9.1). (source: assumption — điều kiện tất yếu của yêu cầu)
- Q: Phần nào không đổi? → A: AC-7.5 (thông báo khi chưa ai có điểm, thay cho danh sách), AC-7.6 (lối vào S12 / S10), S12, S10, tab Xếp hạng của GV (T04), cách tính và xếp hạng REQ-1 – REQ-6. Phản hồi vẫn giữ trường `top` (10 hạng đầu) cho bục. (source: assumption)
