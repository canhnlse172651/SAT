# Perf run 2026-12-05-1322 · low

GPU: ANGLE (Intel, Intel(R) UHD Graphics 630 (0x00003E92) Direct3D11 vs_5_0 ps_5_0, D3D11)

| Screen | 3D ready | Longest long task | FPS (mean / p5) | Frames > 100 ms | Draws / triangles | Heap end |
|--------|----------|-------------------|-----------------|-----------------|-------------------|----------|
| S26 | 11,3 s | 0,9 s | 52,9 / 30 | 6 | 117 / 374k | 15,1 MB |
| S27 | 3,9 s | 0,6 s | 58 / 59,5 | 1 | 29 / 8k | 7,3 MB |
| S23 | 3,6 s | 0,6 s | 59,1 / 59,5 | 0 | 66 / 6k | 9,9 MB |
| S24 | 5,6 s | 0,5 s | 54,9 / 59,5 | 2 | 71 / 9k | 10 MB |
| S25 | 3,7 s | 0,5 s | 58,3 / 59,5 | 0 | 105 / 36k | 9,8 MB |
| S31 | 4,1 s | 0,6 s | 42,5 / 20 | 15 | 55 / 140k | 11,3 MB |
| S32 | 7 s | 0,7 s | 56,7 / 59,5 | 0 | 117 / 105k | 10,6 MB |

## Other suites

- **back**: `{"rows":[{"backToS26ReadyMs":391,"longTasksMs":[285]},{"backToS26ReadyMs":340,"longTasksMs":[241]}]}`

## Budgets

| Screen | Metric | Value | Budget | |
|--------|--------|-------|--------|---|
| S26 | readyMs | 11328 | ≤ 5000 | WARN |
| S26 | fpsMean | 52,9 | ≥ 30 | PASS |
| S26 | fpsP5 | 30 | ≥ 25 | PASS |
| S26 | jank100 | 6 | ≤ 1 | WARN |
| S26 | longTaskMax | 908 | ≤ 300 | WARN |
| S26 | backMs | 391 | ≤ 1000 | PASS |
| S27 | readyMs | 3878 | ≤ 3500 | WARN |
| S27 | fpsMean | 58 | ≥ 30 | PASS |
| S27 | fpsP5 | 59,5 | ≥ 25 | PASS |
| S27 | jank100 | 1 | ≤ 1 | PASS |
| S27 | longTaskMax | 649 | ≤ 300 | WARN |
| S23 | readyMs | 3620 | ≤ 3500 | WARN |
| S23 | fpsMean | 59,1 | ≥ 30 | PASS |
| S23 | fpsP5 | 59,5 | ≥ 25 | PASS |
| S23 | jank100 | 0 | ≤ 1 | PASS |
| S23 | longTaskMax | 560 | ≤ 300 | WARN |
| S24 | readyMs | 5617 | ≤ 3500 | WARN |
| S24 | fpsMean | 54,9 | ≥ 30 | PASS |
| S24 | fpsP5 | 59,5 | ≥ 25 | PASS |
| S24 | jank100 | 2 | ≤ 1 | WARN |
| S24 | longTaskMax | 452 | ≤ 300 | WARN |
| S25 | readyMs | 3736 | ≤ 3500 | WARN |
| S25 | fpsMean | 58,3 | ≥ 30 | PASS |
| S25 | fpsP5 | 59,5 | ≥ 25 | PASS |
| S25 | jank100 | 0 | ≤ 1 | PASS |
| S25 | longTaskMax | 540 | ≤ 300 | WARN |
| S31 | readyMs | 4113 | ≤ 3500 | WARN |
| S31 | fpsMean | 42,5 | ≥ 30 | PASS |
| S31 | fpsP5 | 20 | ≥ 25 | WARN |
| S31 | jank100 | 15 | ≤ 1 | WARN |
| S31 | longTaskMax | 550 | ≤ 300 | WARN |
| S32 | readyMs | 7042 | ≤ 3500 | WARN |
| S32 | fpsMean | 56,7 | ≥ 30 | PASS |
| S32 | fpsP5 | 59,5 | ≥ 25 | PASS |
| S32 | jank100 | 0 | ≤ 1 | PASS |
| S32 | longTaskMax | 700 | ≤ 300 | WARN |

18 within budget, 18 WARN.
