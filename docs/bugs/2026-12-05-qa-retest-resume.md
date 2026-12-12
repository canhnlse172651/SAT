# QA chạy lại 017 – 024 sau V26-99 — trạng thái tạm dừng (2026-12-05 20:15)

Tạm dừng theo yêu cầu của chủ sản phẩm. File này là điểm bắt đầu khi làm tiếp.

## 1. Trạng thái từng module

Mọi spec 017 – 024 đã được duyệt lại (V26-99) và đang `implementing`. QA chạy trên bản build 16:32 (commit `7e85a69`).

| Module | Lượt QA | Kết quả | Báo cáo |
|--------|---------|---------|---------|
| 017 | Xong | 188/201 Pass · 8 Fail · 5 Bị chặn | `specs/017-chibi-runner-game-coins-store/testing/runs/2026-12-05-1636/report.md` |
| 018 | Xong | 126/132 Pass · 5 Fail · 1 Bị chặn | `specs/018-ai-millionaire-quiz/testing/runs/2026-12-05-1801/report.md` |
| 019 | Xong | 100/115 Pass · 12 Fail · 3 Bị chặn | `specs/019-entertainment-village-map/testing/runs/2026-12-05-0935/report.md` |
| 020 | **Dừng ngang** sau 3 lô phát lại (~75 script) | chưa có report.md; 34 script đã sửa trên đĩa (chưa commit) | `specs/020-online-city-chat/testing/runs/2026-12-05-1005/batches/` (kết quả thô) |
| 021 | Xong | 84/85 Pass · 0 Fail · 1 Bị chặn (TC-056) | `specs/021-lucky-number-shop/testing/runs/2026-12-05-1635/report.md` |
| 022 | **Dừng ngang** sau khi phát lại hết script cũ (b00 – b08); đang viết script mới / chạy lại | chưa có report.md; 37 script đã sửa trên đĩa (chưa commit) | `specs/022-daily-conversation-topics/testing/runs/2026-12-05-1637/batches/` |
| 023 | Chưa chạy | — | — |
| 024 | Chưa chạy | — | — |

## 2. Đã sửa trong source, CHƯA build, CHƯA commit

| Sửa | Gỡ ca | File |
|-----|-------|------|
| Tải trước cảnh 3D dùng chung một lần tải có thử lại (`sharedImport`); bỏ tải trước sau khi tab đã tự tải lại vì phần 3D | 017 TC-186, TC-214, TC-218 · 018 TC-127, TC-133, TC-134 | `apps/web/src/lib/load-with-retry.ts` (+ test), `app/screen-pages.ts`, `features/{game/Run3d,store/Booth,store/StorePage,quiz/Studio,conversation/StoryStage,temple/TemplePage,village/VillageMap}.tsx` |
| "Quay lại" của S24 về S26 khi trang vừa tự tải lại vì phần 3D | 017 TC-218 (b) | `features/store/store-opener.ts` |
| `data-quality` có ngay khi gian hàng dựng xong | 017 TC-188 | `features/store/booth-scene.ts` |
| Nút bộ chọn S24 48 × 48 px | 017 TC-157 | `features/store/store.css` |
| F4: thời điểm tạo workspace theo `Clock` | 021 TC-056 | `apps/api/src/modules/accounts/auth.service.ts` |
| F4: `LOG_LEVEL` của server hermetic đọc từ env | 017 TC-159, 018 TC-104 | `tests/e2e/server.mjs` |
| Test case: bỏ bước mở sảnh từ S26 khi WebGL tắt | 017 TC-108 | `specs/017-…/test-cases.md` |

Đã kiểm: test mới chạy đỏ trước khi sửa; `tsc --noEmit` web sạch, eslint các file đã sửa sạch, 149/149 test web vùng liên quan xanh.
**Chưa** chạy `sdd run typecheck|build|test` toàn bộ (lúc đó server QA đang dùng `dist`).

Lưu ý: agent QA 019 thấy `DirectionsMenu.tsx`, `village.css` có thay đổi chưa commit mà phiên này không sửa — kiểm `git diff` trước khi commit.

