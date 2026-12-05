# Perf harness (Giải trí)

Repeatable browser measurements of the HV screens S23 – S27, S31, S32 (Playwright + CDP, no extra dependency).
Budgets and device profiles come from `docs/perf/2026-12-04-giai-tri-performance-plan.md` (§1, §2).

```bash
node .sdd/scripts/sdd.mjs run build      # the harness serves the production build
node .sdd/scripts/sdd.mjs run perf -- --profile mid --screens S26,S31 --suite load,steady,back
```

| Option                             | Meaning                                                                                                                                                                                                                                                  |
| ---------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `--profile desk1\|desk2\|mid\|low` | 1280x800 DPR 1 / 1920x1080 DPR 2 / 390x844 DPR 3, CPU 4x, 4G fast / 360x640 DPR 2, CPU 6x, 4G slow (default `desk1`)                                                                                                                                       |
| `--screens S26,S31,…`              | any of S23 S24 S25 S26 S27 S31 S32 (default: all)                                                                                                                                                                                                        |
| `--suite …`                        | `load` cold load to 3D ready, `steady` ~25 s of interaction, `back` S26→S31→back, `leak` 3 cycles heap, `robust` context loss / chunk failure / freeze, `sse` 0/5/20 bots, `warm` cold load then a second visit in the same context (HTTP cache warm; cold vs warm table) (default `load,steady,back`). `back`, `leak`, `robust` and `sse` drive S26 / S31 / S32 themselves and ignore `--screens` |
| `--port 4230`                      | port of the hermetic server (`tests/e2e/server.mjs`: production build + in-memory MongoDB), started and stopped by the runner                                                                                                                              |
| `--strict`                         | exit 1 when any budget is WARN (default: always 0)                                                                                                                                                                                                         |

Output: `docs/perf/runs/<YYYY-MM-DD-HHmm>-<profile>/results.json` (measured values, verdicts, raw per-screen data), `summary.md`
(table like plan §2 + budget verdicts) and screenshots. Phone profiles throttle CPU and network only; the GPU is the host's.

## Budgets

`budgets.json`: `profiles.<profile>.default` applies to every screen, `profiles.<profile>.<Sxx>` overrides metric by metric; a
bound is `{ "min"?: n, "max"?: n }` (inclusive). Metrics: `readyMs` (goto to 3D-ready probe), `fpsMean`, `fpsP5` (1000 / p95
frame ms), `jank100` (frames > 100 ms in the window), `longTaskMax` (ms, load + interaction), and on S26 `backMs` (back suite),
`heapGrowthMB` (leak suite, after 3 cycles), `contextRecovered` (robust suite, S26 / S31). Only budgeted metrics are judged.
Desktop `fpsMean` is 58 (plan: 60) to tolerate rAF jitter.

## Interaction hooks

Scripts use roles / labels and the `data-*` QA hooks (`data-village`, `data-game-state`, `data-quiz-state`, `data-story`,
`data-you`, ...), which stay on under Playwright (`navigator.webdriver`, `apps/web/src/lib/qa-hooks.ts`). Readiness probes live in
`lib.mjs` (`INIT`). Pure logic (stats, budgets, summary) is in `analysis.mjs`, tested by `analysis.test.ts`
(`node .sdd/scripts/sdd.mjs run test -- --project perf`).
