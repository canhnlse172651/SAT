---
id: 025
slug: pwa-install
title: Installable web app (PWA)
status: implementing
branch: feat/025-pwa-install
created: 2026-12-04
updated: 2026-12-09
approved_by: canh
approved_at: 2026-12-09
reopened_reason: V26-105: AC-2.2 nút Cài ứng dụng ở đầu phải thanh đầu HV (không còn giỏ hàng)
---

# Installable Web App (Ứng dụng cài đặt — PWA)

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

> **Thay đổi 2026-12-09 (V26-105, theo việc bỏ biểu tượng giỏ hàng của 017):** thanh đầu của khung HV không còn biểu
> tượng giỏ hàng "Cửa hàng" (017 AC-17.1), nên AC-2.2 không còn đặt nút "Cài ứng dụng" "ngay bên trái biểu tượng giỏ
> hàng" mà **ở đầu phải của thanh đầu** (nút ngoài cùng bên phải) — đúng chỗ đang hiển thị. Chỉ đổi câu chữ vị trí;
> mọi hành vi khác của 025 giữ nguyên. **Sửa (giữ mã):** AC-2.2. §10 – §12 cập nhật; §12 Session 2026-12-09 (V26-105).

Hiện nay Giáo viên (GV) và Học viên (HV) chỉ mở SAT trong một thẻ trình duyệt: HV — chủ yếu trên điện thoại — phải tìm lại
đường dẫn hoặc dấu trang mỗi lần học, thanh địa chỉ và thanh công cụ của trình duyệt chiếm chỗ của các màn hình toàn cửa sổ
(bản đồ S26, Cửa hàng S24, Chùa S32…), và khi mất mạng người dùng thấy trang lỗi tiếng Anh của trình duyệt. Module 025 biến
SAT thành **ứng dụng cài được** (Progressive Web App): một biểu tượng "SAT" trên màn hình chính / danh sách ứng dụng, mở trong
cửa sổ riêng không có thanh trình duyệt, một nút **"Cài ứng dụng"** cho cả GV và HV (lời mời cài của trình duyệt trên Chrome /
Edge / Samsung Internet, hướng dẫn ngắn trên iPhone / iPad), trạng thái tiếng Việt **"Không có kết nối mạng"** thay cho trang lỗi
của trình duyệt, và bản phát hành mới tới ứng dụng đã cài ngay ở lần mở kế tiếp. Ứng dụng đã cài **không lưu và không bao giờ
hiển thị dữ liệu cũ** từ thiết bị: mọi dữ liệu (tài khoản, lớp, bài, xu, trò chuyện, lời cầu nguyện, tệp) vẫn lấy từ máy chủ như
trong trình duyệt. Mọi chức năng, vai trò, quyền, tách biệt workspace và quy tắc riêng tư của các module 001 – 024 giữ nguyên.

## 2. Goals & Success Metrics

| Goal | Metric | Target |
|------|--------|--------|
| SAT cài được trên các trình duyệt phổ biến | Số lỗi khả năng cài đặt mà công cụ kiểm tra của Chrome / Edge báo trên bản production qua HTTPS (NFR-1) | 0 |
| HV dùng SAT như một ứng dụng | Tỷ lệ HV hoạt động trong tuần có ít nhất một lần mở SAT từ ứng dụng đã cài, đo 60 ngày sau phát hành (NFR-8) | ≥ 25% |
| Nút "Cài ứng dụng" dễ thấy và dùng được | Tỷ lệ lần chọn "Cài ứng dụng" (nơi có lời mời của trình duyệt) kết thúc bằng cài đặt thành công, đo 60 ngày sau phát hành | ≥ 40% |
| Không còn trang lỗi của trình duyệt khi mất mạng | Tỷ lệ lần mở ứng dụng đã cài khi không có mạng hiển thị "Không có kết nối mạng" trong bộ kiểm thử (AC-5.1) | 100% |
| Không bao giờ hiển thị dữ liệu cũ hay lộ dữ liệu trên thiết bị | Số câu trả lời dữ liệu của máy chủ được ứng dụng lưu trên thiết bị (NFR-3) | 0 |
| Ứng dụng đã cài luôn mới | Tỷ lệ lần mở / tải lại có mạng đầu tiên sau một bản phát hành chạy phiên bản mới (NFR-5) | 100% |
| Không làm hỏng chức năng có sẵn | Tỷ lệ kịch bản kiểm thử đã lưu của các module và kiểm thử e2e nền tảng vẫn đạt khi tính năng này bật (NFR-6) | 100% |

## 3. Actors & Context

| Actor | Ngữ cảnh | Hôm nay làm gì thay thế |
|-------|----------|-------------------------|
| Giáo viên (GV) | Máy tính để bàn ≥ 1280 px, Chrome / Edge trên Windows là chính; mở SAT nhiều lần mỗi ngày để soạn bài, theo dõi lớp | Dấu trang hoặc gõ địa chỉ; SAT lẫn trong hàng chục thẻ trình duyệt |
| Học viên (HV) | Điện thoại 360 – 430 px: Android (Chrome, Samsung Internet) và iPhone (Safari); mở SAT ngắn và thường xuyên (học bài, làm bài tập, Tự học, Giải trí); thường nhận đường dẫn SAT qua email hoặc Zalo | Mở lại email kích hoạt / tin nhắn để tìm đường dẫn; dùng SAT với thanh địa chỉ chiếm chỗ; thấy trang lỗi của trình duyệt khi mất sóng |
| Trình duyệt / hệ điều hành | Quyết định có cho cài hay không, hiển thị hộp thoại cài của riêng nó, tạo biểu tượng, mở cửa sổ ứng dụng | — |
| Hệ thống SAT | Cung cấp thông tin ứng dụng (tên, biểu tượng, màu), nút "Cài ứng dụng", trạng thái mất mạng, cập nhật phiên bản | — |

Chỉ có hai vai trò GV và HV (product.md). Nút "Cài ứng dụng" dành cho cả hai (quyết định 2026-12-04). Không có màn hình hay mã
màn hình mới: nút nằm trong khung (shell) của GV / HV, hướng dẫn iPhone / iPad là một hộp thoại, "Không có kết nối mạng" là một
trạng thái toàn cửa sổ.

