# Verification — 018 AI là triệu phú

## QA — Playwright MCP

> Lần chạy 2026-12-03 16:36 (giờ VN), commit `7b065e7` + thay đổi chưa commit của nhánh `feat/024-temple-prayers-and-offerings`.
> Chạy song song với 2 lượt QA khác nên dùng Playwright trực tiếp (Chromium, 1 worker, server hermetic riêng `:4218`) thay cho công cụ
> Playwright MCP dùng chung; mỗi ca có script phát lại được trong `testing/e2e/`.

- **Báo cáo:** [testing/runs/2026-12-03-1636/report.md](testing/runs/2026-12-03-1636/report.md) · kết quả máy đọc: `results.json` · ảnh: `screenshots/`
- **Tóm tắt:** 113/123 ca E2E / API Pass · 8 Fail · 2 Bị chặn · 3 Thủ công (TC-082, TC-099, TC-100 — có hướng dẫn, chưa chạy).
- **Fail — lỗi code:**
  - TC-027, TC-079 — S25 không hiện số dư mới sau khi cược (AC-4.3, AC-12.4).
  - TC-073 — thẻ thứ hai xác nhận cược khi đã có lượt: chuyển vào lượt nhưng không hiện "Bạn đang có một lượt chơi chưa kết thúc." (AC-11.7).
  - TC-092 — trường quay không chuyển "still" khi fps < 20 liên tục 12 s (thử bằng CPU throttling ×30); cách giả lập `page.clock` của ca cũng không làm tụt khung (AC-14.5).
  - TC-102, TC-123 — 500 INTERNAL khi thao tác ví song song (lỗi đã biết `wallet.service.ts`, E11000 trên `coin_transactions`) (NFR-5, NFR-6, AC-12.3).
- **Fail — vấn đề test case:** TC-071, TC-121 — thao tác ở t0+4' / t0+59' rơi vào câu 1 đã hết giờ từ t0+30 s nên không phải thao tác (AC-11.5, AC-11.8); cần viết lại tiền điều kiện.
- **Bị chặn:** TC-097 (HV đã xóa không còn phiên để đọc lượt qua endpoint dev — AC-15.5); TC-104 bước log (server e2e LOG_LEVEL=warn — NFR-10; bước API Pass).

### Truy vết (`node .sdd/scripts/sdd.mjs trace 018`)

Mọi AC (AC-1.1 … AC-18.3) có ít nhất một script `testing/e2e/TC-###.spec.ts` trích `018:AC-n.m`. Khoảng trống:

- AC-18.1 has no task
- AC-18.2 has no task
- AC-18.3 has no task

(`tasks.md` chưa có task cho REQ-18 thêm ở V26-95 — thượng nguồn, không thuộc QA.)

**Verdict:** FAIL — TC-027, TC-073, TC-079, TC-092, TC-102, TC-123 (lỗi code); TC-071, TC-121 (sửa test case); TC-097, TC-104 (bị chặn); trace còn 3 AC không có task.
