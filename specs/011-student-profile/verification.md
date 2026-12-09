# Verification — 011-student-profile

## QA — Playwright MCP

- **Full run:** 2026-12-09 15:45 (VN), HEAD `8babd136`, report [testing/runs/2026-12-09-1545/report.md](testing/runs/2026-12-09-1545/report.md),
  results [results.json](testing/runs/2026-12-09-1545/results.json). 89 cases: **71 / 86 E2E/API Pass**, 10 Fail, 5 Bị chặn, 3 Thủ công
  (TC-051 – TC-053, instructions in test-cases.md). Every case has a saved script in `testing/e2e/`.
- `node .sdd/scripts/sdd.mjs trace 011`: every AC of spec.md traced to a saved script; one gap line — `apps/web/src/styles/tokens.test.ts`
  cites 011:AC-16.5, which is no longer in spec.md (foundation test token to fix).

**Verdict:** FAIL
- App defects: TC-002 (S10 class links 23 px high), TC-003 (class line "+2 lớp" cut), TC-011 (eye buttons ignore a tap / click — pressed
  transform), TC-056 (Back after "Mặc trong Nhân vật của tôi" goes to S24), TC-064 (box buttons < 44 px).
- To decide: TC-020 (which image rule wins when both are broken).
- Test cases to update (pre-V26-33 wording / logic): TC-042, TC-054, TC-070, TC-073.
- Bị chặn: TC-039, TC-048, TC-074, TC-078, TC-085 — server-log steps need an info-level log file on the QA server.
