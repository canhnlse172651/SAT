---
id: 023
slug: daily-missions
title: Nhiệm vụ hằng ngày
status: implementing
branch: feat/023-daily-missions
created: 2026-11-17
updated: 2026-12-05
approved_by: canh
approved_at: 2026-12-05
reopened_reason: V26-99 performance: adaptive quality instead of still, no blur over the live canvas, 3D error after failed recovery, perf NFRs
---

# Daily Missions (Nhiệm vụ hằng ngày)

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

> **Cập nhật 2026-12-05 — V26-99 (hiệu năng khu Giải trí).** Đoạn này thắng các đoạn "Cập nhật" bên dưới khi lệch nhau; kho
> nhiệm vụ, phần thưởng, luật tính và mọi chức năng của module không đổi.
>
> - **Không làm nhòe bản đồ phía sau**: nút "Nhiệm vụ" (giọt nước của 019), bảng "Nhiệm vụ hằng ngày" và hộp "Nhiệm vụ hôm
>   nay" dùng nền bán trong suốt **pha sẵn màu** trong cùng khoảng độ đục (bảng / hộp 65 – 75 %, nút ≤ 70 % như 019 AC-16.1),
>   không còn "độ nhòe nhẹ 2 – 6 px"; quy tắc tương phản giữ nguyên; đục (≥ 95 %) khi thiết bị yêu cầu giảm độ trong suốt,
>   tăng tương phản hay bật tương phản cao (AC-4.2, AC-5.7, AC-7.1).
> - **Màn hình "Không tải được hình 3D" chỉ khi khôi phục thất bại** (019 AC-11.7, AC-11.10, AC-11.11): ngữ cảnh 3D bị mất
>   được chờ tối đa 3 giây (S26 hiện "Đang tải lại hình…" từ giây thứ 1) — trong lúc đó và khi ngữ cảnh trở lại, nút
>   "Nhiệm vụ", huy hiệu, hộp / bảng đang mở và việc "Đi tới" đang chạy giữ nguyên trạng thái (AC-4.7 mới); phần 3D không tải
>   được được thử lại (0,5 s / 1,5 s, tệp cũ sau một bản phát hành → tải lại trang một lần) dưới màn hình đang tải — nhiệm vụ
>   hiện như thường khi bản đồ hiện (AC-4.8 mới). AC-4.6 chỉ còn áp dụng khi khôi phục thất bại.
> - **Không còn chế độ "đứng yên" khi máy chậm** (019 AC-11.6 nay hạ chất lượng hình): "Đi tới" luôn cho nhân vật đi bộ, chỉ
>   đặt ngay tại đích khi thiết bị yêu cầu giảm chuyển động (AC-13.4).
> - **Ngân sách hiệu năng** của V26-99 cho S26 khi dùng nhiệm vụ (NFR-11 mới); bản đồ S26 được giữ suốt lượt ở khu Giải trí
>   (ADR-0014) — quay lại S26 không dựng lại bản đồ, nhiệm vụ vẫn được tải lại như AC-4.4.

> **Cập nhật 2026-12-04 — V26-96 (bỏ bản 2D) và V26-97 (Q6).** Đoạn này thắng các đoạn "Cập nhật" bên dưới khi lệch nhau;
> kho nhiệm vụ, phần thưởng và luật tính không đổi.
>
> - **S26 không còn bản 2D** (V26-96, chủ dự án canh): khi bản đồ 3D không chạy được, S26 chỉ hiện màn hình "Không tải được
>   hình 3D" với "Về trang chủ" của 019 — **không có nút "Nhiệm vụ", hộp hay bảng**; nhiệm vụ, tiến độ và phần thưởng giữ
>   nguyên và hiện ở lần S26 kế tiếp hiển thị được bản đồ (AC-4.6). Mọi yêu cầu về bản 2D — nút "Nhiệm vụ" nền đục, khung
>   đục "trên bản 2D", "Đi tới" cuộn tới thẻ công trình hay ghi nhận ngay việc tới cầu gỗ / chòi nghỉ mát — được bỏ (AC-4.2,
>   AC-5.7, AC-7.1, AC-13.5, AC-13.6; không đánh số lại). "Chế độ đơn giản" của trò chạy cũng bị bỏ: mô tả của "Chơi 1 lượt
>   Chạy cùng chibi" không còn nhắc tới nó (§7 #4).
> - **Yêu cầu nhận thưởng có trường lạ** (ví dụ một mã HV) bị từ chối là dữ liệu không hợp lệ, không phải "không tìm thấy"
>   (V26-97 Q6; NFR-6, AC-14.3).
> - Ghi vào spec các hành vi đã sửa sau lượt QA 2026-12-03: bảng tải lại nhiệm vụ mỗi lần mở (AC-6.3); nút "Nhiệm vụ" vẫn
>   chọn được khi danh sách "Người chơi online" đang mở (AC-7.3); sau "Nhận thưởng" tiêu điểm ở lại trong bảng (AC-15.6); nhãn
>   "Hoàn thành" ≥ 4,5 : 1 trên mọi nền bản đồ (AC-7.5); bảng rộng 420 px từ cửa sổ 1024 px (AC-7.1) và thấy đủ dòng thưởng
>   cùng "Làm mới sau …" không cần cuộn ở 390 × 844 và 1024 × 768 (NFR-8).

