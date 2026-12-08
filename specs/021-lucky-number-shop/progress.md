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

## Handoff — 2026-12-01 (V26-74: the lucky number shop on a block of its own)

- Done (owner decision V26-74, coded before the spec change): `packages/shared/src/city.ts` `LUCKY_BLOCK`, the `lucky` plan
  (5.6 × 4.0) fronting street z = 20, civic layout 'lucky' (garden behind); `city.test.ts` AC-2.1 test rewritten (own block,
  nothing else on it, door on the sidewalk), civic blocks 12; web `city-landmarks.ts` `luckyShop` (red / gold building,
  marquee 幸运数字, coins, turning lottery drum), old stall removed from `city-art.ts` `buildItem`.
- Evidence: related suites 1613 passed, 1 failed (`packages/shared/src/api/session.test.ts`, unrelated); `city.test.ts`
  45 / 45; typecheck 0; eslint 0; build OK; headless screenshots: visible from the start view, "Chỉ đường" → "Số may mắn"
  walks to its door; no console errors.
- Next: spec change for 021 (AC-2.1 place) then QA — saved scripts that expect the shop beside "Cửa hàng".

## Handoff 2026-12-03 — V26-95 spec + test cases sync (product-analyst)

- Status: 021 draft (reopened for V26-95, re-approval pending — `sdd approve` is the owner's)   Branch: feat/024-temple-prayers-and-offerings
- Done this session: folded the code-first decisions into spec.md / spec.html — **V26-74** (own block south-east of the
  park, south of the community house; AC-2.1, §7, §1, US-5), **V26-76 / V26-81** (front faces south onto street z = 20),
  #7 order right after 019's six first buildings (019 added #18 / #19 after it — AC-2.1, AC-2.3), **V26-90** ("Số may mắn"
  = 4th of 8 top-level "Chỉ đường" rows; fit / scroll rule left to 019 — AC-2.5, §7, §11), **V26-89** (**new AC-7.6**: a
  purchase is reported once to 023, the completion notice shows on S28; §8, §10 023 dependency); §12 "Session 2026-12-03
  (V26-95)". test-cases.md: TC-007, TC-009, TC-011 rewritten (Chưa chạy); **TC-086** (E2E) and **TC-087** (API) added for
  AC-7.6; summary 87 / 85 "Chưa chạy" / 2 manual. No AC withdrawn or renumbered; no code touched.
- Evidence: `sdd check 021` → 0 error(s), 0 warning(s); `check-spec-html 021` → ✓ 75 AC, 11 NFR; `check-spec-prototype 021`
  → S24 – S28 not in the prototype, 29 labels / 11 messages missing (new from this sync: "Nhà sinh hoạt cộng đồng",
  "Trang trại bò sữa", "Công viên", "Khu trò chơi", "Chùa", "Điểm đến chỉ đường", "Mua số may mắn" — prototype not edited).
- Next: owner re-approval (V26-95), then `/test-module 021`.
- Blockers / questions: none.
- Verify with: node .sdd/scripts/sdd.mjs check 021

## Handoff 2026-12-04 — V26-96 remove the 2D fallback

- Status: 021 `implementing` (re-approved after V26-95; tasks added for the V26-95 ACs, code-first). Not committed.
- Done: the 2D card of building #7 went with VillageGrid; S28 unchanged.
- Evidence: web + API tests 1972 / 1973 (only the known `packages/shared/src/api/session.test.ts`); build OK; `npm run typecheck --workspaces` 0. Repo-wide lint / `tsc -p tsconfig.json` fail only in QA scripts under `specs/*/testing/e2e` and untracked `.playwright-mcp/`, `combine-module-test/`.
- Open: spec change for V26-96 (ACs / test cases about the 2D version); QA scripts that use the 2D view must be rewritten; NG fixes per `docs/bugs/2026-12-04-qa-017-024-fix-plan.md`.
- Next: `/module 021` — fix the QA NG cases (plan above), then `/test-module 021`.

## Handoff 2026-12-04 — QA NG fixes (plan docs/bugs/2026-12-04-qa-017-024-fix-plan.md)

