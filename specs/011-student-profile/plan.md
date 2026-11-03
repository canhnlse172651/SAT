---
feature: 011
spec: ./spec.md
created: 2026-11-01
updated: 2026-11-02
---

# Implementation Plan — 011 Hồ sơ học viên (re-plan for V26-25 / V26-28)

Companion files: [research.md](research.md) (findings + sources), [data-model.md](data-model.md) (profiles, catalogue v2,
code v2, wearing rules, conversion), [contracts/figure-api.openapi.yaml](contracts/figure-api.openapi.yaml) (figure HTTP),
[contracts/chibi-v2.ts](contracts/chibi-v2.ts) (shared catalogue / codec surface used by 017, 008, 006). ADRs:
[0011](../../docs/adr/0011-chibi-figure-code-v2.md) (figure code v2), [0012](../../docs/adr/0012-boot-time-conversion-gift-migration.md)
(conversion gift at boot). Sibling plan that this one must match: [017 plan §4.3](../017-chibi-runner-game-coins-store/plan.md).

> **Round 2 (2026-11-02, analysis N1 – N6, V26-32):** N1 release gates incl. "012 + 016 built" (§4.4, §12); N2 the
> `ensureConverted` calls belong to the conversion task (§4.2, §4.7); N3 dev endpoints (§4.2, contracts); N4 the
> `FIGURE_CONVERSION` token file comes with 017's `GameWalletModule` part 2 (§4.2, §4.5); N5 rollback gifts confirmed by
> V26-32 (§8 Interpretation 7, §12, ADR-0012); N6 how QA checks "figure unchanged" (§7, §11).

**Status legend used throughout:** **Exists** = built for V26-19 (tasks T001–T006, done 2026-11-02), stays as is ·
**Rework** = built, changes now · **New** = added now.

## 1. Summary

011 was planned and built for V26-19 (S10 wall, photos, S12, GV photo viewer, an editable "Nhân vật của tôi" section on
S10). The approved amendments V26-25 / V26-28 change only the chibi part: the S10 figure area becomes **display-only**
(animated 3D figure + button), all choosing moves into a **"Nhân vật của tôi" modal** (full screen < 1024 px, centred
dialog ≥ 1024 px) with a "Cơ bản" part (base, **6 skin tones**, hair, hair colour, garment colours) and a "Trang bị của tôi"
grid of items the HV **owns in 017**; the catalogue gains skin, the **"Bộ trang phục"** group (Áo dài Việt Nam, Đầm búp bê
xòe) and Nón lá, Cờ Việt Nam, Thanh kiếm, Tấm bằng "HSK9"; a save wearing an unowned item is refused; pre-V26-25 figures
keep their items as **"Quà chuyển đổi"** and get skin "Sáng" (REQ-19).

Approach: (1) **`@sat/shared` `chibi.ts` v2** (foundation, test-first): catalogue, wearing rules `wear()`, equality ignoring hidden colours,
**figure code v2** — 13 positional characters, append-only, 10-character legacy codes decode forever (ADR-0011); (2)
**drawing** of skin / outfit / new items in the shared `features/chibi/figure.ts` (so S09 of 008 and S08 of 006 draw them
with no change of their own) and inline-SVG **`ItemArt`** for 011's tiles and 017's Store; (3) **API**: the figure save
validates v2 + the outfit rule + ownership through 017's `OwnedItems`; a new `GET /api/me/figure/items`; an idempotent
**boot-time conversion** grants "Quà chuyển đổi" through `OwnedItems.grantConversion` (ADR-0012); (4) **web**: display-only
area + URL-driven modal (`/hv/ho-so?hop=nhan-vat`, the link 017 uses). REQ-1 – REQ-15 are unchanged and not re-built.

## 2. Technical Context

| Item | Decision |
|------|----------|
| Language / runtime | TypeScript 6 strict, ESM, Node 24 (unchanged) |
| Frameworks / libraries | NestJS 12 + Mongoose 9 + Zod 4 (api); React 19 + Zustand 5 + React Router 8 data mode + `three` 0.186.1 lazy chunk (web); **no new dependency** |
| Storage | MongoDB 8 standalone: existing `profiles` gains optional `figureGiftCode` (conversion marker per code); ownership is 017's `game_wallets.owned` (read / gift through `OwnedItems`) |
| Testing | Foundation, test-first (Vitest): `packages/shared/src/chibi.ts` v2, `profile.ts` messages / schemas, `apps/web/src/styles/tokens.css` (token presence test). Module: no hand-written tests — `test-cases.md` (updated by `/module 011`) run by QA with Playwright MCP (E2E + API) |
| Target platform | One Docker image (unchanged); HV 360–430 px mobile-first and ≥ 1024 px; GV desktop (no GV change in this re-plan) |
| Performance goals | NFR-9: 3D on S10 ≤ 3 s after the rest of S10, modal ready ≤ 1 s, choice → preview ≤ 200 ms, ≥ 30 fps median; NFR-1 unchanged (S10 ≤ 2 s without waiting for 3D) |
| Constraints | Spec is read-only; 017 owns wallet / prices / ownership storage and `store.ts`; 008 owns S09 (only draws via shared `figure.ts`); 007 untouched; 009's T15 still not built (photo part of AC-12.2 / AC-12.3 on T15 stays deferred, unchanged from the first plan) |

## 3. Constitution Check

| Article | Status | Notes |
|---------|--------|-------|
| I. Spec is the source of truth | ✅ | Every changed behaviour maps to an AC of the approved spec (§7), incl. V26-31 (AC-16.7 hidden colours, AC-16.11 garment palettes in "Cơ bản", NFR-9 28 tiles, NFR-10 → AC-16.16). Plan-level choices the spec leaves open are listed in §8 "Interpretations" (no requirement changed). The handheld rule drawn in the shared `figure.ts` is 008's decision (008 V26-29, not yet approved) — release gate in §4.5 / §12. |
| II. Verified behaviour | ✅ | Foundation changes test-first: `chibi.ts` v2 (catalogue pins, append-only pins of every v1 list prefix, schema + outfit rule, wear rules as property-style loops, v1/v2 codec round-trips, `figureEquals` ignoring hidden colours, alt text), `profile.ts` (messages, `ownedFigureItemsSchema`), `styles/tokens.test.ts` (every skin / palette id has a token). Module code (API service, web pages) gets no hand-written tests; every new / reworded AC gets ≥ 1 E2E or API case in `test-cases.md`, run by QA (`/test-module 011`). The shared drawing / codec changes are regression-checked by replaying the saved scripts of 008 and 006 (§11). |
| III. Traceability | ✅ | §7 maps REQ-1 … REQ-19 → components → test level; QA scripts cite `011:AC-n.m`; the new ACs (AC-16.11 – AC-16.21, AC-17.10, AC-18.5, AC-19.1, AC-19.2) get test cases. |
| IV. Simplicity | ✅ (see §14) | No new dependency, no new collection, no new env var. Reuses the existing preview scene, `Overlay`/`Dialog`, `useBlocker`, `FiguresReader`, 017's `OwnedItems`. Deviations: one boot-time conversion with a safety net (§14). |
| V. Security by default | ✅ | `@Roles('HV')` + session `userId` for every figure route (GV → 404); strict Zod body; catalogue + outfit rule + ownership checked server-side (AC-17.4); owned items only of the caller (AC-18.5); dev endpoints only with `devHelpers`; one documented tenancy exception (the boot batch, §9 / §14). |
| VI. Observability | ✅ | `profile.figure.save` (ok / rejected + group + reason + itemId), `profile.figure.reset`, `profile.figure.conversion_gift` (items), `profile.figure.conversion_batch` (counts, ms) — ids only, no names / e-mails (NFR-11). |
| VII. Small, reversible changes | ✅ | Expand-only schema (optional `figureGiftCode`, never read or written by the previous image); stored codes never rewritten; old image still reads legacy codes; legacy codes it saves during a rollback / rolling deploy are converted afterwards (per-code marker, §12); rollback with 017 together. Every task keeps the build green — T009's caller updates and the T014 / T015 split are in §4.7. |
| VIII. Single toolchain contract | ✅ | Only `node .sdd/scripts/sdd.mjs run …` / `… run test:modules -- 011`. |

## 4. Architecture

```mermaid
flowchart LR
  subgraph Shared["@sat/shared (foundation)"]
    CH[chibi.ts v2<br/>catalogue · wear · code v2 · describe]
    ST[store.ts — 017<br/>STORE_ITEMS · wornPurchasables]
    ST --> CH
  end
  subgraph Web["apps/web"]
    S10[ProfilePage S10] --> FA[FigureSection<br/>display-only area]
    FA -->|button / ?hop=nhan-vat| WD[WardrobeDialog<br/>modal]
    WD --> BC[BasicChoices] & OG[OwnedItemsGrid] & FP[FigurePreview]
    OG --> IA[chibi/ItemArt.tsx]
    FA & FP --> PS[chibi/preview-scene.ts] --> FIG[chibi/figure.ts]
    POD[008 S09 podium-scene] --> FIG
    CHE[006 S08 cheer-scene] --> FIG
    S24[017 S24 Store] --> IA & FIG
  end
  subgraph API["apps/api"]
    FC[FigureController /api/me/figure, /items] --> FS[FigureService]
    FS --> OI[017 OwnedItems<br/>global GameWalletModule]
    CONV[FigureConversion<br/>onApplicationBootstrap] --> OI
    FS --> CONV
    FS & CONV --> PR[(profiles)]
    FR[FiguresReader — 008, 017] --> PR
  end
  WD -- GET/PUT/DELETE /me/figure, GET /me/figure/items --> FC
  WD -- Đến Cửa hàng --> S24
```

