# Verification — 011-student-profile

## QA — Playwright MCP

### Lần chạy lại 2026-12-10-2007 (15 ca sau bản sửa `561c8565` và test case cập nhật `3a5382c9`)

- **Cách chạy:** commit `67ef62ba` (HEAD, mã ứng dụng như `f854ea7b`), bản build production 19:58 (mới hơn mọi nguồn — không build lại); máy chủ kín riêng `LOG_LEVEL=info PORT=4321 node tests/e2e/server.mjs`, nhật ký lọc `grep --line-buffered '^{"level"'` vào tệp `SAT_QA_SERVER_LOG` (TC-039, TC-048, TC-070, TC-074, TC-078, TC-085), `SAT_QA_MONGO` = MongoDB trong bộ nhớ của máy chủ đó (nguồn món "Quà chuyển đổi"); script Playwright đã lưu, mỗi ca một lệnh `node .sdd/scripts/sdd.mjs run test:modules -- 011 TC-…`, HV 390 × 844 (và các chiều rộng ca yêu cầu). Kiểm thêm TC-042 bằng trình duyệt Playwright MCP (hv1 seed, S10 390 px): văn bản thay thế đúng câu chữ mới, `data-animate="true"`. Spec `clarified` (chờ chủ dự án duyệt lại) — chạy theo yêu cầu, không đổi trạng thái. Kết quả máy: [testing/runs/2026-12-10-2007/results.json](testing/runs/2026-12-10-2007/results.json); ảnh `testing/runs/2026-12-10-2007/screenshots/`.
- **Kết quả: 15/15 Pass.**

| TC | AC | Kết quả | Ghi chú |
|----|----|---------|---------|
| TC-002 | AC-15.2, AC-15.4, NFR-6 | Pass | tên lớp ở "Lớp đang học" ≥ 44 px (lỗi cũ 23 px đã hết); một cột, không cuộn ngang 360 / 390 / 430 |
| TC-003 | AC-15.3, NFR-6 | Pass | 3 tên rồi "+2 lớp" đọc được ở 390 px; tên 100 ký tự cắt "…"; "Chưa có lớp đang học" |
| TC-011 | AC-4.1, AC-4.2, AC-4.4 | Pass | nút mắt ở 3 ô hiện / ẩn ký tự khi chạm |
| TC-020 | AC-6.2, AC-6.3 | Pass | 9000 × 100 px → "Ảnh quá lớn (tối đa 8.000 px mỗi chiều)."; 10 MB mở khung cắt; 10 MB + 1 B bị từ chối không tải lên; 150 px quá nhỏ |
| TC-039 | AC-13.1, AC-13.2, NFR-8 | Pass | GV gỡ ảnh: "Đã gỡ ảnh.", ảnh mặc định, chấm "Tài khoản", "Đã hiểu"; 2 dòng nhật ký gỡ ảnh (bước 4, trước đây Bị chặn) |
| TC-042 | AC-16.1, AC-16.16, NFR-10 | Pass | script viết lại: mặc định "Nhân vật: Mặc định, Màu da: Sáng, Tóc bob màu Đen, Nón: Không, Áo: Áo phông, Quần / Váy: Quần short, Phụ kiện: Không, Giày dép: Giày thể thao", nhân vật X đã lưu, không màu áo / quần; chỉ hiển thị, chuyển động chờ, kéo không xoay; 390 và 1280 px |
| TC-048 | AC-17.4, NFR-11 | Pass | 10 nhân vật sai → 400 + `details` (invalid / notOwned / outfitConflict), X giữ nguyên, thông báo, nhật ký |
| TC-054 | AC-17.9 | Pass | script viết lại: không WebGL, "Nữ" + Tóc ngắn rẽ ngôi · Nâu + "Vương miện" → danh sách chữ: Nón "Vương miện", Áo "Áo phông", Quần / Váy "Quần short" (không màu, AC-19.3); "Bộ trang phục" thay Áo + Quần / Váy; lưu, hủy thay đổi, đặt lại đạt |
| TC-056 | AC-16.19, AC-16.11 | Pass | Back sau "Mặc trong Nhân vật của tôi" đóng hộp, ở lại S10 (`/hv/ho-so`) |
| TC-064 | AC-16.17, NFR-10 | Pass | < 1024 px toàn màn hình; 1024 / 1280 px hộp 860 × 704 ở giữa; hình xem trước luôn thấy khi cuộn; 0 cuộn ngang 360 – 1920; 0 vùng chạm < 44 px |
| TC-070 | AC-19.1, AC-19.2, NFR-11 | Pass | script viết lại: lô `{scanned 1, converted 1, unreadable 0, granted 2}`, `figureGiftCode` 1303043300, nhân vật Nữ / Tóc dài đen / Nơ cài tóc / Áo phông / Váy ngắn, da "light"; màu hồng / đỏ của mã cũ bị bỏ qua (trả `topColor` green, `bottomColor` black); `hat:bow`, `bottom:skirt` nguồn "conversion"; xu không đổi, 0 dòng sổ cái; nhật ký `profile.figure.conversion_gift` không họ tên / email |
| TC-073 | AC-19.1 | Pass | script viết lại: `GET /api/me/figure` chuyển đổi 0001050000 (`hat:cap` conversion, không trừ xu); mã thứ ba 0002050000 → lô `{converted 1, granted 1}`, `figureGiftCode` 0002050000, `hat:beanie` conversion, `hat:cap` không tặng lại |
| TC-074 | AC-19.1, NFR-11 | Pass | mã cũ không đọc được: đánh dấu, không tặng, nhân vật mặc định; nhật ký có |
| TC-078 | NFR-11, AC-17.1, AC-17.2, AC-17.4 | Pass | các thao tác nhân vật có dòng `profile.*` trong nhật ký, không PII |
| TC-085 | AC-17.4 | Pass | món khác giới → 400 `genderMismatch` (hat, top) + thông báo của hộp |

