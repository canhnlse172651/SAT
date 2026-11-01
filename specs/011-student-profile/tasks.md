---
feature: 011
mode: lean
created: 2026-11-01
---

# Tasks — 011 Hồ sơ học viên

One task per REQ group, in dependency order. Every AC of spec.md appears in at least one task. The T15 parts of AC-12.2 /
AC-12.3 wait for 009 to build T15 (plan.md); T006 covers them on T11.

## Phase 1: Foundation

- [x] T001 [foundation] Shared contracts: chibi catalogue (8-colour palette, slots and options in display order, default figure, starter sets for Nam / Nữ), `figureSchema` (every slot required, colour only for Tóc / Áo / Quần · Váy), compact `encodeFigure` / `decodeFigure`, `describeFigure` alt text; profile DTO schemas, messages, `initialsOf`, `avatarColorIndex`, photo limits — Vitest first (AC-16.5, AC-17.4, AC-7.2, NFR-10) — files: `packages/shared/src/chibi.ts`, `packages/shared/src/chibi.test.ts`, `packages/shared/src/profile.ts`, `packages/shared/src/profile.test.ts`, `packages/shared/src/index.ts`

## Phase 2: S10 wall (US-1, US-2, US-9)

- [x] T002 REQ-1 REQ-2 REQ-3 REQ-4 REQ-15 S10 "Hồ sơ của tôi" as a full-width wall: header (cover, round avatar, name, class line), "Thông tin cá nhân" read-only, "Lớp đang học" with progress / Điểm xếp hạng / hạng and links, "Bảo mật" with the 001 password form and "Đăng xuất", password hint, load errors, two columns from 1024 px and one column below (AC-1.1, AC-1.2, AC-1.3, AC-1.4, AC-1.5, AC-1.6, AC-2.1, AC-2.2, AC-2.3, AC-2.4, AC-2.5, AC-3.1, AC-3.2, AC-3.3, AC-3.4, AC-4.1, AC-4.2, AC-4.3, AC-4.4, AC-4.5, AC-15.1, AC-15.2, AC-15.3, AC-15.4, NFR-1, NFR-6) — files: `apps/api/src/modules/profile/*`, `apps/api/src/modules/scoring/scoring.service.ts`, `apps/api/src/app.module.ts`, `apps/web/src/features/profile/*`, `apps/web/src/app/screen-pages.ts`

## Phase 3: Chibi figure (US-10)

- [x] T003 REQ-16 REQ-17 REQ-18 "Nhân vật của tôi": 3D preview (drag / "Xoay trái" / "Xoay phải"), groups and palettes from the catalogue, default figure and starter sets, dirty state, "Lưu" / "Hủy thay đổi" / "Đặt lại mặc định" with confirmation, leave-page guard, validation and save errors, no-WebGL fallback, who sees the figure (AC-16.1, AC-16.2, AC-16.3, AC-16.4, AC-16.5, AC-16.6, AC-16.7, AC-16.8, AC-17.1, AC-17.2, AC-17.3, AC-17.4, AC-17.5, AC-17.6, AC-17.7, AC-17.8, AC-17.9, AC-18.1, AC-18.2, AC-18.4, NFR-9, NFR-10, NFR-11) — files: `apps/api/src/modules/profile/*`, `apps/web/src/features/chibi/*`, `apps/web/src/features/profile/*`

## Phase 4: Profile photos (US-3, US-4)

- [x] T004 REQ-5 REQ-6 REQ-7 REQ-14 Avatar and cover: picker sheet (device / camera / remove), file checks by content, cropper (1:1 round preview, 3:1 header preview, drag, zoom 1–3×, keyboard, "Đặt lại"), upload with % and "Hủy tải lên", errors, remove with confirmation, default avatar initials and default cover, access-checked photo route, no originals / EXIF kept, 20 saves per 24 h (AC-5.1, AC-5.2, AC-5.3, AC-5.4, AC-5.5, AC-5.6, AC-6.1, AC-6.2, AC-6.3, AC-6.4, AC-6.5, AC-6.6, AC-7.1, AC-7.2, AC-7.3, AC-7.4, AC-14.1, AC-14.2, AC-14.3, AC-14.4, AC-14.5, AC-14.6, NFR-2, NFR-3, NFR-4, NFR-5, NFR-7) — files: `apps/api/src/modules/profile/*`, `apps/api/src/modules/files/files.service.ts`, `apps/web/src/features/profile/*`

