# Progress — 020 Thành phố trực tuyến

## Handoff 2026-11-05 — /module 020 (implementer)
- Status: 020 implementing, 14/14 tasks   Branch: develop @ 445a5e1 (+ T014 docs commit)
- Done this session: lean plan, ADR-0013 (SSE + POST, no new dependency, in-memory hub of one API process), tasks,
  test-cases.md (83 TC, 74 / 74 AC with E2E / API; NFR-1 – NFR-3 manual), then
  - T001 (test-first) `@sat/shared` `city.ts`: 019's town plan, walk grid, A*, nearest walkable point moved from the web;
    `positionAt`, map metre / near / speed, grapheme length, request schemas, events, §7 wording, `CITY_ERROR_CODES`.
  - T002 – T013 `apps/api/src/modules/city/` (`CityHub` presence / paths / invitations / chats / rate / bots, `CityService`
    channel 24 h TTL / blocks / rules / purge / 3 s account check, `city-filter.ts`, controller, dev controller) and
    `apps/web/src/features/city/` (`city-client.ts` EventSource + heartbeat + retry, `city-store.ts`, `CityLayer`,
    `CityPanels`, `CityDialogs`, `city.css`); 019 hooks: `setOthers`, `pickOther`, `walkToWorld`, `ownPosition`, `onWalk`,
    `onOthers`, left inset for the panel column; 003 `ClassStudentLinks.onStudentDeleted` → `CityService.purge`.
  - T014 ADR-0013, tech.md stack row, DESIGN.md online layer, "Đã xây" notes in 020 and 019 test-cases.
- Commits: T001 3b83e87; **T002 – T013 share one commit (445a5e1)** — hub, service, client, store and layer depend on each
  other, no green build in between.
- Evidence (this session):
  - `run test`: 1737 passed, 1 failed — the pre-existing `packages/shared/src/api/session.test.ts` (another session's uncommitted
    work). `city.test.ts` 10 / 10. `run typecheck` clean; `run lint` 0 errors in apps/ packages/; `run build` ok; `run test:e2e`
    10 passed.
  - API walk on the hermetic server (scratch script, real SSE): 36 / 36 — GV 404 on stream and channel; join at the plaza / at a
    door point; walk path to others in ~60 ms; forged `path` field 400, wrong `cid` 409; rules gate; filter ("Bạn *** thật, ***
    quá! vclass"), rate 429 with `waitSeconds: 1`, blank / 201 → 400; far → `CITY_TOO_FAR`; near → invite, accept, chat relayed +
    filtered, end; block hides channel events and GET, silent invitation; bots; leave seen at once.
  - Two-browser UI walks (Chromium with GPU): 23 / 23 at 1280×720 and 390×844 (rules box, "Đang online", names, live walk
    ≤ 314 ms, same standing spot, filtered channel message, card + "Đi tới", floating "Trò chuyện", invitation with focus on
    "Đồng ý", private chat + bubble, "Kết thúc" → "… đã rời cuộc trò chuyện.", leave seen ≤ 0.4 s) and 17 / 17 for connection
    loss (banner at once, others hidden, reconnect < 1 s, gone from others in 9.4 s), second tab ("Dùng ở đây"), 2D HV invites
    from afar, GV lock → gone in 3.2 s, GV → A05. 019 walks still pass at 360×640 – 1920×1080 (with 020 on).
- Notes for QA (`/test-module 020`): see "Đã xây (2026-11-05)" in test-cases.md — `[data-city]`, dev bots / drop / rules reset,
  network loss = `setOffline(true)` + `POST /api/dev/city/drop`.
- Next: `/test-module 020` trong phiên mới (agent QA, Playwright MCP)
- Blockers / questions:
  - The release profanity list must come from the product owner (spec §10); `city-filter.ts` holds the QA test list plus common
    words, leaving out words whose unmarked form is an everyday word ("đéo" ≈ "đeo").
  - NFR-1 – NFR-3 (100 HV, phones, load) are manual; each other HV is one full 011 figure — with 50 in view a mid-range phone may
    need a lighter figure (to measure with `POST /api/dev/city/bots {"count":98}`).
  - One API process holds the city (ADR-0013); several processes need a shared bus — to record in ADR-0003.
  - 011 spec wording about who sees a figure (AC-18.1, AC-16.1, AC-17.2) is behind 020 (spec §10).
- Verify with: node .sdd/scripts/sdd.mjs run test -- packages/shared/src/city.test.ts

## Handoff 2026-11-05 (2) — /module 020, V26-48 (implementer)

- Status: 020 implementing, 18/18 tasks   Branch: develop
- Done this session: spec change V26-48 (glass chat panels REQ-12, the larger walk surface of 019, NFR-3 at the smallest
  zoom) re-approved by canh → plan / tasks T015 – T018 / test-cases 87 TC (78 / 78 AC; TC-084 – TC-087 new) (ce9815a), then
  - T015 (test-first, 8d31309): `--glass-*` tokens (panel 36 %, no-blur 62 %, backing 90 %, solid 97 %, rim, edge, blur 12 px,
    radius 18 px); tests check the AC-12.1 – AC-12.3 ranges and text / edge contrast over the backing whatever lies behind.
  - T016 (9cbd039): glass "water bubble" panels in 3D ("Kênh chung" + its pill, private chat, players list, card, invitation,
    waiting line) with frosted backings for every readable thing, no dark veil behind city dialogs, no-blur and solid fallbacks;
    `.city-layer[data-mode]`.
  - T017 (f0a2ada): far tokens under 14 px per map metre (two instanced meshes for every other HV), trot only for full figures
    near the window, walks reach the scene without a React render, cached tag writes, `calls` in `[data-village]`. The server
    already used the shared grid: no API change; bots now spread over the whole map.
  - T018 DESIGN.md (glass panels, far tokens), "Đã xây V26-48" notes in test-cases.md.
- Evidence (this session): `tokens.test.ts` 15 / 15; computed styles on the hermetic server: panel `rgba(232,245,255,0.36)` +
  `blur(12px) saturate(1.25)`, radius 18 px, backings 0.9; reduced transparency → 0.97, no blur; a press / drag on the
  transparent part of "Kênh chung" leaves `goal` and `target` unchanged (AC-12.4). Regression scripts: two browsers 1280 / 390,
  connection-loss / second tab / lock, API — all pass. NFR-3 (Chromium + GPU, 4 × CPU throttle, 99 wandering bots): smallest
  zoom 29 – 33 fps average, p5 20 (was ~7 before the tokens); 50 % 19 – 27 fps average, p5 10 – 12, ~1 000 draw calls with ~20
  full figures in view (each 011 figure is ~33 draw calls).
- Next: `/test-module 020` trong phiên mới (agent QA, Playwright MCP).
- Blockers / questions: NFR-3 at 50 % with many HVs in view is at risk on a mid-range phone — measure on the reference phone
  (TC-077); if it misses, merge each other HV's figure parts per material (touches 011's `features/chibi/figure.ts`) or draw
  far-ish figures as tokens from a higher px threshold (a spec decision: AC-1.2 shows figures as worn). One API process holds
  the city (ADR-0013).
