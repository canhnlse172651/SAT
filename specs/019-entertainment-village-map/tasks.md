---
feature: 019
plan: ./plan.md
created: 2026-11-04
---

# Tasks — 019 Giải trí (S26, S27)

<!--
Format: - [ ] T### [tags] <what> (AC-…) — files: `…`
Tags:   [infra] setup / foundation with no AC of its own beyond the ones listed · [docs] documentation only
Testing model (constitution II v2): foundation code (`apps/web/src/app`, `layouts`, `components`) is test-first inside its
task (Vitest, seen failing). Module code (`apps/web/src/features/village`, the S22 redirect users in `features/game`,
`features/quiz`, `features/store`) has no hand-written tests: test-cases.md is run by `/test-module 019`.
-->

- [x] T001 [infra] S26 / S27 routes test-first: `SCREENS` S26 "Giải trí" `/giai-tri`, S27 "Sảnh chờ" `/giai-tri/:game` (selfStudy), GV → A05, visitor → A01 + returnTo, S22 path redirects to S26 (AC-2.2, AC-2.3, AC-3.2) — files: `apps/web/src/app/screens.ts`, `apps/web/src/app/screen-pages.ts`, `apps/web/src/app/routes.test.tsx`
- [x] T002 [infra] HV tab "Giải trí" right after "Tự học" with a new `map` icon, never in the GV shell, test-first (AC-1.1, AC-1.4) — files: `apps/web/src/layouts/StudentShell.tsx`, `apps/web/src/layouts/StudentShell.test.tsx`, `apps/web/src/components/Icon/icon-paths.ts`, `apps/web/src/components/Icon/Icon.test.tsx`
- [x] T003 REQ-1 S26 full window: title "Giải trí" (focused), "Quay lại" (back, or S01 when opened directly), no shell, no cart (AC-1.2, AC-1.3) — files: `apps/web/src/features/village/VillagePage.tsx`, `apps/web/src/features/village/village.css`
- [x] T004 REQ-2 Access and privacy: any activated HV, own data only, S27 of an unknown / coming-soon / store slug → A05 (AC-2.1, AC-2.4, AC-2.5) — files: `apps/web/src/features/village/village-items.ts`, `apps/web/src/features/village/LobbyPage.tsx`
- [x] T005 REQ-4 Village map 3D: ground, tiles, paths, river, trees, huts, mountains, 6 buildings at fixed places with floating names, "Đang chơi dở" chip, highlight, initial view shows all (AC-4.1, AC-4.2, AC-4.3, AC-4.4, AC-4.5) — files: `apps/web/src/features/village/village-scene.ts`, `apps/web/src/features/village/village-items.ts`, `apps/web/src/features/village/VillageMap.tsx`
- [x] T006 REQ-5 Pan, zoom (wheel, pinch, buttons) within limits, tap vs drag 10 px (AC-5.1, AC-5.2, AC-5.3, AC-5.4, AC-5.5) — files: `apps/web/src/features/village/village-scene.ts`, `apps/web/src/features/village/VillageMap.tsx`
- [x] T007 REQ-6 Balance and "Lịch sử xu" on the map, fresh on every return, load error (AC-6.1, AC-6.2, AC-6.3, AC-6.4) — files: `apps/web/src/features/village/village-store.ts`, `apps/web/src/features/village/VillagePage.tsx`
- [x] T008 REQ-7 Select: loading screen (≥ 600 ms, 15 s / error, retry, ignore other taps), Store opens S24 directly, "Sắp ra mắt" note (AC-7.1, AC-7.2, AC-7.3, AC-7.4, AC-7.5) — files: `apps/web/src/features/village/LoadingOverlay.tsx`, `apps/web/src/features/village/village-store.ts`, `apps/web/src/features/village/VillagePage.tsx`, `apps/web/src/features/store/store-opener.ts`
- [x] T009 REQ-8 Lobby S27: full window, figure left / panel right (stacked below 1024 px), idle 3D figure, "Âm thanh", "Vào chơi", "Quay lại bản đồ" with focus back, load error (AC-8.1, AC-8.2, AC-8.3, AC-8.4, AC-8.5, AC-8.6, AC-8.7) — files: `apps/web/src/features/village/LobbyPage.tsx`, `apps/web/src/features/village/village.css`
- [x] T010 REQ-9 Runner lobby: today, best, "Cách chơi", "Cấp HSK", "Chế độ chơi", start like 017, no 3D / no words / refusal (AC-9.1, AC-9.2, AC-9.3, AC-9.4, AC-9.5, AC-9.6) — files: `apps/web/src/features/village/RunnerLobby.tsx`
- [x] T011 REQ-10 Quiz lobby: only "Âm thanh", "Bạn có một lượt đang chơi dở.", "Vào chơi" → S25 rules or the open round (AC-10.1, AC-10.2, AC-10.3, AC-10.4) — files: `apps/web/src/features/village/QuizLobby.tsx`
- [x] T012 REQ-3 S22 replaced: every way into S22 opens S26, S22's functions live on S26 / the lobbies (AC-3.1, AC-3.2, AC-3.3) — files: `apps/web/src/features/game/RunPage.tsx`, `apps/web/src/features/game/ResultPanel.tsx`, `apps/web/src/features/quiz/QuizPage.tsx`, `apps/web/src/features/quiz/ResultPanel.tsx`, `apps/web/src/features/store/store-opener.ts`
- [x] T013 REQ-11 Equivalent list (keyboard, arrows, names), focus pans to the building, 2D grid, 2D figure, reduced motion, slow device (AC-11.1, AC-11.2, AC-11.3, AC-11.4, AC-11.5, AC-11.6) — files: `apps/web/src/features/village/VillageMap.tsx`, `apps/web/src/features/village/VillageGrid.tsx`, `apps/web/src/features/village/village-scene.ts`, `apps/web/src/features/village/LobbyPage.tsx`
- [x] T014 [docs] DESIGN.md S26 / S27, Handoff in progress.md — files: `docs/design/DESIGN.md`, `specs/019-entertainment-village-map/progress.md`

