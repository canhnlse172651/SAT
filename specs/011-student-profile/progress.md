
## Handoff 2026-11-02 01:30 — /module 011 (implementer, all tasks)
- Status: 011-student-profile implementing · 6/6 done   Branch: feat/004-005-real-lesson-authoring
- Done this session: V26-19 spec approved by canh → lean plan, tasks, 53 TC, analysis. T001 shared (test-first) chibi catalogue /
  codes / alt text + profile contracts; T002 S10 wall (`GET /api/me/profile`, 003 progress + 008 standings, password hint, blocks);
  T003 "Nhân vật của tôi" (`/api/me/figure`, `features/chibi` builder + preview, radios, dirty state, reset, leave guard, no-WebGL list);
  T004 photos (`POST|DELETE /api/me/profile/photos/:kind`, access-checked `/api/profile-photos/:id`, `/api/files` refuses them, client
  crop + re-encode, JPEG metadata strip, 20 / 24 h); T005 S12 (`GET /api/students/:id/profile`, common-class rule, one 404, self → S10,
  "Quay lại"; member avatars; purge on delete via 003's onStudentDeleted); T006 GV viewer + "Gỡ ảnh" (409 on change), avatars on
  T11 / T04 / S02 / S09, removal notice + tab dot (StudentShell, test-first).
- Checks run this session: tsc web + api ✔, eslint on apps / packages / tests ✔ (the 43 toolchain-lint errors are in untracked
  `combine-module-test/` and `.playwright-mcp/`), vitest web 157/157, shared 1188 (1 failing = the user's uncommitted
  `api/session.test.ts`), API boot tests ✔; full `run test` 1452/1453 (same single failure), `run typecheck` ✔, `run build` ✔ (three.js still a lazy chunk), `run test:e2e` 10/10 ✔; dev API restarted after the build. Walked in `npm run dev`:
  S10 at 1280 / 390 px, figure save / reload / invalid saves (400 + group) / discard / reset / leave guard, avatar + cover upload with
  crop, size and type errors, S12 of a classmate, foreign id → A05, own id → S10, S02 → S12 → "Quay lại", GV viewer + remove + 409, dot.
- In progress: —
- Next: `/test-module 011` trong phiên mới (agent QA, Playwright MCP); 009 must add the T15 photos later (AC-12.2 / AC-12.3 T15 part).
- Blockers / questions: —
- Verify with: node .sdd/scripts/sdd.mjs run test -- apps/web
- 2026-11-02 T007 ✅ test-cases.md reworked for V26-25/28/31: TC-042–TC-050 rewritten, TC-054–TC-078 added (78 TC), every AC-16.x/17.x/18.1/18.5/19.x + NFR-9–11 has ≥1 E2E/API case — check 011: 0 errors
- 2026-11-02 T009 ✅ chibi.ts v2 (skins, outfit, wear rules, 13-char code, figureRejection {group, reason}) + figure.service.ts compile fix; helper exported as chibiOptionLabel (exercises.ts owns optionLabel) — tests: chibi 60/60, typecheck clean; lint reds only in committed test files (chibi.test.ts:353 _skin, game.test.ts:399 _coins); replay 008 27/64 with the same TC-004 failure at HEAD without T009 (pre-existing, Điểm của tôi page content)
- 2026-11-02 T009 replay check: baseline (T009 stashed) 008 30/64 Pass, 006 79/113 Pass; with T009 008 27/64, 006 77/113. Only-with-T009 fails are flaky set-up failures (008 TC-025/TC-029: 401 session expired after dev-clock moves; TC-034 set-up timeout; 006 differs both ways, 9 vs 7 TCs). No figure-related regression. 008/006 replays are largely red on this branch before 011/017 — report to their owners.
- 2026-11-02 T011 ✅ profile.ts messages (confirmReset/leaveFigure reworded; stay, leave, noItems, toStore, worn, premium, itemsLoadError), ownedFigureItemsSchema, figureRejectionSchema; skin tokens + --figure-skin alias — tests: full suite 77 files / 1628 passed

## Handoff 2026-11-02 — /sdd-implement 011 rework foundation (orchestrator + test-engineer / implementer)
- Status: 011 implementing · 11/22 done   Branch: feat/017-chibi-runner-game-coins-store (worktree C:\Users\CanhLN\Desktop\sat-017)
- Done this session: T007 test-cases (78 TC), T008→T009 chibi.ts v2 (60 tests; legacy codes decode as "Sáng"; chibiOptionLabel),
  T010→T011 profile.ts messages + ownedFigureItemsSchema + figureRejectionSchema (type FigureRejectionDetails), skin tokens.
- Checks: test 77 files / 1642 ✔ (Node 20 shim), typecheck ✔, build ✔, eslint ✔. Replays: 008 30/64 and 006 79/113 Pass on the
  pre-T009 baseline — largely red BEFORE 011/017 (set-up 401 after dev-clock moves, timeouts); T009 adds no figure regression.
  Release gate 2 (008/006 replays green) needs the 008/006 owners.
- Next: T012 [P] figure.ts drawing + preview-scene options, T013 [P] ItemArt, then T014 (needs 017 T003/T005/T010/T011 ✔), T015.
- 2026-11-02 T012 ✅ figure.ts draws the V26-25/V26-28 catalogue: skin tones (palette.skins from --skin-*), outfits áo dài (tunic panels with side slits over light trousers, mandarin collar, long sleeves) and đầm búp bê xòe (flared dress, puffed sleeves) replacing top + bottom, Nón lá, Cờ Việt Nam / Thanh kiếm / Tấm bằng "HSK9" (canvas texture) in the right hand; HANDHELD = {wand, flag, sword, diploma} not drawn in champion / clap (008 V26-29, release gate). preview-scene: { animate, interactive }, setRunning(on), data-figure-code / data-animate / data-fps (median), fg:applied mark. typecheck 0, eslint + prettier clean, tests 1642/1643 (only red: the user's uncommitted packages/shared/src/api/session.test.ts). 008/006 replays deferred to T022: test:modules rebuilds apps/api/dist and would kill the user's running dev API.
- 2026-11-02 T013 ✅ ItemArt({ itemId, size = 56 }): inline SVG for all 28 STORE_ITEMS ids (checked by script), token colours only, aria-hidden + focusable=false, data-item for QA; generic tile for an unknown id. typecheck 0, eslint + prettier clean.
- 2026-11-02 T014 ✅ FigureService v2: save → shape / catalogue / outfit rule (figureRejection) then wornPurchasables ⊆ OwnedItems.ownedIds, else 400 VALIDATION_ERROR M.figureInvalid details { group, reason: 'notOwned', itemId } (logged with ids only); figure stored as sent (13-char code); GET /api/me/figure/items → { itemIds } in catalogue order (caller only, HV only via @Roles). No FigureConversion yet (T015). api tsc 0, eslint/prettier clean, API tests 117/117 (create-test-app.test.ts flaky under parallel load, 3/3 alone). Smoke on dev API: items [] for a new HV; crown not owned → 400 notOwned hat:crown; free-parts figure saved.
- 2026-11-02 T015 ✅ FigureConversion (ADR-0012): per-code marker profiles.figureGiftCode (expand-only); onApplicationBootstrap runBatch() over all workspaces (the documented tenancy exception) + ensureConverted(ws, userId) called by FigureService get / save / items; grants via 017 OwnedItems.grantConversion (no xu, no ledger); unreadable legacy code → items [], marked, logged 'unreadable'; codes saved later by an older image are converted again (V26-32). ProfileFiguresModule provides / exports FigureConversion and binds FIGURE_CONVERSION. Dev: POST /api/dev/profile/figure (raw code, clears the marker; looks the HV's workspace up in users), POST /api/dev/profile/convert-figures (summary), GET /api/dev/profile/:userId adds figureGiftCode. api tsc 0, eslint/prettier clean, API tests 117/117. Smoke on dev API (HV An): legacy 1513043014 → items hat:bow, bottom:skirt, accessory:wings, shoes:slippers granted on first read, marker = code, batch ×2 scanned 0, skin 'light'.
- 2026-11-02 T016 ✅ figure-store: items { status, ids } + loadItems() (GET /api/me/figure/items), save 400 → figureInvalid else figureSaveFailed with the draft kept; FigurePreview: interactive (drag + Xoay trái / Xoay phải only when true), running → setRunning, readyMark, v2 no-WebGL list (base, Màu da, hair + colour, worn item + colour per visible group), role=img + describeFigure; preview-scene host carries data-figure / data-figure-code / data-animate / data-fps. Dirty via figureEquals lands in T018. web tsc 0, eslint/prettier clean.
- 2026-11-02 T017 ✅ BasicChoices (native radios: Nhân vật gốc, Màu da swatches from --skin-*, Tóc, Màu tóc, and Màu áo + Màu quần / váy or Màu bộ trang phục under an outfit; locked on the default figure except the base, starter set on first pick) and OwnedItemsGrid (STORE_TABS groups, STORE_ITEMS order, ItemArt tiles as aria-pressed buttons named with Cao cấp / Đang mặc, toggleWorn, empty state + Đến Cửa hàng, error + Thử lại, skeleton while loading). Styles land with T018 (profile.css). web tsc 0, eslint/prettier clean.
- 2026-11-02 T018 ✅ WardrobeDialog: UI-kit Dialog (xl) with .fg-modal — full screen < 1024 px, sticky preview (interactive), Có thay đổi chưa lưu via useFigureDirty (figureEquals, hidden colours ignored), Lưu (dirty and items loaded, AC-17.10) / Hủy thay đổi / Đặt lại mặc định with the AC-17.2 confirmation / Đến Cửa hàng (STORE_PATH) / Đóng; closing and the store link go through the host (guard in T019); save keeps the modal open; opening = discard() to the saved figure + fresh loadItems(); marks fg:pick, fg:modal-ready (fg:modal-open on the S10 button, fg:applied in preview-scene). useFigureDirty / figureMark live in figure-store.ts. profile.css: area, modal, tiles, tags (tokens only). web tsc 0, eslint/prettier clean.
- 2026-11-02 T019 ✅ FigureSection = display-only S10 area (saved figure animated, no choices / rotation / save; M.figureSeenBy; button Nhân vật của tôi disabled while loading / failed; AC-17.8 error + Thử lại) hosting the URL-driven modal (?hop=nhan-vat from WARDROBE_QUERY: pushed with a state flag by the button and closed with navigate(-1), deep link opened once the figure loaded and closed with replace, dropped on a load error); one useBlocker (dirty and leaving the path or dropping ?hop) → ConfirmDialog M.leaveFigure with Ở lại (default) / Rời đi (discard + proceed) for Đóng, Esc, scrim, Back, tabs and Đến Cửa hàng; area loop paused while the modal is open. Header X removed (closeButton=false) so the footer Đóng is the one button of that name. Below 1024 px the modal is full screen (container padding 0). Walked in npm run dev at 390 px as HV An: area shows saved figure; modal shows 6 skins, 8-colour palettes, 4 owned tiles Đang mặc; taking Đôi cánh off → Có thay đổi chưa lưu + Lưu on; Đóng → Ở lại / Rời đi; Rời đi → closed, URL /hv/ho-so, saved figure kept, data-animate true; marks fg:area-drawn, fg:modal-open, fg:modal-ready, fg:pick, fg:applied; deep link opens the modal; panel 390×844 at 0,0; console: only the existing HydrateFallback warning. web tsc 0, eslint/prettier clean, web tests 175/175.
- 2026-11-02 T020 ✅ docs/design/DESIGN.md S10: display-only figure area, wardrobe modal layout (full screen < 1024 px, sticky preview), skin swatches, item tiles (Đang mặc / Cao cấp), footer and leave guard.

## Handoff 2026-11-02 — 011 V26-25 / V26-28 / V26-31 rework (T007 – T021 done on develop)
- Status: 011 implementing · 21/22 done   Branch: develop
- What changed: chibi.ts v2 (skins, outfits, premium items, wear rules, 13-char code; legacy codes decode as "Sáng");
  profile.ts messages / schemas; skin tokens; figure.ts drawing (skin, áo dài, đầm búp bê xòe, Nón lá, Cờ / Kiếm / Tấm bằng
  "HSK9", HANDHELD rule) + preview-scene options; ItemArt (28 items); API: save checks ownership (400 notOwned + itemId),
  GET /api/me/figure/items, FigureConversion (boot batch + safety net, per-code marker figureGiftCode, FIGURE_CONVERSION bound
  for 017's Store); web: display-only S10 area, URL-driven "Nhân vật của tôi" modal (Cơ bản, Trang bị của tôi, Lưu / Hủy thay
  đổi / Đặt lại mặc định / Đến Cửa hàng / Đóng, leave guard Ở lại / Rời đi), DESIGN.md S10.
- 017 coupling: OwnedItems (017 T011), STORE_ITEMS / STORE_PATH / WARDROBE_QUERY (017 T005), FIGURE_CONVERSION port (017 T011).
  011 and 017 ship together.
- Release gates (all three must hold before release): (1) 008 V26-29 approved (the HANDHELD rule in figure.ts follows it);
  (2) 008 + 006 saved scripts replay green — on this branch both were already largely red BEFORE 011/017 (008 30/64, 006 79/113
  on the pre-T009 baseline; set-up 401 after dev-clock moves, timeouts): their owners must fix them; (3) 012 + 016 built and
  017 verified. Gate 3 is open.
- Rollback gift decision (V26-32, ADR-0012): legacy codes saved by an older image during a rollback / rolling deploy are
  gifted afterwards (per-code marker). Release-engineer: note this in the rollback runbook.
- Open: T022 (`sdd ci --e2e` + replays 008 / 006) deferred at the user's request — it rebuilds apps/api/dist and kills the
  running dev API; NFR-9 reference-device run; T15 photo part still waits for 009. Dev data note: HV "Nguyễn Văn An" now
  owns hat:bow, bottom:skirt, accessory:wings, shoes:slippers (conversion smoke test).
- Next: T022, then `/test-module 011` in a new session (QA, Playwright MCP).
