# Perf run 2026-12-09-0658 · mid

GPU: ANGLE (Intel, Intel(R) UHD Graphics 630 (0x00003E92) Direct3D11 vs_5_0 ps_5_0, D3D11)

| Screen | 3D ready | Longest long task | FPS (mean / p5) | Frames > 100 ms | Draws / triangles | Heap end |
|--------|----------|-------------------|-----------------|-----------------|-------------------|----------|
| S25 | 3,7 s | 0,5 s | – / – | – | – / – | – |
| S26 | 5,3 s | 0,2 s | – / – | – | – / – | – |

## Budgets

| Screen | Metric | Value | Budget | |
|--------|--------|-------|--------|---|
| S25 | readyMs | 3675 | ≤ 2000 | WARN |
| S25 | longTaskMax | 509 | ≤ 200 | WARN |
| S26 | readyMs | 5309 | ≤ 3000 | WARN |
| S26 | longTaskMax | 236 | ≤ 200 | WARN |

0 within budget, 4 WARN.
