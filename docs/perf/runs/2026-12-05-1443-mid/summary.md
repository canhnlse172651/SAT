# Perf run 2026-12-05-1443 · mid

GPU: ANGLE (Intel, Intel(R) UHD Graphics 630 (0x00003E92) Direct3D11 vs_5_0 ps_5_0, D3D11)

| Screen | 3D ready | Longest long task | FPS (mean / p5) | Frames > 100 ms | Draws / triangles | Heap end |
|--------|----------|-------------------|-----------------|-----------------|-------------------|----------|
| S26 | 4,3 s | 0,2 s | 58,5 / 59,5 | 3 | 128 / 402k | 13,4 MB |
| S27 | 1,5 s | 0,2 s | 60 / 59,9 | 0 | 44 / 14k | 7,3 MB |
| S23 | 1,5 s | 0,2 s | 59,9 / 59,9 | 0 | 62 / 5k | 9,9 MB |
| S24 | 2,1 s | 0,3 s | 58,6 / 59,5 | 1 | 71 / 9k | 10,1 MB |
| S25 | 1,6 s | 0,4 s | 59,6 / 59,9 | 0 | 105 / 36k | 9,8 MB |
| S31 | 4,4 s | 0,2 s | 58,6 / 59,9 | 1 | 59 / 141k | 11,4 MB |
| S32 | 2,9 s | 0,3 s | 59,7 / 59,5 | 0 | 121 / 117k | 10,7 MB |

## Other suites

- **back**: `{"rows":[{"backToS26ReadyMs":257,"longTasksMs":[154]},{"backToS26ReadyMs":219,"longTasksMs":[147]}]}`

### Warm loads (second visit, HTTP cache warm)

| Screen | Cold ready | Warm ready | Cold KB | Warm KB | Warm requests from cache | Warm longest task |
|--------|------------|------------|---------|---------|--------------------------|-------------------|
| S26 | 4,1 s | 3,9 s | 790 | 11 | 70 / 85 | 0,3 s |
| S27 | 1,5 s | 1,2 s | 605 | 4 | 58 / 63 | 0,2 s |
| S23 | 1,5 s | 1,2 s | 605 | 4 | 58 / 63 | 0,2 s |
| S24 | 1,9 s | 1,6 s | 592 | 4 | 58 / 63 | 0,2 s |
| S25 | 2 s | 1,2 s | 632 | 4 | 57 / 62 | 0,3 s |
| S31 | 4,1 s | 3,7 s | 840 | 6 | 77 / 85 | 0,1 s |
| S32 | 2,9 s | 2,3 s | 612 | 5 | 65 / 71 | 0,3 s |

## Budgets

| Screen | Metric | Value | Budget | |
|--------|--------|-------|--------|---|
| S26 | readyMs | 4319 | ≤ 3000 | WARN |
| S26 | fpsMean | 58,5 | ≥ 55 | PASS |
| S26 | fpsP5 | 59,5 | ≥ 45 | PASS |
| S26 | jank100 | 3 | ≤ 0 | WARN |
| S26 | longTaskMax | 249 | ≤ 200 | WARN |
| S26 | backMs | 257 | ≤ 500 | PASS |
| S26 | heapGrowthMB | 4,6 | ≤ 2 | WARN |
| S26 | contextRecovered | 1 | ≥ 1 | PASS |
| S27 | readyMs | 1507 | ≤ 2000 | PASS |
| S27 | fpsMean | 60 | ≥ 55 | PASS |
| S27 | fpsP5 | 59,9 | ≥ 45 | PASS |
| S27 | jank100 | 0 | ≤ 0 | PASS |
| S27 | longTaskMax | 216 | ≤ 200 | WARN |
| S23 | readyMs | 1522 | ≤ 2000 | PASS |
| S23 | fpsMean | 59,9 | ≥ 55 | PASS |
| S23 | fpsP5 | 59,9 | ≥ 45 | PASS |
| S23 | jank100 | 0 | ≤ 0 | PASS |
| S23 | longTaskMax | 217 | ≤ 200 | WARN |
| S24 | readyMs | 2087 | ≤ 2000 | WARN |
| S24 | fpsMean | 58,6 | ≥ 55 | PASS |
| S24 | fpsP5 | 59,5 | ≥ 45 | PASS |
| S24 | jank100 | 1 | ≤ 0 | WARN |
| S24 | longTaskMax | 311 | ≤ 200 | WARN |
| S25 | readyMs | 1602 | ≤ 2000 | PASS |
| S25 | fpsMean | 59,6 | ≥ 55 | PASS |
| S25 | fpsP5 | 59,9 | ≥ 45 | PASS |
| S25 | jank100 | 0 | ≤ 0 | PASS |
| S25 | longTaskMax | 358 | ≤ 200 | WARN |
| S31 | readyMs | 4357 | ≤ 2000 | WARN |
| S31 | fpsMean | 58,6 | ≥ 55 | PASS |
| S31 | fpsP5 | 59,9 | ≥ 45 | PASS |
| S31 | jank100 | 1 | ≤ 0 | WARN |
| S31 | longTaskMax | 208 | ≤ 200 | WARN |
| S31 | contextRecovered | 1 | ≥ 1 | PASS |
| S32 | readyMs | 2910 | ≤ 2000 | WARN |
| S32 | fpsMean | 59,7 | ≥ 55 | PASS |
| S32 | fpsP5 | 59,5 | ≥ 45 | PASS |
| S32 | jank100 | 0 | ≤ 0 | PASS |
| S32 | longTaskMax | 271 | ≤ 200 | WARN |

24 within budget, 15 WARN.
