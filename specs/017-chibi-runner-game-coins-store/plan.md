---
feature: 017
spec: ./spec.md
created: 2026-11-02
---

# Implementation Plan — 017 Chibi Runner Game, Coins, Store

Companion files: [research.md](research.md) (findings + sources), [data-model.md](data-model.md) (collections, catalogue,
atomic operations, invariants), [contracts/game-api.openapi.yaml](contracts/game-api.openapi.yaml) (HTTP),
[contracts/ports.ts](contracts/ports.ts) (module interfaces with 011, 016, 003). ADRs: [0009](../../docs/adr/0009-xu-wallet-single-document-cas.md)
(wallet integrity), [0010](../../docs/adr/0010-chibi-runner-game-architecture.md) (game architecture).

## 1. Summary

017 adds, in the HV's Tự học area, a 3D three-lane runner (S22 home, S23 run, incl. "Chế độ đơn giản"), an xu wallet with a
300 xu / VN-day cap and history, a Store (S24) selling the 28 purchasable chibi items at **per-workspace prices** set by the
GV on T28. The run is simulated in the browser on the **existing procedural three.js chibi** of `features/chibi` (new `run`
pose only — no second character pipeline, no new dependency); the server issues each run's question deck (a snapshot of the
workspace's published vocabulary) and a track seed, then grades the submitted choices and checks time-based plausibility
before crediting **exactly once**. Every xu change is a **single-document compare-and-set** on one wallet document per HV
(balance, daily earnings, owned items, ledger outbox) because every MongoDB in the project is standalone — no transactions
(ADR-0009). 017 owns wallet, ledger, runs, prices and ownership; 011 owns the figure catalogue, its drawing and the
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
| Constraints | No multi-document transactions; Mongoose 9 update pipelines not used; modules talk only through exported providers; 007 untouched; 016 (vocabulary, Kho tự học nav) and 012 (S13) are not built yet — §4.4 |

## 3. Constitution Check

