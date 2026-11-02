---
id: 017
slug: chibi-runner-game-coins-store
title: Chibi Runner Game Coins Store
status: implementing
branch: feat/017-chibi-runner-game-coins-store
created: 2026-11-01
updated: 2026-11-02
approved_by: canh
approved_at: 2026-11-02
reopened_reason: V26-32 F27: result > 25 h after start not credited
---

# Chibi Runner Game Coins Store (Trò chơi chạy chibi, xu và Cửa hàng)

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

> **Cập nhật 2026-11-02 (V26-32, sau `/sdd-analyze` vòng 2 — F27, theo người dùng):** kết quả của một lượt được hệ thống
> nhận **quá 25 giờ sau khi lượt bắt đầu** không được ghi nhận — 0 xu, kỷ lục không đổi, "Không ghi nhận được kết quả lượt
> chơi này.", lý do được ghi nhật ký — kể cả khi lượt đã tạm dừng lâu và kể cả khi kết quả đến trong 24 giờ sau khi lượt
> kết thúc (AC-7.11, mới). AC-7.7 ghi rõ "24 giờ sau khi lượt kết thúc" và trỏ tới AC-7.11; NFR-4 loại trừ kết quả bị từ
> chối theo AC-7.6, AC-7.9, AC-7.11. §2, §8, §10, §11, §12 cập nhật. Không đánh số lại; không AC nào bị bỏ. §12 Session
> 2026-11-02 (V26-32).

> **Sửa 2026-11-02 (V26-31, sau `/sdd-analyze`, theo người dùng):** (1) **Chế độ đơn giản không "cày" được** — đáp án
> đúng của một câu không được gửi tới thiết bị trước khi HV trả lời câu đó, hệ thống tự chấm (AC-12.8; mất kết nối khi
> chấm: AC-12.9); mỗi câu trả lời phải đến **≥ 1,5 giây** sau khi lượt bắt đầu (câu 1) hoặc sau câu trả lời trước, nếu không
> lượt không được ghi nhận như AC-7.6 (AC-7.9). (2) Lần bắt đầu lượt thứ 121 trong 60 phút bị từ chối với "Bạn đã bắt đầu
> quá nhiều lượt trong một giờ. Vui lòng thử lại sau." (AC-7.10). (3) Thứ tự phát hành 011 + 017 trước, AC-1.1, AC-1.5 và
> lối vào T28 từ T23–T27 (AC-14.1) được kiểm chứng khi 012 / 016 được xây dựng; 017 chỉ `verified` / production sau 012 +
> 016 (§10). (4) Cổng sai luôn mất mạng, kể cả trong 2 giây miễn va chạm (AC-5.4, §8); đổi giá trùng đúng lúc mua (§8);
> §10 không còn "Cần 001 / 012 / 016" (đã làm ở V26-29). Sửa AC-5.4, NFR-5; thêm AC-7.9, AC-7.10, AC-12.8, AC-12.9; §8, §10,
> §12 cập nhật. Không đánh số lại; không AC nào bị bỏ. §12 Session 2026-11-02 (V26-31).

> **Làm rõ 2026-11-02 (V26-28, theo người dùng):** mọi câu hỏi mở được đóng — Q-1, Q-2, Q-5 theo đề xuất; Q-3 theo đề
> xuất **cộng thêm hạng "Cao cấp"** gồm 7 món đắt nhất (Vương miện, Nón lá, Áo dài Việt Nam, Đầm búp bê xòe, Cờ Việt Nam,
> Thanh kiếm, Tấm bằng "HSK9", 2.000 – 5.000 xu) và nhóm mới **"Bộ trang phục"** (thay cả áo và quần / váy); Q-4 **thay
> đề xuất: GV đặt giá xu của từng món** cho workspace mình trên màn hình mới **T28 "Giá Cửa hàng"** trong khu "Kho tự
> học" (REQ-14 – REQ-16), giá mặc định ở §7, chỉ áp dụng cho lần mua sau; GV vẫn không thêm / bỏ món, không tặng / trừ
> xu và không thấy xu hay món của HV nào. Sửa AC-3.2, AC-5.4, AC-7.1 (bỏ dấu cần làm rõ), AC-9.1 – AC-9.3, NFR-1, NFR-5,
> NFR-8, NFR-9; thêm US-9, AC-9.6, REQ-14 – REQ-16, NFR-11; §1 – §3, §7 – §12 cập nhật. Không đánh số lại; không AC nào
> bị bỏ. §12 Session 2026-11-02.

## 1. Summary

Từ V26-19 (2026-11-01) mỗi Học viên (HV) có một nhân vật chibi 3D (module 011) xuất hiện trên S10 và trên bảng xếp
hạng S09 (008), nhưng mọi trang phục đều miễn phí nên nhân vật không gắn với việc học và HV không có lý do gì để quay
lại luyện tiếng Trung ngoài bài tập của lớp. Stakeholder yêu cầu (2026-11-02): "phát triển thêm tính năng mới cho học
viên là Trò chơi game … trò chơi 3D và khai thác dùng các nhân vật chibi của học viên … liên quan đến tiếng trung … chơi
game => practice tiếng trung => sẽ được cộng xu khi chơi, giống như game talking tom gold run. Từ các xu này học viên
có thể unlock thêm trang phục, trang bị để setting nhân chibi bên cá nhân".

Module 017 định nghĩa **trò chơi chạy vô tận 3D** trong khu **Tự học** (quyết định V26-25): HV điều khiển **chính nhân
vật chibi của mình** chạy trên ba làn, né chướng ngại, nhặt **xu**, và trả lời câu hỏi tiếng Trung bằng cách **chạy
qua cổng có đáp án đúng** (chữ Hán, pinyin, nghĩa, âm thanh lấy từ từ vựng "Đã xuất bản" trong Kho tự học của
workspace — 016). Xu được cộng vào **ví xu** riêng của HV theo quy tắc và giới hạn 300 xu mỗi ngày; HV dùng xu mua
**trang bị** (nón, áo, quần / váy, bộ trang phục, phụ kiện, giày dép) trong **Cửa hàng**, trong đó hạng **"Cao cấp"**
(áo dài Việt Nam, nón lá, cờ Việt Nam, tấm bằng "HSK9"…) cần nhiều tuần chơi; trang bị đã mua thuộc về HV mãi mãi và
được mặc trong hộp "Nhân vật của tôi" của S10 (011). **GV đặt giá xu** của từng món cho workspace của mình (T28, V26-28)
nhưng không thấy xu hay món của HV nào. Kèm theo: **Chế độ đơn giản** (câu hỏi không 3D) cho thiết bị yếu, người dùng
giảm chuyển động hoặc trình đọc màn hình. Xu, trang bị, lượt chơi và kỷ lục là dữ liệu riêng của HV — không bao giờ
hiển thị cho Giáo viên (GV), không vào xếp hạng lớp (008) hay dashboard (009). Kết quả mong muốn: HV luyện từ vựng HSK
vài phút mỗi ngày vì muốn trang trí nhân vật của mình, mà không có cách nào "cày" xu ngoài việc chơi thật.

## 2. Goals & Success Metrics

| Goal | Metric | Target |
|------|--------|--------|
| HV quay lại luyện tiếng Trung | Tỷ lệ HV đã kích hoạt chơi ≥ 1 lượt (3D hoặc Chế độ đơn giản) mỗi tuần, đo 30 ngày sau phát hành | ≥ 25% |
| Chơi = luyện tập thật | Trung vị số câu hỏi tiếng Trung được trả lời trong một lượt 3D đã kết thúc | ≥ 6 câu |
| Học được từ trò chơi | Tỷ lệ câu trả lời đúng trong lượt thứ 5 trở đi của một HV ở cùng một cấp HSK so với 4 lượt đầu | tăng ≥ 10 điểm phần trăm |
| Xu có giá trị | Tỷ lệ HV đã chơi trong ≥ 3 ngày khác nhau đã mua ≥ 1 trang bị | ≥ 50% |
| Mục tiêu dài hạn (Cao cấp) | Tỷ lệ HV đã chơi trong ≥ 30 ngày khác nhau sở hữu ≥ 1 món "Cao cấp" | ≥ 20% |
| GV tự điều chỉnh giá | Tỷ lệ GV đổi giá một món và "Lưu" thành công không cần trợ giúp trong kiểm thử khả dụng | ≥ 9/10 GV |
| Không cày xu bất thường | Số lần cộng xu vượt giới hạn mỗi ngày hoặc từ kết quả lượt chơi không hợp lệ | 0 (AC-7.4 – AC-7.7, AC-7.9 – AC-7.11, AC-12.8, NFR-5) |
| Chạy mượt trên điện thoại tầm trung | Trung vị khung hình/giây trong lượt 3D trên thiết bị tham chiếu | ≥ 30 (NFR-3) |
| Riêng tư | Số trường xu, trang bị, lượt chơi, kỷ lục của một HV gửi tới thiết bị của HV khác hoặc GV | 0 (NFR-8) |

## 3. Actors & Context

- **Học viên (HV)** — mọi HV đã kích hoạt, không bị khóa của workspace (001), không cần thuộc lớp nào (V14-1, V15). Dùng
  điện thoại là chính (360–430 px, cầm dọc), chơi từng lượt ngắn 1–5 phút lúc rảnh; trên máy tính chơi bằng bàn phím. Mở
  "Trò chơi" từ trang Tự học S13 (012), mua trang bị ở "Cửa hàng", rồi mặc cho nhân vật trong hộp "Nhân vật của tôi" của
  S10 (011). Hiện nay HV không có trò chơi nào, nhân vật chibi tùy chỉnh miễn phí hoàn toàn.
