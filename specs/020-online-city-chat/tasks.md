---
feature: 020
plan: ./plan.md
created: 2026-11-05
---

# Tasks — 020 Thành phố trực tuyến (S26)

<!--
Format: - [ ] T### [tags] <what> (AC-…) — files: `…`
Testing model (constitution II v2): `packages/shared` is test-first inside its task (Vitest, seen failing). Module code
(`apps/api/src/modules/city`, `apps/web/src/features/city`, the 019 scene hooks) has no hand-written tests: test-cases.md
is run by `/test-module 020`.
-->

- [x] T001 [infra] `@sat/shared` `city.ts` test-first: 019 town plan, walk grid, path finder and nearest walkable point moved from the web; map metre, "near", walking speed, grapheme length, §7 wording, request / event schemas, error codes; 019 imports it (AC-1.8, AC-2.1, AC-5.1, AC-5.2) — files: `packages/shared/src/city.ts`, `packages/shared/src/city.test.ts`, `packages/shared/src/index.ts`, `packages/shared/src/errors.ts`, `apps/web/src/features/village/city-layout.ts`, `apps/web/src/features/village/city-art.ts`, `apps/web/src/features/village/city-scene.ts`
- [x] T002 REQ-1 Presence: stream, hello / join / leave, heartbeat, grace, leave on navigation, one place per HV ("Dùng ở đây"), other HVs' figures with names, "Đang online: {n}", others never block (AC-1.1, AC-1.2, AC-1.3, AC-1.4, AC-1.5, AC-1.6, AC-1.7, AC-1.8) — files: `apps/api/src/modules/city/city.module.ts`, `apps/api/src/modules/city/city.controller.ts`, `apps/api/src/modules/city/city-hub.ts`, `apps/api/src/app.module.ts`, `apps/web/src/features/city/city-client.ts`, `apps/web/src/features/city/city-store.ts`, `apps/web/src/features/city/CityLayer.tsx`, `apps/web/src/features/village/city-scene.ts`, `apps/web/src/features/village/VillagePage.tsx`
- [x] T003 REQ-2 Live movement: own target → server path at walking speed → others animate from the elapsed time, standing in the same place, reduced motion jumps (AC-2.1, AC-2.2, AC-2.3, AC-2.4) — files: `apps/api/src/modules/city/city-hub.ts`, `apps/web/src/features/village/city-scene.ts`, `apps/web/src/features/village/VillageMap.tsx`, `apps/web/src/features/city/CityLayer.tsx`
- [x] T004 REQ-3 Player card and "Người chơi online" list with "Ở gần", "Đang bận", "Trò chuyện", "Đi tới", "Chặn", empty line, live updates, "{Tên} đã rời thành phố." (AC-3.1, AC-3.2, AC-3.3, AC-3.4, AC-3.5) — files: `apps/web/src/features/city/PlayerCard.tsx`, `apps/web/src/features/city/PlayersSheet.tsx`, `apps/web/src/features/city/CityLayer.tsx`
- [x] T005 REQ-4 "Kênh chung": 50 messages of 24 h, send, order, collapsed / expanded and remembered, unread count, "Có tin nhắn mới", 24 h removal, no bubbles, load error (AC-4.1, AC-4.2, AC-4.3, AC-4.4, AC-4.5, AC-4.6, AC-4.7, AC-4.8, AC-4.9, AC-4.10) — files: `apps/api/src/modules/city/city.model.ts`, `apps/api/src/modules/city/city.service.ts`, `apps/web/src/features/city/ChannelPanel.tsx`
- [x] T006 REQ-5 Message rules: 200 graphemes, blank / too long refused, profanity filter "***", rate 1 / s and 20 / 60 s, plain text, send failure keeps the text (AC-5.1, AC-5.2, AC-5.3, AC-5.4, AC-5.5, AC-5.6) — files: `apps/api/src/modules/city/city-filter.ts`, `apps/api/src/modules/city/city.service.ts`, `apps/web/src/features/city/ChatInput.tsx`
- [x] T007 REQ-6 Invitations near (≤ 3 m), waiting / cancel, accept / decline, 30 s expiry, cancel on leaving, busy state, refusals (AC-6.1, AC-6.2, AC-6.3, AC-6.4, AC-6.5, AC-6.6, AC-6.7, AC-6.8) — files: `apps/api/src/modules/city/city-hub.ts`, `apps/api/src/modules/city/city.controller.ts`, `apps/web/src/features/city/InviteDialog.tsx`, `apps/web/src/features/city/CityLayer.tsx`
- [x] T008 REQ-7 Private chat: panel, messages to both, bubbles only for the two, nothing to others, far apart still on, end with confirm, partner leaving, nothing stored (AC-7.1, AC-7.2, AC-7.3, AC-7.4, AC-7.5, AC-7.6, AC-7.7, AC-7.8) — files: `apps/api/src/modules/city/city-hub.ts`, `apps/web/src/features/city/PrivateChatPanel.tsx`, `apps/web/src/features/village/city-scene.ts`
- [x] T009 REQ-8 "Quy tắc trò chuyện" once per account, "Chặn" with confirm from card / list / chat / sender name, hidden messages and invitations, silent for the blocked HV, ends chat / invite, "Danh sách chặn", "Bỏ chặn" (AC-8.1, AC-8.2, AC-8.3, AC-8.4, AC-8.5, AC-8.6, AC-8.7, AC-8.8) — files: `apps/api/src/modules/city/city.model.ts`, `apps/api/src/modules/city/city.service.ts`, `apps/web/src/features/city/RulesNotice.tsx`, `apps/web/src/features/city/BlockedSheet.tsx`
- [x] T010 REQ-9 Connection: banner within 3 s, others hidden, sends off, retry ≤ 5 s, give up after 60 s with "Thử lại", resume with missed messages merged, private chat kept ≤ 10 s, partner offline line (AC-9.1, AC-9.2, AC-9.3, AC-9.4, AC-9.5, AC-9.6) — files: `apps/web/src/features/city/city-client.ts`, `apps/web/src/features/city/ConnectionBanner.tsx`, `apps/api/src/modules/city/city-hub.ts`
- [x] T011 REQ-10 Access and isolation: HV of the workspace only, sign-in rules, one 404 for GV / foreign / missing, no GV surface, lock → removed ≤ 10 s, delete → purge + messages hidden at once, new names (AC-10.1, AC-10.2, AC-10.3, AC-10.4, AC-10.5, AC-10.6, AC-10.7) — files: `apps/api/src/modules/city/city-purge.ts`, `apps/api/src/modules/classes/class-links.ts`, `apps/api/src/modules/city/city.controller.ts`
- [x] T012 REQ-11 Keyboard, screen reader and 2D: every function by keyboard, invitation focus + announcement, polite announcements of new messages, 2D in the city without proximity (AC-11.1, AC-11.2, AC-11.3, AC-11.4) — files: `apps/web/src/features/city/*.tsx`, `apps/web/src/features/village/VillagePage.tsx`
- [x] T013 [infra] QA helpers: dev bots (`/api/dev/city/bots`), `[data-city]` state on S26 — files: `apps/api/src/modules/city/city-dev.controller.ts`, `apps/web/src/features/city/CityLayer.tsx`
- [x] T014 [docs] ADR-0013, DESIGN.md (S26 online layer), tech.md (city module, SSE), Handoff — files: `docs/adr/0013-online-city-realtime-sse.md`, `docs/design/DESIGN.md`, `docs/steering/tech.md`, `specs/020-online-city-chat/progress.md`

