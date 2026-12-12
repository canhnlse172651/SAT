# Progress — 006-exams

## Handoff 2026-10-31 02:50 — /test-module 006 (QA, phiên độc lập)
- Status: 006-exams **implementing** · 18/18 done   Branch: feat/004-005-real-lesson-authoring
- Done this session: QA run 2026-10-31-0228 on commit f56ed20 — **112/113 E2E+API Pass**, 1 Fail (TC-116), 3 Thủ công; report
  `testing/runs/2026-10-31-0228/report.md`. TC-116 chạy qua Playwright MCP + script mới `testing/e2e/TC-116.spec.ts` (replay cùng kết quả).
  Hồi quy `run test:modules -- 006` (3 worker): 97/113 — 15 ca Fail chỉ khi song song (đồng hồ chung / kích hoạt HV) → chạy lại riêng 15/15 Pass.
  `sdd trace 006` → Gaps: None. verification.md Verdict FAIL.
- In progress: —
- Next: `/module 006` — sửa TC-116: kỳ vọng bước 4 vượt spec (**test case**, không phải lỗi ứng dụng): phần "Từng câu · đáp án và giải thích" theo
  AC-14.3 → 005 AC-16.2 hiện tên dạng câu thay cho đề và phương án dạng chữ, chỉ hình mục Cột B (005 AC-8.9) — ứng dụng đúng như vậy. Đổi câu chữ bước 4
  thành "hình mục Cột B trong 'Bạn trả lời:' / 'Đáp án đúng:' hiện, tải được, 'Phóng to' mở ảnh lớn" (hoặc `/sdd-clarify` nếu muốn hiện hình đề /
  phương án), rồi `/test-module 006 TC-116`.
- Blockers / questions:
  - O1 (có thể là lỗi ứng dụng, AC-16.3 / NFR-7): link ảnh ký của HV vẫn trả ảnh câu hỏi sau khi nộp, trước Giờ đóng (`LearnExamsService.image` chỉ
    đòi có lượt làm, kể cả đã nộp). Quyết định: chặn khi lượt đã nộp và chưa tới mốc AC-14.3, hoặc ghi nhận là chấp nhận được; thêm test case nếu chặn.
  - O2 (thấp): ảnh `Cache-Control: private, max-age=300` — cùng trình duyệt, người đăng nhập sau thấy ảnh từ bộ đệm trong 5 phút.
  - Hạ tầng replay: `playwright.modules.config.ts` cần `workers: 1` (chủ: release-engineer / foundation).
- Verify with: node .sdd/scripts/sdd.mjs run test:modules -- 006 TC-116

## Handoff 2026-10-31 02:30 — /module 006 (fix: ảnh câu hỏi bài thi cho HV)
- Status: 006-exams **implementing** (từ verified — code đổi) · 18/18 tasks   Branch: feat/004-005-real-lesson-authoring
- Done: ảnh câu hỏi bài thi (đề, phương án, Cột B, mục nhiễu, câu con Đọc hiểu) không tải được cho HV trên S08 — câu hỏi trả về không có `url`
  nên trình duyệt gọi `/api/files/<id>`, vốn không phục vụ ảnh bài học cho HV (004 NFR-6). Nay `LearnExamsService` ký mọi ảnh bằng
  `SetImageLinks` (005, export từ ExercisesModule) trong lượt làm và trong phần đáp án sau khi đóng; route mới
  `GET /api/learn/exams/:id/files/:fileId` (kiểm chữ ký, HV còn thấy bài thi và có lượt làm, tệp thuộc bài thi; sai → 404). Cùng lỗi đã sửa ở
  005 (TC-139, b94b8dd). test-cases.md thêm **TC-116** (AC-9.2, AC-14.3).
- Checks (Node 24): typecheck ✔, build ✔, lint chỉ lỗi cũ ngoài `apps/` (combine-module-test, .playwright-mcp).
- In progress: —
- Next: `/test-module 006` — chạy TC-116 (mới) và phát lại toàn bộ.
- Verify with: node .sdd/scripts/sdd.mjs run test:modules -- 006

