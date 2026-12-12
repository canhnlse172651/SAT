---
feature: 025
generated: 2026-12-04
last_run: 2026-12-09-0656-v105
---

# Test cases — 025 Ứng dụng cài đặt (PWA)

<!--
Viết bởi /module NNN (trước khi code, cập nhật lại khi code xong); trạng thái do /test-module NNN ghi sau mỗi lần chạy
(agent QA chạy từng test case như người dùng thật bằng Playwright MCP). scripts/sync-state.mjs đọc file này cho dashboard:
  - mỗi test case một dòng bảng, ô đầu "TC-###", ô CUỐI = trạng thái: Pass | Fail | Chưa chạy | Thủ công | Bị chặn
  - front-matter last_run = thời điểm chạy gần nhất (giờ Việt Nam)
Văn xuôi tiếng Việt; mã TC, mã AC và đường dẫn giữ nguyên.
-->

## Tóm tắt

| Tổng | Pass | Fail | Bị chặn | Chưa chạy | Thủ công | Lần chạy cuối |
|------|------|------|---------|-----------|----------|---------------|
| 60 | 56 | 0 | 0 | 0 | 4 | [2026-12-09-0656-v105](testing/runs/2026-12-09-0656-v105/report.md) |

## Dữ liệu và tài khoản dùng chung

- **Máy chủ:** bản build production (`tests/e2e/server.mjs`, cùng máy chủ với e2e) — service worker chỉ đăng ký thật trên
  bản này. localhost được trình duyệt coi là an toàn (cài được, service worker chạy).
- **Tài khoản:** seed (`npm run seed -w @sat/api`) hoặc `POST /api/dev/session`: GV "Cô Lan" (`lan@sat.dev`), HV `hv1@sat.dev`,
  `hv2@sat.dev`; một GV + HV ở workspace thứ hai tạo bằng `POST /api/dev/session { role, workspaceId }` khi cần (NFR-3).
  Lớp có ít nhất 1 bài và 1 bộ bài tập đã đặt hạn (để mở S02, S11, S05).
- **Kích thước:** GV 1280 × 800, HV 390 × 844 (điện thoại).
- **Giả lập lời mời cài** (Chromium headless không tự mời): trước khi tải trang, init script ghi lại; sau khi trang tải,
  phát `window.dispatchEvent(Object.assign(new Event('beforeinstallprompt', { cancelable: true }), { prompt: async () => {}, userChoice: Promise.resolve({ outcome: 'accepted' | 'dismissed', platform: 'web' }) }))`;
  "trình duyệt từ chối" = `prompt` ném lỗi. "Trình duyệt báo đã cài xong" = `window.dispatchEvent(new Event('appinstalled'))`.
- **Giả lập ứng dụng đã cài:** init script ghi đè `window.matchMedia` để `(display-mode: standalone)` trả `matches: true`
  (giữ nguyên mọi truy vấn khác).
- **Giả lập iPhone / iPad:** Playwright device "iPhone 13" (UA iPhone) hoặc UA iPad đời mới (`Macintosh` + `navigator.maxTouchPoints = 5`).
- **Mất mạng:** `context.setOffline(true)`; mạng chậm: `page.route('**/*', …)` trì hoãn tài liệu điều hướng > 10 s, hoặc
  chặn phản hồi của máy chủ. Phần giao diện cũ biến mất: `page.route('**/assets/<chunk>.js', r => r.fulfill({ status: 404 }))`
  cho chunk của một màn hình chưa mở.
- **V26-105 (2026-12-09):** thanh đầu của khung HV không còn biểu tượng giỏ hàng "Cửa hàng" (017 AC-17.1); "Cài ứng dụng" là nút ngoài cùng bên phải (AC-2.2). TC-009, TC-010 viết lại theo đó, trạng thái "Chưa chạy"; script cũ kiểm "bên trái giỏ hàng" — QA viết lại.
- **Service worker:** kiểm tra bằng `navigator.serviceWorker.getRegistration()`, `caches.keys()` / `caches.open(k).keys()`.

