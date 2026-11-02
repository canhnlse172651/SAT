# Progress — 017-chibi-runner-game-coins-store

- 2026-11-02 T001 ✅ test-cases.md written from the template: 165 test cases (115 E2E, 46 API, 4 Thủ công), all 102 AC and 11 NFR covered, every AC has >= 1 E2E/API case — tests: n/a (no test code; `sdd check 017` 0 errors). Cases for AC-1.1, AC-1.5 marked "chờ 012", the T23–T27 entry of AC-14.1 "chờ 016"; cases needing 011 marked "Cần 011". Manual cases: NFR-2/NFR-3 reference device, NFR-9 retention (hosting), NFR-10 load script.
- 2026-11-02 T010 ✅ GameWalletModule part 1 (@Global): game_wallets + coin_transactions models, WalletService over casUpdate (8 attempts) and the pure @sat/shared transitions; typecheck 0, lint clean, test 77 files / 1642 green, build ok. Deviations for the architect to fold into data-model §2: coin_transactions._id is a STRING (run id / purchase:<requestId> from the shared transitions), not ObjectId. Follow-up: flushPending's $pull does not bump version, so a concurrent CAS can re-add already-copied rows (harmless: next flush dedupes by _id) — consider $inc version on the pull.
- 2026-11-02 T011 ✅ GameWalletModule part 2: OwnedItems (list/ownedIds/grantConversion), GamePurge (wallet, ledger, game_runs by collection name) wired into ClassStudentLinks.onStudentDeleted, figure-conversion.port.ts; flushPending $pull now bumps version.

## Handoff 2026-11-02 — /sdd-implement 017 foundation (orchestrator + test-engineer / implementer)
- Status: 017 implementing · 11/55 done   Branch: feat/017-chibi-runner-game-coins-store (worktree C:\Users\CanhLN\Desktop\sat-017)
- Done this session: T001 test-cases (165 TC), T002→T003 `@sat/shared` game.ts (79 tests), T004→T005 store.ts (23 tests,
  chibi sync guard), T006→T007 `casUpdate` (9 tests), T008→T009 routes S22–S24 / T28 (placeholders), T010 GameWalletModule part 1
  (game_wallets, coin_transactions with STRING _id, WalletService over casUpdate), T011 OwnedItems, FIGURE_CONVERSION port,
  GamePurge in onStudentDeleted. Depends on 011 T009 (chibi.ts v2, done on this branch).
- Checks (Node 20 + local shim `NODE_OPTIONS=--require C:/Users/CanhLN/.sat/node20-shim.cjs`, never committed): test 77 files /
  1642 ✔, typecheck ✔, build ✔, eslint ✔; prettier ✔ except the pre-existing 004 file apps/web/src/features/steps/use-lesson-scroll.ts.
- Open: data-model §2 says coin_transactions._id ObjectId — implementation uses string ids (architect to update). Without the shim,
  35 jsdom test files cannot start on Node 20 (machine cannot install Node 24).
- Next: 017 T012 (vocabulary port + dev stand-in) onward; 011 T012/T013 (drawing, ItemArt) can run in parallel; 011 T014 needs T011 ✔.
- 2026-11-02 T012 ✅ vocabulary.port.ts: SELF_STUDY_VOCABULARY + GameWord / SelfStudyVocabulary (contracts/ports.ts §1), EmptyVocabulary (production: no words → every level Chưa đủ từ), DevVocabulary over dev_self_study_vocab (raw dev-only collection, workspaceId in every filter, $group counts, $sample), SAMPLE_VOCABULARY preset (HSK1 30 words, HSK2 12 words) + presetRows(); GameModule.forRoot({ devHelpers }) binds the source, registered in AppModule after GameWalletModule; seed fills the preset for the seed workspace once (idempotent: 42 words added on the dev DB). api tsc 0, eslint/prettier clean, API tests 117/117.