## 4. User Stories

- US-1 (P1): Là HV dùng điện thoại Android, tôi muốn chạm "Cài ứng dụng" để cài SAT lên màn hình chính, để mở SAT bằng một chạm như các ứng dụng khác.
  - Why this priority: HV là phần lớn người dùng, chủ yếu trên điện thoại; đây là giá trị cốt lõi của module.
  - Independent test: Chrome Android, Minh Anh đăng nhập → S01 có nút "Cài ứng dụng" ở thanh đầu → chạm → hộp thoại cài của Chrome → "Cài đặt" → thông báo "Đã cài ứng dụng SAT. …", nút biến mất → biểu tượng "SAT" trên màn hình chính → chạm → SAT mở trong cửa sổ riêng không có thanh địa chỉ, vào thẳng S01 không phải đăng nhập lại.
- US-2 (P1): Là GV dùng máy tính, tôi muốn cài SAT thành một ứng dụng có cửa sổ riêng, để mở nhanh từ thanh tác vụ thay vì tìm giữa các thẻ trình duyệt.
  - Why this priority: GV mở SAT nhiều lần mỗi ngày; quyết định 2026-12-04 yêu cầu nút cho cả hai vai trò.
  - Independent test: Edge Windows, Cô Lan ở T01 → chân thanh bên có "Cài ứng dụng" → chọn → hộp thoại cài của Edge → "Cài đặt" → cửa sổ "SAT" riêng mở T01; trong cửa sổ đó không có nút "Cài ứng dụng"; mở SAT trong thẻ Edge thường → nút cũng không còn.
- US-3 (P1): Là HV dùng iPhone, tôi muốn được chỉ cách thêm SAT vào màn hình chính, vì Safari không có lời mời cài đặt.
  - Why this priority: một phần lớn HV dùng iPhone; không có hướng dẫn họ không biết là cài được.
  - Independent test: Safari iPhone, S01 → "Cài ứng dụng" → hộp thoại "Cài SAT lên màn hình chính" với 3 bước (Chia sẻ → "Thêm vào MH chính" → "Thêm"), lưu ý phải đăng nhập lại một lần → "Đã hiểu" → về S01, tiêu điểm ở nút; làm theo hướng dẫn → biểu tượng SAT → mở → A01 → đăng nhập → S01 trong cửa sổ không có thanh Safari.
- US-4 (P1): Là HV hoặc GV, tôi muốn thấy một thông báo tiếng Việt rõ ràng và nút thử lại khi mở SAT lúc không có mạng, thay vì trang lỗi của trình duyệt, và không bao giờ thấy dữ liệu cũ.
  - Why this priority: điện thoại hay mất sóng; trang lỗi tiếng Anh làm HV tưởng SAT hỏng; dữ liệu cũ (điểm, xu, hạn nộp) gây hiểu lầm.
  - Independent test: bật chế độ máy bay → mở ứng dụng SAT đã cài → "Không có kết nối mạng" + "Thử lại", không có tên, lớp hay xu nào → tắt chế độ máy bay → ứng dụng tự mở S01 với dữ liệu mới.
- US-5 (P1): Là người dùng ứng dụng đã cài, tôi muốn luôn dùng phiên bản mới nhất sau mỗi lần SAT phát hành, để không kẹt ở giao diện hay lỗi cũ.
  - Why this priority: ứng dụng đã cài có thể giữ bản cũ vô thời hạn nếu không có quy tắc cập nhật; mọi sửa lỗi của các module phải tới được người dùng.
  - Independent test: phát hành bản có thay đổi nhìn thấy được → đóng hẳn rồi mở lại ứng dụng đã cài (có mạng) → thấy thay đổi ngay ở lần mở đó.
- US-6 (P2): Là người dùng ứng dụng đã cài (không có nút Quay lại của trình duyệt), tôi muốn đi tới và quay về mọi màn hình bằng chính các nút trong SAT.
  - Why this priority: không có thanh trình duyệt, một màn hình không có đường ra là ngõ cụt (đặc biệt trên iPhone, không có nút quay lại của hệ thống).
  - Independent test: iPhone, ứng dụng đã cài, S01 → trang lớp S02 → trang bài S11 → "Quay lại" ở thanh đầu → S02 → "Quay lại" → S01; mở S26 → "Quay lại" của bản đồ → màn hình trước.
- US-7 (P1): Là GV hoặc HV, tôi muốn ứng dụng đã cài làm đúng như trang web — cùng tài khoản, dữ liệu, quyền và quy tắc riêng tư —, để không phải học lại hay lo mất dữ liệu.
  - Why this priority: nguyên tắc "không đổi hành vi có sẵn"; quyền riêng tư và tách biệt workspace là bắt buộc.
  - Independent test: cùng tài khoản HV, làm một bộ bài tập trong ứng dụng đã cài → kết quả hiện đúng trong trình duyệt và ngược lại; đăng xuất trong ứng dụng → mở lại khi không có mạng → "Không có kết nối mạng" không kèm dữ liệu nào; HV khác đăng nhập trên cùng máy → chỉ thấy dữ liệu của mình.

## 5. Functional Requirements

### REQ-1: App identity and launch — Thông tin ứng dụng và cách mở

<!-- Story: US-1, US-2, US-7 · Priority: P1 -->

