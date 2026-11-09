---
feature: 021
spec: ./spec.md
created: 2026-11-09
mode: lean
---

# Lean plan — 021 Cửa hàng số may mắn (S28)

**Shape.** New Nest module `apps/api/src/modules/lucky/` (HTTP `/api/lucky`, all `@Roles('HV')` → GV gets the uniform 404) that
debits / credits the 017 wallet through the global `WalletService` (as 018 does). Web: `apps/web/src/features/lucky/`, S28
`/giai-tri/so-may-man` (static segment, ranked before S27 `/giai-tri/:game`). 019 code gets building #7 and menu row #6.
No new dependency (`node:crypto` `randomInt` for the draw).

| REQ | Backend | Frontend (`features/lucky/…` unless noted) |
|-----|---------|--------------------------------------------|
| REQ-1 Access | `GET /lucky` → `{ now, balance, open, latest, unseen, rulesSeen }` (`lucky.controller.ts`, `lucky.service.ts`) | `app/screens.ts` S28, `app/screen-pages.ts`; `LuckyPage.tsx` full window (`useShellFocus(true)`), bar, load error + "Thử lại", `lucky-store.ts` (status idle/loading/ok/error) |
| REQ-2 Map entrance | — | `@sat/shared` `city.ts`: `CITY_ITEM_IDS` + `lucky`, `ITEM_PLANS.lucky` = a 2.6 m shop facing street z = −10 right east of "Cửa hàng" in the same block (the block is 6.2 m wide: the store moves 1.3 m west and narrows from 4 to 3.2 m to make room — still the shop just west of the lot), `DESTINATION_IDS` + `lucky`; `village-items.ts` item #7 (kind `lucky`), destination #6 "Số may mắn"; `city-art.ts` red–gold shop with lanterns and a 八 sign; `city-scene.ts` icon points; `VillageGrid.tsx` picture; `VillagePage.tsx` opens S28 at once, `lastItem = 'lucky'` for the return |
| REQ-3 Numerals | `@sat/shared` `lucky.ts` `luckyHanzi(n)`, `luckyPinyin(n)` (rules of §7, 一百 yìbǎi, shí'èr) | `NumberText.tsx`: hanzi `lang="zh-Hans"` + pinyin `lang="zh-Latn-pinyin"`, sr-only "Số {n}, " + state; never a visible digit; lists sorted |
| REQ-4 Grid / layout | — | `NumberGrid.tsx` 10 × 10 (≥ 768 px) / 5 × 20; `lucky.css` two columns from 1024 px (grid ≥ 55 %), one column + fixed selection bar below |
| REQ-5 Selection | — | store `selected`, `m = 10 − tickets`; "Đã mua" cells disabled; limit / bought lines |
| REQ-6 Draw time | `lucky.ts` `openDrawDay(now)`, `drawInstant(day)` (20:00 VN = 13:00 UTC), `lastDueDay(now)` | countdown from the server `now` + offset (device clock ignored); at 0: switch to the next day, keep selection, closed tickets → "Đang quay số…", refetch |
| REQ-7 Buy | `POST /lucky/tickets { day, numbers, requestId }` → `WalletService.luckyBuy` (one CAS: debit, `WalletState.lucky` row of that day, outbox row `luckybuy:<userId>:<requestId>`) | `ConfirmBuyDialog.tsx`; one `requestId` per confirmation, reused on retry |
| REQ-8 Rejections | `applyLuckyBuy` refusals → 409 `INSUFFICIENT_COINS` / `LUCKY_ALREADY_BOUGHT {numbers}` / `LUCKY_LIMIT {remaining}` / `LUCKY_DRAW_CLOSED {closedDay, openDay}`; 400 bad numbers / day not open; replay by request id | messages of §7, state refetch, selection kept |
| REQ-9 My tickets | the open day's row in `GET /lucky` | "Vé của tôi" |
| REQ-10 Draw | `lucky-draws.ts` sweeper (every 5 s, start 3 s after 20:00): workspaces from `WORKSPACE_DIRECTORY.listWorkspaces()` (port gains the method; 001 `AccountsDirectory` binds it), `lucky_shops.since` (first pass: now; later: workspace `createdAt`), every day from the first 20:00 after `since` through the last due day, in order; draw doc upserted once with 10 `randomInt` winners (`$setOnInsert`, unique `workspaceId+day`); `done` when no wallet holds a row of that day; `late` = done > 5 min after 20:00 | — |
| REQ-11 Payout | per HV: upsert `lucky_results` (numbers, wins, payout) then `WalletService.luckySettle` (CAS: row removed only if its numbers still match, `+k × 1000`, outbox `luckywin:<userId>:<day>`); a crash re-runs safely | — |
| REQ-12 Results | `GET /lucky` `latest` (winners only when `done`), `unseen` (latest done draw with tickets and `seenAt` null); `POST /lucky/results/:day/seen`; `GET /lucky/history` (7 done draws + own results) | "Kết quả mới nhất", `ResultDialog.tsx`, `HistoryDialog.tsx`; poll every 5 s while drawing |
| REQ-13 Wallet / ledger | kinds `luckyBuy` / `luckyWin` (`@sat/shared` `CoinTxKind`, `wallet.model.ts` enum) | `features/game/CoinHistorySheet.tsx` labels "Mua số may mắn ({n} số)" (n = −amount / 100), "Trúng số may mắn ({k} số)" (k = amount / 1000) |
| REQ-14 Rules | `lucky_players.rulesSeenAt`; `POST /lucky/rules-seen` | `RulesDialog.tsx` (5 lines of §7), opens once per account |
| REQ-15 Privacy / purge | everything `scoped()` by workspace + `userId`; foreign / malformed → `notFound()`; `GamePurge` also deletes `lucky_results`, `lucky_players` (wallet rows go with the wallet) | — |
| REQ-16 A11y | — | grid: one Tab stop, roving focus (arrows by the shown columns, Home / End), Enter / Space; `aria-live` status; dialogs focus their title, Esc, focus back; no animation under reduced motion |

**Data.** `lucky_draws { workspaceId, day 'YYYY-MM-DD', drawAt, winners[10], status paying|done, completedAt, late }`;
`lucky_results { workspaceId, userId, day, numbers, wins, payout, seenAt }` (unique ws + user + day); `lucky_players { workspaceId,
userId, rulesSeenAt }`; `lucky_shops { workspaceId, since }`. Open tickets live in the 017 wallet (`lucky: [{ day, numbers, requests }]`)
so debit + tickets are one single-document compare-and-set (ADR-0009: no multi-document transactions). The sweeper and the
`lucky_shops` / `lucky_draws` passes read across workspaces (system job, no request context) — every query still names `workspaceId`.

**Dev / test only** (`LuckyDevController`, registered like `GameDevController` only with `devHelpers`, never in production):
`POST /api/dev/lucky/preset { numbers[10] }` (next draw of the caller's workspace), `POST /api/dev/lucky/pause { paused }`
(simulates the system being down: no draw, no payout), `POST /api/dev/lucky/sweep` (one pass now). With `POST /api/dev/clock`.

**Observability.** `lucky.buy` (ok / replayed / reason, amount), `lucky.draw` (day, late, tickets, wins; winners only once done),
`lucky.pay` (amount), `lucky.purge` — ids only, no names.

## Constitution Check

- I Spec is truth: every REQ above maps to spec ACs; the store's small shift (to fit #7 beside it) keeps 019 AC-4.2 ("Cửa hàng" just west of the lot).
- II Verified behaviour: `packages/shared` (`lucky.ts`, `game.ts`, `city.ts`) and `apps/web/src/app` route changes test-first; module code via test-cases.md + `/test-module 021`.
- III Traceability: tasks list every AC; test-cases.md has ≥ 1 E2E / API case per AC.
- IV Simplicity: no new dependency, no new infrastructure; reuses the wallet CAS, the 018 outbox pattern and the 019 map.
- V Security: Zod at the boundary, server-side price / payout / winners, crypto-secure draw, winners never sent before done, uniform 404.
- VI Observability: structured logs above; no PII.
- VII Small changes: one task per commit; data additive (wallet `lucky` optional, new collections).
- VIII Toolchain: `node .sdd/scripts/sdd.mjs run <task>` only.
