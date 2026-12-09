# Progress — 022 Giao tiếp hằng ngày

## Handoff 2026-12-02 — V26-88 fewer lamps by the restaurant's bamboo (implementer)

- Status: 022 implementing; owner change coded, logged in decisions.md (V26-88) — spec not updated. Not committed.
- Done: `city.ts` — the restaurant layout has no lamps any more; `FURNITURE` skips sidewalk lamps within 3.8 m of its
  bamboo planters. Checked from the built `@sat/shared`: no lamp within 5 m of either planter.
- Checked: eslint clean; full suite 1975 passed / 1 failed (`packages/shared/src/api/session.test.ts`, unrelated); build
  OK; headless screenshot of the restaurant — no lamp posts by the bamboo, no console errors.
- Verify with: node .sdd/scripts/sdd.mjs run test -- packages/shared/src/city.test.ts

## Handoff 2026-12-02 — V26-87 Nhà hàng faces the town's centre (implementer)

- Status: 022 implementing; owner change coded first, logged in decisions.md (V26-87) — **specs 019 / 022 §7 not updated
  yet**. Not committed.   Branch: feat/024-temple-prayers-and-offerings
- Done: `city.ts` `LANDMARK_TURNS.conv1 = 1` (front east, to the park); `city-landmarks.ts` draws the restaurant and every
  topic forecourt from `SOUTH_PLANS` (the turned group places them); `city-scene.ts` `doorFacing` / start facing follow
  the plan's `ry`. `city.test.ts`: V26-81 test allows the restaurant east + new V26-87 test (door east of the building,
  walkable, path to the spawn).
- Checked: typecheck + eslint clean; shared city 48/48; full suite 1975 passed / 1 failed
  (`packages/shared/src/api/session.test.ts`, unrelated); build OK; headless 1440 × 900 "Chỉ đường" → "Nhà hàng": the chibi
  stops at (−31.05, −18.5) facing the door (west), building / wing / terrace turned, no console errors.
- Open: spec change for V26-87; QA cases on the restaurant's door / forecourt to re-run.
- Verify with: node .sdd/scripts/sdd.mjs run test -- packages/shared/src/city.test.ts

## Handoff 2026-11-30 — QA chạy lại 2026-11-30-1604 (một phần, sau edca58d / 68be513 / 0a92dd4)

