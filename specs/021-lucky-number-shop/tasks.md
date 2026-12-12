---
feature: 021
plan: ./plan.md
created: 2026-11-09
---

# Tasks — Lucky number shop

<!--
Line format (machine-parsed by sdd):
  - [ ] T### [tags] <imperative description> (AC-x.y, AC-x.z) — files: `path/a`, `path/b`

State:  [ ] todo · [~] in progress · [x] done · [!] blocked
Tags:   [test] failing foundation tests first · [infra] setup / tooling with no AC of its own · [docs] documentation only

Testing model (constitution II v2): foundation code (`packages/shared`, `apps/web/src/app`, `apps/api/src/common`) is test-first
inside its task (Vitest, seen failing). Module code (`apps/api/src/modules/lucky`, the wallet additions in `modules/game`,
`apps/web/src/features/lucky`, the 019 / 017 edits in `features/village` and `features/game`) has no hand-written tests:
test-cases.md is run by `/test-module 021` after the last task.
-->

- [x] T001 [infra] Shared lucky rules: numerals, draw days, wallet transitions (buy / settle), coin kinds, API schemas, error codes and messages — test-first — files: `packages/shared/src/lucky.ts`, `packages/shared/src/lucky.test.ts`, `packages/shared/src/game.ts`, `packages/shared/src/index.ts`
- [x] T002 [infra] Backend of 021: `lucky` Nest module (GET state, buy, history, seen, rules-seen; daily draw job with payouts) + models, wallet `lucky` rows and kinds, `listWorkspaces` on the directory port, purge of the lucky collections, dev helpers — the REQ tasks below build on it — files: `apps/api/src/modules/lucky/lucky.module.ts`, `apps/api/src/modules/lucky/lucky.model.ts`, `apps/api/src/modules/lucky/lucky-dev.controller.ts`, `apps/api/src/modules/lucky/lucky.controller.ts`, `apps/api/src/modules/lucky/lucky.service.ts`, `apps/api/src/modules/lucky/lucky-draws.ts`, `apps/api/src/modules/game/wallet.model.ts`, `apps/api/src/modules/game/wallet.service.ts`, `apps/api/src/modules/game/wallet.module.ts`, `apps/api/src/modules/game/game-purge.ts`, `apps/api/src/common/directory/workspace-directory.ts`, `apps/api/src/modules/accounts/accounts-directory.ts`, `apps/api/src/app.module.ts`
- [x] T003 REQ-1 S28 full-window screen, access rules, back to S26, load error (AC-1.1, AC-1.2, AC-1.3, AC-1.4, AC-1.5, AC-1.6) — files: `apps/web/src/app/screens.ts`, `apps/web/src/app/screen-pages.ts`, `apps/web/src/app/routes.test.tsx`, `apps/web/src/features/lucky/LuckyPage.tsx`, `apps/web/src/features/lucky/lucky-store.ts`, `apps/web/src/features/lucky/lucky-text.ts`, `apps/web/src/features/lucky/lucky.css`, `apps/api/src/modules/lucky/lucky.controller.ts`, `apps/api/src/modules/lucky/lucky.service.ts`
- [x] T004 REQ-3 Numbers in Hanzi + pinyin, no visible digits, readable names, sorted lists (AC-3.1, AC-3.2, AC-3.3, AC-3.4, AC-3.5) — files: `apps/web/src/features/lucky/NumberText.tsx`
- [x] T005 REQ-4 Number grid 10 × 10 / 5 × 20, two-column desktop and one-column phone layout, selection bar (AC-4.1, AC-4.2, AC-4.3, AC-4.4, AC-4.5) — files: `apps/web/src/features/lucky/NumberGrid.tsx`, `apps/web/src/features/lucky/LuckyPage.tsx`, `apps/web/src/features/lucky/lucky.css`
- [x] T006 REQ-5 Select / unselect, 10-number limit, bought cells (AC-5.1, AC-5.2, AC-5.3, AC-5.4, AC-5.5) — files: `apps/web/src/features/lucky/lucky-store.ts`, `apps/web/src/features/lucky/NumberGrid.tsx`
- [x] T007 REQ-6 Open draw, server-time countdown, switch at 20:00 (AC-6.1, AC-6.2, AC-6.3) — files: `apps/web/src/features/lucky/DrawInfo.tsx`, `apps/web/src/features/lucky/lucky-store.ts`
- [x] T008 REQ-7 Confirm and buy: one debit with the tickets, balance and tickets updated, not-enough-xu lines (AC-7.1, AC-7.2, AC-7.3, AC-7.4, AC-7.5) — files: `apps/api/src/modules/lucky/lucky.controller.ts`, `apps/api/src/modules/lucky/lucky.service.ts`, `apps/api/src/modules/game/wallet.service.ts`, `apps/web/src/features/lucky/ConfirmBuyDialog.tsx`, `apps/web/src/features/lucky/lucky-store.ts`
- [x] T009 REQ-8 Purchase refusals and integrity: balance, already bought, limit, closed draw, replays, network failure (AC-8.1, AC-8.2, AC-8.3, AC-8.4, AC-8.5, AC-8.6) — files: `apps/api/src/modules/lucky/lucky.service.ts`, `apps/web/src/features/lucky/lucky-store.ts`
- [x] T010 REQ-9 "Vé của tôi" of the open draw (AC-9.1, AC-9.2) — files: `apps/web/src/features/lucky/MyTickets.tsx`
- [x] T011 REQ-10 Daily draw at 20:00 per workspace: sweeper, crypto winners, cut-off, never changed, catch-up of missed draws (AC-10.1, AC-10.2, AC-10.3, AC-10.4, AC-10.5, AC-10.6) — files: `apps/api/src/modules/lucky/lucky-draws.ts`, `apps/api/src/modules/lucky/lucky.model.ts`, `apps/api/src/modules/lucky/lucky-dev.controller.ts`
- [x] T012 REQ-11 Winnings: trúng / trượt, 1.000 xu per winning ticket once, outside the runner's daily cap (AC-11.1, AC-11.2, AC-11.3, AC-11.4) — files: `apps/api/src/modules/lucky/lucky-draws.ts`, `apps/api/src/modules/game/wallet.service.ts`
- [x] T013 REQ-12 "Kết quả mới nhất", one-time result box, "Lịch sử quay số" (AC-12.1, AC-12.2, AC-12.3, AC-12.4, AC-12.5, AC-12.6) — files: `apps/api/src/modules/lucky/lucky.service.ts`, `apps/api/src/modules/lucky/lucky.controller.ts`, `apps/web/src/features/lucky/LatestResult.tsx`, `apps/web/src/features/lucky/ResultDialog.tsx`, `apps/web/src/features/lucky/HistoryDialog.tsx`
- [x] T014 REQ-13 Coin transactions "Mua số may mắn" / "Trúng số may mắn", balances everywhere, no cancel / refund (AC-13.1, AC-13.2, AC-13.3, AC-13.4) — files: `apps/web/src/features/game/CoinHistorySheet.tsx`, `apps/api/src/modules/game/wallet.model.ts`
- [x] T015 REQ-14 "Cách chơi" box, once per account and on demand (AC-14.1, AC-14.2) — files: `apps/web/src/features/lucky/RulesDialog.tsx`, `apps/api/src/modules/lucky/lucky.service.ts`
- [x] T016 REQ-15 Privacy, workspace isolation, locked and deleted HV (AC-15.1, AC-15.2, AC-15.3, AC-15.4, AC-15.5) — files: `apps/api/src/modules/lucky/lucky.service.ts`, `apps/api/src/modules/game/game-purge.ts`
- [x] T017 REQ-16 Keyboard, screen reader announcements, dialog focus, reduced motion (AC-16.1, AC-16.2, AC-16.3, AC-16.4) — files: `apps/web/src/features/lucky/NumberGrid.tsx`, `apps/web/src/features/lucky/LuckyPage.tsx`, `apps/web/src/features/lucky/lucky.css`
- [x] T018 REQ-2 Building #7 "Cửa hàng số may mắn" on S26, list / 2D entry, "Chỉ đường" row #6 "Số may mắn" (AC-2.1, AC-2.2, AC-2.3, AC-2.4, AC-2.5, AC-2.6) — files: `packages/shared/src/city.ts`, `packages/shared/src/city.test.ts`, `apps/web/src/features/village/village-items.ts`, `apps/web/src/features/village/VillagePage.tsx`, `apps/web/src/features/village/city-art.ts`, `apps/web/src/features/village/city-scene.ts`, `apps/web/src/features/village/VillageGrid.tsx`
- [x] T019 REQ-7 Report purchases to 023, mission toast on S28 (AC-7.6) — code-first V26-89, specified V26-95 — files: `apps/api/src/modules/lucky/lucky.service.ts`, `apps/web/src/features/lucky/LuckyPage.tsx`
