---
feature: 018
plan: ./plan.md
created: 2026-11-04
---

# Tasks — AI millionaire quiz game

<!--
Line format (machine-parsed by sdd):
  - [ ] T### [tags] <imperative description> (AC-x.y, AC-x.z) — files: `path/a`, `path/b`

State:  [ ] todo · [~] in progress · [x] done · [!] blocked
Tags:   [test] failing foundation tests first · [infra] setup / tooling with no AC of its own · [docs] documentation only

Testing model (constitution II v2): foundation code (`packages/shared`, `apps/web/src/app`) is test-first inside its task
(Vitest, seen failing). Module code (`apps/api/src/modules/game/quiz*`, `apps/web/src/features/quiz`, the S22 / history edits in
`features/game`) has no hand-written tests: test-cases.md is run by `/test-module 018` after the last task.
-->

- [ ] T001 [infra] `@sat/shared` quiz contracts test-first: `QUIZ_RULES`, `QUIZ_NAME`, messages, 8 rule steps, MC lines, `parseBetInput`, request / view schemas; wallet transitions `applyQuizBet` / `applyQuizSettle`, `WalletState.quiz`, tx kinds `quizBet` / `quizWin` (AC-3.3, AC-3.4, AC-3.5, AC-4.6, AC-12.1, AC-12.3) — files: `packages/shared/src/quiz.ts`, `packages/shared/src/quiz.test.ts`, `packages/shared/src/game.ts`, `packages/shared/src/game.test.ts`, `packages/shared/src/index.ts`
- [ ] T002 [infra] S25 route test-first: `SCREENS` entry S25 "AI là triệu phú" `/tu-hoc/tro-choi/ai-la-trieu-phu` (selfStudy), page loader (AC-1.4, AC-1.5) — files: `apps/web/src/app/screens.ts`, `apps/web/src/app/screen-pages.ts`, `apps/web/src/app/routes.test.tsx`
- [ ] T003 REQ-12 Wallet bet / settle and history: wallet model + service `quizBet` / `quizSettle`, ledger kinds, `beforeRead` settle hook, "Lịch sử xu" labels by kind and current name (AC-12.1, AC-12.2, AC-12.3, AC-12.4, AC-12.5, AC-12.6) — files: `apps/api/src/modules/game/wallet.model.ts`, `apps/api/src/modules/game/wallet.service.ts`, `apps/web/src/features/game/CoinHistorySheet.tsx`
- [ ] T004 REQ-5 Question deck of a round: 20 distinct published words, 3 types, 4 options with distinct hanzi / pinyin, listening only with sound and audio, content snapshot (AC-5.1, AC-5.2, AC-5.3, AC-5.4, AC-5.5, AC-5.6) — files: `apps/api/src/modules/game/quiz-deck.ts`, `apps/api/src/modules/game/quiz.model.ts`
- [ ] T005 REQ-8 Round engine and endpoints: per-round CAS, lazy timeouts (32 s) and idle loss, server-computed remaining time, no answer key before grading, stale / foreign answers (AC-8.1, AC-8.2, AC-8.3, AC-8.4) — files: `apps/api/src/modules/game/quiz.service.ts`, `apps/api/src/modules/game/quiz.controller.ts`, `apps/api/src/modules/game/game.module.ts`, `apps/api/src/modules/game/game-dev.controller.ts`
- [ ] T006 REQ-3 Bet panel: lobby endpoint, balance, HSK levels (≥ 20 words), amount validation messages, no-coins / no-words / load-error states (AC-3.1, AC-3.2, AC-3.3, AC-3.4, AC-3.5, AC-3.6, AC-3.7, AC-3.8) — files: `apps/api/src/modules/game/quiz.service.ts`, `apps/web/src/features/quiz/quiz-store.ts`, `apps/web/src/features/quiz/BetPanel.tsx`, `apps/web/src/features/quiz/QuizPage.tsx`, `apps/web/src/features/quiz/quiz.css`
- [ ] T007 REQ-4 Bet confirmation and atomic deduction: confirm dialog, idempotent request id, refusals (insufficient, not enough words, connection) (AC-4.1, AC-4.2, AC-4.3, AC-4.4, AC-4.5, AC-4.6, AC-4.7) — files: `apps/api/src/modules/game/quiz.service.ts`, `apps/web/src/features/quiz/BetPanel.tsx`, `apps/web/src/features/quiz/quiz-store.ts`
- [ ] T008 REQ-7 Question panel: counters, countdown from the server's remaining time, 2×2 answers, keys, locked answer with graded colours and word line, timeout, "Câu tiếp" (AC-7.1, AC-7.2, AC-7.3, AC-7.4, AC-7.5) — files: `apps/web/src/features/quiz/QuestionPanel.tsx`, `apps/web/src/features/quiz/quiz-store.ts`, `apps/web/src/features/quiz/quiz.css`
- [ ] T009 REQ-9 Lifeline 50:50 once per round, timer untouched, refusals, connection error (AC-9.1, AC-9.2, AC-9.3, AC-9.4) — files: `apps/api/src/modules/game/quiz.service.ts`, `apps/web/src/features/quiz/QuestionPanel.tsx`
- [ ] T010 REQ-10 Win / loss and the "Kết quả" panel with "Ôn lại từ trong lượt", "Chơi lại", "Về Trò chơi" (AC-10.1, AC-10.2, AC-10.3, AC-10.4, AC-10.5, AC-10.6) — files: `apps/api/src/modules/game/quiz.service.ts`, `apps/web/src/features/quiz/ResultPanel.tsx`
- [ ] T011 REQ-11 Leave, resume, quit: "Dừng chơi" confirm, resume to the exact state, 60 min idle loss, result shown once after ending away, one open round (AC-11.1, AC-11.2, AC-11.3, AC-11.4, AC-11.5, AC-11.6, AC-11.7, AC-11.8) — files: `apps/api/src/modules/game/quiz.service.ts`, `apps/web/src/features/quiz/QuizPage.tsx`, `apps/web/src/features/quiz/QuestionPanel.tsx`
- [ ] T012 REQ-1 Entry from S22 and S25 access: button + line + "Đang chơi dở", full window, any activated HV, A01 / A05, "Thoát" (AC-1.1, AC-1.2, AC-1.3, AC-1.4, AC-1.5, AC-1.6, AC-1.7) — files: `apps/web/src/features/game/GamePage.tsx`, `apps/web/src/features/game/game.css`, `apps/api/src/modules/game/quiz.controller.ts`, `apps/web/src/features/quiz/QuizPage.tsx`
- [ ] T013 REQ-2 Rules walkthrough: 8 steps verbatim, "Bước {i}/8", "Tiếp" / "Trước" / "Thoát", no skip, "Xem lại thể lệ" (AC-2.1, AC-2.2, AC-2.3, AC-2.4, AC-2.5, AC-2.6) — files: `apps/web/src/features/quiz/RulesPanel.tsx`, `apps/web/src/features/quiz/QuizPage.tsx`
- [ ] T014 REQ-6 Studio 60 / 40 with the HV and MC chibis seated, MC bubble lines per event, nothing reveals the answer (AC-6.1, AC-6.2, AC-6.3, AC-6.4) — files: `apps/web/src/features/quiz/Studio.tsx`, `apps/web/src/features/quiz/studio-scene.ts`, `apps/web/src/features/chibi/figure.ts`, `apps/web/src/features/quiz/quiz.css`
- [ ] T015 REQ-13 Sound on / off per device (default off): music loop, effects, word audio (AC-13.1, AC-13.2, AC-13.3, AC-13.4) — files: `apps/web/src/features/quiz/quiz-sound.ts`, `apps/web/src/features/quiz/QuizPage.tsx`
- [ ] T016 REQ-14 Keyboard, screen reader, 2D fallback, reduced motion, slow device (AC-14.1, AC-14.2, AC-14.3, AC-14.4, AC-14.5) — files: `apps/web/src/features/quiz/Studio.tsx`, `apps/web/src/features/quiz/studio-scene.ts`, `apps/web/src/features/quiz/QuestionPanel.tsx`
- [ ] T017 REQ-15 Privacy, isolation, lock and purge, structured logs (AC-15.1, AC-15.2, AC-15.3, AC-15.4, AC-15.5) — files: `apps/api/src/modules/game/quiz.service.ts`, `apps/api/src/modules/game/game-purge.ts`
- [ ] T018 [docs] Handoff in progress.md and DESIGN.md S25 — files: `specs/018-ai-millionaire-quiz/progress.md`, `docs/design/DESIGN.md`
