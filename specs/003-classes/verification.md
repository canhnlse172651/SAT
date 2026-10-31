# Verification — 003-classes

## QA — Playwright MCP

- **Run:** 2026-10-31 07:00 (VN), commit `a70a142` (V23 UI: `f3d72dd`, `172c956`), report
  [testing/runs/2026-10-31-0700/report.md](testing/runs/2026-10-31-0700/report.md), results
  [results.json](testing/runs/2026-10-31-0700/results.json), scripts [testing/e2e/](testing/e2e/).
- **Result:** **88 / 92 E2E/API test cases Pass**, **4 Fail** (TC-030, TC-053, TC-063, TC-079), 0 Bị chặn; 4 Thủ công (TC-089 … TC-092) with
  instructions (2026-10-26-0859 report + the TC-090 pager addition in this report).
- **How:** TC-060 and the new TC-093 … TC-096 (V23: S03 lesson page with TOC, S11 sets 10 per page) walked in the Playwright MCP browser on
  the hermetic server (port 4173), saved as scripts; then every saved script replayed in one invocation, one worker; each failure rerun
  alone. Locator-only script updates: TC-043 (S09 link `?lop=`), TC-046 (real S07), TC-086 (real S05).
- **Failures (one cause, cross-module wording conflict):** S11 shows "Đã hoàn thành · 8 / 10" (005 AC-17.5 "<đạt> / <tổng>", commit
  `e179679`); 003 AC-19.3 and TC-063 / TC-079 (and the scripts of TC-030 / TC-053) expect "Đã hoàn thành · {điểm}/{điểm tối đa}" = "8/10".
  Needs a spec decision (re-word 003 AC-19.3) or an app change back to "8/10".
- **Previous run:** 2026-10-26-0859 — 88/88 Pass (before V23 and before `e179679`).
- **Traceability** — `node .sdd/scripts/sdd.mjs trace 003`: every AC traced (AC-19.5 → TC-063, TC-093; AC-19.10 → TC-094; AC-19.11 →
  TC-095). Output tail:

  ```
  ## Gaps

  None.
  ```

**Verdict:** FAIL — TC-030, TC-053, TC-063, TC-079 fail on the "Đã hoàn thành · {điểm}/{điểm tối đa}" wording (003 AC-19.3 vs 005 AC-17.5);
every other E2E/API case passes, every AC is traced, manual cases have instructions.