- Status: implementing (không chuyển verified — lần chạy một phần).
- Done: 8 / 8 Pass — TC-193, TC-194, TC-198, TC-199, TC-200, TC-216, TC-223, TC-227 (Chromium, Firefox, WebKit trên http://127.0.0.1:4173).
  Kết quả mong đợi của TC-193 / TC-223 (AC-1.5: `/san-bay/1` → A05), TC-194 (AC-11.13: 5 chặng Khách sạn) và TC-198 (AC-14.4 + §7 "Khách sạn —
  đổi khu vực": phòng 816, vali trên giá) sửa theo spec, script ghi lại. Mọi ca TC-192 – TC-228 hiện Pass. Kết quả
  `testing/runs/2026-11-30-1604/results.json`, QA trong `verification.md`.
- Next: `/module 022` (tuỳ chọn) — phòng 816 khi mở lại ở chặng 2: nhãn "Bạn" và tên "Nhân viên buồng phòng" còn chồng 39 × 8 px; 2D sảnh:
  dấu chỉ "Nói chuyện" che tên "Lễ tân". Chủ dự án / product-analyst: bong bóng cuối của nhân viên buồng phòng còn sau đoạn nối chặng 2 khi
  người đó đã rời phòng (AC-17.2 vs AC-17.1 / AC-17.3). Sau đó `/test-module 022` toàn bộ (TC-001 – TC-191 chưa chạy).
- Blockers / questions: câu hỏi bong bóng ở trên.

## Handoff 2026-11-30 — QA run 2026-11-30-1411 (một phần: TC-192 – TC-228)

- Status: implementing (không chuyển verified — lần chạy một phần).
- Done: 37 ca chạy (Playwright MCP + script `testing/e2e/TC-192 … TC-228.spec.ts`): 32 Pass, 4 Fail, 1 Bị chặn. Kết quả
  `testing/runs/2026-11-30-1411/results.json`, QA trong `verification.md`.
- Next: `/module 022` — sửa TC-193 / TC-223 (`/giai-tri/giao-tiep/san-bay/1` → A05; chủ dự án chọn: S31 hay sửa hai TC theo AC-1.5),
  TC-198 (mở lại sau chặng 1: nhân vật trong phòng 816, TC mong ở thang máy + lễ tân — chủ dự án quyết), TC-194 (kết quả mong đợi còn
  thứ tự 3 chặng — sửa test case); xem quan sát O1 – O4 (tên người gọi lơ lửng ở 2D sảnh, bong bóng chặng trước sau khi đổi khu, lỗi
  `SpeechSynthesisUtterance.voice` làm kẹt `walking`, tên chồng nhau). TC-227 WebKit cần server https hoặc không gửi
  `upgrade-insecure-requests` / HSTS khi `NODE_ENV=test`. Sau đó `/test-module 022` toàn bộ.
- Blockers / questions: hai quyết định của chủ dự án ở trên (TC-193 / TC-223, TC-198).

## Handoff 2026-11-30 — 022 / 023 spec V26-62 – V26-64 + test cases (implementer)

- Status: 022 clarified, 023 clarified (spec change 1558387 by product-analyst; **owner re-approval pending**:
  `node .sdd/scripts/sdd.mjs approve 022 --by "canh"` and `node .sdd/scripts/sdd.mjs approve 023 --by "canh"`, then `set-status implementing`)   Branch: develop
- Done: spec 022 / 023 now carry V26-62 – V26-64 (new AC-11.13, AC-11.14, AC-15.8, AC-15.9, AC-19.9, AC-27.6; 023 AC-2.3,
  AC-2.6, AC-3.6, AC-3.7, AC-13.1, AC-13.5, NFR-5 amended; assumptions V26-65); tasks T047 – T049 recorded as done (code of
  eda702d … 1e67230), T050; test-cases.md rewritten to the spec: 228 TC (108 rewritten in place, TC-216 – TC-228 new),
  165 / 165 AC + 19 NFR with an E2E or API case, 219 Chưa chạy, 9 Thủ công; S29 / S30 rows now check the redirect to S31.
- Known gaps for the QA run (code, to fix after re-approval): TC-005 — `/giai-tri/giao-tiep/khach-san/4` opens S31 instead
  of A05 (ScenePage checks the story before the situation id); TC-083 / TC-173 — NFR-10: opening S31 logs no source
  (TopicPage skips `topicOpen` for story topics, `storyOpen` has no source).
- Open: the Chinese teacher's review of the 6 new stages and rewritten contexts (AC-11.12 release gate).
- Next: owner re-approves 022 / 023; then `/test-module 022` trong phiên mới (agent QA, Playwright MCP), fix mode for the gaps above.
- Verify with: node .sdd/scripts/sdd.mjs check 022 && node scripts/check-spec-html.mjs 022

## Handoff 2026-11-30 — 022 / 023 V26-64 (implementer): Sân bay tách khỏi Ga tàu

- Status: 022 implementing, 023 implementing   Branch: develop
- Owner decision (canh, 2026-11-30, `docs/steering/decisions.md` V26-64): the airport is its own topic with check-in,
  currency exchange, SIM card and passport control; the train station keeps the train.
- Done: `catalogue.ts` (topic 9 `san-bay`, topic 8 renamed "Ga tàu"), `story-topics.ts` (STATION 3 stages with the
  conductor, AIRPORT 4 stages), `story-topics-scripts.ts` (BOARDING, EXCHANGE, SIM_CARD, BORDER), `missions.ts` (8 topics,
  goTo station / airport); web: `airport-place.ts` (new), `station-place.ts` (platform, train prop), `places.tsx`,
  `village-items.ts` (#15 → topic 9, #16 → topic 8), TopicPage / ScenePage (restaurant check by id), StoryPage +
  story-scene (the HV stays at the meet after a props-only interlude).
- Evidence (this session): shared tests 1583 passed (only failure: session.test.ts of another session); full `run test`
  1933 passed, 2 failed = session.test.ts + routes.test.tsx 401 timing flake (58/58 when rerun alone); typecheck 0; lint of
  the changed files clean (repo-wide lint fails only on other sessions' untracked files). Hermetic server: Ga tàu 3/3 and
  Sân bay 4/4 played in the UI → saved, completed, map labels "Hôm nay 3/3" / "Hôm nay 4/4", no page errors.
- Open: the Chinese teacher's review of the 4 new stages (BOARDING, EXCHANGE, SIM_CARD, BORDER) and the rewritten contexts;
  spec 022 / 023 do not yet describe topic 9 (V26-62 … V26-64 are only in decisions.md).
- Next: chủ dự án xem Ga tàu và Sân bay; `/test-module 022` và `/test-module 023` trong phiên mới (agent QA, Playwright MCP).
- Verify with: node .sdd/scripts/sdd.mjs run test -- packages/shared/src/conversation packages/shared/src/missions.test.ts apps/web/src/app/routes.test.tsx

## Handoff 2026-11-30 — 022 / 023 V26-63 (implementer): mọi chủ đề là câu chuyện 3D

- Status: 022 implementing, 023 implementing   Branch: develop
- Owner decision (canh, 2026-11-30, `docs/steering/decisions.md` V26-63): switch every remaining topic without asking,
  following the restaurant and the hotel and the spec V26-61 recommendations.
- Done: 8fbff6e (shared: `simpleRoom`, registries in `stories.ts`, `story-topics.ts` with the 6 definitions and places,
  `story-topics-scripts.ts` with the lines and the chaining edits, tests) · de28c5e (web: `art-kit.ts`, 6 `*-place.ts`, the
  generic `Place2D`, route test). Hotel lobby / room / corridor polish of 2026-11-29…30: 4448939, c4322c1, 97ee65a, af45e20,
  5adf25f.
- Evidence (this session): full `run test` 1912+ passed; the only failure is packages/shared/src/api/session.test.ts
  (another session's uncommitted change) — routes.test.tsx [001:AC-16.3] failed twice under load at its 1 s wait and passed
  on the next run (timing flake, unrelated); typecheck 0; lint clean; build ok. Hermetic server: each of the 6 topics
  played through its 3 stages in the UI → all saved, `/api/conversation/stories` today 3 / completed for all 6; no page
  errors; screenshots of every place checked.
- Open: the Chinese teacher's review of the new hotel stages and of every rewritten context / edited line (AC-11.12, NFR-4);
  spec 022 / 023 still describe Khách sạn as 3 stages (V26-62) and the rollout table as "Khách sạn first" (V26-63) — bring
  them in line when the owner asks; test-cases.md rows of S29 / S30 are now redirects only.
- Next: chủ dự án xem 6 chủ đề; `/test-module 022` và `/test-module 023` trong phiên mới (agent QA, Playwright MCP).
- Verify with: node .sdd/scripts/sdd.mjs run test -- packages/shared/src/conversation packages/shared/src/missions.test.ts apps/web/src/app/routes.test.tsx

## Handoff 2026-11-29 — 022 / 023 V26-62 (implementer): Khách sạn 5 chặng, phòng 816, nhân viên buồng phòng, hai cuộc gọi

- Status: 022 implementing, 023 implementing   Branch: develop
- Owner decision (canh, 2026-11-29, `docs/steering/decisions.md` V26-62; spec 022 / 023 NOT updated on the owner's
  instruction — the Khách sạn rows of §7 still say 3 stages).
- Done: the hotel story has 5 stages — 1 Nhận phòng (2.1, desk) → lift up → 2 NEW "Gặp nhân viên buồng phòng" (room door)
  → 3 "Báo phòng có vấn đề" (2.2 word for word, phone call from the bedside) → 4 NEW "Gọi đồ ăn lên phòng" (phone call,
  the tray arrives) → lift down → 5 Trả phòng (2.3, desk). Engine: `StoryRoom.areas` (walkable floors, `areaOf`), the
  camera / sun follow the HV's area, fade moves move characters while the place is darkest, `PlaceArt.hidden` (callers on
  the phone are not drawn), `StoryDef.remote` (their name shows only while they speak or are to be talked to), the HV's
  meet after a lift ride. Web: room 816 + corridor in `hotel-art.ts`, `Hotel2D` draws the area the HV is in. 023: the
  topic mission target follows the stage count (5); a stored `street-2@khach-san-2` counts stage 3.
- Evidence (this session): full `run test` 1912 passed, 1 failed = packages/shared/src/api/session.test.ts (another
  session's uncommitted change); typecheck 0; lint clean; build ok; `run test:e2e` 10 passed. Hermetic server: the 5 stages
  played in the UI → all saved, `/api/conversation/stories` khach-san today 5 / completed; room 816 with the housekeeper at
  the door, the suitcase on the rack, the desk call as a bubble over the phone named "Lễ tân (qua điện thoại)".
- Open: the Chinese teacher's review of stages 2 and 4 (new lines) and of the stage contexts (AC-11.12, NFR-4); bring spec
  022 / 023 in line with V26-62 when the owner asks; the 6 other topics after the owner approves Khách sạn.
- Next: chủ dự án duyệt Khách sạn 5 chặng; `/test-module 022`, `/test-module 023` trong phiên mới.
- Verify with: node .sdd/scripts/sdd.mjs run test -- packages/shared/src/conversation packages/shared/src/missions.test.ts

## Handoff 2026-11-29 — 022 / 023 V26-61 (implementer): khung câu chuyện 3D chung, Khách sạn là chủ đề đầu tiên được chuyển

- Status: 022 implementing (46/46 tasks), 023 implementing (18/18)   Branch: develop
- Spec change V26-61 approved by the owner 2026-11-29 (d4cd2d1; folds in V26-59, V26-60, the S31 visual decisions).
- Done: 6d4e32c (engine refactor, no restaurant change) · 40a0de9 T043 hotel story + lobby plan · a061f69 T042 wording /
  meets / marker per topic · 42d42e1 T044 3D lobby, lift fade, Hotel2D · 59178db T045 S29 / S30 of a switched topic → S31
  · 2889c85 023 T018 "Hoàn thành chủ đề {X}".
- Switched topics (REQ-27, `STORY_DEFS`): Nhà hàng, Khách sạn. To switch the next topic: StoryDef (story.ts) + StoryRoom
  (room-<topic>.ts, register in STORY_ROOMS) + script (story-<topic>.ts, STORY_SCRIPTS) + PlaceArt (<topic>-place.ts, PLACES
  in story-scene.ts) + 2D (StoryPlan2D) + a shared test like story-hotel.test.ts. Check the chaining edits of §7 first.
- Evidence (this session): full `run test` 1911 passed, 1 failed = packages/shared/src/api/session.test.ts (another
  session's uncommitted change); typecheck 0; lint clean on the changed areas; build ok; `run test:e2e` 10 passed.
  Hermetic server: Khách sạn S31 "Khách sạn · 酒店 jiǔdiàn" "Chặng 1/3", 3 stages played in the UI → saved, completed,
  `/api/conversation/stories` khach-san today 3; after stage 1 the HV is at the lift without the suitcase; map labels
  "Khách sạn · Hôm nay 0/3" / "Nhà hàng · Hôm nay 0/5"; stage events 204; restaurant stage 1 still saved after the refactor.
- Open: the Chinese teacher's review of the hotel stage contexts (AC-11.12, NFR-4) before release; the 6 other topics after
  the owner approves Khách sạn; test-cases.md rows of the V26-58 visit are stale (note in the file) — QA rewrites them.
- Next: chủ dự án duyệt câu chuyện Khách sạn trên điện thoại và máy tính; sau đó chuyển 6 chủ đề còn lại theo thứ tự ở §7;
  `/test-module 022` và `/test-module 023` trong phiên mới (agent QA, Playwright MCP).
- Verify with: node .sdd/scripts/sdd.mjs run test -- packages/shared/src/conversation packages/shared/src/missions.test.ts apps/web/src/app/routes.test.tsx

## Handoff 2026-11-27 — 022 / 023 V26-60 (implementer): Nhà hàng lại là câu chuyện 5 chặng, đếm chặng theo ngày, nhiệm vụ "Hoàn thành chủ đề Nhà hàng"

- Status: 022 implementing (41/41 tasks), 023 implementing   Branch: develop
- Owner decision (canh, 2026-11-27, `docs/steering/decisions.md` V26-60; spec / test-cases.md NOT updated on the owner's
  instruction). Supersedes the restaurant part of V26-59 below; topics 2 – 8 keep the V26-59 index S29 + "Hôm nay".
- Done (26b8ef2):
  - Nhà hàng: web code of S31 back to V26-55 (map → S31 directly, 5 stages with interludes, saved per stage); its S29 /
    S30 links → S31; catalogue: no restaurant situations again.
  - Story progress: a run lives one Vietnam day (`run.day`; an open run of an earlier day is neither returned nor
    resumed — a stage of it → 409, the story starts at stage 1; completion / "Lần tốt nhất" kept — assumption);
    `todayDay` + `todayStages` = different stages learnt today → `GET /api/conversation/story` `today` (0 – 5) →
    building label "Hôm nay {k}/5".
  - 023: `restaurant-1` / `restaurant-2` replaced by `restaurant` "Hoàn thành chủ đề Nhà hàng" (Khó, +50 xu, target 5):
    event `{ kind: 'stage', n }`, each stage once a day (`tried` keeps `stage:<n>`); pool 10, combinations 20 / 13 / 3;
    `restaurant-1` / `restaurant-2` picks drawn earlier still resolve and count every stage.
- Evidence (this session): full `run test` 1903 passed, 1 failed = `packages/shared/src/api/session.test.ts` (another
  session's uncommitted change); typecheck 0; lint clean on the changed files; `run test:e2e` 10 passed. Hermetic
  server: S31 "Chặng 1/5" from `/giai-tri/nha-hang`, stage 1 played in the UI → saved, story `today` 1, mission
  `restaurant` 1/5; stage 1 resent → still 1; stages 2 – 4 → 4/5 "doing"; stage 5 → 5/5 "done", completed, best 3; S26
  label "Hôm nay 5/5" (others "Hôm nay 0/3"); a run left at stage 2, clock +24 h → `today` 0, run null, stage 3 of it →
  409, S31 opens at "Chặng 1/5".
- Next: bring spec 022 / 023 + test-cases.md in line with V26-59 / V26-60 (owner's call), then `/test-module 022` and
  `/test-module 023` trong phiên mới.
- Verify with: node .sdd/scripts/sdd.mjs run test -- packages/shared/src/conversation packages/shared/src/missions.test.ts apps/web/src/app/routes.test.tsx

## Handoff 2026-11-27 — 022 / 023 V26-59 (implementer): mỗi lần học 1 tình huống, màn index S29, trạng thái "Hôm nay", 1 nhiệm vụ = 1 tình huống

- Status: 022 implementing (41/41 tasks), 023 implementing   Branch: develop
- Owner decision (canh, 2026-11-27, `docs/steering/decisions.md` V26-59): V26-58 withdrawn; **spec and test-cases.md NOT
  updated on the owner's instruction** («start code luôn k cần update spec»).
- Done:
  - 9c621f5 code of topics 2 – 8 back to before V26-58 (S29 lists situations, S30 plays one, the 21 scripts with their
    own greeting / farewell); `visit.ts`, `VisitPage` & co. removed.
  - 222a50c `@sat/shared` + API: Nhà hàng has 5 situations `nha-hang-c1…c5` (= the S31 stages, names / levels / roles
    equal to `STORY_STAGES` by test); `GET /api/conversation/progress` adds `today` (last completion on today's VN
    day); a completion records the 023 event `{ kind: 'situation', id }`. 023 pool: `restaurant-1` = situation 1 only;
    `restaurant-2` (Khó, "Học 1 tình huống ở Nhà hàng" — c2 … c5), `street-1` (Vừa, HSK 1 – 2) and `street-2` (Khó,
    HSK 3) draw one situation at the daily pick, stored as `<id>@<situation>`, named "Học tình huống «…» ở {chủ đề}",
    "Đi tới" = that building (topic 8: "Sân bay"); all targets 1; picks stored earlier keep counting any situation
    of their pool.
  - 72d3d71 web: S29 = index (place picture, the HV's chibi left, the situations right with "Hôm nay: Đã hoàn thành /
    Chưa học", "Lần tốt nhất: {b} lỗi", "Bắt đầu" / "Học lại", "Trạng thái "Hôm nay" được làm mới lúc 00:00 mỗi
    ngày."); Nhà hàng's building opens its S29; a restaurant situation opens S31 `?tinh-huong=k` for that one stage
    (room as the earlier stages leave it), saved through `POST /api/conversation/progress/nha-hang-c<k>`, "Tổng kết"
    with "Học lại" / "Tình huống tiếp theo" / "Về Nhà hàng"; S31 without a known k → S29; old S30 links to a
    restaurant situation → S31; map labels "Hôm nay {x}/{n}".
- Evidence (this session): shared tests 1551 passed; routes 60 passed; typecheck 0; full `run test` 1905 passed,
  1 failed = `packages/shared/src/api/session.test.ts` (another session's uncommitted change); `run test:e2e` 10
  passed; lint errors only in untracked `combine-module-test/`, `.playwright-mcp/`. Walked on the hermetic server:
  Nhà hàng S29 (1280 and 390 px) → "Trò chuyện với đầu bếp" in 3D → "Đã xong tình huống" → "Tổng kết" → "Về Nhà hàng"
  → "Hôm nay đã hoàn thành 1/5", item "Hôm nay: Đã hoàn thành · Lần tốt nhất: 0 lỗi"; clock +24 h → 0/5, best kept;
  missions drawn as `restaurant-2@nha-hang-c4`, `street-2@ngan-hang-buu-dien-2`; preset `street-1@khach-san-1`:
  khach-san-2 does not count, khach-san-1 → "Hoàn thành"; S26 panel and labels "Hôm nay 2/3" / "Hôm nay 1/5".
- Not done: spec.md / spec.html / test-cases.md of 022 and 023 still describe V26-58 and the old pool; the restaurant
  "story" endpoints (`/api/conversation/story*`) are no longer called by the web app (left in place).
- Next: bring spec 022 / 023 + test-cases.md in line with V26-59 (owner's call), then `/test-module 022` and
  `/test-module 023` trong phiên mới.
- Verify with: node .sdd/scripts/sdd.mjs run test -- packages/shared/src/conversation packages/shared/src/missions.test.ts apps/web/src/app/routes.test.tsx

## Handoff 2026-11-26 — /module 022 V26-58 (implementer): một cuộc hội thoại rẽ nhánh cho mỗi chủ đề 2 – 8

- Status: 022 implementing, 41/41 tasks   Branch: develop
- Done (spec V26-58 approved by canh 2026-11-26): plan / tasks T034 – T041 / test cases (62 rows rewritten for S30,
  TC-175 – TC-191 new; 191 TC, 146 / 146 AC with E2E / API), then
  - T034 (test-first) `@sat/shared` `conversation/visit.ts`: `ConvVisit` (opener, HV role, context, opening, 3 branch flows
    with choice / follow-on choice / transition / follow-up / closing lines, goodbye, 0 – 3 opening words), `checkVisit`,
    `sameRole`; branch limits 5 – 12 lines / 2 – 6 turns; events `visitStart` (+ sources `again`, `legacy`),
    `branchPick { at, done }`, `visitEnd { branches }`, `visitLeave { part }` — the API logs them.
  - T035 content: `VISITS` for the 7 topics (openers and HV roles of §7 "Mở đầu cuộc hội thoại", the bank's opening is the
    owner's 您好，请问您要办什么业务？), the 21 scripts start with the other role's answer (the choice line says what the HV
    needs), 2.2 and 6.1 at the desk, contexts that fit every order, no farewell at a branch's end ("再见 / 慢走 / 一路平安 /
    欢迎下次光临" moved to the closing lines). "Gửi tiền" = branch "Đổi tiền" (spec assumption), no new script.
  - T036 – T039 (one commit — routes, page and the removal of S29 / old S30 pages must land together to keep the build
    green): S30 = `/giai-tri/giao-tiep/:topic` (the old S29 path), S29 = forwarder of old situation links
    `/:topic/:k` → S30 from the greeting (restaurant → S31, unknown → A05); `visit-store.ts` (a visit = growing list of
    steps), `use-visit-player.ts` (the S30 timing), `VisitChoices` (task replies: name, Hanzi, pinyin / meaning, "Đã hoàn
    thành · Lần tốt nhất: {b} lỗi", "Ra về" last, no marks / hints / mistakes, first pick only), `VisitDialogue` (head of
    AC-3.2, contexts, "Đã xong tình huống …"), `VisitReview` (one "Tổng kết" per visit, "Học lại" / "Về bản đồ"),
    `VisitPage` (bar title / "Lượt" only inside a branch, "Rời cuộc hội thoại?" only mid-branch, `[data-visit]` for QA);
    the other figure and its label follow the speaker (role uniforms); `progress-store` keeps one retry loop per branch.
    `TopicPage`, `ScenePage`, `Dialogue`, `Review` removed (S31 keeps `Choices`, `scene-store`, `use-turn-player`).
  - T040 map / list / 2D cards open S30 directly (unchanged navigation, `topicPath` now = S30), return door kept.
- Evidence (this session): shared conversation tests 79 passed; routes test 61 passed; typecheck 0; lint clean on the
  changed folders; full `run test` 1923 passed, 1 failed = `packages/shared/src/api/session.test.ts` (another session's
  uncommitted change, failing before); `run test:e2e` 10 passed. Walked on the hermetic server: old link
  `/ngan-hang-buu-dien/2` → S30 at the greeting; choice turn with 3 tasks; "Gửi bưu kiện" → transition 寄包裹请去旁边的邮局。
  → other side switches to "Nhân viên bưu điện" → branch → "Đã xong tình huống Gửi bưu kiện · 0 lỗi" → follow-up with 2
  tasks + "Ra về" → closing → "Xem tổng kết" (1 situation, models, words) → progress saved; second visit: done mark on
  "Gửi bưu kiện", a wrong pick shows its hint and counts 1 mistake (best 1), "Lượt 1/5" inside the branch, "Rời cuộc hội
  thoại?" with focus on its title, Esc back to "Quay lại"; 360×640: newest line + 3 task replies visible for topics 8, 2,
  3, no horizontal scroll; S26 list → S30 (`source: list`) → "Quay lại" → S26. NFR-1: S30 page 9,1 KB + all content
  32,2 KB gzip (≤ 600 KB).
- Not checked by me: real-device voices (TC-081), the teacher's review of the new / adjusted lines (TC-058, TC-187).
- Next: `/test-module 022` trong phiên mới (agent QA, Playwright MCP).
- Blockers / questions: none. Owner may still want a real "gửi tiền" branch (needs a spec change).
- Verify with: node .sdd/scripts/sdd.mjs run test -- packages/shared/src/conversation apps/web/src/app/routes.test.tsx

## Handoff 2026-11-26 — /module 022 V26-57 (implementer): công trình như thật, ngoại ô "Sân bay" / "Ga tàu"

- Status: 022 implementing, 33/33 tasks   Branch: develop
- Done (spec V26-57 approved by canh 2026-11-18): plan / tasks T028 – T033 / test cases TC-146 – TC-174 (+ TC-007, 008,
  010, 012, 014, 082, 163 updated; 174 TC, 134 / 134 AC with E2E / API), then
  - T028 (test-first) `@sat/shared` `city.ts`: the map grows south — the old south forest edge stays as a 6,7 m barrier
    crossed only by "Đường ra ngoại ô"; forecourt road + car park, two tracks with a level crossing, canopied platform,
    parked train, signals, fenced airside (apron, taxiway, runway 42 × 5 units), tower; `airport` / `station` items
    (fronts +z, doors 12,02 m apart), the 7 street plans re-sized per place, `conv8` gone, destinations #8 / #9; conversation
    event `topicOpen { source }`.
  - T029 `features/village/city-places.ts`: the 7 places drawn per the §7 checklist; tappable parts; motion (lanterns,
    revolving door, flags, awnings, milk-tea cup) still under reduced motion.
  - T030 outskirts statics (`city-town.ts`), terminal 机场 and station 火车站 (`city-places.ts`); **3 planes parked on the
    apron, standing still** (owner follow-up 2026-11-18 — AC-23.8 allows parked planes; spec text still lists the
    taxiing as optional motion).
  - T031 items #15 / #16, list + 2D cards with per-place pictures (`data-pic`), return to the door that opened S29
    ("Sân bay" by link), S29 open source logged. T032 9-row "Chỉ đường" at 44 px rows, never over 023's "Nhiệm vụ".
- Fixed on the way: S26 fell back to 2D under reduced motion (the still pose ran before the animation helpers existed —
  now function declarations); the 9-row menu covered 023's button / showed 4 rows at 640×360.
- Evidence (this session): shared tests `city.test.ts` + conversation 93 passed (incl. walks 14,6 s to both doors, ≤ 1,2 ×
  shortest, tracks crossed only at the level crossing); typecheck 0; lint clean on the changed folders; full `run test`
  1900 passed, 1 failed = `packages/shared/src/api/session.test.ts` (another session's change, failing before);
  `run test:e2e` 10 passed. Scratch walks on the hermetic server, all PASS: menu 9 rows / 426 px / 9 icons, walks to "Sân
  bay" and "Ga tàu" 14,5 – 14,7 s ending at the doors without opening, taps on tower / train open S29, back to the right
  door at 50 %, direct link → "Sân bay", 3 parked planes standing still, 2D cards with pictures + shared "1/3", list Enter
  with source `list`, reduced motion still + instant arrival, runway / tracks 75 / 53 px at 0 % on 360×640, 640×360 menu
  scrolls with 5 rows, airside tap → nearest walkable point; 023 missions walk and S30 Khách sạn regression ALL PASS.
- Not met by me: NFR-17 "≥ 2 features ≥ 12 px at 50 %" on a phone for the restaurant (lanterns 11 px, terrace 47 px, menu
  10 px at 360×640) — on desktop all pass; QA TC-171 will show it.
- Note: another session's uncommitted drag smoothing in `VillageMap.tsx` / `city-scene.ts` was swept into T030 / T031 by
  `git add` and taken back out (commits e11e305 + the next); it is untouched in the working tree for that session.
- Next: `/test-module 022` trong phiên mới (agent QA, Playwright MCP).
- Blockers / questions: none.
- Verify with: node .sdd/scripts/sdd.mjs run test -- packages/shared/src/city.test.ts packages/shared/src/conversation

## Handoff 2026-11-12 — /module 022 V26-55 (implementer): Nhà hàng 3D, S31

- Status: 022 implementing, 27/27 tasks   Branch: develop
- Done this session (spec V26-55 approved by canh 2026-11-12): plan / tasks / test-cases re-planned (145 TC, 116 / 116 AC
  with E2E / API, 5 manual; S29 / S30 cases moved from Nhà hàng to Khách sạn), then
  - T016 – T017 (test-first) `@sat/shared` `conversation/`: `story.ts` (5 stages of §7, roles, meet points, `checkStory`,
    progress contracts, `storyLabel`), `room.ts` (dining room plan, walkable grid + A* + smoothing, scene state per
    checkpoint), `story-restaurant.ts`: stage 1 = the §7 reference script verbatim, stages 2 – 5 + 4 interludes (21 turns,
    34 new words); topic 1 is a story (no situations; `nha-hang-1..3` gone from `SCRIPTS`, their old progress ignored).
  - T018 `conversation-story.*`: `GET /api/conversation/story`, `POST …/story/stages` (CAS on version: the next stage of the
    open run appended once, resends answered, another run → 409 with the progress, stage 5 → completed + best = minimum),
    `POST …/story/restart`; purge with the HV; story events (NFR-10).
  - T019 – T026 web: S31 `/giai-tri/nha-hang` (`RestaurantPage`, `RestaurantStage`, lazy `restaurant-scene.ts` +
    `restaurant-art.ts`, `Restaurant2D`, `StoryPanel`, `StoryMenu`, `HistoryPanel`, `StoryReview`, `story-store`); the S30
    turn timing extracted to `use-turn-player.ts` (S30 behaviour unchanged); old S29 / S30 links of Nhà hàng redirect; the
    S26 label "Chưa học" / "Đang học {k}/5" / "Đã hoàn thành" and the restaurant building opens S31.
- Evidence (this session): shared conversation tests 59 + routes 57 green (`run test -- apps/web/src/app
  packages/shared/src/conversation` 116 passed); typecheck 0; lint only the untracked `.playwright-mcp/`,
  `combine-module-test/` (pre-existing); `run test:e2e` 10 passed; full `run test` 1877 passed, 1 failed =
  `packages/shared/src/api/session.test.ts` (another session's uncommitted change, failing before).
  Scratch walks on the hermetic server: story API 21 / 21; the whole story at 390×844 and 360×640 with a fake zh-CN voice and
  in 2D — 5 stages, a wrong pick + hint, leave mid-stage 3 → "Rời câu chuyện?" → S26 "Đang học 2/5" → resume "Tiếp tục từ
  chặng 3/5", history 23 lines, "Tổng kết", server completed / best — ALL PASS (2D: the failing map check was the script's
  selector; the 2D card shows "Đang học 2/5" and opens S31); interactions at 1280×800 (GV A05, old link, wrong character
  line, floor tap + companion, marker, taps ignored in a stage, one bubble, keys, history Esc, "Tùy chọn", restart box)
  pass; reduced motion: walk to the chef in 171 ms, `still`; S30 regression walk (Khách sạn, voice) ALL PASS. NFR-11: the
  first S31 open loads ~52 KB gzip beyond S26 (RestaurantPage 9.4, scene 6.5, scripts chunk 32, CSS 4.4). NFR-13 at
  360×640: bubble 131 – 262 inside the scene 82 – 387, replies end at 616 / 640, no sideways scroll.
- Notes for QA: "Dữ liệu và tài khoản dùng chung" lists `[data-story]`, `[data-anchors]`, `.story-marker`, `.story-bubble`,
  the story API and how to switch WebGL off. Re-read the anchors after the bottom panel changes height; a canvas click drops
  the keyboard focus. Interludes run by themselves for 5 – 12 s.
- Notes for the owner: stages 2 – 5, the interlude lines and the contexts are proposals (spec §7) and need the Chinese
  teacher's review with the 21 situations of topics 2 – 8 (NFR-4); "买单" is a new word of stage 3, used again in stage 4.
  019 / 017 wording impacts are in spec §10. NFR-8 / NFR-12 need real phones.
- Next: `/test-module 022` trong phiên mới (agent QA, Playwright MCP).
- Blockers / questions: none.
- Verify with: node .sdd/scripts/sdd.mjs run test -- packages/shared/src/conversation apps/web/src/app/routes.test.tsx

## Handoff 2026-11-12 — /module 022 (implementer)

- Status: 022 implementing, 15/15 tasks   Branch: develop
- Done this session: lean plan, tasks, test-cases.md (84 TC, 72 / 72 AC with E2E / API; 4 manual: HSK teacher review, real
  devices, logs, owner approval of the content), then
  - T001 (test-first) `@sat/shared` `conversation/`: catalogue of §7 verbatim (8 topics × 3 situations), content model,
    automated content check (counts, 3 distinct options with 1 right, hints that do not quote the answer, prompts, Hanzi /
    pinyin / meaning, pinyin characters, pinyin syllables = Hanzi), API schemas.
  - T002 `apps/api/src/modules/conversation/`: `GET /api/conversation/progress`, `POST /api/conversation/progress/:id`
    (`$min` best, race-safe upsert), `POST /api/conversation/events` (NFR-10 logs, ids only); HV only; purge with the HV.
  - T003 the 24 scripts: 1.1 word for word from §7, 23 written to the §7 activity flows — 238 lines, 121 HV turns, every
    one passing the automated check. **HSK level and naturalness still need the Chinese teacher's review and the owner's
    approval (NFR-4, TC-058, TC-084).** Scripts are a separate entry `@sat/shared/conversation-scripts` (package export +
    Vite alias) so only the S30 chunk loads them (the shared chunk stays 234 KB).
  - T004 – T014 `apps/web/src/features/conversation/`: S29 `TopicPage` and S30 `ScenePage` (2D place picture, the HV's
    chibi in 3D or 2D, the other role, dialogue bubbles, 3 shuffled replies, "Đúng" / "Chưa đúng" + hints, toggles kept
    per device, device Mandarin voice with "Nghe" / "Nghe chậm" / auto-read, "Tổng kết", "Rời tình huống?", save retry,
    keys 1 – 3, live region, focus rules, reduced motion); routes S29 / S30 (test-first).
  - T015 (test-first `city.test.ts`) Phố giao tiếp: 8 topic shops on the north side of street z = 20 (one block south of
    the park — buildings must face +z: the camera sees only south fronts on every width), the "Phố giao tiếp" arch over
    street x = 0 where the walk from the park meets it (its point nearest the park), "Chỉ đường" row #7, names with the
    HV's "{x}/3", list / 2D cards, S29 at once, return at the door; topic names may be 280 px wide.
- Evidence (this session): `conversation.test.ts` 38 + `city.test.ts` 27 green; `routes.test.tsx` 50 / 50; typecheck 0;
  lint only the untracked `.playwright-mcp/`, `combine-module-test/` (43, pre-existing); `run test:e2e` 10 passed; full `run
  test` 1826 passed, failures = `packages/shared/src/api/session.test.ts` (another session's change, failing before) and
  load-flaky files that pass on their own (5 api files 19 + 3 / 19 + 3 passed, `routes.test.tsx` 50 / 50).
  Scratch walks on the hermetic server: S29 / S30 with a fake zh-CN voice at 390×844 and without a voice at 1280×800 — ALL
  PASS (texts, hints, marks, focus, keys, auto-read zh-CN only, review, saved best, next situation, leave box + Esc, A05,
  NFR-6 sizes); S26 map at 1280×720, 390×844 and 360×640 — ALL PASS (8 names with x/3, list order, 7-row menu without
  scroll, walk to the street head without opening, S29 from a building, focus on return, no overlapping names).
- Fixed on the way: "Tình huống tiếp theo" kept the page and its first render still held the finished run → it was
  recorded for the next situation; effects now wait until the run belongs to the situation on screen.
- Notes for QA: see "Dữ liệu và tài khoản dùng chung" (fake voice script, `[data-scene]`, `data-right`, progress API).
- Notes for the owner: the 23 written scripts (`packages/shared/src/conversation/topic-*.ts`) need the teacher review;
  019 / 021 / 014 / 016 / 017 wording impacts are listed in spec §10.
- Next: `/test-module 022` trong phiên mới (agent QA, Playwright MCP).
- Blockers / questions: none.
- Verify with: node .sdd/scripts/sdd.mjs run test -- packages/shared/src/conversation packages/shared/src/city.test.ts

## Handoff — 2026-12-01 (V26-69: topic buildings spread over the town, civic places, community house)

- Done (owner decision V26-69 in `docs/steering/decisions.md`, coded without a spec change on the owner's instruction):
  - `packages/shared/src/city.ts`: new conv1 – conv7 plans (one block each round the park), `TALK_SIGN` / `TALK_STREET`
    removed, `COMMUNITY_BLOCK` / `COMMUNITY` + item `community` (#18), `CIVIC_LAYOUTS` (11 civic blocks + 4 bus shelters:
    solid boxes / discs / fences are blockers; trees, beds, hedges, furniture merged into `TOWN_DECOR`), destinations
    conv1 – conv7 + community, 'talk' → Khách sạn's door.
  - `apps/web/src/features/village/city-civic.ts` (new): community house art + every civic place; `city-scene.ts` draws
    them (arch removed), icons for the new rows; `DirectionsMenu.tsx` "Giao tiếp" opens / closes its 7 rows;
    `village-items.ts` item #18 (kind 'civic', not a 2D card), rows; VillageMap / VillagePage handle scenery.
- Evidence (this session): `run test -- packages/shared apps/web/src/features/village apps/web/src/features/missions
  apps/web/src/features/conversation apps/api/src/modules/city` → 1609 passed, 1 failed = `packages/shared/src/api/session.test.ts`
  (another session's uncommitted change, unrelated); `city.test.ts` 41 / 41; `run typecheck` 0; eslint on the changed
  files 0. Hermetic server + headless Playwright at 1440×900: S26 renders (whole map, community house, civic blocks),
  "Giao tiếp" opens 7 rows, the row "Nhà sinh hoạt cộng đồng" walks to its door, no console errors.
- Next: spec change for 019 / 022 / 023 (fold V26-69 in: §7 map, AC-2.1, AC-2.6 – AC-2.8, menu rows), then QA.
  Saved scripts that still expect the old menu: `specs/024-temple-prayers-and-offerings/testing/e2e/TC-016.spec.ts`
  (row list with "Phố giao tiếp"); 022 scripts on the street / arch / row #7 if any — QA updates them after the spec change.
- Blockers / questions: none.
- Verify with: node .sdd/scripts/sdd.mjs run test -- packages/shared/src/city.test.ts

## Handoff — 2026-12-01 (V26-71: every topic building a landmark on 2 × 2 blocks)

- Done (owner decision V26-71 in `docs/steering/decisions.md`, coded without a spec change on the owner's instruction):
  - `packages/shared/src/city.ts`: `TOPIC_BLOCKS` / `TOPIC_BUILDING_IDS` (7 × 2 × 2 blocks; `HOSPITAL_BLOCK` = conv6), topic plans
    at the back of their blocks, TownBlock kind 'topic', streets cut by the blocks, forecourt layouts (kinds restaurant, hotel,
    market, cafe, transit, bank — every solid part a blocker), gardens / library / bus station / bus shelters moved.
  - Web: `city-landmarks.ts` (new) `buildLandmark` (conv1 – conv5, conv7) + `buildTopicCourts`; `city-scene.ts` landmarks first;
    `city-places.ts` old small topic arts removed, `Place` exported, PLACE_STYLES updated; `city-civic.ts` helpers exported.
- Evidence (this session): related suites (`packages/shared`, village, missions, conversation, api city) 1613 passed, 1 failed =
  `packages/shared/src/api/session.test.ts` (another session's change, unrelated); `city.test.ts` 45 / 45 (new V26-71 test: 7
  landmarks of 2 × 2 blocks, apart, no street through them, doors walkable, forecourt reaches the street, outskirts roads kept);
  typecheck 0; eslint 0; build OK; headless screenshots of each landmark via "Chỉ đường" → "Giao tiếp", no console errors.
- Next: spec change for 022 (and 019) folding V26-69 – V26-71 in, then QA (scripts tapping the old building positions).
- Blockers / questions: none.
- Verify with: node .sdd/scripts/sdd.mjs run test -- packages/shared/src/city.test.ts

## Handoff — 2026-12-01 (V26-72: modern restaurant, readable "Khu trò chơi" signboard)

- Done: `city-landmarks.ts` restaurant() rewritten modern + its forecourt (bollards, planters with olive trees, square
  umbrellas); `city.ts` restaurant forecourt parts 'bollard' / 'planterTree' (blockers); `city-town.ts` `GATE_SIGN` + a sharper
  `signTexture` (2048 × 512, outline, mipmaps), the old board removed from the town batch; `city-scene.ts` the board as its own
  group on the arch's top, turned to the camera's azimuth in `placeSun`.
- Evidence: related suites 1613 passed, 1 failed (`packages/shared/src/api/session.test.ts`, unrelated); typecheck 0;
  eslint 0; build OK; headless screenshots: the signboard reads "Khu trò chơi" level and unobstructed at the default zoom and
  one step out, the modern restaurant; no console errors.
- Next: unchanged (spec change for 019 / 022 folding V26-69 – V26-72 in, then QA).

## Handoff — 2026-12-01 (V26-73: L-shaped restaurant, no roof shades; temple bamboo on its soil)

- Done: `city.ts` `RESTAURANT_WING`, conv1 plan 14.4 × 7.0 with its door 2.5 west of the middle, restaurant forecourt
  relaid in the L's inner corner (wing as an obstacle, no side pines, own lamps); `city-landmarks.ts` restaurant() = main +
  wing, roof parasols removed; `temple-model.ts` `bambooGrove` culm feet within 0.6 r (soil mound 0.7 r) — S26 and S32.
- Evidence: related suites 1613 passed, 1 failed (`packages/shared/src/api/session.test.ts`, unrelated); `city.test.ts`
  45 / 45; typecheck 0; eslint 0; build OK; headless screenshots of the restaurant and the S32 courtyard; no console errors.
- Next: unchanged (spec change for 019 / 022 / 024 folding V26-69 – V26-73 in, then QA).

## Handoff — 2026-12-01 (V26-75: the "Khu trò chơi" signboard square with the gate)

- Done: `city-scene.ts` the board no longer turns with the camera's azimuth; `city-town.ts` `GATE_SIGN` tilt 0.5.
- Evidence: typecheck 0, eslint 0, build OK, headless screenshot (board along the gate line, words readable); no console errors.
- Next: unchanged.

## Handoff — 2026-12-02 (V26-84: neo-classical Chinese restaurant)

- Done: `city-landmarks.ts` `restaurant()` rewritten in the new Chinese style (red columns, lattice, skirt eaves with lanterns, moon window, plaque 餐厅, stone lions, hip-and-gable roof with red gables, wing with horse-head gable 火锅 and ornamented ridge, bamboo); terrace restyled (red umbrellas, stone lanterns, bamboo planters, red menu board); `temple-model.ts` exports `ridge` / `gables` for it.
- Evidence: full suite 1974 passed, 1 failed (`packages/shared/src/api/session.test.ts`, unrelated); eslint 0; typecheck 0; build OK; headless screenshots, no console errors.
- Next: unchanged.

## Handoff 2026-12-03 — V26-95 spec + test cases sync (product-analyst)

- Status: 022 draft (mở lại vì V26-95; chờ chủ dự án duyệt lại). Chưa commit. Branch: feat/024-temple-prayers-and-offerings
- Done: spec.md / spec.html gộp V26-69 – V26-73, V26-76, V26-81, V26-84, V26-87, V26-88, V26-90 theo mã nguồn: tiêu đề
  REQ-2, REQ-24; sửa AC-2.1 – AC-2.4, AC-2.6 – AC-2.8, AC-22.1 – AC-22.5, AC-23.1, AC-24.1, AC-24.3, AC-24.4, NFR-9,
  NFR-16; mới AC-2.9 (điểm đến "Phố giao tiếp" cũ → cửa Khách sạn), AC-2.10 (mặt trước về phía nam, Nhà hàng về phía
  đông), AC-22.7 (không đèn đường cạnh tre của Nhà hàng); §7 bảng mới "Khu đất của công trình chủ đề", mục "Dòng nhóm
  "Giao tiếp"", bảng "Diện mạo công trình chủ đề" dòng 8 – 14 viết lại; §1, §8, §11, §12 Session 2026-12-03 (V26-95).
  test-cases.md: viết lại / sửa 22 TC, mới TC-229 – TC-234; tổng 234 (37 Pass, 188 Chưa chạy, 9 Thủ công).
- Checked: `sdd check 022` 0 lỗi; `check-spec-html 022` ✓ 168 AC, 19 NFR; mọi AC có ≥ 1 TC E2E / API.
- Open (chủ dự án xem khi duyệt lại): vật trên sân trước không còn chọn được (AC-22.4 — hành vi mã nguồn, khác V26-57);
  hình thẻ 2D giữ bản V26-57 (AC-22.6); 9 dòng con không cuộn ở cửa sổ ≥ 640 px trên điện thoại (dòng "Quay lại" của
  V26-91) cần QA đo.
- Next: chủ dự án duyệt (`sdd approve 022`), rồi `/test-module 022` cho TC đổi / mới.
- Verify with: node scripts/check-spec-html.mjs 022 && node .sdd/scripts/sdd.mjs check 022

## Handoff 2026-12-04 — V26-96 remove the 2D fallback

- Status: 022 `implementing` (re-approved after V26-95; tasks added for the V26-95 ACs, code-first). Not committed.
- Done: 2D story view and Scene2D / Place2D / Hotel2D / Restaurant2D / story-plans / Dialogue / Review / places removed; S29 / S30 routes via new `TopicRoutes.tsx` without loading the retired TopicPage / ScenePage (also QA 022 TC-074); `fallback2d` / `view` / `card` removed from conversation events; S31 shows Scene3DError when 3D cannot run.
- Evidence: web + API tests 1972 / 1973 (only the known `packages/shared/src/api/session.test.ts`); build OK; `npm run typecheck --workspaces` 0. Repo-wide lint / `tsc -p tsconfig.json` fail only in QA scripts under `specs/*/testing/e2e` and untracked `.playwright-mcp/`, `combine-module-test/`.
- Open: spec change for V26-96 (ACs / test cases about the 2D version); QA scripts that use the 2D view must be rewritten; NG fixes per `docs/bugs/2026-12-04-qa-017-024-fix-plan.md`.
- Next: `/module 022` — fix the QA NG cases (plan above), then `/test-module 022`.

## Handoff 2026-12-04 — QA NG fixes (plan docs/bugs/2026-12-04-qa-017-024-fix-plan.md)

- Status: 022 `implementing`. Not committed.
- Done: stage save with keepalive + resend of unconfirmed stages (TC-144); one `storyOpen` per opening (TC-173); companion tap stops the walk (TC-095); chef marker cleared at once (TC-099); bottom panel fits at 360×640 (TC-143); "Giao tiếp" submenu rows 44 px, no scroll, ≤ 70 % (TC-012, 082, 167); 404 wording (TC-064, 138); `return-to.ts` (TC-003); TC-074 by V26-96.
- Evidence: `sdd run test` 2034 / 2035 (only the known `packages/shared/src/api/session.test.ts`); `npm run typecheck --workspaces` 0 errors; eslint apps + packages clean; build OK; targeted QA script replays per case (agents' scratch runs).
- Open: scripts: TC-173 (`view`, 2D card), TC-099 (duplicate text), TC-095 (tap timing), TC-143 (bubble check), TC-082 (daily box), TC-012 (hidden main menu); TC-231 test case (crossing lamp allowed); TC-141 / 028 per V26-97; Bị chặn TC-147, 150, 151, 158, 168, 171, 230.
- Next: spec change V26-96 + V26-97 and test-case rewrites (product-analyst / `/module 022`), QA scripts rewritten for the removed 2D view, then `/test-module 022`.

## Handoff 2026-12-04 — V26-96 / V26-97 spec change (product-analyst)

- Status: 022 `clarified` (đưa về draft vì V26-96 + V26-97, chờ chủ dự án duyệt lại). Chưa commit. Branch: feat/024-temple-prayers-and-offerings
- Done: spec.md / spec.html gộp V26-96 (bỏ bản 2D), V26-97 Q4 / Q5 và các sửa lỗi QA đã đổi hành vi, theo mã nguồn.
  Bỏ (viết lại thành điều kiện "không còn", giữ mã): AC-21.1 (bản 2D của S31), AC-22.6 (hình thẻ 2D). Sửa: AC-1.1, AC-2.4,
  AC-2.5, AC-5.3 (Q5: chặng bắt đầu khi câu đầu hiển thị), AC-14.1, AC-14.2 (S29 hiển thị S31 tại chỗ, S30 chuyển địa chỉ +
  một dòng `redirect`, trang cũ không còn), AC-16.2, AC-16.5, AC-18.5, AC-24.4, AC-27.2, AC-27.3; mới AC-19.10 (gửi lại chặng
  chưa xác nhận), AC-21.6 (màn hình "Không tải được hình 3D" + "Về trang chủ"); NFR-5, NFR-8, NFR-10 (không `view` / `card` /
  `fallback2d`, một `storyOpen` mỗi lần mở), NFR-11 (Q4: không tính phông chữ Hán dùng chung); §2, §3, §4 (US-11), §7, §8,
  §9, §10, §11, §12 Session 2026-12-04 (V26-96, V26-97). test-cases.md: sửa 26 TC, mới TC-235 – TC-237; tổng 237 (189 Pass,
  6 Fail, 6 Bị chặn, 26 Chưa chạy, 10 Thủ công). tasks.md: T052, T053 (code-first, đã làm) cho các AC mới / đổi.
- Checked: `node scripts/check-spec-html.mjs 022` ✓ 170 AC, 19 NFR; `sdd check 022` 0 lỗi; `sdd trace 022` không còn
  "has no task" (còn AC-11.4, AC-11.8, AC-19.10, AC-21.6 chưa có script QA — việc của `/test-module`).
- Open (chủ dự án xem khi duyệt lại): màn hình lỗi 3D không có nút thử lại / cách học khác (AC-21.6); AC-27.3 không còn áp
  dụng — chủ đề mới phải phát hành ở trạng thái đã chuyển; chặng chưa xác nhận chỉ được gửi lại từ đúng thiết bị đã học (AC-19.10).
- Next: chủ dự án duyệt (`sdd approve 022`), rồi `/test-module 022` cho 26 ca "Chưa chạy" (script của ca đổi phải viết lại —
  không còn bản 2D / `view`), cùng các ca Fail / Bị chặn còn lại.
- Verify with: node scripts/check-spec-html.mjs 022 && node .sdd/scripts/sdd.mjs check 022 && node .sdd/scripts/sdd.mjs trace 022

## Handoff 2026-12-05 — V26-99 spec change (product-analyst)

- Status: 022 `clarified` (đưa về draft vì V26-99, chờ chủ dự án duyệt lại). Chưa commit. Branch: feat/024-temple-prayers-and-offerings
- Done: spec.md / spec.html gộp V26-99 theo mã nguồn (`features/conversation`, `chibi/adaptive-quality.ts`,
  `chibi/context-guard.ts`, `lib/load-with-retry.ts`, `village/Scene3DError.tsx`, `POST /api/client-events`). Bỏ (viết lại
  thành điều kiện "không còn", giữ mã): AC-21.5 (dừng chuyển động khi khung hình thấp). Sửa: AC-21.6 (màn hình lỗi 3D chỉ khi
  khôi phục thất bại, ghi lý do `noWebGL` / `chunk` / `contextLost` / `init`), AC-22.5 (chỉ còn giảm chuyển động), NFR-10
  (`lowFps` = mức chất lượng thấp nhất; sự kiện màn hình lỗi), NFR-11 (S31 sẵn sàng ≤ 2 / 3,5 / 1 s, khung chờ), NFR-12
  (≥ 55 / p5 ≥ 45 tầm trung, ≥ 30 / ≥ 25 yếu, 0 khung > 100 ms, tác vụ dài ≤ 200 ms), NFR-15 (S26 lần đầu ≤ 3 / 5 / 1,5 s),
  NFR-16 (khung hình S26 theo V26-99). Mới: AC-14.8 (khung chờ tới khi phòng 3D vẽ xong), AC-21.7 (chất lượng hình thích ứng),
  AC-21.8 (hình 3D mất rồi trở lại trong 3 s — tiếp tục nguyên trạng), AC-21.9 (thử lại phần 3D 0,5 / 1,5 s, tải lại trang một
  lần), NFR-20 (quay lại S26, bộ nhớ), NFR-21 (độ tin cậy khôi phục); §1, §7, §8, §10, §11, §12 Session 2026-12-05 (V26-99).
  test-cases.md: viết lại TC-124, TC-128, TC-141, TC-142, TC-153, TC-170, TC-235; sửa TC-083, TC-168, TC-169; mới TC-238 –
  TC-245; tổng 245 (187 Pass, 6 Fail, 6 Bị chặn, 36 Chưa chạy, 10 Thủ công). tasks.md: T054 – T057 (code-first, đã làm).
- Checked: `node scripts/check-spec-html.mjs 022` ✓ 174 AC, 21 NFR; `sdd check 022` 0 lỗi; `sdd trace 022` không còn
  "has no task" (AC-14.8, AC-21.6 – AC-21.9, AC-11.8, AC-19.10 chưa có script QA — việc của `/test-module`).
- Khoảng cách đã biết (giữ ngân sách, không hạ — số đo `docs/perf/runs/2026-12-05-1443-mid`, `…-1451-low`): S31 sẵn sàng
  4,4 s (tầm trung) / 9,5 s (yếu); S31 tầm trung 1 khung > 100 ms, tác vụ dài 208 ms; S31 yếu 2 khung > 100 ms; S26 lần đầu
  4,3 / 9,1 s, tầm trung 3 khung > 100 ms, tác vụ 249 ms, heap +4,6 MB / 3 vòng.
- Open (chủ dự án xem khi duyệt lại): giữ ngân sách S31 ≤ 2 s / 3,5 s làm mục tiêu hay chấp nhận tạm; chưa đo trên điện thoại
  thật; trong 3 s chờ hình 3D trở lại S31 không hiện "Đang tải lại hình…" như S26 (vùng cảnh có thể trống).
- Next: chủ dự án duyệt (`sdd approve 022`), rồi `/test-module 022` cho 36 ca "Chưa chạy" (script TC-124, TC-128, TC-141,
  TC-153 đã bỏ — viết lại; TC-238 – TC-245 mới, cần `__SAT_QA__` / `navigator.webdriver` cho hook và `sdd run perf`).
- Verify with: node scripts/check-spec-html.mjs 022 && node .sdd/scripts/sdd.mjs check 022 && node .sdd/scripts/sdd.mjs trace 022

## Handoff 2026-12-08 — QA `/test-module 022` lượt 2026-12-08-1228 (QA agent)

- Status: 022 `implementing` (không đổi — lượt QA FAIL). Chưa commit. Branch: feat/024-temple-prayers-and-offerings
- Done: chạy đủ 245 ca bằng script đã lưu (không MCP), máy chủ hermetic cổng 4222, 1 worker, không `sdd run build`; mã =
  7e85a69 + thay đổi chưa commit (gồm V26-100 – V26-102). **225 / 235 E2E/API Pass**, 9 Fail, 1 Bị chặn, 10 Thủ công.
  Báo cáo `testing/runs/2026-12-08-1228/report.md`; test-cases.md (trạng thái, Script, Tóm tắt, last_run, Ghi chú lần chạy)
  và verification.md (QA, Verdict FAIL) đã cập nhật. Script sửa (không yếu đi): TC-009, TC-011, TC-086, TC-148, TC-220
  (`tsc` 0 lỗi trong 022), TC-012, TC-124, TC-130, TC-147, TC-150, TC-152, TC-153, TC-158, TC-199, TC-230, TC-241, TC-243,
  `helpers.ts`.
- Fail / Bị chặn do mã (implementer): TC-171 — đường ray "Ga tàu" 39 px < 40 ở 360×640, zoom 0 %; `featureBoxes` thiếu kích
  thước từng chi tiết của conv1 / conv5 / conv6 / conv7. TC-151 — S26 thiếu hook QA `houses` (kiểu nhà / mặt bằng) nên AC-22.3
  không kiểm được.
- Fail do test case (product-analyst): TC-098 (ở 390×844 đầu bếp luôn trong vùng cảnh — tiền điều kiện không tạo được),
  TC-128 / TC-239 (chặng 1 Nhà hàng không có đoạn đi bộ — chọn chặng / chủ đề có lần đi, ví dụ Khách sạn), TC-236 (bước 4 cần
  dời cả đồng hồ thiết bị qua 00:00, không chỉ đồng hồ máy chủ).
- Fail perf (khoảng cách đã biết, chủ dự án quyết): TC-141, TC-242, TC-244, TC-245 — số đo 2026-12-05 mid / low, hồ sơ desktop
  chưa đo.
- Trace: còn 2 gap AC-11.4, AC-11.8 (kiểm bằng Vitest `packages/shared/src/conversation`, TC-059 / TC-085 Pass — không có
  script E2E trích token).
- Next: `/module 022` — sửa TC-171, TC-151 (hook `houses`, `featureBoxes` từng chi tiết); test case TC-098 / TC-128 / TC-236 /
  TC-239 cho product-analyst; perf (TC-141, TC-242, TC-244, TC-245, đo desktop). Sau đó `/test-module 022` chạy lại các ca này.
- Verify with: node .sdd/scripts/sdd.mjs run test:modules -- 022 TC-171 (rồi TC-151, …) && node .sdd/scripts/sdd.mjs trace 022

## Handoff 2026-12-08 — QA chạy lại 2026-12-08-1730-rerun (/test-module 022, 6 ca)

- Status: 022 không đổi. Không sửa code, spec hay tasks.md; không đổi trạng thái module; không commit. Server hermetic riêng cổng 4230 (`LOG_LEVEL=info`), bản build sau các bản sửa (không build lại), script Playwright đã lưu (không MCP).
- Done: **5/6 Pass** — TC-098, TC-128, TC-239, TC-236, TC-151. **Fail — code (hook QA): TC-171** — `qa().featureBoxes.conv2` (Khách sạn) chỉ có `revolvingDoor` (mái hiên, biển 酒店 không có hộp) → không đo được ≥ 2 đặc điểm; đường ray 41 px và conv1 / 5 / 6 / 7 nay đạt. Vitest `packages/shared/src/city.test.ts` 59/59 (TC-233).
  Script sửa theo test case: TC-098 (360×640; "ngoài vùng cảnh" = không nằm trọn trong vùng cảnh theo `[data-anchors]`, vì điểm chân không ra ngoài ở cửa sổ nào ≤ 360×560; thêm kiểm hướng mũi tên), TC-128 (HV mới, đi tới đầu bếp ở chặng 3), TC-239 (chặng 1 – 2 qua API), TC-236 (dời cả đồng hồ thiết bị), TC-151 (`qa().houses`, thêm ≥ 8 kiểu nhà).
  Tổng module: **230/235 E2E / API Pass, 5 Fail (TC-171; hiệu năng TC-141, TC-242, TC-244, TC-245), 10 Thủ công**. Trace: gap AC-11.4, AC-11.8 (như trước). Báo cáo: [testing/runs/2026-12-08-1730-rerun/report.md](testing/runs/2026-12-08-1730-rerun/report.md).
- Open: TC-171 → `/module 022` (hộp `canopy` / `sign` của conv2 trong `featureBoxes`); TC-098 — nếu product-analyst muốn "ngoài vùng cảnh" = cả chân ra ngoài thì cần đổi cách tạo tiền điều kiện; hiệu năng theo kế hoạch perf.
- Verify with: node .sdd/scripts/sdd.mjs run test:modules -- 022 TC-171

## Handoff 2026-12-08 — tối ưu hiệu năng S31 (kế hoạch perf 5; TC-141, TC-244, TC-242, TC-245)

- Status: không đổi trạng thái; chưa build, chưa đo (QA 019 đang dùng chung dist); không commit. Không sửa spec, test case, script QA hay ngân sách.
- Done: S31 được tải trước (trang + `story-scene`) ngay khi nhân vật trên S26 bắt đầu đi tới cửa một công trình chủ đề (`prefetchScreen('S31')`, xem handoff 019 cùng ngày). Phần dựng S31 vốn đã chia lát (nhân vật, `compileAsync`, `initTexture` từng texture) — không đổi. Giữ hình nhân vật đã dựng giữa các chủ đề: không làm (rủi ro bộ nhớ, TC-242).
- Next: build → `run perf` (S31 sẵn sàng ≤ 2 / ≤ 3,5 s — nhiều khả năng vẫn trượt trên hồ sơ giả lập khi mở trực tiếp; số đo khi vào từ S26 sẽ tốt hơn).

## Handoff 2026-12-08 — QA chạy lại toàn bộ 2026-12-08-1659-replay (hồi quy, /test-module 022)

- Status: 022 không đổi. Không sửa code, spec hay tasks.md; không commit. Server hermetic riêng cổng 4262, bản build sẵn có, script Playwright đã lưu (không MCP), ca API bằng Vitest.
- Done: **231/235 E2E / API Pass**, 4 Fail (hiệu năng đã biết: TC-141 bước 2, TC-242, TC-244, TC-245 — không chạy lại perf), 10 Thủ công. Không hồi quy do các thay đổi bản đồ S26 / tải trước S31. Script TC-125 sửa (chờ tiêu điểm về nút "Lịch sử hội thoại", app trả bằng `setTimeout(0)`), kỳ vọng giữ nguyên. Trace: 172/174 AC (gap AC-11.4, AC-11.8 — test Vitest không trích mã AC). Báo cáo: [testing/runs/2026-12-08-1659-replay/report.md](testing/runs/2026-12-08-1659-replay/report.md).
- Open: ngân sách hiệu năng NFR-11 / 12 / 15 / 16 / 20 (đo lại bằng `sdd run perf` trên máy rảnh, gồm hồ sơ desktop); trích `022:AC-11.4` / `022:AC-11.8` trong test Vitest nội dung.
- Next: `/module 022` — hiệu năng (TC-141, TC-242, TC-244, TC-245) và gap trace AC-11.4 / AC-11.8.
- Verify with: node .sdd/scripts/sdd.mjs run perf

## Handoff 2026-12-09 — QA 2026-12-09-0547-api (TC-059, TC-085 → script; trace gap AC-11.4 / AC-11.8)

- Status: 022 không đổi (`implementing`). Không sửa code, spec, kỳ vọng; không commit.
- Done: `testing/e2e/TC-059.spec.ts` và `TC-085.spec.ts` — script Playwright không trình duyệt, nhập nội dung và `checkScript` / `checkStory`
  từ `packages/shared/src/conversation` (như TC-217), tiêu đề trích `022:AC-11.4` / `022:AC-11.8`; **2 / 2 Pass**
  ([results.json](testing/runs/2026-12-09-0547-api/results.json)). `sdd trace 022`: **Gaps None**. Tổng module: 231 / 235 E2E / API Pass,
  4 Fail hiệu năng (TC-141, TC-242, TC-244, TC-245), 10 Thủ công.
- Next: `/module 022` — hiệu năng (TC-141, TC-242, TC-244, TC-245).
- Verify with: node .sdd/scripts/sdd.mjs run test:modules -- 022 TC-059

## Handoff 2026-12-10 — 019 V26-107 (ngoại ô phía bắc): đường ray dài hơn cho NFR-17, cây vành rừng giữ nguyên (implementer)

- Status: 022 không đổi; không sửa spec, test case hay script QA; không commit.
- Done: bản đồ lớn lên về phía bắc nên ở zoom 0 (360×640) đường ray chỉ còn ≈ 37 px (< 40, NFR-17 / TC-171). `TRACKS.z1` =
  `OUTSKIRTS.z1 + 6` (trước + 3), `RAIL_CUT` (019 `city-town.ts`) giữ cây rừng chắn / vành rừng khỏi đường ray, thêm trụ chắn
  cuối ray; `tracksPx` / `runwayPx` trong `[data-village]` đo đoạn nhìn thấy được cắt theo cửa sổ. Đo: **runwayPx 52, tracksPx 48**.
  Cây bị bỏ trong `RAIL_CUT` vẫn tiêu số ngẫu nhiên của nó, nên rừng chắn ngoài vùng cắt y như trước V26-107 (TC-159 "forest strip").
- Replay sau sửa: TC-159, TC-171, TC-146, TC-153, TC-155 – TC-158, TC-162 Pass; TC-128 Pass khi chạy riêng (lô: thời gian).
- Verify with: node .sdd/scripts/sdd.mjs run test:modules -- 022 TC-171
