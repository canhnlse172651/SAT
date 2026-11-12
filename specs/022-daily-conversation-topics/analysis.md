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
