# Perf run 2026-12-05-0056 · low

GPU: ANGLE (Intel, Intel(R) UHD Graphics 630 (0x00003E92) Direct3D11 vs_5_0 ps_5_0, D3D11)

| Screen | 3D ready | Longest long task | FPS (mean / p5) | Frames > 100 ms | Draws / triangles | Heap end |
|--------|----------|-------------------|-----------------|-----------------|-------------------|----------|
| S26 | 10,8 s | 0,8 s | – / – | – | – / – | – |
| S31 | 4,3 s | 0,5 s | – / – | – | – / – | – |
| S24 | 5,6 s | 0,6 s | – / – | – | – / – | – |

## Budgets

| Screen | Metric | Value | Budget | |
|--------|--------|-------|--------|---|
| S26 | readyMs | 10813 | ≤ 5000 | WARN |
| S26 | longTaskMax | 831 | ≤ 300 | WARN |
| S31 | readyMs | 4350 | ≤ 3500 | WARN |
| S31 | longTaskMax | 546 | ≤ 300 | WARN |
| S24 | readyMs | 5601 | ≤ 3500 | WARN |
| S24 | longTaskMax | 617 | ≤ 300 | WARN |

0 within budget, 6 WARN.