- Verify with: node .sdd/scripts/sdd.mjs run test -- apps/web/src/styles/tokens.test.ts packages/shared/src/city.test.ts

## Handoff 2026-11-06 — /module 020, V26-49 (implementer)

- Status: 020 implementing, 22/22 tasks   Branch: develop
- Done this session: spec change V26-49 (chat behind round buttons, taller panels, every chat element a water drop —
  AC-4.1, 4.2, 4.6, 4.11, 4.12, 7.5, 7.9 – 7.12, 11.1, 11.3, 12.1 – 12.5, NFR-1 / 3 / 8 / 9) approved by canh (97a88b6) → plan /
  tasks T019 – T022 / test-cases 94 TC (85 / 85 AC; TC-088 – TC-094 new) (5fefcdc); T017 tagged `[infra]`. Then
  - T019 (ec2a0b6, test-first): `--glass-drop`, `--glass-drop-noblur`, `--glass-float`, a dark `--glass-edge`, panel 30 %;
    `chat` icon.
  - T020 (9c47c9b): S26 opens with no panel; round "Kênh chung" / "Trò chuyện với {Tên}" buttons with ring badges (count in
    the name) and tooltips; one panel at a time; panels stay mounted while folded (draft kept), open on the newest message
    with the focus on the title, "Thu gọn" / Esc fold to the button; panels from under the bar to 16 px above the bottom
    (≤ 720 × 400), 70 % full width on phones; the other button beside / above; 019 no longer subtracts a docked panel.
  - T021 (c00a7b2): every chat element a water drop side by side (never nested), outlines inside list rows, floats on the
    map, `--glass-sheen` (test-first), `--glass-back` removed.
  - T022: DESIGN.md, "Đã xây V26-49" notes in test-cases.md.
- Evidence (this session): `tokens.test.ts` 18 / 18, Icon 6 / 6; chat-icons checks ALL PASS at 1280×720, 390×844, 500×800
  (badges 3 / 2 / "đã rời" = 1, focus, drafts, sizes, the other button never covered, the map does not re-zoom); drops checks
  ALL PASS at 1280 / 390 (combined ≤ 0,70 everywhere: panel + drop + sheens 0,697, floats 0,628) and solid mode; earlier
  regression scripts (API, two browsers 1280 / 390, connection loss / second tab / 2D / lock) ALL PASS after opening the panel
  from its round button.
- Next: `/test-module 020` trong phiên mới (agent QA, Playwright MCP).
- Blockers / questions: NFR-3 at 50 % with many HVs in view still to be measured on the reference phone (TC-077) — the extra
  blurred drops add compositing work while a panel is open.
- Verify with: node .sdd/scripts/sdd.mjs run test -- apps/web/src/styles/tokens.test.ts apps/web/src/components/Icon

## Handoff 2026-11-06 — /module 020, T024 thin chat scrollbars (implementer)

- Status: 020 implementing, 24/24 tasks   Branch: develop
- Done: T024 (760e7fc) — owner follow-up "thanh scroll mỏng và nhỏ gọn hơn": the message lists, the rules, "Người chơi
  online" and "Danh sách chặn" scroll with a 6 px rounded dark thumb + white ring, no track, no arrows (was the 15 px system
  bar); design-only (no AC wording changed, like T023); tokens test-first.
