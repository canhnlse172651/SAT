# Kế hoạch test lại toàn bộ trước release 2026-12 (ngoài tab Giải trí)

Ngày 2026-12-11. Phạm vi release theo quyết định **D-REL-1** (`docs/steering/decisions.md`).

## Phạm vi

| Module | Phần | Màn hình | Trạng thái (2026-12-11) | QA gần nhất |
|---|---|---|---|---|
| 001 | Tài khoản & Xác thực, quản lý HV | A01–A03, T11/T12, T17 | implementing | Chưa từng chạy `/test-module` (84 ca, 0 script); chỉ có IT Round 1 ngày 30/10 |
| 002 | Giáo trình & Bài | T05, T06, T07/T09, T18, T21 | implementing | 78/94 Pass (31/10), 14 ca chưa chạy |
| 003 | Lớp học | T02–T04, S01, S02 | verified | 94/98 (31/10) |
| 004 | Bài học & Flashcard | T08, S03, S04, S11 | implementing | 123/132 (31/10), 5 ca chưa chạy |
| 005 | Bài tập | T09, T14, S05, S06 | implementing | 146/157 (31/10), 7 ca chưa chạy |
| 006 | Bài thi | T10, T16, T22, S07, S08 | approved | Replay 09/12: 71 Pass / 42 Fail trên 113; 18 ca chưa chạy |
| 008 | Điểm & Xếp hạng | S09, tab Xếp hạng T04 | approved | Replay 09/12: 28 Pass / 36 Fail trên 64; 23 ca chưa chạy |
| 011 | Hồ sơ học viên | S10, S12 | verified | 86/89 (10/12) |
| 025 | Cài ứng dụng (PWA) | cả GV và HV | verified | 56/60 (09/12) |

**Không release lần này** (D-REL-1, đã ẩn khỏi menu và link):
- 009 (T01, T15)
- 010 (T20)
- 012 – 016 (S13 – S20, T23 – T27)

**Không làm:** 007.

## Giai đoạn 0 — Chuẩn bị

- [x] Lint: thư mục `var` (dữ liệu chạy local, đã bị gitignore) được thêm vào danh sách bỏ qua của ESLint.
- [x] Xóa các thư mục replay cũ chưa commit. Giữ lại `006/…/2026-12-09-1527-replay` và `008/…/2026-12-09-1515-replay` làm mốc so sánh.
- [x] Ẩn các màn chưa release (D-REL-1). Đã có test trong `app/routes.test.tsx`.
- [ ] **Giải phóng ổ C**: cần ≥ 10–15 GB trống, hiện chỉ còn 1,2 GB. `%TEMP%\dh` (13 GB) cần quyền admin để xóa.
- [ ] Chốt mốc code. Các thay đổi QA còn dở của 019 / 020 được commit hoặc giao lại cho QA.

## Giai đoạn 1 — Test tự động phần nền (~30 phút)

`node .sdd/scripts/sdd.mjs ci --e2e` chạy lint → typecheck → unit/integration → build → e2e → `check --all`. Lần chạy 09/12 xanh hết.

## Giai đoạn 2 — Chạy lại các script QA đã lưu (~3 giờ máy, không cần AI)

`node .sdd/scripts/sdd.mjs run test:modules -- <NNN>` lần lượt cho 002, 003, 004, 005, 006, 008, 011, 025 (khoảng 770 script). Mỗi module chạy một lệnh, vì bộ lọc nhiều TC bị hỏng trên Windows.

Mỗi ca Fail được xếp vào một trong các loại sau:
- **lỗi app**
- **script cũ**: dữ liệu dựng theo giờ thật, hoặc chữ / luồng đã đổi theo quyết định (gồm cả D-REL-1: `/gv` giờ mở T02, không còn tab "Tự học")
- **môi trường**

## Giai đoạn 3 — QA như người dùng thật (`/test-module`, Playwright MCP, phiên riêng)

1. 001: chạy toàn bộ 84 ca và lưu script lần đầu.
2. Các ca chưa từng chạy: 002 (14), 004 (5), 005 (7), 006 (18), 008 (23).
3. Sửa script cũ của 006 / 008 mà không đổi kết quả mong đợi, rồi chạy lại cả module.
4. Cập nhật các script bị D-REL-1 ảnh hưởng.

## Giai đoạn 4 — Luồng xuyên module (IT)

Chạy lại `combine-module-test/IT-001-to-006` (124 ca; Round 1 được 110 OK / 14 NG), bổ sung ca cho 011 và 025. Các luồng chính:

1. GV đăng ký → đăng nhập (vào T02) → tạo giáo trình → bài → soạn Bài học và Bài tập → xuất bản.
2. Thêm HV (từng người và bằng Excel) → kích hoạt → email mật khẩu → HV đăng nhập.
3. Tạo lớp → thêm HV → gán giáo trình → ẩn / hiện từng phần → đặt hạn nộp → email nhắc lúc 08:00.
4. HV học bài (bước, flashcard) → làm bài tập (đúng hạn, nộp muộn) → xem đáp án → GV xem bài nộp (T14).
5. GV soạn bài thi → gán lớp → lịch thi → HV thi có giờ → tự nộp khi hết giờ → điểm hiện ngay, đáp án hiện sau giờ đóng → GV xem T16.
6. Điểm 30 / 70 → bảng xếp hạng S09 và tab Xếp hạng T04 → hồ sơ S10 / S12.
7. Sửa đáp án → chấm lại; khóa / xóa HV; cách ly workspace (A05).
8. PWA: cài ứng dụng (GV và HV), mở khi offline.

## Giai đoạn 5 — Kiểm tay trên thiết bị thật (~2 giờ, chủ dự án)

Khoảng 30 ca "Thủ công" của các module trên. GV kiểm trên máy tính 1280 px, HV trên điện thoại 390 px, thêm cài PWA.

## Giai đoạn 6 — Sửa lỗi

- Mọi lỗi ghi vào `docs/bugs/2026-12-11-release-regression.md`.
- Mỗi lỗi sửa qua `/module NNN` (một lỗi một commit), rồi chạy lại các ca liên quan.
- Một lỗi sửa 3 lần chưa được thì dừng và báo lại.

## Giai đoạn 7 — Chốt

1. Chạy `/sdd-verify` cho từng module để chuyển sang verified.
2. `sdd trace` không còn ca hở.
3. Viết báo cáo tổng và cập nhật bảng ở đầu tài liệu này.

## Ngoài phần test nhưng vẫn chặn release

- Chưa chọn nơi deploy (ADR-0003 còn treo).
- API chưa có dịch vụ gửi email và lập lịch thật, nên `NODE_ENV=production` không khởi động được (`assertNoDevAdaptersInProduction`).
- Nội dung câu chuyện mới của 022 (tab Giải trí) cần giáo viên tiếng Trung duyệt.
- Spec của 001 / 002 / 008 / 017 / 019 cần ghi lại D-REL-1 (xem decisions.md).
