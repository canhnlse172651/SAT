# Progress — 019 Giải trí — bản đồ làng 3D và sảnh chờ

## Handoff 2026-12-02 — V26-94 group rows: icon left, name right (implementer)

- Status: 019 implementing; logged in decisions.md (V26-94) — spec not updated. Not committed.
- Done: `DirectionsMenu.tsx` — a group row renders icon → name → chevron; other rows name → icon.
- Checked: typecheck + eslint clean; build OK; headless 1440 × 900 menu with "Giao tiếp" open; no console errors.

## Handoff 2026-12-02 — V26-93 loading screen while S26 loads (implementer)

- Status: 019 implementing; logged in decisions.md (V26-93) — spec not updated. Not committed.
- Done: `VillagePage.tsx` — `mapReady` from VillageMap `onScene`; full-window `.village-loading[data-loading=page]` while the 3D map is not ready; MissionsLayer inactive until then.
- Checked: typecheck + eslint clean; build OK; headless: direct /giai-tri shows the screen, gone as soon as scene = 3d; tab tap S01 → screen after ≈ 0.2 s, map ready ≈ 1.5 s; no console errors.

## Handoff 2026-12-02 — V26-92 "Chỉ đường" rows: name left, icon right (implementer)

- Status: 019 implementing; logged in decisions.md (V26-92) — spec not updated. Not committed.
- Done: `DirectionsMenu.tsx` row order name → chevron → icon.
- Checked: eslint clean; build OK; headless 1440 × 900 and 390 × 844 menu + "Công viên" submenu; no console errors.

## Handoff 2026-12-02 — V26-91 "Chỉ đường" submenus beside the menu (implementer)

- Status: 019 implementing; owner change coded, logged in decisions.md (V26-91) — spec not updated. Not committed.
- Done: `DirectionsMenu.tsx` — group rows open a second `.village-guide.village-guide--sub` menu (`#village-guide-submenu`)
  placed beside the main one level with the group row, or over it with "Quay lại · {nhóm}" when there is no room;
  keyboard → / ← / Escape between the two; focus returns to the group row after it closed. `village.css`: open group row
  highlight, → chevron, phone overlay.
- Checked: typecheck + eslint clean; full suite (see decisions / this run); build OK; headless 1440 × 900 and 390 × 844:
  menu height 380 px before and after opening "Giao tiếp" (9 rows beside / 10 with "Quay lại" over it), ← back to
  "Giao tiếp", ↑↑ "Công viên", → opens its 3 rows, ↓ Enter "Hồ và cầu gỗ" walks to the bridge and closes the menus; no
  console errors.
- Verify with: open S26, "Chỉ đường" → "Giao tiếp".

## Handoff 2026-12-02 — V26-90 shorter "Chỉ đường" menu (implementer)

- Status: 019 implementing; owner change coded, logged in decisions.md (V26-90) — spec not updated. Not committed.
- Done: `village-items.ts` DESTINATIONS — group row "Công viên" (Quảng trường, Hồ và cầu gỗ, Chòi nghỉ mát under it);
  "Ga tàu" / "Sân bay" moved under "Giao tiếp"; `@sat/shared` DESTINATION_IDS + `park` (walks to the plaza);
  `city-scene.ts` icon of `park` = the park block. city.test.ts expects `park`.
- Checked: typecheck + eslint clean; full suite 1977 passed / 1 failed (`session.test.ts`, unrelated); build OK; headless
  1440 × 900: 8 top rows, "Công viên" opens its 3 rows, "Giao tiếp" opens 7 topics + Ga tàu + Sân bay; "Sân bay" walked
  the chibi to its door (9.95, 61.9); no console errors.
- Open: spec change (019 / 021 / 022 / 024 row wording); QA cases on the menu rows.
- Verify with: node .sdd/scripts/sdd.mjs run test -- packages/shared/src/city.test.ts

## Handoff 2026-12-02 — V26-86 the chibi walks again after the slow-device fallback (implementer)

- Status: 019 implementing; owner bug report coded, logged in decisions.md (V26-86) — **spec 019 AC-11.6 / AC-15.5 not
  updated yet**. Not committed.   Branch: feat/024-temple-prayers-and-offerings
- Cause: the < 20 fps / 5 s fallback (AC-11.6) set `moving = false`, and `setGoal` used `moving` to decide "jump to the
  target"; the heavier town (V26-69 – V26-85) made the fallback fire on the owner's machine, so every click jumped.
- Done: `city-scene.ts` — new option `walk` / `setWalk()` (false only under reduced motion) decides the jump for the HV's
  chibi and the other HVs; the walking trot ticks while walking even when the decorative motion is stopped; the watchdog
  ignores the frames that draw the "Chỉ đường" icons. `VillageMap.tsx` passes `walk: !reduced` and calls `setWalk`.
- Checked: typecheck + eslint clean; full suite 1974 passed / 1 failed (`packages/shared/src/api/session.test.ts`,
  unrelated); build OK; headless 1440 × 900 with CPU throttled ×30 until `scene: still`, then a click — the chibi walked
  (0, 2.5) → (8.4, −1.4) over ≈ 2 s, `walking: true` in between; same without throttling; no console errors.
- Open: spec change for V26-86 (019 AC-11.6, AC-15.5; 020 AC-2.4); QA cases of AC-11.6 / AC-15.5 to re-run.
- Verify with: node .sdd/scripts/sdd.mjs run test -- apps/web/src/features/village

