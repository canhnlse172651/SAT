# Perf run 2026-12-09-0655 · mid

GPU: ANGLE (Intel, Intel(R) UHD Graphics 630 (0x00003E92) Direct3D11 vs_5_0 ps_5_0, D3D11)

| Screen | 3D ready | Longest long task | FPS (mean / p5) | Frames > 100 ms | Draws / triangles | Heap end |
|--------|----------|-------------------|-----------------|-----------------|-------------------|----------|
| S25 | 3,4 s | 0,4 s | – / – | – | – / – | – |
| S26 | 5,6 s | 0,2 s | – / – | – | – / – | – |
| S31 | 5,6 s | 0,2 s | – / – | – | – / – | – |

## Budgets

| Screen | Metric | Value | Budget | |
|--------|--------|-------|--------|---|
| S25 | readyMs | 3424 | ≤ 2000 | WARN |
| S25 | longTaskMax | 444 | ≤ 200 | WARN |
| S26 | readyMs | 5567 | ≤ 3000 | WARN |
| S26 | longTaskMax | 234 | ≤ 200 | WARN |
| S31 | readyMs | 5635 | ≤ 2000 | WARN |
| S31 | longTaskMax | 185 | ≤ 200 | PASS |

1 within budget, 5 WARN.
