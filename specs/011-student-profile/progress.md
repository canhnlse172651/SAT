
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
