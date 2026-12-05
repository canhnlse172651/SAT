# Perf run 2026-12-05-1206 · mid

GPU: ANGLE (Intel, Intel(R) UHD Graphics 630 (0x00003E92) Direct3D11 vs_5_0 ps_5_0, D3D11)

| Screen | 3D ready | Longest long task | FPS (mean / p5) | Frames > 100 ms | Draws / triangles | Heap end |
|--------|----------|-------------------|-----------------|-----------------|-------------------|----------|
| S32 | 3 s | 0,3 s | 59,3 / 59,5 | 1 | 121 / 117k | 10,8 MB |
| S24 | 2,2 s | 0,3 s | 57,9 / 59,5 | 1 | 71 / 9k | 10 MB |
| S25 | 1,9 s | 0,3 s | 59,6 / 59,9 | 0 | 105 / 36k | 9,8 MB |
| S27 | 1,6 s | 0,3 s | 60 / 59,5 | 0 | 29 / 8k | 7,3 MB |
| S23 | – | 0,4 s | – / – | – | – / – | – |

## Budgets

| Screen | Metric | Value | Budget | |
|--------|--------|-------|--------|---|
| S32 | readyMs | 3048 | ≤ 2000 | WARN |
| S32 | fpsMean | 59,3 | ≥ 55 | PASS |
| S32 | fpsP5 | 59,5 | ≥ 45 | PASS |
| S32 | jank100 | 1 | ≤ 0 | WARN |
| S32 | longTaskMax | 323 | ≤ 200 | WARN |
| S24 | readyMs | 2247 | ≤ 2000 | WARN |
| S24 | fpsMean | 57,9 | ≥ 55 | PASS |
| S24 | fpsP5 | 59,5 | ≥ 45 | PASS |
| S24 | jank100 | 1 | ≤ 0 | WARN |
| S24 | longTaskMax | 291 | ≤ 200 | WARN |
| S25 | readyMs | 1893 | ≤ 2000 | PASS |
| S25 | fpsMean | 59,6 | ≥ 55 | PASS |
| S25 | fpsP5 | 59,9 | ≥ 45 | PASS |
| S25 | jank100 | 0 | ≤ 0 | PASS |
| S25 | longTaskMax | 326 | ≤ 200 | WARN |
| S27 | readyMs | 1593 | ≤ 2000 | PASS |
| S27 | fpsMean | 60 | ≥ 55 | PASS |
| S27 | fpsP5 | 59,5 | ≥ 45 | PASS |
| S27 | jank100 | 0 | ≤ 0 | PASS |
| S27 | longTaskMax | 333 | ≤ 200 | WARN |
| S23 | longTaskMax | 415 | ≤ 200 | WARN |

12 within budget, 9 WARN.
