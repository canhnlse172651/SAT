# IT test cases — SAT, module 001–006 + 008

Bộ test case **Integration Test (IT)** cho nhóm module 001 Tài khoản, 002 Giáo trình, 003 Lớp học, 004 Bài học &
Flashcard, 005 Bài tập, 006 Bài thi và 008 Điểm & Xếp hạng. Viết theo quy trình Rikkei IT/ST Manual Test Cases
(`/it-generate-test-case-manual`), ngày 30/10/2026.

IT chỉ kiểm các **hand-off giữa module** bằng module thật. Validation từng trường và hành vi trong một module đã nằm trong
`specs/NNN-*/test-cases.md` (QA module) nên không lặp lại ở đây. Mọi TC dẫn chiếu ít nhất 2 module; không TC nào dùng stand-in
`/api/dev/curriculum/*`, `/api/dev/classes/<lớp>/sets/<bộ>/submit|save`, `/api/dev/classes/exams*`.

## Kết quả

| File | Nội dung |
|---|---|
| `manual-test-cases/excel/SAT_TestCase_IT-001-to-006_v1.0.xlsx` | Bản giao nộp: Cover, Test Case List, Test Design (rủi ro + kịch bản), **Module_1** (124 TC, cột Test Result Round1 để trống), Traceability, Ambiguity Log, Test Report |
| `manual-test-cases/md/SAT_TestCase_IT-001-to-006_v1.0.md` | Cùng nội dung dạng Markdown |
| `manual-test-cases/json/01…05/` | Artifact từng bước: điểm tích hợp, ambiguity + rủi ro, 55 kịch bản, 124 TC, ma trận truy vết |
| `.test-process-state.json` | Trạng thái quy trình, dùng cho `/it-auto-test-e2e` / `/it-test-summary-report` |

## Kết quả chạy Round 1 (develop @ d1979fa, 30/10/2026)

**110 OK · 14 NG · 0 Blocked / 124** — chi tiết [test-results/TEST-REPORT.md](test-results/TEST-REPORT.md),
mô tả bug cho agent sửa [BUG-REPORT.md](BUG-REPORT.md). Chạy lại: `run-it.sh <IT-X> <port> [TC0xx\b]` (script Playwright
trong `e2e/`, Node 24, sau `node .sdd/scripts/sdd.mjs run build`); tổng hợp lại vào Excel:
`python tools/collect_results.py . "<nhãn lần chạy>"`.

## Tổng quan

| Nhóm | Module | TC | Độ sâu |
|---|---|---|---|
| IT-A Onboarding & cô lập workspace | 001·002·003·004·005·006·008 | 10 | P0 |
| IT-B Vòng đời học viên ↔ Lớp | 001·003 | 8 | P0 |
| IT-C Giáo trình ↔ Lớp | 002·003 | 9 | P1 |
| IT-D Hiển thị nội dung cho HV | 002·003·004·005 | 20 | P0 |
| IT-E Hạn nộp ↔ Bài tập ↔ Email nhắc | 003·005·001 | 16 | P0 |
| IT-F Bước học ↔ Bộ bài tập | 004·005·003 | 7 | P2 |
| IT-G Trạng thái tài khoản ↔ Việc học | 001·003·004·005·006 | 11 | P0 |
| IT-H Bài thi ↔ Lớp ↔ Tài khoản | 006·003·001·005 | 14 | P0 |
| IT-J Điểm & Xếp hạng end-to-end | 008·005·006·003·001·002 | 25 | P0 |
| IT-I Smoke toàn chuỗi | tất cả | 4 | smoke |
| **Tổng** | | **124** | Critical 93 · High 24 · Medium 7 |

Truy vết: 331 AC/NFR liên module được phủ (001: 36, 002: 36, 003: 90, 004: 21, 005: 47, 006: 40, 008: 61).

## TC dự kiến fail hoặc cần chú ý khi chạy

| TC | Lý do |
|---|---|
| TC077, TC078 | Regression `BUG-006-settle`: lượt thi quá giờ chưa được settle có thể không chặn xóa HV / xóa lớp |
| TC079 | Regression `BUG-005-TC-130`: HV bị gỡ khỏi lớp vẫn ở lại S05 thay vì về S01 (lỗi đang mở) |
| TC001 | T23 Kho tự học (016) chưa xây — phần "Bộ nội dung mẫu HSK" sẽ fail |
| TC003, TC116 | 003 AC-14.6 (A05 chung) vs 008 AC-9.4 ("Không tìm thấy lớp.") cho tab Xếp hạng |
| TC034 | 005 AC-21.3 nói A05, code hiện thông điệp lớp chưa bắt đầu của 003 |
| TC036, TC062 | Chuỗi/điều hướng khi section bị ẩn lúc HV đang học (003 AC-18.x vs 004 AC-13.5) |
| TC043 | HV không thuộc lớp (V19-2); 004 TC-077 đang fail cùng điểm này |
| TC109, TC112 | Ghi "có thể lệch code": gỡ lớp khỏi bài thi (008 AC-4.9); HV "Đang gửi email" (008 §7) |
| TC058, TC061 | Chạy lại email nhắc với `reset:true`; bounce không được đổi trạng thái tài khoản |
| TC099, TC118 | Biên thời gian 23:59/00:00 và làm tròn 86,25 → 86,3 (dấu phẩy động) |

Lưu ý chung: 001, 002, 003 **chưa có lần QA module nào**, nên lỗi IT có thể bắt nguồn từ chính các module đó.
Đồng hồ máy chủ dùng chung — chạy tuần tự, mọi TC có dời giờ kết thúc bằng `DELETE /api/dev/clock`.

## Giả định đã áp dụng

17 điểm mơ hồ được ghi trong sheet **Ambiguity Log** (5 đã được spec/quyết định V18–V19 giải quyết, 12 dùng giả định mặc định
theo lựa chọn "do the best way" ngày 30/10/2026).

## Bước tiếp theo

- Chạy tự động: `/it-auto-test-e2e` (Playwright MCP) dựa trên `json/04_test_cases/IT-001-to-006.json`.
- Báo cáo: `/it-test-summary-report` sau khi có kết quả chạy.