## Phase 5: Classmates' profiles (US-5, US-6, US-8)

- [x] T005 REQ-8 REQ-9 REQ-10 REQ-11 S12 "Hồ sơ học viên": header and "Lớp học chung (n)" with the classmate's progress / score / rank, "Quay lại" to the opener, entries from S09 and S02 "Thành viên" (self → S10), common-class rule and one A05 for every refusal, sign-in return, membership / lock / delete / ended-class / hidden-content effects, purge on delete (AC-8.1, AC-8.2, AC-8.3, AC-8.4, AC-8.5, AC-8.6, AC-9.1, AC-9.2, AC-9.3, AC-9.4, AC-9.5, AC-10.1, AC-10.2, AC-10.3, AC-10.4, AC-10.5, AC-10.6, AC-11.1, AC-11.2, AC-11.3, AC-11.4, AC-11.5, AC-11.6, AC-18.3) — files: `apps/api/src/modules/profile/*`, `apps/api/src/modules/classes/learn-classes.service.ts`, `apps/web/src/features/profile/*`, `apps/web/src/features/classes/MembersSheet.tsx`

## Phase 6: Photos for the GV (US-7)

- [x] T006 REQ-12 REQ-13 Avatars on S09, S02, S10, S12, T11, T04 (tabs Học viên, Xếp hạng); GV photo viewer on T11 ("Ảnh đại diện · {Họ tên}", updated-at line, "Gỡ ảnh", "Đóng"), removal with confirmation and the changed-photo conflict, the HV's removal notice with "Đã hiểu" and the dot on "Tài khoản", foreign workspace → A05, logs (AC-12.1, AC-12.2, AC-12.3, AC-13.1, AC-13.2, AC-13.3, AC-13.4, NFR-8) — files: `apps/api/src/modules/profile/*`, `apps/api/src/modules/scoring/scoring.service.ts`, `apps/api/src/modules/classes/members.service.ts`, `apps/web/src/features/students/*`, `apps/web/src/features/classes/*`, `apps/web/src/features/scoring/*`, `apps/web/src/layouts/StudentShell.tsx`

## Phase 7: Rework V26-25 / V26-28 — test cases first (US-10, REQ-19)

<!--
Rework tasks added 2026-11-02 from the re-written plan.md (§4.6 rework list). T001–T006 above are done and stay as they are.
Testing model (constitution II v2): foundation (`packages/shared`, `apps/web/src/styles`) is test-first (a [test] task, seen
failing, then the implementation with the same ACs); feature-module code (`apps/api/src/modules/profile`,
`apps/web/src/features/{profile,chibi}`) has NO hand-written tests — T007 writes the user-level cases, `/test-module 011` runs them.
017 placeholders: 011-R1 = T008 + T009 (lands with T009) · 011-R2 = T012 + T013 · 011-R3 = T014 – T019 (needs 017 T003, T005, T010, T011).
-->

- [ ] T007 [test] Rewrite specs/011-student-profile/test-cases.md for the V26-25 / V26-28 rework from specs/assets/test-cases-template.md: rewrite TC-042 – TC-050 for the display-only area and the "Nhân vật của tôi" modal (390 px and 1280 px), add user-level cases for every new / reworded AC — modal open / close / Back / `?hop=nhan-vat` deep link, skin and garment colours, owned-item tiles by group with "Cao cấp" / "Đang mặc", wear / take off, "Bộ trang phục" rules, empty state and "Đến Cửa hàng", forged saves incl. unowned item and outfit conflict (API), items error, owned list only on the HV's own route with a field scan of S10 / S12 / GV responses (API), conversion with a legacy code via the dev helpers (API + E2E), NFR-9 / NFR-10 / NFR-11 cases; every AC at least one E2E or API case; preconditions via `/api/dev/session`, 017 `/api/dev/game/wallet`, `/api/dev/profile/figure`, `/api/dev/profile/convert-figures` (AC-16.1, AC-16.2, AC-16.3, AC-16.4, AC-16.5, AC-16.6, AC-16.7, AC-16.8, AC-16.11, AC-16.12, AC-16.13, AC-16.14, AC-16.15, AC-16.16, AC-16.17, AC-16.18, AC-16.19, AC-16.20, AC-16.21, AC-17.1, AC-17.2, AC-17.3, AC-17.4, AC-17.5, AC-17.6, AC-17.7, AC-17.8, AC-17.9, AC-17.10, AC-18.1, AC-18.5, AC-19.1, AC-19.2, NFR-9, NFR-10, NFR-11) — files: `specs/011-student-profile/test-cases.md`

