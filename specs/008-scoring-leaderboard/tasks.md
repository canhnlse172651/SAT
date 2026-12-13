---
feature: 008
plan: ./plan.md
created: 2026-10-29
---

# Tasks — Scoring and Leaderboard

<!--
Line format (machine-parsed by sdd):
  - [ ] T### [tags] <imperative description> (AC-x.y, AC-x.z) — files: `path/a`, `path/b`
State: [ ] todo · [~] in progress · [x] done · [!] blocked — change with: node .sdd/scripts/sdd.mjs task T### <state>
Lean mode (constitution 2.0.0): module behaviour is verified by test-cases.md (QA, /test-module 008); foundation files touched by
[infra] tasks keep their Vitest tests. REQ-1 … REQ-6 share one pure engine, so they are split by concern, not by file.
-->

## Phase 1: Foundation

- [x] T001 [infra] Shared scoring contracts: half-up rounding (item %, TB, Điểm xếp hạng), competition ranks and tie order, messages, Zod response schemas of every endpoint — files: `packages/shared/src/scoring.ts`, `packages/shared/src/scoring.test.ts`, `packages/shared/src/index.ts`
- [x] T002 [infra] Scoring inputs and module skeleton: membership `addedAt` / `history` (003), `submission.regradedAt` (005), `ExamResultsService.scoringData` (006), `StudentDirectory.activation` (001), `rank_scores` model, log, module + routes registered — files: `apps/api/src/modules/classes/classes.model.ts`, `apps/api/src/modules/classes/members.service.ts`, `apps/api/src/modules/classes/classes.service.ts`, `apps/api/src/modules/classes/classes.ports.ts`, `apps/api/src/modules/exercises/exercise-links.ts`, `apps/api/src/modules/exams/exam-results.service.ts`, `apps/api/src/modules/accounts/student-directory.ts`, `apps/api/src/modules/scoring/scoring.module.ts`, `apps/api/src/modules/scoring/scoring.model.ts`, `apps/api/src/modules/scoring/scoring.log.ts`, `apps/api/src/app.module.ts`

## Phase 2: Score engine (US-1, US-6 … US-9)

- [x] T003 REQ-1 REQ-2 REQ-3 Item scores, counted items, TB bài tập / TB bài thi, Điểm xếp hạng; effects of submissions, late submissions, deadlines and closes, one exam submission in every assigned class, re-grades (AC-1.1, AC-1.2, AC-1.3, AC-1.4, AC-1.5, AC-1.6, AC-1.7, AC-1.8, AC-1.9, AC-1.10, AC-1.11, AC-1.12, AC-2.1, AC-2.2, AC-2.3, AC-2.4, AC-2.5, AC-2.6, AC-2.7, AC-2.8, AC-2.9, AC-3.1, AC-3.2, AC-3.3) — files: `apps/api/src/modules/scoring/scoring.engine.ts`, `apps/api/src/modules/scoring/scoring.service.ts`
- [x] T004 REQ-4 REQ-5 Hidden sections, archived sets, deadline set / changed / removed, exams removed or archived; removed, re-added, deleted, locked, late-joining and late-activated students; ended classes (AC-4.1, AC-4.2, AC-4.3, AC-4.4, AC-4.5, AC-4.6, AC-4.7, AC-4.8, AC-4.9, AC-5.1, AC-5.2, AC-5.3, AC-5.4, AC-5.5, AC-5.6, AC-5.7) — files: `apps/api/src/modules/scoring/scoring.engine.ts`, `apps/api/src/modules/scoring/scoring.service.ts`
- [x] T005 REQ-6 Ranks with ties, tie order by time reached / name / e-mail, unranked 0,0, time reached kept in `rank_scores` and the `score.change` log (AC-6.1, AC-6.2, AC-6.3, AC-6.4, AC-6.5, AC-6.6) — files: `apps/api/src/modules/scoring/scoring.engine.ts`, `apps/api/src/modules/scoring/scoring.service.ts`, `apps/api/src/modules/scoring/scoring.model.ts`

## Phase 3: Student screen S09 (US-2, US-4, US-5)

- [x] T006 REQ-7 REQ-8 REQ-9 HV endpoints and S09 "Xếp hạng": class picker and remembered class, upcoming / ended / no class states, top 10 with podium and medals, pinned "Vị trí của tôi", links to S10 / S12, privacy and 404s, sign-in return (AC-7.1, AC-7.2, AC-7.3, AC-7.4, AC-7.5, AC-7.6, AC-7.7, AC-8.1, AC-8.2, AC-8.3, AC-8.4, AC-8.5, AC-8.6, AC-9.1, AC-9.2, AC-9.3, AC-9.5, AC-9.6) — files: `apps/api/src/modules/scoring/learn-scoring.controller.ts`, `apps/api/src/modules/scoring/scoring.service.ts`, `apps/web/src/features/scoring/RankingPage.tsx`, `apps/web/src/features/scoring/ranking-store.ts`, `apps/web/src/features/scoring/scoring.css`, `apps/web/src/app/screen-pages.ts`, `apps/web/src/features/classes/ClassHomePage.tsx`
- [x] T007 REQ-11 REQ-13 S09 "Điểm của tôi" and transparency: summary with formula, groups by Bài, statuses, "Nội dung đã ẩn" / "Bài thi đã gỡ" lines, S06 / S08 links, empty states; "Cách tính điểm", "Cập nhật lúc …" + "Làm mới", load error + "Thử lại" (AC-11.1, AC-11.2, AC-11.3, AC-11.4, AC-11.5, AC-11.6, AC-11.7, AC-11.8, AC-11.9, AC-11.10, AC-11.11, AC-11.12, AC-13.1, AC-13.2, AC-13.3, AC-13.4, AC-13.5) — files: `apps/web/src/features/scoring/MyScore.tsx`, `apps/web/src/features/scoring/RankInfo.tsx`, `apps/web/src/features/scoring/RankingPage.tsx`, `apps/web/src/features/scoring/scoring.css`

