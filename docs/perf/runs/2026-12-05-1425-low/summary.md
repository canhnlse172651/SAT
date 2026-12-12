# Perf run 2026-12-05-1425 · low

GPU: ANGLE (Intel, Intel(R) UHD Graphics 630 (0x00003E92) Direct3D11 vs_5_0 ps_5_0, D3D11)

| Screen | 3D ready | Longest long task | FPS (mean / p5) | Frames > 100 ms | Draws / triangles | Heap end |
|--------|----------|-------------------|-----------------|-----------------|-------------------|----------|
| S31 | 9,6 s | 0,3 s | 46,3 / 20 | 1 | 55 / 140k | 11,3 MB |
| S24 | 6 s | 0,9 s | 53,3 / 59,5 | 5 | 71 / 9k | 10,1 MB |

## Budgets

| Screen | Metric | Value | Budget | |
|--------|--------|-------|--------|---|
| S31 | readyMs | 9631 | ≤ 3500 | WARN |
| S31 | fpsMean | 46,3 | ≥ 30 | PASS |
| S31 | fpsP5 | 20 | ≥ 25 | WARN |
| S31 | jank100 | 1 | ≤ 1 | PASS |
| S31 | longTaskMax | 347 | ≤ 300 | WARN |
| S24 | readyMs | 5960 | ≤ 3500 | WARN |
| S24 | fpsMean | 53,3 | ≥ 30 | PASS |
| S24 | fpsP5 | 59,5 | ≥ 25 | PASS |
| S24 | jank100 | 5 | ≤ 1 | WARN |
| S24 | longTaskMax | 940 | ≤ 300 | WARN |

4 within budget, 6 WARN.
