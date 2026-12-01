# Progress — 024 Chùa — cầu nguyện và cúng dường

## 2026-11-30 — /module 024 (lean flow)

- Plan, tasks, test-cases.md (108 TC, every AC covered by an E2E / API case) and analysis.md (PASS) written; status → tasked.
- T001 shared: `packages/shared/src/temple.ts` (plan of the court and the hall walkable through 022's room grid, 24 cushions,
  prayer / offering rules, `applyOffering`, API and live contracts), coin kind `offering`, city building #17 `temple` with
  "Đường lên chùa" and destination `temple`; `buildGrid` / `areaOf` accept any plan. Tests first (15 new + city tests).
- T002 backend: `modules/temple` — `GET /temple`, prayers (conditional daily counter < 10, request id = one prayer),
  offerings through one wallet compare-and-set (`offered`, `offerings` request ids, ledger row `offering:<userId>:<requestId>`),
  live hall `TempleHub` (SSE, beat 3 s / 9 s, grace 5 s, account re-check 3 s, atomic cushions, newer tab replaces), GV
  `/temple-prayers` (search folded text or HV name, HV and day filters, read toggle), purge with the HV, dev bots.
- T003 – T017 web: S32 (`features/temple`: 3D court and hall drawn procedurally, chibi poses `stand` / `pray` / `kneel`
  added to `features/chibi/figure.ts`, walking, fade between areas, cushions, 3 bows, prayer box, offering panel +
  confirmation, "Lời cầu nguyện của tôi", other HVs live with names, "Dùng ở đây", 2D picture, reduced motion / slow device),
  S26 building #17 + 2D card + "Chỉ đường" row 10 + return to the gate, "Cúng dường ở chùa" in "Lịch sử xu", T29 in the
  Kho tự học navigation.
- Found and fixed while walking it: 020's `cityStreamQuerySchema` / move bodies capped coordinates at ±60 although the
  outskirts (V26-57) reach z ≈ 88.6 — a return from "Sân bay", "Ga tàu" or the temple got 400 and "Mất kết nối" (now
  ±`WALK_EDGE`, shared test added).
- Walked in the production build (hermetic server, headless Chromium with SwiftShader): court, hall, sit, bow, prayer sent
  and listed on T29, offering 100 xu (1.250 → 1.150, ledger row), phone layout, S26 building and 10-row menu, two real HVs
  seeing each other, 23 bots + 1 HV = full hall line and buttons, a leaver frees the cushion, a second tab shows
  "Bạn đang ở chùa trên một thẻ hoặc thiết bị khác.".

Checks (this session): `run typecheck` exit 0; `run test` → 1959 passed, 1 failed (`packages/shared/src/api/session.test.ts`
— an uncommitted change that was already in the working tree before this session, not 024); `run build` ok; `run test:e2e`
→ 10 passed. `run lint` reports 43 errors, all in the untracked `combine-module-test/` folder (pre-existing); every file
024 touched lints clean.

## Handoff 2026-12-01 — /test-module 024 (QA)

- Status: implementing (QA FAIL)   Branch: feat/024-temple-prayers-and-offerings
- Done: whole-module QA run 2026-12-01-0429 — 92 / 107 automated Pass, 14 Fail, 1 Bị chặn, 4 Thủ công (commits cc51f29,
  b1f303b, 801b41b + aggregation). Report: testing/runs/2026-12-01-0429/report.md.
- Next: `/module 024` — sửa TC-070, TC-076, TC-078, TC-003, TC-023, TC-028, TC-102, TC-019, TC-008, TC-110, TC-020, TC-016,
  TC-111 (+ observation: hall occupants present before S32 opens are not drawn; HV 404 message on /api/temple-prayers);
  then `/test-module 024` — chạy lại các TC đó.
