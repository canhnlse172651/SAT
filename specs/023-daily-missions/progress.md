# Progress — 023 Nhiệm vụ hằng ngày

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
