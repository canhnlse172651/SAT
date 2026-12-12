# Perf run 2026-12-05-1422 · low

GPU: ANGLE (Intel, Intel(R) UHD Graphics 630 (0x00003E92) Direct3D11 vs_5_0 ps_5_0, D3D11)

| Screen | 3D ready | Longest long task | FPS (mean / p5) | Frames > 100 ms | Draws / triangles | Heap end |
|--------|----------|-------------------|-----------------|-----------------|-------------------|----------|
| S26 | 9 s | 0,5 s | 47,5 / 20 | 12 | 116 / 342k | 13,5 MB |

## Budgets

| Screen | Metric | Value | Budget | |
|--------|--------|-------|--------|---|
| S26 | readyMs | 9020 | ≤ 5000 | WARN |
| S26 | fpsMean | 47,5 | ≥ 30 | PASS |
| S26 | fpsP5 | 20 | ≥ 25 | WARN |
| S26 | jank100 | 12 | ≤ 1 | WARN |
| S26 | longTaskMax | 456 | ≤ 300 | WARN |

1 within budget, 4 WARN.
