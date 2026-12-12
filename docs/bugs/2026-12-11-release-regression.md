# Lỗi tìm thấy khi test lại trước release 2026-12

Theo kế hoạch `docs/release/2026-12-11-regression-plan.md`. Loại lỗi: **lỗi app**, **script cũ**, **môi trường**.

| ID | Giai đoạn | Module | Loại | Mô tả | Trạng thái |
|---|---|---|---|---|---|
| REG-01 | 1 | — | môi trường | `node` trên PATH của máy là v20.20.2, trong khi dự án cần Node 24 (`.nvmrc`). Với Node 20, `undici` 8 (dùng qua jsdom) gọi `zlib.createZstdDecompress.bind` nên mọi worker Vitest phía web đều không khởi động được (`TypeError: Cannot read properties of undefined (reading 'bind')`). | Tạm xử lý: chạy với `C:\Users\CanhLN\.sat\node24` đứng đầu PATH. Cần cài Node 24 cho cả máy. |
| REG-02 | 1 | 020 | script cũ (test nền chập chờn) | `apps/api/src/modules/city/city-profile.test.ts` › "AC-16.3: the class line lists only the player's Đang học classes…": hàm `classWith` ghi thẳng vào collection `classes` mà không có `createKey`, nhưng index unique `workspaceId_1_createKey_1` lại cần trường này. Từ lớp thứ hai trở đi sẽ dính `E11000 duplicate key`, nếu index đã được tạo xong lúc ghi. Chạy riêng thì qua 7/7. Lần chạy CI thứ hai cũng qua. | Mở. Cách sửa: thêm `createKey` riêng cho từng lớp trong `classWith`. Kết quả mong đợi không đổi. |
| REG-03 | 1 | nền (D-REL-1) | script cũ | `tests/e2e/foundation.spec.ts` vẫn mong `/gv` mở T01, sidebar có "Dashboard", "Kho tự học" mở T23 và HV có tab "Tự học". Commit 74ee2757 (D-REL-1) đã sửa app và unit test nhưng bỏ sót file e2e này, nên 3 ca bị Fail. | Đã sửa (chưa commit): `/gv` → `/gv/lop-hoc` (T02); sidebar bỏ "Dashboard"; "Kho tự học" → `/gv/kho-tu-hoc/gia-cua-hang` (T28, kiểm bằng tiêu đề "Giá Cửa hàng" vì trang không gắn `data-screen`); HV có 5 tab, không còn "Tự học". `ci --e2e`: e2e 10/10 qua. |

## Kết quả Giai đoạn 1 (2026-12-11)

Lệnh `node .sdd/scripts/sdd.mjs ci --e2e` (Node 24.22.1, TEMP/TMP = `D:\sat-tmp`) sau khi sửa REG-03 cho kết quả:

- lint ✔ · typecheck ✔
- test: `Test Files 118 passed (118)`, `Tests 2207 passed (2207)`
- build ✔
- e2e: `10 passed (27.7s)`
- check --all: 0 lỗi, chỉ có cảnh báo "REQ-n is never referenced" trong plan.md của 017 – 020
- `✔ ci passed`

## Kết quả Giai đoạn 2 (2026-12-11 22:50 – 2026-12-12 00:35)

Lượt 1 dùng `node .sdd/scripts/sdd.mjs run test:modules -- <NNN>` cho từng module, mặc định 3 worker: 138 ca Fail trên 775. Thư mục kết quả của lượt này đã bị xóa ngày 2026-12-12, vì phần lớn là ảnh của các ca đỏ giả do chạy song song (REG-04); chỉ giữ lại các con số trong tài liệu này.
Lượt 2 chạy lại đúng 138 ca đó, tuần tự (`--workers=1`), bằng lệnh Playwright trực tiếp. Lý do: runner chạy với `shell: true`, nên dấu `|` trong `-g` bị cmd hiểu thành pipe, và đây chính là lỗi "lọc nhiều TC bị hỏng trên Windows". Lượt 2 còn 96 ca Fail. Thư mục kết quả: `runs/<stamp>-replay-w1/`.