| Article | Status | Notes |
|---------|--------|-------|
| I. Spec is the source of truth | ✅ | Every behaviour maps to an AC (§7). Plan-level choices that the spec leaves open are listed in §8 "Interpretations" (no requirement changed). No open clarification markers. |
| II. Verified behaviour | ✅ | Foundation changes are test-first: `packages/shared/src/game.ts`, `store.ts` (+ catalogue cross-check and money-invariant property tests), `apps/api/src/common/persistence/cas.ts` (concurrency test on in-memory MongoDB), `apps/web/src/app/screens.ts` routing, `layouts/StudentShell.tsx` outbox start. Module code has no hand-written tests: every AC gets ≥ 1 E2E/API test case in `test-cases.md`, run by QA (`/test-module 017`). §11 says how QA reads and drives the 3D run. |
| III. Traceability | ✅ | §7 maps REQ-1 … REQ-16 → components → test level; QA scripts cite `017:AC-n.m`. |
| IV. Simplicity | ✅ (see §14) | No new dependency, no engine, no new env var, constants not configuration. Two deliberate deviations recorded in §14 (server-only pure wallet transitions in `@sat/shared` for testability; dev/test stand-in for 016's vocabulary). |
| V. Security by default | ✅ | Zod on every body/param/query; `@Roles`; `scoped()` + `userId` filters; one 404 for every foreign/missing/malformed id; server-side grading and plausibility; idempotency keys; price range; rate limit; no secrets. §9. |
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
  (GV), `GameDevController` (only when `devHelpers`); providers `RunsService`, `StoreService`, `PricesService`, `GAME_RANDOM`
  (`() => number` seam, default `crypto.randomInt`-based), `SELF_STUDY_VOCABULARY` (factory: `DevVocabulary` when
  `devHelpers`, else `EmptyVocabulary`; 016 replaces the binding — §4.4). Reads the HV's figure code with 011's global
  `FiguresReader.codes()`.
- **Wallet writes** — `casUpdate(store, filter, transition, { attempts: 8 })` (new foundation helper): read the wallet,
  apply a pure transition from `@sat/shared` (`applyRunCredit`, `applyPurchase`, `applyConversionGifts`), write with
  `{ _id, version }` guard, retry with jitter; then copy `pending` ledger rows (deterministic `_id`, duplicates ignored)
  and `$pull` them (ADR-0009, data-model §3).
- **Run start** (`POST /game/runs`): level playable (≥ 10 published) else 409 `NOT_ENOUGH_WORDS`; ≤ 120 starts in the last
  hour (count on `{workspaceId, userId, startedAt}`) else 429; sweep the HV's `active` runs older than 25 h to `abandoned`;
  `deck.ts` samples min(150, count) words, builds 144 (3D) or 10 (simple) questions — types random among allowed
  (listening only when `sound` and the word has audio), 2 distractors from the sample with different Chữ Hán and pinyin
  (case-insensitive), no repeat before every sampled word was asked, reshuffled per cycle; store run + deck (snapshot);
  set `lastLevel` on the wallet; return deck + `seed`.
- **Run result** (`POST /game/runs/:runId/result`): `scoped` find with `userId` (else 404); same `submissionId` on an
  ended run → stored outcome `replayed: true`; not `active` → 422 `RUN_REJECTED`; `checkRunPlausibility` (shared) → on
  failure set `rejected` + reason (atomic from `active`), 422; else claim `active → ended` (atomic), grade choices against
  the stored deck, `applyRunCredit` keyed by run id and **VN day of the clamped end time** (`endedAt` clamped to
  `[startedAt + activeMs, now]`; refused when `now − endedAt > 24 h`), trim the deck to asked questions, store the outcome.
- **Purchase** (`POST /store/purchases`): `itemId` unknown → 409 `PRICE_CHANGED` `{ price: null }`; effective price ≠
  `price` → 409 `PRICE_CHANGED` `{ price }`; `applyPurchase` (replay by `requestId` / `ALREADY_OWNED` /
  `INSUFFICIENT_COINS` with `{ balance }`); CAS exhausted → 503 `INTERNAL` (UI AC-10.9).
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
  `visibilitychange`(hidden) / window `blur` / `useBlocker` (back) → pause (AC-6.1). Simple mode: `SimpleRun` (buttons, no
  three import). `ResultPanel` + `WordReview` (wrong first, `AudioButton`).
- **Engine** (`features/game/engine/`, pure TS, no three): `rng.ts` (mulberry32 from the server seed), `track.ts` (rows:
  coin lines ≤ 2 per active second at any speed, obstacles `low` (jump) / `high` (slide) / `block` (change lane) with ≥ 1
  passable lane per row and spacing ≥ 0.8 s of reaction at current speed, empty band 2 s before → 1 s after gates),
  `engine.ts` (`step(dtMs, input)`: speed `8 m/s × min(2, 1 + t/180 s)`, lanes, jump arc 0.6 s, slide 0.7 s, box overlap,
  3 lives, 2 s grace, question clock on active time: banner 10 s / 20 s after answer, gates 5 s after banner), exposing a
  plain `GameState`. `RunPage` publishes it to the HUD and to `data-game-state` on the stage host (≤ 10 Hz).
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
  older than 24 h are dropped (AC-7.7, NFR-4). The S23 result panel shows "Chưa lưu được kết quả. Đang thử lại…" + "Thử
  lại" while its entry is pending.
- **S24** (`StorePage`): `GET /api/store`; `Tabs` Nón · Áo · Quần / Váy · Bộ trang phục · Phụ kiện · Giày dép; tiles
  (`ItemArt` from 011, name, "{p} xu" or "Đã sở hữu", "Cao cấp"); `ItemDetail` (`BottomSheet` on phones, `Dialog` ≥ 1024 px)
  with `ChibiStage` try-on using 011's `wear()` (AC-9.3, AC-9.4 — never saved), buy button / "Cần thêm {p − n} xu" + "Chơi
  ngay" / "Đã sở hữu" + "Mặc trong Nhân vật của tôi"; `ConfirmDialog` "Mua {tên món}?"; one `requestId` per open confirm
  dialog, reused on retry (AC-10.8). "Mặc ngay" → `/hv/ho-so?hop=nhan-vat` (AC-10.3).
- **T28** (`PricesPage`): `GET /api/store/prices`; one table in tab order; per-row number input (`inputMode="numeric"`),
  client-side validation with the AC-14.5 message, "Chưa lưu" label, "Lưu", "Khôi phục giá mặc định" + `ConfirmDialog`;
  409 → AC-14.6 message with `formatVnTime(updatedAt)` + "Tải lại"; `useBlocker` + `ConfirmDialog` for unsaved rows
  (AC-15.4). Rendered with `LibraryNav` (§4.4).
- Stores (Zustand, explicit `status`): `game-store.ts` (home, history), `run-store.ts` (current run, phase, outcome),
  `store-store.ts` (catalogue, purchase), `prices-store.ts` (rows, drafts, per-row save status).

### 4.3 Ownership split with 011 (and the shared catalogue)

| Concern | Owner | Interface |
|---------|-------|-----------|
| Figure catalogue: option ids + labels, skin tones, "Bộ trang phục" group + colour, new hat / accessories, basic outfit, wearing rules (`wear()`), figure schema, compact code v2 with legacy decode, `describeFigure` — `packages/shared/src/chibi.ts` | **011 rework** (foundation task, test-first) | 017 imports ids, `wear`, `drawableOf`, labels |
| Drawing those items, skin and outfits in `features/chibi/figure.ts`; item pictures `features/chibi/ItemArt.tsx` (used by 011 modal, S24, T28) | **011 rework** | 017 imports `buildFigure`, `ItemArt` |
| `run` pose branch in `figure.ts`; `features/chibi/ChibiStage.tsx` (generic lazy stage) | **017** (after 011's figure.ts task) | 011 may adopt `ChibiStage` |
| Store catalogue: the 28 items in catalogue order, tier, default prices, tabs, `wornPurchasables(figure)`, store / game DTOs, messages, error codes — `packages/shared/src/store.ts`, `game.ts` | **017** (foundation, test-first) | 011 imports `STORE_ITEMS` order + tier (AC-16.12), `wornPurchasables` (AC-17.4, AC-19.1) |
| Wallet, ledger, runs, prices, ownership data and rules; S22–S24, T28 | **017** | — |
| "Nhân vật của tôi" modal, display-only S10, skin colour choice, outfit wearing UI, ownership check on save, conversion-gift migration (AC-19.1), opening the modal from `?hop=nhan-vat` (AC-16.19) | **011 rework** | calls 017's `OwnedItems.list / ownedIds / grantConversion` (contracts/ports.ts) |
| 008 S09 drawing skin / outfit / premium items | via 011's `figure.ts` change | none in 017 |

**Order of work** (task-planner): (1) 011 `chibi.ts` v2 → (2) 017 `store.ts` + `game.ts` → (3) 017 `GameWalletModule`
(`OwnedItems`, `GamePurge`) → (4) 011 modal + save check + gifts + `figure.ts` drawing + `ItemArt` → (5) 017 rest. Neither
module edits the other's files except: 017 adds the `run` pose to `figure.ts` (one additive branch) and one line in 003's
`class-links.ts` (purge chain).

### 4.4 Modules not built yet (016, 012)

- **016 vocabulary** — 017 declares `SELF_STUDY_VOCABULARY` (`publishedCounts`, `sample` — contracts/ports.ts). Until 016
  binds it: production = `EmptyVocabulary` (every level "Chưa đủ từ", AC-2.5 message — the game is visible but not
  playable); dev / test = `DevVocabulary` over `dev_self_study_vocab` (`POST /api/dev/game/vocabulary`, built-in sample
  preset, optional synthetic tone as pronunciation; the API seed fills the preset for the seed workspace). This is the
  existing pattern for unbuilt upstream modules (003's `DevClassExams`). 016's plan binds the real reader and keeps or drops
  the stand-in.
- **016 "Kho tự học" nav** — 017 creates `features/library/LibraryNav.tsx` with 016 AC-1.1's five entries + "Giá Cửa hàng"
  (T28) and renders it on T28; 016 renders the same component on T23–T27. 016's spec AC-1.1 still lists five entries (V26-28
  notes the change as needed — owner: 016).
- **012 S13 card** — 012 owns S13 and already specifies the card (012 AC-2.1, AC-2.4, AC-2.9); 017 exports the text
  `GAME_MESSAGES.card` (`"Trò chơi"`, `"Chạy cùng nhân vật của bạn, trả lời tiếng Trung, nhận xu."`). AC-1.1 / AC-1.5 can
  be verified only once 012 renders S13.

### File Structure Plan

```text
# Foundation (test-first)
+ packages/shared/src/game.ts                 # GAME_RULES, run DTO schemas, GAME_MESSAGES, GAME_ERROR_CODES, vnDayKey, runEarnings,
                                              #   capCredit, maxQuestions3d/maxCoins/maxDistance, checkRunPlausibility, wallet transitions
                                              #   applyRunCredit / applyPurchase / applyConversionGifts (pure)
+ packages/shared/src/game.test.ts            # rules, cap across days, plausibility table, transition invariants (property-style loops)
+ packages/shared/src/store.ts                # STORE_ITEMS (28, catalogue order), STORE_TABS, tiers, default prices, storeItem, itemName,
                                              #   wornPurchasables, price/catalogue/purchase schemas, STORE_MESSAGES, STORE_ERROR_CODES
+ packages/shared/src/store.test.ts           # cross-check with chibi.ts, counts/sums, order, price range
~ packages/shared/src/index.ts                # export game.js, store.js
+ apps/api/src/common/persistence/cas.ts      # casUpdate(store, filter, transition, { attempts }) — version-guarded read-modify-write + jittered retry
+ apps/api/src/common/persistence/cas.test.ts # 50 parallel transitions on one doc → no lost update; exhaustion → error
~ apps/web/src/app/screens.ts                 # S22, S23, S24 (selfStudy), T28 (gv)
~ apps/web/src/app/routes.test.tsx            # GV on S22/S23/S24 → A05; HV on T28 → S01; signed-out → A01 with returnTo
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
+ apps/api/src/modules/game/runs.service.ts       # start (limits, sweep, deck), submit (replay, plausibility, grade, credit)
+ apps/api/src/modules/game/deck.ts               # question deck from sampled words (types, distractors, no-repeat cycles), GAME_RANDOM
+ apps/api/src/modules/game/vocabulary.port.ts    # SELF_STUDY_VOCABULARY token, GameWord, EmptyVocabulary, DevVocabulary
+ apps/api/src/modules/game/prices.model.ts       # store_prices schema + unique index
+ apps/api/src/modules/game/prices.service.ts     # list rows, effective price, save (version / create), restore
+ apps/api/src/modules/game/store.service.ts      # catalogue for HV, purchase orchestration (price check → wallet)
+ apps/api/src/modules/game/game.controller.ts    # @Roles('HV') GET /game, POST /game/runs, POST /game/runs/:runId/result, GET /game/transactions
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
+ apps/web/src/features/game/SimpleRun.tsx        # Chế độ đơn giản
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

# Docs (architect, done with this plan)
~ docs/steering/tech.md, docs/adr/README.md; + docs/adr/0009-…, 0010-…
```

## 5. Data Model

See [data-model.md](data-model.md): `game_wallets` (balance, `days`, `best`, `lastLevel`, `owned`, `credited`, `pending`,
`version`), `coin_transactions` (append-only, deterministic ids), `game_runs` (deck snapshot, status machine, result,
credit), `store_prices` (`price` null = follow default, `version`), dev-only `dev_self_study_vocab`. Catalogue ids and
default prices: data-model §1. All new; no migration of existing data.

## 6. Interfaces & Contracts

- HTTP: [contracts/game-api.openapi.yaml](contracts/game-api.openapi.yaml) — `GET /api/game`, `POST /api/game/runs`,
  `POST /api/game/runs/{runId}/result`, `GET /api/game/transactions`, `GET /api/store`, `POST /api/store/purchases`,
  `GET /api/store/prices`, `PUT /api/store/prices/{itemId}`, `POST /api/store/prices/{itemId}/restore`; dev-only
  `POST /api/dev/game/vocabulary`, `POST /api/dev/game/wallet`. Zod schemas in `@sat/shared` `game.ts` / `store.ts` are the
  executable source of those shapes (`.strict()` bodies).
- Module ports: [contracts/ports.ts](contracts/ports.ts) — `SELF_STUDY_VOCABULARY` (016 → 017), `OwnedItems` (017 → 011),
  `GamePurge` (017 → 003 purge chain), web links `/hv/ho-so?hop=nhan-vat` and `/tu-hoc/cua-hang`.
- Error codes (`GAME_ERROR_CODES` / `STORE_ERROR_CODES`): `NOT_ENOUGH_WORDS` 409, `RUN_REJECTED` 422 (+`details.reason`),
  `INSUFFICIENT_COINS` 409 (+`details.balance`), `ALREADY_OWNED` 409, `PRICE_CHANGED` 409 (+`details.price`); plus
  `VALIDATION_ERROR` 400, `NOT_FOUND` 404, `CONFLICT` 409, `RATE_LIMITED` 429, `INTERNAL` 503/500.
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
| REQ-5 Questions in the run (AC-5.1 – AC-5.6) | Question clock on active time (10 s / 20 s / +5 s gates); empty band −2 s…+1 s; pass gate → green "Đúng! +5 xu" or red, −1 life, answer line 3 s; listening plays once + "Nghe lại"; 2 s load timeout → meaning variant | `engine.ts`, `track.ts`, `GateLabels`, `RunHud`, `audio.ts` | QA-E2E (fake clock; network delay on audio via route interception for AC-5.6) |
| REQ-6 Pause, end, result (AC-6.1 – AC-6.7) | Pause on button / Esc / P / back (`useBlocker`) / hidden / blur; resume with 3-2-1; end keeps xu; result panel from server outcome; "Chơi lại" / "Về Trò chơi" / "Cửa hàng"; word review (wrong first); closed tab → never submitted → abandoned | `PausePanel`, `ResultPanel`, `WordReview`, `run-store`, sweep in `RunsService` | QA-E2E + QA-API (abandoned run cannot be credited after 25 h via dev clock) |
| REQ-7 Earning xu (AC-7.1 – AC-7.8) | `applyRunCredit` once per run (status claim + `credited` memory), cap 300 per VN day of the clamped end, capped message, cap-reached line on S22; plausibility rules (questions issued, ≤ 1 answer each, ≤ 2 coins/s active, ≤ 60 min, distance profile, ≤ 24 h late); outbox with 24 h retry; no other xu path (no endpoint, dev helpers absent in production) | `game.ts` rules + transitions, `runs.service.ts`, `wallet.service.ts`, `outbox.ts`, `ResultPanel` | Unit (cap, plausibility, transitions) + QA-API (anti-cheat suite, NFR-5; midnight via dev clock) + QA-E2E (offline: `context.setOffline`, reload within 24 h) |
| REQ-8 Wallet & history (AC-8.1 – AC-8.5) | Lazy wallet at 0; `formatNumber` everywhere; responses carry the new wallet; fresh fetch on every open; history = flush outbox → 100 newest with label, signed amount, balance after; empty text | `wallet.service.ts`, `CoinHistorySheet`, `GamePage`, `StorePage`, `ResultPanel` | QA-E2E + QA-API |
| REQ-9 Store S24 (AC-9.1 – AC-9.6) | Tabs in fixed order, tiles in `STORE_ITEMS` order (premium last, "Cao cấp"), workspace prices, "Đã sở hữu"; detail with try-on via `wear()` on `ChibiStage` (outfit replaces top + bottom), never saved; load error → retry, buying disabled | `StorePage`, `ItemTile`, `ItemDetail`, `store-store`, `StoreService`, `ItemArt` (011) | Unit (catalogue order / tier) + QA-E2E |
| REQ-10 Buying (AC-10.1 – AC-10.9) | Confirm dialog; `applyPurchase` in one CAS write (debit + own + ledger); "Đã mua {tên món}." + "Mặc ngay" → `/hv/ho-so?hop=nhan-vat`; "Cần thêm … xu" + "Chơi ngay"; 409 codes → exact messages + refreshed balance / price; `requestId` idempotency; network / 503 → "Chưa mua được…" with state unchanged | `ItemDetail`, `store.service.ts`, `wallet.service.ts`, `game.ts` transitions | Unit (transition invariants) + QA-API (two-device race, 50 parallel buys — NFR-4) + QA-E2E |
| REQ-11 Owned items (AC-11.1 – AC-11.5) | Owned entries in the wallet, permanent, independent of 011 reset and classes; `OwnedItems` for 011 (list in catalogue order, ownedIds, gifts); no refund / transfer endpoint; locked HV untouched; deletion → `GamePurge` via 003's `onStudentDeleted` | `owned-items.ts`, `game-purge.ts`, `class-links.ts` | QA-E2E (011 modal shows the bought item) + QA-API (purge after GV deletes HV; locked keeps data) |
| REQ-12 Simple mode & fallback (AC-12.1 – AC-12.7) | `SimpleRun`: 10 server questions, buttons, "Câu {i}/10", feedback, "Câu tiếp" / "Xem kết quả", keyboard + SR, `lang` on Chinese; result without distance / coins / record; no WebGL → Chơi disabled + message, figure hidden; reduced motion → note line, Chơi allowed; watchdog → pause + dialog | `SimpleRun`, `GamePage`, `ChibiStage`, `frame-watchdog.ts`, `SlowDeviceDialog` | QA-E2E (WebGL disabled via launch flag / `getContext` stub; `emulateMedia({ reducedMotion })`; watchdog via `fastForward(200)` loop) |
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
| NFR-4 credited once within 30 s; 50 concurrent buys | ADR-0009 CAS + outbox; device outbox retries on `online` and every 15 s; idempotent submission / request ids | QA-API: offline 60 min (dev clock) then online → credited once ≤ 30 s; 50 parallel purchases → balance ≥ 0 and Σ debits = Σ owned prices (ledger vs wallet) |
| NFR-5 forged results rejected; 120 starts / h | Server grading + `checkRunPlausibility`; purchase price / existence check; price Zod range; `@Roles` + session workspace; hourly count | QA-API anti-cheat suite (one case per listed forgery) asserting refusal and unchanged wallet / price; 121st start → 429 |
| NFR-6 WCAG 2.1 AA, keyboard, SR, Chinese `lang` | UI kit components (roles, labels, focus rings); HUD / gates / feedback as text; canvas `aria-hidden`; `HanziText` / `PinyinText` | QA-E2E keyboard-only walkthrough of S22, S24, result, history, simple mode; axe-core scan via Playwright (`@axe-core/playwright` is **not** added — QA uses the MCP browser's accessibility snapshot + contrast check against tokens) |
| NFR-7 360–430 px / ≥ 1024 px, no h-scroll, 44 px targets, Hanzi ≥ 28 px, pinyin ≥ 18 px, labels not overlapping | CSS with tokens; gate labels clamped to lane thirds with min font sizes; `min-width/height: 44px` | QA-E2E at 360, 390, 430, 1024, 1920 px: `scrollWidth ≤ clientWidth`, element boxes and computed font sizes |
| NFR-8 privacy | Data keyed by session; no game fields outside 017 routes | QA-API: 2 HV with game data in 2 workspaces; scan every JSON response of S09, S10, S12, S22–S24, T01, T04, T11, T15, T23–T28 for game fields of another HV; GV on S22–S24 → A05 (100 %) |
| NFR-9 structured logs ≥ 90 days | Pino logs `game.run.start|end|rejected`, `game.credit`, `store.purchase|purchase.rejected`, `store.price.save|restore|rejected` with `itemId`, `amount`, `result`, `reason`; ids attached automatically, no names / emails. Durable trail also in `coin_transactions` and `game_runs` | QA reads the dev log output for each operation; retention ≥ 90 days is a hosting setting (ADR-0003, pending — same for every module) |
| NFR-10 1,000 players: start ≤ 1 s, credit ≤ 2 s, buy ≤ 1 s | Indexed queries only (`$sample` on the level, counts on `{workspaceId, userId, startedAt}`); single-document writes; no cross-HV contention | Load script (autocannon-free: a Node script with `fetch` and dev sessions, not committed as a dependency) against the hermetic server: 1,000 virtual HV × start + result, 300 in one workspace; p95 from response times — run once before verification, numbers in `verification.md` |
| NFR-11 T28 ≤ 2 s, save ≤ 1 s, keyboard, no h-scroll | One GET, inline SVG pictures, per-row PUT | QA-E2E at 1280 px throttled; keyboard-only save / restore; 1024–1920 px scroll check |

## 8. Error Handling & Edge Cases

- **Error mapping (web):** 404 → A05 (`NotFoundPage`) on page loads; 409 / 422 codes → the exact spec message in place
  (AC-7.6, AC-10.5 – AC-10.7, AC-14.6); network error or 5xx → the spec's retry message (AC-2.6, AC-7.7, AC-9.5, AC-10.9,
  AC-14 rows) with state unchanged; validation on T28 shown under the input (AC-14.5).
- **Edge cases from spec §8** are covered by: 10 / 9 words (deck, AC-2.2), long meanings (CSS line clamp + full text in
  review), mid-run archive (deck snapshot), audio blocked (variant swap), background / call / lock (visibility pause),
  closed tab (abandon), 23:59:50 → 00:00:20 (end-day key from clamped `endedAt`), > 24 h offline (outbox expiry + server
  `tooLate`), two devices (shared cap in one wallet document), cap reached mid-run (AC-7.3 line), double tap / flaky network
  (`requestId`), balance changed elsewhere (`INSUFFICIENT_COINS` + refresh), price changed during confirm
  (`PRICE_CHANGED`), GV lowers / raises price (no wallet change), regular item priced above premium (tier and order from
  catalogue), 10 / 100,000 / 9 / 100,001 / 12,5 / "abc" / empty (Zod int 10–100,000; client message), two T28 tabs same
  item (version) / different items (per-item docs), price equal to default (`null`), new default in a later release (null
  rows follow it), HV / other GV on prices (404), locked / deleted HV, no 3D, slow device, reduced motion.
- **Interpretations (no requirement changed; recorded for the reviewer):**
  1. A resend of the **same submission** (`submissionId`) after an accepted credit is the AC-7.7 retry and returns the stored
     outcome (`replayed: true`, wallet unchanged); any **other** result for an already-credited or no-longer-active run
     gets AC-7.6's refusal. QA's AC-7.6 "already credited" case uses a second, different submission.
  2. A run credited **0 xu** (cap reached, nothing earned) writes no "Lịch sử xu" row — a transaction is "một lần cộng hoặc
     trừ" (§7); the run itself is still recorded.
  3. "Kỷ lục mới!" shows when the distance exceeds the previous record, a missing record counting as 0 m.
  4. An `active` run with no result 25 h after its start (24 h offline window + 60 min max run) becomes `abandoned`.
  5. NFR-5's hourly start limit has no spec wording; the refusal reuses AC-2.6's tone: "Bạn đã bắt đầu quá nhiều lượt trong
     một giờ. Vui lòng thử lại sau." (flagged for the product owner; no AC depends on it).

## 9. Security & Privacy

- **AuthN/Z:** global `AuthGuard`; `@Roles('HV')` on game/store, `@Roles('GV')` on prices — wrong role → 404 (A05).
  Workspace and HV always from the session (`@CurrentUser`); no workspace or user id is accepted in any body.
- **Isolation (A01:2021 Broken Access Control):** `scoped()` on every query; runs additionally filtered by `userId`; a
  malformed path id → `notFound()`; identical 404 for missing / other HV / other workspace (AC-13.4, AC-15.6).
- **Input validation (A03 / A04):** `.strict()` Zod schemas from `@sat/shared` for every body / param; bounded arrays
  (≤ 144 answers), integers with ranges, UUID ids; T28 price integer 10–100,000.
- **Integrity / anti-abuse (A04 Insecure Design):** server-held deck and grading; plausibility bounds; credit once;
  idempotency keys; daily cap; hourly start limit; purchase price must equal the current workspace price; dev helpers
  (`/api/dev/game/*`) only registered with `devHelpers` (dev / test) — production has no way to add or move xu (AC-7.8,
  AC-11.3).
- **Data exposure:** responses carry only the caller's own wallet / runs / owned items; GV routes return catalogue and
  prices only (AC-15.3); figure code only of the caller.
- **Secrets / PII:** none introduced; logs carry ids, item ids and amounts only.
- **Dependencies:** none added (A06).

## 10. Observability & Operations

- **Logs** (Nest `Logger('game')`, `Logger('store')`; `requestId`, `userId`, `workspaceId` automatic): `game.run.start`
  `{ runId, mode, level }`, `game.run.end` `{ runId, credited, raw, capped }`, `game.run.rejected` `{ runId, reason }`,
  `game.run.replayed`, `store.purchase` `{ itemId, price, balanceAfter }`, `store.purchase.rejected` `{ itemId, reason }`,
  `store.price.save|restore` `{ itemId, price }`, `store.price.rejected` `{ itemId, reason }`, `game.outbox.flush`
  `{ copied }`, `game.purge`. No names / e-mails (NFR-9).
- **Health:** no new deployable; `/api/health`, `/api/ready` unchanged.
- **Config:** none — rules are constants in `@sat/shared` (`GAME_RULES`); no env var, no feature flag.
- **Data growth:** a finished run keeps only its asked questions (~1–2 KB); the ledger grows by ≤ a few rows per HV per day.

## 11. Testing Strategy

- **Foundation (Vitest, written first, fail first):**
  - `game.test.ts`: `vnDayKey` at 16:59:59Z / 17:00:00Z; `capCredit` (0, partial, exact, beyond); `maxQuestions3d` (14 s →
    0, 15 s → 1, 40 s → 2, 60 min → 144); `checkRunPlausibility` table (each NFR-5 forgery → its reason; valid 3D and
    simple runs → ok); transitions as property-style loops over seeded random sequences of credits / purchases / gifts:
    invariants of data-model §3 (balance ≥ 0, balance = Σ ledger, run credited once, day cap, item once, debits = owned
    prices) — validates AC-7.1, AC-7.2, AC-8.1, AC-10.2, AC-10.8, NFR-4.
  - `store.test.ts`: 28 items, 21 / 7, sums 5,400 / 23,000, tab order, premium last per tab, every id drawable (exists in
    `chibi.ts`), every non-basic option priced, default prices in range — validates AC-9.1, AC-9.2, AC-9.6, AC-14.2.
  - `cas.test.ts` (in-memory MongoDB): 50 concurrent increments through `casUpdate` → exact total; stale version retried;
    exhaustion error.
  - `routes.test.tsx`: S22 / S23 / S24 for GV → A05, signed-out → A01 with `returnTo`; T28 for HV → S01 — AC-1.3, AC-1.4,
    AC-15.5. `StudentShell.test.tsx`: outbox start invoked.
- **Module (QA, `/test-module 017`):** `/module 017` writes `test-cases.md` (≥ 1 E2E or API case per AC). QA preconditions
  via dev helpers: `POST /api/dev/session`, `POST /api/dev/game/vocabulary` (e.g. exactly 10 / 9 words, audio on / off),
  `POST /api/dev/game/wallet` (balance 1,250 / earnedToday 120 / owned items), `POST /api/dev/clock` (midnight, 24 h,
  25 h), `DELETE /api/dev/throttles` not needed (hourly limit is counted from runs).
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
- **Not automated:** NFR-3 on the physical reference device and NFR-10 load figures — run once, recorded in
  `verification.md` with the method above.

## 12. Deployment & Rollback

- **Migrations:** none (new collections; indexes created by Mongoose at start). Expand-only.
- **Order:** 011's catalogue v2 (shared) lands before 017's shared task; 017's `GameWalletModule` lands before 011's
  ownership check and conversion gifts. 011 and 017 are released together (011's save check needs `OwnedItems`).
- **Feature flag:** none. In production, until 016 binds the vocabulary port, S22 shows the AC-2.5 message (Store, history
  and T28 work).
- **Config / secrets:** none.
- **Smoke:** existing `smoke` (health + SPA) unchanged; optional manual: `GET /api/store` as an HV returns 28 items.
- **Rollback:** redeploy the previous image. New collections are ignored by older code; saved figures remain readable
  (011 keeps legacy decoding). Rolling back 017 alone while 011's ownership check is live is not possible (build dependency)
  — roll both back together.

## 13. Risks & Mitigations

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| 016 (vocabulary) and 012 (S13) are still `draft`; production game unplayable and AC-1.1 / AC-1.5 / AC-14.1 (nav from T23) unverifiable until they ship | High | High | Port + dev stand-in lets 017 be built and QA'd now; `modules.json` already lists 012 / 016 as deps; human decides release order (open concern) |
| 011 ↔ 017 coupling (shared catalogue, figure drawing, ownership) causes edit collisions or a broken build | Medium | High | Ownership table §4.3, strict order of the five steps, `store.test.ts` cross-check, ports in contracts/ports.ts |
| Mid-range phones miss 30 fps | Medium | Medium | Low-poly, instancing, pixel-ratio cap, no shadows; watchdog → Chế độ đơn giản; measure on device early (first 3D task ends with a device check) |
| Modified client farms xu | Medium | Low | Server grading, time-based bounds, 300 xu / day cap; logs of rejections |
| Lost or double xu on crashes / retries | Low | High | ADR-0009 (CAS, run status claim, `credited` memory, deterministic ledger ids, outbox), foundation property tests, QA concurrency cases |
| CAS contention on bursty parallel purchases | Low | Low | 8 jittered attempts; failure is safe ("Chưa mua được") |
| Audio autoplay refused (iOS Safari) | Medium | Low | Prime on the "Chơi" gesture; fallback to meaning variant (AC-5.6) |
| 3D game hard for QA to observe | Medium | Medium | `data-game-state`, HTML HUD, deterministic seed, Playwright fake clock (research R4) |
| `LibraryNav` built by 017 diverges from 016's later design | Low | Low | 016's plan adopts it; labels taken verbatim from 016 AC-1.1 |

## 14. Complexity Tracking

| Deviation | Why needed | Simpler alternative rejected because |
|-----------|------------|--------------------------------------|
| Server-only pure wallet transitions (`applyRunCredit`, `applyPurchase`, `applyConversionGifts`) and plausibility checks live in `@sat/shared` `game.ts` | They are the money-critical rules; Constitution II forbids hand-written tests in module code, so they must be foundation code to be unit-tested; the web also uses the earning / cap helpers for the offline result preview | Keeping them in the API module leaves the core xu logic covered only by black-box QA cases |
| Dev / test-only `DevVocabulary` stand-in + `dev_self_study_vocab` + `POST /api/dev/game/*` | 016 is not built; the game cannot be implemented or verified without vocabulary; QA needs wallet states (1,250 xu…) that would take days of play to reach | Waiting for 016 blocks 017 and 011's rework; building 016's vocabulary inside 017 crosses module ownership |
| New foundation helper `casUpdate` | Read-modify-write with a version guard and retries is needed for every wallet change and must be tested under concurrency | Inline loops in each service duplicate subtle retry code without tests |
| Wallet document embeds owned items, daily earnings and a ledger outbox | Atomic debit + ownership and exact-once credit without transactions on standalone MongoDB (ADR-0009) | Transactions need replica sets in every environment |

## 15. Decisions (ADRs)

- [ADR-0009](../../docs/adr/0009-xu-wallet-single-document-cas.md) — Xu wallet integrity without multi-document
  transactions: one wallet document per HV, compare-and-set writes, ledger outbox (proposed).
- [ADR-0010](../../docs/adr/0010-chibi-runner-game-architecture.md) — Chibi runner: client-simulated run on the existing
  three.js chibi pipeline, server-issued questions, plausibility-checked results; `three` scope widened, no new
  dependency (proposed).
- **New dependencies:** none. `three` 0.186.1 / `@types/three` 0.186.0 (MIT, already pinned) are reused; tech.md's scope
  line updated.
