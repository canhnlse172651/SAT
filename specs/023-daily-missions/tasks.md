---
feature: 023
plan: ./plan.md
created: 2026-11-17
---

# Tasks — Daily missions

<!--
Line format (machine-parsed by sdd):
  - [ ] T### [tags] <imperative description> (AC-x.y, AC-x.z) — files: `path/a`, `path/b`

State:  [ ] todo · [~] in progress · [x] done · [!] blocked
Tags:   [test] failing foundation tests first · [infra] setup / tooling with no AC of its own · [docs] documentation only

Testing model (constitution II v2): foundation code (`packages/shared`) is test-first inside its task (Vitest, seen failing).
Module code (`apps/api/src/modules/missions`, the hooks in `modules/game` / `modules/conversation`, `apps/web/src/features/missions`
and the edits in `features/village`, `features/city`, `features/game`, `features/quiz`, `features/store`, `features/conversation`)
has no hand-written tests: test-cases.md is run by `/test-module 023` after the last task.
-->

- [x] T001 [infra] Shared mission rules: pool of §7, valid combinations, uniform pick, progress, badge, countdown text, wallet claim transition, coin kinds, API schemas, error codes and texts — test-first — files: `packages/shared/src/missions.ts`, `packages/shared/src/missions.test.ts`, `packages/shared/src/game.ts`, `packages/shared/src/index.ts`
- [x] T002 REQ-2 Backend module and the daily set: `daily_missions` model, pick on first need with eligibility, same 3 all day, new day at 00:00, dev preset helper (AC-2.1, AC-2.2, AC-2.3, AC-2.4, AC-2.5) — files: `apps/api/src/modules/missions/missions.module.ts`, `apps/api/src/modules/missions/missions.model.ts`, `apps/api/src/modules/missions/missions.service.ts`, `apps/api/src/modules/missions/missions.controller.ts`, `apps/api/src/modules/missions/missions-dev.controller.ts`, `apps/api/src/app.module.ts`
- [x] T003 REQ-1 Access: HV only, GV → A05, anonymous → A01 (AC-1.1, AC-1.2, AC-1.3, AC-1.4) — files: `apps/api/src/modules/missions/missions.controller.ts`
- [x] T004 REQ-3 Progress from 017 runs, 018 answers, 022 situations / segments, bridge / gazebo arrivals and Store selections (AC-3.1, AC-3.2, AC-3.3, AC-3.4, AC-3.5) — files: `apps/api/src/modules/missions/missions.service.ts`, `apps/api/src/modules/game/runs.service.ts`, `apps/api/src/modules/game/quiz.service.ts`, `apps/api/src/modules/conversation/conversation.service.ts`, `apps/api/src/modules/conversation/conversation-story.service.ts`
- [x] T005 REQ-8 Claim a mission reward: one wallet write with the ledger row (AC-8.1, AC-8.2, AC-8.3) — files: `apps/api/src/modules/missions/missions.service.ts`, `apps/api/src/modules/game/wallet.service.ts`, `apps/api/src/modules/game/wallet.model.ts`
- [x] T006 REQ-9 Completion bonus (AC-9.1, AC-9.2, AC-9.3, AC-9.4) — files: `apps/api/src/modules/missions/missions.service.ts`
- [x] T007 REQ-10 Claim integrity and the change of day (AC-10.1, AC-10.2, AC-10.3, AC-10.4) — files: `apps/api/src/modules/missions/missions.service.ts`, `apps/web/src/features/missions/missions-store.ts`
- [x] T008 REQ-11 Wallet and "Lịch sử xu": two kinds, outside the 300 xu cap, balance shown everywhere (AC-11.1, AC-11.2, AC-11.3, AC-11.4, AC-11.5) — files: `apps/web/src/features/game/CoinHistorySheet.tsx`, `apps/api/src/modules/game/wallet.model.ts`
- [x] T009 REQ-14 Privacy, isolation, lock and purge (AC-14.1, AC-14.2, AC-14.3, AC-14.4, AC-14.5) — files: `apps/api/src/modules/game/wallet.module.ts`, `apps/api/src/modules/game/game-purge.ts`, `apps/api/src/modules/missions/missions.service.ts`
- [x] T010 REQ-4 "Nhiệm vụ" button and badge on S26 (3D glass, 2D opaque), load error line (AC-4.1, AC-4.2, AC-4.3, AC-4.4, AC-4.5) — files: `apps/web/src/features/missions/MissionsButton.tsx`, `apps/web/src/features/missions/missions-store.ts`, `apps/web/src/features/missions/missions-text.ts`, `apps/web/src/features/missions/missions.css`, `apps/web/src/features/village/VillagePage.tsx`
- [x] T011 REQ-5 Daily box "Nhiệm vụ hôm nay", once per day per account, after 020's boxes (AC-5.1, AC-5.2, AC-5.3, AC-5.4, AC-5.5, AC-5.6) — files: `apps/web/src/features/missions/DailyBox.tsx`, `apps/web/src/features/village/VillagePage.tsx`
- [x] T012 REQ-6 Panel "Nhiệm vụ hằng ngày": rows, states, live updates, countdown (AC-6.1, AC-6.2, AC-6.3, AC-6.4) — files: `apps/web/src/features/missions/MissionsPanel.tsx`
- [x] T013 REQ-7 Panel placement and the other S26 panels (AC-7.1, AC-7.2, AC-7.3, AC-7.4) — files: `apps/web/src/features/missions/MissionsPanel.tsx`, `apps/web/src/features/village/VillageMap.tsx`, `apps/web/src/features/city/city-store.ts`, `apps/web/src/features/city/CityLayer.tsx`
- [x] T014 REQ-12 Completion notice on S23, S24, S25, S26, S30, S31 (AC-12.1, AC-12.2, AC-12.3, AC-12.4, AC-12.5) — files: `apps/web/src/features/missions/MissionNotice.tsx`, `apps/web/src/features/game/game-store.ts`, `apps/web/src/features/quiz/quiz-store.ts`, `apps/web/src/features/store/store-store.ts`, `apps/web/src/features/conversation/progress-store.ts`, `apps/web/src/features/conversation/story-store.ts`
- [x] T015 REQ-13 "Đi tới": walk without opening, arrival at the bridge / gazebo, reduced motion, 2D (AC-13.1, AC-13.2, AC-13.3, AC-13.4, AC-13.5, AC-13.6) — files: `apps/web/src/features/village/city-scene.ts`, `apps/web/src/features/village/VillageMap.tsx`, `apps/web/src/features/village/VillageGrid.tsx`
- [x] T016 REQ-15 Keyboard, screen reader, reduced motion and transparency (AC-15.1, AC-15.2, AC-15.3, AC-15.4, AC-15.5) — files: `apps/web/src/features/missions/MissionsPanel.tsx`, `apps/web/src/features/missions/DailyBox.tsx`, `apps/web/src/features/missions/missions.css`
- [x] T017 [docs] Hand over to QA: test-cases.md matched to the build, Handoff — files: `specs/023-daily-missions/test-cases.md`, `specs/023-daily-missions/progress.md`