| Module | Script | Pass (sau lượt 2) | Fail | Mốc trước |
|---|---|---|---|---|
| 002 | 79 | 65 | 14 | 77/79 (31/10) |
| 003 | 95 | 92 | 3 | 94/98 (31/10) |
| 004 | 126 | 126 | 0 | 123/132 (31/10) |
| 005 | 149 | 147 | 2 | 146/157 (31/10) |
| 006 | 113 | 91 | 22 | 71/113 (replay 09/12) |
| 008 | 64 | 31 | 33 | 28/64 (replay 09/12) |
| 011 | 92 | 83 | 9 | 86/89 (10/12) |
| 025 | 56 | 43 | 13 | 56/60 (09/12) |

Ở 006 / 008, mọi ca còn Fail đều đã Fail ở mốc 09/12, trừ 008 TC-029 và TC-050. Ngoài ra có 25 ca từng Fail hôm 09/12 nay đã qua.

### Phân loại 138 ca Fail

| Loại | Số ca | Ca | Ghi chú |
|---|---|---|---|
| môi trường: chạy song song | 42 | (qua ở lượt 2) | 3 worker dùng chung server, tài khoản mẫu và đồng hồ dev. Ca đẩy đồng hồ (`/api/dev/clock`) làm phiên của ca khác hết hạn (401 `expired`); ca thu hồi phiên GV làm ca khác mất phiên (401 `missing`). → REG-04 |
| script cũ: D-REL-1 | 17 | 002 TC-018, 042, 043 (panel "Tạo bằng AI", T20 → T18); 008 TC-050 (link "Xem hồ sơ học tập ›"); 011 TC-032 (`/gv`), TC-041 (T15 → T11); 025 TC-005, 007, 008, 011, 012, 018, 020, 022, 028, 045 (tiêu đề "Dashboard"), TC-054 (đếm > 6 nút, nay HV chỉ còn 5 tab) | Cập nhật theo Giai đoạn 3 mục 4 |
| script cũ: giao diện đã đổi theo spec | 57 | 006: TC-065, 066, 069, 070, 071, 073 – 077, 080, 081, 086, 087, 094, 113 (bấm thẳng "Bảng số câu"; từ V26-7, ngày 01/11, ở màn < 1024 px bảng này nằm trong popup, AC-9.2 / AC-9.9), TC-063 (link "Bài thi" trên S08); 008: TC-001 – 010, 012 – 022, 026 – 029, 032, 053, 054, 057, 058 (S09 "Điểm của tôi" giờ chọn Bài bằng ô "Bài" thay cho mỗi Bài một vùng; số liệu vẫn đúng, ví dụ TC-001 hiện "Đã có điểm 18/20 · 90% 90/100"); 002: TC-026 – 029, 039 và 005: TC-013, 131 (T07 có thêm tab "Nháp" và hộp thoại mục V25, commit c3d4258a ngày 31/10, sau lượt QA của các script này); 003: TC-043, 047, 048 (không còn `.hv-info` / "Đang học" trên trang hồ sơ, cần xác nhận lại theo 011) | Sửa locator, giữ nguyên kết quả mong đợi (Giai đoạn 3 mục 3) |
| môi trường: thiếu biến QA | 6 | 011 TC-048, 074, 078, 085 (`SAT_QA_SERVER_LOG`), TC-070, 073 (`SAT_QA_MONGO`) | Các bước này chỉ chạy được trong phiên `/test-module` có log và DB của server QA |
| môi trường: đăng nhập chập chờn | 4 | 002 TC-048, 053, 059, 077 | Fail ngay ở `POST /curricula` với 401 `missing`, kể cả khi chạy tuần tự, nhưng mỗi lượt lại hỏng các ca khác nhau. Nghi do `asGv` (`page.goto('/')` rồi `loginAs`) chạy đua với luồng 401 → A01 của app. → REG-05 |
| cần điều tra | 12 | 002 TC-037, 044 (TypeError trong script); 006 TC-008, 027, 037 (đứng ở "Lưu nháp" / "Lưu thay đổi"), TC-084 (không thấy nút "Nộp bài" để kiểm disabled), TC-116 (đứng ở "Màu đỏ"); 008 TC-043 (API xếp hạng có thêm trường `avatarUrl`; cần xác nhận đây là trường 011 thêm hợp lệ, không vi phạm quyền riêng tư), TC-063 (3195 ms > 2000 ms, NFR thời gian); 011 TC-069 (`GET /api/students/<bạn cùng lớp>/profile` → 404; tái hiện được khi chạy riêng; nghi `newHv` không chờ HV sang "active" trong khi kích hoạt chạy bất đồng bộ); 025 TC-050 (nút "Quay lại" trong banner), TC-058 (icon chat `data-chat-icon="channel"`) | Phiên `/test-module` của từng module |

