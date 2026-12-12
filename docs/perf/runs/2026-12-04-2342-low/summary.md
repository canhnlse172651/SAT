# Perf run 2026-12-04-2342 · low

GPU: ANGLE (Intel, Intel(R) UHD Graphics 630 (0x00003E92) Direct3D11 vs_5_0 ps_5_0, D3D11)

| Screen | 3D ready | Longest long task | FPS (mean / p5) | Frames > 100 ms | Draws / triangles | Heap end |
|--------|----------|-------------------|-----------------|-----------------|-------------------|----------|
| S26 | 12,8 s | 5 s | 35,2 / 20 | 9 | 343 / 696k | 16,2 MB |
| S27 | 3,9 s | 1 s | 59,5 / 59,5 | 0 | 29 / 8k | 8,2 MB |
| S23 | 3,8 s | 1 s | 59,3 / 59,5 | 0 | 63 / 6k | 10,8 MB |
| S24 | 5,7 s | 0,9 s | 52,8 / 59,5 | 5 | 71 / 9k | 9,8 MB |
| S25 | 3,7 s | 1 s | 58 / 59,5 | 0 | 105 / 36k | 10,6 MB |
| S31 | 4,3 s | 1,1 s | 34 / 15 | 4 | 322 / 91k | 14 MB |
| S32 | 7,6 s | 1,7 s | 56,5 / 59,5 | 0 | 118 / 311k | 11,3 MB |

## Other suites

- **back**: `{"rows":[{"backToS26ReadyMs":5198,"longTasksMs":[248,3483,1130,77,109,127,104,75,92,73,113,84,105,85,110,86,115]},{"backToS26ReadyMs":4749,"longTasksMs":[263,3404,762,71,129,107,130,112,80,132,92,114,99,91,107]}]}`

## Budgets

| Screen | Metric | Value | Budget | |
|--------|--------|-------|--------|---|
| S26 | readyMs | 12825 | ≤ 5000 | WARN |
| S26 | fpsMean | 35,2 | ≥ 30 | PASS |
| S26 | fpsP5 | 20 | ≥ 25 | WARN |
| S26 | jank100 | 9 | ≤ 1 | WARN |
| S26 | longTaskMax | 4972 | ≤ 300 | WARN |
| S26 | backMs | 5198 | ≤ 1000 | WARN |
| S27 | readyMs | 3852 | ≤ 3500 | WARN |
| S27 | fpsMean | 59,5 | ≥ 30 | PASS |
| S27 | fpsP5 | 59,5 | ≥ 25 | PASS |
| S27 | jank100 | 0 | ≤ 1 | PASS |
| S27 | longTaskMax | 978 | ≤ 300 | WARN |
| S23 | readyMs | 3775 | ≤ 3500 | WARN |
| S23 | fpsMean | 59,3 | ≥ 30 | PASS |
| S23 | fpsP5 | 59,5 | ≥ 25 | PASS |
| S23 | jank100 | 0 | ≤ 1 | PASS |
| S23 | longTaskMax | 958 | ≤ 300 | WARN |
| S24 | readyMs | 5720 | ≤ 3500 | WARN |
| S24 | fpsMean | 52,8 | ≥ 30 | PASS |
| S24 | fpsP5 | 59,5 | ≥ 25 | PASS |
| S24 | jank100 | 5 | ≤ 1 | WARN |
| S24 | longTaskMax | 910 | ≤ 300 | WARN |
| S25 | readyMs | 3678 | ≤ 3500 | WARN |
| S25 | fpsMean | 58 | ≥ 30 | PASS |
| S25 | fpsP5 | 59,5 | ≥ 25 | PASS |
| S25 | jank100 | 0 | ≤ 1 | PASS |
| S25 | longTaskMax | 960 | ≤ 300 | WARN |
| S31 | readyMs | 4280 | ≤ 3500 | WARN |
| S31 | fpsMean | 34 | ≥ 30 | PASS |
| S31 | fpsP5 | 15 | ≥ 25 | WARN |
| S31 | jank100 | 4 | ≤ 1 | WARN |
| S31 | longTaskMax | 1060 | ≤ 300 | WARN |
| S32 | readyMs | 7579 | ≤ 3500 | WARN |
| S32 | fpsMean | 56,5 | ≥ 30 | PASS |
| S32 | fpsP5 | 59,5 | ≥ 25 | PASS |
| S32 | jank100 | 0 | ≤ 1 | PASS |
| S32 | longTaskMax | 1670 | ≤ 300 | WARN |

16 within budget, 20 WARN.
