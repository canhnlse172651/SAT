# Verification — 001-accounts-auth

## QA — Playwright MCP

### Lần chạy 2026-12-12-0344 (TC-041 – TC-080, nửa sau của 80 ca "Chưa chạy")

- **Lần chạy:** 2026-12-12 03:44 giờ Việt Nam, commit 74ee2757 (cây làm việc có sửa đổi QA chưa commit, không đụng mã ứng dụng), phiên QA độc
  lập, server e2e hermetic mới (`tests/e2e/server.mjs`) sau `sdd run build`, Chromium qua Playwright MCP; GV 1280 × 800, HV 390 × 844
  (TC-080 thêm 360 / 430 / 1024 px). Báo cáo: [testing/runs/2026-12-12-0344/report.md](testing/runs/2026-12-12-0344/report.md),
  [results.json](testing/runs/2026-12-12-0344/results.json), ảnh `testing/runs/2026-12-12-0344/screenshots/`, nhật ký phát lại
  [replay.log](testing/runs/2026-12-12-0344/replay.log).
- **Phạm vi:** TC-041 … TC-080 (AC-10.x – AC-20.x, NFR-5, NFR-8: nhập Excel, T11 danh sách / tìm / lọc / sửa, đặt lại mật khẩu, khóa / mở khóa,
  xóa, T17, đổi mật khẩu GV / HV, cô lập workspace và vai trò, mẫu thư, gửi thư thất bại / gửi lại / giới hạn, tự học, giới hạn theo địa chỉ
  mạng, khả dụng).
- **Kết quả:** **35/40 Pass**, 5 Fail (4 × D-REL-1, 1 × lỗi test case), 0 Bị chặn. Mỗi ca có script `testing/e2e/TC-###.spec.ts` (helper chung
  `testing/e2e/helpers.ts`, chỉ thêm helper mới), phát lại riêng từng ca (`sdd run test:modules -- 001 TC-###`): 35 xanh, 5 đỏ — khớp kết quả
  MCP. `tsc -p specs/tsconfig.json`, ESLint, Prettier sạch trên `testing/e2e`.
- **Fail:**
  - D-REL-1: TC-063 — `/gv/hoc-vien/<id>` của workspace khác về T11 (T15 ẩn) thay vì A05 (API 404 đúng); TC-065 — GV mở `/hv…` về T02 thay
    vì T01; TC-074 — không có tab "Tự học" / S13; TC-075 — "Kho tự học" mở T28 thay vì T23. Các bước còn lại của các ca này đạt.
  - Lỗi test case — TC-044: cột "Đăng nhập gần nhất" hiện "HH:mm dd/MM/yyyy" (`formatVnDateTime`, như prototype), TC ghi "dd/MM/yyyy HH:mm";
    AC-11.1 không quy định thứ tự. Các kỳ vọng khác đạt.
- **Traceability:** `node .sdd/scripts/sdd.mjs trace 001` → 102 AC, mọi AC có test trích dẫn `001:AC-n.m`; **Gaps: None.**
- **Quan sát:** O4 — "Gửi lại" / "Kích hoạt" hàng loạt gửi `{"ids":[]}` (400, không báo gì) nếu lựa chọn bị xóa do danh sách tải lại sau khi
  gõ tìm kiếm; O5 — nhãn có "*" nên `getByLabel(…, exact)` không khớp (tên truy cập đúng). Chi tiết trong report.md.

### Kết luận gộp 80 ca tự động + 4 ca Thủ công (2026-12-12)

- **66/80 Pass**, 14 Fail, 0 Bị chặn, 0 Chưa chạy; 4 ca Thủ công (TC-081 – TC-084, có hướng dẫn trong test-cases.md: đo hiệu năng,
  kiểm DB / nhật ký, nhà cung cấp thư thật, thư trên điện thoại thật).
- Fail theo loại: **D-REL-1 (10)** TC-001, TC-009, TC-013, TC-020, TC-021, TC-024, TC-063, TC-065, TC-074, TC-075 — cần cập nhật spec 001 /
  test case theo quyết định phát hành; **lỗi app (1)** TC-005 (A02 `maxlength=64` cắt thầm mật khẩu 65 ký tự); **lỗi test case (3)** TC-036,
  TC-040, TC-044.
- `sdd trace 001`: 0 gap.

