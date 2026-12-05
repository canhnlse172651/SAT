# Perf run 2026-12-05-1423 · low

GPU: ANGLE (Intel, Intel(R) UHD Graphics 630 (0x00003E92) Direct3D11 vs_5_0 ps_5_0, D3D11)

| Screen | 3D ready | Longest long task | FPS (mean / p5) | Frames > 100 ms | Draws / triangles | Heap end |
|--------|----------|-------------------|-----------------|-----------------|-------------------|----------|
| S26 | 9,3 s | 0,4 s | 49,5 / 29,9 | 8 | 117 / 390k | 13,5 MB |

## Budgets

| Screen | Metric | Value | Budget | |
|--------|--------|-------|--------|---|
| S26 | readyMs | 9291 | ≤ 5000 | WARN |
| S26 | fpsMean | 49,5 | ≥ 30 | PASS |
| S26 | fpsP5 | 29,9 | ≥ 25 | PASS |
| S26 | jank100 | 8 | ≤ 1 | WARN |
| S26 | longTaskMax | 400 | ≤ 300 | WARN |

2 within budget, 3 WARN.