- **Script sửa:** TC-042, TC-054, TC-070, TC-073 viết lại theo câu chữ hiện hành của test case (V26-33, AC-19.3) — không nới kỳ vọng nào khác (TC-042 / TC-054 thêm kiểm "không màu áo / quần / váy", TC-073 thêm kiểm "món đã tặng không bị tặng lại"). TC-064: chờ hoạt ảnh vào của hộp (`overlay-rise`, mờ dần lớp phủ; bỏ hoạt ảnh lặp vô hạn) kết thúc trước khi đo — ngưỡng không đổi.
- **Toàn module:** 86 / 86 E2E/API Pass, 0 Fail, 0 Bị chặn, 3 Thủ công (TC-051 – TC-053, có hướng dẫn trong test-cases.md), 0 Chưa chạy.
- **`node .sdd/scripts/sdd.mjs trace 011`:** thoát 0, 120 AC ✅, Gaps: None (thẻ cũ `011:AC-16.5` trong `tokens.test.ts` đã đổi) — [trace.md](testing/runs/2026-12-10-2007/trace.md).

**Verdict:** PASS — mọi ca E2E/API Pass, mọi AC có truy vết, ca thủ công có hướng dẫn. Không chạy `sdd set-status 011 verified`: spec đang `clarified`, chờ chủ dự án duyệt lại.

### Lượt chạy đầy đủ 2026-12-09-1545

- **Full run:** 2026-12-09 15:45 (VN), HEAD `8babd136`, report [testing/runs/2026-12-09-1545/report.md](testing/runs/2026-12-09-1545/report.md),
  results [results.json](testing/runs/2026-12-09-1545/results.json). 89 cases: **71 / 86 E2E/API Pass**, 10 Fail, 5 Bị chặn, 3 Thủ công
  (TC-051 – TC-053, instructions in test-cases.md). Every case has a saved script in `testing/e2e/`.
- `node .sdd/scripts/sdd.mjs trace 011`: every AC of spec.md traced to a saved script; one gap line — `apps/web/src/styles/tokens.test.ts`
  cites 011:AC-16.5, which is no longer in spec.md (foundation test token to fix).

**Verdict:** FAIL
- App defects: TC-002 (S10 class links 23 px high), TC-003 (class line "+2 lớp" cut), TC-011 (eye buttons ignore a tap / click — pressed
  transform), TC-056 (Back after "Mặc trong Nhân vật của tôi" goes to S24), TC-064 (box buttons < 44 px).
- To decide: TC-020 (which image rule wins when both are broken).
- Test cases to update (pre-V26-33 wording / logic): TC-042, TC-054, TC-070, TC-073.
- Bị chặn: TC-039, TC-048, TC-074, TC-078, TC-085 — server-log steps need an info-level log file on the QA server.
