---
feature: 020
generated: 2026-11-05
last_run: —
---

# Test cases — 020 Thành phố trực tuyến

<!--
Viết bởi /module 020 (trước khi code, cập nhật lại khi code xong); trạng thái do /test-module 020 ghi sau mỗi lần chạy.
Mỗi test case một dòng bảng, ô đầu "TC-###", ô CUỐI = trạng thái: Pass | Fail | Chưa chạy | Thủ công | Bị chặn.
Văn xuôi tiếng Việt; mã TC, mã AC và đường dẫn giữ nguyên. Không viết code test trong module.
-->

## Tóm tắt

| Tổng | Pass | Fail | Bị chặn | Chưa chạy | Thủ công | Lần chạy cuối |
|------|------|------|---------|-----------|----------|---------------|
| 87 | 0 | 0 | 0 | 84 | 3 | — |

## Dữ liệu và tài khoản dùng chung

- **Máy chủ:** server e2e hermetic (`node .sdd/scripts/sdd.mjs run test:modules -- 020`, NODE_ENV=test) hoặc `npm run dev` sau seed.
  Một tiến trình API (thành phố nằm trong bộ nhớ — ADR-0013). HV kiểm ở 390 × 844 và 1280 × 720.
- **Tài khoản (seed):** GV **Cô Lan** `lan@sat.dev` / `LanHSK2026`; **HV A** = `hv1@sat.dev`, **HV B** = `hv2@sat.dev`, **HV C** = `hv3@sat.dev`
  (mật khẩu `HocVien2026`). Mỗi HV một **context trình duyệt riêng** (cookie riêng). Workspace khác: GV thứ hai đăng ký ở A02,
  tạo + kích hoạt HV.
- **Nhiều HV giả lập:** `POST /api/dev/city/bots {"count":n,"wander":true,"reply":true}` (phiên HV; bot vào thành phố của workspace
  đó, đi lung tung, tự đồng ý lời mời sau 1 giây và trả lời tin riêng); `DELETE /api/dev/city/bots`.
- **Đồng hồ:** `POST /api/dev/clock {"advanceMs":…}` / `DELETE /api/dev/clock`. **Mất mạng:** `context.setOffline(true|false)`.
- **Từ cấm kiểm thử:** "vcl", "đm" / "dm", "fuck", "óc chó" (danh sách thật do chủ sản phẩm cung cấp — §10).
- **Trạng thái S26:** `[data-city]` (JSON) — xem "Đã xây" sau khi code.
- **Đã xây (2026-11-05):**
  - `[data-city]` (ghi mỗi 200 ms — chờ tối đa 600 ms trước khi đọc): `connection` = `connecting|online|lost|failed|replaced|idle`,
    `online` (số "Đang online"), `me`, `metre` (1 mét bản đồ = 1,656 đơn vị), `rules` (`unknown|needed|ok`), `own` (vị trí nhân
    vật của mình), `players` (mỗi HV khác: `id`, `name`, `x`, `z`, `walking`, `busy`, `near`, `sx`/`sy` = điểm thân nhân vật trên
    màn hình để chạm), `invite` (`out`/`in` = id bên kia), `chat` (`with`, `lines`, `ended`), `channel` (`count`, `open`, `unread`,
    `status`), `bubbles` (id người đang có bong bóng), `blocks`.
  - Công cụ dev (phiên HV, chỉ dev / test): `POST /api/dev/city/bots {"count":n,"wander":true,"reply":true}` / `DELETE /api/dev/city/bots`;
    `POST /api/dev/city/rules/reset` (hộp "Quy tắc trò chuyện" hiện lại, AC-8.1); **`POST /api/dev/city/drop`** = đóng luồng của
    chính HV như mạng bị đứt. **Mất mạng thật** cho REQ-9 / AC-1.5 = `context.setOffline(true)` **và** `POST /api/dev/city/drop`
    (giả lập offline của Playwright không cắt luồng SSE đang mở); có lại mạng = `context.setOffline(false)`.
  - Hằng số đã xây: heartbeat 3 s, hết 9 s không heartbeat → rời; luồng đóng → giữ chỗ 9 s (AC-9.5) rồi rời (AC-1.5); kiểm tra tài
    khoản mỗi 3 s (khóa / xóa → rời, AC-10.5 đo được ~3 s); thiết bị coi là mất kết nối sau 2,5 s không có sự kiện, thử lại mỗi 2 s,
    bỏ sau 60 s.
  - Nhãn: nút "Trò chuyện" nổi có tên trợ năng "Trò chuyện với {Tên}"; tên lơ lửng là nút mở thẻ; thẻ người chơi là hộp thoại tiêu
    đề = Họ tên; danh sách là hộp thoại "Người chơi online" (mỗi dòng `[data-player=id]`); bảng riêng là vùng "Trò chuyện với {Tên}";
    ô nhập kênh có tên "Tin nhắn Kênh chung"; tên người gửi trong kênh là nút (mở hộp "Chặn {Tên}?…"); hộp lời mời là
    `alertdialog`. Thông báo ngắn (đã chặn, từ chối, hết hạn, đã hủy, đến gần hơn, đang bận, đã rời thành phố, từ bị thay) là toast.
  - Từ 1024 px hai bảng xếp thành cột 380 px ở mép trái (chat ở trên "Kênh chung"); bản đồ 019 được căn vào phần còn lại.
  - Các ca đo thời gian / khung hình chạy Chromium có GPU (`--use-angle=d3d11 --ignore-gpu-blocklist` trên Windows).