**Lỗi app đã xác nhận: chưa có.** 12 ca "cần điều tra" có thể là lỗi app.

| ID | Giai đoạn | Module | Loại | Mô tả | Trạng thái |
|---|---|---|---|---|---|
| REG-04 | 2 | công cụ (`playwright.modules.config.ts`, `scripts/replay-module-tests.mjs`) | môi trường | (1) Phát lại song song 3 worker trên một server dùng chung gây 42 ca Fail giả. (2) `-g "TC-a\b\|TC-b\b"` hỏng trên Windows vì `spawnSync(..., { shell: true })`, cmd hiểu `\|` là pipe. | Mở. Đề xuất: `workers: 1` trong `playwright.modules.config.ts` (lượt tuần tự của cả 8 module mất ước chừng 2 – 3 giờ, đúng như ước tính trong kế hoạch), và gọi `node node_modules/@playwright/test/cli.js` không qua shell. Đây là mã nền nên phải viết test trước. |
| REG-05 | 2 | 002 (helper `asGv`) | môi trường | 401 `missing` ngay sau khi đăng nhập, xảy ra ngẫu nhiên (xem bảng trên) | Mở |

## Kết quả Giai đoạn 3 (2026-12-12 01:19 – 04:30): các ca chưa từng chạy

QA như người dùng thật: chạy qua trình duyệt Playwright MCP theo `.claude/skills/test-module/SKILL.md`, mỗi module một agent, lần lượt. Mỗi script lưu lại đều đã được phát lại riêng và cho cùng kết quả. Chưa commit, chưa đổi trạng thái module nào.

| Module | Ca chạy | Pass | Không Pass | Báo cáo |
|---|---|---|---|---|
| 001 | 80 (lần đầu) | 66 | 14 Fail | `specs/001-accounts-auth/testing/runs/2026-12-12-0305/`, `…/2026-12-12-0344/` |
| 002 | 14 | 14 | — | `specs/002-curriculum/testing/runs/2026-12-12-0119/` |
| 004 | 5 | 5 | — | `specs/004-lessons-flashcards/testing/runs/2026-12-12-0136/` |
| 005 | 7 | 6 | 1 Bị chặn | `specs/005-exercises/testing/runs/2026-12-12-0146/` |
| 006 | 18 | 18 | — | `specs/006-exams/testing/runs/2026-12-12-0157/` |
| 008 | 23 | 17 | 5 Fail, 1 Bị chặn | `specs/008-scoring-leaderboard/testing/runs/2026-12-12-0223/` |
| **Tổng** | **147** | **126** | **21** | |

### Các ca NG

