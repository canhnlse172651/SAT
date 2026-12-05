# Perf run 2026-12-05-1221 · low

GPU: ANGLE (Intel, Intel(R) UHD Graphics 630 (0x00003E92) Direct3D11 vs_5_0 ps_5_0, D3D11)

| Screen | 3D ready | Longest long task | FPS (mean / p5) | Frames > 100 ms | Draws / triangles | Heap end |
|--------|----------|-------------------|-----------------|-----------------|-------------------|----------|
| S32 | 7,1 s | 0,6 s | – / – | – | – / – | – |
| S27 | 3,8 s | 0,6 s | – / – | – | – / – | – |

## Budgets

| Screen | Metric | Value | Budget | |
|--------|--------|-------|--------|---|
| S32 | readyMs | 7141 | ≤ 3500 | WARN |
| S32 | longTaskMax | 634 | ≤ 300 | WARN |
| S27 | readyMs | 3806 | ≤ 3500 | WARN |
| S27 | longTaskMax | 590 | ≤ 300 | WARN |

0 within budget, 4 WARN.