### 4.1 What exists and stays (REQ-1 – REQ-15, parts of REQ-16 – REQ-18)

S10 wall and its blocks, password, photos (client crop + re-encode, server byte checks, access-checked
`/api/profile-photos/:fileId`, 20 / 24 h), S12 and the common-class rule, members' avatars, GV viewer + "Gỡ ảnh",
removal notice + tab dot, purge on delete (`ProfilePurge` in 003's `onStudentDeleted` chain), `ProfileFiguresModule`
(`FiguresReader.codes()` / `.avatars()` for 008 and 017), `PUT/DELETE/GET /api/me/figure` routes (last write wins,
AC-17.7), default-figure rule, starter-set rule, dirty state, reset with confirmation, no-WebGL text list, reduced-motion
still preview. The first plan's decisions remain (no image library, compact code, `ProfileFiguresModule` against a cycle
with 008).

### 4.2 API — rework / new (`apps/api/src/modules/profile/`)

- **`FigureService` (rework).** `save`: `figureRejection(body)` (shape, catalogue, outfit rule) → 400 with
  `details { group, reason: 'invalid' | 'outfitConflict' }`; then `wornPurchasables(figure)` (017 `store.ts`) ⊆
  `OwnedItems.ownedIds(ws, userId)` else 400 `details { group, reason: 'notOwned', itemId }` (AC-17.4); write
  `encodeFigure(figure)` (13 chars, the figure as sent — hidden colours included, data-model §2.2) with the existing
  upsert. `get`: decode (v1 or v2). New `items()`: `OwnedItems.list(ws, userId)` → `{ itemIds }` in catalogue order
  (AC-16.12). `get`, `save` and `items` first call `FigureConversion.ensureConverted(p.workspaceId, p.userId)` (one
  `findOne` on the HV's row through the unique `{ workspaceId, userId }` index; converts when the row's `figure` is a
  legacy code **and** `figureGiftCode ≠ figure` — ADR-0012 safety net). **Task split (analysis N2):** the ownership
  check, `items()` and the v2 save / get belong to the save-check task (T014), which does not reference
  `FigureConversion`; the three `ensureConverted` calls are added by the conversion task (T015) in the same commit that
  creates `FigureConversion` (§4.7).
- **`FigureConversion` (new, `figure-conversion.ts`).** `@Injectable` `OnApplicationBootstrap`: `runBatch()` over all
  workspaces (data-model §5), awaited before the API listens; `ensureConverted(workspaceId, userId)` for one HV — the
  signature of 017's `FigureConversionApi` (017 contracts/ports.ts §5): idempotent, resolves without doing anything when
  the HV has no profile row or no unconverted legacy code, never throws for a missing row. **Provided and exported by
  011's global `ProfileFiguresModule` (`figures.module.ts`)**, which also binds 017's port:
  `{ provide: FIGURE_CONVERSION, useExisting: FigureConversion }` (token declared by 017 in
  `apps/api/src/modules/game/figure-conversion.port.ts`, a token + interface file **created by 017's `GameWalletModule`
  part 2 task (017 T011)**, the same task that exports `OwnedItems` — so 011's conversion task waits for nothing later in
  017; analysis N4 / 017 F25). 017's `StoreService` calls it (`@Optional()`, added by 017's Store API task) at the start of
  `GET /api/store` and `POST /api/store/purchases`, so S24 never offers or sells an item worn in an unconverted legacy
  code. Both call sites and the batch use one private
  `convert(row)`: decode (an unreadable legacy code → items `[]`, still marked, logged `result: 'unreadable'`),
  `OwnedItems.grantConversion`, then the conditional mark `updateOne({ _id, figure: code }, { $set: { figureGiftCode:
  code } })`. The marker is **per code**, so a different legacy code stored later (previous image during a rolling deploy
  or a rollback) is converted again — and gifted (decision in §12, ADR-0012). Injects the `profiles` model and 017's
  `OwnedItems` (global `GameWalletModule` — no module import, no cycle). `runBatch()` is the only cross-workspace read of
  `profiles` (tenancy exception, §9 / §14); `ensureConverted` uses `scoped()`.
- **`FigureController` (rework).** Adds `GET /api/me/figure/items` (HV). Body parsing stays in the service (the rejection
  group is needed for NFR-11).
- **`ProfileDevController` (rework, dev/test only, analysis N3).** Three distinct behaviours:
  - `POST /api/dev/profile/figure` `{ userId, code }` stores a raw code and **clears `figureGiftCode`** (stands in for a
    save of the previous image) — the only endpoint that clears the marker;
  - `POST /api/dev/profile/convert-figures` runs `runBatch()` and returns `{ scanned, converted, unreadable, granted }`; it
    **clears nothing** (converted rows get `figureGiftCode = figure`, so a second call reports `scanned: 0`);
  - `GET /api/dev/profile/:userId` (exists) additionally returns `figureGiftCode`.
- **`profile.model.ts` (rework):** `figureGiftCode: string | null` (default null, `maxlength: 16`).
  **`figures.module.ts` (rework, global `ProfileFiguresModule`) is edited:** it provides + exports `FigureConversion`
  and binds `FIGURE_CONVERSION` (above). `ProfileModule` (`profile.module.ts`) **stays as it is** — it still holds
  `FigureService` and the controllers, and `FigureService` injects the exported `FigureConversion`. No Nest
  module import between 011 and 017 (011 imports only the token file): both modules are global and the provider graph is acyclic (`FigureConversion → OwnedItems`,
  `StoreService → FIGURE_CONVERSION`).
