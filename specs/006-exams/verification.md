# Verification — 006-exams

## QA — Playwright MCP

- **Lần chạy:** 2026-10-31-0228 (02:28 → 02:50 giờ Việt Nam), commit f56ed20 (sửa ảnh câu hỏi bài thi cho HV), **phiên QA độc lập**, server e2e
  hermetic (`tests/e2e/server.mjs`), Chromium; GV 1280 × 800, HV 390 × 844. Báo cáo:
  [testing/runs/2026-10-31-0228/report.md](testing/runs/2026-10-31-0228/report.md), kết quả máy đọc:
  [results.json](testing/runs/2026-10-31-0228/results.json), ảnh `testing/runs/2026-10-31-0228/screenshots/`; hồi quy
  [2026-10-31-0234-replay](testing/runs/2026-10-31-0234-replay/report.md), chạy lại riêng [solo/](testing/runs/2026-10-31-0228/solo/solo.log).
- **Kết quả:** **112/113 ca E2E + API Pass**, **1 Fail (TC-116)**, 0 Bị chặn, 3 Thủ công (TC-112 hiệu năng dưới tải, TC-114 thiết bị thật,
  TC-115 đọc log — hướng dẫn trong test-cases.md).
- **Cách chạy:** TC-116 (mới) qua Playwright MCP như người dùng, script `testing/e2e/TC-116.spec.ts` phát lại cho cùng kết quả
  ([2026-10-31-0233-replay](testing/runs/2026-10-31-0233-replay/report.md)). Hồi quy `node .sdd/scripts/sdd.mjs run test:modules -- 006`
  (113 script, 3 worker song song): 97/113 Pass; 15 ca (TC-002, 014, 023, 037, 050, 051, 052, 057, 067, 068, 081, 085, 097, 111, 113) Fail chỉ khi
  chạy song song (script khác dời đồng hồ chung; kích hoạt HV 001 "failed" khi tải đồng thời) → chạy lại riêng (`--workers=1`): 15/15 Pass.
- **Fail:**
  - **TC-116** (AC-9.2, AC-14.3) — bước 1–3 và 5 Pass (ảnh đề, phương án A, mục Cột B tải được trên S08 qua link ký, "Phóng to" đúng; HV khác của lớp,
    GV / HV workspace khác → 404, chưa đăng nhập → 401). Bước 4: "Từng câu · đáp án và giải thích" chỉ có hình mục Cột B, không có hình đề / hình
    phương án A của Câu 1. **Phân loại: câu chữ test case vượt spec** — AC-14.3 → 005 AC-16.2 (tên dạng câu thay cho đề, phương án dạng chữ),
    005 AC-8.9 (chỉ hình mục Cột B). Sửa: `/module 006` chỉnh kỳ vọng bước 4 của TC-116 (hoặc `/sdd-clarify` nếu muốn hiện hình đề / phương án).
- **Quan sát:** O1 — link ảnh ký của HV vẫn trả ảnh sau khi nộp, trước Giờ đóng (AC-16.3 / NFR-7; có thể là lỗi ứng dụng, chưa có test case);
  O2 — `Cache-Control: private, max-age=300` cho ảnh; hạ tầng replay cần `workers: 1`.
- **Traceability:** `node .sdd/scripts/sdd.mjs trace 006` → mọi AC (AC-1.1 … AC-16.5) có task và script trích dẫn `006:AC-n.m`, ✅
  (AC-9.2: TC-065, TC-116; AC-14.3: TC-096, TC-116); `## Gaps` → `None.`
- **Lần trước:** 2026-10-29-0835 — 112/112, Verdict PASS (commit ea4d012).

**Verdict:** FAIL — TC-116 Fail (câu chữ test case, không phải lỗi ứng dụng theo spec hiện tại); mọi ca E2E/API khác Pass, trace không thiếu,
3 ca thủ công có hướng dẫn. 006 giữ trạng thái `implementing`.
