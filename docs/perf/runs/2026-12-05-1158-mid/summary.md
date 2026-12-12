# Perf run 2026-12-05-1158 · mid

GPU: ANGLE (Intel, Intel(R) UHD Graphics 630 (0x00003E92) Direct3D11 vs_5_0 ps_5_0, D3D11)

| Screen | 3D ready | Longest long task | FPS (mean / p5) | Frames > 100 ms | Draws / triangles | Heap end |
|--------|----------|-------------------|-----------------|-----------------|-------------------|----------|
| S32 | 2,8 s | 0,4 s | 58,9 / 59,5 | 1 | 121 / 134k | 10,7 MB |
| S24 | 2,3 s | 0,4 s | 58 / 59,9 | 1 | 71 / 9k | 10 MB |
| S25 | 2,1 s | 0,6 s | 59,8 / 59,5 | 0 | 105 / 36k | 9,7 MB |
| S27 | 1,8 s | 0,3 s | 59,8 / 59,5 | 0 | 29 / 8k | 7,3 MB |
| S23 | – | 0,4 s | – / – | – | – / – | – |

## Budgets

| Screen | Metric | Value | Budget | |
|--------|--------|-------|--------|---|
| S32 | readyMs | 2817 | ≤ 2000 | WARN |
| S32 | fpsMean | 58,9 | ≥ 55 | PASS |
| S32 | fpsP5 | 59,5 | ≥ 45 | PASS |
| S32 | jank100 | 1 | ≤ 0 | WARN |
| S32 | longTaskMax | 396 | ≤ 200 | WARN |
| S24 | readyMs | 2251 | ≤ 2000 | WARN |
| S24 | fpsMean | 58 | ≥ 55 | PASS |
| S24 | fpsP5 | 59,9 | ≥ 45 | PASS |
| S24 | jank100 | 1 | ≤ 0 | WARN |
| S24 | longTaskMax | 391 | ≤ 200 | WARN |
| S25 | readyMs | 2110 | ≤ 2000 | WARN |
| S25 | fpsMean | 59,8 | ≥ 55 | PASS |
| S25 | fpsP5 | 59,5 | ≥ 45 | PASS |
| S25 | jank100 | 0 | ≤ 0 | PASS |
| S25 | longTaskMax | 614 | ≤ 200 | WARN |
| S27 | readyMs | 1826 | ≤ 2000 | PASS |
| S27 | fpsMean | 59,8 | ≥ 55 | PASS |
| S27 | fpsP5 | 59,5 | ≥ 45 | PASS |
| S27 | jank100 | 0 | ≤ 0 | PASS |
| S27 | longTaskMax | 315 | ≤ 200 | WARN |
| S23 | longTaskMax | 356 | ≤ 200 | WARN |

11 within budget, 10 WARN.
