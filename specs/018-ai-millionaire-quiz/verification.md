# Verification — 018 AI là triệu phú

## QA — Playwright MCP

### Lần phát lại toàn module 2026-12-09 02:08 (2026-12-09-0208-replay)

- **Cách chạy:** script Playwright đã lưu (không MCP — lượt QA khác chạy song song ở 4262), 1 worker, server hermetic riêng `:4261` với
  `LOG_LEVEL=info` (`SAT_QA_SERVER_LOG`), bản build 23:57 dùng chung (không build lại), commit 7e85a69 + thay đổi chưa commit. Lô 1: 132
  script; lô 2: TC-123, TC-128, TC-132 chạy lại một lần; lô 3: TC-128 sau sửa script.
- **Kết quả: 130/132 E2E / API Pass**, 2 Fail hiệu năng đã biết, 3 Thủ công (TC-082, TC-099, TC-100) có hướng dẫn.
  - TC-123, TC-132: đỏ ở lô 1 vì thời gian (balanceAfter thứ tự song song; đồng hồ lệch 1,012 s), đạt ở lô 2.
  - TC-128: lỗi script — đồng hồ dev là độ lệch trên đồng hồ thật, 11,2 s thời gian thật trong bước 1 đẩy bước 2 quá t0+61′; script nay
    trừ phần đó (máy chủ đúng t0+60′50″ như test case) → Pass; lượt thua `idle` ở t0+61′05″.
  - **TC-092 Fail** (AC-14.5, hiệu năng, CPU 30×): quality lên 1 và vẫn chuyển động, về 0 sau 11,5 s mượt, nhưng đồng hồ lệch tối đa
    1,229 s (> 1 s). **TC-098 Fail** (NFR-1): mid "Thể lệ" 2 973 ms / 3D 3 634 ms; low 4 772 / 6 644 ms (636 KB) — máy dùng chung có tải.
- **Kết quả máy:** [testing/runs/2026-12-09-0208-replay/results.json](testing/runs/2026-12-09-0208-replay/results.json), ảnh
  `testing/runs/2026-12-09-0208-replay/screenshots/`, trace [trace.md](testing/runs/2026-12-09-0208-replay/trace.md) (report.md không
  tạo được trong phiên QA phụ).
- **Trace:** `node .sdd/scripts/sdd.mjs trace 018` (thoát 0) → **Gaps: None.**

**Verdict:** FAIL — TC-092, TC-098 Fail (hiệu năng).

### Lần chạy 2026-12-08 12:33 — chạy lại có chọn lọc

- **Báo cáo:** [testing/runs/2026-12-08-1233/report.md](testing/runs/2026-12-08-1233/report.md) · `results.json` · ảnh: `screenshots/`.
- **Cách chạy:** Playwright trực tiếp (không MCP), 1 worker, server hermetic riêng `:4217` với `LOG_LEVEL=info`, bản build 2026-12-08 có sẵn.
- **Lần chạy lại:** 7/8 Pass — TC-127, TC-133, TC-134 (đúng 3 lần thử mỗi lần tải trang), TC-097 (endpoint dev `student-data` → 0 / 0 / 0 sau khi xóa HV),
  TC-104, TC-084, TC-085 (lỗi kiểu trong script đã sửa). **Fail: TC-092** — đồng hồ hiển thị lệch 1,013 s / 2,33 s, lần 2 `quality` không lên dưới CPU 30×
  (máy dùng chung tải 64 – 100 %).
- **Tổng module** (2026-12-05-1801 với các ca trên thay thế): **130/132 E2E / API Pass**, 2 Fail (TC-092; TC-098 hiệu năng hồ sơ yếu, không chạy lại),
  0 Bị chặn, 3 Thủ công (có hướng dẫn).
- **Truy vết** `node .sdd/scripts/sdd.mjs trace 018` (2026-12-08): `## Gaps — None.`

**Verdict:** FAIL — TC-092 (lỗi code / hiệu năng), TC-098 (hiệu năng). Truy vết không còn khoảng trống. Trạng thái giữ `implementing`.

### Lần chạy 2026-12-05 18:01

> Lần chạy 2026-12-05 18:01 (giờ VN), commit `7e85a69` + thay đổi chưa commit của nhánh `feat/024-temple-prayers-and-offerings` —
> hồi quy đầy đủ sau sửa NG 2026-12-03 (F1), V26-96, V26-97, V26-99. Chạy song song với 3 lượt QA khác nên dùng Playwright trực tiếp
> (Chromium, 1 worker, server hermetic riêng `:4218`, khởi động lại một lần với `LOG_LEVEL=info`) thay cho công cụ Playwright MCP dùng chung;
> mỗi ca có script phát lại được trong `testing/e2e/`. Không chạy bộ đo `perf` (máy dùng chung) — TC-098 / TC-100 đánh giá từ
> `docs/perf/runs/2026-12-05-1443-mid/`, `docs/perf/runs/2026-12-05-1451-low/` và một phép đo riêng.

- **Báo cáo:** [testing/runs/2026-12-05-1801/report.md](testing/runs/2026-12-05-1801/report.md) · kết quả máy đọc: `results.json` · ảnh: `screenshots/`
- **Tóm tắt:** 126/132 ca E2E / API Pass · 5 Fail · 1 Bị chặn · 3 Thủ công (TC-082, TC-099, TC-100 — có hướng dẫn, chưa chạy).
- **Đã xanh lại:** TC-027, TC-079 (số dư trên S25), TC-073 (thông báo lượt đang mở), TC-102, TC-123 (ví song song, F1), TC-071, TC-121 (ca viết lại), TC-104 (bước log).
- **Fail — lỗi code:**
  - TC-127, TC-133, TC-134 — phần 3D của S25 được tải thêm một lần ngoài cơ chế thử lại (prefetch của route `app/screen-pages.ts` `withScene`;
    lỗi đã biết, 017 đã báo; nguồn đã được sửa lúc 18:01 – 18:02 bởi phiên khác nhưng chưa build — không thuộc bản được kiểm): 4 yêu cầu thay vì 3 trước khi tải lại / trước màn hình lỗi; thời điểm hiện 3D sau lỗi tạm thời lệch (AC-14.11).
  - TC-092 — khi CPU 30×, phần hạ chất lượng đạt (scene luôn "3d", quality 0 → 1 → 0, vẫn chuyển động) nhưng đồng hồ hiển thị lệch 1,3 – 2,7 s
    so với máy chủ (mong đợi ≤ 1 s) (AC-14.5); máy đang tải — cần chạy lại trên máy rảnh.
  - TC-098 — trường quay 3D ở hồ sơ "yếu" hiện sau ~5,0 – 5,4 s (ngân sách 3,5 s), cả ở bộ đo perf lẫn phép đo riêng; tầm trung sát 2 s (NFR-1).
- **Bị chặn:** TC-097 (HV đã xóa không còn phiên để đọc lượt qua endpoint dev — AC-15.5).
- **Script lỗi thời:** không có.

### Truy vết (`node .sdd/scripts/sdd.mjs trace 018`)

Mọi AC (AC-1.1 … AC-18.3, gồm AC-11.9, AC-11.10, AC-12.7, AC-14.9 – AC-14.11) có task và ít nhất một script `testing/e2e/TC-###.spec.ts`
trích `018:AC-n.m`.

```
## Gaps

None.
```

**Verdict:** FAIL — TC-092, TC-098, TC-127, TC-133, TC-134 (lỗi code / hiệu năng); TC-097 (bị chặn). Truy vết không còn khoảng trống.
