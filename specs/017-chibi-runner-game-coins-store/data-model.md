---
feature: 017
created: 2026-11-02
---

# Data Model — 017 Chibi Runner Game, Coins, Store

All business collections carry `workspaceId` (`workspaceIdField`), use `baseSchemaOptions` (timestamps, `id` in JSON, no
`__v`) and are read / written through `scoped()` (ADR-0006). Integrity design: [ADR-0009](../../docs/adr/0009-xu-wallet-single-document-cas.md).

## 1. Shared catalogue (`@sat/shared`, foundation, test-first)

Two files, two owners — neither duplicates the other's data:

| File | Owner (tasks) | Holds |
|------|---------------|-------|
| `packages/shared/src/chibi.ts` | **011 rework** | Option ids + Vietnamese labels of every group, the 8-colour palette, **new**: 6 skin tones (`skin`), group **`outfit`** "Bộ trang phục" (`none`, Đầm búp bê xòe, Áo dài Việt Nam) + `outfitColor`, hat Nón lá, accessories Cờ Việt Nam / Thanh kiếm / Tấm bằng "HSK9"; basic outfit per group; wearing rules (outfit ⇄ top / bottom); figure schema; compact code v2 (append-only index lists, legacy 10-character codes decode with skin "Sáng" and outfit "Không" — 011 AC-19.2); `describeFigure` |
| `packages/shared/src/store.ts` | **017** | `STORE_ITEMS`: the **28 purchasable items in catalogue order** (§7 of both specs: regular items in table order, then premium), each `{ id, slot, option, tier, defaultPrice }`; `STORE_TABS` (slot order of AC-9.1); `storeItem(id)`, `itemName(id)` (label from chibi.ts), `wornPurchasables(figure)` (the store item ids a figure wears — used by 011's ownership check and conversion gift); price / purchase / catalogue DTO schemas; `STORE_MESSAGES`; `STORE_ERROR_CODES` |
| `packages/shared/src/game.ts` | **017** | `GAME_RULES` constants, run DTO schemas, `GAME_MESSAGES`, `GAME_ERROR_CODES`, pure helpers used by both sides: `runEarnings`, `capCredit`, `vnDayKey`, `maxQuestions3d`, `maxCoins`, `maxDistance`, `checkRunPlausibility` |

`store.ts` imports option ids from `chibi.ts`; `chibi.ts` never imports `store.ts`. A cross-check test in
`store.test.ts` fails when an option that is not a basic outfit has no Store entry (or vice versa), so 011 cannot add an
item without a price and 017 cannot price an item that cannot be drawn.

### Item ids and default prices (017 §7)

Id = `<slot>:<option>`. Option ids not yet in `chibi.ts` are **proposed** names for 011's catalogue task (011 may rename
them before either side is implemented; after that they are frozen because they are stored).

| Tab (slot) | Regular — id · default xu | Premium "Cao cấp" — id · default xu |
|------------|---------------------------|-------------------------------------|
| Nón (`hat`) | `hat:cap` 150 · `hat:beanie` 150 · `hat:bow` 150 · `hat:witch` 300 | `hat:crown` 2000 · `hat:nonLa` 2000 |
| Áo (`top`) | `top:shirt` 200 · `top:hoodie` 250 · `top:sweater` 250 · `top:jacket` 300 | — |
| Quần / Váy (`bottom`) | `bottom:pants` 200 · `bottom:overalls` 250 · `bottom:skirt` 200 · `bottom:flare` 250 | — |
| Bộ trang phục (`outfit`) | — | `outfit:dollDress` 4000 · `outfit:aoDai` 5000 |
| Phụ kiện (`accessory`) | `accessory:glasses` 150 · `accessory:backpack` 250 · `accessory:cape` 400 · `accessory:wand` 500 · `accessory:wings` 800 | `accessory:flag` 2500 · `accessory:sword` 2500 · `accessory:diploma` 5000 |
| Giày dép (`shoes`) | `shoes:sandals` 100 · `shoes:slippers` 100 · `shoes:leather` 200 · `shoes:boots` 250 | — |

Tests pin: 28 items, 21 regular summing to 5,400, 7 premium summing to 23,000; tab order; premium after regular in
every tab (AC-9.6); every default within 10–100,000.

### Game rules (`GAME_RULES`, constants — not configuration)

