# Progress — 024 Chùa — cầu nguyện và cúng dường

## 2026-11-30 — /module 024 (lean flow)

- Plan, tasks, test-cases.md (108 TC, every AC covered by an E2E / API case) and analysis.md (PASS) written; status → tasked.
- T001 shared: `packages/shared/src/temple.ts` (plan of the court and the hall walkable through 022's room grid, 24 cushions,
  prayer / offering rules, `applyOffering`, API and live contracts), coin kind `offering`, city building #17 `temple` with
  "Đường lên chùa" and destination `temple`; `buildGrid` / `areaOf` accept any plan. Tests first (15 new + city tests).
- T002 backend: `modules/temple` — `GET /temple`, prayers (conditional daily counter < 10, request id = one prayer),
  offerings through one wallet compare-and-set (`offered`, `offerings` request ids, ledger row `offering:<userId>:<requestId>`),
  live hall `TempleHub` (SSE, beat 3 s / 9 s, grace 5 s, account re-check 3 s, atomic cushions, newer tab replaces), GV
  `/temple-prayers` (search folded text or HV name, HV and day filters, read toggle), purge with the HV, dev bots.
- T003 – T017 web: S32 (`features/temple`: 3D court and hall drawn procedurally, chibi poses `stand` / `pray` / `kneel`
  added to `features/chibi/figure.ts`, walking, fade between areas, cushions, 3 bows, prayer box, offering panel +
  confirmation, "Lời cầu nguyện của tôi", other HVs live with names, "Dùng ở đây", 2D picture, reduced motion / slow device),
  S26 building #17 + 2D card + "Chỉ đường" row 10 + return to the gate, "Cúng dường ở chùa" in "Lịch sử xu", T29 in the
  Kho tự học navigation.
- Found and fixed while walking it: 020's `cityStreamQuerySchema` / move bodies capped coordinates at ±60 although the
  outskirts (V26-57) reach z ≈ 88.6 — a return from "Sân bay", "Ga tàu" or the temple got 400 and "Mất kết nối" (now
  ±`WALK_EDGE`, shared test added).
- Walked in the production build (hermetic server, headless Chromium with SwiftShader): court, hall, sit, bow, prayer sent
  and listed on T29, offering 100 xu (1.250 → 1.150, ledger row), phone layout, S26 building and 10-row menu, two real HVs
  seeing each other, 23 bots + 1 HV = full hall line and buttons, a leaver frees the cushion, a second tab shows
  "Bạn đang ở chùa trên một thẻ hoặc thiết bị khác.".

Checks (this session): `run typecheck` exit 0; `run test` → 1959 passed, 1 failed (`packages/shared/src/api/session.test.ts`
— an uncommitted change that was already in the working tree before this session, not 024); `run build` ok; `run test:e2e`
→ 10 passed. `run lint` reports 43 errors, all in the untracked `combine-module-test/` folder (pre-existing); every file
024 touched lints clean.

## Handoff 2026-12-02 — V26-85 temple grounds beside the main hall (implementer)

- Status: 024 implementing; owner change coded first, logged in decisions.md (V26-85) — **spec 024 §7 "Chánh điện" not
  updated yet**. Not committed.   Branch: feat/024-temple-prayers-and-offerings
- Done: `temple-art.ts` — `hallGrounds()` replaces the stone slab round the hall: flagstone walk + kerb, 3 stone
  lanterns per side, grass garden with 3 bamboo groves per side (`HALL_SIDE_BAMBOO`, swaying in `templeMotion`) and
  shrubs, red compound walls with tiled caps, pines beyond the walls and behind the hall.
- Checked: typecheck clean, eslint clean; full suite 1974 passed / 1 failed (`packages/shared/src/api/session.test.ts`,
  unrelated); build OK; headless screenshots 1440 × 900 and 390 × 844 of "Chánh điện" — no console errors.
- Open: spec change for V26-85 (024 §7); `/test-module 024` re-run of the hall's visual cases.
- Verify with: node .sdd/scripts/sdd.mjs run test -- packages/shared/src/temple.test.ts

## Handoff 2026-12-01 — /test-module 024 (QA)

- Status: implementing (QA FAIL)   Branch: feat/024-temple-prayers-and-offerings
- Done: whole-module QA run 2026-12-01-0429 — 92 / 107 automated Pass, 14 Fail, 1 Bị chặn, 4 Thủ công (commits cc51f29,
  b1f303b, 801b41b + aggregation). Report: testing/runs/2026-12-01-0429/report.md.
- Next: `/module 024` — sửa TC-070, TC-076, TC-078, TC-003, TC-023, TC-028, TC-102, TC-019, TC-008, TC-110, TC-020, TC-016,
  TC-111 (+ observation: hall occupants present before S32 opens are not drawn; HV 404 message on /api/temple-prayers);
  then `/test-module 024` — chạy lại các TC đó.
- Blockers / questions:
  - Owner: TC-024 — AC-4.4 needs "Ra sân chùa" while kneeling, AC-6.1 allows exactly 4 buttons. Spec decision needed.
  - TC-079 blocked until 016 builds T23's Kho tự học navigation.
  - TC-070's cause is in 017's shared wallet (`wallet.service.ts` `flush()`) — affects every xu operation.
- Verify with: node .sdd/scripts/sdd.mjs run test:modules -- 024 TC-070

## Handoff 2026-12-01 — V26-67 / V26-68 re-approved (implementer)

