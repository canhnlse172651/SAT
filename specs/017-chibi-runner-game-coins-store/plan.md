---
feature: 017
spec: ./spec.md
created: 2026-11-02
updated: 2026-11-02
---

# Implementation Plan — 017 Chibi Runner Game, Coins, Store

Companion files: [research.md](research.md) (findings + sources), [data-model.md](data-model.md) (collections, catalogue,
atomic operations, invariants), [contracts/game-api.openapi.yaml](contracts/game-api.openapi.yaml) (HTTP),
[contracts/ports.ts](contracts/ports.ts) (module interfaces with 011, 016, 003). ADRs: [0009](../../docs/adr/0009-xu-wallet-single-document-cas.md)
(wallet integrity), [0010](../../docs/adr/0010-chibi-runner-game-architecture.md) (game architecture).

> **Revised 2026-11-02 after `/sdd-analyze` (verdict FAIL) and spec change V26-31.** F01: a run's credit can no longer be
> lost — the wallet keeps the runs that may still be credited (`openRuns`) and the credit removes the run in the same
> write; accepted results are `settling` until settled, and settlement is repeatable (§4.1, data-model §3, ADR-0009).
> F02 / V26-31: Chế độ đơn giản is graded per answer by the server (`POST /game/runs/:runId/answers`), no answer key on the
> device, ≥ 1,5 s per answer measured on the server (AC-7.9, AC-12.8, AC-12.9); AC-7.10 supersedes the former
> Interpretation 5. F03: loose request bounds so forgeries get 422 with a reason; device outbox rules per status code.
> F04: release order of spec §10. LOW findings: §4 – §15 and the companion files; per-finding notes in the hand-off.
>
> **Round 2 (2026-11-02, analysis F24 – F31, V26-32):** F24 slow-device switch starts the simple run first (§4.2);
> F25 the `FIGURE_CONVERSION` token file is created with `GameWalletModule` part 2 (§4.3, §12); F26 `openRuns` are pruned
> at 26 h against a 25 h acceptance window, with one `startedAt` per run (§4.1, data-model §3, ADR-0009); F27 the 25 h
> limit is now AC-7.11 (V26-32) and `tooLate` means exactly that (§8 Interpretation 4); F28 foreign / malformed run ids →
> 404, 422 only for the caller's not-active run or a forged body (§4.1); F29 per-status handling of `…/answers` (§4.2);
> F30 release gates (§12).

## 1. Summary

017 adds, in the HV's Tự học area, a 3D three-lane runner (S22 home, S23 run, incl. "Chế độ đơn giản"), an xu wallet with a
300 xu / VN-day cap and history, a Store (S24) selling the 28 purchasable chibi items at **per-workspace prices** set by the
GV on T28. The run is simulated in the browser on the **existing procedural three.js chibi** of `features/chibi` (new `run`
pose only — no second character pipeline, no new dependency); the server issues each run's question deck (a snapshot of the
workspace's published vocabulary) and a track seed. A 3D run gets the answer key (instant gate feedback offline) and its
submitted choices are graded and checked for time-based plausibility at the end; a Chế độ đơn giản run gets no answer key
— each answer is graded and timed by the server as it arrives. The credit happens **exactly once and is never lost** once
a result is accepted. Every xu change is a **single-document compare-and-set** on one wallet document per HV (balance,
daily earnings, owned items, runs still creditable, start times, ledger outbox) because every MongoDB in the project is
standalone — no transactions (ADR-0009). 017 owns wallet, ledger, runs, prices and ownership; 011 owns the figure catalogue, its drawing and the
"Nhân vật của tôi" modal, and reads ownership through 017's exported `OwnedItems` provider (§4.3).

## 2. Technical Context

| Item | Decision |
|------|----------|
| Language / runtime | TypeScript 6 strict, ESM, Node 24 (unchanged) |
| Frameworks / libraries | NestJS 12 + Mongoose 9 + Zod 4 (api); React 19 + Zustand 5 + React Router 8 + `three` 0.186.1 (web, lazy chunks); **no new dependency** |
| Storage | MongoDB 8 standalone: new collections `game_wallets`, `coin_transactions`, `game_runs`, `store_prices` (+ dev-only `dev_self_study_vocab`) — data-model.md |
| Testing | Foundation (test-first, Vitest): `@sat/shared` `game.ts` / `store.ts`, `common/persistence/cas.ts`, `app/screens.ts` routing, `StudentShell` outbox start. Module: no hand-written tests — `test-cases.md` (written by `/module 017`) run by QA with Playwright MCP (UI + API cases, fake clock) |
| Target platform | Same single Docker image; HV mobile web 360–430 px portrait (+ keyboard ≥ 1024 px); GV desktop ≥ 1280 px |
| Performance goals | NFR-1 (S22/S24 ≤ 2 s, 3D ≤ 3 s), NFR-2 (Chơi → countdown ≤ 5 s first / ≤ 2 s later, ≤ 3 MB), NFR-3 (≥ 30 fps median, p5 ≥ 24, input ≤ 100 ms, audio ≤ 500 ms), NFR-10 (start ≤ 1 s, credit ≤ 2 s, buy ≤ 1 s at 1,000 players), NFR-11 (T28 ≤ 2 s, save ≤ 1 s) |
| Constraints | No multi-document transactions; Mongoose 9 update pipelines not used; modules talk only through exported providers; 007 untouched; 016 (vocabulary, Kho tự học nav) and 012 (S13) are not built yet — release order of spec §10 (V26-31): 011 + 017 built and QA'd first on the dev stand-in, 017 `verified` / production only after 012 + 016 (§4.4, §12) |

## 3. Constitution Check