- AC-1.1: THE SYSTEM SHALL cho phép cài SAT thành ứng dụng trên các trình duyệt hỗ trợ cài ứng dụng web, với tên đầy đủ "SAT – Học tiếng Trung" và tên ngắn "SAT" hiển thị dưới biểu tượng.
- AC-1.2: THE SYSTEM SHALL dùng làm biểu tượng ứng dụng chữ "汉" của logo SAT trên nền màu thương hiệu (đỏ của bộ token thiết kế), rõ nét ở kích thước 192 × 192 và 512 × 512 px, kèm một biến thể lấp đầy khung tròn / bo góc của hệ điều hành mà chữ "汉" không bị cắt.
- AC-1.3: WHEN người dùng mở SAT từ biểu tượng đã cài THE SYSTEM SHALL mở trong một cửa sổ ứng dụng riêng không có thanh địa chỉ, thẻ hay thanh công cụ của trình duyệt.
- AC-1.4: WHEN người dùng mở SAT từ biểu tượng đã cài THE SYSTEM SHALL mở trang chủ theo vai trò của phiên đang đăng nhập — T01 cho GV, S01 cho HV — hoặc A01 khi chưa đăng nhập, và sau khi đăng nhập thành công ở A01 thì mở trang chủ của vai trò đó.
- AC-1.5: WHILE SAT chạy như ứng dụng đã cài THE SYSTEM SHALL tô thanh trạng thái / thanh tiêu đề cửa sổ bằng màu thương hiệu và hiển thị nền màu nền trang của SAT (kem của bộ token thiết kế) trong lúc khởi động, không có màn hình trắng hay đen.

### REQ-2: "Cài ứng dụng" button — Nút "Cài ứng dụng"

<!-- Story: US-1, US-2, US-3 · Priority: P1 -->

- AC-2.1: WHERE trình duyệt đang cho phép cài SAT, hoặc thiết bị là iPhone / iPad, THE SYSTEM SHALL hiển thị cho GV nút "Cài ứng dụng" (biểu tượng tải xuống + chữ "Cài ứng dụng") ở chân thanh bên của khung GV, ngay trên tên GV, trên mọi màn hình T có thanh bên.
- AC-2.2: WHERE trình duyệt đang cho phép cài SAT, hoặc thiết bị là iPhone / iPad, THE SYSTEM SHALL hiển thị cho HV nút "Cài ứng dụng" (biểu tượng tải xuống, tên dễ tiếp cận và chú thích "Cài ứng dụng") ở đầu phải của thanh đầu của khung HV — nút ngoài cùng bên phải của thanh —, trên mọi màn hình HV có thanh đầu đó ở mọi chiều rộng (sửa 2026-12-09, V26-105: không còn biểu tượng giỏ hàng — 017 AC-17.1; trước: "ngay bên trái biểu tượng giỏ hàng "Cửa hàng"").
- AC-2.3: WHILE SAT chạy như ứng dụng đã cài THE SYSTEM SHALL không hiển thị nút "Cài ứng dụng" ở bất kỳ màn hình nào, với cả GV và HV.
- AC-2.4: IF trình duyệt không cho phép cài SAT (không có lời mời cài, ví dụ Firefox trên máy tính, trình duyệt nhúng trong ứng dụng khác trên Android, hay SAT đã được cài trên trình duyệt đó) và thiết bị không phải iPhone / iPad THEN THE SYSTEM SHALL không hiển thị nút "Cài ứng dụng".
- AC-2.5: THE SYSTEM SHALL hiển thị nút "Cài ứng dụng" chỉ trong khung GV và khung HV sau khi đăng nhập — không trên A01, A02, A03 và không trên các màn hình toàn cửa sổ ẩn thanh đầu / thanh bên (S22 – S32, chế độ tập trung) — A01 không có nút hay liên kết "Cài ứng dụng" nào.
- AC-2.6: THE SYSTEM SHALL giữ nguyên màn hình hiện tại, vị trí cuộn và mọi nội dung chưa lưu khi người dùng chọn "Cài ứng dụng", dù hộp thoại cài được chấp nhận, bị hủy hay hướng dẫn được mở rồi đóng.

### REQ-3: Install through the browser prompt — Cài bằng lời mời của trình duyệt

<!-- Story: US-1, US-2 · Priority: P1 -->

- AC-3.1: WHEN người dùng chọn "Cài ứng dụng" trong khi trình duyệt đang cho phép cài SAT THE SYSTEM SHALL mở hộp thoại cài đặt của chính trình duyệt trong ≤ 1 giây.
- AC-3.2: WHEN người dùng chấp nhận hộp thoại cài và trình duyệt báo đã cài xong THE SYSTEM SHALL ẩn nút "Cài ứng dụng" và hiển thị thông báo ngắn "Đã cài ứng dụng SAT. Bạn có thể mở SAT từ màn hình chính hoặc danh sách ứng dụng.".
- AC-3.3: IF người dùng hủy hộp thoại cài THEN THE SYSTEM SHALL không hiển thị thông báo nào, giữ người dùng ở màn hình hiện tại, và tiếp tục hiển thị nút chỉ khi trình duyệt vẫn còn cho phép cài, nếu không thì ẩn nút.
- AC-3.4: IF trình duyệt từ chối mở hộp thoại cài khi người dùng chọn "Cài ứng dụng" THEN THE SYSTEM SHALL ẩn nút và hiển thị thông báo "Trình duyệt chưa cho phép cài SAT lúc này. Bạn có thể thử lại sau.".

### REQ-4: Install guide on iPhone and iPad — Hướng dẫn cài trên iPhone / iPad

<!-- Story: US-3 · Priority: P1 -->

- AC-4.1: WHEN người dùng chọn "Cài ứng dụng" trên iPhone hoặc iPad THE SYSTEM SHALL mở hộp thoại "Cài SAT lên màn hình chính" gồm 3 bước đánh số — bước 1 chạm nút "Chia sẻ" (hình vuông có mũi tên hướng lên) trên thanh công cụ của trình duyệt, bước 2 chọn "Thêm vào MH chính", bước 3 chạm "Thêm" — kèm hình minh họa biểu tượng Chia sẻ và nút "Đã hiểu".
- AC-4.2: THE SYSTEM SHALL ghi trong hộp thoại hướng dẫn câu "Sau khi cài, hãy mở SAT từ màn hình chính và đăng nhập lại một lần.".
- AC-4.3: THE SYSTEM SHALL ghi trong hộp thoại hướng dẫn câu "Nếu bạn đang mở SAT trong Zalo, Facebook hoặc Messenger, hãy mở bằng Safari trước.".
- AC-4.4: WHEN người dùng chọn "Đã hiểu", nút đóng hoặc phím Esc trong hộp thoại hướng dẫn THE SYSTEM SHALL đóng hộp thoại, trả tiêu điểm về nút "Cài ứng dụng" và giữ nguyên màn hình bên dưới.

