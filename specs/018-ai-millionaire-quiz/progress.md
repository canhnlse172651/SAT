# Progress — 018 AI là triệu phú

## Handoff 2026-11-04 (2) — /module 018 V26-43 (implementer)
- Status: 018 implementing, 23/23 tasks   Branch: develop @ 5904254 (+ T023 docs commit)
- Done this session: re-approved spec (V26-43) → lean plan rows REQ-16 / REQ-17 / AC-6.5, T019 – T023, test-cases.md 122 TC
  (TC-105 – TC-122 new; TC-041, 043, 053, 054, 056, 102, 103 reworded for the popup), all 99 AC covered.
  - T019 shared (test-first, seen failing 6 ×): rules step 7 "Trợ giúp", `MC_LINES.skip`, `QUIZ_LIFELINES`, help / skip
    messages, `quizSkipRequestSchema`, view `skipUsed`, `graded.result: 'skipped'`, review `skipped`, `endReason: 'notEnough'`.
  - T020 API: `POST /api/game/quiz/rounds/:id/skip {i}` — once per round, only the open question within 32 s (time advanced
    first: a late skip is a timeout and the lifeline stays unused), idempotent under CAS; skipped = neither right nor wrong;
    question 20 (graded or skipped) ends the round won with ≥ 18 right, else lost `notEnough` (AC-10.7); review wrong →
    skipped → right; log `quiz.skip`.
  - T021 web: `HelpDialog.tsx` (kit Dialog, focus on title, "Đóng" / Esc / scrim), "Trợ giúp" right of the clock (50:50
    left the footer), popup hides at 0 s / on grading (derived, AC-16.5), "Bỏ qua" in the bar and the review, calm figure
    on a skip, "Chưa bỏ qua được câu hỏi. Vui lòng thử lại."; phone row kept on one line, short-phone spacing.
  - T022 AC-6.5: built in V26-41; margin now `clamp(24px, 4vw, 80px)` → bar / answers 92 % wide at 1280 and 1920.
  - Lint fix: 4 errors in `features/quiz` (3 older: impure `performance.now()` in render, `MC_FIGURE` exported from a
    component file, ref written before declared). **Correction:** earlier handoffs said "lint 0 errors in our paths" — the
    grep used `/` while ESLint prints `\` on Windows, so these were missed; now `run lint` shows 0 errors in apps/ packages/.
- Evidence (this session):
  - `run test`: 1714 passed, 1 failed — the same pre-existing `packages/shared/src/api/session.test.ts` (uncommitted work of
    another session, not touched).
  - `run typecheck` clean; `run lint` 0 errors outside the untracked `combine-module-test/`, `.playwright-mcp/`,
    `last-test-results/`; `run build` ok; `run test:e2e` 10 passed.
  - Hermetic server API walk (scratch script): 19 / 19 — skip → skipped / skipUsed / wrong unchanged, answer to a skipped
    question ignored, skip + 19 right = won 19/20 +150, skip + 2 wrong → active until q20 then lost `notEnough` balance kept,
    second / future / ended skip refused, review WWWSR, 31.5 s skip ok / 32.5 s timeout with skip unused, 5 parallel skips
    = one, malformed id 404.
  - Chromium UI walk at 360×640, 390×844, 1280×720: 21 / 21 each — step 7 text, no button on bet panel, button top right
    ≥ 44 px, focus on title, items + "Còn", clock running while open, Esc → focus back, skip → "Bỏ qua" + MC line + green
    answer + "Sai 0/2", closed note + both disabled, next question skip disabled, 50:50 hides 2 + MC line, popup closes at
    0 s with "Hết giờ!", no horizontal scroll, panel body 0 px overflow.
- Notes for QA (`/test-module 018`): see "Trợ giúp (V26-43)" in test-cases.md (button → item; `…/skip` API). The dev
  session `POST /api/dev/session {"role":"HV"}` reuses one HV — quit its open round between cases or create HVs via GV.
- Next: `/test-module 018` trong phiên mới (agent QA, Playwright MCP)
- Blockers / questions:
  - As before: 017 spec text for 018's button / tx kinds; official name; the hourly-reopen open question.
  - 018 entry ACs still say S22 (AC-1.1, 1.2, 1.6, 1.7, 3.6, 10.6); 019 (Giải trí, awaiting approval) replaces S22 — reword
    at 018's next spec change.
- Verify with: node .sdd/scripts/sdd.mjs run test -- packages/shared/src/quiz.test.ts

## Handoff 2026-11-04 — /module 018 (implementer)
- Status: 018 implementing, 18/18 tasks   Branch: develop @ 03fffc2 (+ T018 docs commit)
- Done this session: T001 – T018 — lean plan, tasks, test-cases.md (104 TC, 85/85 AC), shared contracts and wallet transitions
  (test-first), S25 route, wallet bet / settle, round model and deck, round engine + `/api/game/quiz` endpoints, S25 page
  (studio 3D + 2D, rules, bet, questions, 50:50, result, resume, sound, keyboard), S22 entry, purge, DESIGN.md S25.
- Evidence (this session):
  - `run test`: 1706 passed, 1 failed — `packages/shared/src/api/session.test.ts` (`sessionFailureReasonSchema`). This test was
    already modified and uncommitted in the working tree before this session (someone's test-first work on 001 session reasons);
    not touched, not caused by 018.
  - `run typecheck` clean; `run lint` 0 errors in `apps/`, `packages/`, `tests/` (the errors it prints are in the untracked
    `combine-module-test/` and `.playwright-mcp/` folders); `run build` ok; `run test:e2e` 10 passed.
  - Hermetic server walk (throwaway scripts, not saved): 52 API checks ok — validation, idempotent bet (5 × same requestId → one
    debit), ROUND_OPEN, 4 options and no key before grading, 18/20 win pays 3 × once, third wrong loses, answer at 31.8 s counts /
    32.1 s timeout, 60 min idle loss, ended-away result once, quit, foreign / malformed id 404, GV 404, purge with the HV.
    Chromium UI walk at 360×640, 390×844, 1280×720: studio = 60 % of the height, answers fit without scrolling, rules → bet →
    confirm → grading colours → 50:50 → quit → result; S22 "Đang chơi dở", resume with the MC line and server time, 2D without
    WebGL, still scene under reduced motion, keyboard-only rules and Enter-to-confirm.
- Notes for QA (`/test-module 018`):
  - Answer key for deliberate right / wrong answers: `GET /api/dev/game/quiz/current` (dev / test only).
  - Win credit while the HV is away is applied lazily on the next read (S22, S24, history, S25) and by the `quiz.settle` job;
    the dev / test scheduler is a no-op, so NFR-5's "≤ 5 s even without a device" needs the production scheduler (pending, same
    as 006). TC-060 reads `GET /api/game` after moving the clock, which settles it.
  - TC-097: after deleting the HV its session is revoked (401); check `quiz_rounds` through another route or the DB.
  - The Playwright MCP browser was busy in another session; the UI walk used the repo's Playwright directly.
- Next: `/test-module 018` trong phiên mới (agent QA, Playwright MCP)
- Blockers / questions:
  - 017 spec still lists only its own transaction types and S22 buttons (018 §10 "Needed elsewhere": 017 AC-2.1, AC-7.8, AC-8.4,
    AC-17.5, NFR-4 / NFR-5). The code already shows the 018 button and labels; the 017 spec text needs its owner's change.
  - Release conditions (spec §10): official game name (Q-1) and 016 real vocabulary before production.
  - Open from clarify: a round waiting at "Câu tiếp" never ends if the HV reopens S25 at least hourly (no answer advantage).
- Verify with: node .sdd/scripts/sdd.mjs run test -- packages/shared/src/quiz.test.ts packages/shared/src/game.test.ts apps/web/src/app/routes.test.tsx

## Handoff 2026-12-03 — V26-95 spec + test cases sync (product-analyst)
- Status: 018 draft (reopened for V26-95, re-approval pending — `sdd approve 018` by a human). No code changed.
- Done: spec.md / spec.html synced with the running code — entrance S26 → loading → lobby S27 → "Vào chơi" → S25 replaces
  S22 (US-1, AC-1.1, AC-1.2, AC-1.6, AC-1.7, AC-3.6, AC-10.6, AC-11.4, NFR-1, NFR-9); "Lịch sử xu" opened from S26
  (AC-12.1, AC-12.4); concurrent wallet operations of 021 / 023 / 024 (AC-12.3); new REQ-18 (AC-18.1 – AC-18.3: settled
  rounds and right answers reported to 023, mission notice on S25 does not touch the clock); §12 Session 2026-12-03
  (V26-95). test-cases.md: 17 cases rewritten (cite V26-95, "Chưa chạy"), TC-123 – TC-126 added → 126 cases.
- Checks: `sdd check 018` 0 errors / 0 warnings; `check-spec-html 018` ✓ 102 AC, 10 NFR; `check-spec-prototype 018` 63 strings,
  31 labels / 15 messages missing (S25 – S27 not in the prototype — spec is the reference).
- Next: human review + `sdd approve 018`; `/test-module 018` for the V26-95 cases.

## Handoff 2026-12-04 — V26-96 remove the 2D fallback

- Status: 018 `implementing` (re-approved after V26-95; tasks added for the V26-95 ACs, code-first). Not committed.
- Done: Studio `SceneState` no longer has '2d' ('loading' | '3d' | 'still'); S25 shows Scene3DError when 3D cannot run.
- Evidence: web + API tests 1972 / 1973 (only the known `packages/shared/src/api/session.test.ts`); build OK; `npm run typecheck --workspaces` 0. Repo-wide lint / `tsc -p tsconfig.json` fail only in QA scripts under `specs/*/testing/e2e` and untracked `.playwright-mcp/`, `combine-module-test/`.
- Open: spec change for V26-96 (ACs / test cases about the 2D version); QA scripts that use the 2D view must be rewritten; NG fixes per `docs/bugs/2026-12-04-qa-017-024-fix-plan.md`.
- Next: `/module 018` — fix the QA NG cases (plan above), then `/test-module 018`.

## Handoff 2026-12-04 — QA NG fixes (plan docs/bugs/2026-12-04-qa-017-024-fix-plan.md)

- Status: 018 `implementing`. Not committed.
- Done: F1 wallet (TC-102, 123); S25 balance chip "Số dư: {n} xu" (TC-027, 079); "Bạn đang có một lượt chơi chưa kết thúc." on resume (TC-073); studio stall measured over real frame gaps → "still" (TC-092).
- Evidence: `sdd run test` 2034 / 2035 (only the known `packages/shared/src/api/session.test.ts`); `npm run typecheck --workspaces` 0 errors; eslint apps + packages clean; build OK; targeted QA script replays per case (agents' scratch runs).
- Open: test cases TC-071, 088, 092 (method), 121 to rewrite; AC-11.8 wording.
- Next: spec change V26-96 + V26-97 and test-case rewrites (product-analyst / `/module 018`), QA scripts rewritten for the removed 2D view, then `/test-module 018`.

## Handoff 2026-12-04 — V26-96 / V26-97 spec change (product-analyst)

- Status: 018 `clarified` (draft → clarified, "V26-96 + V26-97 folded in"); re-approval pending — `sdd approve 018` by a human. No code changed, no commit.
- Spec (code is the reference): AC-14.3 removed (kept as "bỏ 2026-12-04, V26-96" → error screen); AC-14.5 clarified (average < 20 fps over 5 s of running time from real frame gaps, 2 s warm-up / hidden tab / ≥ 5 s gaps excluded, stays 3D); new AC-14.6 (skeleton + "Không tải được hình 3D" + explanation + "Về trang chủ", no 2D, no retry), AC-14.7 (→ S01), AC-14.8 (round kept as if away; opening S25 without WebGL is not an action); AC-11.8 clarified + new AC-11.10 (requests not carried out — late answer / lifeline for a timed-out question, "Câu tiếp" before grading, device timeout — do not reset the 60 min mark); new AC-11.9 (resume notice above the question bar until "Câu tiếp"), AC-12.7 ("Số dư: {n} xu" in the counters row). US-6, NFR-7, REQ-14 title, §1, §8 – §12 updated; §12 Session 2026-12-04 (V26-96, V26-97). V26-97 Q1 – Q6 have nothing for 018. spec.html mirrored.
- test-cases.md: rewritten TC-071, TC-121 (real actions within 30 s), TC-092 (CDP CPU throttling), TC-088 (pinyin `zh-Latn-pinyin`), TC-089, TC-090 (2D → error screen); new TC-127 – TC-131 → 131 cases (11 "Chưa chạy"). tasks.md: T025, T026 `[x]` (code-first).
- Checks: `check-spec-html 018` ✓ 108 AC, 10 NFR; `sdd check 018` 0 errors; `sdd trace 018` — no "has no task" gap; "has no test" for AC-11.9, 11.10, 12.7, 14.6 – 14.8 until QA saves scripts.
- Next: human `sdd approve 018`; `/test-module 018` (rewrite old scripts TC-071, 088, 089, 090, 092, 121; script TC-127 – TC-131).

## Handoff 2026-12-05 — V26-99 spec change (product-analyst)

- Status: 018 `clarified` (draft → clarified, "V26-99 folded in"); re-approval pending — `sdd approve 018` by a human. No code changed, no commit.
- Spec (code is the reference — `features/quiz`, `chibi/adaptive-quality.ts`, `chibi/context-guard.ts`, `lib/load-with-retry.ts`, `village/Scene3DError.tsx`, `lib/client-events.ts`): AC-14.5 rewritten (slow device → adaptive quality: render resolution, then the decoration frame rate ≥ 20 fps; smoothed frame time > 25 ms for 3 s steps down, 10 s of < 20 ms frames steps up; the studio keeps moving; "still" only under reduced motion — AC-14.4 unchanged); AC-14.6 rewritten (error screen only when recovery fails); new AC-14.9 (each showing reported once via client events: S25, reason noWebGL / chunk / contextLost / init, short device class, no PII), AC-14.10 (context lost and back within 3 s → studio redrawn, round / panel / clock untouched, panel usable meanwhile), AC-14.11 (chunk retried after 0,5 s / 1,5 s, then one page reload per tab session, then the error screen). NFR-1 (3D ready ≤ 2 s mid / ≤ 3,5 s low / ≤ 1 s desktop), NFR-3 (fps ≥ 55 / p5 ≥ 45 mid, ≥ 30 / ≥ 25 low, 60 / ≥ 55 desktop, 0 frames > 100 ms, long tasks ≤ 200 / 300 / 100 ms, `sdd run perf`) rewritten; NFR-11 new (context restore / chunk retry reliability, error logging). US-6, §1, §2, §8 – §12 updated; §12 Session 2026-12-05 (V26-99). No AC removed, none renumbered. S25 has no backdrop blur — no AC changed for it. spec.html mirrored.
- Known gaps (kept as targets, §12): longest main-thread task on S25 0,36 s (mid, budget 0,2 s) and 0,42 s (low, budget 0,3 s; 0,8 s warm); desktop and S25 context recovery not in the perf suite; emulation only, no real device.
- test-cases.md: rewritten TC-090 (error only after 3 s, `contextLost`), TC-092 (`scene` stays "3d", `quality` rises then falls), TC-098 / TC-100 (V26-99 budgets, perf suite), TC-127 (retries + one reload before the error, `chunk`); new TC-132 (context restore), TC-133 (chunk retry succeeds), TC-134 (stale chunk → one reload, round resumed), TC-135 (error logging) → 135 cases (17 "Chưa chạy"). Script cells of TC-090, TC-092, TC-098 emptied (old scripts check the old behaviour). tasks.md: T027 `[x]` (code-first V26-99).
- Checks: `check-spec-html 018` ✓ 111 AC, 11 NFR; `sdd check 018` 0 errors / 0 warnings; `sdd trace 018` — no "has no task" gap; "has no test" for AC-11.9, 11.10, 12.7, 14.6 – 14.11 until QA saves scripts.
- Next: human `sdd approve 018`; `/test-module 018` (script TC-090, 092, 098, 127, 132 – 135 and the V26-96 cases); `node .sdd/scripts/sdd.mjs run perf` for TC-100.

## Handoff 2026-12-05 — QA regression (/test-module 018, run 2026-12-05-1801)

- Status: 018 stays `implementing` (verdict FAIL). No app code changed, no commit.
- Done: full regression — 126/132 E2E / API Pass, 5 Fail, 1 Bị chặn, 3 Thủ công; report `testing/runs/2026-12-05-1801/report.md`. Green again: TC-027, 079, 073, 102, 123 (F1), 071, 121, 104 (log step, server with LOG_LEVEL=info). Scripts written / rewritten: TC-071, 088, 089, 090, 092, 098, 121, 127 – 135 (+ `testing/e2e/ctx.ts`); script fixes without changing expectations: TC-102, TC-113, TC-104. `sdd trace 018`: Gaps none.
- Open (Fail): TC-127, TC-133, TC-134 — the route prefetch of the 3D chunk (`apps/web/src/app/screen-pages.ts` `withScene`) fetches `studio-scene` outside `sharedImport` / `importWithRetry` → 4 requests instead of 3 and shifted retry timing (known, also reported by 017; another session edited screen-pages.ts / Studio.tsx / load-with-retry.ts at 18:01 – 18:02 to route the prefetch through sharedImport — not built, not in this run: rebuild and replay); TC-092 — under CPU 30× the visible countdown lags 1,3 – 2,7 s behind the server (quality adaptation itself passes; host was loaded, re-check on an idle machine); TC-098 — S25 studio first frame ~5,0 – 5,4 s on the low profile (budget 3,5 s), mid ~2,0 s idle / 2,6 s loaded; note the perf summary "3D ready" of S25 measures `[data-quiz-state]`, not the studio. Bị chặn: TC-097 (no way to read a deleted HV's rounds).
- Next: `/module 018` — sửa TC-127, TC-133, TC-134 (prefetch through `sharedImport`), TC-092, TC-098; then `/test-module 018` (replay those + TC-097 once a dev read-by-userId exists).

## Handoff 2026-12-08 — QA chạy lại có chọn lọc 2026-12-08-1233 (/test-module 018)

- Status: 018 stays `implementing` (verdict FAIL). No app code changed, no commit.
- Done: replayed TC-127, TC-133, TC-134, TC-097, TC-104, TC-084, TC-085 → Pass; TC-092 → Fail (2 runs). Scripts: TC-097 rewritten for the 2026-12-08 test case
  (`GET /api/dev/game/student-data/{old id}` with the GV session); TC-084 / TC-085 typed cast for `window.__quizSound` (`npx tsc -p specs/tsconfig.json`
  clean for 018). Module tally: **130/132 E2E / API Pass, 2 Fail (TC-092, TC-098), 0 Bị chặn, 3 Thủ công**.
  Report: [testing/runs/2026-12-08-1233/report.md](testing/runs/2026-12-08-1233/report.md). `sdd trace 018`: Gaps none.
- Open: TC-092 — under CPU 30× the visible countdown lags the server by 1.01 s (run 1) / 2.33 s (run 2) and in run 2 `quality` never left 0 in 15 s of slowness
  (host CPU 64 – 100 %, ~20 other QA servers running); TC-098 — S25 studio on the low profile ~5 s (budget 3.5 s, harness 2026-12-05).
- Next: `/module 018` — sửa TC-092 (đồng hồ không phụ thuộc lượt render; hạ chất lượng nhanh hơn khi fps rất thấp), TC-098; rồi `/test-module 018 TC-092 TC-098` trên máy rảnh.

## Handoff 2026-12-08 — tối ưu hiệu năng S25 + đồng hồ (kế hoạch perf 6 – 7; TC-098, TC-092)

- Status: không đổi trạng thái; chưa build, chưa đo (QA 019 đang dùng chung dist); không commit. Không sửa spec, test case, script QA hay ngân sách.
- Done: `studio-scene.ts` — ảnh bảng tên lên GPU trong tác vụ riêng trước khung đầu. Đồng hồ (NFR-4): `quiz-store.ts` ghi thời điểm câu trả lời của hệ thống tới **trước** khi parse (`arrived()`), `QuestionPanel.tsx` `useSecondsLeft` cập nhật đúng lúc sang giây mới (1 lần/giây thay vì 5) — bảng câu hỏi render ít hơn khi CPU chậm.
- Checked: tsc 0, eslint/prettier sạch, Vitest web 361/361.
- Next: build → `run perf` S25 + đo lại TC-092 (độ lệch ≤ 1 s khi CPU chậm 30×); phát lại 018.

## Handoff 2026-12-09 — QA phát lại toàn module 2026-12-09-0208-replay (/test-module 018)

- Status: `implementing` (Verdict FAIL — không đổi). Không commit. Branch: feat/024-temple-prayers-and-offerings
- Done: phát lại 132 script trên bản build 23:57 (server riêng :4261, `LOG_LEVEL=info`) — **130/132 E2E / API Pass**. Kết quả:
  [testing/runs/2026-12-09-0208-replay/results.json](testing/runs/2026-12-09-0208-replay/results.json). Script sửa: TC-128 (bù thời gian
  thật trôi giữa các bước của đồng hồ dev — kỳ vọng không đổi). TC-123, TC-132 đạt khi chạy lại một lần (thời gian).
- Còn lại (hiệu năng, đã biết): TC-092 (CPU 30×, đồng hồ lệch tối đa 1,229 s > 1 s — từ khi đồng hồ cập nhật mỗi giây, một khoảng cập
  nhật chậm vượt 1 s), TC-098 (mid "Thể lệ" 2,97 s / 3D 3,63 s; low 4,77 / 6,64 s) — đo lại bằng `sdd run perf` trên máy riêng.
- Next: `/module 018` — TC-092, TC-098 (hiệu năng).
