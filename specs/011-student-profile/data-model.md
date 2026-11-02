---
feature: 011
created: 2026-11-02
---

# Data Model — 011 Hồ sơ học viên

Status legend: **exists** (built for V26-19, unchanged) · **rework** (built, changes now) · **new** (added now).
Decisions: [ADR-0011](../../docs/adr/0011-chibi-figure-code-v2.md) (figure code v2), [ADR-0012](../../docs/adr/0012-boot-time-conversion-gift-migration.md)
(conversion gift). Ownership data belongs to 017 ([017 data-model](../017-chibi-runner-game-coins-store/data-model.md)).

## 1. Collection `profiles` — model `StudentProfile` (rework: one field added)

One row per HV, created lazily on the first photo / notice / figure change; no row = defaults everywhere. Workspace-scoped
(`workspaceIdField`, `baseSchemaOptions`, `scoped()`), unique `workspaceIndex({ userId: 1 })`.

| Field | Type | Status | Notes |
|-------|------|--------|-------|
| `workspaceId`, `userId` | ObjectId | exists | |
| `avatar`, `cover` | `{ fileId, updatedAt } \| null` | exists | REQ-5 – REQ-7, REQ-13, REQ-14 |
| `removedNotice` | `{ avatar, cover, at } \| null` | exists | AC-13.2 |
| `photoSaves` | `Date[]` (last 24 h) | exists | AC-6.6 |
| `figure` | string \| null, `maxlength: 16` | **rework (content)** | compact figure code (§3). Old rows hold **10-character v1** codes; every save from now on writes **13-character v2**. null = default figure |
| `figureSavedAt` | Date \| null | exists | |
| `figureGiftCode` | string \| null (missing = null), `maxlength: 16` | **new** | AC-19.1: the legacy code whose worn items were last granted as "Quà chuyển đổi" — a marker **per code**, not per row (§5). A row needs converting while `figure` is a legacy code and `figureGiftCode ≠ figure`. Cleared only by the account purge (row deleted) and by the dev helper `POST /api/dev/profile/figure` |
| `version` | int | exists | bumped by every write (last write wins for the figure, AC-17.7) |

Indexes: unchanged (`{ workspaceId, userId }` unique, sparse `avatar.fileId`, `cover.fileId`). The conversion scan
(§5) uses no index (one pass per boot over a small collection — research R3); the safety net reads the HV's own row
through the unique `{ workspaceId, userId }` index.

