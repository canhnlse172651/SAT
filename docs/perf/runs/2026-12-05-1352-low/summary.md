# Perf run 2026-12-05-1352 · low

GPU: ANGLE (Intel, Intel(R) UHD Graphics 630 (0x00003E92) Direct3D11 vs_5_0 ps_5_0, D3D11)

| Screen | 3D ready | Longest long task | FPS (mean / p5) | Frames > 100 ms | Draws / triangles | Heap end |
|--------|----------|-------------------|-----------------|-----------------|-------------------|----------|
| S26 | 9,1 s | 0,7 s | – / – | – | – / – | – |
| S27 | 3,8 s | 0,5 s | – / – | – | – / – | – |
| S23 | 3,5 s | 0,4 s | – / – | – | – / – | – |
| S24 | 4,7 s | 0,4 s | – / – | – | – / – | – |
| S25 | 3,2 s | 0,4 s | – / – | – | – / – | – |
| S31 | 8,8 s | 0,5 s | – / – | – | – / – | – |
| S32 | 6,2 s | 0,5 s | – / – | – | – / – | – |

## Budgets

| Screen | Metric | Value | Budget | |
|--------|--------|-------|--------|---|
| S26 | readyMs | 9053 | ≤ 5000 | WARN |
| S26 | longTaskMax | 656 | ≤ 300 | WARN |
| S27 | readyMs | 3751 | ≤ 3500 | WARN |
| S27 | longTaskMax | 537 | ≤ 300 | WARN |
| S23 | readyMs | 3463 | ≤ 3500 | PASS |
| S23 | longTaskMax | 398 | ≤ 300 | WARN |
| S24 | readyMs | 4662 | ≤ 3500 | WARN |
| S24 | longTaskMax | 356 | ≤ 300 | WARN |
| S25 | readyMs | 3245 | ≤ 3500 | PASS |
| S25 | longTaskMax | 388 | ≤ 300 | WARN |
| S31 | readyMs | 8816 | ≤ 3500 | WARN |
| S31 | longTaskMax | 499 | ≤ 300 | WARN |
| S32 | readyMs | 6160 | ≤ 3500 | WARN |
| S32 | longTaskMax | 518 | ≤ 300 | WARN |

2 within budget, 12 WARN.