## V26-48 — glass chat panels, the larger map (2026-11-05)

- [x] T015 [infra] Glass tokens test-first: panel tint, no-blur fallback, text backing, solid mode, contrast on the backing (AC-12.1, AC-12.2, AC-12.3, NFR-8) — files: `apps/web/src/styles/tokens.css`, `apps/web/src/styles/tokens.test.ts`
- [x] T016 REQ-12 Glass chat panels: "Kênh chung" and its button, private chat, "Người chơi online", player card, invitation box, waiting line; opaque backings for text / inputs / buttons; fallbacks for no blur, reduced transparency, high contrast; presses on a panel never reach the map (AC-12.1, AC-12.2, AC-12.3, AC-12.4) — files: `apps/web/src/features/city/city.css`, `apps/web/src/features/city/CityPanels.tsx`, `apps/web/src/features/city/CityDialogs.tsx`, `apps/web/src/features/village/VillageMap.tsx`
- [x] T017 [infra] NFR-3 The larger map: bots spread over the whole walk surface, 100 HVs measured at 0 % and 50 %, simplified far figures if the measurement needs them (NFR-3, NFR-5) — files: `apps/api/src/modules/city/city-hub.ts`, `apps/web/src/features/village/city-scene.ts`
- [x] T018 [docs] DESIGN.md glass panels, test-cases update, Handoff — files: `docs/design/DESIGN.md`, `specs/020-online-city-chat/test-cases.md`, `specs/020-online-city-chat/progress.md`