Migration: **expand-only.** The new field defaults to null and is never required; the previous image ignores it and never
writes it. No stored code is rewritten by the conversion (a legacy code stays until the HV's next save — AC-19.2), so
rolling back the image leaves every pre-V26-25 figure readable by the old code. Legacy codes that the previous image saves
during a rollback or a rolling deploy are converted afterwards like any other (§5, "Codes saved by the previous image").

## 2. Figure catalogue v2 — `packages/shared/src/chibi.ts` (rework, foundation, test-first)

### 2.1 Groups (slots) and option ids

Option lists are in **code order** (index = digit in the code) and **append-only** (ADR-0011). Display order of the
purchasable items is 017's `STORE_ITEMS` order (017 data-model §1); display order of the free choices equals code order.
**Basic** = the free basic outfit of the group (§7 "trang phục cơ bản"); every other option of a wearable slot is
purchasable and has exactly one 017 Store id `<slot>:<option>`.

| Slot (label) | Code-order options (index: id — label) | Basic | New in v2 | Palette |
|--------------|-----------------------------------------|-------|-----------|---------|
| `base` (Nhân vật gốc) | 0 `male` Nam · 1 `female` Nữ | — | — | — |
| `skin` (Màu da) | 0 `rosy` Trắng hồng · 1 `light` Sáng · 2 `golden` Vàng nhạt · 3 `tan` Bánh mật · 4 `brown` Nâu · 5 `dark` Nâu đậm | — | **whole slot** | is the palette |
| `hair` (Tóc) | 0 `spiky` · 1 `side` · 2 `bob` · 3 `long` · 4 `twin` · 5 `bun` | — | — | `hairColor` "Màu tóc" |
| `hat` (Nón) | 0 `none` Không · 1 `cap` · 2 `beanie` · 3 `bow` · 4 `crown` Vương miện · 5 `witch` · **6 `nonLa` Nón lá** | `none` | `nonLa` | — |
| `top` (Áo) | 0 `tee` Áo phông · 1 `shirt` · 2 `hoodie` · 3 `sweater` · 4 `jacket` | `tee` | — | `topColor` "Màu áo" |
| `bottom` (Quần / Váy) | 0 `shorts` Quần short · 1 `pants` · 2 `overalls` · 3 `skirt` · 4 `flare` | `shorts` | — | `bottomColor` "Màu quần / váy" |
| `outfit` (Bộ trang phục) | 0 `none` Không · 1 `dollDress` Đầm búp bê xòe · 2 `aoDai` Áo dài Việt Nam | `none` | **whole slot** | `outfitColor` "Màu bộ trang phục" |
| `accessory` (Phụ kiện) | 0 `none` · 1 `wings` · 2 `wand` · 3 `cape` · 4 `backpack` · 5 `glasses` · **6 `flag` Cờ Việt Nam · 7 `sword` Thanh kiếm · 8 `diploma` Tấm bằng "HSK9"** | `none` | `flag`, `sword`, `diploma` | — |
| `shoes` (Giày dép) | 0 `sneakers` Giày thể thao · 1 `leather` · 2 `boots` · 3 `sandals` · 4 `slippers` | `sneakers` | — | — |

Purchasable count: hat 6 + top 4 + bottom 4 + outfit 2 + accessory 8 + shoes 4 = **28** (017 `store.test.ts`
cross-checks every purchasable option against `STORE_ITEMS`). The new ids are exactly the ones 017 proposed
(`hat:nonLa`, `outfit:dollDress`, `outfit:aoDai`, `accessory:flag|sword|diploma`) and are frozen from the first save.

Colour palette `CHIBI_COLORS` (unchanged, code order = display order): 0 `black` Đen · 1 `brown` Nâu · 2 `yellow` Vàng ·
3 `red` Đỏ · 4 `pink` Hồng · 5 `blue` Xanh dương · 6 `green` Xanh lá · 7 `white` Trắng.

`WEARABLE_SLOTS` (AC-16.12 group order) = `hat, top, bottom, outfit, accessory, shoes`.
`CHIBI_BASIC` = `{ hat: 'none', top: 'tee', bottom: 'shorts', outfit: 'none', accessory: 'none', shoes: 'sneakers' }`.

### 2.2 Figure object (`figureSchema`, API body of `PUT /api/me/figure`)

`.strict()` object with **all 13 keys required**: `base, skin, hair, hairColor, hat, top, topColor, bottom, bottomColor,
outfit, outfitColor, accessory, shoes`; each an enum of §2.1. Refinement (AC-17.4): `outfit ≠ 'none' ⇒ top = 'tee' and
bottom = 'shorts'` (rejected group `outfit`). Unknown keys (e.g. `hatColor`) are rejected with the group of the key.
`DrawableFigure` = the same with `base: 'male' | 'female' | 'neutral'` (default figure only).

**Hidden colours** (AC-16.7, V26-31). A colour is *hidden* when it is not visible on the figure: `topColor` and
`bottomColor` while an outfit is worn (`outfit ≠ 'none'`), `outfitColor` while no outfit is worn. Hidden colours are
**kept** — in the draft, through every wearing rule (§2.4) and in the saved code — so they come back when the outfit is
taken off or worn again, and a save stores the whole chosen figure as it is (spec §8 V26-31, AC-17.1). There is **no
normal form**: `encodeFigure` writes the figure as given.

**Equality** (`figureEquals(a, b)`, AC-16.7): `a.outfit = b.outfit` and every other field equal **except hidden
colours** — when both wear the same outfit, `topColor` / `bottomColor` are not compared (`top` / `bottom` are `tee` /
`shorts` in both by the outfit rule); when both wear none, `outfitColor` is not compared. Example (spec §8 V26-31): saved =
Áo dài with top colour Xanh dương underneath; draft = take Áo dài off, "Màu áo" → Hồng, wear Áo dài again →
`figureEquals` true: no "Có thay đổi chưa lưu", "Lưu" and "Hủy thay đổi" off, closing does not ask. `OUTFIT_DEFAULT_COLOR`
(`'red'`) is only the `outfitColor` of `DEFAULT_FIGURE`, `STARTER_FIGURES` and decoded v1 codes; wearing an outfit uses
the figure's current `outfitColor`.

### 2.3 Default and starter sets (§7) and skin tokens

| Set | base | skin | hair · colour | hat | top · colour | bottom · colour | outfit · colour | accessory | shoes |
|-----|------|------|---------------|-----|--------------|-----------------|-----------------|-----------|-------|
| `DEFAULT_FIGURE` | neutral | light | bob · black | none | tee · green | shorts · black | none · red | none | sneakers |
| `STARTER_FIGURES.male` | male | light | spiky · black | none | tee · blue | shorts · black | none · red | none | sneakers |
| `STARTER_FIGURES.female` (rework: no `bow`, no `skirt`) | female | light | long · black | none | tee · pink | shorts · red | none · red | none | sneakers |

Skin tokens (`apps/web/src/styles/tokens.css`, new): `--skin-rosy #ffe4dc`, `--skin-light #ffe2cb` (= today's
`--figure-skin`, kept as an alias), `--skin-golden #f5d3a3`, `--skin-tan #d6a06b`, `--skin-brown #a9703f`,
`--skin-dark #6e4528`. Design may tune values; ids are frozen.

### 2.4 Wearing rules (pure, used by 011's modal and 017's Store try-on)

| Function | Rule | AC |
|----------|------|----|
| `wear(f, slot, option)` | `slot = outfit, option ≠ none` → outfit = option (in the figure's current `outfitColor`), top = tee, bottom = shorts (colours kept); `slot ∈ {top, bottom}` while an outfit is worn → outfit = none, the slot = option, the other of top / bottom = basic; otherwise slot = option | AC-16.13, AC-16.20, AC-16.21; 017 AC-9.3 |
| `takeOff(f, slot)` | slot = `CHIBI_BASIC[slot]` (outfit → none; top / bottom are already basic under an outfit) | AC-16.14 |
| `isWorn(f, slot, option)` | `f[slot] === option` and option is not basic | AC-16.12 "Đang mặc" |
| `toggleWorn(f, slot, option)` | `isWorn ? takeOff : wear` | AC-16.13, AC-16.14 |

All return a new object and never change a colour (hidden colours are kept, §2.2); they work on `DrawableFigure` (017
tries items on the default figure too). `toggleWorn` twice on the same item returns a figure `figureEquals` to the start
when the item was worn, or when wearing it displaced nothing (the slot — and for an outfit, top and bottom — held its basic
option); otherwise the displaced items stay off (AC-16.13, AC-16.14, AC-16.20, AC-16.21).

### 2.5 Text alternative (`describeFigure`, NFR-10)

`"Nhân vật: {Nam|Nữ|Mặc định}, Màu da: {skin}, {hair} màu {hairColor}, Nón: {hat}, "` then either
`"{top} màu {topColor}, {bottom} màu {bottomColor}, "` or `"Bộ trang phục: {outfit} màu {outfitColor}, "`, then
`"Phụ kiện: {accessory}, Giày dép: {shoes}"`. Example (spec NFR-10): "Nhân vật: Nữ, Màu da: Bánh mật, Tóc búi màu Nâu, Nón:
Vương miện, Áo phông màu Hồng, Quần short màu Đen, Phụ kiện: Đôi cánh, Giày dép: Giày thể thao".

## 3. Compact figure code v2 (`encodeFigure` / `decodeFigure`, ADR-0011)

One base-36 digit per field (index into §2.1 lists), fields in this **append-only** order:

| Pos | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 |
|-----|---|---|---|---|---|---|---|---|---|---|----|----|----|
| Field | base | hair | hairColor | hat | top | topColor | bottom | bottomColor | accessory | shoes | **skin** | **outfit** | **outfitColor** |

- `encodeFigure(f)` writes the figure as given (hidden colours included), always 13 characters (v2).
- `decodeFigure(code)` accepts **13** characters (v2) and **10** characters (v1, legacy): a v1 code gets `skin = light`,
  `outfit = none`, `outfitColor = red` (AC-19.2). Any other length, an index out of range, or a figure that fails
  `figureSchema` → null (callers draw the default figure, as today; the conversion treats such a legacy code as wearing
  nothing — §5).
- `isLegacyFigureCode(code)` = 10 characters of `[0-9a-z]`. `FIGURE_CODE_LENGTHS = [10, 13]`.
- A v1 code and its v2 re-encoding decode to the same figure (property-style test over every option of every v1 field
  plus a seeded random sample of 1,000 v1 codes).

## 4. Ownership (017, read-only for 011)

011 never stores ownership. It calls 017's global `OwnedItems` (017 contracts/ports.ts): `list(ws, userId)` (catalogue
order) for "Trang bị của tôi", `ownedIds(ws, userId)` for the save check, `grantConversion(ws, userId, itemIds)` for
AC-19.1. Item ids worn by a figure come from 017's `wornPurchasables(figure)` (`@sat/shared` store.ts).

Save check (AC-17.4): `figureSchema` (shape, catalogue, outfit rule) → `wornPurchasables(figure) ⊆ ownedIds` → write.
Ownership is permanent (017 AC-11.1), so the check-then-write window cannot let an unowned item in.

## 5. Conversion gift (AC-19.1, ADR-0012)

Marker: `profiles.figureGiftCode` (§1). `runBatch()` runs in `onApplicationBootstrap` (awaited before the API listens);
the batch and the safety net run the same `convert(row)`.

```text
needsConversion(row) = isLegacyFigureCode(row.figure) and row.figureGiftCode ≠ row.figure   (missing figureGiftCode = null)

batch — FigureConversion.runBatch(), all workspaces (the only cross-workspace read, plan §9):
  find profiles { figure: /^[0-9a-z]{10}$/, $expr: { $ne: ['$figureGiftCode', '$figure'] } }
       projection { _id, workspaceId, userId, figure, figureGiftCode }                    (cursor, sequential)
  for each row: convert(row)

safety net — FigureConversion.ensureConverted(workspaceId, userId) (017's FigureConversionApi), called before
             get / save / items of the HV's own figure and by 017's Store (GET /api/store, POST /api/store/purchases):
  row = scoped(profiles, ws).findOne({ userId }) projection as above                      (unique index)
  if needsConversion(row): convert(row)

convert(row):
  code    = row.figure
  figure  = decodeFigure(code)                                   (null for an unreadable legacy code)
  items   = figure ? wornPurchasables(figure) : []               (may be empty)
  granted = OwnedItems.grantConversion(row.workspaceId, row.userId, items)   (idempotent, no xu, no ledger row)
  updateOne({ _id: row._id, figure: code }, { $set: { figureGiftCode: code } })   (marks only if the code is unchanged)
  log profile.figure.conversion_gift { userId, workspaceId, items: granted,
                                       result: figure ? 'converted' : 'unreadable' }
```

- **Marker per code.** The mark names the code that was converted, so a row is selected again whenever a *different*
  legacy code is stored after its last conversion — e.g. saved by an instance of the previous image during a rolling
  deploy, or during a rollback (the previous image's save only `$set`s `figure` / `figureSavedAt` and never touches
  `figureGiftCode`). Saving the same legacy code again needs nothing (already granted). A v2 code is never selected: it was
  written by the new image after the ownership check (AC-17.4).
- **Unreadable legacy code** (10 characters, an index out of range or failing `figureSchema`): nothing is granted, the code
  is still marked (so it is not revisited at every boot) and logged with `result: 'unreadable'`; it is drawn as the
  default figure everywhere (`drawableOf`), as today.
- **Crash / race.** A crash between the grant and the mark repeats the grant harmlessly (`grantConversion` skips owned
  ids). A code changed between the read and the mark is not marked (the `figure` guard) and is picked up again by the
  rule above if it is a legacy code. Two instances converting the same row both grant — idempotent.
- **Codes saved by the previous image (rollback / rolling deploy) are gifted.** Their worn purchasable items are granted
  as "Quà chuyển đổi" exactly like pre-V26-25 figures, at the next boot of the new image or at the HV's next own figure
  read, whichever comes first. Reason: AC-19.1 applies whenever the V26-25 rule (re)starts to apply to a saved figure,
  and the saved figure must stay unchanged on S10 / S09 and saveable (AC-17.4) — not gifting would leave the HV wearing an
  item they do not own (017 Store offering it, no tile to take it off, every save refused until "Đặt lại mặc định"). The
  cost — items chosen for free on the previous image during an operator-initiated rollback window are kept — involves no
  xu and no ledger row, and every grant is logged per HV (`profile.figure.conversion_gift`, NFR-11) for audit (ADR-0012).
  Confirmed by the user as decision **V26-32** (`docs/steering/decisions.md`, analysis N5).

Invariants (asserted by QA API cases):

1. After the batch, no profile `needsConversion`: every profile with a legacy code has `figureGiftCode = figure`, and the
   worn purchasable items of that code are owned (source `conversion`, or already owned before).
2. No xu balance or coin transaction changes because of the conversion.
3. Running the batch twice changes nothing the second time (`scanned` = 0). The batch (and its dev trigger `POST
   /api/dev/profile/convert-figures`) never clears a marker; only `POST /api/dev/profile/figure` does (analysis N3).
4. Storing a different legacy code afterwards (dev `POST /api/dev/profile/figure`, standing in for the previous image)
   makes the row selected again; the next batch or the HV's next `GET /api/me/figure` grants its new items.
