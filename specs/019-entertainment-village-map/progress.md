# Progress — 019 Giải trí — bản đồ làng 3D và sảnh chờ

## Handoff 2026-11-05 — /module 019 (implementer)
- Status: 019 implementing, 14/14 tasks   Branch: develop @ 86e2dd0 (+ T014 docs commit)
- Done this session: lean plan, tasks, test-cases.md (62 TC, 54/54 AC with E2E/API), then
  - T001 (test-first) S26 `/giai-tri`, S27 `/giai-tri/:game` in area selfStudy; S22's path redirects to S26.
  - T002 (test-first) HV tab "Giải trí" right after "Tự học" with a new `map` icon; none in the GV shell.
  - T003 – T011, T013 `features/village/`: `VillagePage` (S26: bar, balance + "Lịch sử xu", loading screen, Store,
    "Sắp ra mắt" note), `village-scene.ts` (three, primitives only: ground, river with pebble banks and bridges, paths,
    instanced trees, huts, tiles, mountains, 6 buildings; orthographic camera, fit-all = zoom 1, max 3×, pan clamped to the
    village; portrait phones turn the camera 90°), `VillageMap` (floating name pills = keyboard list, arrows, drag / wheel /
    pinch / buttons, > 10 px is a drag, building tap by raycast, glow ring on hover / focus), `VillageGrid` (2D),
    `LoadingOverlay`, `village-store` (≥ 600 ms, 15 s limit, retry, focus back), `LobbyPage` (S27, A05 for other slugs),
    `RunnerLobby`, `QuizLobby`, `Figure2D`; `--village-*` tokens (test-first).
  - T012 the Store opened directly goes back to S26; S23 / S25 "Về Trò chơi" / "Thoát" reach S26 through the S22 redirect.
  - T014 DESIGN.md S26 / S27; foundation e2e tab list now has 6 tabs.
- Commits: one per task for T001, T002, T012, T014; **T003 – T011 and T013 share one commit (f897244)** — the map, the
  store, the loading screen and the lobby import each other, so they could not land separately with a green build.
- Evidence (this session):
  - `run test`: 1725 passed, 1 failed — the pre-existing `packages/shared/src/api/session.test.ts` (uncommitted work of
    another session, not touched). `run typecheck` clean; `run lint` 0 errors in apps/ packages/; `run build` ok;
    `run test:e2e` 10 passed.
  - Chromium walks on the hermetic server (scratch scripts): 30 / 30 checks at 360×640, 390×844, 1280×720, 1920×1080 —
    tab → S26 full window, title focused, "12.500 xu", 6 items in §7 order, every name inside the window, no overlap,
    clear of the bar; zoom buttons off at 1× / 3×; a drag that starts on a name pans and opens nothing; "Sắp ra mắt" line
    for 3 s; "Lịch sử xu" sheet; loading screen within ~120 ms and the lobby after ≥ 600 ms; lobby title focused, runner
    facts + settings, no shell, "Vào chơi" in view; "Quay lại bản đồ" → focus on the building; quiz lobby only "Âm
    thanh", "Vào chơi" → S25 rules 1/8, "Thoát" → S26; Store at once and back with focus; `/tu-hoc/tro-choi` → S26;
    `/giai-tri/cua-hang` → A05; direct S26 "Quay lại" → S01. No WebGL: 2D note + 6 cards, 2D figure, "3D" off and
    "Chế độ đơn giản" chosen with the 017 line. Reduced motion: `scene: still`, frames identical.
- Notes for QA (`/test-module 019`): see "Đã xây (2026-11-05)" in test-cases.md (`[data-village]`, `data-item`, 2D flags,
  radios, switches, loading `data-loading`). At 3× some names leave the window — start drags in the middle of the map.
- Next: `/test-module 019` trong phiên mới (agent QA, Playwright MCP)
- Blockers / questions:
  - AC-3.1 (S13 "Trò chơi" card → S26) waits for 012 to build S13; TC-010 should be "Bị chặn" until then.
  - Impact on 017 (recorded in spec §10 / V26-44, 017 spec not edited): S22 page is no longer shown (its `GamePage.tsx`
    is now unused but left in 017's folder for its owner); the runner's sound now starts **off** on a device where the HV
    never turned it on (019 AC-8.6 — 017 used to default on); "Vào chơi" passes the lobby's sound to `POST /api/game/runs`
    (S22 always sent `true`).
  - 018 entry ACs still name S22 (to be reworded at 018's next spec change).
- Verify with: node .sdd/scripts/sdd.mjs run test -- apps/web/src/app/routes.test.tsx apps/web/src/layouts apps/web/src/styles