- Unchanged: `FiguresReader` (codes go out as stored — v1 or v2 — and every consumer decodes with `drawableOf`),
  `ProfilePurge` (017's `GamePurge` deletes ownership in the same 003 chain), every photo / S12 / GV class.

### 4.3 Web — rework / new

- **`features/profile/FigureSection.tsx` (rework → display-only area, AC-16.1, AC-17.8, AC-17.9, AC-16.16).** Title
  "Nhân vật của tôi", the line `M.figureSeenBy`, `FigurePreview` with `interactive={false}` (no drag, no rotate buttons),
  button "Nhân vật của tôi" (disabled while the figure is loading or failed — AC-17.8; error state "Không tải được nhân
  vật. Vui lòng thử lại." + "Thử lại"). Opening = `navigate({ search: <hop query> }, { state: { wardrobe: 'button' } })`.
  The area renders `WardrobeDialog` whenever `hop=nhan-vat` is in the URL and the figure has loaded (AC-16.19); with a
  load error the query is dropped (`replace`) and the area shows its error. **The query stays in the URL while the modal
  is open** (it is the modal's open state, so Back closes it — AC-17.6) **and is removed when the modal closes** (the same
  rule 017's contracts/ports.ts §4 states, as corrected by 017's plan). The query and the S24 path are not written as
  literals: 011 imports the shared link constants `WARDROBE_QUERY` (`hop=nhan-vat`), `WARDROBE_PATH` and `STORE_PATH`
  from `@sat/shared` (`packages/shared/src/store.ts`), created by 017's store-contract task per 017's plan / contracts
  ports.ts §4.
- **`features/profile/WardrobeDialog.tsx` (new, AC-16.2 – AC-16.21, AC-17.1 – AC-17.10).** UI-kit `Dialog` (`size="xl"`,
  `className="wd"`, title "Nhân vật của tôi"); CSS makes it full screen below 1024 px and keeps the preview `sticky` at the
  top of the scrolling body (AC-16.17). On open: `draft = saved ?? DEFAULT_FIGURE` and `loadItems()` (fresh every
  opening). Parts: `FigurePreview interactive` (drag + "Xoay trái" / "Xoay phải", AC-16.6), status line "Có thay đổi chưa
  lưu", `BasicChoices`, `OwnedItemsGrid`, footer "Lưu" (disabled unless dirty and items loaded — AC-16.7, AC-17.10),
  "Hủy thay đổi", "Đặt lại mặc định" (disabled without saved figure — AC-17.3; `ConfirmDialog` with the AC-17.2 text),
  "Đến Cửa hàng" (navigates to the shared Store path constant, `/tu-hoc/cua-hang` — AC-16.18), "Đóng". **Closing** (Đóng, Esc, scrim, Back): if dirty →
  `ConfirmDialog` "Bạn có thay đổi nhân vật chưa lưu. Rời đi mà không lưu?" with "Ở lại" (autofocus, default) / "Rời đi"
  (AC-17.6); else close at once. Close = `navigate(-1)` when the modal was opened by the S10 button (state flag), else
  `navigate({ search: '' }, { replace: true })`; focus then goes to the "Nhân vật của tôi" button (NFR-10). One
  `useBlocker` while the modal is open: `dirty && (pathname changes || hop param disappears)` covers Back, tab bar and
  "Đến Cửa hàng"; "Rời đi" discards and `proceed()`s (research R4).
- **`features/profile/BasicChoices.tsx` (new).** Native radio groups: "Nhân vật gốc" (Nam · Nữ, none checked on the
  default figure + `M.pickBase` — AC-16.2, AC-16.3 starter sets), "Màu da" (6 swatches, "Màu da: Bánh mật"), "Tóc" (6) +
  "Màu tóc" (8), then the palettes of the garments being worn: "Màu áo" + "Màu quần / váy", or "Màu bộ trang phục"
  while an outfit is worn (AC-16.5, AC-16.11 as amended by V26-31, AC-16.20). All disabled on the default figure
  (AC-16.2). Each pick → `setDraft(next)` (AC-16.4); a pick changes only the picked field (hidden colours stay as they
  are).
- **`features/profile/OwnedItemsGrid.tsx` (new, AC-16.12 – AC-16.15, AC-16.20, AC-16.21, AC-17.10).** Groups in
  `WEARABLE_SLOTS` order with headings "Nón", "Áo", "Quần / Váy", "Bộ trang phục", "Phụ kiện", "Giày dép" (empty groups
  hidden); tiles in `STORE_ITEMS` order: `<button aria-pressed>` with `ItemArt`, name, "Cao cấp" (tier `premium`), "Đang
  mặc" (`isWorn`); click → `toggleWorn(draft, slot, option)`. Empty → `M.noItems` + "Đến Cửa hàng" (AC-16.15). Error →
  "Không tải được trang bị của bạn. Vui lòng thử lại." + "Thử lại" (AC-17.10). Tiles disabled on the default figure.
- **`features/profile/FigurePreview.tsx` (rework).** `interactive` prop (rotate buttons and drag only when true); the
  no-WebGL list (AC-17.9) shows base, "Màu da", hair + colour and the worn item of every group (outfit replaces top /
  bottom lines); `role="img"` + `aria-label={describeFigure(figure)}` (NFR-10); host carries `data-figure`
  (= alt text, listing only visible colours), `data-figure-code` (encoded figure, hidden colours included) and
  `data-animate` for QA. Accepts `running` to pause.
- **`features/profile/figure-store.ts` (rework).** Adds `items: { status, ids }` + `loadItems()`, `dirty` computed by
  callers with `figureEquals` (ignores hidden colours — AC-16.7, V26-31), `save` maps 400 → `M.figureInvalid`, other failures →
  `M.figureSaveFailed` (AC-17.4, AC-17.5) and keeps the draft; `reset` as today. One store for area and modal, so a save
  updates the S10 area at once (AC-17.1).
- **`features/chibi/figure.ts` (rework).** Skin material from `palette.skins[f.skin]`; `outfit` meshes (áo dài: long fitted
  tunic with side slits over basic trousers in the outfit colour; đầm búp bê xòe: flared dress) replacing top + bottom;
  hat `nonLa` (conical); accessories `flag` (red, yellow star), `sword`, `diploma` ("HSK9" canvas texture) held in the
  right hand like the wand; `HANDHELD = {wand, flag, sword, diploma}` not drawn in `champion` / `clap` (generalises the
  existing wand rule; **this rule is 008's decision — 008 §8 / V26-29, see §4.5**: one constant, changed to whatever 008
  approves). `readChibiPalette` adds `skins`. Signature of `buildFigure` unchanged.
- **`features/chibi/preview-scene.ts` (rework).** Options `{ animate, interactive }`; handle gains `setRunning(on)` (the
  S10 area stops its loop while the modal is open — research R5); dataset `figureCode`, `animate`.
- **`features/chibi/ItemArt.tsx` (new).** `ItemArt({ itemId, size = 56 })`: one inline SVG per purchasable item (28),
  colours from tokens, `aria-hidden` (the tile names the item); also used by 017's S24 and T28.
- **`styles/tokens.css` (rework, foundation).** `--skin-rosy … --skin-dark`; `--figure-skin` becomes an alias of
  `--skin-light`.

### 4.4 Ownership split with 017 (matches 017 plan §4.3) and order of work

| Concern | Owner | Interface |
|---------|-------|-----------|
| `chibi.ts` v2: ids + labels, skin, outfit group + colour, new items, basic outfit, `wear()` / `takeOff` / `toggleWorn` / `isWorn`, schema, code v2 + legacy decode, `describeFigure` | **011** (foundation) | contracts/chibi-v2.ts |
| `store.ts`: `STORE_ITEMS` (order, tier, default price), `wornPurchasables`, `itemName`, Store DTOs | 017 | 011 imports order, tier, `wornPurchasables` |
| Wallet, prices, ownership storage; `OwnedItems.list / ownedIds / grantConversion`; `GamePurge` | 017 | 017 contracts/ports.ts |
| Drawing skin / outfit / new items (`figure.ts`), `ItemArt.tsx`, preview options | **011** | 017 adds the `run` pose and `ChibiStage.tsx` afterwards |
| Modal, display-only S10 area, `?hop=nhan-vat`, save-time ownership check, conversion gift (AC-19.1), legacy skin "Sáng" (AC-19.2) | **011** | — |

Order (same as 017 §4.3): (1) **011 `chibi.ts` v2 + `profile.ts` + skin tokens** (foundation) → (2) 017 `store.ts` /
`game.ts` → (3) 017 `GameWalletModule` (`OwnedItems`, `GamePurge`) → (4) **011** `figure.ts` drawing + `ItemArt` +
preview options, then API (save check, items, conversion), then web (area + modal) → (5) 017 rest. The `figure.ts`
drawing task only needs (1) and may run in parallel with (2) – (3). Step (3) includes 017's `FIGURE_CONVERSION` token
file (created with `GameWalletModule` part 2), so 011's conversion task needs nothing from step (5).

**011 ships with 017 (§12) — and therefore under 017's release gates (analysis N1):** (1) 008 V26-29 approved, (2) the
008 and 006 saved scripts replay green, (3) **012 and 016 built** and 017 `verified` (017 is released to production only
after them — 017 spec §10 / plan §12, decisions V26-31). The rework may be built and QA'd now; releasing 011 earlier than
017 would need a product decision that separates 011 from 017 (a spec change via `/sdd-clarify`), not a plan choice.

### 4.5 Dependencies on other modules

- **008 (V26-29, `clarified`):** S09 draws skin, "Bộ trang phục" and the premium items **through 011's `figure.ts`** — no
  008 code change is needed for the drawing. Drawing skin / outfit on S09 rests on 011's approved ACs (AC-17.1, AC-19.1,
  AC-19.2). **The handheld rule is not 011's:** not drawing Cờ Việt Nam / Thanh kiếm / Tấm bằng "HSK9" (like "Gậy phép
  thuật") in the two-hand poses `champion` / `clap` comes only from 008 §8 V26-29 (011 §8 / §10 leave it to 008). T012
  implements it as V26-29 states, as one `HANDHELD` constant in `figure.ts`. **Release gate:** 008's V26-29 amendment
  must be approved before 011 + 017 are released (§12); if 008 approves a different rule, T012's `HANDHELD` drawing is
  changed to follow 008 (no 011 AC changes). Verifying S09 (008 AC-7.8) belongs to 008's own plan / QA after its
  re-approval; 011 only replays 008's existing saved scripts as a regression check (§11).
- **006 (S08 cheering chibi):** reads `GET /api/me/figure` (v2 object) and draws with `figure.ts`; no 006 change. The
  working tree has uncommitted 006 edits in `cheer-scene.ts` / `ExamTakePage.tsx` — 011 does not touch those files.
- **017:** `OwnedItems` (step 3), `store.ts` (step 2) incl. the link constants `WARDROBE_QUERY` / `WARDROBE_PATH` /
  `STORE_PATH` (017's store-contract task, T005 in 017's current tasks.md; 011 T018 / T019 import them), the
  `FIGURE_CONVERSION` token file `apps/api/src/modules/game/figure-conversion.port.ts` (**created by 017 T011**,
  `GameWalletModule` part 2 — 017 plan §4.3 step 3, contracts/ports.ts §5; 011's conversion task T015 binds it; 017 T032
  later only injects it), S24 route `/tu-hoc/cua-hang` (AC-16.18 navigates there;
  017 T009 adds the route, T033 the page), dev helper `POST /api/dev/game/wallet` (017 T013 — QA gives an HV owned items)
  and `GET /api/store` (017 T032 — QA checks the conversion gift as "Đã sở hữu"). **011's QA run (`/test-module 011`)
  therefore needs 017 T009, T013, T032 and T033 done** (AC-16.12 – AC-16.15, AC-16.18, AC-16.20, AC-16.21, AC-17.4,
  AC-19.1).
- **009:** T15 photo part of AC-12.2 / AC-12.3 still waits for 009 (unchanged).

### 4.6 Rework list (existing code that changes)

| File | Change | ACs |
|------|--------|-----|
| `packages/shared/src/chibi.ts` | v2 catalogue (skin, outfit, Nón lá, Cờ, Kiếm, Tấm bằng), `CHIBI_BASIC`, `WEARABLE_SLOTS`, wearing rules (hidden colours kept), `figureEquals` ignoring hidden colours, code v2 + v1 decode, rejection `{ group, reason }`, female starter without bow / skirt, `describeFigure` v2 | AC-16.3, AC-16.5, AC-16.7, AC-16.13 – AC-16.21, AC-17.4, AC-19.2, NFR-10 |
| `packages/shared/src/chibi.test.ts` | rewritten for v2 + append-only pins | (foundation) |
| `packages/shared/src/profile.ts` (+ test) | AC-17.2 confirm text, AC-17.6 leave text + "Rời đi", new texts (AC-16.15, AC-17.10, "Đang mặc", "Cao cấp", "Đến Cửa hàng"), `ownedFigureItemsSchema`, `figureRejectionSchema` | AC-16.12, AC-16.15, AC-17.2, AC-17.6, AC-17.10 |
| `apps/web/src/styles/tokens.css` | skin tokens | AC-16.5 |
| `apps/web/src/features/chibi/figure.ts` | skin, outfit, new items, handheld rule | AC-16.4, AC-17.1, AC-19.2 (+ 008 AC-7.8) |
| `apps/web/src/features/chibi/preview-scene.ts` | `interactive`, `setRunning`, datasets | AC-16.1, AC-16.6, AC-16.16, NFR-9 |
| `apps/web/src/features/profile/FigureSection.tsx` | editable section → display-only area + modal host | AC-16.1, AC-16.11, AC-16.19, AC-17.8 |
| `apps/web/src/features/profile/FigurePreview.tsx` | `interactive`, v2 choice list, datasets | AC-16.6, AC-17.9, NFR-10 |
| `apps/web/src/features/profile/figure-store.ts` | owned items, messages | AC-16.12, AC-17.1, AC-17.4, AC-17.5, AC-17.10 |
| `apps/web/src/features/profile/profile.css` | area, modal (full screen < 1024 px, sticky preview), tiles | AC-16.17, NFR-10 |
| `apps/api/src/modules/profile/figure.service.ts` | T009: compile fix for the new `figureRejection` result (§4.7); T014: v2, ownership check, `items()`; T015: the `ensureConverted` calls on `get` / `save` / `items` | AC-17.1, AC-17.4, AC-16.12, AC-19.1 |
| `apps/api/src/modules/profile/profile.controller.ts` | `GET me/figure/items`; dev endpoints | AC-16.12, AC-19.1 |
| `apps/api/src/modules/profile/profile.model.ts`, `figures.module.ts` | `figureGiftCode`; `FigureConversion` provider + export + `FIGURE_CONVERSION` binding for 017 | AC-19.1 |
| `docs/design/DESIGN.md` (S10 section) | display-only area, modal, skin swatches, tiles (implementer, with the web task) | — |
| `specs/011-student-profile/test-cases.md` | TC-042 – TC-050 rewritten for the modal; new TCs for the new ACs (by `/module 011`, not by this plan) | — |

### 4.7 Keeping the build green commit by commit (T009 → T019)

`chibi.ts` v2 (T009) changes types that the V26-19 code uses; the module rework lands only in T014 – T019. T009 therefore
carries the **minimal compile-level caller updates** below so that `sdd run typecheck`, `test` and `build` stay green after
its commit (Constitution VII). Behaviour of the interim branch is not released (011 + 017 ship together after T019, §12).

| Caller | Change in T009 | Why it is enough |
|--------|----------------|------------------|
| `apps/api/src/modules/profile/figure.service.ts` | **Required.** `const rejection = figureRejection(body)`; log `{ action: 'profile.figure.save', result: 'rejected', group: rejection.group, reason: rejection.reason }`; `AppError(400, VALIDATION_ERROR, M.figureInvalid, { group, reason })` | `figureRejection` returns `{ group, reason }` instead of the group string; this is already the final error shape (T014 adds `notOwned` + `itemId`) |
| `apps/web/src/features/profile/FigureSection.tsx` | None, provided `CHIBI_SLOTS` stays `as const` (checked with `satisfies`, contracts/chibi-v2.ts) so `CHIBI_SLOTS[g]` keeps its literal type and the `'colorLabel' in slot` narrowing compiles. If typecheck still fails, only a type-level fix (e.g. `slot.colorLabel ?? ''`) — no UI change | `GROUPS` is an explicit list; the draft spreads v2 objects (`STARTER_FIGURES` / saved / `DEFAULT_FIGURE` are v2), so saves send all 13 keys |
| `apps/web/src/features/profile/FigurePreview.tsx` | None | `ChoiceList` reads labels through `CHIBI_SLOTS` / `CHIBI_COLORS`; skin / outfit lines are added in T016 |
| `apps/web/src/features/profile/figure-store.ts` | None | `ChibiFigure` widens to 13 fields; every value comes from `myFigureSchema` (v2) or `DEFAULT_FIGURE` |
| `apps/web/src/features/chibi/figure.ts`, `preview-scene.ts` | None | the hat `switch` has `default: break`, accessories are `if` chains — new options are simply not drawn until T012 |
| `apps/web/src/features/exams/CheerChibi.tsx`, `apps/web/src/features/scoring/Podium.tsx`, `packages/shared/src/profile.ts` (+ test) | None | use `myFigureSchema` / `drawableOf` / `DEFAULT_FIGURE`, which keep their names; `profile.test.ts`'s starter round-trip still holds |

**T014 / T015 (analysis N2).** T014 (save check, `items()`, `GET /api/me/figure/items`) compiles without
`FigureConversion`: it neither imports nor calls it. T015 creates `figure-conversion.ts`, provides / exports it in
`figures.module.ts`, binds `FIGURE_CONVERSION` (token file from 017 T011) and adds the three `ensureConverted` calls to
`figure.service.ts` — one commit, build green. Interim between the two (unreleased): a legacy figure wearing a
purchasable item is not yet converted, so its save is refused by the ownership check until T015 lands.

Interim behaviour (accepted, unreleased): the V26-19 editor stays on S10 until T019; it lists the new hat / accessory
options (Nón lá, Cờ, Kiếm, Tấm bằng) as free choices and saves them without an ownership check until T014; it offers no
skin or outfit choice. Any other caller that typecheck reports is fixed in T009 at type level only.

### File Structure Plan

```text
# Foundation (test-first)
~ packages/shared/src/chibi.ts                 # catalogue v2, CHIBI_SKINS, CHIBI_BASIC, WEARABLE_SLOTS, OUTFIT_DEFAULT_COLOR,
                                               #   figureSchema v2 (+ outfit rule), figureRejection {group, reason},
                                               #   wear / takeOff / isWorn / toggleWorn, isPurchasable, optionLabel / skinLabel / colorLabel,
                                               #   encodeFigure v2, decodeFigure v1+v2, isLegacyFigureCode, figureEquals (ignores hidden colours),
                                               #   describeFigure v2, drawableOf; DEFAULT_FIGURE / STARTER_FIGURES v2
~ packages/shared/src/chibi.test.ts            # catalogue + v1 prefix pins, schema / outfit rule, wear rules (property-style), codec, alt text
~ packages/shared/src/profile.ts               # PROFILE_MESSAGES (AC-16.15, AC-17.2, AC-17.6, AC-17.10, tile labels), ownedFigureItemsSchema,
                                               #   figureRejectionSchema
~ packages/shared/src/profile.test.ts          # messages verbatim; schemas; starter / legacy expectations
~ apps/web/src/styles/tokens.css               # --skin-rosy … --skin-dark; --figure-skin alias
+ apps/web/src/styles/tokens.test.ts           # every CHIBI_COLORS id has --chibi-<id>, every CHIBI_SKINS id has --skin-<id>

# API (module 011)
~ apps/api/src/modules/profile/figure.service.ts      # v2 save (shape, outfit rule, ownership via OwnedItems), get, items(), ensureConverted
+ apps/api/src/modules/profile/figure-conversion.ts   # FigureConversion: onApplicationBootstrap runBatch(), ensureConverted(p) — ADR-0012
~ apps/api/src/modules/profile/profile.controller.ts  # FigureController GET /me/figure/items; ProfileDevController figure + convert-figures
~ apps/api/src/modules/profile/profile.model.ts       # figureGiftCode (conversion marker per code)
~ apps/api/src/modules/profile/figures.module.ts      # global ProfileFiguresModule: provide/export FigureConversion, bind 017's FIGURE_CONVERSION

# Web (module 011)
~ apps/web/src/features/chibi/figure.ts               # skin tones, outfit group, Nón lá, Cờ / Kiếm / Tấm bằng, HANDHELD rule; readChibiPalette.skins
~ apps/web/src/features/chibi/preview-scene.ts        # { animate, interactive }, setRunning, data-figure-code / data-animate
+ apps/web/src/features/chibi/ItemArt.tsx             # inline SVG per purchasable item (011 tiles, 017 S24 / T28)
~ apps/web/src/features/profile/FigureSection.tsx     # display-only area + modal host (?hop=nhan-vat)
+ apps/web/src/features/profile/WardrobeDialog.tsx    # "Nhân vật của tôi" modal: preview, parts, buttons, close / leave guard
+ apps/web/src/features/profile/BasicChoices.tsx      # Nhân vật gốc, Màu da, Tóc, Màu tóc, garment colours
+ apps/web/src/features/profile/OwnedItemsGrid.tsx    # "Trang bị của tôi" tiles, empty / error states
~ apps/web/src/features/profile/FigurePreview.tsx     # interactive flag, v2 no-WebGL list, datasets, running
~ apps/web/src/features/profile/figure-store.ts       # owned items status + load, messages
~ apps/web/src/features/profile/profile.css           # area, modal layout, sticky preview, tiles, swatches

# Docs
~ docs/design/DESIGN.md                               # S10 figure area + modal (implementer, web task)
# done with this plan: specs/011-*/plan.md, research.md, data-model.md, contracts/*; docs/adr/0011, 0012, README; tech.md rules
```

## 5. Data Model

See [data-model.md](data-model.md): `profiles` (+ `figureGiftCode`), catalogue v2 with code-order ids and basic outfit,
hidden colours and equality, default / starter sets, skin tokens, wearing rules, code v2 layout and legacy decoding, ownership reads,
conversion algorithm and invariants. No new collection; expand-only.

## 6. Interfaces & Contracts

| Route | Status | Purpose | ACs |
|-------|--------|---------|-----|
| `GET /api/me/profile` | Exists | S10 data | REQ-1 – REQ-4, REQ-15 |
| `POST/DELETE /api/me/profile/photos/:kind`, `GET/POST /api/me/profile/notice[/ack]` | Exists | photos, notice | REQ-5 – REQ-7, AC-13.2 |
| `GET /api/students/:id/profile` (HV) | Exists | S12 | REQ-8 – REQ-11 |
| `GET /api/profile-photos/:fileId`, `GET/DELETE /api/students/:id/photos/:kind` (GV) | Exists | photo access, GV viewer | REQ-12 – REQ-14 |
| `GET /api/me/figure` | Rework (v2 object, safety-net conversion) | saved figure | AC-16.1, AC-16.19, AC-17.8, AC-19.2 |
| `PUT /api/me/figure` | Rework (v2 body, outfit rule, ownership) | save | AC-17.1, AC-17.4, AC-17.5, AC-17.7 |
| `DELETE /api/me/figure` | Exists | reset | AC-17.2, AC-17.3 |
| `GET /api/me/figure/items` | **New** | owned item ids, catalogue order | AC-16.12, AC-16.15, AC-17.10, AC-18.5 |
| `POST /api/dev/profile/figure`, `POST /api/dev/profile/convert-figures` | **New**, dev/test only | QA preconditions for REQ-19 | AC-19.1, AC-19.2 |

Machine-readable: [contracts/figure-api.openapi.yaml](contracts/figure-api.openapi.yaml) (figure routes + error details)
and [contracts/chibi-v2.ts](contracts/chibi-v2.ts) (shared surface). Error model unchanged: 400 `VALIDATION_ERROR` with
`details { group, reason, itemId? }` for every refused save (UI shows `M.figureInvalid` — AC-17.4), 404 for GV / unknown,
401 / 403 as everywhere. Web routes: S10 `/hv/ho-so`, modal state `?hop=nhan-vat` (kept while the modal is open,
removed on close), "Đến Cửa hàng" → `/tu-hoc/cua-hang` — both through the shared path constants in `@sat/shared` defined
per 017's plan (`WARDROBE_QUERY`, `WARDROBE_PATH`, `STORE_PATH` in `packages/shared/src/store.ts`, 017 contracts/ports.ts
§4), never as literals in 011's code. Every user-visible string lives once in `PROFILE_MESSAGES` (verbatim from the
spec).

