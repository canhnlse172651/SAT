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

## Handoff 2026-12-05 — QA run 2026-12-05-0935 (test-module)

- Status: 019 stays `implementing` — QA verdict FAIL. No application code changed; not committed.
- Done: full regression after the 12-03 NG fixes, V26-96 / V26-97 / V26-99 — 100/115 E2E/API Pass, 12 Fail, 3 Bị chặn,
  1 Thủ công ([report](testing/runs/2026-12-05-0935/report.md)). Scripts written / rewritten for the V26-96 / V26-99 cases
  (TC-012, 039 – 044, 051 – 054, 060, 062, 064, 077, 089, 093, 099, 106 – 115) and out-of-date scripts repaired (read timing,
  new `spots`, building in view); `helpers.ts` reads `[data-village]` with a 5 s limit. `sdd trace 019`: no gaps.
- Fixed since 12-03 (now Pass): TC-006, 015, 058, 064, 066 / 073 (no more S26 freeze), 069, 072, 078, 090, 101, 102.
- Open (code): TC-024 / 071 — opening "Lịch sử xu" stops a plain walk (goal → null), AC-6.2 regression; TC-106 / 060 —
  the S26 3D error screen leaves focus on h1 "Giải trí" instead of its title; TC-108 — a name hidden under the top bar
  still selects its building; TC-091 — "Ga tàu" icon mostly lawn; TC-099 — the one automatic reload shows the booting
  document (~0,2 – 0,3 s) without "Đang tải Giải trí…"; TC-019 — two-finger pinch did not zoom in the script (3/3) though a
  stand-alone check did; TC-055 / 116 — perf budgets (S26 first open 4,3 / 9,1 s, heap +4,6 MB), known gap.
- Open (test cases, owner `/module 019`): TC-054 step 4 (walk too short after step 3), TC-096 (no seam between menu rows
  any more — rewrite per AC-16.4). Bị chặn: TC-010 (S13), TC-092 (no way to hold icons "not ready"), TC-115 steps 5 – 6
  (headless cannot hide the page).
- Next: `/module 019` — sửa TC-024, TC-071, TC-106, TC-060, TC-108, TC-091, TC-099, TC-019 (+ test case TC-054, TC-096);
  then `/test-module 019`.

## Handoff 2026-12-05 — V26-100 "Chỉ đường" group rows + dark menu look (owner request, code-first)

- Status: 019 stays `implementing`; not committed.
- Done: `DirectionsMenu.tsx` — the group rows "Công viên" / "Giao tiếp" now read ‹ chevron (left edge) → name → 3D icon
  (right edge), like the destination rows (V26-94 withdrawn); `village.css` — the menu and its submenus take 023's dark
  "Nhiệm vụ hằng ngày" look (`--chat-panel` ≈ 70 %, solid under the accessibility settings, `--chat-ink` text, light
  separators, green focus ring, no right padding — the icons touch the right edge (owner follow-up); open group row `--chat-tab-on`, green chevron); the round map buttons stay water drops.
  Decision row V26-100 in `docs/steering/decisions.md`. Checked in Chromium at 1280 × 800 and 390 × 844 (menu + "Giao tiếp"
  submenu): row order chevron / name / icon on both group rows. Lint / typecheck: no finding in the changed files.
- Open: spec 019 AC-14.2 / §7 (row layout) and AC-16.5 (menu edge, V26-50 "light grey edge") + test cases need the spec
  change; saved scripts TC-080 (expects icon, name, chevron) and TC-093 / TC-094 (glass rim / contrast of the menu) will
  fail until QA rewrites them after that change.
- Next: spec change for V26-100 (019), then `/test-module 019`.

## Handoff 2026-12-05 — V26-102 bamboo no longer sways (owner request, code-first)

