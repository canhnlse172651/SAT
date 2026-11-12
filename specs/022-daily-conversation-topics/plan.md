---
feature: 022
spec: ./spec.md
created: 2026-11-11
mode: lean
---

# Lean plan — 022 Giao tiếp hằng ngày (S29, S30)

**Shape.** The fixed content (8 topics × 3 situations, scripts, options, hints, new words) is data in
`packages/shared/src/conversation/` — pure literals, one file per topic, with a foundation test that is the automated
content check of NFR-4 (counts, 3 distinct options with 1 correct, hints, prompts, Hanzi / pinyin / meaning, pinyin
characters and syllable count = Hanzi count). The api needs only the catalogue (ids, turn counts); the web imports the
scripts only from the S30 chunk. New Nest module `apps/api/src/modules/conversation/` (HTTP `/api/conversation`,
`@Roles('HV')`, GV → uniform 404) stores progress; web feature `apps/web/src/features/conversation/`. No new dependency
(device voice = the browser's Web Speech API `speechSynthesis`, no package).

| REQ | Backend | Frontend (`features/conversation/…` unless noted) |
|-----|---------|-----------------------------------------------------|
| REQ-1 Access | every route `@Roles('HV')`; unknown situation → `notFound()` | `app/screens.ts` S29 `/giai-tri/giao-tiep/:topic`, S30 `/giai-tri/giao-tiep/:topic/:situation` (static `giao-tiep` segment, never S27's `/giai-tri/:game`); unknown topic / situation → A05; full window (`useShellFocus(true)`); load error + "Thử lại" |
| REQ-2 Map | — | `@sat/shared` `city.ts`: 8 topic buildings (`CITY_ITEM_IDS` + `conv1` … `conv8`) on the **north side of street z = 20** (one block south of the park, x −18 … +18, two per block, fronts and doors facing the street like every 019 building — the camera only sees +z fronts on every width), signboard `TALK_SIGN` at the x = 0 crossing (where the walk from the park's south entrance arrives = the street's head nearest the park) as an obstacle, destination `talk` in front of it; `village-items.ts` items #8 – #15 (kind `topic`) + destination #7 "Phố giao tiếp"; `city-art.ts` 8 shop arts + signboard; `city-scene.ts` icon points; labels / 2D cards with "{x}/3" from the progress store; return at the door (`lastItem`) |
| REQ-3 S29 | `GET /conversation/progress` → `{ situations: [{ id, best }] }` (own, completed only) | `TopicPage.tsx`: titles, 3 cards (status not by colour alone, "Bắt đầu" / "Học lại"), row from 1024 px |
| REQ-4 S30 layout | — | `ScenePage.tsx`, `Scene2D.tsx` (inline SVG per place ≤ 150 KB, HV `Figure2D` from the 019 lobby + other role), bar with "Lượt {i}/{n}" and toggles; wide two-column / phone scene on top |
| REQ-5 Dialogue | — | `scene-store.ts` (run: index, shuffled options, wrong picks, mistakes; reveal timing 0,8 – 1,5 s or after speech) |
| REQ-6 Choices | — | `Choices.tsx`: "Đúng" / "Chưa đúng" marks, hint box, ≤ 2 mistakes per turn, taps after the right one ignored |
| REQ-7 Toggles | — | `scene-settings.ts` (`localStorage` with try/catch: pinyin on, meaning off, auto-read on), "Xem nghĩa" per line |
| REQ-8 Voice | `POST /conversation/events` (start, leave, noVoice, speakError, saveRetry) → structured log only | `speech.ts`: Mandarin voice (zh-CN > zh-TW / zh-SG, never zh-HK / yue), "Nghe" 1×, "Nghe chậm" 0,6×, one at a time, cancel on choice / leave, no-voice line, per-line error |
| REQ-9 Review | — | `Review.tsx`: "Câu mẫu" (prompt + answer pairs, always pinyin + meaning), "Từ mới", "Học lại" / "Tình huống tiếp theo" / "Về chủ đề" |
| REQ-10 Progress | `POST /conversation/progress/:situationId { mistakes }` → upsert `$min best` (idempotent, races keep the minimum) | save when the last line shows, retry every 3 s while S30 is open ("Chưa lưu được…"), "Rời tình huống?" after ≥ 1 answered turn |
| REQ-11 Content | catalogue validates ids and `mistakes ≤ 2 × turns` | content files in `@sat/shared` (reference 1.1 verbatim; 23 scripts written to §7 flows) |
| REQ-12 Privacy | `scoped()` by workspace + `userId`; `GamePurge` also deletes `conversation_progress` (registered with the wallet models like 021) | progress only in own requests |
| REQ-13 A11y | — | keys 1 – 3, `lang` on Hanzi / pinyin, "Phương án {k}" names, live region (new line + role, result + hint, end), focus rules, kit `Dialog` for "Rời tình huống?", no animation under reduced motion |

**Data.** `conversation_progress { workspaceId, userId, situationId, best, completions, lastAt }` (unique ws + user + situation).

**Spec reading recorded for the reviewer.** AC-2.1 "đầu phố gần công viên trung tâm hơn": the street runs both ways from
the x = 0 crossing, its point nearest the park; the signboard stands there (one sign, the head of the street).

## V26-55 — Nhà hàng 3D, câu chuyện liên tục (S31; REQ-14 – REQ-21, amended REQ-1, 2, 11, 12)

**Shape.** Topic 1 becomes a *story* (`ConvTopic.story`, no situations; 1.1 – 1.3 leave `SCRIPTS`). `@sat/shared`
`conversation/story.ts` (barrel): story metadata (5 stages: name, Hanzi, level, meet point, speaker), roles, meet points,
progress contracts and `checkStory` (AC-11.8 / NFR-4). `conversation/room.ts` (barrel): the dining room plan — walls,
door, 6+ tables with chairs, counters, kitchen as blockers; meet points with facing; a small grid A* + line-of-sight
smoothing (`roomPath`, ≤ 1.2 × shortest, AC-16.4) and `sceneAt(stagesDone)` = where everyone and every dish is after the
interlude of the last finished stage (AC-14.4). Stage scripts + interludes + move cues live in
`conversation/story-restaurant.ts`, exported only by `@sat/shared/conversation-scripts` (stage 1 = the old 1.1, verbatim).

| REQ | Backend (`modules/conversation`) | Frontend (`features/conversation/…`) |
|-----|------------------------------------|---------------------------------------|
| REQ-14 Entry / leave | — | `screens.ts` S31 `/giai-tri/nha-hang` (selfStudy, full window); `TopicPage` / `ScenePage` of `nha-hang` → `<Navigate>` S31 (AC-14.2); `RestaurantPage.tsx`, "Rời câu chuyện?"; village: `conv1` opens S31, label from `storyLabel()` |
| REQ-15 Room | — | `restaurant-scene.ts` (lazy `three` chunk; `Builder` of `village/city-art`; HV figure from `game-store` home, NPC figures + props: chef hat, apron, uniform), `RestaurantStage.tsx` (3D / 2D switch) |
| REQ-16 Walking | — | scene: tap floor / NPC (≤ 10 px drag), path walk with `positionAt`-style timing, sit pose at the table; marker + edge arrow as DOM overlay from projected anchors |
| REQ-17 Bubbles / history | — | `Bubble.tsx` (one bubble, clamped into the scene box, tail to the speaker), `HistoryPanel.tsx`; `use-turn-player.ts` = the S30 reveal / auto-read / "Đúng" timing extracted from `ScenePage` and shared by S30 and S31 |
| REQ-18 Bottom panel | — | `StoryPanel.tsx` (stage header, context, "Tiếp theo", "Nói chuyện với {vai}", turn, 3 options + "Nghe" each), `StoryMenu.tsx` ("Tùy chọn": switches, "Bắt đầu lại từ đầu" + box) |
| REQ-19 Story / checkpoint | `GET /conversation/story` → `{ completed, best, run }`; `POST /conversation/story/stages { runId, stage, mistakes }` (CAS on `version`; stage = done + 1 → push, ≤ done → no-op, other run → 409; stage 5 → completed, best = min total, run null); `POST /conversation/story/restart { runId }` | `story-store.ts`: progress, local run (uuid), phases await → walking → stage → done → interlude, history, save retry 3 s ("Chưa lưu được tiến độ. Đang thử lại…"), 409 → reload and resume |
| REQ-20 Summary | — | `StoryReview.tsx`: totals, per-stage mistakes, "Câu mẫu" / "Từ mới" by stage, "Học lại", "Về bản đồ" |
| REQ-21 Fallbacks / a11y | events + `storyOpen`, `stageStart`, `stageDone`, `stageLeave`, `restart`, `storyDone`, `fallback2d`, `lowFps` (ids, counts, ms only) | `Restaurant2D.tsx` (SVG room, `Figure2D` + role figures at their points), live region, scene `aria-label`, keys 1 – 3 / Esc, reduced motion, < 20 fps for 5 s → still |
| REQ-12 Privacy | `conversation_story` scoped by workspace + `userId`; `GamePurge` deletes it (model registered with the wallet models) | — |

**Data.** `conversation_story { workspaceId, userId, storyId, completed, best?, completions, run?: { id, stages: [{ n,
mistakes }] }, lastRunId?, version }` (unique ws + user + story). Old `conversation_progress` rows of `nha-hang-1..3`
are ignored (dev data only, spec §7). **Dependency.** `three` (approved, lazy-loaded) now also draws S31; no new package.
**Budget.** S31 chunk ≤ 800 KB gzip beyond S26 (three + chibi shared, NFR-11) — checked from the build report.

## Constitution Check

- I Spec is truth: every REQ maps to ACs; the signboard reading above is the only interpretation.
- II Verified behaviour: `packages/shared` (`conversation/*`, `city.ts`) and `apps/web/src/app` routes test-first; module code via test-cases.md + `/test-module 022`.
- III Traceability: tasks list every AC; test-cases.md has ≥ 1 E2E / API case per AC.
- IV Simplicity: no dependency, no new infrastructure, browser voice, static content in the shared package; S31 reuses the S30 turn engine (`scene-store`, extracted timing hook), the 019 `Builder` and the 011 figures.
- V Security: Zod at the boundary, situation ids from the catalogue, mistakes bounded, uniform 404, no PII to the voice.
- VI Observability: `conversation.start/complete/leave/noVoice/speakError/saveRetry` logs with ids only.
- VII Small changes: one task per commit; data additive.
- VIII Toolchain: `node .sdd/scripts/sdd.mjs run <task>` only.
