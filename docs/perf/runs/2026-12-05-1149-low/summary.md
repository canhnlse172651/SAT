# Perf run 2026-12-05-1149 · low

GPU: ANGLE (Intel, Intel(R) UHD Graphics 630 (0x00003E92) Direct3D11 vs_5_0 ps_5_0, D3D11)

| Screen | 3D ready | Longest long task | FPS (mean / p5) | Frames > 100 ms | Draws / triangles | Heap end |
|--------|----------|-------------------|-----------------|-----------------|-------------------|----------|
| S26 | 13,1 s | 0,9 s | 31 / 15 | 10 | 343 / 696k | 16 MB |

## Budgets

| Screen | Metric | Value | Budget | |
|--------|--------|-------|--------|---|
| S26 | readyMs | 13086 | ≤ 5000 | WARN |
| S26 | fpsMean | 31 | ≥ 30 | PASS |
| S26 | fpsP5 | 15 | ≥ 25 | WARN |
| S26 | jank100 | 10 | ≤ 1 | WARN |
| S26 | longTaskMax | 858 | ≤ 300 | WARN |

1 within budget, 4 WARN.