- **Giáo viên (GV)** — chủ workspace (D1), dùng máy tính (≥ 1280 px). **Không dùng trò chơi** (như mọi phần Tự học, V15).
  Từ V26-28 **đặt giá xu của từng món** trong Cửa hàng của workspace mình trên **T28 "Giá Cửa hàng"** (mục trong khu "Kho
  tự học", nơi GV quản lý nội dung Tự học), để điều chỉnh nhịp mở khóa cho HV của mình; **không** thêm, bỏ, ẩn hay sửa
  món, **không** tặng / trừ xu, **không** thấy xu, giao dịch, lượt chơi hay món của HV nào (REQ-14, REQ-15). Gián tiếp
  ảnh hưởng nội dung câu hỏi qua Kho tự học (016): từ GV xuất bản, sửa hay lưu trữ ở T24 là từ được dùng (hay không còn
  được dùng) trong trò chơi.
- **Hệ thống** — tạo câu hỏi cho từng lượt từ Kho tự học của workspace, kiểm tra và cộng xu khi lượt kết thúc, giữ ví
  xu, giao dịch, giá của workspace và trang bị sở hữu, đếm giới hạn xu theo ngày giờ Việt Nam (UTC+7).
- **Module 011** — sở hữu nhân vật chibi của HV (nhân vật gốc, màu da, tóc, trang bị đang mặc), hộp "Nhân vật của tôi" và
  danh mục nhân vật (§7 của 011, gồm nhóm "Bộ trang phục" và các món Cao cấp). 017 sở hữu **giá (mặc định và của
  workspace), việc mua và quyền sở hữu** của các món có thể mua; 011 chỉ cho mặc món HV sở hữu theo 017.

## 4. User Stories

- US-1 (P1): Là HV, tôi muốn chơi một lượt chạy 3D bằng chính nhân vật chibi của tôi, vừa né chướng ngại vừa chạy qua
  cổng có đáp án tiếng Trung đúng, để luyện từ vựng HSK một cách vui và nhận xu.
  - Why this priority: là lõi của yêu cầu "chơi game => practice tiếng trung => sẽ được cộng xu"; không có lượt chơi thì
    xu và Cửa hàng không có ý nghĩa.
  - Independent test: Kho tự học có 150 từ HSK 1 "Đã xuất bản"; HV Trần Minh Anh (nhân vật Nữ, tóc búi nâu) mở S22 →
    chọn "HSK 1" → "Chơi" → S23 đếm 3-2-1, nhân vật Nữ tóc búi nâu chạy; vuốt trái / phải đổi làn, vuốt lên nhảy qua rào;
    sau 10 giây biểu ngữ "Chọn chữ Hán của: xin chào" hiện, ba cổng 你好 / 谢谢 / 再见 tới; chạy qua 你好 → "Đúng! +5 xu";
    chạm 3 chướng ngại → "Kết thúc lượt" với quãng đường, xu nhặt được, câu đúng x/y và "Được cộng: {n} xu".
- US-2 (P1): Là HV, tôi muốn xem số xu, số xu đã nhận hôm nay trên giới hạn mỗi ngày và kỷ lục của mình, để biết mình
  còn chơi để nhận xu được bao nhiêu hôm nay.
  - Why this priority: HV cần thấy ngay kết quả của việc chơi và giới hạn để không bị bất ngờ khi chơi mà không được cộng.
  - Independent test: Minh Anh có 1.250 xu, hôm nay đã nhận 120 xu → S22 hiển thị "1.250 xu", "Hôm nay: 120/300 xu",
    "Kỷ lục: 860 m"; chơi một lượt được cộng 72 xu → S22 hiển thị "1.322 xu" và "Hôm nay: 192/300 xu".
- US-3 (P1): Là HV, tôi muốn vào Cửa hàng xem trang bị kèm giá, thử trên nhân vật của mình rồi mua bằng xu, để mở khóa
  trang phục cho nhân vật chibi.
  - Why this priority: là mục đích của xu ("từ các xu này học viên có thể unlock thêm trang phục, trang bị").
  - Independent test: Minh Anh có 2.322 xu → S24 tab "Nón" → ô "Vương miện · 2.000 xu" có nhãn "Cao cấp" → bảng chi tiết
    hiển thị nhân vật của Minh Anh đội vương miện → "Mua · 2.000 xu" → xác nhận → "Đã mua Vương miện.", số dư "322 xu",
    ô hiển thị "Đã sở hữu"; mở "Nhân vật của tôi" ở S10 → ô "Vương miện" có trong "Trang bị của tôi".
- US-4 (P1): Là HV, tôi muốn không mua được món khi thiếu xu hay món đã có, và không bao giờ bị trừ xu hai lần, để tin
  vào ví xu của mình.
  - Why this priority: lỗi trừ xu làm mất niềm tin và tạo khiếu nại tới GV, người không có công cụ xử lý.
  - Independent test: Minh Anh có 300 xu → "Đôi cánh · 800 xu" hiển thị nút "Cần thêm 500 xu" bị tắt; mở Cửa hàng trên
    hai điện thoại, mua "Bốt · 250 xu" và "Giày da · 200 xu" gần như cùng lúc khi chỉ có 300 xu → đúng một giao dịch thành
    công, giao dịch kia nhận "Bạn không đủ xu để mua món này.", số dư không bao giờ âm.
- US-5 (P1): Là HV, tôi muốn xu, trang bị và kết quả chơi của tôi là riêng tư và không ảnh hưởng điểm lớp, để chơi thoải
  mái.
  - Why this priority: quyết định D2 của V26-25 (Tự học riêng tư, không vào xếp hạng hay dashboard); nguy cơ lộ dữ liệu
    giữa HV và giữa workspace.
  - Independent test: Minh Anh chơi 5 lượt và mua 2 món → GV mở T01, T04, T11, T15, T23–T28 không thấy xu, lượt chơi hay
    giao dịch nào; Thu Hà (cùng lớp) mở S12 của Minh Anh không thấy xu; GV mở S22 bằng đường dẫn trực tiếp → A05.
- US-6 (P2): Là HV dùng điện thoại yếu, bật giảm chuyển động hoặc dùng trình đọc màn hình, tôi muốn một Chế độ đơn giản
  trả lời cùng loại câu hỏi bằng nút bấm và vẫn nhận xu, để không bị loại khỏi tính năng.
  - Why this priority: trò chơi 3D liên tục chuyển động không dùng được cho mọi HV; xu vẫn phải kiếm được.
  - Independent test: trình duyệt tắt 3D → S22 hiển thị "Thiết bị của bạn không chạy được trò chơi 3D." và nút "Chơi" bị
    tắt; "Chế độ đơn giản" → 10 câu, mỗi câu 3 nút đáp án; trả lời đúng 7 → "Được cộng: 35 xu".
- US-7 (P2): Là HV, tôi muốn sau mỗi lượt xem lại các từ đã gặp, nhất là từ trả lời sai, kèm pinyin, nghĩa và phát âm,
  để học từ chính lỗi của mình.
  - Why this priority: biến trò chơi thành luyện tập có ích; không chặn việc chơi và kiếm xu.
  - Independent test: lượt có 8 câu, sai 2 (谢谢, 再见) → kết quả liệt kê "Ôn lại từ trong lượt" với 谢谢 và 再见 đầu danh
    sách kèm nhãn "Sai", pinyin, nghĩa và nút nghe.
- US-8 (P2): Là HV, tôi muốn xem lịch sử xu (nhận từ lượt nào, tiêu vào món nào), để hiểu số dư của mình.
  - Why this priority: giải thích số dư, giảm thắc mắc; không chặn chơi hay mua.
  - Independent test: sau 2 lượt (+72, +35) và 1 lần mua (−2.000) → "Lịch sử xu" liệt kê 3 dòng mới nhất trước: "Mua
    Vương miện −2.000 xu · Số dư 322 xu", "Chế độ đơn giản +35 xu", "Lượt chơi +72 xu".
- US-9 (P2): Là GV, tôi muốn đặt giá xu cho từng món trong Cửa hàng của workspace mình, để điều chỉnh nhịp mở khóa trang
  bị cho HV của tôi mà không thấy dữ liệu trò chơi riêng của họ. (Thêm 2026-11-02, V26-28.)
  - Why this priority: yêu cầu của người dùng ngày 2026-11-02; Cửa hàng vẫn dùng được với giá mặc định khi GV không đổi.
  - Independent test: GV Cô Lan mở "Kho tự học" → "Giá Cửa hàng" (T28) → dòng "Vương miện · Cao cấp · Mặc định: 2.000
    xu" → nhập 3000 → "Lưu" → "Đã lưu giá Vương miện: 3.000 xu."; HV của Cô Lan tải lại S24 → "Vương miện · 3.000 xu";
    HV đã mua Vương miện trước đó vẫn sở hữu, số dư không đổi; HV của GV khác vẫn thấy 2.000 xu; nhập 5 → "Giá phải là số
    nguyên từ 10 đến 100.000 xu."; "Khôi phục giá mặc định" + xác nhận → 2.000 xu.

## 5. Functional Requirements

### REQ-1: Access and entry — Quyền truy cập và lối vào Trò chơi

<!-- Story: US-1, US-5 · Priority: P1 · Screens: S13 (012), S22, S23, S24, A01, A05 -->

- AC-1.1: WHEN HV chọn thẻ "Trò chơi" trên S13 "Tự học" THE SYSTEM SHALL mở S22 "Trò chơi".
- AC-1.2: THE SYSTEM SHALL cho mọi tài khoản HV đã kích hoạt và không bị khóa dùng S22, S23 và S24 với cùng chức năng, không đòi hỏi thuộc lớp nào và không phụ thuộc lớp, giáo trình hay trạng thái lớp.
- AC-1.3: IF người chưa đăng nhập mở S22, S23 hoặc S24 (kể cả qua đường dẫn trực tiếp) THEN THE SYSTEM SHALL chuyển đến A01 và, sau khi đăng nhập thành công bằng tài khoản HV, mở lại đúng màn hình đã yêu cầu (S23 được mở thành S22 vì lượt chơi chỉ bắt đầu từ S22).
- AC-1.4: IF tài khoản GV mở S22, S23 hoặc S24 (kể cả qua đường dẫn trực tiếp) THEN THE SYSTEM SHALL hiển thị A05 "Không tìm thấy nội dung bạn yêu cầu." và không hiển thị xu, trang bị, lượt chơi hay danh mục Cửa hàng nào.
- AC-1.5: THE SYSTEM SHALL hiển thị trên thẻ "Trò chơi" của S13 tên "Trò chơi" và dòng mô tả "Chạy cùng nhân vật của bạn, trả lời tiếng Trung, nhận xu.", không kèm số xu, kỷ lục hay xếp hạng.

### REQ-2: Game home — Trang Trò chơi (S22)

<!-- Story: US-2 · Priority: P1 · Screens: S22, S23, S24, S10 (011) -->

- AC-2.1: WHEN HV mở S22 THE SYSTEM SHALL hiển thị tiêu đề "Trò chơi", nhân vật chibi 3D của HV (nhân vật đã lưu theo 011, hoặc nhân vật mặc định của 011) đang lặp một chuyển động chờ, số dư ví dạng "{n} xu", dòng "Hôm nay: {x}/{giới hạn} xu", dòng "Kỷ lục: {d} m" (hoặc "Kỷ lục: chưa có" khi HV chưa kết thúc lượt 3D nào), ô chọn "Cấp HSK", và các nút "Chơi", "Chế độ đơn giản", "Cửa hàng", "Cách chơi", "Lịch sử xu".
- AC-2.2: THE SYSTEM SHALL liệt kê trong ô chọn "Cấp HSK" của S22 các cấp HSK 1, HSK 2, HSK 3, HSK 4, HSK 5, HSK 6 và "HSK 7–9" theo thứ tự đó, chọn sẵn cấp HV chọn ở lượt gần nhất (HSK 1 khi chưa có), và đánh dấu "Chưa đủ từ" kèm không cho chọn mọi cấp có ít hơn 10 mục từ vựng "Đã xuất bản" trong Kho tự học của workspace của HV (016).
- AC-2.3: WHEN HV chọn "Cửa hàng" trên S22 THE SYSTEM SHALL mở S24.
- AC-2.4: WHEN HV chọn "Cách chơi" trên S22, hoặc khi HV mở S22 lần đầu trên một thiết bị THE SYSTEM SHALL hiển thị bảng "Cách chơi" gồm cách điều khiển bằng vuốt và bằng phím, số mạng, cách trả lời câu hỏi, cách tính xu và giới hạn xu mỗi ngày, với nút "Đã hiểu".
- AC-2.5: IF mọi cấp HSK đều có ít hơn 10 mục từ vựng "Đã xuất bản" trong Kho tự học của workspace THEN THE SYSTEM SHALL tắt "Chơi" và "Chế độ đơn giản", hiển thị "Kho tự học chưa có đủ từ vựng để chơi. Hãy quay lại sau." và vẫn cho mở Cửa hàng và Lịch sử xu.
- AC-2.6: IF không tải được số dư ví, số xu hôm nay hoặc kỷ lục THEN THE SYSTEM SHALL hiển thị "Không tải được thông tin trò chơi. Vui lòng thử lại." kèm nút "Thử lại", không hiển thị số 0 thay thế và tắt "Chơi", "Chế độ đơn giản" cho tới khi tải được.

### REQ-3: Chinese content of a run — Nội dung tiếng Trung của lượt chơi

<!-- Story: US-1, US-6 · Priority: P1 · Screens: S23 · Content: 016 -->

- AC-3.1: WHEN HV bắt đầu một lượt (3D hoặc Chế độ đơn giản) ở một cấp HSK THE SYSTEM SHALL chỉ dùng cho câu hỏi của lượt đó các mục từ vựng ở trạng thái "Đã xuất bản" thuộc cấp đó trong Kho tự học của workspace của HV (016), với Chữ Hán, Pinyin có dấu thanh, nghĩa tiếng Việt đầu tiên và âm thanh phát âm (nếu có) của lần xuất bản gần nhất.
- AC-3.2: THE SYSTEM SHALL tạo mỗi câu hỏi theo một trong ba dạng: "Nghĩa → Chữ Hán" (biểu ngữ "Chọn chữ Hán của: {nghĩa}", ba đáp án là chữ Hán), "Chữ Hán → Pinyin" (biểu ngữ "{chữ Hán} · Chọn pinyin đúng", ba đáp án là pinyin có dấu thanh) và "Nghe → Chữ Hán" (biểu ngữ "Nghe và chọn chữ Hán" kèm phát âm của từ, ba đáp án là chữ Hán).
- AC-3.3: THE SYSTEM SHALL tạo mỗi câu hỏi với đúng 3 đáp án theo thứ tự ngẫu nhiên — 1 đáp án đúng của từ được hỏi và 2 đáp án nhiễu lấy từ 2 mục từ vựng khác cùng cấp có Chữ Hán khác và Pinyin khác (so không phân biệt hoa thường) với từ được hỏi.
- AC-3.4: THE SYSTEM SHALL không hỏi lại một từ trong cùng một lượt trước khi mọi từ đủ điều kiện của cấp đó đã được hỏi trong lượt.
- AC-3.5: WHILE âm thanh trò chơi đang tắt, hoặc từ không có âm thanh phát âm THE SYSTEM SHALL không tạo câu hỏi dạng "Nghe → Chữ Hán" cho từ đó.
- AC-3.6: IF một mục từ vựng bị GV sửa, lưu trữ hoặc ngừng xuất bản trong khi một lượt đang diễn ra THEN THE SYSTEM SHALL để lượt đó tiếp tục với nội dung đã có lúc bắt đầu lượt và chỉ áp dụng thay đổi từ lượt bắt đầu sau đó.

### REQ-4: 3D endless run — Lượt chạy 3D (S23)

<!-- Story: US-1 · Priority: P1 · Screens: S22, S23 -->

- AC-4.1: WHEN HV chọn "Chơi" trên S22 THE SYSTEM SHALL mở S23 ở chế độ toàn cửa sổ không có thanh tab hay thanh bên của HV, hiển thị nhân vật chibi của HV (nhân vật đã lưu theo 011 với nhân vật gốc, màu da, tóc và mọi trang bị đang mặc, hoặc nhân vật mặc định) trên đường chạy ba làn, đếm ngược "3", "2", "1" rồi bắt đầu chạy về phía trước tự động.
- AC-4.2: WHILE lượt 3D đang chạy THE SYSTEM SHALL hiển thị số mạng còn lại (bắt đầu 3), số xu nhặt được trong lượt, quãng đường "{d} m", biểu ngữ câu hỏi khi có và nút "Tạm dừng".
- AC-4.3: WHILE lượt 3D đang chạy THE SYSTEM SHALL cho HV điều khiển nhân vật bằng vuốt trái / vuốt phải hoặc phím ← / → (sang làn bên cạnh), vuốt lên hoặc phím ↑ hoặc Space (nhảy), vuốt xuống hoặc phím ↓ (cúi trượt), và không đổi làn khi nhân vật đã ở làn ngoài cùng theo hướng đó.
- AC-4.4: WHILE lượt 3D đang chạy THE SYSTEM SHALL đặt trên đường chạy các hàng đồng xu và các chướng ngại có thể tránh bằng đổi làn, nhảy hoặc cúi trượt, sao cho luôn có ít nhất một cách tránh mọi chướng ngại ở mỗi đoạn đường, và tăng dần tốc độ chạy theo thời gian tới tối đa gấp 2 lần tốc độ ban đầu.
- AC-4.5: WHEN nhân vật chạm một đồng xu THE SYSTEM SHALL bỏ đồng xu khỏi đường chạy và tăng số xu nhặt được của lượt thêm 1.
- AC-4.6: WHEN nhân vật va vào một chướng ngại THE SYSTEM SHALL trừ 1 mạng, cho nhân vật chạy tiếp và không trừ thêm mạng do va chạm trong 2 giây sau đó.
- AC-4.7: WHEN số mạng về 0 THE SYSTEM SHALL dừng chạy và kết thúc lượt theo REQ-6.

### REQ-5: Questions inside the run — Câu hỏi trong lượt 3D

<!-- Story: US-1 · Priority: P1 · Screens: S23 -->

- AC-5.1: WHILE lượt 3D đang chạy THE SYSTEM SHALL hiển thị câu hỏi đầu tiên sau 10 giây chạy và mỗi câu tiếp theo 20 giây chạy sau khi câu trước được trả lời, mỗi câu gồm biểu ngữ ở trên cùng (theo AC-3.2) và, 5 giây sau khi biểu ngữ xuất hiện, một hàng 3 cổng chắn ngang cả ba làn, mỗi cổng mang một đáp án.
- AC-5.2: THE SYSTEM SHALL không đặt chướng ngại hay đồng xu trong đoạn đường từ 2 giây trước tới 1 giây sau hàng cổng của một câu hỏi.
- AC-5.3: WHEN nhân vật chạy qua cổng mang đáp án đúng THE SYSTEM SHALL hiển thị cổng màu xanh với "Đúng! +5 xu", cộng 5 xu thưởng vào xu của lượt và tăng số câu đúng của lượt thêm 1.
- AC-5.4: WHEN nhân vật chạy qua cổng mang đáp án sai THE SYSTEM SHALL hiển thị cổng màu đỏ, trừ 1 mạng (kể cả trong 2 giây không trừ mạng do va chạm của AC-4.6), và hiển thị trên biểu ngữ trong 3 giây đáp án đúng dạng "{chữ Hán} · {pinyin} · {nghĩa}".
- AC-5.5: WHEN biểu ngữ của câu hỏi dạng "Nghe → Chữ Hán" xuất hiện THE SYSTEM SHALL phát phát âm của từ một lần và hiển thị nút "Nghe lại" trên biểu ngữ cho tới khi câu hỏi được trả lời.
- AC-5.6: IF âm thanh của câu hỏi dạng "Nghe → Chữ Hán" không tải được trong 2 giây THEN THE SYSTEM SHALL thay câu hỏi đó bằng câu hỏi dạng "Nghĩa → Chữ Hán" của cùng từ trước khi hàng cổng xuất hiện.

### REQ-6: Pause, end and result — Tạm dừng, kết thúc lượt và kết quả

<!-- Story: US-1, US-7 · Priority: P1 (AC-6.6: P2) · Screens: S23, S22, S24 -->

- AC-6.1: WHEN HV chọn "Tạm dừng", nhấn phím Esc hoặc P, dùng thao tác quay lại của trình duyệt / điện thoại, hoặc khi cửa sổ trò chơi bị ẩn (chuyển ứng dụng, chuyển thẻ, khóa màn hình) trong lúc lượt đang chạy THE SYSTEM SHALL dừng ngay mọi chuyển động và thời gian của lượt và hiển thị bảng "Tạm dừng" với các nút "Tiếp tục", "Kết thúc lượt" và công tắc "Âm thanh".
- AC-6.2: WHEN HV chọn "Tiếp tục" trong bảng "Tạm dừng" THE SYSTEM SHALL đếm ngược "3", "2", "1" rồi chạy tiếp lượt từ đúng vị trí đã dừng với số mạng, xu và câu hỏi đang có.
- AC-6.3: WHEN HV chọn "Kết thúc lượt" trong bảng "Tạm dừng" THE SYSTEM SHALL kết thúc lượt như khi hết mạng, giữ toàn bộ xu đã nhặt và xu thưởng của lượt.
- AC-6.4: WHEN một lượt kết thúc THE SYSTEM SHALL hiển thị bảng "Kết thúc lượt" gồm quãng đường "{d} m", "Xu nhặt được: {a}", "Thưởng câu đúng: {b} ({k} câu)", "Câu đúng: {k}/{q}", "Được cộng: {c} xu" (theo REQ-7), số dư mới "{n} xu", nhãn "Kỷ lục mới!" khi quãng đường lớn hơn kỷ lục trước đó, và các nút "Chơi lại", "Về Trò chơi", "Cửa hàng".
- AC-6.5: WHEN HV chọn "Chơi lại" trên bảng "Kết thúc lượt" THE SYSTEM SHALL bắt đầu một lượt mới cùng cấp HSK theo AC-4.1, còn "Về Trò chơi" mở S22 và "Cửa hàng" mở S24.
- AC-6.6: THE SYSTEM SHALL hiển thị trên bảng "Kết thúc lượt" phần "Ôn lại từ trong lượt" liệt kê mỗi từ đã được hỏi trong lượt đúng một lần, các từ trả lời sai trước kèm nhãn "Sai", mỗi từ gồm Chữ Hán, Pinyin, nghĩa tiếng Việt và nút nghe phát âm khi từ có âm thanh.
- AC-6.7: IF HV đóng trình duyệt, đóng thẻ hoặc tắt ứng dụng khi lượt chưa kết thúc qua AC-4.7 hoặc AC-6.3 THEN THE SYSTEM SHALL coi lượt đó là bỏ dở, không cộng xu nào của lượt và không cập nhật kỷ lục.

### REQ-7: Earning xu — Cộng xu và giới hạn

<!-- Story: US-1, US-2, US-6 · Priority: P1 · Screens: S23, S22 -->

- AC-7.1: WHEN một lượt kết thúc theo AC-4.7, AC-6.3 hoặc AC-12.4 THE SYSTEM SHALL cộng vào ví của HV đúng một lần số xu của lượt bằng tổng 1 xu cho mỗi đồng xu nhặt được và 5 xu cho mỗi câu trả lời đúng, sau khi áp dụng giới hạn của AC-7.2.
- AC-7.2: THE SYSTEM SHALL cộng cho mỗi HV tổng cộng tối đa 300 xu từ lượt chơi (3D và Chế độ đơn giản) trong mỗi ngày theo giờ Việt Nam (00:00 – 23:59), tính theo ngày kết thúc lượt, và giới hạn được đặt lại lúc 00:00 giờ Việt Nam.
- AC-7.3: IF số xu của một lượt vượt phần còn lại của giới hạn ngày THEN THE SYSTEM SHALL chỉ cộng phần còn lại và hiển thị trên bảng "Kết thúc lượt" "Được cộng: {c} xu (đã đạt giới hạn {giới hạn} xu hôm nay)".
- AC-7.4: WHILE HV đã nhận đủ giới hạn xu của ngày THE SYSTEM SHALL vẫn cho chơi, hiển thị trên S22 "Bạn đã nhận đủ {giới hạn} xu hôm nay. Bạn vẫn có thể chơi để luyện tập." và cộng 0 xu cho các lượt kết thúc trong ngày đó.
- AC-7.5: THE SYSTEM SHALL chỉ tính câu trả lời đúng cho câu hỏi mà hệ thống đã đưa ra trong chính lượt đó, mỗi câu tối đa một lần, và chỉ tính tối đa 2 đồng xu nhặt được cho mỗi giây chạy thực tế của lượt (không tính thời gian tạm dừng).
- AC-7.6: IF kết quả gửi về cho một lượt không do hệ thống bắt đầu cho HV đó, đã được cộng xu trước đó, có thời lượng chạy dài hơn 60 phút, hoặc vi phạm AC-7.5 THEN THE SYSTEM SHALL không cộng xu nào cho kết quả đó, không thay đổi kỷ lục và hiển thị "Không ghi nhận được kết quả lượt chơi này."
- AC-7.7: IF việc gửi kết quả của một lượt đã kết thúc thất bại vì mất kết nối THEN THE SYSTEM SHALL hiển thị trên bảng "Kết thúc lượt" "Chưa lưu được kết quả. Đang thử lại…" kèm nút "Thử lại", giữ kết quả trên thiết bị và tự gửi lại khi có mạng trong vòng 24 giờ sau khi lượt kết thúc, mỗi kết quả được cộng nhiều nhất một lần (kết quả đến quá 25 giờ sau khi lượt bắt đầu: AC-7.11).
- AC-7.8: THE SYSTEM SHALL chỉ cộng xu cho HV qua lượt chơi theo REQ-7 (và trừ xu chỉ qua việc mua theo REQ-10), không có cách nào khác để HV hay GV cộng, chuyển, đổi, nạp hay trừ xu.
- AC-7.9: IF trong một lượt Chế độ đơn giản có câu trả lời được hệ thống nhận sớm hơn 1,5 giây sau khi lượt bắt đầu (với câu 1) hoặc sau khi câu trả lời trước đó được hệ thống nhận (với các câu sau) THEN THE SYSTEM SHALL khi lượt kết thúc không cộng xu nào cho lượt đó, không thay đổi kỷ lục, hiển thị trên bảng "Kết thúc lượt" "Không ghi nhận được kết quả lượt chơi này." và ghi lý do từ chối vào nhật ký (NFR-9).
- AC-7.10: IF HV chọn bắt đầu một lượt (3D hoặc Chế độ đơn giản, kể cả qua "Chơi lại" hay "Chuyển sang Chế độ đơn giản") khi đã bắt đầu 120 lượt trong 60 phút vừa qua THEN THE SYSTEM SHALL không bắt đầu lượt, giữ HV ở màn hình đang mở và hiển thị "Bạn đã bắt đầu quá nhiều lượt trong một giờ. Vui lòng thử lại sau."
- AC-7.11: IF kết quả của một lượt được hệ thống nhận quá 25 giờ sau khi hệ thống bắt đầu lượt đó (kể cả khi lượt đã tạm dừng lâu theo AC-6.1 và kể cả khi kết quả vẫn đến trong vòng 24 giờ sau khi lượt kết thúc theo AC-7.7) THEN THE SYSTEM SHALL không cộng xu nào cho kết quả đó, không thay đổi kỷ lục, hiển thị trên bảng "Kết thúc lượt" "Không ghi nhận được kết quả lượt chơi này." và ghi lý do từ chối vào nhật ký (NFR-9).

### REQ-8: Wallet and history — Ví xu và lịch sử xu

<!-- Story: US-2, US-8 · Priority: P1 (AC-8.4, AC-8.5: P2) · Screens: S22, S24, S23 -->

- AC-8.1: THE SYSTEM SHALL giữ cho mỗi HV đúng một ví xu có số dư là số nguyên không âm, bắt đầu từ 0 xu khi HV dùng trò chơi lần đầu.
- AC-8.2: THE SYSTEM SHALL hiển thị số dư theo dạng "{n} xu" với dấu chấm phân cách hàng nghìn (ví dụ "1.250 xu") giống nhau trên S22, S24 và bảng "Kết thúc lượt" tại cùng một thời điểm.
- AC-8.3: WHEN xu được cộng hoặc trừ THE SYSTEM SHALL hiển thị số dư mới trên màn hình đang mở ngay sau khi thao tác hoàn tất, và trên mọi thiết bị khác của HV ở lần mở hoặc tải lại kế tiếp.
- AC-8.4: WHEN HV chọn "Lịch sử xu" trên S22 THE SYSTEM SHALL hiển thị tối đa 100 giao dịch gần nhất của HV, mới nhất trước, mỗi dòng gồm thời điểm "dd/MM/yyyy HH:mm" theo giờ Việt Nam, loại ("Lượt chơi", "Chế độ đơn giản" hoặc "Mua {tên món}"), số xu "+{c} xu" hoặc "−{p} xu" và "Số dư {n} xu" sau giao dịch.
- AC-8.5: IF HV chưa có giao dịch nào THEN THE SYSTEM SHALL hiển thị trong "Lịch sử xu" "Chưa có giao dịch nào. Chơi một lượt để nhận xu đầu tiên."

### REQ-9: Store catalogue — Cửa hàng (S24)

<!-- Story: US-3 · Priority: P1 · Screens: S24, S22 -->

- AC-9.1: WHEN HV mở S24 THE SYSTEM SHALL hiển thị tiêu đề "Cửa hàng", số dư "{n} xu" và các tab "Nón", "Áo", "Quần / Váy", "Bộ trang phục", "Phụ kiện", "Giày dép" theo thứ tự đó, mở sẵn tab "Nón".
- AC-9.2: THE SYSTEM SHALL liệt kê trong mỗi tab của S24 mọi món có thể mua của nhóm đó theo danh mục Cửa hàng (§7) theo thứ tự danh mục, mỗi món là một ô gồm hình món, tên món và giá hiện hành của món trong workspace của HV dạng "{p} xu" (REQ-16), hoặc nhãn "Đã sở hữu" thay cho giá khi HV đã sở hữu món đó.
- AC-9.3: WHEN HV chọn một ô món trên S24 THE SYSTEM SHALL mở bảng chi tiết gồm hình 3D nhân vật của HV (nhân vật đã lưu theo 011, hoặc nhân vật mặc định) đang mặc thử món đó thay cho món cùng nhóm (món thuộc "Bộ trang phục" thay cả áo và quần / váy), tên món, nhóm, giá và nút "Mua · {p} xu" (hoặc nhãn "Đã sở hữu" kèm nút "Mặc trong Nhân vật của tôi" khi HV đã sở hữu món).
- AC-9.4: THE SYSTEM SHALL không lưu việc mặc thử trên S24 vào nhân vật của HV và không thay đổi nhân vật hiển thị trên S10, S09 hay trong trò chơi.
- AC-9.5: IF không tải được danh mục Cửa hàng hoặc số dư THEN THE SYSTEM SHALL hiển thị "Không tải được Cửa hàng. Vui lòng thử lại." kèm nút "Thử lại" và không cho mua món nào cho tới khi tải được.
- AC-9.6: THE SYSTEM SHALL hiển thị nhãn "Cao cấp" trên ô và trong bảng chi tiết của mỗi món thuộc hạng "Cao cấp" của danh mục (§7), xếp các món "Cao cấp" sau các món thường trong mỗi tab, và giữ nhãn đó bất kể giá GV đặt.

### REQ-10: Buying an item — Mua trang bị bằng xu

<!-- Story: US-3, US-4 · Priority: P1 · Screens: S24, S22, S10 (011) -->

- AC-10.1: WHEN HV chọn "Mua · {p} xu" trong bảng chi tiết THE SYSTEM SHALL hiển thị hộp xác nhận "Mua {tên món}?" với dòng "Giá: {p} xu · Số xu còn lại sau khi mua: {n − p} xu." và hai nút "Hủy", "Mua".
- AC-10.2: WHEN HV xác nhận "Mua" khi số dư lớn hơn hoặc bằng giá và HV chưa sở hữu món THE SYSTEM SHALL trừ đúng {p} xu khỏi ví, ghi món vào trang bị sở hữu của HV trong cùng một thao tác, hiển thị "Đã mua {tên món}." kèm nút "Mặc ngay", số dư mới và nhãn "Đã sở hữu" trên ô của món.
- AC-10.3: WHEN HV chọn "Mặc ngay" sau khi mua hoặc "Mặc trong Nhân vật của tôi" trong bảng chi tiết THE SYSTEM SHALL mở S10 với hộp "Nhân vật của tôi" của 011 đang mở.
- AC-10.4: WHILE số dư nhỏ hơn giá của món đang xem THE SYSTEM SHALL thay nút mua bằng nút bị tắt "Cần thêm {p − n} xu" kèm dòng "Chơi trò chơi để nhận thêm xu." và nút "Chơi ngay" mở S22.
- AC-10.5: IF yêu cầu mua đến khi số dư không đủ (kể cả vì xu vừa được tiêu ở thiết bị khác) THEN THE SYSTEM SHALL không trừ xu, không ghi món, hiển thị "Bạn không đủ xu để mua món này." và cập nhật số dư đang hiển thị.
- AC-10.6: IF yêu cầu mua một món HV đã sở hữu THEN THE SYSTEM SHALL không trừ xu và hiển thị "Bạn đã sở hữu món này."
- AC-10.7: IF yêu cầu mua một món không có trong danh mục Cửa hàng hoặc với giá khác giá hiện hành của món THEN THE SYSTEM SHALL không trừ xu, không ghi món và hiển thị "Món này không còn bán hoặc đã đổi giá. Vui lòng tải lại Cửa hàng."
- AC-10.8: WHEN cùng một lần xác nhận mua được gửi nhiều lần (bấm nhiều lần, gửi lại sau mất kết nối) hoặc HV mua từ hai thiết bị gần như cùng lúc THE SYSTEM SHALL trừ xu cho mỗi món nhiều nhất một lần và không bao giờ để số dư âm.
- AC-10.9: IF việc mua thất bại vì mất kết nối hay lỗi hệ thống THEN THE SYSTEM SHALL hiển thị "Chưa mua được. Vui lòng thử lại." và giữ nguyên số dư cùng trang bị sở hữu như trước lần mua đó.

### REQ-11: Owned items — Trang bị sở hữu

<!-- Story: US-3, US-5 · Priority: P1 · Screens: S24, S10 (011), S09 (008) -->

- AC-11.1: THE SYSTEM SHALL giữ món HV đã mua trong trang bị sở hữu của HV vĩnh viễn, không hết hạn, không bị mất khi HV đặt lại nhân vật về mặc định (011) và không phụ thuộc lớp.
- AC-11.2: THE SYSTEM SHALL cung cấp cho hộp "Nhân vật của tôi" của 011 đúng danh sách trang bị HV sở hữu (theo REQ-10 và theo 011 REQ-19), và không cho HV dùng ở 011 món nào HV không sở hữu.
- AC-11.3: THE SYSTEM SHALL không cung cấp cách nào để HV hoàn tiền, bán lại, tặng, đổi hay chuyển trang bị hoặc xu cho người khác.
- AC-11.4: WHILE tài khoản HV bị khóa theo 001 THE SYSTEM SHALL giữ nguyên số dư, giao dịch, kỷ lục và trang bị sở hữu của HV.
- AC-11.5: WHEN tài khoản HV bị xóa theo 001 THE SYSTEM SHALL xóa vĩnh viễn ví xu, giao dịch, lượt chơi, kỷ lục và trang bị sở hữu của HV trong vòng 24 giờ.

### REQ-12: Simple mode and device fallback — Chế độ đơn giản, thiết bị yếu và giảm chuyển động

<!-- Story: US-6 · Priority: P2 · Screens: S22, S23 -->

- AC-12.1: WHEN HV chọn "Chế độ đơn giản" trên S22 THE SYSTEM SHALL mở S23 ở Chế độ đơn giản: không có hình 3D hay chuyển động liên tục, 10 câu hỏi của cấp đang chọn theo REQ-3 hiển thị lần lượt, mỗi câu gồm nội dung biểu ngữ của AC-3.2 (kèm nút "Nghe" cho dạng "Nghe → Chữ Hán") và 3 nút đáp án, cùng dòng "Câu {i}/10" và nút "Kết thúc lượt".
- AC-12.2: WHEN HV chọn một đáp án trong Chế độ đơn giản THE SYSTEM SHALL đánh dấu đáp án đúng, đánh dấu đáp án HV chọn nếu sai, hiển thị "Đúng! +5 xu" hoặc "{chữ Hán} · {pinyin} · {nghĩa}" và nút "Câu tiếp" (hoặc "Xem kết quả" ở câu 10).
- AC-12.3: THE SYSTEM SHALL cho chơi Chế độ đơn giản hoàn toàn bằng bàn phím và trình đọc màn hình, với mỗi đáp án là một nút có tên đọc được và chữ Hán, pinyin được đánh dấu là tiếng Trung.
- AC-12.4: WHEN HV trả lời xong câu 10 hoặc chọn "Kết thúc lượt" trong Chế độ đơn giản THE SYSTEM SHALL kết thúc lượt và hiển thị bảng "Kết thúc lượt" theo AC-6.4 và AC-6.6 nhưng không có quãng đường, "Xu nhặt được" hay kỷ lục, với xu được cộng chỉ từ câu trả lời đúng theo REQ-7.
- AC-12.5: IF thiết bị không hiển thị được hình 3D THEN THE SYSTEM SHALL tắt nút "Chơi" trên S22, hiển thị "Thiết bị của bạn không chạy được trò chơi 3D. Hãy dùng Chế độ đơn giản." và hiển thị nhân vật của HV ở S22 dưới dạng ảnh tĩnh hoặc ẩn nhân vật mà không ảnh hưởng phần còn lại của S22.
- AC-12.6: WHILE thiết bị yêu cầu giảm chuyển động THE SYSTEM SHALL hiển thị trên S22 dòng "Trò chơi 3D có chuyển động liên tục. Bạn có thể dùng Chế độ đơn giản." và vẫn cho chọn "Chơi".
- AC-12.7: IF trong lượt 3D tốc độ khung hình dưới 20 khung hình/giây liên tục trong 5 giây THEN THE SYSTEM SHALL tạm dừng lượt và hiển thị "Trò chơi đang chạy chậm trên thiết bị này." với hai nút "Tiếp tục chơi" (tiếp tục như AC-6.2 và không hỏi lại trong lượt đó) và "Chuyển sang Chế độ đơn giản" (kết thúc lượt 3D như AC-6.3 rồi mở Chế độ đơn giản).
- AC-12.8: WHILE HV đang chơi Chế độ đơn giản THE SYSTEM SHALL không gửi tới thiết bị của HV đáp án đúng của một câu trước khi HV chọn đáp án cho câu đó, và tự chấm từng câu trả lời (đúng / sai, số câu đúng, xu thưởng) thay vì dùng kết quả đúng / sai do thiết bị gửi.
- AC-12.9: IF không chấm được câu trả lời của HV trong Chế độ đơn giản vì mất kết nối hay lỗi hệ thống THEN THE SYSTEM SHALL giữ câu hỏi đang hiển thị, chưa đánh dấu đáp án nào là đúng, hiển thị "Chưa gửi được câu trả lời. Vui lòng thử lại." kèm nút "Thử lại" gửi lại đúng đáp án HV đã chọn.

### REQ-13: Privacy, isolation and separation from classes — Riêng tư, cô lập workspace và tách biệt khỏi lớp

<!-- Story: US-5 · Priority: P1 · Screens: S22–S24, S09, S10, S12, T01, T04, T11, T15, T23–T28, A05 -->

- AC-13.1: THE SYSTEM SHALL chỉ hiển thị số dư, số xu hôm nay, giao dịch, kỷ lục, lượt chơi và danh sách trang bị sở hữu của một HV cho chính HV đó.
- AC-13.2: THE SYSTEM SHALL không hiển thị xu, lượt chơi, kỷ lục, giao dịch hay trang bị sở hữu của HV trên bất kỳ màn hình GV nào (kể cả T28), trên S12 hay S09, và không dùng chúng trong Điểm xếp hạng (008), tiến độ hay dashboard (009).
- AC-13.3: THE SYSTEM SHALL chỉ thể hiện trang bị HV đã mua với người khác qua nhân vật HV đang mặc ở nơi 011 và 008 hiển thị nhân vật.
- AC-13.4: IF một yêu cầu xem hoặc thao tác chỉ tới lượt chơi, kết quả, giao dịch hay ví của HV khác, của workspace khác hoặc không tồn tại THEN THE SYSTEM SHALL không thực hiện và trả lời giống hệt nhau cho mọi trường hợp đó như A05 "Không tìm thấy nội dung bạn yêu cầu."
- AC-13.5: WHILE HV không thuộc lớp nào, đã bị gỡ khỏi mọi lớp hoặc mọi lớp của HV đã kết thúc THE SYSTEM SHALL giữ nguyên ví, giao dịch, kỷ lục, trang bị sở hữu và quyền dùng S22 – S24 của HV.

### REQ-14: Teacher sets Store prices — GV đặt giá Cửa hàng (T28)

<!-- Story: US-9 · Priority: P2 · Screens: T28, T23–T27 (016) · Thêm 2026-11-02 (V26-28) -->

- AC-14.1: WHEN GV chọn mục "Giá Cửa hàng" trong thanh điều hướng của Kho tự học THE SYSTEM SHALL mở T28 "Giá Cửa hàng" trong khung giao diện GV với mục "Kho tự học" trên thanh bên đang chọn, dòng "Giá áp dụng cho các lần mua sau khi lưu. Học viên đã mua giữ nguyên món đã mua." và danh sách mọi món của Cửa hàng xếp theo nhóm theo thứ tự tab của S24 (AC-9.1) và theo thứ tự danh mục (§7), mỗi dòng gồm hình món, tên món, nhóm, nhãn "Cao cấp" (nếu có), "Mặc định: {p} xu", ô "Giá (xu)" chứa giá hiện hành của workspace, nút "Lưu" và nút "Khôi phục giá mặc định".
- AC-14.2: THE SYSTEM SHALL giữ cho mỗi workspace đúng một giá cho mỗi món của Cửa hàng, trong đó giá của món mà GV chưa đặt giá riêng, đã đặt bằng giá mặc định hoặc đã khôi phục là giá mặc định hiện hành của danh mục (§7).
- AC-14.3: WHILE ô "Giá (xu)" của một dòng khác giá đã lưu của món THE SYSTEM SHALL bật nút "Lưu" của dòng đó và hiển thị nhãn "Chưa lưu", còn khi không khác thì tắt nút "Lưu" và không hiển thị nhãn đó.
- AC-14.4: WHEN GV chọn "Lưu" trên một dòng có giá là số nguyên từ 10 đến 100.000 THE SYSTEM SHALL lưu giá đó cho món trong workspace của GV, hiển thị "Đã lưu giá {tên món}: {p} xu." và áp dụng giá mới cho mọi lần mua của HV trong workspace từ lúc lưu (REQ-16).
- AC-14.5: IF GV chọn "Lưu" khi ô "Giá (xu)" trống, không phải số nguyên, nhỏ hơn 10 hoặc lớn hơn 100.000 THEN THE SYSTEM SHALL không lưu, giữ giá đã lưu của món, giữ giá trị GV đã nhập và hiển thị dưới ô "Giá phải là số nguyên từ 10 đến 100.000 xu."
- AC-14.6: IF GV lưu giá của một món mà giá đó đã được lưu thay đổi khác từ một cửa sổ hoặc thiết bị khác sau khi GV mở T28 THEN THE SYSTEM SHALL không ghi đè, giữ giá trị GV đang nhập và hiển thị "Giá của món này vừa được cập nhật lúc {HH:mm} ở một cửa sổ khác. Tải lại để xem giá mới nhất trước khi lưu." kèm nút "Tải lại".

### REQ-15: Price restore, limits and access on T28 — Khôi phục giá, giới hạn và quyền trên T28

<!-- Story: US-9, US-5 · Priority: P2 · Screens: T28, S01, A01, A05 · Thêm 2026-11-02 (V26-28) -->

- AC-15.1: WHEN GV chọn "Khôi phục giá mặc định" trên một dòng và xác nhận "Khôi phục giá mặc định {p} xu cho {tên món}?" THE SYSTEM SHALL đặt giá của món trong workspace về giá mặc định, hiển thị giá đó trong ô "Giá (xu)" cùng thông báo "Đã khôi phục giá mặc định cho {tên món}."
- AC-15.2: WHILE giá đã lưu của một món bằng giá mặc định THE SYSTEM SHALL tắt nút "Khôi phục giá mặc định" của dòng đó.
- AC-15.3: THE SYSTEM SHALL không cung cấp cho GV trên T28 hay bất kỳ màn hình nào cách thêm, xóa, ẩn, đổi tên, đổi hình hay đổi nhóm của món, tặng hoặc trừ xu, hay xem số dư, giao dịch, lượt chơi, kỷ lục, số lượt mua hoặc người sở hữu món của bất kỳ HV nào.
- AC-15.4: IF GV chuyển sang màn hình khác khi còn dòng có nhãn "Chưa lưu" trên T28 THEN THE SYSTEM SHALL hỏi "Có giá chưa lưu. Rời trang mà không lưu?" với nút "Ở lại" (mặc định, giữ giá đã nhập) và "Rời trang" (bỏ giá chưa lưu và chuyển màn hình).
- AC-15.5: IF tài khoản HV hoặc người chưa đăng nhập mở T28 (kể cả qua đường dẫn trực tiếp) THEN THE SYSTEM SHALL không hiển thị giá hay danh mục nào và chuyển HV đến S01 theo quy tắc định tuyến chung cho màn hình GV (V19-1), người chưa đăng nhập đến A01.
- AC-15.6: IF một yêu cầu xem hoặc đổi giá đến từ tài khoản HV, từ GV cho workspace không phải của mình, hoặc chỉ tới một món không có trong danh mục THEN THE SYSTEM SHALL không thực hiện và trả lời giống hệt như khi nội dung không tồn tại (A05 "Không tìm thấy nội dung bạn yêu cầu.").

### REQ-16: Workspace prices for HV — Giá của workspace áp dụng cho HV

<!-- Story: US-3, US-9 · Priority: P2 · Screens: S24, T28 · Thêm 2026-11-02 (V26-28) -->

- AC-16.1: THE SYSTEM SHALL hiển thị trên S24 (ô món, bảng chi tiết, hộp xác nhận) và trừ khi mua đúng giá hiện hành của món trong workspace của HV theo AC-14.2.
- AC-16.2: WHEN GV lưu hoặc khôi phục giá của một món THE SYSTEM SHALL hiển thị giá mới cho HV của workspace đó ở lần mở hoặc tải lại S24 kế tiếp, không đổi giá ở workspace khác và không thay đổi số dư, giao dịch đã có hay trang bị sở hữu của bất kỳ HV nào.
- AC-16.3: IF HV xác nhận mua với giá đang hiển thị khác giá hiện hành vì GV vừa đổi giá THEN THE SYSTEM SHALL không trừ xu, hiển thị thông báo của AC-10.7 và cập nhật giá của món trên ô và bảng chi tiết thành giá hiện hành.

## 6. Non-Functional Requirements

- NFR-1: Performance: S22 và S24 (kể cả hình các món của tab đang mở) hiển thị đầy đủ p95 ≤ 2 giây trên mạng 4G (≥ 10 Mbps) ở chiều rộng 360 px; phần 3D (nhân vật trên S22, mặc thử trên S24) hiển thị p95 ≤ 3 giây và phần còn lại của màn hình không chờ phần 3D.
- NFR-2: Performance: trên thiết bị tham chiếu (điện thoại Android tầm trung 4 GB RAM, Chrome bản hiện hành, mạng 4G ≥ 10 Mbps), từ lúc chọn "Chơi" tới khi bắt đầu đếm ngược p95 ≤ 5 giây ở lần chơi đầu và ≤ 2 giây ở các lần sau trên cùng thiết bị; dữ liệu tải thêm cho lần chơi đầu ≤ 3 MB sau nén.
- NFR-3: Performance: trong lượt 3D trên thiết bị tham chiếu, trung vị ≥ 30 khung hình/giây và phần trăm thứ 5 ≥ 24 khung hình/giây trong 5 phút chạy liên tục; nhân vật bắt đầu phản hồi vuốt hoặc phím p95 ≤ 100 ms; phát âm của câu hỏi dạng nghe bắt đầu p95 ≤ 500 ms sau khi biểu ngữ xuất hiện.
- NFR-4: Reliability: 100% lượt đã kết thúc có kết quả (không bị từ chối theo AC-7.6, AC-7.9 hay AC-7.11) được cộng đúng một lần trong ≤ 30 giây sau khi có mạng (thử với mất kết nối tới 60 phút, kể cả khi trình duyệt được mở lại trên cùng thiết bị trong vòng 24 giờ); trong kiểm thử 50 yêu cầu mua đồng thời của một HV, số dư không bao giờ âm và tổng xu bị trừ đúng bằng tổng giá các món được ghi sở hữu.
- NFR-5: Security: 100% kết quả và yêu cầu giả mạo trong bộ kiểm thử chống gian lận (lượt không do hệ thống bắt đầu, gửi lại kết quả đã cộng, câu đúng cho câu hỏi không được đưa ra, quá 2 đồng xu mỗi giây chạy, quá 60 phút, câu trả lời Chế độ đơn giản đến sớm hơn 1,5 giây (AC-7.9), kết quả đúng / sai do thiết bị tự khai trong Chế độ đơn giản (AC-12.8), vượt giới hạn ngày, mua với giá sửa tay hoặc món không tồn tại, số dư âm, đổi giá bởi HV hoặc bởi GV của workspace khác, giá ngoài 10–100.000) bị từ chối mà không thay đổi ví hay giá; mỗi HV tối đa 120 lần bắt đầu lượt trong 60 phút bất kỳ, lần thứ 121 bị từ chối theo AC-7.10.
- NFR-6: Accessibility: S22, S24, bảng "Kết thúc lượt", "Lịch sử xu" và Chế độ đơn giản đạt WCAG 2.1 AA (tương phản chữ ≥ 4,5:1), 100% thao tác dùng được bằng bàn phím với tiêu điểm nhìn thấy được và có tên đọc được bằng trình đọc màn hình; 100% chữ Hán và pinyin được đánh dấu là tiếng Trung; hình 3D là trang trí và mọi thông tin của nó (số mạng, xu, quãng đường, câu hỏi, đáp án) đều có ở dạng chữ đọc được.
- NFR-7: Usability: S22, S23, S24 dùng được ở chiều rộng 360–430 px cầm dọc và từ 1024 px bằng bàn phím, không có cuộn ngang ở 360–1920 px; vùng chạm ≥ 44×44 px; chữ Hán trên cổng và biểu ngữ cao ≥ 28 px và pinyin ≥ 18 px ở chiều rộng 360 px; đáp án trên ba cổng không che nhau.
- NFR-8: Privacy: 0 trường số dư, giao dịch, lượt chơi, kỷ lục hay trang bị sở hữu của một HV được gửi tới thiết bị của HV khác hoặc của GV, kiểm chứng bằng kiểm thử tự động bao phủ 100% màn hình S09, S10, S12, S22–S24, T01, T04, T11, T15, T23–T28 với ít nhất 2 HV có dữ liệu trò chơi ở ít nhất 2 workspace; 100% lần GV mở S22–S24 trong kiểm thử nhận A05.
- NFR-9: Observability: 100% lần bắt đầu lượt, kết thúc lượt, cộng xu, từ chối kết quả (kèm lý do), mua, từ chối mua (kèm lý do), lưu giá, khôi phục giá và từ chối lưu giá (kèm lý do) được ghi nhật ký có cấu trúc gồm thời điểm, mã người thực hiện, mã workspace, loại thao tác, món và số xu (nếu có), kết quả, không chứa họ tên hay email, truy vết được trong ≥ 90 ngày.
- NFR-10: Capacity: với 1.000 HV chơi đồng thời trên toàn hệ thống (tới 300 HV cùng một workspace), việc bắt đầu lượt p95 ≤ 1 giây, cộng xu khi kết thúc lượt p95 ≤ 2 giây và mua p95 ≤ 1 giây.
- NFR-11: Performance: T28 hiển thị đầy đủ 28 món kèm hình p95 ≤ 2 giây ở chiều rộng 1280 px trên kết nối ≥ 10 Mbps; lưu hoặc khôi phục một giá hoàn tất p95 ≤ 1 giây; T28 dùng được bằng bàn phím với mọi ô và nút có tên đọc được, không có cuộn ngang ở 1024–1920 px.

## 7. Key Entities

- **Ví xu (của một HV)** — số dư xu (số nguyên ≥ 0), số xu đã nhận từ lượt chơi trong ngày hiện tại (giờ Việt Nam). Đúng
  một ví mỗi HV, thuộc một workspace; chỉ HV đó thấy (REQ-8, REQ-13).
- **Giao dịch xu** — một lần cộng (lượt chơi, Chế độ đơn giản) hoặc trừ (mua món): thời điểm, loại, số xu, số dư sau giao
  dịch, lượt chơi hoặc món liên quan. Không sửa, không xóa (trừ khi tài khoản bị xóa — AC-11.5).
- **Lượt chơi** — một lần chơi do hệ thống bắt đầu cho một HV: chế độ (3D / Chế độ đơn giản), cấp HSK, thời điểm bắt đầu,
  các câu hỏi đã đưa ra (từ, dạng, đáp án), câu trả lời, số xu nhặt được, thời gian chạy thực tế, quãng đường, trạng
  thái (đang chơi / đã kết thúc / bỏ dở / bị từ chối), số xu được cộng. Câu hỏi lấy từ Mục từ vựng của 016 (AC-3.1).
- **Kỷ lục** — quãng đường dài nhất của một HV trong các lượt 3D đã kết thúc và được ghi nhận (không theo cấp).
- **Món (Cửa hàng)** — một trang bị có thể mua: nhóm (Nón, Áo, Quần / Váy, Bộ trang phục, Phụ kiện, Giày dép), hạng
  (thường / "Cao cấp"), tên, hình, **giá mặc định**, thứ tự. Là các món "phải mua" của danh mục nhân vật 011 §7; danh
  mục (món, nhóm, hạng, giá mặc định) **cố định, giống nhau cho mọi workspace**, chỉ đổi theo phiên bản sản phẩm. Giá
  mặc định (V26-28; GV đổi được cho workspace mình — REQ-14):

  | Nhóm | Món thường · giá mặc định (xu) | Món "Cao cấp" · giá mặc định (xu) |
  |------|--------------------------------|-----------------------------------|
  | Nón | Mũ lưỡi trai 150 · Mũ len 150 · Nơ cài tóc 150 · Mũ phù thủy 300 | Vương miện 2.000 · Nón lá 2.000 |
  | Áo | Áo sơ mi 200 · Áo hoodie 250 · Áo len 250 · Áo khoác 300 | — |
  | Quần / Váy | Quần dài 200 · Quần yếm 250 · Váy ngắn 200 · Váy xòe 250 | — |
  | Bộ trang phục (mới, thay cả áo và quần / váy — 011 §7) | — | Đầm búp bê xòe 4.000 · Áo dài Việt Nam 5.000 |
  | Phụ kiện (một món; cờ, kiếm, bằng là đồ cầm tay) | Kính tròn 150 · Ba lô 250 · Áo choàng 400 · Gậy phép thuật 500 · Đôi cánh 800 | Cờ Việt Nam 2.500 · Thanh kiếm 2.500 · Tấm bằng "HSK9" 5.000 |
  | Giày dép | Dép xăng-đan 100 · Dép lê 100 · Giày da 200 · Bốt 250 | — |

  28 món: 21 món thường (tổng 5.400 xu, khoảng 18 ngày chơi đạt giới hạn 300 xu) và 7 món "Cao cấp" (tổng 23.000 xu,
  khoảng 77 ngày). Lý do giá Cao cấp: món Cao cấp rẻ nhất (2.000 xu) gấp 2,5 lần món thường đắt nhất (Đôi cánh 800) và
  cần ≥ 7 ngày chơi đạt giới hạn; món đắt nhất (Áo dài Việt Nam, Tấm bằng "HSK9", 5.000 xu) cần ≈ 17 ngày — "phải chơi
  nhiều" như người dùng yêu cầu mà vẫn đạt được trong vài tuần. Thứ tự trong mỗi tab: món thường theo bảng, rồi món Cao
  cấp theo bảng. Mua một món áo, quần / váy hoặc bộ trang phục là mở khóa món đó với cả 8 màu của 011; đổi màu miễn phí
  trong hộp "Nhân vật của tôi" (V26-28). Trang phục cơ bản (Áo phông, Quần short, Giày thể thao, Nón "Không", Bộ trang
  phục "Không", Phụ kiện "Không"), nhân vật gốc, màu da, tóc và màu tóc là miễn phí và không có trong Cửa hàng (011 §7).
- **Giá của workspace** — (V26-28) giá xu hiện hành của một món trong một workspace: giá GV đặt (số nguyên 10 – 100.000)
  hoặc giá mặc định khi GV chưa đặt giá riêng (AC-14.2); thời điểm cập nhật dùng cho cảnh báo sửa đồng thời (AC-14.6).
  Đúng một giá mỗi món mỗi workspace; chỉ GV chủ workspace đổi được; mọi HV của workspace mua theo giá này (REQ-16).
- **Trang bị sở hữu** — quan hệ HV ↔ Món: món, thời điểm sở hữu, nguồn ("Mua" theo REQ-10 hoặc "Quà chuyển đổi" theo
  011 REQ-19). Mỗi món tối đa một lần mỗi HV; vĩnh viễn (AC-11.1). 011 đọc danh sách này để hiển thị "Trang bị của tôi".
- Tham chiếu (không thuộc module này): nhân vật chibi, nhân vật mặc định, danh mục nhân vật, quy tắc mặc "Bộ trang phục"
  và hộp "Nhân vật của tôi" (011); Mục từ vựng và trạng thái "Đã xuất bản", thanh điều hướng Kho tự học (016); tài khoản
  HV, kích hoạt, khóa, xóa (001); trang Tự học S13 (012).

## 8. Edge Cases & Error Handling

- HV chưa từng lưu nhân vật: chạy bằng nhân vật mặc định của 011 (AC-4.1); mặc thử ở Cửa hàng trên nhân vật mặc định
  (AC-9.3).
- Cấp HSK có đúng 10 từ "Đã xuất bản": chơi được; có 9: "Chưa đủ từ", không chọn được (AC-2.2). Lượt dài hơn số từ của
  cấp: mọi từ được hỏi một lần rồi mới lặp (AC-3.4).
- Cấp có từ nhưng không đủ 2 đáp án nhiễu khác Chữ Hán và khác Pinyin: không xảy ra khi cấp có ≥ 10 từ khác nhau theo 016
  (Chữ Hán + Pinyin duy nhất trong kho); nếu nhiều từ trùng pinyin không dấu, đáp án nhiễu vẫn khác nhau theo dấu thanh
  (AC-3.3).
- Từ có nghĩa rất dài: biểu ngữ "Chọn chữ Hán của: …" rút gọn bằng "…" trên một hai dòng, đầy đủ ở "Ôn lại từ trong lượt"
  (AC-6.6, NFR-7).
- GV lưu trữ từ đang được hỏi giữa lượt: lượt vẫn dùng nội dung cũ (AC-3.6); lượt sau không hỏi từ đó.
- Âm thanh bị tắt hoặc trình duyệt chặn tự phát âm thanh: không có câu dạng nghe (AC-3.5); âm thanh không tải kịp: câu
  được đổi sang dạng "Nghĩa → Chữ Hán" (AC-5.6).
- Ứng dụng bị chuyển nền, có cuộc gọi đến, khóa màn hình giữa lượt: tự tạm dừng (AC-6.1); quay lại thấy bảng "Tạm dừng".
- Đóng thẻ hay tắt trình duyệt giữa lượt: lượt bỏ dở, không xu, không kỷ lục (AC-6.7). Mất mạng khi đang chạy: lượt chạy
  tiếp; kết quả được gửi khi kết thúc hoặc khi có mạng lại (AC-7.7).
- Lượt kết thúc lúc 23:59:50 và kết quả tới lúc 00:00:20 hôm sau: tính vào ngày kết thúc lượt (AC-7.2).
- Kết quả gửi lại sau 24 giờ ngoại tuyến: không còn được gửi; HV không được cộng (AC-7.7).
- (V26-32) Lượt tạm dừng rất lâu (khóa máy hay chuyển ứng dụng mà không đóng thẻ, ví dụ bắt đầu 20:00 rồi để tới tối hôm
  sau): spec không giới hạn thời gian tạm dừng, lượt vẫn "Tiếp tục" được (AC-6.2) và kết thúc bình thường; nếu hệ thống nhận
  kết quả **quá 25 giờ sau khi lượt bắt đầu** thì lượt không được ghi nhận — 0 xu, kỷ lục không đổi, "Không ghi nhận được
  kết quả lượt chơi này." trên bảng "Kết thúc lượt", lý do được ghi nhật ký (AC-7.11) — kể cả khi kết quả đến trong 24 giờ
  sau khi lượt kết thúc (AC-7.7). Kết quả đến đúng 25 giờ: vẫn được xét như thường. Cả hai mốc đo bằng thời gian của hệ
  thống (lúc bắt đầu lượt và lúc nhận kết quả), không theo đồng hồ thiết bị.
- Chơi trên hai thiết bị cùng lúc: mỗi lượt được cộng riêng, giới hạn ngày tính chung (AC-7.2); số dư đúng trên cả hai ở
  lần mở kế tiếp (AC-8.3).
- Đã đạt giới hạn ngày giữa lượt: lượt vẫn chạy và đếm xu; bảng kết quả ghi rõ phần được cộng (AC-7.3).
- Bấm "Mua" liên tục hoặc mạng chập chờn khi mua: trừ xu nhiều nhất một lần (AC-10.8); thất bại: không trừ (AC-10.9).
- Số dư đổi ở thiết bị khác khi đang mở hộp xác nhận mua: yêu cầu bị từ chối nếu không đủ (AC-10.5).
- Mua xong nhưng chưa mặc: nhân vật trên S09, S10 và trong trò chơi không đổi cho tới khi HV lưu trong "Nhân vật của tôi"
  (AC-9.4, 011).
- Mặc thử món trên S24 khi nhân vật đang mặc món khác cùng nhóm: hình mặc thử thay món cùng nhóm; mặc thử "Áo dài Việt
  Nam" hay "Đầm búp bê xòe" thay cả áo và quần / váy; không lưu (AC-9.3, AC-9.4).
- (V26-28) GV đổi giá khi HV đang mở hộp xác nhận mua: lần mua bị từ chối, giá trên Cửa hàng được cập nhật, HV xác nhận
  lại với giá mới (AC-16.3, AC-10.7).
- GV hạ giá sau khi HV đã mua: không hoàn xu; GV tăng giá: món HV đã mua vẫn của HV (AC-16.2, AC-11.1).
- GV đặt món thường đắt hơn món Cao cấp (ví dụ Ba lô 10.000 xu): được phép; nhãn "Cao cấp" và thứ tự hiển thị theo danh
  mục không đổi (AC-9.6).
- GV đặt giá 10 hoặc 100.000: được lưu; 9, 100.001, 12,5, "abc" hay để trống: "Giá phải là số nguyên từ 10 đến 100.000
  xu." (AC-14.4, AC-14.5).
- GV mở T28 ở hai thẻ và lưu cùng một món: thẻ lưu sau nhận cảnh báo "vừa được cập nhật lúc …", không ghi đè (AC-14.6).
  Hai món khác nhau từ hai thẻ: cả hai đều được lưu.
- GV đặt giá bằng đúng giá mặc định: coi như dùng giá mặc định; "Khôi phục giá mặc định" tắt (AC-14.2, AC-15.2).
- Bản sản phẩm sau đổi giá mặc định của một món: workspace chưa đặt giá riêng dùng giá mặc định mới; workspace đã đặt giá
  riêng giữ giá của mình (AC-14.2).
- HV mở T28 bằng đường dẫn: về S01 (AC-15.5). GV của workspace khác gửi yêu cầu đổi giá: như không tồn tại (AC-15.6).
- HV bị khóa: không đăng nhập được (001); dữ liệu trò chơi giữ nguyên (AC-11.4). HV bị xóa: dữ liệu trò chơi bị xóa trong
  24 giờ (AC-11.5).
- Thiết bị không có 3D: chỉ Chế độ đơn giản (AC-12.5). Thiết bị yếu: đề nghị chuyển chế độ (AC-12.7). Giảm chuyển động:
  vẫn chơi 3D được nếu HV chọn (AC-12.6).
- Kết quả bị sửa tay (xu quá lớn, câu không có trong lượt, gửi lại): từ chối toàn bộ (AC-7.6, NFR-5).
- (V26-31) Chế độ đơn giản bằng script hay bấm liên tục: đáp án đúng chỉ được biết sau khi trả lời (AC-12.8); một câu trả
  lời đến sớm hơn 1,5 giây sau khi lượt bắt đầu hoặc sau câu trả lời trước → lượt vẫn chạy tiếp tới hết bình thường,
  nhưng khi kết thúc không được cộng xu nào: "Không ghi nhận được kết quả lượt chơi này." (AC-7.9). Câu trả lời đến đúng
  1,5 giây: hợp lệ. Thời gian được đo khi hệ thống nhận câu trả lời, nên mạng chậm chỉ làm khoảng cách dài thêm, không làm
  HV thật bị từ chối.
- (V26-31) Mất mạng khi đang ở Chế độ đơn giản: câu đang hiển thị chờ "Thử lại", không câu nào được đánh dấu đúng / sai
  trên thiết bị (AC-12.9); bỏ đi (đóng thẻ) thì lượt bỏ dở như AC-6.7.
- (V26-31) HV (hoặc script) bắt đầu lượt thứ 121 trong 60 phút: không bắt đầu, "Bạn đã bắt đầu quá nhiều lượt trong một
  giờ. Vui lòng thử lại sau." trên S22, bảng "Kết thúc lượt" ("Chơi lại") hay bảng chạy chậm ("Chuyển sang Chế độ đơn
  giản") (AC-7.10); lượt đang chơi không bị ảnh hưởng; bắt đầu lại được khi lần bắt đầu cũ nhất ra khỏi cửa sổ 60 phút.
- (V26-31) Chạy qua cổng sai ngay sau khi va chướng ngại (trong 2 giây không trừ mạng do va chạm của AC-4.6): **vẫn trừ 1
  mạng** — 2 giây đó chỉ miễn va chạm với chướng ngại, không miễn câu trả lời sai (AC-5.4). Nếu đó là mạng cuối, lượt kết
  thúc (AC-4.7).
- (V26-31) GV lưu giá mới đúng cùng khoảnh khắc (cùng mili-giây) HV xác nhận mua món đó: lần mua có thể được tính theo giá
  cũ hoặc giá mới — **chấp nhận**; HV luôn bị trừ đúng giá đã thấy trong hộp xác nhận, hoặc bị từ chối theo AC-16.3; mọi
  yêu cầu mua đến sau khi GV thấy "Đã lưu giá …" được so với giá mới (AC-16.1, AC-16.3).
- GV mở S22, S23, S24 bằng đường dẫn: A05 (AC-1.4). HV mở đường dẫn tới lượt hay giao dịch của người khác: A05 (AC-13.4).

## 9. Out of Scope

- GV thêm, xóa, ẩn, đổi tên, đổi hình hay đổi nhóm món; GV tạo món riêng; giảm giá theo thời gian, khuyến mãi, giá riêng
  cho từng HV hay từng lớp (GV chỉ đặt một giá mỗi món cho cả workspace — REQ-14).
- GV tặng / trừ xu, xem xu, giao dịch, lượt chơi, kỷ lục hay món của HV; thống kê bán hàng của Cửa hàng cho GV.
- Lịch sử thay đổi giá hiển thị trên T28 (thay đổi giá chỉ được ghi nhật ký — NFR-9); thông báo cho HV khi giá đổi.
- Bảng xếp hạng trò chơi, thi đua giữa HV, chia sẻ kỷ lục, chơi nhiều người, bạn bè, quà tặng.
- Nạp xu bằng tiền thật, mua hàng trong ứng dụng, quảng cáo, gói trả phí, xu từ việc làm bài tập / bài thi / ôn tập 012.
- Hồi sinh (revive), vật phẩm tăng sức mạnh (nam châm, nhân đôi xu), nhiệm vụ hằng ngày, chuỗi ngày chơi, thành tích,
  huy hiệu, sự kiện theo mùa.
- Nhiều thế giới / bản đồ / nhân vật NPC; cốt truyện; chọn tốc độ; chế độ ngang màn hình riêng.
- Câu hỏi ngoài từ vựng của Kho tự học (ngữ pháp, câu, chữ viết tay, phát âm của HV); dạng câu "Chữ Hán → Nghĩa" trên
  cổng 3D; dùng nội dung bài học của lớp (004/005).
- Kết quả trò chơi ảnh hưởng lịch ôn SRS, từ khó hay bộ từ của 012.
- Hoàn tiền, bán lại, đổi, tặng trang bị; trang bị có thời hạn; món chỉ dành cho Nam hoặc Nữ; món "Tấm bằng HSK9" gắn
  với kết quả thi HSK thật (đây là trang bị trang trí, mua bằng xu như mọi món).
- Tải lên hình món của riêng HV hay GV; nhân vật hay món do AI tạo.
- Chế độ chơi ngoại tuyến hoàn toàn (lượt phải được hệ thống bắt đầu khi có mạng).

## 10. Assumptions & Dependencies

Quyết định của stakeholder được dùng: D1 (workspace riêng của mỗi GV), V14-1 / V15 (Tự học chỉ cho HV, không cần lớp,
riêng tư, không vào xếp hạng hay dashboard; GV quản lý nội dung trong "Kho tự học"), V19-1 (HV mở màn hình GV → S01),
V26-19 (nhân vật chibi tùy chỉnh của 011), **V26-25** (2026-11-02: module 017 sở hữu trò chơi, xu, Cửa hàng và trang bị
sở hữu; 011 S10 chỉ hiển thị nhân vật, hộp "Nhân vật của tôi" để mặc trang bị; trò chơi thuộc Tự học, nội dung từ Kho tự
học 016), **V26-28** (2026-11-02: đóng mọi câu hỏi mở; hạng "Cao cấp" và nhóm "Bộ trang phục"; GV đặt giá trên T28), V26-29
(012, 016 nhận phần của 017; 001 không đổi), **V26-31** (2026-11-02: sau `/sdd-analyze` — Chế độ đơn giản chấm ở hệ
thống và ≥ 1,5 giây mỗi câu, thông báo quá 120 lượt mỗi giờ, thứ tự phát hành sau 012 + 016), **V26-32** (2026-11-02:
kết quả đến quá 25 giờ sau khi lượt bắt đầu không được ghi nhận).

Giả định (ghi ở §12): trò chơi chạy vô tận ba làn theo kiểu Talking Tom Gold Run; 3 mạng; Chế độ đơn giản 10 câu; lượt
bỏ dở không được cộng; kết quả ngoại tuyến được giữ 24 giờ; giá mặc định và khoảng giá 10 – 100.000; T28 nằm trong khu
Kho tự học; giờ Việt Nam.

Phụ thuộc module:

- **001** — tài khoản HV (kích hoạt, khóa, xóa → xóa dữ liệu trò chơi trong 24 giờ), định tuyến theo vai trò, A01, A05.
  **001 không đổi** (V26-29; thay yêu cầu "Cần 001 bổ sung" của V26-25 / V26-28): 017 tự sở hữu định tuyến và việc dọn dữ
  liệu của mình bằng các AC riêng — AC-1.3 (chưa đăng nhập → A01 kèm đường quay lại), AC-1.4 (GV mở S22–S24 → A05),
  AC-15.5 (HV mở T28 → S01, chưa đăng nhập → A01), AC-11.5 (xóa dữ liệu trò chơi trong 24 giờ khi HV bị xóa) — trên nền
  quy tắc chung của 001 (AC-5.5, AC-13.2, AC-16.3).
- **011** — nhân vật chibi (đã lưu hoặc mặc định), danh mục nhân vật (gồm "Bộ trang phục" và món Cao cấp, V26-28) và hộp
  "Nhân vật của tôi" (011 REQ-16 – REQ-19): 017 vẽ nhân vật của HV trên S22, S23 và mặc thử trên S24 theo đúng cách 011
  vẽ; 011 chỉ cho mặc món HV sở hữu theo 017 (AC-11.2) và mở hộp "Nhân vật của tôi" khi 017 chuyển tới (AC-10.3).
- **012** — trang Tự học S13. **Đã có ở 012 (V26-29):** AC-2.1 (S13 có năm thẻ, "Trò chơi" sau "Thi thử HSK"), AC-2.4
  (thẻ "Trò chơi" mở S22), AC-2.8 ("cả năm thẻ"), AC-2.9 (S13 không có số xu hay kỷ lục — giữ AC-1.5).
- **016** — Mục từ vựng "Đã xuất bản" theo cấp (Chữ Hán, Pinyin, Nghĩa tiếng Việt thứ tự, Âm thanh phát âm) của Kho tự
  học của workspace. **Đã có ở 016 (V26-29):** 017 là module đọc nội dung kho (cùng quy tắc với 012: chỉ "Đã xuất bản",
  thay đổi áp dụng cho lượt sau — AC-3.6); 016 AC-1.1: thanh điều hướng của Kho tự học có mục thứ sáu **"Giá Cửa hàng"
  (T28)** sau "Chữ Hán & bộ thủ" (AC-14.1).
- **Thứ tự phát hành (V26-31, theo người dùng):** 011 + 017 được xây dựng và QA trước, dùng bộ từ vựng thay thế của môi
  trường dev / test (012 và 016 còn `draft`); AC-1.1, AC-1.5 (thẻ "Trò chơi" trên S13 — 012) và lối vào T28 từ thanh
  điều hướng T23–T27 trong AC-14.1 (016) được kiểm chứng khi 012 / 016 được xây dựng (cho tới khi đó các ca kiểm thử này
  ghi "chờ 012" / "chờ 016"); 017 chỉ chuyển `verified` và lên production sau khi 012 và 016 đã được xây dựng — trên
  production HV không có lối vào S22 và trò chơi không có từ vựng thật cho tới lúc đó. Không AC nào đổi vì thứ tự này.
- **008** — S09 vẽ nhân vật đã lưu (có thể mặc món đã mua, kể cả món Cao cấp và Bộ trang phục); không đọc xu, giá hay
  lượt chơi (AC-13.2). Thay đổi cần ở 008 (màu da, nhóm "Bộ trang phục", 7 món Cao cấp mới) ghi ở §10 của 011.
- **009, 003, 005, 006** — không phụ thuộc; dữ liệu trò chơi không vào tiến độ, điểm hay dashboard.
- Hình 3D và trò chơi là phần khó quan sát bằng công cụ kiểm thử: kế hoạch (plan) phải nêu cách QA đọc được trạng thái
  lượt (số mạng, xu, câu hỏi, đáp án dưới dạng chữ — NFR-6) và cách lái lượt chơi có thể lặp lại khi kiểm thử. Prototype
  `specs/screen-flow-design.html` **chưa có S22, S23, S24, T28** (và chưa có hộp "Nhân vật của tôi" mới của 011); khi
  lệch, spec này là chuẩn. Mã màn hình S21 không dùng vì đã được dùng rồi bỏ ở V26-20 / V26-23 (008, 011); T28 là mã
  T kế tiếp còn trống (T19 đã có trong spec 002 / 009 / 010).

## 11. Open Questions

Không còn câu hỏi mở (2026-11-02). V26-31 và V26-32 không mở câu hỏi mới (quyết định của người dùng cho các phát hiện
của `/sdd-analyze`; chi tiết còn lại là giả định ở §12 Session 2026-11-02 (V26-31) và (V26-32)). Q-1 – Q-5 được người dùng trả lời và
đóng ở §12 Session 2026-11-02:

- Q-1 (AC-3.2, AC-5.4) đã đóng: ba dạng câu hỏi; trả lời sai mất 1 mạng (đề xuất được chấp nhận).
- Q-2 (AC-7.1, AC-7.2) đã đóng: 1 xu mỗi đồng xu, 5 xu mỗi câu đúng, tối đa 300 xu mỗi ngày giờ Việt Nam (đề xuất được chấp nhận).
- Q-3 (AC-9.2, §7) đã đóng: 21 món thường theo giá đề xuất, cộng hạng "Cao cấp" 7 món 2.000 – 5.000 xu và nhóm "Bộ trang phục" (người dùng).
- Q-4 (§3) đã đóng: GV đặt giá xu của từng món cho workspace trên T28; danh mục món vẫn cố định chung; GV không tặng / trừ xu, không thấy dữ liệu của HV (người dùng, thay đề xuất).
- Q-5 (§7; 011 AC-16.5) đã đóng: mua áo, quần / váy hoặc bộ trang phục mở khóa cả 8 màu, đổi màu miễn phí (đề xuất được chấp nhận).

## 12. Clarifications Log

### Session 2026-11-02 (V26-25 tạo module)

Yêu cầu của stakeholder (canh, 2026-11-02, nguyên văn): "Tôi muốn phát triển thêm tính năng mới cho học viên là Trò chơi
game. Trò chơi này sẽ là trò chơi 3D và khai thác dùng các nhân vật chibi của học viên. Và trò chơi sẽ liên quan đến
tiếng trung. Tức là chơi game => practice tiếng trung => sẽ được cộng xu khi chơi, giống như game talking tom gold run.
Từ các xu này học viên có thể unlock thêm trang phục, trang bị để setting nhân chibi bên cá nhân. Và bên cá nhân khi vào
chỉ có nhân vật chibi base nam/nữ, màu da, tóc. Còn các trang bị phải vào store mua bằng xu khi chơi game. Và bên trang
cá nhân sẽ có button là nhân vật của tôi. Bấm vào sẽ mở modal xuất hiện gồm các trang bị, phụ kiện của mình mua bên dưới
và góc trên là nhân vật chibi 3d, và sẽ click vào từng ô trang bị để mặc cho nhân vật. Và nhân vật có chuyển động. Và
bên ngoài giao diện trang cá nhân vẫn giữ nhân vật chibi gốc phải, nhưng chỉ là nhân vật 3d có chuyển động, nhưng k có
setting." Phiên không hỏi trực tiếp được stakeholder: năm câu hỏi ảnh hưởng lớn nhất để ở §11; các điểm còn lại là giả
định dưới đây. Quyết định V26-25 trong `docs/steering/decisions.md`.

- Q: Module nào sở hữu trò chơi, xu, Cửa hàng và trang bị? → A: Module mới 017; 011 được sửa (không thay): S10 chỉ hiển thị nhân vật, nút "Nhân vật của tôi" mở hộp mặc trang bị; chỉ nhân vật gốc, màu da, tóc miễn phí (source: stakeholder — D1 của V26-25, qua orchestrator)
- Q: Trò chơi thuộc khu nào, ai dùng, ai thấy? → A: Khu Tự học (như 012–015), mọi HV đã kích hoạt của workspace, không cần lớp; xu, trang bị, lượt chơi riêng tư, không hiện cho GV, không vào 008 / 009; nội dung từ Kho tự học 016 (REQ-1, REQ-13) (source: stakeholder — D2 của V26-25, qua orchestrator)
- Q: "Giống talking tom gold run" nghĩa là gì? → A: Chạy vô tận 3D, ba làn, nhân vật tự chạy, vuốt để đổi làn / nhảy / cúi, nhặt đồng xu, né chướng ngại, tốc độ tăng dần, 3 mạng (REQ-4) (source: assumption — cơ chế cốt lõi của thể loại; bỏ hồi sinh, tăng sức mạnh, nhiệm vụ để giữ phạm vi nhỏ (§9); số mạng 3 thay cho "chạm là thua" để HV có thời gian trả lời câu hỏi)
- Q: Tiếng Trung xuất hiện trong lượt chạy thế nào? → A: Câu hỏi định kỳ (đầu tiên sau 10 giây, sau đó mỗi 20 giây) với biểu ngữ và 3 cổng đáp án chắn ba làn; chạy qua cổng là trả lời (REQ-5); dạng câu và hình phạt khi sai: Q-1 (source: assumption — "chơi game => practice tiếng trung" cần câu trả lời là một phần của việc chạy; ba cổng khớp ba làn)
- Q: Lấy từ nào? → A: Mục từ vựng "Đã xuất bản" của cấp HSK HV chọn trong Kho tự học của workspace; nghĩa tiếng Việt đầu tiên; cần ≥ 10 từ mỗi cấp; không lặp từ trước khi hết từ (REQ-3) (source: assumption — 016 có Chữ Hán, Pinyin, Nghĩa, Âm thanh cho mọi mục từ; HV chọn cấp giống S14 của 012; 10 từ đủ cho 2 đáp án nhiễu và một lượt ngắn)
- Q: Lượt chơi có ảnh hưởng SRS (012) không? → A: Không (§9) (source: assumption — tránh làm sai lịch ôn bằng câu trả lời đoán trong lúc chạy; có thể thêm ở đợt sau)
- Q: Xu được cộng khi nào, chống cày thế nào? → A: Cộng một lần khi lượt kết thúc; chỉ câu hỏi do hệ thống đưa ra; tối đa 2 đồng xu mỗi giây chạy; lượt > 60 phút bị từ chối; giới hạn ngày (Q-2); lượt bỏ dở (đóng thẻ) không cộng; kết quả mất mạng giữ 24 giờ (REQ-7) (source: assumption — Hiến chương V: kiểm tra mọi dữ liệu vào; phương án thận trọng nhất với ví xu)
- Q: Ví bắt đầu bao nhiêu xu? → A: 0 xu (AC-8.1) (source: assumption — không có quà chào mừng trong yêu cầu; quà chuyển đổi cho nhân vật cũ thuộc 011 Q-3)
- Q: Cửa hàng bán gì, có mặc thử không? → A: Các món có thể mua của danh mục nhân vật 011 theo nhóm; xem chi tiết có mặc thử trên nhân vật của HV, không lưu (REQ-9; giá: Q-3) (source: assumption — HV cần thấy món trên nhân vật của mình trước khi tiêu xu)
- Q: Mua xong có tự mặc không? → A: Không; "Mặc ngay" mở S10 với hộp "Nhân vật của tôi" (AC-10.3) (source: assumption — 011 giữ quy tắc "chỉ lưu khi HV bấm Lưu"; tránh đổi nhân vật trên S09 ngoài ý muốn)
- Q: Hoàn tiền, bán lại, tặng? → A: Không (AC-11.3) (source: assumption — đơn giản, tránh gian lận giữa tài khoản)
- Q: Thiết bị yếu, không có 3D, giảm chuyển động, trình đọc màn hình? → A: Chế độ đơn giản 10 câu bằng nút, cộng xu chỉ từ câu đúng, cùng giới hạn ngày; không có 3D → chỉ Chế độ đơn giản; giảm chuyển động → gợi ý nhưng vẫn cho chơi 3D; dưới 20 khung hình/giây trong 5 giây → đề nghị chuyển (REQ-12) (source: assumption — giống cách S09 / S10 xử lý thiếu 3D (V26-12, V26-19); không loại HV nào khỏi việc kiếm xu)
- Q: Màn hình mới nào? → A: S22 "Trò chơi", S23 "Lượt chơi" (3D và Chế độ đơn giản, kèm bảng "Kết thúc lượt"), S24 "Cửa hàng"; "Lịch sử xu" và "Cách chơi" là bảng trên S22 (source: assumption — số S kế tiếp còn trống; bỏ qua S21 vì 008 / 011 ghi "không có S21" sau V26-23)

### Session 2026-11-02

Trả lời của người dùng (canh, 2026-11-02, qua orchestrator): A1 "Về spec thì bạn cứ làm cảm thấy tốt nhất" → chấp nhận
đề xuất cho mọi câu hỏi mở, trừ chỗ A2 / A3 thay; A2 thêm các món đắt nhất Cửa hàng "Áo dài Việt Nam, Nón lá, phụ kiện cầm
cây cờ Việt Nam, tấm bằng có chữ "HSK9", Thanh kiếm, Đầm búp bê xòe, Vương miện"; A3 "GV có thể setting giá xu của các
món trong Cửa hàng". Các điểm còn lại được chọn theo phương án khuyến nghị và ghi là giả định để người duyệt xem lại.
Đóng Q-1 – Q-5; sửa AC-3.2, AC-5.4, AC-7.1, AC-9.1 – AC-9.3, AC-7.8, AC-13.2, NFR-1, NFR-5, NFR-8, NFR-9; thêm US-9, AC-9.6,
REQ-14 (AC-14.1 – AC-14.6), REQ-15 (AC-15.1 – AC-15.6), REQ-16 (AC-16.1 – AC-16.3), NFR-11; §1 – §3, §7 – §11 cập nhật.
Không đánh số lại; không AC nào bị bỏ. Quyết định V26-28 trong `docs/steering/decisions.md`.

- Q: Q-1 — dạng câu hỏi và hình phạt khi sai? → A: Ba dạng "Nghĩa → Chữ Hán", "Chữ Hán → Pinyin", "Nghe → Chữ Hán"; chạy qua cổng sai mất 1 mạng (AC-3.2, AC-5.4) (source: user: chấp nhận đề xuất)
- Q: Q-2 — mức xu và giới hạn? → A: 1 xu mỗi đồng xu, 5 xu mỗi câu đúng, tối đa 300 xu mỗi HV mỗi ngày giờ Việt Nam (AC-7.1, AC-7.2) (source: user: chấp nhận đề xuất)
- Q: Q-3 — danh sách và giá món? → A: 21 món thường giữ giá đề xuất (100 – 800 xu); thêm hạng "Cao cấp" 7 món đắt nhất: Vương miện 2.000 (chuyển từ món thường), Nón lá 2.000, Cờ Việt Nam 2.500, Thanh kiếm 2.500, Đầm búp bê xòe 4.000, Áo dài Việt Nam 5.000, Tấm bằng "HSK9" 5.000 (§7, AC-9.6) (source: user — A2 "các món đắt nhất … phải chơi nhiều"; giá cụ thể: assumption — Cao cấp rẻ nhất gấp 2,5 lần món thường đắt nhất và cần ≥ 7 ngày chơi đạt giới hạn 300 xu; đắt nhất ≈ 17 ngày; tổng 7 món ≈ 77 ngày, là mục tiêu dài hạn nhưng đạt được)
- Q: Món Cao cấp thuộc nhóm nào, mặc thế nào? → A: Nón lá, Vương miện → "Nón"; Cờ Việt Nam, Thanh kiếm, Tấm bằng "HSK9" → "Phụ kiện" (đồ cầm tay, vẫn chỉ một phụ kiện); Áo dài Việt Nam, Đầm búp bê xòe → nhóm mới **"Bộ trang phục"** thay cả áo và quần / váy (quy tắc mặc ở 011 AC-16.20, AC-16.21); Cửa hàng có tab "Bộ trang phục" (AC-9.1) (source: assumption — áo dài và đầm là trang phục liền thân, không thể mặc chung với quần / váy riêng; một nhóm riêng giữ quy tắc "một món mỗi nhóm" dễ hiểu và dễ kiểm thử)
- Q: Màu của món Cao cấp? → A: Bộ trang phục có bảng 8 màu như áo, quần / váy (theo Q-5); Nón lá, Vương miện, Cờ Việt Nam (nền đỏ sao vàng), Thanh kiếm, Tấm bằng "HSK9" có màu cố định của món (source: assumption — giữ quy tắc màu hiện có của 011: chỉ trang phục may mặc có bảng màu; cờ Việt Nam phải đúng màu)
- Q: "Tấm bằng HSK9" có đòi hỏi HV đạt HSK 9 thật? → A: Không; là trang bị trang trí mua bằng xu như mọi món (§9) (source: assumption — hệ thống không có kết quả thi HSK chính thức; "phải chơi nhiều" đã thể hiện qua giá cao nhất)
- Q: Thứ tự món trong tab và nhãn? → A: Món thường trước, món Cao cấp sau; nhãn "Cao cấp" trên ô và bảng chi tiết, giữ nguyên dù GV đổi giá (AC-9.6) (source: assumption — hạng là thuộc tính của danh mục, giá là của workspace)
- Q: Q-4 — GV có quản lý Cửa hàng? → A: Có, nhưng chỉ **giá**: mỗi workspace có giá riêng cho từng món, khởi đầu bằng giá mặc định; GV đổi trên T28 "Giá Cửa hàng"; giá mới chỉ áp dụng cho lần mua sau (REQ-14 – REQ-16) (source: user — A3, thay đề xuất "cố định, không có màn hình GV")
- Q: Màn hình đặt giá ở đâu, mã gì? → A: T28 "Giá Cửa hàng", mục thứ sáu trong thanh điều hướng của Kho tự học (sau "Chữ Hán & bộ thủ"); chưa có trong prototype (AC-14.1, §10) (source: assumption — T28 là mã T kế tiếp còn trống (T19 đã có trong spec 002 / 009 / 010); GV quản lý mọi thứ của Tự học trong "Kho tự học" (V15), không thêm mục mới trên thanh bên)
- Q: Khoảng giá và cách nhập? → A: Số nguyên 10 – 100.000 xu; lưu từng món ("Lưu" theo dòng, nhãn "Chưa lưu"); sai → "Giá phải là số nguyên từ 10 đến 100.000 xu." (AC-14.3 – AC-14.5) (source: user — A3 gợi ý "10–100 000 xu"; lưu theo dòng: assumption — cùng kiểu "lưu từng mục" của T07 và Kho tự học; tránh lưu nhầm cả danh sách)
- Q: Hai cửa sổ cùng sửa giá một món? → A: Lần lưu sau không ghi đè, giữ giá đang nhập, báo "vừa được cập nhật lúc {HH:mm} ở một cửa sổ khác" + "Tải lại" (AC-14.6) (source: assumption — cùng câu chữ và hành vi của 016 AC-1.5; quy tắc sửa đồng thời của dự án)
- Q: Khôi phục giá mặc định và đổi giá mặc định ở bản sau? → A: "Khôi phục giá mặc định" theo từng món, có xác nhận, tắt khi giá đang bằng mặc định; món GV chưa đặt giá riêng (hoặc đặt bằng mặc định) đi theo giá mặc định hiện hành, kể cả khi bản sau đổi giá mặc định (AC-14.2, AC-15.1, AC-15.2) (source: assumption — GV không phải theo dõi giá mặc định; không có nút "khôi phục tất cả" để tránh mất nhiều giá cùng lúc)
- Q: Đổi giá ảnh hưởng gì tới HV? → A: Chỉ lần mua sau; không hoàn hay thu thêm xu, món đã mua giữ nguyên; HV đang mở hộp xác nhận với giá cũ bị từ chối theo AC-10.7 và thấy giá mới ngay (AC-16.2, AC-16.3); không gửi thông báo cho HV (§9) (source: user — A3 "giá áp dụng cho lần mua sau"; không thông báo: assumption — giữ phạm vi nhỏ)
- Q: GV có thêm / bỏ món, tặng / trừ xu, xem dữ liệu HV? → A: Không (AC-15.3, AC-7.8, AC-13.2) (source: user — A3; riêng tư Tự học theo V15 và D2 của V26-25)
- Q: HV hoặc người khác mở T28? → A: HV → S01 theo quy tắc định tuyến chung V19-1 (không phải A05); chưa đăng nhập → A01; yêu cầu đổi giá từ HV, từ GV của workspace khác hoặc cho món không tồn tại → trả lời như không tồn tại (A05) (AC-15.5, AC-15.6) (source: assumption — V19-1 là quyết định đang hiệu lực cho mọi màn hình T*; A05 vẫn áp dụng cho dữ liệu của workspace khác như orchestrator yêu cầu)
- Q: Lịch sử đổi giá? → A: Không hiển thị trên T28; mọi lần lưu / khôi phục / từ chối được ghi nhật ký (NFR-9, §9) (source: assumption — GV là người duy nhất đổi giá của workspace; nhật ký đủ để truy vết)
- Q: Q-5 — màu theo món? → A: Mua áo, quần / váy hoặc bộ trang phục mở khóa cả 8 màu; đổi màu miễn phí trong hộp "Nhân vật của tôi" (§7) (source: user: chấp nhận đề xuất)

### Session 2026-11-02 (V26-31 sau /sdd-analyze)

Trả lời của người dùng (canh, 2026-11-02, cho các phát hiện của `analysis.md` 2026-11-02, qua orchestrator): F02 → thêm
quy tắc thời gian tối thiểu cho Chế độ đơn giản (hệ thống chấm, không gửi đáp án đúng tới thiết bị, ≥ 1,5 giây mỗi câu);
F15 → câu thông báo khi quá 120 lượt mỗi giờ; F04 → thứ tự phát hành; sửa luôn các phát hiện LOW phía spec F06, F16, F23.
Sửa AC-5.4, NFR-5; thêm AC-7.9, AC-7.10, AC-12.8, AC-12.9; §2, §8, §10, §11 cập nhật. Không đánh số lại; không AC nào bị
bỏ. Quyết định V26-31 trong `docs/steering/decisions.md`.

- Q: F02 — Chế độ đơn giản cho phép script gửi 10/10 ngay để nhận 50 xu mỗi lượt? → A: Không còn được: đáp án đúng chỉ được biết sau khi HV trả lời câu đó, hệ thống tự chấm từng câu (AC-12.8); mỗi câu trả lời phải đến ≥ 1,5 giây sau khi lượt bắt đầu (câu 1) hoặc sau câu trả lời trước; lượt có câu nhanh hơn không được cộng xu, không đổi kỷ lục, hiện "Không ghi nhận được kết quả lượt chơi này." như AC-7.6 và lý do được ghi nhật ký (AC-7.9, NFR-5) (source: user canh)
- Q: Khoảng 1,5 giây được đo từ đâu tới đâu? → A: Từ lúc hệ thống bắt đầu lượt (câu 1) hoặc nhận câu trả lời trước (các câu sau) tới lúc hệ thống nhận câu trả lời; đúng 1,5 giây là hợp lệ (AC-7.9) (source: assumption — đo phía hệ thống, không tin đồng hồ thiết bị; thời gian đọc phản hồi và mạng chậm chỉ làm khoảng cách dài thêm nên HV thật không bị thiệt)
- Q: Câu trả lời quá nhanh có dừng lượt ngay? → A: Không; lượt chạy tiếp bình thường, chỉ khi kết thúc mới không được ghi nhận (AC-7.9, §8) (source: assumption — giống AC-7.6 (từ chối khi nhận kết quả); không lộ ngưỡng giữa lượt; HV thật hầu như không gặp)
- Q: Mất mạng khi một câu Chế độ đơn giản đang được chấm? → A: Câu vẫn hiển thị, không đánh dấu đúng / sai, "Chưa gửi được câu trả lời. Vui lòng thử lại." + "Thử lại" gửi lại đáp án đã chọn (AC-12.9) (source: assumption — hệ quả tất yếu của việc chấm ở hệ thống; cùng kiểu câu chữ "Chưa … được. Vui lòng thử lại." của AC-10.9; không chấm ngoại tuyến để không lộ đáp án)
- Q: F15 — HV thấy gì khi quá 120 lần bắt đầu lượt mỗi giờ? → A: Lượt không bắt đầu, HV ở lại màn hình đang mở, thông báo đúng câu "Bạn đã bắt đầu quá nhiều lượt trong một giờ. Vui lòng thử lại sau."; không có màn hình mới (AC-7.10, NFR-5) (source: user canh; "60 phút vừa qua" (cửa sổ trượt) và áp dụng cả cho "Chơi lại" / "Chuyển sang Chế độ đơn giản": assumption — cùng cách đếm "mỗi giờ" của NFR-5 và của plan)
- Q: F04 — 017 phụ thuộc 012 (thẻ "Trò chơi" trên S13) và 016 (từ vựng thật, lối vào T28) còn `draft`; phát hành thế nào? → A: 011 + 017 xây dựng và QA trước với bộ từ vựng thay thế dev / test; AC-1.1, AC-1.5 và lối vào T28 từ T23–T27 (AC-14.1) được kiểm chứng khi 012 / 016 được xây dựng; 017 chỉ `verified` / production sau 012 + 016 (§10); không đổi AC (source: user canh)
- Q: F06 — §10 còn "Cần 001 bổ sung", "Cần 012 sửa", "Cần 016 bổ sung"? → A: Đã lỗi thời: V26-29 quyết định 001 không đổi (017 có AC riêng cho định tuyến và dọn dữ liệu) và đã sửa 012 (AC-2.1, AC-2.4, AC-2.8, AC-2.9), 016 (AC-1.1 có T28; 017 là module đọc kho); §10 ghi "Đã có ở …" (source: user canh — sửa phát hiện LOW; nội dung theo V26-29)
- Q: F16 — chạy qua cổng sai trong 2 giây ngay sau khi va chướng ngại có mất mạng? → A: Có, luôn mất 1 mạng; 2 giây của AC-4.6 chỉ miễn va chạm với chướng ngại (AC-5.4, §8) (source: user canh — đề xuất "luôn trừ" của analysis; trả lời sai phải luôn có hậu quả, nếu không HV có thể cố tình va chướng ngại để đoán cổng không mất mạng)
- Q: F23 — GV đổi giá đúng cùng khoảnh khắc HV mua? → A: Chấp nhận lần mua đó được tính theo giá cũ hoặc giá mới; HV luôn bị trừ đúng giá đã thấy trong hộp xác nhận hoặc bị từ chối theo AC-16.3 (§8) (source: user canh — chấp nhận rủi ro; cửa sổ cỡ mili-giây, không ai bị trừ khác giá đã xác nhận)

### Session 2026-11-02 (V26-32 sau /sdd-analyze vòng 2)

Trả lời của người dùng (canh, 2026-11-02, cho phát hiện F27 của `analysis.md` vòng 2, qua orchestrator): kết quả đến quá
25 giờ sau khi lượt bắt đầu không được ghi nhận, giống AC-7.6. Thêm AC-7.11; sửa AC-7.7 (rõ mốc 24 giờ, trỏ AC-7.11),
NFR-4 (loại trừ kết quả bị từ chối); §2, §8, §10, §11 cập nhật. Không đánh số lại; không AC nào bị bỏ. Quyết định V26-32
trong `docs/steering/decisions.md`.

- Q: F27 — lượt tạm dừng rất lâu (spec không giới hạn tạm dừng) có kết quả đến quá 25 giờ sau khi bắt đầu, dù vẫn trong 24 giờ sau khi kết thúc (AC-7.7), có được cộng xu? → A: Không: 0 xu, kỷ lục không đổi, "Không ghi nhận được kết quả lượt chơi này." trên bảng "Kết thúc lượt", lý do được ghi nhật ký (NFR-9) — như AC-7.6 (AC-7.11, §8) (source: user canh)
- Q: Mốc 25 giờ đo thế nào, đúng 25 giờ thì sao? → A: Từ lúc hệ thống bắt đầu lượt tới lúc hệ thống nhận kết quả, theo thời gian của hệ thống; chỉ "quá 25 giờ" bị từ chối, đúng 25 giờ vẫn được xét như thường (AC-7.11, §8) (source: assumption — giống cách đo phía hệ thống của AC-7.9; không tin đồng hồ thiết bị)
- Q: AC-7.7 "trong vòng 24 giờ" tính từ đâu, có mâu thuẫn với mốc 25 giờ? → A: 24 giờ sau khi lượt kết thúc (như §8 "sau 24 giờ ngoại tuyến"); kết quả gửi lại trong 24 giờ đó vẫn bị từ chối nếu đã quá 25 giờ kể từ khi lượt bắt đầu — AC-7.7 trỏ tới AC-7.11; NFR-4 chỉ đo các kết quả không bị từ chối theo AC-7.6, AC-7.9, AC-7.11 (source: assumption — sửa câu chữ tối thiểu để hai AC và NFR-4 không mâu thuẫn; không đổi hành vi nào khác)
- Q: Lượt đang tạm dừng quá 25 giờ có bị chặn "Tiếp tục"? → A: Không; HV vẫn tiếp tục và kết thúc lượt bình thường (AC-6.2), chỉ kết quả không được ghi nhận khi đến (AC-7.11, §8) (source: assumption — quyết định của người dùng chỉ nói về việc ghi nhận kết quả; không thêm màn hình hay thông báo mới)
