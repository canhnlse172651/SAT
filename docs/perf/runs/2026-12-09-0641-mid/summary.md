# Perf run 2026-12-09-0641 · mid

GPU: ANGLE (Intel, Intel(R) UHD Graphics 630 (0x00003E92) Direct3D11 vs_5_0 ps_5_0, D3D11)

| Screen | 3D ready | Longest long task | FPS (mean / p5) | Frames > 100 ms | Draws / triangles | Heap end |
|--------|----------|-------------------|-----------------|-----------------|-------------------|----------|
| S26 | 5,7 s | 0,3 s | 58,3 / 59,5 | 2 | 128 / 402k | 13,3 MB |
| S27 | 2,9 s | 0,2 s | 60 / 59,5 | 0 | 44 / 14k | 7,3 MB |
| S23 | 2,9 s | 0,2 s | 59,8 / 59,9 | 0 | 62 / 5k | 10,4 MB |
| S24 | 3,4 s | 0,2 s | 58,5 / 59,9 | 0 | 71 / 9k | 10,1 MB |
| S25 | 3,4 s | 0,4 s | 59,6 / 59,5 | 0 | 105 / 36k | 9,8 MB |
| S31 | 5,6 s | 0,2 s | 58,9 / 59,5 | 1 | 59 / 141k | 11,4 MB |
| S32 | – | 0,3 s | – / – | – | – / – | – |

## Other suites

- **back**: `{"rows":[{"backToS26ReadyMs":269,"longTasksMs":[168]},{"backToS26ReadyMs":208,"longTasksMs":[134]}]}`

## Budgets

| Screen | Metric | Value | Budget | |
|--------|--------|-------|--------|---|
| S26 | readyMs | 5708 | ≤ 3000 | WARN |
| S26 | fpsMean | 58,3 | ≥ 55 | PASS |
| S26 | fpsP5 | 59,5 | ≥ 45 | PASS |
| S26 | jank100 | 2 | ≤ 0 | WARN |
| S26 | longTaskMax | 312 | ≤ 200 | WARN |
| S26 | backMs | 269 | ≤ 500 | PASS |
| S27 | readyMs | 2920 | ≤ 2000 | WARN |
| S27 | fpsMean | 60 | ≥ 55 | PASS |
| S27 | fpsP5 | 59,5 | ≥ 45 | PASS |
| S27 | jank100 | 0 | ≤ 0 | PASS |
| S27 | longTaskMax | 205 | ≤ 200 | WARN |
| S23 | readyMs | 2867 | ≤ 2000 | WARN |
| S23 | fpsMean | 59,8 | ≥ 55 | PASS |
| S23 | fpsP5 | 59,9 | ≥ 45 | PASS |
| S23 | jank100 | 0 | ≤ 0 | PASS |
| S23 | longTaskMax | 189 | ≤ 200 | PASS |
| S24 | readyMs | 3428 | ≤ 2000 | WARN |
| S24 | fpsMean | 58,5 | ≥ 55 | PASS |
| S24 | fpsP5 | 59,9 | ≥ 45 | PASS |
| S24 | jank100 | 0 | ≤ 0 | PASS |
| S24 | longTaskMax | 195 | ≤ 200 | PASS |
| S25 | readyMs | 3386 | ≤ 2000 | WARN |
| S25 | fpsMean | 59,6 | ≥ 55 | PASS |
| S25 | fpsP5 | 59,5 | ≥ 45 | PASS |
| S25 | jank100 | 0 | ≤ 0 | PASS |
| S25 | longTaskMax | 370 | ≤ 200 | WARN |
| S31 | readyMs | 5569 | ≤ 2000 | WARN |
| S31 | fpsMean | 58,9 | ≥ 55 | PASS |
| S31 | fpsP5 | 59,5 | ≥ 45 | PASS |
| S31 | jank100 | 1 | ≤ 0 | WARN |
| S31 | longTaskMax | 233 | ≤ 200 | WARN |
| S32 | longTaskMax | 280 | ≤ 200 | WARN |

19 within budget, 13 WARN.