## Phase 8: Foundation rework — chibi.ts v2, messages, skin tokens (011-R1; test-first)

- [ ] T008 [test] Write failing Vitest tests for `chibi.ts` v2: group / option labels verbatim, 28 purchasable options, append-only pins (every v1 option list is the prefix of its v2 list; v1 field order = first 10 code positions), `figureSchema` accepts every option and rejects missing `skin`, unknown option, `hatColor`, outfit with non-basic top / bottom (`outfitConflict`), `wear` / `takeOff` / `toggleWorn` / `isWorn` property-style loops over seeded figures (outfit replaces top + bottom, a top under an outfit removes it and resets bottom, toggling twice returns the normal form), v2 codec round-trip for every option, v1 code decodes with skin "Sáng" and outfit none (also 1,000 seeded codes), lengths other than 10 / 13 → null, `figureEquals` on normal forms, `describeFigure` NFR-10 examples, `DEFAULT_FIGURE` and `STARTER_FIGURES` (female starter without bow / skirt) (AC-16.3, AC-16.5, AC-16.7, AC-16.12, AC-16.13, AC-16.14, AC-16.20, AC-16.21, AC-17.4, AC-19.2, NFR-10) — files: `packages/shared/src/chibi.test.ts`
- [ ] T009 Implement `chibi.ts` v2 per data-model.md and contracts/chibi-v2.ts (011-R1, unblocks 017 T004 / T005): `CHIBI_SKINS` (6), "Bộ trang phục" group, Nón lá / Cờ Việt Nam / Thanh kiếm / Tấm bằng "HSK9", `CHIBI_BASIC`, `WEARABLE_SLOTS`, `OUTFIT_DEFAULT_COLOR`, `figureSchema` v2 with outfit rule, `figureRejection` `{ group, reason }`, `normalizeFigure`, `wear` / `takeOff` / `isWorn` / `toggleWorn`, `isPurchasable`, labels, `encodeFigure` v2 (13 chars), `decodeFigure` v1 + v2, `isLegacyFigureCode`, `figureEquals`, `describeFigure` v2, `drawableOf`, `DEFAULT_FIGURE` / `STARTER_FIGURES` v2 (AC-16.3, AC-16.5, AC-16.7, AC-16.12, AC-16.13, AC-16.14, AC-16.20, AC-16.21, AC-17.4, AC-19.2, NFR-10) — files: `packages/shared/src/chibi.ts`, `packages/shared/src/index.ts`
- [ ] T010 [test] Write failing Vitest tests for the new `profile.ts` texts and schemas (AC-17.2 reset text, AC-17.6 leave text with "Ở lại" / "Rời đi", AC-16.15 empty text, AC-17.10 items error, "Đang mặc", "Cao cấp", "Đến Cửa hàng", `ownedFigureItemsSchema`, `figureRejectionSchema`) and for `styles/tokens.test.ts` (every `CHIBI_COLORS` id has `--chibi-<id>`, every `CHIBI_SKINS` id has `--skin-<id>`, `--figure-skin` aliases `--skin-light`) (AC-16.5, AC-16.12, AC-16.15, AC-16.18, AC-17.2, AC-17.4, AC-17.6, AC-17.10, AC-18.5) — files: `packages/shared/src/profile.test.ts`, `apps/web/src/styles/tokens.test.ts`
- [ ] T011 Implement the `profile.ts` messages / schemas and the skin tokens `--skin-rosy … --skin-dark` with `--figure-skin` as alias of `--skin-light` (AC-16.5, AC-16.12, AC-16.15, AC-16.18, AC-17.2, AC-17.4, AC-17.6, AC-17.10, AC-18.5) — files: `packages/shared/src/profile.ts`, `apps/web/src/styles/tokens.css`

## Phase 9: Drawing and item art (011-R2)

<!-- Needs T009 and T011 only; may run in parallel with 017 T002 – T011. 017 T015, T022, T033 wait for T012 / T013. -->