## V26-49 — chat behind round icons, taller panels, every chat element a water drop (2026-11-06)

- [x] T019 [infra] Water-drop tokens and the chat icon test-first: panel tint, drop inside a panel, float on the map, edge; combined opacity ≤ 70 %, text / icon / boundary contrast over black, white and the city colours; solid ≥ 95 %; `chat` icon (AC-12.2, AC-12.3, AC-12.5, NFR-8) — files: `apps/web/src/styles/tokens.css`, `apps/web/src/styles/tokens.test.ts`, `apps/web/src/components/Icon/icon-paths.ts`, `apps/web/src/components/Icon/Icon.test.tsx`
- [x] T020 REQ-4 REQ-7 Chat behind round icons: nothing open on entry, round "Kênh chung" and "Trò chuyện với {Tên}" icons with badges, one panel open at a time, fold keeps the draft, focus rules, taller panels, the other icon never covered, the map no longer shrinks for a panel (AC-4.1, AC-4.2, AC-4.6, AC-4.11, AC-4.12, AC-7.5, AC-7.9, AC-7.10, AC-7.11, AC-7.12, AC-11.1, AC-11.3, NFR-1, NFR-9) — files: `apps/web/src/features/city/city-store.ts`, `apps/web/src/features/city/CityPanels.tsx`, `apps/web/src/features/city/CityLayer.tsx`, `apps/web/src/features/city/city.css`, `apps/web/src/features/village/VillagePage.tsx`
- [x] T021 REQ-12 Every chat element a water drop: bubbles, head bar, input, all buttons, player rows, floating "Trò chuyện", round icons and badges, speech bubbles; no-blur and solid fallbacks; presses never reach the map (AC-12.1, AC-12.2, AC-12.3, AC-12.4, AC-12.5, NFR-3, NFR-8) — files: `apps/web/src/features/city/city.css`, `apps/web/src/features/city/CityPanels.tsx`, `apps/web/src/features/city/CityDialogs.tsx`
- [x] T022 [docs] DESIGN.md chat icons and water drops, test-cases update, Handoff — files: `docs/design/DESIGN.md`, `specs/020-online-city-chat/test-cases.md`, `specs/020-online-city-chat/progress.md`

## V26-50 — owner follow-up on the chat look (2026-11-06)

- [x] T023 REQ-12 Message bubbles rounded like the input below them; typing in the glass input shows no focus outline (it brightens, the caret shows) (AC-12.5, AC-11.1) — files: `apps/web/src/features/city/city.css`, `docs/design/DESIGN.md`