| Article | Status | Notes |
|---------|--------|-------|
| I. Spec is the source of truth | ✅ | Every behaviour maps to an AC (§7). Plan-level choices that the spec leaves open are listed in §8 "Interpretations" (no requirement changed). No open clarification markers. |
| II. Verified behaviour | ✅ | Foundation changes are test-first: `packages/shared/src/game.ts`, `store.ts` (+ catalogue cross-check and money-invariant property tests), `apps/api/src/common/persistence/cas.ts` (concurrency test on in-memory MongoDB), `apps/web/src/app/screens.ts` routing, `layouts/StudentShell.tsx` outbox start. Module code has no hand-written tests: every AC gets ≥ 1 E2E/API test case in `test-cases.md`, run by QA (`/test-module 017`). §11 says how QA reads and drives the 3D run. |
| III. Traceability | ✅ | §7 maps REQ-1 … REQ-16 → components → test level; QA scripts cite `017:AC-n.m`. |
| IV. Simplicity | ✅ (see §14) | No new dependency, no engine, no new env var, constants not configuration, no randomness seam (the former `GAME_RANDOM` is dropped — `crypto.randomInt` directly). Deviations recorded in §14 (server-only pure wallet transitions in `@sat/shared` for testability; dev/test stand-in for 016's vocabulary; `casUpdate`; wallet document layout; optional `FIGURE_CONVERSION` port). |
| V. Security by default | ✅ | Zod on every body/param/query; `@Roles`; `scoped()` + `userId` filters; one 404 for every foreign/missing/malformed id; server-side grading (Chế độ đơn giản: per answer, no answer key on the device, ≥ 1,5 s server-timed) and plausibility with logged reasons; idempotency keys; price range; exact hourly start limit; no secrets. §9. |
| VI. Observability | ✅ | Structured logs for every start / end / credit / rejection / purchase / refusal / price save / restore / refusal, no PII (NFR-9). The ledger and run documents are a durable audit trail. |
| VII. Small, reversible changes | ✅ | Additive collections only; tasks per REQ group; rollback = previous image (§12). Ships with / after 011's catalogue task (§4.3). |
| VIII. Single toolchain contract | ✅ | Only `node .sdd/scripts/sdd.mjs run …` / `… run test:modules -- 017`. |

## 4. Architecture

```mermaid
flowchart LR
  subgraph Web["apps/web (HV phone / GV desktop)"]
    S22[S22 GamePage] -->|Chơi / Chế độ đơn giản| S23[S23 RunPage]
    S23 --> ENG[engine/ pure sim<br/>seeded track, timing, collisions]
    S23 --> RS[runner-scene.ts<br/>three, lazy]
    RS --> FIG[features/chibi<br/>figure.ts + run pose]
    S22 --> STAGE[features/chibi/ChibiStage]
    S24[S24 StorePage] --> STAGE
    STAGE --> PREV[preview-scene.ts]
    S23 --> OB[outbox.ts<br/>localStorage 24 h]
    T28[T28 PricesPage] --> NAV[features/library/LibraryNav]
  end
  subgraph API["apps/api (NestJS)"]
    GC[GameController /api/game] --> RUNS[RunsService]
    RUNS --> DECK[deck.ts]
    DECK --> VOC[(SELF_STUDY_VOCABULARY port<br/>016 · dev stand-in)]
    RUNS --> WAL[WalletService<br/>casUpdate + shared transitions]
    SC[StoreController /api/store] --> STS[StoreService] --> WAL
    STS --> PR[PricesService]
    STS -.optional.-> FC[(FIGURE_CONVERSION port<br/>bound by 011)]
    PC[PricesController /api/store/prices GV] --> PR
    WAL --> OI[OwnedItems · GamePurge<br/>global GameWalletModule]
  end
  S22 & S23 & OB --> GC
  S24 --> SC
  T28 --> PC
  P011[011 ProfileModule<br/>modal, save check, gifts] --> OI
  P003[003 ClassStudentLinks.onStudentDeleted] --> OI
  RUNS -.figure code.-> FR[011 FiguresReader]
```

### 4.1 API (`apps/api/src/modules/game/`)

- **`GameWalletModule`** (`@Global`, imports no feature module): `MongooseModule.forFeature` for the four models;
  `WalletService` (summary, credit, purchase, grant, history with outbox flush), `OwnedItems` (011's interface),
  `GamePurge` (003's purge chain). Exports `WalletService`, `OwnedItems`, `GamePurge`, `MongooseModule`. Same shape as
  011's `ProfileFiguresModule`, so 011 can inject `OwnedItems` without a cycle.
- **`GameModule.forRoot({ devHelpers })`**: controllers `GameController` (HV), `StoreController` (HV), `PricesController`
  (GV), `GameDevController` (only when `devHelpers`); providers `RunsService`, `StoreService`, `PricesService`,
  `SELF_STUDY_VOCABULARY` (factory: `DevVocabulary` when `devHelpers`, else `EmptyVocabulary`; 016 replaces the binding —
  §4.4). Reads the HV's figure code with 011's global `FiguresReader.codes()`. **No randomness seam** (analysis F09): the
  former `GAME_RANDOM` provider had no consumer that binds anything else — module code has no hand-written tests and QA's
  determinism comes from the seed and deck returned by the start response — so `deck.ts` and the seed use
  `crypto.randomInt` directly.
- **Wallet writes** — `casUpdate(store, filter, transition, { attempts: 8 })` (new foundation helper): read the wallet,
  map it to the Mongoose-free `WalletState`, apply a pure transition from `@sat/shared` (`applyRunStart`,
  `applyRunCredit`, `applyPurchase`, `applyConversionGifts`, `pruneOpenRuns`), write with `{ _id, version }` guard, retry
  with jitter; then copy `pending` ledger rows (deterministic `_id`, duplicates ignored) and `$pull` them (ADR-0009,
  data-model §3).
- **`settleStuck(principal)`** (in `RunsService`, called first by `GET /game`, `POST /game/runs` and `GET /store`; one
  indexed query on the partial `{ userId, status }` index): read `now = clock.now()` **once**, first; settle every own
  `settling` run; move own `active` runs started **more than 25 h** before `now` to `abandoned` (conditional on `status:
  'active', result: null`; exactly 25 h is still open — AC-7.11); read the ids of the own runs that are still `settling`
  (`keep`); `pruneOpenRuns(cutoff = now − 26 h, keep)` drops only entries with `startedAt < cutoff`. **The prune age (26 h)
  is deliberately 1 h larger than the acceptance window (25 h, AC-7.11)** (analysis F26): a result can be accepted only
  while its run is ≤ 25 h old on the result request's clock, and an entry is pruned only when it is > 26 h old on a clock
  read *before* `keep` was read — so a result accepted after `keep` was read always finds its entry (proof and the two
  preconditions: data-model §3). Logs `game.run.settled` / `game.run.abandoned` per run when it changes something.
- **Run start** (`POST /game/runs`): `settleStuck`; level playable (≥ 10 published) else 409 `NOT_ENOUGH_WORDS`;
  pre-generate the run id; compute `startedAt = clock.now()` **once, before** `casUpdate` (a CAS retry reuses it — it is
  an input of the transition, never re-read inside it); `casUpdate(applyRunStart({ runId, startedAt }))` — refuses with 429
  `RATE_LIMITED` when `startTimes` already holds 120 starts of the 60 minutes before `startedAt` (exact under parallel
  requests, AC-7.10), else pushes `startedAt` to `startTimes` and `{ runId, startedAt }` to `openRuns` and sets
  `lastLevel`; the run document is inserted with **the same `startedAt`** (`game_runs.startedAt` = the `openRuns` entry's
  `startedAt`, data-model §3 precondition 1); then `deck.ts` samples min(150, count) words, builds 144 (3D) or 10
  (simple) questions — types random among allowed (listening only when `sound` and the word has audio), 2 distractors from
  the sample with different Chữ Hán and pinyin (case-insensitive), no repeat before every sampled word was asked,
  reshuffled per cycle; insert the run with the deck snapshot; return the run with `seed` and the questions **shaped by
  mode**: full `Question` (with `correct`, `word`) for 3D, `SimpleQuestion` (prompt fields of the type + option texts only)
  for Chế độ đơn giản (AC-12.8, data-model §2). If the insert fails after the wallet write, the orphan `openRuns` entry
  is pruned after 26 h (it can never be credited — no run document can accept a result for it).
- **Run id lookup (both run endpoints below; analysis F28):** the path id is parsed first — malformed (not 24 hex) →
  `notFound()`; then `scoped(runs, ws).findOne({ _id, userId })` — unknown id, a run of **another HV** or of **another
  workspace** → `notFound()` (404, the one A05 answer — AC-13.4, ADR-0006). A 404 is never turned into a 422. **422
  `RUN_REJECTED` is reserved for the caller's own run** that is not `active` (`notActive`) or for a forged body (the
  plausibility reasons, `modeMismatch`, `outOfOrder`, `unknownQuestion`). Both answers end the same way on the device
  (outbox drops the result and shows the AC-7.6 message; Chế độ đơn giản ends the run — §4.2), but the codes differ.
- **Simple answer** (`POST /game/runs/:runId/answers`, Chế độ đơn giản only): run id lookup as above (else 404);
  `mode` must be `simple` and `status` `active` (else 422 `modeMismatch` / `notActive`); index `i` already stored → return
  the stored grading (AC-12.9 "Thử lại" resend, same `answerId`); `i` ≠ number of stored answers → 422 `outOfOrder`; `i ≥ 10`
  → 422 `unknownQuestion`. Otherwise `receivedAt = clock.now()`, `correct = choice === deck[i].correct`, `tooFast =
  isTooFast(i === 0 ? startedAt : answers[i − 1].receivedAt, receivedAt)` (< 1,500 ms; exactly 1,500 is valid — AC-7.9),
  conditional `$push` (one answer per index, in order — data-model §3); response `{ i, correct, correctIndex, word }`
  (AC-12.2). `tooFast` is **not** revealed; the run continues. Log `game.answer` `{ runId, i, correct, tooFast }`.
- **Run result** (`POST /game/runs/:runId/result`): run id lookup as above (else 404). By run status:
  - `ended`: same `submissionId` → stored outcome, `replayed: true` (log `game.run.replayed`); other → 422 `notActive`.
  - `settling`: same `submissionId` → **settle again** (below) and return the outcome — this is the path for "accepted
    but credit not stored" (analysis F01); other → 422 `notActive`.
  - `rejected` / `abandoned` → 422 `notActive`.
  - `active`: `checkRunPlausibility(run, body, now)` (shared, pure) — reasons `tooLong`, `tooManyCoins`,
    `tooFarDistance`, `unknownQuestion`, `duplicateAnswer`, `outOfOrder`, `tooManyQuestions`, `endedInFuture`
    (`activeMs` > time since start), `tooLate` (received **more than 25 h after the run's `startedAt`**, both server
    time; exactly 25 h is still checked as usual — AC-7.11, V26-32; the former "> 24 h after the end" server rule is
    dropped: no AC backs it, and the device's own 24 h-after-end expiry of AC-7.7 stays in the outbox), `modeMismatch`
    (simple body with answers, coins > 0 or a distance; 3D body without a distance), and for simple runs `tooFast` when
    any stored answer is `tooFast` (AC-7.9). Failure → conditional `active → rejected` with `rejectReason` and the body
    kept for the log; 422 with `details.reason`; log `game.run.rejected { runId, reason }` (NFR-9). Success → grade (3D:
    body choices against the stored deck; simple: the stored server-graded answers, never the body — AC-12.8), clamp
    `endedAt` to `[startedAt + activeMs, now]`, `day = vnDayKey(endedAt)`, conditional `{ status: 'active', result: null }
    → settling` with the fixed `result` (first submission wins; a loser re-reads and answers per the rows above).
  - **Settle** (idempotent, repeatable): `casUpdate(applyRunCredit(result))` — a no-op returning the `recent` outcome when
    the run is no longer in `openRuns` — then conditional `settling → ended` with `credit`, deck trimmed to the asked
    questions; log `game.run.end { runId, credited, raw, capped }`. CAS exhausted or a crash leaves the run `settling`:
    the device outbox retries (503 / no response), and `settleStuck` finishes it at the HV's next S22 / S24 load or start.
- **Purchase** (`POST /store/purchases`): `FIGURE_CONVERSION.ensureConverted` when bound (§4.3, ports §5); read the wallet
  — an `owned` entry with this `requestId` → 201 replay **before** any price check (analysis F07); `itemId` unknown → 409
  `PRICE_CHANGED` `{ price: null }`; effective price ≠ `price` → 409 `PRICE_CHANGED` `{ price }`; `applyPurchase` (replay
  by `requestId` again for the concurrent case / `ALREADY_OWNED` / `INSUFFICIENT_COINS` with `{ balance }`); CAS exhausted
  → 503 `INTERNAL` (UI AC-10.9).
- **Prices** (GV): list 28 rows (`store_prices` ∪ defaults); save = `updateWithVersion` on the row, or `create` when
  `expectedVersion` is 0 (unique index; duplicate → 409 `CONFLICT` with the winner's `updatedAt`); a price equal to the
  default is stored as `null`; restore = set `null`; unknown `itemId` → `notFound()`.

### 4.2 Web

- **Routes** (`app/screens.ts`): `S22 Trò chơi /tu-hoc/tro-choi`, `S23 Lượt chơi /tu-hoc/tro-choi/luot-choi`,
  `S24 Cửa hàng /tu-hoc/cua-hang` (area `selfStudy`: GV → A05, signed-out → A01 with `returnTo` — AC-1.3, AC-1.4);
  `T28 Giá Cửa hàng /gv/kho-tu-hoc/gia-cua-hang` (area `gv`: HV → S01, signed-out → A01 — AC-15.5). `screen-pages.ts` maps
  them to `features/game/GamePage`, `features/game/RunPage`, `features/store/StorePage`, `features/store/PricesPage`.
- **S22** (`GamePage`): one `GET /api/game`; `ChibiStage` (lazy `preview-scene`, idle pose; still under reduced motion;
  hidden without WebGL — AC-12.5); level `Select` (HSK 1…HSK 7–9, "Chưa đủ từ" disabled); buttons; "Cách chơi" `Dialog`
  (auto-opens once per device: `localStorage sat.game.howto`); "Lịch sử xu" `BottomSheet` (`GET /api/game/transactions`);
  prefetches `runner-scene` + three on idle when WebGL is available (NFR-2).
- **S23** (`RunPage`): without an in-memory run (deep link, reload) → `Navigate` to S22 (AC-1.3, AC-6.7). Focus mode of
  `StudentShell` (no tab bar — AC-4.1). 3D: `Run3d` mounts `runner-scene` over a full-window host; HTML `RunHud` (lives,
  coins, "{d} m", "Tạm dừng"), banner, `GateLabels` (three HTML labels anchored to the projected gates, clamped to their
  lane third, Hanzi ≥ 28 px / pinyin ≥ 18 px, `lang="zh-Hans"`), live region for question / feedback; input = pointer
  swipes (threshold 24 px, handled on `pointerdown/move`, no click delay) + keys ←→↑↓/Space, Esc/P pause;
  `visibilitychange`(hidden) / window `blur` / `useBlocker` (back) → pause (AC-6.1). `ResultPanel` + `WordReview` (wrong
  first, `AudioButton`).
- **Chế độ đơn giản** (`SimpleRun`, buttons, no three import): shows the `SimpleQuestion` prompt ("Chọn chữ Hán của:
  {nghĩa}", "{chữ Hán} · Chọn pinyin đúng", or "Nghe và chọn chữ Hán" + "Nghe") and three answer buttons. A choice locks
  the three buttons and sends `POST …/answers` `{ i, choice, variant?, answerId }` (one `answerId` per chosen answer). Only
  the server's reply marks anything: correct → "Đúng! +5 xu"; wrong → the HV's choice and `correctIndex` marked, line
  "{chữ Hán} · {pinyin} · {nghĩa}" from `word`; then "Câu tiếp" / "Xem kết quả" (AC-12.2). **Per response of `…/answers`
  (analysis F29 — one table, used by `SimpleRun` and by test-cases.md):**
  - **200** → mark as above.
  - **No response / network error, 5xx, 408, 429, 403** → the question stays as it was, no option marked correct,
    "Chưa gửi được câu trả lời. Vui lòng thử lại." + "Thử lại", which resends the **same** `{ i, choice, answerId }`
    (AC-12.9 — "mất kết nối hay lỗi hệ thống"). 403 belongs here, not with the other 4xx: for the signed-in HV's own
    request a 403 can only come from the Origin check of the API, i.e. a system fault and not a property of the run;
    retrying is harmless (idempotent per index) and mirrors the result outbox, which keeps 403 results.
  - **401** → not handled by `SimpleRun`: `apiRequest`'s global handler clears the session and goes to A01 with
    `returnTo` (as on every screen). The run lives only in memory, so it is left unfinished and never submitted → it is
    abandoned like a closed tab (AC-6.7; `settleStuck` after 25 h). After signing in, S23 without a run → S22.
  - **Any other 4xx** (400, 404, 409, 422 — the run is no longer the caller's active simple run) → the run ends
    without submitting a result (the server already refused it) and the result panel shows "Không ghi nhận được kết quả
    lượt chơi này." (Interpretation 7). Listening question
  whose audio cannot play → the prompt's `meaning` is shown and the answer carries `variant: 'meaning'`. The word review
  (AC-6.6) is built from the `word` of each graded answer. At the end the result is submitted with `answers: []`, `coins:
  0`, `distance: null` (the server counts only its own graded answers).
- **Start refused** (429 `RATE_LIMITED`, AC-7.10): from S22, from "Chơi lại" on the result panel, or from "Chuyển sang Chế
  độ đơn giản" on the slow-device dialog — the HV stays on the open screen and sees exactly "Bạn đã bắt đầu quá nhiều lượt
  trong một giờ. Vui lòng thử lại sau."
- **Slow-device switch** (`SlowDeviceDialog`, AC-12.7 + AC-7.10, analysis F24 — order matters): on "Chuyển sang Chế độ
  đơn giản" the simple-mode `POST /game/runs` is sent **first**, while the 3D run stays paused and the dialog stays open
  (both buttons disabled while the request is pending).
  - **201** → only now the 3D run ends as on "Kết thúc lượt" (AC-6.3: its result is written to the outbox and submitted,
    xu and bonus kept, credited per AC-7.1), then S23 opens Chế độ đơn giản with the run just started (AC-12.7).
  - **429** → the AC-7.10 message is shown **inside `SlowDeviceDialog`**; the 3D run is untouched (still paused, nothing
    ended or submitted — spec §8 "lượt đang chơi không bị ảnh hưởng"); the HV can still choose "Tiếp tục chơi" (resume
    with 3-2-1 per AC-6.2, no second prompt in that run) or try the switch again later.
  - **Any other failure** (no response, 5xx, 409 `NOT_ENOUGH_WORDS`) → likewise nothing ends: the dialog stays with both
    choices and the 3D run paused (the start simply did not happen, as on S22).
- **Engine** (`features/game/engine/`, pure TS, no three): `rng.ts` (mulberry32 from the server seed), `track.ts` (rows:
  coin lines ≤ 2 per active second at any speed, obstacles `low` (jump) / `high` (slide) / `block` (change lane) with ≥ 1
  passable lane per row and spacing ≥ 0.8 s of reaction at current speed, empty band 2 s before → 1 s after gates),
  `engine.ts` (`step(dtMs, input)`: speed `8 m/s × min(2, 1 + t/180 s)`, lanes, jump arc 0.6 s, slide 0.7 s, box overlap,
  3 lives, 2 s grace **for obstacle collisions only** — passing a wrong gate always costs 1 life, also inside that grace,
  and neither starts nor extends it (AC-5.4 as reworded by V26-31, analysis F16); question clock on active time: banner
  10 s / 20 s after answer, gates 5 s after banner), exposing a plain `GameState`. `RunPage` publishes it to the HUD and to `data-game-state` on the stage host (≤ 10 Hz).
- **runner-scene.ts** (lazy): one `buildFigure(…, { pose: 'run' })` of the HV's figure (`drawableOf(code)`), pooled track
  tiles, `InstancedMesh` coins, obstacle meshes, gate arches that turn green / red (AC-5.3, AC-5.4), blob shadow, fog,
  `setPixelRatio(min(dpr, 1.5))`, no shadow maps. `frame-watchdog.ts`: raw frame deltas, < 20 fps for 5 s → pause +
  `SlowDeviceDialog` once per run (AC-12.7). The simulation clamps its step to 50 ms.
- **Audio** (`audio.ts`): one `HTMLAudioElement` primed on the "Chơi" tap; play once at banner, "Nghe lại"; preload the
  next listening word when the previous question is answered; not `canplaythrough` within 2 s, or `play()` refused → swap
  to "Nghĩa → Chữ Hán" before the gates (AC-5.5, AC-5.6); sound toggle off → upcoming listening questions are shown as
  meaning questions (same options — AC-3.5).
- **Outbox** (`outbox.ts`): on run end the result is written to `localStorage` (`sat.game.outbox.<userId>`) **before**
  sending; resent on `online`, every 15 s while entries exist, and at HV app start (`StudentShell` starts it); entries
  older than 24 h after the run end are dropped (AC-7.7, NFR-4); a result the server receives more than 25 h after the
  run started gets 422 `tooLate` and is dropped below (AC-7.11). **Per response (analysis F03):**
  - **2xx** → drop the entry; the result panel (if open) shows the outcome.
  - **No response / network error, 5xx, 408, 429** → keep and retry; the panel shows "Chưa lưu được kết quả. Đang thử
    lại…" + "Thử lại" (AC-7.7).
  - **401, 403** → keep (the session expired or the Origin was not accepted; the entry is resent once that HV is signed
    in again — dropping it would lose a valid credit).
  - **Any other 4xx** (400, 404, 409, 422) → drop the entry; the panel shows "Không ghi nhận được kết quả lượt chơi này."
    (AC-7.6, AC-7.9, AC-7.11) — the result can never be accepted, retrying would not change that.
- **S24** (`StorePage`): `GET /api/store`; `Tabs` Nón · Áo · Quần / Váy · Bộ trang phục · Phụ kiện · Giày dép; tiles
  (`ItemArt` from 011, name, "{p} xu" or "Đã sở hữu", "Cao cấp"); `ItemDetail` (`BottomSheet` on phones, `Dialog` ≥ 1024 px)
  with `ChibiStage` try-on using 011's `wear()` (AC-9.3, AC-9.4 — never saved), buy button / "Cần thêm {p − n} xu" + "Chơi
  ngay" / "Đã sở hữu" + "Mặc trong Nhân vật của tôi"; `ConfirmDialog` "Mua {tên món}?"; one `requestId` per open confirm
  dialog, reused on retry (AC-10.8). "Mặc ngay" / "Mặc trong Nhân vật của tôi" → `WARDROBE_PATH` from `@sat/shared`
  (`/hv/ho-so?hop=nhan-vat`, AC-10.3).
- **`ChibiStage`** (`features/chibi/ChibiStage.tsx`, 017): a small lazy host of the existing `preview-scene.ts` for S22
  (idle) and S24 (try-on) — still under reduced motion, hidden with a text fallback without WebGL, alt text from
  `describeFigure`. 011 does **not** use it: 011 keeps its reworked `FigurePreview` (drag / rotate, `data-figure*` for QA).
  The two share the scene module; the ~30 lines of mount / fallback logic are duplicated on purpose to keep the 011 ↔ 017
  build order independent (analysis F10). Merging them is a later refactor, not part of either plan.
- **T28** (`PricesPage`): `GET /api/store/prices`; one table in tab order; per-row **`<input type="text"
  inputMode="numeric">`** — a text input, so "abc", "12,5" or an empty value stay in the field exactly as typed and get the
  AC-14.5 message (a `type="number"` input would silently drop them — analysis F21); the value is parsed with
  `/^\d+$/` + range 10–100,000 on "Lưu"; client-side validation with the AC-14.5 message, "Chưa lưu" label, "Lưu", "Khôi phục giá mặc định" + `ConfirmDialog`;
  409 → AC-14.6 message with `formatVnTime(updatedAt)` + "Tải lại"; `useBlocker` + `ConfirmDialog` for unsaved rows
  (AC-15.4). Rendered with `LibraryNav` (§4.4).
- Stores (Zustand, explicit `status`): `game-store.ts` (home, history), `run-store.ts` (current run, phase, outcome),
  `store-store.ts` (catalogue, purchase), `prices-store.ts` (rows, drafts, per-row save status).

### 4.3 Ownership split with 011 (and the shared catalogue)

| Concern | Owner | Interface |
|---------|-------|-----------|
| Figure catalogue: option ids + labels, skin tones, "Bộ trang phục" group + colour, new hat / accessories, basic outfit, wearing rules (`wear()`), figure schema, compact code v2 with legacy decode, `describeFigure` — `packages/shared/src/chibi.ts` | **011 rework** (foundation task, test-first) | 017 imports ids, `wear`, `drawableOf`, labels |
| Drawing those items, skin and outfits in `features/chibi/figure.ts`; item pictures `features/chibi/ItemArt.tsx` (used by 011 modal, S24, T28) | **011 rework** | 017 imports `buildFigure`, `ItemArt` |
| `run` pose branch in `figure.ts`; `features/chibi/ChibiStage.tsx` (lazy stage for S22 / S24 only) | **017** (after 011's figure.ts task) | not used by 011 — 011 keeps `FigurePreview` (§4.2 `ChibiStage`, analysis F10) |
| Store catalogue: the 28 items in catalogue order, tier, default prices, tabs, `wornPurchasables(figure)`, store / game DTOs, messages, error codes, **link constants `STORE_PATH`, `WARDROBE_QUERY`, `WARDROBE_PATH`** — `packages/shared/src/store.ts`, `game.ts` | **017** (foundation, test-first) | 011 imports `STORE_ITEMS` order + tier (AC-16.12), `wornPurchasables` (AC-17.4, AC-19.1) and the two links ("Đến Cửa hàng", the `?hop=nhan-vat` modal state) |
| Wallet, ledger, runs, prices, ownership data and rules; S22–S24, T28 | **017** | — |
| "Nhân vật của tôi" modal, display-only S10, skin colour choice, outfit wearing UI, ownership check on save, conversion-gift migration (AC-19.1), opening the modal from `?hop=nhan-vat` (AC-16.19) — the query is **kept while the modal is open and removed when it closes** (Back closes the modal, 011 AC-17.6) | **011 rework** | calls 017's `OwnedItems.list / ownedIds / grantConversion` (contracts/ports.ts §2) |
| `FIGURE_CONVERSION` token file `apps/api/src/modules/game/figure-conversion.port.ts` (`Symbol` + `FigureConversionApi`, no logic) | **017**, created with `GameWalletModule` part 2 (step (3) below — analysis F25) | 011 imports the token; 017's `StoreService` injects it later |
| `FIGURE_CONVERSION` binding (`ensureConverted(workspaceId, userId)` → 011's `FigureConversion`, provided in 011's global `ProfileFiguresModule`) | **011 rework** (one provider line in its conversion task) | 017's `StoreService` calls it, `@Optional()` (contracts/ports.ts §5) — the Store API task only injects and calls it |
| 008 S09 drawing skin / outfit / premium items | via 011's `figure.ts` change | none in 017 |

**Order of work** (task-planner): (1) 011 `chibi.ts` v2 → (2) 017 `store.ts` + `game.ts` → (3) 017 `GameWalletModule`
(`OwnedItems`, `GamePurge`, **and the `FIGURE_CONVERSION` token file** `figure-conversion.port.ts` — token + interface
only, created in `GameWalletModule` part 2 so that 011's conversion task never waits for 017's run or Store API; analysis
F25 / 011 N4) → (4) 011 modal + save check + gifts → (5) 017 rest (the Store API task injects the token `@Optional()` and
calls it; it does not create the file). 011's `figure.ts` drawing and `ItemArt`
need **only step (1)** and may run in parallel with steps (2) – (3) (011 analysis F7b); 017's `ChibiStage`, `run` pose and
S24 tiles wait for them. Neither module edits the other's files except: 017 adds the `run` pose to `figure.ts` (one
additive branch) and one line in 003's `class-links.ts` (purge chain); 011 binds 017's `FIGURE_CONVERSION` token in its
own module file.

**Store vs. conversion gift (analysis F17 — decided: thin optional port).** 011's boot batch (ADR-0012) grants the gift
before the API listens, and 011's safety net covers 011's own routes — but a row whose batch step failed would let S24
offer (and sell) an item the HV already wears until the next boot or S10 visit. Instead of accepting that window, 017
declares `FIGURE_CONVERSION` (contracts/ports.ts §5) and `StoreService` calls `ensureConverted` at the start of `GET
/api/store` and `POST /api/store/purchases`. It is injected `@Optional()`, so 017 builds, runs and is QA'd before 011
binds it (the call is skipped), and the cost after conversion is one indexed `findOne`. Rejected alternative: record
the residual risk in ADR-0012 — simpler on paper but leaves a spec gap (011 AC-19.1) on an error path that a one-method
port closes.

### 4.4 Modules not built yet (016, 012)

- **016 vocabulary** — 017 declares `SELF_STUDY_VOCABULARY` (`publishedCounts`, `sample` — contracts/ports.ts). Until 016
  binds it: production = `EmptyVocabulary` (every level "Chưa đủ từ", AC-2.5 message — the game is visible but not
  playable); dev / test = `DevVocabulary` over `dev_self_study_vocab` (`POST /api/dev/game/vocabulary`, built-in sample
  preset, optional synthetic tone as pronunciation; the API seed fills the preset for the seed workspace). This is the
  existing pattern for unbuilt upstream modules (003's `DevClassExams`). 016's plan binds the real reader and keeps or drops
  the stand-in.
- **016 "Kho tự học" nav** — 016 AC-1.1 already lists the sixth entry "Giá Cửa hàng" (T28, module 017) after "Chữ Hán &
  bộ thủ" (V26-29; analysis F06). 017 creates `features/library/LibraryNav.tsx` with exactly those six entries and renders
  it on T28; 016 renders the same component on T23–T27. Until 016 builds T23–T27 the other five entries lead to their
  placeholder pages, so the AC-14.1 path "from the Kho tự học navigation to T28" is verified only once 016 is built.
- **001** — unchanged (V26-29): 017's own ACs cover routing (AC-1.3, AC-1.4, AC-15.5) and its purge (AC-11.5) on top of
  001's general rules; no 001 task.
- **012 S13 card** — 012 owns S13 and already specifies the card (012 AC-2.1, AC-2.4, AC-2.8, AC-2.9); 017 exports the text
  `GAME_MESSAGES.card` (`"Trò chơi"`, `"Chạy cùng nhân vật của bạn, trả lời tiếng Trung, nhận xu."`). AC-1.1 / AC-1.5 can
  be verified only once 012 renders S13.
- **Release order (spec §10, V26-31; analysis F04).** 011 + 017 are built and QA'd first, on the dev / test stand-in
  vocabulary. In `test-cases.md` the cases of **AC-1.1, AC-1.5** (S13 card — 012) and the **T23–T27 entry of AC-14.1**
  (016 navigation) are written now and marked "chờ 012" / "chờ 016"; every other AC — including the T28 page content of
  AC-14.1, reached by its direct path — is verified by `/test-module 017` now. 017 moves to `verified` and to production
  only after 012 and 016 are built and those marked cases pass (Constitution II / III: `sdd trace` shows no gap only then).
  Until then production would show the AC-2.5 message (no vocabulary) and HV have no S13 entry — so 017 is not deployed
  before 012 + 016. The order is recorded in `progress.md` (Handoff) and was decided in `docs/steering/decisions.md`
  V26-31.

### File Structure Plan

```text
# Foundation (test-first)
+ packages/shared/src/game.ts                 # GAME_RULES, run / answer / simple-question DTO schemas (loose numeric bounds — F03),
                                              #   GAME_MESSAGES, GAME_ERROR_CODES, vnDayKey, runEarnings, capCredit, maxQuestions3d /
                                              #   maxCoins / maxDistance; server-only (pure, Mongoose-free WalletState): checkRunPlausibility,
                                              #   isTooFast, applyRunStart / applyRunCredit / applyPurchase / applyConversionGifts / pruneOpenRuns
+ packages/shared/src/game.test.ts            # rules, cap across days, plausibility table (incl. tooFast, modeMismatch, tooLong, tooManyQuestions),
                                              #   isTooFast boundary (1,499 / 1,500 ms), transition invariants (property-style loops incl. replayed
                                              #   and interleaved settlements, hourly start limit, openRuns pruning)
+ packages/shared/src/store.ts                # STORE_ITEMS (28, catalogue order), STORE_TABS, tiers, default prices, storeItem, itemName,
                                              #   wornPurchasables, price/catalogue/purchase schemas, STORE_MESSAGES, STORE_ERROR_CODES,
                                              #   STORE_PATH / WARDROBE_QUERY / WARDROBE_PATH (the one definition 011 and 017 use)
+ packages/shared/src/store.test.ts           # cross-check with chibi.ts, counts/sums, order, price range, link constants
~ packages/shared/src/index.ts                # export game.js, store.js
+ apps/api/src/common/persistence/cas.ts      # casUpdate(store, filter, transition, { attempts }) — version-guarded read-modify-write + jittered retry
+ apps/api/src/common/persistence/cas.test.ts # 50 parallel transitions on one doc → no lost update; exhaustion → error
~ apps/web/src/app/screens.ts                 # S22, S23, S24 (selfStudy), T28 (gv)
~ apps/web/src/app/routes.test.tsx            # GV on S22/S23/S24 → A05; HV on T28 → S01; signed-out → A01 with returnTo;
                                              #   S24.path === STORE_PATH, S10.path + '?' + WARDROBE_QUERY === WARDROBE_PATH
~ apps/web/src/app/screen-pages.ts            # S22–S24, T28 → feature pages
~ apps/web/src/layouts/StudentShell.tsx       # start the game result outbox (lazy import) once per HV session
~ apps/web/src/layouts/StudentShell.test.tsx  # outbox started for HV shell (stubbed import)

# API module 017
+ apps/api/src/modules/game/wallet.module.ts      # @Global GameWalletModule: 4 models, WalletService, OwnedItems, GamePurge (exports)
+ apps/api/src/modules/game/wallet.model.ts       # game_wallets, coin_transactions schemas + indexes
+ apps/api/src/modules/game/wallet.service.ts     # summary, credit, purchase, history (+ outbox flush) via casUpdate + shared transitions
+ apps/api/src/modules/game/owned-items.ts        # OwnedItems (list, ownedIds, grantConversion) — 011's interface
+ apps/api/src/modules/game/game-purge.ts         # GamePurge.purge(ws, userId) — AC-11.5
+ apps/api/src/modules/game/runs.model.ts         # game_runs schema + indexes
+ apps/api/src/modules/game/runs.service.ts       # settleStuck, start (wallet start write, deck, mode-shaped questions), simple answers
                                              #   (grade, server time, tooFast), result (status table, plausibility, accept → settling, settle)
+ apps/api/src/modules/game/deck.ts               # question deck from sampled words (types, distractors, no-repeat cycles), crypto.randomInt
+ apps/api/src/modules/game/vocabulary.port.ts    # SELF_STUDY_VOCABULARY token, GameWord, EmptyVocabulary, DevVocabulary
+ apps/api/src/modules/game/figure-conversion.port.ts # FIGURE_CONVERSION token + FigureConversionApi, no logic — created with
                                              #   GameWalletModule part 2 (§4.3 step 3); bound by 011, injected @Optional() by StoreService
+ apps/api/src/modules/game/prices.model.ts       # store_prices schema + unique index
+ apps/api/src/modules/game/prices.service.ts     # list rows, effective price, save (version / create), restore
+ apps/api/src/modules/game/store.service.ts      # catalogue for HV, purchase orchestration (conversion → requestId replay → price → wallet)
+ apps/api/src/modules/game/game.controller.ts    # @Roles('HV') GET /game, POST /game/runs, POST /game/runs/:runId/answers,
                                              #   POST /game/runs/:runId/result, GET /game/transactions
+ apps/api/src/modules/game/store.controller.ts   # @Roles('HV') GET /store, POST /store/purchases
+ apps/api/src/modules/game/prices.controller.ts  # @Roles('GV') GET /store/prices, PUT /store/prices/:itemId, POST …/:itemId/restore
+ apps/api/src/modules/game/game-dev.controller.ts # dev/test only: POST /dev/game/vocabulary, POST /dev/game/wallet
+ apps/api/src/modules/game/game.module.ts        # GameModule.forRoot({ devHelpers })
~ apps/api/src/app.module.ts                      # register GameWalletModule + GameModule.forRoot
~ apps/api/src/modules/classes/class-links.ts     # onStudentDeleted → GamePurge.purge (next to ProfilePurge)
~ apps/api/src/seed.ts                            # dev seed: stand-in vocabulary preset for the seed workspace

# Web module 017
~ apps/web/src/features/chibi/figure.ts           # ChibiPose 'run' (leg / arm swing); after 011's catalogue drawing task
+ apps/web/src/features/chibi/ChibiStage.tsx      # lazy preview-scene host: still under reduced motion, hidden / fallback without WebGL, alt text
+ apps/web/src/features/game/GamePage.tsx         # S22
+ apps/web/src/features/game/HowToPlayDialog.tsx  # "Cách chơi"
+ apps/web/src/features/game/CoinHistorySheet.tsx # "Lịch sử xu"
+ apps/web/src/features/game/game-store.ts        # home + history (Zustand)
+ apps/web/src/features/game/RunPage.tsx          # S23: mode switch, focus mode, pause, blocker, result
+ apps/web/src/features/game/Run3d.tsx            # mounts runner-scene, input, watchdog, data-game-state
+ apps/web/src/features/game/RunHud.tsx           # lives, coins, distance, banner, "Tạm dừng", live region
+ apps/web/src/features/game/GateLabels.tsx       # HTML answer labels anchored to gates
+ apps/web/src/features/game/PausePanel.tsx       # "Tạm dừng": Tiếp tục / Kết thúc lượt / Âm thanh
+ apps/web/src/features/game/SlowDeviceDialog.tsx # AC-12.7
+ apps/web/src/features/game/SimpleRun.tsx        # Chế độ đơn giản: server-graded answers, "Thử lại" (AC-12.9)
+ apps/web/src/features/game/ResultPanel.tsx      # "Kết thúc lượt"
+ apps/web/src/features/game/WordReview.tsx       # "Ôn lại từ trong lượt"
+ apps/web/src/features/game/run-store.ts         # current run, phase, submit, outcome (Zustand)
+ apps/web/src/features/game/outbox.ts            # localStorage result queue, retry, 24 h expiry
+ apps/web/src/features/game/audio.ts             # pronunciation player, preload, fallback signal
+ apps/web/src/features/game/input.ts             # swipe + keyboard → engine input
+ apps/web/src/features/game/frame-watchdog.ts    # < 20 fps for 5 s
+ apps/web/src/features/game/runner-scene.ts      # three scene (lazy chunk)
+ apps/web/src/features/game/engine/rng.ts        # seeded PRNG
+ apps/web/src/features/game/engine/track.ts      # rows of coins / obstacles / gates
+ apps/web/src/features/game/engine/engine.ts     # step(), GameState, collisions, question clock
+ apps/web/src/features/game/game.css
+ apps/web/src/features/store/StorePage.tsx       # S24
+ apps/web/src/features/store/ItemTile.tsx
+ apps/web/src/features/store/ItemDetail.tsx      # try-on + buy states
+ apps/web/src/features/store/store-store.ts      # catalogue + purchase (Zustand)
+ apps/web/src/features/store/PricesPage.tsx      # T28
+ apps/web/src/features/store/prices-store.ts     # rows, drafts, per-row status (Zustand)
+ apps/web/src/features/store/store.css
+ apps/web/src/features/library/LibraryNav.tsx    # Kho tự học nav (016 AC-1.1 + T28); 016 reuses
+ apps/web/src/features/library/library.css

# QA tooling (committed, no dependency)
+ specs/017-chibi-runner-game-coins-store/testing/load/nfr10-load.mjs  # NFR-10 load script (Node fetch + /api/dev/session), §7

# Docs (architect, done with this plan)
~ docs/steering/tech.md, docs/adr/README.md; + docs/adr/0009-…, 0010-…
```

## 5. Data Model

See [data-model.md](data-model.md): `game_wallets` (balance, `days`, `best`, `lastLevel`, `owned`, `startTimes`,
`openRuns`, `recent`, `pending`, `version`), `coin_transactions` (append-only, deterministic ids), `game_runs` (deck
snapshot, simple-mode `answers` with server receive times, status machine `active → settling → ended` / `rejected` /
`abandoned`, accepted result, credit), `store_prices` (`price` null = follow default, `version`), dev-only
`dev_self_study_vocab`. Catalogue ids and default prices: data-model §1. Why a credit is neither doubled nor lost:
data-model §3. All new; no migration of existing data.

## 6. Interfaces & Contracts

- HTTP: [contracts/game-api.openapi.yaml](contracts/game-api.openapi.yaml) — `GET /api/game`, `POST /api/game/runs`,
  `POST /api/game/runs/{runId}/answers` (Chế độ đơn giản), `POST /api/game/runs/{runId}/result`,
  `GET /api/game/transactions`, `GET /api/store`, `POST /api/store/purchases`, `GET /api/store/prices`,
  `PUT /api/store/prices/{itemId}`, `POST /api/store/prices/{itemId}/restore`; dev-only `POST /api/dev/game/vocabulary`,
  `POST /api/dev/game/wallet`. Zod schemas in `@sat/shared` `game.ts` / `store.ts` are the executable source of those
  shapes (`.strict()` bodies). Numeric bounds of the result body are deliberately loose (non-negative safe integers, ≤ 1,000
  answers) so that rule violations reach the plausibility check and get 422 with a logged reason (analysis F03); only
  structurally impossible bodies get 400.
- Module ports: [contracts/ports.ts](contracts/ports.ts) — `SELF_STUDY_VOCABULARY` (016 → 017), `OwnedItems` (017 → 011),
  `GamePurge` (017 → 003 purge chain), `FIGURE_CONVERSION` (011 → 017, optional), web links `STORE_PATH` / `WARDROBE_PATH`
  (defined once in `@sat/shared` `store.ts`).
- Error codes (`GAME_ERROR_CODES` / `STORE_ERROR_CODES`): `NOT_ENOUGH_WORDS` 409, `RUN_REJECTED` 422 (+`details.reason`),
  `INSUFFICIENT_COINS` 409 (+`details.balance`), `ALREADY_OWNED` 409, `PRICE_CHANGED` 409 (+`details.price`); plus
  `VALIDATION_ERROR` 400, `NOT_FOUND` 404, `CONFLICT` 409, `RATE_LIMITED` 429 (AC-7.10 message), `INTERNAL` 503 (CAS
  exhausted) / 500.
- Messages: every user-visible string of the spec lives once in `GAME_MESSAGES` / `STORE_MESSAGES` (exact spec wording,
  `{n}` placeholders filled with `formatNumber`; "−{p} xu" uses U+2212 as in AC-8.4).

## 7. Requirement Coverage

Test level: **QA-E2E** = UI test case run by QA with Playwright MCP (saved script); **QA-API** = API test case (Playwright
request); **Unit** = foundation Vitest (`@sat/shared`, `common/`, `app/`, `layouts/`).

| REQ | Approach | Components | Test level(s) |
|-----|----------|------------|---------------|
| REQ-1 Access & entry (AC-1.1 – AC-1.5) | `selfStudy` area for S22–S24 (GV → A05, signed-out → A01 + `returnTo`); S23 without a run → S22; `@Roles('HV')` on every game/store route (GV → same 404); card text exported for 012's S13 | `screens.ts`, `RunPage`, controllers, `GAME_MESSAGES.card` | Unit (routes) + QA-E2E + QA-API (GV → 404); AC-1.1/1.5 after 012 builds S13 |
| REQ-2 Game home S22 (AC-2.1 – AC-2.6) | One `GET /api/game` (wallet, 7 levels with counts, `lastLevel`, figure code); `ChibiStage` idle; "Chưa đủ từ"; how-to auto once per device; load error → retry, no zeros, Chơi disabled | `GamePage`, `game-store`, `RunsService.home`, vocabulary port | QA-E2E (dev stand-in vocabulary, dev wallet helper) |
| REQ-3 Chinese content (AC-3.1 – AC-3.6) | Server deck from `sample()` of published words: first meaning, latest content; 3 types; 3 options with distinct Chữ Hán + pinyin (case-insensitive); no repeat per cycle; listening only with sound + audio; deck snapshot stored in the run | `deck.ts`, `vocabulary.port.ts`, `runs.model.ts`, `audio.ts` | QA-API (deck shape / distinctness / no-repeat on a 10-word level) + QA-E2E (edit word mid-run via stand-in → unchanged) |
| REQ-4 3D run (AC-4.1 – AC-4.7) | Focus mode, countdown, `buildFigure` run pose with the HV's saved / default figure; engine: lanes, jump, slide, edge lanes, rows with ≥ 1 way through, speed ramp ≤ 2×, coins +1, hit −1 life + 2 s grace, 0 lives → end | `RunPage`, `Run3d`, `engine/*`, `runner-scene.ts`, `figure.ts` | QA-E2E with `page.clock` + keyboard, reading `data-game-state` and HUD text |
| REQ-5 Questions in the run (AC-5.1 – AC-5.6) | Question clock on active time (10 s / 20 s / +5 s gates); empty band −2 s…+1 s; pass gate → green "Đúng! +5 xu" or red, −1 life **always, also inside the 2 s collision grace** (AC-5.4), answer line 3 s; listening plays once + "Nghe lại"; 2 s load timeout → meaning variant | `engine.ts`, `track.ts`, `GateLabels`, `RunHud`, `audio.ts` | QA-E2E (fake clock; network delay on audio via route interception for AC-5.6) |
| REQ-6 Pause, end, result (AC-6.1 – AC-6.7) | Pause on button / Esc / P / back (`useBlocker`) / hidden / blur; resume with 3-2-1; end keeps xu; result panel from server outcome; "Chơi lại" / "Về Trò chơi" / "Cửa hàng"; word review (wrong first); closed tab → never submitted → abandoned | `PausePanel`, `ResultPanel`, `WordReview`, `run-store`, `settleStuck` in `RunsService` | QA-E2E + QA-API (abandoned run cannot be credited more than 25 h after its start, via dev clock) |
| REQ-7 Earning xu (AC-7.1 – AC-7.11) | Accept (`active → settling`, first submission wins) then settle: `applyRunCredit` removes the run from `openRuns` in the credit write (exactly once, never lost; repeatable via same `submissionId` and `settleStuck`), cap 300 per VN day of the clamped end, capped message, cap-reached line on S22; plausibility rules with logged reasons (questions issued, ≤ 1 answer each, ≤ 2 coins/s active, ≤ 60 min, distance profile, active time ≤ time since start, received ≤ 25 h after the server start — AC-7.11), loose schema so > 60 min / too many answers reach them (422); simple mode: server-timed answers, any `tooFast` (< 1,5 s) → result refused at the end (AC-7.9); outbox with 24 h retry and per-status rules; exact hourly start limit in the wallet start write, 429 → AC-7.10 message on the open screen; no other xu path (no endpoint, dev helpers absent in production) | `game.ts` rules + transitions, `runs.service.ts`, `wallet.service.ts`, `outbox.ts`, `ResultPanel`, `SimpleRun`, `GamePage` | Unit (cap, plausibility, `isTooFast` 1,499 / 1,500 ms, transitions incl. repeated / interleaved settlements, hourly limit) + QA-API (anti-cheat suite NFR-5 incl. two answers < 1,5 s apart and a simple body with answers; settling-run replay after a forced settle failure is not reachable by QA — covered by the unit transitions; 121st start → 429; midnight via dev clock; AC-7.11: result received at start + 25 h → credited, at start + 25 h + 1 min → 422 `tooLate` with the AC-7.6 / AC-7.11 message) + QA-E2E (offline: `context.setOffline`, reload within 24 h; AC-7.10 message on S22 / "Chơi lại" / inside the slow-device dialog with the 3D run still paused) |
| REQ-8 Wallet & history (AC-8.1 – AC-8.5) | Lazy wallet at 0; `formatNumber` everywhere; responses carry the new wallet; fresh fetch on every open; history = flush outbox → 100 newest with label, signed amount, balance after; empty text | `wallet.service.ts`, `CoinHistorySheet`, `GamePage`, `StorePage`, `ResultPanel` | QA-E2E + QA-API |
| REQ-9 Store S24 (AC-9.1 – AC-9.6) | Tabs in fixed order, tiles in `STORE_ITEMS` order (premium last, "Cao cấp"), workspace prices, "Đã sở hữu" (worn pre-V26-25 items already owned via `FIGURE_CONVERSION` when bound); detail with try-on via `wear()` on `ChibiStage` (outfit replaces top + bottom), never saved; load error → retry, buying disabled | `StorePage`, `ItemTile`, `ItemDetail`, `store-store`, `StoreService`, `ItemArt` (011) | Unit (catalogue order / tier) + QA-E2E (incl. a legacy figure via 011's dev helpers → its worn items show "Đã sở hữu", once 011 binds the port) |
| REQ-10 Buying (AC-10.1 – AC-10.9) | Confirm dialog; `applyPurchase` in one CAS write (debit + own + ledger); "Đã mua {tên món}." + "Mặc ngay" → `WARDROBE_PATH`; "Cần thêm … xu" + "Chơi ngay"; 409 codes → exact messages + refreshed balance / price; `requestId` idempotency, replay answered before the price check; worn pre-V26-25 items converted first (`FIGURE_CONVERSION`, when bound); network / 503 → "Chưa mua được…" with state unchanged | `ItemDetail`, `store.service.ts`, `wallet.service.ts`, `game.ts` transitions | Unit (transition invariants) + QA-API (two-device race, 50 parallel buys — NFR-4) + QA-E2E |
| REQ-11 Owned items (AC-11.1 – AC-11.5) | Owned entries in the wallet, permanent, independent of 011 reset and classes; `OwnedItems` for 011 (list in catalogue order, ownedIds, gifts); no refund / transfer endpoint; locked HV untouched; deletion → `GamePurge` via 003's `onStudentDeleted` | `owned-items.ts`, `game-purge.ts`, `class-links.ts` | QA-E2E (011 modal shows the bought item) + QA-API (purge after GV deletes HV; locked keeps data) |
| REQ-12 Simple mode & fallback (AC-12.1 – AC-12.9) | `SimpleRun`: 10 server questions **without answer key** (`SimpleQuestion`), buttons, "Câu {i}/10", each answer graded by `POST …/answers` (correct index + word only in the reply), feedback, "Câu tiếp" / "Xem kết quả", keyboard + SR, `lang` on Chinese; lost connection while grading → question kept, nothing marked, "Chưa gửi được câu trả lời. Vui lòng thử lại." + "Thử lại" resending the same answer; result without distance / coins / record, counted from server-graded answers only; no WebGL → Chơi disabled + message, figure hidden; reduced motion → note line, Chơi allowed; watchdog → pause + dialog | `SimpleRun`, `runs.service.ts` (answers), `GamePage`, `ChibiStage`, `frame-watchdog.ts`, `SlowDeviceDialog` | QA-API (start response of a simple run contains no `correct` / `word`; answers graded server-side; a simple result body with answers → 422) + QA-E2E (`page.route` abort of one `…/answers` call → AC-12.9 then "Thử lại" succeeds; WebGL disabled via launch flag / `getContext` stub; `emulateMedia({ reducedMotion })`; watchdog via `fastForward(200)` loop) |
| REQ-13 Privacy & isolation (AC-13.1 – AC-13.5) | Only own data: all game/store routes key on the session `userId`; run ids `scoped` + `userId` → one 404; no game field in any 008 / 011 / GV response; class membership never consulted | controllers, services, `scoped()` | QA-API (cross-HV, cross-workspace, malformed ids → identical 404; NFR-8 field scan) + QA-E2E (HV without class plays) |
| REQ-14 GV sets prices T28 (AC-14.1 – AC-14.6) | `LibraryNav` entry; table of 28 rows; dirty → "Chưa lưu" + "Lưu"; 10–100,000 integer (client + Zod); save → toast "Đã lưu giá …"; version conflict → AC-14.6 + "Tải lại" | `PricesPage`, `prices-store`, `PricesController`, `PricesService`, `LibraryNav` | QA-E2E (two tabs) + QA-API |
| REQ-15 Restore, limits, access (AC-15.1 – AC-15.6) | Restore with confirm → `price: null`; restore disabled when not custom; no other GV write exists; unsaved-leave prompt via `useBlocker`; HV / signed-out routing by area; HV on price API → 404, unknown item → 404 | `PricesPage`, `PricesController`, routes | Unit (routes) + QA-E2E + QA-API |
| REQ-16 Workspace prices for HV (AC-16.1 – AC-16.3) | Effective price = workspace row ?? default on S24 / detail / confirm and at purchase; price change never touches wallets; stale confirm → `PRICE_CHANGED` → message + tile / detail updated to `details.price` | `StoreService`, `ItemDetail`, `store-store` | QA-E2E (GV changes price while HV has the confirm open) + QA-API (other workspace unchanged) |

### NFR mechanisms and measurement

| NFR | Mechanism | Measurement |
|-----|-----------|-------------|
| NFR-1 S22/S24 ≤ 2 s, 3D ≤ 3 s | One API call per screen; item pictures are inline SVG (`ItemArt`, no image requests); 3D in a lazy chunk mounted after the HTML; `ChibiStage` never blocks render | QA-E2E on Playwright Chromium, 360 px, network throttled to 10 Mbps / 40 ms (CDP), 20 loads: p95 of "all tiles visible" and "canvas has drawn" marks (`performance.mark` in pages) |
| NFR-2 Chơi → countdown ≤ 5 s / ≤ 2 s; ≤ 3 MB | Idle prefetch of `runner-scene` + three on S22; start request in parallel with chunk load; no assets besides audio per question | Build report gzip size of `figure` + `runner-scene` chunks (current `figure` chunk 136 KB gzip — research R3); QA timing on throttled profile with cold / warm cache; manual check on the reference device |
| NFR-3 ≥ 30 fps median, p5 ≥ 24, input ≤ 100 ms, audio ≤ 500 ms | Pixel ratio ≤ 1.5, instanced coins, pooled tiles, no shadow maps, fog, figure built once; input on `pointermove` / `keydown` applied on the next frame; audio preloaded ≥ 20 s ahead | Frame-time sampler in `Run3d` (`data-game-state.fps` with median / p5 over the run); 5-minute run on the reference Android device (manual, Chrome remote debugging) + Playwright with 4× CPU throttling as a CI proxy; input latency from `keydown` to state change |
| NFR-4 credited once within 30 s; 50 concurrent buys | ADR-0009 CAS + `openRuns` (credit removes the run in the same write) + ledger outbox; accepted results stay `settling` until settled (same `submissionId`, `settleStuck`); device outbox retries on `online` and every 15 s; idempotent submission / request ids | QA-API: offline 60 min (dev clock) then online → credited once ≤ 30 s; the same submission sent 5× in parallel → one credit; 50 parallel purchases → balance ≥ 0 and Σ debits = Σ owned purchase prices, both measured after the dev precondition's `setAt` (data-model §3, invariants 2 and 5). Unit: property loops with crashes injected between the wallet write and the run write |
| NFR-5 forged results rejected; 120 starts / h | Server grading + `checkRunPlausibility` (loose schema → 422 with reason); Chế độ đơn giản: no answer key on the device, per-answer server grading, `tooFast` < 1,5 s → result refused (AC-7.9, AC-12.8); purchase price / existence check; price Zod range; `@Roles` + session workspace; exact hourly limit in the wallet start write | QA-API anti-cheat suite (one case per listed forgery, incl. activeMs 3,600,001 → 422 `tooLong`, 145 answers → 422 `tooManyQuestions`, two simple answers < 1,5 s apart → 422 `tooFast` at the end, simple body with answers → 422 `modeMismatch`) asserting refusal, the logged reason and unchanged wallet / price; 121 starts within 60 min (parallel) → exactly the 121st is 429 |
| NFR-6 WCAG 2.1 AA, keyboard, SR, Chinese `lang` | UI kit components (roles, labels, focus rings); HUD / gates / feedback as text; canvas `aria-hidden`; `HanziText` / `PinyinText` | QA-E2E keyboard-only walkthrough of S22, S24, result, history, simple mode; axe-core scan via Playwright (`@axe-core/playwright` is **not** added — QA uses the MCP browser's accessibility snapshot + contrast check against tokens) |
| NFR-7 360–430 px / ≥ 1024 px, no h-scroll, 44 px targets, Hanzi ≥ 28 px, pinyin ≥ 18 px, labels not overlapping | CSS with tokens; gate labels clamped to lane thirds with min font sizes; `min-width/height: 44px` | QA-E2E at 360, 390, 430, 1024, 1920 px: `scrollWidth ≤ clientWidth`, element boxes and computed font sizes |
| NFR-8 privacy | Data keyed by session; no game fields outside 017 routes | QA-API: 2 HV with game data in 2 workspaces; scan every JSON response of S09, S10, S12, S22–S24, T01, T04, T11, T15, T23–T28 for game fields of another HV; GV on S22–S24 → A05 (100 %) |
| NFR-9 structured logs ≥ 90 days | Pino logs `game.run.start|start.rejected|end|rejected|replayed|settled|abandoned`, `game.answer`, `store.purchase|purchase.rejected`, `store.price.save|restore|rejected` with `itemId`, `amount`, `result`, `reason`; ids attached automatically, no names / emails. Durable trail also in `coin_transactions` and `game_runs` | QA reads the dev log output for each operation; retention ≥ 90 days is a hosting setting (ADR-0003, pending — same for every module) |
| NFR-10 1,000 players: start ≤ 1 s, credit ≤ 2 s, buy ≤ 1 s | Indexed queries only (`$sample` on the level, partial `{ workspaceId, userId, status }` index for `settleStuck`); the hourly limit lives in the wallet start write (no count query); single-document writes; no cross-HV contention | **Committed** load script `specs/017-chibi-runner-game-coins-store/testing/load/nfr10-load.mjs` (plain Node 24 `fetch`, no dependency; sessions via `POST /api/dev/session`, vocabulary via `POST /api/dev/game/vocabulary`): 1,000 virtual HV (300 in one workspace) × start + result + purchase; prints p95 per operation and exits non-zero when a target is missed. Run after a build against the hermetic server (`node tests/e2e/server.mjs`, default `http://127.0.0.1:4173`; the script sends the matching `Origin`) with `node specs/017-chibi-runner-game-coins-store/testing/load/nfr10-load.mjs --base http://127.0.0.1:4173 --users 1000 --same-workspace 300`; numbers into `verification.md` (analysis F20) |
| NFR-11 T28 ≤ 2 s, save ≤ 1 s, keyboard, no h-scroll | One GET, inline SVG pictures, per-row PUT | QA-E2E at 1280 px throttled; keyboard-only save / restore; 1024–1920 px scroll check |

## 8. Error Handling & Edge Cases

- **Error mapping (web):** 404 → A05 (`NotFoundPage`) on page loads; 409 / 422 codes → the exact spec message in place
  (AC-7.6, AC-7.9, AC-10.5 – AC-10.7, AC-14.6); 429 on a run start → AC-7.10's message on the open screen; network error or
  5xx → the spec's retry message (AC-2.6, AC-7.7, AC-9.5, AC-10.9, AC-12.9, AC-14 rows) with state unchanged; validation
  on T28 shown under the input (AC-14.5). The result outbox follows the per-status rules of §4.2 "Outbox".
- **Edge cases from spec §8** are covered by: 10 / 9 words (deck, AC-2.2), long meanings (CSS line clamp + full text in
  review), mid-run archive (deck snapshot), audio blocked (variant swap), background / call / lock (visibility pause),
  closed tab (abandon), 23:59:50 → 00:00:20 (end-day key from clamped `endedAt`), > 24 h offline (outbox expiry) and a result received > 25 h after the start (server
  `tooLate`, AC-7.11), two devices (shared cap in one wallet document), cap reached mid-run (AC-7.3 line), double tap / flaky network
  (`requestId`), balance changed elsewhere (`INSUFFICIENT_COINS` + refresh), price changed during confirm
  (`PRICE_CHANGED`), GV lowers / raises price (no wallet change), regular item priced above premium (tier and order from
  catalogue), 10 / 100,000 / 9 / 100,001 / 12,5 / "abc" / empty (Zod int 10–100,000; client message), two T28 tabs same
  item (version) / different items (per-item docs), price equal to default (`null`), new default in a later release (null
  rows follow it), HV / other GV on prices (404), locked / deleted HV, no 3D, slow device, reduced motion.
- **Interpretations (no requirement changed; recorded for the reviewer):**
  1. A resend of the **same submission** (`submissionId`) after an accepted credit is the AC-7.7 retry and returns the stored
     outcome (`replayed: true`, wallet unchanged); while the run is still `settling` the resend completes the settlement
     (credit at most once). Any **other** result for an already-accepted or no-longer-active run gets AC-7.6's refusal.
     QA's AC-7.6 "already credited" case uses a second, different submission.
  2. A run credited **0 xu** (cap reached, nothing earned) writes no "Lịch sử xu" row — a transaction is "một lần cộng hoặc
     trừ" (§7); the run itself is still recorded.
  3. "Kỷ lục mới!" shows when the distance exceeds the previous record, a missing record counting as 0 m.
  4. **Late results — now spec, AC-7.11 (V26-32; analysis F27).** A result the server receives **more than 25 h after
     the server started the run** is refused as `tooLate` (422, logged; the outbox drops it; "Không ghi nhận được kết quả
     lượt chơi này." on the "Kết thúc lượt" panel — the AC-7.6 outcome), also after a long pause and also when it arrives
     within AC-7.7's 24 h after the run ended; exactly 25 h is still checked as usual. Consistently, an `active` run with
     no result **more than** 25 h after its start becomes `abandoned`. A result accepted within the window is never
     dropped — it stays `settling` until credited, and its `openRuns` entry is safe from pruning (prune age 26 h,
     data-model §3). No server rule refers to "24 h after the end" any more; that limit belongs to the device outbox
     (AC-7.7).
  5. *(Superseded by AC-7.10, V26-31.)* The hourly start limit now has spec wording: the 121st start within 60 minutes is
     refused (429) and the HV stays on the open screen with exactly "Bạn đã bắt đầu quá nhiều lượt trong một giờ. Vui lòng
     thử lại sau." — also for "Chơi lại" and "Chuyển sang Chế độ đơn giản". For the slow-device switch the simple run is
     started **before** the 3D run is ended, so a 429 leaves the 3D run paused and untouched and the message appears in
     `SlowDeviceDialog`, where "Tiếp tục chơi" stays available (§4.2 "Slow-device switch", analysis F24).
  6. **Outbox per status (AC-7.6, AC-7.7):** 2xx → done; no response / 5xx / 408 / 429 → retry ("Đang thử lại…"); 401 /
     403 → keep for the HV's next signed-in session; any other 4xx → dropped, "Không ghi nhận được kết quả lượt chơi này."
     (§4.2 "Outbox"; analysis F03).
  7. **Simple-mode answer refused with a 4xx other than 401 / 403 / 408 / 429** (400, 404, 409, 422 — the run is no
     longer the caller's `active` simple run, e.g. abandoned after 25 h): the run cannot continue, so S23 ends it without
     submitting a result and shows "Không ghi nhận được kết quả lượt chơi này." — the nearest spec message (AC-7.6).
     AC-12.9's "Thử lại" covers connection / system errors: no response, 5xx, 408, 429 and 403 (Origin check — a system
     fault for the HV's own request). 401 goes to the global sign-in handler (A01); the unsubmitted run is abandoned
     (AC-6.7). Full table: §4.2 "Chế độ đơn giản" (analysis F29).
  8. **Wrong gate and the collision grace (AC-5.4, V26-31):** a wrong gate always costs 1 life, also inside the 2 s grace of
     AC-4.6; it neither starts nor extends that grace.
  9. **Simple-mode result body:** carries no answers (`answers: []`, `coins: 0`, `distance: null`); the server credits only
     its own graded answers (AC-12.8). A body with answers is a forgery per NFR-5 → 422 `modeMismatch`. A question whose
     answer was never accepted by the server (HV ended the run during "Thử lại") is not counted as asked.

## 9. Security & Privacy

- **AuthN/Z:** global `AuthGuard`; `@Roles('HV')` on game/store, `@Roles('GV')` on prices — wrong role → 404 (A05).
  Workspace and HV always from the session (`@CurrentUser`); no workspace or user id is accepted in any body.
- **Isolation (A01:2021 Broken Access Control):** `scoped()` on every query; runs additionally filtered by `userId`; a
  malformed path id → `notFound()`; identical 404 for missing / other HV / other workspace (AC-13.4, AC-15.6).
- **Input validation (A03 / A04):** `.strict()` Zod schemas from `@sat/shared` for every body / param; structural bounds
  only on the result body (non-negative safe integers, ≤ 1,000 answers — well inside the 100 kB body limit) so game-rule
  violations get a 422 with a logged reason rather than an anonymous 400; UUID ids; T28 price integer 10–100,000.
- **Integrity / anti-abuse (A04 Insecure Design):** server-held deck; 3D choices graded at the end, Chế độ đơn giản graded
  per answer with no answer key on the device and server-measured ≥ 1,5 s gaps (AC-7.9, AC-12.8); plausibility bounds incl.
  active time ≤ time since start; credit once (`openRuns`); idempotency keys; daily cap; exact hourly start limit;
  purchase price must equal the current workspace price; dev helpers
  (`/api/dev/game/*`) only registered with `devHelpers` (dev / test) — production has no way to add or move xu (AC-7.8,
  AC-11.3).
- **Data exposure:** responses carry only the caller's own wallet / runs / owned items; GV routes return catalogue and
  prices only (AC-15.3); figure code only of the caller.
- **Secrets / PII:** none introduced; logs carry ids, item ids and amounts only.
- **Dependencies:** none added (A06).

## 10. Observability & Operations

- **Logs** (Nest `Logger('game')`, `Logger('store')`; `requestId`, `userId`, `workspaceId` automatic): `game.run.start`
  `{ runId, mode, level }`, `game.run.start.rejected` `{ reason: 'rateLimited' | 'notEnoughWords' }`, `game.answer`
  `{ runId, i, correct, tooFast }`, `game.run.end` `{ runId, credited, raw, capped }`, `game.run.rejected` `{ runId,
  reason }` (incl. `tooLong`, `tooManyQuestions`, `tooFast`), `game.run.replayed`, `game.run.settled` `{ runId, by:
  'replay' | 'sweep' }`, `game.run.abandoned` `{ runId }`, `store.purchase` `{ itemId, price, balanceAfter }`,
  `store.purchase.rejected` `{ itemId, reason }`, `store.price.save|restore` `{ itemId, price }`, `store.price.rejected` `{ itemId, reason }`, `game.outbox.flush`
  `{ copied }`, `game.purge`. No names / e-mails (NFR-9).
- **Health:** no new deployable; `/api/health`, `/api/ready` unchanged.
- **Config:** none — rules are constants in `@sat/shared` (`GAME_RULES`); no env var, no feature flag.
- **Data growth:** a finished run keeps only its asked questions (~1–2 KB); the ledger grows by ≤ a few rows per HV per day.

## 11. Testing Strategy

- **Foundation (Vitest, written first, fail first):**
  - `game.test.ts`: `vnDayKey` at 16:59:59Z / 17:00:00Z; `capCredit` (0, partial, exact, beyond); `maxQuestions3d` (14 s →
    0, 15 s → 1, 40 s → 2, 60 min → 144); `isTooFast` (1,499 ms → true, 1,500 ms → false); `checkRunPlausibility` table
    (each NFR-5 forgery → its reason, incl. `tooLong` at 3,600,001 ms, `tooManyQuestions` at 145 answers, `tooFast`,
    `modeMismatch`, `endedInFuture`, `tooLate` at 25 h + 1 ms after the start and **not** at exactly 25 h (AC-7.11); valid 3D and
    simple runs → ok); request schemas accept 3,600,001 ms and 145 answers (they must reach plausibility) and refuse
    negative numbers and 1,001 answers; `applyRunStart` (120 starts in 60 min ok, 121st refused, the oldest leaving the
    window frees a slot); transitions as property-style loops over seeded random sequences of starts / credits (incl.
    the same run credited 2 – 5 times, interleaved with other runs, and "crashes" between the wallet write and the run
    write followed by a repeated settlement) / prunes / purchases / gifts: invariants of data-model §3 (balance ≥ 0,
    balance = Σ ledger, run credited exactly once, never lost while settling, day cap also for late settlements, item
    once, debits = owned purchase prices, `openRuns` size ≤ starts of the last 26 h + settling, and the boundary interleaving "accept ‖ prune" of data-model §3 never loses an accepted credit) — validates AC-7.1, AC-7.2,
    AC-7.5, AC-7.6, AC-7.9, AC-7.10, AC-8.1, AC-10.2, AC-10.8, NFR-4, NFR-5.
  - `game.test.ts`, **boundary interleaving "accept ‖ prune"** (analysis F26; pure helpers, no clock seam needed —
    times are inputs): a run started at `S` (`applyRunStart` with `startedAt = S`); a result checked at `a ∈ { S + 25 h −
    1 ms, S + 25 h }` passes `checkRunPlausibility` (and at `S + 25 h + 1 ms` gets `tooLate`); a concurrent `settleStuck`
    reads its clock `p` and `keep = ∅` **before** the acceptance (the run is still `active`), with `p ∈ { a, a + 59 min
    59.999 s }`; then `pruneOpenRuns(state, { cutoff: p − 26 h, keep: ∅ })`, then the acceptance's `applyRunCredit` →
    credited **exactly once** (the entry survived). Edge pins: `pruneOpenRuns` keeps an entry at exactly `startedAt =
    cutoff` and drops it 1 ms earlier; an entry 26 h + 1 ms old not in `keep` is dropped, one in `keep` is kept. The seeded
    property loop also interleaves prunes with acceptances under clock offsets `< 1 h` and asserts "never lost while
    settling" (data-model §3 invariant 3). `applyRunStart` pins that the pushed `openRuns.startedAt` and `startTimes`
    value both equal the input `startedAt` (precondition 1).
  - `store.test.ts`: 28 items, 21 / 7, sums 5,400 / 23,000, tab order, premium last per tab, every id drawable (exists in
    `chibi.ts`), every non-basic option priced, default prices in range, `STORE_PATH` / `WARDROBE_QUERY` / `WARDROBE_PATH`
    values — validates AC-9.1, AC-9.2, AC-9.6, AC-10.3, AC-14.2.
  - `cas.test.ts` (in-memory MongoDB): 50 concurrent increments through `casUpdate` → exact total; stale version retried;
    exhaustion error.
  - `routes.test.tsx`: S22 / S23 / S24 for GV → A05, signed-out → A01 with `returnTo`; T28 for HV → S01 — AC-1.3, AC-1.4,
    AC-15.5; `SCREENS` S24 path = `STORE_PATH`, S10 path + `?hop=nhan-vat` = `WARDROBE_PATH` — AC-10.3.
    `StudentShell.test.tsx`: outbox start invoked.
- **Module (QA, `/test-module 017`):** `/module 017` writes `test-cases.md` (≥ 1 E2E or API case per AC). Cases of AC-1.1,
  AC-1.5 and the T23–T27 entry of AC-14.1 are written now and marked "chờ 012" / "chờ 016" (§4.4 release order). QA
  preconditions via dev helpers: `POST /api/dev/session`, `POST /api/dev/game/vocabulary` (e.g. exactly 10 / 9 words,
  audio on / off), `POST /api/dev/game/wallet` (balance 1,250 / earnedToday 120 / owned items; invariants measured after
  the returned `setAt` — data-model §4), `POST /api/dev/clock` (midnight, 24 h, 25 h, 25 h + 1 min), `DELETE /api/dev/throttles` not
  needed (the hourly limit lives in the wallet; a fresh HV has a fresh limit).
  - **Chế độ đơn giản timing (AC-7.9):** the 1,5 s gap is measured on the **server** clock, so Playwright's page clock does
    not affect it. A real-pace UI run (each answer ≥ 1,5 s after the previous one) is credited; the `tooFast` case is an
    API case sending two answers back to back (or via the UI with `page.route` holding the first answer's response and
    releasing both at once); the exact 1,500 ms boundary is a unit case of `isTooFast`.
  - **Driving the 3D run:** `page.clock.install()` before "Chơi", then `runFor()` in steps; read
    `[data-game-state]` (JSON: `phase`, `lane`, `lives`, `coins`, `distance`, `speedFactor`, `question { i, type, options,
    correct, gatesInMs }`, `next: [{ lane, kind, inMs }]`, `fps`) and the HUD text; press ←/→/↑/↓/Space to choose a lane or
    dodge. Track and deck are deterministic for a given run (seed + deck from the start response).
  - **Fallbacks:** WebGL off (`--disable-webgl` / `HTMLCanvasElement.prototype.getContext` stub), reduced motion
    (`emulateMedia`), slow device (`clock.fastForward(200)` repeated ≥ 25 times), audio slow / failing (`page.route` delay /
    abort on `/api/files/*`), offline (`context.setOffline(true)` then reload within 24 h), hidden page
    (`visibilitychange` dispatch with `visibilityState` overridden).
  - **API suites:** anti-cheat (NFR-5), privacy scan (NFR-8), concurrency (NFR-4), cross-workspace / cross-HV 404
    (AC-13.4, AC-15.6).
- **Not automated in CI:** NFR-3 on the physical reference device, and NFR-10 load figures (committed script
  `testing/load/nfr10-load.mjs`, §7) — run once before verification, recorded in `verification.md` with the method above.

## 12. Deployment & Rollback

- **Migrations:** none (new collections; indexes created by Mongoose at start). Expand-only.
- **Build order:** 011's catalogue v2 (shared) lands before 017's shared task; 017's `GameWalletModule` (incl. the
  `FIGURE_CONVERSION` token file, part 2) lands before 011's ownership check and conversion gifts; 011 binds
  `FIGURE_CONVERSION` in its conversion task; 017's Store API injects it later (`@Optional()`).
- **Release order (spec §10, V26-31 — analysis F04):** 011 and 017 are released **together** (011's save check needs
  `OwnedItems`), and **only after 012 and 016 are built**: 017 reaches `verified` once the "chờ 012" / "chờ 016" cases
  (AC-1.1, AC-1.5, the T23–T27 entry of AC-14.1) pass on the integrated code, and production follows. Until then 011 +
  017 live on the feature branch / staging with the dev stand-in vocabulary. Recorded in the Handoff of `progress.md` and
  in `docs/steering/decisions.md` V26-31.
- **Release gates (all three, for the joint 011 + 017 release — analysis F30; the same list is in 011 plan §12):**
  1. **008 V26-29 approved** (handheld items not drawn in `champion` / `clap`, skin / outfit on S09 — 011 plan §4.5).
  2. **008 and 006 saved scripts replay green** on the release candidate (`node .sdd/scripts/sdd.mjs run test:modules --
     008` and `… -- 006`; 011 plan §11).
  3. **012 and 016 built**, and 017's "chờ 012" / "chờ 016" cases pass — only then is 017 `verified` and released to
     production; 011 ships with 017, so the same gate holds for 011.
  The Handoff (`progress.md`) lists the three gates and their state.
- **Feature flag:** none (the release order above replaces it). Defensive behaviour if 017 were ever deployed before 016
  binds the vocabulary port: S22 shows the AC-2.5 message (Store, history and T28 work).
- **Config / secrets:** none.
- **Smoke:** existing `smoke` (health + SPA) unchanged; optional manual: `GET /api/store` as an HV returns 28 items.
- **Rollback:** redeploy the previous image. New collections are ignored by older code; saved figures remain readable
  (011 keeps legacy decoding). Rolling back 017 alone while 011's ownership check is live is not possible (build dependency)
  — roll both back together.

## 13. Risks & Mitigations

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| 016 (vocabulary) and 012 (S13) are still `draft`; AC-1.1 / AC-1.5 / AC-14.1 (nav from T23–T27) unverifiable and the game unplayable in production until they are built | High (certain) | Medium | **Decided (V26-31):** port + dev stand-in let 017 be built and QA'd now; those cases are marked "chờ 012" / "chờ 016"; 017 is `verified` and released only after 012 + 016 (§4.4, §12) |
| 011 ↔ 017 coupling (shared catalogue, figure drawing, ownership) causes edit collisions or a broken build | Medium | High | Ownership table §4.3, strict order of the five steps, `store.test.ts` cross-check, ports in contracts/ports.ts |
| Mid-range phones miss 30 fps | Medium | Medium | Low-poly, instancing, pixel-ratio cap, no shadows; watchdog → Chế độ đơn giản; measure on device early (first 3D task ends with a device check) |
| Modified client or script farms xu | Medium | Low | 3D: server grading + time bounds (incl. active time ≤ time since start); Chế độ đơn giản: no answer key on the device, server-graded answers, ≥ 1,5 s per answer (AC-7.9, AC-12.8); 300 xu / day cap; 120 starts / h; logged rejection reasons. Residual (reaching the daily cap by script) accepted by the spec's metric (ADR-0010) |
| Lost or double xu on crashes / retries | Low | High | ADR-0009 (CAS; `openRuns` removed in the credit write; accepted results `settling` until settled — repeatable via same `submissionId` and `settleStuck`; deterministic ledger ids; outbox; one `startedAt` per run and a 26 h prune age against the 25 h acceptance window, so an acceptance racing a prune keeps its entry — F26), foundation property tests with injected crashes and the boundary "accept ‖ prune" interleaving, QA concurrency cases |
| Simple mode unusable on a flaky connection (one request per answer) | Medium | Low | AC-12.9 "Thử lại" resends the same answer; idempotent per answer index; 3D remains fully offline-capable |
| CAS contention on bursty parallel purchases | Low | Low | 8 jittered attempts; failure is safe ("Chưa mua được") |
| Audio autoplay refused (iOS Safari) | Medium | Low | Prime on the "Chơi" gesture; fallback to meaning variant (AC-5.6) |
| 3D game hard for QA to observe | Medium | Medium | `data-game-state`, HTML HUD, deterministic seed, Playwright fake clock (research R4) |
| `LibraryNav` built by 017 diverges from 016's later design | Low | Low | 016's plan adopts it; labels taken verbatim from 016 AC-1.1 |

## 14. Complexity Tracking

| Deviation | Why needed | Simpler alternative rejected because |
|-----------|------------|--------------------------------------|
| Server-only pure wallet transitions (`applyRunStart`, `applyRunCredit`, `applyPurchase`, `applyConversionGifts`, `pruneOpenRuns`) and plausibility checks (`checkRunPlausibility`, `isTooFast`) live in `@sat/shared` `game.ts`, over a Mongoose-free `WalletState` | They are the money-critical rules; Constitution II forbids hand-written tests in module code, so they must be foundation code to be unit-tested; the web uses only the earning / cap helpers (offline result preview) and never imports the server-only ones (file-header convention; tree-shaken otherwise) | Keeping them in the API module leaves the core xu logic covered only by black-box QA cases; a separate server-only package is more machinery than one documented convention |
| Optional `FIGURE_CONVERSION` port (one method, bound by 011, `@Optional()` in `StoreService`) | Closes the window in which S24 could sell an item the HV already wears after a failed boot-batch row (011 AC-19.1, ADR-0012; analysis F17) | Accepting the window in ADR-0012: leaves a spec gap on an error path; importing 011's module from 017: a module cycle (011 already injects 017's `OwnedItems`) |
| Dev / test-only `DevVocabulary` stand-in + `dev_self_study_vocab` + `POST /api/dev/game/*` | 016 is not built; the game cannot be implemented or verified without vocabulary; QA needs wallet states (1,250 xu…) that would take days of play to reach | Waiting for 016 blocks 017 and 011's rework; building 016's vocabulary inside 017 crosses module ownership |
| New foundation helper `casUpdate` | Read-modify-write with a version guard and retries is needed for every wallet change and must be tested under concurrency | Inline loops in each service duplicate subtle retry code without tests |
| Wallet document embeds owned items, daily earnings, runs still creditable (`openRuns`), recent start times, recent outcomes and a ledger outbox | Atomic debit + ownership, exact-once and never-lost credit, and an exact hourly start limit without transactions on standalone MongoDB (ADR-0009) | Transactions need replica sets in every environment; a bounded "recently credited" memory (the first plan) can forget a run and re-credit it (analysis F01) |

## 15. Decisions (ADRs)

- [ADR-0009](../../docs/adr/0009-xu-wallet-single-document-cas.md) — Xu wallet integrity without multi-document
  transactions: one wallet document per HV, compare-and-set writes, `openRuns` removed in the credit write, ledger outbox
  (proposed; revised 2026-11-02 for analysis F01 / F07 / F23, and for round-2 F26: prune age 26 h, one `startedAt`).
- [ADR-0010](../../docs/adr/0010-chibi-runner-game-architecture.md) — Chibi runner: client-simulated run on the existing
  three.js chibi pipeline, server-issued questions, plausibility-checked results; Chế độ đơn giản graded per answer by the
  server; `three` scope widened, no new dependency (proposed; revised 2026-11-02 for V26-31 / analysis F02, F03).
- **New dependencies:** none. `three` 0.186.1 / `@types/three` 0.186.0 (MIT, already pinned) are reused; tech.md's scope
  line updated.

## 16. V26-33 rework (lean, /module 2026-11-04)

Spec change V26-33 (approved 2026-11-03 by canh): a cart icon in every HV header opens a full-window Store with "Quay lại";
S24 becomes a 3D shop booth (shelves, price floating above each item, gender + group selector, the HV's own figure trying
on the chosen item); every item has a gender (6 Nam items added, 34 in all); a keyboard / screen-reader list and a 2D
version cover every function. The shared catalogue (34 `STORE_ITEMS` with `gender`, `STORE_GENDERS`, `itemGender`,
`fitToBase`, fixed garment colours) and the drawing of the 6 new items already landed with 011 T024 / T025.

| REQ / AC | Where |
|----------|-------|
| AC-17.1, AC-17.5, NFR-13, NFR-14 | `apps/web/src/layouts/StudentShell.tsx`: a `Link` "Cửa hàng" (icon `cart`, 44 × 44) at the right end of `hv-head`, after the page slot; not rendered in focus mode (S23, S08 exam, S24 itself) nor on A05; GV shell and A01 – A03 never have it. `components/Icon/icon-paths.ts` gains `cart`. Foundation: `StudentShell.test.tsx` first |
| AC-17.2 – AC-17.4, NFR-14 | `features/store/store-opener.ts`: `openStore(navigate, opener)` remembers which button opened S24 (`data-store-opener`) and pushes `STORE_PATH`; `leaveStore(navigate, key)` goes `-1` when the app has a previous entry (`location.key !== 'default'`), else replaces with S22; after going back it focuses `[data-store-opener=<opener>]` once it is mounted (≤ 3 s). Openers: cart, S22 "Cửa hàng", "Kết thúc lượt" "Cửa hàng" (RunPage, SimpleRun), 011 "Đến Cửa hàng" (FigureSection pushes, so `-1` returns to `/hv/ho-so?hop=nhan-vat` and 011's deep link reopens the modal). `StorePage` calls `useShellFocus(true)` (no tab bar / sidebar / header) and draws its own bar: "Quay lại" top left, h1 "Cửa hàng" focused on open, balance |
| AC-18.1 – AC-18.3, AC-18.5, AC-18.6, AC-20.1, AC-20.3, AC-21.1 | `features/store/store-view.ts` (pure): `presetGender(figure)` (male → Nam, female → Nữ, default → Chung), `shelfItems(items, gender, slot)` (gender filter of AC-18.3, catalogue order = regular then premium), `tryOn(saved, item)` (AC-19.1, AC-19.3: other-gender item → base of the item's gender, `fitToBase`, then `wear`). `StorePage`: `SegmentedControl` "Giới tính" (Nam / Nữ / Chung) and "Nhóm" (six groups, Nón first); the shelf is a list of buttons in shelf order — name "{tên}, {p} xu \| Đã sở hữu, {giới tính}[, Cao cấp]", Tab + arrow keys, Enter / Space select, `aria-pressed` for the chosen item; empty → "Chưa có món nào trong mục này." |
| AC-18.1, AC-18.4, AC-18.5, AC-19.1, AC-19.3, AC-21.2, AC-21.4, AC-21.5, NFR-12, NFR-13 | `features/store/Booth.tsx` + `booth-scene.ts` (lazy chunk with `three` + `chibi/figure`): the DOM lays out the booth (CSS grid: stage cell for the figure, 3 columns of shelf cells, each a button holding the floating price + "Cao cấp" chip) so labels never overlap (NFR-13); the canvas behind it reads the cell rectangles and places in world space a shelf board per row, one 3D item per cell (a thick rounded plaque on a stand textured with the item's `ItemArt`, swaying), and the try-on figure (`buildFigure`, pose `showcase`, idle). Focus / selection → glow ring on that item (AC-21.2). Reduced motion or < 20 fps for 5 s (`createFrameWatchdog`) → still (AC-21.4, AC-21.5). QA hooks on the booth: `data-booth` (`loading \| ready \| 2d`), `data-animate`, `data-still` (`reduced \| slow`), `data-fps`, `data-highlight`, `data-shelf` (ids in order); the stage is `role="img"` with `describeFigure(tried)` |
| AC-21.3 | No WebGL, chunk load error, `webglcontextlost` or a throw in the loop → `Booth` reports failure and `StorePage` shows the 2D grid (`ItemTile`) with the AC-21.3 line, keeping gender, group and the chosen item |
| AC-19.2, AC-10.1 – AC-10.9, AC-16.1, AC-16.3 | `ItemDetail.tsx` becomes an inline panel (sticky at the bottom on phones, a side column from 1024 px): name, "Nhóm", "Giới tính", price, "Cao cấp", buy flow unchanged; in 2D the item picture replaces the figure |
| AC-14.1, AC-20.2, NFR-11 | `PricesPage.tsx`: a "Giới tính" cell per row (34 rows; `storeItem(id).gender`) |

No API or schema change: `GET /api/store` / `GET /api/store/prices` already list the 34 `STORE_ITEMS`; gender is a fixed
catalogue fact read on the client (AC-20.1); purchases have no gender rule (AC-20.3). New dependencies: none.

### Constitution Check (V26-33)
- I: V26-33 approved before code. II: shell + icon are foundation → `StudentShell.test.tsx` first; module UI via test-cases.md.
- III: every new / reworded AC in T056 – T061. IV: pure helpers + one scene module; the DOM grid doubles as the accessible list.
- V: no new input. VI: no new endpoint, no new log. VII: one task per commit; no data change. VIII: `sdd run …` only.
