# Progress — 003 Class Management

## Handoff 2026-10-31 07:40 — /test-module 003 (QA, V23 UI)
- Status: 003-classes implementing · 30/30 tasks · QA 88/92 E2E/API Pass, Verdict FAIL   Branch: feat/004-005-real-lesson-authoring @ a70a142
- Done this session: TC-060, TC-093 … TC-096 walked in the Playwright MCP browser — all Pass (S03 lesson page + TOC, S11 sets 10 per page,
  return to the set's page, keyboard pager); scripts TC-093 … TC-096 saved. Full replay of the 93 scripts (one worker), failures rerun
  alone. Locator-only script fixes: TC-043 (S09 link `?lop=`), TC-046 (real S07 of 006), TC-086 (real S05 of 005). Report
  `testing/runs/2026-10-31-0700/report.md`.
- In progress: —
- Next: `/module 003` — sửa TC-030, TC-053, TC-063, TC-079 sau khi chốt định dạng điểm (xem Blockers); rồi `/test-module 003`.
- Blockers / questions: **spec conflict 003 ↔ 005** — S11 shows "Đã hoàn thành · 8 / 10" (005 AC-17.5 "<đạt> / <tổng>", commit `e179679`),
  003 AC-19.3 says "Đã hoàn thành · {điểm}/{điểm tối đa}" (TC-063 "8/10", TC-079 "{điểm}/{điểm tối đa}"). Either re-word 003 AC-19.3 + the TCs
  (spec change) or render "8/10" on S11. Observations (no TC fails): a submitted set shows ✓ instead of its number on S11 (AC-19.3 / AC-19.10
  "số thứ tự liên tục"); focus drops to the document after Enter on "Trang sau" reaches the last page.
- Verify with: node .sdd/scripts/sdd.mjs run test:modules -- 003 TC-063

## Handoff 2026-10-31 05:30 — /module 003 (V23 UI ôn tập, implementer)
- Status: 003-classes implementing · 30/30 tasks   Branch: feat/004-005-real-lesson-authoring @ 2c32e91
- Done this session: tasks T060, T061 thêm (planned → tasked → implementing). T060 (f3d72dd) — S11 tab Bài tập 10 bộ/trang khi > 10 (`SetList`, `set-paging.ts`, số thứ tự liên tục), mở S11 = trang 1; `?tab=bai-tap&bo=<bộ>` mở trang chứa bộ (bộ không còn → trang 1); chạm một bộ ghi `bo` vào mục lịch sử hiện tại nên nút quay lại của trình duyệt về đúng trang; "Về trang bài" của S05/S06 dùng `setListPath`; giữ trang khi đổi tab. Chạm bước mở S03 tại bước (004). T061 (172c956) — AC-18.1 do 004 T061–T063 đảm nhận (mở bộ thẻ từ S03 là thao tác "continue", "Thử lại" của khối tải lại với `continue=1`; cuộn/mục lục không gọi API). test-cases: TC-060 (câu chữ), TC-090 (Thủ công) sửa; TC-093 … TC-096 mới (Chưa chạy).
- Checks: `run lint` ✔ cho mã đã sửa (lỗi còn lại chỉ ở `.playwright-mcp/`, `combine-module-test/` chưa commit và `specs/006-exams/testing/e2e/TC-116.spec.ts` do QA commit ở 049de3e — không thuộc lần này); `run typecheck` ✔; `run test` 1403 passed, 1 failed = `packages/shared/src/api/session.test.ts` (sửa cục bộ chưa commit, có từ trước); `run build` ✔; `run test:e2e` 10 passed.
- In progress: —
- Next: `/test-module 003` trong phiên mới (agent QA, Playwright MCP) — chạy TC-060, TC-093 … TC-096.
- Blockers / questions: thông điệp từ chối trên S03/S04 khi phần bị ẩn là của 004 ("Bước học này hiện không còn khả dụng."), AC-18.1 ghi "Nội dung này hiện không khả dụng." — lệch có từ trước (TC-060 kiểm API của 003), không đổi lần này.
- Verify with: node .sdd/scripts/sdd.mjs run test:modules -- 003 TC-060

## Handoff 2026-10-23 19:40 — /module 003 (implementer)
- Status: 003-classes implementing · 28/28 tasks   Branch: feat/003-classes @ b9c8b3b (branched from feat/002-curriculum: 003 builds on 002's code, 001/002 not merged/verified yet)
- Done this session: lean plan, tasks, test-cases (92 TC, every AC covered), analysis PASS; T001 T002 (290744c), T010–T052 (b9c8b3b).
  Backend `apps/api/src/modules/classes/` (GV `/api/classes/*`, HV `/api/my-classes/*`, dev `/api/dev/classes/*`, 08:00 reminder sweep +
  catch-up); 002 exports `CurriculumReader`, 001 exports `StudentDirectory`; 003 binds `CURRICULUM_CLASSES` (002) and `STUDENT_LINKS` (001).
  Web `apps/web/src/features/classes/` replaces T02, T03, T04, S01, S02, S11. Foundation: `Calendar` in the UI kit (+ test),
  `@sat/shared/classes.ts` (+ test), optional `note` line in 001's mail content, `NotFoundPage` back target; `routes.test.tsx` now uses
  T10 / the HV tab bar instead of the former T02 / S01 placeholders.
  Checks this session: lint ✔, typecheck ✔, `run test` 60 files / 308 passed, build ✔, `run test:e2e` 10 passed. API smoke walk (38 checks)
  and a Playwright UI walk of T02 → T03 (all 4 steps, create) → T04 tabs → S01 → S02 → members → S11 on the hermetic server: no console errors.
- In progress: —
- Next: `/test-module 003` trong phiên mới (agent QA, Playwright MCP).
- Blockers / questions:
  - Environment: this machine's Node is v20; the repo pins 24 (`.nvmrc`) and the web (jsdom) tests do not start on 20. This session used a
    portable Node 24 on PATH. Install Node 24 for QA.
  - For the QA / spec agent: spec §8 says an HV with sets due in two classes gets "một email liệt kê bộ của cả hai lớp"; AC-24.1 / AC-24.5
    (one e-mail per class per day) were implemented and the test cases follow the ACs.
  - 004/005/006/008/009/011 do not exist: S03–S07, S09, S10, S12 and the T04 tabs Tiến độ / Xếp hạng are placeholders; their 003 parts are
    checked through the API and dev stand-ins described in test-cases.md ("Dữ liệu và tài khoản dùng chung").
- Verify with: node .sdd/scripts/sdd.mjs run test && node .sdd/scripts/sdd.mjs run test:e2e

## Handoff 2026-10-23 23:25 — /test-module 003 (QA)
- Status: 003-classes implementing · 28/28 tasks · QA 87/88 E2E/API Pass   Branch: feat/003-classes @ dfbe561 (worktree ../sat-003-qa)
- Done this session: QA run 2026-10-23-2311 — one replayable script per E2E/API case (`testing/e2e/TC-001…TC-088.spec.ts`, shared
  `helpers.ts`), report + results + 134 screenshots in `testing/runs/2026-10-23-2311/`, test-cases.md statuses, verification.md (Verdict FAIL).
- In progress: —
- Next: `/module 003` — sửa TC-002 (AC-1.3: sau "Quay lại", nút Back của trình duyệt phải về bước liền trước — hiện "Quay lại"/"Sửa" đẩy
  thêm một mục lịch sử nên Back trở lại bước 4), rồi `/test-module 003` chạy lại TC-002.
- Blockers / questions:
  - Tooling (not 003): Playwright configs hard-code port 4173 (two worktrees collide — this run used an uncommitted `SAT_E2E_PORT`
    override); `replay-module-tests.mjs` breaks on Windows with ≥ 2 TC ids (`-g "A|B"` through cmd.exe); replays of 003 need `--workers=1`
    (scripts move the server clock). See the report's "Notes".
  - Playwright MCP browser was held by the 002 QA session; this run used the Playwright library in an isolated browser.
  - Thủ công TC-089 … TC-092 need a person / a real mail provider (instructions in the report).
- Verify with: PORT=4183 SAT_E2E_PORT=4183 node .sdd/scripts/sdd.mjs run test:modules -- 003 TC-002   (server: PORT=4183 node tests/e2e/server.mjs)

## Handoff 2026-10-25 23:40 — /module 003 (fix mode)
- Status: 003-classes implementing · 28/28 tasks   Branch: feat/003-classes (worktree ../sat-003-qa)
- Done this session: TC-002 (AC-1.3) fixed — every move back in T03 ("Quay lại", progress bar, "Sửa", re-validation after "Tạo lớp")
  goes back through the browser history, so the wizard's history is always [bước 1 … bước hiện tại] and Back lands on the step before.
  The fix exposed a race on AC-5.6 (3 quick "Tạo lớp": a late duplicate got "Tên lớp đã tồn tại" and sent the GV back into the wizard):
  the API now answers the class the same `createKey` created instead of a name conflict, and T03 sends one create at a time (ref guard)
  and ignores late failures once T04 is open. Replay `testing/runs/2026-10-25-2337-replay/` (TC-002 Pass); full replay of the 88
  scripts (one worker, port 4183): 86 Pass — TC-007 and TC-070 failed, see below. lint ✔, `run test` 60 files / 308 passed (a first run
  during the replay had 1 failure that did not repeat), build ✔.
- In progress: —
- Next: `/test-module 003` — chạy lại TC-002 (và TC-018 … TC-020: tạo lớp), sửa script TC-070, xem TC-007.
- Blockers / questions (for the QA agent — saved scripts are not edited in fix mode):
  - **TC-070 script is date-dependent and breaks typecheck:** `run typecheck` reports `TC-070.spec.ts(55,…): 'fd' is possibly
    'undefined'` (scripts are type-checked with the repo); and the step "mở lại → hôm nay có aria-current" assumes today is in the month the
    popup opens on. Its deadline is today + 7, so from 25/10 the popup opens on November and today (25/10) is not on screen — the app
    behaves per AC-21.2 (the popup opens on the selected day's month; today is marked when shown).
  - **TC-007** timed out before its first step in the full replay (waiting for "Tên lớp" on T03), passed twice alone right after — the
    dev sign-in + `goto` opening looks racy under load.
- Verify with: PORT=4183 SAT_E2E_PORT=4183 node .sdd/scripts/sdd.mjs run test:modules -- 003 TC-002   (server: PORT=4183 node tests/e2e/server.mjs)

## Handoff 2026-10-26 09:15 — /test-module 003 (QA, re-run)
- Status: 003-classes verified · 28/28 tasks · QA 88/88 E2E/API Pass   Branch: feat/003-classes (worktree ../sat-003-qa)
- Done this session: QA re-run 2026-10-26-0859 — TC-002 walked by hand in the Playwright MCP browser, full pass of all saved scripts
  on a clean server (one worker): 88/88. Scripts maintained: TC-070 (date-independent, type-checks), TC-018 / TC-053 (wait for the screen
  before "absent" checks; exact "Đang ẩn"), shared `signIn` (waits, confirms the session). verification.md Verdict PASS.
- In progress: —
- Next: review / ship (`/sdd-verify` or `/sdd-ship` per the pipeline); Thủ công TC-089 … TC-092 need a person / a real mail provider.
- Blockers / questions: tooling only — Playwright configs hard-code port 4173 (an uncommitted `SAT_E2E_PORT` override stays in the
  worktree, not committed); `replay-module-tests.mjs` breaks on Windows with ≥ 2 TC ids; 003 replays need `--workers=1`.
- Verify with: PORT=4183 SAT_E2E_PORT=4183 npx playwright test -c playwright.modules.config.ts --workers=1 (with SAT_MODULE_TEST_DIR / SAT_MODULE_RUN_DIR, server: PORT=4183 node tests/e2e/server.mjs)

## Handoff 2026-10-31 — /module 003 (fix mode, V24)
- Status: 003-classes implementing · 31/31 tasks   Branch: feat/004-005-real-lesson-authoring
- Done this session: T062 (V24-3). S11 rows keep their number for "Đã hoàn thành" sets (no ✓ icon; the `is-ok` tint stays) in
  `LessonUnitPage.tsx`. The score text was already "Đã hoàn thành · 8 / 10" (005 AC-17.5) — TC-030 (3 / 4), TC-053 (4 / 5), TC-063 (8 / 10)
  and TC-079 (… / …) now say so. NFR-6: the shared `Pagination` (used by S11 via `SetList`, S05/S06 `QuestionPages`, S06 review, T05, T04 pickers,
  Học viên) keeps keyboard focus inside the pager after a change made from it and moves it to the current page number when the used button
  is disabled or gone; tests added first in `Pagination.test.tsx`. New test cases TC-097 (numbers of submitted sets) and TC-098 (focus after
  the last / first page); TC-030, TC-053, TC-063, TC-079, TC-097, TC-098 are "Chưa chạy".
- In progress: —
- Next: `/test-module 003` — chạy lại TC-030, TC-053, TC-063, TC-079, TC-097, TC-098 (script mới cho TC-097, TC-098); TC-090 (thủ công) nay kiểm cả tiêu điểm.
- Blockers / questions: saved scripts of TC-030, TC-053, TC-063, TC-079 expect "x/y" or "3/4" texts — QA must align them to "x / y". Build /
  e2e / test:modules were not run (QA of 004 was using apps/*/dist) — pending. `run test` here: the mongod-based API files fail to start
  mongod (fassert) in this environment, and 2 tests fail from the user's uncommitted `packages/shared/src/api/session.test.ts` (not related).
- Verify with: `node .sdd/scripts/sdd.mjs run test:modules -- 003 TC-063` (one id at a time on Windows)

## Handoff 2026-10-31 17:30 — /test-module 003 (QA)
- Status: 003-classes verified   Branch: feat/004-005-real-lesson-authoring
- Done this session: QA run [2026-10-31-1640](testing/runs/2026-10-31-1640/report.md) — 94/94 E2E/API Pass, 4 Thủ công. TC-030, TC-053, TC-063,
  TC-079 (new "x / y" wording), TC-097, TC-098 (new) Pass in Playwright MCP; scripts updated / written. Full replay 1 worker 94/95 tests
  ([1705-replay](testing/runs/2026-10-31-1705-replay/output.txt)); TC-036 red on a locator while the member list loads, solo Pass, 3/3 after the
  script waits for the list. Verdict PASS.
- In progress: —
- Next: — (manual TC-089 … TC-092 still need a human). Observation for `/module 003`: T04 tab Học viên briefly shows the empty state
  ("Lớp chưa có học viên." + a second "Thêm học viên") before the member list loads.
- Blockers / questions: —
- Verify with: `npx playwright test -c playwright.modules.config.ts --workers=1 -g "\[003:"` (SAT_MODULE_* set as by `run test:modules`)

- 2026-10-31 docs: TC-098 expected result scoped to S11 (NFR-6); removed the S05/S06/T21 sentence (exceeds 003, contradicts 005 NFR-7); status "Chưa chạy". Saved script still checks S05/S06/T21 — QA to update.
  - Handoff — Next: `/test-module 003` — chạy lại TC-098
