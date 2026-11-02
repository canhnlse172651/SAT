---
status: proposed
date: 2026-11-02
deciders: architect
feature: 011
---

# ADR-0012: One-off data changes run as idempotent boot-time conversions — the "Quà chuyển đổi" gift of pre-V26-25 figures

## Context and Problem Statement

V26-25 makes every hat, top, bottom, accessory and shoes except the free basic outfit **purchasable** with xu (017).
Figures saved before V26-25 may already wear such items (the old female starter set wore "Nơ cài tóc" and "Váy ngắn").
011 AC-19.1 requires: when the rule starts to apply, every purchasable item worn by each HV's saved figure is recorded
as owned with source "Quà chuyển đổi", without xu, so the saved figure stays unchanged on S10 and S09 and can be saved
again (the save now refuses unowned items, AC-17.4). Ownership lives in 017's wallet document (ADR-0009), written only
through 017's `OwnedItems.grantConversion` (idempotent, no ledger row).

The gift must exist **before** the HV can act on it anywhere: in 011's modal ("Trang bị của tôi"), in 011's save check,
and in 017's Store (S24), where an un-gifted item would be offered for sale although the HV is wearing it. The project
has no migration framework; MongoDB is standalone (no transactions); the JobScheduler only has a no-op dev adapter
(ADR-0008); hosting is undecided (ADR-0003).

## Decision Drivers

- Correct before first use, on every screen (011 and 017).
- Exactly-once effect under retries, crashes and more than one API instance.
- Same behaviour in dev, test, e2e and production; testable by QA on demand.
- Backwards compatible for one release (Constitution VII): rolling back must not break stored data.
- No new dependency, no new infrastructure (Constitution IV).

## Considered Options

1. **Idempotent conversion in `onApplicationBootstrap` of 011's module (awaited before the API listens), marked per
   converted code with `profiles.figureGiftCode`, plus the same function called for the signed-in HV before any read or
   save of their own figure (safety net); a dev/test endpoint runs the batch on demand.**
2. Lazy conversion only, when the HV next opens S10 / the modal.
3. A migration tool (`migrate-mongo` or similar) run by the deployment.
4. A scheduled job (JobScheduler) after deploy.

## Decision Outcome

Chosen option: **1**.

- **Marker per code, not per row:** `profiles.figureGiftCode` holds the legacy code whose worn items were granted. A row
  needs converting while its `figure` is a legacy 10-character code (ADR-0011) **and** `figureGiftCode ≠ figure`
  (missing = null). A per-row "done" flag would miss a *different* legacy code stored after the mark (previous image during
  a rolling deploy or a rollback, whose save never touches the marker).
- **Selection (batch):** `find({ figure: /^[0-9a-z]{10}$/, $expr: { $ne: ['$figureGiftCode', '$figure'] } })` over all
  workspaces — the batch runs outside any request; it is the only cross-workspace read of `profiles` (a documented
  tenancy exception, 011 plan §9 / §14), uses the row's own `workspaceId` when calling 017 and when writing, and logs
  `workspaceId` / `userId` explicitly. **Safety net** `ensureConverted(workspaceId, userId)`: the HV's own row
  (scoped), same condition; called by 011's figure routes and by 017's Store (`FIGURE_CONVERSION` port).
- **Per row:** `figure = decodeFigure(code)`; `items = figure ? wornPurchasables(figure) : []` →
  `OwnedItems.grantConversion(ws, userId, items)` → `updateOne({ _id, figure: code }, { $set: { figureGiftCode: code } })`
  → log `profile.figure.conversion_gift` with the granted item ids and `result: 'converted' | 'unreadable'` (011 NFR-11).
  Rows without purchasable items and unreadable legacy codes (decode → null: nothing granted, drawn as the default figure)
  are marked too. The stored code is **not** rewritten (AC-19.2: legacy figures are "Sáng" until the next save).
