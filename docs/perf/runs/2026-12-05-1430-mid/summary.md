# Perf run 2026-12-05-1430 · mid

GPU: ANGLE (Intel, Intel(R) UHD Graphics 630 (0x00003E92) Direct3D11 vs_5_0 ps_5_0, D3D11)

| Screen | 3D ready | Longest long task | FPS (mean / p5) | Frames > 100 ms | Draws / triangles | Heap end |
|--------|----------|-------------------|-----------------|-----------------|-------------------|----------|
| S31 | 4,5 s | 0,2 s | 47,6 / 20 | 6 | 59 / 141k | 11,6 MB |
| S24 | 3 s | 0,4 s | 55,6 / 59,5 | 3 | 71 / 9k | 10,1 MB |

## Budgets

| Screen | Metric | Value | Budget | |
|--------|--------|-------|--------|---|
| S31 | readyMs | 4493 | ≤ 2000 | WARN |
| S31 | fpsMean | 47,6 | ≥ 55 | WARN |
| S31 | fpsP5 | 20 | ≥ 45 | WARN |
| S31 | jank100 | 6 | ≤ 0 | WARN |
| S31 | longTaskMax | 163 | ≤ 200 | PASS |
| S24 | readyMs | 3046 | ≤ 2000 | WARN |
| S24 | fpsMean | 55,6 | ≥ 55 | PASS |
| S24 | fpsP5 | 59,5 | ≥ 45 | PASS |
| S24 | jank100 | 3 | ≤ 0 | WARN |
| S24 | longTaskMax | 365 | ≤ 200 | WARN |

3 within budget, 7 WARN.