## Danh sách test case

| TC | AC / NFR | Loại | Vai trò | Tiền điều kiện | Các bước | Kết quả mong đợi | Màn hình | Script | Trạng thái |
|----|----------|------|---------|----------------|----------|------------------|----------|--------|------------|
| TC-001 | AC-1.1 | API | Khách | Bản build production | 1. Mở `/`. 2. Đọc `<link rel="manifest">` và tải `/manifest.webmanifest` | Manifest trả 200, `name` = "SAT – Học tiếng Trung", `short_name` = "SAT", `display` = "standalone"; trang có `<link rel="manifest">` | A01 | [TC-001](testing/e2e/TC-001.spec.ts) | Pass |
| TC-002 | AC-1.2 | API | Khách | — | 1. Tải từng biểu tượng trong `icons` của manifest | Có biểu tượng PNG 192 × 192 và 512 × 512 và một biểu tượng `purpose: "maskable"` 512 × 512; mỗi tệp trả 200 `image/png`; ảnh là chữ "汉" trắng trên nền đỏ thương hiệu, bản maskable để chữ trong vùng an toàn 80 % | A01 | [TC-002](testing/e2e/TC-002.spec.ts) | Pass |
| TC-003 | AC-1.2 | Thủ công | Khách | Android thật | 1. Cài SAT. 2. Nhìn biểu tượng trên màn hình chính (khung tròn) | Chữ "汉" rõ nét, không bị cắt | — | | Thủ công |
| TC-004 | AC-1.3 | API | Khách | — | 1. Đọc manifest | `display` = "standalone", `start_url` = "/", `scope` = "/" (mở trong cửa sổ riêng không có thanh trình duyệt) | — | [TC-004](testing/e2e/TC-004.spec.ts) | Pass |
| TC-005 | AC-1.4 | E2E | GV, HV, Khách | Giả lập ứng dụng đã cài | 1. Chưa đăng nhập, mở `start_url` `/` → ghi màn hình. 2. Đăng nhập GV ở A01. 3. Đăng xuất, đăng nhập HV. 4. Mở lại `/` với phiên HV | Bước 1: A01. Bước 2: T01 (Dashboard). Bước 3: S01 (Lớp của tôi). Bước 4: S01 | A01, T01, S01 | [TC-005](testing/e2e/TC-005.spec.ts) | Pass |
| TC-006 | AC-1.5 | API | Khách | — | 1. Đọc manifest | `theme_color` = "#c0362c" (đỏ thương hiệu), `background_color` = "#f6f3ec" (kem nền trang) | — | [TC-006](testing/e2e/TC-006.spec.ts) | Pass |
| TC-007 | AC-2.1 | E2E | GV | 1280 px, giả lập lời mời cài | 1. Đăng nhập GV, mở T01. 2. Phát lời mời cài. 3. Mở T02, T05 | Nút "Cài ứng dụng" (biểu tượng tải xuống + chữ) ở chân thanh bên, ngay trên tên GV, trên T01, T02, T05 | T01 | [TC-007](testing/e2e/TC-007.spec.ts) | Pass |
| TC-008 | AC-2.1 | E2E | GV | 1280 px, UA iPad đời mới | 1. Đăng nhập GV, mở T01 (không phát lời mời) | Nút "Cài ứng dụng" hiện ở chân thanh bên | T01 | [TC-008](testing/e2e/TC-008.spec.ts) | Pass |
| TC-009 | AC-2.2 (V26-105) | E2E | HV | 390 px, giả lập lời mời cài | 1. Đăng nhập HV, mở S01. 2. Phát lời mời cài. 3. Mở S07, S10; đổi sang 1280 px. 4. Ở mỗi màn hình, đo hộp bao của mọi nút trên thanh đầu của khung HV | Nút có tên dễ tiếp cận "Cài ứng dụng" (biểu tượng tải xuống) ở đầu phải của thanh đầu của khung HV — nút ngoài cùng bên phải của thanh (không nút nào của thanh có mép phải lớn hơn) —, trên mọi màn hình đó ở cả hai chiều rộng; thanh không có biểu tượng giỏ hàng hay nút "Cửa hàng"; rê chuột hiện chú thích "Cài ứng dụng" | S01 | [TC-009](testing/e2e/TC-009.spec.ts) | Pass |
| TC-010 | AC-2.2 (V26-105) | E2E | HV | Device "iPhone 13" | 1. Đăng nhập HV, mở S01 (không phát lời mời). 2. Đo hộp bao của mọi nút trên thanh đầu của khung HV | Nút "Cài ứng dụng" hiện ở đầu phải của thanh đầu của khung HV — nút ngoài cùng bên phải của thanh —; không có biểu tượng giỏ hàng | S01 | [TC-010](testing/e2e/TC-010.spec.ts) | Pass |
| TC-011 | AC-2.3 | E2E | GV, HV | Giả lập ứng dụng đã cài + lời mời cài + UA iPhone (HV) | 1. Đăng nhập GV, mở T01, T04. 2. Đăng nhập HV, mở S01, S02 | Không có nút "Cài ứng dụng" ở màn hình nào | T01, S01 | [TC-011](testing/e2e/TC-011.spec.ts) | Pass |
| TC-012 | AC-2.4 | E2E | GV, HV | Chromium desktop, không phát lời mời, UA không phải iPhone / iPad | 1. Đăng nhập GV, mở T01. 2. Đăng nhập HV, mở S01 | Không có nút "Cài ứng dụng" | T01, S01 | [TC-012](testing/e2e/TC-012.spec.ts) | Pass |
| TC-013 | AC-2.4 | E2E | HV | Phát lời mời rồi `appinstalled` (đã cài trên trình duyệt này), tải lại trang không phát lời mời | 1. Mở S01 sau khi tải lại | Không có nút "Cài ứng dụng" | S01 | [TC-013](testing/e2e/TC-013.spec.ts) | Pass |
| TC-014 | AC-2.5 | E2E | Khách, HV | Giả lập lời mời cài; UA iPhone | 1. Mở A01, A02, A03. 2. Đăng nhập HV, mở S26 (Giải trí), S24 (Cửa hàng), S08 (đang làm bài thi) | A01, A02, A03 không có nút hay liên kết "Cài ứng dụng"; các màn hình toàn cửa sổ / chế độ tập trung không có nút | A01, S26 | [TC-014](testing/e2e/TC-014.spec.ts) | Pass |
| TC-015 | AC-2.6 | E2E | GV | Giả lập lời mời cài (`dismissed`) | 1. Mở T04 của một lớp, cuộn xuống, gõ dở vào một ô nhập (chưa lưu). 2. Chọn "Cài ứng dụng", hủy | Vẫn ở T04, cùng vị trí cuộn, chữ đã gõ còn nguyên | T04 | [TC-015](testing/e2e/TC-015.spec.ts) | Pass |
| TC-016 | AC-2.6 | E2E | HV | UA iPhone | 1. Mở S05, chọn vài đáp án (chưa nộp). 2. Chọn "Cài ứng dụng", rồi "Đã hiểu" | Vẫn ở S05, đáp án đã chọn còn nguyên | S05 | [TC-016](testing/e2e/TC-016.spec.ts) | Pass |
| TC-017 | AC-3.1 | E2E | HV | Giả lập lời mời cài có `prompt` ghi lại thời điểm gọi | 1. Chọn "Cài ứng dụng" | `prompt()` của lời mời được gọi trong ≤ 1 giây sau khi chọn | S01 | [TC-017](testing/e2e/TC-017.spec.ts) | Pass |
| TC-018 | AC-3.2 | E2E | GV | Giả lập lời mời (`accepted`) | 1. Chọn "Cài ứng dụng". 2. Phát `appinstalled` | Nút biến mất; thông báo "Đã cài ứng dụng SAT. Bạn có thể mở SAT từ màn hình chính hoặc danh sách ứng dụng." | T01 | [TC-018](testing/e2e/TC-018.spec.ts) | Pass |
| TC-019 | AC-3.3 | E2E | HV | Giả lập lời mời (`dismissed`) | 1. Chọn "Cài ứng dụng" (hủy). 2. Phát lại lời mời | Sau bước 1: không có thông báo, vẫn ở màn hình đó, nút ẩn (lời mời đã dùng). Sau bước 2: nút hiện lại | S01 | [TC-019](testing/e2e/TC-019.spec.ts) | Pass |
| TC-020 | AC-3.4 | E2E | GV | Giả lập lời mời có `prompt` ném lỗi | 1. Chọn "Cài ứng dụng" | Nút ẩn; thông báo "Trình duyệt chưa cho phép cài SAT lúc này. Bạn có thể thử lại sau." | T01 | [TC-020](testing/e2e/TC-020.spec.ts) | Pass |
| TC-021 | AC-4.1 | E2E | HV | Device "iPhone 13" | 1. Mở S01, chọn "Cài ứng dụng" | Hộp thoại "Cài SAT lên màn hình chính" có 3 bước đánh số: chạm nút "Chia sẻ" (kèm hình biểu tượng Chia sẻ), chọn "Thêm vào MH chính", chạm "Thêm"; có nút "Đã hiểu" | S01 | [TC-021](testing/e2e/TC-021.spec.ts) | Pass |
| TC-022 | AC-4.1 | E2E | GV | UA iPad đời mới, 1280 px | 1. Mở T01, chọn "Cài ứng dụng" ở thanh bên | Hộp thoại "Cài SAT lên màn hình chính" như TC-021 | T01 | [TC-022](testing/e2e/TC-022.spec.ts) | Pass |
| TC-023 | AC-4.2 | E2E | HV | UA iPhone | 1. Mở hướng dẫn | Có câu "Sau khi cài, hãy mở SAT từ màn hình chính và đăng nhập lại một lần." | S01 | [TC-023](testing/e2e/TC-023.spec.ts) | Pass |
| TC-024 | AC-4.3 | E2E | HV | UA iPhone | 1. Mở hướng dẫn | Có câu "Nếu bạn đang mở SAT trong Zalo, Facebook hoặc Messenger, hãy mở bằng Safari trước." | S01 | [TC-024](testing/e2e/TC-024.spec.ts) | Pass |
| TC-025 | AC-4.4 | E2E | HV | UA iPhone | 1. Mở hướng dẫn, chọn "Đã hiểu". 2. Mở lại, chọn nút đóng. 3. Mở lại, nhấn Esc | Mỗi lần hộp thoại đóng, tiêu điểm về nút "Cài ứng dụng", màn hình bên dưới không đổi | S01 | [TC-025](testing/e2e/TC-025.spec.ts) | Pass |
| TC-026 | AC-5.1 | E2E | HV | Đã mở SAT một lần (service worker đã kích hoạt) | 1. `setOffline(true)`. 2. Tải lại S02 | Trong ≤ 3 giây: trạng thái toàn cửa sổ có logo SAT, tiêu đề "Không có kết nối mạng", dòng "Kiểm tra Wi-Fi hoặc dữ liệu di động rồi thử lại." và nút "Thử lại"; không có trang lỗi của trình duyệt; địa chỉ vẫn là S02 | S02 | [TC-026](testing/e2e/TC-026.spec.ts) | Pass |
| TC-027 | AC-5.1 | E2E | Khách | Giả lập ứng dụng đã cài, service worker đã kích hoạt | 1. `setOffline(true)`. 2. Mở `/` | Trạng thái "Không có kết nối mạng" như TC-026 | — | [TC-027](testing/e2e/TC-027.spec.ts) | Pass |
| TC-028 | AC-5.2 | E2E | GV | Service worker đã kích hoạt | 1. Trì hoãn phản hồi của tài liệu điều hướng 15 s. 2. Tải lại T01 | Sau khoảng 10 giây hiển thị trạng thái "Không có kết nối mạng" | T01 | [TC-028](testing/e2e/TC-028.spec.ts) | Pass |
| TC-029 | AC-5.3 | E2E | GV | Đã dùng T04 trước đó | 1. `setOffline(true)`, tải lại | Trạng thái mất mạng không chứa tên, email, tên workspace, lớp, bài, điểm, xu hay tin nhắn nào và không có nội dung của lần dùng trước | T04 | [TC-029](testing/e2e/TC-029.spec.ts) | Pass |
| TC-030 | AC-5.4 | E2E | HV | Trạng thái mất mạng trên S11 | 1. Chọn "Thử lại" khi vẫn offline. 2. `setOffline(false)`, chọn "Thử lại" | Bước 1: vẫn trạng thái mất mạng + "Vẫn chưa có kết nối mạng.". Bước 2: S11 cùng địa chỉ, vẫn đăng nhập | S11 | [TC-030](testing/e2e/TC-030.spec.ts) | Pass |
| TC-031 | AC-5.5 | E2E | HV | Trạng thái mất mạng trên S01 | 1. `setOffline(false)` (không chọn gì) | S01 tự mở lại | S01 | [TC-031](testing/e2e/TC-031.spec.ts) | Pass |
| TC-032 | AC-5.6 | E2E | HV | Đang ở S01 (chưa từng mở S09) | 1. `setOffline(true)`. 2. Chọn tab "Xếp hạng". 3. `setOffline(false)`, chọn "Thử lại" | Bước 2: trạng thái "Không có kết nối mạng" với "Thử lại" (không phải "Đã xảy ra lỗi"). Bước 3: S09 mở | S09 | [TC-032](testing/e2e/TC-032.spec.ts) | Pass |
| TC-033 | AC-5.7 | E2E | HV | Đang làm bài thi S08 | 1. `setOffline(true)`, chọn một đáp án. 2. `setOffline(false)` | S08 vẫn hiển thị và xử lý như 006 (giữ câu trả lời, gửi lại); không chuyển sang trạng thái "Không có kết nối mạng" | S08 | [TC-033](testing/e2e/TC-033.spec.ts) | Pass |
| TC-034 | AC-5.7 | E2E | HV | S26 đang mở | 1. `setOffline(true)` 5 s rồi `false` | S26 vẫn hiển thị, thành phố tự kết nối lại như 020; không có trạng thái "Không có kết nối mạng" | S26 | [TC-034](testing/e2e/TC-034.spec.ts) | Pass |
| TC-035 | AC-6.1 | API | HV | Đã đi qua S01, S02, S05, S10, S24, S26 | 1. Liệt kê mọi bộ nhớ đệm (`caches.keys()` và từng mục) | Chỉ có tệp chương trình (`/offline.html`, `/offline.css`, `/offline.js`, biểu tượng); không có URL `/api/…` nào | S01 | [TC-035](testing/e2e/TC-035.spec.ts) | Pass |
| TC-036 | AC-6.2 | E2E | HV | Đã mở S01 có dữ liệu | 1. Chặn `GET /api/classes…` trả 500. 2. Tải lại S01 | S01 hiển thị trạng thái lỗi hiện có của module, không hiện danh sách lớp cũ | S01 | [TC-036](testing/e2e/TC-036.spec.ts) | Pass |
| TC-037 | AC-6.3 | E2E | HV | Giả lập ứng dụng đã cài; 2 HV cùng workspace mở S26 | 1. HV1 đi bộ tới một điểm. 2. HV2 quan sát | HV2 thấy chibi HV1 di chuyển trong ≤ 500 ms như trong trình duyệt (020) | S26 | [TC-037](testing/e2e/TC-037.spec.ts) | Pass |
| TC-038 | AC-6.3 | E2E | HV | Giả lập ứng dụng đã cài; 2 HV mở S32 | 1. HV1 ngồi lên một bồ đoàn | HV2 thấy bồ đoàn có người ngay như trong trình duyệt (024) | S32 | [TC-038](testing/e2e/TC-038.spec.ts) | Pass |
| TC-039 | AC-6.4 | E2E | HV | Giả lập ứng dụng đã cài | 1. Đăng xuất. 2. Mở lại `/` có mạng. 3. `setOffline(true)`, mở lại `/` | Bước 2: A01. Bước 3: trạng thái "Không có kết nối mạng"; không có dữ liệu nào của HV trong bộ nhớ đệm | A01 | [TC-039](testing/e2e/TC-039.spec.ts) | Pass |
| TC-040 | AC-6.5 | E2E | HV | Giả lập ứng dụng đã cài; hv1 đã dùng S01, S10 | 1. Đăng xuất hv1. 2. Đăng nhập hv2, mở S01, S10 | Chỉ thấy tên, lớp, hồ sơ của hv2 | S01, S10 | [TC-040](testing/e2e/TC-040.spec.ts) | Pass |
| TC-041 | AC-6.6 | API | HV | Mở `/` lần đầu (service worker mới) | 1. Ghi mọi yêu cầu mạng tới khi S01 hiển thị. 2. Liệt kê bộ nhớ đệm | Không yêu cầu / lưu tệp nào của `three`, chibi, bản đồ, Cửa hàng, Chùa, câu chuyện 3D hay công cụ đọc PDF / Word; chúng chỉ tải khi mở S26 / S24 / S10 | S01 | [TC-041](testing/e2e/TC-041.spec.ts) | Pass |
| TC-042 | AC-7.1 | E2E | HV | Service worker đã kích hoạt | 1. Ghi phiên bản đang chạy (`app.event` launch / tên tệp `index-*.js`). 2. Build lại bản mới, khởi động lại máy chủ. 3. Tải lại S01 có mạng | Lần tải lại chạy tệp của bản mới (tên chunk mới), không hiển thị màn hình hay kiểu dáng của bản cũ | S01 | [TC-042](testing/e2e/TC-042.spec.ts) | Pass |
| TC-043 | AC-7.2 | E2E | HV | S05 đang làm, đã chọn đáp án | 1. Thay bản build trên máy chủ (như TC-042) mà không tải lại trang. 2. Đợi 60 s, tiếp tục làm | Trang không tự tải lại, không có dải / thông báo phiên bản mới, đáp án còn nguyên, nộp bài được | S05 | [TC-043](testing/e2e/TC-043.spec.ts) | Pass |
| TC-044 | AC-7.3 | E2E | HV | Đang ở S01, chunk của S09 bị chặn trả 404 (bản cũ đã gỡ), có mạng | 1. Chọn tab "Xếp hạng". 2. Bỏ chặn, chọn "Tải lại" | Bước 1: "Đã có phiên bản mới của SAT." với nút "Tải lại". Bước 2: S09 mở cùng địa chỉ | S09 | [TC-044](testing/e2e/TC-044.spec.ts) | Pass |
| TC-045 | AC-8.1 | E2E | GV, HV | Giả lập ứng dụng đã cài | 1. GV đi qua T01, T04, T07 (lưu một mục). 2. HV đi qua S01, S02, S05 (nộp), S10. 3. HV mở URL T01; GV mở URL S01, S13. 4. GV mở T04 của workspace khác | Mọi màn hình như trong trình duyệt với cùng địa chỉ; HV ở T01 về S01, GV ở S01 về T01, GV ở S13 thấy A05; lớp của workspace khác → "Không tìm thấy nội dung" | T01, S01 | [TC-045](testing/e2e/TC-045.spec.ts) | Pass |
| TC-046 | AC-8.2 | Thủ công | HV | Android thật, đã đăng nhập trong Chrome | 1. Cài SAT, mở từ biểu tượng | Mở S01, không đòi đăng nhập lại | S01 | | Thủ công |
| TC-047 | AC-8.2 | API | HV | Đăng nhập trong một trang, giả lập ứng dụng đã cài ở trang thứ hai cùng context | 1. Mở `/` ở trang thứ hai | S01 hiển thị, không qua A01 (cùng cookie phiên) | S01 | [TC-047](testing/e2e/TC-047.spec.ts) | Pass |
| TC-048 | AC-8.3 | E2E | GV, HV | Giả lập ứng dụng đã cài | 1. GV mở T03, T04, T06, T07, T15, T16, T22. 2. HV mở S02 – S12, S24, S26, S28, S32 | Mỗi màn hình có thanh bên (GV) / thanh tab (HV) hoặc nút thoát của chính nó ("Quay lại", "Quay lại bản đồ", "Về trang lớp"…); không màn hình nào là ngõ cụt | T04, S02 | [TC-048](testing/e2e/TC-048.spec.ts) | Pass |
| TC-049 | AC-8.4 | E2E | HV | Giả lập ứng dụng đã cài | 1. Mở S01 → S02 (lớp). 2. Chọn "Quay lại" ở thanh đầu. 3. Mở trực tiếp URL S02 rồi chọn "Quay lại" | Bước 1: thanh đầu S02 có "Quay lại"; S01 không có. Bước 2: về S01. Bước 3: về màn hình cha S01 | S02 | [TC-049](testing/e2e/TC-049.spec.ts) | Pass |
| TC-050 | AC-8.4 | E2E | GV | Giả lập ứng dụng đã cài | 1. T02 → T04. 2. "Quay lại". 3. Mở trực tiếp URL T15 rồi "Quay lại" | T04 có "Quay lại", T02 không; bước 2 về T02; bước 3 về T11 (Học viên) | T04 | [TC-050](testing/e2e/TC-050.spec.ts) | Pass |
| TC-051 | AC-8.4 | E2E | HV | Giả lập ứng dụng đã cài | 1. Mở S05 và S12 | Không có "Quay lại" thứ hai ở thanh đầu (màn hình đã có nút quay lại riêng) | S05 | [TC-051](testing/e2e/TC-051.spec.ts) | Pass |
| TC-052 | AC-8.7 | E2E | GV, HV | Thẻ trình duyệt thường | 1. HV mở S02. 2. GV mở T04 | Không có nút "Quay lại" ở thanh đầu; thanh đầu như trước | S02, T04 | [TC-052](testing/e2e/TC-052.spec.ts) | Pass |
| TC-053 | AC-8.5 | Thủ công | HV | iPhone có tai thỏ, SAT đã cài | 1. Mở S01, S05, S26 ở chiều dọc và chiều ngang | Không nút, chữ hay ô nhập nào bị thanh trạng thái, tai thỏ, góc bo hay thanh vuốt che | S01 | | Thủ công |
| TC-054 | AC-8.5 | E2E | HV | 390 × 844, giả lập ứng dụng đã cài | 1. Mở S01, đọc padding dưới của thanh tab | Thanh tab dùng `env(safe-area-inset-bottom)`; mọi mục của thanh tab và thanh đầu nằm trọn trong khung nhìn | S01 | [TC-054](testing/e2e/TC-054.spec.ts) | Pass |
| TC-055 | AC-8.6 | E2E | GV | Giả lập ứng dụng đã cài; một bài có liên kết ngoài (ví dụ tài liệu / video YouTube) hoặc liên kết ngoài bất kỳ trên trang | 1. Chọn liên kết tới trang khác SAT | Liên kết mở trong cửa sổ / thẻ mới (bên ngoài ứng dụng); trang SAT giữ nguyên màn hình hiện tại | T21 | [TC-055](testing/e2e/TC-055.spec.ts) | Pass |
| TC-056 | NFR-1 | Thủ công | Khách | Bản build qua HTTPS; Chrome Android, Chrome / Edge Windows, Samsung Internet | 1. DevTools → Application → Manifest (installability). 2. Mỗi trình duyệt 10 lần: mở trang, chạm một lần, chờ nút | 0 lỗi khả năng cài; nút xuất hiện ≤ 30 s ở 10/10 lần | — | | Thủ công |
| TC-057 | NFR-2 | API | HV | Lần mở đầu tiên | 1. Tổng kích thước mọi mục trong bộ nhớ đệm của service worker | ≤ 1 MB, 0 tệp 3D / PDF | — | [TC-057](testing/e2e/TC-057.spec.ts) | Pass |
| TC-058 | NFR-3 | API | GV, HV | 1 GV + 2 HV ở 2 workspace đi qua các màn hình của NFR-3 | 1. Liệt kê bộ nhớ đệm, tìm tên / email / số xu / nội dung tin nhắn | 0 câu trả lời dữ liệu, 0 tên / email / xu / tin nhắn | — | [TC-058](testing/e2e/TC-058.spec.ts) | Pass |
| TC-059 | NFR-7 | E2E | HV | UA iPhone | 1. Chỉ dùng bàn phím: Tab tới "Cài ứng dụng", Enter, Tab qua hộp thoại, Esc. 2. Đo vùng chạm của nút. 3. Kiểm tra trạng thái mất mạng có `role="alert"` | Mở hộp thoại đưa tiêu điểm vào tiêu đề / hộp thoại; đóng trả về nút; vùng chạm ≥ 44 × 44 px; trạng thái mất mạng và thông báo được đọc tự động | S01 | [TC-059](testing/e2e/TC-059.spec.ts) | Pass |
| TC-060 | NFR-8 | API | Khách | — | 1. Gửi `POST /api/app-events` `{ "kind": "launch", "mode": "browser", "platform": "windows", "version": "1" }` (có Origin). 2. Gửi thêm trường `"email": "x@y.z"`. 3. Mở `/` và xem log máy chủ | Bước 1: 204. Bước 2: 400 `VALIDATION_ERROR`. Bước 3: log có dòng `app.event` với `kind` launch, `mode`, `platform`, `version`, không có tên / email | — | [TC-060](testing/e2e/TC-060.spec.ts) | Pass |

