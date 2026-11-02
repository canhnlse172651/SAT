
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