- [ ] T012 [P] Draw the V26-25 catalogue in the shared figure: skin material from `palette.skins`, `outfit` meshes (áo dài, đầm búp bê xòe) replacing top + bottom, Nón lá, Cờ / Kiếm / Tấm bằng "HSK9" held in the right hand, `HANDHELD` not drawn in `champion` / `clap`, `readChibiPalette.skins`; `preview-scene` options `{ animate, interactive }`, `setRunning(on)`, `data-figure-code` / `data-animate` / `data-fps` and `fg:` performance marks on the host (AC-16.1, AC-16.4, AC-16.6, AC-16.16, AC-17.1, AC-19.2, NFR-9) — files: `apps/web/src/features/chibi/figure.ts`, `apps/web/src/features/chibi/preview-scene.ts`
- [ ] T013 [P] `ItemArt({ itemId, size })`: one inline SVG per purchasable item (28), colours from tokens, `aria-hidden`; reused by 017's Store (AC-16.12, NFR-10) — files: `apps/web/src/features/chibi/ItemArt.tsx`

## Phase 10: API — save with ownership check, owned items, conversion gift (011-R3, part 1)

<!-- Waits for 017 T003, T005 (shared store / game contracts) and T010, T011 (`GameWalletModule`, `OwnedItems`). -->