**Verdict:** FAIL — 14/80 ca E2E/API không Pass: TC-005 (lỗi app); TC-001, TC-009, TC-013, TC-020, TC-021, TC-024, TC-063, TC-065, TC-074,
TC-075 (D-REL-1 — spec 001 và test case cần viết lại theo phát hành 2026-12); TC-036, TC-040, TC-044 (test case cần sửa). Trace đủ, ca Thủ công
có hướng dẫn.

### Lần chạy 2026-12-12-0305 (TC-001 – TC-040, nửa đầu của 80 ca "Chưa chạy")

- **Lần chạy:** 2026-12-12 03:05 giờ Việt Nam, commit 74ee2757 (nhánh feat/024-temple-prayers-and-offerings, cây làm việc có sửa đổi chưa commit
  ngoài 001), phiên QA độc lập, server e2e hermetic (`tests/e2e/server.mjs`) sau `sdd run build`, Chromium qua Playwright MCP; GV 1280 × 800,
  HV 390 × 844. Báo cáo: [testing/runs/2026-12-12-0305/report.md](testing/runs/2026-12-12-0305/report.md),
  [results.json](testing/runs/2026-12-12-0305/results.json), ảnh `testing/runs/2026-12-12-0305/screenshots/`, nhật ký phát lại
  [replay.log](testing/runs/2026-12-12-0305/replay.log).
- **Phạm vi:** TC-001 … TC-040 (AC-1.x – AC-9.x: đăng ký / đăng nhập GV, khóa tạm, phiên, đặt lại mật khẩu, T11 / T12 học viên, kích hoạt,
  nhập Excel). TC-041 – TC-080 chạy ở lượt QA sau; 4 ca Thủ công không thuộc lượt này.
- **Kết quả:** **31/40 Pass**, 9 Fail (6 × D-REL-1, 1 × lỗi app, 2 × lỗi test case), 0 Bị chặn. Mỗi ca có script `testing/e2e/TC-###.spec.ts`
  (helper chung `testing/e2e/helpers.ts`), phát lại riêng từng ca (`sdd run test:modules -- 001 TC-###`): 31 xanh, 9 đỏ — khớp kết quả MCP.
  Script phải chạy một worker (đồng hồ dev và throttle dùng chung). `tsc -p specs/tsconfig.json`, ESLint, Prettier sạch trên `testing/e2e`.
- **Fail:**
  - D-REL-1 (màn 009 / 012 – 016 ẩn khi phát hành): TC-001, TC-009, TC-013, TC-024 — GV về T02 `/gv/lop-hoc` thay vì T01; TC-020 — không có
    tab "Tự học"; TC-021 — GV từ `/tu-hoc` về T02 thay vì T01, HV về S01 thay vì S13. Các bước còn lại của các ca này đạt.
  - Lỗi app — TC-005 (AC-2.3): ô Mật khẩu của A02 có `maxlength=64`, mật khẩu 65 ký tự bị cắt thầm, không hiện thông báo, tài khoản được tạo với
    mật khẩu 64 ký tự (API từ chối 65 ký tự đúng).
  - Lỗi test case — TC-036: Họ tên / Ghi chú có `maxlength` 100 / 500 nên không gõ được 101 / 501 ký tự như bước test; TC-040: tiền điều kiện
    liệt kê 10 dòng dữ liệu nhưng kỳ vọng 9 dòng / 5 lỗi — app báo 10 / 4 hợp lệ / 6 lỗi, lý do từng dòng đúng.
- **Traceability:** `node .sdd/scripts/sdd.mjs trace 001` → các AC của TC-001 – TC-040 đã có script trích dẫn `001:AC-n.m`; còn 41 gap
  (AC-10.x – AC-20.x, do TC-041 – TC-080 phủ, chưa chạy).
- **Quan sát:** liên kết tải tệp mẫu ở T12 có tên truy cập "mau-hoc-vien.xlsx" (không phải "Tải tệp mẫu"); chi tiết O1 – O3 trong report.md.

**Verdict:** FAIL — lượt chạy một phần: 9/40 ca Fail (TC-005 lỗi app; 6 ca D-REL-1 cần spec 001 cập nhật theo phát hành; TC-036, TC-040 cần sửa
test case) và 40 ca TC-041 – TC-080 chưa chạy.