- Evidence: `tokens.test.ts` 20 / 20; on the hermetic server (Chromium with scrollbars shown) the "Kênh chung" list takes
  10 px for the bar (6 px thumb) at 1280×720, 390×844 over a black map and in solid mode; typecheck, lint, build clean.
- Next: `/test-module 020` trong phiên mới (agent QA, Playwright MCP). Note for QA: Playwright's headless Chromium hides
  scrollbars unless launched with `ignoreDefaultArgs: ['--hide-scrollbars']`.
- Blockers / questions: none.
- Verify with: node .sdd/scripts/sdd.mjs run test -- apps/web/src/styles/tokens.test.ts

## Handoff 2026-11-06 — /module 020, V26-51 (implementer)

- Status: 020 implementing, 28/28 tasks   Branch: develop
- Done this session: spec change V26-51 ("style cho layout chat giống như hình" — owner's picture: dark panel, tabs, letter
  avatars, green own bubbles; AC-4.1, 4.3, 4.6, 4.11, 4.12, 7.1, 7.2, 7.5, 7.6, 7.9 – 7.12, 11.1, 12.1, 12.2, 12.5, NFR-8,
  NFR-9 amended; AC-12.6, REQ-13 AC-13.1 – 13.8 new) approved by canh (908eaa1) → plan / tasks T025 – T028 / test-cases
  103 TC (94 / 94 AC; TC-095 – TC-103 new) (e907812), then
  - T025 (12e2f99, test-first): `--chat-*` dark tokens (panel 86 % / 97 %, bar, tabs, bubbles, green, edge, inks, six
    avatar tones).
  - T026 (ccb86bb): one `ChatPanel` with a tab bar, "Tùy chọn" menu (outside press only closes it), "Thu gọn"; letter
    avatars (`avatar.ts`), "{Họ tên} · {giờ}", green own bubbles with an sr-only "Bạn", a round paper-plane "Gửi"; no
    round chat button while open; ending / "Đóng" / blocking leaves the panel on "Kênh chung"; an ended chat's input is off.
  - T027 (5079747): players list, card, invitation and waiting line dark (3D blurred, 2D solid); floats stay water drops.
  - T028: DESIGN.md S26 chat, "Đã xây V26-51" note in test-cases.md.
- Evidence (this session): `tokens.test.ts` 23 / 23; on the hermetic server `chat51.mjs` ALL PASS at 1280×720, 390×844 and
  360×640 (tabs, focus, drafts, badges in tab names, menu, outside press, fold to both round buttons, end / "Đóng",
  layout at 360 px with a 40-character name); `dark51.mjs` ALL PASS (players list, card, waiting line 0,86 + blur,
  invitation and panel in 2D 0,97 no blur, round buttons light drops, solid mode same boxes).
- Next: `/test-module 020` trong phiên mới (agent QA, Playwright MCP).
- Blockers / questions: none. Notes: the earlier V26-49 build scripts (`chat-icons.mjs`, `drops-shot.mjs`) expect the old
  two panels and glass bubbles and no longer apply; the 019 menu / map buttons are unchanged.
- Verify with: node .sdd/scripts/sdd.mjs run test -- apps/web/src/styles/tokens.test.ts

## Handoff 2026-11-06 — /module 020, V26-52 (implementer)

- Status: 020 implementing, 31/31 tasks   Branch: develop
- Done: spec change V26-52 ("background trong suốt hơn, giảm độ mờ để thấy được UI map phía sau" — AC-12.1: 65 – 75 %,
  blur 2 – 6 px, the map recognisable) approved by canh (dab8c63) → plan / tasks T029 – T031, TC-084 / TC-085 reworded
  (ef441fb); T029 (0e6769e, test-first): `--chat-panel` 0.7, `--chat-blur` 4 px, near-white `--chat-ink-2`, bar 8 %, bubble
  12 %, edge 55 %, `--chat-menu` removed; T030 (12e776c): panel, menu and dialogs at 70 % with the 4 px blur, tooltips solid;
  T031: DESIGN.md, "Đã xây V26-52" note.
- Evidence: `tokens.test.ts` 23 / 23; `chat51.mjs` ALL PASS at 1280×720 and 390×844; `dark51.mjs` ALL PASS (frames 0,7 +
  blur(4px) in 3D, 0,97 without blur in 2D and solid mode).
- Next: `/test-module 020` trong phiên mới (agent QA, Playwright MCP).
- Blockers / questions: none.
- Verify with: node .sdd/scripts/sdd.mjs run test -- apps/web/src/styles/tokens.test.ts

## Handoff 2026-11-06 — /module 020, T032 header / footer band (implementer)

