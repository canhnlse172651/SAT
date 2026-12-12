# Perf run 2026-12-09-0645 · low

GPU: ANGLE (Intel, Intel(R) UHD Graphics 630 (0x00003E92) Direct3D11 vs_5_0 ps_5_0, D3D11)

| Screen | 3D ready | Longest long task | FPS (mean / p5) | Frames > 100 ms | Draws / triangles | Heap end |
|--------|----------|-------------------|-----------------|-----------------|-------------------|----------|
| S26 | 10,8 s | 0,4 s | 51,6 / 29,9 | 5 | 116 / 374k | 13,3 MB |
| S27 | 4,8 s | 0,3 s | 59,5 / 59,5 | 0 | 29 / 8k | 7,3 MB |
| S23 | 4,7 s | 0,3 s | 58,5 / 59,5 | 1 | 65 / 6k | 10,4 MB |
| S24 | 6,6 s | 0,3 s | 54,6 / 59,5 | 3 | 71 / 9k | 10,1 MB |
| S25 | 4,8 s | 0,4 s | 56,9 / 59,5 | 0 | 105 / 36k | 9,7 MB |
| S31 | 10,9 s | 0,3 s | 51,5 / 30 | 1 | 55 / 140k | 11,3 MB |
| S32 | – | 0,5 s | – / – | – | – / – | – |

## Other suites

- **back**: `{"rows":[{"backToS26ReadyMs":435,"longTasksMs":[266,56,53]},{"backToS26ReadyMs":369,"longTasksMs":[213,52]}]}`

## Budgets

| Screen | Metric | Value | Budget | |
|--------|--------|-------|--------|---|
| S26 | readyMs | 10834 | ≤ 5000 | WARN |
| S26 | fpsMean | 51,6 | ≥ 30 | PASS |
| S26 | fpsP5 | 29,9 | ≥ 25 | PASS |
| S26 | jank100 | 5 | ≤ 1 | WARN |
| S26 | longTaskMax | 357 | ≤ 300 | WARN |
| S26 | backMs | 435 | ≤ 1000 | PASS |
| S27 | readyMs | 4832 | ≤ 3500 | WARN |
| S27 | fpsMean | 59,5 | ≥ 30 | PASS |
| S27 | fpsP5 | 59,5 | ≥ 25 | PASS |
| S27 | jank100 | 0 | ≤ 1 | PASS |
| S27 | longTaskMax | 267 | ≤ 300 | PASS |
| S23 | readyMs | 4727 | ≤ 3500 | WARN |
| S23 | fpsMean | 58,5 | ≥ 30 | PASS |
| S23 | fpsP5 | 59,5 | ≥ 25 | PASS |
| S23 | jank100 | 1 | ≤ 1 | PASS |
| S23 | longTaskMax | 292 | ≤ 300 | PASS |
| S24 | readyMs | 6593 | ≤ 3500 | WARN |
| S24 | fpsMean | 54,6 | ≥ 30 | PASS |
| S24 | fpsP5 | 59,5 | ≥ 25 | PASS |
| S24 | jank100 | 3 | ≤ 1 | WARN |
| S24 | longTaskMax | 346 | ≤ 300 | WARN |
| S25 | readyMs | 4774 | ≤ 3500 | WARN |
| S25 | fpsMean | 56,9 | ≥ 30 | PASS |
| S25 | fpsP5 | 59,5 | ≥ 25 | PASS |
| S25 | jank100 | 0 | ≤ 1 | PASS |
| S25 | longTaskMax | 434 | ≤ 300 | WARN |
| S31 | readyMs | 10915 | ≤ 3500 | WARN |
| S31 | fpsMean | 51,5 | ≥ 30 | PASS |
| S31 | fpsP5 | 30 | ≥ 25 | PASS |
| S31 | jank100 | 1 | ≤ 1 | PASS |
| S31 | longTaskMax | 260 | ≤ 300 | PASS |
| S32 | longTaskMax | 479 | ≤ 300 | WARN |

20 within budget, 12 WARN.
