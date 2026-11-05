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
