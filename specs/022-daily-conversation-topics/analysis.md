---
feature: 022
date: 2026-11-12
---

# Analysis — 022 Giao tiếp hằng ngày

Mode: lean — automated coverage check only

- `node .sdd/scripts/sdd.mjs check 022` → `✔ 022-daily-conversation-topics [approved] — 0 error(s), 0 warning(s)`
- tasks.md: 15 tasks (2 infra, 13 REQ — one per REQ); all 72 ACs of spec.md (AC-1.1 … AC-13.6) listed in a task — checked by script.
- test-cases.md: 84 TC (80 E2E / API, 4 Thủ công: HSK review, real devices, logs, owner content approval), every AC covered
  with ≥ 1 E2E or API case (72 / 72, checked by script), NFR-1 … NFR-10 covered.
- Note for the reviewer: the topic buildings face the street like every 019 building (the camera sees only +z fronts on
  every width), so "Phố giao tiếp" is the north side of street z = 20, both ways from the x = 0 crossing — the street's point
  nearest the park, where the signboard stands (plan).

**Verdict:** PASS

## V26-55 re-plan (2026-11-12)

Mode: lean — automated coverage check only

- `node .sdd/scripts/sdd.mjs check 022` → `✔ 022-daily-conversation-topics [approved] — 0 error(s), 0 warning(s)`
- tasks.md: 27 tasks — T016 – T027 added (2 infra, 10 REQ / amended-REQ tasks); all 116 ACs of spec.md (AC-1.1 … AC-21.5)
  listed in a task, the amended ACs again in the V26-55 task that rebuilds them — checked by script.
- test-cases.md: 145 TC (140 E2E / API, 5 Thủ công), every AC covered with ≥ 1 E2E or API case (116 / 116, checked by
  script), NFR-1 … NFR-14 covered. S29 / S30 cases moved from Nhà hàng to Khách sạn (Nhà hàng now opens S31); the
  reference-script cases (TC-060, TC-061) read stage 1 on S31.
- Note for the reviewer: S31's path is `/giai-tri/nha-hang` (outside the `:topic/:situation` pattern of S30); the old S29 /
  S30 paths of Nhà hàng redirect to it (AC-14.2).

**Verdict:** PASS

## V26-57 re-plan (2026-11-18)

Mode: lean — automated coverage check only

- `node .sdd/scripts/sdd.mjs check 022` → 0 errors (run after the plan / tasks / test-cases update, see below).
- tasks.md: T028 – T033 added; AC-22.1 – 22.6, AC-23.1 – 23.8, AC-24.1 – 24.4 and the amended AC-2.1 – 2.6, 2.8 each
  appear in a V26-57 task (T028 – T032); the 116 ACs of V26-55 keep their tasks T001 – T027.
- test-cases.md: 174 TC (166 E2E / API, 8 manual); every one of the 134 ACs has ≥ 1 E2E or API case — the 18 new ACs in
  TC-146 – TC-167, the amended AC-2.1 – 2.8 in the updated TC-007 – TC-014 (+ TC-146 – TC-148); NFR-9, NFR-10 updated,
  NFR-15 – NFR-17 in TC-168 – TC-173 (checked by grep over the `- AC-` lines of spec.md).

**Verdict:** PASS

## V26-58 re-plan (2026-11-26)

Mode: lean — automated coverage check only

- `node .sdd/scripts/sdd.mjs check 022` → `✔ 022-daily-conversation-topics [approved] — 0 error(s), 0 warning(s)`
- tasks.md: T034 – T041 added; REQ-25 (AC-25.1 – 25.5), REQ-26 (AC-26.1 – 26.5), the new AC-11.9 / 11.10 and every amended
  AC of V26-58 (AC-1.1, 1.3, 1.6, 2.2 – 2.5, 2.7, 3.1 – 3.6, 4.1 – 4.3, 5.1, 5.2, 5.4, 9.1 – 9.3, 9.5, 10.1 – 10.5,
  11.1 – 11.4, 13.1 – 13.3, 13.5, 13.6, 22.5, 23.2, 23.5, 23.8, 24.2) appear in a V26-58 task.
- test-cases.md: 191 TC (182 E2E / API, 9 Thủ công); every one of the 146 ACs has ≥ 1 E2E or API case (checked by script
  over the `- AC-` lines of spec.md); the 62 rows of amended ACs rewritten for S30 (no S29 screen), TC-175 – TC-191 new
  (REQ-25, REQ-26, AC-11.9, AC-11.10, NFR-18, AC-3.1 forwarding).
- Note for the reviewer: S30's path is now `/giai-tri/giao-tiep/:topic` (the old S29 path), the S29 id names the forwarder
  of old situation links `/giai-tri/giao-tiep/:topic/:situation` (plan §V26-58).

**Verdict:** PASS
