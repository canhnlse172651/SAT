# Verification — 019 Giải trí — bản đồ thành phố 3D và sảnh chờ

## QA — Playwright MCP

- **Lần chạy:** 2026-12-03-1107 (hai phần, cùng thư mục) — [testing/runs/2026-12-03-1107/report.md](testing/runs/2026-12-03-1107/report.md) (Playwright trực tiếp, không qua MCP — 3 lượt QA chạy song song; phần 2 chạy 1 worker, server hermetic cổng 4219)
- **Kết quả (105 ca):** 85 Pass, 16 Fail, 3 Bị chặn, 1 Thủ công (TC-056, có hướng dẫn), 0 chưa chạy.
  - Fail phần 1: TC-006, TC-015, TC-019, TC-064, TC-072 (mã nguồn), TC-039 (test case).
  - Fail phần 2: **TC-066, TC-073 — S26 treo hẳn (trang không phản hồi) khi nhân vật đi tới gần (−20; 30,55) / bìa rừng phía tây — nghiêm trọng**; TC-058 (nhãn cao 26 px < 44 px vùng chạm, nhãn đè nút "Nhiệm vụ" / "Chỉ đường", tương phản 4,07 – 4,48); TC-078 (nhãn chồng nhau khi thu nhỏ); TC-090 (20 biểu tượng > 2 s ở 6/12 cỡ); TC-091 (biểu tượng "Ga tàu" không thấy nhà ga); TC-101 (chữ biển hiệu chéo ~35°, AC-4.9 có thể tự mâu thuẫn); TC-055 (3D p95 3,76 s > 3 s); TC-069 ("Sân bay" 15,1 s > 15 s); TC-099 (màn hình tải còn ~0,55 s sau khi bản đồ vẽ xong).
  - Bị chặn: TC-010 (S13 chưa xây), TC-043 (không làm rỗng được Kho tự học), TC-102 (không có điểm màn hình của đèn giao thông để bấm).
- **Trace:** `node .sdd/scripts/sdd.mjs trace 019` → mọi AC đã có script lưu trích dẫn `019:AC-n.m`; còn 7 khoảng trống vì **không có task**: AC-4.7, AC-4.8, AC-4.9, AC-4.10, AC-14.10, AC-14.11, AC-14.12 (thêm ở V26-95, tasks.md chưa cập nhật).

**Verdict:** FAIL — 16 ca Fail, 3 ca Bị chặn, trace còn 7 AC chưa có task.

