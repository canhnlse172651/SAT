---
feature: 019
spec: ./spec.md
created: 2026-11-04
mode: lean
---

# Lean plan — 019 Giải trí: bản đồ làng 3D và sảnh chờ (S26, S27)

**Shape.** Web only — no new endpoint, collection or env var (spec §10: 019 has no system data; settings live on the device).
Data comes from existing HV APIs: `GET /api/game` (017 wallet, today, best, levels, figure), `GET /api/game/transactions`
("Lịch sử xu"), `GET /api/game/quiz/status` (018 "Đang chơi dở"), `POST /api/game/runs` (017 start). New feature folder
`apps/web/src/features/village/`; the 3D map is a lazy `three` chunk (already approved, ADR-0010) drawn from primitives —
no model files (NFR-1). Screens in `app/screens.ts`, area `selfStudy` (GV → A05, visitor → A01 + returnTo, already wired).

| REQ | Where (`features/village/…` unless noted) |
|-----|-------------------------------------------|
| REQ-1 Tab + full window | `layouts/StudentShell.tsx` nav item "Giải trí" after "Tự học" → `/giai-tri` (new `map` icon in `components/Icon`); `VillagePage.tsx` S26 with `useShellFocus(true)`, title "Giải trí" focused, "Quay lại" = history back or S01 when opened directly (`location.key === 'default'`) |
| REQ-2 Access / privacy | routes: S26 `/giai-tri`, S27 `/giai-tri/:game` (`selfStudy`); unknown / coming-soon / store slug on S27 → `NotFoundPage` (A05); only the caller's own APIs are read |
| REQ-3 Replace S22 | S22 loader → `<Navigate to="/giai-tri" replace>`; S22 constant users (`store-opener` "Quay lại" default, S23 / S25 "Về Trò chơi" / "Thoát") point at S26; S13 is still a placeholder (012) — its "Trò chơi" card follows when 012 builds S13 |
| REQ-4 Village map | `village-scene.ts` (three): large grass ground, raised rounded grass tiles with soil sides, cream winding paths and a blue river (ribbons from Catmull-Rom curves) with stone banks, pine / round / orange trees, red-roof huts, pastel mountains; 6 buildings at fixed positions (`village-items.ts`, §7 table verbatim); highlight ring; idle sway / water shimmer; DOM name labels positioned from projected building tops |
| REQ-5 Navigation | orthographic camera; pointer drag (pan, target clamped to the village bounds — ground extends far beyond, so no map edge shows), wheel / pinch / "Phóng to" / "Thu nhỏ" (zoom from fit-all to 3×, buttons disabled at the limits); a press that moved > 10 px is a drag, never a tap; tap on a building mesh (raycast) or its label = action |
| REQ-6 Coins | `village-store.ts` loads `GET /api/game` (balance) + quiz status on every S26 mount; corner "{n} xu" + "Lịch sử xu" (017 `CoinHistorySheet`); error "Không tải được số dư." + "Thử lại" |
| REQ-7 Select + loading | `LoadingOverlay.tsx`: shown at once, ≥ 600 ms and until the lobby data + chunk are ready, 15 s / error → "Không tải được {tên}. Vui lòng thử lại." + "Thử lại" / "Quay lại bản đồ"; other taps ignored; "Cửa hàng" → `openStore(navigate, 'village')` (back → S26, focus on its label); "Sắp ra mắt" → toast-like note near the building (`role="status"`, ≥ 3 s) |
| REQ-8 Lobby | `LobbyPage.tsx` S27: full window; left = 017 `ChibiStage` (3D idle, hidden without WebGL) or 2D figure (011 `FigureSvg` if present, else simple SVG); right = name (focused h1), description, "{n} xu", settings, "Vào chơi", "Quay lại bản đồ" (→ S26, focus the building); ≥ 1024 px side by side, below stacked; load error → "Không tải được thông tin trò chơi. Vui lòng thử lại." + "Thử lại", "Vào chơi" off |
| REQ-9 Runner lobby | "Hôm nay", "Kỷ lục", "Cách chơi" (017 `HowToPlayDialog`), "Cấp HSK" (017 rules), "Chế độ chơi" 3D / "Chế độ đơn giản" (`localStorage sat.village.runnerMode`), "Âm thanh" = 017 `useRunStore.sound`; "Vào chơi" → `useGameStore.start(mode, sound)` → S23; 429 / start errors stay in the lobby |
| REQ-10 Quiz lobby | only "Âm thanh" (= 018 `useQuizStore.sound`); "Bạn có một lượt đang chơi dở." when open; "Vào chơi" → S25 (018 itself resumes or starts at rules step 1) |
| REQ-11 A11y / fallbacks | the building labels are the equivalent list (DOM buttons in §7 order, roving arrows, names with description + chip); focus pans the camera to the building; 2D grid of cards without WebGL / scene failure (≤ 3 s); still scene under reduced motion and after 5 s < 20 fps (frame watchdog of 017 `frame-watchdog.ts`) |