## Phase 4: Teacher tab T04 "Xếp hạng" (US-3)

- [x] T008 REQ-10 GV endpoints and T04 "Xếp hạng" tab: full table with TBs and "Cập nhật lần cuối", locked label, expandable breakdown with labels and "Không tính", "Xem hồ sơ học tập", search, empty states, foreign class answer (AC-10.1, AC-10.2, AC-10.3, AC-10.4, AC-10.5, AC-9.4) — files: `apps/api/src/modules/scoring/scoring.controller.ts`, `apps/api/src/modules/scoring/scoring.service.ts`, `apps/web/src/features/scoring/RankingTab.tsx`, `apps/web/src/features/scoring/ScoreBreakdown.tsx`, `apps/web/src/features/classes/ClassPage.tsx`, `apps/web/src/pages/NotFoundPage.tsx`

## Phase 5: "Điểm của tôi" two columns (V26-8, 2026-11-01)

- [x] T009 REQ-11 S09 "Điểm của tôi": "Bài tập" (left) with the "Bài" dropdown, default Bài, choice kept on segment switch / "Làm mới", only the chosen Bài's sets, "Nội dung đã ẩn" under them, empty text instead of dropdown + list; "Bài thi" (right) for the whole course; two columns from 1024 px, stacked below; full width (AC-11.1, AC-11.3, AC-11.6, AC-11.13, AC-11.14, AC-11.15, AC-11.16, AC-11.17, AC-11.18, NFR-2, NFR-5) — files: `apps/web/src/features/scoring/MyScore.tsx`, `apps/web/src/features/scoring/RankingPage.tsx`, `apps/web/src/features/scoring/scoring.css`

## Phase 6: Summary without a formula (V26-10, 2026-11-01)

- [x] T010 REQ-13 S09 "Điểm của tôi" summary shows only the AC-11.2 values — no calculation, no "30% × … + 70% × …", no weights; the formula stays only in "Cách tính điểm" (AC-13.5, AC-11.2) — files: `apps/web/src/features/scoring/MyScore.tsx`, `apps/web/src/features/scoring/scoring.css`

## Phase 7: Every classmate as a chibi figure (V26-19, 2026-11-01)

- [x] T011 REQ-7 REQ-9 S09 stage: every HV counted in N drawn with their saved figure (011) or the default — top 3 on the podium with the existing poses and labels, the rest around / behind the podium in class-join order without labels except "Bạn", no figures without WebGL, 20 fps watchdog, new figures on the next load; API sends only figure codes for the crowd (AC-7.8, AC-7.9, AC-7.10, AC-7.11, AC-7.12, AC-7.13, AC-7.14, AC-7.15, AC-9.1, NFR-7, NFR-9) — files: `apps/api/src/modules/scoring/*`, `apps/api/src/modules/profile/figures.*`, `packages/shared/src/api/ranking.ts`, `apps/web/src/features/chibi/*`, `apps/web/src/features/scoring/*`

## Phase 8: Name-and-score bubbles with the short name (V26-24, V26-26, 2026-11-02)

- [x] T012 REQ-7 REQ-9 S09 stage: one bubble over every crowd figure with the short name (AC-7.28) and Điểm xếp hạng, "(bạn)" for the viewer instead of a "Bạn" tag, "0,0 điểm" when unranked, not tappable, ellipsis keeps "(bạn)" and the score, 0 px overlap at 360–1920 px with 100 HV, kept while the animation is stopped, full names everywhere else; API crowd entries add only short name + score (AC-7.12, AC-7.22, AC-7.23, AC-7.24, AC-7.25, AC-7.26, AC-7.27, AC-7.28, AC-7.29, NFR-7) — files: `packages/shared/src/text.ts`, `packages/shared/src/scoring.ts`, `apps/api/src/modules/scoring/scoring.service.ts`, `apps/web/src/features/scoring/Podium.tsx`, `apps/web/src/features/scoring/podium-layout.ts`, `apps/web/src/features/scoring/podium-scene.ts`, `apps/web/src/features/scoring/scoring.css`

## Phase 9: Every HV in the list, 10 per page; podium-only stage when narrow (V26-116, 2026-12-13)

- [ ] T013 REQ-7 REQ-9 S09 list of every HV counted in N except the podium three, REQ-6 order, unranked last with "—" / "0,0", 10 rows per page with a pager (page 1 on open / class change, "Làm mới" keeps the page), "Vị trí của tôi" under it on every page; below 1024 px the stage draws only the podium three; wide stage spreads a large class around the podium and grows when it cannot fit; `rows` in the HV payload (AC-7.1, AC-7.2, AC-7.9, AC-7.10, AC-7.12, AC-7.13, AC-7.22, AC-7.26, AC-7.30, AC-7.31, AC-9.1, NFR-2, NFR-7, NFR-9) — files: `packages/shared/src/scoring.ts`, `packages/shared/src/scoring.test.ts`, `apps/api/src/modules/scoring/scoring.service.ts`, `apps/web/src/features/scoring/RankingPage.tsx`, `apps/web/src/features/scoring/Podium.tsx`, `apps/web/src/features/scoring/podium-layout.ts`, `apps/web/src/features/scoring/podium-scene.ts`, `apps/web/src/features/scoring/scoring.css`
