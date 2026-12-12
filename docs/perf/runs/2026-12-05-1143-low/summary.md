# Perf run 2026-12-05-1143 · low

GPU: ANGLE (Intel, Intel(R) UHD Graphics 630 (0x00003E92) Direct3D11 vs_5_0 ps_5_0, D3D11)

| Screen | 3D ready | Longest long task | FPS (mean / p5) | Frames > 100 ms | Draws / triangles | Heap end |
|--------|----------|-------------------|-----------------|-----------------|-------------------|----------|
| S31 | 4,1 s | 0,7 s | 26,8 / 12 | 6 | 327 / 94k | 13,1 MB |

## Budgets

| Screen | Metric | Value | Budget | |
|--------|--------|-------|--------|---|
| S31 | readyMs | 4077 | ≤ 3500 | WARN |
| S31 | fpsMean | 26,8 | ≥ 30 | WARN |
| S31 | fpsP5 | 12 | ≥ 25 | WARN |
| S31 | jank100 | 6 | ≤ 1 | WARN |
| S31 | longTaskMax | 742 | ≤ 300 | WARN |

0 within budget, 5 WARN.