- **Legacy codes saved by the previous image are gifted.** During a rollback or a rolling deploy the previous image saves
  legacy codes with any item, free (it has no ownership check). When the new image runs again, those codes are converted
  like pre-V26-25 figures (next boot, or the HV's next own figure read): AC-19.1 applies whenever the rule (re)starts to
  apply to a saved figure, and not gifting would leave the HV wearing an unowned item — 017's Store offering it, no tile in
  "Trang bị của tôi" to take it off, every save refused (AC-17.4) until "Đặt lại mặc định". The cost (items picked for
  free on the previous image are kept) needs an operator rollback, moves no xu, writes no ledger row, and every grant is
  logged per HV. **Confirmed by the user as product decision V26-32** (`docs/steering/decisions.md`, 011 analysis N5):
  after a rollback and the roll-forward, items an HV chose for free on the old image are gifted as "Quà chuyển đổi" —
  the same rule as 011 AC-19.1; no 011 spec change.
- **Failure handling:** an error on one row is logged and the batch continues; the row stays unmarked and is retried at the
  next boot or by the safety net. A failure of the whole batch is logged and does not stop the API (the safety net keeps
  011 correct; the remaining window is the Store for that HV until the next boot).
- **Idempotency:** `grantConversion` skips owned ids; the mark is conditional on the code not having changed (a code
  changed in between stays selected if it is legacy); a second run selects nothing. Several instances booting together may
  both grant — harmless.
- **Testability:** `POST /api/dev/profile/figure` (store a raw legacy code and clear `figureGiftCode` — also stands in
  for a save of the previous image; the only endpoint that clears the marker), `POST /api/dev/profile/convert-figures`
  (run the batch now and return `{ scanned, converted, unreadable, granted }`; clears nothing, so a second call reports
  `scanned: 0`) and the existing `GET /api/dev/profile/:userId` (now also returns `figureGiftCode`), registered only with
  `devHelpers` (dev/test), like other modules' dev controllers.
- **Where the code lives:** `FigureConversion` is provided and exported by 011's global `ProfileFiguresModule`
  (`figures.module.ts`, edited), which also binds 017's `FIGURE_CONVERSION` token (token file created by 017's
  `GameWalletModule` part 2 task); `ProfileModule` keeps `FigureService`, whose `get` / `save` / `items` call
  `ensureConverted` (added together with `FigureConversion`, 011 plan §4.7).

### Consequences

- Good: the gift exists before the first request after deploy; no tool, no job runner, no new env var.
- Good: rollback-safe and expand-only (Constitution VII) — the only schema change is an optional field the previous image
  neither reads nor writes; codes are untouched; granted items stay owned (017 data) and are ignored by the previous image.
- Good: establishes a small, reusable pattern for future one-off data changes (idempotent, marker naming the converted
  value, dev trigger, structured log).
- Good: a legacy code stored after the mark — by an old instance during a rolling deploy, or by the previous image during
  a rollback followed by a roll-forward — no longer matches `figureGiftCode`, so the safety net converts it at that HV's
  next own figure read and the next boot converts it in any case.
- Bad: start-up time grows with the number of unconverted rows on the first boot only (one wallet CAS + one update per HV
  with a legacy figure; logged with duration). Subsequent boots run one unindexed scan of `profiles` (small collection).
- Bad: items an HV chose for free on the previous image during a rollback window are gifted on roll-forward (decision
  above, confirmed as V26-32); accepted, auditable through `profile.figure.conversion_gift`; the release-engineer notes
  it in the rollback runbook.
- Note: 017's Store calls the same safety net (`ensureConverted(workspaceId, userId)`) through 017's optional
  `FIGURE_CONVERSION` port, bound by 011's global `ProfileFiguresModule` (017 contracts/ports.ts §5), before listing or
  selling items — so S24 never offers an item worn in an unconverted legacy code, whatever stored it.
- Follow-up: when a migration needs ordering across modules or long runtime, revisit with a migration tool (new ADR).

## Pros and Cons of the Options

### 1. Boot-time idempotent conversion + safety net

- Good: correct before first use in every environment; testable; no dependency.
- Bad: first boot slower; code runs on every boot (cheap no-op afterwards).

### 2. Lazy only

- Good: no start-up cost.
- Bad: 017's Store would offer an HV the item they already wear (they could pay for their own gift) until they open S10.

### 3. Migration tool

- Good: explicit, ordered, recorded migrations.
- Bad: new dependency and deploy step while hosting is undecided (ADR-0003); not run by the hermetic e2e server or API
  tests without extra wiring.

### 4. Scheduled job

- Good: does not delay start-up.
- Bad: the dev scheduler is a no-op (ADR-0008), so dev / QA never run it; a window after deploy where the Store and the
  save check see no gift.
