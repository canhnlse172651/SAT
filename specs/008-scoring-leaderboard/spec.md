---
id: 008
slug: scoring-leaderboard
title: Scoring and Leaderboard
status: clarified
branch: feat/008-scoring-leaderboard
created: 2026-10-18
updated: 2026-11-01
approved_by:

node .sdd/scripts/sdd.mjs approve 008 --by “canh
approved_at:
reopened_reason: V26-21 top-3 chibi on the podium, ranks 4-10 back as cards with small chibis looping the HV's chosen action (AC-7.11, 7.12, 7.16 dropped; AC-7.17-7.21 new), S21 kept, no full-page stage; awaiting re-approval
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

> **Cập nhật 2026-11-02 (V26-21 — chỉ top 3 là nhân vật chibi trên bục, hạng 4–10 trở lại dạng thẻ có nhân vật nhỏ làm động tác HV chọn, theo người dùng; thay một phần V26-20 và V26-19):** trên sân khấu 3D của S09 **chỉ còn nhân vật của 3 dòng đầu** đứng trên bục với tư thế theo hạng như hiện có (hạng 1 cầm cúp và nhảy, hạng 2 – 3 đeo huy chương và vỗ tay); **không còn nhân vật nào khác** trên sân khấu (bỏ cộng đồng nhân vật quanh bục của V26-19 và nhãn "Bạn"). **10 dòng đầu trở lại** (AC-7.1 như trước V26-20): 3 dòng đầu là nhãn trên nhân vật ở bục, **các dòng thứ 4 – 10 là danh sách thẻ** bên dưới sân khấu. Mỗi thẻ hạng 4 – 10 và thẻ ghim "Vị trí của tôi" có **một nhân vật chibi nhỏ** của HV đó ở bên phải, ngay cạnh Điểm xếp hạng, **lặp lại tại chỗ "động tác" HV đã chọn** ở S10 (module 011 thêm nhóm "Động tác": Nhảy · Vỗ tay · Vẫy tay · Ngồi · Nằm · Xoay vòng · Múa; mặc định "Nhảy"). Không có 3D: không có nhân vật nào (kể cả nhân vật nhỏ), 10 dòng đầu dạng thẻ; thiết bị yêu cầu giảm chuyển động hoặc HV chọn "Dừng hoạt ảnh": mọi nhân vật đứng tĩnh. NFR-7: chỉ gửi nhân vật của 10 dòng đầu và của chính HV xem. Giữ từ V26-20: S21 "Điểm của tôi" là mục riêng trên thanh tab, S09 không phân đoạn, một Lớp ghi nhớ chung. Bỏ từ V26-20: danh sách hạng 4–10 bị bỏ (AC-7.16) và sân khấu "toàn trang" (NFR-5 trở lại một câu đo được, không còn phủ toàn vùng nội dung). Pháo hoa bị bỏ; từ V26-22 (2026-11-02) không còn băng rôn hay chữ nào trên sân khấu, nền của sân khấu là tông giấy của trang (không ảnh nền) — trình bày, không có AC. Viết lại AC-7.1, AC-7.2, AC-7.5, AC-7.6, AC-7.9, AC-7.10, AC-7.13 – AC-7.15, AC-8.5, AC-8.6, AC-9.1, AC-9.6, NFR-2, NFR-5, NFR-6, NFR-7, NFR-9; **bỏ AC-7.11, AC-7.12, AC-7.16** (mã không dùng lại); thêm AC-7.17 – AC-7.21; sửa US-2, US-11, US-12, §1, §3, §7 – §11. Không đánh số lại. §12 Session 2026-11-02 (V26-21 top 3 chibi, thẻ có chibi nhỏ, động tác).

> **[Một phần thay thế bởi V26-21: bỏ danh sách hạng 4–10 và sân khấu toàn trang không còn; nhân vật quanh bục của V26-19 bị bỏ] Cập nhật 2026-11-02 (V26-20 — "Xếp hạng" và "Điểm của tôi" thành hai mục riêng trên thanh tab, theo người dùng):** "Điểm của tôi" rời S09 thành **màn hình HV riêng S21 "Điểm của tôi"** (đường dẫn `/hv/diem-cua-toi`) với **mục riêng trên thanh tab của HV ngay sau "Xếp hạng"** (thứ tự: Lớp của tôi · Bài thi · Tự học · Xếp hạng · Điểm của tôi · Tài khoản). Nội dung và hành vi của "Điểm của tôi" giữ nguyên (tóm tắt, nhóm "Bài tập" với ô chọn "Bài", nhóm "Bài thi", lối vào S06 / S08); S21 có bộ chọn lớp theo REQ-8 với **một Lớp ghi nhớ chung cho S09 và S21**, cùng "Cách tính điểm", "Cập nhật lúc …" và "Làm mới". S09 "Bảng xếp hạng lớp" **không còn phân đoạn** và **bỏ danh sách hạng 4–10**: về bạn cùng lớp, S09 chỉ còn **3 dòng đầu** (nhãn trên sân khấu, hoặc thẻ khi không có sân khấu) và nhân vật của mọi HV trong N; "Vị trí của tôi" vẫn ghim. Sân khấu dùng **toàn bộ vùng nội dung** (NFR-5); cách dựng không gian "4 chiều, đa góc" (máy quay quanh bục, cộng đồng nhân vật đứng quanh hướng về bục và chung vui) là trình bày, không có AC. Viết lại AC-7.1, AC-7.2, AC-7.5, AC-7.6, AC-7.7, AC-7.10, AC-7.13, AC-8.1, AC-8.2, AC-8.4 – AC-8.6, AC-9.1, AC-9.2, AC-9.5, AC-9.6, AC-11.1, AC-11.5, AC-11.8, AC-11.14, AC-11.16, AC-13.1 – AC-13.4, NFR-1, NFR-2, NFR-5, NFR-6, NFR-7, NFR-9; thêm AC-7.16, AC-8.7, AC-11.19, AC-11.20 và US-12; sửa US-1, US-2, US-4, US-11; §1 – §11 cập nhật. Không đánh số lại; không AC nào bị bỏ. §12 Session 2026-11-02 (V26-20 tách Xếp hạng / Điểm của tôi).

> **[Một phần thay thế bởi V26-21: chỉ nhân vật của 3 dòng đầu trên sân khấu; không còn nhân vật quanh bục (AC-7.11, AC-7.12 bỏ)] Cập nhật 2026-11-01 (V26-19 — mọi HV của lớp là nhân vật chibi tùy chỉnh quanh bục, theo người dùng; thay V26-13):** trên sân khấu 3D trang trí của S09 (V26-12, V26-14 … V26-18) **mọi HV được đếm vào N của "Hạng r/N"** (HV đã kích hoạt hiện là thành viên, kể cả HV chưa có hạng và HV bị khóa) xuất hiện như **nhân vật chibi của chính họ** — nhân vật HV đã lưu ở S10 (module 011: nhân vật gốc Nam / Nữ, tóc + màu, nón, áo + màu, quần / váy + màu, phụ kiện, giày dép) hoặc nhân vật mặc định của 011. HV thuộc 3 dòng đầu đứng trên bục với tư thế, cúp, huy chương và nhãn như hiện có; mọi HV khác **đứng quanh và phía sau bục**, theo thứ tự được thêm vào Lớp, **không có nhãn** (trừ nhãn "Bạn" trên nhân vật của chính HV đang xem), không chạm được. NFR-7 cho phép gửi nhân vật của mọi HV đó (với HV ngoài 3 dòng đầu: chỉ nhân vật, không mã, tên, ảnh, hạng hay điểm). Thêm NFR-9 (100 nhân vật trên điện thoại tầm trung) và cách xử lý thiết bị yếu / không có 3D. Tab Xếp hạng của GV (T04) không đổi. Viết lại AC-7.8; thêm AC-7.9 – AC-7.15 cuối REQ-7 và US-11; sửa AC-9.1, NFR-7; §7 – §12 cập nhật. Không đánh số lại; không AC nào bị bỏ. §12 Session 2026-11-01 (V26-19 nhân vật chibi tùy chỉnh).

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
**Bảng xếp hạng** cho HV (S09, không có phân đoạn: 10 dòng đầu — từ V26-21, 3 dòng đầu là nhân vật chibi trên bục,
các dòng thứ 4 – 10 là thẻ có nhân vật chibi nhỏ làm động tác HV đã chọn — kèm "Vị trí của tôi"), màn hình **"Điểm
của tôi"** của HV (S21, mục riêng trên thanh tab từ V26-20; từ đó HV mở S06 "Xem lại bài làm" của 005) và xếp hạng
cho GV (T04 tab Xếp hạng, có cột TB bài tập, TB bài thi), mục "Cách tính điểm" và quy tắc riêng tư. Điểm của từng Bài
nộp do 005 sở hữu, điểm từng bài nộp bài thi do 006 sở hữu, Hạn nộp theo lớp do 003 sở hữu; 008 chỉ quy đổi, lấy
trung bình, xếp hạng và hiển thị. Mỗi HV trong 10 dòng đầu của S09 và mỗi dòng của tab Xếp hạng có ảnh đại diện; trên
S09, chạm vào một bạn cùng lớp mở hồ sơ S12 (module 011) và chạm tên của mình hoặc "Vị trí của tôi" mở S10, nơi hạng
và Điểm xếp hạng hiển thị đúng giá trị do 008 tính. Nhân vật chibi và động tác của mỗi HV do 011 sở hữu.

## 2. Goals & Success Metrics

| Goal | Metric | Target |
|------|--------|--------|
| Tạo động lực "leo rank" cho HV | Tỷ lệ HV của các Lớp Đang học mở S09 ít nhất 1 lần mỗi tuần | ≥ 50% sau 4 tuần sử dụng |
| Khuyến khích nộp bài đúng hạn | Tỷ lệ cặp HV–bộ bài tập có Hạn nộp đã qua mà HV nộp trước Hạn nộp, trung bình các Lớp Đang học | ≥ 70% sau 4 tuần sử dụng |
| Khuyến khích hoàn thành bộ bài tập | Tỷ lệ trung bình "Bộ bài tập đã nộp x/y" của HV trong các Lớp Đang học | ≥ 60% sau 4 tuần sử dụng |
| Điểm minh bạch, tự kiểm tra được | Sai lệch giữa Điểm xếp hạng hiển thị và kết quả tính tay từ TB bài tập, TB bài thi và các dòng chi tiết đang hiển thị (AC-1.5) | 0 sai lệch (NFR-3) |
| Điểm cập nhật kịp thời | Thời gian từ khi bài nộp có điểm / Hạn nộp hoặc giờ đóng qua đến khi điểm mới hiển thị trên S09, S21/T04 | p95 ≤ 10 giây / ≤ 60 giây (NFR-1) |
| Không mất kết quả đã nộp | Số bài nộp (bộ bài tập hoặc bài thi) thôi được tính chỉ vì GV ẩn section, lưu trữ, đổi/gỡ Hạn nộp hoặc gỡ bài thi | 0 (AC-4.1, AC-4.6, AC-4.7, AC-4.9) |
| GV nắm thứ hạng nhanh | Thời gian GV tìm được hạng, TB bài tập, TB bài thi và chi tiết điểm của một HV trong tab Xếp hạng | ≤ 30 giây với 5/5 GV trong kiểm thử khả dụng |