### REQ-5: No network — Không có kết nối mạng

<!-- Story: US-4 · Priority: P1 -->

- AC-5.1: WHEN ứng dụng đã cài được mở, hoặc một trang SAT được mở / tải lại, trong khi thiết bị không có mạng THE SYSTEM SHALL hiển thị trong ≤ 3 giây trạng thái toàn cửa sổ có logo SAT, tiêu đề "Không có kết nối mạng", dòng "Kiểm tra Wi-Fi hoặc dữ liệu di động rồi thử lại." và nút "Thử lại", thay cho trang lỗi của trình duyệt.
- AC-5.2: IF lúc mở ứng dụng hay mở / tải lại một trang SAT thiết bị có mạng nhưng không nhận được trả lời của SAT trong 10 giây THEN THE SYSTEM SHALL hiển thị trạng thái "Không có kết nối mạng" của AC-5.1.
- AC-5.3: THE SYSTEM SHALL không hiển thị trong trạng thái "Không có kết nối mạng" bất kỳ dữ liệu cá nhân hay dữ liệu workspace nào (tên, email, tên workspace, lớp, bài, điểm, xu, tin nhắn) và không hiển thị nội dung nào của lần dùng trước.
- AC-5.4: WHEN người dùng chọn "Thử lại" và thiết bị đã có mạng THE SYSTEM SHALL mở đúng màn hình đã định mở (cùng địa chỉ) với trạng thái đăng nhập hiện có; IF vẫn chưa có mạng THEN THE SYSTEM SHALL giữ trạng thái này và hiển thị thêm dòng "Vẫn chưa có kết nối mạng.".
- AC-5.5: WHEN thiết bị báo có mạng trở lại trong khi trạng thái "Không có kết nối mạng" đang hiển thị THE SYSTEM SHALL tự mở màn hình đã định mở mà không cần chọn "Thử lại".
- AC-5.6: IF trong lúc dùng SAT, người dùng chuyển sang một màn hình mà phần giao diện của nó không tải được vì không có mạng THEN THE SYSTEM SHALL hiển thị trạng thái "Không có kết nối mạng" với "Thử lại" (thay cho thông báo lỗi chung), và "Thử lại" khi đã có mạng mở đúng màn hình đó.
- AC-5.7: WHILE một màn hình đã mở đang hiển thị THE SYSTEM SHALL giữ nguyên cách màn hình đó xử lý khi mất mạng theo module của nó (ví dụ bài thi S08 giữ câu trả lời và gửi lại — 006, kết quả lượt chạy chờ gửi lại — 017, thành phố S26 tự kết nối lại — 020) và không thay màn hình đó bằng trạng thái "Không có kết nối mạng" chỉ vì một yêu cầu dữ liệu thất bại.

### REQ-6: Data is never served from the device — Không bao giờ dùng dữ liệu lưu trên thiết bị

<!-- Story: US-4, US-7 · Priority: P1 -->

- AC-6.1: THE SYSTEM SHALL chỉ lưu trên thiết bị, để mở ứng dụng nhanh và để hiển thị trạng thái "Không có kết nối mạng", các tệp chương trình của SAT (giao diện, kiểu dáng, biểu tượng) — không bao giờ lưu câu trả lời của máy chủ chứa dữ liệu tài khoản, phiên đăng nhập, workspace, lớp, bài, bài nộp, điểm, xu, giao dịch, tin nhắn, lời cầu nguyện hay tệp tải lên.
- AC-6.2: IF một yêu cầu dữ liệu thất bại (không có mạng, máy chủ lỗi) THEN THE SYSTEM SHALL để màn hình hiển thị trạng thái lỗi hiện có của module đó và không bao giờ thay bằng một câu trả lời đã lưu từ trước.
- AC-6.3: WHILE SAT chạy như ứng dụng đã cài THE SYSTEM SHALL cập nhật trực tiếp thành phố S26 (020), bồ đoàn ở chánh điện S32 (024) và mọi cập nhật thời gian thực khác trong cùng giới hạn thời gian như khi dùng trong trình duyệt.
- AC-6.4: WHEN người dùng đăng xuất trong ứng dụng đã cài THE SYSTEM SHALL không để lại trên thiết bị dữ liệu nào của tài khoản đó: lần mở sau có mạng hiển thị A01, lần mở sau không có mạng hiển thị trạng thái "Không có kết nối mạng" của AC-5.1.
- AC-6.5: WHEN một tài khoản khác đăng nhập vào ứng dụng đã cài trên cùng thiết bị THE SYSTEM SHALL chỉ hiển thị dữ liệu của tài khoản mới, không có dữ liệu nào của tài khoản trước.
- AC-6.6: THE SYSTEM SHALL không tải các phần 3D (bản đồ, trò chạy, Cửa hàng, Chùa, câu chuyện 3D, nhân vật chibi) và các công cụ đọc PDF / Word khi cài ứng dụng hay khi khởi động, mà chỉ tải khi người dùng mở màn hình cần chúng, như trong trình duyệt.

### REQ-7: Updates after a release — Cập nhật sau mỗi bản phát hành

<!-- Story: US-5 · Priority: P1 -->

- AC-7.1: WHEN ứng dụng đã cài được mở hoặc tải lại khi có mạng sau khi một phiên bản mới của SAT đã phát hành THE SYSTEM SHALL chạy phiên bản mới ngay ở lần mở / tải lại đó, không hiển thị màn hình hay kiểu dáng nào của phiên bản cũ.
- AC-7.2: WHILE ứng dụng đang mở trong lúc một phiên bản mới phát hành THE SYSTEM SHALL để màn hình hiện tại tiếp tục hoạt động ở phiên bản đang chạy cho tới lần mở / tải lại kế tiếp — không tự tải lại, không hiển thị dải hay thông báo phiên bản mới nào (ngoài trường hợp của AC-7.3), không làm gián đoạn bài thi, bài tập hay lượt chơi đang làm và không làm mất nội dung chưa lưu.
- AC-7.3: IF trong lúc ứng dụng đang mở, một phần giao diện của phiên bản cũ không còn tải được vì đã có phiên bản mới THEN THE SYSTEM SHALL hiển thị "Đã có phiên bản mới của SAT." với nút "Tải lại", và "Tải lại" mở lại đúng màn hình đó ở phiên bản mới.

