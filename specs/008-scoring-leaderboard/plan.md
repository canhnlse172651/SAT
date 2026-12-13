---
feature: 008
mode: lean
created: 2026-10-29
---

# Plan — 008 Scoring and Leaderboard (lean)

**Where it lives.** Shared contracts `packages/shared/src/scoring.ts` (+ `scoring.test.ts`, foundation: rounding, ranking order,
response schemas, messages). API `apps/api/src/modules/scoring/` (read side only — scores are **derived on every read**, never
stored per item). Web `apps/web/src/features/scoring/` (S09 page, T04 "Xếp hạng" tab, "Cách tính điểm").

**Inputs (read through the owners' exported providers, no foreign models).** Class doc (`deadlines`, `hidden`) + members of 003
(`CLASS_MODEL`, `MEMBER_MODEL`, exported); Bài/sets in order via `CurriculumReader` (002); exercise submissions via `CLASS_LEARNING.records`
(005, + new optional `submission.regrades` = re-grade history `{ at, from }`); exams via new `ExamResultsService.scoringData(ws, classId)` (006: settles first,
returns the class's scheduled/archived exams with name, opens/closes, phase, and the submitted attempts with score/maxScore/submittedAt and
the "Không làm bài" rows 006 records at close for activated members — AC-2.8, AC-2.9, AC-5.6, AC-5.7 for exams come from 006's own record);
account status + `activatedAt` via new `StudentDirectory.activation(ws, ids)` (001).

**Schema changes.** 003 `class_members`: `addedAt: Date` (clock time of the current addition) and `history: [{ from, to }]` (closed
membership periods, pushed on removal) — written by `members.service.ts` / class creation; legacy rows fall back to `joinedAt` (VN day).
New collection `rank_scores` (workspace): `classId`, `studentId`, `score`, `avgEx`, `avgExam`, `achievedAt` — only the "thời điểm đạt
Điểm xếp hạng hiện tại" (AC-6.6) and the before-value of the change log (NFR-8); unique `{classId, studentId}`.

**Engine (`scoring.engine.ts`, pure).** Per activated current member (§7: status ∉ {pending, failed}):
- Set rows (every exercise item of every Bài, curriculum order): submitted in this class & max > 0 → counted, % = round-half-up(score/max×100),
  "Nộp muộn" when after 23:59 VN of the deadline (REQ-1, AC-2.1–2.6, AC-1.4); else visible (published Bài/item, section not hidden) with a
  deadline whose instant passed inside a membership period and after `activatedAt` → "Quá hạn" 0 (AC-1.8, AC-2.5, AC-4.8, AC-5.2, AC-5.6,
  AC-5.7); visible with deadline otherwise → "Chưa làm" not counted; no deadline + no submission → not listed (AC-1.11); hidden / archived /
  unpublished: only submitted ones count (AC-4.1–4.7) → HV sees them only in "Nội dung đã ẩn: k · S" (AC-11.3), GV sees them labelled.
- Exam rows (scheduled + archived exams assigned to the class, opens order): 006 submission → counted (AC-1.12: same attempt in every
  assigned class); 006 "Không làm bài" and not archived → 0; scheduled & not closed → "Chưa thi"; closed without either → not listed for HV
  (AC-11.8); archived → submitted ones only, "Bài thi đã gỡ" line (AC-4.9, AC-11.10).
- TB = round1(mean) or 0; score = round1(0.3×TBex + 0.7×TBexam) (AC-1.5–1.10); ranks: score > 0 competition ranking, ties by achievedAt,
  given name (last word, vi collation), full name, e-mail; 0,0 = "—" after the ranked (REQ-6).
- `achievedAt`: the engine replays the displayed score over the timed inputs (submissions, re-grades with their `from`, deadline /
  close instants, `hidden[].at`, `deadlines[].at`) and takes the last change (QA F1: also when the score went away and back between
  reads); when the replay cannot explain a change against `rank_scores`, latest input event newer than the stored one, else now; changes
  against `rank_scores` are logged `score.change` (NFR-8). Per read the class is indexed once (`prepareClass`, QA F4: NFR-2).

**Endpoints.** HV: `GET /api/learn/ranking/classes` (S09 picker, AC-8.1 order), `GET /api/learn/ranking/:classId` → class + status,
`N`, top 10 (`id, name, rank, score, me`), my position, my breakdown, `loadedAt` (REQ-7, 8, 9, 11, 13); not a member / malformed → 404
"Không tìm thấy lớp." (AC-9.2). GV: `GET /api/classes/:classId/ranking` (all rows with TBs, `achievedAt`, locked), `GET
/api/classes/:classId/ranking/:studentId` (breakdown, AC-10.2); foreign class → 404 (AC-9.4). No other student's breakdown is ever
served to an HV (AC-9.3, NFR-7).

**Web.** `features/scoring/`: `ranking-store.ts` (Zustand, status idle|loading|ok|error), `RankingPage.tsx` (S09: picker, segments "Xếp
hạng" / "Điểm của tôi", podium + rows, pinned "Vị trí của tôi", "Cập nhật lúc …" + "Làm mới", info sheet), `MyScore.tsx`,
`RankingTab.tsx` (T04 table, search, expandable `ScoreBreakdown.tsx`), `RankInfo.tsx`, `scoring.css`. `app/screen-pages.ts` S09 →
RankingPage; `ClassPage.tsx` tab "Xếp hạng" → RankingTab, A05 titled "Không tìm thấy lớp." on that tab; S02 link carries `?lop=`
(AC-8.3); last viewed class in `localStorage` (AC-8.2). S06 / S08 / S10 / S12 / T15 linked by their existing paths.

**REQ map.** REQ-1, REQ-2, REQ-3, REQ-4, REQ-5 → engine + data inputs (T002, T003); REQ-6 → engine ranking (T003); REQ-7, REQ-8,
REQ-9, REQ-11, REQ-13 → HV endpoints + S09 (T004–T006); REQ-10 → GV endpoints + T04 tab (T007). (REQ-12 was dropped in the spec.)

**New dependencies.** `three` 0.186.1 (runtime, web) and `@types/three` 0.186.0 (dev), both MIT, pinned exactly — V26-12 3D podium on S09 (user request). Why: a 3D scene with animated figures needs a WebGL scene graph, camera, lights and shadows. Alternatives rejected: hand-written WebGL (hundreds of lines of matrix / shader code to maintain), CSS 3D transforms (no lighting, shading or rounded bodies, cannot model the figures), a pre-rendered video / GIF (no tie handling, heavy on mobile, not themable by tokens), `@react-three/fiber` (a second dependency on top of three for one scene). Cost: loaded only on S09 through a dynamic import after the list renders (`PodiumScene.tsx` → `podium-scene.ts`), so NFR-2 is unaffected; nothing loads without WebGL.

## Complexity Tracking

| Choice | Why | Simpler alternative rejected |
|--------|-----|------------------------------|
| Derive on read + tiny `rank_scores` snapshot | Always exact (NFR-3), fresh (NFR-1), no event plumbing into 005/006 | Event-sourced score table: many hooks, drift risk |
| Change log and `achievedAt` detected at the next read of the class | No job runner exists yet (ADR-0008 dev scheduler) | A sweep job: no production scheduler |

Known limit: a change that is reverted before anyone opens S09 / T04 is not logged (NFR-8), and its time is the read time when the
cause has no timestamp (section shown again, deadline removed, set archived). Membership history exists only from this change on (legacy: `joinedAt`).

**V26-8 "Điểm của tôi" two columns (2026-11-01, frontend only).** `GET /api/learn/ranking/<lớp>` already returns `mine.sets` in Giáo trình / section order with `lessonId` and `lessonName`, so no API change. `MyScore` groups the rows by Bài, renders a native `<select>` labelled "Bài" (AC-11.13) and only the chosen Bài's rows (AC-11.1); the default is the first Bài with a `todo` row, else the last (AC-11.14). The choice lives in `RankingPage` state keyed by class id, so switching segments or "Làm mới" keeps it (AC-11.16) and a new visit or another class resets it. "Nội dung đã ẩn" stays at the end of the "Bài tập" column (AC-11.3). Layout: `.rk-mine__cols` grid with two columns from 1024 px, stacked below (AC-11.17, AC-11.18); S09 uses the full content width (NFR-5, done in V26-9).

**V26-10 summary without a formula (2026-11-01, frontend only).** AC-13.5 now forbids any calculation or weight in the "Điểm của tôi" summary. `MyScore` drops the `rk-hero__formula` line (and its CSS); the four stat tiles keep exactly the AC-11.2 values. The formula stays only in "Cách tính điểm" (`RankInfo`, AC-13.1). The GV breakdown on T04 (`ScoreBreakdown`, REQ-10) is not covered by AC-13.5 and is unchanged; `formulaText` in `@sat/shared` stays for it.

**V26-19 every classmate as a chibi figure (2026-11-01).** `GET /api/learn/ranking/<lớp>` adds `figures`: the 3D stage data for
every HV counted in N — `podium`: the first three `top` rows' figure codes (same order as `top`), `crowd`: `{ figure, me }` for
every other HV in class-join order (`addedAt`, else `createdAt`), no id / name / avatar / rank / score (AC-7.9 … AC-7.12, NFR-7).
A figure is the compact code of `@sat/shared` `encodeFigure` (≈ 20 chars) or `null` for the default (≤ 15 KB for 100, NFR-9). Codes
come from 011's `FiguresReader` (`ProfileFiguresModule`, imported by `ScoringModule`); deleted accounts are already off the board
(AC-18.3 of 011). Web: the figure builder moves to `features/chibi` (shared with 011's preview) and draws every catalogue option;
`podium-scene.ts` places the crowd in arcs around / behind the podium, each crowd figure baked into one vertex-coloured mesh (one
draw call each) with a light idle bob; the viewer's own crowd figure gets an HTML "Bạn" label from a reported anchor (AC-7.12).
The wand is not drawn in two-hand poses (cup, clap). A frame-time watchdog stops the animation after 3 s under 20 fps and shows
"Phát hoạt ảnh" (AC-7.14). QA reads what is drawn from `data-figures` on the stage host (podium codes, then crowd codes).
New figures appear on the next load / class change / "Làm mới" (AC-7.15) — nothing is pushed live.

**V26-24 / V26-26 name-and-score bubbles with the short name (2026-11-02, built code first in 93379f89, 7f1b4e40, aa5e4e4c;
planned 2026-12-12).** `figures.crowd` entries are `{ figure, me, name, score }`: `name` = `shortName(displayName)` of
`@sat/shared` `text.ts` (AC-7.28, foundation, Vitest-tested), `score` = Điểm xếp hạng (0 when unranked, AC-7.23); still no id,
e-mail, avatar or rank (NFR-7). `Podium.tsx` draws one HTML bubble per crowd figure from the anchors `podium-scene.ts` reports —
short name (+ " (bạn)" for the viewer, no separate "Bạn" tag, AC-7.22), "x,x điểm", single-line ellipsis that never cuts "(bạn)" or
the score (AC-7.25), not tappable (AC-7.24), kept while the animation is stopped (AC-7.27). `podium-layout.ts` reserves each bubble's
box when placing the crowd, so bubbles overlap 0 px with each other, figures, the podium and the top-3 labels at 360–1920 px and
100 HV; narrow stages grow taller instead of overlapping (AC-7.26). Full names stay everywhere else on S09 (AC-7.29).

**V26-116 list of every HV in pages of 10, podium-only stage when narrow (2026-12-13, built code first in 44ab1b76; stage
layout fix 70123ac3; planned 2026-12-13).** Shared `scoring.ts`: `rankingListRowSchema` (a top row with `rank` nullable) and
`RANKING_PAGE_SIZE` = 10 (Vitest first); `learnRankingSchema` gains `rows`. API `learnRanking` adds `rows` = every HV of N in REQ-6
order (id, full name, avatar, rank or null, score, me) — avatars now loaded for all of N; `top` (≤ 10, the podium) and `figures`
unchanged (AC-7.1, AC-9.1, NFR-7). `RankingPage.tsx` lists `rows` minus the podium three, 10 per page with the UI-kit `Pagination`
(page 1 per class via `key`, "Làm mới" keeps the page clamped, a page change scrolls to the list — AC-7.30); below `WIDE_QUERY`
(1024 px) the stage gets `crowd: []`, so only the podium three are drawn and no bubbles (AC-7.31). `podium-layout.ts`: wide crowd
bands are compared by the zoom at which they really fit (a big class no longer collapses into the narrowest band, a tall column
that overflowed the stage — AC-7.26); a class that fits nowhere in `--rk-stage-h` at MIN_SCALE takes the whole width and the
stage grows to its content (NFR-9).

**Release regression fixes (2026-12-12, fix mode, test cases TC-069, TC-078, TC-063).** "Bài" picker of "Điểm của tôi" chosen again
on a class change (AC-11.14); the frame watchdog counts long frames too, so a device under 2 fps also stops (AC-7.14); S09 load
time within NFR-2. Frontend only, no contract change.

## Constitution Check

- I Spec: every behaviour maps to an AC of the approved spec.md; no requirement changed.
- II Verified: module → test-cases.md + QA (/test-module 008); foundation `scoring.ts` gets Vitest tests first.
- III Traceability: tasks cite every AC; TCs cite AC ids.
- IV Simplicity: read-side derivation, one small collection; one presentation dependency (`three`, V26-12) justified above and lazy-loaded.
- V Security: `@Roles`, `scoped()`, path ids → 404, HV payload limited to names, avatars, ranks and Điểm xếp hạng of N + figures and short names + own data (NFR-7, V26-116).
- VI Observability: `score.change` structured log without names/e-mails (NFR-8).
- VII Small changes: one task per REQ group; 003/005/006/001 changes are additive.
- VIII Toolchain: only `node .sdd/scripts/sdd.mjs run …`.
