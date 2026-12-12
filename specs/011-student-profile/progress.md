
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
- 2026-11-03 T024 ✅ (V26-33, foundation, tests first): `chibi.ts` — 6 options appended (`hat:fedora`, `top:vest`, `top:jersey`, `outfit:aoDaiNam`, `accessory:tie`, `shoes:cleats`; codes stay 13 characters, earlier indexes unchanged), `ITEM_COLORS` (fixed colour of every top / bottom / outfit), `itemGender` / `fitsBase` / `fitToBase` (AC-16.26, AC-19.4), `withoutGarmentColors` (garment colours → constants green / black / red, AC-19.3), `figureRejection` reason `genderMismatch` after the outfit rule (AC-17.4), `figureEquals` without garment colours, `describeFigure` "Áo: …, Quần / Váy: …" without item colours (NFR-10), `drawableOf` fits the figure to its base; default and starter figures carry the constants. `store.ts` — 34 `STORE_ITEMS` with `gender` (6 Nữ, 6 Nam, 22 Chung; 26 regular 6.800 xu, 8 premium 28.000 xu), `STORE_GENDERS`, `genderLabel`. `profile.ts` — `itemsRemoved` (AC-16.26), `noItemsForBase` (AC-16.28), rejection reason `genderMismatch`. Tests written first and seen failing (26 red), then: shared 1366 / 1367 (the 1 failure is `api/session.test.ts`, uncommitted before this session, not 011); web 177 / 177; api + web tsc 0; eslint / prettier clean; shared rebuilt.
- 2026-11-03 T025 ✅ Drawing V26-33: `figure.ts` — garments from `ITEM_COLORS` (the figure's colour fields are not drawn, AC-16.23), the 6 new items (Mũ phớt: brim, crown, band; Áo vest: white V, lapels, buttons; Áo đấu bóng đá: white V-neck, yellow star; Cà vạt; Áo dài khăn đóng: the áo dài tunic in its colour + a khăn đóng drawn only without a hat; Giày đá bóng: stripe + studs), hand-held items lean outwards (wand / flag / sword rotated away from the head, the certificate upright beside the body); `ItemArt` — 6 new drawings, garments filled with the same fixed colours. web tsc 0, eslint / prettier clean. Rendered with the dev server's `preview-scene` (headless Chromium, 8 sample figures + 10 item drawings, screenshots checked): no hand-held item behind the head, khăn đóng replaced by the fedora when worn, an older Nam code wearing Vương miện drawn without it (AC-19.4), item drawings match the figure colours (shirt blue, hoodie green, skirt pink, áo dài red, áo dài khăn đóng blue).
- 2026-11-03 T026 ✅ Save / read V26-33 (`figure.service.ts`): the save refuses an item of the other gender through `figureRejection` (400 `VALIDATION_ERROR` `{ group, reason: 'genderMismatch' }`, logged without PII), stores `withoutGarmentColors(figure)` (garment colours never refused, AC-19.3); `GET /api/me/figure` returns the figure as displayed (`fitToBase` + constants, AC-19.4) without rewriting the stored code. api tsc 0, eslint / prettier clean. Probed on the hermetic server (`tests/e2e/server.mjs`, port 4199, in-memory MongoDB, seed hv1): Nam + `hat:bow` → 400 hat / genderMismatch; Nữ + `top:vest` → 400 top / genderMismatch; Nữ hoodie with `topColor` pink, then blue → both 200, both stored green / black; raw code Nam + Vương miện → GET `hat: none`; `GET /api/me/figure/items` still lists `hat:crown`.
- 2026-11-03 T027 ✅ Wardrobe V26-33: `BasicChoices` = Nhân vật gốc, Màu da, Tóc, Màu tóc only (garment palettes and their `colorLabel`s removed — shared test first, AC-16.22); a Nam ↔ Nữ switch goes through `fitToBase` and the modal shows "Đã bỏ trang bị chỉ dành cho {Nam | Nữ}: …" (AC-16.26). `OwnedItemsGrid`: 72 px square picture tiles (≥ 4 per row at 360 px), filtered by base (Nam / Nữ + Chung; every owned item, disabled, on the default figure — AC-16.29), accessible name "<tên>, Cao cấp, Đang mặc", star badge, primary border + check, name label on focus / hover (AC-16.27), AC-16.28 line + "Đến Cửa hàng" when owned items exist but none fit. Found while walking and fixed: `ownedFigureItemsSchema` still capped the list at 28 (now `STORE_ITEMS.length`, shared test first) and 017's dev helper `POST /api/dev/game/wallet` capped `owned` at 28 (now the catalogue size). Note for QA: that helper adds items, it does not replace them — use a fresh HV when a case needs "chỉ sở hữu …". web + api tsc 0, eslint / prettier clean, shared tests 1366 / 1367 (only the pre-existing `api/session.test.ts`). Walked on the hermetic server (`tests/e2e/server.mjs` :4199, fresh web build, 360 px): "Cơ bản" legends Nhân vật gốc | Màu da | Tóc | Màu tóc (TC-043); default figure → 3 tiles of every gender, all disabled (TC-084); Nữ → Mũ lưỡi trai, Nơ cài tóc; Nam → Mũ lưỡi trai, Mũ phớt (TC-080); Nữ wearing Nơ cài tóc + Váy ngắn → Nam: "Đã bỏ trang bị chỉ dành cho Nữ: Nơ cài tóc, Váy ngắn.", figure "Nón: Không … Quần / Váy: Quần short", back to Nữ the tiles return unworn; Áo dài Việt Nam → Nam: "… Nữ: Áo dài Việt Nam." (TC-081); Nam owning only Nơ cài tóc → "Bạn chưa có trang bị nào cho nhân vật Nam. Mua thêm ở Cửa hàng." + "Đến Cửa hàng" (TC-083); 34 owned, Nam → 28 tiles 72 × 72, 4 in the first row, no text on the tiles, catalogue order, 5 "Cao cấp", no horizontal scroll (TC-088); Tab onto "Áo dài khăn đóng" → floating name shown, Space → "Áo dài khăn đóng, Cao cấp, Đang mặc" (TC-082).

## Handoff 2026-11-03 — 011 V26-33 (T023 – T028 done on develop, /module 011)
- Status: 011 implementing · 27/28 done (T022 open)   Branch: develop
- What changed: test-cases.md (88 TC, every AC has an E2E / API case; TC-079 – TC-088 new); shared catalogue V26-33 (6 Nam
  items, genders, fixed garment colours, `fitToBase`, `withoutGarmentColors`, `genderMismatch`, 34 Store items with gender,
  `STORE_GENDERS`); drawing (fixed colours, the 6 new items, khăn đóng only without a hat, hand-held items leaning outwards);
  save refuses other-gender items, stores garment colours as constants, `GET /api/me/figure` returns the figure as displayed;
  wardrobe UI (skin + hair palettes only, 72 px picture tiles filtered by base, base switch line, empty line per base);
  DESIGN.md S10.
- Reaches other modules without changes: 008 S09, 006 S08 and 017 S22 – S24 draw through `drawableOf` + `figure.ts`, so they
  get fixed colours, the new items and AC-19.4 automatically. 017 still has to build its V26-33 part (3D Store with the gender
  selector, cart icon, T28 gender column) — `/module 017`.
- QA notes: `POST /api/dev/game/wallet {"owned":[…]}` adds items (never removes): use a fresh HV for "chỉ sở hữu …"; garment
  colours sent in `PUT /api/me/figure` are accepted and replaced by constants (AC-19.3).
- Environment (2026-11-03): the dev MongoDB container `sat-mongo-1` had stopped; it is running again (`docker compose up -d
  mongo`). A stray `mongod` (PID 34148, data `var/dev-mongo`, started by `npm run dev:db`) still holds 127.0.0.1:27017, so the
  dev API reads the old 23/10 data until it is stopped (`Stop-Process -Id 34148`) and the API restarted. Port 5173 is taken by
  another project; the SAT web dev server ran on 5174 (writes from 5174 get 403 from the Origin rule).
- Open: T022 (`sdd ci --e2e` + replays 008 / 006 — rebuilds apps/api/dist, restart the dev API afterwards); NFR-9 device run;
  T15 photo part waits for 009; release gates unchanged (008 approved, 008 / 006 replays green, 012 + 016 built, 017 verified).
- Verify with: `node .sdd/scripts/sdd.mjs run test -- packages/shared` (1366 / 1367, the 1 = pre-existing `api/session.test.ts`).
- Next: T022, then `/test-module 011` in a new session (QA agent, Playwright MCP).

## Handoff 2026-12-09 — V26-105 (T029, T030)

- Status: `implementing` (spec re-approved 2026-12-09; T022 still open).
- Done: every "Đến Cửa hàng" of "Nhân vật của tôi" opens S26 with the walk to the "Cửa hàng" door (`openVillageToStore`, after the AC-17.6 question); test-cases TC-062, TC-083 rewritten, TC-089 added.
- QA: [runs/2026-12-09-0658-v105](testing/runs/2026-12-09-0658-v105/report.md) 3/3 Pass — the first saved 011 scripts; the rest of 011 still needs `/test-module 011`.

## Handoff 2026-12-09 — T022 (ci --e2e + replays 008 / 006)

- `node .sdd/scripts/sdd.mjs ci --e2e`: **✔ ci passed** — lint ✔, typecheck ✔, `Test Files 115 passed (115) · Tests 2162 passed (2162)`, build ✔, e2e `10 passed (52.5s)`. No failure in 011's files.
- `run test:modules -- 008`: `36 failed · 28 passed (12.3m)` (baseline 2026-11-02: 30/64) — run `specs/008-scoring-leaderboard/testing/runs/2026-12-09-1515-replay/` (local, not committed like the earlier replays).
- `run test:modules -- 006`: `42 failed · 71 passed (24.1m)` (baseline 2026-11-02: 79/113) — run `specs/006-exams/testing/runs/2026-12-09-1527-replay/`.
- Failure kinds (both): element not found / text not shown on the score rows ("Đã có điểm", "Quá hạn"), `Test ended` time-outs, set-up refused by the date rules (`CLASS_NOT_STARTED` "Lớp sẽ bắt đầu vào ngày 10/12/2026", `EXAM_NOT_STARTABLE`) — the scripts build classes / exams relative to the wall clock. Nothing points at 011 (figures); 006 / 008 are still `approved` (no plan / QA cycle on this branch). **Owners of 006 / 008:** re-run `/test-module` after their own fixes; saved scripts were not edited.
- Release gates: (1) 008 spec approved ✔ — module not implemented through QA; (2) 008 / 006 replays green ✘ (above); (3) 012 + 016 built ✘, 017 verified ✘ (perf TC-219, T051, 4 blocked). All three stay open.
- Next: `/test-module 011` (full QA — only TC-062, TC-083, TC-089 have saved scripts so far).

## Handoff 2026-12-09 — /test-module 011 (full run 2026-12-09-1545)

- Status: `implementing` (Verdict FAIL). QA: **71 / 86 E2E/API Pass**, 10 Fail, 5 Bị chặn, 3 Thủ công — [report](testing/runs/2026-12-09-1545/report.md).
- Next: `/module 011` — sửa TC-002, TC-003, TC-011, TC-056, TC-064; quyết định TC-020; cập nhật ca TC-042, TC-054, TC-070, TC-073
  (câu chữ / logic trước V26-33); chạy máy chủ QA với nhật ký mức info cho TC-039, TC-048, TC-074, TC-078, TC-085; sửa token
  011:AC-16.5 trong `apps/web/src/styles/tokens.test.ts`. Sau đó `/test-module 011` cho các ca này.
- Verify with: node .sdd/scripts/sdd.mjs run test:modules -- 011

## Handoff 2026-12-09 — /module 011 fix mode (QA run 2026-12-09-1545)

- Status: `implementing` (chờ QA chạy lại).
- Sửa app:
  - TC-002: tên lớp trong "Lớp đang học" cao 44 px.
  - TC-003: dòng lớp dưới tên xuống dòng thay vì "…", nên "+{k} lớp" luôn đọc được.
  - TC-011: nút con mắt của ô mật khẩu được căn giữa không dùng transform (`features/auth/auth.css`), nên hiệu ứng nhấn của UI kit không đẩy nút khỏi con trỏ nữa; sửa luôn cho các ô mật khẩu của 001.
  - TC-056: hộp mở bằng liên kết của 017 ("Mặc ngay" / "Mặc trong Nhân vật của tôi") có mục lịch sử riêng, nên Back chỉ đóng hộp và ở lại S10.
  - TC-064: các nút của hộp, nút xoay và chip lựa chọn ≥ 44 × 44 px.
  - TC-020: kiểm "quá lớn" trước "quá nhỏ" (`@sat/shared` `checkSourceImage`, test viết trước và thấy đỏ). Spec không quy định thứ tự; ảnh 9000 × 100 không thể sửa bằng cách phóng to.
  - AC-19.3: danh sách chữ khi không có 3D (AC-17.9) không còn hiện màu áo / quần / váy.
- Cập nhật test-cases.md cho khớp spec hiện hành, không nới kỳ vọng:
  - TC-042: câu chữ thay thế không có màu món (AC-16.23, AC-19.3).
  - TC-054: dùng "Nữ" + "Vương miện" (món Nữ, AC-16.25) và không hiện màu món.
  - TC-070: bỏ màu Hồng / Đỏ vì AC-19.3 bỏ qua màu áo / váy.
  - TC-073: bước 3 dùng mã cũ thứ ba "0002050000" (Mũ len), vì mã của bước 1 đã được tặng.
  - Thẻ `[011:AC-16.5]` trong `apps/web/src/styles/tokens.test.ts` đổi thành `[011:AC-16.22]`.
- Kiểm tra:
  - lint ✔, typecheck ✔, `Test Files 115 passed (115) · Tests 2162 passed (2162)`, build ✔.
  - Replay: TC-002/003/011/020/056/064 `6 passed`; toàn bộ 011 `82 passed · 10 failed`. 10 ca trượt gồm: script cũ TC-042/054/070/073 (chờ QA viết lại), 5 ca cần nhật ký info, và TC-064 trượt do canh giờ.
  - Với nhật ký info, TC-039/048/074/078/085 `5 passed`.
- Ghi chú cho QA:
  - (1) Máy chủ cho các ca đọc nhật ký: `LOG_LEVEL=info PORT=… node tests/e2e/server.mjs 2>&1 | grep --line-buffered '^{"level"' > <log>` rồi `SAT_QA_SERVER_LOG=<log>`. Phải lọc vì JSON seed in nhiều dòng làm `JSON.parse` của script lỗi.
  - (2) TC-064 đo `boundingBox` khi hiệu ứng `overlay-rise` của hộp còn chạy (y ≈ 0,7 px → làm tròn thành 1). Chờ `document.getAnimations()` xong thì đạt toàn bộ, kể cả mọi vùng chạm (đã thử bằng bản sao tạm, đã xóa). Script nên chờ hiệu ứng.
  - (3) Viết lại script TC-042, TC-054, TC-070, TC-073 theo ca đã cập nhật.
- Next: `/test-module 011` — chạy lại TC-002, TC-003, TC-011, TC-020, TC-042, TC-054, TC-056, TC-064, TC-070, TC-073, TC-039, TC-048, TC-074, TC-078, TC-085.
- Verify with: node .sdd/scripts/sdd.mjs run test:modules -- 011

## Handoff 2026-12-10 — /test-module 011 rerun (2026-12-10-2007, 15 ca)

- Status: `clarified` (chờ chủ dự án duyệt lại) — không đổi trạng thái. Không sửa code, spec hay tasks.md.
- Done: **15/15 Pass** — TC-002, TC-003, TC-011, TC-020, TC-056, TC-064 (bản sửa `561c8565` đạt), TC-039, TC-048, TC-074, TC-078, TC-085 (máy chủ `LOG_LEVEL=info`, nhật ký lọc vào `SAT_QA_SERVER_LOG`), TC-042, TC-054, TC-070, TC-073 (script viết lại theo test case `3a5382c9`). TC-064: script chờ hoạt ảnh vào của hộp trước khi đo, ngưỡng không đổi. Máy chủ kín :4321, bản build 19:58. Toàn module: 86 / 86 E2E/API Pass, 3 Thủ công. `sdd trace 011`: 120 AC, Gaps None. **Verdict PASS** trong `verification.md`. Kết quả: [results.json](testing/runs/2026-12-10-2007/results.json).
- Next: chủ dự án duyệt lại spec 011 → `node .sdd/scripts/sdd.mjs set-status 011 verified` (gate kiểm lại task T022, verdict, trace).
- Verify with: node .sdd/scripts/sdd.mjs run test:modules -- 011 TC-042