## 7. Requirement Coverage

Test level: **QA-E2E** = UI case run by QA with Playwright MCP (saved script); **QA-API** = API case; **Unit** = foundation
Vitest. QA reads the drawn figure from the preview's `aria-label` / `data-figure` (alt text) and `data-figure-code`.
**Which attribute for which check (analysis N6):** "the figure is unchanged / no change" (AC-16.7 hidden colours, AC-19.2
legacy figures, AC-17.5 kept draft, AC-17.4 refused save) is checked with `data-figure` / `aria-label` — the alt text
lists **visible** colours only — together with the "Lưu" button state and the presence or absence of "Có thay đổi chưa
lưu". `data-figure-code` contains hidden colours and is 13 characters even for a 10-character legacy code, so it may
differ from the stored code while nothing visible changed; it is used **only** to check the code that was stored by a
save (AC-17.1, compared with `GET /api/me/figure` / `GET /api/dev/profile/:userId`).

| REQ | Approach | Components | Test level(s) |
|-----|----------|------------|---------------|
| REQ-1 Thông tin cá nhân S10 (AC-1.1 – AC-1.6) | **Exists.** AC-1.1 now opens a page whose figure area is the display-only one (REQ-16) — no other change | `ProfilePage`, `ProfileService.me` | QA-E2E (existing TCs) |
| REQ-2 Lớp đang học (AC-2.1 – AC-2.5) | **Exists.** 003 progress + 008 standings | `ProfileService`, `ClassRow` | QA-E2E + QA-API |
| REQ-3 Điều hướng / trống / lỗi (AC-3.1 – AC-3.4) | **Exists** | `ClassRow`, `ProfilePage` | QA-E2E |
| REQ-4 Đổi mật khẩu (AC-4.1 – AC-4.5) | **Exists** (001 rules) | `PasswordScreen`, 001 API | QA-E2E |
| REQ-5 Tải / cắt ảnh (AC-5.1 – AC-5.6) | **Exists** | `PhotoSheet`, `CropDialog`, `PhotoService` | QA-E2E |
| REQ-6 Quy tắc tệp ảnh (AC-6.1 – AC-6.6) | **Exists** | `photo-file.ts`, `photo-bytes.ts` | QA-E2E + QA-API |
| REQ-7 Gỡ ảnh / mặc định (AC-7.1 – AC-7.4) | **Exists** | `PhotoService`, `initialsOf` | QA-E2E + Unit (existing) |
| REQ-8 S12 (AC-8.1 – AC-8.6) | **Exists** | `StudentProfilePage`, `ProfileService.student` | QA-E2E + QA-API |
| REQ-9 Lối vào S12 (AC-9.1 – AC-9.5) | **Exists** | S09, `MembersSheet` | QA-E2E |
| REQ-10 Quyền xem (AC-10.1 – AC-10.6) | **Exists** | `Classmates`, routes | QA-API + QA-E2E |
| REQ-11 Thay đổi thành viên / tài khoản (AC-11.1 – AC-11.6) | **Exists** | `ProfileService`, `ProfilePurge` | QA-E2E + QA-API |
| REQ-12 Ảnh cho HV và GV (AC-12.1 – AC-12.3) | **Exists** (T15 part waits for 009) | avatars, `GvPhotoViewer` | QA-E2E |
| REQ-13 GV gỡ ảnh (AC-13.1 – AC-13.4) | **Exists** | `PhotoService.gvRemove`, notice | QA-E2E + QA-API |
| REQ-14 Riêng tư ảnh (AC-14.1 – AC-14.6) | **Exists** | photo route, byte strip | QA-API |
| REQ-15 Trang tường (AC-15.1 – AC-15.4) | **Exists**; the right column / mobile slot now holds the display-only area | `ProfilePage`, `profile.css` | QA-E2E |
| REQ-16 Area + modal (AC-16.1 – AC-16.8, AC-16.11 – AC-16.21) | **Rework + new.** Display-only area (AC-16.1, AC-16.16); URL-driven modal (AC-16.11, AC-16.17, AC-16.19); default-figure lock + starter sets without paid items (AC-16.2, AC-16.3); immediate preview (AC-16.4); 6 skin + 8 hair + garment palettes (AC-16.5, AC-16.20); drag / rotate in the modal only (AC-16.6); dirty / discard with `figureEquals` ignoring hidden colours (AC-16.7 V26-31, AC-16.8); garment palettes in "Cơ bản" (AC-16.11); owned tiles by group and catalogue order with "Cao cấp" / "Đang mặc" (AC-16.12); `toggleWorn` (AC-16.13, AC-16.14, AC-16.20, AC-16.21); empty state (AC-16.15); "Đến Cửa hàng" through the blocker (AC-16.18) | `chibi.ts` v2, `FigureSection`, `WardrobeDialog`, `BasicChoices`, `OwnedItemsGrid`, `ItemArt`, `FigurePreview`, `preview-scene.ts`, `figure.ts`, `GET /api/me/figure/items` | Unit (wear rules, catalogue, alt text) + QA-E2E (390 px and 1280 px; owned items via 017 dev wallet helper; reduced motion via `emulateMedia`) |
| REQ-17 Lưu / đặt lại / lỗi (AC-17.1 – AC-17.10) | **Rework + new.** Save keeps the modal open and updates the area (AC-17.1); reset text + owned items kept (AC-17.2, AC-17.3); server refuses shape / outfit-rule / unowned (AC-17.4); errors keep the draft (AC-17.5); leave guard for Đóng / Esc / scrim / Back / navigation (AC-17.6); last write wins (AC-17.7, exists); area load error disables the button (AC-17.8); no-WebGL list in area and modal (AC-17.9); owned-items error disables "Lưu" only (AC-17.10) | `FigureService`, `figureRejection`, `WardrobeDialog`, `figure-store`, `FigurePreview` | Unit (rejection reasons) + QA-API (forged bodies: unknown option, missing skin, `hatColor`, outfit + jacket, unowned `accessory:wings` → 400, figure unchanged) + QA-E2E (offline via `context.setOffline`, `page.route` abort on `/api/me/figure/items`, `--disable-webgl`) |
| REQ-18 Ai thấy nhân vật (AC-18.1 – AC-18.5) | **Exists** for AC-18.1 – AC-18.4 (S10, S08, S09 via codes; not on S12 / S02 / GV; purge; lock). **New** AC-18.5: owned list only on the HV's own route; nothing about items / xu in S10, S12 or GV responses | `FiguresReader`, `GET /api/me/figure/items` (session HV only), S12 DTO | QA-API (field scan of S10, S12, T11, T04, T15 responses for item / xu data; GV on `/api/me/figure*` → 404) + QA-E2E |
| REQ-19 Chuyển đổi (AC-19.1, AC-19.2) | **New.** Boot-time idempotent conversion → `OwnedItems.grantConversion` (source "Quà chuyển đổi", no xu), marker per code `figureGiftCode` (legacy codes stored later by the previous image are converted too), unreadable legacy code → nothing granted, marked, logged `unreadable`, safety net on own reads (AC-19.1, ADR-0012); v1 codes decode with skin "Sáng", outfit none, so `figureEquals` with the decoded saved figure → no "Có thay đổi chưa lưu" (AC-19.2, ADR-0011) | `FigureConversion`, `chibi.ts` codec, dev endpoints | Unit (v1 → v2 decode, equality) + QA-API (dev: legacy code `…` with `bow` + `skirt` → convert → 017 `GET /api/store` shows both owned, wallet balance and history unchanged; second run `scanned` 0; a different legacy code stored afterwards with the dev helper is converted by `GET /api/me/figure` and by the next batch; an out-of-range legacy code → `unreadable` 1, nothing granted) + QA-E2E (S10 area and modal show the figure unchanged, tiles "Đang mặc", "Lưu" disabled) |

