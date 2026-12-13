# Progress — 008 Scoring and Leaderboard

## Handoff 2026-10-30 16:30 — sửa lỗi IT Round 1 (implementer, fix mode)
- Status: xem `sdd status`   Branch: fix/it-round1 (từ develop @ d1979fa)
- Done this session: BUG-09 (3ea6f7c) engine coi bài thi `removed` (006 gỡ lớp) như bài thi đã lưu trữ: tính cho HV đã nộp, thôi tính 0 cho HV chưa nộp, nhãn "Đã gỡ khỏi lớp" (AC-4.9, AC-10.2, AC-11.10); BUG-04 (001) làm 0 của hạn qua lúc "Đang gửi email" được tính. IT TC109, TC112 Pass.
- Replay 008 (`--workers=1` cho các ca lỗi khi chạy song song): 64/64.
- Checks: `run lint` ✔ cho apps/packages (11 lỗi chỉ nằm trong script IT chưa commit `combine-module-test/`); `run typecheck` ✔; `run build` ✔; `run test` 1363 passed, 1 failed = `packages/shared/src/api/session.test.ts` (sửa cục bộ chưa commit có từ trước, không thuộc lần sửa này).
- IT (`combine-module-test/IT-001-to-006/run-it.sh`, kết quả trong `.tmp/fix-run/`): A 9/10, B 7/8, C 9/9 (TC019 timeout khi chạy song song, chạy riêng Pass), D 19/20, E 16/16, F 7/7, G 11/11, H 13/14, I 4/4, J 25/25. Còn NG: TC001 / TC047 (màn chưa xây), TC094 (SPEC-01, chờ quyết định), TC016 (script mong đợi khóa ngay, trái 001 AC-12.5 — cần cập nhật script IT).
- Blockers / questions: SPEC-01 (định dạng điểm T14 bài thi "50/100" vs "50 / 100") cần `/sdd-clarify`.
- Verify with: `node .sdd/scripts/sdd.mjs run test:modules -- 008` (nên `--workers=1`), IT `run-it.sh <nhóm> <port>`

