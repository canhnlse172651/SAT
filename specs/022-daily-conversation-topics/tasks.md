---
feature: 022
plan: ./plan.md
created: 2026-11-11
---

# Tasks — Daily conversation topics

<!--
Line format (machine-parsed by sdd):
  - [ ] T### [tags] <imperative description> (AC-x.y, AC-x.z) — files: `path/a`, `path/b`

State:  [ ] todo · [~] in progress · [x] done · [!] blocked
Tags:   [test] failing foundation tests first · [infra] setup / tooling with no AC of its own · [docs] documentation only

Testing model (constitution II v2): foundation code (`packages/shared`, `apps/web/src/app`) is test-first inside its task
(Vitest, seen failing). Module code (`apps/api/src/modules/conversation`, `apps/web/src/features/conversation`, the 019 edits
in `features/village`) has no hand-written tests: test-cases.md is run by `/test-module 022` after the last task.
-->

- [ ] T001 [infra] Shared catalogue and content model: topics, situations, script / turn / option / word types, the automated content check (NFR-4) — test-first — files: `packages/shared/src/conversation/index.ts`, `packages/shared/src/conversation/catalogue.ts`, `packages/shared/src/conversation/rules.ts`, `packages/shared/src/conversation/conversation.test.ts`, `packages/shared/src/index.ts`
- [ ] T002 [infra] Backend: `conversation` module (progress read / write, client events log), model, purge with the HV — files: `apps/api/src/modules/conversation/conversation.module.ts`, `apps/api/src/modules/conversation/conversation.controller.ts`, `apps/api/src/modules/conversation/conversation.service.ts`, `apps/api/src/modules/conversation/conversation.model.ts`, `apps/api/src/modules/game/wallet.module.ts`, `apps/api/src/modules/game/game-purge.ts`, `apps/api/src/app.module.ts`
- [ ] T003 REQ-11 Built-in content: 8 topics × 3 situations, the reference script 1.1 verbatim, 23 scripts to the §7 flows (AC-11.1, AC-11.2, AC-11.3, AC-11.4, AC-11.5, AC-11.6, AC-11.7) — files: `packages/shared/src/conversation/topic-1-restaurant.ts`, `packages/shared/src/conversation/topic-2-hotel.ts`, `packages/shared/src/conversation/topic-3-market.ts`, `packages/shared/src/conversation/topic-4-drinks.ts`, `packages/shared/src/conversation/topic-5-travel.ts`, `packages/shared/src/conversation/topic-6-clinic.ts`, `packages/shared/src/conversation/topic-7-bank-post.ts`, `packages/shared/src/conversation/topic-8-station.ts`
- [ ] T004 REQ-1 S29 / S30 routes, full window, access, unknown ids, load error (AC-1.1, AC-1.2, AC-1.3, AC-1.4, AC-1.5, AC-1.6) — files: `apps/web/src/app/screens.ts`, `apps/web/src/app/screen-pages.ts`, `apps/web/src/app/routes.test.tsx`, `apps/web/src/features/conversation/TopicPage.tsx`, `apps/web/src/features/conversation/ScenePage.tsx`, `apps/web/src/features/conversation/progress-store.ts`, `apps/web/src/features/conversation/conversation-text.ts`, `apps/web/src/features/conversation/conversation.css`
- [ ] T005 REQ-3 Topic screen S29: names, 3 situation cards, status and best run, start / again, layout, back to S26 (AC-3.1, AC-3.2, AC-3.3, AC-3.4, AC-3.5, AC-3.6) — files: `apps/web/src/features/conversation/TopicPage.tsx`
- [ ] T006 REQ-4 Scene player layout: bar, 2D scene with the HV's chibi and the other role, dialogue column, wide / phone layouts, fallbacks (AC-4.1, AC-4.2, AC-4.3, AC-4.4, AC-4.5) — files: `apps/web/src/features/conversation/ScenePage.tsx`, `apps/web/src/features/conversation/Scene2D.tsx`, `apps/web/src/features/conversation/places.tsx`
- [ ] T007 REQ-5 Turn-by-turn dialogue: lines in order, prompts, 3 shuffled options, timing, "Xem tổng kết", never failed (AC-5.1, AC-5.2, AC-5.3, AC-5.4, AC-5.5) — files: `apps/web/src/features/conversation/scene-store.ts`, `apps/web/src/features/conversation/Dialogue.tsx`
- [ ] T008 REQ-6 Choosing, hints and mistakes (AC-6.1, AC-6.2, AC-6.3, AC-6.4, AC-6.5) — files: `apps/web/src/features/conversation/Choices.tsx`, `apps/web/src/features/conversation/scene-store.ts`
- [ ] T009 REQ-7 Pinyin / meaning toggles kept per device, "Xem nghĩa" (AC-7.1, AC-7.2, AC-7.3) — files: `apps/web/src/features/conversation/scene-settings.ts`, `apps/web/src/features/conversation/Dialogue.tsx`
- [ ] T010 REQ-8 Device voice: "Nghe", "Nghe chậm", auto-read, one at a time, no-voice line, read errors (AC-8.1, AC-8.2, AC-8.3, AC-8.4, AC-8.5, AC-8.6) — files: `apps/web/src/features/conversation/speech.ts`, `apps/web/src/features/conversation/Dialogue.tsx`
- [ ] T011 REQ-9 End review: completion line, mistakes, best, model sentences, new words, next actions (AC-9.1, AC-9.2, AC-9.3, AC-9.4, AC-9.5) — files: `apps/web/src/features/conversation/Review.tsx`
- [ ] T012 REQ-10 Progress: record on the last line, best = minimum, leave without saving, "Rời tình huống?", same on every device, save retry (AC-10.1, AC-10.2, AC-10.3, AC-10.4, AC-10.5) — files: `apps/web/src/features/conversation/progress-store.ts`, `apps/web/src/features/conversation/ScenePage.tsx`, `apps/api/src/modules/conversation/conversation.service.ts`
- [ ] T013 REQ-12 Privacy, isolation, locked / deleted HV, no xu (AC-12.1, AC-12.2, AC-12.3, AC-12.4, AC-12.5) — files: `apps/api/src/modules/conversation/conversation.service.ts`, `apps/api/src/modules/game/game-purge.ts`
- [ ] T014 REQ-13 Keyboard 1 – 3, language marks, names, announcements, focus, reduced motion (AC-13.1, AC-13.2, AC-13.3, AC-13.4, AC-13.5, AC-13.6) — files: `apps/web/src/features/conversation/Choices.tsx`, `apps/web/src/features/conversation/ScenePage.tsx`, `apps/web/src/features/conversation/conversation.css`
- [ ] T015 REQ-2 Phố giao tiếp on S26: 8 topic buildings with "{x}/3", signboard, list / 2D, return at the door, "Chỉ đường" row #7, ≤ 8 s walk (AC-2.1, AC-2.2, AC-2.3, AC-2.4, AC-2.5, AC-2.6, AC-2.7, AC-2.8) — files: `packages/shared/src/city.ts`, `packages/shared/src/city.test.ts`, `apps/web/src/features/village/village-items.ts`, `apps/web/src/features/village/VillagePage.tsx`, `apps/web/src/features/village/VillageMap.tsx`, `apps/web/src/features/village/VillageGrid.tsx`, `apps/web/src/features/village/city-art.ts`, `apps/web/src/features/village/city-scene.ts`, `apps/web/src/features/village/city-town.ts`
