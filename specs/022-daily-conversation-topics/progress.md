# Progress — 022 Giao tiếp hằng ngày

## Handoff 2026-11-12 — /module 022 (implementer)

- Status: 022 implementing, 15/15 tasks   Branch: develop
- Done this session: lean plan, tasks, test-cases.md (84 TC, 72 / 72 AC with E2E / API; 4 manual: HSK teacher review, real
  devices, logs, owner approval of the content), then
  - T001 (test-first) `@sat/shared` `conversation/`: catalogue of §7 verbatim (8 topics × 3 situations), content model,
    automated content check (counts, 3 distinct options with 1 right, hints that do not quote the answer, prompts, Hanzi /
    pinyin / meaning, pinyin characters, pinyin syllables = Hanzi), API schemas.
  - T002 `apps/api/src/modules/conversation/`: `GET /api/conversation/progress`, `POST /api/conversation/progress/:id`
    (`$min` best, race-safe upsert), `POST /api/conversation/events` (NFR-10 logs, ids only); HV only; purge with the HV.
  - T003 the 24 scripts: 1.1 word for word from §7, 23 written to the §7 activity flows — 238 lines, 121 HV turns, every
    one passing the automated check. **HSK level and naturalness still need the Chinese teacher's review and the owner's
    approval (NFR-4, TC-058, TC-084).** Scripts are a separate entry `@sat/shared/conversation-scripts` (package export +
    Vite alias) so only the S30 chunk loads them (the shared chunk stays 234 KB).
  - T004 – T014 `apps/web/src/features/conversation/`: S29 `TopicPage` and S30 `ScenePage` (2D place picture, the HV's
    chibi in 3D or 2D, the other role, dialogue bubbles, 3 shuffled replies, "Đúng" / "Chưa đúng" + hints, toggles kept
    per device, device Mandarin voice with "Nghe" / "Nghe chậm" / auto-read, "Tổng kết", "Rời tình huống?", save retry,
    keys 1 – 3, live region, focus rules, reduced motion); routes S29 / S30 (test-first).
  - T015 (test-first `city.test.ts`) Phố giao tiếp: 8 topic shops on the north side of street z = 20 (one block south of
    the park — buildings must face +z: the camera sees only south fronts on every width), the "Phố giao tiếp" arch over
    street x = 0 where the walk from the park meets it (its point nearest the park), "Chỉ đường" row #7, names with the
    HV's "{x}/3", list / 2D cards, S29 at once, return at the door; topic names may be 280 px wide.
- Evidence (this session): `conversation.test.ts` 38 + `city.test.ts` 27 green; `routes.test.tsx` 50 / 50; typecheck 0;
  lint only the untracked `.playwright-mcp/`, `combine-module-test/` (43, pre-existing); `run test:e2e` 10 passed; full `run
  test` 1826 passed, failures = `packages/shared/src/api/session.test.ts` (another session's change, failing before) and
  load-flaky files that pass on their own (5 api files 19 + 3 / 19 + 3 passed, `routes.test.tsx` 50 / 50).
  Scratch walks on the hermetic server: S29 / S30 with a fake zh-CN voice at 390×844 and without a voice at 1280×800 — ALL
  PASS (texts, hints, marks, focus, keys, auto-read zh-CN only, review, saved best, next situation, leave box + Esc, A05,
  NFR-6 sizes); S26 map at 1280×720, 390×844 and 360×640 — ALL PASS (8 names with x/3, list order, 7-row menu without
  scroll, walk to the street head without opening, S29 from a building, focus on return, no overlapping names).
- Fixed on the way: "Tình huống tiếp theo" kept the page and its first render still held the finished run → it was
  recorded for the next situation; effects now wait until the run belongs to the situation on screen.
- Notes for QA: see "Dữ liệu và tài khoản dùng chung" (fake voice script, `[data-scene]`, `data-right`, progress API).
- Notes for the owner: the 23 written scripts (`packages/shared/src/conversation/topic-*.ts`) need the teacher review;
  019 / 021 / 014 / 016 / 017 wording impacts are listed in spec §10.
- Next: `/test-module 022` trong phiên mới (agent QA, Playwright MCP).
- Blockers / questions: none.
- Verify with: node .sdd/scripts/sdd.mjs run test -- packages/shared/src/conversation packages/shared/src/city.test.ts