## 3. Actors & Context

- **Học viên (HV)** — dùng điện thoại là chính (360–430 px). Mở mục "Xếp hạng" của thanh tab (S09) để xem
  mình đứng thứ mấy trong lớp, ba bạn đứng đầu được vinh danh trên bục và các bạn hạng 4 – 10; mở mục "Điểm của tôi"
  (S21, từ V26-20) để xem Điểm xếp hạng và hai thành phần TB bài tập, TB bài thi, bộ bài tập nào đã nộp, chưa làm hay
  đã quá hạn, bài thi nào đã thi hay vắng; mở lại bài làm đã nộp (S06 "Xem lại bài làm", 005) để xem đáp án và giải
  thích; chạm vào một bạn trong 10 dòng đầu để xem hồ sơ của bạn đó (S12, module 011). Có thể thuộc nhiều Lớp của
  cùng một GV (A3).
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
    tối đa 20 điểm) đạt 18/20 → S21 "Điểm của tôi" hiển thị "18/20 · 90%" và "90/100" trong nhóm "Bài tập"
    khi "Bài 1 – 你好" được chọn ở ô chọn "Bài", tóm tắt "TB bài tập 90,0 (1 bộ bài tập) · TB bài thi 0,0 (0 bài thi)" và Điểm xếp hạng 27,0, không có
    phép tính nào (V26-10); dòng đó không có "Làm lại" hay gợi ý cải thiện điểm.
- US-2 (P1): Là HV, tôi muốn xem Bảng xếp hạng của lớp với 10 hạng đầu và vị trí của tôi, để biết mình
  đứng đâu và cần cố gắng bao nhiêu.
  - Why this priority: là bề mặt "leo rank" mà HV nhìn thấy; tạo động lực luyện tập. (V26-20 thu về 3 dòng đầu;
    V26-21, 2026-11-02, đưa 10 hạng đầu trở lại: 3 trên bục, hạng 4 – 10 dạng thẻ.)
  - Independent test: lớp có 12 HV với điểm khác nhau → HV hạng 11 mở S09 thấy 10 HV hạng 1 – 10 đúng thứ tự — 3
    HV đầu là nhãn trên bục với huy hiệu Vàng / Bạc / Đồng, 7 HV kế tiếp là 7 thẻ — mỗi HV có ảnh đại diện, tên và
    Điểm xếp hạng một chữ số thập phân; không thấy tên, ảnh, hạng hay điểm của HV hạng 12; dòng "Vị trí của tôi" ghi
    "Hạng 11/12" và đúng số điểm; chạm tên HV hạng 1 → mở S12 hồ sơ của HV hạng 1; chạm tên HV hạng 6 → mở S12 của
    HV hạng 6.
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
  - Independent test: HV đã nộp bộ "Luyện từ mới" của Bài 2 được 16/20 → chạm mục "Điểm của tôi" trên thanh
    tab → mở S21; chọn "Bài 2" ở ô chọn "Bài", chạm dòng "Luyện từ mới · 16/20 · 80%" → mở S06 "Xem lại bài làm"
    của đúng Bài nộp đó; quay lại → S21 của cùng Lớp (V26-20).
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
- US-11 (P2): Là HV, tôi muốn 3 bạn đứng đầu là nhân vật chibi do chính họ tùy chỉnh đứng trên bục, và mỗi bạn hạng
  4 – 10 cùng chính tôi có một nhân vật chibi nhỏ làm động tác mình đã chọn trên thẻ, để bảng xếp hạng sinh động mà
  vẫn dễ đọc.
  - Why this priority: yêu cầu của stakeholder ngày 2026-11-01 (V26-19), thu gọn ngày 2026-11-02 (V26-21); nhân vật là
    trang trí, mọi thông tin xếp hạng (P1) vẫn có trong 10 dòng đầu, "Vị trí của tôi" (S09), S21 và S12.
  - Independent test: lớp 12 HV đã kích hoạt (9 có hạng, 3 chưa có điểm); An (hạng 5) đã lưu nhân vật Nữ "Tóc búi ·
    Nâu, Vương miện, Đôi cánh" với động tác "Vỗ tay", Bình (hạng 1) đã lưu nhân vật Nam với động tác "Nằm", các HV khác
    chưa lưu → An mở S09 ở 390 px: trên sân khấu đúng 3 nhân vật (trên bục), nhân vật của Bình cầm cúp và nhảy (tư
    thế hạng 1, không nằm); 7 thẻ hạng 4 – 10, mỗi thẻ có một nhân vật nhỏ bên phải điểm — thẻ của An có nhân vật của
    An đang vỗ tay, 6 thẻ kia là nhân vật mặc định đang nhảy; "Vị trí của tôi" ghi "Hạng 5/12" kèm nhân vật nhỏ của
    An đang vỗ tay; không có nhân vật của HV hạng 11 – 12 hay HV chưa có hạng ở đâu trên S09; tab Xếp hạng của GV
    không có nhân vật nào.
- US-12 (P2): Là HV, tôi muốn "Xếp hạng" và "Điểm của tôi" là hai mục riêng trên thanh tab, để mỗi trang làm đúng
  một việc.
  - Why this priority: yêu cầu của stakeholder ngày 2026-11-02 (V26-20, phần được giữ ở V26-21); mọi số liệu (P1) đã
    có trước khi tách, đây là cách tổ chức lại màn hình.
  - Independent test: HV thuộc 2 Lớp HSK1-K12 (hạng 7/12) và HSK2-K03; chạm "Xếp hạng" trên thanh tab, chọn HSK2-K03 →
    S09 không có phân đoạn; chạm "Điểm của tôi" (ngay sau "Xếp hạng") → S21 của HSK2-K03 với tóm tắt, nhóm "Bài tập"
    và nhóm "Bài thi"; chạm lại "Xếp hạng" → S09 của HSK2-K03.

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

<!-- Story: US-2, US-4, US-11, US-12 · Priority: P1 (AC-7.8 – AC-7.10, AC-7.13 – AC-7.15: P2, V26-19; AC-7.17 – AC-7.21: P2, V26-21) -->

- AC-7.1: WHEN HV mở S09 cho một Lớp Đang học hoặc Đã kết thúc THE SYSTEM SHALL hiển thị tối đa 10 HV có hạng đầu tiên theo thứ tự REQ-6 (gọi là 10 dòng đầu của Bảng xếp hạng lớp; 3 HV đầu tiên trong đó là 3 dòng đầu), mỗi HV gồm hạng, ảnh đại diện (hoặc ảnh đại diện mặc định theo module 011 khi HV chưa có ảnh), tên và Điểm xếp hạng với một chữ số thập phân — 3 dòng đầu dạng nhãn trên nhân vật ở bục khi có sân khấu 3D (dạng thẻ khi không có, AC-7.13), các dòng thứ 4 – 10 dạng danh sách thẻ bên dưới sân khấu theo đúng thứ tự đó.
- AC-7.2: THE SYSTEM SHALL ghim dòng "Vị trí của tôi" trên S09 gồm hạng dạng "Hạng r/N" (N là số HV hiện có trong Lớp, không tính HV có tài khoản chưa được kích hoạt — trạng thái "Chưa kích hoạt" hoặc "Gửi email thất bại" theo module 001) và Điểm xếp hạng của HV, kể cả khi HV nằm ngoài 10 dòng đầu, và thêm "(bạn)" sau tên của HV ở nhãn hoặc thẻ của dòng đó khi HV thuộc 10 dòng đầu.
- AC-7.3: WHILE HV đang xem có 0 Điểm xếp hạng THE SYSTEM SHALL hiển thị ở dòng "Vị trí của tôi" thông báo "Bạn chưa có hạng. Hoàn thành bài tập để nhận điểm xếp hạng."
- AC-7.4: THE SYSTEM SHALL hiển thị huy hiệu Vàng, Bạc, Đồng kèm số hạng cho các HV hạng 1, 2 và 3; các HV đồng hạng nhận cùng huy hiệu.
- AC-7.5: IF chưa HV nào trong Lớp có Điểm xếp hạng lớn hơn 0 THEN THE SYSTEM SHALL hiển thị "Chưa có học viên nào có điểm. Hãy làm bài tập để ghi điểm đầu tiên!" trên S09 thay cho 10 dòng đầu.
- AC-7.6: WHEN HV chạm ảnh đại diện hoặc tên của một bạn cùng lớp trong 10 dòng đầu trên S09 (nhãn trên bục hoặc thẻ) THE SYSTEM SHALL mở S12 "Hồ sơ học viên" (module 011) của bạn đó, còn khi HV chạm ảnh đại diện hoặc tên của chính mình trong 10 dòng đầu hoặc dòng "Vị trí của tôi" thì mở S10 "Hồ sơ của tôi".
- AC-7.7: THE SYSTEM SHALL hiển thị S09 không có phân đoạn nào ("Điểm của tôi" là màn hình riêng S21, REQ-11) và không có phân đoạn, danh sách hay chỉ số nào về lịch sử thay đổi điểm (kể cả "Lịch sử điểm" và "7 ngày qua").
- AC-7.8: WHERE S09 hiển thị sân khấu 3D trang trí của bục xếp hạng (quyết định V26-12) THE SYSTEM SHALL vẽ nhân vật của mỗi HV trên sân khấu đúng theo nhân vật HV đó đã lưu ở S10 (module 011 REQ-16, REQ-17) — nhân vật gốc Nam hoặc Nữ cùng kiểu tóc, màu tóc, nón, áo, màu áo, quần / váy, màu quần / váy, phụ kiện và giày dép — hoặc theo nhân vật mặc định của module 011 khi HV chưa lưu nhân vật nào.
- AC-7.9: WHERE S09 hiển thị sân khấu 3D THE SYSTEM SHALL hiển thị trên sân khấu đúng một nhân vật cho mỗi HV thuộc 3 dòng đầu (AC-7.1) và không hiển thị trên sân khấu nhân vật nào khác — kể cả nhân vật của HV đang xem khi HV không thuộc 3 dòng đầu — và không hiển thị nhân vật nào trên sân khấu khi chưa HV nào có Điểm xếp hạng lớn hơn 0 (AC-7.5).
- AC-7.10: WHERE S09 hiển thị sân khấu 3D THE SYSTEM SHALL đặt nhân vật của các HV thuộc 3 dòng đầu lên các cột hạng tương ứng của bục với tư thế, cúp, huy chương và nhãn trên đầu theo hạng như hiện có (V26-12, V26-14: hạng 1 cầm cúp và nhảy, hạng 2 và 3 đeo huy chương và vỗ tay) thay cho động tác HV đã chọn ở S10, và để trống cột không có HV.

