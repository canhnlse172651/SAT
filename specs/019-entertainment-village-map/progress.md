# Progress — 019 Giải trí — bản đồ làng 3D và sảnh chờ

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