## Handoff 2026-10-30 16:30 — sửa lỗi IT Round 1 (implementer, fix mode)
- Status: xem `sdd status`   Branch: fix/it-round1 (từ develop @ d1979fa)
- Done this session: BUG-02 (c3dbace) `ExamLinks` settle trước khi trả lời "có bài nộp" / gỡ lớp / xóa HV → lượt quá giờ tính là nộp tự động, chặn xóa HV / lớp; BUG-03 (dba4cc1) bỏ được lớp khỏi bài thi đã khóa khi lớp không còn HV đã làm (AC-4.2, AC-5.5); BUG-08 (aa4f437) settle xét "thành viên tại Giờ đóng" theo `addedAt` / `history` (Clock) thay `createdAt`; BUG-09 (3ea6f7c, phát hiện khi chạy lại TC109) bài thi nhớ `removedClassIds`, `scoringData` trả bài thi đã gỡ với cờ `removed` → 008 giữ điểm đã nộp dưới "Bài thi đã gỡ" (008 AC-4.9); lớp còn bài nộp như vậy không xóa được (003 AC-11.3).
- Replay 006 (`--workers=1` cho các ca lỗi khi chạy song song): 112/112.
- Ghi chú: settle (`isActivated`) chỉ coi "Đã kích hoạt" / "Đã khóa" là đã kích hoạt, 008 §7 gồm cả "Đang gửi email" — chưa đổi, cần quyết định spec nếu muốn thống nhất.
- Checks: `run lint` ✔ cho apps/packages (11 lỗi chỉ nằm trong script IT chưa commit `combine-module-test/`); `run typecheck` ✔; `run build` ✔; `run test` 1363 passed, 1 failed = `packages/shared/src/api/session.test.ts` (sửa cục bộ chưa commit có từ trước, không thuộc lần sửa này).
- IT (`combine-module-test/IT-001-to-006/run-it.sh`, kết quả trong `.tmp/fix-run/`): A 9/10, B 7/8, C 9/9 (TC019 timeout khi chạy song song, chạy riêng Pass), D 19/20, E 16/16, F 7/7, G 11/11, H 13/14, I 4/4, J 25/25. Còn NG: TC001 / TC047 (màn chưa xây), TC094 (SPEC-01, chờ quyết định), TC016 (script mong đợi khóa ngay, trái 001 AC-12.5 — cần cập nhật script IT).
- Blockers / questions: SPEC-01 (định dạng điểm T14 bài thi "50/100" vs "50 / 100") cần `/sdd-clarify`.
- Verify with: `node .sdd/scripts/sdd.mjs run test:modules -- 006` (nên `--workers=1`), IT `run-it.sh <nhóm> <port>`

## Handoff 2026-10-29 09:00 — /test-module 006 (QA, phiên độc lập)
- Status: 006-exams **verified** · 18/18 done   Branch: feat/006-exams
- Done this session: QA run 2026-10-29-0835 on commit ea4d012 — Playwright MCP chạy được; 6 ca Fail lần trước (TC-019, TC-021, TC-035,
  TC-036, TC-044, TC-059) chạy lại như người dùng → Pass (F1–F5 đã sửa). Hồi quy cả 112 script tuần tự: 110 Pass, TC-040 / TC-110 Fail ở bước
  dựng HV rồi Pass khi chạy lại một lần → **112/112 Pass**, 3 Thủ công. `sdd trace 006` → Gaps: None. verification.md Verdict PASS →
  `set-status 006 verified`. Script `TC-022.spec.ts` sửa kiểu (ép kiểu câu nối cặp) → `run typecheck` gốc xanh.