### NFR mechanisms and measurement

| NFR | Mechanism | Measurement |
|-----|-----------|-------------|
| NFR-1 S10 / S12 ≤ 2 s, 100 avatars ≤ 2 s | **Exists.** One aggregate `GET /api/me/profile`; 256 px avatars; 3D lazy and never blocking the page | QA-E2E, Chromium 360 px, CDP throttle 10 Mbps / 40 ms, 20 loads, p95 of `performance.mark('pf:ready')` |
| NFR-2 photo save ≤ 5 s / 12 s, processing ≤ 3 s | **Exists.** Client crop + re-encode → ≤ 1 MB upload; server byte checks only | QA-E2E with 5 MB / 10 MB fixtures on the throttled profile, click → image `load` |
| NFR-3 avatar ≤ 30 KB, cover ≤ 300 KB | **Exists.** 256² / 1500×500 JPEG | QA-API `Content-Length` of `/api/profile-photos/:id` for fixtures |
| NFR-4 privacy | **Exists** (DTO allowlists, metadata strip); this re-plan adds no field to S12 / S02 / S09 | QA-API field scan of S12, S02 members, S09 for e-mail / phone / non-common data; stored bytes have no APP1 |
| NFR-5 security | **Exists** (access suite, 24 h deletion, 20 / 24 h) | QA-API authorization suite |
| NFR-6 usability | **Exists** | QA-E2E 360 / 430 px `scrollWidth ≤ clientWidth`, 44 px boxes, keyboard cropper |
| NFR-7 accessibility (photos) | **Exists** | MCP accessibility snapshot; token contrast table |
| NFR-8 observability (photos, password, S12 refusals) | **Exists** | QA reads the dev log output per operation |
| NFR-9 figure performance | 3D chunk lazy, prefetched on idle after S10 renders; area loop paused while the modal is open (one render loop); modal = one small `GET /me/figure/items` (ids only) + inline-SVG tiles (no image requests) + the already-loaded chunk; a choice calls `setFigure` (rebuild of one figure in the live scene, no new context); pixel ratio ≤ 2 | Performance marks `fg:area-drawn` (vs `pf:ready`), `fg:modal-open` → `fg:modal-ready` (preview drawn + tiles rendered), `fg:pick` → `fg:applied` (next frame); fps sampler (rAF deltas, median) exposed on the host as `data-fps`. QA-E2E at 390 px with 4× CPU throttle + 10 Mbps profile, HV owning all 28 items (NFR-9 "tới 28 ô"), 20 openings → p95; one manual run on the reference device (mid-range Android, Chrome) recorded in `verification.md` |
| NFR-10 accessibility (figure) | Native radios for base / skin / hair / colours (Tab + arrows + Space), tiles `<button aria-pressed>` whose name includes "Đang mặc" / "Cao cấp", `Overlay` focus trap, focus returned to the "Nhân vật của tôi" button, `role="img"` + `describeFigure` v2 on area and modal preview, reduced motion per AC-16.16 (figure still), 44 px targets, no horizontal scroll | QA-E2E keyboard-only walkthrough (open, pick, wear, save, close), MCP snapshot names, `emulateMedia({ reducedMotion: 'reduce' })` → `data-animate="false"`, widths 360 / 390 / 430 / 1024 / 1280 / 1920 `scrollWidth` check, element boxes ≥ 44 px |
| NFR-11 observability (figure) | `Logger('profile')`: `profile.figure.save` `{ result, group?, reason?, itemId? }`, `profile.figure.reset`, `profile.figure.conversion_gift` `{ userId, workspaceId, items, result: 'converted' \| 'unreadable' }`, `profile.figure.conversion_batch` `{ scanned, converted, unreadable, granted, ms }`; `requestId` / `userId` / `workspaceId` automatic in requests, explicit at boot; no names / e-mails | QA reads the dev log for each case (save ok, each refusal reason, reset, conversion); retention ≥ 90 days is a hosting setting (ADR-0003 pending, same for every module) |