- [ ] T014 REQ-17 REQ-18 `FigureService` v2: `save` validates shape, catalogue and outfit rule (400 `details { group, reason }`), then `wornPurchasables(figure)` ⊆ `OwnedItems.ownedIds` else 400 `reason: 'notOwned'` + `itemId`, stores the 13-character normal form, `get` decodes v1 or v2, `items()` + `GET /api/me/figure/items` (HV only, catalogue order, caller's own ids), structured logs `profile.figure.save` / `.reset` without PII; waits for 017 T003, T005, T010, T011 (AC-16.12, AC-17.1, AC-17.4, AC-17.7, AC-18.2, AC-18.5, NFR-11) — files: `apps/api/src/modules/profile/figure.service.ts`, `apps/api/src/modules/profile/profile.controller.ts`
- [ ] T015 REQ-19 `FigureConversion` (ADR-0012): `onApplicationBootstrap` `runBatch()` granting "Quà chuyển đổi" through `OwnedItems.grantConversion` for every legacy figure (no xu, idempotent, marker `profiles.figureGiftAt`, rows wearing nothing purchasable marked too), `ensureConverted` safety net on the HV's own `get` / `save` / `items`, legacy skin "Sáng" kept, dev endpoints `POST /api/dev/profile/figure` and `POST /api/dev/profile/convert-figures`, `GET /api/dev/profile/:userId` returns `figureGiftAt`, logs `profile.figure.conversion_gift` / `conversion_batch` (AC-19.1, AC-19.2, NFR-11) — files: `apps/api/src/modules/profile/figure-conversion.ts`, `apps/api/src/modules/profile/figure.service.ts`, `apps/api/src/modules/profile/profile.model.ts`, `apps/api/src/modules/profile/profile.module.ts`, `apps/api/src/modules/profile/profile.controller.ts`

## Phase 11: Web — display-only area and "Nhân vật của tôi" modal (011-R3, part 2)

- [ ] T016 REQ-16 REQ-17 `figure-store` with `items { status, ids }` + `loadItems()` (fresh at every opening), 400 → `figureInvalid`, other failures → `figureSaveFailed` with the draft kept; `FigurePreview` with `interactive` (drag + "Xoay trái" / "Xoay phải" only when true), `running`, v2 no-WebGL list (base, "Màu da", hair + colour, worn item per group), `role="img"` + `describeFigure` v2, `data-figure` / `data-figure-code` / `data-animate` (AC-16.6, AC-16.7, AC-17.4, AC-17.5, AC-17.8, AC-17.9, AC-17.10, NFR-9, NFR-10) — files: `apps/web/src/features/profile/figure-store.ts`, `apps/web/src/features/profile/FigurePreview.tsx`
- [ ] T017 REQ-16 `BasicChoices` (native radios: Nhân vật gốc, Màu da, Tóc, Màu tóc, "Màu áo" + "Màu quần / váy" or "Màu bộ trang phục" under an outfit, all disabled on the default figure) and `OwnedItemsGrid` ("Trang bị của tôi": groups in `WEARABLE_SLOTS` order, tiles in `STORE_ITEMS` order with `ItemArt`, `aria-pressed`, "Cao cấp" / "Đang mặc", `toggleWorn`, empty state + "Đến Cửa hàng", error + "Thử lại"); needs 017 T005 for `STORE_ITEMS` (AC-16.2, AC-16.3, AC-16.4, AC-16.5, AC-16.12, AC-16.13, AC-16.14, AC-16.15, AC-16.20, AC-16.21, AC-17.10, NFR-10) — files: `apps/web/src/features/profile/BasicChoices.tsx`, `apps/web/src/features/profile/OwnedItemsGrid.tsx`
- [ ] T018 REQ-16 REQ-17 `WardrobeDialog`: UI-kit `Dialog` full screen < 1024 px with sticky preview, "Có thay đổi chưa lưu", "Lưu" (dirty and items loaded) / "Hủy thay đổi" / "Đặt lại mặc định" with the AC-17.2 confirmation / "Đến Cửa hàng" (`/tu-hoc/cua-hang`) / "Đóng", close guard for Đóng, Esc, scrim, Back and tab / navigation with "Ở lại" / "Rời đi" (`useBlocker`), save keeps the modal open, focus returns to the "Nhân vật của tôi" button, `fg:modal-open` → `fg:modal-ready` and `fg:pick` → `fg:applied` marks; `profile.css` layout (AC-16.2, AC-16.7, AC-16.8, AC-16.11, AC-16.17, AC-16.18, AC-17.1, AC-17.2, AC-17.3, AC-17.5, AC-17.6, AC-17.7, AC-17.10, NFR-9, NFR-10) — files: `apps/web/src/features/profile/WardrobeDialog.tsx`, `apps/web/src/features/profile/profile.css`
- [ ] T019 REQ-16 REQ-17 REQ-18 `FigureSection` becomes the display-only S10 area: animated figure (still on reduced motion), "Bạn cùng lớp sẽ thấy nhân vật này trên bảng xếp hạng.", button "Nhân vật của tôi" (disabled while loading / failed, error + "Thử lại"), URL-driven modal host `?hop=nhan-vat` (opened by the button with a state flag, closed with `navigate(-1)` or replace, deep link opens it once the figure loaded, query dropped on load error), area loop paused while the modal is open, no-WebGL text list; this is the link 017 opens (AC-16.1, AC-16.11, AC-16.16, AC-16.19, AC-17.1, AC-17.8, AC-17.9, AC-18.1, AC-19.2, NFR-9, NFR-10) — files: `apps/web/src/features/profile/FigureSection.tsx`, `apps/web/src/features/profile/ProfilePage.tsx`, `apps/web/src/features/profile/profile.css`

## Phase 12: Polish — rework

- [ ] T020 [docs] Update the S10 section of `docs/design/DESIGN.md`: display-only figure area, modal layout, skin swatches, item tiles — files: `docs/design/DESIGN.md`
- [ ] T021 [docs] Append the rework Handoff to `specs/011-student-profile/progress.md` (roadmap §5: what changed, 017 coupling, release together, open items: NFR-9 reference-device run, T15 photo part waits for 009) and run `node scripts/sync-state.mjs 011` — files: `specs/011-student-profile/progress.md`
- [ ] T022 [infra] Run `node .sdd/scripts/sdd.mjs ci --e2e`, fix failures in 011's files, then hand over to `/test-module 011` (QA runs test-cases.md; not a task of this list) — files: `apps/api/src/modules/profile/profile.module.ts`

## Dependencies (rework, T007 – T022)

- T007 first (cases before code). T008 → T009 → T010 → T011 (T010's token test needs `CHIBI_SKINS` from T009); T009, T011 → T012, T013 (`[P]` pair, no shared file).
- **Waits for 017:** T014 needs 017 **T003, T005** (shared `store.ts` / `game.ts`) and **T010, T011** (`GameWalletModule`, `OwnedItems`, `GamePurge`); T017 needs 017 T005 (`STORE_ITEMS`). All other 011 tasks are independent of 017 and may run while 017 builds its wallet.
- T014 → T015 → T016 → T017 → T018 → T019 → T020 … T022; T013 → T017 (`ItemArt`); T012 → T016, T019.
- **017 hand-off map:** 011-R1 = T008 + T009 (017 T004, T005 wait for T009) · 011-R2 = T012 + T013 (017 T015, T022, T033 wait for them) · 011-R3 = T014 – T019 (017 T034, T036 wait for T019; T014 itself waits for 017 T011). Release 011 and 017 together (plan §12).
- Critical path: T007 → T008 → T009 → T010 → T011 → [017 T003, T005, T010, T011] → T014 → T015 → T016 → T017 → T018 → T019 → T021 → T022.
