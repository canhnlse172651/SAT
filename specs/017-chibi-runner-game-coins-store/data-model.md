---
feature: 017
created: 2026-11-02
updated: 2026-11-02
---

# Data Model — 017 Chibi Runner Game, Coins, Store

All business collections carry `workspaceId` (`workspaceIdField`), use `baseSchemaOptions` (timestamps, `id` in JSON, no
`__v`) and are read / written through `scoped()` (ADR-0006). Integrity design: [ADR-0009](../../docs/adr/0009-xu-wallet-single-document-cas.md).

> **Revised 2026-11-02 after `/sdd-analyze` (F01, F02 / V26-31, F03, F07, F08, F11, F13):** the wallet no longer keeps a
> bounded "recently credited" memory. It keeps the runs that **may still be credited** (`openRuns`); a credit removes the
> run from that list in the same atomic write, so a credit can neither happen twice nor be lost once the result was
> accepted (§3). Simple-mode answers are graded one by one by the server and timed server-side (`game_runs.answers`).
>
> **Round 2 (2026-11-02, analysis F26, V26-32):** the "never lost" proof now states its two preconditions — one
> `startedAt` per run, shared by `game_runs`, `openRuns` and `startTimes`; and a prune age (26 h) larger than the
> acceptance window (25 h, AC-7.11) — §3.

## 1. Shared catalogue and rules (`@sat/shared`, foundation, test-first)

Three files, two owners — neither duplicates the other's data:

