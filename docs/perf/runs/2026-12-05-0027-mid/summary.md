# Perf run 2026-12-05-0027 · mid

GPU: ANGLE (Intel, Intel(R) UHD Graphics 630 (0x00003E92) Direct3D11 vs_5_0 ps_5_0, D3D11)

| Screen | 3D ready | Longest long task | FPS (mean / p5) | Frames > 100 ms | Draws / triangles | Heap end |
|--------|----------|-------------------|-----------------|-----------------|-------------------|----------|
| S26 | 6,7 s | 3,2 s | – / – | – | – / – | – |
| S31 | 3 s | 0,5 s | – / – | – | – / – | – |
| S24 | 2,5 s | 0,5 s | – / – | – | – / – | – |

## Budgets

| Screen | Metric | Value | Budget | |
|--------|--------|-------|--------|---|
| S26 | readyMs | 6654 | ≤ 3000 | WARN |
| S26 | longTaskMax | 3223 | ≤ 200 | WARN |
| S31 | readyMs | 2978 | ≤ 2000 | WARN |
| S31 | longTaskMax | 535 | ≤ 200 | WARN |
| S24 | readyMs | 2480 | ≤ 2000 | WARN |
| S24 | longTaskMax | 500 | ≤ 200 | WARN |

0 within budget, 6 WARN.