> AC-7.11 (nhân vật quanh bục sắp theo thứ tự HV được thêm vào Lớp) và AC-7.12 (nhân vật quanh bục không có nhãn, không chạm được, trừ nhãn "Bạn") được thêm 2026-11-01 (V26-19) và bị bỏ 2026-11-02 (V26-21): sân khấu không còn nhân vật nào ngoài 3 dòng đầu (AC-7.9). Mã AC-7.11, AC-7.12 không dùng lại — xem §9.

- AC-7.13: IF thiết bị không hiển thị được hình 3D THEN THE SYSTEM SHALL hiển thị S09 không có sân khấu và không có nhân vật nào (kể cả nhân vật nhỏ trên thẻ và trên dòng "Vị trí của tôi"), với cả 10 dòng đầu dạng thẻ (đủ thông tin và lối vào hồ sơ của AC-7.1, AC-7.4, AC-7.6) và dòng "Vị trí của tôi" (AC-7.2, AC-7.3).
- AC-7.14: IF sân khấu 3D hoặc các nhân vật nhỏ chạy dưới 20 khung hình/giây trong 3 giây liên tiếp THEN THE SYSTEM SHALL dừng hoạt ảnh của sân khấu và của mọi nhân vật nhỏ, giữ hình tĩnh của mọi nhân vật và hiển thị nút "Phát hoạt ảnh" để HV phát lại.
- AC-7.15: WHEN một HV lưu hoặc đặt lại nhân vật ở S10 (module 011), kể cả khi chỉ đổi động tác, THE SYSTEM SHALL hiển thị nhân vật mới và động tác mới của HV đó (trên bục, trên thẻ hay trên dòng "Vị trí của tôi") trên S09 của mọi Lớp có HV đó ở lần mở S09, đổi Lớp hoặc bấm "Làm mới" kế tiếp (AC-13.3), và không thay đổi nhân vật trên một S09 đang mở.

> AC-7.16 (S09 không có danh sách xếp hạng nào ngoài 3 dòng đầu, không hiển thị gì của HV từ dòng thứ 4 trở đi) được thêm 2026-11-02 (V26-20) và bị bỏ cùng ngày (V26-21): các dòng thứ 4 – 10 trở lại dạng thẻ (AC-7.1). Mã AC-7.16 không dùng lại — xem §9.

- AC-7.17: WHILE thiết bị hiển thị được hình 3D THE SYSTEM SHALL hiển thị trên mỗi thẻ của các dòng thứ 4 – 10 (AC-7.1), ở bên phải ngay cạnh Điểm xếp hạng và nằm gọn trong thẻ, đúng một nhân vật nhỏ của HV của thẻ đó, vẽ theo nhân vật HV đó đã lưu ở S10 (module 011 REQ-16, REQ-17) hoặc theo nhân vật mặc định của module 011 khi HV chưa lưu nhân vật nào.
- AC-7.18: WHILE thiết bị hiển thị được hình 3D THE SYSTEM SHALL hiển thị trên dòng "Vị trí của tôi", ở bên phải ngay cạnh Điểm xếp hạng (hoặc thông báo của AC-7.3), đúng một nhân vật nhỏ của chính HV đang xem theo cùng quy tắc của AC-7.17, kể cả khi HV thuộc 10 dòng đầu hoặc chưa có hạng.
- AC-7.19: WHILE hoạt ảnh của S09 đang phát THE SYSTEM SHALL cho mỗi nhân vật nhỏ lặp lại liên tục, tại chỗ và không ra khỏi thẻ, động tác HV của nhân vật đó đã chọn ở nhóm "Động tác" của S10 (module 011 §7), hoặc động tác mặc định "Nhảy" khi HV chưa lưu nhân vật nào hay nhân vật đã lưu chưa có động tác.
- AC-7.20: WHILE thiết bị yêu cầu giảm chuyển động mà HV chưa chọn "Phát hoạt ảnh", hoặc HV đã chọn "Dừng hoạt ảnh", THE SYSTEM SHALL hiển thị mọi nhân vật trên sân khấu và mọi nhân vật nhỏ ở hình tĩnh, không có chuyển động tự chạy.
- AC-7.21: WHEN HV chạm vào một nhân vật nhỏ trên thẻ hoặc trên dòng "Vị trí của tôi" THE SYSTEM SHALL không mở màn hình nào và không thay đổi gì trên S09.

### REQ-8: Chọn lớp và trạng thái lớp trên S09 và S21

<!-- Story: US-2, US-12 · Priority: P1 (AC-8.7: P2, V26-20) -->

- AC-8.1: WHILE HV là thành viên của từ 2 Lớp trở lên THE SYSTEM SHALL hiển thị bộ chọn lớp trên S09 và trên S21 gồm các Lớp HV thấy trong S01, theo thứ tự Đang học (ngày bắt đầu mới nhất trước), Sắp bắt đầu, Đã kết thúc.
- AC-8.2: WHEN HV mở S09 từ mục "Xếp hạng" hoặc mở S21 từ mục "Điểm của tôi" của thanh tab THE SYSTEM SHALL chọn sẵn Lớp HV đã xem gần nhất trên S09 hoặc S21 (một Lớp ghi nhớ chung cho hai màn hình) nếu HV vẫn là thành viên, nếu không thì Lớp đầu tiên trong bộ chọn.
- AC-8.3: WHEN HV mở S09 từ Trang lớp (S02) của một Lớp THE SYSTEM SHALL chọn sẵn Lớp đó.
- AC-8.4: IF HV không thuộc Lớp nào THEN THE SYSTEM SHALL hiển thị trên S09 và trên S21 "Bạn chưa thuộc lớp nào. Khi giáo viên thêm bạn vào lớp, bảng xếp hạng sẽ hiển thị tại đây."
- AC-8.5: WHILE Lớp được chọn ở trạng thái Sắp bắt đầu THE SYSTEM SHALL hiển thị "Lớp bắt đầu ngày {dd/mm/yyyy}. Bảng xếp hạng sẽ có khi lớp bắt đầu." thay cho sân khấu, 10 dòng đầu và "Vị trí của tôi" trên S09, và thay cho phần tóm tắt cùng hai nhóm "Bài tập", "Bài thi" trên S21.
- AC-8.6: WHILE Lớp được chọn ở trạng thái Đã kết thúc THE SYSTEM SHALL hiển thị trên S09 nhãn "Lớp đã kết thúc · Xếp hạng cuối cùng" cùng với 10 dòng đầu.
- AC-8.7: WHEN HV quay lại S21 từ S06 hoặc S08 đã mở từ S21 THE SYSTEM SHALL chọn sẵn trên S21 Lớp đang được chọn lúc HV rời S21.

### REQ-9: Quyền riêng tư và phân quyền

<!-- Story: US-5 · Priority: P1 -->

- AC-9.1: THE SYSTEM SHALL chỉ cho HV thấy trên S09 về bạn cùng lớp ảnh đại diện, họ tên đầy đủ như GV đã nhập (001, giống S10 và S12 của 011), hạng và Điểm xếp hạng của những người thuộc 10 dòng đầu (hạng và Điểm xếp hạng của mọi bạn có lớp học chung, kể cả ngoài 10 dòng đầu, chỉ xem được trên S12 theo AC-9.6), cùng nhân vật và động tác (module 011) của chính những người đó theo AC-7.8 – AC-7.10, AC-7.17 và AC-7.19 (không hiển thị nhân vật của bạn nào ngoài 10 dòng đầu), không hiển thị email, TB bài tập, TB bài thi, chi tiết điểm, điểm từng bài hay trạng thái tài khoản của họ, và không hiển thị trên S21 dữ liệu nào của HV khác ngoài số N của "Hạng r/N".
- AC-9.2: IF HV mở Bảng xếp hạng (S09) hoặc "Điểm của tôi" (S21) của một Lớp mà HV không phải thành viên THEN THE SYSTEM SHALL từ chối, hiển thị "Không tìm thấy lớp." và không tiết lộ Lớp đó có tồn tại hay không.
- AC-9.3: IF HV yêu cầu xem chi tiết điểm của một HV khác THEN THE SYSTEM SHALL từ chối và không cung cấp bất kỳ dữ liệu nào của HV đó.
- AC-9.4: IF GV mở xếp hạng của một Lớp không thuộc workspace của mình THEN THE SYSTEM SHALL từ chối và hiển thị "Không tìm thấy lớp."
- AC-9.5: IF người chưa đăng nhập mở S09, S21 hoặc tab Xếp hạng của T04 THEN THE SYSTEM SHALL chuyển đến A01 và sau khi đăng nhập đúng vai trò thì đưa người dùng trở lại màn hình đã yêu cầu.
- AC-9.6: THE SYSTEM SHALL bảo đảm hạng ("Hạng r/N" hoặc "Chưa có hạng") và Điểm xếp hạng của một HV trong một Lớp hiển thị trên S10 và S12 (module 011) trùng với giá trị 008 tính theo REQ-1 và REQ-6 và với tab Xếp hạng của T04, kể cả khi HV nằm ngoài 10 dòng đầu, trong khi chi tiết điểm của HV đó vẫn không được cung cấp cho HV khác (AC-9.3).

### REQ-10: Xếp hạng lớp cho giáo viên (T04 tab Xếp hạng)

<!-- Story: US-3 · Priority: P1 -->

