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
