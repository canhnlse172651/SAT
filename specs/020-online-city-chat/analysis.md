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