| File | Owner (tasks) | Holds |
|------|---------------|-------|
| `packages/shared/src/chibi.ts` | **011 rework** | Option ids + Vietnamese labels of every group, the 8-colour palette, **new**: 6 skin tones (`skin`), group **`outfit`** "Bộ trang phục" (`none`, Đầm búp bê xòe, Áo dài Việt Nam) + `outfitColor`, hat Nón lá, accessories Cờ Việt Nam / Thanh kiếm / Tấm bằng "HSK9"; basic outfit per group; wearing rules (outfit ⇄ top / bottom); figure schema; compact code v2 (append-only index lists, legacy 10-character codes decode with skin "Sáng" and outfit "Không" — 011 AC-19.2); `describeFigure` |
| `packages/shared/src/store.ts` | **017** | `STORE_ITEMS`: the **28 purchasable items in catalogue order** (§7 of both specs: regular items in table order, then premium), each `{ id, slot, option, tier, defaultPrice }`; `STORE_TABS` (slot order of AC-9.1); `storeItem(id)`, `itemName(id)` (label from chibi.ts), `wornPurchasables(figure)` (the store item ids a figure wears — used by 011's ownership check and conversion gift); price / purchase / catalogue DTO schemas; `STORE_MESSAGES`; `STORE_ERROR_CODES`; **web link constants `STORE_PATH = '/tu-hoc/cua-hang'`, `WARDROBE_QUERY = 'hop=nhan-vat'`, `WARDROBE_PATH = '/hv/ho-so?hop=nhan-vat'`** (the one definition 011 and 017 both use — contracts/ports.ts §4) |
| `packages/shared/src/game.ts` | **017** | `GAME_RULES` constants, run / answer / home / transaction DTO schemas, `GAME_MESSAGES`, `GAME_ERROR_CODES`; helpers used by both sides: `runEarnings`, `capCredit`, `vnDayKey`, `maxQuestions3d`, `maxCoins`, `maxDistance`; **server-only** pure helpers: `checkRunPlausibility`, `isTooFast`, the wallet state type `WalletState` and the wallet transitions `applyRunStart`, `applyRunCredit`, `applyPurchase`, `applyConversionGifts`, `pruneOpenRuns` |

`store.ts` imports option ids from `chibi.ts`; `chibi.ts` never imports `store.ts`. A cross-check test in
`store.test.ts` fails when an option that is not a basic outfit has no Store entry (or vice versa), so 011 cannot add an
item without a price and 017 cannot price an item that cannot be drawn.

**Server-only helpers in a shared package (F11).** The wallet transitions are pure functions over a plain, Mongoose-free
`WalletState` (string ids, epoch-millisecond numbers, plain arrays — no `ObjectId`, no `Date`, no document methods); the
API maps its document to `WalletState` and back in `wallet.service.ts`. The web app never imports `apply*`,
`pruneOpenRuns`, `checkRunPlausibility` or `isTooFast` (convention stated in the file header; tree-shaking keeps them out of
the bundle even if a barrel import pulls the module). They sit in `@sat/shared` only so that the money rules are
foundation code with unit tests (plan §14).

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
| Hit grace (obstacles only; a wrong gate always costs a life) | 2,000 ms | AC-4.6, AC-5.4 |
| Xu per coin / per correct answer | 1 / 5 | AC-7.1 |
| Daily cap (VN day) | 300 | AC-7.2 |
| Max coins per active second | 2 | AC-7.5 |
| Max active run time | 60 min | AC-7.6 |
| Simple mode: minimum gap before each answer, measured on the server | 1,500 ms (exactly 1,500 is valid) | AC-7.9 |
| First banner / next banner after answer / gates after banner | 10 s / 20 s / 5 s | AC-5.1 |
| Minimum words per level | 10 | AC-2.2 |
| Simple-mode questions | 10 | AC-12.1 |
| Starts per HV in any 60 minutes | 120 (121st refused) | AC-7.10, NFR-5 |
| Offline result retention (device) / latest acceptance (server) | 24 h after the run end / received ≤ 25 h after the server start (exactly 25 h accepted, more → `tooLate`) | AC-7.7, AC-7.11 (V26-32) |
| Abandon an `active` run without result | more than 25 h after the start | AC-6.7, AC-7.11 |
| Prune an `openRuns` entry (not settling) | older than 26 h — 1 h margin over the acceptance window (§3) | NFR-4 (plan, analysis F26) |
| Low-fps rule | < 20 fps for 5 s | AC-12.7 |
| History rows | 100 | AC-8.4 |
| Base speed / max factor / ramp | 8 m/s / 2× / linear over 180 s active | AC-4.4 |
| Price range | integer 10–100,000 | AC-14.4 |

`maxQuestions3d(activeMs) = activeMs < 15 s ? 0 : 1 + floor((activeMs − 15 s) / 25 s)` (first gates at 10 + 5 s, then
≥ 20 + 5 s apart); 60 min → 144. `maxCoins(activeMs) = floor(2 × activeMs / 1000)`. `maxDistance(activeMs)` = distance at
the speed profile above (+1 % tolerance). `isTooFast(previousAtMs, receivedAtMs) = receivedAtMs − previousAtMs < 1500`.

## 2. Collections (API, module 017)

### `game_wallets` — model `GameWallet` (one per HV, created lazily with balance 0 — AC-8.1)

| Field | Type | Notes |
|-------|------|-------|
| `workspaceId` | ObjectId | `workspaceIdField` |
| `userId` | ObjectId | the HV |
| `balance` | int ≥ 0 | AC-8.1; never written negative (checked in the pure transition before the write) |
| `days` | `[{ day: 'YYYY-MM-DD', earned: int }]` | xu earned from runs per **VN day of the run end** (AC-7.2). Kept back to the start day of the oldest entry of `openRuns` (or the last 2 days when it is empty), so the cap of any run that can still be credited is always known — §3 |
| `best` | int \| null | record distance in metres (3D runs only, credited results) |
| `lastLevel` | HskBand \| null | pre-selected level on S22 (AC-2.2) |
| `owned` | `[{ itemId, source: 'purchase' \| 'conversion', at, price: int \| null, requestId: string \| null }]` | Trang bị sở hữu (AC-11.1); at most one entry per `itemId`; 28 entries max |
| `startTimes` | `[Date]` | server start times of this HV's runs in the last 60 min, ≤ 120 entries — the exact, atomic hourly limit (AC-7.10, NFR-5) |
| `openRuns` | `[{ runId, startedAt }]` | **runs that may still be credited**: pushed at start (`startedAt` = the run document's `startedAt`, §3 precondition 1), removed by the credit itself (same write) or by `pruneOpenRuns` once older than 26 h and not `settling` — §3. Size bound below |
| `recent` | `[{ runId, credited, capped, newRecord }]` | outcomes of the last 20 credits — lets a repeated settlement return the exact outcome after a crash between the wallet write and the run write |
| `pending` | `[CoinTxRow]` | ledger rows written in the same atomic update as the balance change, copied to `coin_transactions` and then removed (outbox) |
| `version` | int | compare-and-set guard (`versionField`) |

Indexes: `workspaceIndex({ userId: 1 }, { unique: true })`.

**Size bound of `openRuns` (F01).** An entry is created only by a run start, and starts are limited to 120 per HV in any
60 minutes. An entry leaves when its run is credited, or when it is older than 26 h and its run is not `settling` (`pruneOpenRuns`,
run by `settleStuck` on every S22 / S24 load and run start, after the HV's settling runs were settled). Hence at any time
`|openRuns| ≤ starts in the last 26 h + accepted-but-unsettled runs ≤ 120 × 26 + (a handful) ≈ 3,120` entries (≈ 45 bytes
each ≈ 140 KB, far below the 16 MB document limit). This worst case needs a script starting 120 runs every hour for 26 hours
without finishing any; a normal HV has 0 – 2 entries.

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
| `_id` | ObjectId | generated by the service **before** the wallet write of the start (it is pushed to `openRuns`) |
| `workspaceId`, `userId` | ObjectId | |
| `mode` | `'3d' \| 'simple'` | |
| `level` | HskBand | |
| `seed` | int (uint32) | track generation (3D) |
| `sound` | boolean | sound on at start → listening questions allowed (AC-3.5) |
| `startedAt` | Date | server clock, read **once** before the start's wallet write and used unchanged for this field, the `openRuns` entry and `startTimes` (§3 precondition 1); the reference of the first simple-mode answer gap (AC-7.9) and of the 25 h window (AC-7.11) |
| `status` | `'active' \| 'settling' \| 'ended' \| 'rejected' \| 'abandoned'` | state machine below |
| `questions` | `[Question]` | the deck issued at start — **content snapshot** (AC-3.6); 3D: up to 144, simple: 10; trimmed to the asked ones when the run ends |
| `answers` | `[{ i, choice, variant, answerId, receivedAt, correct, tooFast }]` | **simple mode only**: every answer as received and graded by the server (AC-12.8, AC-7.9); `tooFast` = `isTooFast(previous, receivedAt)` with previous = `startedAt` for i = 0 |
| `result` | `{ submissionId, receivedAt, endedAt, day, activeMs, distance \| null, coins, answers, correct, asked, raw } \| null` | the **accepted** result, written when the run moves to `settling`: `endedAt` already clamped to `[startedAt + activeMs, receivedAt]`, `day = vnDayKey(endedAt)`; for simple mode `correct` / `asked` come from `answers` above, never from the body. A rejected body is kept for the log only (with `rejectReason`) |
| `credit` | `{ raw, credited, capped, newRecord } \| null` | outcome returned to replays; set when the run becomes `ended` |
| `rejectReason` | string \| null | NFR-5 / NFR-9 (`tooLong`, `tooManyQuestions`, `tooFast`, …) |

`Question` = `{ wordId, type: 'meaningToHanzi' \| 'hanziToPinyin' \| 'listenToHanzi', options: [{ hanzi, pinyin }] ×3,
correct: 0..2, word: { hanzi, pinyin, meaning, audioUrl \| null } }`. For `listenToHanzi` the options are the same
Chữ Hán options a `meaningToHanzi` question would have, so the client's AC-5.6 swap keeps the answer index.

What leaves the server at start differs by mode (AC-12.8): 3D runs get the full `Question` (instant offline feedback);
simple runs get `SimpleQuestion = { i, type, prompt: { meaning \| null, hanzi \| null, audioUrl \| null }, options:
[string ×3] }` — the prompt fields of the type only (`meaning` for meaning and listening questions, `hanzi` for
"Chữ Hán → Pinyin", `audioUrl` for listening) and only the displayed text of each option (Chữ Hán, or pinyin for
"Chữ Hán → Pinyin"), so nothing in the payload identifies the correct option. The answer endpoint returns `correctIndex`
and `word` after the HV answered.

Indexes (F08 — the earlier global `{ status, startedAt }` index is dropped; there is no cross-workspace sweep):

- `workspaceIndex({ userId: 1, status: 1 }, { partialFilterExpression: { status: { $in: ['active', 'settling'] } } })` —
  consumer: `RunsService.settleStuck(principal)` (own settling runs, own active runs started more than 25 h ago).
- `workspaceIndex({ userId: 1, startedAt: -1 })` — consumer: `GamePurge` (`deleteMany` by HV) and operational queries.

Run states:

```mermaid
stateDiagram-v2
  [*] --> active: POST /game/runs (runId pushed to wallet.openRuns first)
  active --> active: simple mode — POST /answers (graded, timed, stored)
  active --> rejected: result implausible, or simple run with a stored tooFast answer (AC-7.6, AC-7.9) — 422 at result time
  active --> settling: plausible result accepted (first submissionId wins; result + day stored)
  active --> abandoned: no result more than 25 h after start (AC-6.7, AC-7.11) — settleStuck
  settling --> ended: settle = applyRunCredit (removes runId from openRuns in the same write) + store credit
  settling --> settling: settle failed (crash, CAS exhausted) — retried by same submissionId, S22 / S24 load, next start
  ended --> ended: same submissionId → stored outcome, replayed (AC-7.7)
  ended --> ended: different submission → 422 notActive, nothing changes (AC-7.6)
```

`settling` is the state the analysis called "ended with `credit == null`": the result is accepted and fixed, the credit
may or may not be in the wallet yet. Re-running the settlement is always safe (§3).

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

Every wallet change = read the wallet → map to `WalletState` → pure transition → `updateOne({ _id, version }, { $set:
changedFields, $inc: { version: 1 } })` → on 0 matched, re-read and retry (8 attempts, jittered) — `casUpdate`
(foundation helper). After a successful write the `pending` rows are copied with `insertMany(…, { ordered: false })`
(duplicate keys ignored) and `$pull`ed.

| Operation | Transition (pure) | Refusal |
|-----------|-------------------|---------|
| Start run `r` (`applyRunStart`, input `{ r, startedAt }` — `startedAt` read once by the service before `casUpdate`, reused by every CAS attempt) | drop `startTimes` older than 60 min before `startedAt`; ≥ 120 left → refuse; else push `startedAt` to `startTimes`, push `{ r, startedAt }` to `openRuns`, set `lastLevel`. The run document is inserted **after** this write, with the **same** `startedAt` | `RATE_LIMITED` (AC-7.10) |
| Credit run `r` (`applyRunCredit`, input = the run's stored `result`) | `r ∉ openRuns` → **no-op**, return the outcome from `recent` (or `null`); else remove `r` from `openRuns`; `credit = capCredit(raw, earned(day))`; `balance += credit`; `days[day] += credit`; `best = max(best, distance)` (3D); push the outcome to `recent` (keep 20); push a `pending` row when `credit > 0` | — (validation happens before) |
| Prune (`pruneOpenRuns(cutoff = now − 26 h, keep = ids of own settling runs)`; `now` is read by `settleStuck` **before** it reads `keep`) | drop `openRuns` entries with `startedAt < cutoff` (strict) unless in `keep` (rejected / abandoned runs' entries simply age out — such a run is never settled, so its entry cannot credit anything) | — |
| (every transition) | trim `days` to the VN start day of the oldest `openRuns` entry, keeping at least today and yesterday | — |
| Purchase `item` at `price` (`requestId`) | owned with same `requestId` → return as success (replay); owned otherwise → refuse; `balance < price` → refuse; else `balance −= price`, push `owned` (`source: 'purchase'`, price, requestId), push `pending` row `−price` | `ALREADY_OWNED`, `INSUFFICIENT_COINS` (with current balance) |
| Grant conversion gifts (011 AC-19.1) | push `owned` (`source: 'conversion'`, price null) for each id not owned; no xu change, no ledger row | — |
| Purge (AC-11.5) | delete wallet, transactions and runs of the HV | — |

Outside the wallet:

- **Accept a result** = conditional update of the run `{ _id, status: 'active', result: null } → { status: 'settling',
  result }` (or `→ rejected` with `rejectReason`). Two different submissions race on this one document: exactly one wins;
  the other re-reads and gets `notActive`.
- **Settle** = `casUpdate(applyRunCredit)` then conditional `{ _id, status: 'settling' } → { status: 'ended', credit, questions
  trimmed }`. When the credit was a no-op and `recent` no longer holds the outcome (more than 20 credits of the same HV in
  between — not reachable in practice, documented for completeness), the outcome is rebuilt: `credited` = amount of the
  ledger row with `_id = runId` (in `pending` or `coin_transactions`), else 0; `capped = credited < raw`; `newRecord =
  false`. Money is never recomputed — only read back.
- **Simple answer** = conditional `$push` on `{ _id, status: 'active', mode: 'simple', 'answers.<i>': { $exists: false },
  answers: { $size: i } }` (in order, once per index); a retry with the same `answerId` (or any second request for index
  `i`) returns the stored grading.
- **Price check before a purchase (F07):** the service reads the wallet first; when an `owned` entry carries the request's
  `requestId` it answers the replay **before** comparing prices (a retried purchase whose price changed meanwhile still
  succeeds as the original); only then is the effective price compared with the request. `applyPurchase` repeats the
  `requestId` check inside the CAS for the concurrent case.

**Why a credit can be neither doubled nor lost (F01, completed for F26).** A run id enters `openRuns` exactly once (start)
and the only transition that credits a run removes it in the same atomic write, so a second credit always finds it absent
→ no-op. Once a result is accepted the run is `settling`; the settlement is retried until it succeeds (same request;
replay of the same `submissionId`; `settleStuck` on every `GET /game`, `GET /store` and `POST /game/runs` of that HV).
`days` always covers the end day of every run still in `openRuns` (the end day is ≥ the start day), so a late settlement
applies the same cap as an immediate one.

"Never lost" needs the entry of an accepted run to survive every prune. Two preconditions make that hold:

1. **One `startedAt` per run.** The start service reads `startedAt = clock.now()` once, before `casUpdate`; the pure
   transition receives it as input (a CAS retry reuses it, the transition never reads a clock), pushes it to `startTimes`
   and `openRuns`, and the run document is inserted with the same value. So the age the prune measures (`openRuns`) and
   the age the acceptance measures (`game_runs.startedAt`, AC-7.11) are the same number.
2. **Prune age > acceptance window.** A result is accepted only if `receivedAt − startedAt ≤ 25 h` on the result
   request's clock (`tooLate` otherwise, AC-7.11). `settleStuck` reads its clock `p` **first**, then reads `keep` (own
   `settling` ids), then prunes entries with `startedAt < p − 26 h` that are not in `keep`.

*Proof sketch.* Take an accepted run with entry `e`. If it was already `settling` when `keep` was read, it is in `keep` →
kept. Otherwise its acceptance write came after the `keep` read, which came after `p` was read; the acceptance passed
`tooLate` at its own clock reading `a ≤ e.startedAt + 25 h`. Pruning `e` would need `e.startedAt < p − 26 h`, i.e. `p > a
+ 1 h` — the prune's clock read more than an hour after the result request's clock read, although the prune's read
preceded that request's write. That requires one result request to stall for over an hour between its clock read and
its conditional write (or two API instances whose clocks differ by over an hour) — excluded by the operating assumptions
of the API (MongoDB driver timeouts of seconds, one time source). The 1 h margin is therefore the whole safety argument;
it costs only ~5 % more worst-case `openRuns` entries. The abandon sweep (`active → abandoned` more than 25 h after the start) and
the acceptance race on the **run document** with one conditional write each, so exactly one of them wins and an
abandoned run can never be accepted afterwards (422 `notActive`). A run that never got an accepted result is dropped from
`openRuns` only after 26 h, when no result can be accepted any more (`tooLate` from 25 h) — the AC-7.11 refusal, not a
loss. Rejected alternative: prune only entries whose run re-reads as `rejected` / `abandoned` / missing — one more query
per prune and it still needs a time bound for "missing" (the run insert follows the wallet write), so it is not simpler.

Invariants (asserted by foundation property tests on the pure helpers and by QA's API cases on the module):

1. `balance ≥ 0` after every operation (AC-8.1, AC-10.8, NFR-4).
2. Per HV, `balance − balance₀ = Σ amount` of the `coin_transactions` written after `t₀`, once `pending` is empty, where
   `(balance₀, t₀)` is the state after the last dev precondition (`POST /api/dev/game/wallet` returns both; `balance₀ = 0`,
   `t₀ = −∞` for an HV that never used the helper) — F13.
3. A run id is credited at most once and appears at most once in the ledger (AC-7.1, AC-7.7); every `settling` run
   eventually becomes `ended` with its credit applied exactly once (NFR-4).
4. For every VN day, `Σ credits of runs ending that day ≤ 300` (AC-7.2).
5. An item id appears at most once in `owned`; Σ purchase debits after `t₀` = Σ `price` of `owned` entries with
   `source: 'purchase'` and `at ≥ t₀` (NFR-4). Items set by the dev helper are `source: 'conversion'` and outside this sum.
6. Changing a price never touches any wallet (AC-16.2).
7. A simple-mode run is credited only from server-graded answers, and never when any stored answer has `tooFast`
   (AC-7.9, AC-12.8).
8. `|startTimes within the last 60 min| ≤ 120` at every start (AC-7.10).
9. For every run, `game_runs.startedAt` = its `openRuns` entry's `startedAt` = the `startTimes` value pushed by its start
   (precondition 1, F26).
10. An `openRuns` entry is removed only by the credit of its run or by a prune when it is more than 26 h old and its run
    is not `settling`; no result is accepted more than 25 h after the start (AC-7.11). Hence an accepted run's entry is
    present until its credit (precondition 2, F26; the boundary "accept ‖ prune" interleaving is a foundation test).

## 4. Dev helper `POST /api/dev/game/wallet` (dev / test only — F13)

Sets the caller's preconditions in one `casUpdate`: `balance` (direct), `earnedToday` (sets `days[today].earned`), `best`,
`owned` (each id not yet owned is added with `source: 'conversion'`, `price: null`, `requestId: null` — the same shape as
011's gift, so 011's modal treats it as owned). It writes **no** ledger row and does not touch `openRuns`, `startTimes` or
`pending`. It returns `{ wallet, setAt }`; QA measures invariants 2 and 5 only over operations after `setAt` (and records
`balance₀`). The helper is not registered in production (AC-7.8).

## 5. Migration and compatibility

All collections are new (expand-only). No existing document changes shape in 017. 011's own changes (figure code v2,
conversion gifts written through 017's `OwnedItems.grantConversion`) are in 011's plan; old 10-character figure codes stay
readable forever (011 AC-19.2), so a rollback of either module never corrupts a saved figure.