## Handoff 2026-10-29 17:30 — /module 008 (implementer)
- Status: 008-scoring-leaderboard [implementing], 8/8 tasks done   Branch: feat/008-scoring-leaderboard @ 7140edd
- Done this session: lean plan / tasks / 66 test cases (9cd7230); T001 shared `scoring.ts` + Vitest (f5809e6); T002 inputs (e6dd15c);
  T003–T005 engine (13d413b, one commit: one pure engine for REQ-1…REQ-6); T006–T007 S09 (4a4934e); T008 T04 tab (7140edd).
  - API `modules/scoring`: scores derived on every read (`scoring.engine.ts` pure, `scoring.service.ts` gathers inputs through the
    owners' providers); `rank_scores` keeps only "thời điểm đạt" (AC-6.6) + before-values for the `score.change` log (NFR-8).
    HV `GET /api/learn/ranking/classes`, `GET /api/learn/ranking/:classId`; GV `GET /api/classes/:classId/ranking[/:studentId]`.
  - Additive changes elsewhere: 003 `class_members.addedAt` + `history` (membership periods, AC-5.2); 005 `submission.regradedAt`;
    006 `ExamResultsService.scoringData()`; 001 `StudentDirectory.activatedAt()`; `NotFoundPage` optional `title` (AC-9.4); S02 link
    `?lop=` (AC-8.3).
  - Smoke-walked against the hermetic server (scratch script, not committed): TC-016 numbers exact (26,5 / 14,0 → hide 21,0 + "1 bộ ·
    80"), exam submit / "Không làm bài" / archive ("Bài thi đã gỡ: 1 · 25"), 404s; S09 at 390 px and T04 at 1280 px screenshotted.
- Checks: `run lint` ✔ ("All matched files use Prettier code style!"), `run typecheck` ✔ (0 errors), `run test` ✔ (35 files, 1231 tests),
  `run build` ✔, `run test:e2e` ✔ (10 passed).
- In progress: —
- Next: `/test-module 008` trong phiên mới (agent QA, Playwright MCP).
- Blockers / questions:
  - Known limits (plan, Complexity Tracking): change log and "Cập nhật lần cuối" are detected at the next read of the class; a cause
    without its own time (section shown again, deadline removed) gets the read time. Removing a class from an exam (006 AC-5.4, only
    without attempts) drops the exam from 008 entirely.
  - AC-9.6 needs 011 (S10/S12) — TC-048 checks S09 ↔ T04 only.
  - §7 counts "Đang gửi email" as activated; 003/006 `isActivated` do not (only active/locked) — transient, flag for the spec owner.
  - spec.md frontmatter `approved_by` is garbled by the approve command's curly quotes — a human should fix it.
  - The commit for T003 left the API unable to start (module wiring); fixed in 4a4934e.
- Verify with: node .sdd/scripts/sdd.mjs run test && node .sdd/scripts/sdd.mjs run test:e2e

## Handoff 2026-10-29 18:30 — /test-module 008 (QA)
- Status: 008-scoring-leaderboard [implementing], 8/8 tasks done   Branch: feat/008-scoring-leaderboard @ e4b1e7d
- Done this session: QA run 2026-10-29-1806 — 60/64 E2E + API Pass, 4 Fail, 2 Thủ công; 64 replayable scripts in `testing/e2e/` (+ `helpers.ts`);
  report `testing/runs/2026-10-29-1806/report.md`; `verification.md` QA section, **Verdict: FAIL**; trace 87/87 AC, no gaps.
- Failures (details, steps, screenshots in the report):
  - F1 TC-030 (AC-6.2/6.6): "Cập nhật lần cuối" comes from read-time snapshots (`rank_scores`); a 24 → 12 → 24 change nobody read in between
    keeps the old time → wrong order inside a tie. Needs the time the score really changed (deadline passed 23:59:59, section hidden, …).
  - F2 TC-049 (AC-10.1): column shows `HH:mm dd/mm/yyyy`; TC says `dd/mm/yyyy HH:mm` — fix the UI or the TC wording (spec is silent).
  - F3 TC-064 (NFR-5): T04 tab at 1024 px — table clipped, "Cập nhật lần cuối" and the "Chi tiết điểm của …" buttons off screen (e.g. `.tbl-scroll`).
  - F4 TC-063 (NFR-2/4): 100 HV / 300 sets / 50 exams — API p95 ≈ 3,1 s, S09 4,0 s, T04 4,5 s (target ≤ 2 s); cost is in the full recompute per read.
- Notes: scripts must run serially (clock moves): `npx playwright test -c playwright.modules.config.ts --workers=1` with `SAT_MODULE_TEST_DIR` /
  `SAT_MODULE_RUN_DIR`, or one TC per `run test:modules -- 008 TC-###` (a `|` filter breaks on Windows).
- Next: `/module 008` — sửa TC-030, TC-049, TC-064, TC-063; then `/test-module 008`.
- Verify with: node .sdd/scripts/sdd.mjs run test:modules -- 008 TC-030 (one TC per call)

## Handoff 2026-10-29 23:00 — /module 008 (implementer, fix mode)
- Status: 008-scoring-leaderboard [implementing], 8/8 tasks done   Branch: feat/008-scoring-leaderboard @ d3cad77 + this commit
- Done this session (QA run 2026-10-29-1806, F1–F4):
  - F1 TC-030 (AC-6.2/6.6): `scoring.engine.ts` replays the displayed score over the timed inputs (submissions, re-grades with their
    `from` score, deadline / close instants, `hidden[].at`, `deadlines[].at`) → `changed`; `scoring.service.ts#track` uses it, also when
    the score went away and back between two reads. 005 `LearningRecord.submission.regrades` (`{ at, from }[]`) replaces `regradedAt`.
  - F2 TC-049 (AC-10.1): "Cập nhật lần cuối" now `dd/mm/yyyy HH:mm` like the prototype (`fmtDT` of T04) — `rank-format.ts#achievedText`.
  - F3 TC-064 (NFR-5): `.rk-tbl` headers wrap, e-mails break, tighter cells < 1280 px, `.tbl-scroll` fallback.
  - F4 TC-063 (NFR-2/4): `prepareClass` indexes deadlines / hides / sets once per read (was a scan per HV × set) → API p95 GV 447–499 ms,
    HV 451 ms; UI p95 S09 1 524–1 575 ms, T04 1 440–1 570 ms.
  - S09 store: an older board answer no longer overwrites the class picked after it.
- Replays (`run test:modules -- 008 TC-###`, one per call): TC-030 ✔, TC-049 ✔, TC-064 ✔, TC-063 ✔ (twice), TC-018 ✔.
  Full serial run (`--workers=1`, 8,8 min): 60/64 — TC-014, TC-018, TC-039, TC-063 failed; TC-018 and TC-063 (ECONNRESET in setup) pass alone.
- Checks: `run lint` ✔, `run typecheck` ✔, `run build` ✔; `run test` ✔ 35 files / 1231 tests before the last (store-only) edit. After it,
  `run test` and `run test:e2e` could not run: drive C: had 45 MB free (mongod `fassert`, 135 orphan `%TEMP%\mongo-mem-*` = 18 GB).
- In progress: —
- Next: `/test-module 008` trong phiên mới (agent QA, Playwright MCP) — chạy lại TC-030, TC-049, TC-063, TC-064, rồi cả bộ.
- Blockers / questions (for QA):
  - TC-014 script line 44 (`asShown`) hard-codes the old `HH:mm dd/mm/yyyy` of the column; its expected result names no format and still
    holds — the script needs the `dd/mm/yyyy HH:mm` of TC-049 / the prototype.
  - TC-039 is flaky on the old code too (1 of 2 failed at d3cad77): `helpers.ts#openS09` checks `picker.isVisible()` once, before the class
    list has loaded, and then skips `selectOption` — it should wait for the picker.
  - Free disk space before running anything: delete the orphan `%TEMP%\mongo-mem-*` folders (no mongod running).
- Verify with: node .sdd/scripts/sdd.mjs run test && node .sdd/scripts/sdd.mjs run test:modules -- 008 TC-030

## Handoff 2026-10-29 23:20 — /test-module 008 (QA)
- Status: 008-scoring-leaderboard [verified], 8/8 tasks done   Branch: feat/008-scoring-leaderboard @ 9662093 + this commit
- Done this session: QA run 2026-10-29-2303 — 64/64 E2E + API Pass, 2 Thủ công; report `testing/runs/2026-10-29-2303/report.md`;
  `verification.md` QA section **Verdict: PASS**; trace 87/87 AC, no gaps. F1–F4 of run 1806 confirmed fixed (TC-030, TC-049, TC-064 also via MCP).
- Script fixes (expectations unchanged): TC-014 compares the column as `dd/mm/yyyy HH:mm` and calls the new `helpers.ts#roomToday` so a
  late-evening run does not cross VN midnight; `helpers.ts#openS09` waits for the class list before picking a class (TC-039 flake).
- Note: run in the same session as the /module 008 fix (user's request), not an independent QA session.
- In progress: —
- Next: `/sdd-ship 008` (PR) — or `/sdd-verify 008` for code + security review first.
- Blockers / questions: free disk C: (`%TEMP%\mongo-mem-*`, ~18 GB of orphan test DBs) before the next run.
- Verify with: node .sdd/scripts/sdd.mjs run test:modules -- 008 TC-030

## Handoff 2026-11-01 16:05 — /module 008 (implementer, V26-8 "Điểm của tôi" two columns)
- Status: 008-scoring-leaderboard implementing · 9/9 done   Branch: feat/004-005-real-lesson-authoring
- Done this session: spec change V26-8 (analyst f069887, approved by canh) → plan note, T009, test cases (TC-055, TC-064 reworded;
  TC-001, 006, 012, 016, 019, 055, 063, 064 back to Chưa chạy; TC-067 … TC-072 new; 72 TC: 56 Pass, 14 Chưa chạy, 2 Thủ công).
  Code (T009, frontend only — `mine.sets` already carries `lessonId` / `lessonName` in Giáo trình order): `MyScore` groups the rows by
  Bài, a `select#rk-lesson` labelled "Bài" lists the Bài, only the chosen Bài's rows show; default = first Bài with a "Chưa làm" set,
  else the last; the choice is kept in `RankingPage` state per class (segment switch, "Làm mới"), reset on a new visit / another class;
  "Nội dung đã ẩn" stays under the "Bài tập" list; "Bài thi" unchanged in the right column. `.rk-mine__cols` grid: two columns from
  1024 px, stacked below. S09 full width (V26-9, f9da13f).
- Checks run this session: prettier ✔, eslint (scoring) ✔, `tsc --noEmit` (web) ✔, `run test -- apps/web` ✔ (155 passed). Not run:
  `run build` / `run test:e2e` / replays — C: has < 500 MB free (mongodb-memory-server refuses to start) and a full build kills the
  running dev API. Walked in `npm run dev` (workspace "Cô Test", HV hv.desktop@sat.dev) at 1280 / 390 px: default "Bài BUG-02 300 câu"
  (first Bài with a "Chưa làm" set); choosing "Bài thử V25" shows only "Bộ 1" (71 ms, no request); kept after "Xếp hạng" → "Điểm của
  tôi" and after "Làm mới"; columns 475 + 475 px; no sideways scroll; stacked on the phone.
- In progress: —
- Next: `/test-module 008` trong phiên mới (agent QA, Playwright MCP) after freeing disk space — run TC-067 … TC-072 and the 8 rows
  set back to Chưa chạy; update saved scripts that read sets of several Bài in one "Điểm của tôi" list (pick the Bài first).
- Blockers / questions: disk space on C: (see above).
- Verify with: node .sdd/scripts/sdd.mjs run test -- apps/web

## Handoff 2026-11-01 20:40 — V26-12 3D podium on S09 (presentation only)
- Status: 008-scoring-leaderboard clarified (V26-10 AC-13.5 awaits human approval) · 9/9 done   Branch: feat/004-005-real-lesson-authoring
- Done this session: user request "3D threejs … 3 nhân vật chibi đứng trên bục 1, 2, 3; hạng nhất cầm cúp nhảy ăn mừng, thứ 2 và
  thứ 3 đeo huy chương vỗ tay". `PodiumScene.tsx` (WebGL check, lazy `import('./podium-scene')`, reduced motion → still frame) +
  `podium-scene.ts` (three.js scene: blocks 2-1-3, chibi figures, cup, medals, confetti; pauses off-screen; disposes on unmount)
  above the unchanged `.rk-podium` cards (all classes / labels kept for TC-023, 029, 034 and helpers.ts). Tokens `--figure-*`.
  New dependency three 0.186.1 / @types/three 0.186.0 (MIT) recorded in plan.md, tech.md; decision V26-12; DESIGN.md section.
  No AC change; the 008 gate is closed only for V26-10 (AC-13.5), which this change does not touch.
- Checks run this session: prettier ✔, eslint (web) ✔, `tsc --noEmit` (web) ✔, vitest web 155/155 ✔, scratch `vite build` ✔
  (podium-scene chunk 136 kB gzip, separate from RankingPage 3.5 kB). Walked in `npm run dev` at 1280 / 390 px with the ranking
  response patched in the browser to 4 HV (dev DB has no class with 3 ranked HV): figures over their cards, no sideways scroll,
  reduced motion = identical frames, animated frames differ, 4× segment switch leaves 1 canvas and 0 console errors.
- In progress: —
- Next: human approves 008 (V26-10); then remove the formula line (AC-13.5) and `/test-module 008` in a new session.
- Blockers / questions: —
- Verify with: node .sdd/scripts/sdd.mjs run test -- apps/web

## Handoff 2026-11-01 21:00 — /module 008 (implementer, V26-10 summary without a formula)
- Status: 008-scoring-leaderboard implementing · 10/10 done   Branch: feat/004-005-real-lesson-authoring
- Done this session: spec V26-10 (analyst 269b377) approved by canh → plan note, T010, test cases TC-001 (formula line replaced by
  "không có phép tính") and TC-005 (cites AC-13.5; formula line removed, hand check kept; back to Chưa chạy). Code: `MyScore` no longer
  renders `rk-hero__formula` (CSS removed, `formulaText` import dropped); the four tiles = AC-11.2 values; "Cách tính điểm" (AC-13.1)
  unchanged; GV T04 breakdown unchanged (not in AC-13.5).
- Checks run this session: `tsc --noEmit` (web) ✔, eslint (scoring) ✔, prettier ✔, vitest web 155/155 ✔. Walked in `npm run dev`
  (HV hv.desktop@sat.dev, 1280 px): summary text has no "30%", "70%" or "×"; "Cách tính điểm" button present.
- In progress: —
- Next: `/test-module 008` trong phiên mới (agent QA, Playwright MCP): TC-001, TC-005 (saved scripts still assert the formula line —
  QA updates them), TC-067 … TC-072 and the other Chưa chạy rows; podium helpers unaffected by V26-12.
- Blockers / questions: —
- Verify with: node .sdd/scripts/sdd.mjs run test -- apps/web

## Handoff 2026-11-01 21:30 — V26-14 award hall, labels over heads, play / pause (presentation only)
- Status: 008-scoring-leaderboard clarified (V26-13 gender spec change f5f3bf8 awaits human approval; 001 too) · 10/10 done
  Branch: feat/004-005-real-lesson-authoring
- Done this session: cause of "nhân vật không chuyển động": Windows animation effects are off on this machine
  (SystemParameters.ClientAreaAnimation = False) → prefers-reduced-motion: reduce → still frame. Now `Podium.tsx` (replaces
  `PodiumScene.tsx`) has "Dừng hoạt ảnh" / "Phát hoạt ảnh" under the stage (default from the device, choice in localStorage
  `sat.podium.motion`). The top-3 cards became labels over the heads (same `.rk-pod*` classes, `.avatar`, `.rk-no__medal`, links),
  positioned from anchors reported by `podium-scene.ts` and clamped inside the stage. `podium-scene.ts`: award hall (curtains,
  valance + "光荣榜 · VINH DANH", fairy lights, backdrop stars, riser, red carpet, spot + beams) and male / female / neutral models;
  `PodiumColumn.gender` is passed as null until V26-13 is approved and the API sends it.
- Checks run this session: `tsc --noEmit` (web) ✔, eslint (web) ✔, prettier ✔, vitest web 155/155 ✔. Walked in `npm run dev` at
  1280 / 360 px with the ranking response patched in the browser (4 HV): labels inside the stage, badges not cut, no sideways scroll,
  label link opens S12; reduced motion → still + "Phát hoạt ảnh", pressing it animates, choice kept after reload; male / female models
  checked by mounting the scene by hand.
- In progress: —
- Next: human approves 001 and 008 (V26-13) → plan + tasks: gender field on users (001: T12 / T11 Sửa / Excel / S10 read-only),
  `top[].gender` for the first three rows in `GET /api/learn/ranking/<lớp>` (NFR-7), pass it to `PodiumColumn.gender`.
- Blockers / questions: —
- Verify with: node .sdd/scripts/sdd.mjs run test -- apps/web

## Handoff 2026-11-01 21:50 — V26-15 light grey studio behind the podium (presentation only)
- Status: 008-scoring-leaderboard clarified (V26-13 awaits human approval, also 001) · 10/10 done   Branch: feat/004-005-real-lesson-authoring
- Done this session: user asked to drop the award hall and use a light grey "4D space" with soft light grey shadows.
  `podium-scene.ts`: `makeHall` → `makeStudio` (cyclorama floor curving into the wall, six pale drifting shapes), VSM soft
  shadows + a contact shadow under each block, clear colour `--studio`; spotlight, curtains, banner, lights, carpet removed.
  Tokens `--studio`, `--studio-shade`; stage box background `--studio`. Labels, play / pause and figures unchanged.
- Checks run this session: `tsc --noEmit` (web) ✔, eslint (scoring) ✔, prettier ✔, vitest web 155/155 ✔ (one earlier run had
  1 failure that did not repeat in two re-runs — a flaky test under load, not this change). Walked at 1280 / 360 / 390 px
  (ranking response patched in the browser): no console errors, no sideways scroll.
- In progress: —
- Next: human approves 001 and 008 (V26-13) → gender field and `top[].gender` wiring.
- Blockers / questions: —
- Verify with: node .sdd/scripts/sdd.mjs run test -- apps/web

## Handoff 2026-11-01 22:10 — V26-16 podium on the page tone, layered shadows, floating Chinese words (presentation only)
- Status: 008-scoring-leaderboard clarified (V26-13 awaits human approval, also 001) · 10/10 done   Branch: feat/004-005-real-lesson-authoring
- Done this session: stage without border / background (transparent canvas, `.rk-hall` keeps only position + overflow);
  `makeStudio` → `makeSpace`: invisible ShadowMaterial floor, wide podium shadow, per-block contact shadows (`shadowBlob`),
  floating words 祝贺 / 恭喜 / 光荣 / 荣誉 (canvas texture with thickness + drop shadow) with floor shadows; wide view: both sides
  of the podium, narrow view: 祝贺 + 光荣 in the top corners. Tokens `--studio`, `--studio-shade` removed.
- Checks run this session: `tsc --noEmit` (web) ✔, eslint (scoring) ✔, prettier ✔, vitest web 155/155 ✔. Walked at 1280 / 390 px
  (ranking response patched in the browser): no console errors, no sideways scroll. The dev API restarted once on its own (502 for a
  moment, then /api/health 200).
- In progress: —
- Next: human approves 001 and 008 (V26-13) → gender field and `top[].gender` wiring.
- Blockers / questions: —
- Verify with: node .sdd/scripts/sdd.mjs run test -- apps/web

## Handoff 2026-11-01 22:30 — V26-17 rainbow arch of words (presentation only)
- Status: 008-scoring-leaderboard clarified (V26-13 awaits human approval, also 001) · 10/10 done   Branch: feat/004-005-real-lesson-authoring
- Done this session: the four words now form one arch over the podium (祝贺 · 恭喜 · 光荣 · 荣誉), evenly spaced one word width
  apart, turned along the arch, two bands under them. `mountPodium` computes the label anchors first, converts "just above the
  highest label" and "top edge" to world heights at the arch depth, and `makeSpace().layout` fits radius / height into that room
  (narrow screens: smaller words). Stage 380 / 520 px; camera framing VIEW_H 7.4.
- Checks run this session: `tsc --noEmit` (web) ✔, eslint (scoring) ✔, prettier ✔, vitest web 155/155 ✔. Walked at 1280 / 390 / 360 px
  (ranking response patched in the browser): words above the labels, no console errors, no sideways scroll.
- In progress: —
- Next: human approves 001 and 008 (V26-13) → gender field and `top[].gender` wiring.
- Blockers / questions: —
- Verify with: node .sdd/scripts/sdd.mjs run test -- apps/web

## Handoff 2026-11-01 22:45 — V26-18 arch spans the podium, word drop shadows (presentation only)
- Status: 008-scoring-leaderboard clarified (V26-13 awaits human approval, also 001) · 10/10 done   Branch: feat/004-005-real-lesson-authoring
- Done this session: `makeSpace().layout` takes the podium half-width: end words at ±(podium edge − half a word), widened for
  the arch's depth; radius / angle step found by bisection for a fixed gentle rise (`ARCH_RISE`), capped by the room above the
  labels. Rainbow bands removed. Each word gets a blurred ink "cast" plane as a child (offset down-right, behind).
- Checks run this session: `tsc --noEmit` (web) ✔, eslint (scoring) ✔, prettier ✔, vitest web 155/155 ✔. Walked at 1280 / 390 px
  (ranking response patched in the browser): end words over the outer block edges, words above the labels, no console errors,
  no sideways scroll.
- In progress: —
- Next: human approves 001 and 008 (V26-13) → gender field and `top[].gender` wiring.
- Blockers / questions: —
- Verify with: node .sdd/scripts/sdd.mjs run test -- apps/web

## Handoff 2026-11-02 00:40 — /module 008 (implementer, T011 V26-19 every classmate as a chibi figure)
- Status: 008-scoring-leaderboard implementing · 11/11 done   Branch: feat/004-005-real-lesson-authoring
- Done this session: spec V26-19 approved by canh → plan note, T011, TC-073 … TC-080 (TC-043 back to Chưa chạy: `top` rows now
  carry `avatarUrl` and the response has `figures`). Shared (test-first): `rankingTopRowSchema.avatarUrl`, `learnRankingSchema.figures`
  `{ podium: code|null[], crowd: { figure, me }[] }`. API: `learnRanking` reads figure codes and avatars through 011's global
  `FiguresReader`; crowd = every HV of N not on the podium, sorted by join time (`addedAt`, else `createdAt`). Web: `Podium` decodes
  codes (`drawableOf`), mounts the stage also when nobody has a score (AC-7.9), shows "Bạn" over the viewer's crowd figure, sets
  `data-figures` / `data-figure-count`; `podium-scene.ts` uses `features/chibi` for podium figures, bakes one vertex-coloured mesh per
  distinct crowd figure (no shadow-map pass, blob shadows), places the crowd in half-ellipse rows behind / beside the podium, and stops
  after 3 s under 20 fps (2 s warm-up) → "Phát hoạt ảnh" (AC-7.14).
- Checks run this session: shared vitest (scoring 13/13; the only failing test is the user's uncommitted `api/session.test.ts`),
  `tsc --noEmit` web + api ✔, eslint ✔, prettier ✔, vitest web 155/155 ✔, API boot tests (dev, files) 15/15 ✔. Walked in
  `npm run dev` at 1280 / 390 px with the ranking response patched in the browser (27 HV, random figures): 27 figures drawn, labels on
  the podium three, "Bạn" over the viewer, no console errors, no sideways scroll. In this headless browser (software WebGL) the
  watchdog stops the animation — expected on a slow device.
- In progress: —
- Next: `/test-module 008` in a new session (TC-043, TC-073 … TC-080 and the earlier Chưa chạy rows); QA needs a class with ≥ 4 HV.
- Blockers / questions: —
- Verify with: node .sdd/scripts/sdd.mjs run test -- apps/web

## Handoff 2026-12-12 03:10 — /test-module 008 (QA, release regression, 23 cases)
- Status: 008-scoring-leaderboard approved (spec re-opened) · 11/11 done   Branch: feat/024-temple-prayers-and-offerings   Commit: 74ee2757 (nothing committed by QA)
- Done this session: ran TC-001, 005, 006, 012, 016, 019, 043, 055, 063, 064, 067 … 079 in Playwright MCP and replayed each saved script
  alone. Rewrote 9 scripts for the new S09 layout ("Bài" combobox, "Bài tập" / "Bài thi" groups, summary tiles), wrote TC-067 … TC-079,
  only appended helpers to `testing/e2e/helpers.ts`. Report: testing/runs/2026-12-12-0223/report.md — **17/23 Pass**, 5 Fail, 1 Bị chặn.
- Findings (app): TC-069 — after class B → A the "Bài" picker keeps Bài 3 instead of choosing again by AC-11.14 (Bài 2); the pick in
  `RankingPage` survives the class change. TC-078 — at ~1.4 fps (frames ~700 ms apart, headless 20× CPU) the stage never stops: the fps
  watchdog ignores frames > 0.5 s apart, so AC-7.14 never fires below ~2 fps. TC-063 — S09 p95 2 044 ms (MCP, cold) / 4 018 ms (headless
  replay) > 2 s; T04 607 / 2 052 ms; API p95 125 / 131 ms.
- Findings (test cases, owner: /module 008): TC-043 expects `figures.crowd` = `{ figure, me }` but AC-7.12 / NFR-7 now add `name` + `score`
  (avatarUrl in `top` is allowed — AC-9.1, 011 AC-12.1); TC-075 expects no name / score around the podium, AC-7.12 now shows the bubble;
  TC-073 step 2 uses "Vương miện" (Nữ-only, V26-33) on a Nam figure → 400 genderMismatch — pick a Nam / Chung item.
- Trace: 101/109 AC ✅; AC-7.22 … AC-7.29 have no task and no citing script.
- In progress: —
- Next: `/module 008` — fix TC-069, TC-078, TC-063 (S09 load with 300 sets / 50 exams); update TC-043, TC-075, TC-073 in test-cases.md and
  add tasks / test cases for AC-7.22 … AC-7.29; then `/test-module 008` for the red cases.
- Blockers / questions: —
- Verify with: node .sdd/scripts/sdd.mjs run test:modules -- 008 TC-069

## Handoff 2026-12-12 13:50 — /module 008 (fix mode, release regression)
- Status: 008-scoring-leaderboard implementing · 12/12 done   Branch: feat/024-temple-prayers-and-offerings
- Done this session: lean re-plan of V26-24 / V26-26 (plan note, T012 done — built code first, TC-081 … TC-087 for AC-7.22 … AC-7.29;
  TC-043, TC-073, TC-075 rewritten to the current spec, back to "Chưa chạy"); approved → planned → tasked → implementing.
  Fixes: TC-069 (c5d6c5f6) — a class change drops the chosen Bài, so the picker chooses again by AC-11.14; TC-078 (85f19a4b) — the
  frame watchdog skips only one long gap (a resumed window) and nothing while hidden, so a device under 2 fps stops too.
  Replay `run test:modules -- 008 TC-069 TC-078` → 2/2 Pass (runs/2026-12-12-1321-replay); lint ✔, typecheck ✔.
- In progress: TC-063 (NFR-2) not fixed after 3 attempts — stopped by the plan's rule. Measured on the hermetic server (100 HV, 300 sets,
  50 exams, 360 px, 10 Mbps): API p95 ≈ 130 ms; the first (cold) S09 load 1,2 s, the next ones 2,5 – 4,2 s. Navigation starts at once
  and the network is done by ≈ 1 s; "Vị trí của tôi" shows at ≈ 0,9 – 1,2 s, then the main thread is held ≈ 2,3 s more. A CPU profile:
  JS ≈ 100 ms, ≈ 5,7 s "(program)" (native, WebGL calls such as getProgramInfoLog). Tried and reverted (no gain): baking the crowd
  over frames (8 ms budget), starting the stage on `requestIdleCallback`; with the animation off (reduced motion) it stays ≈ 3,2 s —
  so the cost is creating the WebGL context / compiling shaders on the headless software GPU (SwiftShader) right after the previous
  S09's context, not drawing frames. Not shown to be a real-device problem: needs TC-080 (reference Android phone) or a decision on
  how NFR-2 is measured.
- Next: `/test-module 008` — TC-043, TC-069, TC-073, TC-075, TC-078, TC-081 … TC-087; TC-063 per the owner's decision above.
- Blockers / questions: TC-063 — measure NFR-2 on the reference device (TC-080) or keep the headless number as the gate?
- Verify with: node .sdd/scripts/sdd.mjs run test:modules -- 008 TC-069 TC-078

## Handoff 2026-12-13 — owner change V26-116 (code first)
- Status: 008-scoring-leaderboard clarified (was implementing) · re-approval pending   Branch: develop
- Done this session: S09 list = every HV of N except the podium three, REQ-6 order, unranked last ("—", "0,0"), 10 rows per page
  with a centred pager (page 1 on open / class change, "Làm mới" keeps the page); below 1024 px the stage draws only the three
  podium figures (no crowd, no bubbles). API `learnRanking` adds `rows`; shared `rankingListRowSchema`, `RANKING_PAGE_SIZE`.
  Spec AC-7.1, 7.2, 7.9, 7.10, 7.12, 7.13, 7.22, 7.26, 9.1, NFR-2, 7, 9 rewritten, AC-7.30 / 7.31 added, spec.html mirrored;
  test-cases TC-034, 043, 074, 075, 077, 081, 082, 086 updated, TC-088 / TC-089 added. Shared tests 19/19 ✔, lint ✔, typecheck ✔,
  build ✔; hermetic visual check (25 HV: desktop 25 figures, phone 3; pages 10 / 10 / 2).
- Next: owner `sdd approve 008`; then `/test-module 008` — TC-034, 043, 074, 075, 077, 081, 082, 086, 088, 089 (saved scripts that
  assert a 10-row list or the crowd at 390 px fail until QA re-records them).
- Blockers / questions: re-approval of 008 (V26-116).
- Verify with: node .sdd/scripts/sdd.mjs run test -- packages/shared/src/scoring.test.ts

## Handoff 2026-12-13 — fix: tall crowd column on the wide S09 stage
- Status: 008-scoring-leaderboard clarified · re-approval pending (V26-116)   Branch: develop
- Done this session: `podium-layout.ts` — the wide stage tried crowd bands from narrow to wide and kept the largest zoom; with
  ~20+ classmates every band was held at MIN_SCALE, so they tied and the first (narrowest) band won: a tall column behind the
  podium that overflowed the 600 px stage. Bands are now compared by the zoom at which they really fit (`wideSearch`); a class
  that fits nowhere in the CSS height (`--rk-stage-h`) at MIN_SCALE takes the whole width and the stage grows to its content
  (`stageHeight(cast, w, cssH)`, `tallWidePlan`). Numbers (600 px stage): 22 HV zoom 26 → 37 at 936 px; 40 HV fits at 1180 px;
  60 / 97 HV grow the stage to 756 / 1004 px at 1180 px. Hermetic shots (25 HV) at 1024 / 1280 / 1600 px: crowd spread around
  the podium, nothing clipped. lint ✔, typecheck ✔, build ✔. No AC changed (AC-7.26 is what this restores).
- Next: as the previous handoff (`sdd approve 008`, then `/test-module 008`; TC-086 covers the bubbles at 1024 – 1920 px).
- Blockers / questions: —
- Verify with: open S09 for a class of 25 at 1280 px

## Handoff 2026-12-13 — /module 008 (lean re-plan of V26-116, hand-over to QA)
- Status: 008-scoring-leaderboard implementing · 13/13 done   Branch: develop
- Done this session: spec re-approved (canhnl); plan note + T013 (V26-116, built code first in 44ab1b76, stage layout fix
  70123ac3), analysis re-plan section (PASS: `sdd check 008` 0 errors, 89 TC, 111/111 ACs in an E2E / API case);
  approved → planned → tasked → implementing; T013 done.
- Checks: lint ✔, typecheck ✔, build ✔, test:e2e 10 passed. `run test` (root) → 2060 passed, 151 failed — every failure is in
  |web| with "Invalid Chai property: toBeInTheDocument / toBeVisible …" (jest-dom matchers not registered when Vitest runs from
  the root with `projects`); the same suite run in `apps/web` (`npx vitest run`) → 56 files, 381/381 passed. Not caused by 008
  (no test setup or dependency change in git since the last green root run; node_modules reinstalled 2026-12-11) — a
  foundation / environment follow-up, outside this module.
- In progress: —
- Next: `/test-module 008` trong phiên mới (agent QA, Playwright MCP) — first TC-034, 043, 074, 075, 077, 081, 082, 086, 088, 089
  (changed by V26-116), then TC-069, TC-078 (fixed 2026-12-12, still "Fail" until QA re-runs); TC-063 still needs the owner's
  decision on how NFR-2 is measured.
- Blockers / questions: TC-063 (NFR-2 measurement); root `run test` jest-dom registration (foundation).
- Verify with: node .sdd/scripts/sdd.mjs run test:modules -- 008 TC-069 TC-078