> **Cập nhật 2026-12-03 — kho nhiệm vụ hiện hành (V26-89, đưa vào spec ở V26-95).** Đoạn này thắng mọi đoạn "Cập nhật"
> bên dưới và phần tóm tắt V26-56 khi lệch nhau. Chủ dự án (canh, 2026-12-02) quyết định nhiệm vụ hằng ngày **mặc định chỉ
> 3 nhiệm vụ, mỗi nhiệm vụ thuộc một nhóm cố định** (bảng "Kho nhiệm vụ (V26-89)", §7):
>
> - **Nhóm "Chủ đề" (+50 xu)** — **"Hoàn thành chủ đề {X}"**: học hết mọi chặng của câu chuyện 3D của một trong **9 chủ đề**
>   giao tiếp (022) trong ngày — Nhà hàng 5 chặng, Khách sạn 5, Sân bay 4, các chủ đề khác 3. Các chủ đề được **chia như một
>   bộ bài riêng cho từng HV**: đủ 9 chủ đề, mỗi chủ đề một lần, rồi mới lặp lại; một vòng mới không bao giờ bắt đầu bằng chủ
>   đề của ngày nhiệm vụ ngay trước đó (AC-2.7).
> - **Nhóm "Hoạt động" (+40 xu)** — **"Cầu nguyện và cúng dường ở Chùa"** (1 lời cầu nguyện + 1 lần cúng dường; chỉ **"Cầu
>   nguyện ở Chùa"** khi HV có dưới 10 xu lúc chọn) hoặc **"Mua số may mắn"** (chỉ khi HV có từ 100 xu).
> - **Nhóm "Trò chơi" (+30 xu)** — **"Chơi 1 lượt Chạy cùng chibi"** hoặc **"Chơi 1 lượt AI là triệu phú"** (chỉ khi HV chơi
>   được AI là triệu phú).
> - Nhóm "Hoạt động" và nhóm "Trò chơi" không giao cùng một hoạt động 3 ngày nhiệm vụ liên tiếp khi hoạt động kia cũng đủ
>   điều kiện (AC-2.8). Thưởng "Hoàn thành cả 3 nhiệm vụ" vẫn +50 xu (≤ 170 xu / ngày).
> - Kho cũ (cầu gỗ, chòi nghỉ mát, mặc thử, trả lời đúng 10 / 20 câu trong Chạy cùng chibi, 5 câu trong AI là triệu phú,
>   "Hoàn thành chủ đề Nhà hàng" nhóm "Khó", nhiệm vụ Phố giao tiếp "Vừa" / "Khó") **không còn được giao**; nhiệm vụ đã giao
>   trước đó giữ luật, mục tiêu và phần thưởng của nó trong ngày được giao (AC-3.7).
> - Hệ thống ghi nhận thêm: lời cầu nguyện được lưu và lần cúng dường được trừ xu ở Chùa (024), lần mua số may mắn (021), lượt
>   AI là triệu phú kết thúc (018) (AC-3.8); thông báo hoàn thành hiện cả trên S32 và S28 (AC-12.1).
> - Bảng "Nhiệm vụ hằng ngày" và hộp "Nhiệm vụ hôm nay" mang **kiểu bảng chat của 020** — khung tối mờ ≈ 70 % với độ nhòe
>   nhẹ trên bản đồ 3D, đục khi thiết bị yêu cầu giảm độ trong suốt (bản 2D bỏ 2026-12-04, V26-96), nút tròn "Đóng", nút xanh lá sáng "Nhận
>   thưởng" / "Xem nhiệm vụ" — với **dòng như menu "Chỉ đường"** của 019: ô biểu tượng 44 px cho mỗi nhóm, một khối bo tròn,
>   đường phân cách mảnh (AC-5.7, AC-7.1, AC-7.5).

> **Cập nhật 2026-11-30 — kho nhiệm vụ trước V26-89 (V26-62 – V26-64; lịch sử).** Đoạn này thắng đoạn 2026-11-29 ngay dưới khi lệch
> nhau. Module 022 đã đổi theo ba quyết định của chủ dự án (canh): câu chuyện **Khách sạn có 5 chặng** (V26-62), **mọi chủ đề
> 2 – 8 đã chuyển** sang câu chuyện 3D (V26-63), và **"Sân bay" thành chủ đề 9** với câu chuyện 4 chặng, chủ đề 8 đổi tên
> thành "Ga tàu" (V26-64). Theo đó:
>
> - **Nhiệm vụ Phố giao tiếp "Vừa"** (#7, +40 xu) chọn đều **một trong 8 chủ đề 2 – 9** và luôn là **"Hoàn thành chủ đề
>   {X}"**, mục tiêu bằng số chặng của câu chuyện: **Khách sạn 5, Sân bay 4, chủ đề khác 3**. Dạng "Học tình huống «…» ở {X}"
>   không còn được giao (không còn chủ đề chưa chuyển).
> - **Nhiệm vụ Phố giao tiếp "Khó"** (#11, một tình huống HSK 3) **không còn được giao**.
> - **"Đi tới"**: "Hoàn thành chủ đề Sân bay" → cửa "Sân bay"; "Hoàn thành chủ đề Ga tàu" và nhiệm vụ tình huống đã giao của chủ
>   đề 8 → cửa "Ga tàu".
> - Kho đang giao 9 nhiệm vụ có thể được chọn; **17 tổ hợp hợp lệ** khi mọi nhiệm vụ đủ điều kiện, 10 khi thiếu điều kiện
>   của AI là triệu phú, 3 khi thiếu cả điều kiện của Chạy cùng chibi. Nhiệm vụ đã giao theo kho cũ vẫn tính và nhận
>   thưởng được trong ngày được giao (AC-3.7).

> **Cập nhật 2026-11-29 — kho nhiệm vụ hiện hành (V26-59, V26-60, V26-61).** Các đoạn dưới giữ lịch sử của V26-56; khi lệch
> nhau, đoạn này và bảng "Kho nhiệm vụ" (§7) là chuẩn. Module 022 đã đổi: chủ đề 2 – 8 học từng tình huống với trạng thái
> "Hôm nay" (V26-59); Nhà hàng là câu chuyện 5 chặng, đếm số chặng học trong ngày (V26-60); từ V26-61 từng chủ đề 2 – 8 được
> chuyển sang câu chuyện 3D 3 chặng như Nhà hàng (Khách sạn trước). Kho nhiệm vụ theo đó:
>
> - **"Hoàn thành chủ đề Nhà hàng"** ("Khó", +50 xu, mục tiêu 5) thay cho "Vào Nhà hàng và gọi món" và "Hoàn thành 2 chặng ở
>   Nhà hàng": mỗi chặng học xong trong ngày được tính một lần, xong khi đủ 5 chặng trong cùng ngày (V26-60).
> - **Nhiệm vụ Phố giao tiếp "Vừa"** (+40 xu) có nội dung **cố định lúc chọn**: chọn đều một chủ đề 2 – 8 — chủ đề đã chuyển
>   sang câu chuyện 3D → **"Hoàn thành chủ đề {X}"** (học hết 3 chặng trong ngày, V26-61); chủ đề chưa chuyển → **"Học tình
>   huống «…» ở {X}"** (một tình huống HSK 1 – 2, V26-59). Nhiệm vụ Phố giao tiếp **"Khó"** (+50 xu, một tình huống HSK 3)
>   chỉ còn khi có chủ đề chưa chuyển có tình huống HSK 3; khi cả 7 chủ đề đã chuyển, nó không còn được giao.
> - Kho đang giao 10 nhiệm vụ; 20 tổ hợp hợp lệ khi mọi nhiệm vụ đủ điều kiện (17 khi cả 7 chủ đề 2 – 8 đã chuyển).
>   Nhiệm vụ đã giao theo kho cũ vẫn tính và nhận thưởng được trong ngày được giao (AC-3.7).

Bản đồ thành phố S26 (019) đã có nhiều hoạt động cho Học viên (HV): trò chạy "Chạy cùng chibi" và Cửa hàng (017), AI là
triệu phú (018), Cửa hàng số may mắn (021), câu chuyện Nhà hàng và Phố giao tiếp (022). Nhưng không có gì gợi ý HV nên
làm gì mỗi ngày hay kéo HV quay lại các phần học giao tiếp. Chủ dự án (canh, 2026-11-17) yêu cầu, nguyên văn: «giờ làm
thêm chức năng nhiệm vụ hằng ngày , thì sẽ có thông báo và có list danh sách nhiệm vụ hằng ngày liên quan đến các hoạt
động trong thành phố để được thưởng là xu , ví dụ là đi đến nhà hàng gọi món , chơi game ai là Triệu phú và trả lời
đúng 5 câu ... và ran dom các hoạt động ngẫu nhiên khi vào mỗi ngày».

Module 023 định nghĩa **Nhiệm vụ hằng ngày** trong khu Tự học / Giải trí (chỉ HV, không phụ thuộc lớp). Mỗi ngày (giờ
Việt Nam, làm mới lúc 00:00) mỗi HV nhận **3 nhiệm vụ ngẫu nhiên của riêng mình** từ một kho cố định 11 nhiệm vụ về các
hoạt động trong thành phố — **1 "Dễ" +30 xu, 1 "Vừa" +40 xu, 1 "Khó" +50 xu**, thuộc 3 hoạt động khác nhau — và **+50 xu
khi xong cả 3** (tối đa 170 xu mỗi ngày). Kho có cả hai ví dụ của chủ dự án: **"Vào Nhà hàng và gọi món"** và **"Trả lời
đúng 5 câu trong AI là triệu phú"**. Trên S26: lần đầu mở bản đồ mỗi ngày hiện hộp **"Nhiệm vụ hôm nay"**; một nút tròn
**"Nhiệm vụ"** có huy hiệu mở bảng danh sách (tiến độ "{a}/{b}", "+{x} xu", "Đi tới" đưa nhân vật tới nơi làm nhiệm vụ);
xong một nhiệm vụ thì một **thông báo ngắn** hiện ngay trên màn hình của hoạt động. Xu chỉ vào ví khi HV chọn **"Nhận
thưởng"**; phần thưởng **chưa nhận trước 00:00 sẽ mất**. Xu nhiệm vụ **không tính vào giới hạn 300 xu mỗi ngày** của trò
chạy, mỗi phần thưởng được cộng đúng một lần. Nhiệm vụ, tiến độ và phần thưởng là dữ liệu riêng của HV — Giáo viên (GV)
không thấy, không cấu hình gì, không vào xếp hạng (008), dashboard (009) hay thành phố trực tuyến (020). Không có mã màn
hình mới: nút, hộp và bảng nằm trên S26.

## 2. Goals & Success Metrics

| Goal | Metric | Target |
|------|--------|--------|
| HV biết nên làm gì mỗi ngày trong thành phố | Tỷ lệ HV mở S26 trong một tuần cũng mở bảng "Nhiệm vụ hằng ngày" ít nhất một lần trong tuần đó, đo 30 ngày sau phát hành | ≥ 60% |
| Nhiệm vụ được làm | Trung bình số nhiệm vụ "Hoàn thành" mỗi HV-ngày có mở S26, đo 30 ngày sau phát hành | ≥ 1,5 / 3 |
| Phần thưởng được nhận | Tỷ lệ nhiệm vụ "Hoàn thành" được nhận thưởng trước 00:00 của cùng ngày, đo 30 ngày sau phát hành | ≥ 85% |
| Học giao tiếp nhiều hơn | Số chặng Nhà hàng + tình huống Phố giao tiếp (022) hoàn thành mỗi HV mỗi tuần, 4 tuần sau so với 4 tuần trước phát hành | tăng ≥ 30% |
| Luật dễ hiểu | Trong kiểm thử khả dụng, tỷ lệ HV trả lời đúng "Xu vào ví khi nào?" và "Phần thưởng chưa nhận thì sao?" ngay sau khi xem hộp "Nhiệm vụ hôm nay" | ≥ 9/10 HV |
| Ví xu đúng | Số lần cộng một phần thưởng hai lần, cộng phần thưởng của ngày đã qua, số dư âm, hay HV-ngày nhận hơn 170 xu từ nhiệm vụ | 0 (AC-9.4, AC-10.1, AC-10.2, NFR-3, NFR-4) |
| Theo dõi kinh tế xu | Trung bình và trung vị xu từ nhiệm vụ mỗi HV-ngày có mở S26, báo cáo cho người duyệt hằng tuần trong 8 tuần đầu | được báo cáo 8/8 tuần; mọi HV-ngày ≤ 170 xu |
| Riêng tư | Số trường nhiệm vụ, tiến độ hay phần thưởng của một HV gửi tới thiết bị của HV khác hoặc GV | 0 (NFR-9) |

## 3. Actors & Context

- **Học viên (HV)** — mọi HV đã kích hoạt, không bị khóa của workspace (001), không cần thuộc lớp nào (V14-1, V15). Dùng
  điện thoại là chính (360 – 430 px, cầm dọc), trên máy tính dùng chuột hoặc bàn phím. Đã có ví xu và "Lịch sử xu"
  (017), bản đồ S26 với nhân vật đi bộ và menu "Chỉ đường" (019), thành phố trực tuyến (020), Cửa hàng số may mắn (021),
  Phố giao tiếp và câu chuyện Nhà hàng (022). Hôm nay HV tự chọn hoạt động, không có gợi ý hay phần thưởng theo ngày.
- **Giáo viên (GV)** — chủ workspace (D1). **Không dùng, không thấy và không cấu hình** Nhiệm vụ hằng ngày (như mọi phần
  Tự học, V15): không có màn hình GV, không đổi kho nhiệm vụ, phần thưởng, số nhiệm vụ hay mục tiêu.
- **Hệ thống** — chọn 3 nhiệm vụ mỗi ngày cho mỗi HV, ghi nhận hoạt động của HV và tính tiến độ, cộng xu khi HV nhận
  thưởng trên ví của 017, kết thúc nhiệm vụ của ngày lúc 00:00 giờ Việt Nam.
- **Module 017 / 018 / 021 / 022 / 024** — sở hữu các hoạt động (lượt chạy, Cửa hàng, lượt AI là triệu phú, lần mua số may
  mắn, chặng và tình huống giao tiếp, lời cầu nguyện và lần cúng dường ở Chùa — 024 từ V26-89) và cách chúng được ghi nhận; 023 chỉ đếm các hoạt động đã được các module đó ghi nhận (REQ-3), không đổi
  luật của chúng. Module 017 sở hữu ví, giao dịch và "Lịch sử xu"; 023 cộng xu trên cùng ví theo REQ-8, REQ-9, REQ-11.
- **Module 019 / 020** — sở hữu S26 (bản đồ, nhân vật đi bộ, nút tròn, "Chỉ đường", màn hình "Không tải được hình 3D" khi
  3D không chạy được và khôi phục thất bại — bản 2D bỏ 2026-12-04, V26-96; khôi phục ngữ cảnh 3D, thử lại phần 3D 2026-12-05,
  V26-99) và các bảng / hộp của thành
  phố trực tuyến; 023 thêm một nút tròn, một hộp và một bảng theo REQ-4 – REQ-7 (tác động ở §10).

## 4. User Stories

> V26-60 / V26-61: tên nhiệm vụ trong các câu chuyện dưới là của kho V26-56. Theo kho hiện hành (§7): "Vào Nhà hàng và gọi
> món" / "Hoàn thành 2 chặng ở Nhà hàng" → "Hoàn thành chủ đề Nhà hàng" (5 chặng trong ngày); "Học 1 / 2 tình huống ở Phố
> giao tiếp" → nhiệm vụ Phố giao tiếp cố định lúc chọn ("Hoàn thành chủ đề {X}" hoặc "Học tình huống «…» ở {X}"). US-9 mới.
> V26-62 – V26-64: mọi chủ đề đã chuyển — nhiệm vụ Phố giao tiếp luôn là "Hoàn thành chủ đề {X}" của một trong 8 chủ đề 2 – 9;
> trong US-9, "Hoàn thành chủ đề Khách sạn" có mục tiêu 5 ("0/5" … "5/5") và phần "Học tình huống «Đổi tiền» …" chỉ còn là
> nhiệm vụ đã giao theo kho cũ (AC-3.7). US-10 mới.
> V26-89 (2026-12-02): kho đổi thành 3 nhóm "Chủ đề" / "Hoạt động" / "Trò chơi" (§7). Trong US-1 – US-10, tên nhiệm vụ và
> nhãn "Dễ" / "Vừa" / "Khó" là của kho cũ — nay chỉ còn là nhiệm vụ đã giao trước V26-89 (AC-3.7); nhãn hiện hành là nhãn
> nhóm. "Hoàn thành chủ đề {X}" (US-9, US-10) nay thuộc nhóm "Chủ đề" +50 xu, chọn trong 9 chủ đề. US-11 mới.

- US-1 (P1): Là HV, tôi muốn thấy 3 nhiệm vụ của hôm nay ngay khi mở bản đồ và xem lại bất cứ lúc nào, để biết hôm nay
  làm gì trong thành phố để nhận xu.
  - Why this priority: là lõi của yêu cầu ("có thông báo và có list danh sách nhiệm vụ hằng ngày").
  - Independent test: 07:30 ngày 18/11/2026, HV Trần Minh Anh (120 xu) mở S26 lần đầu trong ngày → hộp "Nhiệm vụ hôm
    nay": "Hôm nay · 18/11/2026", "Dễ · Dạo qua cầu gỗ · +30 xu · 0/1", "Vừa · Vào Nhà hàng và gọi món · +40 xu · 0/1",
    "Khó · Trả lời đúng 5 câu trong AI là triệu phú · +50 xu · 0/5", "Hoàn thành cả 3 nhiệm vụ: +50 xu" → "Để sau" →
    nút "Nhiệm vụ" có chấm nhỏ → mở S26 trên máy tính → không có hộp; chọn "Nhiệm vụ" → bảng "Nhiệm vụ hằng ngày" cùng 3
    nhiệm vụ, "Làm mới sau 16 giờ 29 phút".
- US-2 (P1): Là HV, tôi muốn tiến độ được tính tự động khi tôi làm các hoạt động trong thành phố, ở bất kỳ màn hình nào.
  - Why this priority: không tính tiến độ thì nhiệm vụ vô nghĩa.
  - Independent test: tiếp US-1 — chạm cầu gỗ, nhân vật đi qua cầu → "Dạo qua cầu gỗ" "Hoàn thành", huy hiệu "1"; vào
    Nhà hàng (S31), học xong chặng 1 → "Vào Nhà hàng và gọi món" "1/1"; AI là triệu phú cược 10 xu, đúng 3 câu rồi thua →
    "3/5"; lượt thứ hai cược 10 xu, đúng thêm 2 câu → "5/5", dòng thưởng "3/3", huy hiệu "4"; lượt chạy kết thúc sau
    00:00 ngày 19/11 không tính cho ngày 18/11.
- US-3 (P1): Là HV, tôi muốn chọn "Nhận thưởng" để xu vào ví và nhận thêm thưởng khi xong cả 3 nhiệm vụ.
  - Why this priority: phần thưởng xu là lý do làm nhiệm vụ; chủ dự án chọn nhận bằng tay.
  - Independent test: tiếp US-2 (số dư 100 xu) → "Nhận thưởng" của 3 nhiệm vụ → "+30 xu đã được cộng vào ví.", "+40 xu
    …", "+50 xu …" → "Nhận thưởng" ở "Hoàn thành cả 3 nhiệm vụ" → "+50 xu đã được cộng vào ví." → "Số dư" 270 xu, mọi
    dòng "Đã nhận", không còn huy hiệu; "Lịch sử xu" có "Nhiệm vụ hằng ngày: Dạo qua cầu gỗ +30 xu", "… Vào Nhà hàng và
    gọi món +40 xu", "… Trả lời đúng 5 câu trong AI là triệu phú +50 xu", "Thưởng hoàn thành 3 nhiệm vụ +50 xu"; "Hôm nay:
    {x}/300 xu" của trò chạy không đổi.
- US-4 (P1): Là HV, tôi muốn ví xu luôn đúng — mỗi phần thưởng chỉ cộng một lần, kể cả khi bấm nhiều lần hay dùng hai
  thiết bị — và biết rõ phần thưởng hết hạn lúc 00:00.
  - Why this priority: xu là tài sản của HV; GV không có công cụ sửa ví.
  - Independent test: Minh Anh mở bảng trên điện thoại và máy tính, cùng chọn "Nhận thưởng" của "Dạo qua cầu gỗ" → đúng
    một giao dịch +30 xu, máy kia "Phần thưởng này đã được nhận."; 23:59:59 chọn "Nhận thưởng" của nhiệm vụ "Vừa", yêu
    cầu tới hệ thống 00:00:01 → "Đã sang ngày mới. Phần thưởng của ngày 18/11/2026 không còn nhận được.", không cộng xu,
    bảng hiện 3 nhiệm vụ của ngày 19/11/2026.
- US-5 (P1): Là HV, tôi muốn nhiệm vụ và phần thưởng của tôi là riêng tư và không ảnh hưởng điểm lớp.
  - Why this priority: quy tắc Tự học (V15) và cô lập workspace (D1).
  - Independent test: Thu Hà (cùng workspace) đang ở thành phố cùng Minh Anh → thấy nhân vật của Minh Anh nhưng không
    thấy huy hiệu, thông báo hay nhiệm vụ của Minh Anh; 3 nhiệm vụ của Thu Hà khác ("Mặc thử 3 món ở Cửa hàng", "Học 1
    tình huống ở Phố giao tiếp", "Hoàn thành 2 chặng ở Nhà hàng"); GV mở T01, T04, T11, T15, T23 – T28 → không có gì về
    nhiệm vụ; yêu cầu xem nhiệm vụ của Minh Anh từ phiên GV → như A05.
- US-6 (P2): Là HV, tôi muốn được báo ngay khi vừa xong một nhiệm vụ, trên chính màn hình tôi đang chơi hay học.
  - Why this priority: chủ dự án muốn "thông báo nhỏ khi xong nhiệm vụ"; huy hiệu và bảng đã đủ để nhận thưởng.
  - Independent test: Minh Anh có "Chơi 1 lượt Chạy cùng chibi" → chơi một lượt, trả lời 10 câu (Chế độ đơn giản bỏ
    2026-12-04, V26-96) → bảng "Kết thúc lượt" và
    trong ≤ 3 giây thông báo "Hoàn thành nhiệm vụ "Chơi 1 lượt Chạy cùng chibi"! Mở Nhiệm vụ trên bản đồ để nhận +30
    xu." ở cạnh trên, không che "Chơi lại", tự ẩn sau 6 giây.
- US-7 (P2): Là HV, tôi muốn chọn "Đi tới" để nhân vật tự đi tới nơi làm nhiệm vụ.
  - Why this priority: tiện; HV vẫn tự tìm được nơi đó bằng "Chỉ đường" hay chạm bản đồ.
  - Independent test: "Nhiệm vụ" → "Đi tới" của "Vào Nhà hàng và gọi món" → bảng đóng, nhân vật đi tới cửa Nhà hàng,
    công trình được làm nổi bật, tới nơi quay về phía cửa, S31 không mở; chạm "Nhà hàng" → S31 mở ngay.
- US-8 (P2): Là HV dùng bàn phím hay trình đọc màn hình, tôi muốn dùng đủ nhiệm vụ (Sửa 2026-12-04, V26-96: "hay thiết
  bị không có 3D" bỏ — S26 không còn bản 2D).
  - Why this priority: không loại HV nào khỏi tính năng.
  - Independent test: Tab tới "Nhiệm vụ" → Enter → tiêu điểm ở tiêu đề "Nhiệm vụ hằng ngày", trình đọc đọc "Dễ, Dạo qua
    cầu gỗ, 0 trên 1, cộng 30 xu, Đang làm"; Enter trên "Nhận thưởng" của một nhiệm vụ "Hoàn thành" → tiêu điểm sang nút kế
    tiếp trong bảng; Esc → bảng đóng, tiêu điểm về "Nhiệm vụ". (Phần "bản 2D của S26: "Đi tới" → "Bạn đã tới Hồ và cầu gỗ.""
    bỏ 2026-12-04, V26-96.)

- US-9 (P1): Là HV, tôi muốn nhiệm vụ học giao tiếp nói rõ chủ đề nào và — như Nhà hàng — đòi học hết chủ đề đó trong
  ngày, để biết phải vào đâu và học bao nhiêu (V26-60, V26-61).
  - Why this priority: lựa chọn 3 của chủ dự án ở V26-61 («nhiệm vụ hằng ngày như nhà hàng … hoàn thành chủ đề»).
  - Independent test (Khách sạn đã chuyển, các chủ đề khác chưa): Minh Anh được giao "Vừa · Hoàn thành chủ đề Khách sạn ·
    +40 xu · 0/3" → "Đi tới" → nhân vật đi tới cửa "Khách sạn", không mở gì → chạm → S31 → học xong chặng 1 → "1/3" → rời,
    học tiếp chặng 2 – 3 trên máy tính → "3/3", thông báo "Hoàn thành nhiệm vụ "Hoàn thành chủ đề Khách sạn"! …" trên S31;
    hôm khác được giao "Vừa · Học tình huống «Đổi tiền» ở Ngân hàng & bưu điện · 0/1" → học xong "Gửi bưu kiện" → vẫn 0/1 →
    học xong "Đổi tiền" → "1/1"; "Khó · Hoàn thành chủ đề Nhà hàng · 0/5": học chặng 1 – 3 tối hôm đó → "3/5"; qua 00:00
    nhiệm vụ mới, S31 Nhà hàng bắt đầu lại từ chặng 1.
- US-10 (P2): Là HV, tôi muốn nhiệm vụ học giao tiếp có thể đưa tôi tới sân bay hay ga tàu ở ngoại ô, mỗi nơi là một chủ đề
  riêng với số chặng của nó, để luyện cả những câu khi đi máy bay hay tàu (V26-64).
  - Why this priority: V26-64 tách sân bay thành chủ đề 9; nhiệm vụ phải chỉ đúng nơi và đúng số chặng.
  - Independent test: Minh Anh được giao "Vừa · Hoàn thành chủ đề Sân bay · +40 xu · 0/4" (mô tả "Vào Sân bay ở ngoại ô và học
    hết 4 chặng của câu chuyện trong hôm nay. …") → "Đi tới" → nhân vật đi theo con đường xuyên rừng tới cửa "Sân bay", không
    mở gì → chạm → S31 "Sân bay" → học xong chặng 1 – 4 → "4/4", "Hoàn thành", thông báo trên S31; học câu chuyện Ga tàu cùng
    ngày không làm tăng nhiệm vụ này; hôm khác được giao "Hoàn thành chủ đề Ga tàu · 0/3" → "Đi tới" → cửa "Ga tàu".
- US-11 (P1): Là HV, tôi muốn mỗi ngày có đúng một nhiệm vụ học một chủ đề giao tiếp, một hoạt động trong thành phố và một
  trò chơi, và không bị giao mãi một chủ đề hay một hoạt động, để ngày nào cũng có việc mới (V26-89).
  - Why this priority: quyết định V26-89 của chủ dự án («3 nhiệm vụ thôi … thuật toán random phải đảm bảo là không bị vào một
    chủ đề hoài»).
  - Independent test: 03/12/2026, Minh Anh (250 xu, Kho tự học đủ từ) mở S26 → hộp "Nhiệm vụ hôm nay": "Chủ đề · Hoàn thành
    chủ đề Khách sạn · +50 xu · 0/5", "Hoạt động · Cầu nguyện và cúng dường ở Chùa · +40 xu · 0/2", "Trò chơi · Chơi 1 lượt
    AI là triệu phú · +30 xu · 0/1", mỗi dòng có ô biểu tượng của nhóm, khung tối mờ thấy bản đồ phía sau → vào Chùa, gửi một
    lời cầu nguyện → "1/2"; cúng dường 10 xu → "2/2", thông báo "Hoàn thành nhiệm vụ "Cầu nguyện và cúng dường ở Chùa"! Mở
    Nhiệm vụ trên bản đồ để nhận +40 xu." trên S32 → chơi một lượt AI là triệu phú, thua ở câu 4 → "Trò chơi" "Hoàn thành";
    9 ngày nhiệm vụ liên tiếp sau đó nhóm "Chủ đề" lần lượt là 9 chủ đề khác nhau, ngày thứ 10 khác chủ đề ngày thứ 9; nhóm
    "Hoạt động" không là Chùa 3 ngày liền; HV có 5 xu lúc chọn → "Cầu nguyện ở Chùa · 0/1", không có "Mua số may mắn".

## 5. Functional Requirements

### REQ-1: Access and scope — Quyền truy cập và phạm vi

<!-- Story: US-1, US-5 · Priority: P1 · Screens: S26, A01, A05 -->

- AC-1.1: THE SYSTEM SHALL cung cấp Nhiệm vụ hằng ngày với cùng chức năng cho mọi tài khoản HV đã kích hoạt và không bị khóa của workspace, không đòi hỏi thuộc lớp nào và không phụ thuộc lớp, giáo trình hay trạng thái lớp.
- AC-1.2: THE SYSTEM SHALL hiển thị Nhiệm vụ hằng ngày chỉ qua nút "Nhiệm vụ", hộp "Nhiệm vụ hôm nay" và bảng "Nhiệm vụ hằng ngày" trên S26 "Giải trí" (019) cùng thông báo hoàn thành của REQ-12 trên màn hình của hoạt động, không thêm mã màn hình, mục thanh tab hay mục thanh bên nào.
- AC-1.3: IF tài khoản GV tìm cách xem hay thao tác nhiệm vụ, tiến độ hay phần thưởng (kể cả qua đường dẫn trực tiếp hay yêu cầu tự tạo) THEN THE SYSTEM SHALL không thực hiện, trả lời như A05 "Không tìm thấy nội dung bạn yêu cầu." và không hiển thị nhiệm vụ, tiến độ hay phần thưởng nào.
- AC-1.4: IF người chưa đăng nhập tìm cách xem hay thao tác Nhiệm vụ hằng ngày THEN THE SYSTEM SHALL không thực hiện và xử lý như S26 khi chưa đăng nhập — chuyển đến A01 và, sau khi đăng nhập thành công bằng tài khoản HV, mở lại S26.

### REQ-2: Daily set of three missions — Bộ 3 nhiệm vụ mỗi ngày

<!-- Story: US-1, US-2, US-9, US-11 · Priority: P1 · Screens: S26 · Sửa 2026-11-29 (V26-60, V26-61): AC-2.3; mới AC-2.6 — nội dung nhiệm vụ Phố giao tiếp cố định lúc chọn · Sửa 2026-11-30 (V26-62 – V26-64): AC-2.3, AC-2.6 — 8 chủ đề 2 – 9, mục tiêu theo số chặng, #11 không còn được giao · Sửa 2026-12-03 (V26-89, V26-95): AC-2.1, AC-2.2, AC-2.3, AC-2.6 — 3 nhóm "Chủ đề" / "Hoạt động" / "Trò chơi"; mới AC-2.7 (chia chủ đề như bộ bài), AC-2.8 (không 3 ngày liền) thay cho quy tắc mọi tổ hợp như nhau -->

- AC-2.1: THE SYSTEM SHALL giao cho mỗi HV, mỗi ngày theo giờ Việt Nam (00:00:00 – 23:59:59), đúng 3 nhiệm vụ của bảng "Kho nhiệm vụ (V26-89)" (§7), mỗi nhóm đúng một nhiệm vụ — nhóm "Chủ đề" (+50 xu), nhóm "Hoạt động" (+40 xu) và nhóm "Trò chơi" (+30 xu) (Sửa 2026-12-03, V26-89; trước đó: 1 "Dễ" +30 xu, 1 "Vừa" +40 xu, 1 "Khó" +50 xu thuộc 3 hoạt động khác nhau).
- AC-2.2: WHEN hệ thống cần tới nhiệm vụ của một HV trong một ngày lần đầu tiên — HV mở S26, hoặc hệ thống ghi nhận cho HV một hoạt động của bảng "Kho nhiệm vụ (V26-89)" — THE SYSTEM SHALL chọn ngẫu nhiên 3 nhiệm vụ của ngày đó theo AC-2.1, AC-2.3, AC-2.7 và AC-2.8, độc lập với nhiệm vụ của HV khác (Sửa 2026-12-03, V26-89; trước đó: mọi tổ hợp hợp lệ có khả năng như nhau, độc lập với nhiệm vụ của các ngày trước).
- AC-2.3: THE SYSTEM SHALL chỉ chọn một nhiệm vụ khi nó thỏa cột "Được chọn khi" của bảng "Kho nhiệm vụ (V26-89)" (§7) tại thời điểm chọn — nhóm "Hoạt động": "Cầu nguyện và cúng dường ở Chùa" khi số dư ví của HV từ 10 xu trở lên, "Cầu nguyện ở Chùa" thay cho nó khi số dư dưới 10 xu, "Mua số may mắn" chỉ khi số dư từ 100 xu trở lên; nhóm "Trò chơi": "Chơi 1 lượt Chạy cùng chibi" khi ít nhất một cấp HSK có từ 10 mục từ vựng "Đã xuất bản" trong Kho tự học của workspace (017 AC-2.2) hoặc khi không nhiệm vụ trò chơi nào đủ điều kiện, "Chơi 1 lượt AI là triệu phú" chỉ khi số dư từ 10 xu trở lên và ít nhất một cấp HSK có từ 20 mục từ vựng "Đã xuất bản" (018 AC-3.2, AC-3.6) —, và không bao giờ chọn nhiệm vụ của kho trước V26-89 (#1 – #3, #5 – #11) (Sửa 2026-12-03, V26-89; trước đó: điều kiện của #4 – #11, #6 thôi giao).
- AC-2.4: THE SYSTEM SHALL giữ nguyên 3 nhiệm vụ đã chọn của một HV trong cả ngày đó — kể cả khi điều kiện của AC-2.3 thay đổi trong ngày —, hiển thị cùng 3 nhiệm vụ, tiến độ và trạng thái trên mọi thiết bị của HV từ lần mở hoặc tải lại kế tiếp của S26, và không cung cấp cho HV hay GV cách đổi, chọn lại, bỏ hay thêm nhiệm vụ hay đổi mục tiêu, phần thưởng hay số nhiệm vụ.
- AC-2.5: WHEN tới 00:00:00 giờ Việt Nam theo thời gian của hệ thống THE SYSTEM SHALL kết thúc 3 nhiệm vụ của ngày vừa qua — không chuyển tiến độ hay phần thưởng chưa nhận sang ngày mới và không cho nhận chúng nữa — và giao nhiệm vụ của ngày mới theo AC-2.2.
- AC-2.6: WHEN nhiệm vụ nhóm "Chủ đề" (#12) được chọn cho một ngày THE SYSTEM SHALL cố định ngay lúc chọn chủ đề của nó theo AC-2.7 cùng tên "Hoàn thành chủ đề {tên chủ đề}", mô tả (§7 #12), mục tiêu bằng số chặng của câu chuyện 3D của chủ đề đó (Nhà hàng 5, Khách sạn 5, Sân bay 4, các chủ đề khác 3 — 022 AC-14.1) và điểm "Đi tới" là cửa công trình của chủ đề, giữ nguyên chúng cả ngày trên mọi thiết bị; nhiệm vụ Phố giao tiếp #7 hay #11 đã được chọn trước V26-89 giữ nguyên nội dung đã cố định lúc chọn của nó (Sửa 2026-12-03, V26-89; trước đó: #7 "Vừa" chọn đều trong 8 chủ đề 2 – 9, #11 "Khó" một tình huống HSK 3 của chủ đề chưa chuyển).
- AC-2.7: WHEN chọn nhiệm vụ nhóm "Chủ đề" của một ngày THE SYSTEM SHALL chọn chủ đề như chia một bộ bài riêng cho HV — chọn đều trong các chủ đề của 9 chủ đề (022) chưa được chọn trong vòng hiện tại của HV; khi vòng hiện tại đã đủ 9 chủ đề hoặc HV chưa có vòng nào, bắt đầu vòng mới với cả 9 chủ đề trừ chủ đề của nhiệm vụ nhóm "Chủ đề" ở ngày nhiệm vụ gần nhất trước đó của HV (nếu có) — và lưu vòng cùng ngày nhiệm vụ đó, sao cho trong mỗi vòng 9 ngày nhiệm vụ liên tiếp mỗi chủ đề được chọn đúng một lần và không chủ đề nào được chọn ở hai ngày nhiệm vụ liên tiếp của HV (mới 2026-12-03, V26-89).
- AC-2.8: WHEN chọn nhiệm vụ nhóm "Hoạt động" hoặc nhóm "Trò chơi" của một ngày THE SYSTEM SHALL chọn đều trong các nhiệm vụ của nhóm đó thỏa AC-2.3, trừ khi ở cả hai ngày nhiệm vụ gần nhất trước đó của HV nhóm đó là nhiệm vụ của cùng một hoạt động (cột "Hoạt động" của §7 — "Cầu nguyện và cúng dường ở Chùa" và "Cầu nguyện ở Chùa" cùng là hoạt động Chùa) mà nhóm còn nhiệm vụ đủ điều kiện của hoạt động khác — khi đó chỉ chọn trong các nhiệm vụ của hoạt động khác —, sao cho không hoạt động nào của nhóm được giao 3 ngày nhiệm vụ liên tiếp khi hoạt động khác của nhóm cũng đủ điều kiện (mới 2026-12-03, V26-89).

### REQ-3: Counting progress — Tính tiến độ

<!-- Story: US-2, US-9, US-11 · Priority: P1 · Screens: S26, S23, S24, S25, S28, S30, S31, S32 · Sửa 2026-11-29 (V26-60, V26-61): AC-3.3; mới AC-3.6, AC-3.7 — đếm chặng trong ngày, nhiệm vụ đã giao theo kho cũ · Sửa 2026-11-30 (V26-62 – V26-64): AC-3.6 — chủ đề 2 – 9; AC-3.7 — chặng có nguồn là tình huống đó · Sửa 2026-12-03 (V26-89, V26-95): AC-3.3, AC-3.6, AC-3.7; mới AC-3.8 — Chùa (024), số may mắn (021), lượt AI là triệu phú (018) -->

- AC-3.1: WHEN hệ thống ghi nhận cho HV một hoạt động thỏa cột "Tính tiến độ" của một trong 3 nhiệm vụ của ngày (§7) THE SYSTEM SHALL tăng tiến độ {a} của nhiệm vụ đó đúng như cột đó quy định, không vượt quá mục tiêu {b} của nhiệm vụ.
- AC-3.2: THE SYSTEM SHALL tính cho nhiệm vụ của một ngày mọi hoạt động hệ thống ghi nhận từ 00:00:00 tới 23:59:59 của ngày đó theo giờ Việt Nam — kể cả hoạt động ghi nhận trước khi HV mở S26 hay thấy nhiệm vụ lần đầu trong ngày — theo thời điểm hệ thống ghi nhận chứ không theo đồng hồ của thiết bị, và không tính hoạt động ghi nhận ở ngày khác.
- AC-3.3: THE SYSTEM SHALL không tính vào tiến độ hoạt động mà module của nó không ghi nhận — lượt chạy bỏ dở hay có kết quả bị từ chối (017 AC-6.7, AC-7.6, AC-7.9, AC-7.11), câu chấm sai hay được bỏ qua trong AI là triệu phú (018), tình huống hay chặng rời đi trước câu cuối (022 AC-10.2, AC-19.3), chặng của một lần đi bắt đầu từ ngày trước mà 022 từ chối (022 AC-19.8), lời cầu nguyện hay lần cúng dường mà 024 từ chối hoặc là yêu cầu gửi lại đã được ghi nhận, lần mua số may mắn mà 021 từ chối hoặc là yêu cầu gửi lại, lượt AI là triệu phú chưa kết thúc (V26-89) — và không tính một hoạt động cho nhiệm vụ không có trong 3 nhiệm vụ của ngày.
- AC-3.4: THE SYSTEM SHALL tính tiến độ độc lập với xu — kể cả khi HV đã nhận đủ giới hạn 300 xu của trò chạy trong ngày (017 AC-7.4), khi lượt AI là triệu phú thua sau đó, và với hoạt động không có xu (022) — và không bao giờ giảm tiến độ đã ghi nhận trong ngày.
- AC-3.5: WHEN tiến độ {a} của một nhiệm vụ đạt mục tiêu {b} THE SYSTEM SHALL đánh dấu nhiệm vụ đó "Hoàn thành" và cho nhận phần thưởng của nó theo REQ-8, kể cả khi HV không mở S26 lúc đó.
- AC-3.6: WHEN hệ thống ghi nhận một chặng của câu chuyện 3D của một chủ đề đã xong (022 AC-19.2) THE SYSTEM SHALL tăng thêm 1 tiến độ của nhiệm vụ "Hoàn thành chủ đề {tên chủ đề}" của ngày cùng chủ đề — #12 với mọi chủ đề 1 – 9 (Sửa 2026-12-03, V26-89); với nhiệm vụ đã giao trước V26-89: #10 với Nhà hàng, #7 dạng chủ đề với chủ đề 2 – 9 (Sửa 2026-11-30, V26-64) — chỉ khi chặng đó chưa được tính cho nhiệm vụ trong ngày (022 AC-19.7), để nhiệm vụ "Hoàn thành" đúng khi mọi chặng của câu chuyện đã được học xong trong ngày đó, ở một hay nhiều lần đi, trên một hay nhiều thiết bị.
- AC-3.7: THE SYSTEM SHALL tiếp tục hiển thị, tính tiến độ và cho nhận thưởng trong ngày được giao của mọi nhiệm vụ đã được giao cho ngày đó trước khi kho nhiệm vụ đổi (V26-60, V26-61, V26-89) — ví dụ "Dạo qua cầu gỗ", "Mặc thử 3 món ở Cửa hàng", "Trả lời đúng 5 câu trong AI là triệu phú", "Hoàn thành chủ đề Nhà hàng" nhóm "Khó", "Vào Nhà hàng và gọi món", "Hoàn thành 2 chặng ở Nhà hàng", "Học tình huống «…» ở {chủ đề}" — theo đúng luật, mục tiêu và phần thưởng của chúng (§7, kho trước V26-89: "Dễ" +30 xu, "Vừa" +40 xu, "Khó" +50 xu), mỗi nhiệm vụ hiển thị ở dòng cùng vị trí với nhãn của nhóm hiện hành ("Dễ" → "Chủ đề", "Vừa" → "Hoạt động", "Khó" → "Trò chơi" — Sửa 2026-12-03, V26-89), trong đó với nhiệm vụ một tình huống mà chủ đề đã chuyển sang câu chuyện 3D trong ngày, việc học xong chặng của một câu chuyện có nguồn là đúng tình huống đó (022 §7 — ví dụ chặng 3 của câu chuyện Khách sạn cho 2.2, chặng 2 của câu chuyện Ga tàu cho 8.3, chặng 1 của câu chuyện Sân bay cho 8.2) được tính như hoàn thành tình huống đó (Sửa 2026-11-30, V26-62 – V26-64; trước đó: chặng k = tình huống k).
- AC-3.8: WHEN hệ thống ghi nhận cho HV một lời cầu nguyện được lưu hay một lần cúng dường đã trừ xu ở Chùa (024), một lần mua số may mắn đã trừ xu (021), hoặc một lượt AI là triệu phú đã kết thúc, thắng hay thua (018) THE SYSTEM SHALL tính hoạt động đó cho nhiệm vụ của ngày theo §7 — "Cầu nguyện và cúng dường ở Chùa" +1 cho lời cầu nguyện đầu tiên và +1 cho lần cúng dường đầu tiên được ghi nhận trong ngày (mục tiêu 2, lời cầu nguyện hay lần cúng dường thêm không tính), "Cầu nguyện ở Chùa" +1 cho một lời cầu nguyện, "Mua số may mắn" +1 cho một lần mua, "Chơi 1 lượt AI là triệu phú" +1 cho một lượt kết thúc — theo thời điểm hệ thống ghi nhận (AC-3.2) (mới 2026-12-03, V26-89).

### REQ-4: Missions button and badge — Nút "Nhiệm vụ" và huy hiệu trên S26

<!-- Story: US-1 · Priority: P1 · Screens: S26 · Sửa 2026-12-04 (V26-96): AC-4.2 — bỏ nút trên bản 2D; mới AC-4.6 — S26 không chạy được 3D · Sửa 2026-12-05 (V26-99): AC-4.2 — nền pha sẵn màu, không nhòe; AC-4.6 — chỉ khi khôi phục thất bại; mới AC-4.7 — ngữ cảnh 3D trở lại, AC-4.8 — thử lại phần 3D -->

- AC-4.1: WHILE S26 đang mở THE SYSTEM SHALL hiển thị nút tròn "Nhiệm vụ" — đường kính 48 px, biểu tượng danh sách việc, tên đọc được theo AC-4.3, chú thích "Nhiệm vụ" khi di chuột qua hoặc khi có tiêu điểm — ở cạnh phải của bản đồ ngay dưới số dư xu và nút "Lịch sử xu" (019 AC-6.1), không che và không bị che bởi các nút tròn của 019 (AC-14.1), nút "Đang online: {n}", các nút tròn chat hay bảng nào của module 020.
- AC-4.2: THE SYSTEM SHALL vẽ nút "Nhiệm vụ" trên bản đồ 3D của S26 theo kiểu giọt nước trong suốt của 019 REQ-16 (AC-16.1 – AC-16.4 áp dụng như cho bốn nút tròn của 019) — nền bán trong suốt pha sẵn màu, độ đục tổng ≤ 70 % ở mọi điểm, không làm nhòe phần bản đồ phía sau (Sửa 2026-12-05, V26-99; trước đó: giọt nước có độ nhòe) (Sửa 2026-12-04, V26-96: phần bản 2D bỏ — trước đó: và trên bản 2D của S26 (019 AC-11.3) một nút "Nhiệm vụ" nền đục cạnh số dư với cùng huy hiệu và chức năng).
- AC-4.3: THE SYSTEM SHALL hiển thị trên nút "Nhiệm vụ" con số {k} (1 – 4) khi có {k} phần thưởng chờ nhận (nhiệm vụ "Hoàn thành" chưa nhận, cộng thưởng hoàn thành cả 3 khi đã nhận được — REQ-9), một chấm nhỏ không có số khi không có phần thưởng chờ nhận mà còn nhiệm vụ "Đang làm", và không có huy hiệu khi đã nhận hết, với tên đọc được tương ứng "Nhiệm vụ, {k} phần thưởng chờ nhận", "Nhiệm vụ, còn {u} nhiệm vụ đang làm" hoặc "Nhiệm vụ, đã nhận hết phần thưởng hôm nay".
- AC-4.4: WHEN tiến độ hay trạng thái nhiệm vụ của HV thay đổi THE SYSTEM SHALL cập nhật huy hiệu trên S26 đang mở trong vòng 3 giây, và hiển thị huy hiệu mới ngay khi S26 hiển thị khi HV quay lại S26 từ màn hình khác.
- AC-4.5: IF không tải được nhiệm vụ của ngày THEN THE SYSTEM SHALL không hiển thị huy hiệu, hiển thị trong bảng "Nhiệm vụ hằng ngày" (khi HV chọn "Nhiệm vụ") dòng "Không tải được nhiệm vụ. Vui lòng thử lại." kèm nút "Thử lại" thay cho nhiệm vụ, tiến độ hay số 0, và vẫn cho dùng mọi chức năng khác của S26.
- AC-4.6: IF S26 không hiển thị được bản đồ 3D mà chỉ hiện màn hình "Không tải được hình 3D" của 019 (V26-96) — từ V26-99 chỉ khi khôi phục thất bại: thiết bị không có 3D, phần 3D vẫn không tải được sau các lần thử lại và lần tải lại trang, lỗi khi dựng, hay ngữ cảnh 3D đã mất không trở lại trong 3 giây (019 AC-11.7) — THEN THE SYSTEM SHALL không hiển thị nút "Nhiệm vụ", hộp "Nhiệm vụ hôm nay" hay bảng "Nhiệm vụ hằng ngày" trên S26, không coi hộp là đã đóng hay bảng là đã mở trong ngày (AC-5.1, AC-5.4), vẫn tính tiến độ từ hoạt động ghi nhận ở các màn hình khác, và hiển thị nút, huy hiệu và hộp như thường ở lần S26 kế tiếp hiển thị được bản đồ 3D (mới 2026-12-04, V26-96; Sửa 2026-12-05, V26-99: chỉ khi khôi phục thất bại).
- AC-4.7: WHILE S26 chờ ngữ cảnh 3D đã mất của bản đồ trở lại (019 AC-11.10 — tối đa 3 giây, dòng "Đang tải lại hình…" từ giây thứ 1) THE SYSTEM SHALL giữ nút "Nhiệm vụ" và huy hiệu ở cùng chỗ, giữ mở hộp "Nhiệm vụ hôm nay" hay bảng "Nhiệm vụ hằng ngày" đang mở với cùng nội dung và tiêu điểm, không hiển thị lại hộp đã đóng, và khi ngữ cảnh trở lại trong 3 giây đó thì tiếp tục như chưa có gì xảy ra — việc đi bộ của "Đi tới" đang chạy tiếp tục tới đúng điểm đích (AC-13.1, AC-13.2), mọi nút của module vẫn dùng được, không tải lại trang và không mất tiến độ hay phần thưởng nào (mới 2026-12-05, V26-99).
- AC-4.8: WHILE phần 3D của bản đồ S26 đang được thử tải lại sau lỗi tải (019 AC-11.11 — sau 0,5 giây rồi 1,5 giây; tệp cũ sau một bản phát hành mới → tải lại trang đúng một lần) THE SYSTEM SHALL không hiển thị hộp "Nhiệm vụ hôm nay" hay bảng "Nhiệm vụ hằng ngày" phía trên màn hình đang tải, không coi hộp là đã đóng hay bảng là đã mở trong ngày, và khi bản đồ hiển thị sau một lần thử lại hay lần tải lại trang đó thì hiển thị nút, huy hiệu và hộp như một lần mở S26 thường (AC-4.1, AC-4.3, AC-5.1) (mới 2026-12-05, V26-99).

### REQ-5: Daily box — Hộp "Nhiệm vụ hôm nay"

<!-- Story: US-1, US-11 · Priority: P1 · Screens: S26 · Sửa 2026-12-03 (V26-89, V26-95): AC-5.1 — thứ tự và nhãn nhóm; mới AC-5.7 — kiểu bảng chat · Sửa 2026-12-04 (V26-96): AC-5.7 — bỏ "trên bản 2D" · Sửa 2026-12-05 (V26-99): AC-5.7 — nền pha sẵn màu, không nhòe -->

- AC-5.1: WHEN HV mở S26 lần đầu trong một ngày theo giờ Việt Nam (kể cả khi quay lại S26 từ màn hình khác) mà trong ngày đó chưa đóng hộp "Nhiệm vụ hôm nay" và chưa mở bảng "Nhiệm vụ hằng ngày" trên thiết bị nào THE SYSTEM SHALL hiển thị hộp "Nhiệm vụ hôm nay" gồm dòng "Hôm nay · {dd/MM/yyyy}", dòng "Hoàn thành nhiệm vụ để nhận xu. Nhớ nhận thưởng trước 00:00 — phần thưởng chưa nhận sẽ mất khi sang ngày mới.", 3 nhiệm vụ của ngày theo thứ tự "Chủ đề", "Hoạt động", "Trò chơi" (mỗi nhiệm vụ có ô biểu tượng của nhóm, nhãn nhóm, tên, "+{x} xu" và "{a}/{b}", "Hoàn thành" hoặc "Đã nhận"), dòng "Hoàn thành cả 3 nhiệm vụ: +50 xu" và hai nút "Xem nhiệm vụ", "Để sau" (Sửa 2026-12-03, V26-89; trước đó: thứ tự và nhãn "Dễ", "Vừa", "Khó").
- AC-5.2: WHEN HV chọn "Xem nhiệm vụ" trong hộp "Nhiệm vụ hôm nay" THE SYSTEM SHALL đóng hộp và mở bảng "Nhiệm vụ hằng ngày" (REQ-6).
- AC-5.3: WHEN HV chọn "Để sau" hoặc nhấn Esc trong hộp "Nhiệm vụ hôm nay" THE SYSTEM SHALL đóng hộp và giữ S26 ở cùng góc nhìn, không mở bảng nào.
- AC-5.4: WHEN hộp "Nhiệm vụ hôm nay" được đóng bằng bất kỳ cách nào THE SYSTEM SHALL ghi nhận việc đó cho tài khoản HV trong ngày đó và không tự hiển thị lại hộp trong ngày đó trên bất kỳ thiết bị nào.
- AC-5.5: WHILE trên S26 đang mở hoặc đang chờ hiển thị một hộp khác — hộp "Quy tắc trò chuyện" (020 AC-8.1), hộp lời mời trò chuyện của module 020 hay "Lịch sử xu" — THE SYSTEM SHALL không hiển thị hộp "Nhiệm vụ hôm nay" cùng lúc mà hiển thị nó ngay sau khi hộp kia đóng nếu HV vẫn ở S26, trong đó hộp "Quy tắc trò chuyện" luôn hiển thị trước hộp "Nhiệm vụ hôm nay".
- AC-5.6: IF nhiệm vụ của ngày chưa tải được khi S26 mở THEN THE SYSTEM SHALL hiển thị hộp "Nhiệm vụ hôm nay" ngay khi tải được trong lần mở S26 đó (không hiển thị nếu HV đã rời S26), và không bao giờ hiển thị hộp trống hay hộp có số 0 thay cho phần chưa tải được.
- AC-5.7: THE SYSTEM SHALL vẽ hộp "Nhiệm vụ hôm nay" cùng kiểu với bảng "Nhiệm vụ hằng ngày" — khung tối mờ theo AC-7.1 (trên bản đồ 3D của S26 nền bán trong suốt pha sẵn màu độ đục 65 – 75 %, không làm nhòe phần bản đồ phía sau — Sửa 2026-12-05, V26-99; trước đó: với độ nhòe nhẹ 2 – 6 px —, khi thiết bị yêu cầu giảm độ trong suốt, tăng tương phản hay bật tương phản cao thì độ đục ≥ 95 % — "trên bản 2D" bỏ 2026-12-04, V26-96), các dòng nhiệm vụ trong một khối bo tròn có ô biểu tượng 44 × 44 px của nhóm và đường phân cách mảnh theo AC-7.5, nút "Xem nhiệm vụ" nền xanh lá sáng và nút "Để sau" nền tối (mới 2026-12-03, V26-89).

### REQ-6: Missions panel content — Nội dung bảng "Nhiệm vụ hằng ngày"

<!-- Story: US-1, US-3, US-9, US-11 · Priority: P1 · Screens: S26 · Sửa 2026-11-29 (V26-61): AC-6.2 — tên và mô tả của #7, #11 cố định lúc chọn · Sửa 2026-12-03 (V26-89, V26-95): AC-6.1, AC-6.2 — nhóm "Chủ đề" / "Hoạt động" / "Trò chơi", ô biểu tượng · Sửa 2026-12-04: AC-6.3 — tải lại mỗi lần mở bảng -->

- AC-6.1: WHEN HV chọn nút "Nhiệm vụ" THE SYSTEM SHALL mở bảng "Nhiệm vụ hằng ngày" gồm tiêu đề "Nhiệm vụ hằng ngày", dòng "Hôm nay · {dd/MM/yyyy}", nút "Đóng", 3 dòng nhiệm vụ của ngày theo thứ tự "Chủ đề", "Hoạt động", "Trò chơi" (Sửa 2026-12-03, V26-89; trước đó: "Dễ", "Vừa", "Khó"), dòng "Hoàn thành cả 3 nhiệm vụ" (REQ-9), dòng đếm ngược (AC-6.4) và dòng "Xu từ nhiệm vụ không tính vào giới hạn 300 xu mỗi ngày của Chạy cùng chibi."
- AC-6.2: THE SYSTEM SHALL hiển thị ở mỗi dòng nhiệm vụ ô biểu tượng và nhãn của nhóm ("Chủ đề", "Hoạt động" hoặc "Trò chơi"; Sửa 2026-12-03, V26-89 — trước đó: nhãn độ khó "Dễ", "Vừa", "Khó"), tên và mô tả ngắn nguyên văn của bảng "Kho nhiệm vụ" (§7) — với #12 (và #7, #11 đã giao trước V26-89) là tên và mô tả đã cố định lúc chọn (AC-2.6) —, thanh tiến độ kèm "{a}/{b}", "+{x} xu" và đúng một trạng thái — "Đang làm" với nút "Đi tới" (REQ-13) khi a < b, nhãn "Hoàn thành" với nút "Nhận thưởng" khi a = b và chưa nhận, nhãn "Đã nhận" khi đã nhận — nhận ra được không chỉ nhờ màu.
- AC-6.3: WHILE bảng "Nhiệm vụ hằng ngày" đang mở THE SYSTEM SHALL cập nhật tiến độ và trạng thái của mỗi dòng trong vòng 3 giây sau khi hệ thống ghi nhận thay đổi từ hoạt động trên chính thiết bị đó, và hiển thị thay đổi từ thiết bị khác của HV ở lần mở bảng kế tiếp — mỗi lần bảng mở, nhiệm vụ, tiến độ và trạng thái được tải lại từ hệ thống (Sửa 2026-12-04, sau QA TC-036).
- AC-6.4: WHILE bảng "Nhiệm vụ hằng ngày" đang mở THE SYSTEM SHALL hiển thị thời gian còn lại tới 00:00:00 giờ Việt Nam kế tiếp theo thời gian của hệ thống dưới dạng "Làm mới sau {h} giờ {m} phút" (còn từ 1 giờ), "Làm mới sau {m} phút" (còn từ 1 phút tới dưới 1 giờ) hoặc "Làm mới sau chưa đầy 1 phút", kèm dòng "Phần thưởng chưa nhận sẽ mất lúc 00:00."

### REQ-7: Panel placement and coexistence — Vị trí bảng và các bảng khác của S26

<!-- Story: US-1, US-11 · Priority: P1 · Screens: S26 · Sửa 2026-12-03 (V26-89, V26-95): AC-7.1 — khung tối mờ kiểu bảng chat 020; mới AC-7.5 — dòng kiểu menu "Chỉ đường" · Sửa 2026-12-04 (V26-96 và sau QA): AC-7.1 — bỏ "trên bản 2D", 420 px từ 1024 px; AC-7.3 — nút "Nhiệm vụ" chọn được khi danh sách "Người chơi online" mở; AC-7.5 — "Hoàn thành" ≥ 4,5 : 1 · Sửa 2026-12-05 (V26-99): AC-7.1 — nền pha sẵn màu, không nhòe -->

- AC-7.1: THE SYSTEM SHALL hiển thị bảng "Nhiệm vụ hằng ngày" gắn với nút "Nhiệm vụ" theo kiểu bảng chat của 020 (V26-51, V26-52) — một khung tối mờ bo tròn, trên bản đồ 3D của S26 nền bán trong suốt pha sẵn màu độ đục 65 – 75 %, không làm nhòe phần bản đồ phía sau, để bản đồ phía sau vẫn nhận ra được, chữ vẫn đạt tương phản của AC-7.5 và NFR-7 (Sửa 2026-12-05, V26-99; trước đó: với độ nhòe nhẹ 2 – 6 px), khi thiết bị yêu cầu giảm độ trong suốt, tăng tương phản hay bật tương phản cao thì độ đục ≥ 95 % (Sửa 2026-12-03, V26-89; trước đó: nền đục ≥ 95 % mọi lúc; "trên bản 2D" bỏ 2026-12-04, V26-96) —, rộng 360 – 420 px khi cửa sổ rộng hơn 430 px — đúng 420 px (± 1 px) khi cửa sổ rộng từ 1024 px (Sửa 2026-12-04, sau QA TC-087) — hoặc trải chiều ngang cửa sổ trừ lề 8 px mỗi bên khi cửa sổ từ 430 px trở xuống, không cao quá phần bản đồ trừ 16 px ở cạnh trên và cạnh dưới, với nội dung cuộn bên trong bảng khi không đủ chỗ.
- AC-7.2: WHEN HV chọn "Đóng", nhấn Esc hoặc chạm / nhấp ra ngoài bảng "Nhiệm vụ hằng ngày" THE SYSTEM SHALL đóng bảng, và khi chỗ chạm / nhấp là bản đồ thì lần chạm đó không đặt đích cho nhân vật và không chọn công trình nào (như 019 AC-14.5).
- AC-7.3: WHEN bảng "Nhiệm vụ hằng ngày" mở THE SYSTEM SHALL đóng menu "Chỉ đường" (019) và danh sách "Người chơi online" (020) nếu đang mở, và thu gọn bảng chat đang mở của module 020 như khi HV chọn "Thu gọn" — trong lúc danh sách "Người chơi online" đang mở, nút "Nhiệm vụ" vẫn nhìn thấy được ở cùng chỗ và chọn được bằng chạm, chuột hay bàn phím, không bị lớp phủ của danh sách che (Sửa 2026-12-04, sau QA TC-040).
- AC-7.4: WHEN menu "Chỉ đường", "Lịch sử xu", danh sách "Người chơi online" hay một bảng chat của module 020 mở trong khi bảng "Nhiệm vụ hằng ngày" đang mở THE SYSTEM SHALL đóng bảng "Nhiệm vụ hằng ngày", sao cho bảng này không bao giờ mở cùng lúc với một trong số đó.
- AC-7.5: THE SYSTEM SHALL trình bày các dòng của bảng "Nhiệm vụ hằng ngày" như menu "Chỉ đường" của 019 — 3 dòng nhiệm vụ và dòng "Hoàn thành cả 3 nhiệm vụ" trong một khối bo tròn, phân cách bằng đường mảnh, mỗi dòng mở đầu bằng một ô biểu tượng 44 × 44 px riêng của nhóm ("Chủ đề", "Hoạt động", "Trò chơi" và thưởng hoàn thành) —, với nút "Đóng" hình tròn ở góc trên, nút "Nhận thưởng" nền xanh lá sáng chữ tối như tin nhắn của chính HV trong 020, các nút khác ("Đi tới", "Thử lại") nền tối, và chữ đạt tương phản ≥ 4,5:1 trên khung (NFR-7) — kể cả nhãn trạng thái "Hoàn thành" khi phần bản đồ phía sau toàn trắng hay toàn đen (Sửa 2026-12-04, sau QA TC-086, TC-112) (mới 2026-12-03, V26-89).

### REQ-8: Claiming a mission reward — Nhận thưởng nhiệm vụ

<!-- Story: US-3 · Priority: P1 · Screens: S26 -->

- AC-8.1: WHEN HV chọn "Nhận thưởng" của một nhiệm vụ "Hoàn thành" chưa nhận và hệ thống nhận yêu cầu trước 00:00:00 giờ Việt Nam kết thúc ngày của nhiệm vụ đó THE SYSTEM SHALL trong cùng một thao tác cộng đúng {x} xu của nhiệm vụ vào ví của HV và ghi giao dịch "Nhiệm vụ hằng ngày: {tên nhiệm vụ}" (AC-11.1), rồi đổi dòng sang "Đã nhận" và hiển thị "+{x} xu đã được cộng vào ví.", số dư mới ở góc của S26 và huy hiệu mới.
- AC-8.2: THE SYSTEM SHALL chỉ cộng xu nhiệm vụ khi HV chọn "Nhận thưởng" — không tự cộng khi nhiệm vụ "Hoàn thành", khi HV mở S26 hay khi hết ngày.
- AC-8.3: IF HV chưa nhận phần thưởng của một nhiệm vụ "Hoàn thành" trước 00:00:00 giờ Việt Nam kết thúc ngày của nhiệm vụ đó THEN THE SYSTEM SHALL không cộng phần thưởng đó, không cho nhận nó nữa và không hiển thị nhiệm vụ đó trong ngày mới.

### REQ-9: Completion bonus — Thưởng hoàn thành cả 3 nhiệm vụ

<!-- Story: US-3 · Priority: P1 · Screens: S26 -->

- AC-9.1: THE SYSTEM SHALL hiển thị dưới 3 dòng nhiệm vụ dòng "Hoàn thành cả 3 nhiệm vụ" với "+50 xu" và "{d}/3" — d là số nhiệm vụ của ngày đang "Hoàn thành" hoặc "Đã nhận" — không có nút nào khi d < 3.
- AC-9.2: WHILE cả 3 nhiệm vụ của ngày đều "Hoàn thành" hoặc "Đã nhận" và thưởng hoàn thành chưa được nhận THE SYSTEM SHALL hiển thị ở dòng "Hoàn thành cả 3 nhiệm vụ" nhãn "Hoàn thành" và nút "Nhận thưởng", không đòi HV nhận thưởng của 3 nhiệm vụ trước.
- AC-9.3: WHEN HV chọn "Nhận thưởng" ở dòng "Hoàn thành cả 3 nhiệm vụ" và hệ thống nhận yêu cầu trước 00:00:00 giờ Việt Nam kết thúc ngày đó THE SYSTEM SHALL trong cùng một thao tác cộng đúng 50 xu vào ví và ghi giao dịch "Thưởng hoàn thành 3 nhiệm vụ" (AC-11.1), rồi đổi dòng sang "Đã nhận" và hiển thị "+50 xu đã được cộng vào ví.", số dư mới và huy hiệu mới.
- AC-9.4: THE SYSTEM SHALL cho mỗi HV nhận thưởng hoàn thành nhiều nhất một lần mỗi ngày và mỗi phần thưởng nhiệm vụ nhiều nhất một lần, sao cho tổng xu một HV nhận từ Nhiệm vụ hằng ngày trong một ngày không bao giờ vượt quá 170 xu.

### REQ-10: Claim integrity and the change of day — Chống cộng sai và sang ngày mới

<!-- Story: US-4 · Priority: P1 · Screens: S26 -->

- AC-10.1: WHEN cùng một yêu cầu nhận thưởng được gửi nhiều lần (bấm nhiều lần, gửi lại sau mất kết nối) hoặc HV chọn "Nhận thưởng" của cùng một phần thưởng ở hai thiết bị hay hai thẻ gần như cùng lúc THE SYSTEM SHALL cộng phần thưởng đó nhiều nhất một lần, và với mọi yêu cầu sau lần được cộng hiển thị "Phần thưởng này đã được nhận.", dòng "Đã nhận" và số dư đúng như hệ thống đã ghi nhận.
- AC-10.2: IF yêu cầu nhận thưởng của một ngày tới hệ thống vào hoặc sau 00:00:00 giờ Việt Nam kết thúc ngày đó THEN THE SYSTEM SHALL không cộng xu, hiển thị "Đã sang ngày mới. Phần thưởng của ngày {dd/MM/yyyy} không còn nhận được." (ngày của nhiệm vụ) và hiển thị trong bảng 3 nhiệm vụ của ngày mới.
- AC-10.3: IF việc nhận thưởng thất bại vì mất kết nối hay lỗi hệ thống THEN THE SYSTEM SHALL hiển thị "Chưa nhận được thưởng. Vui lòng thử lại.", hiển thị số dư và trạng thái của dòng đúng như hệ thống đã ghi nhận — vẫn "Hoàn thành" với nút "Nhận thưởng" khi phần thưởng chưa được cộng.
- AC-10.4: WHEN tới 00:00:00 giờ Việt Nam trong lúc bảng "Nhiệm vụ hằng ngày" hay hộp "Nhiệm vụ hôm nay" đang mở THE SYSTEM SHALL trong vòng 5 giây thay nội dung bằng 3 nhiệm vụ của ngày mới và tiến độ của chúng, hiển thị "Đã sang ngày mới. Đây là nhiệm vụ của hôm nay." và cập nhật huy hiệu, không cộng phần thưởng chưa nhận nào của ngày cũ.

### REQ-11: Wallet and coin history — Ví xu và "Lịch sử xu"

<!-- Story: US-3, US-4 · Priority: P1 · Screens: S26 ("Lịch sử xu" — 019 AC-6.2), S24, S25, S27, S28 · Sửa 2026-12-03 (V26-89): AC-11.3 — cúng dường ở Chùa (024) -->

- AC-11.1: THE SYSTEM SHALL ghi mỗi lần nhận thưởng là một giao dịch của ví xu (017) — loại "Nhiệm vụ hằng ngày: {tên nhiệm vụ}" với "+{x} xu", hoặc loại "Thưởng hoàn thành 3 nhiệm vụ" với "+50 xu" — hiển thị trong "Lịch sử xu" (017, mở từ S26 theo 019 AC-6.2) cùng thời điểm "dd/MM/yyyy HH:mm" giờ Việt Nam và "Số dư {n} xu" sau giao dịch.
- AC-11.2: THE SYSTEM SHALL không tính xu nhận từ Nhiệm vụ hằng ngày vào "Hôm nay: {x}/300 xu" hay giới hạn 300 xu mỗi ngày của trò chạy (017 AC-7.2), và vẫn cộng phần thưởng nhiệm vụ khi HV đã nhận đủ giới hạn đó.
- AC-11.3: WHEN việc nhận thưởng nhiệm vụ và một thao tác ví khác của cùng HV — cộng xu từ trò chạy, mua món (017), đặt cược hay cộng tiền thắng AI là triệu phú (018), mua số hay trả thưởng Cửa hàng số may mắn (021), cúng dường ở Chùa (024; Sửa 2026-12-03, V26-89) — xảy ra gần như cùng lúc THE SYSTEM SHALL áp dụng mỗi thao tác đúng một lần, không bao giờ để số dư âm, và giữ số dư sau cùng bằng số dư trước cộng mọi khoản được cộng trừ mọi khoản bị trừ.
- AC-11.4: WHEN số dư thay đổi vì nhận thưởng nhiệm vụ THE SYSTEM SHALL hiển thị số dư mới ở góc của S26 ngay sau khi thao tác hoàn tất, và trên S24, S25, S27, S28 cùng mọi thiết bị khác của HV ở lần mở hoặc tải lại kế tiếp, cùng định dạng "{n} xu" với dấu chấm phân cách hàng nghìn.
- AC-11.5: THE SYSTEM SHALL không cung cấp cho HV hay GV cách đổi phần thưởng, nhận thưởng thay HV khác, chuyển xu nhiệm vụ cho người khác hay nhận thưởng của ngày đã qua.

### REQ-12: Completion notice — Thông báo hoàn thành nhiệm vụ

<!-- Story: US-6, US-11 · Priority: P2 · Screens: S23, S24, S25, S26, S28, S30, S31, S32 · Sửa 2026-12-03 (V26-89): AC-12.1 — thêm S28, S32 -->

- AC-12.1: WHEN hệ thống ghi nhận một nhiệm vụ vừa "Hoàn thành" từ một hoạt động trên thiết bị của HV trong khi thiết bị đó đang hiển thị màn hình của hoạt động — S23 (kể cả bảng "Kết thúc lượt"), S24, S25, S26, S28, S30, S31 hoặc S32 (S28, S32: Sửa 2026-12-03, V26-89) — THE SYSTEM SHALL hiển thị trên màn hình đó trong vòng 3 giây thông báo "Hoàn thành nhiệm vụ "{tên nhiệm vụ}"! Mở Nhiệm vụ trên bản đồ để nhận +{x} xu."
- AC-12.2: WHEN nhiệm vụ vừa "Hoàn thành" là nhiệm vụ thứ 3 của ngày THE SYSTEM SHALL hiển thị, thay cho câu của AC-12.1, thông báo "Hoàn thành nhiệm vụ "{tên nhiệm vụ}"! Bạn đã xong cả 3 nhiệm vụ hôm nay — mở Nhiệm vụ trên bản đồ để nhận thưởng."
- AC-12.3: THE SYSTEM SHALL hiển thị thông báo hoàn thành trong 6 giây ở cạnh trên của màn hình với nút "Đóng", không che nút hay đáp án nào đang chờ HV chọn, không lấy tiêu điểm, không tạm dừng hay làm chậm hoạt động đang diễn ra (lượt chạy, đồng hồ 30 giây của 018, giọng đọc của 022), và đọc nội dung cho trình đọc màn hình một lần mà không ngắt câu đang đọc.
- AC-12.4: WHILE bảng "Nhiệm vụ hằng ngày" đang mở trên S26 THE SYSTEM SHALL không hiển thị thông báo hoàn thành mà cập nhật dòng nhiệm vụ theo AC-6.3.
- AC-12.5: THE SYSTEM SHALL hiển thị thông báo hoàn thành của mỗi nhiệm vụ nhiều nhất một lần và chỉ trên thiết bị của chính HV, không bao giờ cho HV khác (kể cả trong thành phố trực tuyến 020) hay GV.

### REQ-13: Go to the mission place — "Đi tới"

<!-- Story: US-7, US-8 · Priority: P2 · Screens: S26 · Sửa 2026-11-29 (V26-59, V26-61): AC-13.1, AC-13.5 — điểm đích của #7, #11 là công trình của chủ đề đã cố định · Sửa 2026-11-30 (V26-64): AC-13.1, AC-13.5 — chủ đề 8 "Ga tàu", chủ đề 9 "Sân bay" · Sửa 2026-12-03 (V26-89): AC-13.1, AC-13.2, AC-13.5, AC-13.6 — #12, Chùa, Cửa hàng số may mắn; cầu gỗ / chòi chỉ còn là nhiệm vụ đã giao · Sửa 2026-12-04 (V26-96): AC-13.5, AC-13.6 — bản 2D bỏ, chỉ còn "Đi tới" trên bản đồ 3D · Sửa 2026-12-05 (V26-99): AC-13.4 — chỉ giảm chuyển động, máy chậm vẫn đi bộ -->

- AC-13.1: WHEN HV chọn "Đi tới" của một nhiệm vụ "Đang làm" trên bản 3D của S26 THE SYSTEM SHALL đóng bảng, bỏ hành động công trình đang chờ (nếu có), đặt dấu đích tại điểm đích ở cột "Đi tới" của bảng "Kho nhiệm vụ" (§7) — với #12 (và #7, #11 đã giao trước V26-89) là điểm trước cửa công trình của chủ đề đã cố định lúc chọn: công trình của chủ đề 1 – 7 trên Phố giao tiếp, "Ga tàu" với chủ đề 8 và "Sân bay" với chủ đề 9 (Sửa 2026-11-30, V26-64; trước đó: "Sân bay" với chủ đề 8); với "Cầu nguyện và cúng dường ở Chùa" và "Cầu nguyện ở Chùa" là cửa "Chùa" (024), với "Mua số may mắn" là cửa "Cửa hàng số may mắn" (021) (Sửa 2026-12-03, V26-89) — và cho nhân vật của HV đi bộ tới đó theo 019 REQ-15 với góc nhìn đi theo nhân vật (019 AC-15.2), làm nổi bật công trình trong lúc đi khi điểm đích là cửa một công trình.
- AC-13.2: WHEN nhân vật tới điểm đích của "Đi tới" THE SYSTEM SHALL dừng nhân vật, bỏ dấu đích, quay nhân vật về phía cửa khi điểm đích là cửa một công trình, và không thực hiện hành động của công trình nào — không màn hình đang tải, không mở S24, S27, S28, S29, S31 hay S32 (như 019 AC-15.3; S28, S32: Sửa 2026-12-03, V26-89).
- AC-13.3: IF nhân vật đã đứng tại điểm đích khi HV chọn "Đi tới" THEN THE SYSTEM SHALL đóng bảng mà không đặt dấu đích, không cho nhân vật đi và không thực hiện hành động của công trình nào.
- AC-13.4: WHEN HV chọn "Đi tới" trong khi thiết bị yêu cầu giảm chuyển động (019 AC-11.5) THE SYSTEM SHALL đặt nhân vật ngay tại điểm đích không có hoạt ảnh bước đi, quay nhân vật về phía cửa khi điểm đích là cửa một công trình, dịch góc nhìn tới nhân vật không có hiệu ứng trượt và không thực hiện hành động của công trình nào — còn khi bản đồ chạy chậm (019 AC-11.6 hạ chất lượng hình) nhân vật vẫn đi bộ tới điểm đích theo AC-13.1 (Sửa 2026-12-05, V26-99; trước đó: "hoặc S26 đã dừng chuyển động liên tục (019 AC-11.6)" cũng đặt nhân vật ngay tại đích).
- AC-13.5: THE SYSTEM SHALL cung cấp "Đi tới" chỉ trên bản đồ 3D của S26, theo AC-13.1 – AC-13.4, và không bao giờ cuộn tới hay đặt tiêu điểm vào một thẻ công trình thay cho việc đi bộ (Sửa 2026-12-04, V26-96: phần bản 2D bỏ — trước đó: WHEN HV chọn "Đi tới" của một nhiệm vụ có điểm đích là một công trình trên bản 2D của S26, đóng bảng, cuộn thẻ của công trình đó — thẻ của chủ đề đã cố định lúc chọn, "Chùa" hay "Cửa hàng số may mắn" — vào trong cửa sổ và đặt tiêu điểm vào thẻ mà không mở nó).
- AC-13.6: THE SYSTEM SHALL ghi nhận việc HV tới cầu gỗ hay chòi nghỉ mát (nhiệm vụ "Dạo qua cầu gỗ", "Nghỉ chân ở chòi nghỉ mát" đã giao trước V26-89 — AC-3.7, §7 #1, #2) chỉ khi nhân vật của HV tới nơi đó trên bản đồ 3D của S26 — kể cả khi được đặt ngay tại đích theo AC-13.4 —, không bao giờ ngay khi HV chọn "Đi tới" (Sửa 2026-12-04, V26-96: phần bản 2D bỏ — trước đó: trên bản 2D, "Đi tới" của hai nhiệm vụ này đóng bảng, ghi nhận ngay việc HV tới nơi và hiển thị "Bạn đã tới {tên địa điểm}.").

### REQ-14: Privacy, isolation and account changes — Riêng tư, cô lập workspace, khóa và xóa tài khoản

<!-- Story: US-5 · Priority: P1 · Screens: S26, S09, S10, S12, T01, T04, T11, T15, T23–T28, A05 -->

- AC-14.1: THE SYSTEM SHALL chỉ hiển thị nhiệm vụ, tiến độ, trạng thái, thông báo hoàn thành và phần thưởng nhiệm vụ của một HV cho chính HV đó, không cho HV khác — kể cả trong thành phố trực tuyến hay "Kênh chung" (020) và trên S09, S10, S12 —, và không cho HV nào biết nhiệm vụ hay tiến độ của HV khác.
- AC-14.2: THE SYSTEM SHALL không hiển thị dữ liệu Nhiệm vụ hằng ngày trên bất kỳ màn hình GV nào, trong Điểm xếp hạng (008), tiến độ hay dashboard (009), và không cung cấp cho GV màn hình hay cài đặt nào của Nhiệm vụ hằng ngày (kho nhiệm vụ, phần thưởng, mục tiêu và số nhiệm vụ cố định).
- AC-14.3: IF một yêu cầu xem hoặc thao tác chỉ tới nhiệm vụ hay phần thưởng của HV khác, của workspace khác hoặc tới thứ không tồn tại THEN THE SYSTEM SHALL không thực hiện và trả lời giống hệt nhau cho mọi trường hợp đó như A05 "Không tìm thấy nội dung bạn yêu cầu." (V26-97 Q6, 2026-12-04: yêu cầu nhận thưởng chỉ nêu ngày và dòng của chính HV; một yêu cầu tự tạo thêm trường lạ — ví dụ mã của HV khác — bị từ chối là dữ liệu không hợp lệ theo NFR-6, không theo AC này.)
- AC-14.4: WHILE tài khoản HV bị khóa theo 001 THE SYSTEM SHALL giữ nguyên nhiệm vụ, tiến độ và giao dịch đã có của HV, không ghi nhận hoạt động hay giao nhiệm vụ mới cho HV, và khi tài khoản được mở khóa trong cùng ngày cho HV nhận các phần thưởng "Hoàn thành" của ngày đó như thường.
- AC-14.5: WHEN tài khoản HV bị xóa theo 001 THE SYSTEM SHALL làm nhiệm vụ, tiến độ và trạng thái nhận thưởng của HV không còn truy cập được ngay, và xóa vĩnh viễn các dữ liệu đó (cùng ví và giao dịch theo 017 AC-11.5) trong vòng 24 giờ.

### REQ-15: Accessibility — Bàn phím, trình đọc màn hình và giảm chuyển động

<!-- Story: US-8 · Priority: P2 · Screens: S26 · Sửa 2026-12-03 (V26-89): AC-15.3 — nhãn nhóm thay độ khó · Mới 2026-12-04 (sau QA TC-075): AC-15.6 — tiêu điểm sau "Nhận thưởng" -->

- AC-15.1: THE SYSTEM SHALL cho dùng mọi chức năng của module bằng bàn phím — nút "Nhiệm vụ" là một điểm dừng Tab ngay sau nút "Lịch sử xu"; trong bảng, Tab đi qua "Đóng" rồi các nút "Đi tới" / "Nhận thưởng" theo thứ tự dòng; Enter hoặc Space kích hoạt nút có tiêu điểm; Esc đóng bảng.
- AC-15.2: WHEN hộp "Nhiệm vụ hôm nay" hoặc bảng "Nhiệm vụ hằng ngày" mở THE SYSTEM SHALL đặt tiêu điểm vào tiêu đề, giữ tiêu điểm trong hộp hay bảng cho tới khi nó đóng, và khi nó đóng (trừ khi bằng "Đi tới" hay "Xem nhiệm vụ") đưa tiêu điểm về nút "Nhiệm vụ".
- AC-15.3: THE SYSTEM SHALL cho mỗi dòng nhiệm vụ một tên đọc được gồm nhãn nhóm ("Chủ đề", "Hoạt động" hoặc "Trò chơi"; Sửa 2026-12-03, V26-89 — trước đó: độ khó), tên nhiệm vụ, "{a} trên {b}", "cộng {x} xu" và trạng thái, và thông báo cho trình đọc màn hình mỗi thay đổi tiến độ hay trạng thái trong lúc bảng mở, mỗi kết quả nhận thưởng (AC-8.1, AC-9.3, AC-10.1 – AC-10.3) và việc sang ngày mới (AC-10.4), không thông báo từng phút của dòng đếm ngược.
- AC-15.4: WHILE thiết bị yêu cầu giảm chuyển động THE SYSTEM SHALL hiển thị nút "Nhiệm vụ", huy hiệu, hộp, bảng và thông báo hoàn thành không có hoạt ảnh (huy hiệu không nhấp nháy, thanh tiến độ không chạy, thông báo không trượt), với mọi chức năng vẫn dùng được.
- AC-15.5: WHILE thiết bị yêu cầu giảm độ trong suốt, yêu cầu tăng tương phản hoặc đang bật chế độ tương phản cao THE SYSTEM SHALL vẽ nút "Nhiệm vụ" nền đục (độ đục ≥ 95 %) như 019 AC-16.3, giữ nguyên vị trí, kích thước, huy hiệu và chức năng.
- AC-15.6: WHEN nút "Nhận thưởng" đang có tiêu điểm biến mất khỏi bảng vì phần thưởng của nó đã được nhận THE SYSTEM SHALL đặt tiêu điểm vào nút "Đi tới" hay "Nhận thưởng" đầu tiên đứng sau nó trong bảng theo thứ tự dòng, hoặc vào tiêu đề "Nhiệm vụ hằng ngày" khi không còn nút nào sau nó, sao cho tiêu điểm vẫn ở trong bảng và Tab, Esc tiếp tục dùng được (mới 2026-12-04, sau QA TC-075).

## 6. Non-Functional Requirements

- NFR-1: Performance: nút "Nhiệm vụ" cùng huy hiệu hiển thị p95 ≤ 1 giây sau khi các nút của S26 hiển thị, trên mạng 4G (≥ 10 Mbps) ở chiều rộng 360 px; Nhiệm vụ hằng ngày làm thời gian hiển thị S26 tăng ≤ 100 ms p95 và lần mở S26 đầu tiên tải thêm ≤ 30 KB dữ liệu sau nén; hộp "Nhiệm vụ hôm nay" hiển thị p95 ≤ 1 giây sau khi các nút của S26 hiển thị (hoặc sau khi hộp đứng trước nó đóng — AC-5.5); bảng "Nhiệm vụ hằng ngày" mở p95 ≤ 200 ms sau khi chọn nút "Nhiệm vụ".
- NFR-2: Performance: với 1.000 HV hoạt động đồng thời trên toàn hệ thống (tới 300 HV cùng một workspace), từ lúc hệ thống ghi nhận một hoạt động được tính tới khi tiến độ mới hiển thị trong bảng đang mở, trên huy hiệu của S26 đang mở hay trong thông báo hoàn thành trên màn hình của hoạt động p95 ≤ 3 giây và 100% ≤ 10 giây; từ lúc chọn "Nhận thưởng" tới khi hiển thị "Đã nhận" và số dư mới p95 ≤ 1 giây.
- NFR-3: Reliability: trong kiểm thử 1.000 lần nhận thưởng có gửi lại yêu cầu và 50 lần nhận cùng một phần thưởng đồng thời từ 2 thiết bị, 0 phần thưởng được cộng hai lần; trong kiểm thử 50 thao tác ví đồng thời của một HV (nhận thưởng nhiệm vụ, cộng xu trò chạy, mua món 017, đặt cược 018, mua số 021) số dư không bao giờ âm và số dư sau cùng đúng bằng số dư trước cộng các khoản được cộng trừ các khoản bị trừ; trong 10.000 HV-ngày mô phỏng, 100% HV-ngày có tổng xu từ Nhiệm vụ hằng ngày ≤ 170 xu và nhiều nhất 1 giao dịch cho mỗi nhiệm vụ và cho thưởng hoàn thành.
- NFR-4: Reliability: trong kiểm thử 1.000 yêu cầu nhận thưởng tới hệ thống trong khoảng 23:59:58 – 00:00:02 giờ Việt Nam (đồng hồ kiểm thử), 0 yêu cầu tới vào hoặc sau 00:00:00 được cộng xu và 0 yêu cầu hợp lệ tới trước 00:00:00 bị từ chối; 100% hoạt động ghi nhận lúc 23:59:59,9 được tính cho ngày cũ và 100% hoạt động ghi nhận lúc 00:00:00,0 cho ngày mới; dòng "Làm mới sau …" lệch ≤ 1 phút và việc chuyển sang ngày mới (AC-10.4) xảy ra ≤ 5 giây sau 00:00:00 theo thời gian của hệ thống, kể cả khi đồng hồ của thiết bị lệch tới 10 phút.
- NFR-5: Fairness: (Sửa 2026-12-03, V26-89 — thay quy tắc mọi tổ hợp hợp lệ có khả năng như nhau) trong 1.800 ngày nhiệm vụ liên tiếp mô phỏng của một HV với mọi nhiệm vụ đủ điều kiện, 100% ngày có đúng một nhiệm vụ mỗi nhóm (AC-2.1), mỗi vòng 9 ngày liên tiếp (200 vòng) có đủ 9 chủ đề khác nhau ở nhóm "Chủ đề", 0 lần cùng chủ đề ở hai ngày liên tiếp và ít nhất 150 vòng có thứ tự chủ đề khác nhau (AC-2.7); trong 3.000 ngày nhiệm vụ liên tiếp mô phỏng, 0 lần nhóm "Hoạt động" hay nhóm "Trò chơi" có cùng một hoạt động 3 ngày liên tiếp và mỗi hoạt động của nhóm chiếm 40 – 60% số ngày (AC-2.8); trong 300 ngày mô phỏng cho mỗi điều kiện: số dư 99 xu → 0 lần "Mua số may mắn", số dư 9 xu → 100% "Cầu nguyện ở Chùa" ở nhóm "Hoạt động", không đủ điều kiện AI là triệu phú → 100% "Chơi 1 lượt Chạy cùng chibi" ở nhóm "Trò chơi" (AC-2.3); 0 lần có nhiệm vụ của kho trước V26-89.
- NFR-6: Security: 100% yêu cầu giả mạo trong bộ kiểm thử chống gian lận bị từ chối mà không thay đổi ví, tiến độ hay trạng thái — nhận thưởng cho nhiệm vụ chưa "Hoàn thành", đã nhận, của HV khác hay workspace khác, của ngày đã qua hay chưa tới; nhận thưởng hoàn thành khi chưa đủ 3 nhiệm vụ "Hoàn thành"; số xu, mục tiêu hay tiến độ do thiết bị gửi; yêu cầu nhận thưởng có trường lạ — kể cả trường chỉ tới HV khác — bị từ chối là dữ liệu không hợp lệ (V26-97 Q6, 2026-12-04); chọn, đổi hay thêm nhiệm vụ từ thiết bị; báo tới cầu gỗ / chòi nghỉ mát hay báo chọn món ở Cửa hàng cho nhiệm vụ không thuộc ngày đó hay vượt mục tiêu; báo lượt chạy, câu đúng, chặng hay tình huống mà module 017, 018, 022 không ghi nhận; báo lời cầu nguyện, lần cúng dường, lần mua số hay lượt AI là triệu phú mà module 024, 021, 018 không ghi nhận (V26-89); mọi yêu cầu nhiệm vụ từ phiên GV.
- NFR-7: Accessibility: nút "Nhiệm vụ" và huy hiệu, hộp "Nhiệm vụ hôm nay", bảng "Nhiệm vụ hằng ngày" và thông báo hoàn thành đạt WCAG 2.1 AA (tương phản chữ ≥ 4,5:1, với bảng và hộp tối mờ trên bản 3D kể cả khi phần bản đồ phía sau toàn đen hay toàn trắng — V26-89; các tiêu chí 1.4.1, 1.4.3, 1.4.11, 2.1.1, 2.2.1, 2.4.3, 2.4.7, 4.1.2, 4.1.3); biểu tượng và viền của nút "Nhiệm vụ" và huy hiệu đạt tương phản ≥ 3:1 cả khi phần bản đồ phía sau toàn đen hay toàn trắng (như 019 AC-16.2); các trạng thái "Đang làm", "Hoàn thành", "Đã nhận" và huy hiệu nhận ra được không cần màu trong 100% trường hợp; quy tắc tiêu điểm của AC-15.2 đúng trong 100% lần thử.
- NFR-8: Usability: dùng được ở chiều rộng 360 – 430 px cầm dọc và từ 1024 px bằng chuột và bàn phím, không có cuộn ngang ở 360 – 1920 px; mọi nút của module ("Nhiệm vụ", "Đi tới", "Nhận thưởng", "Đóng", "Xem nhiệm vụ", "Để sau", "Thử lại") có vùng chạm ≥ 44 × 44 px; ở 390 × 844 và từ 1024 × 768 bảng hiển thị đủ 3 dòng nhiệm vụ, dòng thưởng và dòng "Làm mới sau …" không cần cuộn; 0 tên hay mô tả nhiệm vụ bị cắt ở 360 – 1920 px; nút "Nhiệm vụ" không chồng lên nút, bảng hay chữ nào khác của S26 (019, 020) ở mọi cửa sổ 360 × 640 – 1920 × 1080.
- NFR-9: Privacy: 0 trường nhiệm vụ, tiến độ, trạng thái, thông báo hay phần thưởng nhiệm vụ của một HV được gửi tới thiết bị của HV khác hoặc của GV, kiểm chứng bằng kiểm thử tự động bao phủ 100% màn hình S09, S10, S12, S23 – S32, T01, T04, T11, T15, T23 – T28 với ít nhất 2 HV có nhiệm vụ ở ít nhất 2 workspace (từ V26-89 thêm T29 của 024), trong đó 2 HV cùng ở thành phố trực tuyến (020); 100% yêu cầu của GV tới dữ liệu nhiệm vụ nhận câu trả lời như A05.
- NFR-10: Observability: 100% lần chọn nhiệm vụ (3 nhiệm vụ, chủ đề đã cố định của #12 và số chủ đề đã chọn trong vòng hiện tại — V26-89 —, nội dung đã cố định của #7 / #11 đã giao trước đó — chủ đề, dạng, tình huống —, nhiệm vụ bị loại vì điều kiện — trò chạy, AI là triệu phú, số may mắn), nhiệm vụ hoàn thành, chặng được tính hay không được tính cho "Hoàn thành chủ đề {X}" (đã tính trong ngày, lần đi của ngày trước), lần nhận thưởng (số xu), lần nhận thưởng bị từ chối (kèm lý do), phần thưởng hết hạn lúc 00:00 (số lượng mỗi HV-ngày) và xóa dữ liệu khi HV bị xóa được ghi nhật ký có cấu trúc gồm thời điểm, mã HV, mã workspace, ngày nhiệm vụ, loại thao tác, số xu (nếu có) và kết quả, không chứa họ tên hay email, truy vết được trong ≥ 90 ngày; mọi chỉ số của §2 tính được từ nhật ký này.
- NFR-11: Performance: (mới 2026-12-05, V26-99 — ngân sách của `docs/perf/2026-12-04-giai-tri-performance-plan.md` §1, đo bằng `node .sdd/scripts/sdd.mjs run perf` trên S26, phần tương tác có mở / đóng bảng "Nhiệm vụ hằng ngày") trên điện thoại tầm trung (hồ sơ `mid`: 390 × 844, tỷ lệ điểm ảnh 3, CPU chậm 4 lần, 4G nhanh) S26 giữ trung bình ≥ 55 khung hình/giây và p5 ≥ 45 trong lúc HV tương tác với bản đồ, nút "Nhiệm vụ", hộp và bảng, 0 khung hình dài hơn 100 ms, không tác vụ nào trên luồng chính dài hơn 200 ms, bản đồ 3D sẵn sàng ≤ 3 giây ở lần mở S26 đầu tiên và quay lại S26 từ S27 / S31 / S32 ≤ 0,5 giây với nút "Nhiệm vụ" hiển thị trong thời gian đó, bộ nhớ tăng ≤ 2 MB sau 3 vòng S26 ↔ S31 / S32 / S27; trên điện thoại yếu (hồ sơ `low`: 360 × 640, tỷ lệ điểm ảnh 2, CPU chậm 6 lần, 4G chậm) trung bình ≥ 30 khung hình/giây, p5 ≥ 25, ≤ 1 khung hình dài hơn 100 ms mỗi phút, tác vụ dài ≤ 300 ms, sẵn sàng ≤ 5 giây, quay lại ≤ 1 giây; ngữ cảnh 3D bị mất được khôi phục ≤ 2 giây với nhiệm vụ giữ nguyên trạng thái (AC-4.7); 0 phần tử của module (nút "Nhiệm vụ", hộp, bảng) làm nhòe phần bản đồ 3D phía sau; mọi chức năng của module có đủ trên mọi hồ sơ (không chức năng nào bị tắt vì máy chậm).

## 7. Key Entities

- **Nhiệm vụ (mẫu)** — một dòng của bảng "Kho nhiệm vụ (V26-89)" dưới đây (hoặc của bảng "Kho nhiệm vụ trước V26-89" với
  nhiệm vụ đã giao trước đó — AC-3.7): tên, mô tả ngắn, nhóm và phần thưởng ("Chủ đề" +50 xu, "Hoạt động" +40 xu, "Trò
  chơi" +30 xu; kho trước V26-89: độ khó "Dễ" +30 xu, "Vừa" +40 xu, "Khó" +50 xu), mục tiêu {b}, hoạt động, điều kiện tính
  tiến độ, điều kiện được chọn, điểm đích của "Đi tới". Cố định cho mọi HV và workspace, không ai sửa trong ứng dụng
  (AC-2.4, AC-14.2).
- **Nhóm** (V26-89) — vị trí của một nhiệm vụ trong 3 nhiệm vụ của ngày: "Chủ đề", "Hoạt động", "Trò chơi" (theo thứ tự
  này), mỗi nhóm có ô biểu tượng riêng; nhiệm vụ đã giao trước V26-89 nằm ở nhóm cùng vị trí ("Dễ" → "Chủ đề", "Vừa" →
  "Hoạt động", "Khó" → "Trò chơi") (AC-2.1, AC-3.7, AC-6.2).
- **Hoạt động** — nhóm các nhiệm vụ cùng nơi chơi / học. Kho V26-89: Chủ đề giao tiếp (S31, 9 chủ đề), Chùa (S32, 024), Số
  may mắn (S28, 021), Chạy cùng chibi (S23), AI là triệu phú (S25); "Cầu nguyện và cúng dường ở Chùa" và "Cầu nguyện ở Chùa"
  cùng là hoạt động Chùa (AC-2.8). Kho trước V26-89: Dạo thành phố (S26), Cửa hàng (S24), Chạy cùng chibi (S23), AI là triệu
  phú (S25), Nhà hàng (S31), Phố giao tiếp (chủ đề 2 – 9 — S29 / S30 hoặc S31; 3 nhiệm vụ của một ngày thuộc 3 hoạt động khác
  nhau).
- **Ngày nhiệm vụ** — một ngày theo giờ Việt Nam, từ 00:00:00 tới 23:59:59, theo thời gian của hệ thống (AC-2.5,
  AC-3.2).
- **Nhiệm vụ của ngày** — với mỗi HV và mỗi ngày nhiệm vụ: 3 nhiệm vụ đã chọn (một mỗi nhóm; trước V26-89: một mỗi độ khó), mỗi nhiệm vụ có tiến độ
  {a} (0 ≤ a ≤ b, không giảm), trạng thái "Đang làm" / "Hoàn thành" / "Đã nhận", thời điểm hoàn thành, thời điểm nhận;
  cùng trạng thái của thưởng hoàn thành (chưa đủ / "Hoàn thành" / "Đã nhận"). Được chọn một lần khi hệ thống cần lần
  đầu trong ngày (AC-2.2); hết hạn lúc 00:00:00 (AC-2.5) — phần thưởng chưa nhận bị bỏ, không chuyển sang ngày sau.
- **Vòng chủ đề** (V26-89) — với mỗi HV: các chủ đề đã được chọn cho nhóm "Chủ đề" trong vòng hiện tại (tối đa 9, theo thứ
  tự), lưu cùng mỗi ngày nhiệm vụ; ngày nhiệm vụ kế tiếp đọc vòng của ngày nhiệm vụ gần nhất trước nó. Vòng đủ 9 chủ đề →
  vòng mới, không bắt đầu bằng chủ đề của ngày nhiệm vụ gần nhất trước đó (AC-2.7).
- **Ngày nhiệm vụ gần nhất trước đó** (V26-89) — những ngày đã có nhiệm vụ được chọn cho HV, liên tiếp theo lịch hay không
  (HV không mở ứng dụng ngày nào thì ngày đó không có nhiệm vụ); quy tắc vòng chủ đề (AC-2.7) đọc ngày gần nhất, quy tắc
  không 3 ngày liền (AC-2.8) đọc hai ngày gần nhất.
- **Tổ hợp hợp lệ** (chỉ còn là lịch sử — kho trước V26-89; V26-89 thay bằng AC-2.7, AC-2.8) — bộ (Dễ, Vừa, Khó) thuộc 3
  hoạt động khác nhau, mọi nhiệm vụ thỏa "Được chọn khi": 20 / 17 tổ hợp khi mọi nhiệm vụ đủ điều kiện (còn / không còn
  #11), 13 / 10 khi thiếu điều kiện của AI là triệu phú, 3 / 3 khi thiếu cả điều kiện của Chạy cùng chibi; từ 2026-11-30 tới
  V26-89: 17 / 10 / 3. (V26-56: 31 / 20 / 6 với kho 11 nhiệm vụ.)
- **Nội dung cố định lúc chọn** (V26-59, V26-61, V26-89) — với #12 của một ngày: chủ đề, tên, mô tả, mục tiêu và điểm "Đi
  tới" (AC-2.6); với #7 và #11 đã giao trước V26-89: chủ đề, dạng ("Hoàn thành chủ đề" hay một tình huống), tình huống (nếu
  có), tên, mô tả, mục tiêu và điểm "Đi tới"; giữ nguyên cả ngày.
- **Đã xem hộp hôm nay** — với mỗi tài khoản HV và mỗi ngày nhiệm vụ: hộp "Nhiệm vụ hôm nay" đã được đóng hay bảng "Nhiệm
  vụ hằng ngày" đã được mở trong ngày đó chưa, chung cho mọi thiết bị (AC-5.1, AC-5.4).
- **Giao dịch xu (017)** — thêm hai loại: "Nhiệm vụ hằng ngày: {tên nhiệm vụ}" (cộng 30, 40 hoặc 50 xu theo nhóm — hay theo
  độ khó với nhiệm vụ đã giao trước V26-89 —, gắn với một nhiệm vụ của ngày) và "Thưởng hoàn thành 3 nhiệm vụ" (cộng 50 xu, gắn với một HV trong một ngày) (AC-11.1). Ví, số dư,
  "Lịch sử xu" thuộc 017.
- **Bảng "Kho nhiệm vụ (V26-89)" — kho hiện hành từ 2026-12-02 (nguyên văn — AC-2.1, AC-2.3, AC-2.6, AC-2.7, AC-2.8,
  AC-3.1, AC-3.6, AC-3.8, AC-6.2, AC-13.1; tên và mô tả ngắn là câu chữ hiển thị; #4 giữ số cũ, các nhiệm vụ mới đánh số
  tiếp từ #12):**

  | # | Tên nhiệm vụ | Mô tả ngắn | Nhóm · thưởng | Mục tiêu {b} | Hoạt động | Tính tiến độ (hệ thống ghi nhận) | Được chọn khi | "Đi tới" — điểm đích |
  |---|--------------|------------|---------------|--------------|-----------|----------------------------------|---------------|----------------------|
  | 12 | Cố định lúc chọn (AC-2.6, AC-2.7): "Hoàn thành chủ đề {tên chủ đề}" — một trong 9 chủ đề: Nhà hàng, Khách sạn, Siêu thị & chợ, Trà sữa & cà phê, Đi lại & hỏi đường, Bệnh viện & nhà thuốc, Ngân hàng & bưu điện, Ga tàu, Sân bay | "Vào {tên chủ đề} và học hết {n} chặng của câu chuyện trong hôm nay. Mỗi chặng học xong hôm nay được tính một lần." ({n} = số chặng) — với chủ đề 8 và 9: "Vào {tên chủ đề} ở ngoại ô và học hết {n} chặng …" (ví dụ "Vào Nhà hàng và học hết 5 chặng của câu chuyện trong hôm nay. Mỗi chặng học xong hôm nay được tính một lần.", "Vào Sân bay ở ngoại ô và học hết 4 chặng của câu chuyện trong hôm nay. Mỗi chặng học xong hôm nay được tính một lần.") | Chủ đề · +50 xu | Số chặng của câu chuyện: Nhà hàng 5, Khách sạn 5, Sân bay 4, các chủ đề khác 3 (022 AC-14.1) | Chủ đề giao tiếp | +1 cho mỗi chặng khác nhau của câu chuyện của đúng chủ đề đó được ghi nhận trong ngày (022 AC-19.2, AC-19.7; AC-3.6), ở bất kỳ lần đi hay thiết bị nào; chặng đã tính trong ngày không tính lại; chặng của chủ đề khác không tính | Luôn (chủ đề theo AC-2.7) | Cửa công trình của chủ đề — chủ đề 1 – 7 trên Phố giao tiếp, chủ đề 8 "Ga tàu", chủ đề 9 "Sân bay" — công trình |
  | 13 | Cầu nguyện và cúng dường ở Chùa | Vào Chùa, ngồi lên một bồ đoàn, gửi 1 lời cầu nguyện và cúng dường (số xu tùy bạn, ít nhất 10 xu). | Hoạt động · +40 xu | 2 | Chùa | +1 khi 024 lưu lời cầu nguyện đầu tiên của HV trong ngày; +1 khi 024 trừ xu lần cúng dường đầu tiên của HV trong ngày (AC-3.8); lời cầu nguyện hay lần cúng dường thêm trong ngày không tính | Số dư ví từ 10 xu | Cửa công trình "Chùa" (024, #17) — công trình |
  | 14 | Cầu nguyện ở Chùa | Vào Chùa, ngồi lên một bồ đoàn và gửi 1 lời cầu nguyện. | Hoạt động · +40 xu | 1 | Chùa | +1 khi 024 lưu một lời cầu nguyện của HV (AC-3.8) | Số dư ví dưới 10 xu (thay cho #13) | Như #13 |
  | 15 | Mua số may mắn | Vào Cửa hàng số may mắn và mua ít nhất 1 số cho lần quay tới. | Hoạt động · +40 xu | 1 | Số may mắn | +1 khi 021 ghi nhận một lần mua số đã trừ xu (AC-3.8); yêu cầu gửi lại của cùng lần mua không tính thêm | Số dư ví từ 100 xu | Cửa công trình "Cửa hàng số may mắn" (021) — công trình |
  | 4 | Chơi 1 lượt Chạy cùng chibi | Chơi hết 1 lượt Chạy cùng chibi và trả lời ít nhất 1 câu hỏi. | Trò chơi · +30 xu (kho trước V26-89: Dễ · +30 xu) | 1 | Chạy cùng chibi | +1 khi hệ thống ghi nhận kết quả của một lượt đã kết thúc (017 AC-4.7, AC-6.3, AC-12.4) có ít nhất 1 câu được trả lời và không bị từ chối | Ít nhất một cấp HSK có từ 10 mục từ vựng "Đã xuất bản", hoặc khi không nhiệm vụ trò chơi nào đủ điều kiện (AC-2.3) | Cửa công trình "Chạy cùng chibi" (019 #1) — công trình |
  | 16 | Chơi 1 lượt AI là triệu phú | Chơi hết 1 lượt AI là triệu phú (cược ít nhất 10 xu). Thắng hay thua đều được tính. | Trò chơi · +30 xu | 1 | AI là triệu phú | +1 khi 018 ghi nhận một lượt đã kết thúc, thắng hay thua (AC-3.8) | Số dư ví từ 10 xu và ít nhất một cấp HSK có từ 20 mục từ vựng "Đã xuất bản" | Cửa công trình "AI là triệu phú" (019 #2) — công trình |

  Theo nhóm: Chủ đề #12; Hoạt động #13 hoặc #14 (theo số dư), #15; Trò chơi #4, #16. Nhóm "Hoạt động" và "Trò chơi" chọn đều
  trong các nhiệm vụ đủ điều kiện của nhóm, trừ quy tắc không 3 ngày liền (AC-2.8). Nhiệm vụ cần tiêu xu: #13 (cúng dường ít
  nhất 10 xu), #15 (một số 100 xu), #16 (cược ít nhất 10 xu) — chỉ được chọn khi số dư lúc chọn đủ (AC-2.3); xu đã tiêu không
  được hoàn lại khi nhận thưởng. Mô tả của #4 bỏ "(3D hoặc Chế độ đơn giản)" từ 2026-12-04 (V26-96 bỏ Chế độ đơn giản;
  trước đó: "Chơi hết 1 lượt Chạy cùng chibi (3D hoặc Chế độ đơn giản) và trả lời ít nhất 1 câu hỏi."), cả ở kho trước V26-89.

- **Bảng "Kho nhiệm vụ trước V26-89" (không còn được chọn từ 2026-12-02 — chỉ còn là nhiệm vụ đã giao, hiển thị, tính và nhận
  thưởng được trong ngày được giao theo AC-3.7; nguyên văn — tên và mô tả ngắn là câu chữ hiển thị; viết lại 2026-11-29 cho
  V26-60, V26-61):**

  | # | Tên nhiệm vụ | Mô tả ngắn | Độ khó · thưởng | Mục tiêu {b} | Hoạt động | Tính tiến độ (hệ thống ghi nhận) | Được chọn khi | "Đi tới" — điểm đích |
  |---|--------------|------------|-----------------|--------------|-----------|----------------------------------|---------------|----------------------|
  | 1 | Dạo qua cầu gỗ | Đưa nhân vật của bạn tới cây cầu gỗ bắc qua hồ trong công viên. | Dễ · +30 xu | 1 | Dạo thành phố | +1 khi nhân vật của HV tới một điểm của mặt cầu gỗ (019 §7) trên bản 3D của S26 — đi qua hay dừng lại, bằng chạm bản đồ, "Chỉ đường" hay "Đi tới" (AC-13.6; bản 2D bỏ 2026-12-04, V26-96) | Luôn | Điểm đích "Hồ và cầu gỗ" của 019 (giữa mặt cầu) — địa điểm |
  | 2 | Nghỉ chân ở chòi nghỉ mát | Đưa nhân vật của bạn tới chòi nghỉ mát trong công viên. | Dễ · +30 xu | 1 | Dạo thành phố | +1 khi nhân vật tới một điểm của mặt đi được cách mép chòi nghỉ mát không quá 2 mét bản đồ trên bản 3D của S26 (AC-13.6; bản 2D bỏ 2026-12-04, V26-96) | Luôn | Điểm đích "Chòi nghỉ mát" của 019 — địa điểm |
  | 3 | Mặc thử 3 món ở Cửa hàng | Vào Cửa hàng và chọn 3 món khác nhau để mặc thử. Không cần mua. | Dễ · +30 xu | 3 | Cửa hàng | +1 cho mỗi món HV chọn trên S24 lần đầu trong ngày — trên kệ 3D hay danh sách tương đương (017 AC-19.1, AC-21.1, AC-21.3; bản 2D của S24 bỏ 2026-12-04, V26-96); chọn lại cùng món không tính | Luôn | Cửa công trình "Cửa hàng" (019 #3) — công trình |
  | 4 | Chơi 1 lượt Chạy cùng chibi | Chơi hết 1 lượt Chạy cùng chibi và trả lời ít nhất 1 câu hỏi. | Dễ · +30 xu | 1 | Chạy cùng chibi | +1 khi hệ thống ghi nhận kết quả của một lượt đã kết thúc (017 AC-4.7, AC-6.3, AC-12.4) có ít nhất 1 câu được trả lời và không bị từ chối | Ít nhất một cấp HSK có từ 10 mục từ vựng "Đã xuất bản" | Cửa công trình "Chạy cùng chibi" (019 #1) — công trình |
  | 5 | Trả lời đúng 10 câu trong Chạy cùng chibi | Trả lời đúng tổng cộng 10 câu hỏi trong các lượt Chạy cùng chibi hôm nay. | Vừa · +40 xu | 10 | Chạy cùng chibi | +k khi hệ thống ghi nhận kết quả của một lượt đã kết thúc, không bị từ chối, có k câu đúng ("Câu đúng: {k}/{q}" — 017 AC-6.4) | Như #4 | Như #4 |
  | 6 | (thôi giao từ V26-60) Vào Nhà hàng và gọi món | Vào Nhà hàng ở Phố giao tiếp và học xong 1 chặng của câu chuyện. | Vừa · +40 xu | 1 | Nhà hàng | +1 khi hệ thống ghi nhận một chặng bất kỳ của câu chuyện Nhà hàng đã xong (022 AC-19.2) | Không bao giờ — chỉ còn nhiệm vụ đã giao trước khi kho đổi (AC-3.7) | Cửa công trình "Nhà hàng" (022) — công trình |
  | 7 | Cố định lúc chọn (AC-2.6): chủ đề đã chuyển → "Hoàn thành chủ đề {tên chủ đề}"; chủ đề chưa chuyển → "Học tình huống «{tên tình huống}» ở {tên chủ đề}" (tình huống HSK 1 – 2) — từ 2026-11-30 chọn đều trong 8 chủ đề 2 – 9, luôn dạng chủ đề | dạng chủ đề: "Vào {tên chủ đề} ở Phố giao tiếp và học hết {n} chặng của câu chuyện trong hôm nay. Mỗi chặng học xong hôm nay được tính một lần." ({n} = số chặng) · dạng tình huống: "Vào {tên chủ đề} ở Phố giao tiếp, chọn tình huống «{tên tình huống}» và học tới câu cuối. Học lại cũng được tính." — với chủ đề 8 và 9 (V26-64), "Vào {tên chủ đề} ở ngoại ô" thay cho "Vào {tên chủ đề} ở Phố giao tiếp" (ví dụ "Vào Sân bay ở ngoại ô và học hết 4 chặng của câu chuyện trong hôm nay. …", "Vào Ga tàu ở ngoại ô và học hết 3 chặng …"; trước đó với chủ đề 8: "Vào Sân bay hoặc Ga tàu ở ngoại ô") | Vừa · +40 xu | dạng chủ đề: số chặng — Khách sạn 5, Sân bay 4, chủ đề 3 – 8 là 3 (V26-62 – V26-64) · dạng tình huống: 1 | Phố giao tiếp | dạng chủ đề: +1 cho mỗi chặng khác nhau của câu chuyện của chủ đề đó được ghi nhận trong ngày (022 AC-19.7, AC-3.6); dạng tình huống: +1 khi đúng tình huống đó được hoàn thành (022 AC-10.1), kể cả học lại, hoặc khi chặng tương ứng được ghi nhận nếu chủ đề được chuyển trong ngày (AC-3.7); tình huống khác không tính | Luôn | Cửa công trình của chủ đề đã cố định (chủ đề 8: "Ga tàu", chủ đề 9: "Sân bay" — V26-64; trước đó chủ đề 8: "Sân bay") — công trình |
  | 8 | Trả lời đúng 5 câu trong AI là triệu phú | Trả lời đúng tổng cộng 5 câu trong các lượt AI là triệu phú hôm nay. Mỗi lượt cần cược ít nhất 10 xu. | Khó · +50 xu | 5 | AI là triệu phú | +1 cho mỗi câu hệ thống chấm là đúng (018 AC-7.2, AC-8.1), dù lượt sau đó thắng hay thua; câu sai, hết giờ hay được bỏ qua không tính | Số dư ví từ 10 xu và ít nhất một cấp HSK có từ 20 mục từ vựng "Đã xuất bản" | Cửa công trình "AI là triệu phú" (019 #2) — công trình |
  | 9 | Trả lời đúng 20 câu trong Chạy cùng chibi | Trả lời đúng tổng cộng 20 câu hỏi trong các lượt Chạy cùng chibi hôm nay. | Khó · +50 xu | 20 | Chạy cùng chibi | Như #5 | Như #4 | Như #4 |
  | 10 | Hoàn thành chủ đề Nhà hàng | Vào Nhà hàng ở Phố giao tiếp và học hết 5 chặng của câu chuyện trong hôm nay. Mỗi chặng học xong hôm nay được tính một lần. | Khó · +50 xu | 5 | Nhà hàng | +1 cho mỗi chặng khác nhau của câu chuyện Nhà hàng được ghi nhận trong ngày (022 AC-19.7, AC-3.6), ở bất kỳ lần đi nào kể cả sau "Học lại" hay "Bắt đầu lại từ đầu"; chặng đã tính trong ngày không tính lại | Luôn | Cửa công trình "Nhà hàng" (022) — công trình |
  | 11 | Cố định lúc chọn (AC-2.6): "Học tình huống «{tên tình huống}» ở {tên chủ đề}" (tình huống HSK 3 của chủ đề chưa chuyển) | "Vào {tên chủ đề} ở Phố giao tiếp, chọn tình huống «{tên tình huống}» và học tới câu cuối. Học lại cũng được tính." (chủ đề 8 như #7) | Khó · +50 xu | 1 | Phố giao tiếp | Như #7 dạng tình huống | Còn ít nhất một chủ đề 2 – 8 chưa chuyển sang câu chuyện 3D có tình huống HSK 3 — từ 2026-11-30 không còn (V26-63), #11 không được chọn | Như #7 |

  (Trước V26-89.) Theo độ khó: Dễ #1 – #4, Vừa #5 và #7, Khó #8 – #11 (#11 chỉ khi còn chủ đề chưa chuyển có tình huống HSK 3). Kho đang
  giao: 10 nhiệm vụ (#6 thôi giao); từ 2026-11-30 chỉ 9 được chọn (#11 không còn chủ đề chưa chuyển). Đã thôi giao (chỉ còn là nhiệm vụ đã giao — AC-3.7): #6 "Vào Nhà hàng và gọi món" và #10
  cũ "Hoàn thành 2 chặng ở Nhà hàng" (V26-60); #7 cũ "Học 1 tình huống ở Phố giao tiếp" và #11 cũ "Học 2 tình huống ở Phố
  giao tiếp" (V26-59). "Công trình" = làm nổi bật công trình khi đi tới, tới nơi quay về phía cửa, không mở (AC-13.1,
  AC-13.2); "địa điểm" = không làm nổi bật công trình nào. Không có nhiệm vụ nào cần mua gì, tiêu xu (trừ cược tối thiểu
  10 xu của #8, do chủ dự án nêu tên) hay cần một HV khác.

- **Câu chữ giao diện (nguyên văn; {a}, {b}, {d}, {k}, {u}, {x}, {h}, {m} là số; ngày "dd/MM/yyyy" giờ Việt Nam):**

  | Chỗ | Câu chữ | AC |
  |-----|---------|----|
  | Nút trên S26 | "Nhiệm vụ" · tên đọc được "Nhiệm vụ, {k} phần thưởng chờ nhận" / "Nhiệm vụ, còn {u} nhiệm vụ đang làm" / "Nhiệm vụ, đã nhận hết phần thưởng hôm nay" | AC-4.1, AC-4.3 |
  | Hộp hằng ngày | "Nhiệm vụ hôm nay" · "Hôm nay · {dd/MM/yyyy}" · "Hoàn thành nhiệm vụ để nhận xu. Nhớ nhận thưởng trước 00:00 — phần thưởng chưa nhận sẽ mất khi sang ngày mới." · "Hoàn thành cả 3 nhiệm vụ: +50 xu" · "Xem nhiệm vụ" · "Để sau" | AC-5.1 – AC-5.3 |
  | Bảng | "Nhiệm vụ hằng ngày" · "Hôm nay · {dd/MM/yyyy}" · "Đóng" · "Chủ đề" / "Hoạt động" / "Trò chơi" (V26-89; trước đó "Dễ" / "Vừa" / "Khó") · "{a}/{b}" · "+{x} xu" · "Đang làm" · "Đi tới" · "Hoàn thành" · "Nhận thưởng" · "Đã nhận" · "Hoàn thành cả 3 nhiệm vụ" · "{d}/3" · "+50 xu" · "Xu từ nhiệm vụ không tính vào giới hạn 300 xu mỗi ngày của Chạy cùng chibi." | AC-6.1, AC-6.2, AC-9.1, AC-9.2 |
  | Nhiệm vụ (V26-89) | "Hoàn thành chủ đề {tên chủ đề}" (9 chủ đề, ví dụ "Hoàn thành chủ đề Nhà hàng" "{a}/5", "Hoàn thành chủ đề Sân bay" "{a}/4") · "Cầu nguyện và cúng dường ở Chùa" · "Cầu nguyện ở Chùa" · "Mua số may mắn" · "Chơi 1 lượt Chạy cùng chibi" · "Chơi 1 lượt AI là triệu phú" · mô tả ngắn của bảng "Kho nhiệm vụ (V26-89)" | AC-2.1, AC-2.6, AC-6.2 |
  | Tên đọc được của dòng | "{nhóm}, {tên nhiệm vụ}, {a} trên {b}, cộng {x} xu, {trạng thái}" · "Hoàn thành cả 3 nhiệm vụ, {d} trên 3, cộng 50 xu, {trạng thái}" | AC-15.3 |
  | Nhiệm vụ Phố giao tiếp (V26-59, V26-61; trước V26-89) | "Hoàn thành chủ đề {tên chủ đề}" · "Học tình huống «{tên tình huống}» ở {tên chủ đề}" · mô tả của #7 / #11 (bảng "Kho nhiệm vụ") · (V26-60) "Hoàn thành chủ đề Nhà hàng" · (V26-62 – V26-64) "Hoàn thành chủ đề Khách sạn" ("{a}/5"), "Hoàn thành chủ đề Sân bay" ("{a}/4"), "Hoàn thành chủ đề Ga tàu" ("{a}/3") | AC-2.6, AC-6.2 |
  | Đếm ngược | "Làm mới sau {h} giờ {m} phút" · "Làm mới sau {m} phút" · "Làm mới sau chưa đầy 1 phút" · "Phần thưởng chưa nhận sẽ mất lúc 00:00." | AC-6.4 |
  | Nhận thưởng | "+{x} xu đã được cộng vào ví." · "+50 xu đã được cộng vào ví." · "Phần thưởng này đã được nhận." · "Đã sang ngày mới. Phần thưởng của ngày {dd/MM/yyyy} không còn nhận được." · "Chưa nhận được thưởng. Vui lòng thử lại." · "Đã sang ngày mới. Đây là nhiệm vụ của hôm nay." | AC-8.1, AC-9.3, REQ-10 |
  | Lỗi tải | "Không tải được nhiệm vụ. Vui lòng thử lại." · "Thử lại" | AC-4.5 |
  | Thông báo hoàn thành | "Hoàn thành nhiệm vụ "{tên nhiệm vụ}"! Mở Nhiệm vụ trên bản đồ để nhận +{x} xu." · "Hoàn thành nhiệm vụ "{tên nhiệm vụ}"! Bạn đã xong cả 3 nhiệm vụ hôm nay — mở Nhiệm vụ trên bản đồ để nhận thưởng." · "Đóng" | AC-12.1 – AC-12.3 |
  | Bản 2D (bỏ 2026-12-04, V26-96) | — (trước đó: "Bạn đã tới Hồ và cầu gỗ." · "Bạn đã tới Chòi nghỉ mát.") | AC-13.6 |
  | "Lịch sử xu" (017) | "Nhiệm vụ hằng ngày: {tên nhiệm vụ}" · "Thưởng hoàn thành 3 nhiệm vụ" | AC-11.1 |

- Tham chiếu (không thuộc module này): ví xu, giao dịch, "Lịch sử xu", giới hạn 300 xu / ngày, lượt chạy và Cửa hàng
  (017); lượt, cược, chấm câu của AI là triệu phú (018); S26, công trình, mặt đi được, nhân vật đi bộ, "Chỉ đường", màn
  hình "Không tải được hình 3D" (V26-96), kiểu giọt nước (019); thành phố trực tuyến, "Quy tắc trò chuyện", bảng chat (020); Cửa hàng số may mắn (021);
  chặng, câu chuyện 3D, tình huống, trạng thái "Hôm nay", số chặng hôm nay và lộ trình chuyển chủ đề (022); Chùa, bồ đoàn,
  lời cầu nguyện, cúng dường (024); Kho tự học (016); tài khoản HV, khóa, xóa, A01, A05 (001).

## 8. Edge Cases & Error Handling

- **(V26-89) Ngày đầu của kho mới:** HV đã có nhiệm vụ của ngày 02/12 theo kho cũ ("Dạo qua cầu gỗ", …) → giữ cả ngày với luật
  và phần thưởng cũ, hiển thị ở dòng "Chủ đề" / "Hoạt động" / "Trò chơi" cùng vị trí (AC-3.7); từ ngày nhiệm vụ kế tiếp chỉ
  giao theo kho V26-89, vòng chủ đề bắt đầu mới (chưa có vòng nào).
- **(V26-89) Vòng chủ đề:** 9 ngày nhiệm vụ liên tiếp → 9 chủ đề khác nhau; ngày thứ 10 bắt đầu vòng mới, không bao giờ là chủ
  đề của ngày thứ 9 (AC-2.7). HV nghỉ 5 ngày (không mở ứng dụng) → không có nhiệm vụ những ngày đó; vòng tiếp tục từ ngày nhiệm
  vụ gần nhất (giả định §12). Đặt lại nhiệm vụ bằng công cụ dev không đổi vòng đã lưu.
- **(V26-89) Không 3 ngày liền:** ngày 1 và ngày 2 nhóm "Hoạt động" đều là Chùa (#13 hay #14) → ngày 3 là "Mua số may mắn" nếu
  HV có từ 100 xu; HV có dưới 100 xu → Chùa cả ngày 3 (không còn lựa chọn khác — AC-2.8). Tương tự nhóm "Trò chơi": HV không
  đủ điều kiện AI là triệu phú → "Chơi 1 lượt Chạy cùng chibi" mỗi ngày. Nhiệm vụ của kho cũ ở 2 ngày trước cũng được tính theo
  hoạt động của nó (ví dụ "Trả lời đúng 20 câu trong Chạy cùng chibi" ở vị trí "Khó" là hoạt động Chạy cùng chibi).
- **(V26-89) Số dư lúc chọn:** 9 xu → "Cầu nguyện ở Chùa" (0/1), không bao giờ "Mua số may mắn" hay "Chơi 1 lượt AI là triệu
  phú"; 50 xu → Chùa có cúng dường (0/2), không có số may mắn; số dư đổi sau khi chọn → nhiệm vụ giữ nguyên (AC-2.4). HV được
  giao "Cầu nguyện và cúng dường ở Chùa" rồi tiêu hết xu → vẫn cần một lần cúng dường (ít nhất 10 xu); có thể kiếm xu bằng trò
  chạy hay nhận thưởng nhiệm vụ khác.
- **(V26-89) Chùa:** gửi 3 lời cầu nguyện → vẫn 1/2 tới khi cúng dường; cúng dường 2 lần → chỉ tính 1; lời cầu nguyện thứ 11
  trong ngày bị 024 từ chối → không tính (AC-3.3). Lời cầu nguyện gửi lại cùng mã yêu cầu → không tính thêm. Cúng dường trước,
  cầu nguyện sau → cũng "2/2".
- **(V26-89) Số may mắn:** mua 1 – 10 số trong một lần xác nhận → +1 (1/1); lần mua bị từ chối (hết lần quay, quá 10 vé, thiếu
  xu) → không tính; mua lúc 20:00:00 trở đi (thuộc lần quay ngày mai) → vẫn tính cho ngày nhiệm vụ đang diễn ra.
- **(V26-89) AI là triệu phú:** lượt thắng (≥ 18/20) hay thua (câu sai thứ 3) đều "1/1"; lượt HV tự bỏ cuộc giữa chừng cũng là lượt
  kết thúc (thua) → tính; lượt bỏ dở bị 018 xử thua sau 60 phút → tính cho ngày hệ thống ghi nhận lượt kết thúc
  (có thể là ngày sau). Lượt đang chơi qua 00:00 → tính cho ngày lượt kết thúc.
- **(V26-89) "Hoàn thành chủ đề Nhà hàng" nhóm "Chủ đề" (+50 xu) và nhiệm vụ cũ "Hoàn thành chủ đề Nhà hàng" nhóm "Khó" (+50 xu):**
  cùng tên, cùng mục tiêu 5, cùng phần thưởng; chỉ khác vị trí dòng.


- **(V26-62 – V26-64) Mục tiêu theo số chặng:** "Hoàn thành chủ đề Khách sạn" xong ở "5/5", "Hoàn thành chủ đề Sân bay" ở
  "4/4", các chủ đề khác ở "3/3" (AC-2.6, AC-3.6); học câu chuyện Ga tàu không tính cho "Hoàn thành chủ đề Sân bay" và ngược
  lại.
- **(V26-64) Nhiệm vụ đã giao theo kho cũ của chủ đề 8:** tên hiện hành "… ở Ga tàu" (tên chủ đề mới), "Đi tới" về cửa "Ga
  tàu"; một nhiệm vụ "Học tình huống «Làm thủ tục bay» …" đã giao vẫn "1/1" khi HV học xong chặng 1 của câu chuyện Sân bay
  (AC-3.7). "Hoàn thành chủ đề Ga tàu & sân bay" đã giao trước V26-64 (mục tiêu 3) được tính bằng các chặng của câu chuyện
  Ga tàu hiện hành.
- **(V26-63) Không còn nhiệm vụ "Khó" của Phố giao tiếp:** tổ hợp chỉ có "Khó" là #8, #9 hay #10; khi HV thiếu cả điều kiện
  của Chạy cùng chibi, "Khó" luôn là "Hoàn thành chủ đề Nhà hàng" (3 tổ hợp).

- **(V26-61) Nhiệm vụ "Hoàn thành chủ đề {X}":** học chặng 1 – 2 của Khách sạn trên điện thoại ("2/3"), chặng 3 trên máy
  tính → "3/3", "Hoàn thành"; học lại chặng 1 trong ngày → không tăng (AC-3.6). Lần đi Khách sạn để mở qua 00:00, chặng 3
  xong lúc 00:01 → chặng bị 022 từ chối, không tính cho ngày nào (AC-3.3, 022 AC-19.8).
- **(V26-61) Chủ đề được chuyển trong ngày:** 07:00 được giao "Học tình huống «Nhận phòng» ở Khách sạn"; 10:00 Khách sạn được
  chuyển → nhiệm vụ giữ nguyên tên và mục tiêu 1 (AC-2.6); học xong chặng 1 "Nhận phòng" của câu chuyện → "1/1" (AC-3.7).
  Từ ngày sau #7 với Khách sạn là "Hoàn thành chủ đề Khách sạn".
- **(V26-61) Hết chủ đề chưa chuyển có tình huống HSK 3** (sau khi chủ đề 4, 6, 7, 8 đều đã chuyển) → #11 không còn được
  giao; ngày đó "Khó" lấy từ #8, #9, #10 (AC-2.3); số tổ hợp 17 (§7).
- **(V26-60) Kho đổi giữa ngày:** nhiệm vụ đã giao theo kho cũ trong ngày (ví dụ "Vào Nhà hàng và gọi món") vẫn hiện, tính và
  nhận thưởng được tới 00:00 (AC-3.7); ngày sau chỉ giao theo kho mới.

- **Ranh giới 00:00:** hoạt động hệ thống ghi nhận lúc 23:59:59,9 → tính cho ngày cũ; lúc 00:00:00,0 → cho ngày mới, chỉ
  khi khớp một nhiệm vụ của ngày mới (AC-3.2, NFR-4). "Nhận thưởng" bấm lúc 23:59:59 nhưng tới hệ thống 00:00:01 → bị từ
  chối "Đã sang ngày mới. Phần thưởng của ngày … không còn nhận được.", không cộng xu (AC-10.2). Bảng mở qua 00:00 → tự
  chuyển sang nhiệm vụ của ngày mới ≤ 5 giây (AC-10.4). Đồng hồ thiết bị sai → không ảnh hưởng.
- **Kết quả tới trễ:** lượt chạy kết thúc 23:58 nhưng kết quả chỉ tới hệ thống 00:03 (gửi lại theo 017 AC-7.7) → tính cho
  ngày 00:03 thuộc về (nếu ngày đó có nhiệm vụ "Chạy cùng chibi"), không cho ngày cũ; chặng của câu chuyện 3D xong lúc
  23:59 nhưng chỉ lưu được sau 00:00 → thuộc lần đi của ngày trước nên bị 022 từ chối, không tính cho ngày nào (022 AC-19.8). Lượt AI là triệu phú kéo qua 00:00 → mỗi câu tính cho ngày nó được
  chấm.
- **Hoạt động trước khi mở S26:** 06:00 HV mở S31 bằng đường dẫn cũ và học xong chặng 1 → nhiệm vụ của ngày được chọn
  ngay lúc đó (AC-2.2); nếu có #10 "Hoàn thành chủ đề Nhà hàng" thì chặng đó được tính "1/5"; 07:00 mở S26 → hộp "Nhiệm vụ
  hôm nay" hiện "1/5" (chưa "Hoàn thành").
- **Xong cả 3 trước khi mở S26:** hộp hiện 3 dòng "Hoàn thành", huy hiệu "4" (3 nhiệm vụ + thưởng hoàn thành).
- **Điều kiện đổi trong ngày:** #8 được chọn khi có 15 xu, sau đó HV tiêu hết ở Cửa hàng → #8 vẫn giữ (AC-2.4); HV có
  thể nhận xu từ trò chạy hay nhận thưởng một nhiệm vụ khác để đủ 10 xu cược. GV ngừng xuất bản từ vựng làm một cấp không
  còn đủ từ → nhiệm vụ vẫn giữ, HV chọn cấp khác. Số dư 9 xu lúc chọn → không có #8 trong ngày đó (AC-2.3, NFR-5).
- **Kho tự học thiếu từ ở mọi cấp:** không có #4, #5, #8, #9; nhiệm vụ của ngày lấy từ 3 tổ hợp còn lại (§7).
- **AI là triệu phú:** đúng 3 câu rồi thua (sai câu thứ 3) → 3/5 vẫn giữ (AC-3.4); dùng "50:50" rồi chọn đúng → tính;
  "Bỏ qua câu hỏi", hết giờ, chọn sai → không tính; "Dừng chơi" → các câu đúng trước đó vẫn tính.
- **Chạy cùng chibi:** lượt "Kết thúc lượt" ngay khi chưa trả lời câu nào → không tính cho #4 (cần ít nhất 1 câu được trả
  lời) và +0 cho #5, #9; lượt bỏ dở (đóng ứng dụng) hay bị từ chối → không tính (AC-3.3); lượt sau khi đã đủ 300 xu của
  ngày → vẫn tính (AC-3.4). (Chế độ đơn giản bỏ 2026-12-04, V26-96; lượt đơn giản cũ đã được hệ thống ghi nhận trước đó
  vẫn tính như mọi lượt.)
- **Nhà hàng (V26-60):** "Hoàn thành chủ đề Nhà hàng" cần đủ 5 chặng khác nhau trong cùng ngày, ở một hay nhiều lần đi;
  HV đang ở chặng 3 từ hôm qua → lần đi cũ không được tiếp tục (022 AC-14.7), phải học lại từ chặng 1; "Học lại" hay "Bắt
  đầu lại từ đầu" không làm giảm tiến độ đã ghi nhận, chặng học lại trong ngày không tính thêm; rời giữa chặng → không tính.
- **Phố giao tiếp (V26-59, V26-61):** nhiệm vụ dạng tình huống chỉ tính đúng tình huống đã cố định (học tình huống khác
  của cùng chủ đề không tính), học lại cũng tính; dạng chủ đề tính từng chặng khác nhau trong ngày; tình huống của Nhà hàng
  (đường dẫn cũ tới S30 1.1 – 1.3 mở S31) → tính cho #10, không cho #7 / #11.
- **Cửa hàng:** chọn cùng một món 3 lần → 1/3; chọn món đã sở hữu → tính; chọn món trong danh sách tương đương → tính
  (bản 2D của S24 bỏ 2026-12-04, V26-96).
- **Dạo thành phố:** đi qua cầu gỗ trên đường tới nơi khác → tính #1; thiết bị giảm chuyển động (nhân vật đặt ngay tại
  đích) → tính khi nhân vật được đặt tại điểm đó; chọn "Đi tới" rồi rời S26 trước khi nhân vật tới nơi → không tính (AC-13.6;
  việc ghi nhận ngay trên bản 2D bỏ 2026-12-04, V26-96).
- **Hai thiết bị:** cùng nhận một phần thưởng → một lần cộng, máy kia "Phần thưởng này đã được nhận." (AC-10.1). Hộp "Nhiệm
  vụ hôm nay" hiện trên cả hai máy mở S26 gần như cùng lúc → chấp nhận; đóng ở một máy thì lần mở sau không hiện nữa
  (AC-5.4).
- **Mất kết nối khi nhận thưởng:** "Chưa nhận được thưởng. Vui lòng thử lại." (AC-10.3); nếu hệ thống đã cộng trước khi
  mất kết nối → lần tải sau hiển thị "Đã nhận" và số dư mới; bấm lại → "Phần thưởng này đã được nhận.", không cộng lần hai.
- **Thứ tự hộp trên S26:** HV mở S26 lần đầu đời → "Quy tắc trò chuyện" (020) trước → "Tôi đã hiểu" → "Nhiệm vụ hôm nay"
  (AC-5.5). Lời mời trò chuyện tới khi hộp "Nhiệm vụ hôm nay" đang chờ → lời mời trước, hộp nhiệm vụ sau. Hộp "Cách chơi"
  của 021 (S28) hay 017 nằm trên màn hình khác nên không bao giờ chồng với hộp nhiệm vụ.
- **HV đã mở bảng sớm:** HV mở bảng trên máy tính lúc 07:00 trước khi hộp kịp hiện → lần mở S26 sau trong ngày không có
  hộp (AC-5.1).
- **Ở lại S26 qua 00:00:** hộp của ngày mới không tự hiện; nội dung bảng / hộp đang mở chuyển sang ngày mới (AC-10.4); lần
  mở S26 kế tiếp trong ngày mới hiện hộp nếu chưa mở bảng.
- **HV mới kích hoạt lúc 15:00:** mở S26 → nhiệm vụ của ngày, đủ phần thưởng tới 00:00.
- **Khóa / xóa:** HV bị khóa lúc 10:00 với 1 nhiệm vụ "Hoàn thành" chưa nhận, mở khóa 16:00 → vẫn nhận được; mở khóa sau
  00:00 → mất (AC-8.3, AC-14.4). HV bị xóa → không truy cập được ngay, xóa trong 24 giờ (AC-14.5).
- **Đường dẫn trực tiếp / yêu cầu tự tạo:** GV → như A05 (AC-1.3); HV gửi yêu cầu nhận thưởng của HV khác hay workspace
  khác → như A05 (AC-14.3); yêu cầu nhận thưởng nhiệm vụ chưa xong hay gửi số xu → bị từ chối (NFR-6).
- **Thông báo khi HV không ở màn hình của hoạt động:** kết quả lượt chạy gửi lại thành công khi HV đang ở S01 → không có
  thông báo; huy hiệu cập nhật ở lần mở S26 kế tiếp (AC-4.4).
- **Cửa sổ thấp (điện thoại cầm ngang 640 × 360):** bảng cuộn bên trong, không cuộn ngang (AC-7.1, NFR-8).
- **(V26-96) 3D không chạy được** (không có WebGL, phần 3D không tải được, cảnh 3D lỗi hay mất ngữ cảnh): S26 chỉ hiện "Không
  tải được hình 3D" và "Về trang chủ" (019) — không nút "Nhiệm vụ", không hộp, không bảng, không "Đi tới"; hộp "Nhiệm vụ hôm
  nay" không bị coi là đã xem; HV vẫn làm được nhiệm vụ ở S31, S32, S28, S25 (nếu các màn đó chạy được 3D) và nhận thưởng ở lần
  S26 kế tiếp hiển thị được bản đồ trong cùng ngày (AC-4.6). Từ V26-99 màn hình lỗi chỉ hiện khi khôi phục thất bại (dưới).
  ~~Thiết bị yếu (FPS thấp) vẫn là bản đồ 3D đã dừng chuyển động liên tục — "Đi tới" theo AC-13.4.~~ (bỏ 2026-12-05, V26-99:
  thiết bị yếu chỉ bị hạ chất lượng hình, nhân vật vẫn đi bộ.)
- **(V26-99) Mất ngữ cảnh 3D khi đang dùng nhiệm vụ** (điện thoại chuyển sang ứng dụng khác rồi quay lại, thiếu bộ nhớ đồ
  họa): bảng đang mở vẫn mở, "Đang tải lại hình…" hiện từ giây thứ 1; ngữ cảnh trở lại trong 3 giây → bản đồ vẽ lại, nhân
  vật đang "Đi tới" Chùa đi tiếp tới cửa Chùa, "Nhận thưởng" vẫn bấm được (AC-4.7). Không trở lại trong 3 giây → màn hình
  "Không tải được hình 3D" (019) và AC-4.6 — một hộp "Nhiệm vụ hôm nay" chưa đóng không bị coi là đã xem.
- **(V26-99) Phần 3D không tải được khi mở S26** (mạng chập chờn, bản phát hành mới): màn hình đang tải "Đang tải Giải
  trí…" vẫn hiện trong lúc thử lại; không hộp nào hiện trên nó; bản đồ hiện → hộp "Nhiệm vụ hôm nay" hiện như thường
  (AC-4.8).
- **(V26-99) Máy chậm:** chất lượng hình hạ dần (019 AC-11.6), mọi chức năng của nhiệm vụ giữ nguyên, "Đi tới" vẫn đi bộ
  (AC-13.4); khung bảng / hộp không làm nhòe bản đồ phía sau trên mọi máy (AC-5.7, AC-7.1).
- **(V26-97 Q6) Yêu cầu nhận thưởng tự tạo có trường lạ** (ví dụ `userId` của HV khác, số xu): bị từ chối là dữ liệu không hợp
  lệ, không đổi gì (NFR-6); đường dẫn không tồn tại hay phần thưởng của HV / workspace khác → như A05 (AC-14.3).
- **Danh sách "Người chơi online" (020) đang mở:** nút "Nhiệm vụ" vẫn chọn được; chọn nó → danh sách đóng, bảng mở (AC-7.3).
- **Nhận thưởng bằng bàn phím:** Enter trên "Nhận thưởng" → dòng "Đã nhận", tiêu điểm sang nút kế tiếp (hay tiêu đề khi là nút
  cuối); Esc vẫn đóng bảng (AC-15.6).

## 9. Out of Scope

- Nhiệm vụ tuần / tháng, chuỗi ngày đăng nhập liên tiếp, thành tích, bảng xếp hạng nhiệm vụ.
- Đổi / chọn lại nhiệm vụ ("reroll"), bỏ qua nhiệm vụ, tự chọn nhiệm vụ, nhiều hơn 3 nhiệm vụ mỗi ngày, chuyển phần
  thưởng chưa nhận sang ngày sau, "Nhận tất cả".
- GV tạo nhiệm vụ, sửa kho nhiệm vụ, phần thưởng hay mục tiêu; GV xem nhiệm vụ hay thống kê của HV; màn hình GV cho Nhiệm
  vụ hằng ngày.
- Thông báo đẩy, email, huy hiệu ngoài S26 (ví dụ trên mục "Giải trí" của thanh tab hay trên S01); âm thanh thông báo.
- Nhiệm vụ mua món ở Cửa hàng, cần một HV khác (trò chuyện 020) hay thuộc các module chưa xây dựng (012 – 015); những nhiệm
  vụ này có thể thêm ở một lần đổi spec sau. (Từ V26-89, mua số may mắn 021 và cúng dường ở Chùa 024 là nhiệm vụ nhóm
  "Hoạt động" theo quyết định của chủ dự án — chỉ giao khi số dư lúc chọn đủ, AC-2.3.)
- Nhiều hơn 3 nhóm, đổi phần thưởng của nhóm, nhiệm vụ "Chủ đề" với chủ đề do HV chọn, tắt vòng chủ đề hay quy tắc không 3
  ngày liền (V26-89).
- Phần thưởng khác xu (trang bị, huy hiệu, danh hiệu); xu nhân đôi theo sự kiện.
- Lịch sử nhiệm vụ các ngày trước (ngoài các giao dịch đã nhận trong "Lịch sử xu").
- Hiển thị nhiệm vụ trên bản đồ (biểu tượng trên công trình, mũi tên dẫn đường) ngoài "Đi tới" và huy hiệu.
- Màn hình hay mã màn hình mới; mục "Nhiệm vụ" trong danh sách tương đương của 019 (019 không còn lưới thẻ 2D từ V26-96).
- (V26-96, 2026-12-04) Bản 2D của S26 và mọi thay thế 2D cho nút, hộp, bảng hay "Đi tới"; nút, hộp hay bảng nhiệm vụ trên màn
  hình "Không tải được hình 3D"; "Chế độ đơn giản" của trò chạy.

## 10. Assumptions & Dependencies

**Cập nhật 2026-12-05 (V26-99).** V26-99 (chủ dự án canh, 2026-12-04: «tất cả các hoạt động user tương tác trong map phải
thật tối ưu và mượt … không bị hạn chế bất kỳ tính năng nào») đã được xây trước khi đổi spec (mã là chuẩn): nút, bảng và hộp
của 023 dùng nền pha sẵn màu (`--chat-panel` ≈ 70 %, `--chat-panel-solid` 97 %; nút theo giọt nước 019), không còn làm nhòe
bản đồ; mã của module 023 không cần đổi cho khôi phục ngữ cảnh 3D hay thử lại phần 3D — lớp nhiệm vụ chỉ bị gỡ khi 019 hiện
màn hình lỗi (AC-4.6), còn trong lúc chờ ngữ cảnh trở lại nó ở nguyên (AC-4.7) và trong lúc thử tải lại nó chờ màn hình đang
tải đóng (AC-4.8). Phụ thuộc: **019** — AC-11.6 (hạ chất lượng hình thay cho "đứng yên"), AC-11.7, AC-11.10 – AC-11.12 (khôi
phục, thử lại, ghi nhận lỗi qua `POST /api/client-events`, không PII), AC-16.1 (giọt nước pha sẵn màu); **020** — bảng chat
cùng nền pha sẵn màu; ADR-0014 (bản đồ S26 được giữ suốt lượt ở khu Giải trí — trang S26 và lớp nhiệm vụ vẫn gắn lại mỗi lần
quay lại, nên AC-4.4 / AC-5.1 không đổi). Đo hiệu năng: chỉ giả lập (hồ sơ `mid` / `low` của `tests/perf/`, GPU của máy đo),
chưa có thiết bị thật (giả định V26-99). **Khoảng cách đã biết (đo 2026-12-05, `docs/perf/runs/2026-12-05-1443-mid`,
`…-1451-low`; ngân sách NFR-11 giữ nguyên làm mục tiêu):** S26 — `mid`: sẵn sàng lần đầu 4,3 s (ngân sách ≤ 3 s), 3 khung
hình > 100 ms (0), tác vụ dài nhất 0,25 s (≤ 0,2 s), bộ nhớ +4,6 MB sau 3 vòng (≤ 2 MB); FPS 58,5 / p5 59,5, quay lại 0,26 s
và khôi phục ngữ cảnh đạt. `low`: sẵn sàng 9,1 s (≤ 5 s), 6 khung hình > 100 ms (≤ 1 / phút), tác vụ dài nhất 0,44 s
(≤ 0,3 s); FPS 52,1 / p5 29,9, quay lại 0,46 s đạt. Giả định ở §12 Session 2026-12-05 (V26-99).

**Cập nhật 2026-12-04 (V26-96, V26-97).** V26-96 (chủ dự án canh, 2026-12-04) đã được xây trước khi đổi spec: các màn Giải trí
không còn bản 2D; khi 3D không chạy được, S26 hiện skeleton, "Không tải được hình 3D" và "Về trang chủ" (S01), không thử lại —
023 không hiển thị gì trên màn hình đó (AC-4.6). Phụ thuộc: **019** sở hữu màn hình lỗi đó và việc S26 ở bản đồ 3D "đứng yên"
khi FPS thấp (AC-13.4 không đổi); **017** bỏ "Chế độ đơn giản" (lượt đơn giản cũ vẫn đọc được) — mô tả của nhiệm vụ #4 bỏ
"(3D hoặc Chế độ đơn giản)": câu chữ đang xây vẫn còn cụm này và **cần sửa khi thực hiện** (TC-035). V26-97 Q6 (giả định theo
đề xuất của kế hoạch sửa QA, chủ dự án không được hỏi): trường lạ trong yêu cầu nhận thưởng → dữ liệu không hợp lệ, như mã đã
xây. Các hành vi sửa sau lượt QA 2026-12-03 (AC-6.3, AC-7.1, AC-7.3, AC-7.5, AC-15.6, NFR-8) đã được xây; spec ghi lại để kiểm
thử. Giả định ở §12 Session 2026-12-04 (V26-96, V26-97).

**Cập nhật 2026-12-03 (V26-89, đưa vào spec ở V26-95).** Quyết định V26-89 của chủ dự án (2026-12-02) đã được xây trước khi
đổi spec: 3 nhóm "Chủ đề" (+50) / "Hoạt động" (+40) / "Trò chơi" (+30), vòng chủ đề lưu cùng mỗi ngày nhiệm vụ, quy tắc không
3 ngày liền, kho cũ không còn được chọn (nhiệm vụ đã giao vẫn đọc được — AC-3.7), bảng / hộp kiểu bảng chat 020. Phụ thuộc
mới: **024** — một lời cầu nguyện được lưu (024 REQ lời cầu nguyện) và một lần cúng dường đã trừ xu được báo cho 023; thông
báo hoàn thành hiện trên S32; "Đi tới" tới cửa "Chùa" (#17). **021** — một lần mua số đã trừ xu (không tính yêu cầu gửi lại)
được báo cho 023; thông báo hoàn thành hiện trên S28; "Đi tới" tới cửa "Cửa hàng số may mắn". **018** — một lượt đã kết thúc
(thắng hay thua, cả khi 018 xử thua lượt bỏ dở) được báo cho 023. **020** — kiểu khung tối mờ của bảng chat (V26-51, V26-52)
được dùng lại cho bảng và hộp nhiệm vụ. **019** — kiểu dòng của menu "Chỉ đường"; V26-90 (menu "Chỉ đường" gọn lại thành 8
dòng, "Công viên" và "Giao tiếp" là nhóm) không đổi điểm đích "Đi tới" của 023 — "Đi tới" vẫn đi thẳng tới cửa công trình
của nhiệm vụ, không qua menu. **Cần sửa ở lần đổi spec kế tiếp:** 024 (báo lời cầu nguyện / lần cúng dường cho 023, thông
báo trên S32, AC-3.1 số thứ tự dòng "Chỉ đường"), 021 (báo lần mua, thông báo trên S28; §9 "Mua số may mắn không phải nhiệm
vụ" không còn đúng), 018 (báo lượt kết thúc). **Prototype** `specs/screen-flow-design.html` chưa cập nhật kiểu bảng / hộp
mới và các nhiệm vụ V26-89 — khi lệch, spec này là chuẩn. Giả định ở §12 Session 2026-12-03 (V26-95).


**Cập nhật 2026-11-30 (V26-62 – V26-64).** Quyết định thêm của 022: V26-62 (Khách sạn 5 chặng), V26-63 (mọi chủ đề 3D),
V26-64 (Sân bay là chủ đề 9, chủ đề 8 "Ga tàu") — đã được xây cùng phần chọn nhiệm vụ: #7 chọn đều trong 8 chủ đề 2 – 9,
mục tiêu theo số chặng (022 AC-14.1), "Đi tới" theo công trình của chủ đề (#15 "Sân bay" → chủ đề 9, #16 "Ga tàu" → chủ
đề 8); #11 không còn được chọn. Số tổ hợp hợp lệ 17 / 10 / 3 (tính lại từ kho đang giao, khớp kiểm thử tự động của phần
chọn nhiệm vụ). Mọi id nhiệm vụ đã lưu trước đó vẫn đọc được (AC-3.7). Giả định ở §12 Session 2026-11-30 (V26-65).

**Cập nhật 2026-11-29 (V26-59, V26-60, V26-61).** Quyết định thêm: V26-59 (2026-11-27: một nhiệm vụ = một tình huống, cố
định lúc chọn), V26-60 (2026-11-27: "Hoàn thành chủ đề Nhà hàng", đếm chặng theo ngày) — cả hai đã được xây trước khi đổi
spec —, **V26-61** (2026-11-29: câu chuyện 3D cho từng chủ đề 2 – 8, nhiệm vụ "Hoàn thành chủ đề {X}", bỏ nhiệm vụ một tình
huống cho chủ đề đã chuyển — §12 Session 2026-11-29). Phụ thuộc mới: **022** REQ-27 (chủ đề nào đã chuyển), AC-19.7 (số
chặng hôm nay), AC-19.8 (chặng của lần đi ngày trước bị từ chối), AC-10.1 / AC-10.6 (hoàn thành tình huống, trạng thái "Hôm
nay"). Lưu ý cho kế hoạch: nhiệm vụ đã giao lưu kèm nội dung cố định lúc chọn (như V26-59 đã xây); #7 chọn **chủ đề trước**
rồi mới chọn dạng / tình huống (khác V26-59, nơi tình huống được chọn đều trong mọi tình huống HSK 1 – 2) — kế hoạch cập
nhật phần chọn và kiểm thử thống kê (NFR-5); mọi id nhiệm vụ đã lưu trước đó vẫn đọc được (AC-3.7).


Quyết định của stakeholder được dùng: D1 (workspace riêng của mỗi GV), V14-1 / V15 (Tự học chỉ cho HV, không cần lớp,
riêng tư, không vào xếp hạng hay dashboard), V26-25 / V26-33 (ví xu, "Lịch sử xu" của 017), V26-34 (018 — tiền lệ
cộng / trừ xu trên ví 017 ngoài giới hạn 300 xu / ngày), V26-44 – V26-50 (019 — S26, nhân vật đi bộ, "Chỉ đường", nút
giọt nước), V26-46 – V26-52 (020 — thành phố trực tuyến, "Quy tắc trò chuyện", bảng chat), V26-53 (021), V26-54 / V26-55
(022 — Phố giao tiếp, câu chuyện Nhà hàng), **V26-56** (2026-11-17: module 023 — bốn trả lời của chủ dự án và các giả
định ở §12).

Phụ thuộc module (023 là chuẩn cho các điểm dưới đây cho tới khi spec của module kia được sửa — không sửa trong phiên này):

- **019** — S26 và mọi thứ trên đó (bản đồ, mặt đi được, nhân vật đi bộ, REQ-15 "Đi tới điểm đến", kiểu giọt nước REQ-16,
  giảm chuyển động; màn hình "Không tải được hình 3D" thay bản 2D từ V26-96). 023 thêm nút tròn "Nhiệm vụ" ở cạnh phải dưới số dư, hộp "Nhiệm vụ hôm nay" và bảng "Nhiệm
  vụ hằng ngày" (REQ-4 – REQ-7, REQ-13). **Cần sửa ở lần đổi spec 019 kế tiếp:** AC-6.1 (góc trên bên phải có thêm nút
  "Nhiệm vụ"), AC-11.3 (bản 2D có nút "Nhiệm vụ" — không còn cần từ V26-96), AC-14.6 (bảng / hộp của 023 cũng đóng menu "Chỉ đường"), AC-16.1 –
  AC-16.3 (thêm nút "Nhiệm vụ" vào các nút giọt nước), §7 câu chữ; NFR về các nút không chồng nhau tính cả nút mới.
- **017** — ví xu, giao dịch, "Lịch sử xu", lượt chạy (S23), Cửa hàng (S24). 023 thêm hai loại giao dịch (AC-11.1) và
  đếm lượt chạy, câu đúng, món được chọn. **Cần sửa ở lần đổi spec 017 kế tiếp:** AC-7.8 ("chỉ cộng xu qua lượt chơi")
  phải cho phép phần thưởng của 023 (như đã cần cho 018 / 021); AC-8.4 thêm "Nhiệm vụ hằng ngày: {tên nhiệm vụ}",
  "Thưởng hoàn thành 3 nhiệm vụ"; §7 "Giao dịch xu"; NFR-4 / NFR-5 tính cả việc nhận thưởng nhiệm vụ; S23 và S24 hiển thị
  thông báo hoàn thành của 023 (AC-12.1) — luật trò chạy, giới hạn 300 xu và Cửa hàng không đổi.
- **018** — lượt, cược, chấm câu. 023 đếm câu được chấm đúng; S25 hiển thị thông báo hoàn thành (không tạm dừng đồng hồ —
  AC-12.3). **Nên sửa ở lần đổi spec 018 kế tiếp:** AC-12.3 (thao tác ví đồng thời) thêm việc nhận thưởng của 023. Luật
  018 không đổi.
- **022** — chặng Nhà hàng (S31) và tình huống Phố giao tiếp (S30); 023 đếm chặng / tình huống được ghi nhận; S30, S31
  hiển thị thông báo hoàn thành; điểm đích của "Đi tới" là cửa "Nhà hàng" và điểm đầu Phố giao tiếp (022 AC-2.7). 022
  vẫn không có xu (022 §9): xu là phần thưởng của nhiệm vụ 023, theo ví dụ của chủ dự án ("đi đến nhà hàng gọi món").
  Không cần đổi spec 022 ngoài việc ghi chú thông báo của 023 ở lần đổi kế tiếp.
- **020** — **Cần sửa ở lần đổi spec 020 kế tiếp:** thứ tự hộp trên S26 ("Quy tắc trò chuyện" trước "Nhiệm vụ hôm nay" —
  AC-5.5); bảng chat đang mở được thu gọn khi bảng "Nhiệm vụ hằng ngày" mở và ngược lại (AC-7.3, AC-7.4). 023 không gửi
  gì vào thành phố trực tuyến hay "Kênh chung" (AC-14.1).
- **021** — (trước V26-89: không phụ thuộc chức năng; từ V26-89: lần mua số là nhiệm vụ #15 — xem đoạn cập nhật 2026-12-03
  ở trên) hộp "Cách chơi" của 021 ở S28 nên không chồng với hộp nhiệm vụ; 021 AC-13.2 (thao tác ví đồng thời) nên thêm việc
  nhận thưởng của 023 ở lần đổi spec 021 kế tiếp; 023 AC-11.3 đã bao gồm 021.
- **016** — số mục từ vựng "Đã xuất bản" mỗi cấp quyết định nhiệm vụ "Chạy cùng chibi" và AI là triệu phú có được chọn
  không (AC-2.3). Không đổi spec.
- **001** — tài khoản HV (kích hoạt, khóa, xóa), A01, A05. **Không cần đổi spec 001:** dữ liệu nhiệm vụ là dữ liệu tự học
  của HV, xóa trong 24 giờ theo 001 AC-20.6 (AC-14.5); kế hoạch phải nối việc này vào luồng xóa HV của 001.
- **011, 008, 009, 003 – 006** — không phụ thuộc; dữ liệu 023 không vào điểm, tiến độ hay dashboard (AC-14.2).
- **Thứ tự phát hành:** sau 017, 018, 019, 020 (hộp "Quy tắc trò chuyện"), 022 (S30, S31). Không có màn hình mới:
  `specs/modules.json` ghi 023 với màn hình S26 (như 020).
- **Prototype** `specs/screen-flow-design.html` chưa có S26 và các bảng / hộp trên S26 — khi lệch, spec này là chuẩn.

Giả định và lưu ý cho kế hoạch:

- **Kiểm thử:** QA cần công cụ dev / test (chỉ ở môi trường dev / test, không bao giờ ở production) để dời đồng hồ của
  hệ thống qua 00:00, để **đặt trước 3 nhiệm vụ của ngày cho một HV** (các ca của từng nhiệm vụ lặp lại được) và để đặt
  tiến độ ban đầu; kế hoạch phải nêu cách làm và chứng minh các công cụ này không tồn tại ở production (NFR-6, Hiến
  chương V). Kiểm thử thống kê NFR-5 chạy trên phần chọn nhiệm vụ, không cần giao diện.
- **Ghi nhận hoạt động:** lượt chạy, câu đúng của 018, chặng và tình huống của 022 được tính từ chính các ghi nhận của
  module đó trên hệ thống (không do thiết bị báo số lượng — NFR-6). Việc nhân vật tới cầu gỗ / chòi nghỉ mát (019 không
  lưu vị trí nhân vật) và việc chọn món ở S24 là thao tác trên thiết bị: kế hoạch phải nêu cách hệ thống chấp nhận các
  báo cáo này (ví dụ chỉ cho nhiệm vụ của ngày, không vượt mục tiêu, kiểm tra hợp lý). Rủi ro còn lại là một HV tự tạo
  yêu cầu để nhận 30 xu của một nhiệm vụ "Dễ" mà không đi bộ — chấp nhận được vì ≤ 30 xu / ngày; người duyệt có thể
  muốn bỏ #1 – #3 khỏi kho nếu không chấp nhận.
- **Ví:** MongoDB dùng máy chủ đơn, không có giao dịch nhiều tài liệu (tech.md) — kế hoạch phải giải thích cách cộng xu +
  ghi giao dịch + đánh dấu "Đã nhận" "trong cùng một thao tác" và đúng một lần (AC-8.1, AC-9.3, AC-10.1), và cách từ chối
  đúng ranh giới 00:00 (AC-10.2).
- **Thông báo hoàn thành tới thiết bị:** cách thiết bị đang mở S23, S24, S25, S30, S31 biết nhiệm vụ vừa hoàn thành
  trong ≤ 3 giây (NFR-2) thuộc kế hoạch; S26 đã có kết nối thời gian thực của 020 (ADR-0013).

## 11. Open Questions

**V26-99 (2026-12-05):** không còn câu hỏi mở chặn việc lập kế hoạch. Chủ dự án nên xem khi duyệt lại: (1) các câu hỏi §8 của
kế hoạch hiệu năng không được trả lời từng câu — ngân sách NFR-11 là đề xuất của kế hoạch, áp dụng làm giả định; (2) bản
build hiện chưa đạt ngân sách lần mở S26 đầu tiên (4,3 s `mid`, 9,1 s `low`), vài khung hình > 100 ms, tác vụ dài 0,25 – 0,44 s
và bộ nhớ +4,6 MB — giữ làm mục tiêu (§10), không hạ ngân sách; (3) chưa đo trên thiết bị thật.

**V26-96 / V26-97 (2026-12-04):** không còn câu hỏi mở chặn việc lập kế hoạch. Chủ dự án nên xem khi duyệt lại: (1) Q6 là
giả định theo đề xuất của kế hoạch sửa QA (trường lạ → dữ liệu không hợp lệ), chủ dự án chưa được hỏi trực tiếp; (2) AC-13.5,
AC-13.6 được viết lại thành điều chỉ còn đúng trên bản đồ 3D (không đánh số lại); (3) mô tả của "Chơi 1 lượt Chạy cùng chibi"
đổi (bỏ "(3D hoặc Chế độ đơn giản)") — mã đang xây cần sửa theo.

**V26-89 / V26-95 (2026-12-03):** không còn câu hỏi mở — chủ dự án đã trả lời bốn câu hỏi tiếp theo (9 chủ đề; 50 / 40 / 30;
hoạt động theo số dư; một trò chơi = một lượt). Các điểm chi tiết là giả định ở §12 Session 2026-12-03 (V26-95), chủ dự án
nên xem khi duyệt lại — đặc biệt: "ngày trước" của vòng chủ đề và của quy tắc không 3 ngày liền là **ngày nhiệm vụ gần nhất
của HV** (không nhất thiết là hôm qua theo lịch); nhiệm vụ đã giao theo kho cũ hiển thị với nhãn nhóm mới ở cùng vị trí.


**V26-62 – V26-64 (2026-11-30):** không còn câu hỏi mở — chủ dự án cho quyết định không cần hỏi (V26-63); các điểm chi tiết
là giả định ở §12 Session 2026-11-30 (V26-65), chủ dự án nên xem khi duyệt lại (đặc biệt: "Hoàn thành chủ đề Khách sạn" 5
chặng vẫn là "Vừa" +40 xu như các chủ đề 3 chặng).

**V26-61 (2026-11-29):** không còn câu hỏi mở. Phần thưởng của "Hoàn thành chủ đề {X}" và việc không còn nhiệm vụ "Khó" của
Phố giao tiếp khi mọi chủ đề đã chuyển đã được chủ dự án trả lời ngày 2026-11-29 — xem §12 Session 2026-11-29.

(Lịch sử — lần duyệt V26-56.) Không có câu hỏi mở chặn việc lập kế hoạch (2026-11-17). Chủ dự án đã quyết định số nhiệm vụ, phần thưởng, giới hạn xu,
cách thông báo và cách nhận thưởng (§12). Các điểm người duyệt có thể muốn đổi khi duyệt đều là giả định có ghi lý do ở
§12, quan trọng nhất:

- **Kho 11 nhiệm vụ, độ khó và mục tiêu** (§7), nhất là: **"Vào Nhà hàng và gọi món" tính khi xong một chặng bất kỳ** của
  câu chuyện Nhà hàng (để HV đang học dở hay đã hoàn thành không phải bắt đầu lại); AI là triệu phú đếm **cộng dồn** các
  câu đúng trong ngày.
- **Thưởng hoàn thành nhận được ngay khi cả 3 nhiệm vụ "Hoàn thành"**, không cần nhận thưởng 3 nhiệm vụ trước (AC-9.2).
- Nhiệm vụ AI là triệu phú **chỉ được chọn khi HV có từ 10 xu** lúc chọn, vì mỗi lượt cần cược ít nhất 10 xu (AC-2.3).
- Hoạt động **tính theo ngày hệ thống ghi nhận** (kết quả lượt chạy tới sau 00:00 tính cho ngày mới — §8).
- Việc tới cầu gỗ / chòi nghỉ mát và chọn món ở Cửa hàng do thiết bị báo (rủi ro ≤ 30 xu / ngày — §10).
- Hộp "Nhiệm vụ hôm nay" không hiện nếu HV đã mở bảng trong ngày, và hiện sau hộp "Quy tắc trò chuyện" của 020 (REQ-5).

## 12. Clarifications Log

### Session 2026-11-17

Yêu cầu của chủ dự án (canh, 2026-11-17, qua orchestrator, nguyên văn): «giờ làm thêm chức năng nhiệm vụ hằng ngày , thì
sẽ có thông báo và có list danh sách nhiệm vụ hằng ngày liên quan đến các hoạt động trong thành phố để được thưởng là xu ,
ví dụ là đi đến nhà hàng gọi món , chơi game ai là Triệu phú và trả lời đúng 5 câu ... và ran dom các hoạt động ngẫu
nhiên khi vào mỗi ngày». Quyết định V26-56 trong `docs/steering/decisions.md`.

Trả lời của chủ dự án (canh, 2026-11-17, hỏi trong chat — không hỏi lại):

- Q: Mỗi ngày bao nhiêu nhiệm vụ, thưởng bao nhiêu? → A: 3 nhiệm vụ mỗi ngày, mỗi nhiệm vụ 30 – 50 xu tùy độ khó, thêm +50 xu khi xong cả 3 (≈ ≤ 200 xu / ngày) (REQ-2, REQ-9, AC-9.4) (source: stakeholder — trả lời 1)
- Q: Xu nhiệm vụ có tính vào giới hạn 300 xu / ngày của trò chạy không? → A: Không — ngoài giới hạn, như tiền thắng 018 / 021 (AC-11.2) (source: stakeholder — trả lời 2)
- Q: Thông báo và danh sách ở đâu? → A: Trên bản đồ S26: lần đầu mở S26 mỗi ngày hiện hộp "Nhiệm vụ hôm nay"; một nút tròn "Nhiệm vụ" trên bản đồ có huy hiệu; một thông báo nhỏ khi xong một nhiệm vụ (REQ-4, REQ-5, REQ-12) (source: stakeholder — trả lời 3)
- Q: Nhận thưởng thế nào? → A: Chạm "Nhận thưởng": nhiệm vụ xong hiện "Hoàn thành" + nút "Nhận thưởng"; xu chỉ vào ví khi chạm; phần thưởng chưa nhận tới hết ngày thì mất (REQ-8, AC-8.3) (source: stakeholder — trả lời 4)

Giả định do orchestrator đề xuất (người duyệt có thể sửa khi duyệt):

- Q: Module, người dùng, màn hình? → A: Module mới 023, Tự học / Giải trí, chỉ HV, không phụ thuộc lớp; phụ thuộc 001, 011, 017 (ví, "Lịch sử xu"), 019 (S26) và các nguồn hoạt động 017, 018, 022; không có mã màn hình mới — danh sách là một bảng trên S26 như các bảng của 020; dùng được ở bản 2D của S26, bằng bàn phím / trình đọc màn hình, giảm chuyển động, điện thoại 360 – 430 px và máy tính (REQ-1, REQ-4, REQ-15) (source: assumption — orchestrator, V26-56)
- Q: Ngày và cách chọn nhiệm vụ? → A: Ngày theo lịch giờ Việt Nam, làm mới lúc 00:00:00; mỗi HV có 3 nhiệm vụ ngẫu nhiên của riêng mình (HV khác nhau thì khác nhau) từ một kho cố định, giống nhau cả ngày trên mọi thiết bị; một "Dễ" (30 xu), một "Vừa" (40 xu), một "Khó" (50 xu), thuộc 3 hoạt động khác nhau; tối đa 170 xu / ngày tính cả thưởng hoàn thành; hoạt động trong ngày tính từ 00:00 dù HV chưa mở S26; không đổi nhiệm vụ, không chuyển sang ngày sau (REQ-2, REQ-3) (source: assumption — orchestrator, V26-56)
- Q: Kho nhiệm vụ gồm gì? → A: Chỉ hoạt động đã có cho mọi HV, làm một mình được và không cần mua gì — không có số may mắn 021, mua món, trò chuyện 020 (dễ spam, cần HV khác), 012 – 015 (chưa xây dựng); phải có cả hai ví dụ của chủ dự án; đề xuất: đi tới "Hồ và cầu gỗ" / "Chòi nghỉ mát" (không phải "Quảng trường" — nhân vật xuất phát ở đó), mặc thử món ở S24, chơi lượt chạy, trả lời đúng N câu trong trò chạy, "Vào Nhà hàng và gọi món", hoàn thành tình huống Phố giao tiếp, "Trả lời đúng 5 câu trong AI là triệu phú" (§7 — product-analyst chốt bên dưới) (source: assumption — orchestrator, V26-56)
- Q: Bảng có gì? → A: Mỗi nhiệm vụ: tên, mô tả ngắn, tiến độ "{a}/{b}", "+{x} xu", trạng thái "Đang làm" / nút "Nhận thưởng" / "Đã nhận"; dòng thưởng "Hoàn thành cả 3 nhiệm vụ" +50 xu; đồng hồ "Làm mới sau …"; "Đi tới" đưa nhân vật tới nơi như "Chỉ đường" của 019 (không mở gì) và đóng bảng (REQ-6, REQ-9, REQ-13) (source: assumption — orchestrator, V26-56)
- Q: Hộp hằng ngày, huy hiệu, thông báo? → A: Hộp "Nhiệm vụ hôm nay" một lần mỗi ngày mỗi tài khoản (chung mọi thiết bị), không chồng với các hộp một lần khác ("Quy tắc trò chuyện" 020, "Cách chơi" 021…); huy hiệu trên "Nhiệm vụ"; thông báo "Hoàn thành nhiệm vụ …" trên màn hình nơi hoạt động kết thúc (S24 / S25 / trò chạy / S30 / S31 / S26) trong vài giây (REQ-4, REQ-5, REQ-12) (source: assumption — orchestrator, V26-56)
- Q: Toàn vẹn khi nhận thưởng? → A: Như 018 / 021: mỗi phần thưởng cộng đúng một lần (bấm nhiều lần, hai thiết bị), mọi khoản cộng trong "Lịch sử xu" với nhãn rõ ("Nhiệm vụ hằng ngày: {tên}", "Thưởng hoàn thành 3 nhiệm vụ"); yêu cầu nhận thưởng tới từ 00:00:00 cho ngày trước bị từ chối với thông báo rõ và hiện nhiệm vụ ngày mới; phần thưởng chưa nhận mất lúc 00:00 (REQ-10, REQ-11) (source: assumption — orchestrator, V26-56)
- Q: Riêng tư, khóa, xóa? → A: Nhiệm vụ, tiến độ, phần thưởng chỉ HV đó thấy — không GV, 008, 009, thành phố 020 / "Kênh chung"; GV không có màn hình hay cài đặt (kho, phần thưởng, số nhiệm vụ cố định); HV bị xóa: xóa cùng tài khoản (001); HV bị khóa: không có gì mới (REQ-14) (source: assumption — orchestrator, V26-56)
- Q: Ngoài phạm vi? → A: Nhiệm vụ tuần / tháng, chuỗi đăng nhập, đổi nhiệm vụ, nhiệm vụ do GV tạo, thông báo đẩy / email, nhiệm vụ của 012 – 015, nhiệm vụ tiêu xu hay cần HV khác (§9) (source: assumption — orchestrator, V26-56)
- Q: Chỉ số? → A: Tỷ lệ HV hoạt động mở bảng, số nhiệm vụ hoàn thành / được nhận mỗi ngày, xu từ nhiệm vụ mỗi HV mỗi ngày ≤ 170 (§2) (source: assumption — orchestrator, V26-56)
- Q: Tác động lên module khác? → A: Ghi ở §10, không sửa spec khác: 019 (nút, hộp, bản 2D), 017 (loại giao dịch mới ngoài giới hạn, "Lịch sử xu"), 018 / trò chạy 017 / 022 (hoạt động được đếm, không đổi hành vi), 020 (thứ tự hộp; không hiện gì trong thành phố), 021 (thứ tự hộp), 001 (xóa dữ liệu); tới khi các spec đó đổi, 023 là chuẩn (source: assumption — orchestrator, V26-56)

Giả định thêm của product-analyst (người duyệt có thể sửa khi duyệt):

- Q: Kho nhiệm vụ cuối cùng? → A: 11 nhiệm vụ, 6 hoạt động (§7): Dễ — "Dạo qua cầu gỗ", "Nghỉ chân ở chòi nghỉ mát", "Mặc thử 3 món ở Cửa hàng", "Chơi 1 lượt Chạy cùng chibi"; Vừa — "Trả lời đúng 10 câu trong Chạy cùng chibi", "Vào Nhà hàng và gọi món", "Học 1 tình huống ở Phố giao tiếp"; Khó — "Trả lời đúng 5 câu trong AI là triệu phú", "Trả lời đúng 20 câu trong Chạy cùng chibi", "Hoàn thành 2 chặng ở Nhà hàng", "Học 2 tình huống ở Phố giao tiếp" (source: assumption — product-analyst, V26-56 — mỗi độ khó có ≥ 3 hoạt động nên luôn chọn được 3 hoạt động khác nhau; mục tiêu ước theo thời gian chơi: Chế độ đơn giản 10 câu mỗi lượt, AI là triệu phú cần cược)
- Q: "Vào Nhà hàng và gọi món" tính thế nào khi HV đang học dở hay đã hoàn thành câu chuyện? → A: Tính khi xong một chặng bất kỳ của câu chuyện Nhà hàng (S31), kể cả trong lần đi mới sau "Học lại" / "Bắt đầu lại từ đầu"; mô tả nêu ví dụ chặng 1 "Vào quán và gọi món"; rời giữa chặng không tính (§7 #6, #10) (source: assumption — product-analyst, V26-56 — chỉ tính chặng 1 sẽ buộc HV đang ở chặng 3 – 5 bỏ tiến độ câu chuyện hay học hết rồi học lại; tên giữ đúng ví dụ của chủ dự án)
- Q: "Trả lời đúng 5 câu trong AI là triệu phú": một lượt hay cộng dồn? → A: Cộng dồn mọi câu hệ thống chấm đúng trong ngày, qua nhiều lượt, dù lượt thắng hay thua; câu sai, hết giờ, bỏ qua không tính; chỉ chọn khi số dư từ 10 xu và có cấp HSK đủ 20 từ lúc chọn (AC-2.3, §7 #8) (source: assumption — product-analyst, V26-56 — một lượt thua ở câu sai thứ 3 không làm mất công; không giao nhiệm vụ HV không thể bắt đầu)
- Q: Lượt chạy nào được tính? → A: Lượt đã kết thúc mà hệ thống ghi nhận và không từ chối kết quả (017), 3D hay Chế độ đơn giản; "Chơi 1 lượt" cần ít nhất 1 câu được trả lời; câu đúng cộng dồn theo "Câu đúng" của bảng "Kết thúc lượt"; vẫn tính sau khi đủ 300 xu / ngày; nhiệm vụ trò chạy chỉ chọn khi có cấp HSK đủ 10 từ (§7 #4, #5, #9, AC-2.3) (source: assumption — product-analyst, V26-56 — một lượt kết thúc ngay không có câu nào thì không phải "chơi"; không giao nhiệm vụ không thể làm khi Kho tự học trống)
- Q: Mặc thử món tính thế nào? → A: Mỗi món khác nhau HV chọn trên S24 trong ngày (kệ 3D, danh sách tương đương hay bản 2D), không cần mua, kể cả món đã sở hữu (§7 #3) (source: assumption — product-analyst, V26-56 — bản 2D của S24 không mặc thử trên nhân vật nhưng vẫn chọn món; một quy tắc cho mọi thiết bị)
- Q: Tới cầu gỗ / chòi nghỉ mát nghĩa là gì? → A: Nhân vật tới một điểm của mặt cầu gỗ (đi qua hay dừng) / một điểm của mặt đi được cách mép chòi ≤ 2 mét bản đồ, bằng bất kỳ cách đi nào; trên bản 2D (không có bản đồ) "Đi tới" ghi nhận ngay "Bạn đã tới …" (§7 #1, #2, AC-13.6) (source: assumption — product-analyst, V26-56 — vùng kiểm thử được; bản 2D phải làm được mọi nhiệm vụ)
- Q: Khi nào chọn nhiệm vụ của ngày, chọn thế nào? → A: Lần đầu hệ thống cần trong ngày (HV mở S26 hoặc một hoạt động của kho được ghi nhận); mọi tổ hợp hợp lệ có khả năng như nhau (31 tổ hợp khi mọi nhiệm vụ đủ điều kiện), mỗi HV độc lập; điều kiện xét lúc chọn, nhiệm vụ giữ nguyên cả ngày (AC-2.2 – AC-2.4, NFR-5) (source: assumption — product-analyst, V26-56 — "ngẫu nhiên mỗi ngày" kiểm thử được; không chọn cho HV không dùng ứng dụng)
- Q: Hoạt động tính cho ngày nào? → A: Ngày theo thời điểm hệ thống ghi nhận (kết quả lượt chạy gửi lại sau 00:00, chặng lưu lại sau 00:00 tính cho ngày mới), không theo đồng hồ thiết bị (AC-3.2) (source: assumption — product-analyst, V26-56 — không tin đồng hồ thiết bị; ngày cũ đã kết thúc và không còn nhận thưởng được)
- Q: Thưởng hoàn thành khi nào nhận được? → A: Khi cả 3 nhiệm vụ "Hoàn thành" (đã nhận thưởng hay chưa); nút "Nhận thưởng" riêng ở dòng "Hoàn thành cả 3 nhiệm vụ", giao dịch "Thưởng hoàn thành 3 nhiệm vụ" (REQ-9) (source: assumption — product-analyst, V26-56 — đúng "+50 xu khi xong cả 3" của chủ dự án; không bắt HV nhận theo thứ tự)
- Q: Huy hiệu hiện gì? → A: Số phần thưởng chờ nhận (1 – 4) khi có; nếu không thì một chấm khi còn nhiệm vụ đang làm; không có gì khi đã nhận hết (AC-4.3) (source: assumption — product-analyst, V26-56 — số luôn có một nghĩa duy nhất: việc có thể làm ngay)
- Q: Hộp hằng ngày hiện khi nào, theo thứ tự nào? → A: Lần mở S26 đầu tiên của ngày nếu HV chưa đóng hộp và chưa mở bảng trong ngày; ghi nhận khi đóng bằng bất kỳ cách nào, chung mọi thiết bị; "Xem nhiệm vụ" mở bảng, "Để sau" / Esc đóng; luôn sau hộp "Quy tắc trò chuyện" (020), không bao giờ cùng lúc với hộp khác của S26; không tự hiện lúc 00:00 khi HV đang ở S26 (REQ-5, §8) (source: assumption — product-analyst, V26-56 — không làm phiền HV đã xem nhiệm vụ; quy tắc an toàn của 020 đi trước; "Cách chơi" của 017 / 021 ở màn hình khác nên không chồng)
- Q: Bảng ở đâu, trông thế nào? → A: Gắn với nút "Nhiệm vụ" ở cạnh phải dưới số dư; nền đục; 360 – 420 px trên máy tính, gần hết chiều ngang trên điện thoại; không mở cùng lúc với menu "Chỉ đường", "Lịch sử xu", danh sách người chơi hay bảng chat 020; chạm ra ngoài thì đóng mà không đặt đích (REQ-7) (source: assumption — product-analyst, V26-56 — nút cạnh số dư vì nhiệm vụ gắn với xu; cột nút dưới bên phải là nút điều hướng bản đồ của 019; nền đục để đọc chữ dễ như hộp "Quy tắc trò chuyện" của 020)
- Q: Thông báo hoàn thành? → A: Một câu "Hoàn thành nhiệm vụ "{tên}"! Mở Nhiệm vụ trên bản đồ để nhận +{x} xu." (nhiệm vụ thứ 3: câu nhắc nhận thưởng), 6 giây ở cạnh trên, có "Đóng", không lấy tiêu điểm, không tạm dừng hoạt động, chỉ trên màn hình của hoạt động trên thiết bị đó (S23, S24, S25, S26, S30, S31), không hiện khi bảng đang mở (REQ-12) (source: assumption — product-analyst, V26-56 — "thông báo nhỏ" của chủ dự án; trò chạy hay đồng hồ 018 không được bị gián đoạn; màn hình trò chạy là S23, không phải S27)
- Q: Hết ngày khi đang mở bảng, nhận thưởng sát 00:00? → A: Bảng / hộp đang mở chuyển sang nhiệm vụ ngày mới ≤ 5 giây sau 00:00 với "Đã sang ngày mới. Đây là nhiệm vụ của hôm nay."; yêu cầu tới hệ thống từ 00:00:00 bị từ chối "Đã sang ngày mới. Phần thưởng của ngày {dd/MM/yyyy} không còn nhận được."; dòng "Làm mới sau {h} giờ {m} phút" + "Phần thưởng chưa nhận sẽ mất lúc 00:00." (AC-6.4, REQ-10) (source: assumption — product-analyst, V26-56 — luật "mất lúc 00:00" của chủ dự án phải nhìn thấy được trước khi xảy ra)
- Q: "Đi tới" trên bản 2D? → A: Với công trình / Phố giao tiếp: cuộn tới thẻ và đặt tiêu điểm, không mở (Phố giao tiếp: thẻ "Khách sạn"); với cầu gỗ / chòi nghỉ mát: ghi nhận tới nơi ngay (REQ-13) (source: assumption — product-analyst, V26-56 — "Đi tới" không bao giờ mở gì, như "Chỉ đường" của 019; bản 2D không có chỗ để đi)
- Q: HV bị khóa? → A: Dữ liệu giữ nguyên, không có gì mới trong lúc khóa; mở khóa trong cùng ngày vẫn nhận được phần thưởng "Hoàn thành" của ngày đó (AC-14.4) (source: assumption — product-analyst, V26-56 — như 018 / 021: khóa không làm mất của HV những gì đã ghi nhận)
- Q: 022 "không có xu"? → A: 022 vẫn không trả xu; xu là phần thưởng của nhiệm vụ 023 cho việc học chặng / tình huống — đúng ví dụ "đi đến nhà hàng gọi món" của chủ dự án (§10) (source: assumption — product-analyst, V26-56 — không đổi luật của 022)
- Q: Màn hình nào cần kiểm tra riêng tư? → A: Như 021 cộng các màn hình của hoạt động: S09, S10, S12, S23 – S31, T01, T04, T11, T15, T23 – T28, với 2 HV cùng ở thành phố trực tuyến (NFR-9) (source: assumption — product-analyst, V26-56 — thành phố 020 là nơi duy nhất HV thấy nhau trực tiếp)
- Q: Kiểm thử ngẫu nhiên thế nào? → A: 31.000 lần chọn với mọi nhiệm vụ đủ điều kiện, mỗi tổ hợp 850 – 1.150 lần (kỳ vọng 1.000, ≈ ±4,8 độ lệch chuẩn nên không báo động giả); kiểm tra điều kiện của #8 và nhiệm vụ trò chạy (NFR-5) (source: assumption — product-analyst, V26-56 — "ngẫu nhiên" phải đo được)

### Session 2026-11-29 (V26-61)

Bối cảnh: ngày 2026-11-27 chủ dự án (canh) ra hai quyết định cho 022 / 023 và cho xây ngay, không đổi spec (V26-59, V26-60
trong `docs/steering/decisions.md`); ngày 2026-11-29 chủ dự án quyết định V26-61 — «chủ đề nhà hàng đang ok, giờ làm các
chủ đề còn lại hoàn chỉnh như nhà hàng» — với lựa chọn (3): nhiệm vụ hằng ngày như Nhà hàng, **"Hoàn thành chủ đề {X}"** (học
hết các chặng của chủ đề trong ngày), công trình hiện **"Hôm nay {k}/{n}"** về 0 khi sang ngày mới, **bỏ nhiệm vụ một tình
huống**; (4) cập nhật spec. Phiên này đưa V26-59, V26-60 và V26-61 vào spec 023 (cùng lần đổi spec 022, Session 2026-11-29).

Quyết định của chủ dự án (đưa vào spec — không hỏi lại):

- Q: Nhiệm vụ Phố giao tiếp sau V26-59? → A: Một nhiệm vụ = một tình huống của chủ đề, nêu tên tình huống và chủ đề ("Học tình huống «…» ở {chủ đề}"), "Đi tới" là công trình của chủ đề (§7 #7, #11, AC-2.6, AC-13.1) (source: stakeholder — V26-59, 2026-11-27)
- Q: Nhiệm vụ Nhà hàng sau V26-60? → A: Một nhiệm vụ "Hoàn thành chủ đề Nhà hàng" — chỉ xong khi học hết các chặng trong ngày; công trình hiện số chặng học trong ngày, về 0 khi sang ngày mới (§7 #10, AC-3.6) (source: stakeholder — V26-60, 2026-11-27)
- Q: Nhiệm vụ của các chủ đề khác sau V26-61? → A: Như Nhà hàng: "Hoàn thành chủ đề {X}" khi chủ đề đã thành câu chuyện 3D; bỏ nhiệm vụ một tình huống (§7 #7, AC-2.6, AC-3.6) (source: stakeholder — V26-61 lựa chọn 3)

Giả định của product-analyst (headless — chủ dự án có thể sửa khi duyệt lại):

- Q: Độ khó và phần thưởng của "Hoàn thành chủ đề {X}" (chủ đề 2 – 8)? → A: "Vừa" +40 xu, mục tiêu 3 (số chặng); "Hoàn thành chủ đề Nhà hàng" giữ "Khó" +50 xu, mục tiêu 5 (§7 #7, #10) (source: assumption — product-analyst, V26-61 — 3 chặng ≈ một nửa công sức của 5 chặng Nhà hàng; không đổi cấu trúc 1 Dễ / 1 Vừa / 1 Khó và tổng ≤ 170 xu; chủ dự án xác nhận 2026-11-29, dưới)
- Q: Chủ đề nào được giao? → A: Lúc chọn, #7 chọn đều một chủ đề trong 7 chủ đề 2 – 8; chủ đề đã chuyển → "Hoàn thành chủ đề {X}", chủ đề chưa chuyển → nhiệm vụ một tình huống HSK 1 – 2 của V26-59 (chọn đều trong chủ đề đó); "Khó" Phố giao tiếp (#11) chỉ còn cho tình huống HSK 3 của chủ đề chưa chuyển, rồi biến mất khi hết; nội dung cố định cả ngày, kể cả khi chủ đề được chuyển trong ngày (AC-2.3, AC-2.6) (source: assumption — product-analyst, V26-61 — "chỉ chủ đề đã chuyển, nếu không thì nhiệm vụ tình huống V26-59" đúng giai đoạn chuyển dần; chọn chủ đề trước để chủ đề mới chuyển như Khách sạn có cơ hội ngang các chủ đề khác thay vì 1 trên ~14 ứng viên)
- Q: Đếm chặng thế nào? → A: Mỗi chặng khác nhau được 022 ghi nhận trong ngày tính 1 lần, ở bất kỳ lần đi / thiết bị nào; chặng của lần đi bắt đầu hôm trước bị 022 từ chối nên không tính (AC-3.3, AC-3.6) (source: assumption — product-analyst, V26-60 / V26-61 — đúng nhãn "Hôm nay {k}/{n}" của 022 để nhiệm vụ và bản đồ luôn khớp)
- Q: Nhiệm vụ đã giao theo kho cũ? → A: Vẫn hiện, tính và nhận thưởng được trong ngày được giao theo luật của nó; nhiệm vụ một tình huống mà chủ đề được chuyển trong ngày → chặng k tính như tình huống k; mọi id đã lưu vẫn đọc được (AC-3.7, §7) (source: assumption — product-analyst, V26-61 — đã xây như vậy cho V26-60; HV không mất phần thưởng vì một bản phát hành giữa ngày)
- Q: Số tổ hợp và kiểm thử ngẫu nhiên? → A: 20 tổ hợp khi còn #11 (17 khi không còn); thiếu 018: 13 / 10; thiếu trò chạy: 3 / 3; kiểm thử 1.000 × C lần chọn, mỗi tổ hợp 850 – 1.150 lần, và 7.000 lần chọn #7, mỗi chủ đề 850 – 1.150 lần (§7, NFR-5) (source: assumption — product-analyst, V26-61 — tính lại từ kho đang giao; cùng biên ±15 % của V26-56)
- Q: "Đi tới" của nhiệm vụ chủ đề? → A: Cửa công trình của chủ đề đã cố định ("Sân bay" với chủ đề 8), không mở gì; bản 2D: thẻ của chủ đề (AC-13.1, AC-13.5) (source: assumption — product-analyst, V26-59 / V26-61 — đã xây cho nhiệm vụ tình huống V26-59)
- Q: Cái gì không đổi? → A: 3 nhiệm vụ mỗi ngày, 1 Dễ / 1 Vừa / 1 Khó từ 3 hoạt động, +50 xu thưởng hoàn thành, ≤ 170 xu / ngày, nhận bằng tay, mất lúc 00:00, ngoài giới hạn 300 xu, riêng tư, GV không thấy gì (REQ-1, REQ-4 – REQ-15) (source: assumption — product-analyst, V26-61)

Trả lời của chủ dự án cho các câu hỏi mở của lần đổi này (canh, 2026-11-29, qua orchestrator — không hỏi lại):

- Q: Độ khó và phần thưởng của "Hoàn thành chủ đề {X}" (chủ đề 3 chặng)? → A: "Vừa", +40 xu, mục tiêu 3 (§7 #7) (source: stakeholder — trả lời 4, 2026-11-29)
- Q: Khi cả 7 chủ đề 2 – 8 đã chuyển, không còn nhiệm vụ "Khó" nào của Phố giao tiếp (ngoài "Hoàn thành chủ đề Nhà hàng")? → A: Chấp nhận — "Khó" lấy từ #8, #9, #10; không thêm nhiệm vụ mới (AC-2.3, §7, §8) (source: stakeholder — trả lời 4, 2026-11-29)
- Q: Thứ tự chặng chủ đề 8 và nơi chốn chung của "Sân bay" / "Ga tàu" (022)? → A: 8.1 → 8.3 → 8.2, một nơi chốn chung; nhiệm vụ "Hoàn thành chủ đề Ga tàu & sân bay" vẫn là 3 chặng, "Đi tới" vẫn là "Sân bay" (§7 #7) (source: stakeholder — trả lời 1, 2, 2026-11-29)

### Session 2026-11-30 (V26-62 – V26-64)

Bối cảnh: chủ dự án (canh) quyết định cho 022 V26-62 (2026-11-29, Khách sạn 5 chặng), V26-63 (2026-11-30, mọi chủ đề 3D) và
V26-64 (2026-11-30, Sân bay thành chủ đề 9, chủ đề 8 "Ga tàu"); phần nhiệm vụ đã được xây cùng lúc (`docs/steering/decisions.md`
V26-62 – V26-64), spec chưa sửa. Ngày 2026-11-30 chủ dự án yêu cầu, nguyên văn: «hiện tại các chủ đề trò chuyện đã ổn, update
các test case, spec còn dang dỡ»; V26-63 cho phép quyết định không cần hỏi. Phiên chạy headless (cùng lần đổi spec 022,
Session 2026-11-30).

Quyết định của chủ dự án đã được xây (đưa vào spec — không hỏi lại):

- Q: "Hoàn thành chủ đề Khách sạn" sau V26-62? → A: Mục tiêu 5 (mọi chặng của câu chuyện 5 chặng học trong ngày), vẫn "Vừa" +40 xu (§7 #7, AC-2.6) (source: stakeholder — V26-62, 2026-11-29)
- Q: Nhiệm vụ Phố giao tiếp khi mọi chủ đề đã chuyển? → A: #7 luôn là "Hoàn thành chủ đề {X}"; #11 không còn tình huống nào để giao — tổ hợp 17 / 10 / 3, như §7 đã dự kiến ở V26-61 (AC-2.3, §7 "Tổ hợp hợp lệ") (source: stakeholder — V26-63, 2026-11-30)
- Q: Sân bay sau V26-64? → A: #7 chọn đều trong 8 chủ đề 2 – 9; "Hoàn thành chủ đề Sân bay" mục tiêu 4, "Đi tới" cửa "Sân bay"; nhiệm vụ tình huống đã giao của chủ đề 8 "Đi tới" cửa "Ga tàu" (AC-2.6, AC-13.1, AC-13.5, §7 #7) (source: stakeholder — V26-64, 2026-11-30)

Giả định của product-analyst (headless — chủ dự án có thể sửa khi duyệt lại):

- Q: Phần thưởng của chủ đề có nhiều chặng hơn (Khách sạn 5, Sân bay 4)? → A: Giữ "Vừa" +40 xu như mọi chủ đề 2 – 9; chỉ mục tiêu đổi theo số chặng; "Hoàn thành chủ đề Nhà hàng" (5 chặng) giữ "Khó" +50 xu; tối đa 170 xu / ngày không đổi (§7 #7, #10) (source: assumption — product-analyst, V26-65 — đúng hành vi đã xây; đổi độ khó sẽ đổi số tổ hợp và cân bằng xu)
- Q: Mô tả của "Hoàn thành chủ đề {X}" cho chủ đề 8, 9? → A: "Vào {tên chủ đề} ở ngoại ô và học hết {n} chặng của câu chuyện trong hôm nay. Mỗi chặng học xong hôm nay được tính một lần." — ví dụ "Vào Sân bay ở ngoại ô …", "Vào Ga tàu ở ngoại ô …"; chủ đề 2 – 7: "… ở Phố giao tiếp …" (§7 #7) (source: assumption — product-analyst, V26-65 — câu chữ đã xây)
- Q: Nhiệm vụ đã lưu theo tên cũ của chủ đề 8 ("Ga tàu & sân bay")? → A: Hiện bằng tên chủ đề hiện hành ("Ga tàu"), "Đi tới" cửa "Ga tàu"; nhiệm vụ tình huống 8.2 được tính khi HV học xong chặng 1 câu chuyện Sân bay (chặng có nguồn là 8.2 — AC-3.7); "Hoàn thành chủ đề Ga tàu & sân bay" đã giao được tính bằng câu chuyện Ga tàu hiện hành (§8) (source: assumption — product-analyst, V26-65 — đúng hành vi đã xây; chỉ ảnh hưởng nhiệm vụ của đúng ngày đổi)
- Q: Kiểm thử thống kê (NFR-5) sau V26-64? → A: C = 17; 8.000 lần chọn có #7, mỗi chủ đề 2 – 9 được chọn 850 – 1.150 lần (NFR-5) (source: assumption — product-analyst, V26-65 — cùng ngưỡng ±15 % của NFR-5, 1.000 lần mỗi chủ đề)
- Q: Còn giữ #11 và dạng "Học tình huống «…»" trong spec? → A: Giữ (quy tắc chọn vẫn đúng nếu sau này có chủ đề chưa chuyển; nhiệm vụ đã lưu vẫn đọc được — AC-3.7), nhưng không được chọn khi mọi chủ đề đã chuyển (AC-2.3) (source: assumption — product-analyst, V26-65 — không đánh số lại, không bỏ AC)

### Session 2026-12-03 (V26-95)

Bối cảnh: ngày 2026-12-02 chủ dự án (canh) ra quyết định V26-89 cho 023 và cho xây ngay, không đổi spec (`docs/steering/decisions.md`
V26-89 — "Applied in code — spec change pending"); spec 023 được mở lại (`draft`, lý do V26-95) để đưa quyết định này vào spec
và test case. Lời chủ dự án, nguyên văn: «Chỉnh lại prototype của nhiệm vụ giống của kênh chat và bảng do chỉ đường => theo
style giống vậy — Và các nhiệm vụ hằng ngày sẽ mặc định là 3 nhiệm vụ thôi: 1 là hoàn thành 1 chủ đề nói chuyện random trong
7 chủ đề; 2 là phần hoạt động, sẽ bao gồm (đi chùa cầu nguyện và cúng dường, mua bingo), sẽ random 1 trong 2 hoạt động này; 3
là chơi trò chơi, cũng sẽ random trong đám trò chơi — Và thuật toán random phải đảm bảo là không bị vào một chủ đề hoài».
Phiên chạy headless; hành vi lấy theo mã đã xây (mã là chuẩn).

Quyết định và trả lời của chủ dự án (đưa vào spec — không hỏi lại):

- Q: Mỗi ngày mấy nhiệm vụ, gồm gì? → A: Mặc định 3 nhiệm vụ: (1) hoàn thành một chủ đề nói chuyện chọn ngẫu nhiên; (2) một hoạt động — đi Chùa cầu nguyện và cúng dường, hoặc mua số may mắn ("mua bingo"); (3) chơi một trò chơi chọn ngẫu nhiên (AC-2.1, §7 "Kho nhiệm vụ (V26-89)") (source: stakeholder — V26-89, 2026-12-02)
- Q: Chủ đề chọn trong bao nhiêu chủ đề («trong 7 chủ đề»)? → A: Cả 9 chủ đề giao tiếp của 022, kể cả Nhà hàng, Ga tàu, Sân bay (AC-2.6, AC-2.7) (source: stakeholder — trả lời tiếp theo V26-89)
- Q: Phần thưởng mỗi nhóm? → A: "Chủ đề" +50 xu, "Hoạt động" +40 xu, "Trò chơi" +30 xu, thưởng hoàn thành cả 3 vẫn +50 xu (≤ 170 xu / ngày) (AC-2.1, AC-9.4) (source: stakeholder — trả lời tiếp theo V26-89)
- Q: Hoạt động nào khi HV không đủ xu? → A: Chọn theo số dư: "Mua số may mắn" chỉ khi có từ 100 xu; dưới 10 xu nhiệm vụ Chùa chỉ đòi cầu nguyện ("Cầu nguyện ở Chùa") (AC-2.3) (source: stakeholder — trả lời tiếp theo V26-89)
- Q: "Chơi trò chơi" là chơi bao nhiêu? → A: Một lượt ("Chơi 1 lượt Chạy cùng chibi" — ít nhất 1 câu được trả lời; "Chơi 1 lượt AI là triệu phú" — một lượt kết thúc, thắng hay thua) (§7 #4, #16, AC-3.8) (source: stakeholder — trả lời tiếp theo V26-89)
- Q: «Không bị vào một chủ đề hoài» nghĩa là gì? → A: Chủ đề được chia như bộ bài cho từng HV — đủ 9 chủ đề rồi mới lặp, vòng mới không bắt đầu bằng chủ đề của ngày trước; hoạt động và trò chơi không trùng 3 ngày liền khi còn lựa chọn kia (AC-2.7, AC-2.8, NFR-5) (source: stakeholder — V26-89, cách làm đã xây được ghi trong decisions.md)
- Q: Bảng và hộp trông thế nào («giống của kênh chat và bảng chỉ đường»)? → A: Khung tối mờ như bảng chat 020 (≈ 70 % với nhòe nhẹ trên bản đồ 3D, đục trên bản 2D / khi giảm trong suốt), nút tròn "Đóng", nút xanh lá sáng "Nhận thưởng" / "Xem nhiệm vụ", dòng như menu "Chỉ đường" (ô biểu tượng 44 px mỗi nhóm, một khối bo tròn, đường phân cách mảnh) (AC-5.7, AC-7.1, AC-7.5) (source: stakeholder — V26-89)

Giả định của product-analyst (headless — chủ dự án có thể sửa khi duyệt lại):

- Q: "Ngày trước" của vòng chủ đề và "3 ngày liền" tính theo lịch hay theo ngày HV có nhiệm vụ? → A: Theo **ngày nhiệm vụ** của HV (những ngày đã có nhiệm vụ được chọn) — vòng chủ đề đọc ngày nhiệm vụ gần nhất, quy tắc không 3 ngày liền đọc hai ngày nhiệm vụ gần nhất, kể cả khi giữa chúng HV nghỉ nhiều ngày (AC-2.7, AC-2.8, §7) (source: assumption — product-analyst, V26-95 — đúng hành vi đã xây; decisions.md viết "yesterday's topic"; HV vẫn được đủ 9 chủ đề dù không vào mỗi ngày)
- Q: Nhiệm vụ đã giao theo kho cũ (ngày 02/12 hay sớm hơn) hiển thị thế nào? → A: Giữ tên, mô tả, mục tiêu, luật tính và phần thưởng cũ ("Dễ" +30, "Vừa" +40, "Khó" +50 xu) trong ngày được giao, ở dòng cùng vị trí với nhãn nhóm mới ("Dễ" → "Chủ đề", "Vừa" → "Hoạt động", "Khó" → "Trò chơi") (AC-3.7) (source: assumption — product-analyst, V26-95 — đúng hành vi đã xây; chỉ ảnh hưởng nhiệm vụ của ngày đổi kho)
- Q: Nhiệm vụ cũ ở hai ngày trước có tính cho quy tắc không 3 ngày liền? → A: Có, theo hoạt động của nó (ví dụ "Trả lời đúng 20 câu trong Chạy cùng chibi" ở vị trí "Khó" là hoạt động Chạy cùng chibi của nhóm "Trò chơi"); nhiệm vụ cũ ở vị trí "Dễ" (ví dụ "Dạo qua cầu gỗ") không làm vòng chủ đề loại chủ đề nào (AC-2.7, AC-2.8, §8) (source: assumption — product-analyst, V26-95 — đúng hành vi đã xây)
- Q: Khi không trò chơi nào đủ điều kiện (Kho tự học thiếu từ ở mọi cấp)? → A: Vẫn giao "Chơi 1 lượt Chạy cùng chibi" — trò chạy mở ngay khi GV xuất bản đủ từ (AC-2.3) (source: assumption — product-analyst, V26-95 — đúng hành vi đã xây; nhóm "Trò chơi" luôn có nhiệm vụ)
- Q: Đếm hoạt động Chùa thế nào? → A: "Cầu nguyện và cúng dường ở Chùa": lời cầu nguyện đầu tiên và lần cúng dường đầu tiên của ngày, mỗi thứ +1, theo bất kỳ thứ tự nào; "Cầu nguyện ở Chùa": một lời cầu nguyện; yêu cầu gửi lại hay bị 024 từ chối không tính (AC-3.3, AC-3.8) (source: assumption — product-analyst, V26-95 — đúng hành vi đã xây)
- Q: Lượt AI là triệu phú nào được tính? → A: Mọi lượt 018 ghi nhận là đã kết thúc — thắng, thua vì câu sai thứ 3, HV bỏ cuộc, hay bị xử thua sau 60 phút không thao tác — theo thời điểm hệ thống ghi nhận lượt kết thúc (AC-3.2, AC-3.8, §8) (source: assumption — product-analyst, V26-95 — "thắng hay thua đều được tính" trong mô tả đã xây)
- Q: Mô tả của "Hoàn thành chủ đề {X}" nhóm "Chủ đề"? → A: "Vào {tên chủ đề} và học hết {n} chặng của câu chuyện trong hôm nay. Mỗi chặng học xong hôm nay được tính một lần." — với chủ đề 8, 9 thêm "ở ngoại ô"; không còn "ở Phố giao tiếp" như #7 cũ (§7 #12) (source: assumption — product-analyst, V26-95 — câu chữ đã xây)
- Q: Bảng / hộp mới có đổi kích thước, vị trí, hành vi đóng, tiêu điểm? → A: Không — chỉ đổi kiểu (AC-7.1 giữ 360 – 420 px / toàn chiều ngang trừ 8 px, AC-7.2 – AC-7.4, REQ-15 giữ nguyên); nút "Nhiệm vụ" trên bản đồ giữ kiểu giọt nước của 019 (AC-4.2) (source: assumption — product-analyst, V26-95 — V26-89 chỉ nói về bảng và hộp)
- Q: Còn giữ AC và bảng của kho cũ trong spec? → A: Giữ (không đánh số lại, không bỏ AC): bảng "Kho nhiệm vụ trước V26-89" là luật của nhiệm vụ đã giao (AC-3.7); không AC nào bị rút lại — các AC đổi được ghi "Sửa 2026-12-03, V26-89" kèm nội dung trước đó (source: assumption — product-analyst, V26-95)

### Session 2026-12-04 (V26-96, V26-97)

Bối cảnh: ngày 2026-12-04 chủ dự án (canh) quyết định V26-96, nguyên văn: «trường hợp mạng yếu hay tuột FPS gì đó thì hiện tại
đang show bản 2D đúng không, tôi muốn bỏ hẳn luôn chức năng show 2D, và chỉ hiển thị skeleton và thông báo lỗi cho người dùng
biết sau đó có button cho user quay lại trang chính bên ngoài, xóa luôn các code liên quan đến chức năng backup cho 3D bằng 2D
để k có dead code»; trả lời tiếp: bỏ hẳn "Chế độ đơn giản"; FPS thấp giữ 3D và dừng chuyển động; nút về trang chủ HV (S01); chỉ
các màn Giải trí. Cùng ngày V26-97 trả lời các mâu thuẫn spec của lượt QA 2026-12-03 (`docs/bugs/2026-12-04-qa-017-024-fix-plan.md`
§1); Q6 thuộc 023. Cả hai đã được xây trước khi đổi spec; các lỗi QA của 023 đã được sửa cùng ngày (progress.md, Handoff
2026-12-04). Phiên chạy headless; hành vi lấy theo mã đã xây (mã là chuẩn).

Quyết định của chủ dự án (đưa vào spec — không hỏi lại):

- Q: Nhiệm vụ trên S26 khi 3D không chạy được? → A: Không có bản 2D nữa — S26 chỉ hiện skeleton, "Không tải được hình 3D" và "Về trang chủ" (019); nút "Nhiệm vụ", hộp, bảng và "Đi tới" chỉ có trên bản đồ 3D (AC-4.2, AC-4.6, AC-13.5) (source: stakeholder — V26-96)
- Q: Các yêu cầu 2D của 023? → A: Bỏ, không đánh số lại: nút nền đục trên bản 2D (AC-4.2), khung đục "trên bản 2D" (AC-5.7, AC-7.1), "Đi tới" cuộn tới thẻ (AC-13.5), ghi nhận ngay cầu gỗ / chòi nghỉ mát và "Bạn đã tới …" (AC-13.6, §7) (source: stakeholder — V26-96)
- Q: "Chế độ đơn giản" của trò chạy? → A: Bỏ hẳn; lượt đơn giản cũ đã ghi nhận vẫn đọc được (§7 #4, §8) (source: stakeholder — V26-96)

Giả định của product-analyst (headless — chủ dự án có thể sửa khi duyệt lại):

- Q: Yêu cầu nhận thưởng có trường lạ (TC-072 ↔ TC-085)? → A: Bị từ chối là dữ liệu không hợp lệ, không đổi gì — không trả như A05; AC-14.3 chỉ áp dụng cho đường dẫn / phần thưởng của HV, workspace khác hay không tồn tại (NFR-6, AC-14.3) (source: assumption — V26-97 Q6, đề xuất của kế hoạch sửa QA, chủ dự án không được hỏi; đúng mã đã xây; yêu cầu không có cách nào chỉ tới HV khác ngoài một trường lạ)
- Q: Thay AC-13.5, AC-13.6 bằng gì khi không đánh số lại? → A: Điều chỉ còn đúng trên bản đồ 3D: "Đi tới" chỉ có trên bản đồ 3D, không cuộn tới thẻ (AC-13.5); việc tới cầu gỗ / chòi chỉ được ghi nhận khi nhân vật tới nơi, không bao giờ ngay khi chọn "Đi tới" (AC-13.6) (source: assumption — product-analyst, V26-96 — giữ số AC và vẫn kiểm thử được)
- Q: Nút, hộp, bảng khi S26 hiện màn hình lỗi 3D? → A: Không hiển thị; hộp không bị coi là đã xem; tiến độ vẫn tính; hiện như thường ở lần S26 kế tiếp có bản đồ (AC-4.6) (source: assumption — product-analyst, V26-96 — đúng mã đã xây; màn hình lỗi của 019 chỉ có thông báo và "Về trang chủ")
- Q: Mô tả của "Chơi 1 lượt Chạy cùng chibi"? → A: "Chơi hết 1 lượt Chạy cùng chibi và trả lời ít nhất 1 câu hỏi." — bỏ "(3D hoặc Chế độ đơn giản)"; mã đang xây còn câu cũ, cần sửa khi thực hiện (§7 #4, §10) (source: assumption — product-analyst, V26-96 — không nhắc chế độ đã bỏ trước người dùng)
- Q: Bảng có tải lại nhiệm vụ mỗi lần mở? → A: Có — mỗi lần bảng mở, nhiệm vụ, tiến độ, trạng thái được tải lại (AC-6.3) (source: assumption — product-analyst — hành vi đã sửa sau QA TC-036; spec đã đòi thấy thay đổi của thiết bị khác ở lần mở kế tiếp)
- Q: Nút "Nhiệm vụ" khi danh sách "Người chơi online" (020) đang mở? → A: Vẫn nhìn thấy, chọn được bằng chạm / chuột / bàn phím; chọn → danh sách đóng, bảng mở (AC-7.3) (source: assumption — product-analyst — hành vi đã sửa sau QA TC-040)
- Q: Tiêu điểm sau "Nhận thưởng"? → A: Nút "Đi tới" / "Nhận thưởng" đầu tiên đứng sau nó, hoặc tiêu đề khi không còn nút nào; tiêu điểm không rời bảng (AC-15.6) (source: assumption — product-analyst — hành vi đã sửa sau QA TC-075; AC-15.2 đòi giữ tiêu điểm trong bảng)
- Q: Tương phản của nhãn "Hoàn thành"? → A: ≥ 4,5 : 1 trên khung cả khi bản đồ phía sau toàn trắng hay toàn đen (AC-7.5, NFR-7) (source: assumption — product-analyst — hành vi đã sửa sau QA TC-086, TC-112; NFR-7 đã đòi)
- Q: Kích thước bảng? → A: 420 px (± 1 px) khi cửa sổ từ 1024 px; ở 390 × 844 và 1024 × 768 thấy đủ 3 dòng, dòng thưởng và "Làm mới sau …" không cuộn (AC-7.1, NFR-8) (source: assumption — product-analyst — hành vi đã sửa sau QA TC-087; giữ khoảng 360 – 420 px của AC-7.1)

### Session 2026-12-05 (V26-99)

Bối cảnh: ngày 2026-12-04 chủ dự án (canh) quyết định V26-99, nguyên văn: «tôi muốn bạn plan để tối ưu code và performance
của tab giải trí, bao gồm render map, trò chơi 3D, luyện nói 3D… tất cả các hoạt động user tương tác trong map phải thật tối ưu
và mượt => không xảy ra giựt lag và lỗi giữa chừng, bao gồm trên web và thiết bị di động; đặc biệt tôi muốn học viên truy cập
bằng điện thoại phải thật mượt mà và không bị hạn chế bất kỳ tính năng nào của hệ thống trong phần trò chơi» → kế hoạch
`docs/perf/2026-12-04-giai-tri-performance-plan.md` → «Ok bắt đầu làm đi». Các câu hỏi §8 của kế hoạch không được trả lời từng
câu; đề xuất của kế hoạch được áp dụng. Đã xây trước khi đổi spec; phiên chạy headless, hành vi lấy theo mã (mã là chuẩn).

Giả định của product-analyst (headless — chủ dự án có thể sửa khi duyệt lại):

- Q: Khung bảng / hộp và nút "Nhiệm vụ" khi bỏ độ nhòe? → A: Nền bán trong suốt pha sẵn màu trong cùng khoảng độ đục — bảng / hộp 65 – 75 % (mã: ≈ 70 %), nút ≤ 70 % như giọt nước 019 —, không làm nhòe bản đồ phía sau; tương phản chữ ≥ 4,5 : 1 và biểu tượng / viền ≥ 3 : 1 trên nền toàn trắng / toàn đen giữ nguyên; đục ≥ 95 % khi giảm độ trong suốt / tăng tương phản / tương phản cao (AC-4.2, AC-5.7, AC-7.1, AC-15.5, NFR-7) (source: assumption — product-analyst, V26-99 — "pre-tinted translucent fills" của V26-99; mã đang xây)
- Q: Nhiệm vụ trong lúc chờ ngữ cảnh 3D trở lại? → A: Nút, huy hiệu, hộp / bảng đang mở và tiêu điểm ở nguyên; "Đi tới" đang chạy đi tiếp tới đúng đích khi ngữ cảnh trở lại; không tải lại trang; hộp đã đóng không hiện lại (AC-4.7 mới) (source: assumption — product-analyst, V26-99 — 019 AC-11.10 giữ trạng thái cảnh; lớp nhiệm vụ không bị gỡ trong lúc chờ)
- Q: Nhiệm vụ khi phần 3D được thử tải lại? → A: Không hộp / bảng nào trên màn hình đang tải; hộp không bị coi là đã xem; bản đồ hiện → như một lần mở S26 thường (AC-4.8 mới) (source: assumption — product-analyst, V26-99 — hộp chỉ hiện khi S26 sẵn sàng, như mã)
- Q: AC-4.6 còn đúng? → A: Còn, nhưng chỉ khi khôi phục thất bại (không có 3D, thử lại và tải lại trang vẫn lỗi, lỗi khi dựng, ngữ cảnh không trở lại trong 3 giây — 019 AC-11.7); không đánh số lại (AC-4.6) (source: assumption — product-analyst, V26-99)
- Q: "Đi tới" trên máy chậm? → A: Luôn đi bộ — chế độ "đứng yên" của 019 AC-11.6 đã thay bằng hạ chất lượng hình; chỉ giảm chuyển động (lựa chọn của người dùng) đặt nhân vật ngay tại đích (AC-13.4) (source: assumption — product-analyst, V26-99 — "không cắt tính năng trên máy chậm")
- Q: Ngân sách hiệu năng của 023? → A: NFR-11 mới — ngân sách V26-99 của S26 (kế hoạch §1: `mid` ≥ 55 / p5 ≥ 45 khung hình/giây, 0 khung > 100 ms, tác vụ ≤ 200 ms, sẵn sàng ≤ 3 s, quay lại ≤ 0,5 s, bộ nhớ ≤ 2 MB; `low` ≥ 30 / p5 ≥ 25, ≤ 1 khung > 100 ms / phút, tác vụ ≤ 300 ms, sẵn sàng ≤ 5 s, quay lại ≤ 1 s; khôi phục ngữ cảnh ≤ 2 s), đo bằng `sdd run perf` trên S26 có mở bảng; NFR-1 (chi phí riêng của nhiệm vụ) giữ nguyên (NFR-11, NFR-1) (source: assumption — product-analyst, V26-99 — ngân sách là đề xuất của kế hoạch, chủ dự án chưa xác nhận từng con số)
- Q: Bản build chưa đạt một số ngân sách? → A: Giữ ngân sách làm mục tiêu, ghi số đo 2026-12-05 ở §10 như khoảng cách đã biết (S26 `mid` sẵn sàng 4,3 s, 3 khung > 100 ms, tác vụ 0,25 s, bộ nhớ +4,6 MB; `low` 9,1 s, 6 khung, 0,44 s) — không hạ ngân sách (NFR-11, §10) (source: assumption — product-analyst, V26-99 — theo chỉ dẫn của V26-99)
- Q: Đo trên thiết bị nào? → A: Chỉ giả lập (hồ sơ `mid` / `low` của `tests/perf/`, GPU của máy đo); chưa có thiết bị thật (NFR-11) (source: assumption — product-analyst, V26-99 — đúng ghi chú của V26-99 trong decisions.md)
