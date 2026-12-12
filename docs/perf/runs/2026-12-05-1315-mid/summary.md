# Perf run 2026-12-05-1315 · mid

GPU: ANGLE (Intel, Intel(R) UHD Graphics 630 (0x00003E92) Direct3D11 vs_5_0 ps_5_0, D3D11)

| Screen | 3D ready | Longest long task | FPS (mean / p5) | Frames > 100 ms | Draws / triangles | Heap end |
|--------|----------|-------------------|-----------------|-----------------|-------------------|----------|
| S26 | 5,7 s | 0,5 s | 58,6 / 59,5 | 3 | 128 / 402k | 15,1 MB |
| S27 | 1,6 s | 0,3 s | 59,8 / 59,5 | 0 | 29 / 8k | 7,3 MB |
| S23 | 1,6 s | 0,3 s | 59,9 / 59,9 | 0 | 62 / 5k | 9,9 MB |
| S24 | 2,1 s | 0,3 s | 58,1 / 59,5 | 1 | 71 / 9k | 10 MB |
| S25 | 1,6 s | 0,4 s | 59,8 / 59,9 | 0 | 105 / 36k | 9,7 MB |
| S31 | 1,9 s | 0,3 s | 57,7 / 59,5 | 1 | 59 / 141k | 11,2 MB |
| S32 | 2,8 s | 0,3 s | 59,6 / 59,5 | 0 | 121 / 117k | 10,7 MB |

## Other suites

- **back**: `{"rows":[{"backToS26ReadyMs":247,"longTasksMs":[171]},{"backToS26ReadyMs":199,"longTasksMs":[143]}]}`

## Budgets

| Screen | Metric | Value | Budget | |
|--------|--------|-------|--------|---|
| S26 | readyMs | 5680 | ≤ 3000 | WARN |
| S26 | fpsMean | 58,6 | ≥ 55 | PASS |
| S26 | fpsP5 | 59,5 | ≥ 45 | PASS |
| S26 | jank100 | 3 | ≤ 0 | WARN |
| S26 | longTaskMax | 483 | ≤ 200 | WARN |
| S26 | backMs | 247 | ≤ 500 | PASS |
| S26 | heapGrowthMB | 4,3 | ≤ 2 | WARN |
| S26 | contextRecovered | 1 | ≥ 1 | PASS |
| S27 | readyMs | 1634 | ≤ 2000 | PASS |
| S27 | fpsMean | 59,8 | ≥ 55 | PASS |
| S27 | fpsP5 | 59,5 | ≥ 45 | PASS |
| S27 | jank100 | 0 | ≤ 0 | PASS |
| S27 | longTaskMax | 299 | ≤ 200 | WARN |
| S23 | readyMs | 1554 | ≤ 2000 | PASS |
| S23 | fpsMean | 59,9 | ≥ 55 | PASS |
| S23 | fpsP5 | 59,9 | ≥ 45 | PASS |
| S23 | jank100 | 0 | ≤ 0 | PASS |
| S23 | longTaskMax | 312 | ≤ 200 | WARN |
| S24 | readyMs | 2104 | ≤ 2000 | WARN |
| S24 | fpsMean | 58,1 | ≥ 55 | PASS |
| S24 | fpsP5 | 59,5 | ≥ 45 | PASS |
| S24 | jank100 | 1 | ≤ 0 | WARN |
| S24 | longTaskMax | 250 | ≤ 200 | WARN |
| S25 | readyMs | 1556 | ≤ 2000 | PASS |
| S25 | fpsMean | 59,8 | ≥ 55 | PASS |
| S25 | fpsP5 | 59,9 | ≥ 45 | PASS |
| S25 | jank100 | 0 | ≤ 0 | PASS |
| S25 | longTaskMax | 366 | ≤ 200 | WARN |
| S31 | readyMs | 1858 | ≤ 2000 | PASS |
| S31 | fpsMean | 57,7 | ≥ 55 | PASS |
| S31 | fpsP5 | 59,5 | ≥ 45 | PASS |
| S31 | jank100 | 1 | ≤ 0 | WARN |
| S31 | longTaskMax | 272 | ≤ 200 | WARN |
| S31 | contextRecovered | 1 | ≥ 1 | PASS |
| S32 | readyMs | 2830 | ≤ 2000 | WARN |
| S32 | fpsMean | 59,6 | ≥ 55 | PASS |
| S32 | fpsP5 | 59,5 | ≥ 45 | PASS |
| S32 | jank100 | 0 | ≤ 0 | PASS |
| S32 | longTaskMax | 319 | ≤ 200 | WARN |

25 within budget, 14 WARN.
