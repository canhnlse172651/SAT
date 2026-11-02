---
status: proposed
date: 2026-11-02
deciders: architect
feature: 011
---

# ADR-0011: Chibi figure code v2 — positional, append-only code with permanent decoding of legacy 10-character codes

## Context and Problem Statement

Since V26-19 every HV's chibi figure is stored and shipped as a compact code (`@sat/shared` `chibi.ts`): one base-36
digit per field, 10 fields in a fixed order, each digit an index into that field's option list. The code is stored in
`profiles.figure`, sent to the S09 stage (008, up to 100 figures per response, 008 NFR-9), to 017's game home and
decoded in the browser. V26-25 / V26-28 (011 REQ-16, REQ-17, REQ-19) extend the catalogue: a new **skin colour** (6
tones), a new group **"Bộ trang phục"** with its own colour, and new items (Nón lá, Cờ Việt Nam, Thanh kiếm, Tấm bằng
"HSK9"). Figures saved before V26-25 must keep looking exactly the same, with skin "Sáng", and must not appear "changed"
in the editor (AC-19.2). Several modules decode codes (008, 017, 006 via the object API), and 017's Store item ids
(`<slot>:<option>`) and 017's ownership records reference the same option ids.

How do we extend the stored format without breaking saved figures, other modules, or a rollback?

## Decision Drivers

- Every saved figure stays readable, forever, by every consumer (AC-19.2, Constitution VII "backwards compatible").
- Small payloads for the S09 stage (008 NFR-9: 100 figures ≤ 15 KB) and the game.
- One decoder shared by api and web (`@sat/shared`), unit-tested (Constitution II).
- No data migration of stored codes (rollback keeps working on the old image).
- 017 can rely on stable option ids for prices and ownership.

## Considered Options

1. **Positional code v2: keep the 10 legacy positions, append `skin`, `outfit`, `outfitColor` (13 characters); option
   lists only ever grow at the end; the decoder accepts 10 (v1, missing fields take legacy defaults) and 13 characters.**
2. Versioned code with a prefix (`"2:" + digits`) and a per-version option table (allows re-ordering).
3. Store the figure as a JSON object (`{ base, skin, … }`) in the profile and send objects to consumers.
4. Rewrite every stored legacy code to v2 in a migration and drop v1 decoding.

## Decision Outcome

Chosen option: **1**, because it is the smallest change that keeps every stored code valid without touching data, keeps
the payload tiny (13 bytes), and needs no version table — the length is the version.

- Field order (append-only): `base, hair, hairColor, hat, top, topColor, bottom, bottomColor, accessory, shoes, skin,
  outfit, outfitColor`. A future field is appended the same way with its legacy default.
- Option lists are append-only: Nón lá = hat index 6; Cờ / Thanh kiếm / Tấm bằng = accessory 6 / 7 / 8; `skin` and
  `outfit` are new lists. **Display order is not code order** — the spec's catalogue order for purchasable items comes from
  017's `STORE_ITEMS`; free choices (base, skin, hair, colours) display in code order.
- `encodeFigure` writes the figure as given — including colours hidden on the figure (top / bottom colours under an
  outfit, the outfit colour while none is worn), which 011 keeps and saves (011 AC-16.7 / §8, V26-31) — always 13
  characters. There is no normal form; equality for "Có thay đổi chưa lưu" ignores hidden colours (`figureEquals`).
  `decodeFigure` accepts exactly 10 or 13 base-36 characters, validates the result against `figureSchema` (incl. the
  outfit rule), and returns null otherwise (consumers draw the default figure, as today).
- A v1 code decodes to `skin = light` ("Sáng" = today's drawing colour), `outfit = none`, `outfitColor = red`; it is not
  rewritten (the next save writes v2).
- Option ids (`nonLa`, `dollDress`, `aoDai`, `flag`, `sword`, `diploma`, skin ids) are frozen from the first release —
  017 prices and ownership reference them as `<slot>:<option>`.

### Consequences

- Good: no data migration; every consumer keeps working through `drawableOf` / `decodeFigure`; 13-byte codes.
- Good: rollback to the previous image leaves legacy codes intact; v2 codes saved meanwhile decode to `null` on the old
  image and are shown as the default figure until roll-forward (no data loss).
- Bad: option lists can never be re-ordered or shortened; a withdrawn item would stay in the list (hidden from the UI and
  refused by validation) — documented in `chibi.ts` and enforced by a test that pins the v1 prefix of each list.
- Bad: base-36 single digits cap a list at 36 options; enough for this catalogue (largest list: 9). A list that needs more
  is a new ADR (two-digit field).
- Follow-up: tech.md records the rule ("figure code lists are append-only"); 008's S09 and 006's S08 draw the new fields
  through the shared `features/chibi/figure.ts` without format changes (V26-29).

## Pros and Cons of the Options

### 1. Positional append-only code (length = version)

- Good: zero migration, tiny, one decoder, simple tests.
- Bad: append-only discipline forever.

### 2. Prefixed version + per-version tables

- Good: allows re-ordering in a later version.
- Bad: every consumer must carry every historical table; more code for no current need (Constitution IV).

### 3. JSON objects

- Good: self-describing.
- Bad: ~10× larger payload for 100-figure S09 responses; a schema change on a stored field shared by three modules;
  migration of existing rows.

### 4. Migrate stored codes, drop v1

- Good: one format in the database.
- Bad: a data migration whose rollback breaks every migrated figure on the previous image; buys nothing over option 1.