### REQ-8: Same behaviour and navigation without browser controls — Hành vi như trên web, điều hướng không cần trình duyệt

<!-- Story: US-6, US-7 · Priority: P1 (AC-8.3 – AC-8.7: P2) -->

- AC-8.1: THE SYSTEM SHALL cung cấp trong ứng dụng đã cài đúng các màn hình, chức năng, vai trò, quyền, tách biệt workspace và quy tắc riêng tư như khi dùng trong trình duyệt, với cùng địa chỉ của từng màn hình.
- AC-8.2: WHEN người dùng mở ứng dụng đã cài trên Android hoặc máy tính sau khi đã đăng nhập SAT trong trình duyệt cùng loại THE SYSTEM SHALL dùng phiên đăng nhập đó mà không đòi đăng nhập lại.
- AC-8.3: WHILE SAT chạy như ứng dụng đã cài THE SYSTEM SHALL bảo đảm không màn hình nào là ngõ cụt: mọi màn hình có thanh tab (HV) hoặc thanh bên (GV), hoặc có nút thoát của chính nó theo module ("Quay lại", "Quay lại bản đồ", "Về Dashboard", "Về trang lớp"…).
- AC-8.4: WHILE SAT chạy như ứng dụng đã cài THE SYSTEM SHALL hiển thị nút "Quay lại" ở thanh đầu của khung trên mọi màn hình không phải mục chính của thanh tab / thanh bên và không có nút quay lại của riêng nó, đưa về màn hình trước trong ứng dụng, hoặc về màn hình cha khi màn hình được mở trực tiếp từ một đường dẫn.
- AC-8.7: WHILE SAT chạy trong thẻ trình duyệt (không phải ứng dụng đã cài) THE SYSTEM SHALL không hiển thị nút "Quay lại" của AC-8.4, giữ thanh đầu của khung GV / HV như hiện nay.
- AC-8.5: WHILE SAT chạy như ứng dụng đã cài trên điện thoại THE SYSTEM SHALL không để nút, chữ hay ô nhập nào bị che bởi thanh trạng thái, tai thỏ, góc bo hay thanh vuốt về màn hình chính, ở cả chiều dọc và chiều ngang.
- AC-8.6: WHEN người dùng mở một liên kết tới trang web khác SAT từ trong ứng dụng đã cài THE SYSTEM SHALL mở liên kết đó bên ngoài cửa sổ ứng dụng (trình duyệt hay trình xem của hệ điều hành) và giữ ứng dụng ở màn hình hiện tại.

## 6. Non-Functional Requirements

- NFR-1: Installability: trên bản build production phục vụ qua HTTPS, công cụ kiểm tra ứng dụng của Chrome ≥ 120 (Android, Windows) và Edge ≥ 120 (Windows) báo 0 lỗi khả năng cài đặt, và trong 10/10 lần thử trên mỗi trình duyệt Chrome Android, Chrome Windows, Edge Windows, Samsung Internet ≥ 23, nút "Cài ứng dụng" xuất hiện trong ≤ 30 giây sau khi người dùng đã chạm / nhấp trang ít nhất một lần
- NFR-2: Storage: phần SAT lưu trên thiết bị ngay khi cài / lần mở đầu tiên ≤ 1 MB (chưa nén) và chứa 0 tệp của phần 3D hay công cụ PDF / Word; tổng dung lượng SAT lưu trên thiết bị sau khi đã mở mọi màn hình ≤ 30 MB; tệp của phiên bản cũ bị xóa chậm nhất khi lần mở đầu tiên chạy phiên bản mới kết thúc
- NFR-3: Security: sau một phiên kiểm thử tự động của 1 GV và 2 HV ở 2 workspace đi qua T01, T04, T07, T15, T29, S01, S05, S06, S10, S24, S26 (có thành phố trực tuyến), S32 và tải ít nhất 1 tệp, bộ nhớ của SAT trên thiết bị chứa 0 câu trả lời dữ liệu của máy chủ và 0 tên, email, số xu hay nội dung tin nhắn; 100% yêu cầu dữ liệu khi có mạng tới được máy chủ
- NFR-4: Performance: mở lại ứng dụng đã cài trên điện thoại Android tầm trung qua 4G (10 Mbps, 40 ms RTT) hiển thị trang chủ của vai trò với p75 ≤ 2,5 giây và không chậm hơn 10% so với mở cùng trang trong trình duyệt; trạng thái "Không có kết nối mạng" hiển thị p95 ≤ 1,5 giây sau khi mở khi thiết bị không có mạng
- NFR-5: Freshness: trong 20 lần thử phát hành trên môi trường staging, 100% lần mở / tải lại có mạng đầu tiên sau khi phát hành xong chạy phiên bản mới (kiểm chứng bằng mã phiên bản của bản build và một thay đổi nhìn thấy được), 0 lần hiển thị màn hình của phiên bản cũ
- NFR-6: Compatibility: 100% kiểm thử e2e nền tảng và kịch bản kiểm thử đã lưu của các module đạt khi tính năng này bật (GV 1280 px, HV 390 px); 100% mục của danh sách kiểm tra thủ công (đăng nhập, T01, T07 lưu một mục, S01, S05 nộp bài, S08 mất mạng giữa bài rồi có lại, S26 đi bộ + Kênh chung, S24, S32, đăng xuất) đạt khi chạy như ứng dụng đã cài trên Chrome Android, Safari iOS ≥ 17, Chrome Windows và Edge Windows
- NFR-7: Accessibility: nút "Cài ứng dụng", hộp thoại hướng dẫn, trạng thái "Không có kết nối mạng" và thông báo "Đã có phiên bản mới của SAT." đạt WCAG 2.1 AA (tương phản chữ ≥ 4,5:1, biểu tượng ≥ 3:1), vùng chạm ≥ 44 × 44 px, dùng được hoàn toàn bằng bàn phím; mở hộp thoại đưa tiêu điểm vào tiêu đề, đóng trả tiêu điểm về nút; 100% trạng thái mất mạng và thông báo được trình đọc màn hình đọc tự động
- NFR-8: Observability: 100% lần khởi động SAT được ghi nhận kèm chế độ chạy (ứng dụng đã cài / trình duyệt), loại nền tảng và mã phiên bản; 100% kết quả của hộp thoại cài (chấp nhận / hủy) và lần mở hướng dẫn iPhone / iPad được đếm; 0 tên, email hay nội dung người dùng trong các bản ghi này
- NFR-9: Reliability: khi hệ điều hành hay người dùng xóa phần SAT lưu trên thiết bị, 100% lần mở kế tiếp có mạng hoạt động bình thường như lần mở đầu tiên, không có lỗi nào hiển thị cho người dùng

