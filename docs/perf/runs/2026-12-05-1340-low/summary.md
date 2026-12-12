# Perf run 2026-12-05-1340 · low

GPU: ANGLE (Intel, Intel(R) UHD Graphics 630 (0x00003E92) Direct3D11 vs_5_0 ps_5_0, D3D11)

| Screen | 3D ready | Longest long task | FPS (mean / p5) | Frames > 100 ms | Draws / triangles | Heap end |
|--------|----------|-------------------|-----------------|-----------------|-------------------|----------|
| S26 | 10,6 s | 0,7 s | – / – | – | – / – | – |
| S27 | 3,7 s | 0,6 s | – / – | – | – / – | – |
| S23 | 3,4 s | 0,3 s | – / – | – | – / – | – |
| S24 | 5,7 s | 0,4 s | – / – | – | – / – | – |
| S25 | 3,5 s | 0,4 s | – / – | – | – / – | – |
| S31 | 9,2 s | 0,5 s | – / – | – | – / – | – |
| S32 | 6,3 s | 0,4 s | – / – | – | – / – | – |

## Budgets

| Screen | Metric | Value | Budget | |
|--------|--------|-------|--------|---|
| S26 | readyMs | 10634 | ≤ 5000 | WARN |
| S26 | longTaskMax | 745 | ≤ 300 | WARN |
| S27 | readyMs | 3683 | ≤ 3500 | WARN |
| S27 | longTaskMax | 610 | ≤ 300 | WARN |
| S23 | readyMs | 3350 | ≤ 3500 | PASS |
| S23 | longTaskMax | 284 | ≤ 300 | PASS |
| S24 | readyMs | 5720 | ≤ 3500 | WARN |
| S24 | longTaskMax | 422 | ≤ 300 | WARN |
| S25 | readyMs | 3525 | ≤ 3500 | WARN |
| S25 | longTaskMax | 443 | ≤ 300 | WARN |
| S31 | readyMs | 9187 | ≤ 3500 | WARN |
| S31 | longTaskMax | 471 | ≤ 300 | WARN |
| S32 | readyMs | 6262 | ≤ 3500 | WARN |
| S32 | longTaskMax | 401 | ≤ 300 | WARN |

2 within budget, 12 WARN.
