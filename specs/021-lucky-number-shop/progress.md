# Progress — 021 Cửa hàng số may mắn

## Handoff 2026-11-09 — /module 021 (implementer)

- Status: 021 implementing, 18/18 tasks   Branch: develop
- Done this session: lean plan, tasks, test-cases.md (85 TC, 74 / 74 AC with E2E / API; NFR-3 load and NFR-11 logs manual), then
  - T001 (test-first) `@sat/shared` `lucky.ts`: Hanzi + pinyin of 1 – 100 (§7), draw days (20:00 VN = 13:00 UTC, open / last due /
    first day), crypto-driven `pickWinners`, wallet transitions `applyLuckyBuy` / `applyLuckySettle` on `WalletState.lucky`,
    request / response schemas, error codes, messages; `game.ts` coin kinds `luckyBuy` / `luckyWin`.
  - T002 `apps/api/src/modules/lucky/`: `GET /api/lucky`, `POST /api/lucky/tickets`, `GET /api/lucky/history`,
    `POST /api/lucky/results/:day/seen`, `POST /api/lucky/rules-seen` (HV only, GV → uniform 404); `LuckyDraws` job every 5 s
    (3 s grace after 20:00): every workspace (`WORKSPACE_DIRECTORY.listWorkspaces()`, new port method bound by 001) from its first
    draw (max(release, workspace created)) through the last due day, missed draws in date order, `late` when done > 5 min after
    20:00; winners upserted once; per HV the result is written, then the wallet row settled by CAS (expected numbers), 1.000 xu
    per winning ticket once. Wallet: `lucky` rows, kinds, `luckyBuy` / `luckySettle` / `luckyHolders` / `luckyDue`;
    `GamePurge` also deletes `lucky_results` / `lucky_players`. Dev only: `/api/dev/lucky/preset` (the draw open now),
    `/pause`, `/sweep` (forced, no grace), `/data?userId=`.
  - T003 – T017 `apps/web/src/features/lucky/` S28: full window, server-offset countdown and rollover at 20:00, 100-cell grid
    (5 / 10 columns, roving focus), selection bar (docked < 1024 px), confirm / result / history / rules boxes (title focus, Esc,
    focus back), "Vé của tôi", "Kết quả mới nhất" (none / drawing / done, late line), live announcements; S28 in
    `app/screens.ts` + route tests (test-first); T014 "Lịch sử xu" labels.
  - T018 (test-first `city.test.ts`) building #7 beside "Cửa hàng" (the store narrowed 4 → 3.2 m and moved 1.35 m west to make
    room in its 6.2 m block), red walls / gold roof / signboard / lanterns, 2D picture, "Chỉ đường" row #6 "Số may mắn",
    opens S28 at once, return at its door; 019 floating names may be 200 px wide (was 160) so the name fits in one line.
- Evidence (this session): `lucky.test.ts` 37 + `city.test.ts` 26 green; `routes.test.tsx` 44 / 44; full `run test` 1804 / 1805
  (the 1 failure is `packages/shared/src/api/session.test.ts`, changed by another session, failing before 021); `run test:e2e`
  10 passed; typecheck 0 errors; lint: only the untracked `.playwright-mcp/`, `combine-module-test/` (43, pre-existing).
  Scratch walks on the hermetic server (`PORT=4199 node tests/e2e/server.mjs`): API smoke all PASS except "GV → 404" whose GV
  session had expired after the 8 h+ clock jump (a fresh GV session gets 404); S28 walk at 390 / 1280 (layout, NFR-9 sizes,
  numerals, buying, limits, keyboard) PASS; draw walk (rollover, drawing, closed refusal, late draw, result box once, history,
  Esc focus, load error, back) ALL PASS at 390 and 1280; S26 walk (building, list order, 6-row menu without scroll, walk without
  opening, label → S28, return focus, no overlapping names) ALL PASS at 1280 and 390.
- Notes for QA: see "Dữ liệu và tài khoản dùng chung" in test-cases.md — preset = the draw open at the time of the call; the 020
  "Quy tắc trò chuyện" box opens on the first S26 visit; names under the top bar are hidden until focused (019).
- Notes for the owner / spec agent: 019 / 017 / 018 wording to amend at their next spec change is listed in 021 spec §10; the
  store's slightly smaller footprint is a 021 plan decision (019 AC-4.2 still holds).
- Next: `/test-module 021` trong phiên mới (agent QA, Playwright MCP).
- Blockers / questions: none.
- Verify with: node .sdd/scripts/sdd.mjs run test -- packages/shared/src/lucky.test.ts packages/shared/src/city.test.ts