## 7. Key Entities

| Thực thể | Ý nghĩa | Thuộc tính nghiệp vụ chính | Quan hệ |
|----------|---------|----------------------------|---------|
| Thông tin ứng dụng | Những gì hệ điều hành dùng để cài và hiển thị SAT | Tên đầy đủ "SAT – Học tiếng Trung", tên ngắn "SAT", biểu tượng 192 / 512 px + biến thể lấp đầy khung, màu thương hiệu, màu nền khởi động, chế độ cửa sổ riêng, trang mở đầu (trang chủ theo vai trò) | Một cho toàn hệ thống, giống nhau với mọi workspace |
| Ứng dụng đã cài | Một lần cài SAT trên một thiết bị / trình duyệt | Nền tảng (Android, iOS / iPadOS, Windows…), chế độ chạy | Dùng phiên đăng nhập như trình duyệt (Android, máy tính); trên iPhone / iPad có phiên riêng |
| Phiên bản ứng dụng | Một bản phát hành của SAT | Mã phiên bản, thời điểm phát hành | Lần mở có mạng đầu tiên sau phát hành chạy phiên bản mới (REQ-7) |
| Bản lưu trên thiết bị | Các tệp chương trình SAT giữ trên thiết bị | Chỉ giao diện, kiểu dáng, biểu tượng, trạng thái mất mạng; không có dữ liệu nào (REQ-6) | Gắn với một phiên bản; tệp của phiên bản cũ bị xóa (NFR-2) |
| Lời mời cài đặt | Khả năng trình duyệt cho cài SAT tại thời điểm đó | Có / không có; kết quả chấp nhận / hủy | Quyết định nút "Cài ứng dụng" hiện hay ẩn (REQ-2, REQ-3) |
| Hướng dẫn cài trên iPhone / iPad | Hộp thoại 3 bước thay cho lời mời cài | 3 bước, lưu ý đăng nhập lại, lưu ý Zalo / Facebook / Messenger | REQ-4 |
| Trạng thái "Không có kết nối mạng" | Trạng thái toàn cửa sổ khi không mở được SAT vì mất mạng | Tiêu đề, hướng dẫn, "Thử lại", "Vẫn chưa có kết nối mạng." | Không chứa dữ liệu (AC-5.3); không có mã màn hình |

## 8. Edge Cases & Error Handling

| Tình huống | Hành vi mong đợi | AC |
|------------|------------------|----|
| Đang làm bài thi S08 thì mất mạng | S08 giữ câu trả lời và gửi lại theo 006; không chuyển sang trạng thái mất mạng | AC-5.7 |
| Mất mạng rồi chuyển sang một màn hình chưa từng mở (phần giao diện chưa tải) | Trạng thái "Không có kết nối mạng"; "Thử lại" khi có mạng mở đúng màn hình đó | AC-5.6 |
| Mạng rất yếu lúc mở ứng dụng | Sau 10 giây không có trả lời → trạng thái mất mạng; có mạng lại → tự mở | AC-5.2, AC-5.5 |
| Máy chủ trả lỗi (không phải mất mạng) | Như hiện nay: thông báo lỗi của màn hình / A05; không dùng dữ liệu cũ | AC-6.2 |
| Phát hành bản mới trong lúc HV đang chơi S23 / làm S05 | Màn hình tiếp tục; không tự tải lại; lần mở sau chạy bản mới | AC-7.2, AC-7.1 |
| Phần giao diện cũ bị gỡ khỏi máy chủ khi đang mở | "Đã có phiên bản mới của SAT." + "Tải lại" | AC-7.3 |
| iPhone: cài xong, mở ứng dụng | iOS dùng phiên riêng cho ứng dụng đã cài → A01 một lần; hướng dẫn đã báo trước | AC-4.2, AC-1.4 |
| iPad đời mới báo mình là máy tính Mac trong trình duyệt | Vẫn được nhận là iPad (thiết bị cảm ứng) → hiện nút và hướng dẫn | AC-2.2, AC-4.1 |
| iPhone: đã cài nhưng vẫn mở SAT trong Safari | Không biết được đã cài → nút vẫn hiện; hướng dẫn mở như thường | AC-2.2, AC-4.1 |
| Mở SAT trong trình duyệt nhúng của Zalo / Facebook trên Android | Không có lời mời cài → không có nút | AC-2.4 |
| Mở SAT trong trình duyệt nhúng trên iPhone | Nút hiện; hướng dẫn nhắc mở bằng Safari trước | AC-4.3 |
| Người dùng hủy hộp thoại cài nhiều lần, trình duyệt ngừng mời | Nút ẩn tới khi trình duyệt lại cho phép | AC-3.3 |
| Đã cài trên Chrome máy tính, mở SAT trong thẻ Chrome thường | Không có lời mời cài → không có nút | AC-2.4 |
| Gỡ ứng dụng | Lần mở trình duyệt kế tiếp, nếu trình duyệt lại cho phép cài, nút hiện lại | AC-2.1, AC-2.2 |
| Đường dẫn trong email (kích hoạt 001, nhắc hạn 08:00 003) | Hệ điều hành quyết định mở trong trình duyệt hay ứng dụng đã cài; cả hai hiển thị cùng màn hình | AC-8.1 |
| Phiên hết hạn / tài khoản bị khóa khi đang dùng ứng dụng | Như hiện nay (001): về A01 trong cửa sổ ứng dụng | AC-8.1 |
| Đăng xuất rồi HV khác đăng nhập trên cùng điện thoại | Chỉ thấy dữ liệu của HV mới | AC-6.4, AC-6.5 |
| Hệ điều hành xóa phần SAT lưu trên thiết bị khi thiếu bộ nhớ | Lần mở có mạng sau hoạt động bình thường; lần mở không mạng hiện trang lỗi của trình duyệt (không tránh được) | NFR-9 |
| Phông chữ tải từ dịch vụ bên ngoài khi không có mạng | Trạng thái mất mạng dùng phông của hệ thống, vẫn đọc được tiếng Việt | AC-5.1 |
| Android: nút quay lại của hệ thống | Như nút quay lại của trình duyệt: về màn hình trước; ở màn hình đầu tiên thì hệ điều hành đóng / thu nhỏ ứng dụng | AC-8.3 |
| Cửa sổ ứng dụng trên máy tính thu nhỏ dưới 1280 px | Như trình duyệt cùng chiều rộng (không đổi bố cục của các module) | AC-8.1 |
| Xoay ngang điện thoại khi chạy như ứng dụng đã cài | Không khóa hướng màn hình; như trình duyệt; không có gì bị tai thỏ che | AC-8.5 |
| Truy cập qua HTTP không mã hóa (không phải localhost) | Trình duyệt không cho cài → không có nút; SAT vẫn chạy như trang web | AC-2.4 |