## 8. Error Handling & Edge Cases

- **Error mapping (web):** `PUT` 400 → `M.figureInvalid` (AC-17.4); network / 5xx on save or reset → `M.figureSaveFailed`,
  draft kept (AC-17.5); `GET /me/figure` failure → area error + button disabled (AC-17.8); `GET /me/figure/items` failure →
  grid error + "Thử lại", "Lưu" disabled (AC-17.10); WebGL missing or chunk load failure → text list (AC-17.9).
- **Spec §8 edge cases** covered by: Nam ↔ Nữ keeps other choices (`setDraft({ ...draft, base })`); choose-then-undo →
  not dirty (`figureEquals`); hidden colour changed (take áo dài off, "Màu áo" → Hồng, wear it again; or change "Màu bộ
  trang phục" then take the outfit off) → not dirty, closing does not ask (`figureEquals` ignores hidden colours — AC-16.7
  V26-31); reset with unsaved changes (confirm discards); two devices (last write wins);
  forged saves (server rules); offline save (draft kept); no 3D / reduced motion; HV without class (save allowed);
  locked / deleted HV (exists); no items yet (AC-16.15); item bought in another tab (items fetched at every opening);
  tap worn tile (take off); Esc / scrim with or without changes; reset keeps items (017 data untouched); unowned forged
  item; pre-V26-25 figure with bow + skirt (conversion); áo dài over hoodie + váy xòe, then quần dài, then tap áo dài
  (`wear` / `toggleWorn` rules); forged outfit + jacket (outfit rule); premium items on S09 without label (S09 draws, no tier).
