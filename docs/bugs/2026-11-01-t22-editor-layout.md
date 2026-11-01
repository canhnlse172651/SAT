# BUG-16 — T22 "Soạn bài thi" layout collapsed (2026-11-01)

| | |
|---|---|
| Reported by | user canh, `http://localhost:5173/gv/bai-thi/<examId>` |
| Module | 006 (T22, GV) — regression of V26-7 (commit f0d71c8) |
| Status | Fixed in 513659e |

## Symptom

At ≥ 1024 px the T22 page showed the cards "Thông tin bài thi" and "Câu hỏi" as narrow columns a few pixels wide
(labels wrapped one word per line); the right column was pushed aside.

## Cause

The S08 exam-mode left panel (V26-7) was given the class `.xm-side`, which T22 already uses for its right column. The
new rule `@media (min-width: 1024px) { .xm-side { grid-area: side; … } }` applied to T22 too; T22's `.xm-grid` has no
`side` area, so the browser added implicit columns (`0px 340px 0px 585px`) and `.xm-main` got 0 px.

## Fix

The S08 panel and its cards are now `.xm-panel`, `.xm-panel__card`, `.xm-panel__title`, `.xm-panel__name`,
`.xm-panel__count` (`ExamTakePage.tsx`, `exams.css`). Checked the other S08 / S07 classes added in V26-3 … V26-7
against the GV exam pages (T10, T16, T22, T14 view): no other clash (`xm-row-acts`, `xm-questions` are distinct names).

## Verification

T22 of the reported exam at 1280 px: two-column layout back (main 585 px, side 340 px). prettier / eslint /
`tsc --noEmit` (web) clean.
