# Progress — 018 AI là triệu phú

## Handoff 2026-11-04 — /module 018 (implementer)
- Status: 018 implementing, 18/18 tasks   Branch: develop @ 03fffc2 (+ T018 docs commit)
- Done this session: T001 – T018 — lean plan, tasks, test-cases.md (104 TC, 85/85 AC), shared contracts and wallet transitions
  (test-first), S25 route, wallet bet / settle, round model and deck, round engine + `/api/game/quiz` endpoints, S25 page
  (studio 3D + 2D, rules, bet, questions, 50:50, result, resume, sound, keyboard), S22 entry, purge, DESIGN.md S25.
- Evidence (this session):
  - `run test`: 1706 passed, 1 failed — `packages/shared/src/api/session.test.ts` (`sessionFailureReasonSchema`). This test was
    already modified and uncommitted in the working tree before this session (someone's test-first work on 001 session reasons);
    not touched, not caused by 018.
  - `run typecheck` clean; `run lint` 0 errors in `apps/`, `packages/`, `tests/` (the errors it prints are in the untracked
    `combine-module-test/` and `.playwright-mcp/` folders); `run build` ok; `run test:e2e` 10 passed.
  - Hermetic server walk (throwaway scripts, not saved): 52 API checks ok — validation, idempotent bet (5 × same requestId → one
    debit), ROUND_OPEN, 4 options and no key before grading, 18/20 win pays 3 × once, third wrong loses, answer at 31.8 s counts /
    32.1 s timeout, 60 min idle loss, ended-away result once, quit, foreign / malformed id 404, GV 404, purge with the HV.
    Chromium UI walk at 360×640, 390×844, 1280×720: studio = 60 % of the height, answers fit without scrolling, rules → bet →
    confirm → grading colours → 50:50 → quit → result; S22 "Đang chơi dở", resume with the MC line and server time, 2D without
    WebGL, still scene under reduced motion, keyboard-only rules and Enter-to-confirm.
- Notes for QA (`/test-module 018`):
  - Answer key for deliberate right / wrong answers: `GET /api/dev/game/quiz/current` (dev / test only).
  - Win credit while the HV is away is applied lazily on the next read (S22, S24, history, S25) and by the `quiz.settle` job;
    the dev / test scheduler is a no-op, so NFR-5's "≤ 5 s even without a device" needs the production scheduler (pending, same
    as 006). TC-060 reads `GET /api/game` after moving the clock, which settles it.
  - TC-097: after deleting the HV its session is revoked (401); check `quiz_rounds` through another route or the DB.
  - The Playwright MCP browser was busy in another session; the UI walk used the repo's Playwright directly.
- Next: `/test-module 018` trong phiên mới (agent QA, Playwright MCP)
- Blockers / questions:
  - 017 spec still lists only its own transaction types and S22 buttons (018 §10 "Needed elsewhere": 017 AC-2.1, AC-7.8, AC-8.4,
    AC-17.5, NFR-4 / NFR-5). The code already shows the 018 button and labels; the 017 spec text needs its owner's change.
  - Release conditions (spec §10): official game name (Q-1) and 016 real vocabulary before production.
  - Open from clarify: a round waiting at "Câu tiếp" never ends if the HV reopens S25 at least hourly (no answer advantage).
- Verify with: node .sdd/scripts/sdd.mjs run test -- packages/shared/src/quiz.test.ts packages/shared/src/game.test.ts apps/web/src/app/routes.test.tsx