- Status: unchanged; not committed.
- Done: `city-places.ts` — the 4 bamboo groves of the temple forecourt (#17) are plain parts without the `swing` animation. Decision V26-102 in `docs/steering/decisions.md`. eslint + `tsc --noEmit` (web) clean; S32 checked in Chromium
  1280 × 800: the groves are drawn, the same strip is pixel-identical 1.5 s later, no console errors.
- Open: spec wording about swaying bamboo + test cases (spec change for V26-102); a saved script that expects the bamboo to
  move will fail until QA rewrites it.

## Handoff 2026-12-08 — QA chạy lại có chọn lọc 2026-12-08-1242 (/test-module 019)

- Status: 019 giữ `implementing` (verdict FAIL). Không sửa code, spec hay tasks.md; không commit.
- Done: chạy lại TC-024, TC-071, TC-106, TC-060, TC-108, TC-091, TC-099, TC-054, TC-019 trên bản build 2026-12-08 (server 4217): **8/9 Pass**. Script: TC-108 viết lại
  bước 1 theo test case mới (điểm không có công trình / điểm trên mái qua phép thử di chuột) + đo hộp chạm 46 px + không kéo ≤ 10 px; TC-060 chờ bản đồ sẵn sàng
  trước khi mở menu; TC-099 nhận khung tĩnh `boot-splash.js`; TC-054 bước 4 "Công viên" › "Quảng trường"; TC-091 sửa lỗi kiểu. Tổng module **108/115 E2E/API Pass,
  4 Fail, 3 Bị chặn, 1 Thủ công**; `sdd trace 019`: Gaps none. Báo cáo: [testing/runs/2026-12-08-1242/report.md](testing/runs/2026-12-08-1242/report.md).
- Open: TC-091 — biểu tượng "Ga tàu" vẫn là bãi cỏ + đoạn đường ray (tàu, chỗ chắn), nhà ga 火车站 và mái sân ga không có trong ô; TC-055 / TC-116 — ngân sách
  hiệu năng (harness 2026-12-05); TC-096 — test case cần sửa (V26-100, chờ thay đổi spec); Bị chặn TC-010, TC-092, TC-115 (bước 5 – 6).
- Next: `/module 019` — sửa TC-091 (khung biểu tượng "Ga tàu" quanh nhà ga + sân ga), thay đổi spec V26-100 (TC-080, TC-093, TC-094, TC-096); rồi `/test-module 019 TC-091`.

## Handoff 2026-12-08 — spec change V26-100 / V26-102 (product-analyst)

- Status: 019 `draft` → `clarified` (re-approval pending, `sdd approve 019` — human). No application code or saved QA script touched; not committed.
- Done: `spec.md` — AC-14.2 (dark menu look; group rows like destination rows: ‹ at the left edge, name, 3D icon at the right
  edge — V26-94 withdrawn), AC-14.10 (submenu same dark frame; open group row darker, green ‹), AC-16.1 (water drops = the 4
  round buttons only), AC-16.5 rewritten (dark frame of 023's "Nhiệm vụ hằng ngày": 65 – 75 %, 97 % in the AC-16.3 modes,
  1 px light edge, 24 px radius, white text, light separators, green focus ring, no right padding), NFR-6 wording, REQ-16
  title; §1 callout, §4 US-9, §7 "Điểm đến chỉ đường" / new "Kiểu khung tối của menu" / "Ngoại ô" (bamboo of #17 static,
  V26-102), §8, §10, §11, §12 Session 2026-12-08. `spec.html` mirrored. `test-cases.md` — TC-060, TC-080, TC-093, TC-094,
  TC-095, TC-096, TC-098, TC-103 marked "sửa 2026-12-08 (V26-100/V26-102)" + build note; status / Script columns untouched.
  `docs/steering/decisions.md` (V26-100, 019 part of V26-102) and `product.md` (019 row, Giải trí bullet) updated.
- Checked: `node scripts/check-spec-html.mjs 019` ✓ 99 AC, 11 NFR; `node scripts/check-spec-prototype.mjs 019` still ✗ as
  before (S26 – S32 are not in the prototype; +1 label "Nhiệm vụ hằng ngày" quoted in AC-14.2, a 023 panel title).
- Next: owner re-approval → `/test-module 019` — rewrite / re-run TC-080, TC-093, TC-094, TC-096, TC-098 (old scripts no
  longer match) and re-run TC-060, TC-095, TC-103.

## Handoff 2026-12-08 — QA chạy lại 2026-12-08-1730-rerun (/test-module 019 TC-091 TC-019)

- Status: 019 không đổi. Không sửa code, spec hay tasks.md; không đổi trạng thái module; không commit. Server hermetic riêng cổng 4230 (`LOG_LEVEL=info`), bản build sau các bản sửa (không build lại), script Playwright đã lưu (không MCP). Không chạy ca V26-100 (TC-060, TC-080, TC-093 – TC-096, TC-098, TC-103 — spec chờ duyệt lại).
- Done: **TC-091 Pass** (biểu tượng "Ga tàu": nhà ga với tháp đồng hồ + đầu mái sân ga, đường ray, chỗ chắn tàu; đoàn tàu chỉ một mẩu dưới mái — để chủ sản phẩm xem), **TC-019 Pass** (lề rừng zoom 0 % = 0,4 m: toàn bản đồ + dải rừng cả bốn phía ở 1280×720, 390×844, 360×640, có ảnh). Script: TC-091 cập nhật phán định bằng mắt; TC-019 thêm ảnh zoom 0 % ở 390×844 + phán định bằng mắt.
  Tổng module: **109/115 E2E / API Pass, 3 Fail (TC-055, TC-096, TC-116), 3 Bị chặn, 1 Thủ công**. Trace: Gaps None. Báo cáo: [testing/runs/2026-12-08-1730-rerun/report.md](testing/runs/2026-12-08-1730-rerun/report.md).
- Next: sau khi chủ sản phẩm duyệt lại V26-100: `/test-module 019` cho TC-060, TC-080, TC-093 – TC-096, TC-098, TC-103.
- Verify with: node .sdd/scripts/sdd.mjs run test:modules -- 019 TC-019

## Handoff 2026-12-08 — tối ưu hiệu năng S26 (kế hoạch perf 1 – 5, sau phân tích các ca TC-055, TC-116)

- Status: không đổi trạng thái; chưa build, chưa đo (QA 019 đang dùng chung dist); không commit. Không sửa spec, test case, script QA hay ngân sách.
- Done: (1) móc QA gọn cho bộ đo — `qaHooksLean()` (`apps/web/src/lib/qa-hooks.ts`, test trước: 4 ca mới đỏ → xanh, 9/9), `tests/perf/lib.mjs` đặt `window.__satQaLean = true`; ở chế độ gọn `VillageMap` ghi `[data-village]` chỉ với `scene`, `player` (walking …), `calls`, `guide`, `icons` (`city-scene.ts` `qa(lean)`, bỏ `qaPlaces` / `houses` / `doors` / `spots`) và bỏ `refreshChrome` trong bộ hẹn giờ QA — script QA thường vẫn đủ móc. (2) biểu tượng "Chỉ đường": 3 / khung (trước 10), ngân sách 8 ms (trước 24), bắt đầu sau 10 khung và khi `uploadLate` xong (tối đa 45 khung chờ — NFR-10 ≤ 2 s vẫn giữ). (3) `uploadLate` ≤ 30 k đỉnh / tác vụ (trước 100 k), lô > 50 ms nhường thêm 2 lượt. (4a) đã có sẵn (S13 rảnh / chạm tab "Giải trí"; S01 bị cấm bởi 025 AC-6.6) — không đổi; (4b) gộp vật liệu, (4c) LOD cây: không làm (không nhỏ). (5) `prefetchScreen` (`app/screen-pages.ts`, test trước 4/4): khi nhân vật bắt đầu đi tới cửa một công trình (`onHeading` mới của `city-scene` → `VillageMap`) trang + cảnh 3D của S27 / S24 / S28 / S31 / S32 được tải trước.
- Checked: `tsc --noEmit -p apps/web` 0 lỗi; eslint + prettier sạch; Vitest web 361/361 (55 tệp).
- Next: `node .sdd/scripts/sdd.mjs run build` rồi `node .sdd/scripts/sdd.mjs run perf -- --profile mid` / `low` / `desk1` (tests/perf/README.md) cho S26 (sẵn sàng, khung > 100 ms, tác vụ dài, heap); phát lại 019 (TC-014 – TC-016 biểu tượng, NFR-10 ≤ 2 s).

## Handoff 2026-12-08 — QA 2026-12-08-2200 (/test-module 019: V26-100 + hồi quy toàn bộ)

- Status: 019 giữ `implementing` (Verdict FAIL). Không sửa code, spec hay tasks.md; không commit. Server hermetic riêng cổng 4252, bản build dùng chung 21:55 (không build lại), script Playwright đã lưu (không MCP — lượt QA 024 song song).
- Done: **V26-100 8/8 Pass** (TC-060, 080, 093, 094, 095, 096, 098, 103; script TC-080 / 096 / 098 viết lại, TC-060 / 093 / 094 / 095 / 103 cập nhật). Hồi quy 114 script: 109/114 Pass (TC-089 Pass khi chạy lại riêng — lần 1 lỗi môi trường).
  **Fail mới: TC-031** (AC-7.5) — dòng "Trò chơi này sắp ra mắt. Hãy quay lại sau." hiện 2 999 ms (< 3 s): `VillagePage.tsx` `SOON_MS = 3000` không chừa biên.
  Tổng module: **109/115 E2E / API Pass, 3 Fail (TC-031, TC-055, TC-116), 3 Bị chặn (TC-010, TC-092, TC-115), 1 Thủ công**. Trace: Gaps None. Kết quả: [testing/runs/2026-12-08-2200/results.json](testing/runs/2026-12-08-2200/results.json), tóm tắt trong verification.md.
- Next: `/module 019` — sửa TC-031 (thời gian hiện dòng "Sắp ra mắt" ≥ 3 s có biên); ngân sách hiệu năng TC-055 / TC-116; rồi `/test-module 019 TC-031`.
- Verify with: node .sdd/scripts/sdd.mjs run test:modules -- 019 TC-031

## Handoff 2026-12-09 — QA chạy lại 2026-12-09-0010-rerun (/test-module 019: TC-031, "Chỉ đường" / biểu tượng / NFR-10, TC-115)

- Status: `implementing` (Verdict FAIL — không đổi). Không commit. Branch: feat/024-temple-prayers-and-offerings
- Done: replay 26 ca trên bản build 23:57 (server riêng :4261) — **25/26 Pass**, TC-115 Bị chặn (bước 5 – 6 headless). TC-031 nay Pass
  (3 299 ms), TC-092 nay Pass. Kết quả: [testing/runs/2026-12-09-0010-rerun/results.json](testing/runs/2026-12-09-0010-rerun/results.json).
  Sửa dòng đầu test-cases.md ("Fail" → "---"). Tổng module **111/115 E2E / API Pass**; trace Gaps: None.
- Còn lại: TC-055 (NFR-1), TC-116 (NFR-11) — hiệu năng (đo bằng `sdd run perf` trên máy riêng); TC-010 (S13 chưa xây); TC-115 bước
  5 – 6 cần trình duyệt có cửa sổ (ẩn trang thật) hoặc người kiểm.
- Next: `/module 019` — TC-055 / TC-116 (hiệu năng); kiểm tay TC-115 bước 5 – 6.

## Handoff 2026-12-09 — sửa TC-031 (implementer, sau QA 2026-12-08-2200)

- Status: `implementing`. Không commit. Branch: feat/024-temple-prayers-and-offerings
- Done: `village/VillagePage.tsx` `SOON_MS` 3000 → 3300 — dòng "Sắp ra mắt" giữ ≥ 3 s có biên (đồng hồ bắt đầu trong effect sau khi
  dòng đã vẽ; đo được 2 999 ms ở đúng 3000). QA 2026-12-09-0010-rerun: TC-031 Pass (3 299 ms).
- Next: hiệu năng TC-055 / TC-116 (`sdd run perf`); kiểm tay TC-115 bước 5 – 6.

## Handoff 2026-12-09 — /test-module 019 rerun (QA run 2026-12-09-0615-rerun)

- Status: `implementing` — không đổi trạng thái. Không commit. Không dựng lại (dist 06:10). Máy chủ kín cổng 4267 (đã dừng).
- Done: hồi quy sau bản sửa biểu tượng "Chùa" (mặt phẳng cắt) — 27 ca / 49 test **27/27 Pass**: TC-014 – 016, TC-060, TC-079 – TC-098
  (TC-092 với CPU ×12), TC-103 – 105. NFR-10 (TC-090): biểu tượng sẵn sàng sau 678 – 1 355 ms (≤ 2 s), mở menu p95 ≤ 16,2 ms.
  TC-091: chỉ biểu tượng "Chùa" đổi so với 2026-12-09-0010; 19 biểu tượng khác y như cũ; `iconSpan` 0,91. `sdd trace 019`: **Gaps None**.
  Kết quả: [testing/runs/2026-12-09-0615-rerun/results.json](testing/runs/2026-12-09-0615-rerun/results.json).
- Script: TC-091 chỉ thêm chú thích (phán định giữ `true`).
- Failing (đã biết, không chạy lại): TC-055 (NFR-1), TC-116 (NFR-11) — hiệu năng.
- Blocked: TC-010 (S13 chưa xây), TC-115 bước 5 – 6 (headless không ẩn được trang).
- Next: sửa hiệu năng TC-055 / TC-116 theo `docs/perf/2026-12-04-giai-tri-performance-plan.md`, rồi `/test-module 019`.
- Verify with: node .sdd/scripts/sdd.mjs run test:modules -- 019

## Handoff 2026-12-09 — V26-105 (T054, T055) + floating-name click fix

- Status: `implementing` (spec V26-105 re-approved by the owner 2026-12-09).
- Done: T054 — `features/village/store-walk.ts` (one-shot in-memory request tied to the S26 entry), `VillagePage` walks to the "Cửa hàng" door with `guideTo('store')` once the map shows and 020 / 023 boxes are closed (`MissionsLayer onBoxes`); the HV's own target cancels it; never on reload / other entrances. T055 — test-cases TC-093 (dark edge), TC-117 – TC-125.
- Bug fixed (QA 017 TC-170): a mouse click on a floating name near the window edge focused it, the focus panned the map (reveal) and the release walked the chibi away. `VillageMap`: a name focused by a press is not revealed; keyboard focus still is (AC-11.2).
- QA: [runs/2026-12-09-0658-v105](testing/runs/2026-12-09-0658-v105/report.md) 10/10 Pass (TC-125 step 3 blocked: S13); [runs/2026-12-09-labelfix](testing/runs/2026-12-09-labelfix/report.md) 19/19. `sdd trace 019`: Gaps None.
- Failing (known): TC-055, TC-116 (perf). Blocked: TC-010, TC-115.
- Verify with: node .sdd/scripts/sdd.mjs run test:modules -- 019

## Handoff 2026-12-09 — V26-107 hills, river and riverside village in the east outskirts (implementer, code first)

- Status: `draft` (spec V26-107 written in parallel by the product-analyst; REQ-19 AC-19.1 – AC-19.6). Status not changed, no gate run. Not committed.
- Done (shared, test-first): `packages/shared/src/city.ts` — `RIVER_VALLEY` (the old north woods of the east outskirts,
  x 62,6 – 96,1, z −54,4 – −30, now open meadow; `EAST_WOODS` = a 3,5-wide fringe by the strip + the south woods), `HILLS`,
  `RIVER` (Catmull-Rom course: mountain lake → hills → outside the north belt → valley with a meander and a straight reach →
  east belt past the farm → off the map), `RIVER_BRIDGE` (81,4; −38,5), `VILLAGE` (13 houses: 6 north bank, 7 south / west
  bank; 3 fenced plots, haystacks, bamboo, water wheel, jetty, boat, trees, earth paths); `riverBlockers()` in `BLOCKERS`
  (water capsules + two rects either side of the deck, houses with doorsteps, plots, jetty, discs). Tests [019:AC-19.1] –
  [019:AC-19.5] in `city.test.ts`; hill tokens `--city-hill-1..3` + `tokens.test.ts` [019:AC-19.1].
- Done (web): new `features/village/city-river.ts` (low-poly hills heightfield in 3 colour layers + forest-floor layer, the
  valley carved, no shadows; sand banks, stones, reeds; footbridge; static water wheel; jetty + boat; village with the farm's
  `cabin()` (now exported from `city-farm.ts`); `riverWaterMeshes` on the scene's water material — shimmers like the pond,
  still under reduced motion); `city-town.ts` wires `buildRiverSteps` (worker build, 2 yields), forest trees skip the river
  and stand on the slopes (+ a band up the near ridge), `groundHeight` on the deck, `waterMeshes` + river; `city-art.ts`
  `ground:<colour>` material keys; `city-scene.ts` (3 lines): QA `spots.river`, `spots.riverBridge`, `spots.village`.
- Walk surface: river water, houses, plots, stacks, bamboo, wheel, jetty are obstacles; the valley is walkable; the bridge is
  the only crossing; farm door (78,1; −4,95), "Đường vào trang trại", MAP / `WALK_EDGE` / zoom bounds / initial view unchanged.
- Checks: `sdd run lint` clean; `typecheck` clean; `test` 116 files / 2180 tests passed; `build` OK. Visual (hermetic 4302,
  stopped): [testing/runs/2026-12-09-v107-preview](testing/runs/2026-12-09-v107-preview/) desktop zoom 0, phone zoom 0, village
  close-up; a tap on the river walks to the bank (goal (78,8; −36,4)).
- Perf (S26, same machine, vs. 2026-12-09-0641-mid / 0651-desk1): mid 129 draws / 410k tris (128 / 402k), fps 58,5 / 59,5
  (58,3 / 59,5), ready 5,8 s (5,7 s, WARN as before), long task 261 ms (312), back 252 ms (269); desk1 131 / 404k (129 / 387k),
  fps 59,8 / 59,9, ready 3,2 s (3,1 s, WARN as before), long task 224 ms (291), back 63 ms (170). Runs `docs/perf/runs/2026-12-09-2218-mid`, `2219-desk1`.
- Test cases: TC-126 – TC-131 (REQ-19) "Chưa chạy"; note V26-107 in test-cases.md.
- Next: `/test-module 019` for TC-126 – TC-131 once the spec is re-approved.
- Verify with: node .sdd/scripts/sdd.mjs run test:modules -- 019

## Handoff 2026-12-10 — V26-107 rework: north outskirts, mountains in the north-west corner, one river to the farm (implementer, code first)

- Status: unchanged (spec REQ-19 to be amended by the product-analyst from this handoff). No gate run, no status change. Not committed.
- Owner (via coordinator): the 4th side of the square map — the **north** — is the remaining empty outskirts; mountains at the
  north-west corner (temple side), one river from them through the north land down to the farm, houses on both banks.
  Supersedes the east-only layout of the handoff above (the "move everything west" attempt was cancelled, nothing kept).
- Done (shared, test-first — new tests seen failing on the old `city.ts`): `packages/shared/src/city.ts` — `NORTH_BARRIER`
  (x −59,1 – 59,1, z −61,1 – −54,4) and `NORTH_OUTSKIRTS` (x −96,1 – 96,1, z −90,6 – −61,1, as deep as the south outskirts);
  **`MAP.z0` −54,4 → −90,6** (x0 / x1 / z1 and `WALK_EDGE` 96,1 unchanged); `RIVER_VALLEY` now z −61,1 – −30 (joins the north
  land to the farm); `MOUNTAINS` foot = ellipse centre (−110; −105), 50,5 × 46,2 (in the map from (−62; −90,6) to (−96,1;
  −60,6), blocked) + `inMountains`, `MOUNTAIN_PEAKS` (15: near 13 – 24, middle 26 – 36, far 46 – 70); `RIVER` course: lake
  (−87,5; −83,2) → cascade (x ≈ −76,4) → out of the foot (x ≈ −70) → west–east at z −72,5 – −80 → south at x ≈ 80 into the valley
  → map's east edge at z ≈ −35 → south in the east belt past the farm; `RIVER_WATER` / `riverClearance`; `RIVER_BRIDGES` lane
  (0; −72,5), west (−37; −79), east (38; −79,8), valley (81,4; −38,5) (+ `onRiverBridge`); `NORTH_LANE` x −1,2 – 1,2, z −70,1 –
  −43,6 (street x = 0 → lane bridge, the only way through the north strip); `VILLAGE` 19 houses (west 4, lane 6, east 4, valley 5),
  4 plots, 4 haystacks, 4 bamboo, water wheel (−33; −76,4), jetty (86,4; −40,3) + boat, 12 trees, earth paths; `northBlockers()`;
  scattered north meadow trees; `rasterWalkGrid` clears the river water then reopens the decks (like the pond). Tests
  `city.test.ts` describe "V26-107: the north outskirts …" [019:AC-19.1] – [019:AC-19.5]; 024 AC-2.1 / §7 strip assertions now
  "from the north strip to the south edge".
- Done (web): `city-river.ts` rewritten (height field with peaks, ridges, creases, cliffs, snow line, haze by distance, lobed range
  outline beyond the belt, phones' cap by the temple; source lake, stream and cascade, slope conifers; banks, bridges, wheel,
  jetty, boat, cabins); `city-town.ts` `northOutskirts()`, `groundHeight` on the decks; `city-scene.ts` QA spots `river`,
  `riverBridge` (lane bridge), `village` (first house), `mountains` (peak (−88; −88)); palette rock / snow tokens.
- Deviations for the spec: zoom 0 is ≈ 9,5 % smaller, the 50 % initial view ≈ 0,6 % smaller (map grew north); **022 NFR-17
  (TC-171) breaks**: at 360×640 zoom 0 the tracks are ≈ 36,7 px (< 40); TC-018 / TC-019 bounds follow the new `map`.
- Checks: `sdd run lint` clean; `typecheck` clean; `test` 116 files / 2183 tests passed; `build` OK. Preview (hermetic 4302,
  stopped): [testing/runs/2026-12-09-v107-preview](testing/runs/2026-12-09-v107-preview/) desktop / phone zoom 0, mountains,
  cascade, lane hamlet, valley hamlet.
- Perf (S26, same machine): mid 129 draws / 457k tris (east version 129 / 410k), fps 58,4 / 59,5 (58,5 / 59,5), ready 5,8 s
  (5,8 s, WARN as before), long task 286 ms (261), back 271 ms (252); desk1 122 / 413k (131 / 404k), fps 59,9 / 59,9, ready 3,1 s
  (3,2 s, WARN as before), long task 221 ms (224), back 167 ms (63). Runs `docs/perf/runs/2026-12-10-0009-mid`, `0011-desk1`.
- Test cases: note V26-107 and TC-126 – TC-131 rewritten for the north layout ("Chưa chạy").
- Next: spec REQ-19 amendment + decision on 022 NFR-17; then `/test-module 019` for TC-126 – TC-131.
- Verify with: node .sdd/scripts/sdd.mjs run test:modules -- 019

## Handoff 2026-12-10 — V26-107 regressions after the north rework: TC-018 pan, 022 NFR-17 tracks, TC-054 quality, 022 TC-159 (implementer)

- Status: unchanged; no gate, no status change, no spec / test-case / QA-script edits; not committed. Supersedes the "022 NFR-17
  breaks" line of the handoff above.
- Fixed (app only):
  - **TC-018 (AC-5.1) at 1280** — a corner was 26 units short (the taller map ate the drag): `city-scene.ts` slides a pan that
    hits one edge along that edge (`slideAlongEdge`), and `zoomBy` snaps to the smallest / largest scale when the readout is
    0 % / 100 % (TC-018 step 3: no pan at zoom 0). Now "1280: … after left+up 96.1,88.6 after right+down -96.1,-90.6" (390 too).
  - **022 NFR-17 (TC-171)** — `TRACKS.z1` = `OUTSKIRTS.z1 + 6` (was + 3; test [022:AC-23.2] in `city.test.ts`, seen failing),
    `city-town.ts` `RAIL_CUT` keeps barrier / belt trees off the tracks (buffer stops at the north end); the QA readout
    `tracksPx` / `runwayPx` measures the open stretch clipped to the window. 360×640 zoom 0: runwayPx 52, **tracksPx 48** (was 37).
  - **TC-054 (AC-11.6)** — under the 25 × CPU limit the larger map runs at ≈ 3 fps, every frame > 250 ms was ignored by the
    adaptive quality, so it never stepped down. The city loop now feeds the uncapped frame gap and ignores only gaps > 1 s (it
    restarts its clock when it wakes), and ignores the frames of the first 3 s after a return to the map (`attach`,
    `QUALITY_QUIET_MS`). Now 2 → 1,5 (≈ 4 s) → 1,25 (≈ 8 s) → 1 (≈ 11 s), back at 2 after the return and staying there.
  - **022 TC-159 (forest strip)** — the rail cut skipped trees without spending their random draws, so the whole barrier forest
    east of the tracks was re-seeded and a canopy took the tap (goal (15,4; 61,8) instead of ≈ (14; 52)). A skipped tree now
    spends its draws (barrier and belt): outside the cut the barrier is as before V26-107. Now goal (15; 52).
- Replay (hermetic 4302, fresh build; 019 all, others = scripts reading map geometry / bounds / zoom / walk): 019 "5 failed 164
  passed (1.8h)", 022 "2 failed 69 passed (1.1h)", 024 "1 failed 42 passed (27.7m)", 020 "32 passed (23.6m)", 023 "26 passed
  (8.2m)", 021 "1 failed 5 passed (5.4m)". Re-run alone: 019 TC-099, 022 TC-128, 024 TC-076, 021 TC-008 pass (timing);
  019 TC-010 / TC-115 blocked and TC-055 perf as before. After the fixes: 022 TC-159 + TC-171, TC-146, TC-155 – TC-158, TC-162,
  TC-153; 019 TC-013, TC-018, TC-019, TC-066, TC-067, TC-089, TC-092; 024 TC-008, TC-010, TC-109; 020 TC-104; 023 TC-115 pass.
- Open: TC-054 still not green on this machine today, not from V26-107 — step 6 clicks S26's own "Quay lại" while S24 is still
  rendering under the CPU limit (URL already `/tu-hoc/cua-hang`) → S01; the same happens with the old 250 ms cutoff (2 / 2
  runs); the soft step-3 speed check (test-side timing) read 2,4 – 6,7 m/s across runs, before and after the fix.
- Checks: `sdd run lint` clean, `typecheck` clean, `build` OK; `test` 110 / 116 files passed, the 6 failed API files only hit
  "MongoMemoryServer … failed to start within 10000ms" (disk ≈ 1 GB free) and pass on re-run (6 files / 42 tests); shared 1646 passed.
- Verify with: node .sdd/scripts/sdd.mjs run test:modules -- 019 TC-018

## Handoff 2026-12-10 — V26-108 (smaller, more detailed mountains; the river ends in a lake at the farm)

- **Owner:** «phần núi chi tiết hơn và diện tích nhỏ lại, chỉ 1/3 hiện tại, và cuối con sông sẽ là chảy vào một cái biển hồ vị trí ở nông trại».
- **Code:** `city.ts` — `MOUNTAIN_SCALE` (1/√3 about the map's NW corner), `MOUNTAIN_HEIGHT` 0.65, 28 peaks, new river source / cascade, river mouth into `FARM_LAKE` on `LAKE_SHORE` (woods south of the paddies opened; `EAST_WOODS` 3 rects), lake strips in the walk blockers, 6 trees round the lake (farm plan). `city-river.ts` — terrain in the first range's frame scaled down, finer grid, gullies, outcrops, slope cap from the meadow / belt (`fromMeadow`), river bank lift bounded (it raised land far from the river into 20 m walls), lake water / sandy rim / reeds / lily pads / jetty + boat, river ribbons cut at the shore.
- **Evidence:** lint ✓, typecheck ✓, `run test` 116 files / 2184 tests passed (shared tests first seen failing: AC-19.1 area ratio, AC-19.2 lake mouth, new lake test). Previews: `testing/runs/2026-12-10-v107-preview/`.
- **Not done:** saved-script replay (no saved script touches the north outskirts or the farm lake; TC-126 – TC-131 not yet run by QA). Spec 019 stays `clarified` — re-approval pending; then `/test-module 019 TC-126 … TC-131`.

## Handoff 2026-12-10 — V26-109 (village of five house styles, rice paddies on both banks, larger asymmetric lake with landings)

- **Owner:** «các kiến trúc ngôi nhà 2 bên bờ sông đang bị giống nhau … như một bản làng, không được quy hoạch đồng đều như trong thành phố, và có trồng lúa nước 2 bên bờ sông, và cái biển hồ kích thước cho to hơn xíu, và hình dạng của nó phải kiểu k cân đối … và có các bến thuyền nhỏ nhỏ trong biển hồ».
- **Code:** `city.ts` — `VILLAGE` regenerated by a seeded offline generator (seed 7; output pasted as data): 20 houses with `ry` + `style` (log / stilt / thatch / tile / granary), ≈ 100 `paddies` (turned boxes), turned `plots`, `trails` (polylines; `paths` removed); `TurnedBox`, `turnedBlockers` (turned boxes → segments ≤ 0.8 wide, keeps the walk-grid build under NFR-2's 40 ms); `FARM_LAKE` (81, 50.5, 12.8 × 11.8) bent by `farmLakeRadius` (1st – 5th harmonics), `farmLakeShore`, `FARM_LAKE_DOCKS` (4), `LAKE_SHORE` 4 m deeper, lake-side trees by bearing. `city-river.ts` — `stiltHouse`, `thatchCottage`, `tileHouse`, `granary`, `hipRoof`, `ladder`, `villagePaddies` (leaf carpet + tufts, egrets, farmers, scarecrows), `trails`, 4 landings with boats. `city-farm.ts` exports `gable`, `egret`, `farmer`, `scarecrow`.
- **Evidence:** shared tests written first and seen failing (AC-19.4 styles / layout, new paddies test, AC-19.2 lake size / asymmetry / docks); lint ✓, typecheck ✓, `run test` 116 files / 2185 tests passed. Previews: `testing/runs/2026-12-10-v107-preview/v109-*.png` (overview, village-close, village-valley, lake-close; v109-village-east / -lane show the first paddy look, since made greener and grouped).
- **Not done:** saved-script replay (TC-127, TC-129 not yet run by QA — they cite AC-19.2 / AC-19.4, whose wording changed). Spec 019 stays `clarified` — re-approval pending; then `/test-module 019 TC-126 … TC-131`.

## Handoff 2026-12-10 — V26-110 (the village after the owner's reference picture)

- **Owner:** «phần nhà và ruộng lúa 2 bên bờ sông không được đẹp lắm , làm theo layout này» + a reference picture (hand-painted game map: houses on stone pads, sandy yards and paths, dense bushes, rocks along the banks, huts at the water, white-railed bridges).
- **Code:** `city.ts` — `VILLAGE_PAD`, `villagePad`, `frontOfBox`, `VillageHut` + `hutWithDeck`, `VillageClearing`, `VillageBush`, `VillagePalm`; `VILLAGE` regenerated (seeded generator v2, seed 7: 16 houses, 6 huts, 23 yards, ≈ 60 paddies in terraces, 5 plots, 5 stacks, 7 bamboo, ≈ 290 bushes, 22 palms, 26 trees, trails 1.3 / footpaths 0.8); blockers = pads, huts with decks, bushes, palms; scattered north trees 44 → 80 and kept off the yards. `city-river.ts` — `housePad`, `riverHut`, `bush`, `palm`, yards, bank boulders + ferns, stone bridges with white balustrades, paddies with grassy bunds and clear water.
- **Evidence:** shared tests changed first and seen failing (AC-19.4 houses → pads, paddies → terraces, new V26-110 test: pads / yards / huts / bushes / palms); lint ✓, typecheck ✓, `run test` 115 / 116 files, 2185 / 2186 tests — the one failure (`city-profile.test.ts` AC-16.3, API) passes alone (7 / 7), flaky under load; an earlier run failed 13 API files on "available disk space … less than required minimum" (≈ 130 MB free; old scratch files removed). Previews: `testing/runs/2026-12-10-v107-preview/v110-*.png` (overview, village-east, village-close).
- **Assumption:** the picture has no rice; the paddies are kept (regrouped), the owner may drop them at re-approval.
- **Not done:** saved-script replay (TC-128, TC-129 cite AC-19.3 / AC-19.4, whose wording changed). Spec 019 stays `clarified` — re-approval pending; then `/test-module 019 TC-126 … TC-131`.

## Handoff 2026-12-10 — V26-111 (the farm lake after a reference picture, brown earth trails)

- **Owner:** «thiết kế cái hồ như tương tự vậy , các con đường ven sông phải là màu nâu như đất thật, hiện tại giống gạch lót đường trong thành phố => không chân thật» + a reference picture (turquoise lake, deep centre, foam, rocky side, rocks in the water, brown paths).
- **Code:** `tokens.css` + `palette-tokens.ts` — `--city-earth`, `--city-earth-2`, `--city-lake-deep`, `--city-lake`, `--city-lake-shallow`, `--city-foam`; `city.ts` — `FARM_LAKE_ROCKS` (9 on the south-east bank, 5 in the water) as blockers; `city-river.ts` — `farmLakeWater` (depth rings, vertex colours, `userData.shimmer`), river mouth ribbon fading into the lake (`MOUTH_LEN` 9), earth rim, beach, broken foam, stacked rocks with moss / foam, shore bushes, earth trails / yards / bank rim; `city-town.ts` / `city-farm.ts` — village lane and farm paths in earth; `city-scene.ts` — the lake materials glint in the decor loop, reset in `stillPose`.
- **Evidence:** `tokens.test.ts` earth + lake tests and the shared lake-rocks checks written first and seen failing; lint ✓, typecheck ✓, `run test` 116 / 116 files, 2188 / 2188 tests. Previews: `testing/runs/2026-12-10-v107-preview/v111-*.png` (overview, lake, lake-close, village-trails).
- **Assumption:** "đường ven sông" extended to the village lane and the farm paths (same paving look); the river keeps its colour except its last ≈ 9 m.
- **Not done:** saved-script replay (TC-127, TC-129 cite AC-19.2 / AC-19.4, whose wording changed). Spec 019 stays `clarified` — re-approval pending; then `/test-module 019 TC-126 … TC-131`.

## Handoff 2026-12-10 — V26-112 (no lake rocks, no riverside trails, rice in brown plots)

- **Owner:** «remove các tản đá ở hồ , và xóa luôn các con đường ven sông màu nâu , phần ruộng lúa nước 2 bên quy hoạch lại cho đẹp hơn và nằm trong phần đất trồng màu nâu như ở cối xây gió» + two screenshots framed in red (lake shore rocks; a riverside trail).
- **Code:** `city.ts` — `FARM_LAKE_ROCKS` and their blockers removed; `VillageRicePlot`, `RICE_FIELD`, `riceFields`, `VILLAGE_RICE` (9 plots from the seeded script `rice3.mjs`), `VILLAGE.ricePlots` + `paddies` derived; `VILLAGE.trails` = the lane's north path only; bridge-head yards dropped (16 yards = houses); bushes under plots dropped (250); blockers + scattered north trees use the plots. `city-river.ts` — rocks and their foam / bush exclusions gone; rice plots drawn like the farm's paddies (earth floor `roof3`, earth rims, `roof4` water, rice).
- **Evidence:** shared tests updated (no rocks: the south-east shore walkable; plots = grids of equal fields inside, whole plot an obstacle, apart, clear of the water; yards = houses, trails = the lane path); `city.test.ts` 68 / 68; lint ✓, typecheck ✓; full `run test` 115 / 116 files, 2187 / 2188 — the failure is the NFR-2 walk-grid timing (≤ 40 ms) under load, passing alone (68 / 68). Previews: `testing/runs/2026-12-10-v107-preview/v112-*.png` (overview, village, rice-close, lake).
- **Assumption:** the house yards, the bank rim and the village lane stay brown; the village's bank boulders (V26-110) stay.
- **Not done:** saved-script replay (TC-127, TC-129). Spec 019 stays `clarified` — re-approval pending; then `/test-module 019 TC-126 … TC-131`.

## Handoff 2026-12-10 — V26-113 (three rice plots removed)

- **Owner:** «remove các ô ruộng này» + two screenshots (the two plots below the waterfall at the foot of the mountains; the small plot in the valley by the farm).
- **Code:** `city.ts` `VILLAGE_RICE` — 3 plots removed (9 → 6 plots, 99 → 68 fields, 3 per bank). Test: no plot west of x = −60 or in `RIVER_VALLEY`; fields near the north-outskirts bridges only.
- **Evidence:** `city.test.ts` + village web tests 3 / 3 files, 74 / 74; lint ✓. Preview `testing/runs/2026-12-10-v107-preview/v113-overview.png`.
- **Not done:** saved-script replay (TC-129). Spec 019 stays `clarified` — re-approval pending; then `/test-module 019 TC-126 … TC-131`.

## Handoff 2026-12-10 — V26-114 (Central-Highlands wooden houses, no yards, no lake foam)

- **Owner:** «remove các ô đất màu nâu trước nhà của mỗi ngôi nhà , giữ lại các cây cối sung quanh như hiện tại như cây dừa ... , nhưng kiến trúc nhà sữa lại theo hướng tây nguyên , đồng quê , nhà gỗ» + «remove các viết màu trắng này ở hồ» (screenshot).
- **Code:** `city.ts` — `VILLAGE.clearings` / `VillageClearing` removed, scattered north trees keep 2.4 m off every door point, the VILLAGE doc comment moved back above `VILLAGE`. `city-river.ts` — `axeRoof`, `logLadder`, `stilts`, `longHouse`, `highlandStilt`, `woodenHouse`, new `granary`; log cabins under thatch; yards and the lake foam no longer drawn; `ROOFS` / `ladder` removed. `tokens.css` / `palette-tokens.ts` — `--city-foam` removed.
- **Evidence:** `city.test.ts` (no yards, door ground clear) and `tokens.test.ts` (no foam token) changed first and seen failing; then `city.test.ts` 68 / 68, web + shared 54 / 55 files (the one failure, `routes.test.tsx` 401 notice, passes alone); lint ✓, typecheck ✓. **API tests not run:** drive C has ≈ 400 MB free and mongodb-memory-server needs ≥ 500 MB (`available disk space … less than required minimum`); no API code changed. Previews `testing/runs/2026-12-10-v107-preview/v114-*.png`.
- **Not done:** saved-script replay (TC-127, TC-129). Spec 019 stays `clarified` — re-approval pending; then `/test-module 019 TC-126 … TC-131`.

## Handoff 2026-12-10 — V26-115 (the farm lake twice as large)

- **Owner:** «Hồ nước to hơn nữa x2 nó lên».
- **Code:** `city.ts` — `FARM_LAKE` `{ x: 79.8, z: 57, rx: 13.8, rz: 23 }` (area ≈ 980 m², ×2.04), `LAKE_SHORE` x0 = strip + 1.2, z1 = zone + 54, `FARM_LAKE_DOCKS` + 2 (a = −1.15, 0.55), the river course + 1 point into the lake (the point before it at h 1.98). `city-river.ts` — `LAKE_N` 96 → 144, 3 more lily clusters.
- **Evidence:** `city.test.ts` lake test raised to area ≥ 2 × 480 m² and box ≥ 28 × 40; 68 / 68 (one fix on the way: the river's last point outside the lake had grown to h 2.11, wider than the bridges allow — set to 1.98); lint ✓, typecheck ✓, village + styles web tests 35 / 35. **API tests not run** (drive C ≈ 2 GB free, Docker Desktop cannot start — the preview used the hermetic in-memory server on :3000); no API code changed. Previews `testing/runs/2026-12-10-v107-preview/v115-overview.png`, `v115-lake.png`.
- **Not done:** saved-script replay (TC-127). Spec 019 stays `clarified` — re-approval pending; then `/test-module 019 TC-126 … TC-131`.

## Handoff 2026-12-10 — S26 title "Giải trí" like the bar's buttons

- **Owner:** «chỉnh kích thước text của Giai Trí nhỏ lại cho đồng bộ với các button khác» (screenshot of the top bar).
- **Code:** `village.css` `.village-bar__title` — UI font, `--fs-base`, weight 600, 44 px high like "Quay lại" / "Lịch sử xu" (was the display font at `--fs-xl`). Style only, no AC wording changes.
- **Evidence:** computed in the browser: title and "Quay lại" both Be Vietnam Pro / 14 px / 600 / 44 px; village web tests 6 / 6; prettier ✓.

## Handoff 2026-12-10 — QA run 2026-12-10-1002 (REQ-19: TC-126 – TC-132)

- **QA (`/test-module 019`, TC-126 – TC-132):** **6/7 Pass**, 1 Fail. New saved scripts `testing/e2e/TC-126.spec.ts` … `TC-132.spec.ts` + helper `testing/e2e/north.ts`; results `testing/runs/2026-12-10-1002/` (results.json, screenshots/, perf/, replays/); details in `verification.md` (QA 2026-12-10-1002).
- **Fail — TC-131 step 3 (AC-19.6, NFR-2):** S26 on the `low` perf profile, longest long task while loading 542 – 595 ms (4 runs) vs 357 ms before V26-107 (`docs/perf/runs/2026-12-09-0645-low`, spread ±100 ms); mid 324 – 411 ms and desk1 203 – 213 ms are fine, readyMs better everywhere; drawn triangles 374k → 501k.
- **Test-case notes (no expected result changed):** TC-127 step 3 `spots.river` is 1.5 m beside the lane bridge, so the nearest walkable point is the deck; TC-126 step 6 needs "from the spawn"; TC-128 step 2 needs 3 more points to cross all 4 bridges.
- **Next:** `/module 019` — fix TC-131 (S26 load long task on the `low` profile: profile the load, the mountains / river / village / lake build and GPU upload), then `/test-module 019 TC-131`. Spec 019 stays `clarified` — re-approval pending.

## Handoff 2026-12-10 — fix mode TC-131 (S26 long task on `low`)

- **Diagnosis:** CPU profile + Chrome trace of the S26 load (`low`): the river's water built the whole mountain height grid (≈ 11 000 `mountainAt`) on the main thread through `terrainAt`; the gate sign's canvas text ran in the same task; the hidden chat field created a new `Intl.Segmenter` (≈ 117 ms on `low`).
- **Code:** `city-river.ts` `terrainAt` reads only the cell's corners (`corner`, memoised, identical Float32 values) until the grid exists; `city-scene.ts` yields after the water and before the signboard; `@sat/shared` `city.ts` one memoised segmenter, plain ASCII counted without it (`city.test.ts` 2 tests written first, seen failing).
- **Evidence:** profile longest stretch 526 → 293 ms; harness `low` 475 / 525 / 549 ms (`docs/perf/runs/2026-12-10-1821…1824-low`) vs the **pre-V26-107 build (`13a31aac`) measured in the same session: 559 / 585 ms** (`1844-low`, `1846-low`) — the remaining long tasks (first page layout ≈ 400 – 500 ms, chunk evaluation, shader compile) exist in the old build too; mid 302 ms, desk1 293 ms. Details `docs/perf/2026-12-10-north-outskirts.md` "Lần 2". Tests: shared + village + city 1658 / 1659 — the one failure, `city.test.ts` NFR-2 cold walk grid ≤ 40 ms (64 – 68 ms), fails the same at the previous commit under the parallel run and passes alone (31.8 ms); lint ✓, typecheck ✓.
- **For QA:** TC-131 step 3 compares with 357 ms from 2026-12-09; on this machine today the pre-V26-107 build measures 559 / 585 ms — compare against a baseline measured in the same session (build of `13a31aac`). Spec 019 stays `clarified` — re-approval pending.

## Handoff 2026-12-10 — QA chạy lại TC-131 (2026-12-10-1925-rerun)

- Status: `clarified` (chờ duyệt lại) — không đổi trạng thái. Không sửa code, spec hay tasks.md.
- Done: **TC-131 Pass** trên commit `49fd3050` (bản build dựng lại). Bước 3 so với bản trước V26-107 đo **cùng phiên, xen kẽ** (bản build web của
  `13a31aac` dựng từ `git archive` vào thư mục tạm trong repo, đã xóa; `apps/web/dist` khôi phục): `low` tác vụ dài lớn nhất trung vị 446 ms
  (412 / 446 / 499) vs 459 ms (459 / 429 / 575), mid 264 vs 270 ms, desk1 205 vs 195 ms; sẵn sàng, FPS, khung > 100 ms, quay lại đều trong
  dao động. Script `testing/e2e/TC-131.spec.ts` bước 3 tự dựng mốc `13a31aac` và đo xen kẽ (mid ×1, low ×3, desk1 ×1, ~14 phút).
  Chi tiết + bảng số: `verification.md` (lần chạy lại 2026-12-10-1925-rerun); kết quả: [results.json](testing/runs/2026-12-10-1925-rerun/results.json).
- Module: 127/131 E2E / API Pass, 2 Fail (TC-055, TC-116 — hiệu năng), 2 Bị chặn (TC-010, TC-115), 1 Thủ công. Trace: Gaps None.
- Next: chủ dự án duyệt lại spec 019; TC-055 / TC-116 (ngân sách NFR-1 / NFR-11) vẫn mở.
- Verify with: node .sdd/scripts/sdd.mjs run test:modules -- 019 TC-131

## Handoff 2026-12-10 — fix mode TC-055 / TC-116 (S26 load, NFR-1 / NFR-11) — budgets still not met

- **Diagnosis:** waterfall + CPU profile of opening `/giai-tri` directly.
  - `low` is bandwidth-bound: ≈ 890 KB, of which the town worker is 119 KB gz (it carries its own `three`), `three` + chibi 141 KB and fonts 182 KB. The 22 boot modulepreloads take all 6 HTTP/1.1 connections, and the worker is requested only once the S26 page runs, at VeryLow priority.
  - `mid` / desk are main-thread-bound. On mid: JS parse/compile ≈ 840 ms, sign-atlas replay 373 ms, shader link wait 259 ms. The worker build of the static map takes ≈ 0.8 – 1.1 s.
- **Code:**
  - `app/boot-screen.ts`: `startScreenAtBoot(pathname)` runs a screen's boot loader when the app opens at that screen (only S26), but not after a chunk reload. Test written first: `boot-screen.test.ts` 5/5, seen failing.
  - `features/village/village-boot.ts` + `town-worker-start.ts`: from `main.tsx`, before fonts, they:
    - fetch the worker script at high priority, then create the town worker;
    - import the S26 page;
    - start `prefetchTown()`.

    `town-prefetch.ts` takes that worker through `takeEarlyTownWorker()`; if nobody takes it, it is terminated after 60 s. The 3D scene is deliberately not imported there: tried, it held the page and session back for seconds on `low`.
  - `vite.config.ts` `BOOT_MODULES` adds `village-boot` to the boot modulepreloads.
  - `public/boot-splash.js`:
    - shows "Đang tải Giải trí…" on every direct S26 load, not only after the automatic reload;
    - not shown without WebGL (AC-4.7);
    - is now a blocking script first in `<head>`, so it is the page's first request. At the end of `<body>` it held the app until ≈ 1.6 s on `low`. As `async` it came after the app's files and left the page blank after the automatic reload: TC-099 3/4, fixed.
- **Evidence:** harness S26, before (`docs/perf/runs/2026-12-10-1821…1824-low`, `1825-mid`, `1827-desk1`) → after (`2326-low`, `2325-mid`, `2324-desk1`).

  | Profile | readyMs | longest long task | jank100 | back to map |
  |---|---|---|---|---|
  | low | 10 210 → 8 960 (budget 5 000) | 475 – 549 → 351 ms (300) | 6 – 9 → 6 (1) | 452 – 575 → 405 ms |
  | mid | 4 921 → 4 096 (3 000) | 302 → 256 ms (200) | 4 → 4 (0) | 305 → 259 ms |
  | desk1 | 2 115 → 1 692 (1 500) | 293 → 252 ms (100) | 0 → 0 | 173 → 65 ms |

  - Leak suite (`2347-desk1`): + 4.3 MB over 3 cycles, budget 2 MB. It is +3 MB on the first cycle, then +0.7 MB per cycle; DOM nodes and listeners stay flat.
  - Replays, all pass: 019 TC-001 1/1, TC-060 2/2, TC-099 4/4, TC-131 2/2; 020 TC-101 1/1; 024 TC-001 1/1.
  - Web tests 11/11, web `tsc` ✓, eslint / prettier on the changed files ✓. Toolchain `lint` is still red only because of the untracked `var/dev-snapshot/` (not ours).
  - Details: `docs/perf/2026-12-10-north-outskirts.md` "Lần 3".
- **Still open:** TC-055 / TC-116 will still fail: readyMs, load long task, jank and heap growth are over budget on every profile. Remaining options, all larger refactors:
  - sign atlas in the worker (OffscreenCanvas);
  - a worker without its own `three`;
  - defer the fonts the loading screen does not use;
  - write IndexedDB after posting the result;
  - parallel shader compile;
  - find the +0.7 MB / cycle leak.

  `low` alone needs ≈ 4.5 s just to transfer 890 KB at 1.6 Mbps, so its 5 s budget may need the owner's review.