- Blockers / questions:
  - Owner: TC-024 — AC-4.4 needs "Ra sân chùa" while kneeling, AC-6.1 allows exactly 4 buttons. Spec decision needed.
  - TC-079 blocked until 016 builds T23's Kho tự học navigation.
  - TC-070's cause is in 017's shared wallet (`wallet.service.ts` `flush()`) — affects every xu operation.
- Verify with: node .sdd/scripts/sdd.mjs run test:modules -- 024 TC-070

## Handoff 2026-12-01 — V26-67 / V26-68 re-approved (implementer)

- Status: implementing (approved by canh 2026-12-01 → planned → tasked → implementing)   Branch: feat/024-temple-prayers-and-offerings
- Done since the last handoff: Buddha statue after the owner's reference (temple-buddha.ts — round, slightly narrow head,
  black curls with uṣṇīṣa and no fringe, small ears standing out, slender body, narrow sloping shoulders, robe + bordered
  sash, beads, dhyāna mudrā, soles up, two-ring lotus; dfdf548 … c8b383e); spec V26-68 (aca9fa6); test cases TC-027,
  new TC-111 (5cb759a) — 111 TC, all Chưa chạy (4 Thủ công). `sdd check 024`: 0 errors.
- Next: `/test-module 024` (agent QA, Playwright MCP) — whole module.
- Verify with: node .sdd/scripts/sdd.mjs run test -- packages/shared/src/city.test.ts packages/shared/src/temple.test.ts

## Handoff 2026-12-01 — V26-67 temple in the west outskirts (implementer)

- Status: 024 clarified (spec change 6531822); code written before re-approval at the owner's request ("start code trước").
  **Owner re-approval still pending** — then `set-status implementing`.   Branch: feat/024-temple-prayers-and-offerings
- Done: T018 (d97f9d3) map — west forest strip + "Ngoại ô phía tây", "Đường lên chùa" from street z = 0, compound
  24 × 16 map metres facing east, paifang 福, 4 bamboo groves, censer, 4 stone lanterns, hall on a two-tier podium with
  double stair, round door / windows, double hip-and-gable roof (top 13.5 units > control tower 9.2), 2D card; T019
  (0a33d40) S32 court with the same gate and hall (`temple-model.ts`), bamboo sway, outside 2D picture; test-cases.md:
  110 TC (9 rewritten to V26-67, TC-109 AC-2.7, TC-110 AC-4.7). Shared tests: city 38/38, temple 17/17 this session.
- Checked by eye (Playwright MCP, 1280 × 800): map zoom 0 % shows both outskirts and the forest on 4 sides; "Chỉ đường" →
  "Chùa" walks to the gate; S32 shows the gate, bamboo, censer and hall with the HV visible inside the gate.
- Open: owner re-approval of 024; `/test-module 024` (whole module, Chưa chạy).
- Verify with: node .sdd/scripts/sdd.mjs run test -- packages/shared/src/city.test.ts packages/shared/src/temple.test.ts

## Handoff 2026-11-30 18:30 — /module 024 (implementer)
- Status: 024 implementing — 17/17 tasks done   Branch: feat/024-temple-prayers-and-offerings @ see `git log -1`
- Done this session: T001 – T017 (commits 1b98ed1, a571d8a, 25817ec, 8cbb6cf, 8007c23)
- In progress: none
- Next: `/test-module 024` trong phiên mới (agent QA, Playwright MCP)
- Blockers / questions:
  - Owner / reviewer: §10 of the spec — prayers may be sensitive personal data (Decree 13/2023, minors); no consent or
    retention limit is implemented beyond the spec.
  - The prototype `screen-flow-design.html` has no S32 / T29 yet (spec is the reference).
  - 019 / 022 / 017 / 021 spec wording (10th building, 10th menu row, new ledger kind) to amend at their next spec change.
  - QA: use two real logins (hv1 / hv2) for REQ-11 — `/api/dev/session` without `userId` always returns the first HV.
- Verify with: node .sdd/scripts/sdd.mjs run test -- packages/shared/src/temple.test.ts packages/shared/src/city.test.ts