## 3. NG còn phải sửa (chưa làm)

- **018:** TC-092 (đồng hồ đếm ngược chậm 1,3 – 2,7 s, đo lúc máy tải nặng — đo lại khi máy rảnh); TC-098 (S25 khung 3D đầu trên máy yếu ~5 s > 3,5 s; tóm tắt harness đo nhầm `[data-quiz-state]`); TC-097 Bị chặn (test case: không đọc được lượt của HV đã xoá).
- **019:** TC-024 / TC-071 (mở "Lịch sử xu" dừng chibi đang đi — hồi quy AC-6.2); TC-106 / TC-060 (tiêu điểm màn hình lỗi 3D của S26 ở "Giải trí"); TC-108 (tên bị thanh trên che vẫn chọn được công trình); TC-091 (biểu tượng "Ga tàu"); TC-099 (≈ 0,2 – 0,3 s không có "Đang tải Giải trí…" khi tự tải lại — cần splash tĩnh trong index.html); TC-019 (chụm hai ngón, chưa rõ); test case TC-054, TC-096; Bị chặn TC-010, TC-092, TC-115.
- **Hiệu năng (khoảng cách đã ghi ở spec §12):** 017 TC-190, TC-219; 018 TC-098; 019 TC-055, TC-116.
- **Bị chặn chờ module khác:** 017 TC-001, TC-006 (012), TC-124 (016).

### Cập nhật 2026-12-08 (làm tiếp)