## V26-61 (2026-11-29)

- [x] T018 REQ-2 / REQ-3 "Hoàn thành chủ đề {X}" (Vừa +40, target = stages): #7 draws a topic 2 – 8 uniformly — switched → topic mission, otherwise an HSK 1 – 2 situation; #11 only situations of topics not switched; each stage counted once a day; stored ids readable, a situation mission of a topic switched that day counts its stage (AC-2.3, AC-2.6, AC-3.3, AC-3.6, AC-3.7) — files: `packages/shared/src/missions.ts`, `packages/shared/src/missions.test.ts`, `specs/023-daily-missions/test-cases.md`

## V26-62 – V26-64 (2026-11-29 – 11-30)

- [x] T019 REQ-2 / REQ-3 / REQ-13 Vừa mission over 8 topics 2 – 9 (target = stage count: Khách sạn 5, Sân bay 4), #11 no longer drawn, "Đi tới" topic 8 → "Ga tàu", topic 9 → "Sân bay", stages count for their source situation (AC-2.3, AC-2.6, AC-3.6, AC-3.7, AC-13.1, AC-13.5, NFR-5) — commits eda702d, 8fbff6e, 1e67230 — files: `packages/shared/src/missions.ts`, `packages/shared/src/missions.test.ts`
- [x] T020 [docs] test-cases.md to spec V26-62 – V26-64, Handoff — files: `specs/023-daily-missions/test-cases.md`, `specs/023-daily-missions/progress.md`
- [x] T021 REQ-2 / REQ-3 Fixed slots: topic deck, no same mission 3 days in a row, progress from 018 / 021 / 024 (AC-2.7, AC-2.8, AC-3.8) — code-first V26-89, specified V26-95 — files: `packages/shared/src/missions.ts`, `apps/api/src/modules/missions/missions.service.ts`, `apps/api/src/modules/missions/missions.model.ts`
- [x] T022 REQ-5 / REQ-7 Daily box and panel in 020's dark look with "Chỉ đường"-style rows (AC-5.7, AC-7.5) — code-first V26-89, specified V26-95 — files: `apps/web/src/features/missions/DailyBox.tsx`, `apps/web/src/features/missions/MissionsPanel.tsx`, `apps/web/src/features/missions/missions.css`

