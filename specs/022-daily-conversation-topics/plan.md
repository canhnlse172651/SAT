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

## V26-57 — Diện mạo công trình chủ đề, ngoại ô "Sân bay" / "Ga tàu" (REQ-22 – REQ-24; amended REQ-2, NFR-9, NFR-10)

**Shape.** No backend change; no new screen, route or dependency. The map model in `@sat/shared` `city.ts` grows **south**:
the old south forest edge becomes the **barrier forest** (`BARRIER`, ≥ 4 m deep, a blocker except the road corridor
|x| ≤ STREET_HALF), `MAP.z1` moves to the outskirts' far edge (the outer forest belt and the zoom / pan rules of 019
follow `MAP` unchanged), the outskirts hold an E–W **forecourt road** right behind the barrier with the two complexes
either side of the N–S "Đường ra ngoại ô": **station** (west: building, platform with canopy east of two N–S tracks that run
into both forests, parked train, signals, level crossing where the road's west branch crosses the tracks to a small car
park) and **airport** (east: terminal, tower, fenced airside with apron + parked plane, taxiway, E–W runway ≥ 24 × 3 m).
Fronts face +z like every building (camera azimuth ± 45°, elevation 55°), so both doors lie on the road's north sidewalk
at x ≈ ± 9.95 (≥ 12 m apart); plaza → forest exit ≈ 56.5 units + ≈ 11 → ≈ 14.6 s at `WALK_SPEED` — a shared test asserts
10 – 15 s for both and ≤ 1.2 × the shortest route (AC-23.6). `CITY_ITEM_IDS`: `conv1` – `conv7` + `airport` + `station`
(`conv8` gone), `DESTINATION_IDS` + `airport`, `station` (door points). Blockers: runway, taxiway, apron, tracks (two rects
each side of the crossing gap), platform, plane, train, signals, fences, tower, outskirts trees; the forecourts, road
branches, grass and the crossing stay walkable.

| REQ | Shared (`packages/shared/src/city.ts`, test-first in `city.test.ts`) | Web (`features/village/…` unless noted) |
|-----|------|------|
| REQ-2 (amended) | 7 street plans re-sized per place (restaurant 3.2 / hotel 2.6 / supermarket 3.6 / milk tea 2.0 / transport 3.0 / hospital 2.9 / bank + post 5.6 wide, depth up to 4.2 so terrace, stalls, taxi, ambulance, ATM and mailbox stay inside the plan rect = blocker + pickable); `airport` / `station` plans | `village-items.ts` items #15 "Sân bay", #16 "Ga tàu" (kind `topic`, topic `ga-tau-san-bay`, same description), `ItemId` union; `VillageGrid.tsx` one SVG per place (AC-22.6); `TopicPage.tsx` return door of topic 8 = the item that opened it, "Sân bay" by direct link (AC-2.5); NFR-10: `convEventSchema` + `topicOpen { topicId, source }` logged from S29 (`packages/shared/src/conversation/index.ts`, test-first) |
| REQ-22 | — | `city-art.ts`: a builder per topic following the §7 checklist, returning `ItemArt.features` (the checklist keys drawn) for QA; parts drawn inside the item group so `pick()` / the ring / `onArrive` treat them as the building (AC-22.4); `Animated` kinds `swing` (lanterns), `revolve` (hotel door), `flag`, `flutter` (striped awnings), `spin` (milk-tea cup) — `city-scene.ts` animates them only while `moving`, `stillPose()` resets them (AC-22.5) |
| REQ-23 | `BARRIER`, `OUTSKIRTS`, `OUT_ROAD` (N–S + E–W + west branch), `RUNWAY`, `TAXIWAY`, `APRON`, `TRACKS`, `PLATFORM`, `CROSSING`, `AIRSIDE_FENCE`, `OUT_TREES`; `onWalkSurface` / `buildWalkGrid` unchanged in shape (new blockers only) | `city-town.ts` `outskirts()`: barrier trees, roads with sidewalks, grass, tracks + sleepers, runway markings + edge lights, fence, crossing signs; `city-art.ts` `buildAirport` (terminal, tower, plane on a slow fixed loop over apron + taxiway only — `Animated` kind `plane` with its path) and `buildStation` (station with clock + 火车站, platform canopy, train, signals, barriers open); `groundHeight` 0 in the outskirts; QA: `qa().plane` position, `qa().features`, `qa().doors` |
| REQ-24 | `destinationPoint('airport' \| 'station')` = doors | `DESTINATIONS` rows #8 "Sân bay", #9 "Ga tàu"; `city-scene.ts` `iconPoints` (terminal + apron / plane; station + platform + train); `village.css` menu rows 44 px / 2 px bands so 9 rows ≤ 448 px (70 % of 640) and ≥ 5 rows show at 360 px tall; `GUIDE_HEIGHT` updated |
| NFR-15 – NFR-17 | — | art stays procedural (0 model files); the outskirts statics are batched with the town; one transform per frame for the plane; the build report gives the S26 chunk delta (≤ 400 KB gzip) |