- **Interpretations (no requirement changed; recorded for the reviewer):**
  1. **Hidden colours are kept and saved; equality ignores them** (AC-16.7 as amended by V26-31 — the spec now decides
     what counts as a change; the plan only fixes the mechanism). Top / bottom colours stay in the figure under an outfit
     and return when it is taken off; the outfit colour stays in the figure while no outfit is worn and returns when one
     is worn again (an outfit is first worn in "Đỏ", `OUTFIT_DEFAULT_COLOR`, the value of default, starter and legacy
     figures). `figureEquals` skips those hidden colours, so a change only to a hidden colour shows no "Có thay đổi chưa
     lưu" and does not trigger the leave guard; when the HV saves for a visible change the whole chosen figure is stored,
     hidden colours included (spec §8 V26-31, AC-17.1). No normal form is stored (replaces the earlier "outfitColor
     normal form" choice).
  2. **Garment colour palettes in "Cơ bản"** — now explicit in AC-16.11 (V26-31): after "Màu tóc", "Màu áo" + "Màu quần /
     váy", or "Màu bộ trang phục" while an outfit is worn (AC-16.5); usable with no owned item or when the owned list
     failed to load (AC-16.15, AC-17.10).
  3. **S10 area** has no drag rotation either ("không … nút xoay", §12 V26-25: display-only).
  4. **Back closes the modal**: its open state is `?hop=nhan-vat` in the URL — kept while the modal is open, removed when
     it closes (the rule 017 follows too); with unsaved changes Back asks first (AC-17.6). A deep link while the figure
     fails to load shows the area's error and drops the query (AC-17.8).
  5. **Saving the default figure** is impossible (base "neutral" is not in the schema) — unchanged from V26-19.
  6. **Conversion of rows whose legacy figure wears nothing purchasable** still sets `figureGiftCode` (nothing granted),
     so the batch does not revisit them while the code stays the same. An **unreadable** legacy code (decode → null) is
     treated the same way: items `[]`, marked, logged `result: 'unreadable'`, drawn as the default figure.
  7. **Legacy codes saved by the previous image** (rollback, rolling deploy) are gifted like pre-V26-25 figures, as
     "Quà chuyển đổi", no xu, logged per HV — **confirmed by the user as decision V26-32** (`docs/steering/decisions.md`,
     011 N5; no 011 spec change). AC-19.1 applies when the rule starts applying again to that saved figure; otherwise the
     HV would wear an unowned item and every save would be refused. Mechanism and cost: §12, ADR-0012.

## 9. Security & Privacy

- **AuthN/Z:** global `AuthGuard`; `@Roles('HV')` on `me/figure*` (GV → 404, AC-18.2); the HV is always the session's
  `userId` / `workspaceId` (no id in any body). Dev endpoints are registered only when `devHelpers` (dev / test).
- **Input validation (A03 / A04):** strict Zod `figureSchema` (13 enums, no extra keys, outfit rule); ownership checked on
  the server from 017's data — a modified client cannot wear an unowned item (AC-17.4, 017 AC-11.2).
- **Data exposure (A01):** `GET /api/me/figure/items` returns only the caller's item ids; S12 / S02 / GV DTOs gain nothing
  (AC-18.1, AC-18.5, NFR-4); figure codes still reach classmates only through 008's S09 (unchanged).
- **Tenancy exception (ADR-0006, tech.md "Raw model access … justified in the plan"):** `FigureConversion.runBatch()` is
  the **only** code that reads `profiles` across workspaces with the raw model (outside `scoped()`): it runs at boot with
  no request / workspace context, projects only `{ _id, workspaceId, userId, figure, figureGiftCode }`, passes each row's
  own `workspaceId` to `OwnedItems.grantConversion`, writes back by `_id` + `figure` only, and returns nothing to any
  client (the dev endpoint returns counts only). `ensureConverted` and every request path use `scoped()`.
- **Integrity:** the conversion only adds ownership for items worn in a stored legacy code (never xu, never a ledger
  row); idempotent per code; logs every grant (incl. gifts for codes saved by the previous image, §12).
- **Secrets / PII / dependencies:** none introduced; logs carry ids and item ids only.

## 10. Observability & Operations

- **Logs:** see NFR-11 row; `profile.figure.conversion_batch` once per boot gives the operator the first-boot cost.
- **Health:** unchanged (`/api/health`, `/api/ready`); the conversion completes before `listen`, a failed batch logs an
  error and does not stop the API (ADR-0012).
- **Config:** none (rules are constants in `@sat/shared`); no feature flag.
- **Data:** `profiles.figureGiftCode` only; ownership rows are 017's.

## 11. Testing Strategy

- **Foundation (Vitest, written first and seen to fail):**
  - `chibi.test.ts`: group / option labels verbatim from §7; 28 purchasable options; **append-only pins** (each v1 list
    equals the first entries of its v2 list; v1 field order is the first 10 code positions); `figureSchema` accepts every
    option, rejects missing `skin`, unknown option, `hatColor`, outfit with non-basic top or bottom (reason
    `outfitConflict`); `wear` / `takeOff` / `toggleWorn` as property-style loops over seeded random figures and every item:
    result always passes `figureSchema` (when base ≠ neutral), wearing an outfit leaves top / bottom basic, wearing a top
    under an outfit removes it and resets bottom, no wearing rule changes a colour, toggling a worn item (or an item
    that displaces nothing) twice returns a figure `figureEquals` to the start (validates AC-16.13, AC-16.14, AC-16.20,
    AC-16.21, AC-17.4); codec: v2 round-trip for every option and every colour of every field (hidden colours survive
    encode → decode), v1 code → skin `light`, outfit `none` (AC-19.2), v1 decode equals decode of its v2 re-encoding (all
    v1 options + 1,000 seeded codes), lengths other than 10 / 13 → null, a 10-character code with an index out of range →
    null; `figureEquals` (AC-16.7 V26-31): true for the spec §8 V26-31 examples (áo dài worn in both, top colour differs;
    no outfit in both, outfit colour differs), false when a visible colour, an option or the outfit differs;
    `describeFigure` equals the NFR-10 examples (with and without outfit); `DEFAULT_FIGURE`, `STARTER_FIGURES` exactly as §7.
  - `profile.test.ts`: new / changed messages verbatim (AC-16.15, AC-17.2, AC-17.6, AC-17.10); `ownedFigureItemsSchema`.
  - `styles/tokens.test.ts`: tokens exist for every palette colour and skin id.
- **Module (QA, `/test-module 011`):** `/module 011` updates `test-cases.md` — rewrites TC-042 – TC-050 for the modal and
  adds cases for AC-16.11 – AC-16.21, AC-17.10, AC-18.5, AC-19.1, AC-19.2 (≥ 1 E2E or API each). Preconditions via dev
  helpers: `POST /api/dev/session`, 017's `POST /api/dev/game/wallet` (owned items), `POST /api/dev/profile/figure`
  (legacy code, e.g. `1303043300` = the V26-19 female starter: Nữ, Tóc dài đen, Nơ cài tóc, Áo phông hồng, Váy ngắn đỏ,
  no accessory, Giày thể thao), `POST /api/dev/profile/convert-figures`, `GET /api/dev/profile/:userId` (returns `figureGiftCode`). Reading the 3D:
  `aria-label` / `data-figure` / `data-figure-code` / `data-animate` / `data-fps` on the stage host — "unchanged" via
  `data-figure` / `aria-label` + "Lưu" / "Có thay đổi chưa lưu", `data-figure-code` only for the stored code (§7, N6). Fallbacks: `--disable-webgl`,
  `emulateMedia({ reducedMotion })`, `context.setOffline`, `page.route` abort on `/api/me/figure/items`. Cases added for
  the analysis remediation: hidden colours not a change (AC-16.7, both spec §8 V26-31 examples, E2E); conversion of a
  different legacy code stored after the mark — dev `POST /api/dev/profile/figure` stands in for the previous image —
  converted by the HV's next `GET /api/me/figure` and by the next batch (AC-19.1, API); unreadable legacy code (e.g.
  `z000000000`) → `unreadable` 1, nothing granted, default figure shown (AC-19.1, API). QA needs 017 T009, T013, T032,
  T033 done (§4.5).
- **Regression of the shared drawing / codec (008 S09, 006 S08):** T009 (`chibi.ts` v2: decode, `drawableOf`,
  `describeFigure`) and T012 (`figure.ts`, `preview-scene.ts`) change code that S09 (008) and S08 (006) use, and both
  modules have saved QA scripts (`specs/008-*/testing/e2e/`, `specs/006-*/testing/e2e/`). `sdd ci` does not replay them,
  so **after T009, after T012 and again in T022** run
  `node .sdd/scripts/sdd.mjs run test:modules -- 008` and `node .sdd/scripts/sdd.mjs run test:modules -- 006`
  and paste the summary lines into `progress.md`. A failure caused by 011's change is fixed in 011's files; a failure the
  011 change does not explain (or that needs 008 / 006 behaviour to change) is reported to the module owner (the module's
  `progress.md` Handoff / its `/module` fix flow). Saved scripts and expected results are **never edited, skipped or
  weakened** by 011 (Constitution II).
- **Existing saved scripts:** 011 has no `testing/` folder yet (QA not run); nothing is weakened or deleted.
- **Not automated:** NFR-9 on the physical reference device (recorded in `verification.md`).

## 12. Deployment & Rollback

- **Migration:** expand-only (optional `figureGiftCode`, ignored and never written by the previous image). The conversion
  runs automatically at the first boot of the new image (before `listen`), idempotent on every later boot. No manual step.
- **Order / coupling:** 011's save check and conversion need 017's `OwnedItems` → **011 and 017 are released together**.
- **Release gates (all three, for the joint 011 + 017 release — analysis N1; the same list is in 017 plan §12):**
  1. **008's V26-29 amendment approved** (handheld items not drawn in `champion` / `clap`, skin / outfit on S09); if 008
     approves a different handheld rule, T012's `HANDHELD` drawing is changed to follow 008 before release (§4.5).
  2. **The 008 and 006 saved scripts replay green** on the release candidate (§11).
  3. **012 and 016 built** and 017 `verified` (its "chờ 012" / "chờ 016" cases pass) — 017 goes to production only after
     them (017 spec §10, decisions V26-31), and 011 ships with 017, so 011's rework reaches production only then too.
  The Handoff (`progress.md`) lists the three gates and their state.
- **Rolling deploy:** old instances may still save legacy codes (any item, free) after the new instance's boot batch.
  Because the marker is per code (`figureGiftCode ≠ figure` ⇒ convert), such a row is converted at that HV's next own
  figure read (safety net), at the HV's next S24 load or purchase (017 calls `FIGURE_CONVERSION.ensureConverted`) and at
  the next boot in any case (ADR-0012).
