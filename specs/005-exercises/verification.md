# Verification — 005-exercises

## QA — Playwright MCP

- **Lần chạy:** 2026-10-31-0148 (2026-10-31 01:48 → 02:25 giờ Việt Nam), commit 2199ad7, server e2e hermetic (`tests/e2e/server.mjs`,
  cơ sở dữ liệu sạch), Chromium; GV 1280 × 800, HV 390 × 844. Báo cáo:
  [testing/runs/2026-10-31-0148/report.md](testing/runs/2026-10-31-0148/report.md), kết quả máy đọc:
  [results.json](testing/runs/2026-10-31-0148/results.json) (+ `replay-targeted/`, `reruns/`), ảnh: `testing/runs/2026-10-31-0148/screenshots/`;
  hồi quy song song: [testing/runs/2026-10-31-0157-replay/](testing/runs/2026-10-31-0157-replay/report.md).
- **Kết quả:** **143/143 ca E2E + API Pass**, 0 Fail, 0 Bị chặn, 4 Thủ công (TC-126 … TC-129 — hướng dẫn trong test-cases.md).
- **Cách chạy:** 5 ca Fail lần trước đi qua bằng Playwright MCP như người dùng — TC-139, TC-026 (ảnh câu hỏi nay tải được cho HV qua link ký
  `/api/learn/classes/…/sets/…/files/…`: mọi yêu cầu 200, naturalWidth > 0), TC-016 (10 dạng), TC-146 ("我喜欢看 Phim Việt!"), TC-102 (bài thi 006 đã
  đóng, "75/100") — đều Pass; script TC-016, TC-146, TC-102 cập nhật theo test case mới, chạy lại 5/5 Pass. Hồi quy 143 script bằng
  `node .sdd/scripts/sdd.mjs run test:modules -- 005` (song song: 137/143); 6 ca Fail chạy lại từng ca một: TC-008, TC-102, TC-108, TC-116, TC-118 Pass;
  TC-124 lần 2 Pass (1 003 ms rồi 987 ms, ngưỡng 1 000 ms — sát ngưỡng, xem rủi ro trong báo cáo).
- **Toolchain:** `helpers.ts:471` có kiểu (`any[]`) → `node .sdd/scripts/sdd.mjs run typecheck` exit 0 (root `tsc` + mọi workspace).
- **Traceability:** `node .sdd/scripts/sdd.mjs trace 005` → 179 AC, mọi AC có task và script (✅); `## Gaps` — `None.`

Lỗi của lần trước đã đóng: B1 (TC-139, TC-026 — lỗi ứng dụng, sửa ở b94b8dd), T1 (TC-016) và T2 (TC-146) — test case sửa, S1 (TC-102) — spec
AC-20.7 thống nhất "<điểm>/100" với 006 AC-15.5 (V22-8).

**Verdict:** PASS — mọi ca E2E / API Pass trên code hiện tại, mọi AC được trace, các ca thủ công có hướng dẫn.

Lần chạy trước: 2026-10-31-0033 (commit 9c847ba) — 138/143 Pass, B1 / T1 / T2 / S1; báo cáo
[testing/runs/2026-10-31-0033/report.md](testing/runs/2026-10-31-0033/report.md). 2026-10-29-0004 (commit c1798b7) — 123/126 Pass, F1 (TC-130),
TC-102 / TC-122 Bị chặn; báo cáo [testing/runs/2026-10-29-0004/report.md](testing/runs/2026-10-29-0004/report.md). 2026-10-28-1452 (commit 25e2d28)
— 104/125 Pass, B1–B16; báo cáo [testing/runs/2026-10-28-1452/report.md](testing/runs/2026-10-28-1452/report.md).
