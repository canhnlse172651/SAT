# Progress — 023 Nhiệm vụ hằng ngày

## Handoff 2026-12-02 — V26-89 three fixed mission slots, no endless repeats, chat-style panel (implementer)

- Status: 023 implementing; owner change coded first, logged in decisions.md (V26-89) — **spec 023 not updated yet**
  (§7 pool, REQ-2 / NFR-5, REQ-6 / REQ-7 look); prototype not updated. Not committed.
- Done: `@sat/shared` missions.ts — slots Chủ đề (+50) / Hoạt động (+40) / Trò chơi (+30), new pool `topic@<topic>` (9),
  `temple` / `temple-pray`, `lucky`, `run-1`, `quiz-1`; old pool kept readable with its old rewards; `pickMissions(e,
  randomInt, history)` → deck of topics (`topicBag`) + no 3 days in a row for slots 2 / 3; events `prayer`, `offering`,
  `lucky`, `quizRound`. API: `daily_missions.topicBag`, history from the 2 latest days; TempleService / LuckyService /
  QuizService.settle record the events. Web: MissionsPanel / DailyBox rewritten (chat look, "Chỉ đường"-style rows),
  MissionNotice on S32 and S28, `check()` after prayer / offering / purchase. missions.test.ts rewritten for the pool
  and the pick (deck: 200 rounds of 9 all distinct, never twice in a row; slots 2 / 3 never 3 in a row).
- Checked: typecheck + eslint clean; shared missions 24/24; full suite 1976 passed / 2 failed — `session.test.ts`
  (unrelated, known) and `routes.test.tsx` 401 case (flaky under load: 64/64 twice alone); build OK; headless 1440 × 900 and
  390 × 844: daily box + panel in the dark style, a new HV with 0 xu drew topic / "Cầu nguyện ở Chùa" / runner; a prayer
  (POST /api/temple/prayers) set "Cầu nguyện ở Chùa" to 1/1 Hoàn thành; no console errors.
- Open: spec change for V26-89 (023, with 018 / 021 / 024 wording); QA test cases of 023 to rewrite for the new pool.
- Verify with: node .sdd/scripts/sdd.mjs run test -- packages/shared/src/missions.test.ts

## Handoff 2026-11-30 — QA chạy lại 2026-11-30-1604 (một phần, sau 68be513)

- Status: implementing (không chuyển verified — lần chạy một phần).
- Done: TC-105 Pass (server log riêng cổng 4185, `LOG_LEVEL=info`): `missions.progress` ghi chặng Sân bay được tính 1/4 … 4/4 và chặng Ga tàu
  `counted: false`, `reason: "otherTopic"`. Mọi ca TC-095 – TC-105 hiện Pass. Kết quả `testing/runs/2026-11-30-1604/results.json`, QA trong
  `verification.md`.
- Next: `/test-module 023` toàn bộ (TC-001 – TC-094 chưa chạy).
- Blockers / questions: none.

## Handoff 2026-11-30 — QA run 2026-11-30-1500 (một phần: TC-095 – TC-105)

- Status: implementing (không chuyển verified — lần chạy một phần).
- Done: 11 ca chạy (script `testing/e2e/TC-095 … TC-105.spec.ts`): 10 Pass, 1 Fail. Kết quả `testing/runs/2026-11-30-1500/results.json`,
  QA trong `verification.md`.
- Next: `/module 023` — sửa TC-105: dòng `missions.progress` cần cho biết chặng được tính / không được tính cho "Hoàn thành chủ đề
  {X}" (tiến độ a/b) và lý do khi không tính (ví dụ chặng Ga tàu với nhiệm vụ Sân bay); hiện chỉ có `event: "stage"` + `completed`.
  Sau đó `/test-module 023` toàn bộ.
- Blockers / questions: none.

## Handoff 2026-11-30 — 023 spec V26-62 – V26-64 + test cases (implementer)