## Ghi chú lần chạy

<!-- Mới nhất ở trên. -->

- **2026-12-09-0656-v105 — QA V26-105 (AC-2.2, không còn nút giỏ hàng):** TC-009, TC-010 viết lại script ("Cài ứng dụng" là nút ngoài cùng bên phải của thanh đầu HV, không có giỏ hàng) — 2/2 Pass; hồi quy TC-037 Pass, TC-052 Pass sau khi thay kiểm tra "có nút Cửa hàng" đã lỗi thời bằng "tên màn hình còn, không có Cửa hàng" (017 AC-17.1) và cho `specs/005-exercises/testing/e2e/helpers.ts` đọc `SAT_QA_PORT` (trước cố định cổng 4173 → 403 Origin ở cổng khác). **Tổng: 56/56 ca tự động Pass, 4 Thủ công.** Báo cáo: [testing/runs/2026-12-09-0656-v105/report.md](testing/runs/2026-12-09-0656-v105/report.md).
- **2026-12-04-2055 — /test-module 025 (toàn module):** 56/56 ca tự động Pass, 4 ca Thủ công (TC-003, TC-046, TC-053, TC-056).
  Bản build HEAD `d7d4259` + thay đổi chưa commit của 017 – 024; replay không AI 56/56 Pass
  ([2026-12-04-2128-replay](testing/runs/2026-12-04-2128-replay/report.md)). TC-036 chặn `GET /api/my-classes` (yêu cầu danh sách lớp
  thật của S01). TC-042 / TC-043 mô phỏng bản phát hành mới ở biên mạng; TC-060 bước 3 đọc log ở một API tạm `LOG_LEVEL=info`.
  Quan sát 001: sau khi HV đăng xuất ở S10, lần đăng nhập kế tiếp mở S10 (returnTo). Báo cáo: [report.md](testing/runs/2026-12-04-2055/report.md).
