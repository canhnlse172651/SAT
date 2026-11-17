---
feature: 023
spec: ./spec.md
created: 2026-11-17
mode: lean
---

# Lean plan — 023 Nhiệm vụ hằng ngày (S26 button, box, panel; notices on S23 – S31)

**Shape.** Pure rules in `@sat/shared` `missions.ts` (pool of §7, valid combinations, uniform pick, progress, badge,
countdown, claim transition on the 017 wallet, API schemas — test-first). New Nest module `apps/api/src/modules/missions/`
(`/api/missions`, every route `@Roles('HV')` → GV / anonymous get the uniform 404 / 401). It is `@Global` and imports no
feature module, so 017 runs, 018 answers and 022 completions call its `MissionsService.record()` without a cycle. Web:
`apps/web/src/features/missions/`. No new screen id, no new dependency, no ADR (same wallet / CAS pattern as 018 / 021).

| REQ | Backend | Frontend (`features/missions/…` unless noted) |
|-----|---------|--------------------------------------------|
| REQ-1 Access | controller `@Roles('HV')`; `MissionsModule` registered in `app.module.ts` | only S26 (HV area, `RequireRole`) and the activity screens show it |
| REQ-2 Daily set | `daily_missions` (ws, userId, day 'YYYY-MM-DD' VN, `picks[{id, progress, completedAt}]`, `tried[]`, `boxSeen`, version; unique ws+user+day); `MissionsService.ensure()` picks on first need (GET or a recorded activity) with `pickMissions(eligible, randomInt)` — eligibility = vocabulary `publishedCounts` (≥ 10 / ≥ 20) + `WalletService.balance ≥ 10`; unique-index race → re-read | — |
| REQ-3 Progress | `record(ws, user, activity)` under CAS, day = `vnDayKey(clock.now())`, `applyMissionActivity` caps at target, never decreases; hooks: `RunsService.settle` (ended run: asked / correct), `QuizService.answer` (graded correct), `ConversationService.complete` (topics 2 – 8), `ConversationStoryService.stage` (stage appended); device reports `POST /missions/events { kind: 'place', place } \| { kind: 'tryOn', itemId }` counted only for a mission of the day (item must exist; each item once). A hook failure is logged, never fails the host request | — |
| REQ-4 Button / badge | `GET /missions/today` → `{ now, day, missions[3], bonus, boxSeen, panelSeen }` | `MissionsButton.tsx` (glass drop, under balance + "Lịch sử xu"; 2D: opaque), badge via shared `missionBadge()`; load error → panel line + "Thử lại" |
| REQ-5 Daily box | `POST /missions/seen { what: 'box' \| 'panel', day }` sets the flag of that day | `DailyBox.tsx`; waits for 020's rules box / invitation / "Lịch sử xu" (city-store, VillagePage) |
| REQ-6 Panel content | — | `MissionsPanel.tsx`: rows tier / name / description / bar / "{a}/{b}" / "+{x} xu" / state; countdown from server `now` + offset (`refreshText`) |
| REQ-7 Placement | — | panel anchored under the button (360 – 420 px / full width − 16 ≤ 430 px), closes "Chỉ đường" (VillageMap), player list + folds chat (city-store); they close it back (missions-store `open` flag) |
| REQ-8 Claim | `POST /missions/claims { day, slot: 'easy'\|'medium'\|'hard'\|'bonus' }`: day ≠ today → 409 `MISSION_DAY_OVER {day}`; not done → 409 `MISSION_NOT_DONE`; else `WalletService.missionClaim` | "Nhận thưởng" → line, balance (game-store home), badge |
| REQ-9 Bonus | slot `bonus` needs 3 picks done; 50 xu | bonus row |
| REQ-10 Integrity / day | **one CAS on the wallet** = credit + ledger outbox row + claim id (`mission:<userId>:<day>:<slot>`, kept in `WalletState.missionClaims` for today + yesterday) → a resend / second device is `replayed` → 200 `{ result: 'already' }`; claimed state is read from the wallet (single source of truth) | "Phần thưởng này đã được nhận.", "Đã sang ngày mới. …", network error line; midnight timer (server offset) reloads, "Đã sang ngày mới. Đây là nhiệm vụ của hôm nay." |
| REQ-11 Wallet / history | `CoinTxKind` + `mission`, `missionBonus` (`itemId` = mission id); not in `days[].earned` (cap untouched) | `game/CoinHistorySheet.tsx` labels "Nhiệm vụ hằng ngày: {tên}", "Thưởng hoàn thành 3 nhiệm vụ" |
| REQ-12 Notice | `completedAt` per pick + server `now` in GET | `MissionNotice.tsx` + `missions-store.check()` after each activity call (game-store result, quiz-store answer, store try-on, progress-store complete, story-store stage, place event): a pick completed ≤ 20 s ago and not yet noticed on this device (localStorage) → 6 s top notice, `role=status`, no focus; mounted in S23, S24, S25, S26, S30, S31 |
| REQ-13 "Đi tới" | — | `city-scene.ts` handle `guideToItem(id)` (door, highlight, no open) + existing `guideTo('bridge' \| 'gazebo' \| 'talk')`; arrival detection polls `ownPosition()` (bridge deck / ≤ 2 m of the gazebo edge, shared `missionPlaceAt`) → event; reduced motion places at once (scene); 2D: scroll + focus the card / record the place at once |
| REQ-14 Privacy | every query `scoped()` + `userId` of the session; nothing on SSE / city; purge: `DAILY_MISSION_MODEL` in `GameWalletModule`, `GamePurge` deletes it with the HV | — |
| REQ-15 A11y | — | Tab order, focus on titles, focus trap, Esc, row names "{tier}, {name}, {a} trên {b}, cộng {x} xu, {state}", live region for changes; reduced motion / transparency CSS |

**Dev / test only** (`MissionsModule.forRoot({ devHelpers })`, like `GameDevController`): `POST /api/dev/missions
{ ids?: [easy, medium, hard], progress?: number[], boxSeen?: boolean }` presets today's picks for the session's HV; clock via
the existing `/api/dev/clock`. Not registered in production (NODE_ENV guard in `AppModule`).

**NFR notes.** NFR-1: the button is part of the S26 chunk (≈ 6 KB). NFR-2: the activity response is awaited, then one GET
(≤ 3 s). NFR-3 / NFR-4: CAS + deterministic claim ids + day check at receipt (`clock.now()` read once). NFR-5: shared
`pickMissions` is a uniform draw over `validCombos()` (31 / 20 / 6), statistical test in `missions.test.ts`. NFR-6: device
never sends counts or xu; events limited to the day's picks. NFR-10: logs `missions.pick`, `missions.progress`,
`missions.claim` (ids, xu, result), `missions.expired` (count, on the next ensure of a later day).

## Constitution Check

- I Spec: every behaviour traces to an AC of 023; 017 / 018 / 022 rules unchanged (hooks only count).
- II Verified: `@sat/shared` `missions.ts` test-first; module code verified by test-cases.md via `/test-module 023`.
- III Traceability: tasks cite ACs; test cases cite `023:AC-n.m`.
- IV Simplicity: no new dependency, no real-time channel (GET after activity), claimed state kept only in the wallet.
- V Security: Zod at every boundary, HV only, `scoped()`, no counts or xu from the device, dev helpers dev / test only.
- VI Observability: structured logs above, ids only.
- VII Small changes: one task per REQ group, build green at each commit.
- VIII Toolchain: `node .sdd/scripts/sdd.mjs run …` only.
