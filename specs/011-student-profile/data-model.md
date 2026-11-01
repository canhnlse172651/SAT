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
| `figureGiftAt` | Date \| null (missing = null) | **new** | AC-19.1: when the conversion gift of this row's legacy figure was recorded in 017's ownership. Set once; never cleared except by the account purge |
| `version` | int | exists | bumped by every write (last write wins for the figure, AC-17.7) |

Indexes: unchanged (`{ workspaceId, userId }` unique, sparse `avatar.fileId`, `cover.fileId`). The conversion scan
(§5) uses no index (one pass per boot over a small collection — research R3).

Migration: **expand-only.** The new field defaults to null and is never required; old code ignores it. No stored code is
rewritten by the conversion (a legacy code stays until the HV's next save — AC-19.2), so rolling back the image leaves
every pre-V26-25 figure readable by the old code.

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

**Normal form** (`normalizeFigure`): `outfit = 'none' ⇒ outfitColor = OUTFIT_DEFAULT_COLOR ('red')`. The server stores
only normal forms; `figureEquals` compares normal forms (AC-16.7 — taking an outfit off after changing its colour is "no
change"). `topColor` / `bottomColor` are kept while an outfit is worn (they return when the outfit is taken off).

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
| `wear(f, slot, option)` | `slot = outfit, option ≠ none` → outfit = option, top = tee, bottom = shorts (colours kept); `slot ∈ {top, bottom}` while an outfit is worn → outfit = none, the slot = option, the other of top / bottom = basic; otherwise slot = option | AC-16.13, AC-16.20, AC-16.21; 017 AC-9.3 |
| `takeOff(f, slot)` | slot = `CHIBI_BASIC[slot]` (outfit → none; top / bottom are already basic under an outfit) | AC-16.14 |
| `isWorn(f, slot, option)` | `f[slot] === option` and option is not basic | AC-16.12 "Đang mặc" |
| `toggleWorn(f, slot, option)` | `isWorn ? takeOff : wear` | AC-16.13, AC-16.14 |

All return a new normal-form object; they work on `DrawableFigure` (017 tries items on the default figure too).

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

- `encodeFigure(f)` writes the normal form, always 13 characters (v2).
- `decodeFigure(code)` accepts **13** characters (v2) and **10** characters (v1, legacy): a v1 code gets `skin = light`,
  `outfit = none`, `outfitColor = red` (AC-19.2). Any other length, an index out of range, or a figure that fails
  `figureSchema` → null (callers draw the default figure, as today).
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

```text
select profiles where figure ~ /^[0-9a-z]{10}$/ and figureGiftAt == null      (all workspaces)
for each row (cursor, sequential):
  items = wornPurchasables(decodeFigure(row.figure))                          (may be empty)
  granted = OwnedItems.grantConversion(row.workspaceId, row.userId, items)    (idempotent, no xu, no ledger row)
  updateOne({ _id: row._id, figure: row.figure, figureGiftAt: null }, { $set: { figureGiftAt: now } })
  log profile.figure.conversion_gift { userId, workspaceId, items: granted, result }
```

Runs in `onApplicationBootstrap` (before the API listens) and, for the signed-in HV only, before any read or save of the
HV's own figure (`ensureConverted`) as a safety net. A crash between the grant and the mark repeats the grant harmlessly.
A legacy code changed by a save in between is not marked (the `figure` guard) — the new save already passed the ownership
check.

Invariants (asserted by QA API cases):

1. After the batch, every profile with a legacy code has `figureGiftAt` set, and its worn purchasable items are owned
   with source `conversion` (or were already owned).
2. No xu balance or coin transaction changes because of the conversion.
3. Running the batch twice changes nothing the second time.
