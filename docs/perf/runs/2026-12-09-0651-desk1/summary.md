# Perf run 2026-12-09-0651 · desk1

GPU: ANGLE (Intel, Intel(R) UHD Graphics 630 (0x00003E92) Direct3D11 vs_5_0 ps_5_0, D3D11)

| Screen | 3D ready | Longest long task | FPS (mean / p5) | Frames > 100 ms | Draws / triangles | Heap end |
|--------|----------|-------------------|-----------------|-----------------|-------------------|----------|
| S26 | 3,1 s | 0,3 s | 59,9 / 59,9 | 0 | 129 / 387k | 12,8 MB |
| S27 | 1,7 s | 0,1 s | 60 / 59,9 | 0 | 44 / 14k | 7,3 MB |
| S23 | 1,7 s | 0 s | 60 / 59,9 | 0 | 64 / 6k | 10,5 MB |
| S24 | 2,1 s | 0,1 s | 60 / 59,9 | 0 | 71 / 9k | 10 MB |
| S25 | 1,7 s | 0,1 s | 60 / 59,9 | 0 | 125 / 40k | 9,8 MB |
| S31 | 2,6 s | 0,1 s | 60 / 59,9 | 0 | 62 / 126k | 11,2 MB |
| S32 | – | 0,1 s | – / – | – | – / – | – |

## Other suites

- **back**: `{"rows":[{"backToS26ReadyMs":170,"longTasksMs":[]},{"backToS26ReadyMs":158,"longTasksMs":[]}]}`

## Budgets

| Screen | Metric | Value | Budget | |
|--------|--------|-------|--------|---|
| S26 | readyMs | 3142 | ≤ 1500 | WARN |
| S26 | fpsMean | 59,9 | ≥ 58 | PASS |
| S26 | fpsP5 | 59,9 | ≥ 55 | PASS |
| S26 | jank100 | 0 | ≤ 0 | PASS |
| S26 | longTaskMax | 291 | ≤ 100 | WARN |
| S26 | backMs | 170 | ≤ 300 | PASS |
| S27 | readyMs | 1723 | ≤ 1000 | WARN |
| S27 | fpsMean | 60 | ≥ 58 | PASS |
| S27 | fpsP5 | 59,9 | ≥ 55 | PASS |
| S27 | jank100 | 0 | ≤ 0 | PASS |
| S27 | longTaskMax | 84 | ≤ 100 | PASS |
| S23 | readyMs | 1655 | ≤ 1000 | WARN |
| S23 | fpsMean | 60 | ≥ 58 | PASS |
| S23 | fpsP5 | 59,9 | ≥ 55 | PASS |
| S23 | jank100 | 0 | ≤ 0 | PASS |
| S23 | longTaskMax | 0 | ≤ 100 | PASS |
| S24 | readyMs | 2111 | ≤ 1000 | WARN |
| S24 | fpsMean | 60 | ≥ 58 | PASS |
| S24 | fpsP5 | 59,9 | ≥ 55 | PASS |
| S24 | jank100 | 0 | ≤ 0 | PASS |
| S24 | longTaskMax | 88 | ≤ 100 | PASS |
| S25 | readyMs | 1715 | ≤ 1000 | WARN |
| S25 | fpsMean | 60 | ≥ 58 | PASS |
| S25 | fpsP5 | 59,9 | ≥ 55 | PASS |
| S25 | jank100 | 0 | ≤ 0 | PASS |
| S25 | longTaskMax | 73 | ≤ 100 | PASS |
| S31 | readyMs | 2569 | ≤ 1000 | WARN |
| S31 | fpsMean | 60 | ≥ 58 | PASS |
| S31 | fpsP5 | 59,9 | ≥ 55 | PASS |
| S31 | jank100 | 0 | ≤ 0 | PASS |
| S31 | longTaskMax | 95 | ≤ 100 | PASS |
| S32 | longTaskMax | 75 | ≤ 100 | PASS |

25 within budget, 7 WARN.
