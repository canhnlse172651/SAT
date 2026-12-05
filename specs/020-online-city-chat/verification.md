# Verification — 020 Thành phố trực tuyến

## QA — Playwright MCP

- **Lượt chạy:** 2026-12-03-0716 (commit `7b065e7`), báo cáo: [testing/runs/2026-12-03-0716/report.md](testing/runs/2026-12-03-0716/report.md), kết quả: `testing/runs/2026-12-03-0716/results.json`.
- **Cách chạy:** script Playwright trực tiếp (không MCP — dùng chung giữa các lượt QA song song), một script mỗi test case trong `testing/e2e/`, máy chủ hermetic cổng 4220, 1 worker; máy dùng chung với 2 lượt QA khác.
- **Kết quả:** 93/101 Pass (E2E + API), 8 Fail, 0 Bị chặn, 3 Thủ công (TC-075 – TC-077, có hướng dẫn).
- **Fail:**
  - TC-004 (AC-1.4) — rời S26 sang màn hình đang tải / sảnh chờ: HV hiện lại trên bản đồ người khác ~9 s (lỗi code).
  - TC-039 (AC-6.6) — người được mời vào sảnh chờ: người mời thấy "Lời mời đã hết hạn." thay vì "Lời mời đã bị hủy." (lỗi code).
  - TC-053 (AC-8.4) — người bị chặn vẫn có nút "Trò chuyện" (tắt) trong "Người chơi online" (lỗi code).
  - TC-055 (AC-8.6) — mâu thuẫn AC-8.5 / AC-8.6 cho lời mời đang chờ của người bị chặn (cần làm rõ spec / test case).
  - TC-065 (AC-10.2) — returnTo /giai-tri bị bỏ sau đăng nhập (lỗi đã biết, `apps/web/src/features/auth/return-to.ts`).
  - TC-070 (AC-10.7) — đổi Họ tên khi HV đang ở thành phố: tên lơ lửng vẫn cũ (lỗi code).
  - TC-081 (NFR-7) — dòng nhật ký `city.leave` / `city.invite` cancelled / `city.chat` end thiếu userId, workspaceId (lỗi code).
  - TC-083 (NFR-9) — 360×640 với bàn phím ảo ô nhập bị che (lỗi code); ràng buộc 1920×1080 của test case mâu thuẫn (test case).
- **`node .sdd/scripts/sdd.mjs trace 020`:** mọi AC có ít nhất một script `testing/e2e/TC-###.spec.ts`; Gaps: "AC-2.5 has no task" (tasks.md chưa cập nhật theo V26-95).

**Verdict:** FAIL — 8 ca E2E/API Fail (TC-004, TC-039, TC-053, TC-055, TC-065, TC-070, TC-081, TC-083) và trace còn khoảng trống AC-2.5 → task.