- Status: implementing (approved by canh 2026-12-01 → planned → tasked → implementing)   Branch: feat/024-temple-prayers-and-offerings
- Done since the last handoff: Buddha statue after the owner's reference (temple-buddha.ts — round, slightly narrow head,
  black curls with uṣṇīṣa and no fringe, small ears standing out, slender body, narrow sloping shoulders, robe + bordered
  sash, beads, dhyāna mudrā, soles up, two-ring lotus; dfdf548 … c8b383e); spec V26-68 (aca9fa6); test cases TC-027,
  new TC-111 (5cb759a) — 111 TC, all Chưa chạy (4 Thủ công). `sdd check 024`: 0 errors.
- Next: `/test-module 024` (agent QA, Playwright MCP) — whole module.
- Verify with: node .sdd/scripts/sdd.mjs run test -- packages/shared/src/city.test.ts packages/shared/src/temple.test.ts

## Handoff 2026-12-01 — V26-67 temple in the west outskirts (implementer)

- Status: 024 clarified (spec change 6531822); code written before re-approval at the owner's request ("start code trước").
  **Owner re-approval still pending** — then `set-status implementing`.   Branch: feat/024-temple-prayers-and-offerings
- Done: T018 (d97f9d3) map — west forest strip + "Ngoại ô phía tây", "Đường lên chùa" from street z = 0, compound
  24 × 16 map metres facing east, paifang 福, 4 bamboo groves, censer, 4 stone lanterns, hall on a two-tier podium with
  double stair, round door / windows, double hip-and-gable roof (top 13.5 units > control tower 9.2), 2D card; T019
  (0a33d40) S32 court with the same gate and hall (`temple-model.ts`), bamboo sway, outside 2D picture; test-cases.md:
  110 TC (9 rewritten to V26-67, TC-109 AC-2.7, TC-110 AC-4.7). Shared tests: city 38/38, temple 17/17 this session.
- Checked by eye (Playwright MCP, 1280 × 800): map zoom 0 % shows both outskirts and the forest on 4 sides; "Chỉ đường" →
  "Chùa" walks to the gate; S32 shows the gate, bamboo, censer and hall with the HV visible inside the gate.
- Open: owner re-approval of 024; `/test-module 024` (whole module, Chưa chạy).
- Verify with: node .sdd/scripts/sdd.mjs run test -- packages/shared/src/city.test.ts packages/shared/src/temple.test.ts

## Handoff 2026-11-30 18:30 — /module 024 (implementer)
- Status: 024 implementing — 17/17 tasks done   Branch: feat/024-temple-prayers-and-offerings @ see `git log -1`
- Done this session: T001 – T017 (commits 1b98ed1, a571d8a, 25817ec, 8cbb6cf, 8007c23)
- In progress: none
- Next: `/test-module 024` trong phiên mới (agent QA, Playwright MCP)
- Blockers / questions:
  - Owner / reviewer: §10 of the spec — prayers may be sensitive personal data (Decree 13/2023, minors); no consent or
    retention limit is implemented beyond the spec.
  - The prototype `screen-flow-design.html` has no S32 / T29 yet (spec is the reference).
  - 019 / 022 / 017 / 021 spec wording (10th building, 10th menu row, new ledger kind) to amend at their next spec change.
  - QA: use two real logins (hv1 / hv2) for REQ-11 — `/api/dev/session` without `userId` always returns the first HV.
- Verify with: node .sdd/scripts/sdd.mjs run test -- packages/shared/src/temple.test.ts packages/shared/src/city.test.ts

## Handoff 2026-12-03 — V26-95 spec + test cases sync (product-analyst)

- Status: 024 draft (reopened for V26-95, re-approval pending — `sdd approve` is the owner's)   Branch: feat/024-temple-prayers-and-offerings
- Done this session: folded the code-first decisions into spec.md / spec.html — **V26-73** (bamboo feet on their soil
  mound: §7 map #3, "Sân chùa" #4), **V26-85** ("Chánh điện" table #7: temple grounds on both sides of the hall, decorative;
  AC-5.1 wording unchanged), **V26-90** ("Chùa" = 6th of 8 top-level "Chỉ đường" rows: AC-3.1, AC-3.3, AC-3.4, NFR-9, §7),
  list / 2D order #17 before 019's #18 / #19 (AC-2.4), **V26-89** (**new AC-8.6, AC-10.7**: a saved prayer and a debited
  offering are reported once to 023, notice on S32; AC-10.6 clarifies mission xu belong to 023; §9, §10, §3), and the QA
  conflict TC-024 resolved as the code does: no "Ra sân chùa" while kneeling — tap the hall door, or "Đứng dậy" then "Ra
  sân chùa" (AC-4.4 reworded, AC-6.1 unchanged; §8); §12 "Session 2026-12-03 (V26-95)". test-cases.md: TC-011, TC-012,
  TC-016, TC-019, TC-024 expectations changed → "Chưa chạy" (previous result kept in the cell); **TC-112** (bamboo),
  **TC-113** (hall grounds), **TC-114 – TC-116** (023 reporting) added; summary 116: 90 Pass / 11 Fail / 1 Bị chặn / 10 Chưa
  chạy / 4 manual; other results of run 2026-12-01-0429 untouched. No AC withdrawn or renumbered; no code touched.
