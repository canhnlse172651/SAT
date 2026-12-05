# Perf run 2026-12-05-0054 · mid

GPU: ANGLE (Intel, Intel(R) UHD Graphics 630 (0x00003E92) Direct3D11 vs_5_0 ps_5_0, D3D11)

| Screen | 3D ready | Longest long task | FPS (mean / p5) | Frames > 100 ms | Draws / triangles | Heap end |
|--------|----------|-------------------|-----------------|-----------------|-------------------|----------|
| S26 | 5,5 s | 0,5 s | – / – | – | – / – | – |
| S31 | 2,8 s | 0,6 s | – / – | – | – / – | – |
| S24 | 2,2 s | 0,4 s | – / – | – | – / – | – |

## Budgets

| Screen | Metric | Value | Budget | |
|--------|--------|-------|--------|---|
| S26 | readyMs | 5461 | ≤ 3000 | WARN |
| S26 | longTaskMax | 467 | ≤ 200 | WARN |
| S31 | readyMs | 2773 | ≤ 2000 | WARN |
| S31 | longTaskMax | 632 | ≤ 200 | WARN |
| S24 | readyMs | 2235 | ≤ 2000 | WARN |
| S24 | longTaskMax | 364 | ≤ 200 | WARN |

0 within budget, 6 WARN.
