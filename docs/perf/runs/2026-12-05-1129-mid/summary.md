# Perf run 2026-12-05-1129 · mid

GPU: ANGLE (Intel, Intel(R) UHD Graphics 630 (0x00003E92) Direct3D11 vs_5_0 ps_5_0, D3D11)

| Screen | 3D ready | Longest long task | FPS (mean / p5) | Frames > 100 ms | Draws / triangles | Heap end |
|--------|----------|-------------------|-----------------|-----------------|-------------------|----------|
| S26 | 5,9 s | 0,6 s | 54,5 / 30 | 3 | 350 / 697k | 15,9 MB |
| S27 | 1,6 s | 0,4 s | 60 / 59,9 | 0 | 44 / 14k | 7,3 MB |
| S23 | 1,9 s | 0,3 s | 60 / 59,9 | 0 | 62 / 5k | 9,9 MB |
| S24 | 2,3 s | 0,4 s | 56,1 / 59,9 | 5 | 71 / 9k | 8,8 MB |
| S25 | 2,2 s | 0,6 s | 59,9 / 59,5 | 0 | 105 / 36k | 9,7 MB |
| S31 | 1,8 s | 0,6 s | 51 / 29,9 | 2 | 410 / 104k | 13,4 MB |
| S32 | 3,1 s | 0,8 s | 59,2 / 59,5 | 1 | 120 / 284k | 10,5 MB |

## Other suites

- **back**: `{"rows":[{"backToS26ReadyMs":265,"longTasksMs":[182]},{"backToS26ReadyMs":198,"longTasksMs":[131]}]}`

## Budgets

| Screen | Metric | Value | Budget | |
|--------|--------|-------|--------|---|
| S26 | readyMs | 5887 | ≤ 3000 | WARN |
| S26 | fpsMean | 54,5 | ≥ 55 | WARN |
| S26 | fpsP5 | 30 | ≥ 45 | WARN |
| S26 | jank100 | 3 | ≤ 0 | WARN |
| S26 | longTaskMax | 570 | ≤ 200 | WARN |
| S26 | backMs | 265 | ≤ 500 | PASS |
| S26 | heapGrowthMB | 3,5 | ≤ 2 | WARN |
| S27 | readyMs | 1649 | ≤ 2000 | PASS |
| S27 | fpsMean | 60 | ≥ 55 | PASS |
| S27 | fpsP5 | 59,9 | ≥ 45 | PASS |
| S27 | jank100 | 0 | ≤ 0 | PASS |
| S27 | longTaskMax | 356 | ≤ 200 | WARN |
| S23 | readyMs | 1850 | ≤ 2000 | PASS |
| S23 | fpsMean | 60 | ≥ 55 | PASS |
| S23 | fpsP5 | 59,9 | ≥ 45 | PASS |
| S23 | jank100 | 0 | ≤ 0 | PASS |
| S23 | longTaskMax | 300 | ≤ 200 | WARN |
| S24 | readyMs | 2254 | ≤ 2000 | WARN |
| S24 | fpsMean | 56,1 | ≥ 55 | PASS |
| S24 | fpsP5 | 59,9 | ≥ 45 | PASS |
| S24 | jank100 | 5 | ≤ 0 | WARN |
| S24 | longTaskMax | 415 | ≤ 200 | WARN |
| S25 | readyMs | 2164 | ≤ 2000 | WARN |
| S25 | fpsMean | 59,9 | ≥ 55 | PASS |
| S25 | fpsP5 | 59,5 | ≥ 45 | PASS |
| S25 | jank100 | 0 | ≤ 0 | PASS |
| S25 | longTaskMax | 602 | ≤ 200 | WARN |
| S31 | readyMs | 1801 | ≤ 2000 | PASS |
| S31 | fpsMean | 51 | ≥ 55 | WARN |
| S31 | fpsP5 | 29,9 | ≥ 45 | WARN |
| S31 | jank100 | 2 | ≤ 0 | WARN |
| S31 | longTaskMax | 599 | ≤ 200 | WARN |
| S32 | readyMs | 3053 | ≤ 2000 | WARN |
| S32 | fpsMean | 59,2 | ≥ 55 | PASS |
| S32 | fpsP5 | 59,5 | ≥ 45 | PASS |
| S32 | jank100 | 1 | ≤ 0 | WARN |
| S32 | longTaskMax | 830 | ≤ 200 | WARN |

17 within budget, 20 WARN.
