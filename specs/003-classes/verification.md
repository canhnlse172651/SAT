# Verification — 003-classes

## QA — Playwright MCP

- **Rerun:** 2026-10-31 18:08 (VN), HEAD `71ad6eb` (app code of `d12a0d6` / 005 T064: `Pagination` keeps focus only with `keepFocus`, used by
  S11), report [testing/runs/2026-10-31-1808/report.md](testing/runs/2026-10-31-1808/report.md), results
  [results.json](testing/runs/2026-10-31-1808/results.json). TC-098 was narrowed to S11 (its S05 / S06 / T21 sentence contradicted 005 NFR-7);
  script updated in place to the changed test case. **TC-098 Pass** in the Playwright MCP browser (focus on "Trang 2", then "Trang 1", inside the
  pager); replay TC-093 … TC-098, one worker: **6/6 Pass** ([replay](testing/runs/2026-10-31-1808/replay/out.txt)). `sdd trace 003` → Gaps: None.
  Module: **94 / 94 E2E/API Pass**, 4 Thủ công; other cases keep the 16:40 result below.

**Verdict:** PASS — every E2E/API case passes on the current code, every AC is traced, manual cases have instructions.

### Previous full run

- **Run:** 2026-10-31 16:40 (VN), commit `272fdb7` (003 V24 fix `67b3566` / T062), report
  [testing/runs/2026-10-31-1640/report.md](testing/runs/2026-10-31-1640/report.md), results
  [results.json](testing/runs/2026-10-31-1640/results.json), scripts [testing/e2e/](testing/e2e/).
- **Result:** **94 / 94 E2E/API test cases Pass**, 0 Fail, 0 Bị chặn; 4 Thủ công (TC-089 … TC-092) with instructions (2026-10-26-0859 report +
  the TC-090 pager addition in the 2026-10-31-0700 report).
- **How:** TC-030, TC-053, TC-063, TC-079 (reworded to "Đã hoàn thành · 8 / 10") and the new TC-097, TC-098 walked in the Playwright MCP browser
  on the hermetic server (port 4173); scripts updated in place / written; then every saved script replayed in one invocation, one worker
  ([1705-replay](testing/runs/2026-10-31-1705-replay/output.txt) 94/95 tests); TC-036 red on a locator only (two "Thêm học viên" buttons while the
  member list loads), rerun alone Pass and 3/3 after the script waits for the list ([1725](testing/runs/2026-10-31-1725-replay-TC-036/output.txt)).
- **Lint / typecheck:** no lint error in 003 scripts; `run typecheck` exit 0.
- **Previous run:** 2026-10-31-0700 — 88/92 (wording conflict "8/10" vs "8 / 10", resolved by spec V24).
- **Traceability** — `node .sdd/scripts/sdd.mjs trace 003` ([trace.md](testing/runs/2026-10-31-1640/trace.md)): every AC / NFR traced. Output tail:

  ```
  ## Gaps

  None.
  ```

Verdict of the 16:40 run: PASS — every E2E/API case passes on the current code, every AC is traced, manual cases have instructions.