**Impacts kept out (§10):** 019 / 020 / 021 / 023 specs untouched; 020's server path finder and 023's "Đi tới" use the
shared grid and ids, so they follow automatically (023's street target stays the arch).

## V26-58 — Một cuộc hội thoại rẽ nhánh cho mỗi chủ đề 2 – 8 (REQ-25, REQ-26; amended REQ-1 – REQ-5, REQ-9 – REQ-11, REQ-13)

**Shape.** No backend contract change for progress: a branch = a situation, recorded by the existing
`POST /conversation/progress/:situationId` when its last line shows (AC-10.1), so progress from before V26-58 stays as is
(NFR-3). The new content sits next to the scripts in `@sat/shared/conversation-scripts`: one `ConvVisit` per topic 2 – 8
(opener role, HV role, common context, 1 – 3 opening lines ending with a question, per branch: choice line, follow-on choice
line, 0 – 2 transition lines spoken by whoever asked when the branch's role differs, the follow-up question, 1 – 2 closing
lines; the goodbye line; 0 – 3 opening words). The 21 scripts lose the greeting + the "say what you need" turn (the choice
line does it) and start with the other role's answer, never end on a full farewell; limits become 5 – 12 lines, 2 – 6 turns.
`checkVisit` joins `checkScript` (machine part of AC-11.9 / NFR-4), test-first.

| REQ | Shared / API | Web (`features/conversation/…`) |
|-----|--------------|----------------------------------|
| REQ-1, REQ-3 Routes | — | `screens.ts`: **S30 = `/giai-tri/giao-tiep/:topic`** (the topic's conversation — old S29 links land on it, AC-3.1); **S29 = `/giai-tri/giao-tiep/:topic/:situation`**, a forwarder only: an old situation link → S30 of its topic from the greeting (AC-3.4), unknown topic / situation → A05 (AC-1.5), `nha-hang` → S31 (AC-14.2). `TopicPage`, the old `ScenePage`, `Dialogue`, `Review` retired; `Choices` stays for S31 |
| REQ-25 Visit | `ConvVisit` + `VISITS` (`conversation/visit.ts`, topic files) | `visit-store.ts`: a visit = a growing list of steps (context, other line with its role, branch turn, choice turn, "Đã xong tình huống …", end); a pick at the choice / follow-up turn appends [transition lines] → branch context → branch script → done → follow-up question → follow-up turn, or the goodbye → closing lines → end. Per branch: shuffled options, wrong picks, mistakes; branches done in order with mistakes; recorded once when the branch's last line shows |
| REQ-26 Choosing | — | `VisitChoices.tsx`: prompt "Chọn việc bạn muốn làm." / "Làm thêm việc khác hoặc chào ra về.", task name + Hanzi (+ pinyin / meaning), "Đã hoàn thành · Lần tốt nhất: {b} lỗi", "Ra về" last, no marks / hints / mistakes, first pick only; branch turns as before ("Đúng" / "Chưa đúng", hint) |
| REQ-4, 5, 7, 8 Screen | — | `VisitPage.tsx` (S30): bar "{topic}" or "{situation} · {topic}" + "Lượt {i}/{n}" only inside a branch; head of the dialogue (names, Hanzi + pinyin, description, "Đã hoàn thành {x}/3 tình huống"); `Scene2D` takes the current speaker role and the HV role (switches when another role speaks); `VisitDialogue.tsx` (contexts, bubbles with role names, done lines, "Nghe" / "Nghe chậm" / "Xem nghĩa" on every line); `use-visit-player.ts` = reveal timing (0,8 – 1,5 s or after the reading), auto-read of new lines incl. the HV's chosen line |
| REQ-9 Review | — | `VisitReview.tsx`: "Bạn đã hoàn thành {n} tình huống ở {topic}!", "Số lỗi lần này: {k}", per branch "{situation}: {k} lỗi · Lần tốt nhất: {b} lỗi", "Câu mẫu" by branch in the learned order (question + choice, then each turn with the line before it), "Từ mới" ("Mở đầu" + branches in §7 order), "Học lại" / "Về bản đồ" |
| REQ-10 Progress | `progress-store.ts`: several saves in flight (one retry loop per situation), `save` = worst state | "Rời cuộc hội thoại?" only inside a branch with ≥ 1 right answer; branches done before stay; any reopening = a new visit |
| REQ-2 Map | — | `VillagePage` opens S30 (`topicPath` → S30); `source` in the navigation state; "Quay lại" / "Về bản đồ" set the return door (topic 8: the place that opened it, "Sân bay" by link) |
| NFR-10 | `convEventSchema` + `visitStart { source: …, again, legacy }`, `branchPick { at: choice/more, done }`, `visitEnd { branches }`, `visitLeave { part }`; the API logs `source`, `at`, `done`, `branches`, `part` | `logEvent` at those moments; `start` / `leave` / `complete` per branch as before |

**Spec reading recorded for the reviewer.** (1) The transition lines are written per target branch and spoken by whoever
asked — the same lines serve every pair (asker, branch) that needs them (AC-11.9 allows 0 – 2 per pair). (2) Closing lines
are written per branch: the HV can say goodbye only at a follow-up turn, whose asker is always the role of the branch just
finished. (3) Words of AC-9.3: "Mở đầu" first, then the finished branches in §7 order; "Câu mẫu" in the learned order
(AC-9.2). (4) The S29 screen id now names the forwarder of old situation links; old S29 topic links are the S30 path.

## Constitution Check

- I Spec is truth: every REQ maps to ACs; the signboard reading above is the only interpretation.
- II Verified behaviour: `packages/shared` (`conversation/*`, `city.ts`) and `apps/web/src/app` routes test-first; module code via test-cases.md + `/test-module 022`.
- III Traceability: tasks list every AC; test-cases.md has ≥ 1 E2E / API case per AC.
- IV Simplicity: no dependency, no new infrastructure, browser voice, static content in the shared package; S31 reuses the S30 turn engine (`scene-store`, extracted timing hook), the 019 `Builder` and the 011 figures.
- V Security: Zod at the boundary, situation ids from the catalogue, mistakes bounded, uniform 404, no PII to the voice.
- VI Observability: `conversation.start/complete/leave/noVoice/speakError/saveRetry` logs with ids only.
- VII Small changes: one task per commit; data additive.
- VIII Toolchain: `node .sdd/scripts/sdd.mjs run <task>` only.

## V26-61 — câu chuyện 3D cho từng chủ đề (2026-11-29)

- **Engine (REQ-14 – REQ-21 generalised):** `@sat/shared` `StoryDef` (roles, meet names, stages with the situation they chain, moves, totals, place / area names) + `StoryRoom` (`place.ts`: plan, walkable grid, path finder, moves, meets, `atAfter`); registries `STORY_DEFS`, `STORY_ROOMS`, `STORY_SCRIPTS` (scripts entry). API: story progress keyed by topic (`?topic=`, body `topic`, `GET /api/conversation/stories`), a topic not in `STORY_DEFS` → 404. Web: `StoryPage({ topic })`, `StoryStage`, lazy `story-scene.ts` with a `PlaceArt` per topic (3D picture) and `StoryPlan2D` (2D); wording `storyText(def)`.
- **REQ-27 rollout:** a topic is switched when it is in `STORY_DEFS` (+ its room, script, `PlaceArt`, 2D). Switched topics: Nhà hàng, Khách sạn. `TopicPage` renders S31 for a switched topic at its S29 address; `ScenePage` forwards its S30 links there; the map label is `storyLabel(progress, def)`.
- **Khách sạn (REQ-11, REQ-15):** `story-hotel.ts` (situations 2.1 – 2.3 verbatim, lobby contexts, interludes `toLift` + `liftUp` / `liftDown`), `room-hotel.ts` (18 × 10 lobby: door, desk 前台, 2 lifts, sofa corner, trolley; receptionist, bellboy, guest), web `hotel-art.ts` / `hotel-place.ts` (lift fade through `PlaceArt.timing().fade`), `Hotel2D.tsx`.
- **023:** `street-1@<topic>` = "Hoàn thành chủ đề {X}" for a switched topic; drawing per §7 #7 / #11; stage events carry their topic.
- **Constitution Check:** I spec-first (V26-61 approved 2026-11-29) ✔ · II foundation tests for the shared engine / hotel / missions ✔, module verified by `/test-module` ✔ · III TC-192 – TC-204, 023 TC-095 – TC-097 ✔ · IV one engine, a registry per topic, no new dependency ✔ · V topic validated (Zod enum, 404) ✔ · VI events per story stage ✔ · VII per-topic commits ✔ · VIII toolchain only ✔.
