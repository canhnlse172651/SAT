---
feature: 011
created: 2026-11-02
---

# Research — 011 Hồ sơ học viên (re-plan for V26-25 / V26-28)

Scope: what the V26-25 / V26-28 amendment (REQ-16 – REQ-19, NFR-9 – NFR-11) needs that the built V26-19 code does not
have. REQ-1 – REQ-15 are built and unchanged; their research lives in the original lean plan (see plan.md §1).

## R1. How the saved figure is stored today (repository evidence)

- `packages/shared/src/chibi.ts` (V26-19): 7 groups, 8-colour palette, `figureSchema` (10 fields, `.strict()`), and a
  **positional compact code**: one base-36 digit per field, in the fixed order `base, hair, hairColor, hat, top, topColor,
  bottom, bottomColor, accessory, shoes` (10 characters). Each digit is an **index into the option list** of
  `CHIBI_SLOTS[slot].options`.
- The code is what is stored (`profiles.figure`, `maxlength: 16`) and what other modules receive: 008's S09 stage
  (`ScoringService` → `FiguresReader.codes()` → web `drawableOf(code)`), 017's game home (`GET /api/game` → `figure`
  code, contracts/game-api.openapi.yaml of 017). `GET/PUT /api/me/figure` exchange the **decoded object**; 006's S08
  cheering chibi reads that object (`features/exams/CheerChibi.tsx`).