- AC-10.1: WHEN GV mở tab Xếp hạng của T04 THE SYSTEM SHALL liệt kê mọi HV đã được kích hoạt hiện có trong Lớp (kể cả tài khoản bị khóa, không gồm HV "Chưa kích hoạt" hoặc "Gửi email thất bại" theo module 001) theo thứ tự REQ-6, mỗi dòng gồm Hạng, ảnh đại diện (hoặc ảnh đại diện mặc định theo module 011), Họ tên (kèm nhãn "Đã khóa" khi tài khoản bị khóa), Email, TB bài tập, TB bài thi, Điểm xếp hạng và Cập nhật lần cuối (thời điểm đạt Điểm xếp hạng hiện tại).
- AC-10.2: WHEN GV mở rộng dòng của một HV THE SYSTEM SHALL hiển thị chi tiết điểm của HV đó gồm nhóm "Bài tập" chia theo mọi Bài theo thứ tự Bài trong Giáo trình (tiêu đề là tên Bài, ví dụ "Bài 1 – 你好"; không có ô chọn "Bài"), mỗi bộ bài tập có các thông tin như AC-11.1, và nhóm "Bài thi" như AC-11.8, kể cả các bộ bài tập thuộc section Bài tập đang bị ẩn trong Lớp với nhãn "Đã ẩn trong lớp", các bộ bài tập đã lưu trữ với nhãn "Đã lưu trữ" và các bài thi đã gỡ khỏi Lớp hoặc đã lưu trữ với nhãn "Đã gỡ khỏi lớp", ghi "Không tính" cạnh mọi mục không được tính, kèm liên kết "Xem hồ sơ học tập" đến T15.
- AC-10.3: WHEN GV nhập từ khóa (tối đa 100 ký tự, bỏ khoảng trắng đầu cuối) vào ô tìm kiếm THE SYSTEM SHALL chỉ hiển thị các HV có họ tên hoặc email chứa từ khóa, không phân biệt hoa thường và dấu tiếng Việt, giữ nguyên số hạng gốc của từng HV; từ khóa rỗng hiển thị toàn bộ danh sách.
- AC-10.4: IF không HV nào khớp từ khóa tìm kiếm THEN THE SYSTEM SHALL hiển thị "Không có học viên nào khớp với “{từ khóa}”."
- AC-10.5: IF Lớp chưa có HV nào THEN THE SYSTEM SHALL hiển thị "Lớp chưa có học viên. Thêm học viên ở tab Học viên."

### REQ-11: Điểm của tôi (S21)

<!-- Story: US-1, US-4, US-6, US-9, US-10, US-12 · Priority: P1 (AC-11.19, AC-11.20: P2, V26-20) -->

- AC-11.1: WHEN HV mở S21 "Điểm của tôi" cho một Lớp THE SYSTEM SHALL liệt kê trong nhóm "Bài tập" các bộ bài tập của Bài đang chọn ở ô chọn "Bài" (AC-11.13, AC-11.14) mà đang hiển thị với HV trong Lớp và có Hạn nộp trong Lớp hoặc HV đã nộp, theo thứ tự bộ bài tập trong section Bài tập của Bài đó, mỗi bộ bài tập gồm tên, trạng thái (Chưa làm kèm Hạn nộp, Đã có điểm kèm nhãn "Nộp muộn" khi nộp sau Hạn nộp, hoặc Quá hạn), điểm của Bài nộp (ví dụ "18/20 · 90%") và điểm bộ bài tập trên thang 100 (ví dụ "90/100", hoặc "0/100" khi Quá hạn).
- AC-11.2: THE SYSTEM SHALL hiển thị phần tóm tắt "Điểm của tôi" gồm Điểm xếp hạng, hạng ("Hạng r/N" hoặc "Chưa có hạng"), TB bài tập kèm số bộ bài tập được tính, TB bài thi kèm số bài thi được tính, và "Bộ bài tập đã nộp x/y", trong đó y là số bộ bài tập đang hiển thị với HV có Hạn nộp trong Lớp và x là số bộ trong đó HV đã nộp.
- AC-11.3: WHILE HV có ít nhất một bộ bài tập được tính thuộc section Bài tập đang bị ẩn trong Lớp hoặc đã lưu trữ THE SYSTEM SHALL hiển thị ở cuối nhóm "Bài tập", dưới danh sách của Bài đang chọn, đúng một dòng "Nội dung đã ẩn: k bộ bài tập · S điểm" (k là số bộ đó trong cả Lớp, S là tổng điểm của chúng — cùng giá trị với mọi Bài được chọn ở ô chọn "Bài"), không kèm tên Bài, tên bộ bài tập, trạng thái hay điểm từng bộ, và dòng này không mở được màn hình nào.
- AC-11.4: WHEN HV chọn một bộ bài tập ở trạng thái Đã có điểm trong "Điểm của tôi" THE SYSTEM SHALL mở S06 "Xem lại bài làm" (005) của Bài nộp duy nhất của HV cho bộ bài tập đó trong Lớp.
- AC-11.5: THE SYSTEM SHALL hiển thị đúng chữ Hán giản thể, pinyin có dấu thanh và tiếng Việt có dấu trong tên Bài, tên bộ bài tập, tên bài thi và họ tên HV trên S09, S21 và tab Xếp hạng.
- AC-11.6: IF Lớp chưa có bộ bài tập nào đang hiển thị với HV mà có Hạn nộp trong Lớp hoặc HV đã nộp THEN THE SYSTEM SHALL hiển thị "Lớp chưa có bài tập nào để tính điểm." thay cho ô chọn "Bài" và danh sách của nhóm "Bài tập".
- AC-11.7: THE SYSTEM SHALL không hiển thị trong "Điểm của tôi" bất kỳ nút, liên kết hay gợi ý làm lại hoặc cải thiện điểm nào (ví dụ "Làm lại", "Cải thiện điểm"), kể cả với bộ bài tập hoặc bài thi có điểm dưới 100.
- AC-11.8: WHEN HV mở S21 "Điểm của tôi" cho một Lớp THE SYSTEM SHALL liệt kê trong nhóm "Bài thi" mọi bài thi được giao cho Lớp đang hiển thị với HV theo 006, trừ bài thi đã qua giờ đóng mà không được tính cho HV theo AC-1.9 (ví dụ giờ đóng qua trước khi HV vào Lớp và HV không có bài nộp), theo thứ tự giờ mở (sớm trước), mỗi bài thi gồm tên, giờ đóng, trạng thái (Chưa thi, Đã có điểm hoặc Không làm bài), điểm của bài nộp (ví dụ "42/50 · 84%") và điểm bài thi trên thang 100 (ví dụ "84/100", hoặc "0/100" khi Không làm bài).
- AC-11.9: IF nhóm "Bài thi" không có bài thi nào để liệt kê theo AC-11.8 THEN THE SYSTEM SHALL hiển thị "Lớp chưa có bài thi nào." thay cho danh sách của nhóm "Bài thi".
- AC-11.10: WHILE HV có ít nhất một bài thi được tính đã bị gỡ khỏi Lớp hoặc đã lưu trữ THE SYSTEM SHALL hiển thị ở cuối nhóm "Bài thi" đúng một dòng "Bài thi đã gỡ: k bài thi · S điểm" (k là số bài thi đó, S là tổng điểm của chúng), không kèm tên hay điểm từng bài thi, và dòng này không mở được màn hình nào.
- AC-11.11: WHEN HV chọn một bài thi ở trạng thái Đã có điểm trong "Điểm của tôi" THE SYSTEM SHALL mở kết quả bài nộp của HV cho bài thi đó trên S08 (006).
- AC-11.12: THE SYSTEM SHALL hiển thị các dòng bài thi ở trạng thái Chưa thi hoặc Không làm bài trong "Điểm của tôi" ở dạng không chọn được và không mở màn hình nào từ các dòng đó.
- AC-11.13: WHILE Lớp có ít nhất một bộ bài tập đang hiển thị với HV mà có Hạn nộp trong Lớp hoặc HV đã nộp THE SYSTEM SHALL hiển thị ở đầu nhóm "Bài tập" một ô chọn có nhãn "Bài" liệt kê, theo thứ tự Bài trong Giáo trình của Lớp, đúng các Bài có ít nhất một bộ bài tập như vậy, mỗi lựa chọn là tên Bài (ví dụ "Bài 1 – 你好").
- AC-11.14: WHEN HV mở S21 hoặc đổi Lớp trên S21 THE SYSTEM SHALL chọn sẵn trong ô chọn "Bài" Bài đầu tiên của ô chọn có ít nhất một bộ bài tập ở trạng thái Chưa làm, hoặc Bài cuối cùng của ô chọn khi không Bài nào có bộ bài tập Chưa làm.
- AC-11.15: WHEN HV chọn một Bài khác trong ô chọn "Bài" THE SYSTEM SHALL thay danh sách của nhóm "Bài tập" bằng các bộ bài tập của Bài vừa chọn theo AC-11.1 mà không tải lại trang, và giữ nguyên phần tóm tắt "Điểm của tôi" cùng nhóm "Bài thi".
- AC-11.16: WHEN HV bấm "Làm mới" trên S21 THE SYSTEM SHALL giữ Bài HV đã chọn trong ô chọn "Bài" nếu Bài đó vẫn có trong ô chọn, và nếu không thì chọn Bài theo quy tắc của AC-11.14.
- AC-11.17: WHILE màn hình rộng từ 1024 px THE SYSTEM SHALL hiển thị dưới phần tóm tắt "Điểm của tôi" hai cột cạnh nhau: nhóm "Bài tập" ở cột trái và nhóm "Bài thi" ở cột phải.
- AC-11.18: WHILE màn hình hẹp hơn 1024 px THE SYSTEM SHALL hiển thị dưới phần tóm tắt "Điểm của tôi" nhóm "Bài tập" rồi đến nhóm "Bài thi", xếp chồng theo chiều dọc.
- AC-11.19: THE SYSTEM SHALL hiển thị trên thanh tab của HV mục "Điểm của tôi" ngay sau mục "Xếp hạng", theo thứ tự "Lớp của tôi", "Bài thi", "Tự học", "Xếp hạng", "Điểm của tôi", "Tài khoản".
- AC-11.20: WHEN HV chạm mục "Điểm của tôi" trên thanh tab THE SYSTEM SHALL mở S21 "Điểm của tôi" với Lớp được chọn sẵn theo AC-8.2.