| Rule | Value | Source |
|------|-------|--------|
| Lives | 3 | AC-4.2 |
| Hit grace | 2,000 ms | AC-4.6 |
| Xu per coin / per correct answer | 1 / 5 | AC-7.1 |
| Daily cap (VN day) | 300 | AC-7.2 |
| Max coins per active second | 2 | AC-7.5 |
| Max active run time | 60 min | AC-7.6 |
| First banner / next banner after answer / gates after banner | 10 s / 20 s / 5 s | AC-5.1 |
| Minimum words per level | 10 | AC-2.2 |
| Simple-mode questions | 10 | AC-12.1 |
| Starts per HV per hour | 120 | NFR-5 |
| Offline result retention | 24 h | AC-7.7 |
| Low-fps rule | < 20 fps for 5 s | AC-12.7 |
| History rows | 100 | AC-8.4 |
| Base speed / max factor / ramp | 8 m/s / 2× / linear over 180 s active | AC-4.4 |
| Price range | integer 10–100,000 | AC-14.4 |

`maxQuestions3d(activeMs) = activeMs < 15 s ? 0 : 1 + floor((activeMs − 15 s) / 25 s)` (first gates at 10 + 5 s, then
≥ 20 + 5 s apart); 60 min → 144. `maxCoins(activeMs) = floor(2 × activeMs / 1000)`. `maxDistance(activeMs)` = distance at
the speed profile above (+1 % tolerance).

## 2. Collections (API, module 017)

### `game_wallets` — model `GameWallet` (one per HV, created lazily with balance 0 — AC-8.1)

| Field | Type | Notes |
|-------|------|-------|
| `workspaceId` | ObjectId | `workspaceIdField` |
| `userId` | ObjectId | the HV |
| `balance` | int ≥ 0 | AC-8.1; never written negative (checked in the pure transition before the write) |
| `days` | `[{ day: 'YYYY-MM-DD', earned: int }]` | xu earned from runs per **VN day of run end** (AC-7.2); only the last 3 days kept |
| `best` | int \| null | record distance in metres (3D runs only, accepted results) |
| `lastLevel` | HskBand \| null | pre-selected level on S22 (AC-2.2) |
| `owned` | `[{ itemId, source: 'purchase' \| 'conversion', at, price: int \| null, requestId: string \| null }]` | Trang bị sở hữu (AC-11.1); at most one entry per `itemId`; 28 entries max |
| `credited` | `[{ runId, credit }]` | last 200 credited runs — makes a re-applied credit a no-op after a crash (AC-7.1 "đúng một lần") |
| `pending` | `[CoinTxRow]` | ledger rows written in the same atomic update as the balance change, copied to `coin_transactions` and then removed (outbox) |
| `version` | int | compare-and-set guard (`versionField`) |

Indexes: `workspaceIndex({ userId: 1 }, { unique: true })`.

### `coin_transactions` — model `CoinTransaction` (Giao dịch xu, append-only)

| Field | Type | Notes |
|-------|------|-------|
| `_id` | ObjectId | **deterministic**: the run id for a run credit; an id generated inside the purchase transition for a purchase — copying the outbox twice is a duplicate-key no-op |
| `workspaceId`, `userId` | ObjectId | |
| `at` | Date | server time of the change |
| `kind` | `'run3d' \| 'simple' \| 'purchase'` | "Lượt chơi" / "Chế độ đơn giản" / "Mua {tên món}" (AC-8.4) |
| `amount` | int | signed: `+c` credit, `−p` purchase; a run credited 0 xu writes **no** row (nothing was added) |
| `balanceAfter` | int ≥ 0 | "Số dư {n} xu" (AC-8.4) |
| `runId` / `itemId` | ObjectId / string \| null | relation |

Indexes: `workspaceIndex({ userId: 1, at: -1, _id: -1 })`. Never updated; deleted only by the account purge (AC-11.5).

### `game_runs` — model `GameRun` (Lượt chơi)

| Field | Type | Notes |
|-------|------|-------|
| `workspaceId`, `userId` | ObjectId | |
| `mode` | `'3d' \| 'simple'` | |
| `level` | HskBand | |
| `seed` | int (uint32) | track generation (3D) |
| `sound` | boolean | sound on at start → listening questions allowed (AC-3.5) |
| `startedAt` | Date | server clock |
| `status` | `'active' \| 'ended' \| 'rejected' \| 'abandoned'` | state machine below |
| `questions` | `[Question]` | the deck issued at start — **content snapshot** (AC-3.6); 3D: up to 144, simple: 10; trimmed to the asked ones when the run ends |
| `result` | `{ submissionId, endedAt, activeMs, distance \| null, coins, answers: [{ i, choice, variant }], correct, asked } \| null` | as accepted (or as rejected, for the log) |
| `credit` | `{ raw, credited, capped, newRecord } \| null` | outcome returned to replays |
| `rejectReason` | string \| null | NFR-5 / NFR-9 |