## 9. Out of Scope

- **Thông báo đẩy** (push notification) trên điện thoại / máy tính — phase 2 (quyết định 2026-12-04); email nhắc hạn của 003 giữ nguyên.
- **Dùng SAT khi không có mạng**: xem bài, làm bài tập, Tự học, trò chơi, thành phố khi offline; đồng bộ nền; lưu dữ liệu để xem offline.
- **Đóng gói lên kho ứng dụng**: Google Play (TWA), App Store, Microsoft Store, Capacitor / Cordova hay ứng dụng gốc.
- Biểu ngữ / cửa sổ tự bật mời cài khi vào trang; đếm số lần nhắc; "Không hỏi lại".
- Lối tắt trên biểu tượng ứng dụng (app shortcuts), huy hiệu số trên biểu tượng, chia sẻ vào SAT (share target), mở tệp bằng SAT, widget, thanh tiêu đề tùy biến trên máy tính.
- Ảnh khởi động riêng cho từng kích cỡ iPhone / iPad (iOS hiển thị nền màu đơn giản).
- Hướng dẫn cài cho Safari trên macOS ("Thêm vào Dock") và Firefox; trên các trình duyệt này không có nút.
- Tên, biểu tượng hay màu ứng dụng riêng cho từng workspace / GV.
- Giữ phiên đăng nhập giữa Safari và ứng dụng đã cài trên iPhone / iPad (giới hạn của iOS).
- Thay đổi bất kỳ hành vi, nội dung, quyền hay quy tắc riêng tư nào của module 001 – 024.

## 10. Assumptions & Dependencies

- **Ưu tiên cho kế hoạch (quyết định 2026-12-04, không phải AC):** thông tin ứng dụng viết tay và một bộ xử lý ngoại tuyến nhỏ tự viết, **không thêm thư viện PWA** (ví dụ vite-plugin-pwa) — theo nguyên tắc IV (Simplicity) của hiến chương. Kiến trúc sư quyết định chi tiết trong plan.md.
- Môi trường production phục vụ qua **HTTPS** (bắt buộc để cài được). Hosting chưa chọn (ADR-0003 đang chờ); localhost được trình duyệt coi là an toàn nên kiểm thử cục bộ được.
- Tên ứng dụng "SAT – Học tiếng Trung" và biểu tượng chữ "汉" của logo trên nền đỏ thương hiệu là giả định từ yêu cầu và logo hiện có của khung GV / HV; chủ dự án có thể đổi chữ / hình ở lần duyệt mà không đổi hành vi.
- iPhone / iPad: hướng dẫn hiển thị trên mọi trình duyệt của iOS / iPadOS (từ iOS 16.4 các trình duyệt khác Safari cũng thêm được vào màn hình chính); không thể biết SAT đã được cài hay chưa khi đang ở trong trình duyệt nên nút luôn hiện ở đó.
- iPhone / iPad dùng kho cookie riêng cho ứng dụng đã cài → người dùng đăng nhập lại một lần sau khi cài (AC-4.2); phiên HV 30 ngày, GV 8 giờ của 001 áp dụng như cũ.
- Thanh đầu của khung HV (tên màn hình; từ V26-105 không còn giỏ hàng "Cửa hàng" — 017 AC-17.1) và chân thanh bên của khung GV (tên + email) hiện có chỗ cho một nút; prototype `screen-flow-design.html` chưa có "Cài ứng dụng" (đã tìm bằng `scripts/find-in-prototype.mjs`) — khi lệch, spec là chuẩn.
- Phụ thuộc: 001 (phiên đăng nhập, A01 và chuyển về trang định mở, trang chủ theo vai trò), khung GV / HV (shell nền tảng), A05 (nút "Về Dashboard" / "Về trang lớp"), 006 (S08 khi mất mạng), 017 (kết quả chờ gửi lại, Cửa hàng), 020 / 024 (cập nhật thời gian thực), 019 / 021 / 022 / 024 (nút "Quay lại" của màn hình toàn cửa sổ).
- Không có thao tác của GV cho module này ngoài việc tự cài; không có cài đặt workspace nào.
- Bản ghi khởi động (NFR-8) là dữ liệu vận hành, không hiển thị cho GV, không thuộc tiến độ học hay xếp hạng.

## 11. Open Questions

Không có câu hỏi mở mới ở V26-105 (2026-12-09) — chỉ đổi câu chữ vị trí của AC-2.2 (§12 Session 2026-12-09 (V26-105)).
Trước đó: không còn câu hỏi mở — chủ dự án đã trả lời cả 4 câu hỏi ngày 2026-12-04 (xem §12 Session 2026-12-04 (clarify)).

