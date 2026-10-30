# Verification — 005-exercises

## QA — Playwright MCP

- **Lần chạy:** 2026-10-31-0033 (2026-10-31 00:25 → 01:20 giờ Việt Nam), commit 9c847ba, server e2e hermetic (`tests/e2e/server.mjs`,
  cơ sở dữ liệu sạch), Chromium; GV 1280 × 800, HV 390 × 844. Báo cáo:
  [testing/runs/2026-10-31-0033/report.md](testing/runs/2026-10-31-0033/report.md), kết quả máy đọc:
  [results.json](testing/runs/2026-10-31-0033/results.json) (+ `replay-new/`, `reruns/`), ảnh: `testing/runs/2026-10-31-0033/screenshots/`;
  hồi quy song song: [testing/runs/2026-10-31-0025-replay/](testing/runs/2026-10-31-0025-replay/report.md).
- **Kết quả:** **138/143 ca E2E + API Pass**, 5 Fail, 0 Bị chặn, 4 Thủ công (TC-126 … TC-129 — hướng dẫn trong test-cases.md). Ca mới
  TC-131 … TC-147: 15/17 Pass. TC-130 (F1 lần trước) và TC-122 (Bị chặn lần trước) nay Pass; TC-102 đã chạy (006 đã xây).
- **Cách chạy:** Playwright MCP dùng được: TC-102, TC-131 … TC-147 đi qua như người dùng rồi lưu script; hồi quy 125 script bằng
  `node .sdd/scripts/sdd.mjs run test:modules -- 005` (song song: 117/125), 8 ca Fail chạy lại từng ca một (TC-111, 112, 116, 118, 122 Pass;
  TC-124 lần 2 Pass — 1 037 ms rồi 996 ms, ngưỡng 1 000 ms; TC-085 Pass sau khi sửa script; TC-016 vẫn Fail). Script TC-085 sửa (khẳng định
  "không có công tắc nào" trái AC-24.1), TC-026 siết (ảnh phóng to phải tải được).
- **Traceability:** `node .sdd/scripts/sdd.mjs trace 005` → 179 AC, mọi AC có task và script; `## Gaps` — `None.`

| Lỗi | TC | AC / NFR | Loại | Tóm tắt |
|-----|----|----------|------|---------|
| B1 | TC-139, TC-026 | AC-8.9, AC-3.4 | Lỗi ứng dụng | Ảnh của câu hỏi (đề, phương án, Cột B, mục nhiễu) không tải cho HV trên S05 / S06: `GET /api/files/<id>` → 404 (tệp trong `lesson_files` chỉ đến HV qua link ký của 004, nhưng view của 005 không có `url` ký). GV thấy ảnh trên T14 / T21 |
| T1 | TC-016 | AC-2.1 | Test case lỗi thời | Mong đợi "đúng 9 dạng"; AC-2.1 (2026-10-30) có 10 dạng gồm "Dịch câu" — ứng dụng đúng spec |
| T2 | TC-146 | AC-25.4 | Test case trái spec | Đáp án "Tôi thích, phim!" không có chữ Hán → AC-25.2 chặn xuất bản ("Câu 1: Đáp án 2 phải có chữ Hán"), tiền điều kiện không dựng được |
| S1 | TC-102 | AC-20.7 | Xung đột spec | T14 bài thi hiện "75/100" (006 AC-15.5 "<điểm>/100"); 005 AC-20.7 ghi "<điểm> / 100" (SPEC-01 của IT Round 1). Mọi phần khác của AC-20.7 đạt |

**Verdict:** FAIL — TC-139, TC-026 (B1, sửa qua `/module 005`); TC-016, TC-146 (test case phải sửa qua `/module 005`, không phải lỗi ứng dụng);
TC-102 (S1 — cần thống nhất 005 AC-20.7 với 006 AC-15.5 qua `/sdd-clarify`, rồi sửa TC-102). Trace đủ; các ca thủ công có hướng dẫn.

Lần chạy trước: 2026-10-29-0004 (commit c1798b7) — 123/126 Pass, F1 (TC-130), TC-102 / TC-122 Bị chặn; báo cáo
[testing/runs/2026-10-29-0004/report.md](testing/runs/2026-10-29-0004/report.md). 2026-10-28-1452 (commit 25e2d28) — 104/125 Pass, B1–B16;
báo cáo [testing/runs/2026-10-28-1452/report.md](testing/runs/2026-10-28-1452/report.md).
