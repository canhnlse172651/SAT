# Perf run 2026-12-05-1217 · low

GPU: ANGLE (Intel, Intel(R) UHD Graphics 630 (0x00003E92) Direct3D11 vs_5_0 ps_5_0, D3D11)

| Screen | 3D ready | Longest long task | FPS (mean / p5) | Frames > 100 ms | Draws / triangles | Heap end |
|--------|----------|-------------------|-----------------|-----------------|-------------------|----------|
| S31 | 4 s | 0,5 s | 46,4 / 29,9 | 10 | 55 / 140k | 11,3 MB |

## Budgets

| Screen | Metric | Value | Budget | |
|--------|--------|-------|--------|---|
| S31 | readyMs | 3977 | ≤ 3500 | WARN |
| S31 | fpsMean | 46,4 | ≥ 30 | PASS |
| S31 | fpsP5 | 29,9 | ≥ 25 | PASS |
| S31 | jank100 | 10 | ≤ 1 | WARN |
| S31 | longTaskMax | 451 | ≤ 300 | WARN |

2 within budget, 3 WARN.
