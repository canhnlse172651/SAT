# Perf run 2026-12-04-2338 · mid

GPU: ANGLE (Intel, Intel(R) UHD Graphics 630 (0x00003E92) Direct3D11 vs_5_0 ps_5_0, D3D11)

| Screen | 3D ready | Longest long task | FPS (mean / p5) | Frames > 100 ms | Draws / triangles | Heap end |
|--------|----------|-------------------|-----------------|-----------------|-------------------|----------|
| S26 | 6,7 s | 2,8 s | 54,5 / 30 | 4 | 349 / 697k | 16,2 MB |
| S27 | 1,9 s | 0,5 s | 60 / 59,9 | 0 | 29 / 8k | 8,2 MB |
| S23 | 1,8 s | 0,5 s | 59,9 / 59,9 | 0 | 62 / 5k | 10,8 MB |
| S24 | 2,3 s | 0,5 s | 56 / 59,9 | 5 | 71 / 9k | 9,8 MB |
| S25 | 2,4 s | 0,6 s | 59,9 / 59,9 | 0 | 105 / 36k | 10,6 MB |
| S31 | 2 s | 0,5 s | 51,4 / 30 | 2 | 408 / 104k | 14,3 MB |
| S32 | 3,5 s | 1 s | 59,6 / 59,9 | 0 | 119 / 284k | 11,4 MB |

## Other suites

- **back**: `{"rows":[{"backToS26ReadyMs":3036,"longTasksMs":[153,2113,488,92,96,110,87,84,107,106,102,104]},{"backToS26ReadyMs":2574,"longTasksMs":[147,1815,472,104,83,110,81,112,125,67,82,129]}]}`

## Budgets

| Screen | Metric | Value | Budget | |
|--------|--------|-------|--------|---|
| S26 | readyMs | 6733 | ≤ 3000 | WARN |
| S26 | fpsMean | 54,5 | ≥ 55 | WARN |
| S26 | fpsP5 | 30 | ≥ 45 | WARN |
| S26 | jank100 | 4 | ≤ 0 | WARN |
| S26 | longTaskMax | 2839 | ≤ 200 | WARN |
| S26 | backMs | 3036 | ≤ 500 | WARN |
| S27 | readyMs | 1913 | ≤ 2000 | PASS |
| S27 | fpsMean | 60 | ≥ 55 | PASS |
| S27 | fpsP5 | 59,9 | ≥ 45 | PASS |
| S27 | jank100 | 0 | ≤ 0 | PASS |
| S27 | longTaskMax | 549 | ≤ 200 | WARN |
| S23 | readyMs | 1773 | ≤ 2000 | PASS |
| S23 | fpsMean | 59,9 | ≥ 55 | PASS |
| S23 | fpsP5 | 59,9 | ≥ 45 | PASS |
| S23 | jank100 | 0 | ≤ 0 | PASS |
| S23 | longTaskMax | 479 | ≤ 200 | WARN |
| S24 | readyMs | 2313 | ≤ 2000 | WARN |
| S24 | fpsMean | 56 | ≥ 55 | PASS |
| S24 | fpsP5 | 59,9 | ≥ 45 | PASS |
| S24 | jank100 | 5 | ≤ 0 | WARN |
| S24 | longTaskMax | 491 | ≤ 200 | WARN |
| S25 | readyMs | 2423 | ≤ 2000 | WARN |
| S25 | fpsMean | 59,9 | ≥ 55 | PASS |
| S25 | fpsP5 | 59,9 | ≥ 45 | PASS |
| S25 | jank100 | 0 | ≤ 0 | PASS |
| S25 | longTaskMax | 575 | ≤ 200 | WARN |
| S31 | readyMs | 1986 | ≤ 2000 | PASS |
| S31 | fpsMean | 51,4 | ≥ 55 | WARN |
| S31 | fpsP5 | 30 | ≥ 45 | WARN |
| S31 | jank100 | 2 | ≤ 0 | WARN |
| S31 | longTaskMax | 544 | ≤ 200 | WARN |
| S32 | readyMs | 3534 | ≤ 2000 | WARN |
| S32 | fpsMean | 59,6 | ≥ 55 | PASS |
| S32 | fpsP5 | 59,9 | ≥ 45 | PASS |
| S32 | jank100 | 0 | ≤ 0 | PASS |
| S32 | longTaskMax | 952 | ≤ 200 | WARN |

17 within budget, 19 WARN.
