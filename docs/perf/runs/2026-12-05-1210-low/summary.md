# Perf run 2026-12-05-1210 · low

GPU: ANGLE (Intel, Intel(R) UHD Graphics 630 (0x00003E92) Direct3D11 vs_5_0 ps_5_0, D3D11)

| Screen | 3D ready | Longest long task | FPS (mean / p5) | Frames > 100 ms | Draws / triangles | Heap end |
|--------|----------|-------------------|-----------------|-----------------|-------------------|----------|
| S32 | 7,1 s | 0,5 s | 56,1 / 59,5 | 0 | 116 / 105k | 10,7 MB |
| S24 | 5,6 s | 0,4 s | 57,2 / 59,5 | 3 | 71 / 9k | 10 MB |
| S25 | – | 0 s | – / – | – | – / – | – |
| S27 | 3,7 s | 0,6 s | 58,3 / 59,5 | 1 | 29 / 8k | 7,3 MB |
| S23 | 3,8 s | 0,5 s | 57 / 59,5 | 0 | 63 / 6k | 9,9 MB |

## Budgets

| Screen | Metric | Value | Budget | |
|--------|--------|-------|--------|---|
| S32 | readyMs | 7105 | ≤ 3500 | WARN |
| S32 | fpsMean | 56,1 | ≥ 30 | PASS |
| S32 | fpsP5 | 59,5 | ≥ 25 | PASS |
| S32 | jank100 | 0 | ≤ 1 | PASS |
| S32 | longTaskMax | 536 | ≤ 300 | WARN |
| S24 | readyMs | 5646 | ≤ 3500 | WARN |
| S24 | fpsMean | 57,2 | ≥ 30 | PASS |
| S24 | fpsP5 | 59,5 | ≥ 25 | PASS |
| S24 | jank100 | 3 | ≤ 1 | WARN |
| S24 | longTaskMax | 383 | ≤ 300 | WARN |
| S25 | longTaskMax | 0 | ≤ 300 | PASS |
| S27 | readyMs | 3700 | ≤ 3500 | WARN |
| S27 | fpsMean | 58,3 | ≥ 30 | PASS |
| S27 | fpsP5 | 59,5 | ≥ 25 | PASS |
| S27 | jank100 | 1 | ≤ 1 | PASS |
| S27 | longTaskMax | 561 | ≤ 300 | WARN |
| S23 | readyMs | 3789 | ≤ 3500 | WARN |
| S23 | fpsMean | 57 | ≥ 30 | PASS |
| S23 | fpsP5 | 59,5 | ≥ 25 | PASS |
| S23 | jank100 | 0 | ≤ 1 | PASS |
| S23 | longTaskMax | 518 | ≤ 300 | WARN |

12 within budget, 9 WARN.
