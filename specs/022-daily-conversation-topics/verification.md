# Verification — 022 Giao tiếp hằng ngày theo chủ đề

## QA — Playwright MCP

- **Lần chạy:** 2026-11-30-1411 (14:11 → 16:20 giờ Việt Nam), commit d172c5d, server e2e hermetic (`tests/e2e/server.mjs`, cổng 4173),
  Chromium trên GPU của máy (ANGLE / D3D11) + Firefox / WebKit cho TC-227; HV 1280 × 800, 390 × 844, 1900 × 1000, 1920 × 1080 DPR 2.
  Kết quả máy đọc: [testing/runs/2026-11-30-1411/results.json](testing/runs/2026-11-30-1411/results.json), ảnh:
  `testing/runs/2026-11-30-1411/screenshots/`, script: `testing/e2e/TC-192.spec.ts` … `TC-228.spec.ts` (+ `helpers.ts`).
- **Phạm vi:** **chạy một phần** theo chủ dự án — TC-192 – TC-228 (37 ca). **Không chạy:** TC-001 – TC-191 (182 ca E2E / API còn
  "Chưa chạy", 9 ca Thủ công).
- **Kết quả:** 32 / 37 Pass, 4 Fail, 1 Bị chặn.
  - TC-193 (bước `/giai-tri/giao-tiep/san-bay/1`) và TC-223 (bước 2): A05 thay vì S31 "Sân bay · 机场 jīchǎng" — mâu thuẫn giữa hai TC
    và AC-1.5 / d172c5d (tình huống không có trong bảng → A05); cần chủ dự án chọn.
  - TC-194: kết quả mong đợi còn "chặng 2 Báo phòng có vấn đề, chặng 3 Trả phòng" (câu chuyện 3 chặng); ứng dụng theo AC-11.13 (chặng 2
    "Gặp nhân viên buồng phòng") — sửa test case.
  - TC-198: mở lại sau chặng 1, nhân vật đứng trong phòng 816 (`at` = `room`), không ở thang máy, không thấy lễ tân như TC mong; vị trí
    này trùng điểm cuối đoạn nối 1 (AC-14.4) — cần chủ dự án quyết TC hay ứng dụng.
  - TC-227 Bị chặn: WebKit không tải ứng dụng trên server http (CSP `upgrade-insecure-requests` + HSTS → tệp tĩnh bị nâng lên https,
    "SSL connect error"); Chromium và Firefox Pass.
- **Quan sát (không làm ca nào Fail):** 2D Khách sạn hiện tên "Phục vụ phòng (qua điện thoại) · 客房送餐 kèfáng sòngcān" ở góc trên trái khi
  ở sảnh chặng 1 (AC-15.9); bong bóng của chặng trước còn lại sau khi đổi khu (phòng 816 / sảnh); lỗi `SpeechSynthesisUtterance.voice` làm
  kẹt `phase` `walking` ("Unhandled UI error"); tên lơ lửng chồng nhau ở Sân bay và phòng 816.
- **Môi trường:** Chromium headless mặc định (SwiftShader ~12 khung hình/giây) đưa S31 vào chế độ đứng yên (AC-21.5) nên script chạy
  Chromium trên GPU; `run test:modules` với nhiều TC hỏng trên Windows (`|` qua cmd.exe) và chạy song song làm TC-203 (dời đồng hồ) ảnh
  hưởng ca khác → chạy `--workers=1`.
- **Traceability:** `node .sdd/scripts/sdd.mjs trace 022` → 33 AC ✅, 132 AC chưa có script trích dẫn (các TC chưa chạy lần này).

**Verdict:** FAIL — chạy một phần (TC-001 – TC-191 chưa chạy); TC-193, TC-194, TC-198, TC-223 Fail; TC-227 Bị chặn; trace còn 132 AC thiếu.