## 12. Clarifications Log

### Session 2026-12-04

- Q: Nút "Cài ứng dụng" dành cho vai trò nào? → A: Cả GV (khung GV, máy tính ≥ 1280 px) và HV (khung HV, điện thoại 360 – 430 px) (REQ-2) (source: stakeholder — chủ dự án, 2026-12-04)
- Q: Có làm thông báo đẩy không? → A: Không, ngoài phạm vi — phase 2 (§9) (source: stakeholder — chủ dự án, 2026-12-04)
- Q: Dùng thư viện PWA hay tự viết? → A: Ưu tiên thông tin ứng dụng viết tay + bộ xử lý ngoại tuyến nhỏ, không thêm vite-plugin-pwa (hiến chương IV, không thêm phụ thuộc) — ưu tiên cho kế hoạch, AC chỉ mô tả hành vi (§10) (source: stakeholder — chủ dự án, 2026-12-04)
- Q: Tên và biểu tượng ứng dụng? → A: "SAT – Học tiếng Trung" / "SAT", chữ "汉" của logo trên nền đỏ thương hiệu (AC-1.1, AC-1.2) (source: assumption — product-analyst: lấy từ yêu cầu và logo hiện có của khung GV / HV; chủ dự án có thể đổi khi duyệt)
- Q: Trình duyệt không có lời mời cài và không phải iPhone / iPad (Firefox, Safari macOS, trình duyệt nhúng Android)? → A: Ẩn nút; không có hướng dẫn riêng (AC-2.4, §9) (source: assumption — product-analyst: phương án thận trọng, đúng yêu cầu "ẩn khi không cài được")
- Q: Hướng dẫn iPhone / iPad hiện trên trình duyệt nào? → A: Mọi trình duyệt của iOS / iPadOS, có câu nhắc mở bằng Safari khi đang ở Zalo / Facebook / Messenger (AC-4.1, AC-4.3) (source: assumption — product-analyst: không nhận biết chắc chắn được trình duyệt nhúng; HV Việt Nam hay mở đường dẫn trong Zalo)
- Q: Khi nào hiển thị "Không có kết nối mạng"? → A: Khi mở ứng dụng / mở hay tải lại một trang, hoặc chuyển sang màn hình mà phần giao diện không tải được; mạng yếu: sau 10 giây; màn hình đã mở giữ cách xử lý mất mạng của module (REQ-5) (source: assumption — product-analyst: không làm đổi hành vi offline có sẵn của 006 / 017 / 020)
- Q: Quy tắc cập nhật đo được? → A: Lần mở / tải lại có mạng đầu tiên sau phát hành chạy phiên bản mới; tệp cũ bị xóa chậm nhất khi lần mở đó kết thúc (AC-7.1, NFR-2, NFR-5) (source: assumption — product-analyst: theo yêu cầu "không giữ bản cũ vô thời hạn"; không bao giờ tự tải lại khi đang dùng)
- Q: Phần 3D có được tải sẵn khi cài không? → A: Không; chỉ tải khi mở màn hình cần nó (AC-6.6, NFR-2) (source: stakeholder — yêu cầu của tác vụ 2026-12-04: không tải trước phần three.js)

### Session 2026-12-04 (clarify)

- Q: Nút "Cài ứng dụng" đặt ở đâu? → A: GV — chân thanh bên, ngay trên tên GV; HV — biểu tượng ở thanh đầu, bên trái giỏ hàng "Cửa hàng" (AC-2.1, AC-2.2) (source: stakeholder — chủ dự án canh, 2026-12-04, phương án A)
- Q: Có thêm nút "Quay lại" ở thanh đầu của khung không? → A: Có, chỉ khi chạy như ứng dụng đã cài, trên màn hình không phải mục chính của thanh tab / thanh bên và không có nút quay lại riêng; giao diện trong trình duyệt không đổi (AC-8.4, AC-8.7) (source: stakeholder — chủ dự án canh, 2026-12-04, phương án A)
- Q: Khi ứng dụng đang mở mà có phiên bản mới thì sao? → A: Chỉ cập nhật ở lần mở / tải lại kế tiếp có mạng; "Đã có phiên bản mới của SAT." chỉ khi một phần cũ không tải được; không bao giờ làm gián đoạn bài thi hay lượt chơi (AC-7.1, AC-7.2, AC-7.3) (source: stakeholder — chủ dự án canh, 2026-12-04, phương án A)
- Q: Có hiển thị "Cài ứng dụng" trên A01 trước khi đăng nhập không? → A: Không — nút chỉ trong khung GV / HV; A01 không có liên kết cài (AC-2.5) (source: stakeholder — chủ dự án canh, 2026-12-04, phương án A)

### Session 2026-12-09 (V26-105)

Theo quyết định V26-105 của chủ sản phẩm (canh, 2026-12-09 — bỏ biểu tượng giỏ hàng trên thanh đầu của HV, 017 AC-17.1;
nguyên văn ở 017 §12 Session 2026-12-09 (V26-105)). Phiên không hỏi lại (headless, orchestrator → product-analyst). Sửa (giữ
mã) AC-2.2; không thêm, không bỏ AC.

- Q: Nút "Cài ứng dụng" của HV đặt "bên trái giỏ hàng" — giờ ở đâu? → A: Ở đầu phải của thanh đầu của khung HV, là nút ngoài cùng bên phải (sau tên màn hình và mọi nút riêng của màn hình), trên mọi màn hình HV có thanh đầu đó, ở mọi chiều rộng — đúng chỗ nút đang hiển thị khi giỏ hàng biến mất (AC-2.2) (source: assumption — product-analyst, V26-105: giữ vị trí đã duyệt ở phương án A ngày 2026-12-04, chỉ bỏ tham chiếu tới giỏ hàng)
- Q: Có đổi gì khác của 025? → A: Không — vai trò, điều kiện hiển thị, cách cài, ngoại tuyến, cập nhật giữ nguyên (source: assumption — product-analyst, V26-105: chỉ đổi câu chữ vị trí)