| ID | Module · TC | Loại | Mô tả |
|---|---|---|---|
| REG-06 | 001 TC-005 | **lỗi app** | Ô mật khẩu ở A02 có `maxlength=64`, nên mật khẩu 65 ký tự bị cắt im lặng: không có thông báo AC-2.3, tài khoản vẫn được tạo với mật khẩu 64 ký tự. |
| REG-07 | 008 TC-069 | **lỗi app** | Đổi lớp từ B sang A thì ô "Bài" vẫn giữ Bài 3, trong khi AC-11.14 mong Bài 2. |
| REG-08 | 008 TC-063 | **lỗi app (hiệu năng)** | S09 p95 = 2 044 ms (MCP, lúc khởi động lạnh) và 4 018 ms (phát lại headless), giới hạn 2 s. T04 p95 = 607 / 2 052 ms. API p95 = 125 / 131 ms, nên chậm nằm ở phía trình duyệt. |
| REG-09 | 008 TC-078 | **lỗi app** | CPU chậm 20×: khung hình cách nhau khoảng 700 ms nên sân khấu không bao giờ dừng trong 60 s và nút "Phát hoạt ảnh" không xuất hiện. Nguyên nhân: khung cách nhau > 0,5 s bị loại khi đo fps. (Trong trình duyệt MCP có giao diện thì sân khấu dừng sau khoảng 13,9 s.) |
| — | 001 TC-001, 009, 013, 020, 021, 024, 063, 065, 074, 075 | D-REL-1 | Test case vẫn mong T01, T15, T23, S13 hoặc tab "Tự học". Cần sửa câu chữ spec 001 (AC-3.5 / AC-16.4 …) rồi sửa test case. |
| — | 001 TC-036 | lỗi test case | `maxlength` 100 / 500 của Họ tên / Ghi chú không cho gõ 101 / 501 ký tự. |
| — | 001 TC-040 | lỗi test case | Điều kiện đầu có 10 dòng dữ liệu nhưng kết quả mong 9 dòng / 5 lỗi; app hiện 10 / 4 / 6, lý do từng dòng đều đúng. |
| — | 001 TC-044 | lỗi test case | Test case mong "dd/MM/yyyy HH:mm", app hiện "HH:mm dd/MM/yyyy" (theo `formatVnDateTime` và đúng prototype). |
| — | 005 TC-157 | lỗi test case (Bị chặn) | Điều kiện đầu "1 bộ 250 câu" trái với giới hạn 100 câu mỗi bộ (AC-2.5 / AC-12.3). |
| — | 008 TC-043, TC-075 | lỗi test case | Test case mong `figures.crowd` / bong bóng không có tên và điểm, nhưng AC-7.12 / NFR-7 nay yêu cầu có. (`avatarUrl` ở `top[]` là hợp lệ theo AC-9.1 và 011 AC-12.1.) |
| — | 008 TC-073 | lỗi test case (Bị chặn) | Bước 2 lưu "Vương miện" (món Nữ) cho nhân vật Nam → 400 `genderMismatch`, nên AC-7.15 chưa kiểm được. |

### Ghi nhận thêm (không tính là Fail)

- 001 T11: nếu danh sách tải lại sau khi tìm kiếm trong lúc đang chọn dòng, phần đã chọn bị xóa, rồi "Gửi lại" hàng loạt gửi `{"ids":[]}` → 400 mà màn hình không báo gì.
- 001 T12: link tải tệp mẫu có tên truy cập "mau-hoc-vien.xlsx" chứ không phải "Tải tệp mẫu".
- 005: hộp thoại mục (002 REQ-20) không có tên truy cập; tiêu đề hộp thoại đánh số bộ có tính cả bộ đã lưu trữ ("Bộ 32").
- 006: sau "Thoát" → "Thoát", S07 hiện dòng cũ ("Vào thi") trong dưới 250 ms rồi mới chuyển sang "Đang làm".
- `sdd trace`: 001 không còn ca hở; 006 có 10 ca hở (AC-17.x / 18.x, chibi cổ vũ, chưa có task và test case); 008 có 8 ca hở (AC-7.22 – 7.29, AC mới của spec mở lại).
- Script mới: các script được viết để chạy tuần tự (001 dùng chung đồng hồ dev và bộ đếm throttle). Xem REG-04.

## Giai đoạn 6 — Sửa lỗi (2026-12-12)