- Evidence: `sdd check 024` → 0 error(s), 0 warning(s); `check-spec-html 024` → ✓ 91 AC, 12 NFR; `check-spec-prototype
  024` → S24 – S28, S32, T29 not in the prototype, 47 labels / 21 messages missing (new from this sync: "Nhà sinh hoạt cộng
  đồng", "Trang trại bò sữa", "Công viên", "Khu trò chơi", "Số may mắn", "Điểm đến chỉ đường", "cầu nguyện ở Chùa", "Nhận
  thưởng" — prototype not edited).
- Next: owner re-approval (V26-95), then `/test-module 024` for the 10 "Chưa chạy" cases and the 11 open Fail cases.
- Blockers / questions: none.
- Verify with: node .sdd/scripts/sdd.mjs check 024

## Handoff 2026-12-04 — V26-96 remove the 2D fallback

- Status: 024 `implementing` (re-approved after V26-95; tasks added for the V26-95 ACs, code-first). Not committed.
- Done: Temple2D removed; S32 shows Scene3DError when 3D cannot run; open log no longer records a mode.
- Evidence: web + API tests 1972 / 1973 (only the known `packages/shared/src/api/session.test.ts`); build OK; `npm run typecheck --workspaces` 0. Repo-wide lint / `tsc -p tsconfig.json` fail only in QA scripts under `specs/*/testing/e2e` and untracked `.playwright-mcp/`, `combine-module-test/`.
- Open: spec change for V26-96 (ACs / test cases about the 2D version); QA scripts that use the 2D view must be rewritten; NG fixes per `docs/bugs/2026-12-04-qa-017-024-fix-plan.md`.
- Next: `/module 024` — fix the QA NG cases (plan above), then `/test-module 024`.

## Handoff 2026-12-04 — QA NG fixes (plan docs/bugs/2026-12-04-qa-017-024-fix-plan.md)

- Status: 024 `implementing`. Not committed.
- Done: locked HV redirected on its next action (TC-076); rejoin keeps presence (TC-078); door tap (TC-023); statue / altar targets (TC-028); no targets outside the side walls (TC-113); Esc focus (TC-102); Buddha robe, uṣṇīṣa, mouth (TC-111); S32 opening: perspective camera low and right of the gate, gate z 10 (TC-020, owner chose a lower camera); S26 hall `MAP_HALL` shows walls, round windows, round door (TC-008, 110); "Chùa" icon frames the gate (TC-016); `aria-posinset` / `aria-setsize` (TC-019); F1 wallet (TC-070); `return-to.ts` (TC-003).
- Evidence: `sdd run test` 2034 / 2035 (only the known `packages/shared/src/api/session.test.ts`); `npm run typecheck --workspaces` 0 errors; eslint apps + packages clean; build OK; targeted QA script replays per case (agents' scratch runs).
- Open: scripts: `helpers.ts` `toScreen` must read `data-camera` (TC-020, 021, 023 …); picture verdicts of TC-008, 016, 020, 110, 111 to re-judge; on phones the S26 facade is out of view (map turns −45°) and S32 shows only a sliver of the gate (AC-4.6 ≥ 40 px/m); TC-012 per V26-97; TC-072 timing on a quiet machine.
- Next: spec change V26-96 + V26-97 and test-case rewrites (product-analyst / `/module 024`), QA scripts rewritten for the removed 2D view, then `/test-module 024`.

## Handoff 2026-12-04 — V26-96 / V26-97 spec change (product-analyst)

- Status: 024 `draft` → `clarified` (owner re-approval pending — `sdd approve` is the owner's). Not committed. Branch: feat/024-temple-prayers-and-offerings
- Done: spec.md / spec.html — V26-96: AC-15.1 rewritten (no 2D → "Không tải được hình 3D" screen under the top bar), new AC-15.6 ("Về trang chủ" → S01); 2D parts marked "(bỏ 2026-12-04, V26-96)" in AC-2.4, AC-2.5, AC-6.5, NFR-1, NFR-8, NFR-10, §7, §8, §9; AC-1.6 narrowed to data / balance. V26-97 Q1: AC-2.4 "Chùa" = last list entry that opens a place (019 AC-11.1 and the code still list #18, #19 after it — assumption, §12). Owner camera decision: new AC-4.8 (low perspective opening view right of the gate), AC-4.6 (camera rises after the first walk; hall unchanged), AC-2.1 + §7 (S26 facade at ≥ 1024 px, side on portrait phones; plaque added to #5), NFR-11 exceptions at 360×640. QA fixes recorded: new AC-5.5 (taps outside the hall's side walls do nothing), AC-11.7 (locked / deleted HV refused on next action → A01), AC-11.8 (same-page reconnect keeps presence and cushion); AC-5.2, AC-11.6, AC-15.3 clarified; §7 "Chùa" icon framing. §12 "Session 2026-12-04 (V26-96, V26-97)". No AC renumbered (96 AC, 12 NFR).
- test-cases.md: rewritten TC-012, TC-100; changed TC-008, TC-016, TC-020, TC-028, TC-072 (quiet-machine re-run, 500 ms kept), TC-076, TC-078, TC-102, TC-110, TC-111, TC-113 → "Chưa chạy" (previous result kept in the cell); new TC-117 (3D chunk fails / context lost), TC-118 (same-page reconnect); Màn hình column filled for TC-112 – TC-116. Summary 118: 94 Pass / 4 Fail / 1 Bị chặn / 15 Chưa chạy / 4 manual.
- tasks.md: T021 (V26-96) and T022 (QA fixes, camera) added as `[ ]` — code is written (uncommitted); `/module 024` marks them done when it commits.
- Evidence: `node scripts/check-spec-html.mjs 024` → ✓ 96 AC, 12 NFR; `sdd check 024` → 0 error(s), 0 warning(s); `sdd trace 024` gaps = only missing QA scripts for AC-4.8, AC-5.5, AC-11.7, AC-11.8, AC-15.6 (no "has no task").
- Next: owner re-approval; `/module 024` commit + mark T021 / T022; QA rewrites scripts using the 2D view / top-down projection (`data-camera`), then `/test-module 024` for the 15 "Chưa chạy" and 4 Fail cases.
- Open: confirm the reading of V26-97 Q1 ("last entry that opens a place" vs. dropping #18 / #19 from 019's list).

## Handoff 2026-12-05 — V26-99 spec change (product-analyst)

- Status: 024 `draft` → `clarified` (owner re-approval pending — `sdd approve` is the owner's). Not committed. Branch: feat/024-temple-prayers-and-offerings
- Done: spec.md / spec.html — V26-99 folded in from the current code (`features/temple`, `chibi/adaptive-quality`, `chibi/context-guard`, `lib/load-with-retry`, `village/Scene3DError`). **Removed** AC-15.5 (low-FPS still mode) "(bỏ 2026-12-05, V26-99)". **Rewritten** AC-15.1 (3D error screen only after failed recovery), AC-4.7 (best quality; smooth edges by MSAA or pixel ratio 2; slow devices per AC-15.7). **New** AC-15.7 (adaptive quality: resolution → shadow detail → decoration rate ≥ 20/s, every motion kept — walks, bows, others walking, smoke / lanterns / bamboo; reduced motion the only still mode), AC-15.8 (context lost and back within 3 s → area, spot, pose, open box, typed text, live presence kept; no data reload), AC-15.9 (3D chunk retried 0,5 s / 1,5 s, one page reload per tab session, then the error screen), AC-15.10 (each error showing logged once with screen, reason, device class, no PII). **NFR** rewritten: NFR-1 (3D ready ≤ 2 / ≤ 3,5 / ≤ 1 s, back to S26 ≤ 0,5 / ≤ 1 / ≤ 0,3 s, chunk loads with the data), NFR-2 (fps ≥ 55 / p5 ≥ 45 mid, ≥ 30 / ≥ 25 low, 60 / ≥ 55 desktop; frames > 100 ms; long tasks ≤ 200 / 300 / 100 ms; memory ≤ 2 MB after 3 rounds; `sdd run perf`), NFR-10 (+ 3D error screen log); **new** NFR-13 (recovery reliability). §1, §7 (map motion), §8 (slow device, context restore, chunk retry, unrecoverable loss), §9, §10 (019 keeps S26 alive, ADR-0014), §12 "Session 2026-12-05 (V26-99)" with the known gaps (S32 ready 2,9 s mid / 6,6 s low vs 2 / 3,5 s; long tasks 0,27 / 0,51 s vs 0,2 / 0,3 s — budgets kept).
- test-cases.md: rewritten TC-104 (AC-15.7; Script emptied — old script checks stopped motion), TC-117 (retries + one reload; error only after 3 s of lost context; no script existed); changed TC-110 (pixel ratio by `data-quality`, script kept), TC-105 (now NFR-3, NFR-4, NFR-12); new TC-119 (context lost → restored within 3 s → continues with state), TC-120 (chunk retry / one reload), TC-121 (reason logging), TC-122 (perf budgets via `sdd run perf`, manual — 2026-12-05 numbers in the cell); QA-hook notes (`data-quality`, hooks only under `navigator.webdriver` / `?qa=1`, `WEBGL_lose_context`, `sat.chunkReload`). Summary 122: 93 Pass / 4 Fail / 1 Bị chặn / 19 Chưa chạy / 5 Thủ công.
- tasks.md: T023 `[x]` (V26-99 code done 2026-12-04 / 12-05) covering AC-4.7, AC-15.1, AC-15.5, AC-15.7 – AC-15.10.
- Evidence: `node scripts/check-spec-html.mjs 024` → ✓ 100 AC, 13 NFR; `sdd check 024` → 0 error(s), 0 warning(s); `sdd trace 024` gaps = only missing QA scripts (AC-4.8, AC-5.5, AC-11.7, AC-11.8, AC-15.6 – AC-15.10), no "has no task".
- Next: owner re-approval; QA rewrites TC-104, TC-117 and writes TC-119 – TC-121 scripts, then `/test-module 024`; perf work on S32 cold load and long tasks (plan P2-2 / P1-6).
- Open: V26-99 reverses the V26-96 answer «FPS thấp giữ 3D và dừng chuyển động» — owner to confirm on re-approval; plan §1 budgets were "đề xuất" (§8 unanswered) — applied as assumptions; no real-device measurement yet.

## Handoff 2026-12-05 — V26-101 S32 opens inside the main hall, courtyard removed (owner request, code-first)

- Status: 024 stays `implementing`; not committed.
- Done: `@sat/shared` temple.ts — plan = the hall only (removed `TempleArea`, `TEMPLE_COURT`, `COURT_HALL`, `COURT_BAMBOO`,
  `COURT_LANTERNS`, `templeAreaAt`, points gate / hallOut / censer; `templeMoveBodySchema`, `TemplePlayer` and the `move` event
  without `area`); API hub places a new / other-device entry at `hallIn`; web — S32 starts in the hall at the door, no
  courtyard art / camera / door taps / fade, panel without "Vào chánh điện" / "Ra sân chùa", text strings removed.
  Shared test updated (one area, 6 blockers, entry point): `sdd run test -- packages/shared/src/temple.test.ts` → 14 passed.
  `tsc --noEmit` api + web clean; eslint clean on the changed files. Checked in Chromium (dev API rebuilt and restarted)
  at 1280 × 800 and 390 × 844: opens at (40, 6) "stand", bar "Chánh điện", "Ngồi vào bồ đoàn" → kneels, panel "Lạy Phật /
  Cầu nguyện / Cúng dường / Đứng dậy", no failed /api/temple call.
- Open: spec 024 REQ-4 / AC-4.1 – 4.4 / AC-4.6 / §7 "Sân chùa" + test cases need the V26-101 spec change; saved scripts that
  start in the court or press "Vào chánh điện" / "Ra sân chùa" will fail until QA rewrites them.
- Next: spec change for V26-101 (024), then `/test-module 024`.

## Handoff 2026-12-05 — V26-102 bamboo no longer sways (owner request, code-first)

- Status: unchanged; not committed.
- Done: `temple-art.ts` — the 6 groves beside the hall are built statically in `hallGrounds` (same seeds / places); their sway, tick and dispose code removed from `templeMotionSteps` (one `yield` kept after the smoke). Decision V26-102 in `docs/steering/decisions.md`. eslint + `tsc --noEmit` (web) clean; S32 checked in Chromium
  1280 × 800: the groves are drawn, the same strip is pixel-identical 1.5 s later, no console errors.
- Open: spec wording about swaying bamboo + test cases (spec change for V26-102); a saved script that expects the bamboo to
  move will fail until QA rewrites it.

## Handoff 2026-12-08 — V26-101 / V26-102 spec change (product-analyst)

- Status: 024 `draft` → `clarified` (owner re-approval pending — `sdd approve` is the owner's). Not committed. Branch: feat/024-temple-prayers-and-offerings
- Done: spec.md / spec.html — V26-101 (S32 opens inside the main hall, courtyard removed) and the 024 part of V26-102 (bamboo static) folded in from the current code. REQ-4 renamed "Opening inside the main hall — Vào chùa: mở ngay trong chánh điện (S32)". **Withdrawn** (numbers kept, "(bỏ 2026-12-08, V26-101 — …)"): AC-4.3, AC-4.4, AC-4.5, AC-4.8. **Rewritten**: AC-1.1 (area name always "Chánh điện"), AC-4.1 (opens in the hall at the door facing the Buddha, panel of AC-5.4 / AC-6.7), AC-4.2 (walk in the hall; the door is an obstacle → nearest floor, never leaves), AC-4.6 (hall camera only), AC-4.7 (gate / facade comparison dropped), AC-5.4 (only "Ngồi vào bồ đoàn"), AC-6.7 (practice buttons + "Ngồi vào bồ đoàn" disabled), AC-11.1 (everyone in S32 sees each other), AC-11.6 (last-opened place starts inside the hall door), AC-11.7, AC-11.8 (no area), AC-15.2 (no "Vào chánh điện" / "Ra sân chùa" / area announcement), AC-15.4, AC-15.7 (no area fade, bamboo dropped, candle flames added), AC-15.8 (no area); NFR-1, NFR-2, NFR-10, NFR-11, NFR-13. §7: "Khu vực của S32", "Người ở chùa", map table #3 and "Chánh điện" #7 bamboo static, "Sân chùa" table withdrawn (history note), UI strings; §8 edge cases (door tap, old client sending an area, bamboo); §9 out of scope; §10; §12 "Session 2026-12-08 (V26-101, V26-102)". spec.html prose (lede, callout, US-1 / US-8, F-1 flow, REQ notes, state diagram + table, S32 row, entities, tables, UI strings, edge rows, out of scope, 019 dependency, open questions, clarifications) mirrored.
- test-cases.md: **withdrawn** TC-022, TC-023, TC-024, TC-025 (rows kept, status "Bỏ — …"); **rewritten / expectation changed** ("Chưa chạy — sửa 2026-12-08 (V26-101/V26-102: …) · trước: …", Script column untouched): TC-001, TC-002, TC-020, TC-021, TC-026, TC-030, TC-038, TC-072, TC-073, TC-078, TC-100, TC-101, TC-103, TC-104, TC-110, TC-112, TC-113, TC-117, TC-119, TC-120; **new** TC-123 (bamboo still on S26 and S32 while smoke / lanterns / flames move). Shared notes: `data-area` always "hall", `data-camera.kind` always "orthographic". Summary 123: 80 Pass / 3 Fail / 1 Bị chặn / 30 Chưa chạy / 5 Thủ công + 4 Bỏ. Run note lists the saved scripts QA must rewrite (`testing/e2e/helpers.ts` `enterHall` / court points / `toScreen` court branch, every script calling `enterHall(`, the court / perspective scripts, TC-112 importing the removed `COURT_BAMBOO`, TC-113 bamboo motion).
- tasks.md: T024 `[x]` (V26-101 / V26-102 code done 2026-12-05).
- Steering: `docs/steering/decisions.md` V26-101 status and the 024 part of V26-102 → spec / test-case change written; `docs/steering/product.md` 024 row + glossary "Chùa / Sân chùa / Chánh điện / Bồ đoàn" (S32 opens inside the hall, bamboo static).
- Evidence: `node scripts/check-spec-html.mjs 024` → ✓ 100 AC, 13 NFR; `node .sdd/scripts/sdd.mjs check 024` → 0 error(s), 0 warning(s); `sdd trace 024` gaps = only ACs without a saved QA script (AC-4.8 — now withdrawn —, AC-5.5, AC-11.7, AC-11.8, AC-15.6 – AC-15.10), no "has no task". `node scripts/check-spec-prototype.mjs 024` → ✗ as before: S32 / S26 / S24 / S25 / S27 / S28 / T29 are not in the prototype, so 50 labels / 21 messages are missing — not caused by the courtyard (prototype not edited).
- Next: owner re-approval; QA rewrites `helpers.ts` and the listed scripts, then `/test-module 024`.
- Open: none new — detail choices logged as assumptions in spec §12 "Session 2026-12-08" (door tap = obstacle, full-hall panel, no area announcement, old client's area ignored, candle flames in AC-15.4 / AC-15.7, NFR adjustments).

## Handoff 2026-12-08 — /test-module 024 (QA run 2026-12-08-1457)

- Status: `implementing` (unchanged — Verdict FAIL). Not committed. Branch: feat/024-temple-prayers-and-offerings
- Done: full QA run after V26-99 / V26-101 / V26-102 — **108 / 114 E2E / API Pass**, 5 Fail, 1 Bị chặn, 5 Thủ công, 4 Bỏ.
  Report: [testing/runs/2026-12-08-1457/report.md](testing/runs/2026-12-08-1457/report.md). QA rewrote `testing/e2e/helpers.ts`
  (`inHall`, orthographic camera; alias `enterHall` kept for 023 / 025), deleted TC-022 – TC-025, rewrote / added the scripts listed
  in the report. test-cases.md, verification.md (QA section, Verdict FAIL) and trace.md updated.
- Failing (app):
  - TC-008 (AC-2.1): hall roof on S26 has no upturned eave tips (đầu đao) on either tier; every other feature passes.
  - TC-013 (AC-2.5): back from S32 (opened by tapping the building) the chibi is at the temple door at zoom 50 % but not centred
    in the map part (sx 331 vs 195, sy 367 vs ≈ 460 at 390 × 844) — the kept-alive S26 camera is not re-centred.
  - TC-016 (AC-3.1): the "Chùa" icon of "Chỉ đường" frames the whole compound (wall, bamboo); the paifang is a small patch in a corner.
  - TC-078 (AC-11.6): in the older tab "Dùng ở đây" keeps the HV's own chibi where it was (33; −2.51) instead of starting just inside
    the hall door; the other HVs see it at the door.
  - TC-104 (AC-15.7): `data-quality` stays 3 for 15 s after `__templeFps = 0` — decoration-only frames never feed the adaptive quality,
    so it never rises while nobody moves; also the QA hook reports "kneel" (not "pray") during a bow on a cushion (test case expects
    "pray" 4 – 8 s) — fix the hook or ask for the test case wording.
- Blocked: TC-079 (AC-12.1) — T23 of 016 is a placeholder.
- Upstream: `sdd trace 024` gaps AC-4.3, AC-4.4, AC-4.5, AC-4.8 — withdrawn ACs still in spec.md; product-analyst / trace tool.
- Next: `/module 024` — sửa TC-008, TC-013, TC-016, TC-078, TC-104; then `/test-module 024`.

## Handoff 2026-12-08 — fix QA NG of run 2026-12-08-1457 (implementer)

- Status: `implementing`. Not committed, not built (the 019 QA replay was using the shared `dist`). Branch: feat/024-temple-prayers-and-offerings
- Fixes (code only; no spec, test case or saved script touched):
  - TC-008 (AC-2.1): `roofHeight` (`temple/temple-model.ts`) — the old corner term is 1 along every eave, so it only lifted the whole
    eave line; added a tip term `(a·c)^5` that sweeps the four corners up (飞檐) on both tiers, S26 and S32 (ridge, gable line, plaque
    heights unchanged: the term is 0 at u = 0 or v = 0).
  - TC-013 (AC-2.5, 019 AC-4.3): the return focus on the building's label called `reveal`, which re-centred the view on the wide
    compound; `VillageMap.tsx` now skips `reveal` for that programmatic return focus (keyboard focus still reveals).
  - TC-016 (AC-3.1): `partBox` (`village/city-scene.ts`) never found parts merged into a static mesh (their stand-ins are outside
    the group), so the "Chùa" icon fell back to the whole compound; it now looks the part up by name with its kept box first.
  - TC-078 (AC-11.6): new scene method `enter()` (`temple-scene.ts`); "Dùng ở đây" (`TemplePage.tsx` `takeover`) puts the chibi just
    inside the hall door, standing, clears the seat / bow state, then reconnects (the hub moves it to `ENTRY` for the others).
  - TC-104 (AC-15.7): `createAdaptiveQuality.frame(dt, elapsed?)` (`chibi/adaptive-quality.ts`, tests first: 2 new cases red → green);
    the temple loop measures every drawn frame (motion or decorations) by the gap to the next animation frame and counts the time
    since the previous measurement, so a still hall with smoke / lanterns / flames steps back up after ~10 s smooth; the forced
    `__templeFps` path is not mixed with real measurements. QA hook `data-you` now reports `pray` during any bow (standing or on a
    cushion; the drawn figure is unchanged) — TC-033 / TC-119 accept `kneel` or `pray`, TC-038 (standing bow) unchanged.
- Evidence: `npx tsc -p apps/web --noEmit` exit 0; eslint + prettier clean on the touched files; `sdd run test -- --project web
  src/features/chibi src/features/temple src/features/village` → Test Files 5 passed (5), Tests 21 passed (21).
- Next: `sdd run build`, then replay TC-008, TC-013, TC-016, TC-078, TC-104 (+ TC-033, TC-038, TC-119 for the hook, 019 TC-115 /
  icon cases for `partBox` / return focus); TC-079 stays blocked on 016.

## Handoff 2026-12-09 — /test-module 024 rerun (QA run 2026-12-08-2359-rerun)

- Status: `implementing` (unchanged — Verdict FAIL). Not committed. Branch: feat/024-temple-prayers-and-offerings
- Done: replayed TC-008, TC-013, TC-016, TC-078, TC-104 (fixed) + TC-033, TC-038, TC-119 (hook `pray`) on the prebuilt dist (23:57),
  own server :4261 — **6 / 8 Pass**; module now **111 / 114 E2E / API Pass**, 2 Fail, 1 Bị chặn (TC-079), 5 Thủ công, 4 Bỏ.
  Results: [testing/runs/2026-12-08-2359-rerun/results.json](testing/runs/2026-12-08-2359-rerun/results.json) (report.md could not be
  written by the QA sub-session; summary here). Scripts: TC-008 eave verdict → `true` (screenshots show upturned corners on both tiers);
  TC-104 logs the browser's frame intervals during step 6 (diagnostic only); TC-016 comment only.
- Failing (app):
  - TC-016 (AC-3.1): the "Chùa" icon is unchanged — whole compound (hall roof, bamboo, wall corners), gate a small patch in a corner
    (1280: lower right, 390: upper right). The dist contains the `partBox` fix (`iconPoints('temple')`, `village/city-scene.ts:1672-1679`),
    so `partBox('temple','gate' | 'hall')` probably still returns an empty box at icon time and falls back to `buildingCorners('temple')`
    (check what the throttled icon drawing sees: `parts` / `staticBoxes` of the temple).
  - TC-104 (AC-15.7): step 6 `data-quality` stays 3 for 15 s after `__templeFps = 0` while the page runs at 60 fps (901 frames, median
    16.7 ms, 100 % < 20 ms). `temple/temple-scene.ts` writes `data-quality` only when `qaDue` (line 600), and `qaDue` is set only on a
    `changed` frame (lines 698-700) — decoration-only frames never refresh the hook; either the level really does not rise or the hook
    is stale. Refresh the hook on `quality.onChange` and re-check the step-up on decoration-only frames.
- Pass now: TC-008 (upturned eaves), TC-013 (re-centred on return), TC-078 ("Dùng ở đây" re-places own chibi), TC-033 / TC-038 / TC-119.
- Blocked: TC-079 (T23 of 016). Upstream: trace gaps AC-4.3 / 4.4 / 4.5 / 4.8 (withdrawn ACs still in spec.md).
- Next: `/module 024` — sửa TC-016, TC-104; then replay those two.

## Handoff 2026-12-09 — sửa TC-016, TC-104 (implementer, sau QA 2026-12-08-2359-rerun)

- Status: `implementing`. Không commit. Branch: feat/024-temple-prayers-and-offerings
- Done:
  - TC-016 (AC-3.1): `village/city-scene.ts` `iconPoints('temple')` — chánh điện rộng 24 m (gần cả khuôn viên) nay được cắt cả theo
    bề ngang (≈ 1,2 × bề ngang cổng quanh tâm cổng) chứ không chỉ theo chiều sâu (45 % phía trước), trục sâu / ngang tính từ vị trí
    cổng so với điện; khung hình còn cổng + phần giữa mặt tiền và mái hai tầng.
  - TC-104 (AC-15.7): `temple/temple-scene.ts` — móc QA ghi lại `data-quality` khi bậc chất lượng đổi, kể cả khi chánh điện đứng yên
    (trước: chỉ sau khung có chuyển động, nên bậc đã nâng mà thuộc tính vẫn 3).
  - Vitest village + temple: 2 files, 5 tests passed.
- Next: build lại rồi `/test-module 024 TC-016` và `TC-104` (replay). Spec V26-103 (AC-4.3/4.4/4.5/4.8 viết lại thành AC phủ định) đang làm.
- Verify with: node .sdd/scripts/sdd.mjs run test:modules -- 024 TC-016

## Handoff 2026-12-09 — /test-module 024 rerun (QA run 2026-12-09-0532-rerun)

- Status: `clarified` (chờ duyệt lại V26-103) — không đổi trạng thái. Không commit. Không dựng lại (dist 05:30).
- Done: replay TC-016, TC-104 sau bản sửa; viết và chạy script mới TC-022, TC-023, TC-024, TC-025 (AC-4.3, AC-4.4, AC-4.5 phủ định) và
  TC-124 (AC-4.8) — **4 / 7 Pass**; module **115 / 118 E2E / API Pass**, 3 Fail, 1 Bị chặn (TC-079), 5 Thủ công, 0 Chưa chạy.
  `sdd trace 024`: **Gaps None**. Kết quả: [testing/runs/2026-12-09-0532-rerun/results.json](testing/runs/2026-12-09-0532-rerun/results.json).
- Pass: TC-104 (`data-quality` 3 → 2 sau 15 s bỏ giả lập), TC-022, TC-023 (chạm cửa đứng / quỳ: dừng ngay trong cửa, không tối, vẫn
  "hall"), TC-124 (luôn orthographic / "hall" sau đi, đổi cỡ, "Dùng ở đây", mất / có lại hình; bồ đoàn trước = sau, mép sàn song song).
- Failing:
  - TC-016 (AC-3.1, app): biểu tượng "Chùa" gần như y hệt trước bản sửa — cả khuôn viên, cổng nhỏ ở góc. `iconPoints('temple')`
    (`village/city-scene.ts:1676-1678`) có lẽ vẫn rơi về `buildingCorners('temple')` vì `partBox('temple','gate' | 'hall')` rỗng lúc vẽ
    biểu tượng — bản sửa cắt khung không có tác dụng. Kiểm `parts` / `staticBoxes` của chùa khi vẽ biểu tượng.
  - TC-024 (AC-4.4), TC-025 (AC-4.5): kỳ vọng phủ định đều đạt; chỉ bước 3 "POST bot 24 / 24, chờ bảng dưới đổi" không đạt trong 15 s:
    `TempleHub.addBots` cho bot vào chỗ chỉ bằng sự kiện `join`, `temple-live.ts` (`case 'join'`) không đọc `player.seat` → trang đang
    mở không biết bồ đoàn kín (HV thật luôn vào với `seat: null` rồi `sit`). Sửa móc dev (phát `sit` cho bot ngồi) hoặc reducer `join`.
- Blocked: TC-079 (T23 của 016).
- Next: `/module 024` sửa TC-016 và móc bot (TC-024 / TC-025), rồi replay ba ca đó; chủ dự án duyệt lại spec (V26-103).
- Verify with: node .sdd/scripts/sdd.mjs run test:modules -- 024 TC-016

## Handoff 2026-12-09 06:30 — sửa tiếp TC-016, TC-024 / TC-025 (implementer, sau QA 2026-12-09-0532-rerun)

- Status: `clarified` (V26-103, chờ duyệt lại). Không commit. Branch: feat/024-temple-prayers-and-offerings
- Done:
  - TC-016: đo trên trình duyệt (log tạm, đã gỡ) — hộp `gate` / `hall` đúng (không rơi về `buildingCorners`); khung vẫn rộng vì giữ
    45 % chiều sâu chánh điện. Nay chỉ giữ lớp mặt tiền 15 % (có mái hai tầng phía trước) trong ±0,4 × bề ngang cổng; hướng nhìn chéo
    giữ theo 019 AC-14.7. Cổng là phần chính của hình; góc hình vuông còn chút tre / tường (không tránh được ở hướng chéo).
  - TC-024 / TC-025: `temple/temple-live.ts` — sự kiện `join` của người đã ngồi (bot dev ngồi sẵn) chiếm bồ đoàn ngay trên trang đang mở.
  - lint sạch, typecheck exit 0, test 115 files / 2162 tests passed, build OK.
- Next: QA chạy lại TC-016, TC-024, TC-025 (đang chạy).

## Handoff 2026-12-09 — /test-module 024 rerun (QA run 2026-12-09-0601-rerun)

- Status: `clarified` (chờ duyệt lại V26-103) — không đổi trạng thái. Không commit. Không dựng lại (dist ~06:30). Máy chủ kín cổng 4266 (đã dừng).
- Done: replay TC-016, TC-024, TC-025 sau bản sửa 06:30 — **2 / 3 Pass**; module **117 / 118 E2E / API Pass**, 1 Fail (TC-016),
  1 Bị chặn (TC-079), 5 Thủ công, 0 Chưa chạy. `sdd trace 024`: **Gaps None**. Kết quả:
  [testing/runs/2026-12-09-0601-rerun/results.json](testing/runs/2026-12-09-0601-rerun/results.json).
- Pass: TC-024, TC-025 — bảng dưới / dòng của trang đang mở đổi ngay khi 24 bot ngồi kín (không cần mở lại S32); kỳ vọng phủ định vẫn đạt.
- Failing:
  - TC-016 (AC-3.1, app, đã tiến bộ): ảnh biểu tượng "Chùa" (DPR 3, phóng 4 lần `screenshots/TC-016-*-icon-x4.png`) — cổng nay là phần
    rõ (4 cột đỏ chân vàng, 3 mái), mái hai tầng chánh điện phía sau, không còn phía sau khuôn viên. Còn trong khung: 1280 — khóm tre
    chiếm góc trên phải (≈ 1/6 bề rộng × 1/3 bề cao, không phải mảnh nhỏ), mảnh tre góc dưới trái, tường bao đỏ mép phải / mép dưới;
    390 — tường bao đỏ dọc mép trên tới cổng, mảnh tre góc trên trái / dưới phải, đoạn tường bên phải cổng. Test case đòi "không có
    tường bao, khóm tre" → vẫn Fail. Gợi ý: ẩn tường / tre sân trước khi vẽ biểu tượng (hoặc khung hẹp hơn); kỳ vọng giữ nguyên.
  - Script: TC-016 phán định "cổng là phần rõ" → `true` theo ảnh lần này, "chỉ cổng và phần trước chánh điện" giữ `false`;
    TC-024 / TC-025 chỉ thêm chú thích.
- Blocked: TC-079 (T23 của 016).
- Next: `/module 024` sửa tre / tường trong biểu tượng "Chùa" rồi replay TC-016; chủ dự án duyệt lại spec (V26-103).
- Verify with: node .sdd/scripts/sdd.mjs run test:modules -- 024 TC-016

## Handoff 2026-12-09 — /test-module 024 rerun (QA run 2026-12-09-0612-rerun)

- Status: `clarified` (chờ duyệt lại V26-103) — không đổi trạng thái. Không commit. Không dựng lại (dist 06:10). Máy chủ kín cổng 4267 (đã dừng).
- Done: replay TC-016 sau bản sửa biểu tượng "Chùa" bằng mặt phẳng cắt — **Pass**; module **118 / 119 E2E / API Pass**, 0 Fail,
  1 Bị chặn (TC-079), 5 Thủ công, 0 Chưa chạy. `sdd trace 024`: **Gaps None**. Kết quả:
  [testing/runs/2026-12-09-0612-rerun/results.json](testing/runs/2026-12-09-0612-rerun/results.json).
- TC-016: ảnh biểu tượng phóng 4 lần (`screenshots/TC-016-*-icon-x4.png`) chỉ còn cổng ba gian (4 cột đỏ chân vàng, 3 mái) + phần trước
  chánh điện với mái hai tầng, nền màu trời; không tường bao, không khóm tre, không phía sau khuôn viên (1280 và 390).
  Script: phán định "chỉ cổng và phần trước chánh điện" → `true` theo ảnh lần này (lô 1 với phán định cũ đỏ, lô 2 xanh).
- Blocked: TC-079 (T23 của 016).
- Next: chủ dự án duyệt lại spec (V26-103); sau đó `/test-module 024` toàn module trước khi đặt `verified`.
- Verify with: node .sdd/scripts/sdd.mjs run test:modules -- 024 TC-016

## Handoff 2026-12-09 07:00 — TC-016 lần 3 (implementer)

- Done: biểu tượng "Chùa" vẽ với `renderer.clippingPlanes` (chỉ lúc vẽ biểu tượng đó): vùng = cổng + trọn chiều sâu chánh điện, giới
  hạn trong bề ngang cổng; khung = cổng + nửa trước chánh điện (có nóc mái). Tre và tường bao nằm ngoài bề ngang cổng nên không vào
  hình. QA 2026-12-09-0612-rerun: TC-016 Pass; 019 hồi quy biểu tượng 27/27 (NFR-10 ≤ 1,4 s).
- Next: chủ dự án duyệt lại 024 (V26-103); TC-079 chờ 016 T23.
