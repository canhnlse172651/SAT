# Perf run 2026-12-04-2300 · mid

GPU: ANGLE (Intel, Intel(R) UHD Graphics 630 (0x00003E92) Direct3D11 vs_5_0 ps_5_0, D3D11)

| Screen | 3D ready | Longest long task | FPS (mean / p5) | Frames > 100 ms | Draws / triangles | Heap end |
|--------|----------|-------------------|-----------------|-----------------|-------------------|----------|
| S27 | 1,9 s | 0,6 s | 60 / 59,5 | 0 | 47 / 14k | 8,5 MB |
| S23 | 2,1 s | 0,6 s | 59,9 / 59,9 | 0 | 62 / 5k | 10,9 MB |

## Budgets

| Screen | Metric | Value | Budget | |
|--------|--------|-------|--------|---|
| S27 | readyMs | 1941 | ≤ 2000 | PASS |
| S27 | fpsMean | 60 | ≥ 55 | PASS |
| S27 | fpsP5 | 59,5 | ≥ 45 | PASS |
| S27 | jank100 | 0 | ≤ 0 | PASS |
| S27 | longTaskMax | 596 | ≤ 200 | WARN |
| S23 | readyMs | 2112 | ≤ 2000 | WARN |
| S23 | fpsMean | 59,9 | ≥ 55 | PASS |
| S23 | fpsP5 | 59,9 | ≥ 45 | PASS |
| S23 | jank100 | 0 | ≤ 0 | PASS |
| S23 | longTaskMax | 557 | ≤ 200 | WARN |

7 within budget, 3 WARN.