**QA hooks.** `[data-village]` on S26 (JSON: `scene` = `loading|3d|2d|still`, `zoom`, `minZoom`, `maxZoom`, `target`,
`fps`); each label carries `data-item` (`runner|quiz|store|soon1|soon2|soon3`) and its on-screen box is the building's
anchor; force 2D with `--disable-webgl` / `?` none needed; reduced motion via `emulateMedia`.

## Constitution Check

- I. Spec is the source of truth — every behaviour maps to an AC; §7 names and descriptions verbatim in `village-items.ts`.
- II. Verified behaviour — foundation changes test-first: routes (`app/routes.test.tsx`), the HV tab (`layouts/StudentShell.test.tsx`), the `map` icon (`components/Icon/Icon.test.tsx`); module code by `/test-module 019`.
- III. Traceability — one task per REQ, all 54 AC listed; test-cases.md cites each AC.
- IV. Simplicity — no backend, no dependency, no config; reuses 017 / 018 stores, sheet, dialog and chibi stage.
- V. Security — reads only the caller's own HV APIs; S27 slugs validated against a fixed list (A05 otherwise).
- VI. Observability — no new system operation (017 / 018 log play, buy, bet); nothing to log server-side.
- VII. Small, reversible — S22 kept as a redirect (old links work); one task per commit.
- VIII. Toolchain — `node .sdd/scripts/sdd.mjs run …` only.

## V26-45 — city streets map and walking chibi (2026-11-05)

Still web only (no endpoint, no dependency). `village-scene.ts` is replaced by three lazy files in `features/village/`:

