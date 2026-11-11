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

## Constitution Check

- I Spec is truth: every REQ maps to ACs; the signboard reading above is the only interpretation.
- II Verified behaviour: `packages/shared` (`conversation/*`, `city.ts`) and `apps/web/src/app` routes test-first; module code via test-cases.md + `/test-module 022`.
- III Traceability: tasks list every AC; test-cases.md has ≥ 1 E2E / API case per AC.
- IV Simplicity: no dependency, no new infrastructure, browser voice, static content in the shared package.
- V Security: Zod at the boundary, situation ids from the catalogue, mistakes bounded, uniform 404, no PII to the voice.
- VI Observability: `conversation.start/complete/leave/noVoice/speakError/saveRetry` logs with ids only.
- VII Small changes: one task per commit; data additive.
- VIII Toolchain: `node .sdd/scripts/sdd.mjs run <task>` only.
