---
feature: 018
spec: ./spec.md
created: 2026-11-04
mode: lean
---

# Lean plan — 018 AI là triệu phú (S25)

**Shape.** No new Nest module: 018 lives in `apps/api/src/modules/game/` (`quiz.*` files, registered in `GameModule.forRoot`)
because it needs 017's wallet (global `GameWalletModule`), the `SELF_STUDY_VOCABULARY` binding (dev stand-in until 016) and
`GamePurge`; a second module would have to bind the vocabulary port twice. Web: `apps/web/src/features/quiz/`. HTTP under
`/api/game/quiz`, all `@Roles('HV')` (GV → uniform 404). No new dependency (`three` already approved for 3D chibi scenes).

| REQ | Backend (`modules/game/…`) | Frontend (`features/quiz/…` unless noted) |
|-----|----------------------------|--------------------------------------------|
| REQ-1 Access / entry | `GET /game/quiz/status` → `{ open }` (S22 chip) | S22 `features/game/GamePage.tsx`: button "AI là triệu phú" + line + "Đang chơi dở"; S25 route (`app/screens.ts`, `app/screen-pages.ts`), `useShellFocus(true)` |
| REQ-2 Rules | — | `RulesPanel.tsx` (8 steps from `QUIZ_RULE_STEPS`, "Trước" / "Tiếp" / "Thoát"; bet panel only after step 8 of this opening) |
| REQ-3 Bet entry | `GET /game/quiz` lobby: balance, 7 levels (`published ≥ 20`), last level, open / unseen round | `BetPanel.tsx`, `parseBetInput` + messages from `@sat/shared` |
| REQ-4 Bet + deduction | `POST /game/quiz/rounds { level, bet, sound, requestId }`: insert round → wallet CAS `applyQuizBet` → 201 view; replay by `requestId`; 409 `ROUND_OPEN` / `INSUFFICIENT_COINS` / `NOT_ENOUGH_WORDS` | `ConfirmDialog` "Xác nhận đặt cược"; one `requestId` per confirmation, resent on retry |
| REQ-5 Questions | `quiz-deck.ts`: 20 distinct words + distractor pool (sample 150), 3 types × 4 options, unique hanzi / pinyin; listening only with sound + audio, converted at show time when sound is off or audio failed (`POST …/ready { i, audio }`) | prompt rendering, `Nghe lại`, 2 s audio probe |
| REQ-6 Studio / MC | — | `Studio.tsx` (60 / 40 grid, MC bubble `aria-live`), `studio-scene.ts` (lazy three: desk, lights, HV figure + fixed `MC_FIGURE`, new `sit` pose in `features/chibi/figure.ts`), 2D fallback |
| REQ-7 Answering | `POST …/answers { i, choice }` (choice `null` = device timeout, accepted from 30 s) | `QuestionPanel.tsx`: counters, server-synced countdown, 2×2 answers, keys 1–4 / A–D, "Câu tiếp" |
| REQ-8 Grading / timing | `quiz.service.ts` pure `advance(round, now)`: lazy timeouts at shownAt + 32 s, idle loss at lastAction + 60 min; per-round CAS (`casUpdate`, version); answer key never in a view before grading; `remainingMs` computed by the server | retry "Thử lại" with the same choice |
| REQ-9 50:50 | `POST …/fifty { i }` (server picks the 2 hidden wrong options, once per round) | "50:50" → "Đã dùng" |
| REQ-10 Win / loss / result | on end: round status + `applyQuizSettle` (win → `+3b` once, ledger `quizwin:<id>`) | `ResultPanel.tsx` + "Ôn lại từ trong lượt" |
| REQ-11 Leave / resume / quit | `lastActionAt` bumped by every action and by `GET /game/quiz` from S25 (`?open=1`); `POST …/quit`; a round ended away is returned once by `GET /game/quiz?open=1` and marked seen there; ROUND_OPEN → current round | resume to the round's exact state; "Lượt chơi này đã kết thúc khi bạn không ở trong trò chơi." |
| REQ-12 Wallet / history | `@sat/shared` `applyQuizBet` / `applyQuizSettle` on `WalletState.quiz`; kinds `quizBet` / `quizWin` (model enums + DTO); `WalletService.beforeRead(fn)` so S22 / S24 / history settle a due round first | `features/game/CoinHistorySheet.tsx` labels from `QUIZ_NAME` (AC-12.6) |
| REQ-13 Sound | — | `quiz-sound.ts` (Web Audio synth: loop, right, wrong, timeout, tick, win, lose; word audio), `localStorage` `sat.quiz.sound` (default off) |
| REQ-14 A11y / fallbacks | — | keyboard, `aria-live` MC + "Còn 10 giây", `lang="zh-Hans"`, 2D on no-WebGL / scene error, still on reduced motion / < 20 fps 5 s |
| REQ-15 Privacy / purge | rounds scoped by workspace + `userId`; foreign / malformed id → `notFound()`; `GamePurge` deletes `quiz_rounds`; structured logs (NFR-10) | — |
| REQ-16 Help popup (V26-43) | — | `HelpDialog.tsx` (kit `Dialog`): "50:50", "Bỏ qua câu hỏi" with §7 descriptions and "Còn" / "Đã dùng"; opened by "Trợ giúp" top-right of the question panel; closes at 0 s; focus back to "Trợ giúp" |
| REQ-17 Skip (V26-43) | `POST …/skip { i }`: once per round (`skip` index), only an open question within 32 s (advance first, so a late skip is a timeout); question `result: 'skipped'` (neither right nor wrong); question 20 ends the round: won only with ≥ 18 right, else lost `endReason: 'notEnough'` (AC-10.7) | store `skip()`, MC line, "Bỏ qua" label in the bar and in "Ôn lại từ trong lượt" (wrong → skipped → right) |
| REQ-6 AC-6.5 Desktop width | — | `quiz.css` ≥ 1024 px: panel spans the window (done in V26-41) |

