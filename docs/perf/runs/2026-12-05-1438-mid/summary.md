# Perf run 2026-12-05-1438 · mid

GPU: ANGLE (Intel, Intel(R) UHD Graphics 630 (0x00003E92) Direct3D11 vs_5_0 ps_5_0, D3D11)

| Screen | 3D ready | Longest long task | FPS (mean / p5) | Frames > 100 ms | Draws / triangles | Heap end |
|--------|----------|-------------------|-----------------|-----------------|-------------------|----------|
| S31 | 4,4 s | 0,2 s | 59 / 59,5 | 0 | 59 / 141k | 11,3 MB |
| S24 | 2,3 s | 0,3 s | 58,3 / 59,5 | 1 | 71 / 9k | 10 MB |

## Budgets

| Screen | Metric | Value | Budget | |
|--------|--------|-------|--------|---|
| S31 | readyMs | 4379 | ≤ 2000 | WARN |
| S31 | fpsMean | 59 | ≥ 55 | PASS |
| S31 | fpsP5 | 59,5 | ≥ 45 | PASS |
| S31 | jank100 | 0 | ≤ 0 | PASS |
| S31 | longTaskMax | 190 | ≤ 200 | PASS |
| S24 | readyMs | 2275 | ≤ 2000 | WARN |
| S24 | fpsMean | 58,3 | ≥ 55 | PASS |
| S24 | fpsP5 | 59,5 | ≥ 45 | PASS |
| S24 | jank100 | 1 | ≤ 0 | WARN |
| S24 | longTaskMax | 341 | ≤ 200 | WARN |

6 within budget, 4 WARN.
