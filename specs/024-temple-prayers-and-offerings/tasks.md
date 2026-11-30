---
feature: 024
plan: ./plan.md
created: 2026-11-30
---

# Tasks — Temple prayers and offerings

<!--
Line format (machine-parsed by sdd):
  - [ ] T### [tags] <imperative description> (AC-x.y, AC-x.z) — files: `path/a`, `path/b`

State:  [ ] todo · [~] in progress · [x] done · [!] blocked
Tags:   [test] failing foundation tests first · [infra] setup / tooling with no AC of its own · [docs] documentation only

Testing model (constitution II v2): foundation code (`packages/shared`, `apps/web/src/app`) is test-first inside its task
(Vitest, seen failing). Module code (`apps/api/src/modules/temple`, the wallet additions in `modules/game`,
`apps/web/src/features/temple`, the 019 / 017 edits in `features/village`, `features/game`, `features/library`) has no
hand-written tests: test-cases.md is run by `/test-module 024` after the last task.
-->

- [x] T001 [infra] Shared temple rules: plan of the courtyard and the hall (areas, blockers, door points, 24 cushions), prayer and offering limits, wallet transition `applyOffering`, coin kind `offering`, API schemas, error codes and messages; city map building #17, "Đường lên chùa", destination `temple`; `buildGrid` accepts any plan — test-first — files: `packages/shared/src/temple.ts`, `packages/shared/src/temple.test.ts`, `packages/shared/src/game.ts`, `packages/shared/src/city.ts`, `packages/shared/src/city.test.ts`, `packages/shared/src/conversation/place.ts`, `packages/shared/src/index.ts`
- [x] T002 [infra] Backend of 024: `temple` Nest module (HV state, prayers, offerings, live hall hub over SSE; GV prayer table) + models, wallet `offered` / `offerings` and kind, purge of the temple collections, dev bots — the REQ tasks below build on it — files: `apps/api/src/modules/temple/temple.module.ts`, `apps/api/src/modules/temple/temple.model.ts`, `apps/api/src/modules/temple/temple.controller.ts`, `apps/api/src/modules/temple/temple.service.ts`, `apps/api/src/modules/temple/temple-hub.ts`, `apps/api/src/modules/temple/temple-admin.controller.ts`, `apps/api/src/modules/temple/temple-dev.controller.ts`, `apps/api/src/modules/game/wallet.model.ts`, `apps/api/src/modules/game/wallet.service.ts`, `apps/api/src/modules/game/wallet.module.ts`, `apps/api/src/modules/game/game-purge.ts`, `apps/api/src/app.module.ts`
- [ ] T003 REQ-1 S32 full-window screen, access rules, back to S26, load error (AC-1.1, AC-1.2, AC-1.3, AC-1.4, AC-1.5, AC-1.6) — files: `apps/web/src/app/screens.ts`, `apps/web/src/app/screen-pages.ts`, `apps/web/src/app/routes.test.tsx`, `apps/web/src/features/temple/TemplePage.tsx`, `apps/web/src/features/temple/temple-store.ts`, `apps/web/src/features/temple/temple-text.ts`, `apps/web/src/features/temple/temple.css`
- [x] T004 REQ-2 Building #17 "Chùa" in the outskirts, "Đường lên chùa", open S32, list item and 2D card, return to the gate, still under reduced motion (AC-2.1, AC-2.2, AC-2.3, AC-2.4, AC-2.5, AC-2.6) — files: `apps/web/src/features/village/city-places.ts`, `apps/web/src/features/village/city-town.ts`, `apps/web/src/features/village/city-scene.ts`, `apps/web/src/features/village/village-items.ts`, `apps/web/src/features/village/VillagePage.tsx`, `apps/web/src/features/village/VillageGrid.tsx`
- [x] T005 REQ-3 "Chỉ đường" row #10 "Chùa", 10 rows without scrolling from 680 px tall (AC-3.1, AC-3.2, AC-3.3, AC-3.4) — files: `apps/web/src/features/village/village-items.ts`, `apps/web/src/features/village/city-scene.ts`, `apps/web/src/features/village/DirectionsMenu.tsx`, `apps/web/src/features/village/village.css`
- [ ] T006 REQ-4 The 3D courtyard, walking, entering the hall with a fade, camera (AC-4.1, AC-4.2, AC-4.3, AC-4.4, AC-4.5, AC-4.6) — files: `apps/web/src/features/temple/temple-scene.ts`, `apps/web/src/features/temple/temple-art.ts`, `apps/web/src/features/temple/TemplePage.tsx`, `apps/web/src/features/temple/BottomPanel.tsx`
- [ ] T007 REQ-5 The main hall: Buddha on the lotus, altar, merit box, columns, lanterns, 24 cushions; allowed poses only (AC-5.1, AC-5.2, AC-5.3, AC-5.4) — files: `apps/web/src/features/temple/temple-art.ts`, `apps/web/src/features/temple/temple-scene.ts`, `apps/web/src/features/temple/BottomPanel.tsx`
- [ ] T008 REQ-6 Sit on a cushion, bow 3 times, stand up, taken and full cushions (AC-6.1, AC-6.2, AC-6.3, AC-6.4, AC-6.5, AC-6.6, AC-6.7) — files: `apps/web/src/features/temple/temple-scene.ts`, `apps/web/src/features/temple/TemplePage.tsx`, `apps/web/src/features/temple/BottomPanel.tsx`, `apps/api/src/modules/temple/temple-hub.ts`
- [ ] T009 REQ-7 Prayer box: write, send once, cancel / discard, failure (AC-7.1, AC-7.2, AC-7.3, AC-7.4, AC-7.5, AC-7.6) — files: `apps/web/src/features/temple/PrayerDialog.tsx`, `apps/web/src/features/temple/temple-store.ts`, `apps/api/src/modules/temple/temple.service.ts`
- [ ] T010 REQ-8 Prayer rules: 1 – 500 characters as written, 10 a day, never edited, "Lời cầu nguyện của tôi" (AC-8.1, AC-8.2, AC-8.3, AC-8.4, AC-8.5) — files: `apps/web/src/features/temple/MyPrayers.tsx`, `apps/web/src/features/temple/PrayerDialog.tsx`, `apps/api/src/modules/temple/temple.service.ts`
- [ ] T011 REQ-9 Offering mode: balance, own total, quick amounts, other amount, confirmation, not enough xu (AC-9.1, AC-9.2, AC-9.3, AC-9.4, AC-9.5, AC-9.6, AC-9.7) — files: `apps/web/src/features/temple/OfferingSheet.tsx`, `apps/web/src/features/temple/temple-store.ts`
- [ ] T012 REQ-10 Offering on the wallet: one debit, never negative, replays, ledger row "Cúng dường ở chùa", no cap / reward (AC-10.1, AC-10.2, AC-10.3, AC-10.4, AC-10.5, AC-10.6) — files: `apps/api/src/modules/temple/temple.service.ts`, `apps/api/src/modules/game/wallet.service.ts`, `apps/web/src/features/game/CoinHistorySheet.tsx`, `apps/web/src/features/temple/temple-store.ts`
- [ ] T013 REQ-11 Other HVs in the temple live: chibis and names, no chat, leave / drop, cushion races, one device at a time (AC-11.1, AC-11.2, AC-11.3, AC-11.4, AC-11.5, AC-11.6) — files: `apps/api/src/modules/temple/temple-hub.ts`, `apps/api/src/modules/temple/temple.controller.ts`, `apps/web/src/features/temple/use-temple-live.ts`, `apps/web/src/features/temple/temple-scene.ts`, `apps/web/src/features/temple/TemplePage.tsx`
- [ ] T014 REQ-12 T29 "Lời cầu nguyện": totals, table newest first, plain text, empty and error states (AC-12.1, AC-12.2, AC-12.3, AC-12.4, AC-12.5, AC-12.6) — files: `apps/web/src/features/temple/PrayersPage.tsx`, `apps/web/src/features/temple/prayers-store.ts`, `apps/web/src/features/library/LibraryNav.tsx`, `apps/api/src/modules/temple/temple-admin.controller.ts`, `apps/api/src/modules/temple/temple.service.ts`
- [ ] T015 REQ-13 T29 search, filters, read / unread (AC-13.1, AC-13.2, AC-13.3, AC-13.4, AC-13.5, AC-13.6, AC-13.7) — files: `apps/web/src/features/temple/PrayersPage.tsx`, `apps/web/src/features/temple/prayers-store.ts`, `apps/api/src/modules/temple/temple.service.ts`
- [ ] T016 REQ-14 Privacy, workspace isolation, wrong role, locked and deleted HVs (AC-14.1, AC-14.2, AC-14.3, AC-14.4, AC-14.5, AC-14.6) — files: `apps/api/src/modules/temple/temple.service.ts`, `apps/api/src/modules/game/game-purge.ts`
- [ ] T017 REQ-15 2D version, keyboard and screen reader, dialog focus, reduced motion, slow device (AC-15.1, AC-15.2, AC-15.3, AC-15.4, AC-15.5) — files: `apps/web/src/features/temple/Temple2D.tsx`, `apps/web/src/features/temple/TemplePage.tsx`, `apps/web/src/features/temple/temple-scene.ts`