## V26-96 / V26-97 (2026-12-04)

- [x] T023 REQ-4 / REQ-13 No 2D map: no opaque 2D button, no card focus or instant bridge / gazebo arrival on "Đi tới", nothing of 023 on S26's "Không tải được hình 3D" screen (AC-4.2, AC-4.6, AC-13.5, AC-13.6) — code-first V26-96 (progress.md Handoff 2026-12-04), specified V26-96 — files: `apps/web/src/features/missions/MissionsLayer.tsx`, `apps/web/src/features/village/VillagePage.tsx`
- [x] T024 REQ-6 / REQ-7 / REQ-15 QA fixes: reload on panel open, "Nhiệm vụ" usable over the player list, focus after "Nhận thưởng", "Hoàn thành" ≥ 4.5:1, 420 px panel without scrolling (AC-6.3, AC-7.1, AC-7.3, AC-7.5, AC-15.6) — code-first (progress.md Handoff 2026-12-04 "QA NG fixes"), specified V26-96 — files: `apps/web/src/features/missions/missions-store.ts`, `apps/web/src/features/missions/MissionsLayer.tsx`, `apps/web/src/features/missions/MissionsPanel.tsx`, `apps/web/src/features/missions/missions.css`
- [x] T025 REQ-6 Description of "Chơi 1 lượt Chạy cùng chibi" without "(3D hoặc Chế độ đơn giản)" (AC-6.2) — test-first (foundation) — files: `packages/shared/src/missions.ts`, `packages/shared/src/missions.test.ts`

## V26-99 (2026-12-04 – 12-05)

- [x] T026 REQ-4 / REQ-5 / REQ-7 / REQ-13 Performance of S26 for missions: pre-tinted panel / box / button without backdrop blur, the missions layer kept while a lost 3D context is restored and held back while the 3D chunk is retried, "Đi tới" always walks except under reduced motion (AC-4.2, AC-4.6, AC-4.7, AC-4.8, AC-5.7, AC-7.1, AC-13.4, NFR-11) — code-first V26-99 (2026-12-04 / 12-05, scene restore / chunk retry in 019's `city-scene.ts`, `load-with-retry.ts`; ADR-0014), specified V26-99 — files: `apps/web/src/features/missions/missions.css`, `apps/web/src/features/missions/MissionsLayer.tsx`, `apps/web/src/features/village/VillagePage.tsx`, `apps/web/src/styles/tokens.css`
