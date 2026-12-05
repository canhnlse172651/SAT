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
