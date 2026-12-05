# Perf run 2026-12-05-0056 · mid

GPU: ANGLE (Intel, Intel(R) UHD Graphics 630 (0x00003E92) Direct3D11 vs_5_0 ps_5_0, D3D11)

| Screen | 3D ready | Longest long task | FPS (mean / p5) | Frames > 100 ms | Draws / triangles | Heap end |
|--------|----------|-------------------|-----------------|-----------------|-------------------|----------|
| S26 | 5,5 s | 0,5 s | – / – | – | – / – | – |
| S31 | 1,9 s | 0,5 s | – / – | – | – / – | – |
| S24 | 2,2 s | 0,4 s | – / – | – | – / – | – |

## Budgets

| Screen | Metric | Value | Budget | |
|--------|--------|-------|--------|---|
| S26 | readyMs | 5486 | ≤ 3000 | WARN |
| S26 | longTaskMax | 537 | ≤ 200 | WARN |
| S31 | readyMs | 1922 | ≤ 2000 | PASS |
| S31 | longTaskMax | 509 | ≤ 200 | WARN |
| S24 | readyMs | 2242 | ≤ 2000 | WARN |
| S24 | longTaskMax | 443 | ≤ 200 | WARN |

1 within budget, 5 WARN.
