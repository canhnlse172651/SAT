# Perf run 2026-12-05-1420 · low

GPU: ANGLE (Intel, Intel(R) UHD Graphics 630 (0x00003E92) Direct3D11 vs_5_0 ps_5_0, D3D11)

| Screen | 3D ready | Longest long task | FPS (mean / p5) | Frames > 100 ms | Draws / triangles | Heap end |
|--------|----------|-------------------|-----------------|-----------------|-------------------|----------|
| S26 | 8,7 s | 0,4 s | 50,9 / 29,9 | 7 | 117 / 374k | 13,4 MB |

## Budgets

| Screen | Metric | Value | Budget | |
|--------|--------|-------|--------|---|
| S26 | readyMs | 8744 | ≤ 5000 | WARN |
| S26 | fpsMean | 50,9 | ≥ 30 | PASS |
| S26 | fpsP5 | 29,9 | ≥ 25 | PASS |
| S26 | jank100 | 7 | ≤ 1 | WARN |
| S26 | longTaskMax | 430 | ≤ 300 | WARN |

2 within budget, 3 WARN.