- Status: 023 clarified (spec change 1558387; owner re-approval pending: `node .sdd/scripts/sdd.mjs approve 023 --by "canh"`)   Branch: develop
- Done: T019 recorded (8-topic Vừa mission, #11 never drawn, "Đi tới" Ga tàu / Sân bay — code of eda702d … 1e67230); T020
  test-cases.md: 105 TC (19 rewritten, TC-098 – TC-105 new), 73 / 73 AC + 10 NFR with an E2E or API case; shared test
  `missions.test.ts` tightened to NFR-5 (1 000 × 17 draws, every combination 850 – 1 150; 8 000 picks with #7, every
  topic 850 – 1 150) — 22 / 22 passed this session.
- Next: owner re-approves; `/test-module 023` trong phiên mới (agent QA, Playwright MCP).
- Verify with: node .sdd/scripts/sdd.mjs run test -- packages/shared/src/missions.test.ts

## Handoff 2026-11-17 — /module 023 (implementer)

- Status: 023 implementing, 17/17 tasks   Branch: develop
- Done this session (spec V26-56 approved by canh 2026-11-17): lean plan, 17 tasks, test-cases.md (94 TC, 70 / 70 AC with
  E2E / API, 6 manual), analysis PASS, then
  - T001 (test-first) `@sat/shared` `missions.ts`: the 11 missions of §7, valid combinations (31 / 20 / 6), uniform pick,
    progress (capped, never down), bridge / gazebo zones, badge, countdown, claim transition on the 017 wallet (claim id =
    ledger `_id` + wallet marker, includes the mission id), schemas, texts; `CoinTxKind` + `mission`, `missionBonus`.
  - T002 – T009 `apps/api/src/modules/missions/` (global, imports no feature module): `GET /api/missions/today` (picks on first
    need with eligibility: vocabulary ≥ 10 / ≥ 20, balance ≥ 10), `POST …/events` (place / tryOn, counted only for the day's
    missions), `POST …/claims` (day checked at receipt → 409 `MISSION_DAY_OVER` with the new day; not done → 409
    `MISSION_NOT_DONE`; one wallet CAS = credit + ledger row + claim id → resend / second device = `already`), `POST …/seen`;
    `record()` hooks in 017 runs (ended run), 018 answers (graded right), 022 situations and restaurant segments (newly
    recorded only); `daily_missions` purged with the HV; dev `POST /api/dev/missions` (preset ids / progress / flags).
  - T010 – T016 web `features/missions/`: S26 "Nhiệm vụ" button (glass, 2D opaque) with badge, daily box after 020's rules
    box / invitation / "Lịch sử xu", panel (beside the map buttons; phones full width under the button), claims, midnight
    switch, "Đi tới" (3D: `guideTo` / new `guideToItem`, nothing opens; 2D: card focus or place recorded), arrival watch on
    the 3D map; completion notice on S23, S24, S25, S26, S30, S31 after each activity; "Lịch sử xu" labels.
- Evidence (this session): `missions.test.ts` 16 green (incl. the 31 000-pick fairness test); typecheck 0; lint clean except
  the untracked `.playwright-mcp/`, `combine-module-test/` (pre-existing); full `run test` (Node 20 shim) 1893 passed, 1 failed
  = `packages/shared/src/api/session.test.ts` (another session's uncommitted change, failing before); `run test:e2e` 10 passed.
  Scratch walks on the hermetic server: API ALL PASS (GV 404, anonymous 401, 8 new HVs → valid sets, ≥ 3 combinations, no
  `quiz-5` at 0 xu, same set on re-read, NFR-6 refusals, place / situation / segment / quiz hooks, resend not counted, two
  claims at once → claimed + already, bonus before the others, total 170, 4 ledger rows, runner cap untouched, day over →
  409 + message + new day, box flag); UI ALL PASS at 390×844, 1280×800 and 360×640 (rules box first, box text, focus, "Để
  sau", badge dot / "1", no box after reload, panel text and row names, size, Esc, "Chỉ đường" ↔ panel, tap outside sets no
  target, "Đi tới" bridge → arrival notice in < 1 s, notice gone after 6 s, claim → "+30 xu đã được cộng vào ví." + balance,
  history line, S24 3rd item notice, 2D gazebo "Bạn đã tới Chòi nghỉ mát.", 2D street → "Khách sạn" card focused). NFR-8
  fit: 390×844, 1024×768, 1920×1080 show 3 rows + bonus + "Làm mới sau" without scrolling (360×640 scrolls inside).
- Fixed on the way: claim ids keyed by slot only showed a re-preset mission as "Đã nhận" → the mission id is part of the id;
  the S31 notice placed before the bar remounted the bar when loading ended (title focus lost, routes test) → after the bar.
- Not walked by me: the runner hook end to end in the browser (TC-012, TC-058) — the API hook is in `RunsService.settle`.
- Notes for QA: "Dữ liệu và tài khoản dùng chung" lists the dev preset, mission ids, selectors, `[data-village]` and the
  panel position (phones cover the map buttons → TC-041 at 1280 px). New HVs see 020's rules box first.
- Notes for the owner: §10 wording impacts on 019 / 017 / 020 / 018 / 021 are unchanged; the device-reported missions (#1 – #3)
  stay a ≤ 30 xu / day risk as accepted in the spec.
- Next: `/test-module 023` trong phiên mới (agent QA, Playwright MCP).
- Blockers / questions: none.
- Verify with: node .sdd/scripts/sdd.mjs run test -- packages/shared/src/missions.test.ts

## Handoff 2026-12-03 — V26-95 spec + test cases sync for V26-89 (product-analyst)

- Status: 023 draft (reopened V26-95; owner re-approval needed: `node .sdd/scripts/sdd.mjs approve 023 --by "canh"` after
  `/sdd-clarify` → clarified). Not committed.
- Done: spec.md — §1 update callout; REQ-2 rewritten for the 3 groups "Chủ đề" +50 / "Hoạt động" +40 / "Trò chơi" +30
  (AC-2.1, AC-2.2, AC-2.3, AC-2.6 changed in place; new AC-2.7 topic deck, AC-2.8 no 3 mission days in a row); AC-3.3, AC-3.6,
  AC-3.7 changed, new AC-3.8 (024 prayer / offering, 021 purchase, 018 round ended); AC-5.1, AC-6.1, AC-6.2, AC-7.1, AC-11.3,
  AC-12.1 (+S28, S32), AC-13.1, AC-13.2, AC-13.5, AC-13.6, AC-15.3 changed; new AC-5.7, AC-7.5 (020 chat look, "Chỉ đường"
  rows); NFR-5 replaced (deck / no-repeat, eligibility), NFR-6, NFR-7, NFR-9, NFR-10 amended; §7 new table "Kho nhiệm vụ
  (V26-89)" (#12 – #16 + #4), old table kept as "trước V26-89"; §8, §9, §10, §11, §12 Session 2026-12-03 (V26-95). No AC
  withdrawn or renumbered. spec.html mirrored (78 AC, 10 NFR). test-cases.md: 114 TC (58 rewritten → "Chưa chạy", 9 new TC-106 – TC-114; 2 Pass, 106 Chưa chạy, 6 Thủ công),
  legacy-pool cases kept as AC-3.7 cases with dev presets.
- Next: owner review of the §12 V26-95 assumptions ("ngày trước" = the HV's latest mission day; legacy picks shown with the
  new group labels) → `/sdd-clarify 023` / approve; `/test-module 023` (scripts TC-095 – TC-105 must be re-recorded).
- Blockers / questions: prototype not updated for V26-89 (see check-spec-prototype output in the V26-95 report).
- Verify with: node .sdd/scripts/sdd.mjs check 023 && node scripts/check-spec-html.mjs 023

## Handoff 2026-12-04 — V26-96 remove the 2D fallback

- Status: 023 `implementing` (re-approved after V26-95; tasks added for the V26-95 ACs, code-first). Not committed.
- Done: MissionsLayer `mode` prop and the 2D-only arrival text removed.
- Evidence: web + API tests 1972 / 1973 (only the known `packages/shared/src/api/session.test.ts`); build OK; `npm run typecheck --workspaces` 0. Repo-wide lint / `tsc -p tsconfig.json` fail only in QA scripts under `specs/*/testing/e2e` and untracked `.playwright-mcp/`, `combine-module-test/`.
- Open: spec change for V26-96 (ACs / test cases about the 2D version); QA scripts that use the 2D view must be rewritten; NG fixes per `docs/bugs/2026-12-04-qa-017-024-fix-plan.md`.
- Next: `/module 023` — fix the QA NG cases (plan above), then `/test-module 023`.

## Handoff 2026-12-04 — QA NG fixes (plan docs/bugs/2026-12-04-qa-017-024-fix-plan.md)

- Status: 023 `implementing`. Not committed.
- Done: panel reloads on open (TC-036); "Nhiệm vụ" usable over the player list (TC-040, portal layer); focus kept after "Nhận thưởng" (TC-075); "Hoàn thành" ≥ 4.5:1 (TC-086, 112); compact panel (TC-087); F1 wallet (TC-055); `return-to.ts` (TC-004).
- Evidence: `sdd run test` 2034 / 2035 (only the known `packages/shared/src/api/session.test.ts`); `npm run typecheck --workspaces` 0 errors; eslint apps + packages clean; build OK; targeted QA script replays per case (agents' scratch runs).
- Open: TC-086 script uses `noWebGL` (2D); TC-072 per V26-97; cleaner TC-040 fix would be a non-modal player list in 020.
- Next: spec change V26-96 + V26-97 and test-case rewrites (product-analyst / `/module 023`), QA scripts rewritten for the removed 2D view, then `/test-module 023`.

## Handoff 2026-12-04 — V26-96 / V26-97 spec change (product-analyst)

- Status: 023 `clarified` (from `draft`, reason "V26-96 + V26-97 folded in"); owner re-approval needed (`sdd approve 023`). Not committed.
- Done: spec.md — §1 callout 2026-12-04; 2D removed without renumbering: AC-4.2 (no opaque 2D button), AC-5.7 / AC-7.1 (no "trên bản 2D"), AC-13.5 rewritten ("Đi tới" only on the 3D map, never a card focus), AC-13.6 rewritten (bridge / gazebo counted only on arrival, never on "Đi tới"); new AC-4.6 (nothing of 023 on S26's "Không tải được hình 3D" screen, box not marked seen, shown next time); behaviour of the QA fixes recorded: AC-6.3 (reload on every panel open), AC-7.1 (420 ± 1 px from 1024 px), AC-7.3 ("Nhiệm vụ" usable over "Người chơi online"), AC-7.5 ("Hoàn thành" ≥ 4,5:1 over white / black), new AC-15.6 (focus after "Nhận thưởng"); V26-97 Q6: NFR-6 + AC-14.3 note (unknown claim field → invalid data, not A05); §7 #4 description without "(3D hoặc Chế độ đơn giản)", #1 – #3 / UI-strings 2D parts marked removed; §3, §4 US-6 / US-8, §8 (4 new edge cases), §9, §10, §11, §12 Session 2026-12-04. spec.html mirrored (80 AC, 10 NFR). test-cases.md: 18 rows rewritten → "Chưa chạy" (TC-012, 018, 020, 023, 035, 036, 038, 040, 058, 068, 069, 072, 075, 086, 087, 101, 111, 112); Tóm tắt 114 = 88 Pass / 2 Fail / 18 Chưa chạy / 6 Thủ công; header notes without 2D / `data-mode`. tasks.md: T023 (2D removal, AC-4.2, 4.6, 13.5, 13.6) and T024 (QA fixes, AC-6.3, 7.1, 7.3, 7.5, 15.6) added as todo — both already built code-first, `/module 023` confirms and marks them; T025 (todo) — the shipped description of `run-1` still says "(3D hoặc Chế độ đơn giản)" (TC-035 will fail until fixed).
- Evidence: `node scripts/check-spec-html.mjs 023` → ✓ 80 AC, 10 NFR; `node .sdd/scripts/sdd.mjs check 023` → 0 error(s), 0 warning(s); `sdd trace 023` gaps only "AC-4.6 / AC-15.6 has no test citing …" (QA scripts not yet recorded), no "has no task".
- Next: owner review of §12 Session 2026-12-04 (Q6 is an assumption) → `sdd approve 023`; `/module 023` (T023 – T025); `/test-module 023` re-records every script using `noWebGL` / `simpleRun` / 2D.
- Blockers / questions: none blocking.
- Verify with: node .sdd/scripts/sdd.mjs check 023 && node scripts/check-spec-html.mjs 023

## Handoff 2026-12-05 — V26-99 spec change (product-analyst)

- Status: 023 `clarified` (from `draft`, reason "V26-99 folded in"); owner re-approval needed (`sdd approve 023`). Not committed.
- Done: spec.md — §1 callout 2026-12-05; changed in place (no renumbering, nothing removed): AC-4.2 (water drop = pre-tinted fill ≤ 70 %, no blur), AC-5.7 / AC-7.1 (65 – 75 % pre-tinted fill, no "độ nhòe nhẹ 2 – 6 px", contrast rules kept, ≥ 95 % under reduced transparency / contrast), AC-4.6 (only when 019's recovery fails), AC-13.4 (only reduced motion places the chibi; slow devices walk — no "still" mode); new AC-4.7 (lost 3D context restored within 3 s: button, badge, open box / panel, focus and a running "Đi tới" continue), AC-4.8 (3D chunk retry / one page reload: no box over the loading screen, box not marked seen); new NFR-11 (V26-99 budgets for S26 with missions, `sdd run perf` `mid` / `low`); §3, §8 (3 new edge cases, the FPS "still" line struck), §10 (dependencies + known gaps with the 2026-12-05 numbers), §11, §12 Session 2026-12-05 (8 assumptions). spec.html mirrored (82 AC, 11 NFR). test-cases.md: TC-023, TC-038, TC-111 rewritten (no blur; Script cell emptied for TC-038, TC-111 — old scripts assert `blur(2 – 6 px)`); new TC-115 (AC-13.4 slow device walks), TC-116 (AC-4.7 context lose → restore), TC-117 (AC-4.6 context not restored → error screen, box not seen, `client-events`), TC-118 (AC-4.8 chunk retry + one reload), TC-119 (NFR-11 perf); Tóm tắt 119 = 88 Pass / 2 Fail / 23 Chưa chạy / 6 Thủ công. tasks.md: T026 `[x]` (code done 2026-12-04 / 12-05).
- Known gaps (budgets kept as targets): S26 `mid` cold ready 4,3 s (≤ 3 s), 3 frames > 100 ms (0), longest task 0,25 s (≤ 0,2 s), heap +4,6 MB (≤ 2 MB); `low` ready 9,1 s (≤ 5 s), 6 frames > 100 ms, longest task 0,44 s (≤ 0,3 s) — `docs/perf/runs/2026-12-05-1443-mid`, `…-1451-low`.
- Evidence: `node scripts/check-spec-html.mjs 023` → ✓ 82 AC, 11 NFR; `node .sdd/scripts/sdd.mjs check 023` → 0 error(s), 0 warning(s); `sdd trace 023` gaps only "AC-4.6 / AC-4.7 / AC-4.8 / AC-15.6 has no test citing …" (QA scripts not yet recorded), no "has no task".
- Next: owner review of §12 Session 2026-12-05 (budgets are the plan's proposal, emulation only) → `sdd approve 023`; `/test-module 023` records TC-023, TC-038, TC-111, TC-115 – TC-119 (and the V26-96 rewrites still pending).
- Blockers / questions: none blocking.
- Verify with: node .sdd/scripts/sdd.mjs check 023 && node scripts/check-spec-html.mjs 023

## Handoff 2026-12-08 — QA run 2026-12-08-1226 (/test-module 023)

- Status: 023 `implementing` (not verified: 4 E2E Fail). Not committed.
- Done: full QA run with saved Playwright scripts (server 4223, no MCP): **109 / 113 Pass**, 6 Thủ công not run. Scripts rewritten for
  V26-96 / V26-97 / V26-99, new TC-115 – TC-119; earlier NG cases TC-004, TC-036, TC-055, TC-075, TC-087, TC-112 now Pass.
- Open (code): TC-040 — with "Người chơi online" open, Tab never reaches "Nhiệm vụ" (focus trapped in the list; pointer works);
  TC-072 — unknown path `POST /api/missions/x` answers 404 with "Cannot POST /api/missions/x" instead of the A05 sentence;
  TC-086 — box bonus line "Hoàn thành cả 3 nhiệm vụ: +50 xu" (`--chat-mine` green) 4.42:1 over a white map (< 4.5).
- Open (perf): TC-119 / NFR-11 — S26 budgets missed in `docs/perf/runs/2026-12-05-1443-mid` / `…-1451-low` (ready, long frames, long task,
  heap); panel open / close ×10 not measured.
- Evidence: `specs/023-daily-missions/testing/runs/2026-12-08-1226/report.md`, `results.json`; `sdd trace 023` 82 / 82 AC, no gaps.
- Next: `/module 023` — fix TC-040, TC-072, TC-086 (and the S26 perf budgets per `docs/perf/2026-12-04-giai-tri-performance-plan.md`),
  then replay `node .sdd/scripts/sdd.mjs run test:modules -- 023 TC-040` (one TC at a time on Windows) and `/test-module 023`.
- Verify with: node .sdd/scripts/sdd.mjs run test:modules -- 023 TC-072

## Handoff 2026-12-08 — QA chạy lại 2026-12-08-1730-rerun (/test-module 023 TC-040 TC-072 TC-086)

- Status: 023 `implementing` (không đổi). Không sửa code, spec hay tasks.md; không đổi trạng thái module; không commit. Server hermetic riêng cổng 4230 (`LOG_LEVEL=info`), bản build sau các bản sửa (không build lại), script Playwright đã lưu (không MCP).
- Done: **TC-040, TC-072, TC-086 Pass** (Tab + Enter tới "Nhiệm vụ" khi danh sách "Người chơi online" mở; 404 với câu A05; dòng thưởng 7,77 : 1 trên bản đồ trắng, axe 0 lỗi). Script không đổi.
  Tổng module: **112/113 E2E / API Pass, 1 Fail (TC-119 — hiệu năng), 6 Thủ công**. Trace: Gaps None. Báo cáo: [testing/runs/2026-12-08-1730-rerun/report.md](testing/runs/2026-12-08-1730-rerun/report.md).
- Open: TC-119 / NFR-11 (ngân sách S26).
- Verify with: node .sdd/scripts/sdd.mjs run test:modules -- 023 TC-040

## Handoff 2026-12-08 — QA chạy lại toàn bộ 2026-12-08-1659-replay (hồi quy, /test-module 023)

- Status: 023 không đổi. Không sửa code, spec hay tasks.md; không commit. Server hermetic riêng cổng 4262 (`LOG_LEVEL=info`), bản build sẵn có, script Playwright đã lưu (không MCP).
- Done: **112/113 E2E / API Pass**, 1 Fail (TC-119 — ngân sách hiệu năng S26, đã biết), 6 Thủ công. Không hồi quy do các thay đổi bản đồ S26; không sửa script. Trace: 82/82 AC, Gaps None. Báo cáo: [testing/runs/2026-12-08-1659-replay/report.md](testing/runs/2026-12-08-1659-replay/report.md).
- Open: NFR-11 (S26 sẵn sàng, khung > 100 ms, tác vụ dài, heap) — cần lượt perf mới trên máy rảnh.
- Next: `/module 023` — hiệu năng TC-119 (hoặc đo lại bằng `sdd run perf` rồi trỏ `RUNS` của script TC-119 tới lượt mới).
- Verify with: node .sdd/scripts/sdd.mjs run test:modules -- 023 TC-119