> REQ-12 "Lịch sử điểm của tôi" (AC-12.1 … AC-12.6) bị bỏ ở v11 (2026-10-22) cùng phân đoạn "Lịch sử điểm" của S09; số REQ-12 không được dùng lại.

### REQ-13: Minh bạch cách tính, độ mới dữ liệu và lỗi tải

<!-- Story: US-1, US-2, US-3 · Priority: P1 -->

- AC-13.1: THE SYSTEM SHALL cung cấp mục "Cách tính điểm" trên S09, S21 và tab Xếp hạng, nêu công thức Điểm xếp hạng = 30% × TB bài tập + 70% × TB bài thi, thang 0–100 của mỗi bộ bài tập và bài thi, quy tắc mục được tính (chỉ bộ bài tập có Hạn nộp; mục đã nộp, hoặc đã qua Hạn nộp hay giờ đóng mà chưa nộp thì tính 0; TB bằng 0 khi chưa có mục nào được tính), quy tắc làm tròn, quy tắc điều chỉnh điểm khi chấm lại, quy tắc nội dung đã ẩn hoặc đã gỡ, quy tắc đồng hạng và một ví dụ tính.
- AC-13.2: THE SYSTEM SHALL hiển thị trên S09, S21 và tab Xếp hạng thời điểm dữ liệu được tải dạng "Cập nhật lúc HH:mm · dd/mm/yyyy" theo giờ Việt Nam cùng nút "Làm mới".
- AC-13.3: WHEN người dùng bấm "Làm mới", đổi Lớp, hoặc mở lại S09, S21 hay tab Xếp hạng THE SYSTEM SHALL tải dữ liệu xếp hạng mới nhất của Lớp.
- AC-13.4: IF không tải được dữ liệu xếp hạng trên S09, S21 hoặc tab Xếp hạng THEN THE SYSTEM SHALL hiển thị "Không tải được bảng xếp hạng. Vui lòng thử lại." kèm nút "Thử lại" và không hiển thị danh sách cũ hoặc thiếu như thể là dữ liệu hiện tại.
- AC-13.5: THE SYSTEM SHALL không hiển thị trong phần tóm tắt "Điểm của tôi" bất kỳ phép tính hay công thức nào — không có phép tính Điểm xếp hạng bằng số liệu của HV (ví dụ "30% × 71,1 + 70% × 78,0 = 75,9"), không có công thức "30% × TB bài tập + 70% × TB bài thi" và không có trọng số "30%" / "70%" — mà chỉ hiển thị các giá trị của AC-11.2; công thức Điểm xếp hạng chỉ có trong mục "Cách tính điểm" (AC-13.1).

## 6. Non-Functional Requirements

- NFR-1: Freshness: điểm của một bài nộp bộ bài tập hoặc bài thi được phản ánh vào TB bài tập, TB bài thi, Điểm xếp hạng và hạng hiển thị khi tải lại S09, S21 hoặc tab Xếp hạng trong ≤ 10 giây ở p95 và ≤ 60 giây trong 100% trường hợp; 0 điểm do Hạn nộp hoặc giờ đóng qua được phản ánh trong ≤ 60 giây sau thời điểm đó ở p95 và ≤ 5 phút trong 100% trường hợp; một lần chấm lại làm thay đổi điểm của tới 2.000 bài nộp, hoặc một thao tác của GV theo REQ-4, được phản ánh vào mọi Lớp liên quan trong ≤ 60 giây ở p95 kể từ khi thay đổi hoàn tất.
- NFR-2: Performance: S09 (10 dòng đầu + "Vị trí của tôi", không chờ sân khấu 3D hay nhân vật nhỏ nào) và S21 (tóm tắt + nhóm "Bài tập" của Bài chọn sẵn + nhóm "Bài thi") mỗi màn hình hiển thị đầy đủ p95 ≤ 2 giây trên mạng di động 4G (≥ 10 Mbps) ở màn hình 360 px; tab Xếp hạng hiển thị đầy đủ p95 ≤ 2 giây với Lớp 100 HV, 300 bộ bài tập có Hạn nộp và 50 bài thi; trên S21, đổi Bài ở ô chọn "Bài" hiển thị đủ danh sách của Bài mới p95 ≤ 300 ms ở màn hình 360 px, không tải lại trang.
- NFR-3: Accuracy: tính lại toàn bộ TB bài tập, TB bài thi và Điểm xếp hạng từ điểm hiện hành của các bài nộp, các Hạn nộp và giờ đóng cho kết quả trùng 100% với giá trị và hạng đang hiển thị (0 sai lệch) trong kiểm thử đối soát với ≥ 1.000 bài nộp ngẫu nhiên, bao gồm các thay đổi ghi nhận đồng thời, chấm lại, Hạn nộp và giờ đóng qua, nộp muộn, ẩn/hiện section, lưu trữ/khôi phục bộ bài tập, đặt/đổi/gỡ Hạn nộp, gỡ bài thi và HV vào lớp muộn.
- NFR-4: Capacity: hỗ trợ ≥ 100 HV mỗi Lớp, ≥ 300 bộ bài tập có Hạn nộp và ≥ 50 bài thi tính điểm mỗi Lớp mà vẫn đạt NFR-1 và NFR-2.
- NFR-5: Usability: S09 và S21 dùng được ở chiều rộng 360–430 px, không có cuộn ngang ở mọi chiều rộng 360–1920 px và có vùng chạm ≥ 44×44 px (kể cả ô chọn "Bài" của S21); từ 1024 px S09 và S21 dùng 100% chiều rộng vùng nội dung cạnh thanh bên của HV, không có giới hạn chiều rộng cố định hẹp hơn vùng đó; ở mọi chiều rộng 360–1920 px mỗi nhân vật nhỏ nằm trọn trong thẻ của nó (kể cả khi đang làm động tác) và chồng lên 0 px chữ của hạng, tên hay Điểm xếp hạng, họ tên dài được rút gọn bằng "…" để giữ chỗ cho điểm và nhân vật nhỏ; tab Xếp hạng dùng được ở chiều rộng ≥ 1024 px và tối ưu ở ≥ 1280 px.
- NFR-6: Accessibility: S09, S21 và tab Xếp hạng đạt WCAG 2.1 AA về tương phản (≥ 4,5:1 cho chữ thường, kể cả nhãn của 3 dòng đầu trên sân khấu so với nền ngay phía sau); huy hiệu hạng 1–3 và nhãn trạng thái luôn có chữ đi kèm, không chỉ dựa vào màu; sân khấu 3D và 100% nhân vật nhỏ là trang trí — trình đọc màn hình đọc 0 nhân vật và đọc đủ hạng, tên, Điểm xếp hạng của mọi dòng từ chữ của nhãn và thẻ.
- NFR-7: Privacy: 0 trường dữ liệu của HV khác ngoài ảnh đại diện, họ tên, hạng và Điểm xếp hạng của 10 dòng đầu (không có TB bài tập, TB bài thi hay điểm từng mục), cùng nhân vật (module 011: nhân vật gốc và lựa chọn, màu của từng nhóm, động tác, hoặc dấu hiệu dùng nhân vật mặc định) của đúng những HV thuộc 10 dòng đầu, được gửi đến thiết bị của HV khi mở S09 — 0 nhân vật của HV nào ngoài 10 dòng đầu ngoài nhân vật của chính HV đang xem; 0 trường dữ liệu của HV khác ngoài số N của "Hạng r/N" được gửi khi mở S21; 0 dữ liệu điểm của HV khác ngoài hạng và Điểm xếp hạng ở các lớp học chung được gửi khi mở S12 (011); và 0 tên, trạng thái hay điểm từng mục của bộ bài tập thuộc section đang bị ẩn trong Lớp hoặc đã lưu trữ, hay của bài thi đã gỡ khỏi Lớp, được gửi đến thiết bị của HV — kiểm chứng bằng kiểm thử tự động bao phủ 100% các phần của S09, S21 và phần hạng, điểm của S12.
- NFR-8: Observability: 100% thay đổi Điểm xếp hạng được ghi nhật ký có cấu trúc (mã lớp, mã HV, mã bộ bài tập hoặc bài thi, TB bài tập, TB bài thi và Điểm xếp hạng trước/sau, lý do "Điểm mới", "Quá hạn", "Điều chỉnh điểm" hoặc "Thay đổi nội dung", thời điểm) không chứa họ tên hay email, và truy vết được trong ≥ 90 ngày.
- NFR-9: Performance: với Lớp 100 HV, trên thiết bị tham chiếu (điện thoại Android tầm trung có 4 GB RAM, Chrome bản hiện hành, mạng 4G ≥ 10 Mbps), 10 dòng đầu và "Vị trí của tôi" của S09 vẫn đạt NFR-2 mà không chờ sân khấu 3D hay nhân vật nhỏ nào; sân khấu hiển thị đủ nhân vật của 3 dòng đầu và mọi thẻ hiển thị đủ nhân vật nhỏ (tối đa 8: 7 thẻ của các dòng thứ 4 – 10 và "Vị trí của tôi") p95 ≤ 3 giây sau khi 10 dòng đầu hiển thị; khi sân khấu và mọi nhân vật nhỏ cùng chuyển động, hoạt ảnh và việc cuộn S09 đạt trung vị ≥ 30 khung hình/giây; và dữ liệu nhân vật làm phản hồi xếp hạng tăng thêm ≤ 3 KB.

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
  theo REQ-6. Hai cách nhìn: HV (S09: 10 dòng đầu + vị trí của mình; N không tính HV "Chưa kích hoạt"; chi tiết
  điểm của chính mình trên S21) và GV (toàn bộ, kèm TB và chi tiết). **10 dòng đầu** = tối đa 10 HV có hạng đứng đầu
  theo thứ tự hiển thị của REQ-6 (AC-6.1, AC-6.2); **3 dòng đầu** (V26-20) = 3 HV đầu tiên trong đó, không phải mọi HV
  có hạng ≤ 3 (AC-7.1). Hạng và Điểm xếp hạng của từng HV còn được 011 hiển thị trên S10, S12 (AC-9.6).
