# Verification — 023 Nhiệm vụ hằng ngày

## QA — Playwright MCP

- **Lần chạy:** 2026-11-30-1500 (15:00 → 16:30 giờ Việt Nam), commit d172c5d, server e2e hermetic (`tests/e2e/server.mjs`, cổng 4173);
  TC-105 dùng thêm một server kiểm thử cùng cấu hình nhưng `LOG_LEVEL=info` (cổng 4185, log vào `server-log.jsonl`) vì
  `tests/e2e/server.mjs` cố định `LOG_LEVEL=warn`. Chromium trên GPU của máy, HV 1280 × 800. Kết quả máy đọc:
  [testing/runs/2026-11-30-1500/results.json](testing/runs/2026-11-30-1500/results.json), ảnh `testing/runs/2026-11-30-1500/screenshots/`,
  script `testing/e2e/TC-095.spec.ts` … `TC-105.spec.ts` (+ `helpers.ts`, dùng lại helper của 022).
- **Phạm vi:** **chạy một phần** theo chủ dự án — TC-095 – TC-105 (11 ca). **Không chạy:** TC-001 – TC-094 (88 ca E2E / API còn "Chưa
  chạy", 6 ca Thủ công).
- **Kết quả:** 10 / 11 Pass, 1 Fail.
  - TC-105 (NFR-10): có `missions.pick` (3 nhiệm vụ, mã chủ đề của #7, `skipped`), `missions.claim` (`amount`, `result`, `reason`
    `dayOver`), `missions.expired` (`count`); mọi dòng có `time`, `userId`, `workspaceId`, `day`, không tên / email — **nhưng**
    `missions.progress` chỉ có `event: "stage"` và `completed: []` / `["street-1@san-bay"]`: không dòng nào cho biết chặng Sân bay được
    tính cho "Hoàn thành chủ đề Sân bay" (tiến độ a/b) hay chặng Ga tàu không được tính và vì sao.
- **Traceability:** `node .sdd/scripts/sdd.mjs trace 023` → 9 AC ✅, 64 AC chưa có script trích dẫn (các TC chưa chạy lần này).

**Verdict:** FAIL — chạy một phần (TC-001 – TC-094 chưa chạy); TC-105 Fail; trace còn 64 AC thiếu.
