# Verification — 021 Cửa hàng số may mắn

## QA — Playwright MCP

Lượt chạy **2026-12-03 13:14** (giờ VN) — [báo cáo](testing/runs/2026-12-03-1314/report.md) · [results.json](testing/runs/2026-12-03-1314/results.json).
Commit `7b065e7` + thay đổi chưa commit của cây làm việc; máy chủ kiểm thử riêng cổng 4221 (`tests/e2e/server.mjs`); Playwright
chạy trực tiếp 1 worker (lượt QA song song nên không dùng trình duyệt MCP dùng chung); script phát lại ở `testing/e2e/`.

- **82/85 Pass** (E2E + API), **2 Fail**, **1 Bị chặn**, 2 Thủ công (TC-077 NFR-3 kiểm thử tải, TC-085 NFR-11 nhật ký — có hướng dẫn trong `test-cases.md`, chưa thực hiện).
- **Fail**
  - TC-003 (AC-1.3) — sau đăng nhập về `/hv` thay vì S28: `apps/web/src/features/auth/return-to.ts` không cho `returnTo` dưới `/giai-tri`.
  - TC-079 (NFR-5) — thao tác ví đồng thời → 500 (E11000 trong `WalletService` flush, `writeErrors` đơn lẻ không được coi là trùng khóa), xu vẫn bị trừ cho các thao tác trả lỗi, dòng `pending` kẹt làm lượt quay số của cả workspace lỗi (lượt quay số ở lại "Đang quay số…").
- **Bị chặn**
  - TC-056 (AC-12.3) — máy chủ kiểm thử không tạo được workspace "lúc 21:00": `createdAt` của workspace theo giờ thật, không theo đồng hồ dev.
- **Phụ thuộc thứ tự:** TC-081 chỉ Pass khi chạy trước TC-079 hoặc trên máy chủ sạch (hệ quả của lỗi TC-079).

`node .sdd/scripts/sdd.mjs trace 021` (2026-12-03): mọi AC-1.1 … AC-16.4 và AC-7.6 có script `testing/e2e/TC-###.spec.ts` trích `021:AC-n.m` (✅);
**Gaps:** "AC-7.6 has no task" (tasks.md thiếu task cho AC-7.6 — chuyển task-planner).

**Verdict:** FAIL — TC-003, TC-079 Fail; TC-056 Bị chặn; trace còn khoảng trống "AC-7.6 has no task". Việc tiếp: `/module 021` — sửa TC-003 (return-to), TC-079 (wallet flush, lỗi chung với 017), rồi chạy lại `/test-module 021 TC-003 TC-079 TC-081` (TC-081 sau khi sửa TC-079); TC-056 cần môi trường cho đặt thời điểm tạo workspace theo đồng hồ dev.