- Consequence: **re-ordering or removing an option re-interprets every saved figure.** New options can only be appended
  to a list; new fields can only be appended to the code. The display order the spec asks for (§7: e.g. Phụ kiện "Kính
  tròn · Ba lô · Áo choàng · Gậy phép thuật · Đôi cánh") already differs from the code order (`none, wings, wand, cape,
  backpack, glasses`) — display order must therefore come from somewhere else (017's `STORE_ITEMS`, catalogue order —
  017 data-model §1).
- Nothing on the server constrains the code's length outside 011 (`scoring.ts` figure: `z.string().nullable()`;
  017 openapi `figure: string | null`). `Podium.tsx` joins codes with `,` and uses `-` for "no figure" — a 13-character
  base-36 code contains neither.
- Drawing: `apps/web/src/features/chibi/figure.ts` builds one procedural three.js figure from a `DrawableFigure`
  (`buildFigure(palette, ramp, figure, { pose })`), reading colours from CSS tokens (`--chibi-*`, one `--figure-skin`).
  The wand is already hidden in the `champion` and `clap` poses ("008 §8: the wand is not drawn when both hands are
  busy") — the V26-29 assumption for Cờ / Thanh kiếm / Tấm bằng is the same rule.

## R2. Running a one-off data change before the API serves requests (NestJS lifecycle)

- NestJS: `onApplicationBootstrap()` is "called once all modules have been initialized, but before listening for
  connections"; hooks may be `async` and "each module's hooks are awaited before Nest moves on to the next module".
  Source: [NestJS — Lifecycle events](https://docs.nestjs.com/fundamentals/lifecycle-events).
- The repository already uses lifecycle hooks for start-up work (`classes/reminder.service.ts` `OnApplicationBootstrap`,
  `exams/exam-settle.service.ts` `OnModuleInit`). There is **no migration framework** (no `migrate-mongo`, no
  migrations folder); the JobScheduler dev adapter is a no-op (tech.md), so a job-based migration would not run in dev.
- Conclusion: an idempotent `async onApplicationBootstrap()` in 011's module converts every pre-V26-25 figure before the
  first request is accepted (AC-19.1 "WHEN … bắt đầu áp dụng"), in every environment, with no new dependency
  (ADR-0012).

## R3. MongoDB details for the conversion

- `{ field: null }` matches documents where the field is `null` **or missing** — existing profile rows (no marker field
  yet) are selected without a backfill. Source: [MongoDB — Query for Null or Missing Fields](https://www.mongodb.com/docs/manual/tutorial/query-for-null-fields/).
- Legacy codes are recognisable by shape: exactly 10 base-36 characters (`/^[0-9a-z]{10}$/`); v2 codes have 13. A regex
  on an unindexed field scans the `profiles` collection once per boot — one row per HV who ever changed a photo or
  figure (thousands at most); the conversion itself happens once per HV and legacy code (the marker excludes it
  afterwards).
- Single-document conditional update (`updateOne({ _id, figure: <code read> }, { $set: { figureGiftCode: <code read> } })`)
  is atomic on a standalone server; no transaction is needed (same constraint as 017's ADR-0009).
- The marker is **per code** (`figureGiftCode = figure` once converted), so the selection compares two fields of the same
  document: `find({ figure: /^[0-9a-z]{10}$/, $expr: { $ne: ['$figureGiftCode', '$figure'] } })`. `$expr` is allowed in
  `find` and can compare fields of one document; a field-to-field comparison cannot use an index (a collection scan —
  acceptable here, the scan is unindexed anyway). Source: [MongoDB — $expr](https://www.mongodb.com/docs/manual/reference/operator/query/expr/).
  A missing `figureGiftCode` compares unequal to any string (BSON comparison order: missing / null sort before strings —
  [MongoDB — Comparison/Sort Order](https://www.mongodb.com/docs/manual/reference/bson-type-comparison-order/)); the
  per-row code check `figureGiftCode !== figure` in `convert` is the authority either way (data-model §5).
- A per-row timestamp marker (first draft, analysis F4) would skip a row whose legacy code was replaced by another legacy
  code after the mark (previous image during a rolling deploy or rollback) — hence the per-code marker.
- 017's `OwnedItems.grantConversion` is idempotent (skips owned ids) and writes no ledger row (017 contracts/ports.ts,
  data-model §3) — safe to call again after a crash between "grant" and "mark".

## R4. Modal + browser Back + unsaved changes (React Router 8 data mode)

- `useBlocker(fn)` receives `{ currentLocation, nextLocation, historyAction }` and blocks in-app navigations (not
  reloads / cross-origin); states `unblocked | blocked | proceeding`, `proceed()` / `reset()`. Source:
  [React Router — useBlocker](https://reactrouter.com/api/hooks/useBlocker). It only works with a data router
  ([v6 docs](https://reactrouter.com/v6/hooks/use-blocker)); the app uses `createBrowserRouter` (ADR-0007).
- Because the function sees the whole `Location`, a **search-only** change (`?hop=nhan-vat` removed by Back) can be
  blocked by comparing `search`. POP (Back) navigations are blocked by the router restoring the history entry; proceeding
  immediately after a blocked POP has had timing issues ([react-router#11613](https://github.com/remix-run/react-router/issues/11613))
  — so "Rời đi" calls `blocker.proceed()` once from the confirm dialog (a user gesture, never synchronously).
- Precedent in this repository: `FigureSection.tsx` (V26-19 S10 leave guard), `ExamEditorPage.tsx`, `ExamTakePage.tsx`
  use `useBlocker` + `ConfirmDialog`. A router supports one active blocker at a time; S10 has only this one (the photo
  cropper and password form do not block).
- Conclusion: the open state of "Nhân vật của tôi" lives in the URL (`/hv/ho-so?hop=nhan-vat`): Back closes the modal
  (AC-17.6 "thao tác quay lại"), 017's "Mặc ngay" deep link opens it (AC-16.19, 017 `WARDROBE_PATH`), and one blocker
  covers Back, tab changes and "Đến Cửa hàng" (AC-16.18).

## R5. Two live 3D canvases on one page (S10 area + modal preview)

- Chrome limits active WebGL contexts per domain (reported 8 on Android, 16 on desktop); exceeding it loses the oldest
  context ("Too many active WebGL contexts. Oldest context will be lost."). Sources:
  [chromium graphics-dev thread](https://groups.google.com/a/chromium.org/g/graphics-dev/c/fmNedEEAYpA),
  [webcompat #7299](https://github.com/webcompat/web-bugs/issues/7299). (Older reports; current values may differ.)
- Two contexts are far under the limit, but both render loops would compete on a mid-range phone (NFR-9 ≥ 30 fps
  median). Conclusion: while the modal is open the S10 area's preview **stops its render loop** (the modal covers it
  below 1024 px and the scrim dims it above); it resumes on close. No context is created per choice — `setFigure`
  rebuilds meshes in the existing scene.

## R6. Accessibility patterns for the modal

- Toggle tiles ("chạm để mặc / chạm lại để bỏ ra") are toggle buttons: `<button aria-pressed="true|false">`. Source:
  [WAI-ARIA APG — Button pattern (toggle button)](https://www.w3.org/WAI/ARIA/apg/patterns/button/). The visible
  "Đang mặc" / "Cao cấp" labels are inside the button, so they are part of its accessible name (NFR-10 "kèm trạng thái
  Đang mặc").
- Single-choice groups (Nhân vật gốc, Màu da, Tóc, colour palettes) stay native radio groups (Tab into the group, arrow
  keys between options, Space selects) as in the V26-19 build.
- Modal focus: the UI kit `Overlay` already traps Tab, closes on Esc / scrim and restores focus to the previously
  focused element (`components/Overlay/Overlay.tsx`). When the modal was opened by a deep link (no button had focus),
  011 moves focus to the "Nhân vật của tôi" button explicitly on close (NFR-10).
- Reduced motion: `prefers-reduced-motion: reduce` via the existing `usePrefersReducedMotion` (`lib/use-media-query.ts`).
  Source: [MDN — prefers-reduced-motion](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion).
  011 keeps honouring it on S10 and in the modal (AC-16.16); 006's V26-30 exception applies to S08 only.

## R7. Skin tones

- Six tones from very light to dark, like the 5-step Fitzpatrick-based emoji modifiers plus a pinkish light tone
  ([Unicode UTS #51 §2.4 Diversity](https://unicode.org/reports/tr51/#Diversity)). They are drawn from CSS tokens like the
  other figure colours (`styles/tokens.css`), "Sáng" = the current `--figure-skin` (#ffe2cb), so pre-V26-25 figures look
  identical (AC-19.2). Exact values: data-model.md §2.3 (design may tune them; ids are frozen).

## R8. Dependencies

No new package. Everything is built from `three` 0.186.1 (already pinned and approved for S10), React, Zustand, React
Router and the UI kit. Item pictures (`ItemArt`) are inline SVG — no image files, no requests (017 NFR-1 relies on this).