**V26-43 data.** Additive: `quiz_rounds.skip: number | null`, question `result` adds `skipped`, `endReason` adds `notEnough`;
view adds `skipUsed`, `graded.result: 'skipped'`, review rows `skipped`. Old rounds read `skip` as null.

**Data.** New collection `quiz_rounds` (`quiz.model.ts`): `workspaceId, userId, level, bet, requestId, status (active|won|lost),
endReason (completed|thirdWrong|quit|idle), questions[20] { wordId, type, options[4], correct, word, shownAt, pendingAudio,
hidden[], choice, answeredAt, result }, current, wrong, right, fiftyAt, lastActionAt, endedAt, payout, seen, version`; index
`{ workspaceId, userId, status }`. Wallet document: `quiz { roundId, requestId, bet } | null`, `quizBets` (last 20
`{ requestId, roundId }` for replays). Additive; old wallets read `quiz` as null.

**Time.** The current round is advanced lazily on every read / write (like 006 `ExamSettleService`) and a `quiz.settle` job is
scheduled at `shownAt + 33 s` and `lastActionAt + 60 min + 1 s` (the dev scheduler is a no-op; production adapter pending,
same as 006). QA drives server time with `POST /api/dev/clock`.

**QA hooks (dev / test only, `GameDevController`).** `GET /api/dev/game/quiz/current` → the caller's round with the answer
key (`correct` per question) so QA can answer right / wrong on purpose. S25 exposes `[data-quiz-state]` (JSON: `panel`,
`roundId`, `i`, `wrong`, `remainingMs`, `scene` = `loading|3d|2d|still`, `fps`) and the MC bubble as text.

## Constitution Check

- I. Spec is the source of truth — every behaviour maps to an AC (tasks.md); "AI là triệu phú" is the provisional name (§10).
- II. Verified behaviour — foundation changes test-first: `packages/shared/src/quiz.ts` (+ `quiz.test.ts`), wallet transitions in `game.ts` (+ `game.test.ts`), S25 route (`app/routes.test.tsx`); module code verified by `/test-module 018`.
- III. Traceability — one task per REQ, every AC listed; test-cases.md cites each AC.
- IV. Simplicity — no new dependency, no new module / env var; constants not configuration; synth sounds instead of assets.
- V. Security — Zod on every body; `@Roles('HV')`; `scoped()` + `userId`; server grading and timing; answer key never sent before grading; idempotent bet.
- VI. Observability — structured logs per bet / refusal / start / grade / 50:50 / end / payout, ids only (NFR-10).
- VII. Small, reversible — additive collection and wallet fields; one task per commit.
- VIII. Toolchain — `node .sdd/scripts/sdd.mjs run …` only.