## V26-45 — city streets map and walking chibi (2026-11-05)

- [x] T015 [infra] `--city-*` tokens replace `--village-*` (sky, grass, hedge, cobble, paving, kerb, crossing, walls, roofs, trim, glass, door, wood, lamp, water, stone, leaf, trunk, flowers, ring, marker, glow), test-first (AC-4.1, NFR-4) — files: `apps/web/src/styles/tokens.css`, `apps/web/src/styles/tokens.test.ts`
- [x] T016 REQ-4 City map: street grid with sidewalks, kerbs and crossings, plaza with a tiered fountain, decorated houses and shops, lamps, benches, trees, flower beds, hedges, park with pond; the 6 buildings of §7 along the streets with doors and floating names; fit-all view with the chibi; crisp rendering with soft shadows (AC-2.5, AC-4.1, AC-4.2, AC-4.3, AC-4.4, AC-4.5, NFR-9) — files: `apps/web/src/features/village/city-layout.ts`, `apps/web/src/features/village/city-art.ts`, `apps/web/src/features/village/city-scene.ts`, `apps/web/src/features/village/village-items.ts`, `apps/web/src/features/village/VillageMap.tsx`, `apps/web/src/features/village/village.css`
- [x] T017 REQ-12 Walking chibi: own figure with ring on the walkable network, path-finding, target marker, nearest walkable point, walk to a building's door then act, re-target, stop on "Lịch sử xu" / list / leaving, spawn at plaza or the door, default figure on load failure (AC-12.1, AC-12.2, AC-12.3, AC-12.4, AC-12.5, AC-12.6, AC-12.7, AC-12.8, AC-12.9, AC-12.10) — files: `apps/web/src/features/village/city-layout.ts`, `apps/web/src/features/village/city-scene.ts`, `apps/web/src/features/chibi/figure.ts`, `apps/web/src/features/village/VillageMap.tsx`, `apps/web/src/features/village/VillagePage.tsx`
- [x] T018 REQ-5 Tap a building = walk then act; a drag or pinch over 10 px never re-targets (AC-5.4, AC-5.5) — files: `apps/web/src/features/village/VillageMap.tsx`
- [x] T019 REQ-13 Camera follows the walking chibi, stops after a drag, "Về nhân vật" centres and resumes (AC-13.1, AC-13.2, AC-13.3, AC-13.4) — files: `apps/web/src/features/village/city-scene.ts`, `apps/web/src/features/village/VillageMap.tsx`
- [x] T020 REQ-11 List acts at once without walking, 2D grid without walking, reduced motion places the chibi at once (AC-11.1, AC-11.3, AC-11.5) — files: `apps/web/src/features/village/VillageMap.tsx`, `apps/web/src/features/village/VillageGrid.tsx`, `apps/web/src/features/village/city-scene.ts`
- [x] T021 [docs] DESIGN.md S26 city, test-cases update, Handoff — files: `docs/design/DESIGN.md`, `specs/019-entertainment-village-map/test-cases.md`, `specs/019-entertainment-village-map/progress.md`

## V26-47 — central park, varied house styles, Khu trò chơi lot (2026-11-05)

- [ ] T022 [infra] `--city-*` tokens for the new art (blossom, blossom-2, pine, brick, timber, court, roof-5, wall-6, wall-7), test-first (AC-4.1, NFR-4) — files: `apps/web/src/styles/tokens.css`, `apps/web/src/styles/tokens.test.ts`
- [ ] T023 [infra] `@sat/shared` town plan test-first: streets that never cross the 2 × 2 park or the 2-cell Khu trò chơi lot, park paths with the bridge, lot paving, the five games in the lot and the shop west of it, door points, start on the plaza, connected walk surface, farthest door 3 – 8 s (AC-4.1, AC-4.2, AC-12.2, AC-12.4, AC-12.5, AC-12.7) — files: `packages/shared/src/city.ts`, `packages/shared/src/city.test.ts`
- [ ] T024 REQ-4 Town art: central park (plaza and fountain, promenades, ring path, pond with lilies and a wooden bridge, gazebo, flower beds, pine / round / cherry trees, hedge with entrances, benches, lamps), Khu trò chơi lot (tiles, coloured fence, arched gate with the "Khu trò chơi" signboard, bunting, balloons, carousel still under reduced motion), houses in nine styles over every block, neighbours never the same style (AC-4.1, AC-4.2, AC-11.5, AC-12.2, AC-12.4, NFR-9) — files: `apps/web/src/features/village/city-art.ts`, `apps/web/src/features/village/city-town.ts`, `apps/web/src/features/village/city-scene.ts`
- [ ] T025 REQ-4 Floating names never overlap: a later name (§7 order) is raised above with a thin stem; the initial-view fit keeps raised names inside the window (AC-4.3, AC-4.6, NFR-4) — files: `apps/web/src/features/village/labels.ts`, `apps/web/src/features/village/VillageMap.tsx`, `apps/web/src/features/village/city-scene.ts`, `apps/web/src/features/village/village.css`
- [ ] T026 [docs] DESIGN.md S26 park / lot / house styles, test-cases update, Handoff — files: `docs/design/DESIGN.md`, `specs/019-entertainment-village-map/test-cases.md`, `specs/019-entertainment-village-map/progress.md`
