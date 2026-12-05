# Perf run 2026-12-05-1216 · mid

GPU: ANGLE (Intel, Intel(R) UHD Graphics 630 (0x00003E92) Direct3D11 vs_5_0 ps_5_0, D3D11)

| Screen | 3D ready | Longest long task | FPS (mean / p5) | Frames > 100 ms | Draws / triangles | Heap end |
|--------|----------|-------------------|-----------------|-----------------|-------------------|----------|
| S31 | 1,8 s | 0,2 s | 58 / 59,5 | 1 | 59 / 141k | 11,2 MB |

## Budgets

| Screen | Metric | Value | Budget | |
|--------|--------|-------|--------|---|
| S31 | readyMs | 1762 | ≤ 2000 | PASS |
| S31 | fpsMean | 58 | ≥ 55 | PASS |
| S31 | fpsP5 | 59,5 | ≥ 45 | PASS |
| S31 | jank100 | 1 | ≤ 0 | WARN |
| S31 | longTaskMax | 180 | ≤ 200 | PASS |

4 within budget, 1 WARN.