- **Config / secrets / flags:** none.
- **Smoke:** existing `smoke` unchanged; optional manual: `GET /api/me/figure/items` as an HV → `{ itemIds: [...] }`.
- **Rollback:** redeploy the previous image (with 017's). Legacy codes are untouched and still readable; v2 codes saved
  meanwhile decode to null on the old image and show the default figure until roll-forward (no data loss, ADR-0011);
  gifted ownership stays in 017's data and is ignored by the old image; `figureGiftCode` is ignored and never written by
  it. A save on the previous image writes a legacy code (any item, free, no ownership check) and leaves `figureGiftCode`
  as it was.
- **Roll-forward after a rollback — decision: legacy codes saved by the previous image are gifted.** Every row whose
  `figure` is a legacy code different from `figureGiftCode` is converted at the first boot (and by the safety net): its
  worn purchasable items are granted as "Quà chuyển đổi", no xu, no ledger row. This is the safe, spec-consistent option:
  AC-19.1 applies when the V26-25 rule starts to apply (again) to a saved figure, and the saved figure must stay
  unchanged on S10 / S09 and saveable — not gifting would leave the HV wearing an unowned item (Store offering it, no tile
  in "Trang bị của tôi" to take it off, every save refused by AC-17.4 until "Đặt lại mặc định"). Accepted cost: items an
  HV picked for free on the previous image during the rollback window are kept; it needs an operator rollback, and each
  grant is logged per HV (`profile.figure.conversion_gift`) so the operator can audit them (to note in the rollback
  runbook — release-engineer). Confirmed by the user as decision V26-32 (`docs/steering/decisions.md`); recorded in
  ADR-0012.

## 13. Risks & Mitigations

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| Someone re-orders an option list → every saved figure changes | Low | High | ADR-0011, tech.md rule, append-only pin tests in `chibi.test.ts`, 017's cross-check test |
| 011 ↔ 017 build order / file collisions (`chibi.ts`, `figure.ts`, `store.ts`) | Medium | High | Ownership table §4.4, fixed order (1) – (5), 017 edits `figure.ts` only after 011's drawing task |
| Conversion missed for an HV (boot error, rolling deploy, rollback) → Store offers the worn item, saves refused | Low | Medium | Marker per code (`figureGiftCode`), so any legacy code stored after a mark is selected again; safety net on own reads and on 017's Store reads / purchases (`FIGURE_CONVERSION`); retried at every boot; `conversion_batch` log with counts; QA API case with the dev helper standing in for the previous image |
| Items picked for free on the previous image during a rollback are gifted on roll-forward | Low | Low | Only after an operator rollback; no xu, no ledger row; every grant logged per HV; accepted in ADR-0012 / §12 |
| 008 does not approve V26-29's handheld rule as drawn by T012 | Low | Low | One `HANDHELD` constant in `figure.ts`; release gate §12 — T012 follows 008's approved rule before release |
| T009 / T012 break S09 (008) or S08 (006), which share `chibi.ts` / `figure.ts` | Medium | Medium | Replay `run test:modules -- 008` and `-- 006` after T009, T012 and in T022 (§11); failures to the module owner, scripts never edited |
| First boot slower with many legacy figures | Low | Low | One CAS + one update per HV, logged duration; later boots no-op |
| Two render loops on mid-range phones drop fps | Medium | Medium | Area loop paused while the modal is open; one context per preview; pixel ratio cap |
| New garments (áo dài, đầm xòe) clip with hair / accessories in some poses (S09, S08, game) | Medium | Low | Visual check of all 3 poses × outfits × accessories in the drawing task; 008 / 006 / 017 QA see them through their own cases |
| Nested `ConfirmDialog` over the modal: focus / Esc handling | Low | Medium | `Overlay` stops Esc propagation per layer; QA keyboard case for Esc in the confirm |
| 008 (S09) and 006 (S08) are `clarified` / changing in parallel | Medium | Low | 011 changes only shared drawing; no API change for them; 006's uncommitted files are not touched; replays above |
| T009 leaves the build red (changed `figureRejection` result, wider `ChibiFigure`) | Low | Medium | Minimal caller updates listed in §4.7 are part of T009; `sdd run typecheck` + `test` green before its commit |
| T014 references `FigureConversion` before T015 creates it (analysis N2) | Low | Medium | `ensureConverted` calls belong to T015 (§4.2, §4.7); T014 compiles without it |

## 14. Complexity Tracking

| Deviation | Why needed | Simpler alternative rejected because |
|-----------|------------|--------------------------------------|
| Boot-time conversion **plus** a per-HV safety net (one idempotent function; called by 011's figure routes and, through 017's `FIGURE_CONVERSION` port, by 017's Store) | AC-19.1 must hold before the first request on every screen incl. 017's Store; the safety net covers a failed row, a rolling deploy or a roll-forward for the HV's own screens and S24 | Lazy-only leaves the Store selling an item the HV wears; boot-only leaves a failed row wrong until the next boot (ADR-0012) |
| Conversion marker per code (`figureGiftCode`) instead of a per-row flag | A legacy code stored after the mark (previous image in a rolling deploy / rollback) must be converted too (AC-19.1, AC-17.4) | A per-row timestamp skips such rows for ever (analysis F4); converting every legacy code at every boot without a marker repeats one wallet read per legacy row on every boot and every own read |
| Raw cross-workspace read of `profiles` in `FigureConversion.runBatch()` (tenancy exception) | The boot batch has no request / workspace context and must reach every workspace before the API listens | Iterating workspaces through `WORKSPACE_DIRECTORY` with `scoped()` per workspace gives the same result with N extra queries and still runs outside a request; the exception is limited to this one method, projects ids + codes only, writes by `_id` + `figure` (§9) |
| Modal state in the URL (`?hop=nhan-vat`) | AC-17.6 lists "thao tác quay lại" as a way to close the modal and AC-16.19 / 017 need a deep link | Component state alone: Back would leave S10 instead of closing the modal |
| (from the first plan) client-side crop, `ProfileFiguresModule`, compact code | unchanged — see ADR-0011 for the code | — |

## 15. Decisions (ADRs)

- [ADR-0011](../../docs/adr/0011-chibi-figure-code-v2.md) — Chibi figure code v2: positional, append-only code; legacy
  10-character codes decode forever (proposed).
- [ADR-0012](../../docs/adr/0012-boot-time-conversion-gift-migration.md) — One-off data changes as idempotent boot-time
  conversions; the "Quà chuyển đổi" gift (proposed).
- Respected: ADR-0006 (tenancy, one 404), ADR-0007 (shared package, router), ADR-0009 (017 wallet — 011 writes ownership
  only through `OwnedItems`), ADR-0010 (three.js chibi pipeline, no new dependency).
- **New dependencies:** none.

## V26-33 rework (lean, /module 2026-11-03)

Spec change V26-33 (approved 2026-11-03): only "Màu da" and "Màu tóc" are choosable; every item has a fixed original
colour; purchasable items get a gender (Nam / Nữ / Chung) and 6 new Nam items (34 in all); "Trang bị của tôi" is a grid
of small square tiles filtered by the figure's gender; Nam ↔ Nữ takes the other gender's items off; older figures are
shown with garment colours and other-gender items ignored. Hand-held items lean outwards.

| REQ / AC | Where |
|----------|-------|
| AC-16.23, AC-16.25, AC-16.26, AC-17.4, AC-19.3, AC-19.4, NFR-10 | `packages/shared/src/chibi.ts`: 6 options appended (ADR-0011, code stays 13 chars) — `hat:fedora`, `top:vest`, `top:jersey`, `outfit:aoDaiNam`, `accessory:tie`, `shoes:cleats`; `ITEM_COLORS` (fixed colour of every top / bottom / outfit option), `itemGender` / `fitsBase`, `fitToBase` (other-gender items off, slot to basic), `withoutGarmentColors` (garment colours → constants), `figureRejection` reason `genderMismatch`, `figureEquals` without garment colours, `describeFigure` v3 ("Áo: Áo phông", no item colours), `drawableOf` = decode → fit to base. `store.ts`: 34 `STORE_ITEMS` with `gender`, `STORE_GENDERS`. `profile.ts`: AC-16.26 / AC-16.28 texts. Tests first (foundation) |
| AC-16.23, AC-16.24 | `apps/web/src/features/chibi/figure.ts`: garments from `ITEM_COLORS`, the 6 new items (khăn đóng only without a hat), hand-held items leaning outwards; `ItemArt.tsx`: 6 new SVGs, garment fills from `ITEM_COLORS` |
| AC-17.1, AC-17.4, AC-19.3, AC-19.4 | `apps/api/src/modules/profile/figure.service.ts`: refuse `genderMismatch` (400 `{ group, reason }`), store `withoutGarmentColors(figure)`; `GET` unchanged (the client draws through `drawableOf`) |
| AC-16.4, AC-16.7, AC-16.11, AC-16.22, AC-16.24 – AC-16.29, NFR-9, NFR-10 | `apps/web/src/features/profile/`: `BasicChoices` (Nhân vật gốc, Màu da, Tóc, Màu tóc only), `OwnedItemsGrid` (square tiles 72 px, filter by base, star badge, check + border, tooltip on focus / hover, AC-16.28 empty line, AC-16.29 all disabled on the default figure), `figure-store` (base switch through `fitToBase` + the AC-16.26 line; saved figure compared as displayed), `profile.css` |

No new endpoint, no schema change (the stored code keeps its 13 fields; garment colours are written as constants).
008 / 006 / 017 draw through `drawableOf` + `figure.ts`, so AC-16.23 / AC-19.4 reach S09, S08, S22 – S24 without changes there.
New dependencies: none.

### Constitution Check (V26-33)
- I spec first: V26-33 approved 2026-11-03 before code. II: shared changes test-first (`chibi.test.ts`, `store.test.ts`,
  `profile.test.ts`); module UI verified by test-cases.md. III: every new / reworded AC in T023 – T027. IV: no new
  abstraction beyond pure helpers. V: the save still validates every field server-side (gender rule added). VI: no new
  log fields. VII: one task per commit; code stays decodable both ways (append-only). VIII: `sdd run …` only.