- In progress: —
- Next: `/sdd-ship` cho 006 (hoặc module kế tiếp). Ba ca thủ công TC-112 / TC-114 / TC-115 cần người chạy theo hướng dẫn trong test-cases.md.
- Blockers / questions:
  - Câu chữ test case (chủ: `/module 006`): TC-019 bước 2 nên là "Giờ mở hôm kia, Giờ đóng hôm qua"; TC-009 "phương án trùng" (như lần trước).
  - Kích hoạt HV (001) đôi khi > 15 s (`sending`) trên server e2e đã có hàng trăm HV — theo dõi.
  - Hạ tầng replay (chưa đổi): `playwright.modules.config.ts` cần `workers: 1`; `-g` có `|` hỏng qua cmd trên Windows. Đĩa C: còn ~3 GB.
- Verify with: node .sdd/scripts/sdd.mjs run test:modules -- 006 (với --workers=1, xem report)

## Handoff 2026-10-29 — /module 006 (implementer, fix mode)
- Status: 006-exams implementing · 18/18 done   Branch: feat/006-exams
- Done this session (commit f9bd893): sửa 5 lỗi QA của lần chạy 2026-10-29-0304:
  - F1 TC-035, TC-036 (AC-5.2): `ExamsService.extend` không dùng update pipeline nữa (Mongoose 9 trả 500); tính lại `endsAt` từng lượt đang làm = min(bắt đầu + thời lượng, giờ đóng mới).
  - F2 TC-019 (AC-3.3): điều kiện chưa đạt của một trường (tên, lớp, giờ mở, thời lượng, giờ đóng) hiện cả dưới trường đó (`withIssues` trong `exams-store.ts`).
  - F3 TC-021 (AC-3.5): mục trong danh sách điều kiện tìm trường qua `data-field` (UI kit thay `id` do trang truyền vào bằng id tự sinh).
  - F4 TC-044 (AC-6.5): hàng "Lưu trữ" làm mờ từng ô trừ ô thao tác, không làm mờ cả hàng → menu "⋯" không bị hàng sau che.
  - F5 TC-059 (AC-8.4): "Bắt đầu làm bài" bị từ chối (409 `EXAM_SUBMITTED`) ở sảnh cũ → về S07 với trạng thái mới, không mở S08.
- Checks run this session: `run lint` ✔ ("All matched files use Prettier code style!"); `npm run typecheck --workspaces` ✔ (shared, api, web);
  `run build` ✔; phát lại toàn bộ script 006 với `--workers=1`: TC-001…059 "59 passed (6.6m)", TC-060…113 "53 passed (6.0m)" = 112/112;
  `run test -- apps/api packages/shared`: 1208 passed, 3 file lỗi khởi động MongoDB in-memory (đĩa C: còn 3,4 GB), chạy lại riêng "3 passed (3)".
- In progress: —
- Next: `/test-module 006` — chạy lại TC-019 TC-021 TC-035 TC-036 TC-044 TC-059 (nên chạy cả bộ, trong phiên mới).
- Blockers / questions (cho QA):
  - `run typecheck` gốc đỏ vì script QA `testing/e2e/TC-022.spec.ts(9,25)`: `Property 'pairs' does not exist` (union kiểu câu hỏi chưa thu hẹp). Có từ commit 6e926cd; implementer không sửa script.
  - `run test:modules` chạy song song và lỗi lọc `-g a|b` trên Windows; ~30 script dời đồng hồ máy chủ → cần `workers: 1` trong `playwright.modules.config.ts` (đề xuất cho chủ hạ tầng test).
  - Node 20.20.2 trên PATH (dự án cần 24): web Vitest không khởi động được. Đĩa C: gần đầy.
- Verify with: node .sdd/scripts/sdd.mjs run test:modules -- 006 TC-019 TC-021 TC-035 TC-036 TC-044 TC-059

## Handoff 2026-10-29 03:45 — /test-module 006 (QA)
- Status: 006-exams implementing · 18/18 done   Branch: feat/006-exams
- Done this session: QA run 2026-10-29-0304 on commit e91a5aa — 112 replayable scripts `testing/e2e/TC-###.spec.ts` (+ `helpers.ts`),
  full sequential run 106/112 Pass, 6 Fail, 3 Thủ công; report `testing/runs/2026-10-29-0304/report.md`, results.json, screenshots;
  test-cases.md statuses + Script column; verification.md (Verdict FAIL); `sdd trace 006` → no gaps.
