---
feature: 020
date: 2026-11-05
---

# Analysis — 020 Thành phố trực tuyến

Mode: lean — automated coverage check only

- `node .sdd/scripts/sdd.mjs check 020` → `✔ 020-online-city-chat [approved] — 0 error(s), 0 warning(s)`
- tasks.md: 14 tasks (2 infra, 11 REQ, 1 docs); all 74 ACs of spec.md listed in a task — checked by script.
- test-cases.md: 83 TC (74 AC + 9 NFR); every AC covered by ≥ 1 E2E or API case (74 / 74, checked by script); NFR-1 – NFR-3
  are manual (load and real devices).
- Architecture: ADR-0013 (SSE + POST, no new dependency, in-memory hub — one API process).
- Dependency note: 019 (V26-45) is built (implementing, awaiting QA); 011 spec wording about who sees a figure is behind (020 §10).

**Verdict:** PASS

## Re-check 2026-11-05 (V26-48 — glass chat panels, the larger map)

- `node .sdd/scripts/sdd.mjs check 020` → `✔ 020-online-city-chat [approved] — 0 error(s), 0 warning(s)`
- tasks.md: + T015 – T018 (1 infra, 2 REQ / NFR, 1 docs); all 78 ACs of spec.md listed in a task — checked by script.
- test-cases.md: 87 TC (78 AC + 9 NFR); every AC covered by ≥ 1 E2E or API case (78 / 78, checked by script); TC-077 (NFR-3) and
  TC-082 (NFR-8) reworded; TC-084 – TC-087 new (REQ-12).
- Dependency: 019 V26-48 (shared walk surface) is built in the same session, before T017.

**Verdict:** PASS

## Re-check 2026-11-06 (V26-49 — chat behind round icons, taller panels, water drops)

- `node .sdd/scripts/sdd.mjs check 020` → `✔ 020-online-city-chat [approved] — 0 error(s), 0 warning(s)`
- tasks.md: + T019 – T022 (1 infra, 2 REQ, 1 docs); T017 tagged `[infra]` (it lists only NFR-3 / NFR-5); all 85 ACs of spec.md
  listed in a task — checked by script.
- test-cases.md: 94 TC (85 AC + 9 NFR); every AC covered by ≥ 1 E2E or API case (85 / 85, checked by script); TC-018, 019, 023,
  046, 071, 073, 075, 077, 082 – 086 reworded to the V26-49 ACs; TC-088 – TC-094 new (AC-4.11, AC-4.12, AC-7.9 – AC-7.12,
  AC-12.5).
- Dependency: 019 V26-49 (menu above the chat panels, the map no longer shrinks for a panel) is built in the same session.

**Verdict:** PASS

## Re-check 2026-11-06 (V26-51 — chat panel like the owner's picture: dark panel, tabs, letter avatars, green own bubbles)

- `node .sdd/scripts/sdd.mjs check 020` → `✔ 020-online-city-chat [approved] — 0 error(s), 0 warning(s)`
- tasks.md: + T025 – T028 (1 infra, 2 REQ, 1 docs); all 94 ACs of spec.md listed in a task — checked by script.
- test-cases.md: 103 TC (94 AC + 9 NFR); every AC covered by ≥ 1 E2E or API case (94 / 94, checked by script); TC-018, 020,
  023, 042, 043, 046, 047, 071, 082 – 086, 088 – 094 reworded to the V26-51 ACs; TC-095 – TC-103 new (AC-12.6, AC-13.1 –
  AC-13.8).
- 019 unchanged: its map buttons and "Chỉ đường" menu keep the light water drops that 020's floats (round chat buttons,
  floating "Trò chuyện", speech bubbles) still share (020 AC-12.5).

**Verdict:** PASS

## Re-check 2026-11-06 (V26-52 — lighter chat frames with a light blur)

- `node .sdd/scripts/sdd.mjs check 020` → `✔ 020-online-city-chat [approved] — 0 error(s), 0 warning(s)`
- tasks.md: + T029 – T031 (1 infra, 1 REQ, 1 docs); all 94 ACs of spec.md listed in a task — checked by script.
- test-cases.md: 103 TC (94 AC + 9 NFR), every AC covered by ≥ 1 E2E or API case (94 / 94); TC-084, TC-085 reworded to the
  V26-52 AC-12.1 (0,65 – 0,75, blur 2 – 6 px, map recognisable).

**Verdict:** PASS