- **Đã xây V26-48 (2026-11-05, khung chat trong suốt, bản đồ rộng hơn):** lớp 020 có `data-mode="3d|2d"` trên `.city-layer`;
  chỉ bản 3D có kiểu kính. Các khung: `.city-panel` ("Kênh chung", trò chuyện riêng), `.city-channel-toggle` (nút thu gọn, chữ
  nằm trong `.city-channel-toggle__face`), `.city-float--waiting` (dòng chờ, chữ trong `span`), và hộp thoại
  `.overlay__panel.city-card` / `.city-players` / `.city-invite` (render ngoài `.city-layer`, không còn lớp phủ tối). Nền khung
  `rgba(232, 245, 255, 0.36)` + `backdrop-filter: blur(12px) saturate(1.25)`, bán kính 18 px; nền riêng của chữ / ô nhập / nút
  `rgba(255, 255, 255, 0.9)` (thanh tiêu đề `.city-panel__head`, mỗi `.city-message`, `.city-input`, `.city-list__row`,
  `.city-card__body`, `.overlay__head` / `.overlay__foot`); viền ô nhập `#7d7565`. Chế độ đặc (AC-12.3): CDP
  `Emulation.setEmulatedMedia` với `features: [{ name: 'prefers-reduced-transparency', value: 'reduce' }]` (hoặc
  `prefers-contrast: more`, `forced-colors: active`) → nền `rgba(250, 252, 255, 0.97)`, không làm nhòe. Ô nhập có placeholder
  "Nhập tin nhắn…" (dấu ba chấm một ký tự). Mặt đi được của server nay là cả bản đồ tới bìa rừng (bot xuất hiện khắp bản đồ).
  Ở mức nhỏ nhất của 019 (dưới 14 px / mét bản đồ) HV khác được vẽ thành "quân cờ" màu trang phục / màu tóc, tên và chạm như
  cũ. NFR-3 (đo của phiên dựng, Chromium có GPU, CPU chậm 4 ×, 99 bot): mức nhỏ nhất ~30 khung hình/giây trung bình (p5 20);
  mức 50 % 19 – 27 (p5 10 – 12, ~1.000 lệnh vẽ với ~20 nhân vật đầy đủ trong khung) — cần đo trên điện thoại tham chiếu (TC-077).

## Danh sách test case