- In progress: —
- Next: `/module 006` — sửa TC-035 TC-036 (F1: `ExamsService.extend` → Mongoose 9 needs `{ updatePipeline: true }`), TC-019 (F2: AC-3.3
  messages under "Giờ đóng"), TC-021 (F3: issue list must focus Tên / Giờ mở / Thời lượng / Giờ đóng — FormField overrides the ids),
  TC-044 (F4: T10 row menu under the next row because of `tr.is-arch { opacity }`), TC-059 (F5: stay on S07 on `409 EXAM_SUBMITTED`);
  also reword TC-009 step 4 (duplicate options are "chưa hoàn chỉnh" in 005). Then `/test-module 006` in a new session — chạy lại
  TC-019 TC-021 TC-035 TC-036 TC-044 TC-059.
- Blockers / questions:
  - Playwright MCP unusable: profile `mcp-chrome-7c84bcd` held by Chrome PID 33248 (old MCP session, 2026-10-28 14:24) — close it or restart
    Claude Code before the next QA run.
  - Replay tool (owner: release-engineer / foundation): `playwright.modules.config.ts` needs `workers: 1` (30 scripts move the shared server
    clock); `-g` with `|` breaks through cmd on Windows.
  - This QA run was in the implementer's session; an independent run in a new session is recommended.
- Verify with: SAT_MODULE_TEST_DIR=specs/006-exams/testing/e2e SAT_MODULE_RUN_DIR=<dir> npx playwright test -c playwright.modules.config.ts --workers=1 -g "TC-0(19|21|35|36|44|59)\b"

## Handoff 2026-10-29 02:55 — /module 006 (implementer, runtime check)
- Status: 006-exams implementing · 18/18 done   Branch: feat/006-exams
- Done this session: disk freed by the user (6,4 GB). Checks: `run test -- apps/api` ✔ (17 files, 108 tests — boots the whole AppModule
  with ExamsModule), `run test:e2e` ✔ (10 passed), `run build` ✔, lint ✔, typecheck ✔. Runtime walk on the hermetic server (scratch scripts,
  not saved in the repo): API smoke 43/43 (create → schedule → start → lock / class / close refusals → submit → T16 / T14 → auto-submit at end
  + 10 s → "Không làm bài" per class at close → answers after close → archive / restore / duplicate → isolation); UI smoke (Playwright, GV
  1280 px in New York time zone, HV 390 px) T10, T22 (new, conditions list, field error, save, VN time), S07 lobby, S08 timer / autosave /
  confirm / result, T16, T14 — all pass, no console errors.
