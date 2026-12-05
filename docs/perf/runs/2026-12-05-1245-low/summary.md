# Perf run 2026-12-05-1245 · low

GPU: ANGLE (Intel, Intel(R) UHD Graphics 630 (0x00003E92) Direct3D11 vs_5_0 ps_5_0, D3D11)

| Screen | 3D ready | Longest long task | FPS (mean / p5) | Frames > 100 ms | Draws / triangles | Heap end |
|--------|----------|-------------------|-----------------|-----------------|-------------------|----------|
| S26 | 11,3 s | 0,8 s | 52,4 / 30 | 6 | 116 / 374k | 15,1 MB |

## Budgets

| Screen | Metric | Value | Budget | |
|--------|--------|-------|--------|---|
| S26 | readyMs | 11253 | ≤ 5000 | WARN |
| S26 | fpsMean | 52,4 | ≥ 30 | PASS |
| S26 | fpsP5 | 30 | ≥ 25 | PASS |
| S26 | jank100 | 6 | ≤ 1 | WARN |
| S26 | longTaskMax | 786 | ≤ 300 | WARN |

2 within budget, 3 WARN.