- Status: 020 implementing, 32/32 tasks   Branch: develop
- Done: owner follow-up "phần header và footer phải đậm hơn và khác biệt với body chat" (design only, no spec change — AC-12.1 rates the frame's own background): `--chat-band` 55 % (test-first) over the tab bar + note line and the input row, a 1 px `--chat-bubble` line between them and the messages; the body keeps the 70 % panel.
- Evidence: `tokens.test.ts` 24 / 24 (band darker than the body, text ≥ 4.5:1, edges ≥ 3:1 over black / white); `chat51.mjs` ALL PASS at 1280×720 and 390×844.
- Next: `/test-module 020` trong phiên mới (agent QA, Playwright MCP).
- Blockers / questions: none.
- Verify with: node .sdd/scripts/sdd.mjs run test -- apps/web/src/styles/tokens.test.ts

## Handoff 2026-12-03 — V26-95 spec + test cases sync (product-analyst)

- Status: 020 draft (reopened for V26-95, re-approval pending — `sdd approve` is the owner's)   Branch: feat/024-temple-prayers-and-offerings
- Done this session: folded **V26-86** (coded 2026-12-02) into spec.md / spec.html — AC-2.4 now says reduced motion is the
  only case where other HVs' chibis jump to their target; **new AC-2.5**: when S26 stopped its decorative motion on a slow
  device (019 AC-11.6) other HVs' chibis still glide along their path with the walking animation; §8 edge case "Thiết bị
  chậm"; §10 decision list; §12 "Session 2026-12-03 (V26-95)". test-cases.md: **TC-104** (AC-2.5, CDP CPU throttling) added,
  summary 104 / 101 "Chưa chạy" / 3 manual. No AC withdrawn or renumbered; no code touched.
- Evidence: `sdd check 020` → 0 error(s), 0 warning(s); `check-spec-html 020` → ✓ 95 AC, 9 NFR; `check-spec-prototype 020`
  → S26 not in the prototype, 18 labels / 6 messages missing (unchanged by this sync — prototype not edited).
- Next: owner re-approval (V26-95), then `/test-module 020` for TC-104 (and the never-run cases).
- Blockers / questions: none.
- Verify with: node .sdd/scripts/sdd.mjs check 020

## Handoff 2026-12-04 — V26-96 remove the 2D fallback

- Status: 020 `implementing` (re-approved after V26-95; tasks added for the V26-95 ACs, code-first). Not committed.
- Done: 2D city mode removed in web, `@sat/shared` and API (`mode` query param, `CityPlayer.mode`, 2D branches of city-hub).
- Evidence: web + API tests 1972 / 1973 (only the known `packages/shared/src/api/session.test.ts`); build OK; `npm run typecheck --workspaces` 0. Repo-wide lint / `tsc -p tsconfig.json` fail only in QA scripts under `specs/*/testing/e2e` and untracked `.playwright-mcp/`, `combine-module-test/`.
- Open: spec change for V26-96 (ACs / test cases about the 2D version); QA scripts that use the 2D view must be rewritten; NG fixes per `docs/bugs/2026-12-04-qa-017-024-fix-plan.md`.
- Next: `/module 020` — fix the QA NG cases (plan above), then `/test-module 020`.

## Handoff 2026-12-04 — QA NG fixes (plan docs/bugs/2026-12-04-qa-017-024-fix-plan.md)

- Status: 020 `implementing`. Not committed.
- Done: no ghost on page change (CityLayer waits for navigation, hub drops a never-used stream) (TC-004 steps 1–2); signed-out / locked HV leaves at once via `SessionService.onEnded` → `CityHub.sessionEnded` (TC-004 step 3); invitation box lets clicks through (TC-039); no "Trò chuyện" for blocked HVs (TC-053); current Họ tên on (re)join (TC-070); ids on hub logs (TC-081); `visualViewport` for the phone keyboard (TC-083); stream query tolerates old `mode`. New tests `city-hub.test.ts` (9), `session.service.test.ts` (+2).
- Evidence: `sdd run test` 2034 / 2035 (only the known `packages/shared/src/api/session.test.ts`); `npm run typecheck --workspaces` 0 errors; eslint apps + packages clean; build OK; targeted QA script replays per case (agents' scratch runs).
- Open: TC-004 script must confirm "Đăng xuất khỏi SAT?"; TC-083 1920×1080 test case; TC-055 per V26-97; TC-001 expects 2D.
- Next: spec change V26-96 + V26-97 and test-case rewrites (product-analyst / `/module 020`), QA scripts rewritten for the removed 2D view, then `/test-module 020`.

## Handoff 2026-12-04 — V26-96 / V26-97 spec change (product-analyst)

- Status: 020 `clarified` (re-approval pending — `sdd approve` is the owner's)   Branch: feat/024-temple-prayers-and-offerings
- Done this session: spec.md / spec.html — **V26-96**: the city exists only on the 3D map; new **AC-1.10** (3D cannot run →
  019's "Không tải được hình 3D" screen, the HV is not in the city, no city part on that screen); **AC-11.4** and **AC-12.6**
  marked "(bỏ 2026-12-04, V26-96)" (kept as negative EARS, no renumbering); AC-1.1, AC-4.1, AC-4.2, AC-6.8, AC-13.8, REQ-11
  title, US-2, US-7, §7, §8, §9, §10 edited. **V26-97 Q3**: AC-6.6 / AC-8.6 — blocking an HV who invited you closes the
  invitation silently for them (AC-8.5 wins); blocking an HV you invited shows them "Lời mời đã bị hủy." (assumption).
  **Code-first QA fixes recorded**: AC-1.4 (no ghost when leaving while connecting), new **AC-1.9** (session ended → out of
  the city ≤ 2 s), new **AC-1.11** (floating names stacked, ≤ 9 on one spot), AC-6.6 ("Lời mời đã bị hủy." ≤ 2 s), new
  **AC-6.9** (invitation box does not hold the map), AC-8.4 (no "Trò chuyện", not even disabled, for blocked HVs), AC-10.5
  (lock ≤ 2 s), NFR-9 (phone panel on the visual viewport, ≥ 320 px when there is room; height rule on tall windows
  rewritten — 1920×1080 = 720 px, 16 px from the bottom). §12 "Session 2026-12-04 (V26-96, V26-97)". tasks.md: T034 (no 2D
  city) and T035 (QA NG fixes), both code-first and still `[ ]` — /module 020 checks the code against the spec and ticks
  them. test-cases.md: 14 rows rewritten (TC-001, 004, 018, 019, 039, 041, 053, 055, 068, 069, 074, 083, 095, 103), 4 new
  (TC-105 AC-1.10, TC-106 AC-1.9, TC-107 AC-1.11, TC-108 AC-6.9), all "Chưa chạy"; summary 108 / 84 Pass / 3 Fail /
  18 Chưa chạy / 3 Thủ công. No code, QA script or other module touched.
- Evidence: `sdd check 020` → 0 error(s); `check-spec-html 020` → ✓ 99 AC, 9 NFR; `sdd trace 020` → no "has no task" gap
  (only AC-1.9, AC-1.10, AC-1.11, AC-6.9 without a saved script — expected until QA runs).
- Next: owner re-approval (`sdd approve 020`), then `/module 020` (tick T034 / T035; check the silent close of Q3 in
  `CityHub.endWith` → `closeInvite(…, 'cancelled', blocker)`, which still sends `inviteClosed` to the inviter), then
  `/test-module 020` — scripts of TC-001, 018, 019, 074, 095, 103 use the removed 2D view and must be rewritten.
- Blockers / questions: none. AC-1.10 cites 019 AC-11.3 as the error screen — spec 019 is being changed in parallel; if its
  AC id differs, update the reference in 020.
- Verify with: node .sdd/scripts/sdd.mjs check 020

## Handoff 2026-12-05 — V26-99 spec change (product-analyst)

- Status: 020 `clarified` (re-approval pending — `sdd approve` is the owner's)   Branch: feat/024-temple-prayers-and-offerings
- Done this session (code is the reference — perf work 2026-12-04 / 12-05, ADR-0014): spec.md / spec.html —
  **changed** AC-1.10 (error screen, and leaving the city, only when 019's recovery fails: chunk retries 0,5 s / 1,5 s, stale
  chunk reload, context not back in 3 s; reason logged), AC-2.5 (slow device = adaptive quality, no still mode; others always
  walk), AC-12.1 / AC-12.5 (pre-tinted fills, no backdrop blur; same opacity and contrast rules), NFR-3 (V26-99 budgets:
  mid ≥ 55 / p5 ≥ 45, low ≥ 30 / ≥ 25, desk1 ≥ 58 / ≥ 55, no frame > 100 ms, long tasks ≤ 200 / 300 / 100 ms, 20 other HVs;
  100-HV ≥ 30 / ≥ 20 and 20 KB/s kept); **added** AC-1.12 (stays in the city while a lost context is awaited, resumes with
  state), AC-2.6 (walks coalesced ≤ 5 / s, latest wins, silent), AC-9.7 (jittered backoff 1 → 2 → 3 s, ≤ 4 s), AC-9.8
  (`offline` → banner at once, no retries until `online`), AC-9.9 (hidden page keeps the city, no retries while hidden,
  reconnect at once when shown / unfrozen), AC-9.10 (one stream per page), NFR-10 (S26 ready / back / memory / context
  restore / error log); no AC removed, no renumbering. §1, US-2, US-6, §7 (chat look, wording table), §8, §10, §11 updated;
  §12 "Session 2026-12-05 (V26-99)" with measured values and known gaps. tasks.md: T036 `[x]` (code-first). test-cases.md:
  TC-084, TC-094 (no blur — Script emptied, old scripts assert `blur(…)`), TC-104 (no still mode — script kept), TC-105
  (error after retries / after 3 s) rewritten, "Chưa chạy"; new TC-109 (context restore), TC-110 (chunk retry), TC-111
  (walk coalescing, API), TC-112 – TC-115 (reconnect), TC-116 / TC-117 (perf budgets, Thủ công); summary 117 / 81 Pass /
  3 Fail / 28 Chưa chạy / 5 Thủ công. No code, QA script, steering doc or other module touched.
- Evidence: `node .sdd/scripts/sdd.mjs check 020` → 0 error(s), 0 warning(s); `node scripts/check-spec-html.mjs 020` → ✓ 105 AC,
  10 NFR; `node .sdd/scripts/sdd.mjs trace 020` → no "has no task" gap (AC-1.9 – 1.12, 2.6, 6.9, 9.7 – 9.10 without a saved
  script — expected until QA runs).
- Known budget gaps (kept as targets, spec §12): S26 cold ready 4,3 s mid / 9,1 s low (3 / 5 s); longest task 0,25 s mid /
  0,44 s low; frames > 100 ms 3 mid / 6 low; heap +4,6 MB after 3 cycles (2 MB); 100-HV frame rate not measured (TC-077).
- Next: owner re-approval (`sdd approve 020`), then `/test-module 020` — write scripts for TC-084, 094, 105, 109 – 115; run
  TC-116 / TC-117 with `node .sdd/scripts/sdd.mjs run perf`.
- Blockers / questions: none blocking. AC-2.5 / §8 mention "019 AC-11.6 cũ" (still mode) — if spec 019 renumbers or keeps
  AC-11.6 with new wording, align the reference.
- Verify with: node .sdd/scripts/sdd.mjs check 020

## Handoff 2026-12-08 — QA run 2026-12-08-1227 (/test-module 020)

- Status: 020 `implementing` (QA verdict FAIL)   Branch: feat/024-temple-prayers-and-offerings
- Done this session (QA only — no app code, spec, tasks or expectations touched): full run of 117 test cases on the
  2026-12-08 build, hermetic server port 4220, Playwright scripts direct (10 batches). 108/112 Pass, 3 Fail, 1 Bị chặn,
  5 Thủ công. Scripts updated in `testing/e2e/` (TC-006, TC-009 diagnostics, TC-055, TC-082, TC-083, TC-094, TC-106,
  TC-107, TC-109, TC-112, TC-114, helper `postAll`); the incomplete run folder `testing/runs/2026-12-05-1005/` removed.
  Report: [testing/runs/2026-12-08-1227/report.md](testing/runs/2026-12-08-1227/report.md).
- Evidence: `node .sdd/scripts/sdd.mjs trace 020` → 105 AC ✅, Gaps: None; `npx tsc -p specs/tsconfig.json` → 0 errors in
  `specs/020-online-city-chat/`.
- Next: `/module 020` — sửa TC-083 (NFR-9: bảng > 430 px cao đúng min(720, mép dưới thanh trên → 16 px trên đáy) — hiện thiếu
  12 px, `--city-panel-top` trong `apps/web/src/features/city/city.css`), TC-106 (AC-1.9: luồng thành phố trả 401 → đưa thẻ S26
  về A01 với returnTo). Spec / test case (product-analyst, chủ sản phẩm): TC-094 / AC-12.5 "viền sáng mảnh" vs viền tối của nút
  019 + AC-12.2; TC-106 bước 2 phải là "GV đặt lại mật khẩu của B (T11)" (HV không dùng được luồng quên mật khẩu). TC-114 bước 5:
  kiểm thủ công trên thiết bị thật (CDP freeze không có tác dụng ở headless).
- Blockers / questions: TC-094 needs an owner decision (edge colour). Side note: after an invitation box closes while the
  "Người chơi online" list is open, focus returns outside the list (TC-055 note).
- Verify with: node .sdd/scripts/sdd.mjs run test:modules -- 020 TC-083   (then TC-106)

## Handoff 2026-12-08 — QA chạy lại 2026-12-08-1730-rerun (/test-module 020 TC-083 TC-106)

- Status: 020 không đổi. Không sửa code, spec hay tasks.md; không đổi trạng thái module; không commit. Server hermetic riêng cổng 4230 (`LOG_LEVEL=info`), bản build sau các bản sửa (không build lại), script Playwright đã lưu (không MCP).
- Done: **TC-083 Pass** (chiều cao bảng > 430 px đúng NFR-9 ± 1 px; mọi kỳ vọng khác đạt), **TC-106 Pass** (bước 2 theo test case mới — GV đặt lại mật khẩu của B qua T11 / `POST /api/students/:id/reset-password`; B biến mất trên máy A sau 313 / 60 ms; thẻ S26 của B về A01 ở cả hai bước). Script TC-106: bước 2 viết lại theo test case, bỏ phần thử luồng quên mật khẩu A03.
  Tổng module: **110/112 E2E / API Pass, 1 Fail (TC-094 — test case / spec), 1 Bị chặn (TC-114), 5 Thủ công**. Trace: Gaps None. Báo cáo: [testing/runs/2026-12-08-1730-rerun/report.md](testing/runs/2026-12-08-1730-rerun/report.md).
- Open: TC-094 (chủ sản phẩm chọn màu viền), TC-114 bước 5 (thiết bị thật).
- Verify with: node .sdd/scripts/sdd.mjs run test:modules -- 020 TC-106

## Handoff 2026-12-08 — QA chạy lại toàn bộ 2026-12-08-1659-replay (hồi quy, /test-module 020)

- Status: 020 không đổi (`implementing`). Không sửa code, spec hay tasks.md; không commit. Server hermetic riêng cổng 4262, bản build sẵn có, script Playwright đã lưu (không MCP).
- Done: **110/112 E2E / API Pass**, 1 Fail (TC-094 — đã biết, test case / spec: viền sáng hay tối), 1 Bị chặn (TC-114 bước 5 — đã biết), 5 Thủ công. Không hồi quy do các thay đổi bản đồ S26. Script TC-067 (chờ sidebar GV) và TC-100 (chờ 1,15 s, tránh 429 giới hạn 1 tin/giây) sửa theo thời gian, kỳ vọng giữ nguyên. Trace: 105/105 AC, Gaps None. Báo cáo: [testing/runs/2026-12-08-1659-replay/report.md](testing/runs/2026-12-08-1659-replay/report.md).
- Open: TC-094 (chủ sản phẩm chọn màu viền → thay đổi spec / test case), TC-114 bước 5 (thiết bị thật).
- Next: thay đổi spec cho AC-12.5 rồi `/test-module 020 TC-094`.
- Verify with: node .sdd/scripts/sdd.mjs run test:modules -- 020 TC-094

## Handoff 2026-12-09 — QA chạy lại TC-094 theo V26-104 (2026-12-09-0549-rerun)

- Status: `clarified` (chờ duyệt lại V26-104) — không đổi trạng thái. Không sửa code, spec; không commit.
- Done: `testing/e2e/TC-094.spec.ts` sửa theo kỳ vọng mới (viền tối mảnh = màu viền "Phóng to" của 019 cho nút tròn chat và nút "Trò chuyện"
  nổi, viền sáng mảnh cho bong bóng, thêm kiểm vệt sáng `inset` mép trên; kiểm độ đục / không nhòe giữ nguyên); replay **Pass** ở 1280 × 720 và
  390 × 844 ([results.json](testing/runs/2026-12-09-0549-rerun/results.json)). Module: 111/112 E2E / API Pass, 1 Bị chặn (TC-114), 5 Thủ công.
  `sdd trace 020`: Gaps None.
- Next: chủ dự án duyệt lại spec 020 (V26-104); TC-114 vẫn Bị chặn.
- Verify with: node .sdd/scripts/sdd.mjs run test:modules -- 020 TC-094

## Handoff 2026-12-09 — V26-106 "Hồ sơ" trong thành phố (code first)

- Status: 020 không đổi trạng thái (chủ dự án: "code first, no spec approval needed"; spec V26-106 / REQ-16 do product-analyst viết song song). Không sửa spec.md / spec.html / decisions.md; không commit.
- Done: chạm chibi hoặc tên nổi của HV khác **khi ở gần (≤ 3 m)** → popup **"Hồ sơ"** (ảnh bìa, ảnh đại diện, Họ tên, "Đang học: {lớp}" / "Chưa có lớp đang học", chip "Ở gần" / "Đang bận"; không gì riêng tư) với "Trò chuyện" (luật mời như cũ; đang trò chuyện với người đó → mở thẻ chat riêng), "Chặn" / "Bỏ chặn", "Đóng" / Esc / chạm ngoài; một popup mỗi lúc; người chơi rời thành phố → đóng + toast. Ở xa → thẻ người chơi AC-3.1 như cũ. Bàn phím: nút "Hồ sơ" trong danh sách người chơi (khi ở gần). Kiểu khung tối ≈ 70 % của 023 (bo 24 px, chữ trắng, vòng focus xanh, đục 97 % khi giảm trong suốt); điện thoại = bottom sheet, desktop = góc phải trên; nút ≥ 44 px.
- API: `GET /api/city/players/:userId/profile` (HV) → `{ id, name, avatarUrl, coverUrl, classLine }` (`cityPlayerProfileSchema`, strict); 404 chung khi id sai, chính mình, người gọi hoặc người kia không có trong thành phố của workspace, khác workspace, GV. Log `city.profile.view` chỉ id. Ảnh 011: thêm cổng `PHOTO_VIEWERS` (CityHub) — HV xem được ảnh của HV khác khi cả hai đang ở thành phố.
- Files: `packages/shared/src/city-api.ts` (+test), `apps/api/src/modules/city/{city-profile.ts,city-profile.test.ts,city-hub.ts,city.controller.ts,city.module.ts}`, `apps/api/src/modules/profile/{photo-viewers.port.ts,photo.service.ts,figures.module.ts}`, `apps/web/src/features/city/{CityProfile.tsx,CityDialogs.tsx,CityLayer.tsx,city-store.ts,city.css}`; test-cases.md TC-118 … TC-125 (AC-16.1 … AC-16.8, "Chưa chạy").
- Evidence: typecheck sạch; lint "All matched files use Prettier code style!"; test "Test Files 116 passed (116) · Tests 2174 passed (2174)" (city-profile.test.ts 7 passed); build "✓ built in 2.25s"; replay script 020 đã lưu TC-013, 017, 040, 052, 053, 082, 084, 087 (cổng 4301) "8 passed (3.5m)"; tự kiểm MCP 1280 × 720 và 390 × 844 (ảnh bìa / đại diện tải được, nền rgba(…, 0.7), bo 24 px, Esc đóng + trả focus về tên nổi).
- Open: (1) Yêu cầu gốc giả định chạm ở xa = đi tới; hiện AC-3.1 + TC-013 mở thẻ người chơi ở mọi khoảng cách — giữ nguyên, AC-16.2 nên viết "ở xa = thẻ AC-3.1 như cũ". (2) Bot `bot-n` (dev/test) có thẻ chỉ tên. (3) Popup đóng sau "Chặn", giữ mở sau "Bỏ chặn". (4) QA chưa chạy TC-118 … TC-125.
- Next: spec V26-106 (REQ-16) duyệt → `/test-module 020 TC-118` … `TC-125`.
- Verify with: node .sdd/scripts/sdd.mjs run test -- apps/api/src/modules/city/city-profile.test.ts

## Handoff 2026-12-10 — QA V26-106 "Hồ sơ" (2026-12-10-1900, /test-module 020 TC-118 … TC-126)

- Status: `clarified` (chờ duyệt lại V26-106) — không đổi trạng thái. Không sửa code, spec hay tasks.md.
- Done: 9 script mới `testing/e2e/TC-118.spec.ts` … `TC-126.spec.ts` + `testing/e2e/profile-helpers.ts` (nhiều HV, mỗi HV một context), commit `49fd3050`, bản build dựng lại, server hermetic cổng 4311 (`LOG_LEVEL=info`). **7/9 Pass**, 2 Fail. Kết quả: [results.json](testing/runs/2026-12-10-1900/results.json), chi tiết trong `verification.md` (lượt 2026-12-10-1900). Module: 118/121 E2E / API Pass, 2 Fail, 1 Bị chặn (TC-114), 5 Thủ công. `sdd trace 020`: Gaps None.
- Next: `/module 020` — sửa **TC-124** (AC-16.7 bước 4: với `prefers-contrast: more` / `prefers-reduced-transparency: reduce` hộp "Hồ sơ" — và "Người chơi online" — vẫn `rgba(28, 32, 22, 0.7)`; `apps/web/src/features/city/city.css`: quy tắc thường `body:has(.city-layer) .overlay__panel:is(.city-card, .city-players, .city-invite)` ~dòng 800 đứng sau khối `@media` ~dòng 780 nên thắng). **TC-123** (AC-16.6 bước 5: hộp B mở, chạm nhân vật C → hộp B đóng, không mở hộp C — lần chạm rơi vào lớp phủ của Dialog modal): sửa mã hoặc product-analyst làm rõ AC-16.6 (hai vế "chạm ngoài chỉ đóng hộp" / "hộp mới thay hộp cũ").
- Blockers / questions: TC-123 cần quyết định nếu chủ dự án muốn giữ "chạm ngoài chỉ đóng hộp" cho cả lần chạm trúng HV khác. Quan sát: tiêu đề Họ tên của hộp dùng phông có chân (serif).
- Verify with: node .sdd/scripts/sdd.mjs run test:modules -- 020 TC-124   (rồi TC-123)

## Handoff 2026-12-10 — fix mode after QA 2026-12-10-1900 (TC-123, TC-124)

- **TC-124 (AC-16.7, also AC-12.3):** `city.css` — the `@media (prefers-reduced-transparency: reduce), (prefers-contrast: more), (forced-colors: active)` block making the dark dialogs solid stood before the plain 70 % rule of the same specificity, so the "Hồ sơ" box and "Người chơi online" stayed at 70 %; moved after it.
- **TC-123 (AC-16.6):** `CityLayer.tsx` — while a "Hồ sơ" box is open, a tap on its transparent scrim that lands on another HV's chibi (`pickOther`) opens that HV (near: the new box replaces the old; far: the player card) instead of only closing; any other tap outside still only closes the box and never walks.
- **Evidence:** lint ✓, typecheck ✓, build ✓; saved-script replays `test:modules -- 020`: TC-123 pass (×2), TC-124 pass (×2; a first replay failed "phone run 1: on the bottom edge" 3.16 px — measured while the sheet was still sliding in; then passed twice), TC-118 pass, TC-086 pass (runs `testing/runs/2026-12-10-19xx-replay`).
- **Next:** `/test-module 020 TC-123 TC-124` to record the results. Spec 020 stays `clarified` — re-approval pending.

## Handoff 2026-12-10 — QA chạy lại TC-123, TC-124 (2026-12-10-2005-rerun, /test-module 020 TC-123 TC-124)

- Status: `clarified` (chờ duyệt lại V26-106) — không đổi trạng thái. Không sửa code, spec hay tasks.md.
- Done: **TC-123 Pass** (bước 5: hộp B mở, chạm thân C → hộp của C thay hộp B, đúng 1 hộp), **TC-124 Pass** (bước 4: giảm chuyển động + `prefers-contrast: more` → nền `rgba(28, 32, 22, 0.97)` ở 1280 × 720 và 390 × 844). Commit `f854ea7b`, build 19:58, server hermetic cổng 4321, script đã lưu. Script TC-124: chờ hoạt ảnh vào của hộp kết thúc trước khi đo (lần đo 3,16 px của lượt sửa = tấm đáy còn trượt), ngưỡng không đổi; hai replay liên tiếp Pass. Module: 120/121 E2E / API Pass, 0 Fail, 1 Bị chặn (TC-114), 5 Thủ công. `sdd trace 020`: Gaps None. Kết quả: [results.json](testing/runs/2026-12-10-2005-rerun/results.json), chi tiết trong `verification.md`.
- Next: chủ dự án duyệt lại spec 020 (V26-106); TC-114 bước 5 vẫn cần thiết bị thật.
- Verify with: node .sdd/scripts/sdd.mjs run test:modules -- 020 TC-124

## Handoff 2026-12-10 — "Hồ sơ" title face (QA observation of 2026-12-10-1900)

- **Done:** `city.css` — the Họ tên title of the "Hồ sơ" box inherited the shared dialog's serif display face (`--font-display`); AC-16.7 asks for 023's mission-panel look, whose title is the sans UI face, so the box title now uses `--font-ui` (owner left the choice to the agent, 2026-12-10). No behaviour change.
- **Evidence:** lint ✓; replay `test:modules -- 020 TC-118` 1/1 Pass (`testing/runs/2026-12-10-2207-replay`). No saved script asserts fonts.
- **Next:** owner re-approves spec 020 (`sdd approve 020 --by "…"`); TC-114 still needs a real device.