| REQ | Where |
|-----|-------|
| REQ-4 City map (AC-4.1 – 4.3, AC-2.5), NFR-9 | `city-layout.ts` (pure data: 10-unit street grid, carriageway + sidewalks + kerbs, crossings, plaza with fountain, park with pond and paths, blocks, the 6 buildings of §7 on the north side of a street with a **door point** on the sidewalk); `city-art.ts` (three primitives: canvas-drawn cobble / paving / roof-tile textures, houses with gable roofs, windows, doors, awnings, chimneys, signs, balconies; lamps, benches, trees, planters, hedges, flower beds, fountain, pond; the six item buildings); `city-scene.ts` (renderer at DPR ≤ 2, antialias, PCF soft shadows rendered once — static scene merged per material, so few draw calls; fit-all view includes every building, its name and the HV's chibi; isometric-like azimuth 45° in landscape, −45° in portrait so the item band runs along the long side) |
| REQ-12 Walking chibi | `city-layout.ts` walk grid (0.2 unit cells: streets, sidewalks, crossings, plaza minus fountain, park paths, minus lamps / benches / planters, eroded by the chibi radius) + A* (8-way) + line-of-sight smoothing (≤ 1.2 × shortest), nearest walkable cell for any tap; `city-scene.ts` player = 011 figure (`buildFigure` idle + new `walk` pose in `features/chibi/figure.ts`), own ring + blob shadow + marker visible through houses, target marker, constant speed (farthest door ≈ 6 s), turn to the heading / the door; spawn at the plaza or at the door of the building the HV came back from (`lastItem`); default figure + "Không tải được nhân vật của bạn. Đang dùng nhân vật mặc định." when `GET /api/game` fails |
| REQ-5 Tap vs drag (AC-5.4, AC-5.5) | `VillageMap.tsx`: a tap (≤ 10 px) on a building or its floating name with a pointer → walk to the door, then the §7 action; a tap on the ground → walk; drags / pinches never re-target |
| REQ-13 Camera follow | `city-scene.ts` keeps the walking chibi ≥ 20 % from every window edge until the HV drags; "Về nhân vật" (next to the zoom buttons) centres it and resumes following; no glide under reduced motion |
| REQ-11 (AC-11.1, 11.3, 11.5) | keyboard activation of a name (Enter / Space, `detail === 0`) acts at once and stops the walk (AC-12.9); 2D grid unchanged (no walking); reduced motion / slow device: the chibi is placed at the target at once |

**QA hooks.** `[data-village]` adds `player` `{x, z, walking, follow}`, `target`, `pending` (item id) and `spots`
(screen points of named places: `plaza`, `farSidewalk`, `pond`, `roof`) so scripts can tap walkable / non-walkable points.
Tokens `--village-*` → `--city-*` (test-first in `styles/tokens.test.ts`).

Constitution Check (V26-45): I — every change maps to the reworded ACs / REQ-12 / REQ-13; II — tokens test-first, module code via
`/test-module 019`; III — tasks T015 – T021 list every changed AC; IV — no dependency (BufferGeometryUtils ships with `three`);
V — no new input reaches the server; VI — nothing server-side; VII — one task per commit; VIII — toolchain only.

## V26-47 — central park, varied house styles, Khu trò chơi lot (2026-11-05)

Still web + `@sat/shared` only (no endpoint, no dependency). The town plan lives in `packages/shared/src/city.ts` (shared with
020's server-side paths since V26-46), so the plan change is foundation work, test-first in `city.test.ts`.

| REQ | Where |
|-----|-------|
| REQ-4 park, lot, buildings (AC-4.1, AC-4.2), REQ-12 walk surface (AC-12.2, AC-12.4, AC-12.5, AC-12.7) | `city.ts`: rectilinear streets `X_STREETS` / `Z_STREETS` (the lot row is 12 deep) cut into `STREET_SEGMENTS` that never cross the **park** (2 × 2 cells around (0, 0)) or the **lot** (2 cells north-east of it); park paths (plaza, four promenades, ring path whose wooden bridge crosses the pond, path to the lot corner, gazebo spur); lot paving (courtyard, passage behind the front buildings, gate); the five games in the lot (back row: soon1, runner, soon2 facing the courtyard; front corners: quiz, soon3 facing the street), the shop west of the lot on the same street; furniture along every core segment; carousel obstacle |
| REQ-4 art (AC-4.1, NFR-9) | `city-art.ts`: tokens for blossom / pine / brick / timber / court / slate roof / two wall colours, brick and tile textures, hip and mansard roofs, **nine house styles** (gable, cottage, narrow 3-storey, flat roof terrace, corner tower, brick shop, half-timbered, villa with portico, mansard with dormers), pine and cherry trees; new `city-town.ts`: blocks (park and lot merged), crossings only where streets meet, the park (lawn stripes, paths, hedge with lit entrance pillars, fountain, pond with stones, lilies and the bridge, gazebo, flower beds, three kinds of trees, benches, lamps), the lot (tiles, coloured fence, arched gate with bulbs, bunting, balloons, planters), house rows cycling the styles (neighbours never equal), the signboard texture "Khu trò chơi", the carousel (animated by the scene, still under reduced motion — AC-11.5) |
| AC-4.6 names never overlap, AC-4.3 | `labels.ts` `raiseNames` (§7 order: a later name is raised above every earlier one it would touch, still right above its building); `VillageMap.tsx` measures the names, applies the raise and a thin stem; `city-scene.ts` fit repeats with the raised names so they stay inside the window under the top bar |

Constitution Check (V26-47): I — every change maps to the amended AC-4.1 / 4.2 / 4.6 / 11.5 / 12.2 / 12.4; II — `city.test.ts` and
tokens test-first, module code via `/test-module 019`; III — tasks T022 – T026 list every changed AC; IV — no dependency, one new
web file for the town; V — no new input; VI — nothing server-side (020 reuses the shared plan unchanged in shape); VII — one task per
commit; VIII — toolchain only.

## V26-48 — camera follows from the start, walk anywhere up to the forest, "Chỉ đường" (2026-11-05)

Web + `@sat/shared` only (no endpoint, no dependency). 020's server builds the same shared walk grid, so its paths and position
checks follow the larger surface without server code (020 plan V26-48).

| REQ | Where |
|-----|-------|
| REQ-4 map (AC-4.1), REQ-12 walk surface (AC-12.4, AC-12.5, AC-12.7), §7 "Điểm đến chỉ đường" | `city.ts` (test-first): `MAP` = the ground inside the forest edge (town + a meadow ≥ 6 m wide), `FOREST` belt ≥ 4 m; everything of the town that blocks a walk moves here so device and server agree — `HOUSES` (two rows per house block: style, width, depth, colours), garden blocks, `TREES` (park, yards, gardens, meadow), `FLOWER_BEDS`, `HEDGES` (park border with its four entrances and the lot corner, gardens), `FENCES` (lot, with the gate), park benches / lamps / pillars, street furniture; `BLOCKERS` = discs, rectangles and thick segments (buildings, gazebo, carousel, fountain, pond except the ring path's bridge, trees, beds, hedges, fences, furniture); `buildWalkGrid` rasterises MAP minus the blockers, keeps the chibi radius clear and keeps only the part connected to the start point (enclosed yards drop out); A* buffers reused per grid and forward string pulling so the farthest walk is found within NFR-2; `DESTINATIONS` (the 10 points of §7; the gazebo = nearest walkable point) |
| REQ-4 art (AC-4.1) | `city-town.ts` draws houses, trees, beds, hedges, fences from the shared layout (styles and colours unchanged in kind); a meadow with scattered trees around the town, a dense forest belt (cheap cone / blob trees merged per material) and dark canopy ground beyond it so the window corners never show bare ground at the smallest zoom; the shadow camera covers the town |
| REQ-5, REQ-13 camera (AC-4.3, AC-5.1 – AC-5.3, AC-6.2, AC-13.1 – AC-13.3) | `city-scene.ts`: scale in px per map metre; smallest = MAP + 2 m of forest fitted into the free part of the window (under the bar, beside a docked 020 panel), largest = 9 m across the shorter side, `p %` linear between them; S26 opens at 50 % centred on the chibi (clamped); a resize keeps `p`; the ground point at the view centre is clamped to MAP (the fitted view is kept at 0 %); the camera follows at every zoom above 0 % — no more "fit every name" pass (AC-4.6 still raises names at every view); QA `zoom` = p (0 – 1), `pxPerMetre`, `minPxPerMetre`, `maxPxPerMetre`; "Phóng to" / "Thu nhỏ" off at the ends |
| REQ-14, REQ-15 "Chỉ đường" (AC-14.1 – AC-14.6, AC-15.1 – AC-15.5, AC-11.3, AC-12.9, NFR-6, NFR-10) | `village-items.ts` the 10 destinations (§7 names and descriptions verbatim, building labels as AC-11.1); new `DirectionsPanel.tsx` (popover beside the button > 430 px, bottom sheet ≤ 430 px, ≤ 60 % high, scrolls; focus on the first destination, arrows / Tab, Enter / Space, Escape, "Đóng"); `VillageMap.tsx`: "Chỉ đường" button with the map buttons (3D only), the panel, a press outside it closes it without reaching the map (map buttons still act), closes when "Lịch sử xu" or a 020 dialog opens; scene `guideTo(dest)`: target marker, building highlighted, walk, `follow` on, at a building's door turn to it with no action, already there → nothing, reduced motion → at once; "Lịch sử xu" stops a walk only when a building action is pending (AC-12.9) |

Constitution Check (V26-48): I — every change maps to the amended or new ACs; II — `city.test.ts` test-first (surface up to the
forest edge, lawns walkable, blockers not, enclosed yards out, connectivity, destinations walkable, farthest door 3 – 8 s, path
search time), module code via `/test-module 019`; III — tasks T027 – T031 list every changed AC; IV — no dependency, the layout
moves to `@sat/shared` instead of being drawn twice; V — no new input (destinations are fixed points); VI — nothing new
server-side; VII — one task per commit; VIII — toolchain only.

## V26-49 — "Chỉ đường" menu with 3D icons, glass map buttons (2026-11-06)

Web only (no endpoint, no shared change, no dependency). The glass tokens and the contrast tests are shared with 020
(020 plan V26-49, T019).

| REQ | Where |
|-----|-------|
| REQ-14 menu (AC-14.1 – AC-14.6, AC-13.2, AC-15.1 – AC-15.5 wording, NFR-10) | `village-items.ts`: short names of §7 (`DESTINATIONS[].short`, descriptions dropped); `DirectionsPanel.tsx` → `DirectionsMenu.tsx`: `role="menu"` attached to the round "Chỉ đường" button (`aria-haspopup="menu"`, `aria-expanded`), rows `role="menuitem"` (`tabindex=-1`, roving focus): icon + short name, lock on "Sắp ra mắt", "Đang chơi dở" chip; arrows wrap, Home / End, Enter / Space, Escape → button, Tab / Shift+Tab close and let the browser move on from the button; same popover on every width (opens upward from the button, ≤ 70 % of the window high with inner scroll, ≤ 280 px wide), above the 020 dock; the outside-press rules of V26-48 kept (map press swallowed, buttons act). The button becomes a round 48 px icon (map icon) at the top of the zoom column with a CSS tooltip shown on hover / focus-visible |
| REQ-14 3D icons (AC-14.7, AC-14.8, NFR-2, NFR-10) | `city-scene.ts`: `icons()` / `onIcons` — after the first frames, one destination per animation frame is drawn into a small scissored corner of the WebGL canvas with its own orthographic camera (same elevation and azimuth as the map, framed on the place: a building from `ITEM_PLANS` size and top, the plaza / pond and bridge / gazebo / gate from the shared layout), with the HV's chibi, the other HVs, the target marker, the rings and the arrow hidden, and copied at once (same task) into a 2D canvas → PNG data URL; the frame then renders the map as usual. Redrawn when the azimuth turns (portrait ↔ landscape). Placeholder of the same size until ready; the row never moves |
| REQ-16 glass map buttons and menu (AC-16.1 – AC-16.4, NFR-6) | `village.css`: the four round buttons and the menu use the glass tokens (`--glass-float`, `--glass-edge`, rim, highlight, blur), solid under `prefers-reduced-transparency` / `prefers-contrast: more` / `forced-colors`; presses inside the menu (gaps included) never reach the map and do not close it |

Constitution Check (V26-49): I — every change maps to the amended or new ACs; II — glass tokens test-first in
`tokens.test.ts` (020 T019), module code via `/test-module 019`; III — tasks T032 – T035 list every changed AC; IV — no
dependency, icons drawn with the existing renderer; V — no new input; VI — nothing server-side; VII — one task per commit;
VIII — toolchain only.

## V26-50 — "Khu trò chơi" destination, light menu edge, no scrollbar, sharper icons (2026-11-06)

Web + `@sat/shared` (the destination list); no endpoint, no schema, no dependency.

| REQ | Where |
|-----|-------|
| REQ-14 / REQ-15 destinations (AC-14.2, AC-14.4, AC-15.1, AC-15.3, AC-15.5, NFR-10) | `@sat/shared` `city.ts`: `DESTINATION_IDS` = `gate`, `store`, `plaza`, `bridge`, `gazebo` (§7 order); `destinationPoint` keeps each id's target (test-first in `city.test.ts`). `village-items.ts` `DESTINATIONS` = the 5 short names ("Khu trò chơi" = the lot's signboard text), no `item` field. `DirectionsMenu.tsx` rows = icon + short name only, accessible name = short name (no lock, no "Đang chơi dở", no `playing` prop). The scene already highlights and turns to the door only for a building destination (`store`); `gate` highlights nothing |
| REQ-14 icons (AC-14.7, NFR-10) | `city-scene.ts`: each destination is a set of sample points — "Cửa hàng": its footprint box up to its top; "Quảng trường": the paving ring and the fountain; "Hồ và cầu gỗ": the pond ring and the bridge deck; "Chòi nghỉ mát": floor and roof rings and the peak; "Khu trò chơi": the whole lot up to its tallest building (gate, courtyard, carousel, the game buildings). The icon camera is fitted to their projection with a 5 % margin on each side, so the place spans ≈ 91 % of the side (`iconSpan` in `[data-village]`). Picture side = ceil(2 × 44 × `devicePixelRatio` when S26 opens) device pixels, rendered at that size (viewport = side / renderer pixel ratio) and copied 1 : 1; shown at 44 × 44 |
| REQ-14 menu layout and scrolling (AC-14.3, AC-14.9, NFR-10) | `VillageMap.tsx` `openGuide`: grows up from the button when the whole menu (5 × 52 + 4 × 4 + 12 + 2 = 290 px) fits above it under the bar, else beside the column (bottom on the column's), ≤ 70 % of the height. `village.css`: list `scrollbar-width: none` + `::-webkit-scrollbar { display: none }`, `overscroll-behavior: contain`, `touch-action: pan-y` (native swipe scroll). `DirectionsMenu.tsx`: a mouse / pen drag > 10 px scrolls the list and any drag > 10 px swallows the click that follows; the map's wheel handler leaves the menu alone (native wheel scroll); `focus()` keeps the focused row in view |
| REQ-16 menu edge (AC-16.2, AC-16.5, NFR-6) | `tokens.css` `--glass-line` (light grey) test-first in `tokens.test.ts`: over white 1.1 – 2 : 1, over black not darker than the float surface inside it. `.village-guide` border and the placeholder outline use it; the four round buttons keep `--glass-edge` (≥ 3:1); `prefers-contrast: more` keeps the dark edge on the menu (AC-16.3 modes are outside AC-16.5) |

Constitution Check (V26-50): I — every change maps to the amended or new ACs; II — `DESTINATION_IDS` and `--glass-line`
test-first (foundation), module code via `/test-module 019`; III — tasks T036 – T040 list every changed AC; IV — no
dependency, no new abstraction; V — no new input; VI — nothing server-side; VII — one task per commit; VIII — toolchain only.