| Sửa | Gỡ ca | File |
|-----|-------|------|
| Điểm `spots.farSidewalk` của móc QA: điểm mặt đất đầu tiên trong phần bản đồ không chọn công trình nào (V26-69 đặt nhà #18 lên điểm cũ) | 019 TC-024, TC-071 | `features/village/city-scene.ts` |
| Màn hình lỗi 3D của S26 giữ tiêu điểm (không kéo về tiêu đề) | 019 TC-106, TC-060 | `features/village/VillagePage.tsx` |
| Màn hình chờ tĩnh "Đang tải Giải trí…" khi S26 tự tải lại (script tĩnh — CSP chặn script inline) | 019 TC-099 | `apps/web/public/boot-splash.js`, `apps/web/index.html` |
| Khung biểu tượng "Ga tàu": chỉ phần đầu sân ga sau đường (bỏ bãi cỏ) | 019 TC-091 | `features/village/city-scene.ts` |
| Endpoint dev/test `GET /api/dev/game/student-data/:userId` (GV, đếm lượt / ví / giao dịch còn lại) | 018 TC-097 | `apps/api/src/modules/game/game-dev.controller.ts` |
| Test case: TC-108 bấm điểm không có thân công trình phía sau (giữa hộp tên nằm trên mái "Cửa hàng" — ứng dụng đúng AC-4.11); TC-054 bước 4 đi tới "Quảng trường" | 019 TC-108, TC-054 | `specs/019-…/test-cases.md` |
| Test case: TC-097 bước 2 dùng endpoint dev mới | 018 TC-097 | `specs/018-…/test-cases.md` |
| Lint / prettier: bỏ qua `.playwright-mcp`, `combine-module-test`; luật nới cho script QA `specs/*/testing/**`; định dạng 45 file | — | `eslint.config.js`, `.prettierignore` |
| Typecheck: script QA tách sang `specs/tsconfig.json` (nới luật kiểu dáng: biến không dùng, any ngầm, null), `tests/e2e` giữ nghiêm; `typecheck` chạy cả hai | — | `tsconfig.json`, `specs/tsconfig.json`, `package.json` |

**Lỗi kiểu thật còn lại trong script QA (agent QA sửa khi chạy lại):** 018 TC-084, TC-085 (`window.__quizSound`); 022 TC-009,
TC-011, TC-086, TC-148 (số truyền vào tham số chuỗi), TC-220 (so `"3d"` với `"2d"`); 024 TC-112 (`COURT_BAMBOO` đã bị V26-102 bỏ).
Tới khi sửa xong, `sdd run typecheck` / `sdd ci` đỏ ở bước `tsc -p specs/tsconfig.json`.

Không sửa: 019 TC-019 (chụm hai ngón chạy đúng trên dev server 0,5 → 1 — QA chạy lại), TC-096 (menu "Chỉ đường" đổi bởi
V26-100 của phiên khác — chờ thay đổi spec 019), 018 TC-092 / TC-098 (hiệu năng — đo lại khi máy rảnh / khoảng cách đã biết).
**Chờ thay đổi spec:** V26-100 (019, menu "Chỉ đường"), V26-101 / V26-102 (024, S32 mở trong chánh điện, tre không lay) — code đã
có từ phiên khác, spec chưa đổi → QA 019 / 024 cần spec mới được duyệt.

**Kiểm tra 2026-12-08:** lint sạch; test 2151/2151 (chạy từ `C:\…` chữ hoa — từ `c:\` chữ thường ~150 test web lỗi
"Invalid Chai property", lỗi môi trường); typecheck các workspace sạch; build OK; `sdd check --all` OK. Test nền tảng
`packages/shared/src/api/session.test.ts` sửa theo lý do thứ 4 `too_many_attempts` (001 AC-15.3, đã đỏ từ commit a6e8841).
**Kết quả chạy lại các ca đã sửa (2026-12-08):** 017 6/7 (tổng 194/201), 018 7/8 (tổng 130/132 — TC-092, TC-098 hiệu năng),
019 8/9 (tổng 108/115), 021 85/85 → **verified**. Sửa thêm sau lượt đó (chưa build, chờ các lượt QA đang chạy xong):
- 017 TC-159 (NFR-9): `store.price.rejected` ghi cả khi thân yêu cầu không hợp lệ (400, lý do `invalid`); mọi dòng log trò chơi / cửa hàng
  có `result` (`ok` / `rejected`); `game.run.start` ghi cấp HSK là `hskLevel` (khoá `level` trùng mức log của pino) —
  `apps/api/src/modules/game/{prices.controller,prices.service,runs.service,store.service}.ts`.
- 019 TC-091: khung biểu tượng "Ga tàu" = nhà ga (cả tháp đồng hồ) + đầu sân ga và đầu đoàn tàu, không thêm lề đường ray (§7 5.8) —
  `features/village/city-scene.ts`.

**023 (2026-12-08-1226):** 109/113 Pass (TC-089 – 094 thủ công). Sửa sau lượt đó (chưa build):
- TC-072: đường dẫn API lạ trả 404 với câu A05 (`NOT_FOUND_MESSAGE` chuyển vào `apps/api/src/errors.ts`, `not-found.ts` xuất lại; test
  `app.test.ts` viết trước, đỏ đúng lý do rồi xanh).
- TC-040: danh sách "Người chơi online" không giữ tiêu điểm (UI kit `Overlay` / `Dialog` có `modal={false}` — test `Dialog.test.tsx`
  viết trước) → Tab rời được danh sách tới nút "Nhiệm vụ" (023 AC-7.3).
- TC-086: dòng thưởng của hộp "Nhiệm vụ hôm nay" nằm trên dải tối `--chat-band` (4,42 → 7,77 : 1 trên bản đồ trắng).
- TC-119: hiệu năng (khoảng cách đã biết).

**QA 2026-12-08 (đang chạy):** 020 toàn bộ (cổng 4220), 022 toàn bộ (4222), 023 toàn bộ (4223), chạy lại ca đã sửa của 017 / 018 /
019 / 021 (4217). 024 chưa chạy — chờ thay đổi spec V26-101 / V26-102.

### Cập nhật 2026-12-09 (đêm 08 → 09)

| Module | Kết quả mới nhất (E2E / API) | Còn lại |
|--------|------------------------------|---------|
| 017 | 196 / 201 (replay 2026-12-09-0035) | TC-219 hiệu năng; Bị chặn TC-001, TC-006 (012), TC-124, TC-148; T051 blocked; 13 script lỗi thời (ca đã bỏ) còn trong `testing/e2e` |
| 018 | 130 / 132 (replay 2026-12-09-0208) | TC-092, TC-098 hiệu năng |
| 019 | 111 / 115 (rerun 2026-12-09-0010) | TC-055, TC-116 hiệu năng; Bị chặn TC-010 (S13), TC-115 bước 5 – 6 (headless) |
| 020 | 110 / 112 (replay 2026-12-08-1659) | TC-094 → spec change **V26-104** (AC-12.5 viền tối mảnh như nút 019); TC-114 Bị chặn (headless) |
| 021 | 85 / 85 | **verified** |
| 022 | 231 / 235 (replay 2026-12-08-1659) | TC-141, TC-242, TC-244, TC-245 hiệu năng; trace AC-11.4 / AC-11.8 → QA viết TC-059 / TC-085 script |
| 023 | 112 / 113 (replay 2026-12-08-1659) | TC-119 hiệu năng |
| 024 | 111 / 114 (rerun 2026-12-08-2359) | TC-016, TC-104 sửa (build 2026-12-09, chờ QA); spec change **V26-103** (AC-4.3/4.4/4.5/4.8 phủ định, TC-022 – 025 + TC-124); TC-079 Bị chặn (016) |

Sửa 2026-12-09: 019 TC-031 (`SOON_MS` 3300 — Pass); 024 TC-016 (biểu tượng "Chùa" vẽ với mặt phẳng cắt: cổng + chánh điện trong bề
ngang cổng — Pass), TC-104 (`data-quality` ghi lại khi bậc chất lượng đổi — Pass), TC-024 / TC-025 (`join` có chỗ ngồi — Pass). Cần
chủ dự án duyệt lại spec 020 (V26-104) và 024 (V26-103).

**Cuối đêm 2026-12-09 (07:30):** 024 **118 / 119** (chỉ TC-079 Bị chặn — 016 T23), trace sạch; 020 **111 / 112** (TC-114 Bị chặn —
headless), trace sạch; 022 trace sạch (TC-059 / TC-085). Hiệu năng đo lại ([docs/perf/2026-12-09-measurement.md](../perf/2026-12-09-measurement.md)):
FPS đạt mọi nơi, thời gian tải / tác vụ dài vẫn vượt; bản build ngày 05 đo trên cùng máy cho số như nhau → không phải hồi quy mã.
Mọi thay đổi đã commit (b24c957 … ae730ff). Lệch spec còn ghi lại: 019 AC-16.1 / §7 còn ghi "viền sáng mảnh" cho nút bản đồ trong khi
mã (và 020 V26-104) dùng viền tối mảnh — sửa ở lần đổi spec 019 kế tiếp.

## 4. Các bước khi làm tiếp

1. Không còn server QA nào chạy → `node .sdd/scripts/sdd.mjs run lint`, `typecheck`, `test` (web cần `NODE_OPTIONS=--require C:/Users/CanhLN/.sat/node20-shim.cjs`), `build`.
2. Sửa các NG ở §3 (019, 018), build lại.
3. QA: chạy tiếp **020** và **022** (script đã sửa giữ nguyên, chạy lại cả module — chưa có report), chạy mới **023**, **024**; chạy lại các ca đã sửa của 017, 018, 019, 021 (TC ở §2, §3).
   Cách giao cho agent QA: như lượt 2026-12-05 (server riêng cổng 4217 – 4224, `--workers=1`, truyền đường dẫn file, không build, không commit, xoá `batches/` khi xong).
4. Module đạt hết → `sdd set-status NNN verified` (017 còn T051 bị chặn nên chưa được).
5. Commit theo nhóm: (a) sửa code 017/018/F4, (b) sửa 019, (c) artefact QA từng module.

Server dev cho chủ sản phẩm xem: MongoDB `docker compose up -d mongo`, API `apps/api` → `node --env-file-if-exists=../../.env dist/main.js` (không `--watch`: lỗi EPERM trên Windows), web `npm run dev -w @sat/web` → http://localhost:5173.