| ID | Ca | Kết quả | Commit |
|---|---|---|---|
| REG-06 | 001 TC-005 | **Đã sửa.** Ô mật khẩu không còn giới hạn 64 ký tự (mặc định 256), nên mật khẩu 65 ký tự bị từ chối kèm thông báo AC-2.3. Phát lại: Pass. | 0b0ebecc |
| REG-10 (mới) | 001 TC-036 | **Đã sửa (đổi loại từ "lỗi test case" sang "lỗi app").** T12 giới hạn Họ tên 100 / Ghi chú 500 bằng `maxlength` nên cắt thầm, giống REG-06; AC-8.5 đòi hiện thông báo. Nay giới hạn ô 256 / 2000. Phát lại: Pass. | 8798615a |
| REG-07 | 008 TC-069 | **Đã sửa.** Đổi lớp thì bỏ Bài đã chọn, nên ô "Bài" chọn lại theo AC-11.14. Phát lại: Pass. | c5d6c5f6 |
| REG-09 | 008 TC-078 | **Đã sửa.** Bộ đo fps chỉ bỏ qua một khoảng cách dài (cửa sổ vừa được hiện lại), và bỏ qua toàn bộ khi trang bị ẩn; khung dài lặp lại được tính là chậm. Phát lại: Pass. | 85f19a4b |
| REG-08 | 008 TC-063 | **Dừng sau 3 lần thử, chờ chủ dự án quyết.** Mở S09 lần đầu mất 1,2 s; các lần sau 2,5 – 4,2 s. Mạng xong trong khoảng 1 s và "Vị trí của tôi" hiện ở khoảng 1 s, nhưng sau đó luồng chính còn bị giữ khoảng 2,3 s. Profile CPU: JS chỉ khoảng 100 ms, còn khoảng 5,7 s là phần native của WebGL. Đã thử và hoàn tác vì không cải thiện: dựng đám đông qua nhiều khung, dựng sân khấu lúc trình duyệt rảnh. Tắt hoạt ảnh vẫn mất khoảng 3,2 s. Kết luận: chi phí nằm ở bước tạo WebGL context / biên dịch shader trên GPU phần mềm (SwiftShader) của trình duyệt headless. Chưa chứng minh được là lỗi trên máy thật. | — |
| REG-02 | test nền 020 | **Đã sửa.** `classWith` thêm `createKey` riêng cho từng lớp; 7/7 qua. | de60e845 |
| REG-04 | bộ phát lại | **Đã sửa.** `workers: 1`; gọi `cli.js` của Playwright bằng Node, không qua shell (lọc nhiều TC chạy được trên Windows); hai lần phát lại trong cùng một phút có thư mục riêng. Kiểm tra: `-- 001 TC-005 TC-006 TC-007` 3/3 trên 1 worker. | 5ae9c828 |

**Test case đã sửa theo spec**, chuyển về "Chưa chạy" để QA chạy lại:

- 001 TC-040: dữ liệu có 10 dòng, nên báo cáo đúng là 10 / 4 / 6.
- 001 TC-044: định dạng "HH:mm dd/MM/yyyy".
- 005 TC-157: bộ lớn nhất 100 câu, theo AC-2.5.
- 008 TC-043, TC-073 (đổi sang món Chung "Mũ lưỡi trai"), TC-075.
- 008 có thêm TC-081 – TC-087 cho AC-7.22 – AC-7.29 (lean re-plan, T012).
- 008 chuyển trạng thái `approved` → `implementing`.

**Còn mở:**

- **REG-08:** chờ quyết định cách đo NFR-2.
- **10 ca D-REL-1 của 001:** cần sửa câu chữ spec 001. Đây là thay đổi spec nên chủ dự án phải duyệt lại.
- **74 script cũ** (giao diện đổi / D-REL-1), **10 ca cần điều tra** và **REG-05** (helper `asGv` của 002): đều thuộc phiên `/test-module` (QA).
- **QA chạy lại các ca đã sửa:** 001 TC-005, 036, 040, 044 · 005 TC-157 · 008 TC-043, 069, 073, 075, 078, 081 – 087.
