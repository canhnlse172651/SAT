# Perf run 2026-12-05-1134 · low

GPU: ANGLE (Intel, Intel(R) UHD Graphics 630 (0x00003E92) Direct3D11 vs_5_0 ps_5_0, D3D11)

| Screen | 3D ready | Longest long task | FPS (mean / p5) | Frames > 100 ms | Draws / triangles | Heap end |
|--------|----------|-------------------|-----------------|-----------------|-------------------|----------|
| S26 | 12,3 s | 0,8 s | 35,4 / 20 | 13 | 343 / 696k | 16 MB |
| S27 | 3,9 s | 0,6 s | 59,9 / 59,9 | 0 | 29 / 8k | 7,3 MB |
| S23 | 3,8 s | 0,6 s | 59,4 / 59,5 | 0 | 62 / 6k | 9,9 MB |
| S24 | 5,9 s | 0,7 s | 52,9 / 59,5 | 6 | 71 / 9k | 8,8 MB |
| S25 | 3,5 s | 0,5 s | 57,2 / 59,5 | 0 | 105 / 36k | 9,7 MB |
| S31 | 3,9 s | 1 s | 30,7 / 20 | 5 | 323 / 91k | 13,1 MB |
| S32 | 6,8 s | 1,2 s | 55,5 / 30 | 0 | 118 / 311k | 10,4 MB |

## Other suites

- **back**: `{"rows":[{"backToS26ReadyMs":498,"longTasksMs":[339,60]},{"backToS26ReadyMs":421,"longTasksMs":[287]}]}`

## Budgets

| Screen | Metric | Value | Budget | |
|--------|--------|-------|--------|---|
| S26 | readyMs | 12251 | ≤ 5000 | WARN |
| S26 | fpsMean | 35,4 | ≥ 30 | PASS |
| S26 | fpsP5 | 20 | ≥ 25 | WARN |
| S26 | jank100 | 13 | ≤ 1 | WARN |
| S26 | longTaskMax | 757 | ≤ 300 | WARN |
| S26 | backMs | 498 | ≤ 1000 | PASS |
| S27 | readyMs | 3852 | ≤ 3500 | WARN |
| S27 | fpsMean | 59,9 | ≥ 30 | PASS |
| S27 | fpsP5 | 59,9 | ≥ 25 | PASS |
| S27 | jank100 | 0 | ≤ 1 | PASS |
| S27 | longTaskMax | 572 | ≤ 300 | WARN |
| S23 | readyMs | 3782 | ≤ 3500 | WARN |
| S23 | fpsMean | 59,4 | ≥ 30 | PASS |
| S23 | fpsP5 | 59,5 | ≥ 25 | PASS |
| S23 | jank100 | 0 | ≤ 1 | PASS |
| S23 | longTaskMax | 630 | ≤ 300 | WARN |
| S24 | readyMs | 5913 | ≤ 3500 | WARN |
| S24 | fpsMean | 52,9 | ≥ 30 | PASS |
| S24 | fpsP5 | 59,5 | ≥ 25 | PASS |
| S24 | jank100 | 6 | ≤ 1 | WARN |
| S24 | longTaskMax | 686 | ≤ 300 | WARN |
| S25 | readyMs | 3519 | ≤ 3500 | WARN |
| S25 | fpsMean | 57,2 | ≥ 30 | PASS |
| S25 | fpsP5 | 59,5 | ≥ 25 | PASS |
| S25 | jank100 | 0 | ≤ 1 | PASS |
| S25 | longTaskMax | 475 | ≤ 300 | WARN |
| S31 | readyMs | 3912 | ≤ 3500 | WARN |
| S31 | fpsMean | 30,7 | ≥ 30 | PASS |
| S31 | fpsP5 | 20 | ≥ 25 | WARN |
| S31 | jank100 | 5 | ≤ 1 | WARN |
| S31 | longTaskMax | 1029 | ≤ 300 | WARN |
| S32 | readyMs | 6845 | ≤ 3500 | WARN |
| S32 | fpsMean | 55,5 | ≥ 30 | PASS |
| S32 | fpsP5 | 30 | ≥ 25 | PASS |
| S32 | jank100 | 0 | ≤ 1 | PASS |
| S32 | longTaskMax | 1181 | ≤ 300 | WARN |

17 within budget, 19 WARN.