## Handoff 2026-11-05 — /module 019 (implementer)
- Status: 019 implementing, 14/14 tasks   Branch: develop @ 86e2dd0 (+ T014 docs commit)
- Done this session: lean plan, tasks, test-cases.md (62 TC, 54/54 AC with E2E/API), then
  - T001 (test-first) S26 `/giai-tri`, S27 `/giai-tri/:game` in area selfStudy; S22's path redirects to S26.
  - T002 (test-first) HV tab "Giải trí" right after "Tự học" with a new `map` icon; none in the GV shell.
  - T003 – T011, T013 `features/village/`: `VillagePage` (S26: bar, balance + "Lịch sử xu", loading screen, Store,
    "Sắp ra mắt" note), `village-scene.ts` (three, primitives only: ground, river with pebble banks and bridges, paths,
    instanced trees, huts, tiles, mountains, 6 buildings; orthographic camera, fit-all = zoom 1, max 3×, pan clamped to the
    village; portrait phones turn the camera 90°), `VillageMap` (floating name pills = keyboard list, arrows, drag / wheel /
    pinch / buttons, > 10 px is a drag, building tap by raycast, glow ring on hover / focus), `VillageGrid` (2D),
    `LoadingOverlay`, `village-store` (≥ 600 ms, 15 s limit, retry, focus back), `LobbyPage` (S27, A05 for other slugs),
    `RunnerLobby`, `QuizLobby`, `Figure2D`; `--village-*` tokens (test-first).
  - T012 the Store opened directly goes back to S26; S23 / S25 "Về Trò chơi" / "Thoát" reach S26 through the S22 redirect.
  - T014 DESIGN.md S26 / S27; foundation e2e tab list now has 6 tabs.
- Commits: one per task for T001, T002, T012, T014; **T003 – T011 and T013 share one commit (f897244)** — the map, the
  store, the loading screen and the lobby import each other, so they could not land separately with a green build.
- Evidence (this session):
  - `run test`: 1725 passed, 1 failed — the pre-existing `packages/shared/src/api/session.test.ts` (uncommitted work of
    another session, not touched). `run typecheck` clean; `run lint` 0 errors in apps/ packages/; `run build` ok;
    `run test:e2e` 10 passed.
  - Chromium walks on the hermetic server (scratch scripts): 30 / 30 checks at 360×640, 390×844, 1280×720, 1920×1080 —
    tab → S26 full window, title focused, "12.500 xu", 6 items in §7 order, every name inside the window, no overlap,
    clear of the bar; zoom buttons off at 1× / 3×; a drag that starts on a name pans and opens nothing; "Sắp ra mắt" line
    for 3 s; "Lịch sử xu" sheet; loading screen within ~120 ms and the lobby after ≥ 600 ms; lobby title focused, runner
    facts + settings, no shell, "Vào chơi" in view; "Quay lại bản đồ" → focus on the building; quiz lobby only "Âm
    thanh", "Vào chơi" → S25 rules 1/8, "Thoát" → S26; Store at once and back with focus; `/tu-hoc/tro-choi` → S26;
    `/giai-tri/cua-hang` → A05; direct S26 "Quay lại" → S01. No WebGL: 2D note + 6 cards, 2D figure, "3D" off and
    "Chế độ đơn giản" chosen with the 017 line. Reduced motion: `scene: still`, frames identical.
- Notes for QA (`/test-module 019`): see "Đã xây (2026-11-05)" in test-cases.md (`[data-village]`, `data-item`, 2D flags,
  radios, switches, loading `data-loading`). At 3× some names leave the window — start drags in the middle of the map.