- Status: 021 `implementing`. Not committed.
- Done: F1 wallet + draw flushes pending rows first (TC-079, 081); `return-to.ts` (TC-003). New test in `lucky-draws.test.ts`.
- Evidence: `sdd run test` 2034 / 2035 (only the known `packages/shared/src/api/session.test.ts`); `npm run typecheck --workspaces` 0 errors; eslint apps + packages clean; build OK; targeted QA script replays per case (agents' scratch runs).
- Open: TC-056: workspace creation time from the real clock (module 001 accounts) — not fixed.
- Next: spec change V26-96 + V26-97 and test-case rewrites (product-analyst / `/module 021`), QA scripts rewritten for the removed 2D view, then `/test-module 021`.

## Handoff 2026-12-04 — V26-96 spec change (product-analyst)

- Status: 021 clarified (V26-96 folded in; re-approval pending — `sdd approve` is the owner's)   Branch: feat/024-temple-prayers-and-offerings
- Done this session: spec.md / spec.html — **V26-96**: the 2D card of #7 removed from AC-2.3, AC-2.4, NFR-1, §3, US-5, §7, §9, §10 (marked "bỏ 2026-12-04, V26-96"); keyboard / screen-reader list entry kept; S28 unchanged (no 3D). **Fix F1 recorded:** AC-8.5 — every concurrent purchase gets the result the system recorded, never a system error for a recorded purchase; NFR-5 — 0 purchase requests answered with a system error, draws still complete; §8 — a leftover wallet operation is completed before payouts, the draw never stays "Đang quay số…" (AC-10.1 / NFR-3 unchanged). V26-97: nothing for 021. §12 "Session 2026-12-04 (V26-96)". test-cases.md: TC-009 rewritten (no 2D card; 3D-off S26 shows 019's error screen with no "Cửa hàng số may mắn" card), TC-040 and TC-079 gained the no-system-error / draw-completes expectations — all three "Chưa chạy"; TC-056 stays Bị chặn with a note (workspace creation time from the real clock, 001 test infra, not a spec change); TC-081 order-dependency note removed from the run note. Summary 87: 80 Pass / 1 Fail (TC-003, fixed in code, awaiting QA) / 1 Bị chặn / 3 Chưa chạy / 2 Thủ công. No AC renumbered; no code, QA script or other module touched.
- Evidence: `check-spec-html 021` → ✓ 75 AC, 11 NFR; `sdd check 021` → 0 error(s), 0 warning(s); `sdd trace 021` → Gaps: None; `check-spec-prototype 021` → unchanged (29 labels / 11 messages missing, S24 – S28 not in the prototype).
- Next: owner re-approval, then `/test-module 021` (QA scripts TC-009, TC-040, TC-079 rewritten / re-run; TC-003 re-run after the F2 fix).
- Blockers / questions: none.
- Verify with: node .sdd/scripts/sdd.mjs check 021

## Handoff 2026-12-05 — QA regression run (test-module)

- Status: 021 `implementing` (QA verdict FAIL only because TC-056 is Bị chặn). Not committed.
- Done: full regression after F1 / F2, V26-96, V26-99 — 84/85 Pass (E2E/API), 0 Fail, 1 Bị chặn (TC-056), 2 Thủ công. TC-003 and TC-079 (+ TC-081 after it) now pass. QA scripts updated: TC-009 (no 2D card), TC-040 / TC-079 (new expectations), TC-041 (025 service worker → context-level route), TC-069 (wait until the new HV is no longer "sending"), TC-082 (contrast measured after the cell's 120 ms fade).
- Evidence: [report](testing/runs/2026-12-05-1635/report.md); `sdd trace 021` → Gaps: None.
- Open: TC-056 — workspace `createdAt` from the real clock (module 001 accounts, fix plan F4); no 021 code bug found.
- Next: `/module 021` — sửa TC-056 (gỡ chặn: F4 — thời điểm tạo workspace theo `Clock` cho dev / test, module 001), rồi `/test-module 021 TC-056`.
- Blockers / questions: none.
- Verify with: node .sdd/scripts/sdd.mjs run test:modules -- 021 TC-056

## Handoff 2026-12-08 — QA chạy lại TC-056 (/test-module 021)

- Status: 021 `verified` (set by QA after TC-056 Pass). No app code changed, no commit.
- Done: TC-056 (AC-12.3) Pass on the 2026-12-08 build (server 4217) — workspace createdAt follows the server Clock (F4). Module tally 85/85 E2E / API Pass,
  2 Thủ công (TC-077, TC-085). Report: [testing/runs/2026-12-08-1321/report.md](testing/runs/2026-12-08-1321/report.md); `sdd trace 021`: Gaps none.
- Next: TC-077 / TC-085 thủ công khi có môi trường; ship cùng nhánh Giải trí.