`Question` = `{ wordId, type: 'meaningToHanzi' \| 'hanziToPinyin' \| 'listenToHanzi', options: [{ hanzi, pinyin }] ×3,
correct: 0..2, word: { hanzi, pinyin, meaning, audioUrl \| null } }`. For `listenToHanzi` the options are the same
Chữ Hán options a `meaningToHanzi` question would have, so the client's AC-5.6 swap keeps the answer index.

Indexes: `workspaceIndex({ userId: 1, startedAt: -1 })` (hourly limit, sweeps); `{ status: 1, startedAt: 1 }` partial
`status: 'active'` (abandon sweep).

Run states:

```mermaid
stateDiagram-v2
  [*] --> active: POST /game/runs
  active --> ended: valid result (credit applied once)
  active --> rejected: implausible result (AC-7.6)
  active --> abandoned: no result 25 h after start (AC-6.7, AC-7.7)
  ended --> ended: same submissionId again → stored outcome (AC-7.7 retry)
  ended --> ended: different result → refused, no change (AC-7.6)
```

### `store_prices` — model `StorePrice` (Giá của workspace)

| Field | Type | Notes |
|-------|------|-------|
| `workspaceId` | ObjectId | |
| `itemId` | string | one of `STORE_ITEMS` |
| `price` | int 10–100,000 \| **null** | null = follow the current default (never set, set equal to the default, or restored — AC-14.2, AC-15.1) |
| `version` | int | AC-14.6 |
| `updatedAt` | Date | "vừa được cập nhật lúc {HH:mm}" |

Indexes: `workspaceIndex({ itemId: 1 }, { unique: true })`. A workspace with no row for an item uses the default.
Effective price = `row?.price ?? storeItem(itemId).defaultPrice`.

### `dev_self_study_vocab` (dev / test only, not a business collection)

Stand-in for 016's published vocabulary until 016 binds `SELF_STUDY_VOCABULARY`:
`{ workspaceId, level, hanzi, pinyin, meaning, audioFileId \| null }`. Filled by `POST /api/dev/game/vocabulary`. Never
read in production (the module binds an empty source there).

## 3. Atomic operations (all single-document)

Every wallet change = read the wallet → pure transition → `updateOne({ _id, version }, { $set: next, $inc: { version: 1 } })`
→ on 0 matched, re-read and retry (bounded, jittered) — `casUpdate` (foundation helper). After a successful write the
`pending` rows are copied with `insertMany(…, { ordered: false })` (duplicate keys ignored) and `$pull`ed.

| Operation | Transition (pure) | Refusal |
|-----------|-------------------|---------|
| Credit run `r` | `runId ∈ credited` → no-op; day = `vnDayKey(endedAt)`; `credit = capCredit(raw, earned(day))`; `balance += credit`; `days[day] += credit`; `best = max(best, distance)` (3D); push `credited`, and a `pending` row when `credit > 0` | — (validation happens before) |
| Purchase `item` at `price` (`requestId`) | owned with same `requestId` → return as success (replay); owned otherwise → refuse; `balance < price` → refuse; else `balance −= price`, push `owned` (`source: 'purchase'`, price, requestId), push `pending` row `−price` | `ALREADY_OWNED`, `INSUFFICIENT_COINS` (with current balance) |
| Grant conversion gifts (011 AC-19.1) | push `owned` (`source: 'conversion'`, price null) for each id not owned; no xu change, no ledger row | — |
| Purge (AC-11.5) | delete wallet, transactions and runs of the HV | — |

Invariants (asserted by foundation property tests on the pure helpers and by QA's API cases on the module):

1. `balance ≥ 0` after every operation (AC-8.1, AC-10.8, NFR-4).
2. Per HV, `balance = Σ amount` of its `coin_transactions` once `pending` is empty.
3. A run id appears at most once in the ledger; a run's credit is applied at most once (AC-7.1, AC-7.7).
4. For every VN day, `Σ credits of runs ending that day ≤ 300` (AC-7.2).
5. An item id appears at most once in `owned`; Σ purchase debits = Σ prices recorded on `owned` purchase entries (NFR-4).
6. Changing a price never touches any wallet (AC-16.2).

## 4. Migration and compatibility

All collections are new (expand-only). No existing document changes shape in 017. 011's own changes (figure code v2,
conversion gifts written through 017's `OwnedItems.grantConversion`) are in 011's plan; old 10-character figure codes stay
readable forever (011 AC-19.2), so a rollback of either module never corrupts a saved figure.