- Next: `/test-module 019` trong phiên mới (agent QA, Playwright MCP)
- Blockers / questions:
  - AC-3.1 (S13 "Trò chơi" card → S26) waits for 012 to build S13; TC-010 should be "Bị chặn" until then.
  - Impact on 017 (recorded in spec §10 / V26-44, 017 spec not edited): S22 page is no longer shown (its `GamePage.tsx`
    is now unused but left in 017's folder for its owner); the runner's sound now starts **off** on a device where the HV
    never turned it on (019 AC-8.6 — 017 used to default on); "Vào chơi" passes the lobby's sound to `POST /api/game/runs`
    (S22 always sent `true`).
  - 018 entry ACs still name S22 (to be reworded at 018's next spec change).
- Verify with: node .sdd/scripts/sdd.mjs run test -- apps/web/src/app/routes.test.tsx apps/web/src/layouts apps/web/src/styles

## Handoff 2026-11-05 (2) — /module 019, V26-45 city map and walking chibi (implementer)
- Status: 019 implementing, 21/21 tasks   Branch: develop @ 56d15a3 (+ T021 docs commit)
- Done this session: 019 re-approved (V26-45) → plan / tasks T015 – T021 / test-cases (77 TC, 68 / 68 AC) appended, then
  - T015 (test-first) `--city-*` tokens replace `--village-*` (`styles/tokens.test.ts`: hex, village gone, ring / marker 3 : 1).
  - T016 – T020 `features/village/`: `city-layout.ts` (street grid, plaza, park, §7 building plans with door points, walk grid,
    A* + smoothing, nearest walkable point), `city-art.ts` (canvas textures, batch builder, houses / shops / furniture / trees,
    fountain, pond, the six buildings), `city-scene.ts` (DPR ≤ 2, antialias, static soft shadows, 45° / −45° view, walking 011
    figure with ring, arrow and see-through silhouette, target marker, door walk then act, camera follow, "Về nhân vật",
    reduced motion jumps, 1 × resolution before stopping on a slow device); `VillageMap` / `VillagePage` wiring (pointer taps
    walk, Enter / Space act at once and stop the walk, "Lịch sử xu" stops it, default figure line, fit below the measured bar).
    `village-scene.ts` removed. `features/chibi` unchanged (the `run` pose trots, ticked 1.7 × faster).
  - T021 DESIGN.md S26 section, "Đã xây V26-45" notes in test-cases.md.
- Commits: T015 0b29991; **T016 – T020 share one commit (56d15a3)** — layout, art, scene and the map component depend on each
  other, no green build in between.
- Evidence (this session):
  - `run test`: 1727 passed, 1 failed — the pre-existing `packages/shared/src/api/session.test.ts` (another session's uncommitted
    work, not touched). `run typecheck` clean; `run lint` 0 errors in apps/ packages/ (46 errors only in the untracked
    `combine-module-test/` of another session); `run build` ok (city chunk 36 kB, 14.6 kB gzip); `run test:e2e` 10 passed.
  - Chromium with GPU on the hermetic server (scratch scripts): city walk 27 / 27 checks at 360×640, 390×844, 1280×720,
    1920×1080 — 6 names + chibi in the fitted view, no overlap, clear of the bar and the buttons; tap → walking + goal, 0 samples
    off the walkable surface, stops at the goal, path ≤ 1.2 × grid; pond tap → walkable point; name tap → walk (pending +
    highlight) → loading → S27; back → at the runner door facing the street, focus on its name; at the door → loading at once;
    plaza → farthest door 5.0 s; re-target Store → quiz opens only the quiz lobby; "Lịch sử xu" stops the walk, Store never
    opens; Enter on "Cửa hàng" → S24 at once, back → at its door; "Về nhân vật" centres; follow keeps ≥ 20 % from the edges;
    a drag pans without walking and stops following. Old S26 / S27 walk (Enter instead of clicks) all pass at the 4 sizes;
    2D + reduced motion pass (no "Về nhân vật" in 2D; reduced: chibi at the goal at once). Default figure: line ≥ 3 s, walk OK.
    60 fps at 1280×720 on Intel UHD 630; headless software rendering ~3 fps (timing cases need the GPU flags, see test-cases).
- Next: `/test-module 019` trong phiên mới (agent QA, Playwright MCP); then `/module 020` (online city, chat — needs a
  real-time transport ADR and dependency).
- Blockers / questions: AC-3.1 still waits for 012's S13 (TC-010 "Bị chặn"). 011 spec still says only classmates see a chibi
  (recorded in 020 §10).
- Verify with: node .sdd/scripts/sdd.mjs run test -- apps/web/src/styles apps/web/src/app/routes.test.tsx

## Handoff 2026-11-05 (3) — /module 019, V26-47 (implementer)
- Status: 019 implementing, 26/26 tasks   Branch: develop
- Done this session: user feedback on the S26 map (central park, varied house styles, games in one "Khu trò chơi" lot) →
  spec change V26-47 by the product-analyst (1627b58: AC-4.1, 4.2, 11.5, 12.2, 12.4 amended, AC-4.6 new), re-approved by canh →
  plan / tasks T022 – T026 / test-cases (78 TC, 69 / 69 AC; TC-078 new) (ea74487), then
  - T022 (test-first) 9 `--city-*` tokens: blossom, blossom-2, pine, brick, timber, court, roof-5, wall-6, wall-7 (2e97515).
  - T023 (test-first, `@sat/shared` `city.ts`) rectilinear streets that never cross the 2 × 2 park or the 2-cell lot, park paths
    (plaza, promenades, ring path with the bridge, path to the lot corner, gazebo spur), lot paving, the five games in the lot,
    the shop west of it, furniture per street segment, carousel obstacle; 17 / 17 tests (8d75ec9). Same commit clears lint errors
    left in 019 / 020 files (CityLayer bridge via `ref` + `useImperativeHandle`, no impure clock calls in render, derived figure
    note, unused variable).
  - T024 + T025 (one commit 4107744 — both change the scene's fit / view): `city-town.ts` (park, lot with the "Khu trò chơi"
    signboard and a turning carousel, house rows in nine styles, bridge height), `city-art.ts` (brick / tile textures, hip and
    mansard roofs, styles, pine / cherry trees); `labels.ts` `raiseNames` (§7 order) + stems in `VillageMap`, fit grows its top
    reserve until raised names fit; `[data-village]` `labels`, `spots.bridge|court|gazebo`.
  - T026 DESIGN.md S26 (park, lot, styles, raised names), "Đã xây V26-47" notes in test-cases.md.
- Evidence (this session):
  - `run test`: 1745 passed, 1 failed — the pre-existing `packages/shared/src/api/session.test.ts` (another session's uncommitted
    work). `city.test.ts` 17 / 17, `tokens.test.ts` 12 / 12. `run typecheck` clean; `run lint` 0 errors in apps/ packages/ (errors
    only in the untracked `combine-module-test/`, `.playwright-mcp/` of other sessions); `run build` ok; `run test:e2e` 10 passed.
  - Walk grid (shared dist): every door walkable, connected, plaza → farthest door (soon2) 26.6 units = 5.8 s.
  - Chromium with GPU on the hermetic server: city walk 27 / 27 at 360×640, 390×844, 1280×720, 1920×1080 (farthest door 5.9 s,
    names inside the window, 0 overlaps, clear of the bar and the buttons); 020 two-browser walk 23 / 23 at 1280×720 and 390×844,
    connection-loss / second tab / lock 17 / 17, API 36 / 36 (quiz door coordinates updated in the scratch script).
  - Raised names: 360×640 → lot names form one column under the bar (top 158 px, bar 151 px), 1280×720 / 1920×1080 → no raise.
- Notes for QA: the bar can wrap to 2 rows ≈ 0.3 s after S26 opens ("Đang online" arrives) and the names are re-placed — wait
  600 ms before measuring (written in test-cases). The signboard text is 3D (screenshot check).
- Next: `/test-module 019` trong phiên mới (agent QA, Playwright MCP); `/test-module 020` too (its plan moved with 019's).
- Blockers / questions: AC-3.1 still waits for 012's S13 (TC-010 "Bị chặn"). On 360×640 the initial view is smaller than before
  (the five names of the lot need a column); zoom brings the buildings back.
- Verify with: node .sdd/scripts/sdd.mjs run test -- packages/shared/src/city.test.ts apps/web/src/styles/tokens.test.ts

## Handoff 2026-11-05 (4) — /module 019, V26-48 (implementer)

- Status: 019 implementing, 31/31 tasks   Branch: develop
- Done this session: user feedback (camera did not follow, the HV could not reach the whole map; a "Chỉ đường" button;
  then: walk anywhere up to a forest edge, open at zoom 50 %, glass chat panels for 020) → spec change V26-48 by the
  product-analyst (7599599, d192ce6), re-approved by canh → plan / tasks T027 – T031 / test-cases 90 TC (80 / 80 AC;
  TC-079 – TC-090 new, 17 reworded) (ce9815a), then
  - T027 (test-first, `@sat/shared` `city.ts`, 21bbeef): `MAP` = town + 10.5-unit meadow (forest edge), `FOREST_DEPTH` 7.5;
    the town's blocking decoration (210 houses, gardens, 176 trees, beds, hedges, lot fence, pillars, furniture) moved to
    `TOWN_DECOR`; `BLOCKERS`; the walk grid rasterises MAP minus blockers grown by the chibi radius (pond open on the bridge
    deck) and keeps what the start reaches (enclosed yards drop out) — 544² cells, built in ~37 ms; exact cell traversal for
    line of sight, reused search buffers, weighted A* (1.1, keeps ≤ 1.2 × shortest), forward string pulling — the farthest
    walk of the map is found in ~12 ms (desktop); `DESTINATION_IDS` / `destinationPoint`. 25 / 25 city tests.
  - T028 (35ec474): the town drawn from `TOWN_DECOR`, meadow, dense forest belt thinning over a dark floor, bridge height.
  - T029 (cfbeeff): zoom levels of §7 (0 % whole map + 2 m forest, 100 % = 9 m across, linear), open at 50 % on the chibi,
    pan to the forest edge, follow at every zoom > 0 %, level kept on resize; names in a layer under the buttons and the bar
    (they covered "Phóng to" before).
  - T030 (7506f17): "Chỉ đường" pill + `DirectionsPanel` (popover beside the map buttons / bottom sheet ≤ 430 px), keyboard,
    outside press closes without a target, closes with "Lịch sử xu" / 020's invitation; scene `guideTo` (no action, turns to
    the door, "already there" = nothing, reduced motion = at once); "Lịch sử xu" stops only a walk with a pending action.
  - T031 DESIGN.md S26 (forest, zoom, "Chỉ đường", glass panels, far tokens), "Đã xây V26-48" notes in test-cases.md.
- Evidence (this session):
  - `run test`: 1756 passed, 1 failed — the pre-existing `packages/shared/src/api/session.test.ts` (another session's
    uncommitted work); `city.test.ts` 25 / 25, `tokens.test.ts` 15 / 15. `run typecheck` clean; `run lint` 0 errors in apps/
    packages/ (errors only in other sessions' untracked folders); `run build` ok; `run test:e2e` 10 passed.
  - Chromium with GPU on the hermetic server: "Chỉ đường" checks 30 / 30 at 1280×720, 29 / 29 at 390×844, 26 / 26 with reduced
    motion; zoom 50 % opens on the chibi (px/m 35.9 of 7.4 – 64.4 at 1280×720, 23.7 of 4.1 – 43.3 at 390×844); drag reaches the
    four corners of the forest edge and stops there; a tap in the far meadow walks there (path 82 units, ratio 0.95); 020
    scripts (two browsers 1280 / 390, connection / lock, API) all pass on the larger walk surface.
- Notes for QA: see "Đã xây V26-48" in test-cases.md (`zoom` is now 0 – 1, new `spots`, `[data-dest]`). The older scratch
  check "every name inside the initial view" no longer applies (AC-4.3 changed). Screenshots of the forest edge and the panel
  were checked by eye at 1280×720 and 390×844.
- Next: `/test-module 019` trong phiên mới (agent QA, Playwright MCP); then `/test-module 020`.
- Blockers / questions: AC-3.1 still waits for 012's S13 (TC-010 "Bị chặn"). NFR-2 on the reference phone is manual (TC-056);
  far walks are ~12 ms on desktop, ≈ 4 × that expected on a mid-range phone.
- Verify with: node .sdd/scripts/sdd.mjs run test -- packages/shared/src/city.test.ts apps/web/src/styles/tokens.test.ts

## Handoff 2026-11-06 — /module 019, V26-49 (implementer)

- Status: 019 implementing, 35/35 tasks   Branch: develop
- Done this session: spec change V26-49 ("Chỉ đường" menu with 3D icons, glass map buttons — AC-14.1 – AC-14.8, REQ-16,
  NFR-2 / 6 / 10) approved by canh (97a88b6) → plan / tasks T032 – T035 / test-cases 96 TC (86 / 86 AC; TC-091 – TC-096 new)
  (5fefcdc), then
  - T032 + T033 (2df2b75): the scene draws a 3D icon of each destination from the map itself (own orthographic camera,
    scissored corner of the canvas copied in the same frame, chibis / marker / rings hidden), one per frame; the round
    "Chỉ đường" button with a tooltip and the iPhone-style menu (`DirectionsMenu.tsx` replaces `DirectionsPanel.tsx`; short
    names of §7; menu keyboard; same menu on every width).
  - T034 (0c74167): the four round buttons and the menu as water drops (`--glass-float`, dark edge, rim, sheen), solid under
    the accessibility settings; tokens built test-first in 020 T019 / T021.
  - T035: DESIGN.md S26 (menu, glass buttons), "Đã xây V26-49" notes in test-cases.md.
- Evidence (this session): menu checks on the hermetic server — 43 / 43 (1280×720), 44 / 44 (390×844, 360×640), 40 / 40
  (reduced motion): 10 icons in ≈ 0,3 – 0,6 s after the map, menu ≤ 280 px, inside the window, not covered, rows ≥ 44 px, wrap /
  Home / End / Escape / Tab / Shift+Tab, a press between rows keeps it open; glass checks (1280 / 390): buttons and menu ≤ 70 %,
  blurred, dark edge; solid ≥ 0,95 with the same boxes. `tokens.test.ts` 18 / 18.
- Next: `/test-module 019` trong phiên mới (agent QA, Playwright MCP).
- Blockers / questions: none. Note: on phones an open 020 chat panel (70 % high) covers the button column until folded
  (accepted in V26-49, 020 NFR-9).
- Verify with: node .sdd/scripts/sdd.mjs run test -- apps/web/src/styles/tokens.test.ts

## Handoff 2026-11-06 — /module 019, V26-50 (implementer)

- Status: 019 implementing, 40/40 tasks   Branch: develop
- Done this session: spec change V26-50 ("Khu trò chơi" destination, light grey menu edge, no scrollbar, sharper icons —
  AC-14.2 – 14.4, 14.7, 15.1, 15.3, 15.5, 16.2, NFR-6, NFR-10 amended; AC-14.9, AC-16.5 new) approved by canh (cb1a84a) →
  plan / tasks T036 – T040 / test-cases 98 TC (88 / 88 AC; TC-097, TC-098 new) (a58a18c), then
  - T036 (d342464, test-first): `@sat/shared` `DESTINATION_IDS` = gate, store, plaza, bridge, gazebo; menu rows icon +
    short name only.
  - T037 (270c3be, test-first): `--glass-line` light grey edge token.
  - T038 (d50ecd1): icons framed on the place's outline (≈ 91 %), "Khu trò chơi" = the whole lot, 2 × 44 px × DPR pictures
    shown at 44 px; the menu opens up when its 5 rows fit, else beside the column; no scrollbar; swipe / wheel / drag / keys
    scroll a short menu, a drag > 10 px chooses nothing; the map's wheel and hover ignore the menu.
  - T039 (2436d81): menu edge `--glass-line`, buttons keep `--glass-edge`, dark menu edge under more contrast.
  - T040: DESIGN.md S26, "Đã xây V26-50" note in test-cases.md.
- Evidence (this session): `city.test.ts` 25 / 25, `tokens.test.ts` 19 / 19; menu checks on the hermetic server 53 – 54 / 54
  at 1280×720, 390×844, 360×640 @2x, 430×932, 1024×768 @2x, 1920×1080 and 50 / 50 with reduced motion (5 icons, spans
  0,91, pictures 88 / 176 px, 5 rows without scrolling, 0 scrollbar, keyboard, "Khu trò chơi" → gate, nothing highlighted);
  short windows 640×360 (touch) / 1280×400 (mouse) ALL PASS; edge 1,51 : 1 on white, lighter than the menu on black,
  buttons dark — ALL PASS; glass opacity and solid mode unchanged.
- Next: `/test-module 019` trong phiên mới (agent QA, Playwright MCP).
- Blockers / questions: none. Note: the "Khu trò chơi" icon shows the whole lot at the map's angle, so at 44 px the
  signboard text is not readable — the arched gate and the game buildings are.
- Verify with: node .sdd/scripts/sdd.mjs run test -- packages/shared/src/city.test.ts apps/web/src/styles/tokens.test.ts

## Handoff — 2026-12-01 (V26-70: hospital landmark, dairy farm in the east outskirts)

- Done (owner decision V26-70 in `docs/steering/decisions.md`, coded without a spec change on the owner's instruction, like V26-69):
  - `packages/shared/src/city.ts`: `HOSPITAL_BLOCK` / `HOSPITAL` (conv6 on 2 × 2 blocks, forecourt layout 'hospital', bus
    shelter moved), `EAST_BARRIER` / `EAST_OUTSKIRTS` / `EAST_WOODS` / `FARM_PATH` / `FARM_GATE` / `BARN`, `MAP.x1` = 96.1,
    item + destination `farm` (#19), civic layout 'farm' (every solid part a blocker), east strip / woods blockers.
  - Web: `city-civic.ts` `buildHospital` + forecourt (ambulances, garden emblem, car park, name stone); `city-farm.ts` (new)
    `buildBarn` + `buildFarm`; `city-town.ts` east strip, woods and lane; `city-scene.ts` landmarks chain + farm group +
    icon; `city-places.ts` old hospital art removed, PLACE_STYLES conv6 updated; `village-items.ts` item / row "Trang trại bò sữa".
- Evidence (this session): `run test -- packages/shared apps/web/src/features/village apps/web/src/features/missions
  apps/web/src/features/conversation apps/api/src/modules/city` → 1612 passed, 1 failed = `packages/shared/src/api/session.test.ts`
  (another session's uncommitted change, unrelated); `city.test.ts` 44 / 44 (3 new V26-70 tests); `run typecheck` 0; eslint on
  the changed files 0; `run build` OK. Hermetic server + headless Playwright at 1440×900: whole map, hospital via "Giao tiếp" →
  "Bệnh viện & nhà thuốc", farm via the new row "Trang trại bò sữa" (walks to the barn door), no console errors.
- Next: spec change for 019 / 022 (fold V26-69 and V26-70 in), then QA — saved scripts that list the "Chỉ đường" rows or the
  map's size need updating.
- Blockers / questions: none.
- Verify with: node .sdd/scripts/sdd.mjs run test -- packages/shared/src/city.test.ts

## Handoff — 2026-12-01 (V26-70 second request: rice paddies and a large windmill)

- Done: `city.ts` `FARM_PADDIES` (23 fields, obstacles) / `FARM_BUNDS` (two walkable bunds) / `FARM_MILL` replace the pasture,
  its cows, the fodder field's tractor, the scarecrow disc and the wind pump; the east woods' blockers no longer reach 5 units
  into the zone. `city-farm.ts` paddies (rice in 3 stages, egrets, farmers, scarecrow) + the windmill, its sails an `Animated`
  part ('sails', new kind in `city-art.ts` / `city-scene.ts`; at rest under reduced motion).
- Evidence: related suites 1612 passed, 1 failed (`session.test.ts`, unrelated); `city.test.ts` 44 / 44 (farm test now checks
  paddies not walkable, bunds walkable and reached from the barn, exactly one mill, no cows / wind pump); typecheck 0; eslint 0;
  build OK; headless screenshot of the farm, no console errors.
- Next: unchanged (spec change for 019 / 022, then QA).

## Handoff — 2026-12-01 (V26-76: landmarks face the centre; street trees, road signs, covered walk round the park)

- Done: `packages/shared/src/city.ts` `LANDMARK_TURNS`, `SOUTH_PLANS`, `turnPoint`, `ItemPlan.ry`, turned civic layouts
  (`CivicLayout.turn` / `local`), road signs and traffic lights in `FURNITURE` (kinds 'sign' / 'signal'), `TOWN_DECOR.pits` and
  street trees, `TOWN_DECOR.arcade` (posts are blockers); web: `city-scene.ts` item groups turned (art in its own frame),
  `city-civic.ts` `eachLayout` draws turned layouts in a turned group, back facades for the bank / post office, the
  transport hub, the lucky shop and the community house, `city-town.ts` pits, `roadSign`, `trafficLight`, `arcade`.
- Evidence: related suites 1615 passed, 1 failed (`packages/shared/src/api/session.test.ts`, unrelated); `city.test.ts`
  47 / 47 (new: landmarks face the centre in ≥ 4 ways; street trees / signs / arcade are obstacles, entrances open,
  every door reached); typecheck 0; eslint 0; build OK; headless screenshots (town, each landmark, the plaza close up);
  no console errors.
- Next: spec change for 019 / 021 / 022 folding V26-69 – V26-76 in, then QA.

## Handoff — 2026-12-01 (V26-77: street trees withdrawn)

- Done: `city.ts` street-tree block and `TownDecor.pits` removed; `city-town.ts` pit drawing removed; `city.test.ts` V26-76 test keeps signs / lights / arcade.
- Evidence: related suites 1615 passed, 1 failed (`packages/shared/src/api/session.test.ts`, unrelated); typecheck 0; eslint 0; build OK; headless screenshot, no console errors.
- Next: unchanged.

## Handoff — 2026-12-01 (V26-78: no green on the covered walk)

- Done: `city-town.ts` `arcade()` no longer draws the leaf clusters on the pergola.
- Evidence: typecheck 0; eslint 0; build OK; headless screenshot of the park, no console errors.
- Next: unchanged.

## Handoff — 2026-12-01 (V26-79: traffic lights only at the crossroads)

- Done: `city.ts` `FURNITURE` — a light only at four-arm crossings, on the corner off the park, arm over the carriageway (ry), a lamp on the other corner; T-junctions round the park get lamps; `city.test.ts` V26-76 test: ≤ 8 lights, none on the park, each at a crossing.
- Evidence: `city.test.ts` 47 / 47; eslint 0; build OK; headless screenshots of the centre; no console errors.
- Next: unchanged.

## Handoff — 2026-12-01 (V26-80: fewer lamps in the park)

- Done: `city.ts` ring lamps every other one, no lamp on the park's corners or on its sidewalks.
- Evidence: `city.test.ts` 47 / 47; eslint 0; build OK; headless screenshot of the park; no console errors.
- Next: unchanged.

## Handoff — 2026-12-01 (V26-81: landmarks face the viewer again)

- Done: `city.ts` `LANDMARK_TURNS` all 0; `city.test.ts` hospital test and the orientation test now expect every landmark to face south.
- Evidence: related suites 1615 passed, 1 failed (`packages/shared/src/api/session.test.ts`, unrelated); eslint 0; build OK; headless screenshots; no console errors.
- Next: unchanged.

## Handoff — 2026-12-01 (V26-82: no covered walk round the park)

- Done: `city.ts` `TOWN_DECOR.arcade` (posts, runs, blockers) removed; `city-town.ts` `arcade()` removed; the hedge border and pillars kept; `city.test.ts` V26-76 test no longer expects arcade posts.
- Evidence: `city.test.ts` 47 / 47; eslint 0; typecheck 0; build OK; headless screenshot of the park, no console errors.
- Next: unchanged.

## Handoff — 2026-12-01 (V26-83: grand clock tower)

- Done: `city-civic.ts` clock tower rebuilt (podium, shaft with pilasters and windows, gallery with pinnacles, gold-framed clock stage, open belfry with a bell, slate spire, finial, weather vane; 512 px faces); `city.ts` clock layout: tower 2.4 × 2.4, ring r 1.95, benches / lamps at 2.65, corner trees at 2.5.
- Evidence: `city.test.ts` 47 / 47; eslint 0; typecheck 0; build OK; headless screenshots of the square, no console errors.
- Next: unchanged.

## Handoff 2026-12-03 — V26-95 spec + test cases sync (product-analyst)

- Status: 019 `draft` (reopened for V26-95); spec now matches the code of V26-69 – V26-94 — needs human re-approval, then
  QA (`/test-module 019`). No code changed. Not committed.
- Done: `spec.md` — §1 V26-95 note, US-1 / US-9, AC-4.1, AC-4.2, AC-11.1, AC-11.3, AC-11.5, AC-11.6, AC-12.4, AC-12.7,
  AC-14.2 – AC-14.5, AC-14.7, AC-14.9, AC-15.1, AC-15.3, AC-15.5, NFR-1, NFR-6, NFR-10 changed; new AC-4.7 (loading screen
  "Đang tải Giải trí…"), AC-4.8 (scenery #18 / #19), AC-4.9 (Khu trò chơi signboard), AC-4.10 (street furniture),
  AC-14.10 – AC-14.12 (submenus); §7 building table #1 – #19 with "Vị trí", landmarks, civic places, street furniture,
  outskirts, "Điểm đến chỉ đường" (8 top rows + 2 groups); §8 – §11; §12 Session 2026-12-03 (V26-95). `spec.html`
  mirrored. `test-cases.md` — TC-013, 014, 049, 051, 053, 054, 055, 060, 066, 069, 080 – 083, 085, 087 – 092, 097 changed;
  TC-099 – TC-105 added (105 cases, 104 "Chưa chạy", 1 "Thủ công").
- Checked: `sdd check 019` 0 errors / 0 warnings; `check-spec-html 019` ✓ 95 AC, 10 NFR; `check-spec-prototype 019`
  ✗ (S26 / S27 not in the prototype, as before; new labels missing listed in the report).
- Open: farm description in code still says "đồng cỏ xanh" (pasture replaced by rice paddies, V26-70) — owner to confirm;
  021 / 022 / 023 / 024 / 020 wording owned by those modules.
- Verify with: node .sdd/scripts/sdd.mjs check 019 && node scripts/check-spec-html.mjs 019

## Handoff 2026-12-04 — V26-96 remove the 2D fallback

- Status: 019 `implementing` (re-approved after V26-95; tasks added for the V26-95 ACs, code-first). Not committed.
- Done: VillageGrid (2D cards) and Figure2D removed; S26 and S27 lobby show Scene3DError (new `features/village/Scene3DError.tsx`) when 3D cannot run; ChibiStage got an optional `onFail`.
- Evidence: web + API tests 1972 / 1973 (only the known `packages/shared/src/api/session.test.ts`); build OK; `npm run typecheck --workspaces` 0. Repo-wide lint / `tsc -p tsconfig.json` fail only in QA scripts under `specs/*/testing/e2e` and untracked `.playwright-mcp/`, `combine-module-test/`.
- Open: spec change for V26-96 (ACs / test cases about the 2D version); QA scripts that use the 2D view must be rewritten; NG fixes per `docs/bugs/2026-12-04-qa-017-024-fix-plan.md`.
- Next: `/module 019` — fix the QA NG cases (plan above), then `/test-module 019`.

## Handoff 2026-12-04 — QA NG fixes (plan docs/bugs/2026-12-04-qa-017-024-fix-plan.md)

- Status: 019 `implementing`. Not committed.
- Done: `return-to.ts` accepts /giai-tri (TC-006); view / zoom on the map part minus the top bar (TC-015, 019); figure note timed after the loading screen (TC-072); loading screen ends on the first frame (TC-099); 46 px name touch boxes, §7 raise order, solid pills (TC-058, 078); icons drawn in batches 0.5–0.6 s (TC-090); "Ga tàu" icon framing (TC-091); walk speed 4.6 → 4.8 (TC-069, airport 14.2 s); `nearestWalkable` O(r) ring scan (NaN 6.4 s → ms); QA spots meadow / forest moved to open ground. TC-073 / 066 were not a freeze (taps on buildings; script `village()` has no timeout).
- Evidence: `sdd run test` 2034 / 2035 (only the known `packages/shared/src/api/session.test.ts`); `npm run typecheck --workspaces` 0 errors; eslint apps + packages clean; build OK; targeted QA script replays per case (agents' scratch runs).
- Open: scripts: `village()` timeout, TC-073 tap point, TC-064 facing sampled too early, TC-099 / 055 2D parts, TC-091 verdict, TC-090 count at 1920@2; TC-019 pinch inconclusive; TC-101 spec (V26-97), TC-039 / 043 test cases.
- Next: spec change V26-96 + V26-97 and test-case rewrites (product-analyst / `/module 019`), QA scripts rewritten for the removed 2D view, then `/test-module 019`.

## Handoff 2026-12-04 — V26-96 / V26-97 spec change (product-analyst)

- Status: 019 `clarified` (from `draft`, reason "V26-96 + V26-97 folded in") — needs human re-approval (`sdd approve 019`),
  then QA. No code changed. Not committed.
- Done: `spec.md` — §1 note, §2 goal, US-2, US-7; changed AC-3.3, AC-4.7 (closes on the first frame, error screen instead
  of 2D), AC-4.9 (no "nằm ngang", V26-97 Q2), AC-9.1, AC-9.3 (no "Chế độ chơi"), AC-11.1 (only while the 3D map shows),
  AC-12.10 (3 s from the loading screen's close), AC-14.1, NFR-1, NFR-6, NFR-8; removed AC-9.2, AC-9.4, AC-11.3, AC-11.4
  (kept as `~~AC-n.m~~ (bỏ 2026-12-04, V26-96)`, numbers never reused); added AC-4.11 (hidden floating names), AC-11.7 (S26
  error screen), AC-11.8 (S27 error screen), AC-11.9 (focus, alert, "Về trang chủ" → S01); §7 (map part = window minus the
  bar, "Tên lơ lửng" 46 px, "Màn hình lỗi 3D", menu row position "k / n", sign text, "Chùa" last item that opens a place —
  V26-97 Q1), §8 – §11, §12 Session 2026-12-04. `spec.html` mirrored. `test-cases.md` — rewrote TC-012, 039 (K12/5 in its
  own workspace), 040 (→ AC-9.3), 041, 042 (→ AC-11.8), 043 (empty Kho in its own workspace), 044, 051 (→ AC-11.7), 052
  (→ AC-11.8), 055, 060, 062, 064 (facing read after arrival settles), 066 (meadow by place), 072, 073 (tap point no building
  covers), 076, 079, 099, 101; added TC-106 (AC-11.9), TC-107 (AC-11.7 context loss), TC-108 (AC-4.11); data notes; 108
  cases: 74 Pass, 8 Fail, 2 Bị chặn, 23 Chưa chạy, 1 Thủ công. `tasks.md` — removed-AC ids dropped from T010, T013, T020,
  T030; added T047 (no 2D, done), T048 (QA behaviour fixes, done), T049 (todo).
- Checked: `node scripts/check-spec-html.mjs 019` ✓ 95 AC, 10 NFR; `sdd check 019` 0 errors / 0 warnings; `sdd trace 019`
  no "has no task" gap (gaps left: AC-4.11, AC-11.7 – AC-11.9 have no QA script yet; old QA scripts TC-040 / 042 / 051 / 052
  still cite the removed AC-9.2, 9.4, 11.3, 11.4 — QA rewrites them).
- Open: **T049** — V26-96 lists "loses its context" for every Giải trí screen, but the S27 figure only falls back on a load /
  build failure, not on a context loss after it is shown (AC-11.8, TC-052 step 3) → `/module 019`. Farm description
  "đồng cỏ xanh" still awaiting the owner (V26-95).
- Next: human `sdd approve 019` → `/module 019` (T049) → `/test-module 019` (QA rewrites the 2D / simple-mode scripts).

## Handoff 2026-12-05 — V26-99 spec change (product-analyst)

- Status: 019 `clarified` (from `draft`, reason "V26-99 folded in") — needs human re-approval (`sdd approve 019`), then QA.
  No code changed. Not committed.
- Done: `spec.md` — §1 note, §2 goals; changed AC-4.7 (loading screen kept during 3D retries), AC-11.1, AC-11.6 (adaptive
  quality instead of "still": resolution 2 → 1.5 → 1.25 + half shadows → 1 + decoration 20 fps, never stops motion /
  walking), AC-11.7, AC-11.8 (error screen only after a failed recovery), AC-14.8 (icons drawn after the map shows),
  AC-15.5, AC-16.1 (pre-tinted fill, no blur); NFR-1 – NFR-3, NFR-8, NFR-9 replaced by the plan §1 budgets (`sdd run perf`),
  NFR-6 ("Đang tải lại hình…" announced); added AC-4.12 (map kept for the Giải trí visit), AC-11.10 (context restore ≤ 3 s,
  note after 1 s, state kept), AC-11.11 (chunk retry 0.5 / 1.5 s + one page reload), AC-11.12 (error screen logged via
  `POST /api/client-events`, no PII), NFR-11 (back ≤ 0.5 / 1 / 0.3 s, heap ≤ 2 MB); §7 "Chất lượng hình", "Lần dạo Giải
  trí", glass style and error screen; §8, §10, §11; §12 Session 2026-12-05 (V26-99) with the known gaps. `spec.html`
  mirrored. `test-cases.md` — rewrote TC-052, 054, 055, 056, 062, 077, 089, 093, 099, 107 (scripts emptied where they cannot
  match); added TC-109 – TC-116; V26-99 data note; 116 cases: 70 Pass, 8 Fail, 2 Bị chặn, 35 Chưa chạy, 1 Thủ công.
  `tasks.md` — T050 – T053 (done, code 2026-12-04 / 12-05).
- Checked: `node scripts/check-spec-html.mjs 019` ✓ 99 AC, 11 NFR; `sdd check 019` 0 errors / 0 warnings; `sdd trace 019`
  no "has no task" gap (left: AC-4.11, 4.12, 11.7 – 11.12 have no QA script yet; old scripts TC-040 / 042 / 051 / 052 still
  cite removed AC-9.2, 9.4, 11.3, 11.4 — QA rewrites them).
- Known gaps (budgets kept, measured 2026-12-05 mid / low): S26 first open 4.3 / 9.1 s (3 / 5 s), longest task S26 249 /
  443 ms (200 / 300), S27 216 / 373 ms, frames > 100 ms 3 / 6, heap +4.6 MB after 3 rounds (2 MB). Emulation only — no real
  device yet.
- Next: human `sdd approve 019` → `/test-module 019` (QA writes scripts for TC-052 … TC-116 marked "Chưa chạy").
