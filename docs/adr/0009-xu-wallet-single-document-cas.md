---
status: proposed
date: 2026-11-02
deciders: architect
feature: 017
---

# ADR-0009: Xu wallet integrity without multi-document transactions — one wallet document per HV, compare-and-set writes, ledger outbox

## Context and Problem Statement

Module 017 introduces money-like data: each HV's xu balance, earned by finished game runs (1 xu per coin, 5 per correct
answer, at most 300 xu per Vietnam day — AC-7.1, AC-7.2) and spent in the Store (AC-10.2). The spec demands:

- a run's xu are credited **exactly once**, also when the device resends after a lost connection (AC-7.1, AC-7.7, NFR-4);
- the daily cap holds across two devices playing at the same time (AC-7.2, edge cases);
- a purchase debits the price and records ownership **in one operation**, never twice for one item, never below zero,
  also with double taps and two devices (AC-10.2, AC-10.5, AC-10.8, NFR-4: 50 concurrent purchases);
- a history of transactions with the balance after each one (AC-8.4).

Every MongoDB the project runs is a **standalone** server (docker compose `mongo:8`, `MongoMemoryServer` in dev-db,
API tests and the hermetic e2e server); hosting is undecided (ADR-0003). Multi-document transactions need a replica set.
Mongoose 9 rejects update pipelines unless opted in per query (research R1, R2).

## Decision Drivers

- Correctness of balances under concurrency and retries, provable with simple invariants.
- No change to the infrastructure of every environment for one module (Constitution IV, VII).
- Works identically on dev, test, e2e and any future host (standalone or replica set).
- Code that can be reasoned about and unit-tested as pure functions.

## Considered Options

1. **One wallet document per HV holding everything that must change together (balance, per-day earnings, owned items,
   record, runs that may still be credited, recent start times, not-yet-copied ledger rows); every change is a
   version-guarded compare-and-set of that one document; the ledger collection is filled from an outbox array inside the
   wallet.**
2. Multi-document transactions (wallet + ledger + ownership + run) — requires switching every environment to a
   (single-node) replica set.
3. Ledger as the source of truth (balance = sum of entries) with unique keys — the "balance ≥ price" check of a
   purchase cannot be made atomic across documents without a transaction.
4. Conditional `$inc` updates plus separate ownership and ledger collections — atomic per write, but a crash between the
   debit and the ownership / ledger write loses data; the daily cap needs an update pipeline (Mongoose opt-in) or a
   second document.

## Decision Outcome

Chosen option: **1**, because single-document writes are atomic on every MongoDB deployment, the whole state needed for
each rule (balance + cap of the run's end day + owned items + runs still creditable + hourly starts) is in that document,
and the transitions are pure functions over a Mongoose-free state (`applyRunStart`, `applyRunCredit`, `applyPurchase`,
`applyConversionGifts`, `pruneOpenRuns` in `@sat/shared` `game.ts`) that the foundation tests can cover exhaustively.

- **Compare-and-set:** read → pure transition → `updateOne({ _id, version }, { $set, $inc: { version: 1 } })`; 0 matched →
  re-read, retry with jitter (bounded, 8 attempts); exhausted → 503 with nothing changed → for a purchase the UI's "Chưa
  mua được. Vui lòng thử lại." (AC-10.9); for a run result the device outbox retries (the run stays `settling`, see below). A generic helper `casUpdate` goes to `apps/api/src/common/persistence/` (foundation,
  test-first, with a concurrency test on an in-memory MongoDB).
