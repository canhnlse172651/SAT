# Đo hiệu năng Giải trí — 2026-12-09 (sau các sửa QA 017 – 024)

Đo bằng `node .sdd/scripts/sdd.mjs run perf -- --profile <mid|low|desk1>` trên bản build commit `13a31aa` (mã đến 2026-12-09 07:00),
máy không chạy QA nào khác. Ngân sách: `tests/perf/budgets.json` (theo [kế hoạch 2026-12-04](2026-12-04-giai-tri-performance-plan.md) §1 – §2).
Thư mục kết quả: `runs/2026-12-09-0641-mid`, `0645-low`, `0651-desk1`; đo lại `0655-mid`, `0656-mid`; mốc so sánh
`0658-mid-baseline-a6e8841` (bản build của commit `a6e8841`, mã ngày 2026-12-05).

## Kết quả

| Hồ sơ | Đạt ngân sách | WARN |
|-------|---------------|------|
| mid (390 × 844, DPR 3, CPU × 4, 4G nhanh) | 19 | 13 |
| low (360 × 640, DPR 2, CPU × 6, 4G chậm) | 20 | 12 |
| desk1 (1280 × 800, DPR 1) | 25 | 7 |

- **Khung hình (fpsMean, fpsP5) đạt ở mọi màn, mọi hồ sơ.** S26 back (quay về từ màn khác) đạt: mid 269 ms, low 435 ms, desk1 170 ms.
- **Thời gian sẵn sàng (`readyMs`) vượt ở mọi màn có ngân sách**, ví dụ S26 mid 5,7 s (≤ 3 s), low 10,8 s (≤ 5 s), desk1 3,1 s
  (≤ 1,5 s); S31 mid 5,6 s (≤ 2 s), low 10,9 s (≤ 3,5 s); S24 / S25 mid ≈ 3,4 s (≤ 2 s).
- **Tác vụ dài lớn nhất** vượt ở S25, S26, S31, S32 (mid 233 – 370 ms, ≤ 200 ms; low 346 – 479 ms, ≤ 300 ms; desk1 S26 291 ms, ≤ 100 ms).
- jank100: S26 mid 2, low 5; S31 mid 1; S24 low 3.

## Không phải hồi quy của mã

So với các lần đo 2026-12-05 (`runs/2026-12-05-1443-mid`: S25 1,6 s, S26 4,3 s) lần này chậm hơn (FCP S25 1,58 → 2,96 s). Đo bản build
của commit `a6e8841` (mã ngày 05) trên cùng máy, cùng lúc: S25 2,9 – 3,7 s, S26 5,3 – 5,7 s — **như bản hiện tại**. Chênh lệch là của
máy đo (hồ sơ điện thoại chỉ giới hạn CPU / mạng, GPU và tải nền là của máy chủ), không phải của mã. Hai lần đo lại bản hiện tại ổn định
(S25 3,42 / 3,46 s; S26 5,57 / 5,60 s; S31 5,64 / 5,86 s).

## Còn mở (quyết định của chủ dự án)

Ca QA hiệu năng vẫn Fail theo ngân sách: 017 TC-219, 018 TC-092 / TC-098, 019 TC-055 / TC-116, 022 TC-141 / TC-242 / TC-244 / TC-245,
023 TC-119 — chặn `verified` của các module này (hiến pháp II). Hướng đi, chưa làm (không nới ngân sách khi chưa được duyệt):

1. **Đo trên máy thật** (điện thoại tầm trung / thấp thật) — hồ sơ giả lập trên máy này cho số khác nhau giữa các ngày (xem trên).
2. **Tối ưu tiếp thời gian tải** (S26 / S31: dựng thị trấn / nơi chốn, tải chunk 3D; S25: tác vụ dài khi dựng studio).
3. **Đổi ngân sách trong spec** (cần chủ dự án duyệt) nếu số đo trên máy thật vẫn vượt mà trải nghiệm chấp nhận được.