- Fixed: `toObject()` of the exams module dropped `_id` (schema transform) → every DTO after a write had `id: "undefined"`; now
  `toObject({ transform: false })`. test-cases.md: the answer format is spelled out (`optionIds`, not `choice` — 005's test-cases.md says
  `choice`, which the API silently ignores; flag for 005's QA owner).
- In progress: —
- Next: `/test-module 006` trong phiên mới (agent QA, Playwright MCP).
- Blockers / questions:
  - Node 20.20.2 still on PATH (project: 24) — the web Vitest suite (`apps/web`) still cannot start (`undici … 'bind'`); not run.
  - 88 `mongo-mem-*` folders (~11 GB) remain in %TEMP%; MongoDB runs again, but they should still be deleted.
- Verify with: node .sdd/scripts/sdd.mjs run test -- apps/api

## Handoff 2026-10-29 03:10 — /module 006 (implementer)
- Status: 006-exams implementing · 18/18 done   Branch: feat/006-exams (branched from feat/005-exercises — 006 builds on 005's code)
- Done this session: spec clarified → approved (by canh) → lean plan.md, tasks.md, test-cases.md (115 TC, every AC with an E2E/API case),
  analysis.md PASS; decisions V20-1 (AC-4.3 refuses the whole save), V20-2 (settle-on-read + `exams.settle` job). Code:
  - `@sat/shared/exams.ts` (+ 17 Vitest tests): messages, error codes, state from the clock, attempt end, schedule conditions, VN date-time
    input, countdowns, S07 row line, all HTTP schemas.
  - API `modules/exams`: `exams`, `exam_attempts` (unique exam × HV), `exam_noshows`; GV `/api/exams` (T10, T22 save / schedule / unschedule /
    archive / restore / duplicate / delete, T16 `…/results`, T14 `…/submissions/:hv`, 008/009 feed `GET /api/exams/results`), HV
    `/api/learn/exams` (list, view, start, open, attempt, submit, clock). Lock is set atomically by the first start (AC-4.3, AC-6.2);
    auto-submit + "Không làm bài" in `ExamSettleService` (lazy on every read + JobScheduler job). 006 now binds 003's `CLASS_EXAMS`
    (merged with the dev stand-in); new `purgeStudent` on it. 004 `StepFilesService` no longer releases images used by exams.
  - Web `features/exams`: T10 `ExamsPage`, T22 `ExamEditorPage` (005 `SetBody` reused: `steps` optional, `patchImage`, `allowEmpty`,
    `limitMessage`), T16 `ExamResultsPage`, T14 `ExamSubmissionView` (via `SubmissionPage ?thi=`), S07 `MyExamsPage` + `Lobby`, S08
    `ExamTakePage`; server-clock offset (`server-clock.ts`), 5 s clock poll, 15 s T16 poll. Routes T10 / T16 / T22 / S07 / S08 wired.
  - `routes.test.tsx` 401 tests moved from T10 (now a real page) to the T23 placeholder.
- Checks run this session: `run typecheck` ✔, `run lint` ✔ ("All matched files use Prettier code style!"), `run build` ✔ ("built in
  2.24s"), `run test -- packages/shared` ✔ (17 files, 1113 tests). **Not run:** API and web Vitest suites, `test:e2e`, and no manual
  walk-through — see Blockers. The module code has therefore not been exercised at runtime yet.
- In progress: —
- Next: free the environment (Blockers), then `node .sdd/scripts/sdd.mjs run test` + `run test:e2e` once; then
  `/test-module 006` trong phiên mới (agent QA, Playwright MCP).
- Blockers / questions:
  - **Disk C: ≈ 16 MB free.** %TEMP% holds 88 orphaned `mongo-mem-*` folders (~11.3 GB) from earlier test runs; mongod cannot start
    (`fassert() failure`), so every MongoDB-backed test and the dev / e2e server fail. The user must delete them (agent deletion was
    refused by the permission classifier).
  - **Node 20.20.2 on PATH, the project needs 24 (`.nvmrc`).** Web Vitest workers crash at start (`undici … reading 'bind'`).
  - Spec gaps decided in the plan (V20-1, V20-2) — flag to the spec owner, not blocking.
  - One commit for T003–T018 (shared files between tasks), not one per task.
- Verify with: node .sdd/scripts/sdd.mjs run test

## Handoff 2026-11-01 00:50 — /module 006 (implementer, V26-4 exam focus mode)
- Status: 006-exams implementing · 20/20 done   Branch: feat/004-005-real-lesson-authoring
- Done this session: spec change V26-4 (analyst, approved by canh) → plan note, T019–T020, test cases (TC-065, TC-076, TC-113 reworded;
  TC-117 … TC-126 new; 126 TC: 110 Pass, 13 Chưa chạy, 3 Thủ công). Code:
  - Foundation `apps/web/src/layouts`: `useShellFocus(active)` (`shell-focus.ts`) — `StudentShell` shows only `<main>` while a page asks
    for it, parts keep their positions so the page is not remounted; tests in `StudentShell.test.tsx` (written first, seen red).
  - `ExamTakePage` `Attempt`: exam mode while the attempt is in progress — own top bar (name, timer, "Nộp bài", "Thoát"), scroll area,
    footer (save state, "Câu <n>/<tổng>" opening the "Bảng số câu" in a `Dialog`, "‹ Câu trước" / "Câu sau ›"); one `useBlocker` for
    "Thoát" and browser back → "Thoát bài thi?" (+ AC-10.5 line when unsaved), confirm proceeds without a second warning; NFR-11 focus
    (board: current number → Esc back to trigger → chosen question; first / last question → "Câu <n>/<tổng>"). Đọc hiểu two columns
    from 1024 px (`.xm-scroll--reading`). Auto-submitted / result views keep the shell navigation (AC-9.11, AC-9.12).
- Checks run this session: `run lint` (changed files) ✔, `run typecheck` ✔, `run test -- apps/web` ✔ (154 passed), `run build` ✔,
  `run test:e2e` ✔ (10 passed). Walked in `npm run dev` (temporary exams "Thi thử giao diện S08", "Thi thử Đọc hiểu" in workspace
  "Cô Test", HV hv.desktop@sat.dev) at 1280 / 390 / 360 px: no tab bar or sidebar during the attempt, no sideways scroll, controls
  44 px high; board focus, Esc, choice; "Thoát" dialog (focus "Ở lại", Esc stays), browser back opens it, confirm → S07 "Đang làm ·
  còn …" + "Tiếp tục làm bài"; Đọc hiểu columns scroll independently; submit → result with navigation.
  Replays: TC-056, TC-064, TC-067 Pass; **TC-065, TC-116 Fail as expected** — saved scripts click the always-visible "Bảng số câu"
  (now behind "Câu <n>/<tổng>", AC-9.9).
- In progress: —
- Next: `/test-module 006` trong phiên mới (agent QA, Playwright MCP) — run TC-065, TC-076, TC-113, TC-117 … TC-126 and update the
  saved scripts that use the board directly: `helpers.ts` (`goTo`, `answerE3`) and TC-065, 066, 069, 070, 071, 073, 074, 075, 076, 077,
  080, 081, 086, 087, 094, 113, 116; then a full 006 regression.
- Blockers / questions: none. T019 and T020 share one commit (same component).
- Verify with: node .sdd/scripts/sdd.mjs run test -- apps/web/src/layouts

## Handoff 2026-11-01 13:25 — UI feedback V26-5 (implementer, presentation only)
- Status: 006-exams implementing · 20/20 done   Branch: feat/004-005-real-lesson-authoring
- Done this session: user feedback on S08 and the HV look (reference app screens) → decision V26-5 (`docs/steering/decisions.md`,
  `docs/design/DESIGN.md`), no AC change:
  - Foundation: HV theme "Đen trắng" — token overrides on `:root[data-area='hv']` (`styles/tokens.css`), `StudentShell` sets
    `data-area` while mounted (test written first, seen red); white HV app bar, current tab / sidebar item a filled ink tile.
  - Shared QuestionView (005): `.qv-ask` (question) / `.qv-reply` (answer) wrappers, `.qv--split` for mcq, vocab, order, write,
    translate; option rows = letter ring (square when multi) filled when chosen, native input kept over the row; write's pinyin and
    hint move to the question side.
  - S08 exam mode: question card ("Câu n" strip); from 1024 px question left │ answer right, each half scrolling; cloze and match one
    column; Đọc hiểu unchanged in behaviour (AC-9.10).
- Checks run this session: `run typecheck` ✔, lint of changed files ✔ (whole-repo lint fails only in untracked `.playwright-mcp/`,
  `combine-module-test/`), `run test -- apps/web` ✔ (155 passed), `run build` ✔, `run test:e2e` ✔ (10 passed). Replays: 006 TC-056,
  TC-067; 005 TC-004, TC-010, TC-014, TC-022, TC-029 — all Pass. Walked at 1280 / 390 px with temporary exams "Thi thử giao diện V26-5"
  and "Thi thử các dạng câu V26-5" (workspace "Cô Test"): every question type, selected / multi states, no sideways scroll.
- In progress: —
- Next: unchanged — `/test-module 006` trong phiên mới (see the 00:50 Handoff); QA screenshots will show the new look.
- Blockers / questions: none.
- Verify with: node .sdd/scripts/sdd.mjs run test -- apps/web/src/layouts

## Handoff 2026-11-01 14:10 — UI refactor V26-6 (implementer, presentation only, all HV screens)
- Status: 006-exams implementing · 20/20 done   Branch: feat/004-005-real-lesson-authoring
- Done this session: user request "Refactor lại hết UI của học viên … hiện đại và trẻ trung" (two reference app screens, user choice
  "Cam chủ đạo") → decision V26-6 (`docs/steering/decisions.md`, `docs/design/DESIGN.md`; V26-5 theme superseded), no AC change:
  - Foundation: HV theme "Cam trẻ trung" — token overrides on `:root[data-area='hv']` (`styles/tokens.css`: orange action colour,
    navy tiles, 12/16/20 px radii, soft shadows, `--hv-hero`), new `styles/hv.css` (shared kit under the HV area: buttons, chips,
    pill tabs / segments, dialogs, callouts); `StudentShell`: white app bar, pill tab bar, sidebar menu grouped "Học tập" / "Cá nhân",
    the HV's name card (same five links in order — `routes.test` and `StudentShell.test` unchanged except the describe name).
  - 003 S01 (greeting + class cover cards), S02 (class hero with two counters, rows as cards), S11 (head card, pill tabs);
    006 S07 (exam cover cards, meta icons); 008 S09 (head card, podium tiles, rows / pin as cards, "Điểm của tôi" hero);
    001 S10 (avatar ring on a halo, cards); 005 S05 / S06 (facts as tiles, review rows as cards); 004 S03 / S04 (round back,
    shadowed cards); S08 unchanged in layout, new colours. Markup changed only by wrappers / decorative elements; every text,
    role and label is the same.
- Checks run this session: lint of changed files ✔, prettier ✔, `run typecheck` ✔, `run test -- apps/web` ✔ (155 passed),
  `run build` ✔, `run test:e2e` ✔ (10 passed). Replays: 003 TC-025, TC-028; 004 TC-083; 008 TC-001; 006 TC-056; 005 TC-004 — Pass.
  Walked at 1280 / 390 px (workspace "Cô Test", HV hv.desktop@sat.dev): S01, S02, S11, S03, S06, S07, S08, S09, S10.
- In progress: —
- Next: unchanged — `/test-module 006` trong phiên mới (see the 00:50 Handoff); QA regressions of 003 / 005 / 008 will show the new look.
- Blockers / questions: none. The reference illustrations are not reproduced (no assets) — covers are gradients with a glyph.
- Verify with: node .sdd/scripts/sdd.mjs run test -- apps/web/src/layouts

## Handoff 2026-11-01 15:10 — /module 006 (implementer, V26-7 exam mode desktop layout)
- Status: 006-exams implementing · 21/21 done   Branch: feat/004-005-real-lesson-authoring
- Done this session: spec change V26-7 (analyst 177ca90, approved by canh) → plan note, T021, test cases (TC-065, TC-117, TC-119, TC-126
  reworded by width; TC-127 … TC-131 new; 131 TC: 110 Pass, 18 Chưa chạy, 3 Thủ công). Code (T021): `ExamTakePage` renders, from
  1024 px (`useMediaQuery(WIDE_QUERY)`), the top bar ("Thoát" arrow + "Làm bài thi"), the left panel (`aside` "Thông tin bài thi": cards
  "Bài thi", "Thời gian còn lại", "Câu hỏi" with the inline board + "Đã trả lời <x>/<tổng> câu") and the question card (head: "‹ Câu trước" ·
  `h2` "Câu <n>/<tổng>" (tabIndex −1, focus target when prev / next becomes unusable) · "Câu sau ›"; foot: save state + "Nộp bài"); below
  1024 px the V26-4 markup is untouched (footer, "Câu <n>/<tổng>" button, board Dialog). CSS in `exams.css` (grid bar / side main).
- Checks run this session: lint of changed files ✔, prettier ✔, `run typecheck` ✔, `run test -- apps/web` ✔ (155 passed), `run build` ✔.
  **`run test:e2e` and the 006 replays (TC-056, TC-064) could not start after T021: the in-memory MongoDB refuses to start with
  < 500 MB free on C: ("available disk space … less than required minimum") — the last green e2e run (10 passed) was before T021.**
  Walked in `npm run dev` at 1280 px (temporary exam "Thi thử bố cục V26-7", workspace "Cô Test"): choosing 3 in the panel → "Câu 3/7",
  focus on the question, no dialog; answering q5 → "Đã trả lời 1/7 câu" and the number marked complete at once; "Câu sau" to the last
  question → focus on the heading "Câu 7/7"; no footer / popup trigger; no sideways scroll; board numbers 46 px. At 390 px the V26-4
  layout is unchanged.
- In progress: —
- Next: `/test-module 006` trong phiên mới (agent QA, Playwright MCP) — after freeing disk space: run TC-065, TC-076, TC-113,
  TC-117 … TC-131 and update `helpers.ts` (`goTo`, `answerE3`) and the scripts listed in the 00:50 Handoff for both widths
  (the board is a popup below 1024 px and the "Câu hỏi" card from 1024 px); then a full 006 regression.
- Blockers / questions: C: has ~220–410 MB free — e2e / replays need ≥ 500 MB (mongodb-memory-server). Nothing else.
- Verify with: node .sdd/scripts/sdd.mjs run test -- apps/web/src/layouts

## Handoff 2026-12-12 02:19 — /test-module 006 (QA, phiên độc lập, hồi quy trước phát hành)
- Status: 006-exams **approved** (spec mở lại; trạng thái không đổi) · 21/21 done   Branch: feat/024-temple-prayers-and-offerings (commit 74ee2757)
- Done this session: QA run 2026-12-12-0157 of the 18 "Chưa chạy" cases (TC-065, TC-076, TC-113, TC-117 … TC-131) through Playwright MCP —
  **18/18 Pass**; report [testing/runs/2026-12-12-0157/report.md](testing/runs/2026-12-12-0157/report.md). Scripts TC-065 / TC-076 / TC-113 rewritten
  for exam mode V26-4 / V26-7 (popup board from "Câu <n>/<tổng>" below 1024 px, "Câu hỏi" card from 1024 px, "Thoát" instead of the "Bài thi" link);
  TC-117 … TC-131 new; `helpers.ts` gained `posButton`, `openBoard`, `goToNarrow`, `panel`, `panelBoard`, `boardStates`, `goToAny`, `answerE3Any`
  (existing helpers untouched). Each script replayed alone: green.
- Checks run this session: `sdd run build` ✔; 18 × `sdd run test:modules -- 006 TC-###` ✔; `tsc -p specs/tsconfig.json`, ESLint, Prettier on the
  changed scripts ✔; `sdd trace 006` → the 18 cases' ACs ✅, 10 gaps (AC-17.x, AC-18.x, no task / test case).
- In progress: —
- Next: `/test-module 006 <TC…>` (QA) — chạy lại như người dùng và cập nhật script đỏ của TC-008, TC-027, TC-037, TC-063, TC-066, TC-069, TC-070, TC-071, TC-073, TC-074, TC-075,
  TC-077, TC-080, TC-081, TC-084, TC-086, TC-087, TC-094, TC-116 (replay 2026-12-11-2350-replay-w1; most still use the always-visible board — the
  new helpers `goToAny` / `answerE3Any` cover both widths); a real app Fail among them goes to `/module 006`; test cases for AC-17.x / AC-18.x are `/module 006`'s.
  Observation O1: S07 shows the stale row state for < 250 ms right after "Thoát" → "Thoát" (TC-124 still passes).
- Blockers / questions: none. Verdict FAIL (other red scripts + trace gaps); nothing committed.
- Verify with: node .sdd/scripts/sdd.mjs run test:modules -- 006 TC-126