- **Nhân vật trên S09** (V26-19, thu gọn ở V26-21) — cách nhìn suy ra (không lưu riêng) của Bảng xếp hạng lớp: nhân
  vật của HV theo 011 (đã lưu hoặc mặc định, gồm động tác) và chỗ hiển thị — cột 1 / 2 / 3 của bục cho 3 dòng đầu (tư
  thế theo hạng, không dùng động tác), nhân vật nhỏ trên thẻ cho các dòng thứ 4 – 10, nhân vật nhỏ trên "Vị trí của
  tôi" cho chính HV đang xem (AC-7.8 – AC-7.10, AC-7.17 – AC-7.19). Không có nhân vật cho HV nào khác. Nhân vật, danh
  mục và động tác do 011 sở hữu.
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
- HV mở S06 hoặc S08 từ "Điểm của tôi" rồi quay lại S21, hoặc đổi Lớp ở bộ chọn lớp: S21 được mở lại với cùng Lớp
  (AC-8.7) / Lớp mới được tải (AC-13.3) và Bài được chọn sẵn lại theo AC-11.14; Bài đã chọn trước đó không được ghi
  nhớ (§12, V26-8, V26-20).
- (V26-20) HV chuyển giữa "Xếp hạng" và "Điểm của tôi" trên thanh tab: Lớp được giữ (một Lớp ghi nhớ chung, AC-8.2);
  mỗi lần mở S21 là một lần xem mới nên Bài được chọn sẵn lại theo AC-11.14, chỉ "Làm mới" giữ Bài đã chọn (AC-11.16).
  Lối vào S09 từ S02 (003) và từ "Xem xếp hạng" của S10 (011) không đổi và ghi nhận Lớp đó là Lớp đã xem gần nhất;
  không có liên kết riêng giữa S09 và S21 ngoài thanh tab.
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
- HV giảm điểm vì Hạn nộp qua mà không thấy lịch sử trên S09: lý do hiện ngay trên S21 "Điểm của tôi" (mục "Quá
  hạn · 0/100", số mục được tính tăng) (AC-11.1, AC-11.2, AC-7.7).
- (V26-21) Đồng hạng ở vị trí thứ 3 (ví dụ 2 HV cùng hạng 3): chỉ HV đứng trước theo AC-6.2 thuộc 3 dòng đầu và đứng
  trên bục; HV kia là thẻ đầu tiên của danh sách (dòng thứ 4) với huy hiệu Đồng "3" và nhân vật nhỏ làm động tác của
  mình (AC-7.1, AC-7.4, AC-7.17). Đồng hạng ở dòng thứ 10 (ví dụ 3 HV cùng hạng 9): chỉ 10 dòng đầu theo AC-6.2 được
  hiển thị; HV còn lại thấy hạng của mình ở "Vị trí của tôi" và bạn cùng lớp thấy hạng đó trên S12 (AC-7.2, AC-9.6).
- Lớp có 1 hoặc 2 HV có hạng: 3 dòng đầu chỉ có 1 hoặc 2 HV, cột còn lại của bục trống, không có thẻ nào bên dưới
  (AC-7.1, AC-7.10). Lớp có 4 – 9 HV có hạng: chỉ có 1 – 6 thẻ; HV chưa có hạng không có thẻ (AC-6.3, AC-7.1).
- Chưa HV nào có điểm: "Chưa có học viên nào có điểm…" thay cho 10 dòng đầu; sân khấu (nếu hiển thị) là bục trống,
  không nhân vật nào; "Vị trí của tôi" ghi "Bạn chưa có hạng…" kèm nhân vật nhỏ của chính HV (AC-7.5, AC-7.9, AC-7.3,
  AC-7.18).
- (V26-21) Sân khấu không còn phủ toàn vùng nội dung (cam kết "toàn trang" của V26-20 bị bỏ): S09 cuộn dọc bình
  thường — sân khấu, danh sách thẻ, "Vị trí của tôi" ghim; vẫn không cuộn ngang (NFR-5). Không có sân khấu (AC-7.13):
  cả 10 dòng đầu dạng thẻ, không nhân vật nhỏ.
- Mọi HV bằng điểm (> 0): tất cả cùng hạng 1, cùng huy hiệu Vàng (AC-6.1, AC-7.4).
- Lớp chỉ có 1 HV: "Hạng 1/1" khi có điểm, "Chưa có hạng" khi 0,0 (AC-7.2, AC-7.3).
- HV đang mở S09 thì bị gỡ khỏi lớp: lần tải tiếp theo hiển thị "Không tìm thấy lớp." (AC-9.2, AC-13.3).
- Họ tên trùng nhau trong lớp: HV phân biệt bằng ảnh đại diện hoặc mở S12; GV phân biệt bằng email (AC-7.1,
  AC-7.6, AC-10.1).
- HV chưa có ảnh đại diện hoặc ảnh đã bị GV gỡ (011): S09 hiển thị ảnh đại diện mặc định của 011 (AC-7.1).
- [Thay thế bởi V26-19] Hình nhân vật trên bục theo Giới tính (V26-13): không còn — xem mục kế tiếp.
- Nhân vật trên S09 (V26-19, V26-21): HV chưa lưu nhân vật (gồm mọi HV có trước V26-19) → nhân vật mặc định của 011,
  động tác "Nhảy" (AC-7.8, AC-7.17, AC-7.19). Nhân vật đã lưu trước V26-21 (chưa có động tác) → động tác mặc định
  "Nhảy" (AC-7.19; 011 §7). HV lưu / đặt lại nhân vật hay đổi động tác khi bạn cùng lớp đang mở S09 → bạn thấy thay đổi
  ở lần mở, đổi Lớp hoặc "Làm mới" kế tiếp (AC-7.15, AC-13.3). Thứ hạng đổi đưa HV vào / ra 3 dòng đầu → nhân vật lên
  bục / xuống thẻ ở lần tải kế tiếp; ra khỏi 10 dòng đầu → không còn nhân vật trên S09 của bạn cùng lớp (AC-7.9,
  AC-7.17). HV thuộc 3 dòng đầu chọn động tác "Nằm": trên bục vẫn theo tư thế của hạng (cầm cúp và nhảy / đeo huy
  chương và vỗ tay), nhân vật nhỏ của HV trên "Vị trí của tôi" (chỉ HV đó thấy) nằm (AC-7.10, AC-7.18, AC-7.19). HV
  đang xem thuộc các dòng thứ 4 – 10: hai nhân vật nhỏ giống nhau (trên thẻ của mình và trên "Vị trí của tôi"), cùng
  động tác (AC-7.17, AC-7.18). HV đang xem ngoài 10 dòng đầu hoặc chưa có hạng: nhân vật của HV chỉ có trên "Vị trí của
  tôi", không có trên sân khấu (AC-7.9, AC-7.18). HV bị khóa thuộc 10 dòng đầu: vẫn có nhân vật (AC-5.4). HV bị gỡ khỏi
  lớp hoặc bị xóa: không còn nhân vật ở lần tải kế tiếp (AC-5.1, AC-5.3). Hai bạn có nhân vật và động tác giống hệt
  nhau: được phép; HV phân biệt bạn bè bằng nhãn và thẻ (tên, ảnh), không bằng nhân vật. Lớp Sắp bắt đầu: không có sân
  khấu, thẻ hay "Vị trí của tôi" (AC-8.5); lớp Đã kết thúc: như thường.
- Nhân vật nhỏ và động tác (V26-21): mọi động tác lặp lại tại chỗ, nằm trọn trong thẻ — kể cả "Nằm" (nằm ngang trong
  thẻ) và "Xoay vòng" (xoay quanh trục đứng tại chỗ); không động tác nào đẩy hay che chữ của thẻ (AC-7.19, NFR-5). Chạm
  vào nhân vật nhỏ không mở gì; chạm ảnh hoặc tên trên cùng thẻ vẫn mở S12 / S10 (AC-7.21, AC-7.6). Họ tên dài: rút
  gọn bằng "…", điểm và nhân vật nhỏ giữ chỗ bên phải (NFR-5).
- Phụ kiện, tư thế và động tác (V26-19, V26-21): khi tư thế hay động tác cần cả hai tay (hạng 1 giơ cúp, hạng 2 – 3
  vỗ tay trên bục; động tác "Vỗ tay" của nhân vật nhỏ) phụ kiện cầm tay "Gậy phép thuật" không được vẽ trong tư thế /
  động tác đó; mọi lựa chọn khác (đôi cánh, áo choàng, ba lô, kính, nón…) luôn được vẽ, huy chương đeo phía trước áo và
  áo choàng (AC-7.8, AC-7.10, AC-7.17; 011 §8).
- Thiết bị yếu hoặc không có 3D (V26-19, V26-21): không hiển thị được hình 3D (không có WebGL) → không có sân khấu và
  không có nhân vật nào, kể cả nhân vật nhỏ; cả 10 dòng đầu dạng thẻ và "Vị trí của tôi" đủ thông tin (AC-7.13); sân
  khấu hoặc nhân vật nhỏ dưới 20 khung hình/giây trong 3 giây → mọi nhân vật đứng tĩnh + "Phát hoạt ảnh" (AC-7.14);
  thiết bị yêu cầu giảm chuyển động → mọi nhân vật đứng tĩnh từ đầu, "Phát hoạt ảnh" cho chúng chuyển động (AC-7.20).
  S09 vẽ tối đa 3 nhân vật trên bục và 8 nhân vật nhỏ, bất kể Lớp đông bao nhiêu (NFR-9).
- Bạn cùng lớp bị gỡ khỏi lớp sau khi S09 được tải rồi HV chạm tên của bạn đó trong 10 dòng đầu: S12 áp dụng quy tắc
  truy cập của 011 (chỉ mở khi hai HV còn ít nhất một lớp chung); lần tải S09 kế tiếp không còn bạn đó (AC-7.6, AC-5.1).
- HV chưa được kích hoạt trong lớp ("Chưa kích hoạt" hoặc "Gửi email thất bại", V4-6): không làm được bài và
  không bị tính 0 cho Hạn nộp hay giờ đóng qua trong thời gian đó, nên có 0,0 điểm, chưa có hạng, không xuất hiện
  với HV khác; không tính vào N của "Hạng r/N"; không có trong tab Xếp hạng của GV (GV xem họ ở tab Học viên, 003).
  Sau khi kích hoạt thì được tính vào N và xuất hiện ở tab Xếp hạng; các mục đã qua Hạn nộp / giờ đóng trước khi
  kích hoạt được xử lý như HV vào lớp muộn: không tính 0, nộp muộn bộ bài tập thì được tính (AC-1.8, AC-1.9, AC-5.7,
  AC-7.2, AC-10.1).
- Hạng của một HV ngoài 10 dòng đầu (V26-21; ở V26-20: ngoài 3 dòng đầu): không hiện trên S09 của bạn cùng lớp nhưng
  hiện trên S12 của HV đó (011) với đúng giá trị như tab Xếp hạng của GV (AC-9.1, AC-9.6).
- Kết quả tạo bằng AI (010) chưa được GV "Duyệt": chưa thuộc Bài nên HV không thấy và không có điểm (AC-1.8).
- Họ tên hoặc tên bài thi rất dài: rút gọn bằng dấu "…" trên màn hình 360 px, không vỡ bố cục (NFR-5).
- Dữ liệu đang hiển thị cũ hơn thực tế (kể cả khi một Hạn nộp vừa qua): luôn có "Cập nhật lúc …" và nút "Làm mới";
  không tự cập nhật trực tiếp khi đang mở (AC-13.2, AC-13.3).
- Mất kết nối khi tải: thông báo lỗi và "Thử lại", không hiển thị danh sách cũ như dữ liệu hiện tại (AC-13.4).
- Tìm kiếm không dấu: "nguyen van an" khớp "Nguyễn Văn An" (AC-10.3).
- Tên Bài có chữ Hán và pinyin (Bài 1 – 你好 Nǐ hǎo): hiển thị đúng trên S21 và T04 (AC-11.5).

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
- **Nhân vật chibi quanh bục (V26-19, 2026-11-01; phần lớn được thay ở V26-21):** tùy chỉnh nhân vật trên S09 (→ 011
  S10); nhân vật trên tab Xếp hạng của GV (T04 không đổi), T01, S02, S12 hay S21; cập nhật nhân vật trực tiếp khi S09
  đang mở. ("Tư thế, động tác hay biểu cảm riêng do HV chọn" không còn ngoài phạm vi: V26-21 thêm động tác cho nhân vật
  nhỏ; biểu cảm vẫn ngoài phạm vi.)
- **Tách "Xếp hạng" / "Điểm của tôi" (V26-20, 2026-11-02):** phân đoạn hay tab con trong S09 hoặc S21; liên kết riêng
  giữa S09 và S21 ngoài thanh tab; lối vào S21 từ S02, S10 hay bất kỳ màn hình nào khác; ghi nhớ Bài đã chọn khi rời
  S21 (kể cả khi chuyển sang "Xếp hạng" rồi quay lại); thay đổi tab Xếp hạng của GV (T04). (Phần "danh sách hạng 4–10
  ngoài phạm vi" và sân khấu "toàn trang" bị V26-21 bỏ.)
- **Top 3 chibi, thẻ có chibi nhỏ (V26-21, 2026-11-02):** nhân vật của HV ngoài 10 dòng đầu trên S09 (trừ nhân vật nhỏ
  của chính HV đang xem trên "Vị trí của tôi"); cộng đồng nhân vật quanh bục và nhãn "Bạn" (AC-7.11, AC-7.12 bị bỏ);
  danh sách hạng ngoài 10 dòng đầu; động tác do HV chọn cho nhân vật trên bục (bục luôn dùng tư thế theo hạng); nhiều
  động tác nối nhau, tốc độ hay biên độ động tác do HV chỉnh, âm thanh; nhân vật nhỏ dạng ảnh 2D thay thế khi thiết bị
  không có 3D; chạm nhân vật nhỏ để mở hồ sơ hay đổi động tác; nhân vật nhỏ trên S21, S12, T04 hay màn hình GV nào.
  Không có pháo hoa, không có băng rôn hay chữ nào trên sân khấu; nền của sân khấu là tông giấy của trang,
  không ảnh nền (V26-22) — trình bày, không có AC.
- **Removed (2026-11-02, V26-21):** mã AC-7.11 (nhân vật quanh bục sắp theo thứ tự được thêm vào Lớp), AC-7.12
  (nhân vật quanh bục không nhãn, không chạm được, trừ nhãn "Bạn") — thêm ở V26-19; AC-7.16 (S09 không có danh sách nào
  ngoài 3 dòng đầu) — thêm ở V26-20. Ba mã này không dùng lại.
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
  §7) mà S09 vẽ (AC-7.8, AC-7.17), và từ 2026-11-02 (V26-21) nhóm "Động tác" cùng động tác mặc định "Nhảy" mà nhân vật
  nhỏ lặp lại (AC-7.19); 011 và 008 phải vẽ cùng một nhân vật và cùng một động tác từ cùng một lựa chọn.
- **010** — không phụ thuộc trực tiếp: kết quả AI chưa duyệt không thuộc Bài nên không tính; sau khi GV duyệt, bộ
  bài tập được tính khi có Hạn nộp như mọi bộ khác.
- **004** — không phụ thuộc: section Bài học không tạo Điểm xếp hạng (AC-1.3).
- **007** — hoãn; 008 không phụ thuộc trong MVP.
- **"Điểm của tôi" hai cột (V26-8, 2026-11-01)** — chỉ ảnh hưởng phân đoạn "Điểm của tôi" của S09 (từ V26-20: màn hình S21); cách tính, xếp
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
- **Nhân vật chibi quanh bục (V26-19, 2026-11-01; phần nhân vật quanh bục bị thay ở V26-21 — xem mục V26-21 bên dưới)** — chỉ ảnh hưởng sân khấu 3D trang trí của S09 (V26-12 … V26-18) và
  dữ liệu gửi đến thiết bị HV khi mở S09 (NFR-7, NFR-9); cách tính, xếp hạng, danh sách 10 hạng đầu (từ V26-20: 3 dòng đầu), "Vị trí của tôi",
  "Điểm của tôi", tab Xếp hạng của GV (T04) và dữ liệu cho 009 không đổi. Phụ thuộc 011 (nhân vật đã lưu, nhân vật mặc
  định, danh mục — 011 REQ-16 – REQ-18): khi 011 chưa được xây dựng, mọi HV dùng nhân vật mặc định và AC-7.8 chỉ kiểm
  chứng được phần nhân vật mặc định. 008 và 011 cùng chờ duyệt lại. Sân khấu không được trình đọc màn hình đọc
  (`aria-hidden`, NFR-6), nên kế hoạch (plan) phải nêu cách QA quan sát được số nhân vật, vị trí (trên bục / quanh bục),
  nhãn "Bạn" và lựa chọn của từng nhân vật để kiểm chứng AC-7.8 – AC-7.12, và cách đo NFR-9. Các mô hình nam / nữ /
  trung tính đã dựng (V26-14) phải được tổng quát hóa theo danh mục của 011. Khi prototype
  `specs/screen-flow-design.html` S09 lệch, spec này là chuẩn.

- **Tách "Xếp hạng" / "Điểm của tôi" (V26-20, 2026-11-02; phần bỏ danh sách hạng 4–10 và sân khấu toàn trang bị thay ở V26-21)** — S21 "Điểm của tôi" là mã màn hình mới, toàn cục (đường
  dẫn `/hv/diem-cua-toi`, khu vực HV); danh sách màn hình của 008 trong `specs/modules.json` có thêm S21. Thanh tab
  của HV có 6 mục (AC-11.19); 001 AC-20.1 ("Tự học" trên thanh tab) vẫn đúng. Lối vào S09 từ S02 (003 AC-13.1) và từ
  "Xem xếp hạng" của S10 (011 AC-3.2) không đổi; 011 AC-9.1, AC-9.3, AC-12.1 vẫn đúng qua 3 dòng đầu và "Vị trí của
  tôi"; 011 AC-2.5 thêm S21 (nơi "Bộ bài tập đã nộp x/y" hiển thị từ V26-20). Cách tính, xếp hạng, tab Xếp hạng của GV
  và dữ liệu cho 009 không đổi; dữ liệu gửi đến thiết bị HV khi mở S09 giảm (3 dòng đầu thay cho 10, NFR-7). Sân khấu
  3D "4 chiều, đa góc" (máy quay quanh bục, cộng đồng nhân vật đứng quanh hướng về bục và chung vui) là trình bày theo
  quyết định V26-20, ràng buộc bởi AC-7.8 – AC-7.14, NFR-5, NFR-6, NFR-9. Prototype `specs/screen-flow-design.html`
  chưa có S21 và S09 còn hai phân đoạn cùng danh sách hạng 4–10; khi lệch, spec này là chuẩn. Kiểm thử: các ca kiểm
  thử và kịch bản đã lưu của 008 mở "Điểm của tôi" như phân đoạn của S09 (ví dụ TC-001, TC-002) cần mở S21 qua mục
  "Điểm của tôi" của thanh tab; các ca đọc dòng hạng 4–10 trên S09 (ví dụ TC-010, TC-034) cần được viết lại theo
  AC-7.1, AC-7.16 — `/module 008` cập nhật `test-cases.md`, QA (`/test-module 008`) cập nhật kịch bản.

- **Top 3 chibi, thẻ có chibi nhỏ, động tác (V26-21, 2026-11-02)** — chỉ ảnh hưởng phần hiển thị của S09 và dữ liệu
  gửi đến thiết bị HV khi mở S09 (NFR-7: nhân vật của 10 dòng đầu và của chính HV, thay cho nhân vật của mọi HV trong N;
  NFR-9: tối đa 3 nhân vật trên bục + 8 nhân vật nhỏ thay cho 100 nhân vật); cách tính, xếp hạng, S21, tab Xếp hạng của
  GV và dữ liệu cho 009 không đổi. Giữ từ V26-20: S21 là mục riêng trên thanh tab (AC-11.19, AC-11.20), S09 không có
  phân đoạn (AC-7.7), một Lớp ghi nhớ chung (AC-8.2). Phụ thuộc 011: nhóm "Động tác" (Nhảy · Vỗ tay · Vẫy tay · Ngồi ·
  Nằm · Xoay vòng · Múa), động tác mặc định "Nhảy" cho nhân vật mặc định, cho hai bộ khởi đầu và cho nhân vật đã lưu
  trước V26-21 (011 §7, REQ-16, REQ-17); khi 011 chưa có nhóm "Động tác", mọi nhân vật nhỏ nhảy và AC-7.19 chỉ kiểm
  chứng được động tác mặc định. Nhân vật là trang trí (NFR-6), nên kế hoạch (plan) phải nêu cách QA quan sát được số nhân
  vật trên sân khấu, nhân vật nhỏ trên từng thẻ và động tác đang chạy hay đứng tĩnh (AC-7.9, AC-7.17 – AC-7.20) và cách
  đo NFR-9. Pháo hoa của V26-12 bị bỏ; băng rôn bốn chữ 祝贺 · 恭喜 · 光荣 · 荣誉 của V26-21 bị bỏ ở V26-22 (2026-11-02):
  không còn băng rôn hay chữ nào, nền của sân khấu là tông giấy của trang (không ảnh nền) — trình bày, không có AC. Kiểm thử: các ca
  kiểm thử và kịch bản đã lưu của 008 về nhân vật quanh bục và nhãn "Bạn" (AC-7.9 – AC-7.12 cũ), về việc không có danh
  sách hạng 4–10 (AC-7.16) hay sân khấu toàn trang (NFR-5 cũ) cần được viết lại theo AC-7.1, AC-7.9, AC-7.10, AC-7.17 –
  AC-7.21 — `/module 008` cập nhật `test-cases.md`, QA (`/test-module 008`) cập nhật kịch bản. Prototype
  `specs/screen-flow-design.html` S09 lệch (không có nhân vật nhỏ trên thẻ); khi lệch, spec này là chuẩn.

## 11. Open Questions

Không còn câu hỏi mở (2026-11-01). Q-1, Q-2 và Q-3 đã đóng — xem §12 (Session 2026-10-22 (điểm 30/70), Session
2026-10-19 và Session 2026-10-29). V26-8 không mở câu hỏi mới; các giả định của phiên đó ghi ở §12 Session
2026-11-01 (V26-8 Điểm của tôi hai cột). V26-10 không mở câu hỏi mới; xem §12 Session 2026-11-01 (V26-10 tóm tắt
không phép tính). V26-13 (hình nhân vật theo Giới tính) đã bị thay bởi V26-19 cùng ngày. V26-19 không mở câu hỏi mới;
các giả định (tập HV có nhân vật, vị trí quanh bục, không nhãn, dữ liệu gửi đi, thiết bị yếu, tab Xếp hạng của GV) ghi
ở §12 Session 2026-11-01 (V26-19 nhân vật chibi tùy chỉnh) để stakeholder sửa khi duyệt. V26-20 (2026-11-02) không mở
câu hỏi mới; các giả định (mã và đường dẫn S21, vị trí mục trên thanh tab, Lớp ghi nhớ chung, các thông báo dùng lại
trên S21, Bài không được giữ khi chuyển tab, định nghĩa 3 dòng đầu, cách đo "toàn trang", 011 AC-2.5) ghi ở §12
Session 2026-11-02 (V26-20 tách Xếp hạng / Điểm của tôi) để stakeholder sửa khi duyệt. V26-21 (2026-11-02) không mở
câu hỏi mới; các giả định (10 dòng đầu trở lại, nhân vật nhỏ trên "Vị trí của tôi", không có 3D, giảm chuyển động, tư
thế trên bục, giữ S21, bỏ "toàn trang", danh sách động tác và động tác mặc định ở 011) ghi ở §12 Session 2026-11-02
(V26-21 top 3 chibi, thẻ có chibi nhỏ, động tác) để stakeholder sửa khi duyệt.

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

- [thay thế 2026-11-02 V26-21 — chỉ 3 dòng đầu trên bục; nhân vật nhỏ trên thẻ 4 – 10 và "Vị trí của tôi"] Q: HV nào có nhân vật trên sân khấu? → A: Đúng mọi HV được đếm vào N của "Hạng r/N" (AC-7.2): HV đã kích hoạt hiện là thành viên của Lớp, gồm HV đang xem, HV chưa có hạng và HV bị khóa; không có HV chưa kích hoạt hay đã bị gỡ (AC-7.9). (source: user canh "show hết tất cả học viên trong lớp"; tập HV = N: assumption — cùng một định nghĩa "HV của lớp" như hạng r/N và tab Xếp hạng (§7), HV chưa kích hoạt chưa từng đăng nhập để có nhân vật)
- Q: Nhân vật vẽ theo gì? → A: Nhân vật HV đã lưu ở S10 (011), hoặc nhân vật mặc định của 011 khi chưa lưu (AC-7.8). (source: user canh "xuất hiện bên trang xếp hạng như những gì họ đã config")
- [thay thế 2026-11-02 V26-21 — không còn ai đứng quanh bục] Q: Ai đứng trên bục, ai đứng quanh bục? → A: 3 dòng đầu danh sách xếp hạng trên các cột hạng với tư thế, cúp, huy chương, nhãn như hiện có (V26-12, V26-14); mọi HV khác đứng quanh và phía sau bục, không cúp, không huy chương; cột không có HV để trống (AC-7.10). (source: user canh "đứng xung quanh bục trao giải"; giữ nguyên phần bục: assumption — V26-12 … V26-18 đã được stakeholder duyệt về hình thức)
- [thay thế 2026-11-02 V26-21 — AC-7.12 bỏ] Q: Nhân vật quanh bục có nhãn tên hay chạm được không? → A: Không có họ tên, ảnh, hạng, điểm hay nhãn nào, không chạm được; chỉ nhân vật của chính HV đang xem (khi không ở 3 dòng đầu) có nhãn "Bạn"; mọi chi tiết vẫn ở danh sách (AC-7.12). (source: assumption — đề xuất của orchestrator; giữ quy tắc NFR-7 "chỉ 10 hạng đầu có tên, hạng, điểm trên S09", tránh 100 nhãn chồng nhau trên điện thoại; HV vẫn tìm được mình)
- [thay thế 2026-11-02 V26-21 — AC-7.11 bỏ] Q: Nhân vật quanh bục xếp theo thứ tự nào? → A: Theo thứ tự HV được thêm vào Lớp, không theo hạng, điểm hay tên (AC-7.11). (source: assumption — xếp theo hạng sẽ để lộ trên S09 thứ hạng (dù ẩn danh) của HV ngoài 10 hạng đầu mà NFR-7 không cho gửi; thứ tự thêm vào Lớp ổn định giữa các lần tải)
- [thay thế 2026-11-02 V26-21 — chỉ nhân vật của 10 dòng đầu và của chính HV (NFR-7)] Q: Dữ liệu nào thêm vào thiết bị HV? → A: Nhân vật (nhân vật gốc và lựa chọn, màu của từng nhóm, hoặc dấu hiệu nhân vật mặc định) của mọi HV trong N; với HV ngoài 3 dòng đầu chỉ có nhân vật, theo thứ tự thêm vào Lớp, không mã, tên, ảnh, hạng hay điểm, ngoài dấu hiệu nhân vật của chính HV xem (NFR-7 sửa, AC-9.1 sửa). (source: assumption — tối thiểu dữ liệu chia sẻ, Hiến chương V; nhân vật là lựa chọn HV tự nguyện công khai cho bạn cùng lớp (011 AC-16.1))
- [thay thế 2026-11-02 V26-21 — tối đa 3 + 8 nhân vật (NFR-9)] Q: Hiệu năng với lớp đông? → A: NFR-9: Lớp 100 HV trên điện thoại Android tầm trung 4 GB RAM: danh sách vẫn đạt NFR-2 không chờ sân khấu, sân khấu đủ 100 nhân vật p95 ≤ 3 giây sau danh sách, hoạt ảnh trung vị ≥ 30 khung hình/giây, dữ liệu nhân vật thêm ≤ 15 KB. (source: assumption — NFR-4 cam kết 100 HV mỗi Lớp; thiết bị tham chiếu theo đối tượng HV dùng điện thoại (A4))
- Q: Thiết bị yếu hoặc không có 3D? → A: Không có WebGL: không có sân khấu, không có nhân vật, danh sách đủ thông tin (AC-7.13); dưới 20 khung hình/giây trong 3 giây liên tiếp: dừng hoạt ảnh, hình tĩnh, nút "Phát hoạt ảnh" (AC-7.14); giảm chuyển động: hình tĩnh như V26-14. (source: assumption — sân khấu là trang trí; không để thiết bị yếu làm S09 khó dùng)
- Q: Khi nào bạn cùng lớp thấy nhân vật mới? → A: Ở lần mở S09, đổi Lớp hoặc "Làm mới" kế tiếp; không cập nhật trực tiếp (AC-7.15). (source: assumption — nhất quán với AC-13.2, AC-13.3 và §9 "không cập nhật trực tiếp")
- Q: Phụ kiện cầm tay khi nhân vật đang cầm cúp hay vỗ tay? → A: "Gậy phép thuật" không được vẽ trong tư thế cần cả hai tay; mọi lựa chọn khác luôn được vẽ, huy chương đeo phía trước (§8). (source: assumption — giữ tư thế theo hạng của V26-12, không tạo hình vẽ chồng chéo)
- Q: Tab Xếp hạng của GV (T04) có đổi không? → A: Không; GV không thấy nhân vật ở đâu (§9, 011 AC-18.1). (source: assumption — đề xuất của orchestrator; yêu cầu chỉ nói về trang xếp hạng của HV, GV dùng bảng số liệu)

### Session 2026-11-02 (V26-20 tách Xếp hạng / Điểm của tôi)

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

### Session 2026-11-02 (V26-21 top 3 chibi, thẻ có chibi nhỏ, động tác)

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

Các yêu cầu của stakeholder (canh, 2026-11-02, nguyên văn): "Remove băng rôn. Và dùng hình ảnh này để làm background image" (ảnh: một cổng cung điện màu đỏ trong Tử Cấm Thành nhìn ra một điện mái vàng), rồi cùng ngày: "remove background image". Ảnh nền cổng cung điện đã được thử rồi bỏ; trạng thái cuối: không băng rôn, không chữ, không pháo hoa, không ảnh nền. Chỉ là trình bày, không đổi AC, NFR hay trạng thái của spec.

- Q: Băng rôn bốn chữ và ảnh nền có thành AC không? → A: Không; sân khấu 3D của S09 không còn băng rôn và bốn chữ 祝贺 · 恭喜 · 光荣 · 荣誉 (V26-21), không pháo hoa, không chữ bay, không ảnh nền; sân khấu trong suốt, nền của sân khấu là tông giấy của trang (như trước băng rôn của V26-21), chiều sâu chỉ nhờ bóng đổ — trình bày theo quyết định V26-22, không có AC; bục, nhân vật top 3, nhãn, thẻ hạng 4 – 10, nhân vật nhỏ và động tác giữ nguyên như V26-21 (§9, §10). (source: user canh "Remove băng rôn. Và dùng hình ảnh này để làm background image", rồi "remove background image")