- **Exactly once, never lost (revised 2026-11-02 after `/sdd-analyze` F01):** the wallet holds the runs that **may still
  be credited** (`openRuns`): a run id is pushed there by the run-start write, and the credit transition removes it **in
  the same atomic write** that adds the xu. A second credit of the same run therefore finds it absent and is a no-op —
  there is no bounded "recently credited" memory that could forget a run. Accepting a result is a separate conditional
  write on the run (`active → settling`, first `submissionId` wins, result and VN end day fixed); the settlement (credit,
  then `settling → ended` with the outcome) can be repeated any number of times: by the same request, by a resend of the
  same `submissionId`, and by `settleStuck` on the HV's next S22 / S24 load or run start. A run is dropped from
  `openRuns` without credit only when it is older than **26 h** **and** is not `settling` — no result can be accepted
  after 25 h (`tooLate`, AC-7.11, V26-32). Two preconditions keep this sound under concurrency (round-2 analysis F26,
  proof in data-model §3): (1) **one `startedAt` per run** — read once by the start service before the CAS, passed into
  the pure transition (retries reuse it) and stored unchanged in `openRuns`, `startTimes` and the run document; (2) **the
  prune age is 1 h larger than the acceptance window** and the prune's clock is read before it reads the ids of the
  HV's settling runs — so a result accepted while a prune is in flight (it passed `tooLate` at ≤ 25 h) can never see its
  entry pruned (that would need the prune's clock to be > 1 h ahead of the result request's). A foundation test
  interleaves "accept ‖ prune" at the 25 h boundary. Size: entries come only from starts (≤ 120 per HV per hour), so
  `openRuns` holds at most ≈ 3,120 entries (≈ 140 KB) in the abusive worst case and 0 – 2 normally (data-model §2). The
  per-day earnings (`days`) are kept back to the start day of the oldest open run, so a late settlement applies the same
  daily cap as an immediate one. A purchase carries a client `requestId`; the owned entry stores it, so a retried request
  returns the original success — checked **before** the price comparison, so a retry after a GV price change still
  answers the original purchase (F07).
- **Hourly start limit:** the run-start write also keeps the HV's start times of the last 60 minutes (≤ 120), so the
  121st start in any 60 minutes is refused atomically even with parallel requests (AC-7.10).
- **Ledger outbox:** the transition appends the ledger row (with the exact `balanceAfter`) to `pending` in the same write;
  afterwards it is copied to `coin_transactions` with a deterministic `_id` (duplicate key = already copied) and pulled.
  Readers of the history flush first. A crash between the two steps loses nothing.
- **Owned items live in the wallet** (≤ 28 entries), so "debit + own" is one write (AC-10.2) and 011 reads ownership from
  one document through the exported `OwnedItems` provider.

### Consequences

- Good: no infrastructure change; atomicity and idempotency hold on standalone and replica-set servers alike; the money
  rules are pure and unit-tested; one read serves S22 / S24 / 011's "Trang bị của tôi".
- Good: a later move to transactions is not needed for correctness; it would only be an optimisation.
- Bad: all writes of one HV serialise on one document; very bursty parallel requests of one HV (NFR-4's 50 concurrent
  purchases) cost CAS retries and some may answer "Chưa mua được" — integrity (never negative, debits = owned prices) is
  kept, which is what NFR-4 measures.
- Bad: the price is read from `store_prices` just before the wallet write (two documents). A GV price change landing in
  the same milliseconds can let one purchase go through at the price that was current a moment earlier — the HV pays the
  price they confirmed, which was the workspace price at read time. Accepted by the product owner in spec §8 (V26-31,
  analysis F23): every purchase request that arrives after the GV saw "Đã lưu giá …" is compared with the new price.
- Bad: a settlement interrupted between the wallet write and the run write leaves the run `settling` until the next
  retry or S22 / S24 load of that HV; the xu are already in the wallet, only the run document lags (no money effect).
- Bad: the "never lost" argument relies on an operating assumption — no result request stalls for more than an hour
  between its clock read and its acceptance write, and API instances share one time source (clock skew < 1 h). Both hold
  with the driver's second-scale timeouts and one host clock; a deployment that breaks them must widen the prune margin.
- Follow-up: if hosting (ADR-0003) provides a replica set and another module needs cross-document atomicity, revisit with
  a new ADR; do not mix both styles for the wallet.

## Pros and Cons of the Options

### 1. Single wallet document + CAS + outbox

- Good: atomic everywhere; simple invariants; pure transitions; one read for summary and ownership.
- Bad: per-HV write serialisation; outbox flush step; the `openRuns` list grows with abusive start rates (bounded by the
  hourly start limit and the 26 h prune age: ≤ ≈ 3,120 entries).

### 2. Multi-document transactions

- Good: textbook model; separate collections stay normalised.
- Bad: every environment must become a replica set (compose, dev-db, test app, e2e server, unknown host); transient
  transaction errors need retry logic anyway; slower tests.

### 3. Ledger as source of truth

- Good: perfect audit trail.
- Bad: no atomic "enough balance" check across entries; sum on every read.

### 4. Conditional `$inc` + separate collections

- Good: no retries.
- Bad: no atomicity between debit, ownership and ledger; cap logic needs pipelines or a second document.
