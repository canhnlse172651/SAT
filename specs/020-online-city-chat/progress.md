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