| TC | AC / NFR | Loại | Vai trò | Tiền điều kiện | Các bước | Kết quả mong đợi | Màn hình | Script | Trạng thái |
|----|----------|------|---------|----------------|----------|------------------|----------|--------|------------|
| TC-001 | AC-1.1 | E2E | HV | HV A đăng nhập | 1. Mở S26 (3D). 2. Mở S26 bản 2D (`--disable-webgl`) ở phiên khác của HV B. | Cả hai được tính là đang ở trong thành phố: `[data-city]` `connection:"online"`, "Đang online: 2" ở cả hai | S26 | | Chưa chạy |
| TC-002 | AC-1.2 | E2E | HV | HV A, HV B cùng workspace; B mặc trang bị (011) | 1. A và B mở S26. 2. Trên máy A phóng to quanh B. | Máy A vẽ nhân vật chibi của B đúng trang bị đang mặc tại vị trí của B, Họ tên của B lơ lửng phía trên, không có vòng đánh dấu dưới chân | S26 | | Chưa chạy |
| TC-003 | AC-1.3 | E2E | HV | HV A đang ở S26 | 1. B mở S26 từ S01. 2. B vào sảnh chờ "AI là triệu phú" rồi "Quay lại bản đồ". | Bước 1: trên máy A nhân vật B xuất hiện ở điểm xuất phát giữa quảng trường trong ≤ 2 giây. Bước 2: B xuất hiện lại trước cửa "AI là triệu phú" | S26 | | Chưa chạy |
| TC-004 | AC-1.4 | E2E | HV | HV A, HV B ở S26 | 1. B chọn "Chạy cùng chibi" (màn hình đang tải). 2. B quay lại, chọn "Quay lại". 3. B quay lại, đăng xuất. | Mỗi lần nhân vật B biến mất khỏi máy A trong ≤ 2 giây và "Đang online" giảm | S26 | | Chưa chạy |
| TC-005 | AC-1.5 | E2E | HV | HV A, HV B ở S26 | 1. B: `context.setOffline(true)`. 2. Lặp lại, lần này đóng thẻ của B. | Mỗi lần nhân vật B biến mất khỏi máy A trong ≤ 10 giây | S26 | | Chưa chạy |
| TC-006 | AC-1.6 | E2E | HV | HV A ở S26 một mình | 1. Đọc nút trên thanh trên. 2. B vào, rồi C vào, rồi B rời. | Nút "Đang online: 1" → "Đang online: 2" → "Đang online: 3" → "Đang online: 2", mỗi lần cập nhật trong ≤ 2 giây | S26 | | Chưa chạy |
| TC-007 | AC-1.7 | E2E | HV | HV A ở S26 trong thẻ 1 | 1. A mở S26 ở thẻ 2. 2. Ở thẻ 1 chọn "Dùng ở đây". 3. Máy B đếm nhân vật của A. | Bước 1: thẻ 1 hiện "Bạn đang ở thành phố trên một thẻ hoặc thiết bị khác." + "Dùng ở đây"; B chỉ thấy một nhân vật A, "Đang online" không đổi. Bước 2: thẻ 2 hiện dòng đó, thẻ 1 trở lại thành phố | S26 | | Chưa chạy |
| TC-008 | AC-1.8 | E2E | HV | HV A, HV B ở S26; B đứng trên vỉa hè | 1. A chạm điểm ở phía bên kia B trên cùng vỉa hè; đọc `player` của A mỗi 100 ms. | Nhân vật A đi xuyên qua B theo đúng lộ trình của 019 (không vòng tránh, không bị đẩy); B không di chuyển | S26 | | Chưa chạy |
| TC-009 | AC-2.1 | E2E | HV | HV A, HV B ở S26 | 1. B chạm vỉa hè trước "Cửa hàng". 2. Trên máy A đọc vị trí B (`[data-city].players`) mỗi 100 ms. | Trên máy A nhân vật B bắt đầu đi trong ≤ 500 ms, cùng lộ trình và tốc độ (≈ 4,6 đơn vị/s), có hoạt ảnh bước đi, quay theo hướng đi, dừng đúng tại đích của B (lệch ≤ 0,5 m) | S26 | | Chưa chạy |
| TC-010 | AC-2.2 | E2E | HV | HV B ở S26 | 1. B chạm công trình xa nhất. 2. 2 giây sau A mở S26. | Trên máy A nhân vật B hiện ở giữa lộ trình (không ở điểm xuất phát) rồi đi tiếp tới đích | S26 | | Chưa chạy |
| TC-011 | AC-2.3 | E2E | HV | HV A, HV B ở S26 | 1. B đi tới một điểm rồi đứng yên. 2. So vị trí B trên máy B (`player`) và trên máy A (`players`). | Hai vị trí lệch nhau ≤ 0,5 mét bản đồ (`metre` trong `[data-city]`) | S26 | | Chưa chạy |
| TC-012 | AC-2.4 | E2E | HV | Máy A: `reducedMotion: "reduce"` | 1. B chạm một đích xa. 2. Đọc vị trí B trên máy A ngay sau đó. | Trên máy A nhân vật B ở thẳng đích, không bước đi, không chuyển động chờ | S26 | | Chưa chạy |
| TC-013 | AC-3.1 | E2E | HV | HV A, HV B ở S26, xa nhau | 1. A chạm nhân vật B (điểm `players[].sx, sy`). 2. A đi tới cạnh B, chạm tên lơ lửng của B. | Nhân vật A không đổi đích; thẻ người chơi mở với Họ tên B, "Đi tới" (khi xa), "Chặn", "Đóng"; bước 2: có "Trò chuyện", không có "Đi tới"; khi B bận: nhãn "Đang bận" | S26 | | Chưa chạy |
| TC-014 | AC-3.2 | E2E | HV | HV A, HV B, HV C ở S26; C ở gần A | 1. A chọn "Đang online: 3". | Danh sách "Người chơi online" có B và C (không có A), C trước (nhãn "Ở gần"), rồi theo Họ tên A→Z; mỗi dòng có "Trò chuyện" / "Đi tới" / "Chặn" theo AC-3.1; người bận có "Đang bận" | S26 | | Chưa chạy |
| TC-015 | AC-3.3 | E2E | HV | HV A ở S26 một mình | 1. Chọn "Đang online: 1". | Danh sách hiện "Chưa có ai khác trong thành phố." | S26 | | Chưa chạy |
| TC-016 | AC-3.4 | E2E | HV | HV A, HV B ở S26 xa nhau | 1. A mở thẻ / danh sách, chọn "Đi tới" ở B. | Thẻ / danh sách đóng; nhân vật A đi tới điểm đi được gần B nhất (lúc chọn) theo 019 AC-12.3 | S26 | | Chưa chạy |
| TC-017 | AC-3.5 | E2E | HV | A mở thẻ của B; danh sách mở ở máy C | 1. B đi lại gần A. 2. B nhận lời mời của C. 3. B rời thành phố. | Trong ≤ 1 giây: nhãn "Ở gần" / nút đổi; "Đang bận" hiện; thẻ của B đóng kèm "{Tên B} đã rời thành phố." | S26 | | Chưa chạy |
| TC-018 | AC-4.1 | E2E | HV | HV A ở S26 (3D) và ở bản 2D | 1. Mở rộng "Kênh chung". | Bảng có "Tin nhắn Kênh chung được giữ 24 giờ.", danh sách tin, ô nhập gợi ý "Nhập tin nhắn…", "0/200", "Gửi", "Danh sách chặn" ở cả 3D và 2D | S26 | | Chưa chạy |
| TC-019 | AC-4.2 | E2E | HV | Thiết bị mới (xóa localStorage) | 1. Mở S26 ở 390×844. 2. Mở ở 1280×720. 3. Ở 1280 thu gọn, tải lại. | Bước 1: chỉ nút "Kênh chung" (thu gọn). Bước 2: mở rộng. Bước 3: vẫn thu gọn | S26 | | Chưa chạy |
| TC-020 | AC-4.3 | E2E | HV | 60 tin trong workspace: 5 tin hôm qua 23:50 (đồng hồ dev), 55 tin hôm nay; 1 tin của A | 1. A mở S26, mở rộng "Kênh chung". | Đúng 50 tin mới nhất, cũ trước mới sau; mỗi tin có Họ tên (tin của A ghi "Bạn"), giờ "HH:mm" (tin trước hôm nay "dd/MM HH:mm") và nội dung | S26 | | Chưa chạy |
| TC-021 | AC-4.4 | E2E | HV | Workspace mới không có tin | 1. Mở "Kênh chung". | Dòng "Chưa có tin nhắn nào trong 24 giờ qua. Hãy chào mọi người!" | S26 | | Chưa chạy |
| TC-022 | AC-4.5 | E2E | HV | HV A, HV B, C ở S26; C đã chặn A | 1. A gõ "Chào mọi người!" → Enter. 2. A gửi tiếp bằng nút "Gửi". | Ô nhập của A rỗng; tin hiện ở cuối kênh của A và B trong ≤ 1 giây, cùng thứ tự; C không thấy tin | S26 | | Chưa chạy |
| TC-023 | AC-4.6 | E2E | HV | HV A thu gọn kênh; B gửi tin | 1. B gửi 3 tin. 2. A mở rộng. 3. (API) 120 tin trong khi thu gọn. | Nút "Kênh chung" có số 3 → về 0 khi mở rộng; với 120 tin hiện "99+" | S26 | | Chưa chạy |
| TC-024 | AC-4.7 | E2E | HV | `Kênh chung` có ≥ 30 tin, A mở rộng | 1. A cuộn lên. 2. B gửi tin. 3. A chọn "Có tin nhắn mới". 4. B gửi tiếp khi A ở cuối. | Bước 2: danh sách không tự cuộn, hiện nút "Có tin nhắn mới". Bước 3: về tin mới nhất. Bước 4: tự cuộn tới tin mới | S26 | | Chưa chạy |
| TC-025 | AC-4.8 | E2E | HV | Một tin gửi lúc T | 1. A mở S26 lúc T + 23 giờ 59 phút (dời đồng hồ dev). 2. Dời đồng hồ thêm 2 phút, không tải lại. 3. B mở S26. | Bước 1: tin còn. Bước 2: tin biến mất khỏi bảng đang mở của A. Bước 3: B không thấy tin; `GET /api/city/channel` không trả tin đó | S26 | | Chưa chạy |
| TC-026 | AC-4.9 | E2E | HV | HV A, HV B ở S26 | 1. B gửi tin "Kênh chung". 2. Trên máy A tìm bong bóng trên đầu B. | Không có bong bóng lời nói nào (`[data-city].bubbles` rỗng); tin chỉ ở bảng "Kênh chung" | S26 | | Chưa chạy |
| TC-027 | AC-4.10 | E2E | HV | `page.route` chặn `GET /api/city/channel` | 1. Mở S26, mở rộng "Kênh chung". 2. Đi lại, mở "Đang online". 3. Gỡ chặn, "Thử lại". | Bước 1: "Không tải được Kênh chung." + "Thử lại". Bước 2: vẫn dùng được. Bước 3: tin hiện | S26 | | Chưa chạy |
| TC-028 | AC-5.1 | E2E | HV | HV A ở S26 kênh mở rộng; trò chuyện riêng với B | 1. Gõ 3 khoảng trắng. 2. Dán 250 ký tự. 3. Gõ "你好 xin chào 😀". | Bước 1: "Gửi" tắt. Bước 2: ô giữ 200 ký tự, "200/200". Bước 3: bộ đếm tăng theo từng ký tự nhìn thấy (chữ Hán, chữ có dấu, biểu tượng = 1); như vậy ở cả ô trò chuyện riêng | S26 | | Chưa chạy |
| TC-029 | AC-5.2 | API | HV | Phiên HV, `cid` của luồng | 1. `POST /api/city/channel {"text":"   "}`. 2. `{"text": 201 ký tự}`. 3. `POST /api/city/chat/messages` tương tự. | 400 mã `CITY_MESSAGE_INVALID`, không ai nhận tin; giao diện hiện "Tin nhắn phải có từ 1 đến 200 ký tự." | S26 | | Chưa chạy |
| TC-030 | AC-5.3 | E2E | HV | HV A, HV B ở S26; từ cấm kiểm thử: "vcl", "đm", "fuck", "óc chó" | 1. A gửi "Bạn VCL thật", "dm ơi", "Oc Cho quá", "fuck". 2. A gửi "vclass" (từ khác chứa từ cấm). | Bước 1: A và B thấy "Bạn *** thật", "*** ơi", "*** quá", "***"; A thấy "Một số từ không phù hợp đã được thay bằng ***."; tin lưu (GET channel) cũng là "***". Bước 2: giữ nguyên "vclass" | S26 | | Chưa chạy |
| TC-031 | AC-5.4 | E2E | HV | HV A ở S26 | 1. Gửi 2 tin cách nhau 0,3 giây. 2. Gửi 20 tin cách nhau 1,1 giây, rồi tin thứ 21. | Bước 1: tin 2 bị từ chối, nội dung còn trong ô, "Bạn gửi tin nhắn quá nhanh. Vui lòng chờ 1 giây.". Bước 2: tin 21 bị từ chối với số giây còn lại (làm tròn lên); tin bị từ chối không tính | S26 | | Chưa chạy |
| TC-032 | AC-5.5 | E2E | HV | HV A, HV B ở S26 | 1. A gửi "<b>đậm</b> https://vd.com <img src=x> 学习 xué xí   cách 😀". | B thấy đúng chuỗi đó dạng văn bản thuần (không in đậm, không liên kết bấm được, không ảnh), giữ chữ Hán, pinyin có dấu, tiếng Việt, biểu tượng và khoảng trắng bên trong | S26 | | Chưa chạy |
| TC-033 | AC-5.6 | E2E | HV | HV A ở S26, kênh mở; trò chuyện riêng với B | 1. `page.route` làm `POST /api/city/channel` lỗi 500, gửi. 2. Tương tự với tin riêng. | Nội dung còn trong ô, tin không hiện như đã gửi, "Không gửi được tin nhắn. Vui lòng thử lại." | S26 | | Chưa chạy |
| TC-034 | AC-6.1 | E2E | HV | HV A, HV B, C, D, E ở S26 | 1. A đi tới cách B ≤ 3 m. 2. B, C, D, E cùng đứng gần A. 3. A đi xa B. 4. B bận. | Bước 1: nút "Trò chuyện" nổi cạnh tên B (và trên thẻ, danh sách). Bước 2: chỉ 3 người gần nhất có nút nổi. Bước 3–4: nút nổi của B biến mất trong ≤ 1 giây | S26 | | Chưa chạy |
| TC-035 | AC-6.2 | E2E | HV | HV A gần HV B | 1. A chọn "Trò chuyện" ở B. | A thấy "Đang chờ {Tên B} đồng ý…" + "Hủy lời mời"; trong ≤ 1 giây B thấy hộp "{Tên A} muốn trò chuyện với bạn." + "Đồng ý" + "Từ chối" | S26 | | Chưa chạy |
| TC-036 | AC-6.3 | E2E | HV | A đã mời B | 1. A đi xa B. 2. B chọn "Đồng ý" trong 30 giây. | Cả hai mở bảng "Trò chuyện với …" (REQ-7) | S26 | | Chưa chạy |
| TC-037 | AC-6.4 | E2E | HV | A đã mời B | 1. B chọn "Từ chối". | Hộp ở B đóng; A thấy "{Tên B} đã từ chối lời mời." | S26 | | Chưa chạy |
| TC-038 | AC-6.5 | E2E | HV | A đã mời B | 1. Chờ 31 giây không trả lời. 2. (API) B `POST invites/:id/accept` sau đó. | Hộp ở cả hai đóng; A thấy "Lời mời đã hết hạn."; bước 2 bị từ chối, không mở trò chuyện | S26 | | Chưa chạy |
| TC-039 | AC-6.6 | E2E | HV | A đã mời B (3 lần) | 1. A chọn "Hủy lời mời". 2. Mời lại, A chọn "Quay lại" (rời). 3. Mời lại, B vào sảnh chờ. | Lời mời đóng ở cả hai; bên còn ở thành phố thấy "Lời mời đã bị hủy." | S26 | | Chưa chạy |
| TC-040 | AC-6.7 | E2E | HV | A đã mời B; C ở gần cả hai | 1. C xem A và B. 2. A xem nút "Trò chuyện" của C. | C thấy nhãn "Đang bận" thay cho "Trò chuyện" ở A và B; trên máy A mọi nút "Trò chuyện" tắt | S26 | | Chưa chạy |
| TC-041 | AC-6.8 | API | HV | A, B ở thành phố; B đang bận; C đã rời; D ở xa | 1. A `POST /api/city/invites {to:B}`. 2. `{to:C}`. 3. `{to:D}` (A dùng 3D). | Không gửi lời mời; A thấy lần lượt "{Tên B} đang bận. Hãy thử lại sau.", "{Tên C} đã rời thành phố.", "Hãy đến gần {Tên D} hơn để trò chuyện." (mã `CITY_BUSY`, `CITY_LEFT`, `CITY_TOO_FAR`) | S26 | | Chưa chạy |
| TC-042 | AC-7.1 | E2E | HV | A mời B, B đồng ý | 1. Đọc bảng ở hai bên. | Mỗi bên có "Trò chuyện với {Tên bên kia}", "Cuộc trò chuyện này không được lưu lại.", danh sách tin, ô nhập (có tiêu điểm), "0/200", "Gửi", "Chặn", "Kết thúc" | S26 | | Chưa chạy |
| TC-043 | AC-7.2 | E2E | HV | A, B đang trò chuyện riêng | 1. A gửi "你好!". 2. B trả lời "Chào bạn". | Mỗi tin hiện ở cả hai bảng trong ≤ 1 giây; tin của mình ghi "Bạn", kèm giờ HH:mm | S26 | | Chưa chạy |
| TC-044 | AC-7.3 | E2E | HV | A, B đang trò chuyện; C ở gần | 1. A gửi tin 80 ký tự. 2. Đo thời gian bong bóng. 3. A gửi tin kế trước 5 giây. | Trên máy A và B: bong bóng trên đầu A với 60 ký tự đầu + "…", 5 giây hoặc tới tin kế; máy C không có bong bóng | S26 | | Chưa chạy |
| TC-045 | AC-7.4 | API | HV | A, B trò chuyện; C ở thành phố ghi mọi sự kiện luồng | 1. A và B gửi 5 tin. 2. Đọc sự kiện của C. | C không nhận nội dung, bong bóng hay danh tính người cùng trò chuyện; chỉ `busy` của A và B (nhãn "Đang bận") | S26 | | Chưa chạy |
| TC-046 | AC-7.5 | E2E | HV | A, B đang trò chuyện | 1. A đi tới công trình xa nhất (không vào), B ở quảng trường. 2. Gửi tin cả hai phía, gửi "Kênh chung", kéo, phóng to. | Cuộc trò chuyện vẫn mở, tin vẫn tới; đi lại / kéo / phóng to / "Kênh chung" vẫn dùng được | S26 | | Chưa chạy |
| TC-047 | AC-7.6 | E2E | HV | A, B đang trò chuyện | 1. A chọn "Kết thúc" → "Ở lại". 2. "Kết thúc" → "Kết thúc". | Bước 1: hộp "Kết thúc trò chuyện với {Tên B}? Tin nhắn sẽ không được lưu lại.", "Ở lại" giữ nguyên. Bước 2: bảng của A đóng; bảng B hiện "{Tên A} đã rời cuộc trò chuyện.", ô nhập và "Gửi" tắt, "Kết thúc" → "Đóng" | S26 | | Chưa chạy |
| TC-048 | AC-7.7 | E2E | HV | A, B đang trò chuyện (2 lần) | 1. A vào "Cửa hàng". 2. Lần 2: A `setOffline(true)` > 10 giây. | Bảng B hiện "{Tên A} đã rời cuộc trò chuyện." như phần bên kia của AC-7.6 | S26 | | Chưa chạy |
| TC-049 | AC-7.8 | E2E | HV | A, B trò chuyện 5 tin rồi kết thúc | 1. A tải lại S26. 2. B mở S26 trên thiết bị khác. 3. Tìm nội dung trong MongoDB và nhật ký server. | Không có lại nội dung ở đâu; 0 bản ghi / dòng nhật ký chứa nội dung | S26 | | Chưa chạy |
| TC-050 | AC-8.1 | E2E | HV | HV chưa từng chọn "Tôi đã hiểu" (`POST /api/dev/city/rules/reset` hoặc HV mới) | 1. Mở S26. 2. Thử gửi tin và mời trước khi chọn. 3. Bấm "Quay lại". | Hộp "Quy tắc trò chuyện" với 5 dòng §7 nguyên văn + "Tôi đã hiểu"; "Gửi" và "Trò chuyện" tắt; "Quay lại" vẫn rời S26 | S26 | | Chưa chạy |
| TC-051 | AC-8.2 | E2E | HV | Như TC trước | 1. Chọn "Tôi đã hiểu". 2. Mở S26 trên trình duyệt khác cùng tài khoản. | Hộp đóng, gửi được; không hiện lại trên trình duyệt khác | S26 | | Chưa chạy |
| TC-052 | AC-8.3 | E2E | HV | HV A, HV B ở S26 | 1. A chọn "Chặn" trên thẻ B → "Hủy". 2. "Chặn" → "Chặn". 3. Lặp từ danh sách, từ bảng trò chuyện, từ tên người gửi trong "Kênh chung" (B offline). | Hộp "Chặn {Tên B}? Bạn sẽ không nhận lời mời trò chuyện và không thấy tin nhắn Kênh chung của người này nữa."; sau xác nhận "Đã chặn {Tên B}."; còn sau khi đăng nhập lại / thiết bị khác | S26 | | Chưa chạy |
| TC-053 | AC-8.4 | E2E | HV | A đã chặn B; B có 3 tin trong kênh | 1. A mở kênh. 2. B gửi tin mới. 3. A đứng gần B. 4. B mời A. | Tin của B (cũ và mới) không hiện ở A; không có "Trò chuyện" cho B trên máy A; A không nhận lời mời | S26 | | Chưa chạy |
| TC-054 | AC-8.5 | E2E | HV | A đã chặn B; C ở thành phố | 1. B mời A, chờ 31 giây. 2. B gửi tin kênh. 3. B và A xem nhau. | B thấy "Đang chờ…" rồi "Lời mời đã hết hạn."; C thấy tin của B; A và B vẫn thấy nhân vật của nhau | S26 | | Chưa chạy |
| TC-055 | AC-8.6 | E2E | HV | A, B đang trò chuyện (lần 2: có lời mời đang chờ) | 1. A chặn B. | Cuộc trò chuyện kết thúc như AC-7.6 (B thấy "{Tên A} đã rời cuộc trò chuyện."); lần 2: lời mời đóng như AC-6.6 | S26 | | Chưa chạy |
| TC-056 | AC-8.7 | E2E | HV | A chưa chặn ai; rồi chặn B rồi C | 1. "Danh sách chặn". 2. Mở lại sau khi chặn. | Bước 1: "Bạn chưa chặn ai.". Bước 2: C rồi B (gần nhất trước), mỗi người có "Bỏ chặn" | S26 | | Chưa chạy |
| TC-057 | AC-8.8 | E2E | HV | A đã chặn B; B có tin trong 24 giờ | 1. A "Bỏ chặn" B. | "Đã bỏ chặn {Tên B}."; tin của B hiện lại trong kênh; mời được nhau | S26 | | Chưa chạy |
| TC-058 | AC-9.1 | E2E | HV | HV A, HV B ở S26 | 1. A `setOffline(true)`. 2. Đi lại, kéo, phóng to, chọn công trình, mở "Lịch sử xu" (khi mạng có lại). | Trong ≤ 3 giây: dải "Mất kết nối. Đang kết nối lại…", nhân vật B và nút "Đang online" ẩn, "Gửi" và "Trò chuyện" tắt (nội dung đang gõ còn); bản đồ vẫn dùng được | S26 | | Chưa chạy |
| TC-059 | AC-9.2 | E2E | HV | A mất kết nối | 1. Ghi các yêu cầu tới `/api/city/stream` trong 20 giây. | Ít nhất một lần thử mỗi 5 giây, không cần tải lại trang | S26 | | Chưa chạy |
| TC-060 | AC-9.3 | E2E | HV | A mất kết nối 8 giây; trong lúc đó B gửi 2 tin kênh và đi chỗ khác | 1. A `setOffline(false)`. | Dải biến mất; B hiện ở vị trí mới; "Đang online" đúng; 2 tin được bổ sung không lặp; B thấy A ở vị trí hiện tại của A | S26 | | Chưa chạy |
| TC-061 | AC-9.4 | E2E | HV | A mất kết nối | 1. Chờ 61 giây. 2. `setOffline(false)`, chọn "Thử lại". | Bước 1: "Không kết nối được thành phố trực tuyến. Bạn vẫn dùng được bản đồ và trò chơi." + "Thử lại", không còn thử tự động. Bước 2: kết nối lại | S26 | | Chưa chạy |
| TC-062 | AC-9.5 | E2E | HV | A, B đang trò chuyện 3 tin | 1. A mất kết nối 6 giây rồi có lại. | Cuộc trò chuyện còn ở cả hai, nội dung đang hiển thị giữ nguyên, gửi tiếp được | S26 | | Chưa chạy |
| TC-063 | AC-9.6 | E2E | HV | A, B đang trò chuyện; B mất kết nối | 1. A gửi tin trong lúc B mất kết nối (≤ 8 giây). | Không gửi, nội dung còn, "{Tên B} đang mất kết nối. Tin nhắn chưa được gửi." | S26 | | Chưa chạy |
| TC-064 | AC-10.1 | API | HV | 2 workspace, mỗi nơi 3 HV ở thành phố | 1. Ghi mọi sự kiện luồng và phản hồi của từng HV. | Chỉ có nhân vật, Họ tên, vị trí, bận và tin của HV cùng workspace | S26 | | Chưa chạy |
| TC-065 | AC-10.2 | E2E | Khách | Chưa đăng nhập / phiên hết hạn | 1. Mở `/giai-tri`. 2. `GET /api/city/stream`, `POST /api/city/channel` không cookie. | Bước 1: A01 kèm returnTo, sau đăng nhập về S26. Bước 2: 401, không có dữ liệu thành phố | S26 | | Chưa chạy |
| TC-066 | AC-10.3 | API | GV + HV | GV; HV A; HV X ở workspace khác | 1. GV `GET /api/city/stream`, `POST /api/city/channel`. 2. A `POST /api/city/invites {to: X}`, `{to: id không có}`, `POST /api/city/blocks {userId: X}`. | Mọi yêu cầu: 404 `NOT_FOUND` cùng một câu trả lời, không dữ liệu thành phố | S26 | | Chưa chạy |
| TC-067 | AC-10.4 | E2E | GV | GV đăng nhập; HV có tin, chặn | 1. Duyệt mọi mục thanh bên GV, T11, S09 / S12 của HV. | Không màn hình GV nào có người online, vị trí, tin nhắn, lời mời hay danh sách chặn | S26 | | Chưa chạy |
| TC-068 | AC-10.5 | E2E | GV + HV | HV A, HV B trò chuyện riêng; B có tin kênh | 1. GV khóa B (T11). | Trong ≤ 10 giây nhân vật B biến mất ở A, bảng A hiện "{Tên B} đã rời cuộc trò chuyện."; tin kênh của B vẫn hiện | S26 | | Chưa chạy |
| TC-069 | AC-10.6 | E2E | GV + HV | B ở thành phố, có tin kênh, A đã chặn B, B chặn C | 1. GV xóa B. | B bị ngắt ≤ 10 giây; tin của B biến mất ngay khỏi kênh của mọi người; B biến mất khỏi "Danh sách chặn" của A; MongoDB không còn tin, chặn, ghi nhận quy tắc của B | S26 | | Chưa chạy |
| TC-070 | AC-10.7 | E2E | GV + HV | B có tin kênh, A ở thành phố | 1. GV sửa Họ tên B. 2. A rời và vào lại S26. | Tên mới ở tên lơ lửng, thẻ, danh sách, "Danh sách chặn" và mọi tin kênh của B | S26 | | Chưa chạy |
| TC-071 | AC-11.1 | E2E | HV | HV A, HV B ở S26 | 1. Chỉ dùng bàn phím: Tab tới "Đang online", mở danh sách, "Trò chuyện"; Tab tới ô "Kênh chung", Enter gửi, Esc thu gọn; mở "Danh sách chặn"; hộp quy tắc. | Mọi chức năng dùng được, tiêu điểm nhìn thấy được, mọi nút có tên đọc được | S26 | | Chưa chạy |
| TC-072 | AC-11.2 | E2E | HV | Tiêu điểm của B đang ở ô "Kênh chung" | 1. A mời B. 2. B chọn "Từ chối". | Tiêu điểm vào "Đồng ý"; vùng thông báo đọc "{Tên A} muốn trò chuyện với bạn."; đóng hộp → tiêu điểm về ô "Kênh chung" | S26 | | Chưa chạy |
| TC-073 | AC-11.3 | E2E | HV | A trò chuyện riêng với B; kênh mở rộng | 1. B gửi tin riêng. 2. C gửi tin kênh. 3. Thu gọn kênh, C gửi tiếp. | Vùng `aria-live="polite"` đọc "{Tên} : {nội dung}" ở bước 1, 2; bước 3 không đọc tin kênh | S26 | | Chưa chạy |
| TC-074 | AC-11.4 | E2E | HV | A dùng bản 2D (`--disable-webgl`); B dùng 3D ở xa điểm xuất phát | 1. A mở "Đang online", "Trò chuyện" với B. 2. B đồng ý, trò chuyện. 3. B xem nhân vật A. | A mời được không cần ở gần, không có "Đi tới" hay bong bóng; B thấy A đứng yên ở điểm xuất phát | S26 | | Chưa chạy |
| TC-075 | NFR-1 | Thủ công | HV | 100 HV (bot `POST /api/dev/city/bots {"count":98,"wander":true}`) + 2 trình duyệt, mạng 4G giả lập | 1. Đo chạm đích → người xem thấy đi; vào → xuất hiện; tin → nhận; lời mời → hiện; kênh 50 tin hiển thị. | p95 ≤ 500 ms / ≤ 2 s / ≤ 1 s / ≤ 1 s / ≤ 2 s | S26 | | Thủ công |
| TC-076 | NFR-2 | Thủ công | HV | Kiểm thử tải 30 phút: 100 HV một workspace đi liên tục, 20 tin / s; 1.000 HV toàn hệ thống | 1. Chạy tải, đo NFR-1. | Vẫn đạt NFR-1 | S26 | | Thủ công |
| TC-077 | NFR-3 | Thủ công | HV | Điện thoại tham chiếu 017; 100 HV (99 bot `wander`); "Kênh chung" trong suốt đang mở rộng | 1. 60 giây đi lại và chat ở góc nhìn ban đầu của 019 (mức 50 %, tới 50 nhân vật trong khung), đọc `fps`. 2. Thu nhỏ hết cỡ (cả 100 nhân vật trong khung), 60 giây, đọc `fps`. 3. Đo dung lượng luồng. | Mỗi bước 1 – 2: trung vị ≥ 30 fps, p5 ≥ 20; ≤ 20 KB/s mỗi thiết bị | S26 | | Thủ công |
| TC-078 | NFR-4 | E2E | HV | 1.000 tin + 50 lần mất / có lại kết nối (script) | 1. Đếm tin lặp, tin mất, thứ tự ở mọi HV; đo thời gian kết nối lại. | 0 lặp, 0 mất, cùng thứ tự; kết nối lại p95 ≤ 5 s | S26 | | Chưa chạy |
| TC-079 | NFR-5 | API | HV | Bộ yêu cầu giả mạo | 1. Gửi tin với `cid` của HV khác; tin rỗng / 201; vượt tốc độ; lời mời xa / bận / workspace khác; accept lời mời không phải của mình / hết hạn; `move` tới điểm ngoài mặt đi được (server tự tìm đường) ; luồng của GV / không phiên. | 100% bị từ chối, không thay đổi gì; vị trí luôn trên mặt đi được và đúng tốc độ | S26 | | Chưa chạy |
| TC-080 | NFR-6 | API | HV + GV | 2 workspace × 3 HV online; 100 cuộc trò chuyện kiểm thử | 1. Ghi mọi sự kiện. 2. Tìm nội dung riêng trong MongoDB + nhật ký. 3. Đọc tin > 24 giờ qua mọi API. 4. GV gọi mọi API city. | 0 trường workspace khác; 0 byte nội dung riêng; 0 tin > 24 h; GV 404 | S26 | | Chưa chạy |
| TC-081 | NFR-7 | API | HV | Nhật ký server (pino) | 1. Thực hiện vào / rời, gửi, từ chối, mời (5 kết quả), trò chuyện, chặn / bỏ chặn, khóa / xóa. 2. Đọc nhật ký. | 100% có dòng `city.*` với thời điểm, userId, workspaceId, action, result; 0 nội dung, Họ tên, email | S26 | | Chưa chạy |
| TC-082 | NFR-8 | E2E | HV | axe-core; 3 cảnh sau khung chat trong suốt: bãi cỏ / trời sáng, mái nhà tối, nhiều nhân vật (bot) | 1. Chạy axe trên S26 với kênh, trò chuyện, hộp lời mời, thẻ, danh sách, danh sách chặn, quy tắc, dải kết nối mở. 2. Với mỗi cảnh, đo tương phản của chữ / biểu tượng trên các khung trong suốt so với màu thực tế ngay sau chúng (ảnh chụp). | 0 lỗi AA; tương phản chữ ≥ 4,5:1, biểu tượng ≥ 3:1 ở 100% lần đo; 100% chức năng bằng bàn phím; thông báo đúng AC-11.2, AC-11.3 | S26 | | Chưa chạy |
| TC-083 | NFR-9 | E2E | HV | 360×640 – 430×932; 1024 – 1920 px | 1. Đo chiều cao bảng mở, ô nhập khi bàn phím ảo mở (viewport giảm 300 px), số bảng mở; độ rộng bảng; cỡ / tương phản / cắt tên; vùng chạm; cuộn ngang. | Điện thoại: bảng ≤ 50% cao, ô nhập thấy được, một bảng mở rộng; ≥ 1024: ≤ 400 px mỗi bảng, hai bảng cùng lúc; tên ≥ 12 px, 4,5:1, > 24 ký tự cắt "…"; nút ≥ 44×44; không cuộn ngang | S26 | | Chưa chạy |
| TC-084 | AC-12.1 | E2E | HV A + HV B | 1280×720 và 390×844; A có lời mời của B, rồi trò chuyện với B; vài bot `wander` | 1. Mở "Kênh chung" (và xem nút "Kênh chung" khi thu gọn), "Người chơi online", thẻ người chơi, hộp lời mời, dòng "Đang chờ … đồng ý…", bảng trò chuyện riêng. 2. Với mỗi khung đọc kiểu đã tính (`getComputedStyle`: `background-color`, `backdrop-filter`, `border-radius`, `border`) và chụp ảnh. | Mỗi khung: nền bán trong suốt với độ đục 0,2 – 0,5 kèm `backdrop-filter: blur(…)` (hoặc 0,5 – 0,7 khi trình duyệt không hỗ trợ làm nhòe), bán kính góc ≥ 16 px, viền sáng mảnh; trong ảnh nhà, đường và nhân vật phía sau khung vẫn nhận ra được | S26 | | Chưa chạy |
| TC-085 | AC-12.2 | E2E | HV | Các khung của TC-084 mở; 3 cảnh phía sau (bãi cỏ / trời sáng, mái nhà tối, nhiều nhân vật) | 1. Với mỗi chữ, biểu tượng, ô nhập và nút trên các khung: đọc nền riêng phía sau nó (`background-color` của chính nó hoặc khối bao gần nhất trong khung). 2. Đo tương phản trong ảnh chụp ở 3 cảnh. | Mỗi chữ / biểu tượng / ô nhập / nút nằm trên một nền riêng có độ đục ≥ 0,85 (bong bóng tin nhắn, thanh tiêu đề, ô nhập, nút); tương phản chữ ≥ 4,5:1, biểu tượng và viền ô nhập ≥ 3:1 ở cả 3 cảnh | S26 | | Chưa chạy |
| TC-086 | AC-12.3 | E2E | HV | CDP `Emulation.setEmulatedMedia` với `prefers-reduced-transparency: reduce`; rồi `prefers-contrast: more`; rồi `forced-colors: active` | 1. Mở các khung của TC-084 ở mỗi chế độ, đọc độ đục nền và hộp (`getBoundingClientRect`) của từng khung. 2. Gửi một tin, mời, chặn như thường. | Mỗi chế độ: nền khung có độ đục ≥ 0,95; vị trí và kích thước các khung bằng với chế độ thường (± 1 px); mọi chức năng vẫn dùng được | S26 | | Chưa chạy |
| TC-087 | AC-12.4 | E2E | HV | "Kênh chung" mở, có vài tin; một bot đứng sau khung | 1. Bấm vào phần trong suốt của khung (lề giữa các tin, khoảng trống dưới tin cuối). 2. Nhấn giữ ở đó và kéo 80 px. 3. Bấm vào phần trong suốt của thẻ người chơi. | Không đặt đích cho nhân vật (`goal` trong `[data-village]` không đổi), không mở thẻ của nhân vật phía sau, không chọn công trình, bản đồ không dịch (`target` không đổi) | S26 | | Chưa chạy |

## Ghi chú lần chạy

<!-- Mới nhất ở trên. -->
